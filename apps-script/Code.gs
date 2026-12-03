
const ACCOUNTS = [
  ['david', 'BANCO DAVID V', /\b(?:BANCO DAVID(?: V)?|CUENTA DAVID|EFECTIVO DAVID V)\b/],
  ['camilo', 'BANCO CAMILO', /\b(?:BANCO CAMILO|CUENTA CAMILO)\b/],
  ['davivienda', 'DAVIVIENDA FABRICA', /\bDAVIVIENDA (?:DE )?FABRICA\b/],
  ['fabrica', 'BANCO FABRICA MONTENEGRO', /\b(?:BANCO|CUENTA) (?:DE )?FABRICA\b/],
  ['caja', '$$CAJA GENERAL', /\bCAJA GENERAL\b/]
];
const MONTHS = 'ENERO FEBRERO MARZO ABRIL MAYO JUNIO JULIO AGOSTO SEPTIEMBRE OCTUBRE NOVIEMBRE DICIEMBRE'.split(' ');
const DAY = 86400000;
const normalize = value => String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toUpperCase();

function cents(value) {
  if (typeof value === 'number') return Number.isFinite(value) ? Math.round(value * 100) : null;
  let text = String(value ?? '').replace(/[$\s]/g, '');
  if (/^\(.*\)$/.test(text)) text = '-' + text.slice(1, -1);
  if (/^-?\d{1,3}(?:\.\d{3})+(?:,\d+)?$/.test(text)) text = text.replace(/\./g, '');
  text = text.replace(',', '.');
  return /^-?\d+(?:\.\d+)?$/.test(text) ? Math.round(Number(text) * 100) : null;
}

function dateKey(value, timezone) {
  if (value instanceof Date) return Utilities.formatDate(value, timezone, 'yyyy-MM-dd');
  const text = String(value ?? '').trim();
  if (/^\d{5}(?:\.\d+)?$/.test(text)) {
    return new Date(Date.UTC(1899, 11, 30) + Math.floor(Number(text)) * DAY).toISOString().slice(0, 10);
  }
  const iso = text.match(/^(\d{4})-?(\d{2})-?(\d{2})$/);
  const local = text.match(/^(\d{1,2})[\/-](\d{1,2})[\/-](\d{2}|\d{4})$/);
  if (!iso && !local) return null;
  const [year, month, day] = iso ? iso.slice(1).map(Number) : [Number(local[3]) + (local[3].length === 2 ? 2000 : 0), Number(local[2]), Number(local[1])];
  const parsed = new Date(Date.UTC(year, month - 1, day));
  return year >= 2000 && year < 2100 && parsed.getUTCMonth() === month - 1 && parsed.getUTCDate() === day
    ? parsed.toISOString().slice(0, 10) : null;
}

function readLedger(account, rows, timezone, today) {
  let pending = [];
  let previous = null;
  let altExpense = false;
  let missingDates = 0;
  const entries = [];
  rows.forEach((row, index) => {
    const label = normalize(row[0]);
    const concept = normalize(row[1]);
    if (concept === 'CONCEPTO' && normalize(row[2]).startsWith('INGRESO')) {
      pending = [];
      previous = null;
      altExpense = normalize(row[4]) === 'EGRESOS.';
      return;
    }
    const marker = MONTHS.includes(label);
    const explicitOpening = /^SALDO (?:DE )?INICIO\b|^SALDO (?:ENERO|FEBRERO|MARZO|ABRIL|MAYO|JUNIO|JULIO|AGOSTO|SEPTIEMBRE|OCTUBRE|NOVIEMBRE|DICIEMBRE)\b|^EN BANCO$/.test(concept);
    const income = cents(row[2]) ?? 0;
    const expense = Math.abs((altExpense ? cents(row[4]) : null) ?? cents(row[3]) ?? 0);
    const reported = cents(row[altExpense ? 5 : 4]);
    const date = dateKey(row[0], timezone);
    if (marker || explicitOpening || (!concept && !income && !expense && reported !== null)) {
      if (explicitOpening || (!income && !expense && reported !== null)) {
        const item = {account, index, date, anchor: reported ?? income, income: 0, expense: 0};
        if (date && date <= today && date >= '2026-01-01') entries.push(item);
        else if (!date && !previous) pending.push(item);
      }
      if (marker) previous = null;
      return;
    }
    if (!concept || (!income && !expense && reported === null)) return;
    if (!date || date < '2026-01-01' || date > today) {
      if (income || expense) missingDates++;
      return;
    }
    for (const item of pending) entries.push({...item, date});
    pending = [];
    previous = date;
    const category = row.slice(account === 'david' ? 7 : 8).map(normalize).join(' ');
    const targetNames = ACCOUNTS.filter(([id,,pattern]) => id !== account && pattern.test(concept)).map(([id]) => id);
    const transferHint = /\b(?:TRASLAD\w*|TRANSFER\w*|RETIRO|CONSIGN\w*)\b/.test(concept + ' ' + category);
    const outside = /\b(?:CAJA MENOR|(?:BANCO|CUENTA|DAVIVIENDA) (?:DE )?(?:ANDRES|CRISTINA))\b/.test(concept);
    entries.push({account, index, date, income, expense, anchor: reported, transferHint, outside, targetNames});
  });
  return {entries, missingDates};
}

function summarize(worksheets, timezone, today, generatedAt) {
  const ledgers = ACCOUNTS.map(([id, name]) => {
    if (!Array.isArray(worksheets[name])) throw new Error('Falta una cuenta de origen');
    return readLedger(id, worksheets[name], timezone, today);
  });
  const entries = ledgers.flatMap(ledger => ledger.entries).sort((a,b) => a.date.localeCompare(b.date) || a.index - b.index);
  const byAmount = new Map();
  for (const entry of entries) {
    if (entry.outside || !(entry.income > 0 && !entry.expense || entry.expense > 0 && !entry.income)) continue;
    const amount = entry.income || entry.expense;
    if (!byAmount.has(amount)) byAmount.set(amount, []);
    byAmount.get(amount).push(entry);
  }
  const internal = new Set();
  for (const group of byAmount.values()) {
    const candidates = new Map();
    for (const entry of group) {
      candidates.set(entry, group.filter(other =>
        entry.account !== other.account && Boolean(entry.income) !== Boolean(other.income) &&
        Math.abs(Date.parse(entry.date) - Date.parse(other.date)) <= 2 * DAY &&
        (!entry.targetNames.length || entry.targetNames.includes(other.account)) &&
        (!other.targetNames.length || other.targetNames.includes(entry.account)) &&
        (entry.transferHint && entry.targetNames.includes(other.account) ||
         other.transferHint && other.targetNames.includes(entry.account))
      ));
    }
    for (const [entry, matches] of candidates) {
      if (matches.length === 1 && candidates.get(matches[0]).length === 1) {
        internal.add(entry);
        internal.add(matches[0]);
      }
    }
  }
  const balances = Object.fromEntries(ACCOUNTS.map(([id]) => [id, {balance: null, through: null, calculated: false}]));
  const periods = {};
  const finalMonth = today.slice(0,7);
  let index = 0;
  for (let year = 2026; year <= Number(finalMonth.slice(0,4)); year++) {
    for (let month = 1; month <= 12; month++) {
      const period = String(year) + '-' + String(month).padStart(2,'0');
      if (period > finalMonth) break;
      const accounts = Object.fromEntries(ACCOUNTS.map(([id]) => [id,{income:0, expense:0}]));
      let income = 0;
      let expense = 0;
      while (index < entries.length && entries[index].date.startsWith(period)) {
        const entry = entries[index++];
        const total = accounts[entry.account];
        const balance = balances[entry.account];
        total.income += entry.income;
        total.expense += entry.expense;
        if (!internal.has(entry)) {
          income += entry.income;
          expense += entry.expense;
        }
        if (entry.anchor !== null) {
          balance.balance = entry.anchor;
          balance.calculated = false;
        } else if (balance.balance !== null) {
          balance.balance += entry.income - entry.expense;
          balance.calculated = true;
        }
        balance.through = entry.date;
      }
      for (const [id] of ACCOUNTS) Object.assign(accounts[id], balances[id]);
      periods[period] = {income, expense, accounts};
    }
  }
  return {version:1, generatedAt, periods, undated:ledgers.reduce((sum,x) => sum+x.missingDates,0)};
}

function doGet(event) {
  const callback = event && event.parameter && event.parameter.callback;
  let result;
  try {
    const id = PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID');
    const spreadsheet = SpreadsheetApp.openById(id);
    const timezone = spreadsheet.getSpreadsheetTimeZone();
    const now = new Date();
    const sheets = Object.fromEntries(ACCOUNTS.map(([,name]) => {
      const sheet = spreadsheet.getSheetByName(name);
      if (!sheet) throw new Error('Falta cuenta de origen');
      return [name, sheet.getRange(1, 1, Math.max(sheet.getLastRow(), 1), 10).getValues()];
    }));
    result = summarize(sheets, timezone, Utilities.formatDate(now, timezone, 'yyyy-MM-dd'), now.toISOString());
  } catch (error) {
    console.error(error.message);
    result = {error:'No se pudo consultar el resumen.'};
  }
  const json = JSON.stringify(result);
  if (callback && /^dashboardRefresh_[a-z0-9]+$/.test(callback)) {
    return ContentService.createTextOutput(callback + '(' + json + ');').setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return ContentService.createTextOutput(json).setMimeType(ContentService.MimeType.JSON);
}
