# Historial de pagos por ticket — V6.0.72beta

## Modelo de datos local

El historial vive dentro del registro del ticket:

- `paymentLedgerMode: "tracked"` indica que el ticket utiliza el libro de pagos.
- `pagos[]` contiene operaciones con `paymentId` propio, fecha de recepción, cantidad, moneda, tasa, estado, notas, origen y auditoría.
- Cada pago confirmado se cuenta una sola vez. Los pagos anulados permanecen en el historial, pero no suman al total recibido ni a Contabilidad.
- El total pagado se convierte a la moneda del Precio final usando la tasa guardada en cada pago y la tasa del ticket.
- El Precio final es el importe contractual y nunca se cambia automáticamente al registrar un pago.

## Compatibilidad con tickets históricos

Los tickets anteriores que no tienen `paymentLedgerMode` ni `pagos[]` conservan su comportamiento contable histórico. Al abrirlos, el sistema no presupone que el precio esté pagado o pendiente. Para activar el libro, el usuario debe introducir expresamente el importe histórico recibido y su fecha. Ese importe se guarda como una operación de apertura.

## Contabilidad

- Los tickets con libro de pagos generan una fila por cada pago, filtrada por la fecha real de recepción.
- La fila abre el ticket original en Histórico.
- Los tickets históricos sin libro conservan la fila económica heredada hasta que el usuario active el registro de pagos.
- Los movimientos ECN manuales siguen siendo registros independientes y no se crean copias ECN para los pagos.

## Sincronización

Los pagos viajan dentro del payload de la entidad `ticket` que ya admite el RPC de sincronización. No se introduce un nuevo tipo de entidad ni se modifica el esquema de Supabase en esta versión.

Cuando dos dispositivos agregan pagos distintos al mismo ticket, el flujo de revisión ofrece **Combinar pagos** si el resto de los campos del ticket coincide. La combinación une operaciones por `paymentId`. Si ambos dispositivos corrigieron el mismo pago de forma distinta, o también cambiaron otros campos del ticket, la combinación automática se bloquea y se mantienen las opciones de resolución manual existentes.

## Protección y límites

- No se permite registrar un importe superior al saldo pendiente.
- La corrección y anulación dejan auditoría.
- No se permite borrar un ticket que conserva operaciones de pago, incluso anuladas.
- El restablecimiento de fábrica advierte cuántas operaciones de pago eliminará junto con los tickets.
- El libro de pagos se incluye en la copia JSON porque forma parte del ticket.
- Esta versión no migra automáticamente importes históricos. La activación se hace ticket por ticket con el dato indicado por el usuario.

## Pruebas

Ejecutar desde la raíz del repositorio:

```sh
node tests/payments-core.test.cjs
node tests/payment-ledger-contract.test.cjs
```
