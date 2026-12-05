/* NEXUM Taller — lógica pura del historial de pagos por ticket. */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.NexumPayments = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";
  const round = value => Math.round((Number(value) + Number.EPSILON) * 100) / 100;
  const currency = value => String(value || "CUP").toUpperCase() === "USD" ? "USD" : "CUP";
  function validRate(curr, rate) { return currency(curr) === "USD" ? 1 : Number(rate) > 0 ? Number(rate) : 0; }
  function toUSD(amount, curr, rate) {
    const value = Number(amount || 0);
    if (currency(curr) === "USD") return value;
    if (!(Number(rate) > 0)) throw new Error("La tasa CUP/USD debe ser mayor que cero.");
    return value / Number(rate);
  }
  function convert(amount, fromCurrency, fromRate, toCurrency, toRate) {
    const valueUSD = toUSD(amount, fromCurrency, fromRate);
    return round(currency(toCurrency) === "USD" ? valueUSD : valueUSD * validRate(toCurrency, toRate));
  }
  function paymentToTicketCurrency(payment, ticket) { return convert(payment.cantidad, payment.moneda, payment.tasa, ticket.moneda || "CUP", ticket.tasa || 1); }
  function totalPaid(ticket) {
    return round((Array.isArray(ticket?.pagos) ? ticket.pagos : []).filter(p => p && p.estado === "confirmado")
      .reduce((sum, p) => sum + paymentToTicketCurrency(p, ticket), 0));
  }
  function totalPaidUSD(ticket) {
    return round((Array.isArray(ticket?.pagos) ? ticket.pagos : []).filter(p => p && p.estado === "confirmado")
      .reduce((sum, p) => sum + toUSD(p.cantidad, p.moneda, p.tasa), 0));
  }
  function outstanding(ticket) { return round(Math.max(0, Number(ticket?.precio || 0) - totalPaid(ticket))); }
  function paymentUSD(payment) { return round(toUSD(payment?.cantidad, payment?.moneda, payment?.tasa)); }
  function createPayment(details) {
    const curr = currency(details.moneda), rate = validRate(curr, details.tasa), amount = round(details.cantidad);
    if (!(amount > 0)) throw new Error("El importe debe ser mayor que cero.");
    if (curr === "CUP" && !(rate > 0)) throw new Error("La tasa CUP/USD debe ser mayor que cero.");
    const now = details.now || new Date().toISOString();
    const record = { paymentId:String(details.paymentId||""), fecha:String(details.fecha||now.slice(0,10)),
      cantidad:amount, moneda:curr, tasa:rate, estado:"confirmado", notas:String(details.notas||"").trim(),
      origen:String(details.origen||"pago"), creadoEn:now, actualizadoEn:now, historial:[] };
    if (!record.paymentId) throw new Error("El pago necesita un identificador único.");
    record.historial.push({accion:"creado",fecha:now,datos:{fecha:record.fecha,cantidad:record.cantidad,moneda:record.moneda,tasa:record.tasa,notas:record.notas,origen:record.origen}});
    return record;
  }
  function updatePayment(ticket, paymentId, details) {
    const payments = Array.isArray(ticket?.pagos) ? ticket.pagos : [], index = payments.findIndex(p => p.paymentId === paymentId);
    if (index < 0) throw new Error("No se encontró el pago que deseas corregir.");
    const old = payments[index];
    if (old.estado !== "confirmado") throw new Error("Un pago anulado no se puede editar.");
    const next = createPayment({...details,paymentId,origen:old.origen||"pago"});
    next.creadoEn = old.creadoEn || next.creadoEn;
    next.historial = [...(Array.isArray(old.historial)?old.historial:[]),{accion:"corregido",fecha:next.actualizadoEn,
      anterior:{fecha:old.fecha,cantidad:old.cantidad,moneda:old.moneda,tasa:old.tasa,notas:old.notas||""},
      nuevo:{fecha:next.fecha,cantidad:next.cantidad,moneda:next.moneda,tasa:next.tasa,notas:next.notas}}];
    payments[index]=next; ticket.pagos=payments; return next;
  }
  function stable(value) {
    if (Array.isArray(value)) return value.map(stable);
    if (value && typeof value === "object") return Object.keys(value).sort().reduce((out,k)=>(out[k]=stable(value[k]),out),{});
    return value;
  }
  function mergeTicketLedgers(localTicket, remoteTicket) {
    if (!localTicket || !remoteTicket || !(Array.isArray(localTicket.pagos)||localTicket.paymentLedgerMode==="tracked") ||
        !(Array.isArray(remoteTicket.pagos)||remoteTicket.paymentLedgerMode==="tracked")) {
      return {ok:false,reason:"Ambas versiones deben tener el historial de pagos activado."};
    }
    const strip = record => {
      const out={...record};
      ["pagos","paymentLedgerMode","syncId","remoteVersion","syncStatus","entityType"].forEach(k=>delete out[k]);
      return out;
    };
    if (JSON.stringify(stable(strip(localTicket))) !== JSON.stringify(stable(strip(remoteTicket)))) {
      return {ok:false,reason:"También cambiaron otros datos del ticket. No es seguro combinar solo los pagos."};
    }
    const byId=new Map();
    for (const payment of [...(localTicket.pagos||[]),...(remoteTicket.pagos||[])]) {
      if (!payment || !payment.paymentId) return {ok:false,reason:"Hay un pago sin identificador único."};
      const previous=byId.get(payment.paymentId);
      if (previous && JSON.stringify(stable(previous)) !== JSON.stringify(stable(payment))) {
        return {ok:false,reason:"El mismo pago fue corregido de forma distinta en ambos dispositivos."};
      }
      if (!previous) byId.set(payment.paymentId,payment);
    }
    const pagos=[...byId.values()].sort((a,b)=>String(a.fecha||"").localeCompare(String(b.fecha||""))||String(a.paymentId).localeCompare(String(b.paymentId)));
    return {ok:true,ticket:{...localTicket,paymentLedgerMode:"tracked",pagos},mergedPayments:pagos.length};
  }
  function annulPayment(ticket, paymentId, reason, now = new Date().toISOString()) {
    const payment=(Array.isArray(ticket?.pagos)?ticket.pagos:[]).find(p=>p.paymentId===paymentId);
    if(!payment)throw new Error("No se encontró el pago que deseas anular.");
    if(payment.estado!=="confirmado")throw new Error("Este pago ya está anulado.");
    payment.estado="anulado";payment.actualizadoEn=now;payment.motivoAnulacion=String(reason||"").trim();
    if(!Array.isArray(payment.historial))payment.historial=[];
    payment.historial.push({accion:"anulado",fecha:now,motivo:payment.motivoAnulacion});return payment;
  }
  return {round,currency,toUSD,convert,paymentToTicketCurrency,totalPaid,totalPaidUSD,outstanding,paymentUSD,createPayment,updatePayment,annulPayment,mergeTicketLedgers};
});
