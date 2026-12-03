const fs = require('fs');
const path = require('path');

const templatePath = 'C:/Users/123/.gemini/antigravity/scratch/montenegroxl-dashboard/index.template.html';
const jsonPath = 'C:/Users/123/.gemini/antigravity/brain/6ffc91bd-0810-431b-b211-1868e0798465/scratch/admon2026/initial_sheets.json';
const outputPath = 'C:/Users/123/.gemini/antigravity/scratch/montenegroxl-dashboard/index.html';

let html = fs.readFileSync(templatePath, 'utf8');
const snapshotJson = fs.readFileSync(jsonPath, 'utf8');

// 1. Spreadsheet ID
html = html.replaceAll('1EuemKWrDoIndmYX8Zk0qqwO3xy5oPK2tdc61npR_7l4', '1J8ZwTsfI8OT073KmlQpQJ9n21Y14gXDZwvpcdiCZGqY');

// 2. Fix Double-encoded UTF-8 artifacts
const replacements = [
  ['Ã‚Â·', '·'], ['Â·', '·'], ['Ã‚', ''],
  ['ÃƒÂ³n', 'ón'], ['Ã³n', 'ón'], ['Ã³', 'ó'],
  ['ÃƒÂ¡', 'á'], ['Ã¡', 'á'],
  ['ÃƒÂ­', 'í'], ['Ã­', 'í'],
  ['ÃƒÂ©', 'é'], ['Ã©', 'é'],
  ['ÃƒÂ±', 'ñ'], ['Ã±', 'ñ'],
  ['ÃƒÂº', 'ú'], ['Ãº', 'ú'],
  ['Ãš', 'Ú'], ['Ã AS', 'ÍAS'],
  ['â†»', '↻'], ['â†“', '↓'], ['âŽ™', '🖨'], ['â— ', '◐'], ['â—', '◐'],
  ['â†•', '↕'], ['â†’', '→'], ['â† ', '←'], ['â†', '←'],
  ['â€”', '—'], ['âˆ’', '−'],
  ['â–¾', '▾'], ['â–´', '▴'], ['â–¸', '▸'], ['âœ•', '✕'],
  ['MontenegroXL', 'Montenegro · ADMON 2026'],
  ['montenegroxl</strong>', 'ADMON 2026 TAPICERIA</strong>'],
  ['(montenegroxl)', '(ADMON 2026 TAPICERIA)'],
  ['Snapshot Local (27/11/2026)', 'Snapshot Local (30/11/2026)']
];

for (const [bad, good] of replacements) {
  html = html.replaceAll(bad, good);
}

// 3. Upgrade Typography to Plus Jakarta Sans & JetBrains Mono (Impeccable Operate Mode)
html = html.replace(
  '<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />',
  '<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600;700&display=swap" rel="stylesheet" />'
);

html = html.replace(
  "font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;",
  "font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;"
);

// 4. Impeccable Operate Mode: Focus-visible, anti-slop solid brand mark, and tabular monospace
html = html.replace(
  '.tabular { font-variant-numeric: tabular-nums; }',
  '.tabular { font-variant-numeric: tabular-nums lining-nums; font-family: "JetBrains Mono", monospace; letter-spacing: -0.01em; }\n    :focus-visible { outline: 2px solid var(--primary); outline-offset: 2px; }'
);

html = html.replace(
  'background: linear-gradient(135deg, #1e3a8a, #0f766e);',
  'background: #1e3a8a; box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.16);'
);

// 5. Enhance Title & Subtitle
html = html.replace(
  '<title>Montenegro · ADMON 2026 · Dashboard Financiero Ejecutivo</title>',
  '<title>Montenegro · ADMON 2026 Tapicería · Control Financiero</title>'
);

html = html.replace(
  '<div class="brand-title">Montenegro · ADMON 2026 · Control Financiero</div>',
  '<div class="brand-title">Montenegro · ADMON 2026 Tapicería</div>'
);

html = html.replace(
  '<div class="brand-sub" id="subtitleInfo">5 Cuentas · Saldos de Inicio separados · Moneda COP</div>',
  '<div class="brand-sub" id="subtitleInfo">Control Financiero Ejecutivo · 5 Cuentas Consolidadas</div>'
);

// 6. Two-digit year normalization logic in JS
const oldYearCheck = 'if (n >= 2020 && n <= 2028) return { year: n, fixed: false };';
const newYearCheck = 'if (String(y).length === 2 && n >= 20 && n <= 35) return { year: 2000 + n, fixed: false };\n      if (n >= 2020 && n <= 2028) return { year: n, fixed: false };';
html = html.replace(oldYearCheck, newYearCheck);

// 7. Inject fresh snapshot data
html = html.replace('__INITIAL_DATA_JSON__', snapshotJson);

fs.writeFileSync(outputPath, html, 'utf8');
console.log('Successfully generated polished index.html:', fs.statSync(outputPath).size, 'bytes');
