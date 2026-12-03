# Montenegro · Dashboard Financiero Ejecutivo

> **Sistema de control y análisis financiero para ADMON 2026 TAPICERIA.**  
> Diseñado bajo estándares **Impeccable UI** (Modo Operate): alta scanabilidad, números tabulares, tipografía ejecutiva y cero "AI slop".

🌐 **Acceso al Dashboard en Vivo:**  
👉 **[https://kamiloia.github.io/montenegroxl-dashboard/](https://kamiloia.github.io/montenegroxl-dashboard/)**

---

## 🏦 Cuentas y Entidades Analizadas

El sistema consolida y clasifica automáticamente los movimientos de 5 entidades bancarias y de caja:

1. **BANCO CAMILO** (gid: `33960378`)
2. **BANCO DAVID V** (gid: `1304527347`)
3. **BANCO FABRICA MONTENEGRO** (gid: `1211553893`)
4. **$$CAJA GENERAL** (gid: `1936287459`)
5. **DAVIVIENDA FABRICA** (gid: `1448093256`)

---

## ✨ Características y Principios de Diseño (Impeccable)

- **Modo Superficie `Operate`:** Estabilidad, densidad de información y lectura rápida de cifras para toma de decisiones ejecutivas.
- **Tipografía Calibrada:** `Plus Jakarta Sans` para jerarquía limpia y `JetBrains Mono` con `font-variant-numeric: tabular-nums` para alineación perfecta de cifras en COP.
- **Paleta Restringida y Anti-Slop:** Fondos en slate cálido, contraste WCAG AA/AAA, sin degradados genéricos; verde esmeralda para ingresos y rojo carmesí para egresos.
- **Doble Modo Claro / Oscuro:** Persistente en `localStorage` con sombras tintadas y superficies profundas.
- **Separación de Saldos de Inicio:** Los saldos iniciales de cada mes se aíslan de los ingresos operativos para evitar duplicidad, mostrándose en un panel auditable.
- **Filtros Multi-Dimensión:** Año, Mes (multi-selección), Clasificación, Proveedor/Cliente, Autorizador, Ebanistería y Búsqueda textual.
- **Gráficas Interactivas:**
  - Evolución mensual de Ingresos vs. Egresos y Flujo Neto
  - Distribución de Egresos por Clasificación (Donut interactivo)
  - Comparativo consolidado por Cuenta
  - Top 10 Proveedores y Top 10 Fuentes de Ingreso
- **Exportación:** CSV filtrado con BOM UTF-8 y vista optimizada para impresión / PDF.

---

## ⚡ Actualización de Información Eficiente

Tienes **dos opciones** para mantener los datos al día:

### Opción 1: Actualizador Automático en 1 Clic (Recomendado)

En tu terminal PowerShell, dentro de la carpeta del proyecto:

```powershell
.\update-dashboard.ps1
```

Este script ejecuta en ~15 segundos:
1. Conexión y descarga directa de las 5 hojas desde Google Drive (`gsheets`).
2. Normalización de fechas, monedas y conceptos.
3. Compilación del snapshot en `index.html`.
4. Envío automático de commit y despliegue instantáneo en **GitHub Pages**.

---

### Opción 2: Conexión en Vivo vía Google Apps Script

El repositorio incluye el conector listo en [`apps-script/Code.gs`](apps-script/Code.gs).

1. Abre tu hoja de cálculo **ADMON 2026 TAPICERIA** en Google Sheets.
2. Ve a **Extensiones → Apps Script**.
3. Pega el código de `Code.gs` y haz clic en **Implementar → Nueva implementación → Aplicación web**.
4. En el dashboard, haz clic en el botón de estado o en **Sincronizar** e ingresa la URL generada. ¡El dashboard se actualizará en tiempo real al abrirse!

---

## 📁 Estructura del Repositorio

```
├── index.html               # Dashboard completo (autocontenido con snapshot offline-first)
├── update-dashboard.ps1     # Script de actualización eficiente de 1 clic
├── build_impeccable.js      # Compilador con reglas de diseño Impeccable
├── apps-script/
│   └── Code.gs              # Conector web Apps Script para Google Sheets
└── README.md                # Documentación oficial
```
