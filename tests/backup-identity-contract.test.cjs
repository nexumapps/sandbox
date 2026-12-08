const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
const version = fs.readFileSync(path.join(root, 'version.txt'), 'utf8').trim();
const changelog = fs.readFileSync(path.join(root, 'CHANGELOG.md'), 'utf8');

const appVersion = app.match(/const APP_VERSION="([^"]+)"/)?.[1];
assert.equal(appVersion, version, 'APP_VERSION debe coincidir con version.txt');

const htmlVersion = html.match(/id="appVersion" class="brand-version">(V[^<]+)<\/small>/)?.[1];
assert.equal(htmlVersion, `V${version}`, 'La versión de respaldo sin conexión debe coincidir con version.txt');

const appRef = html.match(/app\.js\?v=(\d+)/)?.[1];
const cssRef = html.match(/styles\.css\?v=(\d+)/)?.[1];
assert.ok(appRef, 'index.html debe declarar una referencia versionada de app.js');
assert.ok(cssRef, 'index.html debe declarar una referencia versionada de styles.css');
assert.ok(sw.includes(`nexum-v`), 'Debe existir una caché versionada');
assert.ok(sw.includes(`app.js?v=${appRef}`), 'La caché debe usar la misma referencia de app.js que index.html');
assert.ok(sw.includes(`styles.css?v=${cssRef}`), 'La caché debe usar la misma referencia de styles.css que index.html');

const exportStart = app.indexOf('$("backupBtn").onclick=');
const restoreStart = app.indexOf('$("restoreBtn").onclick=', exportStart);
assert.ok(exportStart >= 0 && restoreStart > exportStart, 'Debe existir el manejador de exportación');
const exportHandler = app.slice(exportStart, restoreStart);
const identityGuard = exportHandler.indexOf('if(ACTIVE_WORKSHOP_CONTEXT==="__unassigned__")');
const payload = exportHandler.indexOf('let payload=');
assert.ok(identityGuard >= 0, 'Exportación debe bloquear el taller no asignado');
assert.ok(payload > identityGuard, 'La validación debe ocurrir antes de construir el archivo');
assert.match(exportHandler, /return\}/, 'El bloqueo debe terminar el manejador antes de exportar');

const restoreHandler = app.slice(restoreStart);
assert.match(restoreHandler, /p\.workshop\.id==="__unassigned__"/, 'Restauración debe rechazar backups sin identidad verificable');
assert.match(restoreHandler, /p\.workshop\.id!==ACTIVE_WORKSHOP_CONTEXT/, 'Restauración debe rechazar otro taller');

assert.ok(app.includes('functions/v1/nexum-global-admin'));
assert.match(app, /action:"list_global_admins"/);
assert.match(app, /globalAdmin\?"Administrador Global"/);
assert.match(changelog, /mostrar correctamente el rol de Administrador Global/i);

console.log('PASS: versión, recursos PWA, exportación con taller asignado y bloqueo de restauración cruzada.');
