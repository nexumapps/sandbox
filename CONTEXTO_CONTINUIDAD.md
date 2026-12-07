## V6.0.80beta — filtros de Histórico revisados
- Un único buscador; selector permite buscar en cualquier dato o en varios campos simultáneamente. Se retiraron los campos individuales.
- Categoría, estado y origen son filtros de selección múltiple.
- Períodos como Contabilidad y selección de fecha de entrada o salida.
- Solo Sandbox; no se modificó Main ni Supabase.

## V6.0.79beta — estado y decisiones
- Histórico: filtros específicos por Ticket ID, Equipo ID, cliente/CID/contacto, equipo/modelo, técnico y fechas de entrada o salida (rango Desde/Hasta). Se combinan con búsqueda general y filtros de categoría, estado y origen.
- Borrado: se permite eliminar un ticket aunque tenga pagos (incluidos anulados), con confirmación explícita de que se elimina también el historial de pagos y deja de contabilizarse; se registra la operación de borrado para sincronización.
- Alcance: solo Sandbox; no se modificó Main ni Supabase. No hubo cambios de esquema.

# CONTEXTO DE CONTINUIDAD — NEXUM
**Última actualización:** 2026-12-05  
**Repositorio:** `nexumapps/sandbox`  
**Rama:** `main`  
**Versión registrada en el código:** `6.0.72beta`

> Este documento sirve para retomar el trabajo en otro chat o sesión. Antes de modificar código o datos, comprobar el estado real del repositorio y contrastarlo con este registro. Las tareas marcadas como pendientes no deben darse por realizadas.

## 1. Reglas de trabajo y límites

1. Desarrollar y probar primero en **Sandbox**. No modificar `nexumapps/nexumapps.github.io` (NEXUM ONE Main) sin autorización expresa.
2. Mantener los cambios pequeños, reversibles y documentados. Evitar refactorizaciones ajenas a la tarea.
3. No modificar el esquema ni los datos de Supabase sin presentar antes el impacto concreto y obtener autorización expresa.
4. La versión Sandbox y NEXUM ONE Main utilizan actualmente el mismo proyecto/datos de Supabase. Por tanto, que el código esté solo en Sandbox **no significa que los datos estén aislados**.
5. La versión antigua de Main no reconoce el estado `Pendiente de pago`. No sincronizar registros reales con ese estado al proyecto compartido mientras Main no haya sido actualizado y validado.
6. Comunicar con claridad qué se cambió, qué se probó y qué no se pudo probar. No afirmar que GitHub Pages está desplegado o que una prueba visual pasó sin verificarlo.

## 2. Estado actual

- PR #2 (`feature/historial-pagos-tickets`) fue integrado mediante squash en `main`.
- Versión: `6.0.72beta`.
- `version.txt`, `APP_VERSION` en `app.js` y título de `index.html` quedaron en `6.0.72beta`.
- Service worker: caché `nexum-v153`.
- Después de integrar el PR se hizo una corrección CSS en `styles.css`: el panel de saldo de pagos utiliza `var(--bg)` en lugar del token inexistente `var(--soft)`. No se afirma que el token `--soft` haya sido eliminado de todo el CSS.
- NEXUM ONE Main no fue modificado.
- No se modificó el esquema ni los datos de Supabase.
- El despliegue efectivo de GitHub Pages no fue comprobado.
- No se realizó todavía una prueba visual completa en navegador o Android.

## 3. Cambios implementados: registro de pagos por ticket

### Archivos principales
- `payments-core.js`: lógica pura del libro de pagos.
- `payments-ui.js`: interfaz y acciones de pagos.
- `index.html`: carga de los módulos antes de `app.js`, diálogo de pagos y campo de pago inicial.
- `styles.css`: estilos de historial, filas, diálogo y estado pendiente de pago.
- `sw.js`: inclusión de los nuevos archivos y actualización de caché/recursos.
- `app.js`: integración con tickets, detalle, contabilidad, filtros, sincronización y cálculos.
- `CHANGELOG.md`: registro de versión.
- `PAYMENTS_DESIGN.md`: documento de diseño.
- Pruebas: `tests/payments-core.test.cjs` y `tests/payment-ledger-contract.test.cjs`.

### Modelo de datos
Los pagos se guardan dentro del propio ticket; no son movimientos ECN ni una nueva entidad de Supabase.

Campos del ticket:
- `paymentLedgerMode: "tracked"`
- `pagos[]`

Cada pago conserva, entre otros datos:
- `paymentId` único
- `fecha`, `cantidad`, `moneda`, `tasa`
- `estado`: `confirmado` o `anulado`
- `notas`, `origen`, fechas de creación/actualización
- `historial` de auditoría

El historial se incluye en el payload del ticket y en las copias JSON existentes. No se creó una entidad independiente ni se cambió el esquema de Supabase.

### Reglas funcionales implementadas
- En un ticket nuevo se puede introducir un pago inicial opcional.
- El pago inicial debe ser positivo para registrarse y no puede superar el Precio Final.
- El Precio Final representa el importe total acordado y **no se modifica** al registrar abonos.
- Total Pagado es la suma de pagos confirmados; el saldo es Precio Final menos lo recibido.
- Se pueden corregir o anular pagos; ambas acciones dejan auditoría. No se borran pagos físicamente.
- Los pagos anulados siguen visibles, pero no cuentan como ingreso.
- No se permite registrar un importe superior al saldo pendiente.
- No se permite eliminar un ticket que tenga registros de pago, incluso si están anulados. La protección también se aplica a eliminaciones remotas.
- La confirmación de restablecimiento total informa del número de operaciones de pago asociadas antes de eliminar los datos.
- El historial de pagos se muestra en el detalle del ticket en cualquier estado.
- Los tickets antiguos sin seguimiento no reciben pagos supuestos: se informa que su historial previo no fue registrado y se permite activar el seguimiento indicando explícitamente importe recibido y fecha.
- Al activar seguimiento en un ticket antiguo, el usuario debe introducir el importe histórico realmente cobrado. Si se introduce cero, el ingreso heredado deja de contabilizarse y el ticket pasa a considerarse no cobrado. **No introducir cero salvo que sea correcto.**
- Si un ticket antiguo no tiene tasa CUP, la activación utiliza `rememberedRate()` y la guarda en el ticket.
- Los pagos nuevos se pueden registrar en cualquier ticket con seguimiento activo y saldo positivo, sin depender del estado del ticket.
- Al completar el saldo de un ticket `Pendiente de pago`, el estado pasa a `Entregado / Conforme`.
- Si corregir o anular un pago vuelve a abrir una deuda, el ticket puede volver a `Pendiente de pago`.
- La reentrada por garantía está disponible también desde `Pendiente de pago`.

### Estado operativo y financiero
- `Pendiente de pago` significa que el equipo salió del taller, pero queda una deuda o un pago parcial.
- Es un estado operativamente cerrado, pero financieramente no liquidado.
- Para establecer un estado final siguen aplicándose las validaciones existentes de técnico y fecha de salida, además del Precio Final positivo para el estado pendiente.
- Si se intenta dejar como entregado un ticket con precio positivo y pago parcial o cero, la lógica lo encamina a `Pendiente de pago`.

## 4. Contabilidad

- Los tickets con seguimiento activo generan una fila por cada pago, usando la fecha real del cobro.
- Cada fila enlaza con el ticket original en Histórico.
- Los pagos anulados son visibles, pero excluidos de los ingresos y sus totales.
- Los tickets antiguos sin seguimiento conservan su fila heredada hasta que el usuario active el seguimiento.
- Los movimientos ECN manuales continúan independientes. No se generan movimientos ECN por pagos de tickets.
- Los ingresos se calculan a partir de cobros confirmados más los ingresos heredados de tickets aún no convertidos al seguimiento.
- `economyUnified()` aplana los pagos para presentarlos en Contabilidad.
- `ticketEconomy()` usa el importe realmente cobrado para ingresos de tickets con seguimiento, pero conserva el Precio Final para cálculos de importe bruto/margen esperado.
- `economyBalancePhysical()` distribuye proporcionalmente la asignación de devoluciones según lo cobrado.
- La tarjeta «Margen» ahora muestra `ticketMargin`, corrigiendo el uso anterior de `s.emIn`.
- Los filtros contables conservan la lógica acordada: OR dentro de cada grupo de selección y AND entre grupos. El botón para limpiar filtros debe permanecer visible fuera del panel plegable.

## 5. Sincronización y conflictos

- Los pagos viajan dentro del payload de la entidad existente `ticket`; no hay una entidad nueva.
- La sincronización existente conserva los campos adicionales del ticket.
- Si dos dispositivos agregan pagos diferentes al mismo ticket y todos los demás campos del ticket coinciden, la interfaz de conflicto puede ofrecer «Combinar pagos» cuando los `paymentId` sean distintos.
- Si ambos dispositivos modificaron el mismo pago, o cambiaron otros campos del ticket, no se hace combinación automática; se conserva la resolución manual local/remota.
- `mergeTicketPaymentConflict()` actualiza el ticket local y encola la operación combinada contra la versión remota.
- **Riesgo de compatibilidad:** Main antiguo no entiende `Pendiente de pago`. Como Main y Sandbox comparten Supabase, no utilizar sincronización real con tickets nuevos en ese estado hasta actualizar y validar Main o disponer de un entorno de datos aislado.

## 6. Validaciones realizadas

Se ejecutó en esta sesión:
- Comprobación sintáctica de `app.js`, `payments-core.js` y `payments-ui.js`.
- Pruebas de lógica y contrato/integración mediante un entorno JS con `require`/lecturas de archivos simuladas; las aserciones pasaron.
- Los archivos de prueba también están en el repositorio para ejecución normal:
  ```bash
  node tests/payments-core.test.cjs
  node tests/payment-ledger-contract.test.cjs
  ```

No se realizó:
- Prueba visual completa en navegador ni en Android.
- Prueba real de sincronización entre dos dispositivos.
- Validación de despliegue de GitHub Pages.
- Prueba con datos productivos ni migración masiva de tickets históricos.

## 7. Tareas pendientes — orden recomendado

### Prioridad 1: validar Sandbox sin riesgo para los datos reales
1. Confirmar el estado del despliegue de GitHub Pages para `nexumapps/sandbox` y verificar que la aplicación sirve `6.0.72beta`.
2. Ejecutar la aplicación en navegador y en Android: alta de ticket, detalle, diálogo de pago, corrección, anulación, filtros contables y navegación al Histórico.
3. Probar el flujo contable con datos de prueba aislados: por ejemplo, Precio Final 1000, cobro inicial 100, segundo cobro 500 y pago final 400. Verificar fechas, saldo, estado y totales.
4. Probar ticket antiguo sin seguimiento: activar con importe histórico real y fecha correcta; verificar que el ingreso heredado no se duplique ni desaparezca incorrectamente.
5. Verificar la exportación e importación de una copia JSON con pagos e historial de auditoría.
6. Probar conflictos de sincronización en entorno aislado: pagos distintos, mismo pago editado en dos dispositivos y cambios concurrentes en otros campos. No usar datos compartidos reales para esta prueba.

### Prioridad 2: compatibilidad de Main y datos compartidos
7. Diseñar la actualización correspondiente de NEXUM ONE Main para que reconozca `Pendiente de pago`, el libro de pagos, la contabilidad por cobro y las reglas de sincronización.
8. Antes de desplegar Main, comprobar compatibilidad de versiones y hacer un plan de reversión.
9. No activar el uso productivo sincronizado de pagos/estado nuevo hasta que ambas versiones sean compatibles o exista separación efectiva de datos.

### Prioridad 3: revisión funcional y documental
10. Revisar con pruebas reales los cálculos de margen, devoluciones y conversión de monedas/tasas por pago.
11. Revisar accesibilidad y presentación en pantallas móviles, especialmente el diálogo y las filas de historial.
12. Mantener este documento actualizado después de cada cambio importante: versión, commit/PR, archivos modificados, pruebas, riesgos y tareas pendientes.

## 8. Decisiones de negocio que no deben cambiarse accidentalmente

- Precio Final = total acordado por el trabajo original.
- Total Pagado = suma acumulada realmente recibida.
- Los abonos no modifican Precio Final.
- No contar Precio Final repetidamente como ingreso: los ingresos se reconocen por cada cobro y su fecha.
- Anular un cobro no lo convierte en ingreso.
- Los tickets históricos sin precio no se consideran automáticamente deudores ni pagados: pueden corresponder a garantías, favores o trabajos sin cargo.
- Los tickets con pagos conservan su historial; no se eliminan permanentemente.
- Los pagos de tickets no generan movimientos ECN independientes.
- Los movimientos ECN manuales siguen siendo una categoría separada.
- El historial de pagos debe poder consultarse en todos los estados del ticket.

## 9. Puntos de entrada útiles del código

Funciones/zonas relevantes para continuar la revisión:
- `economySummary()`, `economyInPeriod()`, `economyUnified()`, `renderEconomy()`
- `ticketEconomy()`, `economyBalancePhysical()`
- `openEconomyTicket()`, `saveEconomyTicket()`
- `examine(ticketId)` — abre el detalle del ticket en Histórico
- `save()`, `queueChangedRecords()` — guardado y cola de sincronización
- `mergeTicketPaymentConflict()` — combinación de conflictos de pagos

## 10. Cómo retomar en un chat nuevo

Comenzar leyendo este archivo y `PAYMENTS_DESIGN.md`. Después comprobar la rama `main`, `version.txt`, el estado de los archivos y los últimos commits. Preguntar o confirmar qué tarea pendiente desea abordar el usuario. No repetir la implementación ya integrada ni asumir que las tareas de validación están completas.


## 11. Auditoría integral de integración — 2026-12-05

### Alcance revisado
Se revisó la rama `main` de Sandbox y los puntos de integración del libro de pagos: `app.js`, `payments-core.js`, `payments-ui.js`, `index.html`, `styles.css`, `sw.js`, `version.txt`, `CHANGELOG.md` y las pruebas `tests/payments-core.test.cjs` y `tests/payment-ledger-contract.test.cjs`.

Se inspeccionaron específicamente:
- Carga de scripts y disponibilidad de `window.NexumPayments` antes de ejecutar `app.js`.
- Modelo `paymentLedgerMode` / `pagos[]`, conversión CUP/USD, total pagado, saldo, corrección y anulación auditadas.
- Alta de ticket con pago inicial, activación del historial en tickets antiguos, detalle de Histórico y acciones del diálogo.
- Estados finales, validación de salida/técnico y transición entre `Pendiente de pago` y `Entregado / Conforme`.
- Contabilidad unificada: pagos por fecha real, exclusión de anulados, enlaces al ticket y separación de movimientos ECN.
- Cálculos de `ticketEconomy`, `economySummary`, `economyBalancePhysical` y margen.
- Sincronización del payload del ticket, cola de operaciones, recepción remota, bandeja de revisión y combinación por `paymentId`.
- Caché PWA y referencias de recursos.

### Hallazgos y correcciones en V6.0.73beta
1. **Protección del Precio final desde Economía:** `saveEconomyTicket()` permitía reducir el Precio final por debajo de los pagos confirmados, a diferencia de `saveEdit()`. Se añadió la misma protección basada en `NexumPayments.totalPaid()` antes de modificar el ticket.
2. **Estadísticas:** el gráfico «Estados finales comparados» no incluía la categoría `Pendiente de pago`. Se añadió una fila específica y su tono naranja. Se mantiene como estado operativamente cerrado, no como equipo activo.
3. **CSS del panel de pagos:** se verificó que `--soft` sí está definida en los temas claro y oscuro (y en el tema oscuro del sistema); no requería corrección.
4. Se actualizó `APP_VERSION`, título/versión visible, `version.txt`, referencia de `app.js` a `v=144`, caché del service worker a `nexum-v154` y `CHANGELOG.md`.
5. Se ampliaron las aserciones de `tests/payment-ledger-contract.test.cjs` para cubrir las dos correcciones.

### Resultado y límites de la auditoría
- Se completó una revisión estática de los módulos y de los principales puntos de llamada/dependencia relacionados con pagos y economía.
- No se modificó el esquema ni los datos de Supabase durante esta auditoría.
- No se modificó `nexumapps/nexumapps.github.io` (Main).
- Las pruebas previas de lógica/contrato ya estaban registradas como satisfactorias para V6.0.72beta. Las nuevas aserciones y los cambios de V6.0.73beta **no se han ejecutado en un navegador/Node en esta sesión**; deben considerarse pendientes de ejecución.
- No se ha realizado prueba visual, prueba Android ni sincronización real entre dos dispositivos. El usuario realizará ahora la comprobación visual en Sandbox.

### Comprobación visual solicitada al usuario
1. Abrir Sandbox y confirmar que muestra `V6.0.73beta`.
2. Revisar Histórico: detalle del ticket, historial de pagos, total pagado, saldo, auditoría y acciones.
3. Revisar Contabilidad: pagos históricos por fecha, pagos anulados visibles pero excluidos de ingresos y movimientos ECN independientes.
4. Revisar Estadísticas: «Pendientes de pago» aparece en «Estados finales comparados» y no se suma a equipos activos.
5. Revisar el diálogo de Economía: intentar bajar el Precio final por debajo de lo ya cobrado; debe impedir guardar y conservar los datos originales.
6. Probar la presentación en pantalla móvil y, si es posible, tema claro y oscuro.

No activar sincronización productiva adicional ni modificar Main hasta que el usuario comunique el resultado de esta comprobación y se evalúe la compatibilidad entre versiones.


## 12. Ajuste visual de Contabilidad — 2026-12-05 (V6.0.74beta)

### Observación del usuario
En Android, la nueva vista de Contabilidad mostraba pagos como tarjetas independientes con menos información que la tarjeta económica anterior. Los tickets antiguos sin libro de pagos conservaban la distribución anterior, produciendo una mezcla visual difícil de interpretar. El usuario solicitó conservar la estética anterior: tarjeta por ticket con botón «Examinar» y, dentro del detalle, acceso «Ver ticket en Histórico».

### Cambios aplicados en Sandbox
- La lista de Contabilidad ahora se construye por ticket, no por pago. Los pagos de un mismo ticket quedan agrupados y no generan tarjetas repetidas.
- Se conserva el diseño `economyCard()` con inversión, ganancia total, tasa, incremento del taller, impacto total, estado y técnico.
- Para tickets con libro de pagos se añade un resumen con total cobrado, saldo pendiente y cantidad de operaciones.
- El botón «Examinar» abre el diálogo de Economía, donde se integra `paymentHistoryMarkup()` con todas las operaciones, estados, auditoría y acciones de pago.
- Dentro del diálogo se añade «Ver ticket en Histórico».
- El período filtra las tarjetas por fecha de al menos un pago del ticket, pero el historial dentro de Examinar conserva todos los pagos del ticket.
- Los movimientos ECN continúan como tarjetas independientes.
- Se mantiene `economyUnified()` para los cálculos de ingresos por fecha de cada pago; `economyDisplayRows()` solo cambia la presentación.
- Actualizados estilos responsive, versión `6.0.74beta`, `app.js?v=145`, caché `nexum-v155` y changelog.

### Pendiente de validación
- Ejecutar pruebas de contrato y lógica.
- Comprobar visualmente en Android tickets antiguos y migrados, con uno o varios pagos y pagos anulados.
- Verificar filtros temporales, acciones de pago, acceso a Histórico y movimientos ECN.
- No se modificó Main ni Supabase.


## 13. Simplificación de textos y sincronización automática — 2026-12-05 (V6.0.75beta)

### Solicitud del usuario
- Reducir textos explicativos en toda la interfaz: mensajes cortos, directos y solo cuando aporten algo.
- Mover explicaciones secundarias a botones circulares «?» que desplieguen una ayuda breve.
- Investigar y corregir la sincronización automática, que en ocasiones parece repetirse muchas veces en un instante.

### Corrección técnica aplicada en Sandbox
- Hallazgo: `run()` comprobaba `window.NexumSyncBusy`, pero esperaba a `NexumAuthSession.refresh()` antes de activar el bloqueo. Varias llamadas simultáneas podían superar la comprobación y quedar esperando el refresco; al resolverse, podían iniciar sincronizaciones paralelas.
- `run()` ahora adquiere el bloqueo inmediatamente, antes del primer `await`, y comparte una única promesa de ejecución (`syncRunPromise`) para evitar ejecuciones simultáneas.
- Los cambios locales que ocurren durante una sincronización se agrupan y se programa un único envío al finalizar.
- Se mantiene el pull periódico y el procesamiento de operaciones pendientes; no se desactiva la sincronización automática.
- En sincronización, cuenta, taller, paleta y categorías se acortaron textos y se añadieron ayudas circulares «?» donde la explicación puede ser secundaria.

### Archivos/versiones
- `app.js`: `6.0.75beta`, bloqueo single-flight y agrupación de autoenvíos.
- `index.html`: textos compactos y ayudas contextuales.
- `styles.css`: estilo de ayuda circular.
- `sw.js`: caché `nexum-v156`, `app.js?v=146`, `styles.css?v=117`.
- `version.txt` y `CHANGELOG.md` actualizados.

### Pendiente
- Ejecutar pruebas automatizadas y revisión sintáctica.
- Comprobar en Android si desaparecen las sincronizaciones repetidas y si los cambios locales siguen enviándose sin pérdida.
- Continuar el inventario de textos explicativos en las demás pantallas y trasladar solo los realmente secundarios a «?».
- No se modificó Main ni Supabase.


## 14. Corrección del ciclo automático cada ~2 segundos — 2026-12-05 (V6.0.76beta)

### Reporte de prueba del usuario
- Tras instalar `6.0.75beta`, el indicador/proceso de sincronización seguía repitiéndose aproximadamente cada 2 segundos.

### Segunda causa localizada
- La consulta remota periódica está configurada cada 30 segundos; por sí sola no explica la repetición de 2 segundos.
- `scheduleAutoPush()` establecía `autoPushRequested=true` incluso cuando no había operaciones pendientes.
- Si el temporizador vencía mientras `window.NexumSyncBusy` estaba activo, retornaba conservando esa bandera.
- El evento `nexum-sync-idle` volvía a programar el envío por la bandera conservada, aunque la bandeja estuviera vacía. El debounce de 1400 ms podía generar un ciclo repetitivo cercano a 1,4–2 s.

### Corrección aplicada
- `scheduleAutoPush()` ahora exige al menos una operación con `status === "pending"` antes de programar un envío.
- Repite la comprobación inmediatamente antes de ejecutar `run()`.
- Si no hay pendientes, cancela el temporizador y limpia `autoPushRequested`.
- Si sí hay pendientes y otra sincronización está ocupada, conserva la solicitud para reintentarlo al terminar.
- Se mantiene la recepción remota periódica cada 30 segundos y el envío automático de cambios reales.

### Archivos/versiones
- `app.js`: `6.0.76beta`, `app.js?v=147`.
- `index.html`: versión visible `6.0.76beta`.
- `sw.js`: caché `nexum-v157`.
- `version.txt`, `CHANGELOG.md` y prueba de contrato actualizados.

### Pendiente
- Instalar y probar en Android que el ciclo repetitivo desapareció.
- Comprobar envío automático con un cambio local real y recepción remota con otro dispositivo.
- No se modificó Main ni Supabase.


## 15. Filtros de Contabilidad — 2026-12-05 (V6.0.77beta)

### Cambios aplicados en Sandbox
- Período personalizado con fechas «Desde» y «Hasta», ambas inclusivas.
- Filtro de moneda: todas, CUP o USD. En tickets con libro de pagos, se consideran las monedas de cada pago del período.
- Filtro de tipo: todos, tickets/pagos o movimientos ECN.
- Los filtros de fecha delimitan también los indicadores económicos y los totales de entradas/salidas ECN. Los filtros de moneda y tipo se aplican a la lista, no alteran los indicadores generales.
- Se conserva la tarjeta agrupada por ticket, el botón «Examinar» y el historial íntegro de pagos.
- Se valida que la fecha inicial no sea posterior a la final y se incorpora «Limpiar filtros».

### Archivos y versión
- `app.js`: filtros y versión interna 6.0.77beta.
- `index.html`: versión visible, `styles.css?v=118`, `app.js?v=148`.
- `styles.css`: ajustes de separación de controles.
- `sw.js`: caché `nexum-v158`.
- `version.txt`: 6.0.77beta.

### Validación pendiente
- Ejecutar pruebas automatizadas y revisión sintáctica.
- Probar en Android fechas personalizadas, límites inclusivos, filtros CUP/USD, tickets con pagos en monedas distintas, movimientos ECN y combinación de filtros.
- Confirmar que los indicadores cambian con el período, pero no con moneda/tipo, según el alcance descrito.
- No se modificó Main ni Supabase.


## 16. Textos breves y ayudas contextuales — 2026-12-05 (V6.0.78beta)

- Se acortaron descripciones de Inicio, Nuevo ticket, Cola, Histórico, Estadísticas y Revisión de sincronización.
- Las explicaciones de campos obligatorios, pago inicial, tasa de cambio y fotos se movieron a iconos «?» usando el componente visual contextual ya existente.
- No se alteró lógica de negocio, datos, Supabase ni sincronización.
- Archivos: `index.html`, `sw.js`, `CHANGELOG.md`, `CONTEXTO_CONTINUIDAD.md`.
- Versión visible: 6.0.78beta; recursos `app.js?v=149`, `styles.css?v=119`, caché `nexum-v159`.
- Pendiente de comprobación visual en Android.
