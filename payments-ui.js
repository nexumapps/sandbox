/* NEXUM Taller — interfaz y flujo de pagos vinculados al ticket.
 * Se carga antes de app.js; sus funciones acceden a los datos compartidos al ejecutarse.
 */
function paymentTracked(x){return x&&(x.paymentLedgerMode==="tracked"||Array.isArray(x.pagos))}
function paymentHistoryMarkup(x){
 const P=window.NexumPayments,tracked=paymentTracked(x),paid=tracked?P.totalPaid(x):0,remaining=tracked?P.outstanding(x):Math.max(0,Number(x.precio||0));
 if(!tracked)return "<div class='card innercard payment-history'><h3>Historial de pagos</h3><p class='muted'>Este ticket es anterior al registro detallado de pagos. No se presume que el Precio final esté pagado ni pendiente: indica el importe histórico recibido para activar el historial.</p>"+(Number(x.precio||0)>0?"<div class='actions'><button class='primary' onclick=\"openTicketPayment('"+escAttr(x.ticketId)+"')\">Configurar historial de pagos</button></div>":"<p class='field-help'>Registra primero un Precio final si este servicio tuvo un cobro.</p>")+"</div>";
 const payments=Array.isArray(x.pagos)?x.pagos.slice().sort((a,b)=>String(a.fecha||"").localeCompare(String(b.fecha||""))):[];
 const activePayments=payments.filter(p=>p&&p.estado==="confirmado");
 const annulledPayments=payments.filter(p=>p&&p.estado==="anulado");
 const renderEntry=(p,annulled)=>{
  const audit=Array.isArray(p.historial)&&p.historial.length?"<details class='payment-audit'><summary>Auditoría de esta operación</summary><ul>"+p.historial.map(h=>"<li>"+esc(h.accion||"Cambio")+" · "+esc(h.fecha||"")+(h.motivo?" · "+esc(h.motivo):"")+"</li>").join("")+"</ul></details>":"";
  const actions=!annulled?"<div class='actions'><button class='secondary' onclick=\"openTicketPayment('"+escAttr(x.ticketId)+"','"+escAttr(p.paymentId)+"')\">Corregir</button><button class='danger' onclick=\"annulTicketPayment('"+escAttr(x.ticketId)+"','"+escAttr(p.paymentId)+"')\">Anular</button></div>":"";
  const state=annulled?"ANULADO · "+String(p.motivoAnulacion||""):"Confirmado";
  return "<div class='payment-entry "+(annulled?"payment-annulled":"")+"'><div class='payment-entry-main'><div><b>"+esc(displayDate(p.fecha))+"</b><small>"+esc(p.origen==="saldo_inicial"?"Saldo inicial registrado":p.origen==="pago_inicial"?"Pago inicial":"Pago")+(p.notas?" · "+esc(p.notas):"")+(p.moneda==="CUP"?" · Tasa "+esc(p.tasa||"—")+" CUP/USD":"")+"</small></div><div class='payment-entry-amount'><b>"+Number(p.cantidad||0).toFixed(2)+" "+esc(p.moneda||x.moneda||"CUP")+"</b><small>"+esc(state)+"</small></div></div>"+actions+audit+"</div>";
 };
 const rows=activePayments.length?activePayments.map(p=>renderEntry(p,false)).join(""):"<p class='muted'>No hay cobros activos registrados.</p>";
 const annulledHistory=annulledPayments.length?"<details class='payment-annulled-history'><summary>Anulaciones y auditoría ("+annulledPayments.length+")</summary><div class='payment-entry-list'>"+annulledPayments.map(p=>renderEntry(p,true)).join("")+"</div></details>":"";
 return "<div class='card innercard payment-history'><div class='payment-history-head'><h3>Historial de pagos</h3><span class='badge'>"+activePayments.length+" cobro(s) activo(s)</span></div><div class='detailgrid'><div class='detailitem'><small>Precio final</small><b>"+Number(x.precio||0).toFixed(2)+" "+esc(x.moneda||"CUP")+"</b></div><div class='detailitem'><small>Ya pagado</small><b>"+paid.toFixed(2)+" "+esc(x.moneda||"CUP")+"</b></div><div class='detailitem'><small>Pendiente</small><b class='"+(remaining>0?"payment-balance-due":"positive")+"'>"+remaining.toFixed(2)+" "+esc(x.moneda||"CUP")+"</b></div></div><div class='payment-entry-list'>"+rows+"</div>"+annulledHistory+(remaining>0&&Number(x.precio||0)>0?"<div class='actions'><button class='primary' onclick=\"openTicketPayment('"+escAttr(x.ticketId)+"')\">＋ Pagar deuda</button></div>":"")+"</div>";
}
function openTicketPayment(ticketId,paymentId=""){
 const x=data.find(a=>a.ticketId===ticketId);if(!x)return;
 if(!paymentTracked(x)){openPaymentSetupDialog(x);return}
 const P=window.NexumPayments,old=paymentId?(x.pagos||[]).find(p=>p.paymentId===paymentId):null;
 if(paymentId&&!old){alert("No se encontró el pago.");return}
 const paid=P.totalPaid(x),oldTicketAmount=old?P.paymentToTicketCurrency(old,x):0,max=Math.max(0,Number(x.precio||0)-paid+oldTicketAmount);
 if($("detailDialog").open)$("detailDialog").close();
 $("paymentDialogTitle").textContent=old?"Corregir pago · "+ticketId:"Registrar pago · "+ticketId;
 $("paymentDialogBody").innerHTML="<div class='payment-balance-panel'><div><small>Precio final</small><b>"+Number(x.precio||0).toFixed(2)+" "+esc(x.moneda||"CUP")+"</b></div><div><small>Ya pagado</small><b>"+paid.toFixed(2)+" "+esc(x.moneda||"CUP")+"</b></div><div><small>Disponible para registrar</small><b>"+max.toFixed(2)+" "+esc(x.moneda||"CUP")+"</b></div></div>"+
 "<div class='two'><label>Fecha de recepción<input id='pay_fecha' type='date' value='"+escAttr(old?.fecha||today())+"'></label><label>Importe recibido<input id='pay_cantidad' type='number' min='0.01' step='0.01' value='"+escAttr(old?.cantidad??"")+"' placeholder='Cantidad'></label></div>"+
 "<div class='two'><label>Moneda<select id='pay_moneda'><option "+((old?.moneda||x.moneda||"CUP")==="CUP"?"selected":"")+">CUP</option><option "+((old?.moneda||x.moneda)==="USD"?"selected":"")+">USD</option></select></label><label>Tasa CUP/USD<input id='pay_tasa' type='number' min='0' step='0.01' value='"+escAttr(old?.tasa||x.tasa||rememberedRate())+"'></label></div>"+
 "<label>Notas<textarea id='pay_notas' rows='2'>"+esc(old?.notas||"")+"</textarea></label><p id='pay_conversion' class='field-help'>El importe se convertirá a la moneda del Precio final usando la tasa guardada en este pago.</p>"+
 "<div class='actions'><button class='primary' onclick=\"saveTicketPayment('"+escAttr(ticketId)+"','"+escAttr(paymentId)+"')\">"+(old?"Guardar corrección":"Confirmar pago")+"</button><button class='secondary' onclick=\"closeTicketPayment('"+escAttr(ticketId)+"')\">Cancelar</button></div>";
 $("paymentDialog").showModal();
 const update=()=>{const amount=Number($("pay_cantidad").value||0),curr=$("pay_moneda").value,rate=curr==="USD"?1:Number($("pay_tasa").value||0);$("pay_tasa").disabled=curr==="USD";try{const equivalent=P.convert(amount,curr,rate,x.moneda||"CUP",x.tasa||1);$("pay_conversion").textContent="Equivalente para la deuda: "+equivalent.toFixed(2)+" "+(x.moneda||"CUP")}catch(e){$("pay_conversion").textContent=e.message}};
 ["pay_cantidad","pay_moneda","pay_tasa"].forEach(id=>$(id).addEventListener("input",update));$("pay_moneda").addEventListener("change",update);update();
}
function openPaymentSetupDialog(x){
 if($("detailDialog").open)$("detailDialog").close();
 $("paymentDialogTitle").textContent="Activar historial · "+x.ticketId;
 $("paymentDialogBody").innerHTML="<p>Indica cuánto había recibido el taller antes de comenzar a registrar los pagos de este ticket. No se asignará ningún importe automáticamente.</p><div class='detailitem'><small>Precio final registrado</small><b>"+Number(x.precio||0).toFixed(2)+" "+esc(x.moneda||"CUP")+"</b></div>"+
 "<div class='two'><label>Importe histórico ya recibido<input id='pay_cantidad' type='number' min='0' step='0.01' value='0'></label><label>Fecha de ese cobro<input id='pay_fecha' type='date' value='"+escAttr(x.fechaSalida||today())+"'></label></div>"+
 "<div class='two'><label>Moneda<select id='pay_moneda'><option "+((x.moneda||"CUP")==="CUP"?"selected":"")+">CUP</option><option "+(x.moneda==="USD"?"selected":"")+">USD</option></select></label><label>Tasa CUP/USD<input id='pay_tasa' type='number' min='0' step='0.01' value='"+escAttr(x.tasa||rememberedRate())+"'></label></div>"+
 "<label>Notas<textarea id='pay_notas' rows='2'>Saldo recibido antes de activar el historial</textarea></label><p id='pay_conversion' class='field-help'>Si el importe es cero, el historial se activa sin registrar un cobro.</p>"+
 "<div class='actions'><button class='primary' onclick=\"activateTicketPaymentHistory('"+escAttr(x.ticketId)+"')\">Activar historial</button><button class='secondary' onclick=\"closeTicketPayment('"+escAttr(x.ticketId)+"')\">Cancelar</button></div>";
 $("paymentDialog").showModal();
 const update=()=>{const amount=Number($("pay_cantidad").value||0),curr=$("pay_moneda").value,rate=curr==="USD"?1:Number($("pay_tasa").value||0);$("pay_tasa").disabled=curr==="USD";try{const equivalent=window.NexumPayments.convert(amount,curr,rate,x.moneda||"CUP",x.tasa||rememberedRate());$("pay_conversion").textContent="Equivalente para la deuda: "+equivalent.toFixed(2)+" "+(x.moneda||"CUP")}catch(e){$("pay_conversion").textContent=e.message}};
 ["pay_cantidad","pay_moneda","pay_tasa"].forEach(id=>$(id).addEventListener("input",update));$("pay_moneda").addEventListener("change",update);update();
}
function closeTicketPayment(ticketId){$("paymentDialog").close();examine(ticketId)}
function updateTicketPaymentStatus(x){
 const price=Number(x.precio||0),paid=window.NexumPayments.totalPaid(x);
 if(price>0&&x.estado==="Pendiente de pago"&&paid+0.005>=price)x.estado="Entregado / Conforme";
 else if(price>0&&x.estado==="Entregado / Conforme"&&paid+0.005<price)x.estado="Pendiente de pago";
}
function activateTicketPaymentHistory(ticketId){
 const x=data.find(a=>a.ticketId===ticketId);if(!x)return;
 const amount=Number($("pay_cantidad").value||0),curr=$("pay_moneda").value,rate=curr==="USD"?1:Number($("pay_tasa").value||0),price=Number(x.precio||0),targetRate=x.moneda==="USD"?1:(Number(x.tasa)>0?Number(x.tasa):rememberedRate());
 if(!Number.isFinite(amount)||amount<0){alert("El importe histórico no puede ser negativo.");return}
 if(amount>0&&!(price>0)){alert("Este ticket necesita un Precio final antes de registrar pagos.");return}
 if(curr==="CUP"&&!(rate>0)){alert("Indica una tasa CUP/USD válida.");return}
 let equivalent=0;try{equivalent=window.NexumPayments.convert(amount,curr,rate,x.moneda||"CUP",targetRate)}catch(err){alert(err.message);return}
 if(equivalent>price+0.005){alert("El importe histórico supera el Precio final. No se activó el historial.");return}
 if(x.moneda!=="USD"&&!(Number(x.tasa)>0))x.tasa=targetRate;x.paymentLedgerMode="tracked";x.pagos=[];
 if(amount>0)x.pagos.push(window.NexumPayments.createPayment({paymentId:crypto.randomUUID(),fecha:$("pay_fecha").value||today(),cantidad:amount,moneda:curr,tasa:rate,notas:$("pay_notas").value,origen:"saldo_inicial"}));
 updateTicketPaymentStatus(x);
 if(price>0&&x.estado==="Entregado / Conforme"&&window.NexumPayments.outstanding(x)>0)x.estado="Pendiente de pago";
 save();$("paymentDialog").close();examine(ticketId);
}
function saveTicketPayment(ticketId,paymentId=""){
 const x=data.find(a=>a.ticketId===ticketId);if(!x)return;
 const P=window.NexumPayments,old=paymentId?(x.pagos||[]).find(p=>p.paymentId===paymentId):null;
 const amount=Number($("pay_cantidad").value||0),curr=$("pay_moneda").value,rate=curr==="USD"?1:Number($("pay_tasa").value||0),date=$("pay_fecha").value||today(),price=Number(x.precio||0);
 if(!(price>0)){alert("Indica un Precio final mayor que cero antes de registrar un pago.");return}
 if(!Number.isFinite(amount)||amount<=0){alert("El importe debe ser mayor que cero.");return}
 if(curr==="CUP"&&!(rate>0)){alert("Indica una tasa CUP/USD válida.");return}
 const equivalent=P.convert(amount,curr,rate,x.moneda||"CUP",x.tasa||1);
 const paidWithout=P.totalPaid(x)-(old?P.paymentToTicketCurrency(old,x):0),available=Math.max(0,price-paidWithout);
 if(equivalent>available+0.005){alert("El pago supera la deuda disponible ("+available.toFixed(2)+" "+(x.moneda||"CUP")+"). No se guardó.");return}
 const details={fecha:date,cantidad:amount,moneda:curr,tasa:rate,notas:$("pay_notas").value};
 try{if(old)P.updatePayment(x,paymentId,details);else x.pagos.push(P.createPayment({...details,paymentId:crypto.randomUUID()}))}
 catch(err){alert(err.message||"No se pudo guardar el pago.");return}
 x.paymentLedgerMode="tracked";updateTicketPaymentStatus(x);
 if(curr==="CUP")rememberRate(rate);
 save();$("paymentDialog").close();examine(ticketId);
}
function annulTicketPayment(ticketId,paymentId){
 const x=data.find(a=>a.ticketId===ticketId);if(!x)return;
 const reason=prompt("Motivo de anulación (opcional):","");if(reason===null)return;
 if(!confirm("El pago desaparecerá de las operaciones activas y dejará de contar como ingreso. Su evidencia quedará en la auditoría. ¿Continuar?"))return;
 try{window.NexumPayments.annulPayment(x,paymentId,reason)}catch(err){alert(err.message);return}
 updateTicketPaymentStatus(x);save();examine(ticketId);
}
