const fs = require('fs');

const templatePath = 'C:/Users/123/.gemini/antigravity/scratch/montenegroxl-dashboard/index.template.html';
const jsonPath = 'C:/Users/123/.gemini/antigravity/brain/6ffc91bd-0810-431b-b211-1868e0798465/scratch/admon2026/initial_sheets.json';
const outputPath = 'C:/Users/123/.gemini/antigravity/scratch/montenegroxl-dashboard/index.html';

let html = fs.readFileSync(templatePath, 'utf8');
const snapshotJson = fs.readFileSync(jsonPath, 'utf8');

// 1. Spreadsheet ID -> ADMON 2026 TAPICERIA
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
  ['Snapshot Local (27/11/2026)', 'Snapshot Local (02/12/2026)']
];

for (const [bad, good] of replacements) {
  html = html.replaceAll(bad, good);
}

// 3. Impeccable Operate Mode: Typography (Plus Jakarta Sans + JetBrains Mono)
html = html.replace(
  '<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />',
  '<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600;700&display=swap" rel="stylesheet" />'
);

html = html.replace(
  "font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;",
  "font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;"
);

// 4. Impeccable Color & Neutrals (tinted slate, restrained palette)
html = html.replace('--bg: #f4f6fa;', '--bg: #f6f7f9;');
html = html.replace('--bg: #0b1120;', '--bg: #0a0f1c;');

// 5. Impeccable Operate Mode: Tabular numbers, focus-visible, anti-slop brand mark, and spatial rhythm
const impeccableCss = `.tabular { font-variant-numeric: tabular-nums lining-nums; font-family: "JetBrains Mono", monospace; letter-spacing: -0.01em; }
    :focus-visible { outline: 2px solid var(--primary); outline-offset: 2px; }
    .section-head {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-top: 28px;
      margin-bottom: 12px;
    }
    .section-head:first-of-type { margin-top: 20px; }
    .section-label {
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--text-subtle);
      white-space: nowrap;
    }
    .section-rule {
      height: 1px;
      flex: 1;
      background: var(--border);
    }
    .controls-cluster {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .summary-cluster {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .analysis-cluster {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    .ledger-cluster {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }`;

html = html.replace('.tabular { font-variant-numeric: tabular-nums; }', impeccableCss);

// Replace container monotonous gap with deliberate rhythm
html = html.replace(
  `.container {
      max-width: 1480px;
      margin: 0 auto;
      padding: 20px 24px 48px;
      display: flex;
      flex-direction: column;
      gap: 18px;
    }`,
  `.container {
      max-width: 1480px;
      margin: 0 auto;
      padding: 20px 24px 56px;
      display: flex;
      flex-direction: column;
      gap: 0;
    }`
);

// Anti-slop solid brand mark
html = html.replace(
  'background: linear-gradient(135deg, #1e3a8a, #0f766e);',
  'background: #1e3a8a; box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.16);'
);

// Comfortable touch target on pills
html = html.replace(
  '.pill-btn {\n      padding: 4px 10px;',
  '.pill-btn {\n      min-height: 30px;\n      padding: 4px 11px;'
);

// 6. Title & Brand Hierarchy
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

// 7. Reorganize Main DOM into Semantic Information Clusters (Impeccable Layout)
html = html.replace(
  '  <main class="container">\n    <!-- Account Selector Tabs -->',
  '  <main class="container">\n    <div class="controls-cluster">\n    <!-- Account Selector Tabs -->'
);
html = html.replace(
  '    </section>\n\n    <!-- KPI Cards -->',
  '    </section>\n    </div>\n\n    <div class="section-head"><span class="section-label">01 · Resumen Ejecutivo y Cuentas</span><span class="section-rule"></span></div>\n    <div class="summary-cluster">\n    <!-- KPI Cards -->'
);
html = html.replace(
  '    <!-- Primary Charts -->',
  '    </div>\n\n    <div class="section-head"><span class="section-label">02 · Análisis de Flujo, Categorías y Rankings</span><span class="section-rule"></span></div>\n    <div class="analysis-cluster">\n    <!-- Primary Charts -->'
);
html = html.replace(
  '    <!-- Opening Balances Transparency Strip -->',
  '    </div>\n\n    <div class="section-head"><span class="section-label">03 · Auditoría y Libro de Movimientos</span><span class="section-rule"></span></div>\n    <div class="ledger-cluster">\n    <!-- Opening Balances Transparency Strip -->'
);
html = html.replace(
  '    </section>\n  </main>',
  '    </section>\n    </div>\n  </main>'
);

// 8. Two-digit year normalization logic in JS
const oldYearCheck = 'if (n >= 2020 && n <= 2028) return { year: n, fixed: false };';
const newYearCheck = 'if (String(y).length === 2 && n >= 20 && n <= 35) return { year: 2000 + n, fixed: false };\n      if (n >= 2020 && n <= 2028) return { year: n, fixed: false };';
html = html.replace(oldYearCheck, newYearCheck);

// 9. Inject fresh snapshot data (function replacer avoids $$ -> $ bug in JS String.replace)
html = html.replace('__INITIAL_DATA_JSON__', () => snapshotJson);

fs.writeFileSync(outputPath, html, 'utf8');
console.log('Successfully generated Impeccable index.html:', fs.statSync(outputPath).size, 'bytes');
