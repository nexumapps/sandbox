const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
const app = fs.readFileSync(path.join(root, "app.js"), "utf8");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const sw = fs.readFileSync(path.join(root, "sw.js"), "utf8");
const ui = fs.readFileSync(path.join(root, "payments-ui.js"), "utf8");
const core = fs.readFileSync(path.join(root, "payments-core.js"), "utf8");

assert.ok(app.includes('const finals=["Pendiente de pago"'));
assert.ok(app.includes("${paymentHistoryMarkup(x)}"));
assert.ok(ui.includes("if(equivalent>available+0.005)"));
assert.ok(app.includes("function mergeTicketPaymentConflict"));
assert.ok(app.includes("if(paymentTracked(x)&&nextPrice+0.005<window.NexumPayments.totalPaid(x))"));
assert.ok(app.includes('["Pendientes de pago",entries.filter(x=>x.estado==="Pendiente de pago").length]'));
assert.ok(app.includes('data-sync-conflict="merge-payments"'));
assert.ok(ui.includes("function paymentHistoryMarkup(x)"));
assert.ok(ui.includes("function annulTicketPayment"));
assert.ok(ui.includes("function activateTicketPaymentHistory"));
assert.ok(core.includes("function mergeTicketLedgers") || core.includes("mergeTicketLedgers"));
assert.ok(html.includes('id="pagoInicial"'));
assert.ok(html.includes('id="paymentDialog"'));

const uiPos = html.indexOf("payments-ui.js");
const appPos = html.indexOf("app.js?v=");
assert.ok(uiPos >= 0 && appPos > uiPos, "payments-ui.js debe cargarse antes de app.js");
assert.ok(sw.includes("./payments-core.js") && sw.includes("./payments-ui.js"));
assert.ok(sw.includes("./payments-core.js") && sw.includes("./payments-ui.js"));

assert.ok(app.includes("function economyDisplayRows()"));
assert.ok(app.includes("paymentHistoryMarkup(x)"));
assert.ok(app.includes("fecha:x.fechaSalida||today(),cantidad:initialPaid"),"initial payment must use ticket exit date when available");
assert.ok(app.includes("Total cobrado"));

const runStart=app.indexOf("async function run(options={})");
const runLock=app.indexOf("window.NexumSyncBusy=true",runStart);
const authRefresh=app.indexOf("NexumAuthSession?.refresh",runStart);
assert.ok(runStart>=0&&runLock>runStart&&authRefresh>runLock,"sync lock must be acquired before auth refresh");
assert.ok(app.includes("let syncRunPromise=null;"));
assert.ok(app.includes("if(syncRunPromise)return syncRunPromise;"));
assert.ok(app.includes("if(autoPushRequested)scheduleAutoPush();"));
assert.ok(html.includes('class="info-help"'));

const pushFn=app.slice(app.indexOf("function scheduleAutoPush()"),app.indexOf('window.addEventListener("nexum-sync-local-pending"'));
assert.ok(pushFn.includes('readOutbox().some(x=>x.status==="pending")'),"auto-push must require pending outbox operations");
assert.ok(pushFn.includes("autoPushRequested=false"),"empty outbox must clear pending auto-push request");

assert.ok(app.includes('economyPeriod==="custom"'));
assert.ok(app.includes("function economyDateInPeriod(date)"));
assert.ok(app.includes('id="economyFrom"'));
assert.ok(app.includes('id="economyCurrency"'));
assert.ok(app.includes('economyCurrencyFilter==="all"'));
assert.ok(app.includes('economyTypeFilter!=="ecn"'));
assert.ok(app.includes('id="economyTo"'));
assert.ok(app.includes('id="economyType"'));
assert.ok(app.includes('id="clearEconomyFilters"'));
assert.ok(app.includes("La fecha inicial no puede ser posterior a la fecha final."));
assert.ok(app.includes("economyDateInPeriod(m.fecha)"));

console.log("payment-ledger integration contract: OK");

assert.ok(ui.includes('const activePayments=payments.filter(p=>p&&p.estado==="confirmado")'),"payment history must list only active confirmed payments");
assert.ok(ui.includes('const annulledPayments=payments.filter(p=>p&&p.estado==="anulado")'),"annulled payments must remain available in audit");
assert.ok(ui.includes("Anulaciones y auditoría"),"annulled payment audit must remain accessible separately");
assert.ok(app.includes('p.estado==="confirmado"&&economyDateInPeriod(p.fecha)'),"accounting operations must exclude annulled payments");
assert.ok(app.includes('p.estado==="confirmado").length:0'),"ticket operation count must exclude annulled payments");
