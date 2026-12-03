# Montenegro · Disponibilidad y flujo de caja

[Tablero público](https://kamiloia.github.io/montenegroxl-dashboard/)

El tablero muestra totales mensuales en COP, el último disponible por cuenta al corte elegido y su suma. El flujo consolidado excluye pares únicos de traslados identificados entre las cinco cuentas. Los movimientos con fecha inválida, futura o anterior al período de origen quedan fuera y el tablero indica cuántos son.

## Activar el botón Actualizar

1. En una cuenta de Google con lectura de ADMON 2026 TAPICERIA, crea un proyecto independiente de Apps Script y copia [Code.gs](apps-script/Code.gs).
2. En Configuración del proyecto, agrega la propiedad de secuencia de comandos `SPREADSHEET_ID` con el ID de la hoja de cálculo.
3. Implementa una aplicación web que se ejecute como la cuenta que la implementa. Selecciona acceso para «Cualquier persona». Su respuesta contiene únicamente totales agregados.
4. Coloca la URL de implementación que termina en `/exec` en la constante `source` de [index.html](index.html). El sitio consulta ese servicio exclusivamente cuando se pulsa **Actualizar**.

El HTML inicia con una copia de los totales disponibles cuando se publicó. Si el servicio falla, conserva la última vista válida de la sesión.
