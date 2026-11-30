/**
 * Conector en vivo para Dashboard Financiero - ADMON 2026 TAPICERIA
 * Desplegar en Google Apps Script como Aplicación Web:
 *   - Ejecutar como: Yo (propietario de la hoja)
 *   - Quién tiene acceso: Cualquier usuario (el enlace web es privado si no se comparte)
 */

const SPREADSHEET_ID = '1J8ZwTsfI8OT073KmlQpQJ9n21Y14gXDZwvpcdiCZGqY';
const TARGET_SHEETS = [
  'BANCO CAMILO',
  'BANCO DAVID V',
  'BANCO FABRICA MONTENEGRO',
  '$$CAJA GENERAL',
  'DAVIVIENDA FABRICA'
];

function doGet(e) {
  try {
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    const sheetsData = {};

    TARGET_SHEETS.forEach(function(name) {
      const sheet = ss.getSheetByName(name);
      if (!sheet) {
        sheetsData[name] = [];
        return;
      }
      const values = sheet.getDataRange().getDisplayValues();
      const cleaned = [];
      for (var r = 0; r < values.length; r++) {
        var row = values[r].slice(0, 11).map(function(cell) {
          return String(cell === null || cell === undefined ? '' : cell).trim();
        });
        var hasContent = row.some(function(c) { return c !== ''; });
        if (hasContent) {
          while (row.length > 0 && row[row.length - 1] === '') {
            row.pop();
          }
          if (row.length > 0) cleaned.push(row);
        }
      }
      sheetsData[name] = cleaned;
    });

    const payload = {
      ok: true,
      generatedAt: new Date().toISOString(),
      spreadsheetId: SPREADSHEET_ID,
      sheets: sheetsData
    };

    const json = JSON.stringify(payload);
    const callback = e && e.parameter && e.parameter.callback;
    if (callback && /^[a-zA-Z0-9_$.]+$/.test(callback)) {
      return ContentService
        .createTextOutput(callback + '(' + json + ');')
        .setMimeType(ContentService.MimeType.JAVASCRIPT);
    }

    return ContentService
      .createTextOutput(json)
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    const errJson = JSON.stringify({
      ok: false,
      error: err && err.message ? err.message : String(err)
    });
    return ContentService
      .createTextOutput(errJson)
      .setMimeType(ContentService.MimeType.JSON);
  }
}
