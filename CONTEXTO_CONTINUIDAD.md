# ESTADO VIGENTE Y OBJETIVOS — 2026-12-08

> Esta sección prevalece sobre las listas de pendientes antiguas de las secciones históricas. Las secciones 11 en adelante documentan lo que ocurrió en cada versión; sus pendientes reflejan el estado de aquel momento, no necesariamente el actual.

## Resumen del estado actual
- Repositorio de trabajo: `nexumapps/sandbox`, rama `main`.
- Versión actual del código: `6.0.80beta`; `version.txt` e índice visible coinciden.
- Recursos: `app.js?v=151`, `styles.css?v=124`, caché del service worker `nexum-v166`.
- Últimos cambios: filtros simplificados del Histórico, alineación y colores de sus casillas según la paleta; correcciones específicas del modo claro en barra superior y menú lateral.
- NEXUM ONE Main no se ha actualizado. Sandbox y Main siguen compartiendo el proyecto y los datos de Supabase.
- La migración histórica de pagos de 221 tickets de NEXUM ONE/ZERO sí modificó registros de Supabase, con autorización expresa y auditoría. No confundirla con los cambios de interfaz de las versiones posteriores, que no alteraron el esquema ni los datos.
- El usuario probó `6.0.80beta` y comunicó que la versión funciona muy bien. Esta es una validación general del usuario; no equivale a una prueba automatizada ni confirma por sí sola el despliegue de GitHub Pages.

## Objetivos y estado de cumplimiento

| Objetivo | Estado | Resultado / lo que queda |
|---|---|---|
| Libro de pagos por ticket | Implementado | Pagos parciales, saldo, corrección/anulación auditada, pago inicial e historial. |
| Contabilizar ingresos por cobro real | Implementado | Se reconoce cada pago confirmado por su fecha; anulados visibles pero excluidos. |
| Mantener separados pagos de tickets y movimientos ECN | Implementado | Los pagos no crean movimientos ECN ficticios. |
| Presentación de Contabilidad agrupada por ticket | Implementado y revisado por el usuario | Tarjeta por ticket, «Examinar», detalle de pagos y acceso al Histórico. |
| Filtros de Contabilidad | Implementado y confirmado por el usuario | Período personalizado, moneda y tipo; el período también delimita indicadores. |
| Corregir el precio final frente a pagos | Implementado | No permite reducir el precio por debajo de lo ya cobrado. |
| Incluir «Pendiente de pago» en Estadísticas | Implementado en código | Falta validación visual final de la pantalla de Estadísticas. |
| Evitar sincronización repetitiva | Corregido y confirmado por el usuario | Se detuvo el ciclo de autoenvío sin operaciones pendientes; se conserva pull periódico y envío de cambios reales. |
| Simplificar textos y añadir ayudas «?» | Implementado | Falta una revisión visual general para detectar textos o ayudas que aún deban ajustarse. |
| Búsqueda y filtros del Histórico | Implementados | Un buscador; alcance «cualquier dato» o varios campos; categoría, estado y origen multiselección; período y fecha de entrada/salida. |
| Alineación y color de filtros del Histórico | Corregidos y confirmados por el usuario | Casillas alineadas y controles adaptados a la paleta activa. |
| Modo claro | Aplicado y aceptado en la versión probada | Se corrigieron barra superior, menú lateral, textos, iconos y navegación. El usuario probó `6.0.80beta` y valoró muy bien el resultado general. Corregir cualquier detalle adicional solo si aparece en nuevas pruebas. |
| Borrado de tickets con pagos | Implementado con advertencia | Se permite borrar el ticket; la confirmación informa que también desaparece su historial de pagos y su registro contable. |
| Migración de pagos históricos | Completada | 221 tickets migrados; 11 tickets sin precio válido quedaron excluidos. Auditoría registrada. |
| Exportación/importación JSON con pagos | Implementada en el modelo existente; prueba integral pendiente | Verificar copia, restauración e integridad del historial/auditoría. |
| Compatibilidad de Main con pagos y «Pendiente de pago» | Pendiente crítico | Main debe actualizarse y validarse antes de sincronizar productivamente estados nuevos entre ambas versiones. |
| Sincronización real entre dos dispositivos | Pendiente de prueba integral | Probar pagos distintos, edición concurrente del mismo pago y conflictos con otros campos, en entorno aislado. |
| Pruebas integrales de cálculos | Pendiente | Verificar margen, devoluciones, CUP/USD y tasas por pago con casos controlados. |
| Validación completa Android/móvil y despliegue | Pendiente | Confirmar versión servida, pantallas y flujos principales en la instalación real. |

## Próximos trabajos — orden recomendado
1. Preparar la publicación estable `6.1.0` en Main a partir del código validado de Sandbox `6.0.80beta`, siguiendo el protocolo de publicación descrito en la sección «Protocolo de versiones y publicación».
2. Auditar las diferencias entre ambos repositorios y preservar la identidad/configuración de Main; no copiar a ciegas ni publicar hasta terminar la revisión.
3. Comprobar compatibilidad de Main con pagos, `Pendiente de pago`, Contabilidad y sincronización, teniendo presente que ambos entornos comparten Supabase.
4. Ejecutar formalmente las pruebas automatizadas actuales y revisar sintaxis después de los últimos cambios.
5. Probar exportación/restauración JSON con pagos y auditoría.
6. Validar cálculos de margen, devoluciones y conversión de monedas/tasas con datos de prueba.
7. Probar sincronización entre dos dispositivos en un entorno aislado.
8. Confirmar el despliegue de GitHub Pages y la versión realmente recibida por el dispositivo.
9. Después de establecer `6.1.0` en ambos repositorios, comenzar las mejoras pendientes de Estadísticas y Contabilidad en Sandbox.

## Reglas vigentes
- Sandbox primero. No modificar Main sin autorización expresa.
- No modificar esquema ni datos de Supabase sin explicar el impacto y obtener autorización expresa.
- Main y Sandbox comparten actualmente proyecto/datos de Supabase; los cambios de código en Sandbox no aíslan los datos.
- No activar sincronización productiva de estados/pagos nuevos hasta resolver la compatibilidad de Main.
- No afirmar que una prueba, despliegue o validación visual pasó si no se comprobó.
- El borrado de un ticket con pagos es destructivo: elimina también el historial de pagos asociado. La confirmación debe advertirlo claramente.
- Mantener intactas las reglas económicas descritas en la sección 8.

---


## Protocolo de versiones y publicación — regla acordada el 2026-12-08

### Función de cada repositorio
- **Sandbox** es el entorno de desarrollo, pruebas y validación. No es una edición funcional distinta ni una rama que deba acumular cambios exclusivos después de cada publicación.
- **Main** es la versión estable de uso.
- Se desarrolla y corrige primero en Sandbox. Cuando el usuario valida la versión, se copia a Main el código y los recursos correspondientes, sin introducir cambios funcionales adicionales durante la publicación.
- Después de publicar, **Sandbox y Main deben quedar iguales en código funcional y versión**. Sandbox se convierte en la base limpia del siguiente ciclo de desarrollo.
- No conservar divergencias intencionales entre ambos repositorios. Si existe algún archivo o configuración propia de cada entorno (por ejemplo, identidad, URL o ajustes de despliegue), debe preservarse y documentarse; la equivalencia funcional no autoriza sobrescribir esa configuración.

### Convención de numeración
- **Main:** versiones estables con formato `X.Y.0`.
- **Sandbox:** versiones beta con formato `X.Y.Zbeta`, incrementando `Z` durante el ciclo de pruebas.
- Al cerrar un ciclo, la versión validada de Sandbox se publica en Main con el siguiente número menor estable (`X.(Y+1).0`). Luego ambos repositorios quedan en esa misma versión estable.
- El siguiente cambio de desarrollo comienza en Sandbox como `X.(Y+1).1beta`; las siguientes betas incrementan el último número.
- Ejemplo acordado:
  | Momento | Sandbox | Main |
  |---|---|---|
  | Estado previo a la primera publicación | `6.0.80beta` | `6.0.16` |
  | Primera publicación estable | `6.1.0` | `6.1.0` |
  | Siguiente ciclo de pruebas | `6.1.1beta` | `6.1.0` |
  | Segunda publicación estable | `6.2.0` | `6.2.0` |
- La versión debe coincidir en `APP_VERSION`, `version.txt`, título/versión visible y metadatos de recursos/caché del service worker. Las referencias de caché se incrementan según corresponda para evitar que los dispositivos sigan cargando archivos antiguos.

### Reglas de publicación
1. No publicar una beta ni asignar una versión estable a Main antes de que el usuario haya validado la versión de Sandbox.
2. Antes de copiar, comparar repositorios y separar diferencias funcionales de configuración propia de cada entorno. No hacer una sobrescritura indiscriminada.
3. Copiar a Main el conjunto validado de código y recursos; actualizar únicamente los metadatos necesarios para identificar la versión estable y preservar las configuraciones específicas de Main.
4. Al terminar, sincronizar Sandbox con el mismo contenido funcional y versión estable de Main. Verificar igualdad de los archivos funcionales relevantes.
5. La promoción de código no implica migraciones, cambios de esquema ni modificaciones de datos de Supabase. Cualquier operación de datos requiere evaluación de impacto y autorización expresa por separado.
6. La publicación en Main requiere autorización expresa del usuario. La autorización para preparar/auditar una versión o actualizar este documento no equivale a permiso para publicar.
7. Confirmar el despliegue y la versión servida antes de declarar completada la publicación.

### Próxima promoción prevista
- Versión candidata validada en Sandbox: `6.0.80beta`.
- Versión estable prevista para Main: `6.1.0`.
- Al finalizar la publicación, Sandbox también debe quedar en `6.1.0`; el siguiente trabajo beta empezará en `6.1.1beta`.
- El usuario quiere abordar mejoras de **Estadísticas** y **Contabilidad**, pero primero desea dejar el código actual limpio, estable y sincronizado en ambos repositorios.

### Auditoría inicial de Main registrada el 2026-12-08
- Main (`nexumapps/nexumapps.github.io`, rama `main`) se encontró en `6.0.16`.
- `version.txt`: SHA `afe8a169f3a4af79a31e43b781788f10bf8e7b25`.
- `app.js`: SHA `df01bdd95abee416e3dfda82a4634e68c6b36a1a`; su encabezado indica cambios verificados en Sandbox hasta `6.0.68beta`.
- `index.html`: SHA `0be5faa937163a26da43151d8cdd27e14fc82479`; referencia de estilos `styles.css?v=116`.
- `styles.css`: SHA `ff87a2074a9b98d27ac27ebb2667c8e559c088cf`.
- `sw.js`: SHA `be1049b36c663b0d67b22c759c1a3434e250d1ba`; caché `nexum-v151`, referencias CSS `v116` y JS `v141`.
- `manifest.webmanifest`: SHA `1cbaf20e85e88ac5a4651211584ca4c80919ec20`.
- Esta revisión preliminar demuestra que Main está por detrás de Sandbox; no constituye todavía una auditoría completa de todos los archivos ni de la compatibilidad.
- No se modificó Main durante esta revisión. Tampoco se modificó Supabase.
- Antes de publicar, revisar todos los archivos relevantes, incluidos módulos de sincronización, recursos, configuración del entorno y cualquier archivo propio de Main. Preservar su identidad de producción.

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
**Última actualización:** 2026-12-08  
**Repositorio:** `nexumapps/sandbox`  
**Rama:** `main`  
**Versión registrada en el código:** `6.0.80beta`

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
- Versión actual: `6.0.80beta`.
- `version.txt` y título visible de `index.html` indican `6.0.80beta`; la referencia de JavaScript es `app.js?v=151`, CSS `styles.css?v=124` y caché del service worker `nexum-v166`.
- Los cambios recientes de filtros y modo claro se limitaron a Sandbox. No se modificó NEXUM ONE Main.
- Las correcciones de interfaz de estas versiones no modificaron el esquema ni los datos de Supabase. La migración histórica de 221 tickets fue una operación separada, autorizada y auditada (ver sección 17).
- El usuario ya probó `6.0.80beta` y la valoró muy bien. La validación automatizada, la prueba integral entre dispositivos y la confirmación independiente del despliegue de GitHub Pages siguen siendo tareas distintas y pendientes.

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
- Desde V6.0.79beta sí se permite eliminar un ticket con pagos, incluso si hay pagos anulados. La confirmación advierte que se elimina también el historial económico y la operación se encola para sincronización. Es una eliminación destructiva del ticket y de sus pagos.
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

## 7. Registro histórico de tareas iniciales

La lista original de tareas de validación quedó superada por el estado vigente de la sección inicial. Los pendientes actuales y su orden están consolidados allí. Esta sección se conserva como referencia histórica de la planificación inicial.

## 8. Decisiones de negocio que no deben cambiarse accidentalmente

- Precio Final = total acordado por el trabajo original.
- Total Pagado = suma acumulada realmente recibida.
- Los abonos no modifican Precio Final.
- No contar Precio Final repetidamente como ingreso: los ingresos se reconocen por cada cobro y su fecha.
- Anular un cobro no lo convierte en ingreso.
- Los tickets históricos sin precio no se consideran automáticamente deudores ni pagados: pueden corresponder a garantías, favores o trabajos sin cargo.
- Las operaciones de pago no se borran individualmente: se corrigen o anulan dejando auditoría. Sin embargo, eliminar el ticket completo desde V6.0.79beta elimina también su historial de pagos, tras una confirmación explícita.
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

Comenzar por la sección «Estado vigente y objetivos» de este archivo. Después comprobar la rama `main`, `version.txt`, los recursos y los últimos commits. No repetir implementaciones ya integradas ni dar por completadas pruebas que figuren pendientes.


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


## 17. Migración histórica de pagos — 2026-12-05

- Se migraron 221 tickets liquidados elegibles: 220 de NEXUM ONE y 1 de NEXUM ZERO.
- Se creó un pago histórico confirmado por ticket, usando la fecha de salida, el precio y la moneda/tasa correspondiente.
- 11 tickets con precio cero o ausente quedaron excluidos y sin cambios.
- Se actualizaron los payloads de los tickets, sus versiones y se insertaron 221 eventos en `nexum_sync_changes`; no se crearon operaciones ficticias en `nexum_sync_operations`.
- Auditoría registrada en `public.nexum_admin_audit_log`, ID 86, acción `ticket.historical_payment_migration_option_a`.
- Verificaciones registradas: 221 pagos migrados, un pago por ticket, sin discrepancias de fecha/importe/tasa y sin tickets elegibles pendientes de migración.
- Totales: NEXUM ONE, 438.550 CUP y 312 USD; NEXUM ZERO, 1.000 CUP.
- No se modificó el esquema de Supabase, no se alteraron precios ni estados de los tickets y no se generaron movimientos ECN.
- Esta migración sí modificó datos productivos compartidos y fue autorizada expresamente por el usuario. No debe confundirse con las posteriores modificaciones de interfaz en Sandbox.

## 18. Filtros del Histórico y correcciones visuales — 2026-12-08 (V6.0.80beta)

- Se consolidó el Histórico en un solo buscador con alcance «Cualquier dato» o selección múltiple de campos. Los campos individuales de búsqueda fueron retirados.
- Categoría, origen y estado son filtros de selección múltiple.
- Los períodos siguen el mecanismo de Contabilidad: hoy, últimos 7/30 días, mes actual/anterior y rango personalizado; se puede elegir fecha de entrada o de salida.
- Se corrigió la alineación vertical de las casillas con sus descripciones.
- Los controles múltiples y las casillas utilizan variables de tema/paleta en lugar de fondos blancos fijos. El usuario confirmó que la alineación y los colores de esos controles quedaron bien.
- Se aplicaron correcciones específicas al modo claro para barra superior, menú lateral, textos, iconos, botones de sincronización y navegación. Posteriormente, el usuario probó `6.0.80beta` y comunicó que la versión le pareció muy buena.
- Referencias actuales: `styles.css?v=124`, caché `nexum-v166`; la versión funcional continúa siendo `6.0.80beta`.
- Solo Sandbox. Sin cambios en Main ni en el esquema/datos de Supabase.


## 19. Auditoría previa a la versión estable 6.1.0 — 2026-12-08

### Estado de repositorios
- Sandbox permanece en 6.0.80beta; Main permanece en 6.0.16.
- No se modificó el repositorio Main ni se realizaron operaciones en Supabase durante esta auditoría.
- Los dos repositorios comparten el mismo proyecto Supabase (ywcrowviufbioeqixwrq) y el mismo endpoint de autenticación. No se encontró una URL de backend exclusiva de Main que deba preservarse.
- La carpeta completa nexum_taller_dev/ tiene el mismo contenido (hashes coincidentes) en ambos repositorios. También coinciden sync-core.js, manifest.webmanifest, logotipos e iconos principales.
- Main no contiene recursos exclusivos de identidad/configuración que deban sustituir a los de Sandbox. Sus diferencias en app.js e index.html corresponden a la versión funcional antigua: estados, formularios, Histórico, Contabilidad, estilos y recursos anteriores.
- Main no contiene payments-core.js, payments-ui.js ni el directorio de pruebas del código principal. Sandbox sí los contiene.
- Sandbox conserva además documentación propia (CONTEXTO_CONTINUIDAD.md, PAYMENTS_DESIGN.md, SANDBOX_NOTES.md) y el flujo de validación automatizada. No deben copiarse sobre Main archivos de desarrollo/configuración sin necesidad.

### Correcciones de preparación realizadas solo en Sandbox
- Se corrigió el rótulo estático de versión de respaldo sin conexión en index.html: ahora muestra V6.0.80beta, coherente con APP_VERSION y version.txt. Antes mostraba V6.0.77beta.
- Se actualizaron tests/backup-identity-contract.test.cjs y tests/payment-ledger-contract.test.cjs para que no dependan de números antiguos de versión, referencias de recursos o caché. La prueba de identidad ahora comprueba que APP_VERSION, version.txt, el rótulo offline, las referencias JS/CSS y el service worker estén alineados.
- Se amplió .github/workflows/backup-identity-guard.yml para comprobar sintaxis de los módulos principales y ejecutar los contratos de identidad, integración del libro de pagos y pruebas unitarias del núcleo de pagos.
- Ejecución GitHub Actions: workflow Sandbox application contracts, run 48063524258, commit ccc3f75a5580b3a9c6214bee91af60bf5ec68b56; resultado success. Pasaron los pasos de sintaxis, contrato de identidad, contrato de pagos y pruebas del núcleo de pagos.
- Estos cambios no alteraron reglas de negocio, datos, esquema ni versión funcional de la aplicación.

### Revisión funcional para promoción
- El código Sandbox incluye los estados finales Pendiente de pago, Entregado / Conforme, Cancelado, Devuelto y Derivado; Main no reconoce todavía Pendiente de pago.
- El libro de pagos está integrado en el payload del ticket y usa los módulos payments-core.js y payments-ui.js; ambos deben promoverse junto con app.js, index.html y sw.js.
- Contabilidad usa cobros confirmados por fecha de pago, conserva anulaciones en auditoría y no genera movimientos ECN duplicados.
- La sincronización de Sandbox incorpora bloqueo de ejecución concurrente, protección de envío automático con bandeja vacía y tratamiento de conflictos que incluyen pagos. Main conserva una implementación anterior y no debe convivir con el nuevo formato de payload después de la promoción.
- Los contratos automatizados verifican estructura y reglas de integración; no sustituyen pruebas E2E reales con dos dispositivos ni una comprobación visual en GitHub Pages.

### Preparación estable 6.1.0 — pendiente
1. Completar revisión de todos los archivos desplegables y del inventario de recursos estáticos, confirmando qué elementos se copian y cuáles se conservan por identidad de entorno.
2. Preparar una rama/paquete de promoción que traslade el código funcional validado de Sandbox sin introducir cambios adicionales durante la copia.
3. Verificar referencias de recursos, caché PWA, fallback offline, documentación de versión y pruebas automatizadas para 6.1.0.
4. Antes de cualquier publicación, presentar al usuario el diff final, los archivos afectados, las pruebas realizadas y los límites de validación.
5. No actualizar Main, publicar 6.1.0 ni modificar Supabase hasta contar con autorización explícita del usuario.
