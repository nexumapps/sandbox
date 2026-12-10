// V6.2.1beta: separar cobros activos de anulaciones auditadas en Contabilidad.
// V6.1.0: publicación estable de las funciones validadas en Sandbox 6.0.80beta.
// V6.0.76beta: impedir ciclos de autoenvío cuando la bandeja no tiene operaciones pendientes.
// V6.0.75beta: bloqueo single-flight antes del refresco de sesión y agrupación de eventos de autoenvío.
// V6.0.74beta: Contabilidad vuelve a tarjetas por ticket; pagos agrupados y detalle desde Examinar.
// V6.0.73beta: proteger el Precio final frente a importes ya cobrados y reflejar pendientes de pago en Estadísticas.
// V6.0.55beta: posición del menú calculada a partir de la altura real de la barra superior.\n// V6.0.50beta: sincronización local con elección online/local; cabecera compacta y menú móvil mejor espaciado.
// V6.0.49beta: decisión explícita al recuperar conexión, identidad local visible y sincronización pausada en modo local.
// V6.0.48beta: acceso local explícito sin sesión para trabajar sin conexión en el taller previamente configurado.
// V6.0.47beta: consulta remota incremental cada 30 s y envío automático silencioso de cambios locales.
// V6.0.61beta: garantía concedida con valor inicial de 1 semana; conserva unidades ya registradas.\n// V6.0.64beta: no actualizar la tasa recordada si falla la validación del ingreso.
// V6.0.65beta: limitar el día al último del mes al sumar meses o años de garantía.
// V6.0.66beta: distinguir el aviso de reingreso normal del reingreso por garantía.
// V6.0.68beta: añadir Cancelar a la edición para descartar cambios y volver a Examinar.
// V6.0.67beta: guardar y mostrar el ticket de origen de cualquier tipo de reingreso.
// V6.0.69beta: identificar el taller en las copias y bloquear restauraciones entre talleres.
// V6.0.70beta: impedir exportaciones operativas si no hay un taller asignado.
// V6.0.79beta: filtros específicos en Histórico y borrado confirmado de tickets con historial de pagos.
const APP_VERSION="6.2.1beta";
// V6.0-dev-v69: ficha compacta con fecha y equipo/cliente separados, métricas financieras repartidas a todo el ancho y técnico abreviado junto a la acción.
// V6.0-dev-v66: el ticket ID ocupa toda la fila superior de la tarjeta económica y admite saltos de línea en IDs largos.
// V6.0-dev-v65: mostrar el técnico responsable en la lista de Contabilidad y en su ficha económica sin alterar los datos económicos.
// V6.0-dev-v63: ordenar tickets y movimientos ECN juntos usando la fecha propia de cada tipo.
// V6.0-dev-v62: obtener username mediante una acción autenticada del servidor; evita depender de lectura REST directa del perfil.
// V6.0-dev-v61: la cabecera obtiene el username del perfil autenticado en public.profiles; no confía en metadatos de nombre editables/obsoletos.
// V6.0-dev-v60: operaciones asíncronas muestran actividad y bloquean dobles pulsaciones hasta confirmar éxito o error.
function setButtonBusy(button,label="Procesando…"){
 if(!button)return ()=>{};
 const original=button.innerHTML,wasDisabled=button.disabled;
 button.disabled=true;button.classList.add("is-loading");button.setAttribute("aria-busy","true");
 button.innerHTML='<span class="button-spinner" aria-hidden="true"></span><span>'+String(label).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]))+'</span>';
 return ()=>{button.innerHTML=original;button.disabled=wasDisabled;button.classList.remove("is-loading");button.removeAttribute("aria-busy");};
}
// V6.0-dev-v59: los usuarios con varias membresías activas pueden cambiar el taller usado en este dispositivo; cada contexto local y su cola permanecen separados.
// V6.0-dev-v58: la auditoría reciente se mantiene colapsada en un desplegable dentro de la consola ya protegida por autorización global del servidor.
// V6.0-dev-v59: usar la clave pública publishable vigente en las peticiones de recuperación; mantener intacto el resto de autenticación.\n// V6.0-dev-v57: dirigir la recuperación a la ruta marcada reset_password y reconocer el token de recuperación sin depender de que el fragmento sea la única fuente de parámetros.
// V6.0-dev-v56: retirar avisos de revisión obsoletos solo cuando no hay operaciones pendientes y el registro local ya confirma una versión igual o más reciente.
// V6.0-dev-v55: aumentar ligeramente el logo y la tipografía de la marca y del usuario; conservar intacto el tamaño de los botones.
// V6.0-dev-v52: restaurar el texto completo «Gestión del Taller» y mostrar la versión en una segunda línea bajo el logo.
// V6.0-dev-v38: confirmar contraseña inicial y revelar/ocultar contraseñas; publicar al elegir conservar local y señalizar errores/éxitos con iconos.
const KEY="taller_electronica_v5";
const ECON_CONFIG_KEY="taller_electronica_economia_config";
const SHARED_SETTINGS_KEY="nexum_shared_settings_v1";
const OLD_KEYS=["taller_electronica_v4","taller_electronica_v3","taller_electronica_v2","taller_electronica_v1"];
const DEFAULT_CATEGORIES=["Sin definir","Electrodomésticos","Electrónica","Cargadores","Ventiladores","Batería litio","Televisión","Recargables","Energía","Vehículos"];
const CATEGORIES_KEY="nexum_categories_v1", SETTINGS_KEY="nexum_settings_v1";

/*
 * V6.0-dev-v46 — recarga completa después de iniciar sesión.
 * V6.0-dev-v45 — asignación del taller obtenida de la membresía autenticada.
 * V6.0-dev-v44 — aislamiento local por taller activo.
 * Las claves históricas globales NO se leen, modifican ni borran automáticamente:
 * permanecen intactas hasta que el usuario decida explícitamente cómo migrarlas.
 */
const WORKSHOP_SCOPED_KEYS = new Set([
 "taller_electronica_v5","taller_electronica_v4","taller_electronica_v3","taller_electronica_v2","taller_electronica_v1",
 "taller_electronica_v5_movements","taller_electronica_economia_config","taller_electronica_last_rate",
 "nexum_shared_settings_v1","nexum_categories_v1","nexum_equipment_v1",
 "nexum_sync_outbox_v1","nexum_sync_inbox_v1","nexum_sync_cursor_v1"
]);
function configuredWorkshopContext(){
 try {
  const c=JSON.parse(window.localStorage.getItem("nexum_sync_config_v1")||"null");
  return c&&typeof c.workshopId==="string"&&/^[0-9a-f-]{36}$/i.test(c.workshopId)
    ? c.workshopId.toLowerCase() : "__unassigned__";
 } catch { return "__unassigned__"; }
}
let ACTIVE_WORKSHOP_CONTEXT=configuredWorkshopContext();
function contextStorageKey(key){
 const k=String(key);
 return WORKSHOP_SCOPED_KEYS.has(k) ? "nexum_ws_"+ACTIVE_WORKSHOP_CONTEXT+"__"+k : k;
}
const contextStorage={
 getItem(key){return window.localStorage.getItem(contextStorageKey(key));},
 setItem(key,value){return window.localStorage.setItem(contextStorageKey(key),value);},
 removeItem(key){return window.localStorage.removeItem(contextStorageKey(key));}
};
function legacyUnassignedSummary(){
 try {
  const tickets=JSON.parse(window.localStorage.getItem("taller_electronica_v5")||"[]");
  const movements=JSON.parse(window.localStorage.getItem("taller_electronica_v5_movements")||"[]");
  const t=Array.isArray(tickets)?tickets.length:0,m=Array.isArray(movements)?movements.length:0;
  return t||m ? "Hay datos locales antiguos sin taller asignado ("+t+" tickets y "+m+" movimientos). Se conservan aparte y no se muestran ni se sincronizan automáticamente." : "";
 } catch { return "Hay datos locales antiguos que no se han asignado a un taller; permanecen protegidos y no se sincronizan automáticamente."; }
}

let categories=loadCategories();
function loadCategories(){try{const a=JSON.parse(contextStorage.getItem(CATEGORIES_KEY)||"null");if(Array.isArray(a)&&a.includes("Sin definir"))return [...new Set(a.map(x=>String(x).trim()).filter(Boolean))]}catch(e){}return [...DEFAULT_CATEGORIES]}
const ACCOUNT_SETTINGS_PREFIX="nexum_account_preferences_v1__";
function loadSettings(){try{return JSON.parse(contextStorage.getItem(SETTINGS_KEY)||"{}")||{}}catch(e){return {}}}
let appSettings=loadSettings();
let activePreferenceUserId="";
function preferenceDefaults(){return {theme:"system",palette:"nexum",fontSize:"medium",iconSize:"medium"}}
let preferenceSaveChain=Promise.resolve(),preferenceLoadToken=0;
async function cloudPreferenceRequest(action,preferences){
 const s=window.NexumAuthSession?.get();if(!s?.access_token)throw Error("No hay sesión autenticada");
 const r=await fetch("https://ywcrowviufbioeqixwrq.supabase.co/functions/v1/login-with-username",{method:"POST",headers:{"Content-Type":"application/json","apikey":"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inl3Y3Jvd3ZpdWZiaW9lcWl4d3JxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTEyNjIwMzAsImV4cCI6MjEwNjgzODAzMH0.Mh9BHpigCVQ8Q624_M1o495A5JwTRL0M7q7yF5g5RQE","Authorization":"Bearer "+s.access_token},body:JSON.stringify({action,preferences})});
 const o=await r.json().catch(()=>({}));if(!r.ok)throw Error(o.error||"No se pudieron sincronizar las preferencias");return o;
}
function persistPreferences(){
 const uid=window.NexumAuthSession?.get()?.user?.id||"",settings={...preferenceDefaults(),...appSettings};
 try{if(uid)localStorage.setItem(ACCOUNT_SETTINGS_PREFIX+uid,JSON.stringify(settings));else contextStorage.setItem(SETTINGS_KEY,JSON.stringify(appSettings));}
 catch(e){console.warn("No se pudieron guardar las preferencias",e)}
 if(uid){preferenceSaveChain=preferenceSaveChain.then(()=>cloudPreferenceRequest("preferences_update",settings)).catch(e=>console.warn("Preferencias guardadas localmente; nube pendiente:",e));}
}
async function loadPreferencesForAccount(){
 const session=window.NexumAuthSession?.get(),uid=session?.user?.id||"",token=++preferenceLoadToken;
 if(uid===activePreferenceUserId)return;
 activePreferenceUserId=uid;
 if(!uid){appSettings=preferenceDefaults();return;}
 let local=null;try{const raw=localStorage.getItem(ACCOUNT_SETTINGS_PREFIX+uid);if(raw)local=JSON.parse(raw)}catch(e){console.warn("No se pudieron leer las preferencias locales",e)}
 appSettings={...preferenceDefaults(),...(local||{})};
 try{
  const result=await cloudPreferenceRequest("preferences_get");
  if(token!==preferenceLoadToken||window.NexumAuthSession?.get()?.user?.id!==uid)return;
  const cloud=result.preferences||{};
  if(Object.keys(cloud).length){appSettings={...preferenceDefaults(),...cloud};try{localStorage.setItem(ACCOUNT_SETTINGS_PREFIX+uid,JSON.stringify(appSettings))}catch{};applyTheme();renderSettings();}
  else await cloudPreferenceRequest("preferences_update",appSettings);
 }catch(e){console.warn("Se usarán las preferencias locales hasta recuperar conexión:",e)}
}
window.addEventListener("nexum-auth-session-changed",()=>{loadPreferencesForAccount();applyTheme();renderSettings()});
loadPreferencesForAccount();
const statuses=["En espera de diagnóstico","En diagnóstico","En espera de reparación","En reparación","En espera de confirmación","En espera de piezas","Listo para recoger","Listo para devolver","Pendiente de pago","Entregado / Conforme","Cancelado","Devuelto","Derivado"];
const finals=["Pendiente de pago","Entregado / Conforme","Cancelado","Devuelto","Derivado"];
const queueStates=["En espera de diagnóstico","En diagnóstico","En espera de reparación","En reparación"];
const frozenStates=["En espera de confirmación","En espera de piezas"];
const $=id=>document.getElementById(id),today=()=>new Date().toISOString().slice(0,10);
let data=loadData(), movements=loadMovements(), economyConfig=loadEconomyConfig(), queueMode="mosaic", historyMode="mosaic", economyMode="list", warrantyEditId=null, economySort="recent", economyPeriod="all", economyCustomFrom="", economyCustomTo="", economyCurrencyFilter="all", economyTypeFilter="all", historyPeriod="all", historyCustomFrom="", historyCustomTo="", historyDateField="entrada";
/** V5.6: Repositorio independiente de fotografías.
 * Las imágenes viven en IndexedDB y la base principal solo conserva sus IDs.
 * Si una foto no existe, el ticket sigue funcionando y se muestra un aviso no fatal. */
function photoDbName(){return "nexum_v56_photos_"+ACTIVE_WORKSHOP_CONTEXT;}
function openPhotoDB(){return new Promise((resolve,reject)=>{const r=indexedDB.open(photoDbName(),1);r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains("photos"))r.result.createObjectStore("photos",{keyPath:"id"})};r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});}
function photoPut(file){return openPhotoDB().then(db=>new Promise((resolve,reject)=>{const id="P-"+crypto.randomUUID();const tx=db.transaction("photos","readwrite");tx.objectStore("photos").put({id,blob:file,createdAt:new Date().toISOString(),name:file.name,type:file.type});tx.oncomplete=()=>resolve(id);tx.onerror=()=>reject(tx.error)}));}
function photoGet(id){return openPhotoDB().then(db=>new Promise((resolve,reject)=>{const tx=db.transaction("photos","readonly");const q=tx.objectStore("photos").get(id);q.onsuccess=()=>resolve(q.result||null);q.onerror=()=>reject(q.error)}));}
function selectedPhotos(){return Array.from($("fotos")?.files||[]).slice(0,10);}
async function storeSelectedPhotos(){const files=selectedPhotos();const ids=[];for(const f of files){try{ids.push(await photoPut(f))}catch(e){console.warn("No se pudo guardar una foto",e)}}return ids;}
async function renderPhotos(ids,host){if(!host)return;host.innerHTML="";if(!ids?.length)return;for(const id of ids){const slot=document.createElement("div");slot.className="photo-slot";slot.textContent="Cargando foto…";host.appendChild(slot);try{const rec=await photoGet(id);if(!rec)throw Error("missing");const img=document.createElement("img");img.alt="Foto del equipo";img.src=URL.createObjectURL(rec.blob);slot.textContent="";slot.appendChild(img);}catch(e){slot.textContent="Error al cargar la foto o no existe";slot.classList.add("photo-error");}}}
function loadData(){let raw=contextStorage.getItem(KEY);if(!raw){for(const k of OLD_KEYS){raw=contextStorage.getItem(k);if(raw)break}}let arr=[];try{arr=JSON.parse(raw||"[]")}catch(e){}if(!Array.isArray(arr))return [];const used=new Set();const dateCounts={};return arr.map((x,i)=>{let y=normalize(x);if(!y.ordenFecha){dateCounts[y.fechaEntrada]=(dateCounts[y.fechaEntrada]||0)+1;y.ordenFecha=dateCounts[y.fechaEntrada];}if(!y.ticketId||used.has(y.ticketId)){let n=i+1;while(used.has("TK-A-"+String(n).padStart(4,"0")))n++;y.ticketId="TK-A-"+String(n).padStart(4,"0")}used.add(y.ticketId);return withSyncMeta(y,"ticket")})}
function loadMovements(){let raw=contextStorage.getItem("taller_electronica_v5_movements");let arr=[];try{arr=JSON.parse(raw||"[]")}catch(e){}return Array.isArray(arr)?arr.map(x=>withSyncMeta(normalizeMovement(x),"movement")):[]}
function loadEconomyConfig(){let raw=contextStorage.getItem(ECON_CONFIG_KEY);try{let x=JSON.parse(raw||"null");if(x&&Number(x.amount)>0)return{amount:Number(x.amount),currency:x.currency||"CUP",rate:Number(x.rate)>0?Number(x.rate):1,date:x.date||today()}}catch(e){}return{amount:0,currency:"CUP",rate:1,date:""}}
function saveEconomyConfig(){contextStorage.setItem(ECON_CONFIG_KEY,JSON.stringify(economyConfig))}
function normalize(x){let y={...x,equipoId:x.equipoId||x.id||"",equipoSyncId:x.equipoSyncId||""};delete y.id;if(y.estado==="No reparado")y.estado="Devuelto";if(y.estado==="En espera a diagnóstico")y.estado="En espera de diagnóstico";if(y.categoria==="Baterías_Litio")y.categoria="Batería litio";if(y.categoria==="TV")y.categoria="Televisión";if(y.origen==="Establecimiento")y.origen="Negocio";if(!y.estado)y.estado="En espera de diagnóstico";if(y.categoria===undefined)y.categoria="Sin definir";if(y.cid===undefined)y.cid="";if(y.moneda===undefined)y.moneda="CUP";if(y.tasa===undefined)y.tasa="";if(y.margen===undefined)y.margen="";if(y.gananciaDisponible===undefined)y.gananciaDisponible="";if(y.economicoTecnicos===undefined)y.economicoTecnicos=y.tecnico||"";if(y.ordenFecha===undefined)y.ordenFecha=0;if(y.garantia===undefined)y.garantia=false;if(y.garantiaConcedida===undefined)y.garantiaConcedida=false;if(y.garantiaDuracion===undefined)y.garantiaDuracion="";if(y.garantiaUnidad===undefined)y.garantiaUnidad="meses";if(y.garantiaInicio===undefined)y.garantiaInicio="";if(y.garantiaVencimiento===undefined)y.garantiaVencimiento="";if(y.ticketGarantiaOrigen===undefined)y.ticketGarantiaOrigen="";if(y.ticketReingresoOrigen===undefined)y.ticketReingresoOrigen="";if(y.tipoReingresoGarantia===undefined)y.tipoReingresoGarantia=false;if(y.reingreso===undefined)y.reingreso=!!(y.ticketGarantiaOrigen||/reingreso/i.test(String(y.notas||"")));if(y.photoIds===undefined)y.photoIds=[];if(y.margen===undefined)y.margen="";const hasEconomyValues=y.precio!==undefined&&y.precio!==""&&y.inversion!==undefined&&y.inversion!=="";const gross=Number(y.precio||0)-Number(y.inversion||0);if(hasEconomyValues&&y.margen!==""&&gross<0)y.margen=0;else if(hasEconomyValues&&y.margen!==""&&Number(y.margen)>gross)y.margen=Math.max(0,gross);if(hasEconomyValues&&y.margen!==""&&Number.isFinite(gross))y.gananciaDisponible=gross-Number(y.margen||0);return y}
function normalizeMovement(x){return {...x,moneda:x.moneda||"CUP",tipo:x.tipo||"Entrada",cantidad:Math.abs(Number(x.cantidad||0)),tasa:x.tasa===""?"":Number(x.tasa||0),notas:x.notas||"",esSaldoInicial:!!x.esSaldoInicial}}
const SYNC_OUTBOX_KEY="nexum_sync_outbox_v1";
const EQUIPMENT_STORE_KEY="nexum_equipment_v1";
let suppressSyncDiff=false;
// Registro independiente del equipo físico: un equipo puede tener muchos tickets.
let equipmentRecords=loadEquipmentRecords();

/* V44: al cambiar el taller, recarga todo el estado local del nuevo contexto.
 * No se importan ni se borran las claves globales antiguas; cada taller tiene
 * su propia cola, bandeja, cursor, tasa, movimientos, tickets, equipos y fotos.
 */
function reloadActiveWorkshopContext(){
 if(window.NexumSyncBusy){window.__nexumWorkshopContextDeferred=true;return false;}
 const next=configuredWorkshopContext();
 if(next===ACTIVE_WORKSHOP_CONTEXT)return false;
 ACTIVE_WORKSHOP_CONTEXT=next;
 data=loadData();
 movements=loadMovements();
 economyConfig=loadEconomyConfig();
 categories=loadCategories();
 equipmentRecords=loadEquipmentRecords();
 try{
  const rateRecord=JSON.parse(contextStorage.getItem(SHARED_SETTINGS_KEY)||"null");
  if(rateRecord?.settingKey==="exchange_rate"&&Number(rateRecord.rate)>0){
   rememberRate(rateRecord.rate);
   economyConfig={...economyConfig,rate:Number(rateRecord.rate),date:rateRecord.updatedAt?.slice(0,10)||economyConfig.date};
   saveEconomyConfig();
  }
 }catch(e){console.warn("No se pudo cargar la tasa del taller activo",e);}
 document.querySelectorAll("dialog[open]").forEach(d=>d.close());
 fillSelects();
 clearForm();
 applyTheme();
 renderSettings();
 renderAll();
 window.dispatchEvent(new Event("nexum-workshop-context-changed"));
 return true;
}
window.addEventListener("nexum-sync-config-changed",reloadActiveWorkshopContext);
window.addEventListener("storage",e=>{if(e.key==="nexum_sync_config_v1")reloadActiveWorkshopContext();});
window.addEventListener("nexum-sync-idle",()=>{if(window.__nexumWorkshopContextDeferred){window.__nexumWorkshopContextDeferred=false;reloadActiveWorkshopContext();}});

/**
 * V6.0-dev-v14: persist the normalized startup snapshot before the first user save.
 * This is a local migration baseline, not an upload: it prevents legacy tickets from
 * being misclassified as new cloud records on the first edit after upgrading.
 * Existing outbox operations are deliberately preserved for explicit review.
 */
(function persistStartupSyncBaseline(){
 try{
  contextStorage.setItem(KEY,JSON.stringify(data));
  contextStorage.setItem("taller_electronica_v5_movements",JSON.stringify(movements));
  contextStorage.setItem(EQUIPMENT_STORE_KEY,JSON.stringify(equipmentRecords));
 }catch(err){console.warn("No se pudo persistir la referencia local de sincronización",err)}
})();
function withSyncMeta(record,entityType){const core=window.NexumSyncCore;if(core)return core.ensureSyncMeta({...record,entityType},record.remoteVersion);let r={...record};if(!r.syncId)r.syncId=crypto.randomUUID();if(!Number.isInteger(r.remoteVersion)||r.remoteVersion<0)r.remoteVersion=0;if(!r.syncStatus)r.syncStatus="local";r.entityType=entityType;return r}
function syncComparable(record){const copy={...record};delete copy.remoteVersion;delete copy.syncStatus;return JSON.stringify(stableSyncValue(copy))}
function stableSyncValue(value){if(Array.isArray(value))return value.map(stableSyncValue);if(value&&typeof value==="object")return Object.keys(value).sort().reduce((out,key)=>(out[key]=stableSyncValue(value[key]),out),{});return value}
function syncPayload(record){const payload={...record};delete payload.remoteVersion;delete payload.syncStatus;delete payload.entityType;return payload}
function queueChangedRecords(storageKey,currentRows,entityType,legacyKey){let previous=[];try{previous=JSON.parse(contextStorage.getItem(storageKey)||"[]")}catch{}if(!Array.isArray(previous))previous=[];const oldById=new Map(previous.filter(x=>x&&x.syncId).map(x=>[x.syncId,x]));for(const record of currentRows){if(!record?.syncId)continue;const old=oldById.get(record.syncId);if(!old||syncComparable(old)!==syncComparable(record))queueLocalOperation(entityType,record,"upsert",record[legacyKey]||record.id||record.equipoId||null)}}
function save(){
 // Compare against the last persisted local snapshot. Startup normalization is persisted separately,
 // so opening the app never enqueues the existing historical records for cloud upload.
 if(!suppressSyncDiff){queueChangedRecords(KEY,data,"ticket","ticketId");queueChangedRecords("taller_electronica_v5_movements",movements,"movement","id");queueChangedRecords(EQUIPMENT_STORE_KEY,equipmentRecords,"equipment","equipoId");}
 contextStorage.setItem(KEY,JSON.stringify(data));contextStorage.setItem("taller_electronica_v5_movements",JSON.stringify(movements));contextStorage.setItem(EQUIPMENT_STORE_KEY,JSON.stringify(equipmentRecords));saveEconomyConfig();renderAll()
}
/** Construye/migra el catálogo local de equipos desde tickets históricos sin encolarlos. */
function loadEquipmentRecords(){
 let stored=[];try{stored=JSON.parse(contextStorage.getItem(EQUIPMENT_STORE_KEY)||"[]")}catch(e){}
 if(!Array.isArray(stored))stored=[];
 const byVisible=new Map();
 for(const old of stored){if(old&&old.equipoId)byVisible.set(String(old.equipoId),withSyncMeta(old,"equipment"))}
 for(const t of data){
  const visible=String(t.equipoId||"").trim();if(!visible)continue;
  let e=byVisible.get(visible);
  if(!e){e=withSyncMeta({equipoId:visible,equipoSyncId:t.equipoSyncId||crypto.randomUUID(),marca:t.marca||"",modelo:t.modelo||"",serie:t.serie||"",descripcion:t.equipo||"",createdAtLocal:new Date().toISOString()},"equipment");byVisible.set(visible,e)}
  // Normaliza el UUID técnico por equipo, incluso cuando tickets legados tenían valores distintos.
  t.equipoSyncId=e.syncId;
  if(!e.descripcion&&t.equipo)e.descripcion=t.equipo;
  if(!e.modelo&&t.modelo)e.modelo=t.modelo;
 }
 return [...byVisible.values()];
}
function getOrCreateEquipment(ticket){
 const visible=String(ticket.equipoId||"").trim();
 let e=equipmentRecords.find(v=>String(v.equipoId)===visible);
 if(!e){e=withSyncMeta({equipoId:visible,equipoSyncId:ticket.equipoSyncId||crypto.randomUUID(),marca:ticket.marca||"",modelo:ticket.modelo||"",serie:ticket.serie||"",descripcion:ticket.equipo||"",createdAtLocal:new Date().toISOString()},"equipment");equipmentRecords.push(e)}
 ticket.equipoSyncId=e.syncId;
 if(ticket.equipo)e.descripcion=ticket.equipo;
 if(ticket.modelo)e.modelo=ticket.modelo;
 return e;
}
// La cola queda persistida localmente, pero esta versión no transmite ni importa datos remotos.
function queueLocalOperation(entityType,record,action="upsert",legacyId){try{const core=window.NexumSyncCore;if(!core||!record?.syncId)return;const queue=JSON.parse(contextStorage.getItem(SYNC_OUTBOX_KEY)||"[]");const op=core.makeOperation({entityType,record,action,baseVersion:Number(record.remoteVersion||0),payload:action==="delete"?null:syncPayload(record),legacyId});contextStorage.setItem(SYNC_OUTBOX_KEY,JSON.stringify(core.enqueue(queue,op)));record.syncStatus="pending";window.dispatchEvent(new Event("nexum-sync-local-pending"));}catch(err){console.warn("No se pudo preparar la operación local de sincronización",err)}}
function queueLocalDelete(entityType,record,legacyId){try{if(!record?.syncId)return;const q=JSON.parse(contextStorage.getItem(SYNC_OUTBOX_KEY)||"[]"),hasLocalOperation=q.some(op=>op.entityType===entityType&&op.entityId===record.syncId);if(Number(record.remoteVersion||0)>0||hasLocalOperation)queueLocalOperation(entityType,record,"delete",legacyId)}catch(err){console.warn("No se pudo preparar el borrado para sincronización",err)}}
// Persiste la migración de nombre/campos al arrancar, sin encolar ni transmitir el histórico.
try{contextStorage.setItem(KEY,JSON.stringify(data));contextStorage.setItem("taller_electronica_v5_movements",JSON.stringify(movements));contextStorage.setItem(EQUIPMENT_STORE_KEY,JSON.stringify(equipmentRecords));}catch(err){console.warn("No se pudo persistir la migración de identidad local",err)}
function nextId(){let n=data.reduce((m,x)=>Math.max(m,parseInt((x.equipoId||"").replace(/\D/g,""))||0),0)+1;return "EQ-"+String(n).padStart(4,"0")}
// IDs visibles nuevos incluyen aleatoriedad para evitar colisiones entre dispositivos; los históricos se conservan.
function uniqueVisibleId(prefix){return prefix+"-"+Date.now().toString(36).toUpperCase()+"-"+crypto.randomUUID().slice(0,4).toUpperCase()}
function nextTicketId(){return uniqueVisibleId("TK-A") }
function nextDateOrder(date){return data.filter(x=>x.fechaEntrada===date).reduce((m,x)=>Math.max(m,Number(x.ordenFecha||0)),0)+1}
function nextMovementId(){let id;do{id=uniqueVisibleId("ECN-X")}while(movements.some(x=>x.id===id));return id}
function show(view){const target=$(view);if(!target)return;document.querySelectorAll(".view").forEach(x=>x.classList.remove("active"));target.classList.add("active");document.querySelectorAll("[data-view]").forEach(x=>x.classList.toggle("active",x.dataset.view===view));if(view==="cola")renderQueue();if(view==="historico")renderHistory();if(view==="estadisticas")renderStatistics();if(view==="economia")renderEconomy();if(view==="configuracion"){closeSettingsPanel();renderSettings();}if(window.matchMedia("(max-width: 900px)").matches)setSidebarOpen(false)}
document.querySelectorAll("[data-view]").forEach(b=>b.onclick=()=>show(b.dataset.view));document.querySelectorAll("[data-view-target]").forEach(b=>b.onclick=()=>show(b.dataset.viewTarget));
// V6.0.54beta: alinear el borde superior del menú exactamente 1 CSS px por encima del final real de la barra.
function syncSidebarTop(){const bar=document.querySelector(".topbar");if(!bar)return;const bottom=bar.getBoundingClientRect().bottom;document.documentElement.style.setProperty("--nexum-sidebar-top",Math.max(0,bottom+1)+"px")}
syncSidebarTop();window.addEventListener("resize",syncSidebarTop,{passive:true});window.addEventListener("orientationchange",syncSidebarTop,{passive:true});
if(typeof ResizeObserver!=="undefined"){const topbarForSidebar=document.querySelector(".topbar");if(topbarForSidebar)new ResizeObserver(syncSidebarTop).observe(topbarForSidebar)}
function setSidebarOpen(open){const toggle=$("menuToggleBtn"),backdrop=$("sidebarBackdrop");if(!$("appSidebar")||!toggle||!backdrop)return;document.body.classList.toggle("sidebar-open",!!open);toggle.setAttribute("aria-expanded",String(!!open));toggle.setAttribute("aria-label",open?"Cerrar menú":"Abrir menú");toggle.title=open?"Cerrar menú":"Abrir menú";backdrop.hidden=!open||!window.matchMedia("(max-width: 900px)").matches}
const menuToggle=$("menuToggleBtn"),brandMenu=$("brandMenuBtn"),backdrop=$("sidebarBackdrop");if(menuToggle)menuToggle.addEventListener("click",()=>setSidebarOpen(!document.body.classList.contains("sidebar-open")));if(brandMenu)brandMenu.addEventListener("click",()=>{if(document.body.classList.contains("sidebar-open")){show("inicio");setSidebarOpen(false)}else setSidebarOpen(true)});if(backdrop)backdrop.addEventListener("click",()=>setSidebarOpen(false));document.addEventListener("keydown",e=>{if(e.key==="Escape"&&document.body.classList.contains("sidebar-open"))setSidebarOpen(false)});
window.addEventListener("resize",()=>{const backdrop=$("sidebarBackdrop");if(backdrop)backdrop.hidden=!document.body.classList.contains("sidebar-open")||!window.matchMedia("(max-width: 900px)").matches});
if(window.matchMedia("(min-width: 901px)").matches)setSidebarOpen(true);
function applyTheme(){
 const root=document.documentElement,mode=["system","light","dark"].includes(appSettings.theme)?appSettings.theme:"system";
 const palettes={
  nexum:{accent:"#2374e1",light:["#f2f6fc","#ffffff","#e7eef8","#172b45","#64758c","#d4dfed","#ffffff","#edf4ff"],dark:["#0b1422","#131f30","#1b2a3e","#edf4ff","#a6b6cb","#2b3d54","#101c2b","#203754"]},
  midnight:{accent:"#8b7cf6",light:["#f4f2ff","#ffffff","#ebe8ff","#29204f","#716a91","#ded8fa","#ffffff","#eeeaff"],dark:["#100d20","#1b1730","#27213f","#f4f0ff","#b9b0d8","#3a3158","#19142a","#352b57"]},
  graphite:{accent:"#8b9aaa",light:["#f1f3f5","#ffffff","#e5e8eb","#222a32","#68737e","#d5dbe0","#ffffff","#e9edf0"],dark:["#171b20","#222830","#2d343d","#edf1f4","#aeb8c2","#404953","#1c2229","#353e48"]},
  light:{accent:"#187c9c",light:["#ffffff","#ffffff","#f0f8fa","#163b49","#617d87","#d4e5e9","#ffffff","#e3f4f7"],dark:["#0e2027","#172f38","#21404b","#eafaff","#a8c6cf","#35545e","#12272f","#244954"]},
  ocean:{accent:"#08a6c2",light:["#edf8fb","#ffffff","#ddf2f7","#124453","#5e8390","#c8e3eb","#ffffff","#dff4f8"],dark:["#091b24","#102a36","#183946","#e8faff","#9dc2ce","#2a4b59","#0e232d","#1c4554"]},
  forest:{accent:"#2c9b72",light:["#f0f8f3","#ffffff","#e2f2e8","#173d2b","#63816e","#d1e4d7","#ffffff","#e3f4e8"],dark:["#0c1d16","#142b20","#1e3b2c","#eaf8ef","#a5c7b1","#31513f","#10241a","#204b36"]}
 };
 const palette=palettes[appSettings.palette]?appSettings.palette:"nexum",dark=mode==="dark"||(mode==="system"&&window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches),p=palettes[palette],v=dark?p.dark:p.light;
 root.dataset.theme=mode;root.dataset.palette=palette;
 root.dataset.fontSize=["small","medium","large"].includes(appSettings.fontSize)?appSettings.fontSize:"medium";
 root.dataset.iconSize=["small","medium","large"].includes(appSettings.iconSize)?appSettings.iconSize:"medium";
 ["--bg","--card","--surface","--text","--muted","--line","--field","--nav","--selected"].forEach((k,i)=>root.style.setProperty(k,v[i]));
 root.style.setProperty("--soft",v[2]);root.style.setProperty("--border",v[5]);root.style.setProperty("--border-color",v[5]);root.style.setProperty("--surface-2",v[2]);root.style.setProperty("--surface-hover",v[2]);
 root.style.setProperty("--accent",p.accent);
 const logo=$("brandLogo");if(logo&&logo.getAttribute("src")!=="logo-oscuro.svg")logo.src="logo-oscuro.svg";
 const meta=document.querySelector('meta[name="theme-color"]');if(meta)meta.content=v[0];
 if($("themeMode"))$("themeMode").value=mode;if($("colorPalette"))$("colorPalette").value=palette;if($("fontSize"))$("fontSize").value=root.dataset.fontSize;if($("iconSize"))$("iconSize").value=root.dataset.iconSize;
}
function renderCategoryManager(){const host=$("categoryManager");if(!host)return;host.innerHTML=categories.map((c,i)=>`<div class="category-row"><span>${esc(c)}</span>${c==="Sin definir"?'<small class="muted">Obligatoria</small>':`<button class="secondary" onclick="removeCategory(${i})">Quitar</button>`}</div>`).join("")}

// Navegación interna de Configuración: menú principal y paneles independientes.
function openSettingsPanel(name){const menu=$("settingsMenu");if(!menu)return;menu.classList.add("hidden");document.querySelectorAll("[data-settings-panel]").forEach(p=>p.classList.toggle("settings-panel-active",p.dataset.settingsPanel===name));}
function closeSettingsPanel(){const menu=$("settingsMenu");if(!menu)return;document.querySelectorAll("[data-settings-panel]").forEach(p=>p.classList.remove("settings-panel-active"));menu.classList.remove("hidden");}
document.querySelectorAll("[data-settings-open]").forEach(b=>b.addEventListener("click",async()=>{const name=b.dataset.settingsOpen;if(name==="desarrolladores"){if(b.dataset.verifying==="1")return;b.dataset.verifying="1";b.disabled=true;const original=b.querySelector("strong")?.textContent||"Desarrolladores";const small=b.querySelector("small");b.classList.add("settings-verifying");if(b.querySelector("strong"))b.querySelector("strong").textContent="Verificando acceso…";if(small)small.textContent="Comprobando permisos con el servidor";try{const allowed=await window.NexumGlobalAdminGate?.();if(allowed)openSettingsPanel(name);}finally{b.dataset.verifying="0";b.disabled=false;b.classList.remove("settings-verifying");if(b.querySelector("strong"))b.querySelector("strong").textContent=original;if(small)small.textContent="Administración y mantenimiento";}return;}openSettingsPanel(name);}));
document.querySelectorAll("[data-settings-back]").forEach(b=>b.addEventListener("click",closeSettingsPanel));
function renderSettings(){if($("themeMode"))$("themeMode").value=appSettings.theme||"system";if($("colorPalette"))$("colorPalette").value=appSettings.palette||"blue";if($("fontSize"))$("fontSize").value=appSettings.fontSize||"medium";if($("iconSize"))$("iconSize").value=appSettings.iconSize||"medium";if($("settingRate"))$("settingRate").value=rememberedRate()||currentRate();renderCategoryManager()}
function removeCategory(i){const c=categories[i];if(!c||c==="Sin definir")return;if(data.some(x=>x.categoria===c)&&!confirm(`Hay tickets que usan «${c}». Se quitará de las opciones nuevas, pero los tickets existentes conservarán el dato. ¿Continuar?`))return;categories=categories.filter((_,n)=>n!==i);contextStorage.setItem(CATEGORIES_KEY,JSON.stringify(categories));fillSelects();renderCategoryManager()}
function updatePreference(key,value){appSettings={...preferenceDefaults(),...appSettings,[key]:value};persistPreferences();applyTheme()}
$("themeMode").onchange=()=>updatePreference("theme",$("themeMode").value);
$("colorPalette").onchange=()=>updatePreference("palette",$("colorPalette").value);
$("fontSize").onchange=()=>updatePreference("fontSize",$("fontSize").value);
$("iconSize").onchange=()=>updatePreference("iconSize",$("iconSize").value);
$("resetPreferencesBtn").onclick=()=>{appSettings=preferenceDefaults();persistPreferences();applyTheme();renderSettings()};
$("saveRateBtn").onclick=()=>{const r=Number($("settingRate").value);if(!(r>0)){alert("La tasa debe ser mayor que cero.");return}rememberRate(r);economyConfig={...economyConfig,rate:r,date:today()};saveEconomyConfig();queueSharedRate(r);alert("Tasa guardada y puesta en cola para sincronizar con el taller. Pulsa Sincronizar en los dispositivos.");};
$("addCategoryBtn").onclick=()=>{const v=$("newCategory").value.trim();if(!v){alert("Escribe un nombre para la categoría.");return}if(categories.some(c=>c.toLocaleLowerCase()===v.toLocaleLowerCase())){alert("Esa categoría ya existe.");return}categories.push(v);contextStorage.setItem(CATEGORIES_KEY,JSON.stringify(categories));$("newCategory").value="";fillSelects();renderCategoryManager()};
if(window.matchMedia){window.matchMedia("(prefers-color-scheme: dark)").addEventListener?.("change",()=>{if((appSettings.theme||"system")==="system")applyTheme()})}
function fillSelects(){["categoria","filterCategoria"].forEach(id=>{const s=$(id);if(!s)return;const isFilter=id==="filterCategoria";s.innerHTML=(isFilter?'<option value="">Todas</option>':'')+categories.map((c,i)=>`<option value="${escAttr(c)}"${i===0&&!isFilter?" selected":""}>${esc(c)}</option>`).join("")});["estado","filterEstado"].forEach(id=>{const s=$(id);if(!s)return;s.innerHTML=(id==="filterEstado"?'<option value="">Todos</option>':'')+statuses.map(v=>`<option value="${escAttr(v)}">${esc(v)}</option>`).join("")})}
fillSelects();
/** Calcula la sugerencia de margen sin escribirla sobre una decisión manual. */
function suggestedMargin(investment){const n=Math.max(0,Number(investment)||0);return Math.ceil((n*0.60)/50)*50;}
/** Calcula el precio sugerido: mínimo 1000, doble de inversión y al menos 500 de ganancia disponible. */
function suggestedPrice(investment){const n=Math.max(0,Number(investment)||0);const m=suggestedMargin(n);return Math.max(1000,n*2,n+m+500);}
/** Actualiza solo placeholders; nunca reemplaza valores que el técnico ya escribió. */
function updatePricingSuggestions(){const raw=$("inversion")?.value||"";const inv=Number(raw);if(!$('margen')||!$('precio'))return;const active=raw!==""&&Number.isFinite(inv)&&inv>0;$("margen").placeholder=active?String(suggestedMargin(inv)):"";$("precio").placeholder=active?String(suggestedPrice(inv)):"";}
/* V6.0-dev-v82 — sugerencias y autocompletado de clientes dentro del taller activo. */
function clientKey(v){return String(v||"").trim().normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLocaleLowerCase()}
function knownClients(){
 const seen=new Map();
 for(const t of data){
  const cliente=String(t.cliente||"").trim(),cid=String(t.cid||"").trim(),contacto=String(t.contacto||"").trim();
  if(!cliente&&!cid&&!contacto)continue;
  const key=clientKey(cid)? "cid:"+clientKey(cid) : "name-contact:"+clientKey(cliente)+"|"+clientKey(contacto);
  const old=seen.get(key);
  if(!old)seen.set(key,{cliente,cid,contacto});
  else {if(!old.cliente&&cliente)old.cliente=cliente;if(!old.cid&&cid)old.cid=cid;if(!old.contacto&&contacto)old.contacto=contacto;}
 }
 return [...seen.values()];
}
function attachClientAssist(prefix=""){
 const ids={cliente:prefix+"cliente",cid:prefix+"cid",contacto:prefix+"contacto"};
 const inputs=Object.entries(ids).map(([field,id])=>({field,el:document.getElementById(id)})).filter(x=>x.el);
 const panels=new Map();
 const hideAll=()=>panels.forEach(panel=>panel.root.classList.remove("open"));
 const selectClient=client=>{
  for(const {field,el} of inputs)el.value=client[field]||"";
  hideAll();
 };
 const showFor=source=>{
  /* Cierra cualquier panel de sugerencias de la app, incluso si otra inicialización lo creó. */
  document.querySelectorAll(".client-suggestion-panel.open").forEach(node=>node.classList.remove("open"));
  const panel=panels.get(source.field);if(!panel)return;
  const query=clientKey(source.el.value);
  const clients=knownClients();
  const matches=clients.filter(c=>[c.cliente,c.cid,c.contacto].map(clientKey).some(v=>v&&(!query||v.includes(query))));
  panel.results.replaceChildren();
  if(!matches.length){panel.root.classList.remove("open");return}
  for(const client of matches){
   const option=document.createElement("button");option.type="button";option.className="client-suggestion-option";
   const name=document.createElement("strong");name.textContent=client.cliente||"Cliente sin nombre";option.appendChild(name);
   const detail=document.createElement("span");detail.textContent=[client.cid?"CID: "+client.cid:"",client.contacto?"Contacto: "+client.contacto:""].filter(Boolean).join(" · ");option.appendChild(detail);
   option.addEventListener("pointerdown",e=>e.preventDefault());
   option.addEventListener("click",()=>selectClient(client));
   panel.results.appendChild(option);
  }
  panel.root.classList.add("open");
 };
 for(const {field,el} of inputs){
  const label=el.closest("label");if(!label)continue;
  /* Idempotencia: elimina paneles previos antes de crear uno nuevo para este campo. */
  label.querySelectorAll(":scope > .client-suggestion-panel").forEach(node=>node.remove());
  label.classList.add("client-suggestion-anchor");
  const root=document.createElement("div");root.className="client-suggestion-panel";root.setAttribute("role","listbox");
  const head=document.createElement("div");head.className="client-suggestion-head";
  const caption=document.createElement("span");caption.textContent="Clientes coincidentes";head.appendChild(caption);
  const close=document.createElement("button");close.type="button";close.className="client-suggestion-close";close.textContent="Ocultar ×";close.setAttribute("aria-label","Ocultar sugerencias");close.addEventListener("click",()=>root.classList.remove("open"));head.appendChild(close);
  const results=document.createElement("div");results.className="client-suggestion-results";
  root.append(head,results);label.appendChild(root);panels.set(field,{root,results});
  el.removeAttribute("list");el.setAttribute("autocomplete","off");
  el.addEventListener("focus",()=>showFor({field,el}));
  el.addEventListener("input",()=>showFor({field,el}));
  el.addEventListener("change",()=>showFor({field,el}));
  el.addEventListener("keydown",e=>{if(e.key==="Escape")root.classList.remove("open")});
 }
 document.addEventListener("pointerdown",e=>{if(!e.target.closest(".client-suggestion-anchor"))hideAll()});
}
function refreshClientSuggestions(){
 const list=document.getElementById("clientSuggestions");if(!list)return;
 list.innerHTML="";const values=new Set();
 for(const c of knownClients())for(const v of [c.cliente,c.cid,c.contacto])if(v&&!values.has(v)){values.add(v);const opt=document.createElement("option");opt.value=v;list.appendChild(opt);}
}
function clearForm(){warrantyEditId=null;$("caseForm").reset();refreshClientSuggestions();$("id").readOnly=false;$("id").value=nextId();$("ticketId").value=nextTicketId();$("ticketId").readOnly=true;$("fechaEntrada").value=today();$("estado").value="En espera de diagnóstico";$("categoria").value="";$("moneda").value="CUP";$("tasa").value=rememberedRate();$("tasa").disabled=false;updatePricingSuggestions()}
function loadWarrantyForm(old,isWarranty){warrantyEditId=old.ticketId;$("id").readOnly=false;$("id").value=old.equipoId||nextId();$("ticketId").value=nextTicketId();$("ticketId").readOnly=true;$("fechaEntrada").value=today();if($("pagoInicial"))$("pagoInicial").value="";$("cliente").value=old.cliente||"";$("cid").value=old.cid||"";$("contacto").value=old.contacto||"";$("equipo").value=old.equipo||"";$("modelo").value=old.modelo||"";$("categoria").value=old.categoria||"Sin definir";$("origen").value=old.origen||"Particular";$("referido").value=old.referido||"";$("problema").value="";$("diagnostico").value="";$("tecnico").value=old.tecnico||"";$("estado").value="En espera de diagnóstico";$("inversion").value="";$("margen").value="";$("precio").value="";$("garantia").checked=!!isWarranty;updatePricingSuggestions();$("accesorios").value=old.accesorios||"";$("notas").value=isWarranty?`Reingreso por garantía del ticket ${old.ticketId}`:"Reingreso normal del equipo";$("moneda").value=old.moneda||"CUP";$("tasa").value=old.tasa||rememberedRate();$("tasa").disabled=$("moneda").value==="USD";$("detailDialog").open&&$("detailDialog").close();show("nuevo");if(isWarranty)alert(`Reingreso por garantía. Ticket original: ${old.ticketId}. ${warrantySummary(old)}`);}
function addWarrantyDuration(date,amount,unit){const d=new Date((date||today())+"T12:00:00");const n=Math.max(0,Number(amount)||0);if(unit==="días")d.setDate(d.getDate()+n);else if(unit==="semanas")d.setDate(d.getDate()+7*n);else if(unit==="meses"||unit==="año"){const day=d.getDate();if(unit==="meses")d.setDate(1),d.setMonth(d.getMonth()+n);else d.setDate(1),d.setFullYear(d.getFullYear()+n);const lastDay=new Date(d.getFullYear(),d.getMonth()+1,0).getDate();d.setDate(Math.min(day,lastDay));}return d.toISOString().slice(0,10)}
/**
 * Estado único de la garantía concedida al cliente.
 * Centraliza el cálculo para que la tarjeta, el detalle y el resumen de reingreso
 * no muestren estados o contadores distintos. La garantía no está vigente antes
 * de su fecha de inicio; el día de vencimiento se considera incluido.
 */
function warrantyStatus(x){
 if(!x?.garantiaConcedida)return null;
 if(!x.garantiaInicio||!x.garantiaVencimiento)return {kind:"unknown",left:null,label:"Garantía sin fechas"};
 const now=new Date();
 const localToday=[now.getFullYear(),String(now.getMonth()+1).padStart(2,"0"),String(now.getDate()).padStart(2,"0")].join("-");
 if(localToday<x.garantiaInicio)return {kind:"pending",left:null,label:`Inicia ${displayDate(x.garantiaInicio)}`};
 // Compara fechas de calendario, no horas: contar hasta las 23:59 añadía un día extra.
 const toDayNumber=s=>{const [y,m,d]=String(s).split("-").map(Number);return Date.UTC(y,m-1,d)/86400000;};
 const left=toDayNumber(x.garantiaVencimiento)-toDayNumber(localToday);
 if(left<0)return {kind:"expired",left,label:"Garantía vencida"};
 if(left===0)return {kind:"active",left,label:"Vence hoy"};
 return {kind:"active",left,label:`${left} ${left===1?"día":"días"} restantes`};
}
function warrantySummary(x){if(!x?.garantiaConcedida||!x.garantiaVencimiento)return "El ticket original no tiene una garantía registrada.";const status=warrantyStatus(x);const state=status?.kind==="pending"?`comienza el ${displayDate(x.garantiaInicio)}`:status?.kind==="expired"?`vencida hace ${Math.abs(status.left)} día(s)`:status?.kind==="unknown"?"sin fechas completas":`restan ${status.left} día(s)`;return `Garantía original: ${x.garantiaDuracion} ${x.garantiaUnidad}; vence ${displayDate(x.garantiaVencimiento)}; ${state}.`}
function warrantyDetails(x){if(!x.garantiaConcedida)return '<p class="muted">No se ha registrado una garantía concedida para este ticket.</p>';const status=warrantyStatus(x);const label=status?.kind==="pending"?`Pendiente; inicia ${displayDate(x.garantiaInicio)}`:status?.kind==="expired"?`Vencida hace ${Math.abs(status.left)} día(s)`:status?.kind==="active"?`Vigente; restan ${status.left} día(s)`:"Sin fecha calculada";return `<p><b>Garantía concedida:</b> ${esc(x.garantiaDuracion)} ${esc(x.garantiaUnidad)}</p><p><b>Inicio:</b> ${esc(displayDate(x.garantiaInicio))} · <b>Vencimiento:</b> ${esc(displayDate(x.garantiaVencimiento))}</p><p><b>Estado:</b> ${label}</p>`}
/**
 * V5.6.16-beta — Indicadores de tarjetas.
 * Solo representa la garantía concedida al cliente; `garantia` y
 * `tipoReingresoGarantia` describen el motivo del ingreso y no activan este sello.
 * Las garantías futuras o sin fechas completas no se presentan como activas/vencidas.
 */
function warrantyCardBadge(x){
 const status=warrantyStatus(x);
 // Un reingreso por garantía no implica que este nuevo ticket tenga garantía concedida.
 if(!status){
  if(x.tipoReingresoGarantia||x.garantia)return `<div class="card-warranty neutral" title="Reingreso por garantía"><span class="card-warranty-icon" aria-hidden="true">${toolIcon()}</span><span>Reingreso<br>por garantía</span></div>`;
  return `<div class="card-warranty neutral" title="Sin garantía concedida"><span class="card-warranty-icon" aria-hidden="true">${minusIcon()}</span><span>Sin garantía</span></div>`;
 }
 if(status.kind==="pending"||status.kind==="unknown")return "";
 if(status.kind==="active")return `<div class="card-warranty active" title="Garantía concedida al cliente"><span class="card-warranty-icon" aria-hidden="true">${shieldIcon(false)}</span><span>${esc(status.label)}</span></div>`;
 return `<div class="card-warranty expired" title="Garantía concedida vencida"><span class="card-warranty-icon" aria-hidden="true">${shieldIcon(true)}</span><span>Garantía vencida</span></div>`;
}
// Iconos SVG locales para que el aspecto sea nítido y consistente en Android/PWA.
function shieldIcon(broken){return broken?'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 20 6v5c0 5-3.4 8.3-8 10-4.6-1.7-8-5-8-10V6l8-3Z"/><path d="m7 7 4 4-2 2 4 3 4-5"/></svg>':'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 20 6v5c0 5-3.4 8.3-8 10-4.6-1.7-8-5-8-10V6l8-3Z"/><path d="m8 12 2.5 2.5L16 9"/></svg>'}
function minusIcon(){return '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8 12h8"/></svg>'}
// V5.6.17-beta: una sola silueta continua evita el rombo/rectángulo interior sobrante.
function toolIcon(){return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.1-3.1a6 6 0 0 1-7.9 7.9l-7 7a2.1 2.1 0 0 1-3-3l7-7a6 6 0 0 1 7.9-7.9l-3.1 3.1Z"/></svg>'}

$("caseForm").onsubmit=async e=>{e.preventDefault();const cliente=$("cliente").value.trim(),contacto=$("contacto").value.trim(),equipo=$("equipo").value.trim();if(!cliente||!contacto||!equipo){alert("Para crear el registro debes completar Cliente, Contacto y Equipo.");return}const cur=$("moneda").value,rate=cur==="USD"?1:Number($("tasa").value||rememberedRate());if(cur!=="USD"&&!(rate>0)){alert("Para CUP debes indicar el cambio monetario.");return}const invRaw=$("inversion").value,marginRaw=$("margen").value,priceRaw=$("precio").value;const inv=invRaw===""?"":Number(invRaw);let margin=marginRaw===""?"":Number(marginRaw);let price=priceRaw===""?"":Number(priceRaw);if(inv!==""&&price!==""){const gross=price-inv;if(gross<0&&margin!=="")margin=0;else if(margin!==""&&margin>gross)margin=Math.max(0,gross);}const initialPaid=Number($("pagoInicial").value||0);if(!Number.isFinite(initialPaid)||initialPaid<0){alert("El pago inicial no puede ser negativo.");return}if(initialPaid>0&&!(Number(price)>0)){alert("Para registrar un pago inicial debes indicar el Precio final.");return}if(initialPaid>Number(price)+0.005){alert("El pago inicial supera el Precio final. Revisa el importe.");return}const x=withSyncMeta({equipoId:$("id").value.trim(),equipoSyncId:(data.find(v=>v.equipoId===$("id").value.trim())?.equipoSyncId||equipmentRecords.find(v=>v.equipoId===$("id").value.trim())?.syncId||"")||crypto.randomUUID(),ticketId:$("ticketId").value,fechaEntrada:$("fechaEntrada").value||today(),fechaSalida:$("fechaSalida").value||"",ordenFecha:nextDateOrder($("fechaEntrada").value||today()),cliente,cid:$("cid").value.trim(),contacto,equipo,origen:$("origen").value,referido:$("referido").value.trim(),modelo:$("modelo").value.trim(),categoria:$("categoria").value,problema:$("problema").value.trim(),diagnostico:$("diagnostico").value.trim(),tecnico:$("tecnico").value,estado:$("estado").value,accesorios:$("accesorios").value.trim(),inversion:inv,margen:margin,precio:price,moneda:cur,tasa:rate,notas:$("notas").value.trim(),garantia:$("garantia").checked,ticketGarantiaOrigen:warrantyEditId&&$("garantia").checked?warrantyEditId:"",ticketReingresoOrigen:warrantyEditId||"",tipoReingresoGarantia:!!(warrantyEditId&&$("garantia").checked),reingreso:!!warrantyEditId,garantiaConcedida:false,garantiaDuracion:"",garantiaUnidad:"meses",garantiaInicio:"",garantiaVencimiento:"",photoIds:await storeSelectedPhotos(),paymentLedgerMode:"tracked",pagos:[]},"ticket");if(initialPaid>0){x.pagos.push(window.NexumPayments.createPayment({paymentId:crypto.randomUUID(),fecha:x.fechaSalida||today(),cantidad:initialPaid,moneda:cur,tasa:rate,notas:"Pago inicial al crear el ticket",origen:"pago_inicial"}));}if(x.estado==="Pendiente de pago"&&Number(x.precio)>0&&window.NexumPayments.outstanding(x)<=0.005){x.estado="Entregado / Conforme";if(!x.fechaSalida)x.fechaSalida=today();}if(x.precio>0&&x.estado==="Entregado / Conforme"&&window.NexumPayments.outstanding(x)>0.005)x.estado="Pendiente de pago";if(!validateFinal(x))return;if(cur!=="USD")rememberRate(rate);const equipmentRecord=getOrCreateEquipment(x);data.push(x);save();alert(warrantyEditId?($("garantia").checked?"Nuevo ticket de garantía creado: ":"Nuevo ticket de reingreso creado: ")+x.ticketId:"Equipo ingresado: "+x.ticketId);clearForm();show("cola")};
function validateFinal(x){if(x.estado==="Pendiente de pago"&&!(Number(x.precio)>0)){alert("El estado Pendiente de pago requiere un Precio final mayor que cero.");return false}if(finals.includes(x.estado)&&!x.tecnico?.trim()){alert("Un estado final requiere al menos un técnico.");return false}if(finals.includes(x.estado)&&!x.fechaSalida){alert("Un estado final requiere Fecha de salida.");return false}if(x.fechaSalida&&!finals.includes(x.estado)){alert("Si existe Fecha de salida, el estado debe ser final.");return false}return true}
function stat(l,v){return `<div class="stat"><b>${esc(v)}</b><span>${esc(l)}</span></div>`}
function renderStats(){let active=data.filter(x=>!finals.includes(x.estado));$("stats").innerHTML=stat("Equipos en registro",data.length)+stat("Activos en taller",active.length)+stat("Esperando piezas",data.filter(x=>x.estado==="En espera de piezas").length)+stat("Listos",data.filter(x=>x.estado==="Listo para recoger"||x.estado==="Listo para devolver").length)+stat("En diagnóstico",data.filter(x=>x.estado==="En diagnóstico").length)+stat("Pendientes de pago",data.filter(x=>x.estado==="Pendiente de pago").length)+stat("Entregados",data.filter(x=>x.estado==="Entregado / Conforme").length)+stat("Devueltos",data.filter(x=>x.estado==="Devuelto").length)+stat("Derivados",data.filter(x=>x.estado==="Derivado").length)}
function statusClass(x){if(x.estado==="Pendiente de pago")return"pending-payment";if(x.estado==="Entregado / Conforme")return"done";if(x.estado==="Devuelto")return"returned";if(x.estado==="Cancelado")return"cancelled";if(x.estado==="En espera de confirmación"||x.estado==="En espera de piezas")return"confirm";if(x.estado==="Listo para recoger"||x.estado==="Listo para devolver")return"ready";if(x.estado==="Derivado")return"derived";return"wait"}
function actionButtons(x){return `<div class="actions"><button class="secondary" onclick="examine('${escAttr(x.ticketId)}')">Examinar</button><button class="danger" onclick="deleteCase('${escAttr(x.ticketId)}')">Borrar</button></div>`}
function displayDate(v){if(!v)return "—";let m=String(v).match(/^(\d{4})-(\d{2})-(\d{2})$/);return m?`${m[3]}/${m[2]}/${m[1]}`:String(v)}
function profitabilitySeal(x){if(!finals.includes(x.estado))return "";const e=ticketEconomy(x);if(e.gross<0)return '<span class="seal loss-seal">PÉRDIDA</span>';const thresholdUSD=1;if(e.grossUSD>0&&e.grossUSD<thresholdUSD)return '<span class="seal low-profit-seal">BAJA RENTABILIDAD</span>';if(e.gross===0)return '<span class="seal low-profit-seal">BAJA RENTABILIDAD</span>';return ""}
function card(x){return `<div class="case ${statusClass(x)}"><div class="case-head"><h3>${esc(x.equipoId)} · ${esc(x.equipo)}</h3>${warrantyCardBadge(x)}</div><div class="meta"><b>Ticket: ${esc(x.ticketId)}</b><br><b>${esc(x.cliente)}</b> · ${esc(x.contacto)}<br>${esc(x.categoria||"Sin categoría")}${x.modelo?" · "+esc(x.modelo):""}<br>Entrada: ${esc(displayDate(x.fechaEntrada))}${x.fechaSalida?" · Salida: "+esc(displayDate(x.fechaSalida)):""}${x.tecnico?" · Técnico: "+esc(x.tecnico):""}</div><span class="badge">${esc(x.estado)}</span>${x.garantia?'<span class="seal warranty-seal">GARANTÍA</span>':''}${profitabilitySeal(x)}${actionButtons(x)}</div>`}
function list(arr){return `<div class="listwrap"><table class="listtable"><thead><tr><th>ID equipo</th><th>Ticket</th><th>Entrada / salida</th><th>Cliente</th><th>Equipo</th><th>Categoría</th><th>Estado</th><th>Acciones</th></tr></thead><tbody>${arr.map(x=>`<tr class="row${statusClass(x)}"><td>${esc(x.equipoId)}</td><td>${esc(x.ticketId)}</td><td>${esc(displayDate(x.fechaEntrada))}${x.fechaSalida?"<br><span class=\"muted\">"+esc(displayDate(x.fechaSalida))+"</span>":""}</td><td>${esc(x.cliente)}<br><span class=\"muted\">${esc(x.contacto)}</span></td><td>${esc(x.equipo)}${x.modelo?"<br><span class=\"muted\">"+esc(x.modelo)+"</span>":""}</td><td>${esc(x.categoria||"—")}</td><td><span class="badge">${esc(x.estado)}</span></td><td>${actionButtons(x)}</td></tr>`).join("")}</tbody></table></div>`}
function historyTextMatch(value,query){const normalize=v=>String(v??"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLocaleLowerCase();return !query||normalize(value).includes(normalize(query))}
function historySelectedValues(group){return Array.from(document.querySelectorAll('[data-history-group="'+group+'"]:checked')).map(el=>el.value)}
function historySearchFields(){return historySelectedValues("search")}
function historyDateInPeriod(date){if(historyPeriod!=="custom")return historyPeriod==="all"||inPeriod(date,historyPeriod);if(!date)return false;const d=String(date).slice(0,10);return(!historyCustomFrom||d>=historyCustomFrom)&&(!historyCustomTo||d<=historyCustomTo)}
function historyMultiOption(value,label,group,checked=false){return '<label class="history-check-option"><input type="checkbox" data-history-group="'+escAttr(group)+'" value="'+escAttr(value)+'"'+(checked?' checked':'')+'><span>'+esc(label)+'</span></label>'}
function renderHistoryFilterOptions(){const search=$("historySearchFields"),cat=$("historyCategories"),state=$("historyStates"),origin=$("historyOrigins");if(search&&!search.children.length){const fields=[["ticketId","Ticket ID"],["equipoId","Equipo ID"],["cliente","Cliente"],["cid","CID"],["contacto","Contacto"],["equipo","Equipo"],["marca","Marca"],["modelo","Modelo"],["serie","Número de serie"],["categoria","Categoría"],["origen","Origen"],["estado","Estado"],["tecnico","Técnico"],["fechaEntrada","Fecha de entrada"],["fechaSalida","Fecha de salida"],["problema","Problema"],["diagnostico","Diagnóstico"],["accesorios","Accesorios"],["notas","Notas"],["referido","Referido"],["garantia","Garantía"],["inversion","Inversión"],["margen","Margen"],["precio","Precio final"]];search.innerHTML=historyMultiOption("all","Cualquier dato","search",true)+fields.map(([v,l])=>historyMultiOption(v,l,"search")).join("");}const fill=(host,values,group)=>{if(!host||host.children.length)return;host.innerHTML=values.filter(v=>String(v||"").trim()).sort((a,b)=>String(a).localeCompare(String(b),"es")).map(v=>historyMultiOption(v,v,group)).join("")||'<span class="muted">Sin opciones</span>'};fill(cat,[...new Set(data.map(x=>x.categoria))],"category");fill(state,[...new Set(data.map(x=>x.estado))],"state");fill(origin,[...new Set(data.map(x=>x.origen))],"origin")}
function matches(x){const q=($("search").value||"").trim(),searchFields=historySearchFields();if(q){const values=searchFields.includes("all")||!searchFields.length?Object.values(x):searchFields.map(k=>x[k]);if(!values.some(v=>historyTextMatch(v,q)))return false;}const categories=historySelectedValues("category"),states=historySelectedValues("state"),origins=historySelectedValues("origin");const date=String(historyDateField==="salida"?(x.fechaSalida||""):(x.fechaEntrada||""));return(!categories.length||categories.includes(x.categoria))&&(!states.length||states.includes(x.estado))&&(!origins.length||origins.includes(x.origen))&&historyDateInPeriod(date)}

function renderQueue(){const sortByDate=(a,b)=>String(a.fechaEntrada||"").localeCompare(String(b.fechaEntrada||""));const normal=data.filter(x=>queueStates.includes(x.estado)).slice().sort(sortByDate);const frozen=data.filter(x=>frozenStates.includes(x.estado)).slice().sort(sortByDate);const ready=data.filter(x=>x.estado==="Listo para recoger"||x.estado==="Listo para devolver").slice().sort(sortByDate);const host=$("queue");if(!host)return;const group=(title,arr)=>arr.length?`<section class="queue-group"><h3>${title} (${arr.length})</h3>${queueMode==="mosaic"?`<div class="case-grid">${arr.map(card).join("")}</div>`:list(arr)}</section>`:`<section class="queue-group"><h3>${title} (0)</h3><div class="empty">No hay equipos en este grupo.</div></section>`;host.innerHTML=group("Normales",normal.slice(0,10))+group("Congelados",frozen)+group("Listos",ready)}
$("queueMosaic").onclick=()=>{queueMode="mosaic";$("queueMosaic").classList.add("active");$("queueList").classList.remove("active");renderQueue()};$("queueList").onclick=()=>{queueMode="list";$("queueList").classList.add("active");$("queueMosaic").classList.remove("active");renderQueue()};
function historySort(arr){let mode=$("historySort")?.value||"entrada_desc";return arr.slice().sort((a,b)=>{if(mode.startsWith("ticket"))return String(a.ticketId).localeCompare(String(b.ticketId))*(mode.endsWith("desc")?-1:1);let ka=mode.startsWith("salida")?(a.fechaSalida||""):(a.fechaEntrada||"");let kb=mode.startsWith("salida")?(b.fechaSalida||""):(b.fechaEntrada||"");const dateCmp=ka.localeCompare(kb);if(dateCmp!==0)return dateCmp*(mode.endsWith("desc")?-1:1);return 0})}
function renderHistory(){renderHistoryFilterOptions();const dateRange=$("historyDateRange");if(dateRange)dateRange.classList.toggle("hidden",historyPeriod!=="custom");const invalid=historyPeriod==="custom"&&historyCustomFrom&&historyCustomTo&&historyCustomFrom>historyCustomTo;let arr=invalid?[]:historySort(data.filter(matches));$("results").innerHTML=arr.length?(historyMode==="mosaic"?'<div class="case-grid">'+arr.map(card).join("")+'</div>':list(arr)):'<div class="empty">Sin resultados.</div>';const summary=$("historySearchSummary");if(summary){const selected=historySearchFields();summary.textContent=selected.includes("all")||!selected.length?"Cualquier dato":selected.length+" campos";}}
$("search").oninput=renderHistory;$("historyPeriod").onchange=e=>{historyPeriod=e.target.value;renderHistory()};$("historyFrom").onchange=e=>{historyCustomFrom=e.target.value;renderHistory()};$("historyTo").onchange=e=>{historyCustomTo=e.target.value;renderHistory()};$("historyDateField").onchange=e=>{historyDateField=e.target.value;renderHistory()};$("historySearchFields").onchange=e=>{const target=e.target;if(target.matches('input[data-history-group="search"]')){const all=$('input[data-history-group="search"][value="all"]');if(target.value==="all"&&target.checked)Array.from(document.querySelectorAll('[data-history-group="search"]:not([value="all"])')).forEach(el=>el.checked=false);else if(target.value!=="all"&&target.checked&&all)all.checked=false;if(!historySearchFields().length&&all)all.checked=true;renderHistory();}};$("filterPanel").addEventListener("change",e=>{if(e.target.matches('input[data-history-group="category"],input[data-history-group="state"],input[data-history-group="origin"]'))renderHistory()});$("filterBtn").onclick=()=>$("filterPanel").classList.toggle("hidden");$("clearFilters").onclick=()=>{$("search").value="";document.querySelectorAll('#filterPanel input[type="checkbox"]').forEach(el=>el.checked=false);const all=$('input[data-history-group="search"][value="all"]');if(all)all.checked=true;historyPeriod="all";historyCustomFrom="";historyCustomTo="";historyDateField="entrada";$("historyPeriod").value="all";$("historyFrom").value="";$("historyTo").value="";$("historyDateField").value="entrada";renderHistory()};
$("historyMosaic").onclick=()=>{historyMode="mosaic";$("historyMosaic").classList.add("active");$("historyList").classList.remove("active");renderHistory()};$("historyList").onclick=()=>{historyMode="list";$("historyList").classList.add("active");$("historyMosaic").classList.remove("active");renderHistory()};
function examine(ticketId,edit=false){const x=data.find(a=>a.ticketId===ticketId);if(!x)return;/* En Histórico la edición es manual: no activar sugerencias ni autocompletado de clientes. */$("detailTitle").textContent=edit?"Editar caso":"Examinar caso";$("detailBody").innerHTML=edit?editForm(x):detailView(x);$("detailDialog").showModal();if(!edit)renderPhotos(x.photoIds,$("detailPhotos"));}
// V6.0.14beta: el CID aparece en Examinar junto a los datos del cliente, entre Cliente y Contacto.
function detailView(x){const fields=["ticketId","equipoId","fechaEntrada","fechaSalida","cliente","cid","contacto","equipo","modelo","categoria","origen","referido","problema","diagnostico","tecnico","estado","inversion","precio","accesorios","notas"];let actions=`<div class="actions" style="margin-top:14px"><button class="primary" onclick="enableEdit('${escAttr(x.ticketId)}')">Habilitar edición</button><button class="danger" onclick="deleteCase('${escAttr(x.ticketId)}')">Borrar</button>`;if(["Entregado / Conforme","Pendiente de pago"].includes(x.estado))actions+=`<button class="secondary" onclick="newWarranty('${escAttr(x.ticketId)}')">↩ Reabrir por garantía</button>`;actions+=`<button class="secondary" onclick="openEconomyTicket('${escAttr(x.ticketId)}')">$ Economía</button></div>`;return `<div class="detailgrid">${fields.map(k=>`<div class="detailitem"><small>${pretty(k)}</small><div class="detail-notes">${k.includes("fecha")?esc(displayDate(x[k])):esc(x[k]??"—")||"—"}</div></div>`).join("")}</div>${x.reingreso&&x.ticketReingresoOrigen?`<div class="card innercard"><b>Ticket anterior del reingreso:</b> ${esc(x.ticketReingresoOrigen)}</div>`:""}${x.garantia?`<div class="card innercard"><b>Garantía:</b> ingreso presentado como posible garantía de un trabajo anterior.${x.ticketGarantiaOrigen?`<p>Ticket original: <b>${esc(x.ticketGarantiaOrigen)}</b></p>`:""}${x.ticketGarantiaOrigen?`<p>${esc(warrantySummary(data.find(a=>a.ticketId===x.ticketGarantiaOrigen)||{}))}</p>`:""}</div>`:""}${paymentHistoryMarkup(x)}<div class="card innercard"><h3>Garantía concedida al cliente</h3>${warrantyDetails(x)}</div><div class="card innercard"><h3>Fotos del equipo</h3><div id="detailPhotos" class="photo-preview"></div></div>${actions}`}
function editForm(x){let fields=["fechaEntrada","fechaSalida","cliente","contacto","equipo","modelo","origen","referido","problema","diagnostico","tecnico","inversion","margen","precio","accesorios","notas"];let html=`<div class="edit-form"><label class="checkline"><input id="ed_garantia" type="checkbox" ${x.garantia?"checked":""}> Garantía — este ingreso puede corresponder a un trabajo anterior de NEXUM</label><div class="two"><label>Categoría<select id="ed_categoria">${categories.map((c,i)=>`<option value="${escAttr(c)}" ${x.categoria===c?"selected":(!x.categoria&&i===0?"selected":"")}>${esc(c)}</option>`).join("")}</select></label><label>Estado<select id="ed_estado">${statuses.map(s=>`<option ${x.estado===s?"selected":""}>${esc(s)}</option>`).join("")}</select></label></div>`;for(const k of fields){let type=["inversion","margen","precio"].includes(k)?"number":k.includes("fecha")?"date":k==="diagnostico"||k==="problema"||k==="notas"?"textarea":"text";let val=esc(x[k]??"");let hasInvestment=x.inversion!==""&&Number.isFinite(Number(x.inversion))&&Number(x.inversion)>0;let ph=k==="margen"&&val===""&&hasInvestment?suggestedMargin(x.inversion):k==="precio"&&val===""&&hasInvestment?suggestedPrice(x.inversion):k==="inversion"?"Costo real del trabajo":"";html+=`<label>${pretty(k)}${type==="textarea"?`<textarea id="ed_${k}">${val}</textarea>`:k==="fechaSalida"?`<div class="date-clear-row"><input id="ed_${k}" type="date" value="${val}"><button type="button" class="secondary" onclick="document.getElementById(&quot;ed_fechaSalida&quot;).value=&quot;&quot;">Borrar fecha</button></div>`:`<input id="ed_${k}" type="${type}" value="${val}" placeholder="${escAttr(ph)}">`}</label>`}html+=`<label>CID<input id="ed_cid" type="text" value="${esc(x.cid||"")}" autocomplete="off" placeholder="Carné de identidad (opcional)"></label><div class="card innercard warranty-config"><h3>Garantía concedida al cliente</h3><label class="checkline"><input id="ed_garantiaConcedida" type="checkbox" ${x.garantiaConcedida?"checked":""}> Conceder garantía al entregar</label><div class="warranty-duration-row"><label>Duración<input id="ed_garantiaDuracion" type="number" min="1" step="1" inputmode="numeric" value="${escAttr(x.garantiaDuracion||"1")}"></label><label>Unidad<select id="ed_garantiaUnidad">${["días","semanas","meses","año"].map(u=>`<option ${((x.garantiaUnidad||(x.garantiaDuracion?"meses":"semanas"))===u)?"selected":""}>${u}</option>`).join("")}</select></label></div><small class="field-help">La garantía comienza automáticamente en la fecha de salida/entrega. El vencimiento se calcula al guardar. Esta garantía concedida es distinta de la casilla de posible reclamación.</small></div>`;return html+`<div class="two"><label>Moneda<select id="ed_moneda" onchange="$('ed_tasa').disabled=this.value==='USD';if(this.value!=='USD'&&!$('ed_tasa').value)$('ed_tasa').value=rememberedRate()"><option ${x.moneda!=="USD"?"selected":""}>CUP</option><option ${x.moneda==="USD"?"selected":""}>USD</option></select></label><label>Cambio monetario actual<input id="ed_tasa" type="number" min="0" step="0.01" value="${escAttr(x.tasa||rememberedRate())}" ${x.moneda==="USD"?"disabled":""}></label></div><small class="field-help">Si cambias la tasa, se guarda como nueva tasa actual y esta operación conserva la tasa que acabas de establecer.</small><div class="actions"><button class="primary" onclick="saveEdit('${escAttr(x.ticketId)}')">Guardar cambios</button><button class="secondary" onclick="examine('${escAttr(x.ticketId)}')">Cancelar</button></div></div>`}
function enableEdit(ticketId){examine(ticketId,true)}
// V6.0.60beta: editar sobre una copia temporal y confirmar el registro solo tras superar todas las validaciones.
function saveEdit(ticketId){
 let x=data.find(a=>a.ticketId===ticketId);
 if(!x)return;
 if(!confirm("¿Confirmas guardar los cambios de este caso?"))return;
 const oldState=x.estado;
 const draft={...x};
 const fields=["fechaEntrada","fechaSalida","cliente","contacto","equipo","modelo","origen","referido","problema","diagnostico","tecnico","accesorios","notas"];
 for(const k of fields)draft[k]=$("ed_"+k).value;
 draft.cid=$("ed_cid").value.trim();
 draft.categoria=$("ed_categoria").value;
 draft.estado=$("ed_estado").value;
 draft.garantia=$("ed_garantia").checked;
 const invRaw=$("ed_inversion").value,marginRaw=$("ed_margen").value,priceRaw=$("ed_precio").value;
 draft.inversion=invRaw===""?"":Number(invRaw);
 draft.margen=marginRaw===""?"":Number(marginRaw);
 draft.precio=priceRaw===""?"":Number(priceRaw);
 if(draft.inversion!==""&&draft.precio!==""){
  const editGross=draft.precio-draft.inversion;
  if(editGross<0&&draft.margen!=="")draft.margen=0;
  else if(draft.margen!==""&&draft.margen>editGross)draft.margen=Math.max(0,editGross);
 }
 const cur=$("ed_moneda").value,rate=cur==="USD"?1:Number($("ed_tasa").value||0);
 if(cur!=="USD"&&!(rate>0)){alert("Para CUP debes indicar el cambio monetario.");return}
 draft.moneda=cur;draft.tasa=rate;
 const grant=$("ed_garantiaConcedida").checked;
 const duration=Number($("ed_garantiaDuracion").value||0);
 const unit=$("ed_garantiaUnidad").value;
 if(grant&&draft.estado!=="Entregado / Conforme"){alert("Para conceder una garantía, cambia el estado a Entregado / Conforme.");return}
 if(grant&&(!Number.isFinite(duration)||duration<1)){alert("Indica una duración válida para la garantía.");return}
 if(grant){
  if(!draft.fechaSalida)draft.fechaSalida=today();
  const startDate=draft.fechaSalida;
  draft.garantiaConcedida=true;draft.garantiaDuracion=duration;draft.garantiaUnidad=unit;
  draft.garantiaInicio=startDate;draft.garantiaVencimiento=addWarrantyDuration(startDate,duration,unit);
 }else{
  draft.garantiaConcedida=false;draft.garantiaDuracion="";draft.garantiaUnidad="meses";
  draft.garantiaInicio="";draft.garantiaVencimiento="";
 }
 if(draft.paymentLedgerMode==="tracked"&&Array.isArray(draft.pagos)){if(draft.pagos.length&&draft.moneda!==x.moneda){alert("No se puede cambiar la moneda del ticket después de registrar pagos. Corrige el precio sin alterar la moneda histórica.");return}const paid=window.NexumPayments.totalPaid(draft),price=Number(draft.precio||0);if(price+0.005<paid){alert("El Precio final no puede quedar por debajo de lo que ya se recibió.");return}if(["Pendiente de pago","Entregado / Conforme"].includes(draft.estado)){if(price>0&&paid+0.005<price)draft.estado="Pendiente de pago";else if(draft.estado==="Pendiente de pago"&&price>0)draft.estado="Entregado / Conforme";}}
 if(!validateFinal(draft))return;
 // Confirmación atómica: el registro original no cambia hasta completar todas las validaciones.
 Object.assign(x,draft);
 if(cur!=="USD")rememberRate(rate);
 save();
 $("detailDialog").close();
 if(oldState!==x.estado&&x.estado==="Entregado / Conforme"&&!x.garantiaConcedida)alert("Ticket entregado. Si corresponde, vuelve a editarlo para registrar una garantía concedida al cliente.");
}

function deleteCase(ticketId){const target=data.find(x=>x.ticketId===ticketId);if(!target)return;const payments=Array.isArray(target.pagos)?target.pagos.length:0;const warning=payments?`\n\nEste ticket contiene ${payments} operación(es) de pago, incluidas las que estén anuladas. Al borrarlo también se eliminará todo ese historial y dejará de figurar en Contabilidad. La eliminación se propagará a los dispositivos sincronizados.`:"";if(!confirm("ATENCIÓN: ¿Borrar definitivamente el ticket "+ticketId+"?"+warning+"\n\nEsta acción no se puede deshacer."))return;queueLocalDelete("ticket",target,ticketId);data=data.filter(x=>x.ticketId!==ticketId);save();if($("detailDialog").open)$("detailDialog").close()}
function newWarranty(ticketId){let old=data.find(x=>x.ticketId===ticketId);if(!old)return;if(!confirm(`¿Reabrir el ticket ${old.ticketId}?\n\nAceptar = Sí, reabrir.\nCancelar = No, mantenerlo cerrado.`))return;const isWarranty=confirm(`¿El nuevo ingreso es por garantía?\n\nAceptar = Sí, vincular con ${old.ticketId}.\nCancelar = No, crear un ingreso normal.`);loadWarrantyForm(old,isWarranty)}
$("closeDialog").onclick=()=>$("detailDialog").close();
function periodStart(v){let d=new Date();d.setHours(0,0,0,0);if(v==="today")return d;if(v==="7"||v==="30"){d.setDate(d.getDate()-(Number(v)-1));return d}if(v==="month")return new Date(d.getFullYear(),d.getMonth(),1);if(v==="prevmonth")return new Date(d.getFullYear(),d.getMonth()-1,1);return null}
function periodEnd(v){if(v==="prevmonth")return new Date(new Date().getFullYear(),new Date().getMonth(),0,23,59,59,999);return new Date()}
function inPeriod(date,v){if(!date)return false;if(v==="all")return true;let d=new Date(date+"T00:00:00"),s=periodStart(v),e=periodEnd(v);return d>=s&&d<=e}
function countMap(arr,key){let m={};arr.forEach(x=>{let k=x[key]||"Sin definir";m[k]=(m[k]||0)+1});return Object.entries(m).sort((a,b)=>b[1]-a[1])}
function niceScale(max){if(max<=10)return 10;if(max<=20)return 20;if(max<=50)return 50;if(max<=100)return 100;return Math.ceil(max/100)*100}
function chartBar(label,value,max,extra="",tone="neutral"){let pct=max?Math.max(0,Math.min(100,(value/max)*100)):0;return `<div class="chartrow"><div class="chartlabel" title="${esc(label)}">${esc(label)}</div><div class="chartarea"><div class="charttrack"><div class="chartfill tone-${esc(tone)}" style="width:${pct}%"></div></div><div class="chartvalue">${esc(value)}${extra?` <span>${esc(extra)}</span>`:""}</div></div></div>`}
function chartPanel(title,rows,opts={}){let scroll=rows.length>opts.visible;let viewportClass=`chartviewport ${scroll?"has-scroll":""} v${opts.visible||5}`;return `<div class="card chartcard"><h3>${esc(title)}</h3>${opts.note?`<p class="muted chartnote">${esc(opts.note)}</p>`:""}<div class="${viewportClass}">${rows.length?rows.join(""):'<p class="muted">Sin datos para este período.</p>'}</div>${opts.scale?`<div class="chartsale"><span>0</span><span>${esc(opts.scale)}</span></div>`:""}</div>`}
function trendLinePanel(keys,counts,labels,grouping){
 if(!keys.length)return `<div class="card chartcard"><h3>Entradas y salidas en el tiempo</h3><p class="muted">Sin datos para este período.</p></div>`;
 const H=320,L=0,R=18,T=32,B=48,stepX=58,plotW=Math.max(640,keys.length*stepX),plotH=H-T-B;
 const maxValue=Math.max(1,...keys.flatMap(k=>[counts[k].in,counts[k].out]));
 const yMax=Math.max(1,Math.ceil(maxValue));
 const x=i=>L+stepX/2+i*stepX;
 const y=v=>T+plotH-(v/yMax)*plotH;
 const tickCount=Math.min(5,yMax+1);
 const ticks=Array.from({length:tickCount},(_,i)=>Math.round(i*yMax/(tickCount-1)));
 const grid=ticks.map(v=>`<g><line x1="0" y1="${y(v)}" x2="${plotW-R}" y2="${y(v)}" class="trend-grid"/></g>`).join('');
 const series=(key,color,name)=>{
  const pts=keys.map((k,i)=>`${x(i).toFixed(2)},${y(counts[k][key]).toFixed(2)}`).join(' ');
  const circles=keys.map((k,i)=>`<circle cx="${x(i).toFixed(2)}" cy="${y(counts[k][key]).toFixed(2)}" r="3.5" fill="${color}" class="trend-point"><title>${esc(labels[k])} · ${name}: ${counts[k][key]}</title></circle>`).join('');
  return `<polyline points="${pts}" fill="none" stroke="${color}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>${circles}`;
 };
 const formatAxisLabel=k=>{
  if(grouping==='month')return k.slice(5,7);
  const match=k.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return match?`${match[3]}/${match[2]}`:k;
 };
 const xLabels=keys.map((k,i)=>`<text x="${x(i)}" y="${H-18}" text-anchor="middle" class="trend-axis-label"><title>${esc(labels[k])}</title>${esc(formatAxisLabel(k))}</text>`).join('');
 const yearSegments=[];let currentYear=null,segmentStart=0;
 keys.forEach((k,i)=>{const year=String(k).slice(0,4);if(year!==currentYear){if(currentYear!==null)yearSegments.push({year:currentYear,start:segmentStart,end:i-1});currentYear=year;segmentStart=i;}});
 if(currentYear!==null)yearSegments.push({year:currentYear,start:segmentStart,end:keys.length-1});
 const yearLabels=yearSegments.map(seg=>{const center=(x(seg.start)+x(seg.end))/2;return `<text x="${center}" y="17" text-anchor="middle" class="trend-year-label">${esc(seg.year)}</text>${seg.start>0?`<line x1="${x(seg.start)-stepX/2}" y1="24" x2="${x(seg.start)-stepX/2}" y2="${H-B+3}" class="trend-year-divider"/>`:''}`}).join('');
 const groupingText=grouping==='day'?'diaria':grouping==='week'?'semanal (de lunes a domingo)':'mensual';
 return `<div class="trend-control"><label class="statsfilterlabel">Agrupar entradas/salidas<select id="trendGrouping" class="period"><option value="day" ${grouping==='day'?'selected':''}>Por día</option><option value="week" ${grouping==='week'?'selected':''}>Por semana</option><option value="month" ${grouping==='month'?'selected':''}>Por mes</option></select></label></div><div class="card chartcard trend-card"><h3>Entradas y salidas en el tiempo</h3><p class="muted chartnote">Agrupación ${groupingText}. Las entradas usan su fecha de entrada y las salidas su fecha real de salida.</p><div class="trend-legend"><span><i class="trend-dot trend-blue"></i>Entradas</span><span><i class="trend-dot trend-red"></i>Salidas</span></div><div class="trend-chart-layout"><svg class="trend-y-axis" viewBox="0 0 48 ${H}" width="48" height="${H}" aria-hidden="true"><g>${ticks.map(v=>`<text x="42" y="${y(v)+4}" text-anchor="end" class="trend-axis-label">${v}</text>`).join('')}</g><line x1="47" y1="${T}" x2="47" y2="${H-B}" class="trend-axis"/></svg><div class="trend-graph-wrap"><svg class="trend-graph" viewBox="0 0 ${plotW} ${H}" width="${plotW}" height="${H}" role="img" aria-label="Gráfico de líneas de entradas y salidas por fecha"><g>${grid}${yearLabels}</g><line x1="0" y1="${H-B}" x2="${plotW-R}" y2="${H-B}" class="trend-axis"/>${series('in','#2788f5','Entradas')}${series('out','#e05252','Salidas')}${xLabels}</svg></div></div></div>`;
}
function renderStatistics(){
 const p=$("periodFilter").value, grouping=$("trendGrouping")?.value||"day";
 const entries=data.filter(x=>inPeriod(x.fechaEntrada,p));
 const exits=data.filter(x=>inPeriod(x.fechaSalida,p));
 const active=data.filter(x=>!finals.includes(x.estado));
 const activos=active.filter(x=>["En diagnóstico","En reparación"].includes(x.estado)).length;
 const espera=active.filter(x=>["En espera a diagnóstico","En espera de diagnóstico","En espera de confirmación","En espera de piezas"].includes(x.estado)).length;
 const pendientes=active.filter(x=>x.estado==="Listo para recoger").length;
 const currentRows=[["Activos",activos],["En espera",espera],["Pendientes",pendientes]];
 const currentMax=niceScale(Math.max(...currentRows.map(r=>r[1]),0));
 const currentChart=currentRows.map(r=>chartBar(r[0],r[1],currentMax,"",({"Activos":"green","En espera":"blue","Pendientes":"yellow"})[r[0]]||"neutral"));
 const activeInPeriod=entries.filter(x=>!finals.includes(x.estado)).length;
 const finalRows=[["Total entrados",entries.length],["Activos",activeInPeriod],["Pendientes de pago",entries.filter(x=>x.estado==="Pendiente de pago").length],["Entregados conformes",entries.filter(x=>x.estado==="Entregado / Conforme").length],["Devueltos",entries.filter(x=>x.estado==="Devuelto").length],["Cancelados",entries.filter(x=>x.estado==="Cancelado").length],["Derivados",entries.filter(x=>x.estado==="Derivado").length]];
 const finalMax=niceScale(Math.max(...finalRows.map(r=>r[1]),0));
 const finalChart=finalRows.map(r=>chartBar(r[0],r[1],finalMax,"",({"Total entrados":"navy","Pendientes de pago":"orange","Entregados conformes":"green","Devueltos":"red","Cancelados":"red","Derivados":"orange"})[r[0]]||"neutral"));
 const byCat=countMap(entries,"categoria");
 const catRows=byCat.map(([cat,total])=>{const catEntries=entries.filter(x=>x.categoria===cat);const ok=catEntries.filter(x=>x.estado==="Entregado / Conforme").length;const rate=total?((ok/total)*100):0;return{cat,total,rate}});
 const catMax=niceScale(Math.max(...catRows.map(r=>r.total),0));
 const catChart=catRows.map(r=>chartBar(r.cat,r.total,catMax,`${Math.round(r.rate)}% éxito`,r.rate>=80?"green":r.rate>=50?"blue":"orange"));
 // Reingresos: nuevos tickets creados desde el flujo de reapertura, incluida la versión anterior inferida por sus notas.
 const isReentry=x=>!!(x.reingreso||x.ticketGarantiaOrigen||x.tipoReingresoGarantia||/reingreso/i.test(String(x.notas||"")));
 const isWarrantyReentry=x=>!!(x.tipoReingresoGarantia||x.ticketGarantiaOrigen||(x.garantia&&isReentry(x)));
 const reentries=entries.filter(isReentry), warrantyReentries=entries.filter(isWarrantyReentry);
 const reentryPct=entries.length?reentries.length/entries.length*100:0;
 const warrantyPct=reentries.length?warrantyReentries.length/reentries.length*100:0;
 const returnedUnrepaired=entries.filter(x=>x.estado==="Devuelto");
 const economicLosses=entries.filter(x=>{const e=ticketEconomy(x);return x.inversion!==""&&x.inversion!==undefined&&x.precio!==""&&x.precio!==undefined&&e.gross<0;});
 const resolved=entries.filter(x=>x.fechaEntrada&&x.fechaSalida&&finals.includes(x.estado)&&!Number.isNaN(new Date(x.fechaEntrada+"T00:00:00").getTime())&&!Number.isNaN(new Date(x.fechaSalida+"T00:00:00").getTime())&&new Date(x.fechaSalida+"T00:00:00")>=new Date(x.fechaEntrada+"T00:00:00"));
 const resolutionByCat=countMap(resolved,"categoria").map(([cat])=>{const xs=resolved.filter(x=>(x.categoria||"Sin definir")===cat);const days=xs.map(x=>(new Date(x.fechaSalida+"T00:00:00")-new Date(x.fechaEntrada+"T00:00:00"))/86400000);return{cat,count:xs.length,avg:days.reduce((a,b)=>a+b,0)/days.length};}).sort((a,b)=>a.avg-b.avg);
 const resolutionMax=Math.max(1,...resolutionByCat.map(x=>x.avg));
 const resolutionChart=resolutionByCat.map(r=>chartBar(r.cat,Number(r.avg.toFixed(1)),resolutionMax,`${r.count} ticket(s)`,r.avg<=3?"green":r.avg<=7?"blue":"orange"));
 // Agrupación de entradas y salidas por día, semana ISO (lunes) o mes.
 const bucketKey=(date)=>{if(!date)return "";const d=new Date(date+"T00:00:00");if(Number.isNaN(d.getTime()))return "";if(grouping==="month")return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}`;if(grouping==="week"){const mon=new Date(d);mon.setDate(mon.getDate()-((mon.getDay()+6)%7));return `${mon.getFullYear()}-${String(mon.getMonth()+1).padStart(2,"0")}-${String(mon.getDate()).padStart(2,"0")}`;}return date;};
 const bucketLabel=k=>grouping==="month"?k:grouping==="week"?`Semana ${displayDate(k)}`:displayDate(k);
 const bucketCounts={};entries.forEach(x=>{const k=bucketKey(x.fechaEntrada);if(k)(bucketCounts[k]??={in:0,out:0}).in++;});exits.forEach(x=>{const k=bucketKey(x.fechaSalida);if(k)(bucketCounts[k]??={in:0,out:0}).out++;});
 let trendKeys=Object.keys(bucketCounts).sort();
 // Rellena los períodos intermedios con cero para que la línea refleje los días/semanas/meses sin movimientos.
 if(trendKeys.length>1){
  const first=new Date(trendKeys[0]+(grouping==="month"?"-01":"T00:00:00"));
  const lastKey=trendKeys[trendKeys.length-1];const last=new Date(lastKey+(grouping==="month"?"-01":"T00:00:00"));
  if(!Number.isNaN(first.getTime())&&!Number.isNaN(last.getTime())){
   const cursor=new Date(first);let guard=0;
   while(cursor<=last&&guard++<5000){let k;if(grouping==="month")k=`${cursor.getFullYear()}-${String(cursor.getMonth()+1).padStart(2,"0")}`;else if(grouping==="week")k=`${cursor.getFullYear()}-${String(cursor.getMonth()+1).padStart(2,"0")}-${String(cursor.getDate()).padStart(2,"0")}`;else k=cursor.toISOString().slice(0,10);bucketCounts[k]??={in:0,out:0};if(grouping==="month")cursor.setMonth(cursor.getMonth()+1);else cursor.setDate(cursor.getDate()+(grouping==="week"?7:1));
   }
  }
 }
 trendKeys=Object.keys(bucketCounts).sort();
 const trendLabels=Object.fromEntries(trendKeys.map(k=>[k,bucketLabel(k)]));
 const old=active.filter(x=>x.fechaEntrada&&(Date.now()-new Date(x.fechaEntrada+"T00:00:00"))/(864e5)>=14).sort((a,b)=>a.fechaEntrada.localeCompare(b.fechaEntrada)).slice(0,10);
 let body=`<div class="statsintro"><div class="statblock accent-green"><span class="staticon">●</span><h3>Equipos activos ahora</h3><strong>${active.length}</strong></div><div class="statblock accent-yellow"><span class="staticon">✓</span><h3>Listos para entregar</h3><strong>${pendientes}</strong></div><div class="statblock accent-blue"><span class="staticon">＋</span><h3>Entradas en período</h3><strong>${entries.length}</strong></div><div class="statblock accent-navy"><span class="staticon">↗</span><h3>Salidas en período</h3><strong>${exits.length}</strong></div></div>`;
 body+=`<div class="statsgrid">${chartPanel("Situación actual",currentChart,{visible:5,scale:currentMax})}${chartPanel("Estados finales comparados",finalChart,{visible:6,scale:finalMax,note:"Compara las entradas del período con su situación actual: cada entrada cuenta una sola vez como activa o en un estado final."})}</div>`;
 body+=trendLinePanel(trendKeys,bucketCounts,trendLabels,grouping);
 body+=chartPanel("Categorías y tasa de éxito",catChart,{visible:7,scale:catMax,note:"La longitud de la barra representa la cantidad de equipos entrados. La tasa se calcula como entregados conformes ÷ total de equipos entrados de esa categoría."});
 body+=chartPanel("Tiempo medio de resolución por categoría (días)",resolutionChart,{visible:8,scale:Number(resolutionMax.toFixed(1)),note:"Promedio entre fecha de entrada y fecha de salida, agrupado por categoría. Solo incluye tickets cerrados con ambas fechas válidas y salida no anterior a la entrada; los equipos aún abiertos no se cuentan."});
 body+=`<div class="card"><h3>Garantías, reingresos y pérdidas</h3><p class="muted chartnote">Indicadores calculados según la fecha de entrada del ticket dentro del período seleccionado. Una devolución sin reparar no se considera por sí sola una pérdida económica: la pérdida exige impacto económico negativo.</p><div class="statsintro stats-extra"><div class="statblock accent-blue"><h3>Reingresos</h3><strong>${reentries.length}</strong></div><div class="statblock accent-yellow"><h3>Reingresos por garantía</h3><strong>${warrantyReentries.length}</strong><small>${warrantyPct.toFixed(1)}% de los reingresos</small></div><div class="statblock accent-navy"><h3>Reingresos / entradas nuevas</h3><strong>${reentryPct.toFixed(1)}%</strong><small>${reentries.length} de ${entries.length} entradas</small></div><div class="statblock accent-red"><h3>Pérdidas económicas</h3><strong>${economicLosses.length}</strong><small>Impacto negativo</small></div><div class="statblock accent-red"><h3>Devueltos sin reparar</h3><strong>${returnedUnrepaired.length}</strong><small>Indicador operativo, no pérdida automática</small></div></div></div>`;
 body+=`<div class="card attention"><h3>Equipos estancados</h3>${old.length?list(old):'<p class="muted">No hay equipos activos con 14 días o más desde su entrada.</p>'}</div>`;
 $("statisticsBody").innerHTML=body;
 // El selector se recrea al renderizar estadísticas: volver a enlazar su evento en cada render.
 const groupingSelect=$("trendGrouping");
 if(groupingSelect) groupingSelect.onchange=renderStatistics;
}
$("periodFilter").onchange=renderStatistics;$("trendGrouping")&&($("trendGrouping").onchange=renderStatistics);
function rateOf(x){let r=Number(x.tasa||0);return r>0?r:1}
function rememberedRate(){return Number(contextStorage.getItem("taller_electronica_last_rate")||0)||lastRate()}
// V26: prioriza la tasa compartida recibida de la nube sobre un valor local antiguo.
(function hydrateSharedRate(){try{const x=JSON.parse(contextStorage.getItem(SHARED_SETTINGS_KEY)||"null");if(x?.settingKey==="exchange_rate"&&Number(x.rate)>0){rememberRate(x.rate);economyConfig={...economyConfig,rate:Number(x.rate),date:x.updatedAt?.slice(0,10)||economyConfig.date};saveEconomyConfig();}}catch(e){console.warn("No se pudo cargar la tasa compartida",e)}})();
function rememberRate(v){if(Number(v)>0)contextStorage.setItem("taller_electronica_last_rate",String(Number(v)))}
// V27: identidad estable del único ajuste compartido del taller, igual en todos los dispositivos.
const SHARED_RATE_SYNC_ID="c50321fe-f534-4435-bf6b-b1e604b74fd9";
function sharedRateRecord(rate){let x;try{x=JSON.parse(contextStorage.getItem(SHARED_SETTINGS_KEY)||"null")}catch{}if(!x||x.syncId!==SHARED_RATE_SYNC_ID)x={syncId:SHARED_RATE_SYNC_ID,remoteVersion:1,syncStatus:"synced",settingKey:"exchange_rate"};return {...x,syncId:SHARED_RATE_SYNC_ID,remoteVersion:Number(x.remoteVersion??1),settingKey:"exchange_rate",rate:Number(rate),updatedAt:new Date().toISOString(),entityType:"settings"}}
function queueSharedRate(rate){const rec=sharedRateRecord(rate);contextStorage.setItem(SHARED_SETTINGS_KEY,JSON.stringify(rec));queueLocalOperation("settings",rec,"upsert","exchange_rate");}

function usd(amount,currency,rate){return currency==="USD"?Number(amount||0):Number(amount||0)/Math.max(Number(rate||0),1)}
function ticketEconomy(x){const P=window.NexumPayments,currency=x.moneda||"CUP",rate=rateOf(x),inv=Number(x.inversion||0),price=Number(x.precio||0),tracked=paymentTracked(x),income=tracked?P.totalPaid(x):price,margin=x.margen===""?"":Number(x.margen||0),available=margin===""?"":price-inv-margin,invUSD=usd(inv,currency,rate),incomeUSD=tracked?P.totalPaidUSD(x):usd(price,currency,rate),gross=price-inv,grossUSD=usd(price,currency,rate)-invUSD;return{currency,rate,inv,price,income,gross,margin,available,invUSD,priceUSD:usd(price,currency,rate),incomeUSD,grossUSD,availableUSD:available===""?"":usd(available,currency,rate),tracked}}
function economyTickets(){return data.filter(x=>finals.includes(x.estado)).filter(x=>x.fechaSalida||x.economiaRegistrada||Number(x.precio||0)!==0||Number(x.inversion||0)!==0)}
function economyDateInPeriod(date){if(economyPeriod!=="custom")return economyPeriod==="all"||inPeriod(date,economyPeriod);if(!date)return false;const d=String(date).slice(0,10);return(!economyCustomFrom||d>=economyCustomFrom)&&(!economyCustomTo||d<=economyCustomTo)}
function economyInPeriod(x){if(x._kind==="payment")return economyDateInPeriod(x.fecha);return economyDateInPeriod(x.fechaSalida||x.fechaEntrada)}
function money(v,c="USD"){return `${Number(v||0).toFixed(2)} ${c}`}
function moneyPair(amount,currency,rate){const v=Number(amount||0);if(currency==='USD')return `<b>${v.toFixed(2)} USD</b>`;const u=usd(v,currency,rate);return `<b>${v.toFixed(2)} CUP</b><small class="money-equivalent">≈ ${u.toFixed(2)} USD</small>`}
// V6.0-dev-v63: los movimientos ECN usan fecha y los tickets su fecha contable; ambos comparten el mismo criterio de orden.
function economyDate(x){return x._displayDate||(x._kind==="payment"?x.fecha:x.fechaSalida||x.fechaEntrada||x.fecha||"")}
function economyAmountUSD(x){return x._kind==="movement"?usd(x.cantidad,x.moneda,x.tasa):x._kind==="payment"?window.NexumPayments.paymentUSD(x):Array.isArray(x._periodPayments)?x._periodPayments.filter(p=>p.estado==="confirmado").reduce((s,p)=>s+window.NexumPayments.paymentUSD(p),0):ticketEconomy(x).incomeUSD}
function currentRate(){return rememberedRate()}
function currentCUP(value,currency){let v=Number(value||0);return currency==='USD'?v*currentRate():v}
function hasInitialBalanceMovement(){return movements.some(m=>m.esSaldoInicial)}
function legacyInitialBalancePhysical(){if(hasInitialBalanceMovement())return{cup:0,usd:0};if(economyConfig.currency==='USD')return{cup:0,usd:Number(economyConfig.amount||0)};return{cup:Number(economyConfig.amount||0),usd:0}}
/** Calcula el fondo físico del taller manteniendo CUP y USD separados.
 * Los movimientos ECN afectan directamente el fondo.
 * En un ticket rentable, la Inversión retorna al fondo junto con el Margen:
 * retorno = Inversión + Margen; crecimiento real = Margen.
 * En un ticket con pérdida, el impacto neto es la pérdida (Precio - Inversión).
 */
function economyBalancePhysical(){let legacy=legacyInitialBalancePhysical(),cup=legacy.cup,usdBalance=legacy.usd;const ets=economyTickets();data.forEach(x=>{if(!ets.includes(x))return;const e=ticketEconomy(x);if(e.tracked){const ratio=e.price>0?Math.min(1,window.NexumPayments.totalPaid(x)/e.price):0;const fullGross=e.price-e.inv;if(fullGross<0){const loss=Math.abs(usd(fullGross,e.currency,e.rate))*ratio;if(e.currency==="USD")usdBalance-=loss;else cup-=loss;return}const margin=e.margin===""?0:Number(e.margin||0),retorno=(e.inv+margin)*ratio;if(e.currency==="USD")usdBalance+=retorno;else cup+=retorno;return}if(e.gross<0){const loss=Math.abs(e.gross);if(e.currency==="USD")usdBalance-=loss;else cup-=loss;return}const inv=e.inv||0,m=e.margin===""?0:Number(e.margin||0),retorno=inv+m;if(e.currency==="USD")usdBalance+=retorno;else cup+=retorno});movements.forEach(m=>{const v=Number(m.cantidad||0);if(m.moneda==="USD")usdBalance+=m.tipo==="Entrada"?v:-v;else cup+=m.tipo==="Entrada"?v:-v});return{cup,usd:usdBalance}}
function economyBalanceCUP(){const b=economyBalancePhysical();return b.cup+b.usd*currentRate()}
function economyBalanceUSD(){const b=economyBalancePhysical();let r=currentRate();return r>0?b.usd+b.cup/r:0}
function economySummary(){const tickets=economyTickets().filter(economyInPeriod);const incomeRows=economyUnified().filter(x=>x._kind==="payment"?(x.estado==="confirmado"&&economyInPeriod(x)):x._kind==="ticket"&&economyInPeriod(x));const income=incomeRows.reduce((s,x)=>s+(x._kind==="payment"?window.NexumPayments.paymentUSD(x):ticketEconomy(x).incomeUSD),0);let investment=tickets.reduce((s,x)=>s+ticketEconomy(x).invUSD,0);let gross=income-investment;let available=tickets.reduce((s,x)=>{const e=ticketEconomy(x);const m=e.margin===""?0:usd(e.margin,e.currency,e.rate);return s+e.grossUSD-m},0);let ticketMargin=tickets.reduce((s,x)=>{const e=ticketEconomy(x);return s+(e.margin===""?0:usd(e.margin,e.currency,e.rate))},0);let emIn=movements.filter(m=>economyDateInPeriod(m.fecha)&&m.tipo==="Entrada").reduce((s,m)=>s+usd(m.cantidad,m.moneda,m.tasa),0);let emOut=movements.filter(m=>economyDateInPeriod(m.fecha)&&m.tipo==="Salida").reduce((s,m)=>s+usd(m.cantidad,m.moneda,m.tasa),0);let losses=tickets.reduce((s,x)=>{const e=ticketEconomy(x);return s+(e.gross<0?Math.abs(e.grossUSD):0)},0);let incremento=ticketMargin-losses;let gananciaTaller=incremento;let ingresosTaller=tickets.reduce((s,x)=>{const e=ticketEconomy(x);const m=e.margin===""?0:usd(e.margin,e.currency,e.rate);return s+(e.gross>0?Math.max(0,e.grossUSD-Math.max(0,m)):0)},0);let gananciasRepartidas=ingresosTaller;let incrementosTotales=ticketMargin+gananciasRepartidas;let gananciaTotal=gananciaTaller+gananciasRepartidas;let physical=economyBalancePhysical();return{tickets,income,investment,gross,available,reinvestment:emIn,ticketMargin,ingresosTaller,gananciasRepartidas,incremento,gananciaTaller,incrementosTotales,gananciaTotal,emIn,emOut,losses,balance:economyBalanceUSD(),balanceCUP:economyBalanceCUP(),balanceCUPPhysical:physical.cup,balanceUSDPhysical:physical.usd,otherOut:emOut}}
function economyCard(x){
 let e=ticketEconomy(x);
 let incremento=e.gross>0?Math.max(0,Number(e.margin||0)):0;
 let impactoTotal=e.gross<0?e.gross:(e.inv+incremento);
 let incrementoClass=incremento>0?"positive":"";
 let impactoClass=impactoTotal<0?"negative":impactoTotal>0?"positive":"";
 let incrementoSign=incremento>0?"+":"";
 let impactoSign=impactoTotal>0?"+":"";
 return `<div class="econ-row">
  <div class="econ-ticket-id">${esc(x.ticketId)}</div>
  <div class="econ-date muted">${esc(displayDate(economyDate(x)))}</div>
  <div class="econ-columns">
   <div class="econ-left">
    <div class="econ-meta"><div class="muted">${esc(x.equipo||"Equipo sin especificar")}</div><div class="muted">${esc(x.cliente||"Cliente sin nombre")}</div></div>
    <div class="econ-gain"><span class="econ-label">${e.gross<0?"Pérdida":"Ganancia Total"}</span><b class="${e.gross<0?"negative":"positive"}">${Math.abs(e.gross).toFixed(2)} ${e.currency}</b>${e.currency==='CUP'?`<small class="money-equivalent">≈ ${Math.abs(e.grossUSD).toFixed(2)} USD</small>`:''}</div>
    <div class="econ-rate"><span class="econ-label">Tasa CUP/USD</span><b>${e.currency==='USD'?'—':esc(e.rate||'—')}</b></div>
   </div>
   <div class="econ-right">
    <div class="econ-investment"><span class="econ-label">Inversión</span>${moneyPair(e.inv,e.currency,e.rate)}</div>
    <div class="econ-increment"><span class="econ-label">Incremento del taller</span><b class="${incrementoClass}">${incrementoSign}${incremento.toFixed(2)} ${e.currency}</b>${e.currency==='CUP'?`<small class="money-equivalent">≈ ${incrementoSign}${usd(incremento,e.currency,e.rate).toFixed(2)} USD</small>`:''}</div>
    <div class="econ-impact"><span class="econ-label">Impacto total en el taller</span><b class="${impactoClass}">${impactoSign}${impactoTotal.toFixed(2)} ${e.currency}</b>${e.currency==='CUP'?`<small class="money-equivalent">≈ ${impactoSign}${usd(impactoTotal,e.currency,e.rate).toFixed(2)} USD</small>`:''}</div>
   </div>
  </div>
  ${e.tracked?`<div class="econ-payment-summary"><div><span class="econ-label">Total cobrado</span><b class="positive">${window.NexumPayments.totalPaid(x).toFixed(2)} ${e.currency}</b></div><div><span class="econ-label">Saldo pendiente</span><b class="${window.NexumPayments.outstanding(x)>0?"payment-balance-due":"positive"}">${window.NexumPayments.outstanding(x).toFixed(2)} ${e.currency}</b></div><div><span class="econ-label">Operaciones de pago</span><b>${Array.isArray(x.pagos)?x.pagos.filter(p=>p.estado==="confirmado").length:0}</b></div></div>`:""}
  <div class="econ-footer">
   <div class="econ-status"><span class="badge">${esc(x.estado)}</span><span class="econ-technician badge">T: ${esc(x.tecnico||"Sin asignar")}</span></div>
   <div class="econ-action"><button class="secondary" onclick="openEconomyTicket('${escAttr(x.ticketId)}')">Examinar</button></div>
  </div>
 </div>`
}
function economyMovementUnified(m){return {...m,_kind:'movement'}}
function economyUnified(){const rows=[];data.forEach(t=>{if(paymentTracked(t)){(Array.isArray(t.pagos)?t.pagos:[]).forEach(p=>rows.push({...p,_kind:"payment",ticketId:t.ticketId,equipoId:t.equipoId,equipo:t.equipo,cliente:t.cliente,estadoTicket:t.estado}));}else if(finals.includes(t.estado)&&(t.fechaSalida||t.economiaRegistrada||Number(t.precio||0)!==0||Number(t.inversion||0)!==0)){rows.push({...t,_kind:"ticket"});}});return rows.concat(movements.map(economyMovementUnified))}
function economySortDate(value){const s=String(value||'').trim();let m=s.match(/^(\d{4})-(\d{2})-(\d{2})/);if(m)return `${m[1]}-${m[2]}-${m[3]}`;m=s.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})$/);if(m)return `${m[3]}-${m[2].padStart(2,'0')}-${m[1].padStart(2,'0')}`;return s}
function economySortUnified(a,b){const da=economySortDate(economyDate(a)),db=economySortDate(economyDate(b)),ida=String(a.ticketId||a.equipoId||a.id||''),idb=String(b.ticketId||b.equipoId||b.id||'');if(economySort==='oldest')return da.localeCompare(db)||ida.localeCompare(idb);if(economySort==='amount_desc')return economyAmountUSD(b)-economyAmountUSD(a)||db.localeCompare(da);if(economySort==='amount_asc')return economyAmountUSD(a)-economyAmountUSD(b)||db.localeCompare(da);if(economySort==='id_asc')return ida.localeCompare(idb);if(economySort==='id_desc')return idb.localeCompare(ida);return db.localeCompare(da)||idb.localeCompare(ida)}
function economyDisplayRows(){const rows=[];if(economyTypeFilter!=="ecn")data.forEach(t=>{if(!finals.includes(t.estado)||!(t.fechaSalida||t.economiaRegistrada||Number(t.precio||0)!==0||Number(t.inversion||0)!==0))return;if(paymentTracked(t)){const payments=(Array.isArray(t.pagos)?t.pagos:[]).filter(p=>p.estado==="confirmado"&&economyDateInPeriod(p.fecha)&&(economyCurrencyFilter==="all"||String(p.moneda||t.moneda||"CUP").toUpperCase()===economyCurrencyFilter));if(!payments.length)return;const dates=payments.map(p=>economySortDate(p.fecha)).sort();rows.push({...t,_kind:"ticket",_periodPayments:payments,_displayDate:dates[dates.length-1]||t.fechaSalida});}else if(economyDateInPeriod(t.fechaSalida||t.fechaEntrada)&&(economyCurrencyFilter==="all"||String(t.moneda||"CUP").toUpperCase()===economyCurrencyFilter))rows.push({...t,_kind:"ticket"});});if(economyTypeFilter!=="tickets")rows.push(...movements.filter(m=>economyDateInPeriod(m.fecha)&&(economyCurrencyFilter==="all"||String(m.moneda||"CUP").toUpperCase()===economyCurrencyFilter)).map(economyMovementUnified));return rows}
function unifiedEconomyCard(x){return x._kind==="ticket"?economyCard(x):movementCard(x)}
function paymentEconomyCard(p){const annulled=p.estado==="anulado",amount=Number(p.cantidad||0),equivalent=window.NexumPayments.paymentUSD(p);return "<div class='movement-row econ-row payment-economy-row "+(annulled?"payment-annulled":"")+"\"><div class='econ-ticket-id'>"+esc(p.ticketId)+"</div><div class='econ-date muted'>"+esc(displayDate(p.fecha))+" · "+(annulled?"Pago anulado":"Pago recibido")+"</div><div class='econ-columns movement-columns'><div class='econ-left'><div class='econ-meta movement-notes'>"+esc(p.equipo||"Equipo sin especificar")+"<br>"+esc(p.cliente||"Cliente sin nombre")+"<br><span class='field-help'>Pago vinculado al ticket "+esc(p.ticketId)+"</span></div><div class='econ-rate'><span class='econ-label'>Tasa CUP/USD</span><b>"+(p.moneda==="USD"?"—":esc(p.tasa||"—"))+"</b></div></div><div class='econ-right'><div class='econ-investment'><span class='econ-label'>Importe recibido</span><b class='"+(annulled?"negative":"positive")+"'>"+(annulled?"ANULADO · ":"+")+amount.toFixed(2)+" "+esc(p.moneda||"CUP")+"</b>"+(p.moneda==="CUP"?"<small class='money-equivalent'>≈ "+equivalent.toFixed(2)+" USD</small>":"")+"</div></div></div><div class='movement-footer'><div class='actions'><button class='secondary' onclick=\"examine('"+escAttr(p.ticketId)+"')\">Ver ticket en Histórico</button></div></div></div>"}
function balanceMarkup(s,compact=false){return `<div class="balance-breakdown"><div><span>CUP</span><b>${s.balanceCUPPhysical.toFixed(2)} CUP</b></div><div><span>USD</span><b>${s.balanceUSDPhysical.toFixed(2)} USD</b></div><div><span>Total</span><b>${s.balance.toFixed(2)} USD</b></div><small class="money-equivalent">≈ ${s.balanceCUP.toFixed(2)} CUP al cambio actual</small></div>`}
function renderEconomy(){let s=economySummary();let arr=economyDisplayRows().sort(economySortUnified);let current=currentRate();const invalidRange=economyPeriod==="custom"&&economyCustomFrom&&economyCustomTo&&economyCustomFrom>economyCustomTo;$("economyBody").innerHTML=`<div class="economy-kpis"><div class="statblock accent-green"><h3>Ingresos Totales</h3><strong>${money(s.income)}</strong></div><div class="statblock accent-blue"><h3>Ganancia del Taller</h3><strong class="${s.gananciaTaller<0?'negative':'positive'}">${money(s.gananciaTaller)}</strong></div><div class="statblock accent-yellow"><h3>Ganancia Total</h3><strong class="${s.gananciaTotal<0?'negative':'positive'}">${money(s.gananciaTotal)}</strong></div><div class="statblock accent-green"><h3>Balance Actual (Taller)</h3><strong class="${s.balance<0?'negative':'positive'}">${money(s.balance)}</strong>${balanceMarkup(s,true)}</div></div><div class="actions economy-main-actions"><button class="secondary" id="economyDetailsBtn">＋ Más detalles</button><button class="danger" id="factoryResetBtn">Restablecer de fábrica</button></div><div id="economyDetails" class="hidden"><div class="card"><h3>Detalles económicos</h3><div class="detailgrid"><div class="detailitem"><small>Inversión neta</small><div>${money(s.investment)}</div></div><div class="detailitem"><small>Margen</small><div>${money(s.ticketMargin)}</div></div><div class="detailitem"><small>Gastos</small><div>${money(s.emOut)}</div></div><div class="detailitem"><small>Pérdidas</small><div class="${s.losses>0?'negative':''}">${money(s.losses)}</div></div><div class="detailitem"><small>Ganancias repartidas</small><div class="${s.gananciasRepartidas<0?'negative':'positive'}">${money(s.gananciasRepartidas)}</div></div><div class="detailitem"><small>Incrementos totales</small><div class="${s.incrementosTotales<0?'negative':'positive'}">${money(s.incrementosTotales)}</div></div></div><div class="actions"><button class="secondary" id="editCurrentRateBtn">Modificar cambio actual</button><span class="field-help">Tasa actual: <b>${current.toFixed(2)} CUP/USD</b></span></div></div></div><div class="card economy-tools"><div class="two"><label>Período<select id="economyPeriod"><option value="all">Todo</option><option value="today">Hoy</option><option value="7">Últimos 7 días</option><option value="30">Últimos 30 días</option><option value="month">Este mes</option><option value="prevmonth">Mes anterior</option><option value="custom">Fechas personalizadas</option></select></label><label>Ordenar<select id="economySort"><option value="recent">Más recientes</option><option value="oldest">Más antiguos</option><option value="amount_desc">Importe mayor</option><option value="amount_asc">Importe menor</option><option value="id_asc">ID ascendente</option><option value="id_desc">ID descendente</option></select></label></div><div id="economyDateRange" class="two economy-date-range ${economyPeriod==="custom"?"":"hidden"}"><label>Desde<input id="economyFrom" type="date" value="${escAttr(economyCustomFrom)}"></label><label>Hasta<input id="economyTo" type="date" value="${escAttr(economyCustomTo)}"></label></div><div class="two economy-filter-grid"><label>Moneda<select id="economyCurrency"><option value="all">Todas</option><option value="CUP">CUP</option><option value="USD">USD</option></select></label><label>Tipo<select id="economyType"><option value="all">Todos</option><option value="tickets">Tickets y pagos</option><option value="ecn">Movimientos ECN</option></select></label></div>${invalidRange?'<p class="field-help negative">La fecha inicial no puede ser posterior a la fecha final.</p>':""}<div class="actions"><button class="secondary" id="clearEconomyFilters">Limpiar filtros</button><button class="primary" id="addMovementBtn">＋ Agregar movimiento</button></div></div><div class="card"><h3>Movimientos económicos</h3>${arr.length&&!invalidRange?`<div class="econ-cards-grid">${arr.map(unifiedEconomyCard).join('')}</div>`:'<p class="muted">No hay movimientos para los filtros seleccionados.</p>'}</div>`;$("economyPeriod").value=economyPeriod;$("economySort").value=economySort;$("economyCurrency").value=economyCurrencyFilter;$("economyType").value=economyTypeFilter;$("economyPeriod").onchange=e=>{economyPeriod=e.target.value;renderEconomy()};$("economySort").onchange=e=>{economySort=e.target.value;renderEconomy()};$("economyCurrency").onchange=e=>{economyCurrencyFilter=e.target.value;renderEconomy()};$("economyType").onchange=e=>{economyTypeFilter=e.target.value;renderEconomy()};$("economyFrom").onchange=e=>{economyCustomFrom=e.target.value;renderEconomy()};$("economyTo").onchange=e=>{economyCustomTo=e.target.value;renderEconomy()};$("clearEconomyFilters").onclick=()=>{economyPeriod="all";economyCustomFrom="";economyCustomTo="";economyCurrencyFilter="all";economyTypeFilter="all";renderEconomy()};$("addMovementBtn").onclick=()=>openMovementDialog();$("economyDetailsBtn").onclick=()=>{let d=$("economyDetails");d.classList.toggle("hidden");$("economyDetailsBtn").textContent=d.classList.contains("hidden")?"＋ Más detalles":"− Ocultar detalles"};$("factoryResetBtn").onclick=openFactoryReset;$("editCurrentRateBtn").onclick=openCurrentRateDialog}
function movementCard(m){const amount=Math.abs(Number(m.cantidad||0)),u=usd(amount,m.moneda,m.tasa),sign=m.tipo==='Entrada'?'+':'−';return `<div class="movement-row econ-row">
 <div class="econ-ticket-id">${esc(m.id)}</div>
 <div class="econ-date muted">${esc(displayDate(m.fecha))} · ${esc(m.tipo)}</div>
 <div class="econ-columns movement-columns">
  <div class="econ-left">
   <div class="econ-meta movement-notes">${esc(m.notas||'—')}</div>
   <div class="econ-rate"><span class="econ-label">Tasa CUP/USD</span><b>${m.moneda==='USD'?'—':esc(m.tasa||'—')}</b></div>
  </div>
  <div class="econ-right">
   <div class="econ-investment"><span class="econ-label">Cantidad</span><b class="${m.tipo==='Entrada'?'positive':'negative'}">${sign}${amount.toFixed(2)} ${esc(m.moneda)}</b>${m.moneda==='CUP'?`<small class="money-equivalent">≈ ${u.toFixed(2)} USD</small>`:''}</div>
  </div>
 </div>
 <div class="movement-footer"><div class="actions"><button class="secondary" onclick="editMovement('${escAttr(m.id)}')">Editar</button><button class="danger" onclick="deleteMovement('${escAttr(m.id)}')">Borrar</button></div></div>
</div>`}
function openEconomyTicket(ticketId){
 let x=data.find(a=>a.ticketId===ticketId);if(!x)return;
 $('economyDialogTitle').textContent='Economía · '+x.ticketId;
 let e=ticketEconomy(x);
 const invValue=x.inversion??'';
 const priceValue=x.precio??'';
 const gross=Number(e.price||0)-Number(e.inv||0);
 const maxMargin=Math.max(0,gross);
 const marginValue=e.margin===''?'':Math.min(Math.max(0,Number(e.margin||0)),maxMargin);
 $('economyDialogBody').innerHTML=`
 <div class="detailgrid economy-detailgrid">
  <div class="detailitem"><small>Ticket</small><div>${esc(x.ticketId)}</div></div>
  <div class="detailitem"><small>Fecha de salida</small><div>${esc(displayDate(x.fechaSalida||x.fechaEntrada))}</div></div>
  <div class="detailitem"><small>Equipo</small><div>${esc(x.equipo)}</div></div>
  <div class="detailitem"><small>Técnico responsable</small><div>${esc(x.tecnico||"Sin asignar")}</div></div>
  <div class="detailitem econ-editable"><small>Inversión</small><input id="econ_inversion" type="number" min="0" step="0.01" value="${escAttr(invValue)}" placeholder="Costo real del trabajo"></div>
  <div class="detailitem econ-editable"><small>Margen</small><input id="econ_margen" type="number" min="0" step="0.01" value="${escAttr(marginValue)}" placeholder="${escAttr(invValue!==''&&Number(invValue)>0?suggestedMargin(invValue):'')}" ${gross<0?'disabled':''}><small class="field-help">Parte de la ganancia total que se queda en el taller.</small></div>
  <div class="detailitem econ-editable"><small>Precio final</small><input id="econ_precio" type="number" min="0" step="0.01" value="${escAttr(priceValue)}" placeholder="Precio cobrado"></div>
  <div class="detailitem"><small>${gross<0?'Pérdida':'Ganancia Total'}</small><div id="econ_ganancia_view" class="${gross<0?'negative':'positive'}">${moneyPair(Math.abs(gross),e.currency,e.rate)}</div></div>
  <div class="detailitem"><small>Ganancia disponible</small><div id="econ_disponible_view" class="${e.available!==''&&e.available<0?'negative':''}">${e.available===''?'No definida':moneyPair(e.available,e.currency,e.rate)}</div><small class="field-help">Ganancia total − Margen.</small></div>
  <div class="detailitem"><small>Moneda del ticket</small><div>${esc(e.currency)}</div></div>
  <div class="detailitem econ-editable"><small>Tasa de cambio (CUP/USD)</small><input id="econ_tasa" type="number" min="0" step="0.01" value="${escAttr(x.tasa??'')}" ${e.currency==='USD'?'disabled':''}><small class="field-help">Solo modifica la tasa histórica de este ticket; no cambia la tasa general.</small></div>
 </div>
 ${paymentHistoryMarkup(x)}
 <div class="actions"><button class="primary" onclick="saveEconomyTicket('${escAttr(x.ticketId)}')">Guardar economía</button><button class="secondary" onclick="$('economyDialog').close();examine('${escAttr(x.ticketId)}')">Ver ticket en Histórico</button><button class="secondary" onclick="$('economyDialog').close()">Cerrar</button></div>`;
 $('economyDialog').showModal();
 const invInput=$('econ_inversion'), priceInput=$('econ_precio'), marginInput=$('econ_margen'), rateInput=$('econ_tasa');
 const updateValues=()=>{
  const inv=Number(invInput.value||0), price=Number(priceInput.value||0), g=price-inv;
  const m=marginInput.value===''?'':Math.min(Math.max(0,Number(marginInput.value||0)),Math.max(0,g));
  if(g<0){marginInput.disabled=true;marginInput.value='0'}else{marginInput.disabled=false;if(marginInput.value!==''&&Number(marginInput.value)>g)marginInput.value=String(g)}
  const actualMargin=marginInput.value===''?'':Number(marginInput.value||0);
  const gain=$('econ_ganancia_view'),available=$('econ_disponible_view');
  gain.classList.toggle('negative',g<0);gain.classList.toggle('positive',g>=0);gain.innerHTML=moneyPair(Math.abs(g),e.currency,Number(rateInput.value||e.rate));
  available.classList.toggle('negative',actualMargin!==''&&g-actualMargin<0);
  available.innerHTML=actualMargin===''?'No definida':moneyPair(g-actualMargin,e.currency,Number(rateInput.value||e.rate));
 };
 [invInput,priceInput,marginInput,rateInput].forEach(el=>el.addEventListener('input',updateValues));
}

function saveEconomyTicket(ticketId){
 let x=data.find(a=>a.ticketId===ticketId);if(!x)return;
 const invRaw=$("econ_inversion").value,priceRaw=$("econ_precio").value,marginRaw=$("econ_margen").value;
 const rate=Number($("econ_tasa").value||0);
 if(x.moneda!=="USD"&&!(rate>0)){alert("Para CUP debes indicar una tasa de cambio mayor que cero.");return}
 const nextPrice=Number(priceRaw||0);
 if(paymentTracked(x)&&nextPrice+0.005<window.NexumPayments.totalPaid(x)){alert("El Precio final no puede quedar por debajo de lo que ya se recibió.");return}
 x.inversion=invRaw===""?"":Number(invRaw);
 x.precio=priceRaw===""?"":Number(priceRaw);
 const gross=Number(x.precio||0)-Number(x.inversion||0);
 let margin=marginRaw===""?"":Number(marginRaw);
 if(gross<0&&margin!=="")margin=0;else if(margin!=="")margin=Math.min(Math.max(0,margin),Math.max(0,gross));
 x.margen=margin;
 if(x.moneda!=="USD")x.tasa=rate;else x.tasa=1;
 x.gananciaDisponible=margin===""?"":gross-margin;
 x.economiaRegistrada=true;
 save();$("economyDialog").close();renderEconomy();
}
function openMovementDialog(id=""){editingMovementId=id||null;let m=id?movements.find(v=>v.id===id):null;$("movementDialogTitle").textContent=m?"Editar movimiento":"Agregar movimiento";$("movementDialogBody").innerHTML=`<div class="two"><label>ID<input value="${escAttr(m?.id||nextMovementId())}" readonly></label><label>Fecha<input id="mov_fecha" type="date" value="${escAttr(m?.fecha||today())}"></label></div><div class="two"><label>Entrada / Salida<select id="mov_tipo"><option ${(!m||m.tipo==="Entrada")?"selected":""}>Entrada</option><option ${m?.tipo==="Salida"?"selected":""}>Salida</option></select></label><label>Cantidad<input id="mov_cantidad" type="number" min="0" step="0.01" value="${escAttr(m?.cantidad??"")}"></label></div><div class="two"><label>Moneda<select id="mov_moneda"><option ${(!m||m.moneda==="CUP")?"selected":""}>CUP</option><option ${m?.moneda==="USD"?"selected":""}>USD</option></select></label><label>Tasa cambiaria<input id="mov_tasa" type="number" min="0" step="0.01" value="${escAttr(m?.tasa??rememberedRate())}" ${m?.moneda==="USD"?"disabled":""}></label></div><label>Notas<textarea id="mov_notas">${esc(m?.notas||"")}</textarea><div class="actions"><button class="primary" onclick="saveMovement()">Guardar</button><button class="secondary" onclick="$(\'movementDialog\').close()">Cancelar</button></div>`;$("movementDialog").showModal();$("mov_moneda").onchange=()=>{let usd=$("mov_moneda").value==="USD";$("mov_tasa").disabled=usd;if(!usd&&!$("mov_tasa").value)$("mov_tasa").value=lastRate()}}
function lastRate(){for(let i=movements.length-1;i>=0;i--)if(movements[i].moneda!=="USD"&&Number(movements[i].tasa)>0)return movements[i].tasa;for(let i=data.length-1;i>=0;i--)if(data[i].moneda!=="USD"&&Number(data[i].tasa)>0)return data[i].tasa;return 1}
function saveMovement(){let id=editingMovementId||nextMovementId(),m={id,fecha:$("mov_fecha").value||today(),tipo:$("mov_tipo").value,cantidad:Math.abs(Number($("mov_cantidad").value||0)),moneda:$("mov_moneda").value,tasa:$("mov_moneda").value==="USD"?1:Number($("mov_tasa").value||rememberedRate()),notas:$("mov_notas").value.trim()};if(!m.cantidad){alert("La cantidad debe ser mayor que 0.");return}if(m.moneda!=="USD"&&!m.tasa){alert("Para CUP debes indicar la tasa cambiaria.");return}if(m.moneda!=="USD")rememberRate(m.tasa);let i=movements.findIndex(v=>v.id===id);if(i>=0){m=withSyncMeta({...m,syncId:movements[i].syncId,remoteVersion:movements[i].remoteVersion,syncStatus:movements[i].syncStatus},"movement");movements[i]=m;}else{m=withSyncMeta(m,"movement");movements.push(m);}save();$("movementDialog").close()}
function editMovement(id){openMovementDialog(id)}
function deleteMovement(id){if(!confirm("¿Borrar este movimiento económico?"))return;const target=movements.find(m=>m.id===id);if(target)queueLocalDelete("movement",target,id);movements=movements.filter(m=>m.id!==id);save()}
function openCurrentRateDialog(){let r=currentRate();let v=prompt("Cambio monetario actual (CUP por 1 USD):",String(r));if(v===null)return;let n=Number(v);if(!(n>0)){alert("La tasa debe ser mayor que 0.");return}rememberRate(n);renderAll()}
function openFactoryReset(){const paymentCount=data.reduce((sum,t)=>sum+(Array.isArray(t.pagos)?t.pagos.length:0),0);if(!confirm("Esto borrará todos los tickets, sus historiales de pagos y los movimientos económicos de este dispositivo. ¿Continuar?"))return;let cup=Number(prompt("Saldo inicial en CUP. Puede ser 0:","0"));if(!(cup>=0)){alert("El saldo inicial CUP no es válido.");return}let usdAmount=Number(prompt("Saldo inicial en USD. Puede ser 0:","0"));if(!(usdAmount>=0)){alert("El saldo inicial USD no es válido.");return}if(cup===0&&usdAmount===0){/* Se permite comenzar en cero. */}let rate=Number(prompt("Cambio monetario inicial (1 USD = X CUP):",String(currentRate())));if(!(rate>0)){alert("La tasa debe ser mayor que 0.");return}if(!confirm(`Se borrarán ${data.length} tickets, ${paymentCount} operaciones de pago asociadas y ${movements.length} movimientos. Nuevo saldo inicial: ${cup.toFixed(2)} CUP + ${usdAmount.toFixed(2)} USD. ¿Confirmar restablecimiento?`))return;data=[];movements=[];let n=1;if(cup>0)movements.push(withSyncMeta({id:uniqueVisibleId("ECN-X"),fecha:today(),tipo:"Entrada",cantidad:cup,moneda:"CUP",tasa:rate,notas:"Saldo inicial del taller",esSaldoInicial:true},"movement"));if(usdAmount>0)movements.push(withSyncMeta({id:uniqueVisibleId("ECN-X"),fecha:today(),tipo:"Entrada",cantidad:usdAmount,moneda:"USD",tasa:1,notas:"Saldo inicial del taller",esSaldoInicial:true},"movement"));economyConfig={amount:0,currency:"CUP",rate:rate,date:today()};contextStorage.removeItem("taller_electronica_last_rate");rememberRate(rate);save();alert("Taller restablecido. El saldo inicial quedó registrado por separado en CUP y USD.")}
function exportExcel(){let headers=["ID","Fecha entrada","Fecha salida","Cliente","CID","Contacto","Equipo","Modelo","Categoría","Origen","Referido por","Problema","Diagnóstico","Técnico","Estado","Inversión","Precio final","Accesorios","Notas"];let map={"ID":"id","Fecha entrada":"fechaEntrada","Fecha salida":"fechaSalida","Cliente":"cliente","CID":"cid","Contacto":"contacto","Equipo":"equipo","Modelo":"modelo","Categoría":"categoria","Origen":"origen","Referido por":"referido","Problema":"problema","Diagnóstico":"diagnostico","Técnico":"tecnico","Estado":"estado","Inversión":"inversion","Precio final":"precio","Accesorios":"accesorios","Notas":"notas"};let rows=data.map(x=>headers.map(h=>{let v=x[map[h]]??"";return(h==="Fecha entrada"||h==="Fecha salida")?displayDate(v):v}));let xml='<?xml version="1.0"?><Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"><Worksheet ss:Name="Historico"><Table>';[headers,...rows].forEach(r=>xml+="<Row>"+r.map(v=>`<Cell><Data ss:Type="${typeof v==="number"?"Number":"String"}">${esc(v)}</Data></Cell>`).join("")+"</Row>");xml+="</Table></Worksheet></Workbook>";downloadBlob(xml,"Historico_Taller_Electronica.xls","application/vnd.ms-excel")}
$("exportBtn").onclick=exportExcel;
function downloadBlob(content,name,type){let a=document.createElement("a"),u=URL.createObjectURL(new Blob([content],{type}));a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)}
async function photoAll(){return openPhotoDB().then(db=>new Promise((resolve,reject)=>{const q=db.transaction("photos","readonly").objectStore("photos").getAll();q.onsuccess=()=>resolve(q.result||[]);q.onerror=()=>reject(q.error)}))}
function blobToDataURL(blob){return new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.readAsDataURL(blob)})}
function dataURLToBlob(data){const [meta,b64]=data.split(",");const bin=atob(b64);const bytes=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);return new Blob([bytes],{type:(meta.match(/data:([^;]+)/)||[])[1]||"application/octet-stream"})}
/** Exporta exclusivamente el repositorio fotográfico. No incluye tickets ni datos comunes. */
async function exportPhotos(){try{const rows=[];for(const p of await photoAll())rows.push({id:p.id,name:p.name,type:p.type,createdAt:p.createdAt,data:await blobToDataURL(p.blob)});downloadBlob(JSON.stringify({version:APP_VERSION,app:"NEXUM Taller",type:"photo-repository",photos:rows}),"Fotos_NEXUM_"+today()+".json","application/json");}catch(e){alert("No se pudo exportar el repositorio de fotos.")}}
/** Importa exclusivamente fotos; los IDs se conservan para que los tickets puedan recuperar sus referencias. */
async function importPhotos(file){try{const p=JSON.parse(await file.text());if(p.type!=="photo-repository"||!Array.isArray(p.photos))throw Error();const db=await openPhotoDB();await new Promise((resolve,reject)=>{const tx=db.transaction("photos","readwrite");for(const x of p.photos){if(x.id&&x.data)tx.objectStore("photos").put({id:x.id,name:x.name||"foto",type:x.type||"image/*",createdAt:x.createdAt||new Date().toISOString(),blob:dataURLToBlob(x.data)})}tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error)});alert("Repositorio de fotos importado correctamente.");if($("detailDialog").open){const title=$("detailTitle").textContent;/* El ticket se volverá a renderizar al abrirlo de nuevo. */}}catch(e){alert("El archivo de fotos no tiene un formato válido.")}}

$("backupBtn").onclick=()=>{if(ACTIVE_WORKSHOP_CONTEXT==="__unassigned__"){alert("No se puede crear una copia segura porque este dispositivo no tiene un taller asignado. Configura o selecciona el taller correcto y vuelve a intentarlo.");return}let cfg=null;try{cfg=JSON.parse(window.localStorage.getItem("nexum_sync_config_v1")||"null")}catch{}const workshop={id:ACTIVE_WORKSHOP_CONTEXT,name:cfg?.workshopName||"Taller sin nombre"};let payload={version:APP_VERSION,exportado:new Date().toISOString(),app:"NEXUM Taller",workshop,data,movements,equipmentRecords,economyConfig,categories,appSettings};downloadBlob(JSON.stringify(payload,null,2),"Copia_NEXUM_"+String(workshop.name).replace(/[^a-z0-9_-]+/gi,"_")+"_"+today()+".json","application/json")};$("restoreBtn").onclick=()=>$("restoreFile").click();$("exportPhotosBtn").onclick=exportPhotos;$("importPhotosBtn").onclick=()=>$("importPhotosFile").click();$("importPhotosFile").onchange=e=>{const f=e.target.files[0];if(f)importPhotos(f);e.target.value=""};$("fotos").addEventListener("change",()=>{const host=$("photoPreview");host.innerHTML="";selectedPhotos().forEach(f=>{const img=document.createElement("img");img.src=URL.createObjectURL(f);img.alt=f.name;img.className="preview-photo";host.appendChild(img)})});$("restoreFile").onchange=e=>{let f=e.target.files[0];if(!f)return;let r=new FileReader();r.onload=()=>{try{let p=JSON.parse(r.result);if(!p||!p.workshop||typeof p.workshop.id!=="string"||!p.workshop.id||p.workshop.id==="__unassigned__"){alert("Esta copia no identifica de forma segura el taller de origen. Por seguridad, no se puede restaurar automáticamente. Genera una nueva copia desde la versión actual o verifica manualmente su procedencia.");return}if(p.workshop.id!==ACTIVE_WORKSHOP_CONTEXT){let current=null;try{current=JSON.parse(window.localStorage.getItem("nexum_sync_config_v1")||"null")}catch{}alert("Restauración bloqueada: la copia pertenece a "+(p.workshop.name||p.workshop.id)+" y el taller activo es "+(current?.workshopName||ACTIVE_WORKSHOP_CONTEXT)+". Cambia al taller de origen o selecciona una copia correcta.");return}let arr=Array.isArray(p)?p:p.data;if(!Array.isArray(arr))throw Error();if(!confirm("Restaurar la copia de "+(p.workshop.name||"este taller")+" reemplazará los datos locales de ese mismo taller. ¿Continuar?"))return;data=arr.map(x=>withSyncMeta(normalize(x),"ticket"));movements=Array.isArray(p.movements)?p.movements.map(x=>withSyncMeta(normalizeMovement(x),"movement")):[];if(Array.isArray(p.equipmentRecords)){equipmentRecords=p.equipmentRecords.map(x=>withSyncMeta(x,"equipment"));}else{contextStorage.removeItem(EQUIPMENT_STORE_KEY);equipmentRecords=loadEquipmentRecords();}economyConfig=p.economyConfig&&Number(p.economyConfig.amount)>=0?{amount:Number(p.economyConfig.amount),currency:p.economyConfig.currency||"CUP",rate:Number(p.economyConfig.rate)>0?Number(p.economyConfig.rate):1,date:p.economyConfig.date||today()}: {amount:0,currency:"CUP",rate:1,date:""};if(Array.isArray(p.categories)&&p.categories.includes("Sin definir")){categories=[...new Set(p.categories.map(String))];contextStorage.setItem(CATEGORIES_KEY,JSON.stringify(categories))}if(p.appSettings&&typeof p.appSettings==="object"){appSettings=p.appSettings;contextStorage.setItem(SETTINGS_KEY,JSON.stringify(appSettings))}save();fillSelects();applyTheme();renderSettings();alert("Copia restaurada correctamente.")}catch(err){alert("La copia no tiene un formato válido.")}e.target.value=""};r.readAsText(f)};
function esc(v){return String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}function escAttr(v){return String(v??"").replace(/'/g,"&#39;")}function pretty(k){return({garantia:"Garantía",garantiaConcedida:"Garantía concedida",garantiaDuracion:"Duración de garantía",garantiaUnidad:"Unidad de garantía",garantiaInicio:"Inicio de garantía",garantiaVencimiento:"Vencimiento de garantía",ticketGarantiaOrigen:"Ticket original de garantía",ordenFecha:"Orden del día",ticketId:"Ticket",equipoId:"ID equipo",id:"ID equipo (legado)",fechaEntrada:"Fecha entrada",fechaSalida:"Fecha salida",cliente:"Cliente",cid:"CID",contacto:"Contacto",equipo:"Equipo",modelo:"Modelo",categoria:"Categoría",origen:"Origen",referido:"Referido por",problema:"Problema",diagnostico:"Diagnóstico",tecnico:"Técnico",estado:"Estado",accesorios:"Accesorios",inversion:"Inversión",precio:"Precio final",moneda:"Moneda",tasa:"Cambio monetario",notas:"Notas"})[k]||k}
function renderAll(){applyTheme();renderStats();if($("cola").classList.contains("active"))renderQueue();if($("historico").classList.contains("active"))renderHistory();if($("estadisticas").classList.contains("active"))renderStatistics();if($("economia").classList.contains("active"))renderEconomy();$("id").value=nextId()}
clearForm();attachClientAssist();applyTheme();$("clearBtn").onclick=clearForm;$("inversion").addEventListener("input",updatePricingSuggestions);$("moneda").onchange=()=>{$("tasa").disabled=$("moneda").value==="USD";if($("moneda").value!=="USD"&&!$("tasa").value)$("tasa").value=rememberedRate()};renderAll();
/* PWA: el registro solo funciona en HTTPS/localhost; abrir index.html como file:// no registra service worker. */
if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) {
  window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js", { scope: "./" }).catch(err => console.warn("NEXUM PWA: no se pudo registrar el service worker", err)));
}
let deferredInstallPrompt;
const installButton = $("installBtn");
if (installButton) {
  const alreadyInstalled = window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
  if (alreadyInstalled) installButton.classList.add("hidden"); else installButton.classList.remove("hidden");
}
window.addEventListener("beforeinstallprompt", event => {
  event.preventDefault(); deferredInstallPrompt = event;
  if (installButton) { installButton.classList.remove("hidden"); installButton.title = "Instalar aplicación"; }
});
if (installButton) installButton.addEventListener("click", async () => {
  if (!deferredInstallPrompt) {
    alert("Para instalar NEXUM: abre este enlace HTTPS en Chrome, pulsa ⋮ y elige ‘Instalar aplicación’ o ‘Añadir a pantalla de inicio’. Si solo aparece añadir acceso directo, el navegador no ofrece la instalación PWA en este momento.");
    return;
  }
  deferredInstallPrompt.prompt();
  await deferredInstallPrompt.userChoice;
  deferredInstallPrompt = null;
  installButton.classList.add("hidden");
});
window.addEventListener("appinstalled", () => { if (installButton) installButton.classList.add("hidden"); });
window.examine=examine;window.enableEdit=enableEdit;window.saveEdit=saveEdit;window.deleteCase=deleteCase;window.newWarranty=newWarranty;window.openEconomyTicket=openEconomyTicket;window.saveEconomyTicket=saveEconomyTicket;window.openMovementDialog=openMovementDialog;window.saveMovement=saveMovement;window.editMovement=editMovement;window.deleteMovement=deleteMovement;


/* V6.0-dev-v82 — la versión visible se lee del archivo version.txt. */
(async function loadVisibleVersion(){try{const response=await fetch("./version.txt?ts="+Date.now(),{cache:"no-store"});if(!response.ok)return;const version=(await response.text()).trim();if(!version)return;const label=document.getElementById("appVersion");if(label)label.textContent=version.replace(/^6\.0-dev-v?/,"V6-dev").replace(/^(\d+\.\d+\.\d+beta)$/,"V$1").replace(/^(\d+\.\d+\.\d+)$/,"V$1");document.title="NEXUM — Taller · "+version;}catch(_){/* La app conserva la versión de respaldo si está sin conexión. */}})();

/* V6.0 dev — estado visible sin prometer sincronización todavía.
 * Online/offline solo describe conectividad del dispositivo; no acredita un envío al servidor. */
(function initLocalOnlySyncStatus(){
 const btn=document.getElementById("syncStatusBtn");
 const panel=document.getElementById("syncStatusPanel");
 const label=document.getElementById("syncStatusLabel");
 const network=document.getElementById("syncNetworkLine");
 const title=document.getElementById("syncStatusDetailTitle");
 const close=document.getElementById("syncStatusClose");
 if(!btn||!panel||!label||!network||!title||!close)return;
 const refresh=()=>{
  const online=navigator.onLine!==false;
  label.textContent="Solo en este dispositivo";
  title.textContent="Solo en este dispositivo";
  network.textContent=online?"Conexión a Internet: disponible en el dispositivo. No hay una sesión de taller conectada.":"Conexión a Internet: sin conexión. Los datos locales siguen disponibles.";
  btn.title=online?"La conexión está disponible, pero la sincronización no está configurada.":"Sin conexión. La sincronización no está configurada.";
 };
 const setOpen=(open)=>{panel.classList.toggle("hidden",!open);btn.setAttribute("aria-expanded",String(open));};
 btn.addEventListener("click",()=>setOpen(panel.classList.contains("hidden")));
 close.addEventListener("click",()=>setOpen(false));
 window.addEventListener("online",refresh);
 window.addEventListener("offline",refresh);
 refresh();
})();


/* V6.0-dev-v10 — sincronización manual, siempre local-first. No importa el histórico al activar. */
/* V6.0-dev-v11 — contrato de administración global y consola UI; el endpoint debe desplegarse antes de habilitar acceso. */
(function initManualSync(){
 const URL="https://ywcrowviufbioeqixwrq.supabase.co";
const KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inl3Y3Jvd3ZpdWZiaW9lcWl4d3JxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTEyNjIwMzAsImV4cCI6MjEwNjgzODAzMH0.Mh9BHpigCVQ8Q624_M1o495A5JwTRL0M7q7yF5g5RQE";
 const SESSION_KEY="nexum_v6_auth_session", CFG_KEY="nexum_sync_config_v1", DEVICE_KEY="nexum_sync_device_v1", CURSOR_KEY="nexum_sync_cursor_v1", OUTBOX="nexum_sync_outbox_v1";
 const $=id=>document.getElementById(id), core=window.NexumSyncCore;
 let workshopAssignment=null,assignmentError="",assignmentLoading=false,assignmentUserId="",assignmentPromise=null;
 const session=()=>window.NexumAuthSession?.get()||(()=>{try{return JSON.parse(contextStorage.getItem(SESSION_KEY)||"null")}catch{return null}})();
 const cfg=()=>{try{return JSON.parse(contextStorage.getItem(CFG_KEY)||"null")}catch{return null}};
 const readOutbox=()=>{try{const x=JSON.parse(contextStorage.getItem(OUTBOX)||"[]");return Array.isArray(x)?x:[]}catch{return []}};
 const writeOutbox=x=>contextStorage.setItem(OUTBOX,JSON.stringify(x));
 const status=(title,detail)=>{let t=String(title||""),d=String(detail||"");const btn=$("syncStatusBtn");if(/^Sesión iniciada|^Sesión no iniciada/i.test(t)&&["success","conflict","error","running"].includes(btn?.dataset.syncState||""))return;const resolved=/conflicto resuelto|conflictos resueltos/i.test(t);const conflict=!resolved&&(/conflict|conflicto/i.test(t)||/(?:conflictos|para revisar):\s*[1-9]\d*/i.test(d));const bad=/error|no se pudo|falló|fallo|revisión necesaria/i.test(t);const running=/sincronizando|publicando versión local/i.test(t);const success=/completad|finalizad|resuelt|publicad|guardad|aplicad|todo correcto|sin conflictos/i.test(t);const state=conflict?"conflict":bad?"error":running?"running":success?"success":"neutral";if(btn)btn.dataset.syncState=state;btn?.setAttribute("title",state==="conflict"?"Conflicto de sincronización":state==="error"?"Error de sincronización":state==="success"?"Sincronización completada":state==="running"?"Sincronización en curso":"Estado y opciones de sincronización");const a=$("syncStatusLabel"),b=$("syncStatusDetailTitle"),c=$("syncStatusDetail");if(a)a.textContent=t.replace(/^[🟢🔴🟡⚠️❌✅]+\s*/u,"");if(b)b.textContent=t.replace(/^[🟢🔴🟡⚠️❌✅]+\s*/u,"");if(c)c.textContent=d;const line=$("syncNetworkLine");if(line)line.textContent=d;};
 function render(){
  const c=cfg(),s=session(),btn=$("syncNowBtn"),info=$("syncConfigInfo"),name=$("syncWorkshopName");
  const memberships=Array.isArray(workshopAssignment?.workshops)?workshopAssignment.workshops:[];
  const selected=memberships.find(w=>w.id===c?.workshopId);
  let label="Inicia sesión para consultar el taller asignado.";
  if(s){
   if(assignmentLoading)label="Consultando la asignación del taller…";
   else if(assignmentError)label="No se pudo comprobar la asignación del taller. Comprueba la conexión e inténtalo de nuevo.";
   else if(workshopAssignment?.ok!==true)label="No se pudo validar el acceso de esta cuenta.";
   else if(workshopAssignment.is_global_admin)label=c?.workshopId?(c.workshopName||selected?.name||"Taller seleccionado desde Administración global"):"Administrador global: elige un taller en Administración global y pulsa «Usar en este dispositivo».";
   else if(memberships.length===1)label=memberships[0].name;
   else if(memberships.length===0)label="Esta cuenta no tiene ningún taller activo asignado. Solicita al administrador que active su membresía.";
   else label=selected?.name||"Esta cuenta tiene varias membresías activas. Solicita al administrador que deje asignado el taller correcto.";
  }
  if(name)name.textContent=label;
  const legacy=legacyUnassignedSummary();
  if(info)info.textContent=(s?(c?.workshopId?"El taller se asigna desde tu cuenta; el identificador permanece interno.":"No hay un taller seleccionado para esta cuenta."):"Inicia sesión para consultar tu asignación.")+(legacy?" "+legacy:"");
  if(btn)btn.disabled=!s||!c?.workshopId||assignmentLoading||!!assignmentError;
  // V59: selector de taller para cuentas normales con más de una membresía activa.
  const switcher=$("memberWorkshopSwitcher"),switchSelect=$("memberWorkshopSelect"),switchBtn=$("memberWorkshopUseBtn");
  const canSwitch=!!s&&workshopAssignment?.ok===true&&workshopAssignment.is_global_admin!==true&&memberships.length>1;
  if(switcher)switcher.classList.toggle("hidden",!canSwitch);
  if(canSwitch&&switchSelect){
   const oldValue=switchSelect.value;
   switchSelect.replaceChildren(new Option("Seleccionar taller",""));
   for(const w of memberships)switchSelect.add(new Option(w.name,w.id));
   switchSelect.value=memberships.some(w=>w.id===c?.workshopId)?c.workshopId:(memberships.some(w=>w.id===oldValue)?oldValue:"");
   if(switchBtn)switchBtn.disabled=assignmentLoading||!!assignmentError||!switchSelect.value||switchSelect.value===c?.workshopId||!!window.NexumSyncBusy;
  }
  renderInbox();
 }
 const memberWorkshopSelect=$("memberWorkshopSelect");
 const memberWorkshopUseBtn=$("memberWorkshopUseBtn");
 if(memberWorkshopSelect)memberWorkshopSelect.addEventListener("change",()=>{
  const chosenId=memberWorkshopSelect.value,current=cfg();
  if(memberWorkshopUseBtn)memberWorkshopUseBtn.disabled=!chosenId||chosenId===current?.workshopId||assignmentLoading||!!assignmentError||!!window.NexumSyncBusy;
 });
 if(memberWorkshopUseBtn)memberWorkshopUseBtn.addEventListener("click",()=>{
  const s=session(),chosenId=$("memberWorkshopSelect")?.value;
  const memberships=Array.isArray(workshopAssignment?.workshops)?workshopAssignment.workshops:[];
  const chosen=memberships.find(w=>w.id===chosenId);
  if(!s?.user?.id||!chosen||workshopAssignment?.is_global_admin===true)return;
  if(window.NexumSyncBusy){status("Espera a que termine la sincronización antes de cambiar de taller.","No se modificó el taller seleccionado.");return;}
  if(chosen.id===cfg()?.workshopId){status("Este taller ya está seleccionado.","No se cambió el contexto del dispositivo.");return;}
  if(!confirm("¿Usar "+chosen.name+" en este dispositivo? Los datos locales y las operaciones pendientes de cada taller se mantienen separados."))return;
  const old=cfg()||{};
  contextStorage.setItem(CFG_KEY,JSON.stringify({workshopId:chosen.id,workshopName:chosen.name,deviceLabel:old.deviceLabel||defaultDeviceLabel(),userId:s.user.id}));
  window.dispatchEvent(new Event("nexum-sync-config-changed"));
  status("Taller cambiado en este dispositivo","Ahora está seleccionado "+chosen.name+". Los datos de los otros talleres permanecen separados.");
 });
 function readInbox(){try{const x=JSON.parse(contextStorage.getItem("nexum_sync_inbox_v1")||"[]");return Array.isArray(x)?x:[]}catch{return []}}
 function writeInbox(items){contextStorage.setItem("nexum_sync_inbox_v1",JSON.stringify(items.slice(-2000)))}
 function localSyncRecord(ch){
  const type=ch.entity_type,id=ch.entity_id;
  if(type==="settings"){try{return JSON.parse(contextStorage.getItem(SHARED_SETTINGS_KEY)||"null")}catch{return null}}
  const rows=type==="ticket"?data:type==="movement"?movements:type==="equipment"?equipmentRecords:[];
  return rows.find(x=>x.syncId===id)||null;
 }
 function diffRows(local,remote){
  const a=local&&typeof local==="object"?local:{},b=remote&&typeof remote==="object"?remote:{};
  const keys=[...new Set([...Object.keys(a),...Object.keys(b)])].filter(k=>!["syncId","remoteVersion","syncStatus","updatedAt","entityType","entity_id","entity_type"].includes(k)).sort();
  const rows=keys.filter(k=>JSON.stringify(a[k]??null)!==JSON.stringify(b[k]??null));
  if(!rows.length)return '<p class="field-help">No se detectan diferencias de campos visibles.</p>';
  return '<div class="sync-diff"><div class="sync-diff-head"><b>Campo</b><b>Este dispositivo</b><b>Nube</b></div>'+rows.map(k=>'<div class="sync-diff-row"><b>'+esc(pretty(k))+'</b><span>'+esc(a[k]===undefined?'—':typeof a[k]==="object"?JSON.stringify(a[k]):String(a[k]))+'</span><span>'+esc(b[k]===undefined?'—':typeof b[k]==="object"?JSON.stringify(b[k]):String(b[k]))+'</span></div>').join("")+'</div>';
 }
 function mergeTicketPaymentConflict(localRecord,remoteRecord,entityId,remoteVersion,legacyId){
 const result=window.NexumPayments.mergeTicketLedgers(localRecord,remoteRecord);
 if(!result.ok)throw Error(result.reason||"No se pueden combinar los historiales.");
 const current=data.find(x=>x.syncId===entityId);if(!current)throw Error("No se encontró el ticket local completo.");
 Object.assign(current,result.ticket,{syncId:String(entityId),remoteVersion:Number(remoteVersion||0),syncStatus:"pending"});
 suppressSyncDiff=true;try{save()}finally{suppressSyncDiff=false;}
 const q=readOutbox().filter(op=>!(op.entityType==="ticket"&&op.entityId===String(entityId)&&["pending","sending","conflict"].includes(op.status)));
 const payload=syncPayload(current);
 q.push(core.makeOperation({entityType:"ticket",record:current,action:"upsert",baseVersion:Number(remoteVersion||0),payload,legacyId:legacyId||current.ticketId||null}));
 writeOutbox(q);return result;
}
function renderInbox(){
  const host=$("syncInboxReview");if(!host)return;
  // V56: un conflicto ya resuelto puede dejar su aviso antiguo en la bandeja.
  // Solo se archiva automáticamente si no hay operaciones pendientes y la versión local
  // confirma que ya se alcanzó o superó la versión del aviso. Los casos inciertos se conservan.
  const storedInbox=readInbox(),queued=readOutbox();
  const cleanedInbox=storedInbox.filter(ch=>{
   if(ch.needsReview!==true)return true;
   const remote=ch.record?.payload||{};
   const hasPending=queued.some(op=>(
    op.entityType===ch.entity_type&&op.entityId===ch.entity_id||
    ch.entity_type==="settings"&&remote.settingKey==="exchange_rate"&&op.entityType==="settings"&&op.legacyId==="exchange_rate"
   )&&["pending","sending","conflict"].includes(op.status));
   if(hasPending)return true;
   const local=localSyncRecord(ch),incomingVersion=Number(ch.version??ch.record?.version??0),localVersion=Number(local?.remoteVersion||0);
   return !(local&&incomingVersion>0&&localVersion>=incomingVersion);
  });
  if(cleanedInbox.length!==storedInbox.length)writeInbox(cleanedInbox);
  const inbox=cleanedInbox.slice().reverse().slice(0,50),conflicts=readOutbox().filter(x=>x.status==="conflict");
  if(!inbox.length&&!conflicts.length){host.innerHTML='<p class="field-help">No hay cambios remotos pendientes de revisión.</p>';return;}
  const conflictHtml=conflicts.map(op=>{
   const remote=op.remoteConflict||{},local=op.payload||{},remotePayload=remote.payload||{};
   const mergePossible=op.entityType==="ticket"&&window.NexumPayments.mergeTicketLedgers(local,remotePayload).ok;
   return '<article class="sync-inbox-item sync-inbox-conflict"><h4>Conflicto · '+esc(op.entityType)+' · '+esc(op.legacyId||op.entityId)+'</h4><p>Versión local: '+esc(op.baseVersion??"desconocida")+' · Versión remota: '+esc(remote.version??"desconocida")+'</p>'+diffRows(local,remotePayload)+'<div class="actions"><button type="button" class="secondary" data-sync-conflict="remote" data-operation="'+escAttr(op.operationId)+'">Conservar versión remota</button><button type="button" class="primary" data-sync-conflict="local" data-operation="'+escAttr(op.operationId)+'">Conservar versión local</button>'+(mergePossible?'<button type="button" class="secondary" data-sync-conflict="merge-payments" data-operation="'+escAttr(op.operationId)+'">Combinar pagos</button>':"")+'</div></article>';
  }).join("");
  const inboxHtml=inbox.map(ch=>{
   const conflict=!!ch.needsReview,label=ch.action==="delete"||ch.record?.deleted_at?"Borrado remoto":"Cambio remoto";
   const remote=ch.record?.payload||{},local=localSyncRecord(ch);
   const mergePossible=conflict&&ch.entity_type==="ticket"&&local&&window.NexumPayments.mergeTicketLedgers(local,remote).ok;
   const summary=remote.ticketId||remote.id||remote.equipoId||remote.settingKey||ch.record?.legacy_id||ch.entity_id;
   const pending=readOutbox().some(op=>(op.entityType===ch.entity_type&&op.entityId===ch.entity_id||(ch.entity_type==="settings"&&remote.settingKey==="exchange_rate"&&op.entityType==="settings"&&op.legacyId==="exchange_rate"))&&["pending","sending","conflict"].includes(op.status));
   const isRate=ch.entity_type==="settings"&&remote.settingKey==="exchange_rate";
   const rateDiff=isRate?'<div class="sync-rate-compare"><div><small>Este dispositivo</small><strong>'+esc(local?.rate??currentRate()??"No definida")+' CUP/USD</strong></div><div><small>Nube (versión '+esc(ch.version??ch.record?.version??"?")+')</small><strong>'+esc(remote.rate??"No definida")+' CUP/USD</strong></div></div>':diffRows(local,remote);
   const decision=conflict?'<div class="actions"><button type="button" class="secondary" data-sync-inbox-remote="'+escAttr(ch.cursor)+'">Usar versión remota</button><button type="button" class="primary" data-sync-inbox-local="'+escAttr(ch.cursor)+'">Conservar versión local</button>'+(mergePossible?'<button type="button" class="secondary" data-sync-inbox-merge="'+escAttr(ch.cursor)+'">Combinar pagos</button>':"")+'</div>':'<div class="actions"><button type="button" class="primary" data-sync-inbox-apply="'+escAttr(ch.cursor)+'">Aplicar cambio remoto</button><button type="button" class="secondary" data-sync-inbox-dismiss="'+escAttr(ch.cursor)+'">Archivar aviso</button></div>';
   return '<article class="sync-inbox-item '+(conflict?"sync-inbox-conflict":"")+'"><h4>'+label+' · '+esc(ch.entity_type)+' · '+esc(summary)+'</h4><p>Versión '+esc(ch.version??ch.record?.version??"?")+' · Cursor '+esc(ch.cursor??"?")+(pending?" · Tiene cambios locales pendientes":"")+'</p>'+(conflict?'<p class="field-help">Compara ambas versiones antes de decidir. No se modifica nada hasta que elijas.</p>':"")+rateDiff+decision+'</article>';
  }).join("");
  host.innerHTML=conflictHtml+inboxHtml;
 }
 function applyRemoteSnapshot(type,id,action,payload,version){
  if(!["ticket","equipment","movement","settings"].includes(type))throw Error("Esta entidad todavía no tiene un aplicador local seguro: "+type);
  if(type==="settings"){if(action==="delete")return;if(payload?.settingKey!=="exchange_rate"||!(Number(payload.rate)>0))throw Error("La configuración remota de tasa no es válida.");const rec={...payload,syncId:id,remoteVersion:Number(version||1),syncStatus:"synced"};contextStorage.setItem(SHARED_SETTINGS_KEY,JSON.stringify(rec));rememberRate(Number(rec.rate));economyConfig={...economyConfig,rate:Number(rec.rate),date:rec.updatedAt?.slice(0,10)||today()};saveEconomyConfig();if($("settingRate"))$("settingRate").value=String(rec.rate);return;}
  if(action==="delete"){
   if(type==="ticket"){const existing=data.find(x=>x.syncId===id);if(existing&&Array.isArray(existing.pagos)&&existing.pagos.length)throw Error("No se puede aplicar el borrado remoto: el ticket conserva historial de pagos. Archívalo o resuelve su historial antes.");data=data.filter(x=>x.syncId!==id);}
   else if(type==="movement")movements=movements.filter(x=>x.syncId!==id);
   else {if(data.some(x=>x.equipoSyncId===id))throw Error("No se puede borrar el equipo porque hay tickets locales que lo referencian.");equipmentRecords=equipmentRecords.filter(x=>x.syncId!==id);}
  }else{
   if(!payload||typeof payload!=="object"||Array.isArray(payload))throw Error("El cambio remoto no contiene un registro válido.");
   const record={...payload,syncId:id,remoteVersion:Number(version||1),syncStatus:"synced"};
   if(type==="ticket"){const normalized=withSyncMeta(normalize(record),"ticket");normalized.remoteVersion=Number(version||1);normalized.syncStatus="synced";const i=data.findIndex(x=>x.syncId===id);if(i>=0)data[i]=normalized;else data.push(normalized);}
   else if(type==="equipment"){const normalized=withSyncMeta(record,"equipment");normalized.remoteVersion=Number(version||1);normalized.syncStatus="synced";const i=equipmentRecords.findIndex(x=>x.syncId===id);if(i>=0)equipmentRecords[i]=normalized;else equipmentRecords.push(normalized);}
   else {const normalized=withSyncMeta(normalizeMovement(record),"movement");normalized.remoteVersion=Number(version||1);normalized.syncStatus="synced";const i=movements.findIndex(x=>x.syncId===id);if(i>=0)movements[i]=normalized;else movements.push(normalized);}
  }
  suppressSyncDiff=true;try{save()}finally{suppressSyncDiff=false;}
 }
 const inboxHost=$("syncInboxReview");if(inboxHost)inboxHost.addEventListener("click",async e=>{
  const b=e.target.closest("button");if(!b)return;
  const cursor=b.dataset.syncInboxApply??b.dataset.syncInboxDismiss??b.dataset.syncInboxRemote??b.dataset.syncInboxLocal??b.dataset.syncInboxMerge;
  if(cursor!==undefined){
   const inbox=readInbox(),idx=inbox.findIndex(ch=>String(ch.cursor)===String(cursor));if(idx<0)return;const ch=inbox[idx];
   const remotePayload=ch.record?.payload||{};const isSharedRate=ch.entity_type==="settings"&&remotePayload.settingKey==="exchange_rate";const sameEntity=op=>op.entityType===ch.entity_type&&op.entityId===ch.entity_id;const pendingOps=readOutbox().filter(op=>(sameEntity(op)||(isSharedRate&&op.entityType==="settings"&&op.legacyId==="exchange_rate"))&&["pending","sending","conflict"].includes(op.status));
   if(b.dataset.syncInboxMerge!==undefined){
    if(!confirm("Se combinarán los pagos distintos de ambos dispositivos y se conservará el resto del ticket porque no presenta diferencias. ¿Continuar?"))return;
    try{const localRecord=localSyncRecord(ch);const remoteVersion=Number(ch.version??ch.record?.version??0);mergeTicketPaymentConflict(localRecord,remotePayload,ch.entity_id,remoteVersion,localRecord?.ticketId||null);writeInbox(inbox.filter(x=>String(x.cursor)!==String(cursor)));renderInbox();status("Combinando pagos","Se publicará el historial combinado.");await run();}catch(err){alert(err.message||"No se pudieron combinar los pagos.");}return;
   }
   if(b.dataset.syncInboxRemote!==undefined){
    if(!confirm("Se descartarán únicamente las operaciones locales pendientes de esta entidad y se aplicará la versión remota. Los demás registros no cambiarán. ¿Continuar?"))return;
    try{const action=ch.action==="delete"||ch.record?.deleted_at?"delete":"upsert";applyRemoteSnapshot(ch.entity_type,ch.entity_id,action,ch.record?.payload,ch.version??ch.record?.version);let q=readOutbox().filter(op=>!(op.entityType===ch.entity_type&&op.entityId===ch.entity_id||(isSharedRate&&op.entityType==="settings"&&op.legacyId==="exchange_rate")));writeOutbox(q);writeInbox(inbox.filter(x=>String(x.cursor)!==String(cursor)));renderInbox();renderAll();status("Conflicto resuelto","Se conservó la versión remota comparada.");}catch(err){alert(err.message||"No se pudo aplicar la versión remota.");}return;
   }
   if(b.dataset.syncInboxLocal!==undefined){
    const remoteVersion=Number(ch.version??ch.record?.version??0);
    if(!confirm("Se conservará la versión local. Las operaciones pendientes de esta entidad se reintentarán usando como base la versión remota "+remoteVersion+". ¿Continuar?"))return;
    const oldQueue=readOutbox();
    const matches=op=>(op.entityType===ch.entity_type&&op.entityId===ch.entity_id)||(isSharedRate&&op.entityType==="settings"&&(op.legacyId==="exchange_rate"||op.payload?.settingKey==="exchange_rate"));
    let localRecord=null,baseOp=oldQueue.find(op=>matches(op)&&["pending","sending","conflict"].includes(op.status));
    if(isSharedRate){try{localRecord=JSON.parse(contextStorage.getItem(SHARED_SETTINGS_KEY)||"null")}catch{}}
    else localRecord=localSyncRecord(ch)||baseOp?.payload||null;
    if(!localRecord||!localRecord.syncId){alert("No se encontró la versión local completa para publicar. No se ha eliminado ningún dato.");return;}
    const canonicalId=String(ch.entity_id);
    localRecord={...localRecord,syncId:canonicalId,remoteVersion:remoteVersion,syncStatus:"pending"};
    if(isSharedRate){localRecord.settingKey="exchange_rate";contextStorage.setItem(SHARED_SETTINGS_KEY,JSON.stringify(localRecord));}
    const legacyId=isSharedRate?"exchange_rate":(baseOp?.legacyId||ch.record?.legacy_id||localRecord.ticketId||localRecord.id||null);
    const newOperation=core.makeOperation({entityType:ch.entity_type,record:localRecord,action:"upsert",baseVersion:remoteVersion,payload:localRecord,legacyId});
    let q=oldQueue.filter(op=>!(matches(op)&&["pending","sending","conflict"].includes(op.status)));
    q.push(newOperation);writeOutbox(q);
    writeInbox(inbox.filter(x=>String(x.cursor)!==String(cursor)));renderInbox();status("Publicando versión local","La versión elegida se enviará como la siguiente versión remota.");
    try{await run();}catch(err){console.warn("No se pudo publicar la versión local elegida",err);alert("La versión local quedó guardada para reintento: "+(err.message||"error de sincronización"));}
    return;
   }
   if(b.dataset.syncInboxApply!==undefined){
    if(ch.needsReview||pendingOps.length){alert("Este registro tiene cambios locales pendientes. Compara las versiones y resuelve el conflicto primero.");return;}
    const action=ch.action==="delete"||ch.record?.deleted_at?"delete":"upsert";
    if(!confirm((action==="delete"?"Aplicar el borrado remoto":"Aplicar el cambio remoto")+" reemplazará el registro local correspondiente, si existe. ¿Continuar?"))return;
    try{applyRemoteSnapshot(ch.entity_type,ch.entity_id,action,ch.record?.payload,ch.version??ch.record?.version);writeInbox(inbox.filter(x=>String(x.cursor)!==String(cursor)));renderInbox();renderAll();status("Cambios recibidos revisados","El cambio remoto se aplicó localmente.");}catch(err){alert(err.message||"No se pudo aplicar el cambio remoto.");}return;
   }
   if(b.dataset.syncInboxDismiss!==undefined){if(!confirm("Archivar el aviso no aplica el cambio remoto. ¿Continuar?"))return;writeInbox(inbox.filter(x=>String(x.cursor)!==String(cursor)));renderInbox();return;}
  }
  const mode=b.dataset.syncConflict,operationId=b.dataset.operation;if(!mode||!operationId)return;
  let q=readOutbox(),op=q.find(x=>x.operationId===operationId&&x.status==="conflict");if(!op)return;const remote=op.remoteConflict||{};
  if(mode==="merge-payments"){
   if(!confirm("Se combinarán los pagos distintos de ambas versiones del ticket y se conservarán los demás datos, que deben coincidir. ¿Continuar?"))return;
   try{mergeTicketPaymentConflict(op.payload,remote.payload,op.entityId,remote.version,op.legacyId);status("Combinando pagos","Se publicará el historial combinado.");renderInbox();await run();}catch(err){alert(err.message||"No se pudieron combinar los pagos.");}return;
  }
  if(mode==="remote"){if(!confirm("Se descartarán las operaciones locales pendientes de esta entidad y se aplicará la versión remota. ¿Continuar?"))return;try{applyRemoteSnapshot(op.entityType,op.entityId,remote.deleted_at?"delete":"upsert",remote.payload,remote.version);q=q.filter(x=>!(x.entityType===op.entityType&&x.entityId===op.entityId));writeOutbox(q);status("Conflicto resuelto","Se conservó la versión remota.");renderInbox();renderAll();}catch(err){alert(err.message||"No se pudo aplicar la versión remota.");}}
  else{
   if(!confirm("Se conservará la versión local y se intentará publicar ahora, usando la versión remota como base. ¿Continuar?"))return;
   const remoteVersion=Number(remote.version||0);
   try{
    if(op.conflictType==="legacy_id"){
     const resolved=resolveLegacyIdCollision(op,q,{current_record:remote});
     if(!resolved?.retry)throw Error("No se pudo resolver automáticamente la colisión del identificador. Los datos locales se conservaron; revisa el detalle del conflicto.");
     q=resolved.q;
    }else{
     const isRate=op.entityType==="settings"&&(op.legacyId==="exchange_rate"||op.payload?.settingKey==="exchange_rate");
     let payload={...(op.payload||{})};
     const entityId=String(remote.entity_id||op.entityId);
     if(isRate){
      let shared=null;try{shared=JSON.parse(contextStorage.getItem(SHARED_SETTINGS_KEY)||"null")}catch{}
      payload={...(shared||payload),syncId:entityId,settingKey:"exchange_rate",rate:Number((shared||payload).rate??currentRate()),remoteVersion:remoteVersion,syncStatus:"pending",entityType:"settings"};
      contextStorage.setItem(SHARED_SETTINGS_KEY,JSON.stringify(payload));
     }else payload={...payload,syncId:entityId,remoteVersion:remoteVersion,syncStatus:"pending"};
     const legacyId=isRate?"exchange_rate":(op.legacyId||payload.ticketId||payload.id||payload.equipoId||null);
     const fresh=core.makeOperation({entityType:op.entityType,record:payload,action:op.action||"upsert",baseVersion:remoteVersion,payload:op.action==="delete"?null:payload,legacyId});
     q=q.filter(x=>!(x.entityType===op.entityType&&(x.entityId===op.entityId||x.entityId===entityId)&&["pending","sending","conflict"].includes(x.status)));
     q.push(fresh);writeOutbox(q);
    }
    renderInbox();status("🟢 Publicando versión local","La decisión se está enviando ahora; no hace falta un reintento manual.");
    await run();
   }catch(err){
    console.warn("No se pudo publicar la versión local elegida",err);
    status("🔴 No se pudo resolver el conflicto",err.message||"Los datos locales se conservaron.");
    alert("🔴 No se pudo publicar la versión local: "+(err.message||"error de sincronización")+"\n\nLos datos locales se conservaron.");
    renderInbox();
   }
  }
 });
 async function api(path,body,s){const res=await fetch(URL+path,{method:"POST",headers:{"Content-Type":"application/json","apikey":KEY,"Authorization":"Bearer "+s.access_token},body:JSON.stringify(body)});const data=await res.json().catch(()=>({}));if(!res.ok)throw new Error(data.message||data.error||data.details||("Servidor respondió "+res.status));return data;}
 function defaultDeviceLabel(){return navigator.userAgent.includes("Mobi")?"Teléfono NEXUM":"Dispositivo NEXUM";}
 async function refreshWorkshopAssignment(force=false){
  const s=session();
  if(!s?.user?.id){workshopAssignment=null;assignmentError="";assignmentLoading=false;assignmentUserId="";render();return;}
  const uid=s.user.id;
  if(!force&&assignmentUserId===uid&&workshopAssignment&&!assignmentError){render();return;}
  if(assignmentPromise)return assignmentPromise;
  assignmentLoading=true;assignmentError="";render();
  assignmentPromise=(async()=>{
   try{
    const result=await api("/rest/v1/rpc/nexum_get_my_workshops",{},s);
    if(session()?.user?.id!==uid)return;
    if(!result||typeof result!=="object")throw Error("Respuesta de asignación no válida.");
    workshopAssignment=result;
    if(result.ok===true){
     const current=cfg()||{};
     if(result.is_global_admin===true){
      const match=(result.workshops||[]).find(w=>w.id===current.workshopId);
      if(match&&current.workshopName!==match.name){
       contextStorage.setItem(CFG_KEY,JSON.stringify({...current,workshopName:match.name,userId:uid}));
      }else if(current.workshopId&&!current.userId){
       contextStorage.setItem(CFG_KEY,JSON.stringify({...current,userId:uid}));
      }
     }else{
      const rows=Array.isArray(result.workshops)?result.workshops:[];
      const selected=rows.length===1?rows[0]:(rows.length>1?rows.find(w=>w.id===current.workshopId):null);
      const next=selected?{workshopId:selected.id,workshopName:selected.name,deviceLabel:current.deviceLabel||defaultDeviceLabel(),userId:uid}:{workshopId:"",workshopName:"",deviceLabel:current.deviceLabel||defaultDeviceLabel(),userId:uid};
      if(current.workshopId!==next.workshopId||current.workshopName!==next.workshopName||current.userId!==uid){
       if(window.NexumSyncBusy)throw Error("Espera a que termine la sincronización para actualizar el taller asignado.");
       contextStorage.setItem(CFG_KEY,JSON.stringify(next));
       window.dispatchEvent(new Event("nexum-sync-config-changed"));
      }
     }
    }else{
     assignmentError=result.reason||"account_not_authorized";
    }
    assignmentUserId=uid;
   }catch(e){
    if(session()?.user?.id===uid){assignmentError=e.message||"No se pudo comprobar el taller.";assignmentUserId=uid;}
   }finally{
    assignmentLoading=false;assignmentPromise=null;render();
    if(session()?.user?.id&&session().user.id!==uid)refreshWorkshopAssignment(true);
   }
  })();
  return assignmentPromise;
 }
 async function ensureDevice(s,c){let d;try{d=JSON.parse(contextStorage.getItem(DEVICE_KEY)||"null")}catch{}if(!d||d.workshopId!==c.workshopId||d.userId!==s.user.id){d={id:core.uuid(),workshopId:c.workshopId,userId:s.user.id};contextStorage.setItem(DEVICE_KEY,JSON.stringify(d));}
  // Device registration is deliberately an explicit RPC; no direct table writes from the browser.
  await api("/rest/v1/rpc/nexum_register_sync_device",{p_workshop_id:c.workshopId,p_device_id:d.id,p_device_label:c.deviceLabel||navigator.userAgent.slice(0,120)},s);return d;}

 function persistCollisionRemap(type,entityId,newId,newPayload){
  if(type==="ticket"){
   const rec=data.find(x=>x.syncId===entityId);if(!rec)return false;
   rec.ticketId=newId;rec.syncStatus="pending";
   for(const x of data){if(x!==rec&&x.ticketGarantiaOrigen===newId){}}
  }else if(type==="movement"){
   const rec=movements.find(x=>x.syncId===entityId);if(!rec)return false;
   rec.id=newId;rec.syncStatus="pending";
  }else return false;
  suppressSyncDiff=true;try{save()}finally{suppressSyncDiff=false;}
  return true;
 }
 function resolveLegacyIdCollision(op,q,result){
  const remote=result?.current_record;
  if(!remote?.entity_id)return null;
  const remotePayload=remote.payload||{};
  // The shared exchange-rate setting is one logical record. Rebind the stale local identity
  // to the canonical cloud identity, then retry the user's rate change against its current version.
  if(op.entityType==="settings"&&op.payload?.settingKey==="exchange_rate"&&remotePayload.settingKey==="exchange_rate"){
   const canonicalId=remote.entity_id,version=Number(remote.version||1);
   const local={...op.payload,syncId:canonicalId,remoteVersion:version,syncStatus:"pending",entityType:"settings"};
   contextStorage.setItem(SHARED_SETTINGS_KEY,JSON.stringify(local));
   q=q.map(x=>{
    if(x.entityType!=="settings"&&(x.legacyId!=="exchange_rate"))return x;
    if(x.entityType!=="settings"&&x.legacyId==="exchange_rate")return x;
    if(x.entityType==="settings"&&(x.entityId===op.entityId||x.legacyId==="exchange_rate")){
     return {...x,entityId:canonicalId,baseVersion:version,status:"pending",remoteConflict:null,
       operationId:x.operationId===op.operationId?core.uuid():x.operationId};
    }
    return x;
   });
   writeOutbox(q);
   return {q,retry:true};
  }
  // For a genuinely different ticket or ECN movement, keep both records and give the incoming
  // record a unique visible ID. Never merge their business data just because the old ID matches.
  if((op.entityType==="ticket"||op.entityType==="movement")&&(op.collisionResolutions||0)<3){
   const oldId=String(op.legacyId||op.payload?.ticketId||op.payload?.id||"REGISTRO");
   const newId=oldId.slice(0,175)+"-R"+crypto.randomUUID().slice(0,6).toUpperCase();
   const payload={...(op.payload||{})};
   if(op.entityType==="ticket")payload.ticketId=newId;else payload.id=newId;
   if(!persistCollisionRemap(op.entityType,op.entityId,newId,payload))return null;
   q=q.map(x=>{
    if(x.entityType!==op.entityType||x.entityId!==op.entityId)return x;
    const nextPayload=x.action==="upsert"&&x.payload&&typeof x.payload==="object"
      ? {...x.payload,[op.entityType==="ticket"?"ticketId":"id"]:newId}:x.payload;
    if(x.operationId===op.operationId){
     return {...core.makeOperation({entityType:x.entityType,record:{...payload,syncId:x.entityId},action:x.action,
       baseVersion:Number(x.baseVersion||0),payload:x.action==="delete"?null:nextPayload,legacyId:newId}),
       collisionResolutions:(x.collisionResolutions||0)+1};
    }
    return {...x,legacyId:newId,payload:nextPayload,status:x.status==="conflict"?"conflict":"pending",remoteConflict:null};
   });
   writeOutbox(q);
   return {q,retry:true,newId};
  }
  return null;
 }
 async function push(s,c,d){
  let q=readOutbox(),sent=0,conflicts=0,attempts=0;const blockedEntities=new Set();
  while(attempts++<500){
   const next=q.find(x=>x.status==="pending"&&!blockedEntities.has(x.entityType+":"+x.entityId));if(!next)break;
   const op={...next};q=core.markSending(q,op.operationId);writeOutbox(q);
   try{
    const result=await api("/rest/v1/rpc/nexum_apply_sync_operation",{p_operation_id:op.operationId,p_workshop_id:c.workshopId,p_device_id:d.id,p_entity_type:op.entityType,p_entity_id:op.entityId,p_action:op.action,p_base_version:op.baseVersion,p_payload:op.payload||{},p_legacy_id:op.legacyId||null},s);
    if(result.outcome==="legacy_id_collision"){
     const resolved=resolveLegacyIdCollision(op,q,result);
     if(resolved?.retry){q=resolved.q;continue;}
     conflicts++;blockedEntities.add(op.entityType+":"+op.entityId);
     q=q.map(x=>x.operationId===op.operationId?{...x,status:"conflict",remoteConflict:result.current_record||null,conflictType:"legacy_id"}:x);
     writeOutbox(q);continue;
    }
    if(result.outcome==="conflict"){
     conflicts++;blockedEntities.add(op.entityType+":"+op.entityId);
     q=q.map(x=>x.operationId===op.operationId?{...x,status:"conflict",remoteConflict:result.current_record||null}:x);
     writeOutbox(q);continue;
    }
    // V29: una respuesta inesperada es un conflicto recuperable de esta operación,
    // no una razón para abortar el resto de la sincronización.
    if(result?.outcome!=="applied"){
     conflicts++;blockedEntities.add(op.entityType+":"+op.entityId);
     const detail=result?.message||result?.error||result?.code||result?.outcome||"respuesta vacía o desconocida";
     q=q.map(x=>x.operationId===op.operationId?{...x,status:"conflict",conflictType:"unexpected_response",conflictDetail:String(detail),remoteConflict:result?.current_record||x.remoteConflict||null}:x);
     writeOutbox(q);
     console.warn("Respuesta de sincronización pendiente de revisión",op.entityType,op.legacyId||op.entityId,result);
     continue;
    }
    q=core.acknowledge(q,op.operationId);
    if(Number.isInteger(Number(result.version))){
     q=q.map(x=>x.entityType===op.entityType&&x.entityId===op.entityId&&x.status==="pending"?{...x,baseVersion:Number(result.version)}:x);
    }
    writeOutbox(q);markLocalSync(op.entityType,op.entityId,result.version);sent++;
   }catch(e){q=core.markRetryable(q,op.operationId,e.message);writeOutbox(q);throw e;}
  }
  return{sent,conflicts,queueRemaining:q.filter(x=>x.status==="pending").length};
 }
 function markLocalSync(type,id,version){const key=type==="ticket"?"taller_electronica_v5":type==="equipment"?"nexum_equipment_v1":type==="movement"?"taller_electronica_v5_movements":type==="settings"?SHARED_SETTINGS_KEY:null;if(type==="settings"){try{const r=JSON.parse(contextStorage.getItem(SHARED_SETTINGS_KEY)||"null");if(r?.syncId===id){r.remoteVersion=Number(version||r.remoteVersion||0);r.syncStatus="synced";contextStorage.setItem(SHARED_SETTINGS_KEY,JSON.stringify(r));}}catch(e){console.warn("No se pudo actualizar la versión de la tasa sincronizada",e)}return;}if(!key)return;try{const rows=JSON.parse(contextStorage.getItem(key)||"[]");let changed=false;for(const r of rows){if(r.syncId===id){r.remoteVersion=Number(version||r.remoteVersion||0);r.syncStatus="synced";changed=true;}}if(changed)contextStorage.setItem(key,JSON.stringify(rows));const memory=type==="ticket"?data:type==="equipment"?equipmentRecords:type==="movement"?movements:[];for(const r of memory){if(r.syncId===id){r.remoteVersion=Number(version||r.remoteVersion||0);r.syncStatus="synced";}}}catch(e){console.warn("No se pudo actualizar la versión local confirmada",e)}}
 async function pull(s,c){let cursor=Number(contextStorage.getItem(CURSOR_KEY)||0),received=0,applied=0,review=0;let inbox=[];try{inbox=JSON.parse(contextStorage.getItem("nexum_sync_inbox_v1")||"[]")}catch{}
  // Primero procesa cambios seguros guardados en sincronizaciones anteriores, aunque el cursor remoto ya haya avanzado.
  const pendingNow=()=>new Set(readOutbox().filter(o=>["pending","sending","conflict"].includes(o.status)).map(o=>o.entityType+":"+o.entityId));
  for(const ch of inbox.slice().sort((a,b)=>Number(a.cursor||0)-Number(b.cursor||0))){if(ch.needsReview===true)continue;const k=ch.entity_type+":"+ch.entity_id;if(pendingNow().has(k)){ch.needsReview=true;review++;continue;}const action=ch.action==="delete"||ch.record?.deleted_at?"delete":"upsert";try{applyRemoteSnapshot(ch.entity_type,ch.entity_id,action,ch.record?.payload,ch.version??ch.record?.version);inbox=inbox.filter(x=>String(x.cursor)!==String(ch.cursor));applied++;}catch(err){ch.needsReview=true;ch.applyError=String(err?.message||err);review++;console.warn("Cambio previamente recibido conservado para revisión",ch.entity_type,ch.entity_id,err);}}
  for(let page=0;page<20;page++){const r=await api("/rest/v1/rpc/nexum_pull_sync_changes",{p_workshop_id:c.workshopId,p_after_cursor:cursor,p_limit:100},s);const changes=Array.isArray(r.changes)?r.changes:[];if(!changes.length)break;
  // Aplicar cambios remotos automáticamente solo si la entidad no tiene operaciones locales pendientes. Si no puede aplicarse con seguridad, conservar en la bandeja.
  for(const ch of changes){received++;const pending=pendingNow();const k=ch.entity_type+":"+ch.entity_id;if(pending.has(k)){inbox.push({...ch,needsReview:true});review++;continue;}const action=ch.action==="delete"||ch.record?.deleted_at?"delete":"upsert";try{applyRemoteSnapshot(ch.entity_type,ch.entity_id,action,ch.record?.payload,ch.version??ch.record?.version);inbox=inbox.filter(x=>String(x.cursor)!==String(ch.cursor));applied++;}catch(err){inbox.push({...ch,needsReview:true,applyError:String(err?.message||err)});review++;console.warn("Cambio remoto conservado para revisión",ch.entity_type,ch.entity_id,err);}}
  cursor=Number(r.next_cursor||cursor);contextStorage.setItem(CURSOR_KEY,String(cursor));if(!r.has_more)break;
 }
 contextStorage.setItem("nexum_sync_inbox_v1",JSON.stringify(inbox.slice(-2000)));renderInbox();return {received,applied,review};}
 let syncRunPromise=null;
 async function run(options={}){
  const quiet=options?.quiet===true;
  if(syncRunPromise)return syncRunPromise;
  if(window.NexumSyncBusy)throw Error("Ya hay una sincronización en curso.");
  window.NexumSyncBusy=true;
  const btn=$("syncNowBtn"),restoreSyncButton=setButtonBusy(btn,"Sincronizando…");
  syncRunPromise=(async()=>{
   try{
    if(navigator.onLine===false)throw Error("No hay conexión. El taller sigue disponible localmente y las operaciones pendientes se conservaron.");
    await window.NexumAuthSession?.refresh?.();
    const s=session(),c=cfg();
    if(!s)throw Error("Inicia sesión primero.");
    if(!c?.workshopId||!/^[0-9a-f-]{36}$/i.test(c.workshopId))throw Error("Esta cuenta todavía no tiene un taller asignado o no se ha podido comprobar su membresía.");
    if(navigator.onLine===false)throw Error("No hay conexión. Las operaciones pendientes se conservaron.");
    status("Sincronizando…","Enviando cambios y recibiendo novedades.");
    const d=await ensureDevice(s,c);
    let sent=0,conflicts=0,received=0,applied=0,review=0,quietCycles=0,cycles=0;
    for(let cycle=0;cycle<4;cycle++){
     cycles++;const pushed=await push(s,c,d);sent+=pushed.sent;conflicts+=pushed.conflicts;
     const pulled=await pull(s,c);received+=pulled.received;applied+=pulled.applied;review+=pulled.review;
     if(conflicts>0||review>0)break;
     const quietCycle=pushed.sent===0&&pulled.received===0&&pulled.applied===0&&readOutbox().filter(x=>x.status==="pending").length===0;
     quietCycles=quietCycle?quietCycles+1:0;if(quietCycles>=2)break;
    }
    const remaining=readOutbox().filter(x=>x.status==="pending").length;
    const finalTitle=conflicts||review?"Revisión necesaria":remaining?"Cambios pendientes":"Sincronización completada";
    const summary=`Enviadas: ${sent}; conflictos: ${conflicts}; pendientes: ${remaining}; recibidos: ${received}; aplicados: ${applied}; por revisar: ${review}.`;
    status(finalTitle,summary);if(!quiet)alert(`${conflicts||review?"REVISIÓN NECESARIA":"SINCRONIZACIÓN COMPLETADA"}\n${summary}\nCiclos: ${cycles}`);
   }catch(e){status("Sincronización pendiente",e.message+" Los datos locales se conservaron.");if(!quiet)alert("No se completó la sincronización: "+e.message+"\n\nLos datos locales siguen guardados.");}
   finally{window.NexumSyncBusy=false;restoreSyncButton();render();syncRunPromise=null;window.dispatchEvent(new Event("nexum-sync-idle"));}
  })();
  return syncRunPromise;
 }
 const syncBtn=$("syncNowBtn");if(syncBtn)syncBtn.onclick=()=>{
  if(window.NexumOfflineLocalMode&&!session()){
   const goOnline=confirm("Estás trabajando en modo local.\n\nTus cambios locales se conservarán. Para sincronizar, debes pasar al modo online e iniciar sesión.\n\nAceptar: pasar al modo online.\nCancelar: seguir trabajando en modo local.");
   if(!goOnline)return;
   offlineLocalMode=false;window.NexumOfflineLocalMode=false;sessionStorage.removeItem(OFFLINE_LOCAL_MODE_KEY);paint();
   const loginField=$("cloudIdentifier");if(loginField)loginField.focus();
   return;
  }
  if(!session()){alert("Para sincronizar debes iniciar sesión y validar el taller asignado.");return;}
  run();
 };
 // V6.0.47beta: sincronización automática prudente. La consulta remota solo ejecuta pull;
 // las operaciones locales disparan una sincronización completa con espera corta para agrupar ediciones.
 const AUTO_PULL_INTERVAL=30000,AUTO_PUSH_DEBOUNCE=1400;
 let autoPullTimer=null,autoPushTimer=null,autoPullBusy=false,autoPushRequested=false;
 function autoSyncReady(){return !window.NexumOfflineLocalMode&&document.visibilityState!=="hidden"&&navigator.onLine!==false&&!!session()&&!!cfg()?.workshopId;}
 async function pollRemoteChanges(){
  if(!autoSyncReady()||window.NexumSyncBusy||autoPullBusy)return;
  const s=session(),c=cfg();if(!s||!c?.workshopId)return;
  autoPullBusy=true;window.NexumSyncBusy=true;
  try{
   await window.NexumAuthSession?.refresh?.();
   if(!autoSyncReady())return;
   const fresh=session();if(!fresh)return;
   const result=await pull(fresh,c);
   if(result.received||result.review){
    status(result.review?"Novedades recibidas · revisión pendiente":"Novedades recibidas",`Nuevos cambios: ${result.received}; aplicados: ${result.applied}; para revisar: ${result.review}. Los cambios dudosos no se sobrescribieron.`);
   }
  }catch(e){
   // Fallos temporales no bloquean la aplicación ni borran los datos locales.
   console.warn("Consulta automática de novedades pendiente:",e?.message||e);
  }finally{
   autoPullBusy=false;window.NexumSyncBusy=false;render();
   window.dispatchEvent(new Event("nexum-sync-idle"));
  }
 }
 function scheduleAutoPull(delay=0){
  if(autoPullTimer)clearTimeout(autoPullTimer);
  autoPullTimer=setTimeout(async()=>{
   autoPullTimer=null;
   if(autoSyncReady())await pollRemoteChanges();
   if(autoSyncReady())scheduleAutoPull(AUTO_PULL_INTERVAL);
  },delay);
 }
 function scheduleAutoPush(){
  // No iniciar ciclos de envío si la bandeja no contiene operaciones pendientes.
  if(!readOutbox().some(x=>x.status==="pending")){autoPushRequested=false;if(autoPushTimer)clearTimeout(autoPushTimer);autoPushTimer=null;return;}
  autoPushRequested=true;
  if(autoPushTimer)clearTimeout(autoPushTimer);
  if(!autoSyncReady())return;
  autoPushTimer=setTimeout(()=>{
   autoPushTimer=null;
   if(!autoSyncReady()||window.NexumSyncBusy)return; // El evento idle reintentará solo si aún hay pendientes.
   if(!readOutbox().some(x=>x.status==="pending")){autoPushRequested=false;return;}
   autoPushRequested=false;
   run({quiet:true}).catch(e=>console.warn("Envío automático pendiente:",e?.message||e));
  },AUTO_PUSH_DEBOUNCE);
 }
 window.addEventListener("nexum-sync-local-pending",scheduleAutoPush);
 window.addEventListener("online",()=>{scheduleAutoPull(0);scheduleAutoPush();});
 window.addEventListener("offline",()=>{if(autoPullTimer)clearTimeout(autoPullTimer);autoPullTimer=null;if(autoPushTimer)clearTimeout(autoPushTimer);autoPushTimer=null;});
 document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="hidden"){if(autoPullTimer)clearTimeout(autoPullTimer);autoPullTimer=null;}else{scheduleAutoPull(0);scheduleAutoPush();}});
 window.addEventListener("focus",()=>{refreshWorkshopAssignment(true);scheduleAutoPull(0);scheduleAutoPush();});
 window.addEventListener("nexum-sync-config-changed",()=>{render();scheduleAutoPull(0);scheduleAutoPush();});
 window.addEventListener("nexum-sync-auth-changed",()=>{refreshWorkshopAssignment(true);scheduleAutoPull(0);scheduleAutoPush();});
 window.addEventListener("nexum-sync-idle",()=>{if(assignmentError)refreshWorkshopAssignment(true);if(autoSyncReady()){scheduleAutoPull(AUTO_PULL_INTERVAL);if(autoPushRequested)scheduleAutoPush();}});
 window.addEventListener("storage",e=>{if([SESSION_KEY,CFG_KEY,OUTBOX].includes(e.key)){render();if(e.key===SESSION_KEY)refreshWorkshopAssignment(true);if(e.key===OUTBOX)scheduleAutoPush();}});
 render();refreshWorkshopAssignment(true);scheduleAutoPull(0);scheduleAutoPush();
})();

/* V6.0-dev-v41 — ojo clásico dentro del campo, con SVG abierto/cerrado y sin botón lateral. */
(function initPasswordVisibility(){
 const eyeOpen='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>';
 const eyeClosed='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 3 18 18M10.6 5.2A10.8 10.8 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.1 3.8M6.2 6.2C3.5 8.1 2 12 2 12s3.6 7 10 7c1.5 0 2.8-.4 4-.9"/></svg>';
 document.addEventListener("focusin",e=>{
  const input=e.target;
  if(!(input instanceof HTMLInputElement)||input.type!=="password"||input.dataset.visibilityReady)return;
  input.dataset.visibilityReady="1";
  const wrap=document.createElement("span");wrap.className="password-field-wrap";
  input.parentNode.insertBefore(wrap,input);wrap.appendChild(input);
  const btn=document.createElement("button");btn.type="button";btn.className="password-visibility-toggle";
  btn.setAttribute("aria-label","Mostrar contraseña");btn.setAttribute("aria-pressed","false");btn.innerHTML=eyeClosed;
  btn.addEventListener("click",()=>{const show=input.type==="password";input.type=show?"text":"password";btn.setAttribute("aria-label",show?"Ocultar contraseña":"Mostrar contraseña");btn.setAttribute("aria-pressed",String(show));btn.innerHTML=show?eyeOpen:eyeClosed;input.focus();});
  wrap.appendChild(btn);
 });
})();

/* V6.0-dev-v27 — acceso protegido, persistencia opcional y recuperación por usuario/correo. */
(function initCloudAccountLogin(){
 const URL="https://ywcrowviufbioeqixwrq.supabase.co",PUBLIC_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inl3Y3Jvd3ZpdWZiaW9lcWl4d3JxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTEyNjIwMzAsImV4cCI6MjEwNjgzODAzMH0.Mh9BHpigCVQ8Q624_M1o495A5JwTRL0M7q7yF5g5RQE",RECOVERY_API_KEY="sb_publishable_7YgYWeWv9XxpXP54gLBLRA_j_Nc-dih";
 const K="nexum_v6_auth_session",$=id=>document.getElementById(id),form=$("cloudLoginForm"),id=$("cloudIdentifier"),pw=$("cloudPassword"),login=$("cloudLoginBtn"),logout=$("cloudLogoutBtn"),state=$("cloudAccountState"),msg=$("cloudLoginMessage"),remember=$("cloudRememberLogin"),gate=$("loginGate"),gateContent=$("loginGateContent"),account=$("cloudAccountCard"),recovery=$("cloudRecoveryPanel"),recoverForm=$("cloudRecoveryForm"),recoverId=$("cloudRecoveryIdentifier"),recoverMsg=$("cloudRecoveryMessage"),recoverBtn=$("cloudRecoverySubmitBtn"),recoverBack=$("cloudRecoveryBack"),reset=$("cloudPasswordResetPanel"),resetBtn=$("cloudPasswordResetBtn"),switchBtn=$("accountSwitchBtn"),logoutTop=$("accountLogoutBtn");
 if(!form||!gate||!account)return;
 const valid=s=>!!(s?.access_token&&s?.refresh_token&&s?.user),readFrom=store=>{try{const s=JSON.parse(store.getItem(K)||"null");return valid(s)?s:null}catch{return null}},get=()=>readFrom(sessionStorage)||readFrom(localStorage);
 const emit=()=>{window.dispatchEvent(new Event("nexum-auth-session-changed"));window.dispatchEvent(new Event("nexum-sync-auth-changed"));},save=(s,keep=!!remember?.checked)=>{contextStorage.removeItem(K);sessionStorage.removeItem(K);(keep?localStorage:sessionStorage).setItem(K,JSON.stringify(s));emit();},clear=()=>{contextStorage.removeItem(K);sessionStorage.removeItem(K);emit();};
 window.NexumAuthSession={get,save,clear};emit();if(contextStorage.getItem(K)&&remember)remember.checked=true;gateContent.appendChild(account);
// V6.0.48beta: acceso local explícito sin sesión, solo para el taller ya configurado en este dispositivo.
// No crea credenciales ni permisos: las operaciones de servidor siguen exigiendo autenticación y autorización remotas.
const OFFLINE_LOCAL_MODE_KEY="nexum_offline_local_mode_v1";
const LAST_LOCAL_USER_KEY="nexum_last_local_user_v1";
const hasConfiguredLocalWorkshop=()=>{try{return !!JSON.parse(contextStorage.getItem("nexum_sync_config_v1")||"null")?.workshopId}catch{return false}};
const rememberedLocalUser=()=>{try{return localStorage.getItem(LAST_LOCAL_USER_KEY)||"Usuario no identificado"}catch{return "Usuario no identificado"}};
const localWorkshopLabel=()=>{try{const c=JSON.parse(contextStorage.getItem("nexum_sync_config_v1")||"null");return String(c?.workshopName||c?.name||"Taller configurado")}catch{return "Taller configurado"}};
let offlineLocalMode=!get()&&sessionStorage.getItem(OFFLINE_LOCAL_MODE_KEY)==="1"&&hasConfiguredLocalWorkshop();
window.NexumOfflineLocalMode=offlineLocalMode;
const localModeButton=document.createElement("button");
localModeButton.type="button";localModeButton.className="secondary";localModeButton.id="enterOfflineLocalModeBtn";
localModeButton.textContent="Entrar al taller en modo local";
localModeButton.hidden=true;
localModeButton.addEventListener("click",()=>{
 if(!hasConfiguredLocalWorkshop()){msg.textContent="No hay un taller configurado previamente en este dispositivo.";return;}
 offlineLocalMode=true;window.NexumOfflineLocalMode=true;sessionStorage.setItem(OFFLINE_LOCAL_MODE_KEY,"1");paint();
 msg.textContent="Modo local activado. Los cambios permanecen en este dispositivo; pulsa Sincronizar e inicia sesión para pasar al modo online.";
});
gateContent.appendChild(localModeButton);
 const recoveryParams=()=>{const hash=new URLSearchParams(location.hash.slice(1)),query=new URLSearchParams(location.search);return{hash,query,token:hash.get("access_token")||query.get("access_token"),type:hash.get("type")||query.get("type"),marked:query.has("reset_password")};},recoveryLink=()=>{const p=recoveryParams();return!!p.token&&(p.type==="recovery"||p.marked);},status=(label,detail)=>{const a=$("syncStatusLabel"),b=$("syncStatusDetailTitle"),c=document.querySelector("#syncStatusPanel p:nth-of-type(2)");if(a)a.textContent=label;if(b)b.textContent=label;if(c)c.textContent=detail;},showGate=on=>{document.body.classList.toggle("auth-locked",on);gate.classList.toggle("hidden",!on);if(switchBtn)switchBtn.classList.toggle("hidden",on);if(logoutTop)logoutTop.classList.toggle("hidden",on);};
 let profileUsername="",profileUsernameUserId="",profileUsernameAttemptedUserId="",profileUsernamePromise=null;
 async function loadProfileUsername(s){
  const uid=s?.user?.id;
  if(!uid||profileUsernameUserId===uid||profileUsernameAttemptedUserId===uid||profileUsernamePromise)return;
  profileUsernameAttemptedUserId=uid;
  profileUsernamePromise=(async()=>{
   try{
    const response=await fetch(URL+"/functions/v1/login-with-username",{method:"POST",headers:{"Content-Type":"application/json","apikey":PUBLIC_KEY,"Authorization":"Bearer "+s.access_token},body:JSON.stringify({action:"profile_username"})});
    if(!response.ok)throw Error("No se pudo consultar el usuario del perfil.");
    const result=await response.json(),username=String(result?.username||"").trim();
    if(get()?.user?.id!==uid)return;
    if(username){profileUsername=username;profileUsernameUserId=uid;}
   }catch{/* La etiqueta usa un respaldo local si el perfil no está disponible. */}
   finally{profileUsernamePromise=null;if(get())paint();}
  })();
  return profileUsernamePromise;
 }
 const paint=()=>{const recoveryMode=recoveryLink(),s=recoveryMode?null:get();document.body.classList.toggle("auth-recovery",recoveryMode);if(s){offlineLocalMode=false;window.NexumOfflineLocalMode=false;sessionStorage.removeItem(OFFLINE_LOCAL_MODE_KEY);}window.NexumOfflineLocalMode=offlineLocalMode&&!s;localModeButton.hidden=!!s||recoveryMode||!hasConfiguredLocalWorkshop();showGate(!s&&!offlineLocalMode);document.body.classList.toggle("offline-local-mode",offlineLocalMode&&!s);const identityBox=$("accountIdentityStatus"),identity=$("accountIdentityLabel"),network=$("accountNetworkLabel");if(identityBox)identityBox.classList.toggle("hidden",!s&&!offlineLocalMode);if(identity){const entered=String(s?.login_username||""),dbUsername=s&&profileUsernameUserId===s.user.id?profileUsername:"";identity.textContent=s?(dbUsername||(entered&&!entered.includes("@")?entered:(s.user.email?.split("@")[0]||"Usuario"))):(offlineLocalMode?"LOCAL · "+rememberedLocalUser()+" · "+localWorkshopLabel():"");if(s&&profileUsernameUserId!==s.user.id)loadProfileUsername(s);}if(network){const online=navigator.onLine!==false;const authState=!online?"offline":s?"ok":"error";network.dataset.authState=authState;network.setAttribute("aria-label",authState==="offline"?"Sin conexión de red":authState==="ok"?"Sesión activa":"Problema de sesión");}if(recoveryMode){account.classList.add("hidden");reset?.classList.remove("hidden");recovery?.classList.add("hidden");}else{account.classList.remove("hidden");reset?.classList.add("hidden");}if(s){const sessionUsername=profileUsernameUserId===s.user.id?profileUsername:(String(s.login_username||"").includes("@")?(s.user.email||s.user.id):String(s.login_username||s.user.email||s.user.id));state.textContent="Sesión iniciada: "+sessionUsername+".";login.classList.add("hidden");logout.classList.remove("hidden");id.disabled=true;pw.disabled=true;let c=null;try{c=JSON.parse(contextStorage.getItem("nexum_sync_config_v1")||"null")}catch{}status(c?.workshopId?"Sesión iniciada · taller configurado":"Sesión iniciada · taller pendiente",c?.workshopId?"Taller configurado; el dispositivo se verifica al sincronizar.":"Falta configurar el ID del taller.");}else{state.textContent=offlineLocalMode?"Modo local activo. Los datos y cambios permanecen en este dispositivo.":"Inicia sesión para acceder al taller.";login.classList.remove("hidden");logout.classList.add("hidden");id.disabled=false;pw.disabled=false;status(offlineLocalMode?"Modo local sin sesión":"Sesión no iniciada",offlineLocalMode?"No se sincroniza ni se autorizan operaciones de servidor hasta iniciar sesión con conexión.":"El contenido del taller está oculto hasta confirmar la sesión.");}};
 let refreshing=null,forcePasswordChange=false;
 const forceChange=()=>{if(forcePasswordChange)return;forcePasswordChange=true;login.classList.add("hidden");logout.classList.add("hidden");const box=document.createElement("div");box.id="forcedPasswordChange";box.innerHTML='<p><strong>Primer acceso: cambia tu contraseña</strong></p><label>Nueva contraseña (mínimo 8 caracteres)<input id="cloudNewPassword" type="password" autocomplete="new-password" minlength="8" maxlength="128" required></label><label>Confirmar nueva contraseña<input id="cloudNewPasswordConfirm" type="password" autocomplete="new-password" minlength="8" maxlength="128" required></label><button class="primary" id="cloudChangePasswordBtn" type="button">Cambiar contraseña</button>';form.appendChild(box);msg.textContent="La contraseña temporal no permite entrar al taller.";box.querySelector("#cloudChangePasswordBtn").onclick=async()=>{const a=$("cloudNewPassword").value,b=$("cloudNewPasswordConfirm").value,btn=$("cloudChangePasswordBtn");if(a.length<8||a!==b||a===pw.value){msg.textContent="Usa al menos 8 caracteres, confirma y no repitas la temporal.";return;}btn.disabled=true;try{const r=await fetch(URL+"/functions/v1/change-initial-password",{method:"POST",headers:{"Content-Type":"application/json","apikey":PUBLIC_KEY},body:JSON.stringify({identifier:id.value.trim(),current_password:pw.value,new_password:a})}),o=await r.json().catch(()=>({}));if(!r.ok||!o.ok)throw Error(o.error||"No se pudo cambiar la contraseña.");box.remove();forcePasswordChange=false;pw.value="";msg.textContent="Contraseña cambiada. Inicia sesión con la nueva contraseña.";login.classList.remove("hidden");}catch(e){msg.textContent=e.message||"No se pudo cambiar la contraseña.";}finally{btn.disabled=false;}};};
 async function refresh(){if(refreshing)return refreshing;const work=async()=>{const s=get();if(!s)return false;if(s.expires_at&&s.expires_at>Math.floor(Date.now()/1000)+120)return true;if(navigator.onLine===false)return false;try{const r=await fetch(URL+"/auth/v1/token?grant_type=refresh_token",{method:"POST",headers:{"Content-Type":"application/json","apikey":PUBLIC_KEY},body:JSON.stringify({refresh_token:s.refresh_token})}),o=await r.json().catch(()=>({}));if(r.ok&&o.access_token&&o.refresh_token&&o.user){save({access_token:o.access_token,refresh_token:o.refresh_token,expires_at:o.expires_at||(Math.floor(Date.now()/1000)+(o.expires_in||3600)),user:o.user,login_username:s.login_username||"",saved_at:Date.now()},!!contextStorage.getItem(K));paint();return true;}if(r.status===400||r.status===401){clear();paint();msg.textContent="La sesión caducó o fue revocada. Inicia sesión de nuevo.";}return false;}catch{return false;}};refreshing=(async()=>{try{return navigator.locks?.request?await navigator.locks.request("nexum-auth-refresh",{mode:"exclusive"},work):await work();}finally{refreshing=null;}})();return refreshing;}
 /* V6.0-dev-v47: renovar el JWT antes de caducar; sin red se conserva la sesión local y el trabajo offline. */
 /* V6.0-dev-v48: la cabecera muestra usuario y conectividad del navegador, separado del estado de sincronización. */
 /* V6.0-dev-v49: la cabecera compacta representa autenticación y sincronización mediante iconos y estados de color. */
 /* V6.0-dev-v50: sincronización e instalación usan una fila secundaria para reservar espacio al usuario y al cierre de sesión. */
 window.NexumAuthSession.refresh=refresh;
 window.setInterval(()=>{if(!document.hidden&&navigator.onLine!==false&&get())refresh().then(paint);},60000);
 window.addEventListener("online",()=>{if(get())refresh().then(paint);else paint();});
 window.addEventListener("offline",paint);
 form.addEventListener("submit",async e=>{e.preventDefault();const identifier=id.value.trim(),password=pw.value;if(!identifier||!password)return;login.disabled=true;msg.textContent="Comprobando credenciales…";try{const r=await fetch(URL+"/functions/v1/login-with-username",{method:"POST",headers:{"Content-Type":"application/json","apikey":PUBLIC_KEY},body:JSON.stringify({identifier,password})}),o=await r.json().catch(()=>({}));if(r.status===428&&o.needs_password_change){forceChange();throw Error(o.error||"Debes cambiar la contraseña temporal.");}if(!r.ok||!o.access_token||!o.refresh_token||!o.user)throw Error(o.error||"Credenciales incorrectas o cuenta no verificada.");save({access_token:o.access_token,refresh_token:o.refresh_token,expires_at:o.expires_at||(Math.floor(Date.now()/1000)+(o.expires_in||3600)),user:o.user,login_username:identifier,saved_at:Date.now()},!!remember?.checked);try{localStorage.setItem(LAST_LOCAL_USER_KEY,String(o.username||identifier).trim())}catch{};offlineLocalMode=false;window.NexumOfflineLocalMode=false;sessionStorage.removeItem(OFFLINE_LOCAL_MODE_KEY);pw.value="";msg.textContent="Sesión iniciada correctamente. Actualizando el taller…";paint();/* V6.0-dev-v46: recarga completa tras login para reconstruir cola, menús y permisos con la sesión confirmada. */window.setTimeout(()=>window.location.reload(),250);}catch(e){msg.textContent=e instanceof TypeError?"No se pudo contactar el servicio. Comprueba la conexión.":e.message||"No se pudo iniciar sesión.";}finally{login.disabled=false;}});
 const doLogout=async()=>{const s=get();offlineLocalMode=false;window.NexumOfflineLocalMode=false;sessionStorage.removeItem(OFFLINE_LOCAL_MODE_KEY);clear();paint();id.disabled=false;pw.disabled=false;pw.value="";if(s&&navigator.onLine!==false)try{await fetch(URL+"/auth/v1/logout",{method:"POST",headers:{"apikey":PUBLIC_KEY,"Authorization":"Bearer "+s.access_token}})}catch{}msg.textContent="Sesión cerrada. Los datos locales del taller se conservaron.";};logout?.addEventListener("click",doLogout);switchBtn?.addEventListener("click",doLogout);logoutTop?.addEventListener("click",doLogout);
 $("cloudRecoveryOpenBtn")?.addEventListener("click",()=>{recovery.classList.remove("hidden");recoverId.value=id.value.trim();recoverMsg.textContent="";});recoverBack?.addEventListener("click",()=>recovery.classList.add("hidden"));
 recoverForm?.addEventListener("submit",async e=>{e.preventDefault();const identifier=recoverId.value.trim();if(!identifier)return;recoverBtn.disabled=true;recoverMsg.textContent="Solicitando recuperación…";try{const r=await fetch(URL+"/functions/v1/login-with-username",{method:"POST",headers:{"Content-Type":"application/json","apikey":RECOVERY_API_KEY},body:JSON.stringify({action:"recover",identifier,redirectTo:location.origin+location.pathname+"?reset_password=1"})}),o=await r.json().catch(()=>({}));if(!r.ok||!o.ok)throw Error(o.error||"No se pudo solicitar la recuperación.");recoverMsg.textContent=o.message||"Si la cuenta existe y está activa, recibirás un enlace en el correo asociado.";}catch(e){recoverMsg.textContent=e.message||"No se pudo solicitar la recuperación.";}finally{recoverBtn.disabled=false;}});
 resetBtn?.addEventListener("click",async()=>{const a=$("cloudResetPassword").value,b=$("cloudResetPasswordConfirm").value,token=recoveryParams().token;if(a.length<8||a!==b){$("cloudPasswordResetMessage").textContent="Las contraseñas deben coincidir y tener al menos 8 caracteres.";return;}if(!token){$("cloudPasswordResetMessage").textContent="El enlace no es válido o ha caducado. Solicita otro.";return;}resetBtn.disabled=true;try{const r=await fetch(URL+"/auth/v1/user",{method:"PUT",headers:{"apikey":RECOVERY_API_KEY,"Authorization":"Bearer "+token,"Content-Type":"application/json"},body:JSON.stringify({password:a})});const o=await r.json().catch(()=>({}));if(!r.ok)throw Error(o.msg||o.message||o.error_description||o.error||("Error de Supabase ("+r.status+")."));clear();history.replaceState(null,"",location.pathname+location.search);$("cloudPasswordResetMessage").textContent="Contraseña actualizada. Ya puedes iniciar sesión.";reset.classList.add("hidden");account.classList.remove("hidden");paint();}catch(e){$("cloudPasswordResetMessage").textContent=e.message||"No se pudo actualizar la contraseña.";}finally{resetBtn.disabled=false;}});
 window.addEventListener("storage",e=>{if(e.key===K){paint();if(get())refresh().then(paint);}});window.addEventListener("online",()=>{if(offlineLocalMode&&!get()){const goOnline=window.confirm("Hay conexión a internet. ¿Deseas pasar al modo online?\n\nAceptar: iniciar sesión para continuar online.\nCancelar: seguir trabajando en modo local, sin sincronización.");if(goOnline){offlineLocalMode=false;window.NexumOfflineLocalMode=false;sessionStorage.removeItem(OFFLINE_LOCAL_MODE_KEY);paint();}else{window.NexumOfflineLocalMode=true;paint();}}else paint();});window.addEventListener("offline",paint);window.addEventListener("focus",()=>refresh().then(paint));document.addEventListener("visibilitychange",()=>{if(!document.hidden)refresh().then(paint);});paint();refresh().then(paint);
})();/* V6.0-dev-v14 — consola administrativa muestra UUID y permite vincular este dispositivo al taller activo. */
(function initGlobalAdminConsole(){
 const URL="https://ywcrowviufbioeqixwrq.supabase.co";
 const KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inl3Y3Jvd3ZpdWZiaW9lcWl4d3JxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTEyNjIwMzAsImV4cCI6MjEwNjgzODAzMH0.Mh9BHpigCVQ8Q624_M1o495A5JwTRL0M7q7yF5g5RQE";
 const SESSION_KEY="nexum_v6_auth_session";
 const $=id=>document.getElementById(id);
 const check=$("globalAdminCheckBtn"),panel=$("globalAdminPanel"),status=$("globalAdminStatus");
 if(!check||!panel||!status)return;
 let dashboard=null;
 const session=()=>window.NexumAuthSession?.get()||(()=>{try{return JSON.parse(contextStorage.getItem(SESSION_KEY)||"null")}catch{return null}})();
 const setStatus=(message,isError=false)=>{status.textContent=message;status.style.color=isError?"var(--danger, #b42318)":"";};
 async function api(action,extra={}){
  const s=session();if(!s?.access_token)throw new Error("Inicia sesión con una cuenta autorizada.");
  const res=await fetch(URL+"/functions/v1/nexum-global-admin",{method:"POST",headers:{"Content-Type":"application/json","apikey":KEY,"Authorization":"Bearer "+s.access_token},body:JSON.stringify({action,...extra})});
  const body=await res.json().catch(()=>({}));
  if(!res.ok||body.ok!==true){const code=body.error||("http_"+res.status);const detail=body.message?`${body.reason?body.reason+": ":""}${body.message}`:"";const messages={global_admin_required:"Esta cuenta no tiene permisos de administración global.",account_not_authorized:"La cuenta está inactiva o tiene pendiente el cambio inicial de contraseña.",invalid_session:"La sesión expiró. Inicia sesión de nuevo.",authentication_required:"Inicia sesión para comprobar los permisos.",admin_service_unavailable:"El servicio administrativo no está disponible todavía.",workshop_create_failed_schema_or_validation:"No se pudo crear el taller. Revisa los datos y el esquema del servidor.",workshop_membership_create_failed_rolled_back:"No se pudo activar la membresía del administrador; el alta del taller se revirtió.",workshop_create_rolled_back_audit_failure:"No se pudo registrar la auditoría; el alta del taller se revirtió."};throw new Error((messages[code]||code)+(detail?" — "+detail:""));}
  return body.data;
 }
 function formMessage(formId,message,isError=false){const form=$(formId);if(!form)return;let p=form.querySelector("[data-action-message]");if(!p){p=element("p","","field-help");p.dataset.actionMessage="";p.setAttribute("role","status");form.appendChild(p);}p.textContent=message;p.style.color=isError?"var(--danger, #b42318)":"";}
 function inlineActionMessage(button,message,isError=false){let p=button.parentElement?.querySelector(":scope > [data-action-message]");if(!p){p=element("p","","field-help");p.dataset.actionMessage="";p.setAttribute("role","status");button.parentElement?.appendChild(p);}p.textContent=message;p.style.color=isError?"var(--danger, #b42318)":"";}function inlineActionError(button,message){inlineActionMessage(button,message,true);}
 function element(tag,content,className){const n=document.createElement(tag);if(content!==undefined)n.textContent=String(content);if(className)n.className=className;return n;}
 function actionButton(label,handler,secondary=true){const b=element("button",label,secondary?"secondary":"primary");b.type="button";b.addEventListener("click",event=>{if(b.disabled)return;const result=handler(event);if(result&&typeof result.then==="function"){const restore=setButtonBusy(b,"Procesando…");Promise.resolve(result).finally(restore);}});return b;}
 function renderWorkshops(rows){const host=$("globalAdminWorkshops");host.replaceChildren();const select=$("globalAdminMembershipWorkshop");select.replaceChildren(new Option("Seleccionar taller",""));for(const w of rows){const line=element("div",`${w.name} · ${w.is_active?"Activo":"Inactivo"}`,"field-help");line.appendChild(actionButton(w.is_active?"Desactivar":"Activar",async()=>{if(w.is_active&&!confirm("¿Desactivar este taller? Se bloqueará la sincronización de sus miembros."))return;try{await api("set_workshop_status",{workshop_id:w.id,is_active:!w.is_active});await refreshDashboard();inlineActionMessage(line,"Estado del taller actualizado.");}catch(e){inlineActionError(line,e.message);}}));host.appendChild(line);const idLine=element("div",`ID del taller: ${w.id}`,"field-help");idLine.style.overflowWrap="anywhere";host.appendChild(idLine);if(w.is_active){host.appendChild(actionButton("Usar en este dispositivo",()=>{if(window.NexumSyncBusy){setStatus("Espera a que termine la sincronización antes de cambiar de taller.",true);return;}let old={};try{old=JSON.parse(contextStorage.getItem("nexum_sync_config_v1")||"{}")||{}}catch{}contextStorage.setItem("nexum_sync_config_v1",JSON.stringify({workshopId:w.id,workshopName:w.name,deviceLabel:old.deviceLabel||((navigator.userAgent.includes("Mobi"))?"Teléfono NEXUM":"Dispositivo NEXUM"),userId:session()?.user?.id||""}));window.dispatchEvent(new Event("nexum-sync-config-changed"));setStatus(`Este dispositivo quedó vinculado a ${w.name}. Pulsa «Sincronizar ahora» para probar la conexión.`);},false));select.add(new Option(w.name,w.id));}}}
 function renderUsers(rows){const host=$("globalAdminUsers");host.replaceChildren();const select=$("globalAdminMembershipUser"),adminSelect=$("globalAdminTargetAdmin");select.replaceChildren(new Option("Seleccionar usuario",""));adminSelect.replaceChildren(new Option("Seleccionar usuario",""));const s=session();for(const u of rows){const line=element("div",`${u.username} · ${u.display_name||"Sin nombre"} · ${u.is_active?"Activo":"Inactivo"}${u.force_password_change?" · Cambio de contraseña pendiente":""}`,"field-help");if(u.id!==s?.user?.id){line.appendChild(actionButton(u.is_active?"Desactivar":"Activar",async()=>{if(u.is_active&&!confirm("¿Desactivar esta cuenta? No podrá acceder al taller."))return;try{await api("set_user_status",{user_id:u.id,is_active:!u.is_active});await refreshDashboard();inlineActionMessage(line,"Estado del usuario actualizado.");}catch(e){inlineActionError(line,e.message);}}));line.appendChild(actionButton("Eliminar usuario",async()=>{const typed=prompt(`Eliminar definitivamente la cuenta «${u.username}»? Esta acción no se puede deshacer. Escribe ELIMINAR para confirmar.`);if(typed!=="ELIMINAR")return;try{await api("delete_user",{user_id:u.id,confirmation:"ELIMINAR"});await refreshDashboard();inlineActionMessage(line,`Usuario ${u.username} eliminado.`);}catch(e){inlineActionError(line,e.message);}},false));}host.appendChild(line);if(u.is_active){const label=`${u.username} — ${u.display_name||u.email_snapshot||u.id}`;select.add(new Option(label,u.id));if(!u.force_password_change)adminSelect.add(new Option(label,u.id));}}}
 function renderGlobalAdmins(rows){const host=$("globalAdminAdmins");host.replaceChildren();for(const a of rows||[]){const p=a.profile||{};const line=element("div",`${p.username||a.user_id} · ${p.display_name||p.email_snapshot||""} · ${a.is_active?"Administrador activo":"Revocado"}`,"field-help");if(a.user_id!==session()?.user?.id&&a.is_active)line.appendChild(actionButton("Revocar acceso global",async()=>{if(!confirm("¿Revocar los permisos de administración global de esta cuenta?"))return;try{await api("set_global_admin_status",{user_id:a.user_id,is_active:false,note:$("globalAdminAdminNote").value.trim()});await refreshDashboard();inlineActionMessage(line,"Acceso de administrador global revocado.");}catch(e){inlineActionError(line,e.message);}}));host.appendChild(line);}}
 function renderMemberships(rows){const host=$("globalAdminMemberships");host.replaceChildren();const users=new Map((dashboard?.users||[]).map(u=>[u.id,u]));const workshops=new Map((dashboard?.workshops||[]).map(w=>[w.id,w]));for(const m of rows||[]){const u=users.get(m.user_id),w=workshops.get(m.workshop_id);const line=element("div",`${u?.username||m.user_id} → ${w?.name||m.workshop_id} · ${m.is_active?"Activa":"Inactiva"}`,"field-help");line.appendChild(actionButton(m.is_active?"Desactivar membresía":"Activar membresía",async()=>{if(m.is_active&&!confirm("¿Desactivar esta membresía? El usuario perderá acceso de sincronización a este taller."))return;try{await api("set_membership",{user_id:m.user_id,workshop_id:m.workshop_id,is_active:!m.is_active});await refreshDashboard();inlineActionMessage(line,"Membresía actualizada.");}catch(e){inlineActionError(line,e.message);}}));host.appendChild(line);}}
 function renderAudit(rows){const host=$("globalAdminAudit");host.textContent=(rows||[]).map(x=>`${x.created_at} | ${x.action} | ${x.target_type}:${x.target_id||"—"} | actor=${x.actor_user_id||"—"}`).join("\n")||"Sin eventos de auditoría todavía.";}
 function renderDashboard(d){dashboard=d;renderWorkshops(d.workshops||[]);renderUsers(d.users||[]);renderGlobalAdmins(d.global_admins||[]);renderMemberships(d.memberships||[]);renderAudit(d.recent_audit||[]);panel.classList.remove("hidden");}
 async function refreshDashboard(message){const d=await api("dashboard");renderDashboard(d);if(message)setStatus(message);}
 check.addEventListener("click",async()=>{if(check.disabled)return;const restore=setButtonBusy(check,"Verificando…");panel.classList.add("hidden");setStatus("Verificando permisos con el servidor…");try{await refreshDashboard("Acceso administrativo confirmado por el servidor.");}catch(e){panel.classList.add("hidden");setStatus(e.message,true);}finally{restore();}});
  // V6.0.44beta: no abrir Desarrolladores hasta que el servidor confirme el rol global.
  window.NexumGlobalAdminGate=async()=>{panel.classList.add("hidden");setStatus("Comprobando autorización para abrir Desarrolladores…");try{await refreshDashboard("Acceso administrativo confirmado por el servidor.");return true;}catch(e){dashboard=null;panel.classList.add("hidden");setStatus(e.message,true);alert("Acceso denegado a Desarrolladores. "+(e.message||"Se requiere una cuenta de administrador global activa."));return false;}};
 $("globalAdminCreateWorkshopForm")?.addEventListener("submit",async e=>{e.preventDefault();const name=$("globalAdminWorkshopName").value.trim();if(!name)return;const submit=e.submitter||$("globalAdminCreateWorkshopForm").querySelector('button[type="submit"]'),restore=setButtonBusy(submit,"Creando taller…");try{await api("create_workshop",{name});$("globalAdminCreateWorkshopForm").reset();await refreshDashboard();formMessage("globalAdminCreateWorkshopForm","Taller creado.");}catch(err){formMessage("globalAdminCreateWorkshopForm",err.message,true);}finally{restore();}});
 $("globalAdminCreateUserForm")?.addEventListener("submit",async e=>{e.preventDefault();const password=$("globalAdminTemporaryPassword").value,confirmation=$("globalAdminTemporaryPasswordConfirm").value;if(password.length<8||password.length>128){formMessage("globalAdminCreateUserForm","La contraseña temporal debe tener entre 8 y 128 caracteres.",true);return;}if(password!==confirmation){formMessage("globalAdminCreateUserForm","Las contraseñas temporales no coinciden.",true);$("globalAdminTemporaryPasswordConfirm").focus();return;}const fields={username:$("globalAdminUsername").value.trim().toLowerCase(),display_name:$("globalAdminDisplayName").value.trim(),email:$("globalAdminEmail").value.trim().toLowerCase(),temporary_password:password},submit=e.submitter||$("globalAdminCreateUserForm").querySelector('button[type="submit"]'),restore=setButtonBusy(submit,"Creando usuario…");try{await api("create_user",fields);$("globalAdminCreateUserForm").reset();await refreshDashboard();formMessage("globalAdminCreateUserForm","Usuario creado. Entrega la contraseña temporal por un canal privado y exige su cambio en el primer acceso.");}catch(err){formMessage("globalAdminCreateUserForm",err.message,true);}finally{$("globalAdminTemporaryPassword").value="";$("globalAdminTemporaryPasswordConfirm").value="";restore();}});
 $("globalAdminMembershipForm")?.addEventListener("submit",async e=>{e.preventDefault();const user_id=$("globalAdminMembershipUser").value,workshop_id=$("globalAdminMembershipWorkshop").value;if(!user_id||!workshop_id)return;const submit=e.submitter||$("globalAdminMembershipForm").querySelector('button[type="submit"]'),restore=setButtonBusy(submit,"Actualizando…");try{await api("set_membership",{user_id,workshop_id,is_active:true});await refreshDashboard();formMessage("globalAdminMembershipForm","Membresía activada.");}catch(err){formMessage("globalAdminMembershipForm",err.message,true);}finally{restore();}});
 $("globalAdminManageAdminsForm")?.addEventListener("submit",async e=>{e.preventDefault();const user_id=$("globalAdminTargetAdmin").value,note=$("globalAdminAdminNote").value.trim();if(!user_id)return;const submit=e.submitter||$("globalAdminManageAdminsForm").querySelector('button[type="submit"]'),restore=setButtonBusy(submit,"Actualizando acceso…");try{await api("set_global_admin_status",{user_id,is_active:true,note});await refreshDashboard();formMessage("globalAdminManageAdminsForm","Acceso de administrador global otorgado.");}catch(err){formMessage("globalAdminManageAdminsForm",err.message,true);}finally{restore();}});
 window.addEventListener("storage",e=>{if(e.key===SESSION_KEY){panel.classList.add("hidden");dashboard=null;setStatus("La sesión cambió. Comprueba de nuevo el acceso administrativo.");}});
})();

/* V6.0-dev-v51: versión visual bajo el logotipo; sin cambios en autenticación o sincronización. */

/* V6.0.34beta — verificar contraseña con el correo de autenticación de la sesión. */
(function initProfessionalProfile(){
 const URL="https://ywcrowviufbioeqixwrq.supabase.co",KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inl3Y3Jvd3ZpdWZiaW9lcWl4d3JxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTEyNjIwMzAsImV4cCI6MjEwNjgzODAzMH0.Mh9BHpigCVQ8Q624_M1o495A5JwTRL0M7q7yF5g5RQE",PUBLIC_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inl3Y3Jvd3ZpdWZiaW9lcWl4d3JxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTEyNjIwMzAsImV4cCI6MjEwNjgzODAzMH0.Mh9BHpigCVQ8Q624_M1o495A5JwTRL0M7q7yF5g5RQE",K="nexum_v6_auth_session",el=id=>document.getElementById(id);
 const form=el("professionalProfileForm");if(!form)return;
 const getSession=()=>window.NexumAuthSession?.get()||(()=>{try{return JSON.parse(sessionStorage.getItem(K)||localStorage.getItem(K)||"null")}catch{return null}})();
 let savedAvatarUrl="";
 const msg=el("profileMessage"),saveBtn=el("profileSaveBtn");
 function message(s,bad=false){msg.textContent=s;msg.classList.toggle("error",bad)}
 function paintAvatar(url,name){const host=el("profileAvatarPreview");host.replaceChildren();if(url&&/^https:\/\//i.test(url)){const img=document.createElement("img");img.src=url;img.alt="Foto de perfil";img.onerror=()=>{host.textContent=(name||"NX").slice(0,2).toUpperCase()};host.appendChild(img)}else{const span=document.createElement("span");span.textContent=(name||"NX").trim().split(/\\s+/).map(x=>x[0]).join("").slice(0,2).toUpperCase();host.appendChild(span)}}
 async function request(action,body={}){const s=getSession();if(!s?.access_token)throw Error("Inicia sesión para consultar o editar tu perfil.");const r=await fetch(URL+"/functions/v1/login-with-username",{method:"POST",headers:{"Content-Type":"application/json","apikey":KEY,"Authorization":"Bearer "+s.access_token},body:JSON.stringify({action,...body})});const o=await r.json().catch(()=>({}));if(!r.ok)throw Error(o.error||"No se pudo completar la operación.");return o}
 async function compressAvatar(file){
  if(!file||!file.type.startsWith("image/"))throw Error("Selecciona un archivo de imagen válido.");
  if(file.size>15*1024*1024)throw Error("La foto original supera 15 MB. Elige una más pequeña.");
  let bitmap;try{bitmap=await createImageBitmap(file)}catch{throw Error("No se pudo leer la imagen. Prueba con JPG, PNG o WebP.")}
  let w=bitmap.width,h=bitmap.height;const scale=Math.min(1,512/Math.max(w,h));w=Math.max(1,Math.round(w*scale));h=Math.max(1,Math.round(h*scale));
  const canvas=document.createElement("canvas");canvas.width=w;canvas.height=h;const ctx=canvas.getContext("2d",{alpha:false});
  const draw=()=>{ctx.fillStyle="#fff";ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(bitmap,0,0,canvas.width,canvas.height)};
  draw();const encode=q=>new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error("No se pudo comprimir la foto.")),"image/webp",q));
  let blob;for(let pass=0;pass<9;pass++){blob=await encode([.82,.74,.66,.58,.5,.42,.35,.3,.25][pass]);if(blob.size<=500*1024)break;if(pass>=2&&Math.max(canvas.width,canvas.height)>192){canvas.width=Math.max(1,Math.round(canvas.width*.8));canvas.height=Math.max(1,Math.round(canvas.height*.8));draw()}}
  bitmap.close?.();if(!blob||blob.size>1024*1024)throw Error("No se pudo reducir la foto por debajo de 1 MB. Prueba con otra imagen.");return blob;
 }
 async function uploadAvatar(file){
  const s=getSession();if(!s?.access_token||!s?.user?.id)throw Error("Inicia sesión antes de subir la foto.");
  const blob=await compressAvatar(file),path=s.user.id+"/avatar-"+Date.now()+".webp";
  const r=await fetch(URL+"/storage/v1/object/profile-avatars/"+path,{method:"POST",headers:{"apikey":KEY,"Authorization":"Bearer "+s.access_token,"Content-Type":"image/webp","x-upsert":"false"},body:blob});
  const out=await r.json().catch(()=>({}));if(!r.ok)throw Error(out.message||out.error||"No se pudo subir la foto.");
  return URL+"/storage/v1/object/public/profile-avatars/"+path;
 }
 async function deleteOldAvatar(url){
  const s=getSession();if(!s?.access_token||!url)return;
  const prefix=URL+"/storage/v1/object/public/profile-avatars/";
  if(!url.startsWith(prefix))return;
  const path=decodeURIComponent(url.slice(prefix.length));if(!path.startsWith(s.user.id+"/"))return;
  await fetch(URL+"/storage/v1/object/profile-avatars/"+path,{method:"DELETE",headers:{"apikey":KEY,"Authorization":"Bearer "+s.access_token}}).catch(()=>{});
 }
 let globalAdminLookupUserId="",globalAdminLookupPromise=null;
 async function isActiveGlobalAdmin(s){
  if(!s?.access_token||!s?.user?.id)return false;
  if(globalAdminLookupUserId===s.user.id&&globalAdminLookupPromise)return globalAdminLookupPromise;
  globalAdminLookupUserId=s.user.id;
  globalAdminLookupPromise=(async()=>{
   try{
    const r=await fetch(URL+"/functions/v1/nexum-global-admin",{method:"POST",headers:{"Content-Type":"application/json","apikey":KEY,"Authorization":"Bearer "+s.access_token},body:JSON.stringify({action:"list_global_admins"})});
    const o=await r.json().catch(()=>({}));
    return r.ok&&o.ok===true&&Array.isArray(o.data)&&o.data.some(x=>x.user_id===s.user.id&&x.is_active===true&&x.profile?.is_active===true&&x.profile?.force_password_change!==true);
   }catch{return false}
  })();
  return globalAdminLookupPromise;
 }
 async function load(){const s=getSession();form.querySelectorAll("input,textarea,button").forEach(x=>{if(x.id!=="profileReloadBtn")x.disabled=!s?.access_token});if(!s?.access_token){message("Inicia sesión para cargar tu ficha.");["profileDisplayName","profilePhone","profileSpecialty","profileBio","profileAvatarUrl","profilePrimaryEmail","profilePublicEmail"].forEach(id=>el(id).value="");paintAvatar("","NX");return}message("Cargando perfil…");try{const o=await request("profile_get"),p=o.profile||{};el("profileDisplayName").value=p.display_name||"";el("profilePhone").value=p.phone||"";el("profileSpecialty").value=p.specialty||"";el("profileBio").value=p.professional_bio||"";el("profileAvatarUrl").value=p.avatar_url||"";savedAvatarUrl=p.avatar_url||"";el("profileAvatarFile").value="";el("profileAvatarFileName").textContent=p.avatar_url?"Foto guardada en el almacenamiento.":"Todavía no hay foto guardada.";el("profilePrimaryEmail").value=p.email||p.email_snapshot||"";el("profilePublicEmail").value=p.public_email||"";el("profileUsername").textContent=p.username||"—";const globalAdmin=p.role==="customer"&&await isActiveGlobalAdmin(s);el("profileRole").textContent=(globalAdmin?"Administrador Global":({admin:"Administrador",admin_backup:"Administrador secundario",technician:"Técnico",customer:"Usuario"})[p.role]||p.role||"—");el("profileStatus").textContent=p.is_active?"Activa":"Inactiva";el("profileCreatedAt").textContent=p.created_at?new Date(p.created_at).toLocaleDateString():"—";paintAvatar(p.avatar_url,p.display_name||p.username);message("Perfil cargado.");form.querySelectorAll("input,textarea,button").forEach(x=>x.disabled=false);el("profilePrimaryEmail").disabled=true}catch(e){message(e.message,true)}}
 form.addEventListener("submit",async e=>{e.preventDefault();saveBtn.disabled=true;message("Guardando perfil…");try{const o=await request("profile_update",{display_name:el("profileDisplayName").value,phone:el("profilePhone").value,specialty:el("profileSpecialty").value,professional_bio:el("profileBio").value,avatar_url:el("profileAvatarUrl").value,public_email:el("profilePublicEmail").value});const p=o.profile||{};paintAvatar(p.avatar_url,p.display_name||p.username);const oldAvatar=savedAvatarUrl;savedAvatarUrl=p.avatar_url||"";if(oldAvatar&&oldAvatar!==savedAvatarUrl)await deleteOldAvatar(oldAvatar);message("Perfil guardado correctamente.");}catch(e){message(e.message,true)}finally{saveBtn.disabled=false}});
 el("profileAvatarFile")?.addEventListener("change",async()=>{const file=el("profileAvatarFile").files?.[0];if(!file)return;const pick=el("profileAvatarPickBtn");pick.disabled=true;el("profileAvatarFileName").textContent="Comprimiendo y subiendo foto…";message("Procesando foto…");try{const url=await uploadAvatar(file);el("profileAvatarUrl").value=url;paintAvatar(url,el("profileDisplayName").value);el("profileAvatarFileName").textContent="Foto optimizada y subida. Pulsa «Guardar perfil» para asociarla a tu ficha.";message("Foto subida. Guarda el perfil para aplicar el cambio.");}catch(err){el("profileAvatarFileName").textContent="No se pudo subir la foto.";message(err.message,true)}finally{pick.disabled=false}});
 el("profileReloadBtn")?.addEventListener("click",load);el("profileAvatarUrl")?.addEventListener("change",()=>paintAvatar(el("profileAvatarUrl").value,el("profileDisplayName").value));
 const passwordForm=el("profilePasswordForm"),passwordBtn=el("profilePasswordSaveBtn"),passwordMsg=el("profilePasswordMessage");
 passwordForm?.addEventListener("submit",async e=>{e.preventDefault();const next=el("profileNewPassword").value,confirm=el("profileConfirmPassword").value,s=getSession();const say=(t,bad=false)=>{passwordMsg.textContent=t;passwordMsg.classList.toggle("error",bad)};if(next.length<8||next.length>128){say("La nueva contraseña debe tener entre 8 y 128 caracteres.",true);return}if(next!==confirm){say("Las nuevas contraseñas no coinciden.",true);el("profileConfirmPassword").focus();return}if(!s?.access_token||!s?.user?.id){say("Inicia sesión y recarga el perfil antes de cambiar la contraseña.",true);return}passwordBtn.disabled=true;say("Actualizando contraseña…");try{// V6.0.40beta: conserva el cambio directo autenticado de V6.0.38beta con la clave pública API vigente; no consume correos de recuperación.
 const update=await fetch(URL+"/auth/v1/user",{method:"PUT",headers:{"Content-Type":"application/json","apikey":PUBLIC_KEY,"Authorization":"Bearer "+s.access_token},body:JSON.stringify({password:next})});const u=await update.json().catch(()=>({}));if(!update.ok)throw Error(u.message||u.msg||u.error_description||u.error||"No se pudo actualizar la contraseña.");passwordForm.reset();say("Contraseña cambiada correctamente.");}catch(err){say(err.message||"No se pudo cambiar la contraseña.",true)}finally{passwordBtn.disabled=false}});
 
 window.addEventListener("storage",e=>{if(e.key===K)load()});window.addEventListener("nexum-auth-session-changed",load);document.querySelectorAll("[data-settings-open]").forEach(b=>b.addEventListener("click",()=>{if(b.dataset.settingsOpen==="perfil")load()}));window.addEventListener("focus",()=>{if(!document.hidden)load()});document.addEventListener("visibilitychange",()=>{if(!document.hidden)load()});load();
})();
