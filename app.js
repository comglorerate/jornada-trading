// ==================== JORNADA DE TRADING ====================
// Script clásico: las funciones que se llaman desde onclick tienen que ser globales.
// Antes se cargan suite/iconos.js, graficos.js, suite.js (Suite) y pendientes.js (Pendientes).
// El arranque está al final del archivo, cuando ya existe todo lo que usa.

// --- TEMA --- (el script del <head> ya puso la clase; Suite guarda `theme`, repinta y avisa a Android)
function toggleTheme() {
    return Suite.tema.alternar();
}

// Dentro de la app, al venir de otra de sus páginas, Jornada sale al momento con los días de este teléfono si dan lo mismo que ya dice Hoy. En la web, y con ResumenHoy.AL_MOMENTO en false, espera a la nube
const alMomento = ResumenHoy.AL_MOMENTO && !!window.BybitNativo;

// "Comprobando tu sesión": se quita cuando Firebase contesta, si no puede cargar, sin red, a los 8 s o a mano. Con alMomento no basta con que Firebase conteste: hacen falta los números, y lo quita recalcCapitalTimeline
function soltarPuerta() {
    document.body.classList.remove('auth-pending');
}
(function guardInitialRender() {
    if ((window._firebase && window._firebase.authReady) || window.__sinFirebase || !navigator.onLine) {
        soltarPuerta();
        return;
    }
    window.addEventListener('firebase-auth-ready', () => { if (!alMomento || !uidConNube()) soltarPuerta(); }, { once: true });
    window.addEventListener('firebase-fallo', soltarPuerta, { once: true });
    window.addEventListener('offline', soltarPuerta, { once: true });
    setTimeout(soltarPuerta, 8000);
})();

// ==================== ESTADO ====================
function localDateKey(date) {
    if (!(date instanceof Date) || isNaN(date)) return '';
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}
function hoyKey() { return localDateKey(new Date()); }

let currentData = { tps: [], sls: [] };   // el día abierto, tal como se ve: nube + cambios propios sin subir
let __listExpanded = { tp: false, sl: false };
let __filaAbierta = null;                 // { type, id } de la fila desplegada para leer
let __edicion = null;                     // { type, id, fecha, base } mientras el editor está abierto
function normalizeCurrentData() {
    if (!currentData || typeof currentData !== 'object') currentData = { tps: [], sls: [] };
    if (!Array.isArray(currentData.tps)) currentData.tps = [];
    if (!Array.isArray(currentData.sls)) currentData.sls = [];
}
// Capital dinámico: configuración y estado
const CAPITAL_STORAGE_KEY = 'trading_capital_config';
const DISPLAY_PREF_KEY = 'trading_display_pref';
const DATE_STORAGE_KEY = 'trading_selected_date';
const RESUMEN_KEY = 'suite_resumen_v1';
let capitalConfig = { initial: 0, withdrawals: [], deposits: [] };
let capitalTimeline = []; // [{ dateKey, cumulativeNet, capital, relativePct }]

// Lo último que dijo la nube. Todo lo que se pinta es esto + Pendientes.
const __remotos = new Map();              // 'YYYY-MM-DD' -> documento, o null si se sabe que no existe
const __tick = new Map();                 // cuándo se supo cada día: una lectura vieja no pisa un dato más nuevo
let __reloj = 0;
let __coleccionViva = false;              // ya se leyeron TODOS los días de esta cuenta
let __huboLectura = false;                // hubo al menos una lectura completa desde que se inició sesión
let __capRemoto = null;                   // { deposits, withdrawals } según la nube
let __leyendoNube = false;                // entre el borrado local al iniciar sesión y la primera lectura
let __errorLectura = false;
let __cacheFiable = false;                // los días guardados en este teléfono son de la cuenta abierta
let __copia = null;                       // esos días, en memoria, por si tras el borrado local falla la lectura
let __borrados = 0;                       // sube con cada «Borrar todo»: una subida anterior ya no vale
const __uidAlCargar = Suite.uid();
const __journalCache = new Map();
let __lastJournalsCache = {};             // todos los días, para calcular y repintar sin volver a leer
let __calculado = false;
// Solo con alMomento. __cuadra: los días de este teléfono dan lo mismo que el resumen que dejó Hoy. Si no, __deHoy es ese resumen y __alAbrir lo que daban los días. __cambioMio: él ha cambiado algo en esta página
let __cuadra = true, __deHoy = null, __alAbrir = null, __cambioMio = false;
// Lo que va llegando de la nube no se pinta por partes: un día nuevo con el capital viejo es una cifra falsa. Se pinta una vez, al acabar
const aTrozos = () => alMomento && __leyendoNube;

const $id = (id) => document.getElementById(id);
const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;
const DONDE = Suite.enApp ? 'en este teléfono' : 'en este navegador';
const datePicker = $id('datePicker');

// Cuenta con la que se firman los cambios. Sin red Firebase no carga y sale de la sesión guardada.
function uidActual() { return Suite.uid() || ''; }
// Cuenta con la que se puede hablar con la nube ahora mismo
function uidConNube() { return hasFirestore() ? window._firebase.uid : ''; }
function hasFirestore() {
    return !!(window._firebase && window._firebase.db && window._firebase.uid);
}
let __firestoreModule = null; // cache del import dinámico
async function ensureFirestoreModule() {
    if (__firestoreModule) return __firestoreModule;
    try {
        __firestoreModule = await import('https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js');
    } catch (err) {
        __firestoreModule = null;
    }
    return __firestoreModule;
}
// La nube puede no contestar nunca: nada espera para siempre
function conLimite(promesa, ms = 12000) {
    let t;
    return Promise.race([promesa, new Promise((_, no) => { t = setTimeout(() => no(Object.assign(new Error('la nube no responde'), { code: 'lento' })), ms); })]).finally(() => clearTimeout(t));
}

function getMovements(kind) { // kind: 'withdrawals' | 'deposits'
    return Array.isArray(capitalConfig[kind]) ? capitalConfig[kind] : [];
}
function totalMovements(kind) {
    return getMovements(kind).reduce((s, m) => s + (Number(m.amount) || 0), 0);
}
function movementsUpTo(kind, dateKey) {
    return getMovements(kind).reduce((s, m) => (m.date && m.date <= dateKey ? s + (Number(m.amount) || 0) : s), 0);
}
// Atajos por tipo
function getWithdrawals() { return getMovements('withdrawals'); }
function getDeposits() { return getMovements('deposits'); }
function getTotalWithdrawals() { return totalMovements('withdrawals'); }
function getTotalDeposits() { return totalMovements('deposits'); }
function getWithdrawalsUpTo(dateKey) { return movementsUpTo('withdrawals', dateKey); }
function getDepositsUpTo(dateKey) { return movementsUpTo('deposits', dateKey); }
function netMovements() { return getTotalDeposits() - getTotalWithdrawals(); }
function netMovementsUpTo(dateKey) { return getDepositsUpTo(dateKey) - getWithdrawalsUpTo(dateKey); }
function saveCapitalLocal() {
    try {
        localStorage.setItem(CAPITAL_STORAGE_KEY, JSON.stringify({
            initial: capitalConfig.initial,
            withdrawals: getWithdrawals(),
            deposits: getDeposits()
        }));
    } catch (e) { /* ignore */ }
}
let __capitalRecalcTimer = null;
let __isCalculatingCapital = false;
let __otroCalculo = false;

// ==================== $ / % Y FORMATO ====================
// 'dollars' o 'percent'. Solo cambia el símbolo: 25 se ve "$25.00" o "25.00%". No convierte nada.
let displayPreference = { mode: 'dollars' };
try {
    const __p = JSON.parse(localStorage.getItem(DISPLAY_PREF_KEY));
    if (__p && (__p.mode === 'dollars' || __p.mode === 'percent')) displayPreference.mode = __p.mode;
} catch (e) { /* ignore */ }

function getDisplayMode() {
    return displayPreference.mode;
}
function modo() { return getDisplayMode() === 'percent' ? '%' : '$'; }

// "$1,843.11" o "1,843.11%". showSign antepone "+" o "−" (cero sin signo); sin él se ve el valor absoluto.
function formatAmount(value, opts) {
    const num = Number(value) || 0;
    return opts && opts.showSign ? Suite.fmt.signo(num, modo()) : Suite.fmt.signo(0, modo()).replace('0.00', Suite.fmt.num(Math.abs(num)));
}

// Texto del usuario → número (acepta coma y punto). NaN si no hay número. Sin conversión por modo.
function inputValueToDollars(rawValue) {
    return Suite.leerNumero(rawValue);
}
function dollarsToInputValue(value) {
    return Math.round((Number(value) || 0) * 100) / 100;
}
// Número → texto para un campo: sin miles, sin notación científica
function numeroACampo(n) {
    return n == null || n === '' ? '' : Number(n).toLocaleString('en-US', { useGrouping: false, maximumFractionDigits: 20 });
}

// Lo que se cambiaría ahora lo pisaría la nube al contestar: se dice y no se cambia
function esperaNube() {
    if (!alMomento || !uidActual() || uidConNube() && __capRemoto && !__leyendoNube) return false;
    showToast(!navigator.onLine || window.__sinFirebase || __errorLectura ? 'Hace falta internet para cambiar esto.' : 'Un momento, aún estoy comprobando tu cuenta.', 'info', 4000);
    return true;
}
function setDisplayMode(mode) {
    if (mode !== 'dollars' && mode !== 'percent') return;
    if (displayPreference.mode === mode || esperaNube()) return;
    displayPreference.mode = mode;
    try { localStorage.setItem(DISPLAY_PREF_KEY, JSON.stringify(displayPreference)); } catch (e) { /* ignore */ }
    saveDisplayModeRemote(mode);
    Suite.hoja.cerrarTodas();   // un editor abierto tiene sus campos en el otro modo
    refreshDisplayModeUI();
    renderUI();
    pintarCalculos();
}

async function saveDisplayModeRemote(mode) {
    if (typeof hasFirestore !== 'function' || !hasFirestore()) return;
    const uid = window._firebase && window._firebase.uid;
    if (!uid) return;
    try {
        const docRef = window.firebaseFirestoreDoc(window._firebase.db, 'users', uid, 'config', 'capital');
        await window.firebaseFirestoreSetDoc(docRef, { displayMode: mode }, { merge: true });
    } catch (err) {
        console.warn('No se pudo guardar displayMode en Firestore', err);
    }
}
// Lo que depende del modo y no se repinta con los datos: botones, unidad de los campos y rótulos
function refreshDisplayModeUI() {
    const isPercent = getDisplayMode() === 'percent';
    document.querySelectorAll('[data-display-mode]').forEach(btn => {
        btn.setAttribute('aria-pressed', String(btn.dataset.displayMode === getDisplayMode()));
    });
    document.querySelectorAll('[data-unidad]').forEach(el => { el.textContent = modo(); });
    const kpiInitial = $id('kpi-label-initial');
    const kpiCurrent = $id('kpi-label-current');
    if (kpiInitial) kpiInitial.textContent = isPercent ? 'Porcentaje inicial' : 'Capital inicial';
    if (kpiCurrent) kpiCurrent.textContent = isPercent ? 'Porcentaje actual' : 'Capital actual';
}

// ==================== DÍAS: TELÉFONO, NUBE Y PENDIENTES ====================
function leerDiaLocal(fecha) {
    try {
        const d = JSON.parse(localStorage.getItem(`trading_${fecha}`));
        if (d && typeof d === 'object') return { tps: Array.isArray(d.tps) ? d.tps : [], sls: Array.isArray(d.sls) ? d.sls : [] };
    } catch (e) { /* ausente o mal formado */ }
    return null;
}
function guardarDiaLocal(fecha, dia) {
    try {
        if (hasTrades(dia) || __remotos.get(fecha)) localStorage.setItem(`trading_${fecha}`, JSON.stringify(dia));
        else localStorage.removeItem(`trading_${fecha}`);
    } catch (e) { console.warn('No se pudo guardar el día en el teléfono', fecha, e); }
    __journalCache.set(fecha, dia);
}
function getLocalTradingKeys() {
    const keys = [];
    for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (!k) continue;
        const m = k.match(/^trading_(\d{4}-\d{2}-\d{2})$/);
        if (m) keys.push(m[1]);
    }
    return keys.sort();
}
const conoceDia = (fecha) => __remotos.has(fecha) || __coleccionViva;
// Lo que hay debajo de los pendientes: la nube si ya se sabe; si no, lo guardado en este teléfono
function baseDia(fecha) {
    return conoceDia(fecha) ? (__remotos.get(fecha) || null) : leerDiaLocal(fecha) || (__copia && __copia[fecha]) || null;
}
function conPendientes(fecha, base) {
    const d = Pendientes.mezclarDia(base, Pendientes.deFecha(uidActual(), fecha), { optimista: true }).dia;
    return { tps: d.tps, sls: d.sls };
}
function ponerDia(fecha, dia) {
    guardarDiaLocal(fecha, dia);
    if (fecha === datePicker.value) currentData = dia;
    if (__calculado) __lastJournalsCache[fecha] = normalizeJournalData(dia);
}
function refrescarDia(fecha) {
    ponerDia(fecha, conPendientes(fecha, baseDia(fecha)));
}

// Llegó un día de la nube (dato = null: no existe). No pinta: eso lo hace quien llama.
function recibirDia(fecha, dato) {
    __remotos.set(fecha, dato || null);
    __tick.set(fecha, ++__reloj);
    const antes = JSON.stringify(leerDiaLocal(fecha));
    refrescarDia(fecha);
    return antes !== JSON.stringify(leerDiaLocal(fecha));
}
function repintar() {
    if (aTrozos()) { pintarSync(); return; }
    renderUI();
    scheduleCapitalRecalc(0);
    pintarSync();
}

function loadData() {
    const date = datePicker.value;
    currentData = conPendientes(date, baseDia(date));
    normalizeCurrentData();
    renderUI();
    scheduleCapitalRecalc();
}

function avisoTelefonoLleno() {
    showToast(`No se pudo anotar: no queda espacio ${DONDE}. Libera espacio y vuelve a intentarlo.`, 'error', 7000);
}

// Único camino de altas, ediciones, borrados, vaciados y deshacer. cambios: [{ tipo, acc, id, e?, base? }]
// Primero se apunta en el registro de pendientes; si el teléfono no pudo guardarlo, no se hace nada y devuelve false.
function aplicarCambios(fecha, cambios) {
    const uid = uidActual(), antes = conPendientes(fecha, baseDia(fecha) || (fecha === datePicker.value ? currentData : null));
    try {
        if (!Pendientes.apuntar(cambios.map(c => ({ t: 'op', uid, fecha, ...c })))) { avisoTelefonoLleno(); return false; }
    } catch (e) { console.error('Cambio no anotado', e); showToast('No se pudo anotar el cambio.', 'error', 5000); return false; }
    cambioMio();
    let base = baseDia(fecha);
    if (!conoceDia(fecha)) {
        // Sin saber qué hay en la nube, la base es lo que se ve: el cambio se aplica encima
        const ops = cambios.map((c, i) => ({ t: 'op', n: 'v' + i, uid, fecha, tipo: c.tipo, acc: c.acc, id: Number(c.id), e: c.e && Pendientes.entrada(c.e, c.id, c.tipo), base: c.base && Pendientes.entrada(c.base, c.id, c.tipo) }));
        base = Pendientes.mezclarDia(base || (fecha === datePicker.value ? currentData : null), ops, { optimista: true }).dia;
    }
    const dia = conPendientes(fecha, base);
    ponerDia(fecha, dia);
    sumaMio({ fecha, antes, dia });
    return true;
}

// Punto de entrada de todo guardado. La fecha se toma al entrar: aunque luego se cambie de día, no se escribe en otro.
// Los cambios ya están apuntados; aquí se repinta y se suben.
async function saveData(fecha = datePicker.value) {
    if (fecha === datePicker.value) renderUI();
    if (__calculado) { capitalTimeline = computeCapitalTimelineFromJournals(__lastJournalsCache); pintarCalculos(); }
    else scheduleCapitalRecalc();
    return subirPendientes({ manual: true });
}

// ==================== SUBIDA DE PENDIENTES ====================
const ESPERAS = [5, 10, 20, 40, 60];      // segundos entre reintentos
let __subiendo = null, __otraVuelta = false, __errorSubida = '', __reintento = null, __intentos = 0, __borrando = false;

const porSubir = (uid) => Pendientes.contar(uid) - Pendientes.porRevisar(uid).length;

// tx de Pendientes, anotando de paso cómo quedó el documento: así al quitar el pendiente no parpadea
function transaccion(uid) {
    const base = Pendientes.adaptador({ db: window._firebase.db, doc: window.firebaseFirestoreDoc, runTransaction: window.firebaseFirestoreRunTransaction }, uid);
    return (ruta, f) => {
        return base(ruta, f).then(({ queda, cap, fuera }) => {
            if (uidConNube() !== uid || __borrando) return;
            if (ruta[0] === 'journals') recibirDia(ruta[1], queda);
            else if (queda) recibirCapital(queda, {});
            if (cap) recibirCapital(cap, {});
            if (fuera) showToast('No está en tu cuenta: lo importado de Bybit se quitó en otro equipo.', 'info', 7000);
        });
    };
}

// Sube lo pendiente. manual: lo pidió el usuario (o acaba de anotar), así que el indicador vuelve a "Guardando".
// todo: incluye lo que espera una decisión, por si ya se resolvió solo.
function subirPendientes({ manual = false, todo = false } = {}) {
    const uid = uidConNube();
    if (!uid || !window.firebaseFirestoreRunTransaction || __borrando) { pintarSync(); return Promise.resolve({ ok: false }); }
    if (__subiendo) { __otraVuelta = true; pintarSync(); return __subiendo; }
    if (!(todo ? Pendientes.contar(uid) : porSubir(uid))) { pintarSync(); return Promise.resolve({ ok: true }); }
    if (manual) { __errorSubida = ''; __intentos = 0; }
    clearTimeout(__reintento);
    const vigia = setTimeout(() => { if (navigator.onLine) { __errorSubida = 'lento'; pintarSync(); } }, 10000);
    __subiendo = (async () => {
        let r;
        const vez = __borrados;
        do {
            __otraVuelta = false;
            pintarSync();
            const deBybit = [...new Set(Pendientes.deUid(uid).filter(o => o.t === 'op' && esBybit(o.id)).map(o => o.fecha))];
            r = await Pendientes.subir({ uid, tx: transaccion(uid), vigente: () => uidConNube() === uid && !__borrando && vez === __borrados });
            if (uidConNube() !== uid) break;
            trasSubir(r);
            deBybit.forEach(refrescarDia);
            if (deBybit.length && r.subidas && window.BybitUI) BybitUI.trasSubirOps(deBybit);
        } while (__otraVuelta && r.ok);
        return r;
    })().catch(e => { console.warn('Error subiendo pendientes', e); __errorSubida = 'error'; return { ok: false }; }).finally(() => {
        clearTimeout(vigia);
        __subiendo = null;
        programarReintento();
        pintarSync();
    });
    return __subiendo;
}

function trasSubir(r) {
    const solo = !r.error;                                   // sin error: lo que queda, si queda, espera una decisión
    __errorSubida = solo || r.error === 'sin-red' || r.error === 'otra-cuenta' ? '' : r.error;
    if (solo) __intentos = 0;
    if (r.subidas) __errorLectura = false;
    const fechas = new Set(r.borradas.concat(r.revisar).filter(x => x.op.t === 'op').map(x => x.op.fecha));
    fechas.forEach(refrescarDia);
    if (r.borradas.length) {
        showToast(r.borradas.length === 1 ? 'Un cambio no se aplicó: esa operación se borró en otro equipo.' : `${r.borradas.length} cambios no se aplicaron: esas operaciones se borraron en otro equipo.`, 'info', 7000);
    }
    repintar();
}

// Reintento periódico y discreto mientras quede algo por subir
function programarReintento() {
    clearTimeout(__reintento);
    const uid = uidConNube();
    if (!uid || !porSubir(uid)) { __intentos = 0; return; }
    __reintento = setTimeout(() => subirPendientes(), ESPERAS[Math.min(__intentos++, ESPERAS.length - 1)] * 1000);
}

// Botón "Reintentar"
function reintentar() {
    if (!window._firebase) {
        if (!navigator.onLine) { showToast('Sigue sin conexión.'); return; }
        if (aMedioEscribir()) showToast('Hay una operación a medio escribir. Guárdala o bórrala y se conecta sola.', 'info', 6000);
        recargarCuandoSePueda(true);
        return;
    }
    if (!navigator.onLine) { showToast('Sigue sin conexión.'); return; }
    __lastForegroundSync = 0;
    __errorSubida = '';
    subirPendientes({ manual: true });
    resyncFromFirestore('reintentar');
}

// Recarga sin perder lo que se está escribiendo. Una versión nueva espera también a los detalles sueltos;
// para reconectar solo esperan activo, monto y nota: un Long olvidado no puede dejar la app sin conexión.
const aMedioEscribir = () => ['op-asset', 'op-input', 'op-notes'].map($id).some(c => c && c.value);
let __recarga = null;                      // la espera en marcha: {reconectar, reloj, cola}
function recargarCuandoSePueda(reconectar = false) {
    const r = __recarga || (__recarga = { reconectar: false, reloj: 0, cola: false });
    if (reconectar) r.reconectar = true;   // aunque ya se esperara por una versión nueva
    const preparando = () => aMedioEscribir() || !(r.reconectar && !window._firebase) && detallesPuestos().length > 0;
    const mira = () => {
        clearTimeout(r.reloj);
        if (r.cola) return;                // ya espera a que se cierre la hoja
        if (preparando()) { r.reloj = setTimeout(mira, 4000); return; }
        r.cola = true;
        Suite.cuandoLibre(() => { r.cola = false; if (preparando()) r.reloj = setTimeout(mira, 4000); else location.reload(); });      // pudo escribirse con la hoja ya abierta
    };
    mira();
}

// --- Cambios que esperan una decisión ---
async function resolverCambio(clave, cual) {
    const it = Pendientes.porRevisar(uidActual()).find(x => x.clave === clave);
    if (!it) { pintarSync(); return; }
    const op = it.op, esOp = op.t === 'op';
    if (esOp ? !conoceDia(op.fecha) : !__capRemoto) {
        try { if (esOp) recibirDia(op.fecha, await leerDocumento('journals', op.fecha)); else recibirCapital(await leerDocumento('config', 'capital') || {}, {}); }
        catch (e) { showToast('Hace falta internet para decidirlo.', 'error'); return; }
    }
    const lista = esOp ? (__remotos.get(op.fecha) || {})[op.tipo === 'tp' ? 'tps' : 'sls'] : __capRemoto[op.kind];
    const nube = (Array.isArray(lista) ? lista : []).find(x => String(x.id) === String(op.id)) || null;
    if (!Pendientes.resolver(clave, cual, nube)) { avisoTelefonoLleno(); return; }
    if (esOp) refrescarDia(op.fecha); else refrescarCapital();
    repintar();
    if (cual === 'mia') subirPendientes({ manual: true });
}
async function leerDocumento(...ruta) {
    const uid = uidConNube();
    if (!uid || !navigator.onLine) throw new Error('sin red');
    const snap = await conLimite(window.firebaseFirestoreGetDoc(window.firebaseFirestoreDoc(window._firebase.db, 'users', uid, ...ruta)));
    if (deCache(snap)) throw new Error('sin red');
    return snap.exists() ? snap.data() : null;
}

// --- Lo anotado sin sesión ---
function subirSinSesion() {
    const uid = uidConNube();
    if (!uid) return;
    if (!Pendientes.adoptar(uid)) { avisoTelefonoLleno(); return; }
    Pendientes.fechas(uid).forEach(refrescarDia);
    refrescarCapital();
    repintar();
    subirPendientes({ manual: true });
}
async function descartarSinSesion() {
    const n = Pendientes.contar('');
    const ok = await showConfirmModal(`Se descartan ${cuantosCambios('')} sin sesión. No se podrán recuperar.`, { titulo: 'Descartar lo anotado sin sesión', ok: 'Descartar', no: 'Conservar' });
    if (!ok || !n) return;
    if (!Pendientes.vaciar('')) avisoTelefonoLleno();
    pintarSync();
}
function cuantosCambios(uid) {
    const n = Pendientes.contar(uid), ops = Pendientes.deUid(uid).every(o => o.t === 'op');
    return ops ? plural(n, 'operación anotada', 'operaciones anotadas') : plural(n, 'cambio anotado', 'cambios anotados');
}

// ==================== INDICADOR Y AVISOS ====================
// [clase, texto, texto corto]. "Guardado" solo si no queda nada y la nube contestó.
function estadoSync() {
    const uid = uidActual();
    if (!uid) return window._firebase || window.__sinFirebase || !navigator.onLine ? null : ['busy', 'Comprobando'];
    const n = porSubir(uid), pend = ['', `Pendiente de subir (${n})`, `${n} por subir`];
    if (!navigator.onLine) return n ? pend : ['', 'Sin conexión'];
    if (n) return __errorSubida ? ['bad', 'Sin guardar'] : uidConNube() ? ['busy', 'Guardando'] : pend;
    if (Pendientes.porRevisar(uid).length) return ['bad', 'Por revisar'];
    if (window.__sinFirebase || __errorLectura) return ['', 'Sin conexión'];
    if (!uidConNube() || __leyendoNube || !__huboLectura) return ['busy', 'Comprobando'];
    return ['ok', 'Guardado'];
}
function pintarSync() {
    const e = estadoSync(), caja = $id('auth-status');
    document.querySelectorAll('[data-sync]').forEach(x => {
        x.className = 'sync ' + (e ? e[0] : 'hidden');
        const t = x.querySelector('span');
        if (e && t && t.textContent !== e[1]) t.textContent = e[1];
    });
    if (caja) {
        caja.className = 'sync ' + (e ? e[0] : 'hidden');
        const t = $id('auth-sync-text'), c = $id('auth-sync-corto');
        if (e && t && t.textContent !== e[1]) { t.textContent = e[1]; if (c) c.textContent = e[2] || ''; }
        caja.classList.toggle('largo', !!(e && e[2]));
    }
    pintarAvisos();
}

const boton = (texto, attrs, clase = '') => `<button type="button" class="btn sm ${clase}" ${attrs}>${texto}</button>`;
function avisoRevision(x) {
    const op = x.op, kind = op.t === 'op', signo = kind ? (op.tipo === 'tp' ? 1 : -1) : (op.kind === 'deposits' ? 1 : -1);
    const vale = v => kind ? formatAmount(signo * v.value, { showSign: true }) : Suite.fmt.signo(signo * v.amount);
    const cual = x.mia || op.base || {}, fecha = Suite.fmt.fecha(kind ? op.fecha : (cual.date || hoyKey()), { min: 1 });
    const nombre = kind ? (cual.asset && cual.asset !== '---' ? cual.asset : 'Sin activo') : (op.kind === 'deposits' ? 'Depósito' : 'Retiro');
    const attrs = c => `data-rev="${c}" data-clave="${escapeHtml(x.clave)}"`;
    if (x.motivo === 'dudosa') {
        return tira('warn', `<b>No sabemos si llegó a subirse.</b> ${escapeHtml(nombre)} ${x.mia ? vale(x.mia) : ''}, ${fecha}.`, boton('Subir', attrs('mia')) + boton('Descartar', attrs('nube')), 'dos');
    }
    const lista = kind ? (__remotos.get(op.fecha) || {})[op.tipo === 'tp' ? 'tps' : 'sls'] : (__capRemoto || {})[op.kind];
    const nube = (Array.isArray(lista) ? lista : []).find(y => String(y.id) === String(op.id));
    const dif = `${x.mia ? `Aquí, ${vale(x.mia)}` : 'Aquí la eliminaste'}${nube ? `; en la nube, ${vale(nube)}` : ''}`;
    return tira('warn', `<b>Cambió en otro equipo.</b> ${escapeHtml(nombre)}, ${fecha}. ${dif}.`, boton(x.mia ? 'Usar la mía' : 'Eliminarla', attrs('mia')) + boton('Dejar la de la nube', attrs('nube')), 'dos');
}
function tira(icono, html, botones, clase = '') {
    return `<div class="strip ${clase}${botones ? '' : ' solo'}" role="${clase.includes('bad') ? 'alert' : 'status'}">${Suite.ic(icono)}<div>${html}</div>${botones ? `<div class="strip-b">${botones}</div>` : ''}</div>`;
}
let __avisosHTML = '';
function pintarAvisos() {
    const caja = $id('avisos');
    if (!caja) return;
    const uid = uidActual(), nube = uidConNube(), n = uid ? porSubir(uid) : 0, h = [];
    const otra = boton('Reintentar', 'data-reintentar');
    if (!navigator.onLine) {
        h.push(tira('cloud', `<b>Sin conexión.</b> Lo que anotes se guarda ${DONDE}.${n ? ` ${plural(n, 'cambio pendiente', 'cambios pendientes')} de subir.` : ''}`, otra));
    } else if (__errorSubida && n) {
        h.push(__errorSubida === 'version' ? tira('warn', `<b>Actualiza la app.</b> Una versión más nueva guardó lo de Bybit. Lo que cambiaste sigue ${DONDE} y se subirá después.`, '', 'bad') : tira('warn', `<b>No se guardó en la nube.</b> ${n === 1 ? 'El cambio sigue' : `Los ${n} cambios siguen`} ${DONDE}.`, otra, 'bad'));
    } else if (uid && (window.__sinFirebase || (nube && __errorLectura))) {
        h.push(tira('cloud', `<b>No se pudo leer la nube.</b> Ves lo guardado ${DONDE}.`, otra));
    }
    if (uid) {
        const rev = Pendientes.porRevisar(uid);
        rev.slice(0, 3).forEach(x => h.push(avisoRevision(x)));
        if (rev.length > 3) h.push(tira('warn', `Y ${rev.length - 3} más por revisar.`));
        if (nube && Pendientes.contar('')) {
            h.push(tira('user', `<b>Tienes ${cuantosCambios('')} sin sesión.</b> ¿Las subimos a esta cuenta?`.replace(/(cambios? .*)¿Las/, '$1¿Los').replace(/¿L([ao])s subimos/, Pendientes.contar('') === 1 ? '¿L$1 subimos' : '$&'), boton('Subir', 'data-anon="subir"') + boton('Descartar', 'data-anon="descartar"'), 'dos'));
        }
    } else if (navigator.onLine && ((window._firebase && window._firebase.authReady) || window.__sinFirebase)) {
        h.push(tira('user', `<b>Sin sesión.</b> Lo que anotes queda solo ${DONDE}.`, Suite.enApp || window.__sinFirebase ? '' : boton('Entrar', 'onclick="openAuthModal(\'login\')"')));
    }
    if (alMomento && uid && !__cuadra && !__huboLectura) h.push(tira('info', '<b>Puede faltar lo último.</b> Se completa al leer la nube.', ''));
    if (window.BybitUI && nube) BybitUI.tiras().forEach(([icono, texto, rotulo, que, mala]) => h.push(tira(icono, texto, boton(rotulo, `data-bybit="${escapeHtml(que)}"`), mala ? 'bad' : '')));
    if (__calculado && !__leyendoNube && (!nube || __huboLectura) && !(alMomento && uid && !__huboLectura && navigator.onLine) && !hayBybit() && !capitalConfig.initial && !getDeposits().length && !getWithdrawals().length && !Object.values(__lastJournalsCache).some(hasTrades)) {
        h.push(`<div class="aviso-nueva">${tira('info', '<b>Cuenta nueva.</b> Añade un depósito para ver tu capital.', boton('Añadir', 'onclick="openCapMoveModal(\'deposits\')"'))}</div>`);
    }
    const html = h.join('');
    if (html !== __avisosHTML) { __avisosHTML = html; caja.innerHTML = html; }
}

// ==================== LEER LA NUBE ====================
const deCache = (snap) => !!(snap && snap.metadata && snap.metadata.fromCache);
let _unsubscribeJournalCollectionListener = null;
let __coleccionEntera = false;            // este listener ya entregó la colección completa desde la nube: a partir de ahí basta con lo que cambia
let _unsubscribeCapitalConfigListener = null;
let _unsubscribeJournalListener = null;
let __turnoDia = 0;
let __leyendoColeccion = null;

// Varios días a la vez. completa: es TODO lo que hay en la nube, así que lo que falta ya no existe.
// desde: valor de __reloj al pedir la lectura; lo que se supo después manda.
function recibirColeccion(docs, completa, desde = Infinity) {
    let cambio = false;
    const vigente = k => (__tick.get(k) || 0) <= desde;
    for (const [k, d] of docs) if (/^\d{4}-\d\d-\d\d$/.test(k) && vigente(k)) cambio = recibirDia(k, d) || cambio;
    if (completa) {
        const resto = new Set([...getLocalTradingKeys(), ...__remotos.keys()]);
        resto.forEach(k => { if (!docs.has(k) && vigente(k) && __remotos.get(k) !== null) cambio = recibirDia(k, null) || cambio; });
        __coleccionViva = __huboLectura = true;
        __errorLectura = false;
    }
    return cambio;
}

function ensureJournalCollectionListener() {
    const uid = uidConNube();
    if (!uid) return;
    ensureCapitalConfigListener();
    escucharBybit();
    if (_unsubscribeJournalCollectionListener) return;
    const collRef = window.firebaseFirestoreCollection(window._firebase.db, 'users', uid, 'journals');
    __coleccionEntera = false;
    _unsubscribeJournalCollectionListener = window.firebaseFirestoreOnSnapshot(
        collRef,
        (snapshot) => {
            if (uidConNube() !== uid || __borrando) return;
            // De la caché (sin red) solo vale lo que sí trae: que falte un día no significa que se borrara.
            const deNube = !deCache(snapshot);
            let cambio = false;
            if (deNube && __coleccionEntera && __coleccionViva) {
                snapshot.docChanges().forEach(c => { if (/^\d{4}-\d\d-\d\d$/.test(c.doc.id)) cambio = recibirDia(c.doc.id, c.type === 'removed' ? null : c.doc.data() || {}) || cambio; });
                __errorLectura = false;
            } else cambio = recibirColeccion(new Map(snapshot.docs.map(d => [d.id, d.data() || {}])), deNube);
            __coleccionEntera = deNube;
            if (cambio) repintar(); else pintarSync();
        },
        (err) => {
            console.warn('Listener de diarios cancelado:', err);
            _unsubscribeJournalCollectionListener = null;
            __coleccionViva = false;
        }
    );
}

function cleanupJournalCollectionListener() {
    [_unsubscribeJournalCollectionListener, _unsubscribeCapitalConfigListener, _unsubscribeJournalListener].forEach(f => { try { if (f) f(); } catch (e) { /* ignore */ } });
    soltarBybit();
    _unsubscribeJournalCollectionListener = _unsubscribeCapitalConfigListener = _unsubscribeJournalListener = null;
    __turnoDia++;
}

// Capital inicial, modo y movimientos (users/{uid}/config/capital)
function ensureCapitalConfigListener() {
    const uid = uidConNube();
    if (!uid || _unsubscribeCapitalConfigListener) return;
    const docRef = window.firebaseFirestoreDoc(window._firebase.db, 'users', uid, 'config', 'capital');
    _unsubscribeCapitalConfigListener = window.firebaseFirestoreOnSnapshot(
        docRef,
        (snap) => {
            if (uidConNube() !== uid || __borrando || !snap) return;
            if (!snap.exists()) { if (capConocido(uid) && !(snap.metadata || {}).fromCache) recibirCapital({}, {}); return; }   // se quitó en otro equipo
            recibirCapital(snap.data() || {}, snap.metadata || {});
        },
        (err) => {
            console.warn('Listener de capital config cancelado:', err);
            _unsubscribeCapitalConfigListener = null;
        }
    );
}

// ¿Este dispositivo ya vio un capital inicial en la nube de esa cuenta? Entonces, si allí ya no está, es que se quitó: lo de aquí no se vuelve a subir.
// Si nunca lo vio, vale lo de aquí
const CAP_VISTO = 'jornada_capital_visto';
const capConocido = uid => { try { return !!uid && localStorage.getItem(CAP_VISTO) === uid; } catch (e) { return false; } };
function recibirCapital(data, meta) {
    const antes = JSON.stringify([capitalConfig, displayPreference.mode]);
    const falta = capConocido(uidActual()) && !meta.fromCache && !meta.hasPendingWrites ? 0 : capitalConfig.initial;
    capitalConfig.initial = sanitizeCapitalValue(data.initialCapital ?? data.initial, falta);
    if (!meta.fromCache && (data.initialCapital ?? data.initial) !== undefined && uidActual()) try { localStorage.setItem(CAP_VISTO, uidActual()); } catch (e) { /* ignore */ }
    if (data.displayMode === 'dollars' || data.displayMode === 'percent') {
        displayPreference.mode = data.displayMode;
        try { localStorage.setItem(DISPLAY_PREF_KEY, JSON.stringify(displayPreference)); } catch (e) { /* ignore */ }
    }
    // Un documento a medias (eco local o caché) no significa que no haya movimientos
    const parcial = meta.fromCache || meta.hasPendingWrites, lista = k => Array.isArray(data[k]) ? data[k] : parcial ? ((__capRemoto || capitalConfig)[k] || []) : [];
    __capRemoto = { deposits: lista('deposits'), withdrawals: lista('withdrawals') };
    refrescarCapital();
    if (antes === JSON.stringify([capitalConfig, displayPreference.mode])) return;
    if (aTrozos()) return;
    refreshDisplayModeUI();
    renderUI();
    scheduleCapitalRecalc(0);
}
// Movimientos = nube (o lo guardado aquí) + pendientes propios
function refrescarCapital() {
    const m = Pendientes.mezclarCapital(__capRemoto || capitalConfig, Pendientes.movimientos(uidActual()), { optimista: true });
    capitalConfig.deposits = m.deposits;
    capitalConfig.withdrawals = m.withdrawals;
    saveCapitalLocal();
    if (aTrozos()) return;
    pintarCapitalInicial(capitalConfig.initial);
    updateCapMoveUI();
}

// Todos los días de una vez. Mientras el listener de la colección siga vivo no hace falta repetirlo.
function leerColeccion() {
    const uid = uidConNube();
    if (!uid) return Promise.resolve(false);
    if (__coleccionViva) return Promise.resolve(true);
    if (!navigator.onLine) return Promise.resolve(false);
    if (__leyendoColeccion) return __leyendoColeccion;
    const desde = __reloj;
    const esta = __leyendoColeccion = (async () => {
        try {
            const mod = await ensureFirestoreModule();
            if (!mod) return false;
            const snap = await conLimite(mod.getDocs(mod.collection(window._firebase.db, 'users', uid, 'journals')));
            if (uidConNube() !== uid || __borrando || deCache(snap)) return false;
            const docs = new Map();
            snap.forEach(d => docs.set(d.id, d.data() || {}));
            if (recibirColeccion(docs, true, desde) && !aTrozos()) renderUI();
            return true;
        } catch (err) {
            console.warn('No se pudieron leer todos los diarios', err);
            return false;
        } finally { if (__leyendoColeccion === esta) __leyendoColeccion = null; }
    })();
    return esta;
}

// Todos los días tal como se ven: nube + pendientes; sin nube, lo guardado en el teléfono + pendientes
async function fetchAllJournalsMerged() {
    await leerColeccion();
    const keys = __coleccionViva ? [...__remotos.keys()].filter(k => __remotos.get(k)) : getLocalTradingKeys();
    const merged = {};
    new Set([...keys, ...Pendientes.fechas(uidActual()), datePicker.value]).forEach(k => {
        merged[k] = normalizeJournalData(k === datePicker.value ? currentData : conPendientes(k, baseDia(k)));
    });
    return merged;
}

// Lee el día abierto y deja un listener en él. Devuelve true si la nube contestó.
async function loadDataFirestore() {
    const date = datePicker.value, turno = ++__turnoDia;
    // Soltar el listener anterior AL EMPEZAR: mientras se espera la lectura seguiría avisando del día viejo
    if (_unsubscribeJournalListener) { try { _unsubscribeJournalListener(); } catch (e) { /* ignore */ } _unsubscribeJournalListener = null; }
    const uid = uidConNube();
    if (!uid) return false;
    const vigente = () => turno === __turnoDia && datePicker.value === date && uidConNube() === uid && !__borrando;
    ensureJournalCollectionListener();
    const docRef = window.firebaseFirestoreDoc(window._firebase.db, 'users', uid, 'journals', date);
    const desde = __reloj;
    let ok = false;
    try {
        const snap = await conLimite(window.firebaseFirestoreGetDoc(docRef));
        if (!vigente()) return false;
        ok = !deCache(snap);
        if ((ok || snap.exists()) && (__tick.get(date) || 0) <= desde) recibirDia(date, snap.exists() ? snap.data() : null);
        repintar();
    } catch (err) {
        if (!vigente()) return false;
        console.warn('No se pudo leer el día en la nube', err);
    }
    _unsubscribeJournalListener = window.firebaseFirestoreOnSnapshot(
        docRef,
        (docSnap) => {
            if (!vigente()) return;
            if (!docSnap.exists() && deCache(docSnap)) return;   // sin red: no significa que se borrara
            if (recibirDia(date, docSnap.exists() ? docSnap.data() : null)) repintar();
        },
        (err) => { console.warn('Listener del día cancelado:', err); }
    );
    return ok;
}

// ==================== BYBIT: LO QUE YA ESTÁ EN LA NUBE ====================
// Las operaciones de Bybit son operaciones normales con id >= 2^52; sus datos extra están en users/{uid}/bybit/{día}, «el libro».
// Aquí se lee y se pinta; lo que escribe está en bybit-sync.js. Sin users/{uid}/bybit/estado no se pide nada más y Jornada se ve como siempre.
const BYBIT_BASE = 2 ** 52, BYBIT_VERSION = 1;
const esBybit = (id) => Number(id) >= BYBIT_BASE;
// sabe: la nube ya contestó si hay registro o no
let __bybit = { sabe: false, estado: null, fecha: '', libro: null, soltarEstado: null, soltarLibro: null };
const hayBybit = () => !!__bybit.estado;
const hechosDe = (id) => { const L = hayBybit() && __bybit.fecha === datePicker.value && __bybit.libro && (__bybit.libro.ops || {})[id]; return L && L.h ? L : null; };
function escucharBybit() {
    const uid = uidConNube();
    if (!uid || __bybit.soltarEstado) return;
    __bybit.soltarEstado = window.firebaseFirestoreOnSnapshot(
        window.firebaseFirestoreDoc(window._firebase.db, 'users', uid, 'bybit', 'estado'),
        (snap) => {
            if (uidConNube() !== uid || (!snap.exists() && deCache(snap))) return;
            const habia = hayBybit(), antes = __bybit.estado;
            if (!deCache(snap)) __bybit.sabe = true;
            __bybit.estado = snap.exists() ? snap.data() || {} : null;
            if (hayBybit()) escucharLibro(); else { if (habia) soltarLibro(); if (alMomento && __bybit.sabe) ResumenHoy.quitaLibro(); }
            if (habia !== hayBybit() && !aTrozos()) renderUI();
            if (window.BybitUI) BybitUI.estadoNube(antes);
        },
        (err) => {                                                             // sin permiso: como si no hubiera Bybit. Al pulsar Guardar se prueba y se dice
            __bybit.soltarEstado = null;
            if (err && err.code === 'permission-denied') { __bybit.sabe = true; if (window.BybitUI) BybitUI.estadoNube(null); }
        });
}
function escucharLibro() {
    const uid = uidConNube(), fecha = datePicker.value;
    if (!uid || !hayBybit() || __bybit.fecha === fecha) return;
    soltarLibro();
    __bybit.fecha = fecha;
    __bybit.soltarLibro = window.firebaseFirestoreOnSnapshot(
        window.firebaseFirestoreDoc(window._firebase.db, 'users', uid, 'bybit', fecha),
        (snap) => {
            if (uidConNube() !== uid || __bybit.fecha !== fecha || (!snap.exists() && deCache(snap))) return;
            __bybit.libro = snap.exists() ? snap.data() : null;
            if (alMomento) ResumenHoy.ponLibro(uid, { [fecha]: __bybit.libro }, [hoyKey(), fecha]);
            if (!aTrozos()) renderUI();
            pintarAvisos();
        },
        () => { /* el día se ve igual, sin los datos extra */ });
}
function soltarLibro() {
    try { if (__bybit.soltarLibro) __bybit.soltarLibro(); } catch (e) { /* ignore */ }
    __bybit.soltarLibro = __bybit.libro = null;
    __bybit.fecha = '';
}
// Solo si aquí se entiende lo guardado y no se está quitando
const bybitActivo = () => !!window.BybitUI && BybitUI.guardado();
function soltarBybit() {
    soltarLibro();
    try { if (__bybit.soltarEstado) __bybit.soltarEstado(); } catch (e) { /* ignore */ }
    __bybit = { sabe: false, estado: null, fecha: '', libro: null, soltarEstado: null, soltarLibro: null };
}
// Un registro escrito por una versión más nueva: se enseña, pero no se toca
function bybitSinTocar() {
    if (!hayBybit() || !(Number(__bybit.estado.v) > BYBIT_VERSION)) return false;
    showToast('Actualiza la app para cambiar esta operación.', 'info', 5000);
    return true;
}

// ==================== CAPITAL ====================
function sanitizeCapitalValue(val, fallback = 0) {
    const n = Number(val);
    if (!Number.isFinite(n) || n < 0) return fallback;
    return n;
}
// Saldo sin signo delante. Con % solo cambia el símbolo.
const saldo = (v) => getDisplayMode() === 'percent' ? Suite.fmt.pct(v) : Suite.fmt.usd(v);

// El capital inicial se ve en un <output> y vive en el campo oculto #capital-input
function pintarCapitalInicial(v) {
    const input = $id('capital-input'), out = $id('capital-initial-display');
    if (input) input.value = v;
    if (out) out.textContent = saldo(Number(v) || 0);
}

// Teléfono primero y luego la nube. Devuelve true si la nube contestó.
async function loadCapitalConfig(forceRemote = false) {
    const guardado = Suite.leerJSON(CAPITAL_STORAGE_KEY);
    if (guardado && !__capRemoto) {
        capitalConfig.initial = sanitizeCapitalValue(guardado.initial, capitalConfig.initial);
        if (Array.isArray(guardado.withdrawals)) capitalConfig.withdrawals = guardado.withdrawals;
        if (Array.isArray(guardado.deposits)) capitalConfig.deposits = guardado.deposits;
    }
    refrescarCapital();
    const uid = uidConNube();
    if (!uid) return false;
    try {
        const docRef = window.firebaseFirestoreDoc(window._firebase.db, 'users', uid, 'config', 'capital');
        const snap = await conLimite(window.firebaseFirestoreGetDoc(docRef));
        if (uidConNube() !== uid || __borrando) return false;
        if (snap.exists()) recibirCapital(snap.data() || {}, snap.metadata || {});
        else if (deCache(snap)) return false;
        else {
            if (capConocido(uid)) capitalConfig.initial = 0;
            __capRemoto = { deposits: [], withdrawals: [] };
            refrescarCapital();
            if (forceRemote) window.firebaseFirestoreSetDoc(docRef, { initialCapital: capitalConfig.initial }, { merge: true }).catch(err => console.warn('No se pudo crear el capital en Firestore', err));
        }
        return true;
    } catch (err) {
        console.warn('No se pudo cargar capital desde Firestore', err);
        return false;
    }
}

async function saveCapitalConfigRemote(value) {
    if (!hasFirestore()) return;
    const uid = window._firebase.uid;
    if (!uid) return;
    try {
        const docRef = window.firebaseFirestoreDoc(window._firebase.db, 'users', uid, 'config', 'capital');
        // merge:true para no borrar displayMode / withdrawals del mismo doc
        await window.firebaseFirestoreSetDoc(docRef, { initialCapital: value }, { merge: true });
    } catch (err) {
        console.warn('No se pudo guardar capital en Firestore', err);
    }
}
function persistCapitalConfig(value) {
    capitalConfig.initial = sanitizeCapitalValue(value, capitalConfig.initial);
    saveCapitalLocal();
    saveCapitalConfigRemote(capitalConfig.initial);
    pintarCapitalInicial(capitalConfig.initial);
    scheduleCapitalRecalc(0);
}
function setupCapitalInput() {
    const input = $id('capital-input');
    if (!input) return;
    input.addEventListener('change', () => {
        const val = Suite.leerNumero(input.value);
        if (!Number.isFinite(val) || val < 0) {
            showToast('Ingresa un capital inicial válido', 'error');
            pintarCapitalInicial(capitalConfig.initial);
        } else if (Math.abs(val - capitalConfig.initial) >= 1e-6) { if (esperaNube()) pintarCapitalInicial(capitalConfig.initial); else persistCapitalConfig(val); }
    });
}

// ==================== MOVIMIENTOS DE CAPITAL ====================
// `prefix` forma los ids: deposit-amount, withdraw-list…
const CAP_MOVE_CFG = {
    withdrawals: { prefix: 'withdraw', chip: 'withdraw-total-chip', noun: 'retiro', Noun: 'Retiro', idp: 'w', signo: -1, emptyMsg: 'Aún no has registrado retiros.' },
    deposits: { prefix: 'deposit', chip: 'deposit-total-chip', noun: 'depósito', Noun: 'Depósito', idp: 'd', signo: 1, emptyMsg: 'Aún no has registrado depósitos.' }
};
function escapeHtml(str) {
    return String(str == null ? '' : str)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

// Cambia el HTML solo si es otro y devuelve el foco al mismo control (los que se repintan llevan data-k)
function repinta(el, html) {
    if (!el || el.__html === html) return;
    const a = document.activeElement, dentro = !!a && a !== el && el.contains(a), k = dentro && a.dataset ? a.dataset.k : '';
    el.__html = html;
    el.innerHTML = html;
    if (!dentro) return;
    // Si el control ya no está (se borró su fila), el foco va al primero que quede o a la propia zona: nunca se pierde
    const b = (k && [...el.querySelectorAll('[data-k]')].find(x => x.dataset.k === k)) || el.querySelector('button') || el;
    if (b === el) el.tabIndex = -1;
    b.focus({ preventScroll: true });
}

// Mismo camino que las operaciones: primero se apunta el cambio, luego se ve y se sube
function aplicarMovimientos(cambios) {
    const uid = uidActual(), antes = netMovements();
    try {
        if (!Pendientes.apuntar(cambios.map(c => ({ t: 'mov', uid, ...c })))) { avisoTelefonoLleno(); return false; }
    } catch (e) { console.error('Movimiento no anotado', e); showToast('No se pudo anotar el movimiento.', 'error', 5000); return false; }
    cambioMio();
    if (!__capRemoto) {
        const m = Pendientes.mezclarCapital(capitalConfig, cambios.map((c, i) => ({ t: 'mov', n: 'v' + i, uid, kind: c.kind, acc: c.acc, id: String(c.id), e: c.e && Pendientes.mov(c.e), base: c.base && Pendientes.mov(c.base) })), { optimista: true });
        capitalConfig.deposits = m.deposits; capitalConfig.withdrawals = m.withdrawals;
    }
    refrescarCapital();
    sumaMio({ capital: netMovements() - antes, movs: cambios });
    if (aTrozos()) { pintarCapitalInicial(capitalConfig.initial); updateCapMoveUI(); }         // lo suyo se ve ya
    scheduleCapitalRecalc(0);
    pintarCalculos();
    subirPendientes({ manual: true });
    return true;
}

// Totales de las filas de Capital y listas de la hoja
function updateCapMoveUI() {
    Object.keys(CAP_MOVE_CFG).forEach(kind => {
        const cfg = CAP_MOVE_CFG[kind], n = $id(cfg.prefix + '-count'), chip = $id(cfg.chip);
        if (chip) chip.textContent = Suite.fmt.signo(cfg.signo * totalMovements(kind));
        if (n) n.textContent = getMovements(kind).length;
        renderCapMoveList(kind);
    });
}

function renderCapMoveList(kind) {
    const cfg = CAP_MOVE_CFG[kind], total = $id(cfg.prefix + '-modal-total');
    if (total) total.textContent = Suite.fmt.usd(totalMovements(kind));
    const list = getMovements(kind).slice().reverse().sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    repinta($id(cfg.prefix + '-list'), list.map(m => {
        const v = Number(m.amount) || 0, f = /^\d{4}-\d\d-\d\d$/.test(m.date || '') ? Suite.fmt.fecha(m.date, { dia: 0, anio: 1 }) : 'Sin fecha';
        const suyo = String(m.id).startsWith('bb_');
        return `<div class="mv"><b>${Suite.fmt.signo(cfg.signo * v)}</b><div class="t">${escapeHtml(m.note || (suyo ? 'De Bybit' : 'Sin nota'))}<small>${f}${suyo ? ', Bybit' : ''}</small></div>${suyo ? '' : `<button type="button" class="ib" data-k="m${escapeHtml(m.id)}" data-borra-mov="${escapeHtml(m.id)}" data-kind="${kind}" aria-label="Eliminar ${cfg.noun} de ${Suite.fmt.usd(v)}">${Suite.ic('trash')}</button>`}</div>`;
    }).join('') || `<p class="empty">${cfg.emptyMsg}</p>`);
    const aviso = $id('mov-bybit');
    if (aviso) aviso.classList.toggle('hidden', !hayBybit());
}

// Una hoja con dos pestañas; cada panel conserva su id *-modal-overlay y .hidden
function openCapMoveModal(kind) {
    Object.keys(CAP_MOVE_CFG).forEach(k => {
        const p = CAP_MOVE_CFG[k].prefix, on = k === kind, tab = $id(p + '-tab');
        $id(p + '-modal-overlay').classList.toggle('hidden', !on);
        if (tab) { tab.setAttribute('aria-selected', String(on)); tab.tabIndex = on ? 0 : -1; }
        if (!on) return;
        $id(p + '-date').value = hoyKey();
        $id(p + '-amount').value = $id(p + '-note').value = '';
        applyValidationErrors($id(p + '-modal-overlay'), {});
        pintarLectura($id(p + '-amount'));
        $id(p + '-ok').innerHTML = '';
        renderCapMoveList(k);
    });
    if (Suite.hoja.abierta() !== 'hoja-mov') Suite.hoja.abrir('hoja-mov', { foco: Suite.esEscritorio() ? `#${CAP_MOVE_CFG[kind].prefix}-amount` : '', alCerrar: () => { $id('deposit-modal-overlay').classList.add('hidden'); $id('withdraw-modal-overlay').classList.add('hidden'); } });
}
function closeCapMoveModal(kind) {
    if (!$id(CAP_MOVE_CFG[kind].prefix + '-modal-overlay').classList.contains('hidden')) Suite.hoja.cerrar(undefined, 'hoja-mov');
}

function submitCapMove(kind) {
    const cfg = CAP_MOVE_CFG[kind], panel = $id(cfg.prefix + '-modal-overlay'), ok = $id(cfg.prefix + '-ok');
    const amountEl = $id(cfg.prefix + '-amount'), dateEl = $id(cfg.prefix + '-date'), noteEl = $id(cfg.prefix + '-note');
    const amount = Math.round(Suite.leerNumero(amountEl.value) * 100) / 100;
    ok.innerHTML = '';
    applyValidationErrors(panel, {});
    if (!(amount > 0)) { applyValidationErrors(panel, { value: 'Escribe un monto mayor que 0.' }, { value: '#' + cfg.prefix + '-amount' }); return; }
    const m = { id: cfg.idp + Date.now() + Math.floor(Math.random() * 1000), date: dateEl.value || hoyKey(), amount, note: noteEl.value.trim().slice(0, 200) };
    if (!aplicarMovimientos([{ kind, acc: 'add', id: m.id, e: m }])) return;
    amountEl.value = noteEl.value = '';
    pintarLectura(amountEl);
    ok.innerHTML = `${Suite.ic('ok')}<span>${cfg.Noun} de ${Suite.fmt.usd(amount)} registrado.</span>`;
    showToast(`${cfg.Noun} de ${Suite.fmt.usd(amount)} registrado`, 'success', 4500, () => { ok.innerHTML = ''; aplicarMovimientos([{ kind, acc: 'del', id: m.id, base: m }]); });
}

async function deleteCapMove(kind, id) {
    const cfg = CAP_MOVE_CFG[kind], m = getMovements(kind).find(x => String(x.id) === String(id)), uid = uidActual();
    if (!m) return;
    const f = m.date ? ` del ${Suite.fmt.fecha(m.date, { dia: 0 })}` : '';
    const ok = await showConfirmModal(`${Suite.fmt.usd(Number(m.amount) || 0)}${f}. Tu capital actual cambia en esa cantidad.`, { titulo: `Eliminar ${cfg.noun}` });
    if (!ok || uidActual() !== uid || !aplicarMovimientos([{ kind, acc: 'del', id: m.id, base: m }])) return;
    $id(cfg.prefix + '-ok').innerHTML = '';
    showToast(`${cfg.Noun} eliminado`, 'success', 4500, () => aplicarMovimientos([{ kind, acc: 'add', id: m.id, e: m }]));
}

// ==================== CÁLCULOS ====================
function normalizeTradeEntry(item, idx, type) {
    const safeValue = Number(item && item.value);
    const value = Number.isFinite(safeValue) ? Math.abs(safeValue) : 0;
    const id = (item && (item.id || item.id === 0)) ? Number(item.id) : idx;
    const out = {
        id: Number.isFinite(id) ? id : idx,
        value,
        asset: (item && item.asset ? String(item.asset).trim().toUpperCase() : '---') || '---',
        type
    };
    // Detalles opcionales: solo conservamos lo que esté presente y bien formado.
    const det = sanitizeDetails(item && item.details);
    if (det) out.details = det;
    return out;
}
// Devuelve un objeto details "limpio" o null si está vacío.
// Campos aceptados: side, leverage, entry, sl, targets[], notes. También t1/t2/t3, de datos antiguos.
function sanitizeDetails(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const out = {};

    const side = String(raw.side || '').toUpperCase();
    if (side === 'LONG' || side === 'SHORT') out.side = side;

    ['leverage', 'entry', 'sl'].forEach(k => {
        const v = Number(raw[k]);
        if (Number.isFinite(v) && v > 0) out[k] = v;
    });

    // Targets: preferir array `targets`. Si no existe, intentar t1, t2, ...
    let targets = [];
    if (Array.isArray(raw.targets)) {
        targets = raw.targets.map(Number).filter(v => Number.isFinite(v) && v > 0);
    } else {
        for (let i = 1; i <= 99; i++) {
            const v = Number(raw['t' + i]);
            if (Number.isFinite(v) && v > 0) targets.push(v);
            else if (raw['t' + i] === undefined) break; // no más slots t<i>
        }
    }
    if (targets.length) out.targets = targets;

    if (raw.notes != null) {
        const n = String(raw.notes).trim().slice(0, 500);
        if (n) out.notes = n;
    }
    return Object.keys(out).length ? out : null;
}
function normalizeJournalData(data) {
    return {
        tps: Array.isArray(data && data.tps) ? data.tps.map((it, idx) => normalizeTradeEntry(it, idx, 'tp')) : [],
        sls: Array.isArray(data && data.sls) ? data.sls.map((it, idx) => normalizeTradeEntry(it, idx, 'sl')) : []
    };
}
function hasTrades(data) {
    if (!data) return false;
    return (Array.isArray(data.tps) && data.tps.length > 0) || (Array.isArray(data.sls) && data.sls.length > 0);
}
function computeCapitalTimelineFromJournals(journalMap) {
    const keys = Object.keys(journalMap || {}).sort();
    const timeline = [];
    let cumulativeNet = 0;

    // Salvaguarda: con capital inicial 0 (o inválido) la base es 0 y el %
    // relativo queda en 0 — nunca dividimos por cero (sin NaN/Infinity).
    const baseCapital = Number(capitalConfig.initial) > 0 ? Number(capitalConfig.initial) : 0;

    for (const dateKey of keys) {
        const data = journalMap[dateKey];
        if (!data) continue;
        const tpSum = (data.tps || []).reduce((acc, tp) => acc + (Number(tp.value) || 0), 0);
        const slSum = (data.sls || []).reduce((acc, sl) => acc + (Number(sl.value) || 0), 0);
        const dailyNet = tpSum - slSum;
        if (!dailyNet) continue;

        cumulativeNet += dailyNet;
        const capital = baseCapital + cumulativeNet;
        const relativePct = baseCapital > 0 ? (cumulativeNet / baseCapital) * 100 : 0;

        timeline.push({
            dateKey,
            cumulativeNet,
            capital,
            relativePct
        });
    }

    return timeline;
}
function getCapitalSnapshot() {
    // Depósitos suman y retiros restan del dinero disponible (capital actual),
    // pero NO afectan el % de rendimiento (relativePct mide solo el P&L de trading).
    const net = netMovements(); // depósitos − retiros
    const base = {
        capital: capitalConfig.initial + net,
        relativePct: 0,
        cumulativeNet: 0
    };
    if (!capitalTimeline || capitalTimeline.length === 0) return base;
    const last = capitalTimeline[capitalTimeline.length - 1];
    return Object.assign({}, last, { capital: last.capital + net });
}

function renderCapitalDisplays(netForDay = null) {
    const snap = getCapitalSnapshot(), pct = snap.relativePct, abs = $id('capital-abs-display'), pctEl = $id('capital-pct-display');
    Suite.cifra(abs, snap.capital, { modo: modo(), color: false });
    if (pctEl) pctEl.innerHTML = capitalConfig.initial > 0 ? `<b>${Suite.pnl(pct, '%')}</b> por trading, sin contar movimientos` : 'Sin capital inicial, el rendimiento queda en 0%';
    document.querySelectorAll('[data-capital]').forEach(el => { el.textContent = saldo(snap.capital); });
    Suite.cifra($id('main-profit-display'), netForDay === null ? getCurrentNet() : netForDay, { modo: modo() });
}

function scheduleCapitalRecalc(delay = 200) {
    if (__capitalRecalcTimer) clearTimeout(__capitalRecalcTimer);
    __capitalRecalcTimer = setTimeout(() => {
        __capitalRecalcTimer = null;
        recalcCapitalTimeline();
    }, delay);
}
function getCurrentNet() {
    const tpTotal = currentData.tps.reduce((acc, curr) => acc + (Number(curr.value) || 0), 0);
    const slTotal = currentData.sls.reduce((acc, curr) => acc + (Number(curr.value) || 0), 0);
    return tpTotal - slTotal;
}
function buildDailyCapitalSeries(initial, journals) {
    const sorted = Object.keys(journals || {}).sort();
    if (sorted.length === 0) return [];

    const start = new Date(sorted[0] + 'T00:00:00');
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    // Limitar a "hoy o último día con datos", lo que sea más reciente
    const lastDataDate = new Date(sorted[sorted.length - 1] + 'T00:00:00');
    const end = today >= lastDataDate ? today : lastDataDate;

    const series = [];
    let cum = 0;
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
        const key = localDateKey(d);
        const data = journals[key];
        let dailyNet = 0;
        if (data) {
            const tp = (data.tps || []).reduce((s, it) => s + (Number(it.value) || 0), 0);
            const sl = (data.sls || []).reduce((s, it) => s + (Number(it.value) || 0), 0);
            dailyNet = tp - sl;
            cum += dailyNet;
        }
        // Reflejar depósitos (suben) y retiros (bajan) en la gráfica
        series.push({ dateKey: key, capital: initial + cum + netMovementsUpTo(key), dailyNet });
    }
    return series;
}

async function recalcCapitalTimeline() {
    if (__leyendoNube) return;                               // se calcula al terminar la lectura: nada de ceros falsos
    if (__isCalculatingCapital) { __otroCalculo = true; return; }
    __isCalculatingCapital = true;
    try {
        do {
            __otroCalculo = false;
            const journals = await fetchAllJournalsMerged();
            if (__leyendoNube) return;
            __lastJournalsCache = journals;
            // Al llegar desde el [+] de otra página la hoja se abre antes de tener los días
            if (Suite.hoja.abierta() === 'hoja-op' && !$id('op-recientes').contains(document.activeElement)) pintarRecientes();
            __calculado = true;
            capitalTimeline = computeCapitalTimelineFromJournals(journals);
        } while (__otroCalculo);
    } catch (err) {
        console.warn('No se pudo recalcular el capital', err);
    } finally {
        __isCalculatingCapital = false;
        pintarCalculos();
        pintarSync();
        if (alMomento && uidConNube() && !__leyendoNube && (__huboLectura || __errorLectura)) soltarPuerta();
    }
}
// Todo lo que sale de los días ya leídos
function pintarCalculos() {
    renderCapitalDisplays();
    renderStatsUI();
    generateSummaries();
    renderCapitalSparkline();
    escribirResumen();
    if (window.BybitUI) BybitUI.todo();                  // la diferencia con Bybit y lo que falta por decidir salen del capital y los días de ahora
}

// Resumen para la pantalla Hoy. No se escribe si los datos pueden estar a medias.
// Sin redondear al céntimo (solo se quita el ruido del cálculo): quien lo enseña ya redondea, y así Hoy y Mes suman igual que Jornada
function escribirResumen() {
    const uid = uidActual();
    if (!uid || !__calculado || __leyendoNube || __borrando || !(__huboLectura || __cacheFiable) || (window._firebase && !window._firebase.authReady && !(alMomento && __cambioMio))) return;       // sin confirmar la cuenta solo se escribe lo que él cambia aquí
    let r = resumenAhora();
    if (!__huboLectura) {
        // Con lo del teléfono no se escribe nada, salvo lo que él cambia aquí. Si Hoy sabe más que estos días, su cambio se suma a lo de Hoy: rehacerlo con ellos bajaría el neto de Hoy y del widget
        if (alMomento && !__cambioMio) return;
        const x = alMomento && __deHoy ? sobreElDeHoy(r) : null;
        r = x ? { ...x, duda: 2 } : { ...r, duda: 1 };
    }
    try { localStorage.setItem(RESUMEN_KEY, JSON.stringify(r)); } catch (e) { /* sin espacio */ }
    ResumenHoy.avisa();
}
// Quita el ruido del cálculo: sin esto, un día que queda en cero puede dar 0.00000000000001
const r8 = v => Math.round(v * 1e8) / 1e8;
// El resumen que sale de los días y el capital que hay ahora en memoria
function resumenAhora() {
    const k = hoyKey(), d = __lastJournalsCache[k] || { tps: [], sls: [] }, por = computeStats(__lastJournalsCache).perDay, dias = {};
    Object.keys(por).forEach(x => { if (x.startsWith(k.slice(0, 7))) dias[x.slice(8)] = r8(por[x]); });
    return { v: 1, uid: uidActual(), at: Date.now(), mode: modo(), hoy: { k, tp: d.tps.length, sl: d.sls.length, neto: r8(por[k] || 0), mov: ResumenHoy.mov({ deposits: getDeposits(), withdrawals: getWithdrawals() }, k) }, capital: r8(getCapitalSnapshot().capital), mes: { k: k.slice(0, 7), dias } };
}

// --- ¿Lo que hay en el teléfono es lo mismo que dice Hoy? ---
// Un resumen de esta cuenta, de hoy y en el mismo modo, y el capital guardado también suyo
function deEsta(r) {
    const u = uidActual();
    if (!u || !r || r.v !== 1 || r.uid !== u || !r.hoy || r.hoy.k !== hoyKey() || r.mode !== modo() || Cierre.fue(u)) return false;
    try { return localStorage.getItem('jornada_capital_de') === u; } catch (e) { return false; }
}
// Mismas ganadas y perdidas, neto de hoy, capital y cada día del mes. Margen: medio céntimo
function mismas(r, n) {
    const igual = (a, b) => Math.abs(a - b) < .005, a = n.mes.dias, b = r.mes && r.mes.k === n.mes.k ? r.mes.dias : {}, k = Object.keys(a);
    return n.hoy.tp === r.hoy.tp && n.hoy.sl === r.hoy.sl && igual(n.hoy.neto, r.hoy.neto) && igual(n.capital, r.capital) && k.length === Object.keys(b).length && k.every(x => x in b && igual(a[x], b[x]));
}
// Al resumen que dejó Hoy, solo lo que él ha cambiado aquí. null: ya es otro día
function sobreElDeHoy(n) {
    const a = __alAbrir, k = n.mes.k, dias = {};
    if (a.hoy.k !== n.hoy.k) return null;
    for (const x of new Set([...Object.keys(a.mes.dias), ...Object.keys(n.mes.dias)])) {
        const v = (n.mes.dias[x] || 0) - (a.mes.dias[x] || 0), hoy = k + '-' + x === n.hoy.k;
        if (Math.abs(v) > 1e-9 || x in n.mes.dias !== x in a.mes.dias || hoy) dias[k + '-' + x] = { tp: hoy ? n.hoy.tp - a.hoy.tp : 0, sl: hoy ? n.hoy.sl - a.hoy.sl : 0, neto: v, n: x in n.mes.dias ? 1 : 0 };
    }
    const r = BybitJornada.parcheaResumen(__deHoy, { dias, capital: n.capital - a.capital });
    r.hoy.mov = n.hoy.mov || __deHoy.hoy.mov ? 1 : 0;
    r.at = n.at;
    return r;
}
// Al abrir, con lo del teléfono y lo que falte por subir. Cuadre o no se hacen las cuentas: si el velo se quita sin nube, debajo hay cifras completas y no un capital a medias
function saleAlMomento(resumen) {
    const uid = uidActual(), t = {};
    new Set([...getLocalTradingKeys(), ...Pendientes.fechas(uid)]).forEach(k => { t[k] = normalizeJournalData(conPendientes(k, baseDia(k))); });
    __lastJournalsCache = t;
    __calculado = true;
    capitalTimeline = computeCapitalTimelineFromJournals(t);
    pintarCalculos();
    const n = resumenAhora(), suyo = deEsta(resumen);
    __cuadra = suyo && !resumen.duda && mismas(resumen, n);
    if (suyo && !__cuadra && resumen.duda !== 1) { __deHoy = resumen; __alAbrir = n; }
    // La marca la ponen las cuatro páginas de la app. Sin ella la app se acaba de abrir aquí, y carga como siempre
    let dentro = false;
    try { dentro = sessionStorage.getItem('suite_dentro_v1') === '1'; sessionStorage.setItem('suite_dentro_v1', '1'); } catch (e) { /* sin almacén: como al abrir */ }
    if (__cuadra && dentro) soltarPuerta();
    pintarAvisos();
}
// Cambió algo él. Mientras no haya una lectura entera de la nube, el resumen queda en duda: si se va antes, se rehace
function cambioMio() {
    __cambioMio = true;
    if (alMomento && (__leyendoNube || !__huboLectura)) ResumenHoy.enDuda(uidActual(), __deHoy ? 2 : 1);
}
// Mientras se lee la nube no se rehace el resumen: lo de aquí puede estar a medias. Lo que él acaba de cambiar se suma al que hay, para que Hoy y el widget lo digan
// aunque se vaya antes de que acabe. La duda sigue puesta: con la nube se rehace entero. Es la diferencia de ese día con y sin su cambio, sobre lo mismo
function sumaMio({ fecha, antes, dia, capital = 0, movs = [] }) {
    if (!alMomento || !__leyendoNube && __huboLectura) return;
    let r = null;
    try { r = JSON.parse(localStorage.getItem(RESUMEN_KEY)); } catch (e) { /* como si no hubiera */ }
    // Lo primero del día: el resumen que hay es de ayer. Se empieza el de hoy en cero; mov: 1, porque aún no se sabe si hoy entró o salió dinero
    if (r && r.hoy && r.hoy.k < hoyKey()) {
        const k = hoyKey(), m = k.slice(0, 7);
        r.hoy = { k, tp: 0, sl: 0, neto: 0, mov: 1 };
        if (!r.mes || r.mes.k !== m) r.mes = { k: m, dias: {} };
        r.duda = Math.max(Number(r.duda) || 0, 1);
    }
    if (!deEsta(r)) return;
    const dias = {};
    if (fecha) {
        const a = { tps: antes.tps || [], sls: antes.sls || [] }, neto = d => computeStats({ [fecha]: d }).net;
        capital = neto(dia) - neto(a);
        dias[fecha] = { tp: dia.tps.length - a.tps.length, sl: dia.sls.length - a.sls.length, neto: capital, n: dia.tps.length + dia.sls.length ? 1 : 0 };
    }
    const x = BybitJornada.parcheaResumen(r, { dias, capital });
    if (movs.some(c => [c.e, c.base].some(m => m && m.date === x.hoy.k))) x.hoy.mov = 1;
    x.at = Date.now();
    try { localStorage.setItem(RESUMEN_KEY, JSON.stringify(x)); } catch (e) { /* sin espacio */ }
    ResumenHoy.avisa();
}
function borrarResumen() { try { localStorage.removeItem(RESUMEN_KEY); } catch (e) { /* ignore */ } ResumenHoy.avisa(); }

// ==================== ESTADÍSTICAS ====================
function computeStats(map) {
    const keys = Object.keys(map || {}).sort();
    let grossProfit = 0, grossLoss = 0, wins = 0, losses = 0, bestTrade = 0, worstTrade = 0;
    const dayNets = [];
    const perDay = {};
    for (const k of keys) {
        const d = map[k]; if (!d) continue;
        const tps = d.tps || [], sls = d.sls || [];
        let tpSum = 0, slSum = 0;
        tps.forEach(t => { const v = Number(t.value) || 0; tpSum += v; if (v > bestTrade) bestTrade = v; });
        sls.forEach(s => { const v = Number(s.value) || 0; slSum += v; if (v > worstTrade) worstTrade = v; });
        grossProfit += tpSum; grossLoss += slSum; wins += tps.length; losses += sls.length;
        if (tps.length || sls.length) {
            const net = r8(tpSum - slSum);      // sin restos de coma flotante: 0,3 - 0,1 - 0,2 no es un día en verde
            dayNets.push({ dateKey: k, net });
            perDay[k] = net;
        }
    }
    const totalTrades = wins + losses;
    const net = grossProfit - grossLoss;
    const winRate = totalTrades ? (wins / totalTrades * 100) : 0;
    const profitFactor = grossLoss > 0 ? (grossProfit / grossLoss) : (grossProfit > 0 ? Infinity : 0);
    const avgWin = wins ? grossProfit / wins : 0;
    const avgLoss = losses ? grossLoss / losses : 0;
    const greenDays = dayNets.filter(d => d.net > 0).length;
    const redDays = dayNets.filter(d => d.net < 0).length;
    let streak = 0, streakSign = 0;
    for (let i = dayNets.length - 1; i >= 0; i--) {
        const sg = Math.sign(dayNets[i].net);
        if (sg === 0) continue;
        if (streak === 0) { streakSign = sg; streak = 1; }
        else if (sg === streakSign) streak++;
        else break;
    }
    let bestDay = null, worstDay = null;
    dayNets.forEach(d => {
        if (!bestDay || d.net > bestDay.net) bestDay = d;
        if (!worstDay || d.net < worstDay.net) worstDay = d;
    });
    return {
        grossProfit, grossLoss, net, wins, losses, totalTrades, winRate, profitFactor,
        avgWin, avgLoss, greenDays, redDays, streak, streakSign, bestTrade, worstTrade,
        bestDay, worstDay, perDay, daysCount: dayNets.length
    };
}

// Una frase con los datos; cubre cuenta vacía, sin pérdidas, ganadora y perdedora
function fraseStats(s) {
    if (!s.totalTrades) return 'Aún no hay operaciones. Con la primera verás cuánto aciertas y cuánto ganas por cada dólar que pierdes.';
    const n = plural(s.totalTrades, 'operación', 'operaciones'), w = Math.round(s.winRate);
    if (!s.losses) return `Llevas ${n} y ninguna perdida.`;
    if (!s.wins) return `Llevas ${n} y todas perdidas. Revisa el tamaño antes de la próxima.`;
    if (!s.grossLoss || !s.grossProfit) return `Aciertas el ${w}% de tus operaciones.`;
    return s.profitFactor >= 1 ? `Aciertas el ${w}% y ganas $${Suite.fmt.num(s.profitFactor)} por cada dólar que pierdes.` : `Aciertas el ${w}%, pero pierdes $${Suite.fmt.num(1 / s.profitFactor)} por cada dólar que ganas.`;
}

function renderStatsUI() {
    const caja = $id('stats-kpis');
    if (!caja) return;
    const s = computeStats(__lastJournalsCache || {}), m = modo(), sg = v => Suite.fmt.signo(v, m), pnl = v => Suite.pnl(v, m);
    const cuantos = s.totalTrades ? `${plural(s.daysCount, 'día', 'días')}, ${plural(s.totalTrades, 'operación', 'operaciones')}, ${(s.totalTrades / s.daysCount).toFixed(1)} por día` : '';
    const cab = $id('stats-cabecera');
    if (cab) cab.textContent = cuantos || 'toda la cuenta';
    const trading = $id('stats-net');
    if (trading) trading.innerHTML = pnl(s.net);
    if (!s.totalTrades) {
        repinta(caja, __calculado ? `<div><div class="px bloque"><p class="say">${fraseStats(s)}</p></div><div class="px bloque-f"><button type="button" class="btn pri" data-registrar-op data-k="reg">Registrar operación</button></div></div>` : '<p class="empty" role="status">Cargando…</p>');
        return;
    }
    const mx = Math.max(s.avgWin, s.avgLoss, 1e-9), corta = k => Suite.fmt.fecha(k, { dia: 0 });
    const filas = [
        ['Profit factor', '', s.profitFactor === Infinity ? 'Sin pérdidas' : Suite.fmt.num(s.profitFactor)],
        ['Racha actual', '', s.streak ? `${plural(s.streak, 'día', 'días')} en ${s.streakSign > 0 ? 'verde' : 'rojo'}` : 'Sin racha'],
        ['Días en verde', '', `${s.greenDays} de ${s.daysCount} (${Math.round(s.greenDays / s.daysCount * 100)}%)`],
        ['Mejor día', corta(s.bestDay.dateKey), pnl(s.bestDay.net)],
        ['Peor día', corta(s.worstDay.dateKey), pnl(s.worstDay.net)],
        ['Mejor operación', '', pnl(s.bestTrade)],
        ['Peor operación', '', pnl(-s.worstTrade)],
        ['Ganado bruto', '', sg(s.grossProfit)],
        ['Perdido bruto', '', sg(-s.grossLoss)]
    ];
    const neto = sg(s.net), tono = s.net >= .005 ? 'up' : s.net <= -.005 ? 'down' : '';
    repinta(caja, `<div>
        <div class="px bloque"><p class="say">${fraseStats(s)}</p></div>
        <div class="px bloque-l only-m"><div class="lab">Neto acumulado</div><div class="num ${neto.length > 11 ? 'long' : ''} ${tono}">${tono ? Suite.tri(tono === 'up') : ''}<span>${neto}</span></div><div class="lab mute">${cuantos}</div></div>
        <div class="px bloque-l"><div class="ganadas"><span class="lab">Operaciones ganadas</span><b>${s.winRate.toFixed(0)}%</b></div><div class="split">${s.wins ? `<i class="u" style="flex:${s.wins}"></i>` : ''}${s.losses ? `<i class="d" style="flex:${s.losses}"></i>` : ''}</div><div class="splitk"><span>${s.wins} ${s.wins === 1 ? 'ganada' : 'ganadas'}</span><span>${s.losses} ${s.losses === 1 ? 'perdida' : 'perdidas'}</span></div></div>
        <div class="px bloque-l"><div class="cmp"><span>Ganancia media</span><i style="width:${s.avgWin / mx * 100}%;background:var(--up)"></i><b>${sg(s.avgWin)}</b><span>Pérdida media</span><i style="width:${s.avgLoss / mx * 100}%;background:var(--down)"></i><b>${sg(-s.avgLoss)}</b></div></div>
        </div><dl class="spec">${filas.map(([a, b, c]) => `<div><dt>${a}${b ? `<small>${b}</small>` : ''}</dt><dd>${c}</dd></div>`).join('')}</dl>`);
}

// ==================== CURVA DE CAPITAL ====================
let __serie = [];
function renderCapitalSparkline() {
    const el = $id('capital-sparkline'), meta = $id('capital-sparkline-meta');
    if (!el || !meta) return;
    const dias = {}, hay = Object.keys(__lastJournalsCache).filter(k => hasTrades(__lastJournalsCache[k]));
    hay.forEach(k => { dias[k] = __lastJournalsCache[k]; });
    const movs = getDeposits().concat(getWithdrawals()).map(m => m.date).filter(d => /^\d{4}-\d\d-\d\d$/.test(d || ''));
    const vacio = !hay.length && !movs.length, primero = movs.sort()[0];
    if (primero && primero <= hoyKey() && !dias[primero]) dias[primero] = { tps: [], sls: [] };
    if (!Object.keys(dias).length) dias[hoyKey()] = { tps: [], sls: [] };
    el.classList.toggle('hidden', vacio);
    meta.className = vacio ? 'empty' : 'px capread';
    if (vacio) { __serie = []; meta.textContent = __calculado ? 'La curva de capital empieza con tu primera operación o depósito.' : 'Cargando…'; return; }
    const inicial = Number(capitalConfig.initial) || 0, delDia = (l, k) => l.reduce((a, m) => a + (m.date === k ? Number(m.amount) || 0 : 0), 0);
    let q = buildDailyCapitalSeries(inicial, dias).slice(-30).map(p => ({ k: p.dateKey, c: p.capital, dep: delDia(getDeposits(), p.dateKey), wit: delDia(getWithdrawals(), p.dateKey), net: p.dailyNet }));
    if (q.length === 1) { const a = moverDia(q[0].k, -1); q.unshift({ k: a, c: inicial + netMovementsUpTo(a), dep: 0, wit: 0, net: 0 }); }
    __serie = q;
    pintarCurva(null);
}
function pintarCurva(i) {
    const q = __serie, meta = $id('capital-sparkline-meta');
    if (q.length < 2) return;
    Suite.curvaCapital($id('capital-sparkline'), q, i, saldo);
    if (i != null) { meta.innerHTML = `${Suite.fmt.fecha(q[i].k)} <b>${saldo(q[i].c)}</b>`; return; }
    const mv = q.reduce((a, p) => a + p.dep - p.wit, 0), tr = q.reduce((a, p) => a + p.net, 0);   // los días que se nombran, el primero también
    meta.innerHTML = `Últimos ${q.length} días: ${Suite.pnl(tr, modo())} por trading${Math.abs(mv) >= .005 ? ` y <b class="nw">${Suite.fmt.signo(mv)}</b> entre depósitos y retiros` : ''}`;
}
function setupCurva() {
    const el = $id('capital-sparkline');
    if (!el) return;
    const mueve = e => { if (el._x) pintarCurva(el._x(e.clientX - el.getBoundingClientRect().left)); };
    el.addEventListener('pointerdown', mueve);
    el.addEventListener('pointermove', mueve);
    ['pointerleave', 'pointercancel'].forEach(t => el.addEventListener(t, () => pintarCurva(null)));
    let t;
    window.addEventListener('resize', () => { clearTimeout(t); t = setTimeout(renderCapitalSparkline, 150); });
}

// ==================== MES ====================
let __mes = '';                            // 'YYYY-MM' a la vista
let __diaSel = '';                         // día elegido en el calendario
let __meses = {};                          // 'YYYY-MM' -> { net, totalDays, winDays }
let __diasMes = {};                        // 'YYYY-MM-DD' -> { tp, sl, net }

// Agrupa los días por mes. Mismas cuentas de siempre: día en verde = neto mayor que 0.
async function generateSummaries() {
    __meses = {}; __diasMes = {};
    Object.keys(__lastJournalsCache).forEach(k => {
        const d = __lastJournalsCache[k];
        if (!hasTrades(d)) return;
        const tp = d.tps.reduce((s, it) => s + (Number(it.value) || 0), 0), sl = d.sls.reduce((s, it) => s + (Number(it.value) || 0), 0), net = r8(tp - sl);      // como en el resumen: Mes y el widget cuentan los mismos días en verde
        __diasMes[k] = { tp, sl, net };
        const m = __meses[k.slice(0, 7)] = __meses[k.slice(0, 7)] || { net: 0, totalDays: 0, winDays: 0 };
        m.net += net;
        m.totalDays++;
        if (ResumenHoy.verde(net)) m.winDays++;
    });
    pintarMes();
}
const listaMeses = () => [...new Set([...Object.keys(__meses), hoyKey().slice(0, 7), datePicker.value.slice(0, 7)])].filter(Boolean).sort();
const nombreMes = (k, corto) => Suite.fmt.mes(k) + (corto && k.slice(0, 4) === hoyKey().slice(0, 4) ? '' : ' ' + k.slice(0, 4));

function pintarMes() {
    const M = listaMeses(), hoy = hoyKey();
    if (!M.includes(__mes)) __mes = hoy.slice(0, 7);
    const i = M.indexOf(__mes);
    document.querySelectorAll('[data-mes-texto]').forEach(e => { e.textContent = nombreMes(__mes); });
    document.querySelectorAll('[data-mes]').forEach(b => { b.disabled = b.dataset.mes < 0 ? i <= 0 : i >= M.length - 1; });
    const r = __meses[__mes] || { net: 0, totalDays: 0, winDays: 0 };
    Suite.cifra($id('mes-neto'), r.net, { modo: modo() });
    const verdes = $id('mes-verdes');
    if (verdes) verdes.textContent = `${r.winDays} de ${r.totalDays}`;
    const caja = $id('monthly-summaries');
    if (!caja) return;
    if (!__calculado) { repinta(caja, '<p class="empty" id="summaries-loading" role="status">Cargando el mes…</p>'); return; }
    const [y, m] = __mes.split('-').map(Number), ks = Object.keys(__diasMes).filter(k => k.startsWith(__mes)).sort();
    if (Suite.esEscritorio()) __diaSel = datePicker.value;
    if (!__diaSel.startsWith(__mes)) __diaSel = Suite.esEscritorio() ? '' : ks[ks.length - 1] || '';
    let h = renderMonthHeatmap(y, m - 1, ks);
    const d = __diasMes[__diaSel];
    if (__diaSel) h += `<div class="dayread only-m" role="status"><div class="d">${Suite.fmt.fecha(__diaSel)} ${d ? Suite.pnl(d.net, modo()) : ''}</div><div class="x">${d ? `Ganado ${Suite.fmt.signo(d.tp, modo())}, perdido ${Suite.fmt.signo(-d.sl, modo())}` : 'Sin operaciones'}</div><button type="button" class="btn sm" data-abrir-dia="${__diaSel}" data-k="abrir">Abrir día</button></div>`;
    if (!Object.keys(__meses).length) h += '<p class="empty">Cuando registres operaciones, cada día aparecerá aquí con su neto.</p>';
    else h += `<table class="tbl"><thead><tr><th>Mes</th><th>Días en verde</th><th>Éxito</th><th>Neto</th></tr></thead><tbody>${M.slice().reverse().map(k => {
        const q = __meses[k] || { net: 0, totalDays: 0, winDays: 0 };
        return `<tr class="${k === __mes ? 'on' : ''}"><td><button type="button" data-ir-mes="${k}" data-k="mes${k}"${k === __mes ? ' aria-current="true"' : ''}>${nombreMes(k, 1)}</button></td><td>${q.winDays} de ${q.totalDays}</td><td>${q.totalDays ? Math.round(q.winDays / q.totalDays * 100) : 0}%</td><td>${Suite.pnl(q.net, modo())}</td></tr>`;
    }).join('')}</tbody></table>`;
    repinta(caja, h);
}

// Calendario de lunes a domingo con el neto de cada semana
function renderMonthHeatmap(year, month, keys) {
    const ultimo = new Date(year, month + 1, 0).getDate(), antes = (new Date(year, month, 1).getDay() + 6) % 7, celdas = Math.ceil((antes + ultimo) / 7) * 7, hoy = hoyKey();
    const mx = Math.max(0, ...keys.map(k => Math.abs(__diasMes[k].net))), sem = {};
    keys.forEach(k => { const w = Math.floor((antes + Number(k.slice(8)) - 1) / 7); sem[w] = (sem[w] || 0) + __diasMes[k].net; });
    const wx = Math.max(1e-9, ...Object.values(sem).map(Math.abs));
    let h = 'LMXJVSD'.split('').map(x => `<div class="h" aria-hidden="true">${x}</div>`).join('') + '<div class="h">Sem.</div>';
    for (let i = 0; i < celdas; i++) {
        const n = i - antes + 1;
        if (n < 1 || n > ultimo) h += '<div class="day" aria-hidden="true"></div>';
        else {
            const k = localDateKey(new Date(year, month, n)), o = __diasMes[k], v = o ? o.net : 0, nivel = ResumenHoy.fuerza(v, mx);      // la misma regla en el widget
            h += `<button type="button" class="day ${o && v ? (v > 0 ? 'u' : 'd') + nivel : ''} ${k === hoy ? 'today' : ''} ${k === __diaSel ? 'sel' : ''}" data-date-key="${k}" data-k="${k}" aria-pressed="${k === __diaSel}" ${k > hoy && !o ? 'disabled' : ''} aria-label="${Suite.fmt.fecha(k)}${o ? ', ' + Suite.fmt.signo(v, modo()) : ', sin operaciones'}"><span class="n">${n}</span>${o ? `<span class="v">${Suite.fmt.corto(v)}</span>` : ''}</button>`;
        }
        if (i % 7 === 6) {
            const w = sem[Math.floor(i / 7)];
            h += w == null ? '<div class="day wk"></div>' : `<div class="day wk ${w > 0 ? 'up' : w < 0 ? 'down' : ''}"><span class="v">${Suite.fmt.corto(w)}</span><span class="wkb" aria-hidden="true"><i style="${w > 0 ? 'left' : 'right'}:50%;width:${Math.max(4, Math.abs(w) / wx * 50)}%"></i></span></div>`;
        }
    }
    return `<div class="cal" role="group" aria-label="Calendario de ${nombreMes(__mes)}">${h}</div>`;
}
function irAMes(k) { __mes = k; __diaSel = ''; pintarMes(); }

// ==================== FECHA Y SECCIONES ====================
function moverDia(k, n) { const [y, m, d] = k.split('-').map(Number); return localDateKey(new Date(y, m - 1, d + n)); }
// Toda fecha nueva pasa por el evento change: ahí se recrea el listener de ese día
function ponerFecha(k) {
    if (!k || k === datePicker.value) return;
    datePicker.value = k;
    datePicker.dispatchEvent(new Event('change'));
}
function pintarFecha() {
    const k = datePicker.value, hoy = hoyKey(), t = $id('fecha-texto'), sig = $id('dia-siguiente'), b = $id('ir-hoy');
    if (t) t.textContent = Suite.fmt.fecha(k, { anio: k.slice(0, 4) !== hoy.slice(0, 4) });
    if (sig) sig.disabled = k >= hoy;
    if (b) b.classList.toggle('hidden', k === hoy);
    // Con la hoja de registro abierta, su título dice siempre el día en que se va a guardar
    if (Suite.hoja.abierta() === 'hoja-op' && !$id('op-form').classList.contains('hidden')) tituloRegistro();
}
let __fechaBuena = '';
// El día elegido dura lo que la visita: ir a Sesión y volver, o recargar, lo conserva. Con otra cuenta, o tras seis horas sin Jornada, se abre en hoy.
// Va en sessionStorage, que la limpieza al entrar en la cuenta no toca. Estar en hoy no se guarda: así, al cambiar el día, hoy sigue siendo hoy.
const VISITA_MS = 6 * 3600000;
let __diaElegido = false;
function recordarDia() {
    try {
        if (__diaElegido) sessionStorage.setItem(DATE_STORAGE_KEY, JSON.stringify({ dia: __fechaBuena, uid: __uidVista || '', t: Date.now() }));
        else sessionStorage.removeItem(DATE_STORAGE_KEY);
    } catch (e) { /* ignore */ }
}
function diaDeLaVisita() {
    try {
        const v = JSON.parse(sessionStorage.getItem(DATE_STORAGE_KEY)), pasa = v ? Math.abs(Date.now() - v.t) : VISITA_MS;     // el reloj puede haberse atrasado
        return v && /^\d{4}-\d\d-\d\d$/.test(v.dia) && v.uid === (__uidAlCargar || '') && pasa < VISITA_MS ? v.dia : '';
    } catch (e) { return ''; }
}
function volverAHoy() {
    datePicker.value = __fechaBuena = hoyKey();
    __diaElegido = false;
    recordarDia();
    __mes = __fechaBuena.slice(0, 7);
    pintarFecha();
}
function alCambiarFecha() {
    if (!datePicker.value) datePicker.value = __fechaBuena || hoyKey();      // borrar la fecha en el selector no deja el día en blanco
    const k = __fechaBuena = datePicker.value;
    __diaElegido = k !== hoyKey();
    recordarDia();
    Suite.toast.quitar();                                                     // «Deshacer» era de otro día
    __filaAbierta = null;
    __listExpanded = { tp: false, sl: false };
    if (Suite.esEscritorio()) __mes = k.slice(0, 7);
    pintarFecha();
    loadData();
    pintarMes();
    if (uidConNube()) loadDataFirestore().catch(() => { /* ya avisado */ });
    escucharLibro();
    pintarAvisos();
    if (window.BybitUI) BybitUI.abiertas();
}

const TITULOS = { operar: 'Día', mes: 'Mes', stats: 'Estadísticas', capital: 'Capital' };
// Al volver a una página que ya no estaba en memoria, el navegador puede reponer el valor antiguo del selector sin lanzar change: la cabecera
// diría un día y se guardaría en otro. autocomplete="off" lo evita; si aun así pasa, manda el día que se ve.
window.addEventListener('pageshow', () => {
    if (!__fechaBuena || datePicker.value === __fechaBuena) return;
    const elegido = __diaElegido;
    datePicker.value = __fechaBuena;
    alCambiarFecha();
    __diaElegido = elegido;
    recordarDia();
});

let __consola = null;
function switchJornadaTab(name) {
    if (!TITULOS[name]) name = 'operar';
    Object.keys(TITULOS).forEach(n => $id('tab-' + n).classList.toggle('hidden', n !== name));
    document.body.dataset.tab = name;
    const t = $id('top-titulo');
    if (t) t.textContent = TITULOS[name];
    if (__consola) __consola.activar(name);
    if (name === 'mes' || name === 'stats') generateSummaries();
    if (name === 'capital') renderCapitalSparkline();
    window.scrollTo(0, 0);
}

// ==================== DÍA: LISTAS ====================
const listaDe = (type) => type === 'tp' ? currentData.tps : currentData.sls;
const nombreTipo = (type) => type === 'tp' ? 'Take Profit' : 'Stop Loss';
const conSigno = (type, v) => (type === 'tp' ? 1 : -1) * (Number(v) || 0);
const nombreActivo = (a) => a && a !== '---' ? String(a) : 'Sin activo';

// True si el editor está abierto. Mientras lo esté no se repintan las listas; los datos sí se ponen al día.
function isAnyRowEditorOpen() {
    return !!document.querySelector('.row-editor:not(.hidden)');
}

function renderUI() {
    normalizeCurrentData();
    if (!isAnyRowEditorOpen()) {
        renderList('tp', currentData.tps);
        renderList('sl', currentData.sls);
    }
    updateTotals();
}

// Ganado, Perdido y Capital siempre enteros: con cifras largas baja la letra y, si aún no caben, en escritorio pasan debajo del neto
function encajarDia() {
    const caja = document.querySelector('.dia-h'), rd = caja && caja.querySelector('.rd');
    if (!rd || !rd.clientWidth) return;
    const pon = (px) => { rd.classList.toggle('junto', !!px); rd.querySelectorAll('dd').forEach(x => { x.style.fontSize = px ? px + 'px' : ''; }); };
    const cabe = () => rd.scrollWidth <= rd.clientWidth + 0.5;
    for (const apilada of [false, true]) {
        caja.classList.toggle('apilada', apilada);
        for (const px of [0, 16, 15, 14, 13].concat(apilada ? [12] : [])) { pon(px); if (cabe()) return; }
    }
}
function vigilarDia() {
    const rd = document.querySelector('.dia-h .rd');
    if (!rd) return;
    new MutationObserver(encajarDia).observe(rd, { childList: true, characterData: true, subtree: true });
    let ancho = 0;
    new ResizeObserver(() => { const w = document.querySelector('.dia-h').clientWidth; if (w !== ancho) { ancho = w; encajarDia(); } }).observe(document.querySelector('.dia-h'));
    new MutationObserver(encajarDia).observe($id('main-profit-display'), { childList: true, characterData: true, subtree: true });
    if (document.fonts) document.fonts.ready.then(encajarDia);
}
vigilarDia();

function toggleListExpand(type) {
    __listExpanded[type] = !__listExpanded[type];
    renderList(type, listaDe(type));
}

let __horas = {};                         // la hora de cierre de las de Bybit del día abierto según este teléfono, hasta que llegue su libro. null: no se sabe nada de Bybit
function renderList(type, list) {
    __horas = alMomento ? ResumenHoy.libro(uidActual()) : null;
    const n = $id(type + '-count');
    if (n) n.textContent = list.length;
    let h = '';
    if (!list.length) h = `<p class="empty">${type === 'tp' ? 'Ninguna ganancia registrada este día.' : 'Ninguna pérdida registrada este día.'}</p>`;
    else {
        const COLLAPSE_AT = 4, largo = list.length > COLLAPSE_AT && !Suite.esEscritorio(), todas = !largo || __listExpanded[type];
        // las más recientes arriba; el orden guardado no cambia. Con operaciones de Bybit manda la hora de cierre
        const orden = list.slice().reverse(), vista = (list.some(x => esBybit(x.id)) ? orden.sort((a, b) => horaDe(b) - horaDe(a)) : orden).slice(0, todas ? list.length : COLLAPSE_AT);
        h = `<ul>${vista.map(it => filaHTML(type, it)).join('')}</ul>`;
        if (largo) h += `<button type="button" class="more" data-k="mas" aria-expanded="${todas}" onclick="toggleListExpand('${type}')">${todas ? 'Ver menos' : `Ver ${list.length - COLLAPSE_AT} más`}${Suite.ic('dn', todas ? 'flip' : '')}</button>`;
        if (todas) h += `<button type="button" class="wipe" data-k="vaciar" onclick="clearList('${type}')">${Suite.ic('trash')}Vaciar ${nombreTipo(type)} de este día</button>`;
    }
    repinta($id(type + '-list'), h);
}

// Cuándo pasó: la hora de cierre si es de Bybit; si es manual, su id, que es la hora en que se anotó
function horaDe(it) {
    if (!esBybit(it.id)) return Number(it.id) || 0;
    const L = hechosDe(it.id);
    return L ? Number(L.h.cierra) || 0 : __horas && Number((__horas[datePicker.value] || {})[it.id]) || 0;
}
const hhmm = (ms) => { const d = new Date(ms); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
function origenHTML(it) {
    const suya = esBybit(it.id), ms = horaDe(it), k = ms ? localDateKey(new Date(ms)) : '', hora = !ms ? '' : k === datePicker.value ? hhmm(ms) : suya ? Suite.fmt.fecha(k, { dia: 0 }) + ' ' + hhmm(ms) : '';
    return `<small>${[hora, suya ? 'Bybit' : 'a mano'].filter(Boolean).join(', ').replace(/^a/, 'A')}</small>`;
}

function filaHTML(type, it) {
    const id = Number(it.id), det = sanitizeDetails(it.details), abierta = !!__filaAbierta && __filaAbierta.type === type && __filaAbierta.id === id;
    let meta = '';
    if (det) {
        meta = [det.side ? (det.side === 'LONG' ? 'Long' : 'Short') : '', det.leverage ? Suite.fmt.precio(det.leverage) + 'x' : '', det.entry ? 'a ' + (esBybit(id) ? precioMedio : Suite.fmt.precio)(det.entry) : ''].filter(Boolean).join(' ') || 'Con detalles';
        meta = meta.charAt(0).toUpperCase() + meta.slice(1);
    }
    const dos = hayBybit() || esBybit(id) || !!__horas && !__bybit.sabe;                                     // de dónde viene: solo cuando hay de los dos tipos
    if (dos) meta = (meta || 'Sin detalles') + origenHTML(it);
    return `<li class="tr trade-entry-wrapper ${dos ? 'dos' : ''} ${abierta ? 'open' : ''}" data-entry-id="${id}" data-entry-type="${type}"><button type="button" class="trade-entry-row" data-k="f${id}" aria-expanded="${abierta}" onclick="onRowClick(event, '${type}', ${id})"><span class="sym">${escapeHtml(nombreActivo(it.asset))}</span><span class="meta">${meta}</span><span class="amt">${Suite.pnl(conSigno(type, it.value), modo())}</span>${Suite.ic('dn', 'cv')}</button>${abierta ? (esBybit(id) ? detalleBybitHTML(type, it, det) : buildRowViewHTML(type, id, det)) : ''}</li>`;
}

// Detalle de solo lectura
function buildRowViewHTML(type, id, det) {
    const d = det || {}, px = Suite.fmt.precio, celdas = [];
    if (d.entry) celdas.push(['Entrada', px(d.entry)]);
    if (d.sl) celdas.push(['Stop', px(d.sl)]);
    (d.targets || []).forEach((t, i) => celdas.push([`Target ${i + 1}`, px(t)]));
    const cuando = new Date(id), hora = localDateKey(cuando) === datePicker.value ? `<p class="when">Anotada a las ${String(cuando.getHours()).padStart(2, '0')}:${String(cuando.getMinutes()).padStart(2, '0')}</p>` : '';
    return `<div class="det">${celdas.length ? `<dl class="kv">${celdas.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>` : ''}${d.notes ? `<p class="note">${escapeHtml(d.notes)}</p>` : celdas.length ? '' : `<p class="note">${det ? 'Sin precios ni notas.' : 'Sin lado, precios ni notas.'}</p>`}${hora}<div class="acts"><button type="button" class="btn sm" data-k="e${id}" onclick="toggleEdit('${type}', ${id})">${Suite.ic('edit')}Editar</button><button type="button" class="btn sm" data-k="b${id}" onclick="deleteEntry('${type}', ${id})">${Suite.ic('trash')}Eliminar</button>${bybitActivo() ? `<button type="button" class="btn sm" data-k="u${id}" data-bybit="esuna:${id}:${type}">${Suite.ic('swap')}Es una de Bybit</button>` : ''}</div></div>`;
}

// Qué dice la app del neto (ESPECIFICACION de Bybit, 3.1)
function verificacionBybit(L, value) {
    const h = L.h, dias = (Date.now() - Number(h.cierra)) / 864e5, neto = Number(h.neto) || 0;
    if (Math.abs(Math.abs(neto) - value) >= .005) return ['info', `Bybit dice ${Suite.fmt.signo(neto)}. Aquí vale el importe que cambiaste tú`];
    switch (h.ver) {
        case 'cuadra': return ['ok', 'El neto coincide con el de Bybit'];
        case 'closedPnl-sin-funding': case 'orden-compartida': return ['ok', 'Calculado con los movimientos de tu saldo'];
        case 'comision-en-otra-moneda': return ['info', 'Pagaste la comisión en MNT'];
        case 'truncada': return ['info', 'Se abrió antes de empezar el registro'];
        case 'hueco': return ['info', 'A Bybit le falta un dato de esta operación. Se vuelve a leer'];
        case 'sin-closed-pnl': case 'truncada-sin-closed-pnl': return ['info', dias < 14 ? 'Bybit aún no confirma el neto' : 'Bybit no dio su neto. Sale de los movimientos de tu saldo'];
        case 'no-cuadra': return ['warn', Number(h.dif) ? `Hay una diferencia de ${Suite.fmt.usd(Math.abs(Number(h.dif)))} con tu saldo` : 'Hay una diferencia con tu saldo'];
        default: return null;
    }
}
const MOTIVOS = { stop: 'por stop', objetivo: 'por objetivo', liquidacion: 'por liquidación', adl: 'por reducción automática de Bybit (ADL)', entrega: 'por vencimiento', mano: 'a mano' };
function duracion(ms) {
    const m = Math.max(0, Math.round(ms / 60000)), d = Math.floor(m / 1440), h = Math.floor(m % 1440 / 60), x = m % 60;
    return d ? `${d} d${h ? ` ${h} h` : ''}` : h ? `${h} h${x ? ` ${x} min` : ''}` : m ? `${m} min` : 'Menos de 1 min';
}
// Un precio medio de Bybit trae ocho decimales. Aquí basta con dos, o con seis cifras si la moneda vale poco
const precioMedio = (v) => { const n = Number(v) || 0; return Suite.fmt.precio(Math.abs(n) >= 1000 ? Math.round(n * 100) / 100 : Number(n.toPrecision(6))); };
const kvHTML = (l) => l.length ? `<dl class="kv">${l.map(([a, b, c]) => `<div><dt>${a}</dt><dd${c ? ' class="b"' : ''}>${b}</dd></div>`).join('')}</dl>` : '';
// Detalle de una operación de Bybit: los números no se editan; la nota, el stop y los targets, sí
function detalleBybitHTML(type, it, det) {
    const id = Number(it.id), d = det || {}, L = hechosDe(id), px = Suite.fmt.precio, sg = v => Suite.fmt.signo(Number(v) || 0), hoy = datePicker.value;
    const dia = ms => { const k = localDateKey(new Date(ms)); return (k === hoy ? '' : `el ${Suite.fmt.fecha(k, { dia: 0 })} `) + 'a las ' + hhmm(ms); };
    let h = '', pie = '';
    if (L) {
        const x = L.h, fund = Number(x.fund) || 0, comis = Number(x.comis) || 0, v = verificacionBybit(L, Number(it.value) || 0);
        h += kvHTML([['Entrada', x.entrada > 0 ? precioMedio(x.entrada) : 'Sin dato'], ['Salida', x.salida > 0 ? precioMedio(x.salida) : 'Sin dato'], ['Tamaño', `${px(x.cant)} ${escapeHtml(nombreActivo(it.asset))}`], ['Duración', x.abre ? duracion(x.cierra - x.abre) : 'Sin dato']]);
        h += kvHTML([['Por precio', sg((Number(x.neto) || 0) + comis - fund)], ['Comisiones', sg(-comis)], ['Funding', sg(fund)], ['Neto', sg(x.neto), 1]]);
        pie = `<p class="when">${x.abre ? `Abrió ${dia(x.abre)} y cerró` : 'Cerró'} ${dia(x.cierra)}, ${MOTIVOS[x.motivo] || 'a mano'}${x.cierres > 1 ? `, en ${x.cierres} salidas` : ''}</p>${v ? `<p class="ver">${Suite.ic(v[0])}<span>${v[1]}</span></p>` : ''}`;
    } else if (d.entry) h += kvHTML([['Entrada', px(d.entry)]]);
    h += kvHTML([['Stop', d.sl ? px(d.sl) : 'Sin dato'], ...(d.targets || []).map((t, i) => [d.targets.length > 1 ? `Target ${i + 1}` : 'Target', px(t)])]);
    const extra = !L || !bybitActivo() ? '' : (L.unida ? `<button type="button" class="btn sm" data-k="s${id}" data-bybit="separar:${id}">Separar de la mía</button>` : '') + (Math.abs((Number(L.h.neto) || 0) - conSigno(type, Number(it.value) || 0)) >= .005 ? `<button type="button" class="btn sm" data-k="v${id}" data-bybit="usar:${id}">Usar el de Bybit</button>` : '');
    return `<div class="det">${h}<p class="note${d.notes ? ' mia' : ''}">${d.notes ? escapeHtml(d.notes) : 'Sin nota. ¿Por qué entraste?'}</p>${pie}<div class="acts"><button type="button" class="btn sm" data-k="e${id}" onclick="toggleEdit('${type}', ${id})">${Suite.ic('edit')}${d.notes ? 'Editar nota' : 'Añadir nota'}</button><button type="button" class="btn sm" data-k="b${id}" onclick="deleteEntry('${type}', ${id})">${Suite.ic('trash')}Quitar</button>${extra}</div></div>`;
}
const resumenBybit = (it) => { const d = sanitizeDetails(it.details) || {}, L = hechosDe(it.id), px = Suite.fmt.precio; return `${d.side === 'SHORT' ? 'Short' : 'Long'}${d.leverage ? ' ' + px(d.leverage) + 'x' : ''}${d.entry ? L && L.h.salida > 0 ? `, de ${precioMedio(d.entry)} a ${precioMedio(L.h.salida)}` : ' a ' + precioMedio(d.entry) : ''}`; };

// Tocar una fila enseña su detalle; una abierta a la vez
function onRowClick(event, type, id) {
    const era = !!__filaAbierta && __filaAbierta.type === type && __filaAbierta.id === id;
    __filaAbierta = era ? null : { type, id };
    renderList('tp', currentData.tps);
    renderList('sl', currentData.sls);
}

function updateTotals() {
    const suma = l => l.reduce((acc, x) => acc + (Number(x && x.value) || 0), 0), tp = suma(currentData.tps), sl = suma(currentData.sls);
    const pon = (id, v, tono) => { const el = $id(id); if (!el) return; el.textContent = formatAmount(v, { showSign: true }); if (tono) el.className = v ? tono : 'mute'; };
    pon('tp-total-display', tp, 'up');
    pon('sl-total-display', -sl, 'down');
    pon('footer-tp', tp);
    pon('footer-sl', -sl);
    const bal = $id('dia-balanza');
    if (bal) {
        bal.innerHTML = tp + sl ? `${tp ? `<i class="u" style="flex:${tp}"></i>` : ''}${sl ? `<i class="d" style="flex:${sl}"></i>` : ''}` : '<i class="cero"></i>';
        bal.setAttribute('aria-label', `Ganado ${formatAmount(tp, { showSign: true })}, perdido ${formatAmount(-sl, { showSign: true })}`);
    }
    renderCapitalDisplays(tp - sl);
}

// ==================== REGISTRAR Y EDITAR ====================
// Una sola hoja (#hoja-op): el alta usa los campos op-*, la edición genera los suyos en #row-editor-op.
const ladoHTML = (attrs, v, etiqueta) => `<div class="fld"><span id="${etiqueta}">Lado</span><div class="seg full lado" role="group" aria-labelledby="${etiqueta}"><button type="button" data-lado="LONG" aria-pressed="${v === 'LONG'}">Long</button><button type="button" data-lado="SHORT" aria-pressed="${v === 'SHORT'}">Short</button><input type="hidden" ${attrs} value="${v || ''}"></div></div>`;
const campoHTML = (rotulo, attrs, v, o = {}) => `<label class="fld ${o.clase || ''}" ${o.slot || ''}><span>${rotulo}</span><div class="in">${o.pre ? `<u data-unidad>${o.pre}</u>` : ''}<input type="text" inputmode="${o.im || 'decimal'}" autocomplete="off" ${attrs} value="${escapeHtml(v == null ? '' : v)}" placeholder="${o.ph == null ? '0.00' : o.ph}">${o.suf ? `<u>${o.suf}</u>` : ''}</div></label>`;

function ponerLado(caja, v) {
    const i = caja.querySelector('input');
    if (i) i.value = v;
    caja.querySelectorAll('[data-lado]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lado === v)));
    if (i && i.id === 'op-side') pintarDetalles();
}

// "1,500" se lee como 1.5: se dice debajo del campo antes de guardar
function pintarLectura(input) {
    const f = input && input.closest && input.closest('.fld');
    if (!f) return;
    const r = Suite.leer(input.value), viejo = f.querySelector('.lee');
    if (viejo) viejo.remove();
    if (!r.ambiguo) return;
    const caja = input.closest('.in'), u = caja.querySelector('[data-unidad], .unidad'), p = document.createElement('small');
    p.className = 'lee';
    p.setAttribute('role', 'status');
    p.textContent = 'Se lee como ' + (u ? (u.textContent === '%' ? Suite.fmt.pct(r.v) : Suite.fmt.usd(r.v)) : Suite.fmt.precio(r.v));
    f.appendChild(p);
}

// Desde Día, con hoy a la vista, sobra decirlo. Si se abre desde otra parte, el título dice siempre en qué día se va a guardar
let __registroFuera = false;
function tituloRegistro() {
    const k = datePicker.value, hoy = k === hoyKey(), f = Suite.fmt.fecha(k, { dia: 0 });
    $id('op-titulo').innerHTML = 'Registrar operación' + (hoy && !__registroFuera ? '' : ` <small>${hoy ? 'Hoy, ' : ''}${f}</small>`);
}
// Los detalles puestos se guardan con la siguiente operación: los botones que los abren dicen cuáles hay
function detallesPuestos() {
    const v = id => $id(id).value.trim(), lado = v('op-side'), n = Array.from($id('op-details-panel').querySelectorAll('.target-input')).filter(t => t.value.trim()).length;
    return [lado && (lado === 'LONG' ? 'Long' : 'Short'), v('op-leverage') && v('op-leverage') + 'x', v('op-entry') && 'entrada', v('op-sl-price') && 'stop', n && (n > 1 ? n + ' targets' : 'target'), v('op-notes') && 'nota'].filter(Boolean);
}
function pintarDetalles() {
    const l = detallesPuestos().join(', '), fila = document.querySelector('#op-rapido [data-registrar-op]'), hoja = document.querySelector('[data-details-toggle="op"]');
    if (fila) { fila.firstChild.textContent = l ? 'Detalles: ' + l : 'Detalles'; fila.title = l; }
    if (hoja) hoja.firstChild.data = l ? 'Detalles: ' + l : 'Detalles (opcional)';
}
// Abre el alta en el día que se está viendo
function abrirRegistro({ volver = false, detalles = false } = {}) {
    if (isAnyRowEditorOpen() || Suite.hoja.abierta() === 'hoja-op') return;
    __registroFuera = volver || (!Suite.esEscritorio() && document.body.dataset.tab !== 'operar');
    tituloRegistro();
    modoHoja(false);
    pintarRecientes();
    applyValidationErrors($id('op-form'), {});
    const cerrado = $id('op-details-panel').classList.contains('hidden');
    pintarDetalles();
    if (cerrado && (detalles || detallesPuestos().length)) toggleAddDetails('op', false);     // lo que quedó de una cancelada, a la vista
    return Promise.resolve(Suite.hoja.abrir('hoja-op', { foco: detalles ? '#op-leverage' : '#op-asset', alCerrar: v => {
        // Se entró desde el [+] de otra página: al cancelar se vuelve a ella
        if (volver && v !== 'guardada' && Suite.nav.n() > 0) history.back();
    } })).then(() => { const cuerpo = document.querySelector('#hoja-op .sh-b'); if (cuerpo) cuerpo.scrollTop = 0; });      // activo y monto, siempre a la vista
}
function modoHoja(editar) {
    $id('op-form').classList.toggle('hidden', editar);
    $id('op-pie').classList.toggle('hidden', editar);
    $id('op-pie-editar').classList.toggle('hidden', !editar);
}

// Últimos 5 activos distintos; si faltan, BTC, ETH y SOL
function pintarRecientes() {
    const vistos = [], dias = Object.keys(__lastJournalsCache).sort().reverse();
    for (const k of dias) {
        const d = __lastJournalsCache[k];
        d.tps.concat(d.sls).sort((a, b) => b.id - a.id).forEach(x => { if (x.asset !== '---' && !vistos.includes(x.asset)) vistos.push(x.asset); });
        if (vistos.length >= 5) break;
    }
    // Solo los que caben enteros en una fila (8 px por letra más el relleno); siempre al menos dos
    let queda = Math.min(window.innerWidth, 480) - 32, n = 0;
    const activos = [...new Set([...vistos, 'BTC', 'ETH', 'SOL'])].slice(0, 5).filter(a => { const w = Math.max(44, a.length * 8.5 + 18) + 6; if (w > queda && n >= 2) return false; queda -= w; n++; return true; });
    $id('op-recientes').innerHTML = activos.map(a => `<button type="button" data-reciente="${escapeHtml(a)}">${escapeHtml(a)}</button>`).join('');
}

let __anotando = false, __anotadaEn = 0;   // un doble toque no anota dos veces
async function addEntry(type) {
    if ((type !== 'tp' && type !== 'sl') || __anotando) return;
    // La segunda pulsación de un doble clic encuentra el alta recién vaciada: no es un error. Con algo escrito es otra operación
    if (Math.abs(Date.now() - __anotadaEn) < 500 && !$id('op-input').value && !$id('op-asset').value) return;
    __anotando = true;
    try { await anotar(type); } finally { __anotando = false; }
}
async function anotar(type) {
    const fecha = datePicker.value;
    if (!uidActual() && !await showAddWarningIfNeeded()) return;
    const input = $id('op-input'), assetInput = $id('op-asset'), form = $id('op-form');
    const enHoja = () => Suite.hoja.abierta() === 'hoja-op';
    const falla = async errs => {
        if (!enHoja()) await abrirRegistro();                                   // desde la fila del escritorio: el error se ve en la hoja
        if (Object.keys(errs).some(k => k !== 'value') && $id('op-details-panel').classList.contains('hidden')) toggleAddDetails('op', false);
        applyValidationErrors(form, errs, OP_CAMPOS);
    };
    const value = Math.round(inputValueToDollars(input.value) * 100) / 100;     // a 2 decimales
    const errs = errorMonto(value), { details, errores } = readAddDetailsPanel('op');
    Object.assign(errs, errores);
    if (Object.keys(errs).length) { await falla(errs); return; }

    const entry = { id: Date.now() + Math.floor(Math.random() * 1000), value, asset: (assetInput.value || '').trim().toUpperCase() || '---' };
    if (details) entry.details = details;
    // ¿Bybit ya la trajo? Se pregunta antes de contarla dos veces
    const ya = (uidConNube() || alMomento && uidActual()) && window.BybitUI ? BybitUI.yaTraida(entry, type, fecha) : null;
    if (ya) {
        const uid = uidActual(), r = await BybitUI.preguntaYa(ya, entry, type);
        if (uidActual() !== uid || (r !== 'nota' && r !== 'otra')) return;
        if (r === 'nota') { if (sumarNota(ya, details)) { limpiarAlta(); if (enHoja()) Suite.hoja.cerrar('guardada', 'hoja-op'); showToast(details ? 'Añadido a la de Bybit' : 'No se anotó otra vez', 'success', 4500); } return; }
    }
    if (!aplicarCambios(fecha, [{ tipo: type, acc: 'add', id: entry.id, e: entry }])) return;   // el formulario se queda como está

    limpiarAlta();
    __anotadaEn = Date.now();
    if (enHoja()) Suite.hoja.cerrar('guardada', 'hoja-op');
    else { const espejo = document.querySelector('[data-op-mirror="op-asset"]'); if (espejo) espejo.focus(); }
    saveData(fecha);
    const cual = entry.asset === '---' ? 'Operación' : entry.asset, dia = fecha === hoyKey() ? nombreTipo(type) : Suite.fmt.fecha(fecha, { dia: 0 });
    showToast(`${cual} ${formatAmount(conSigno(type, value), { showSign: true })}, ${dia}`, 'success', 4500, () => { if (aplicarCambios(fecha, [{ tipo: type, acc: 'del', id: entry.id, base: entry }])) saveData(fecha); });
}

function limpiarAlta() {
    const input = $id('op-input'), assetInput = $id('op-asset');
    input.value = '';
    assetInput.value = '';
    [input, assetInput].forEach(reflejar);
    pintarLectura(input);
    clearAddDetailsPanel('op');
}
// La nota, el stop y los targets que iba a anotar pasan a la que trajo Bybit. Lo que él ya había escrito allí se conserva
function sumarNota(ya, details) {
    const d = details || {}, v = { ...ya.e.details }, nota = [v.notes, d.notes].filter(Boolean).join('\n').slice(0, 500);
    if (nota) v.notes = nota;
    if (d.sl && !v.sl) v.sl = d.sl;
    if (d.targets && !(v.targets || []).length) v.targets = d.targets;
    if (JSON.stringify(v) === JSON.stringify(ya.e.details || {})) return true;
    if (!aplicarCambios(ya.f, [{ tipo: ya.tipo, acc: 'edit', id: ya.e.id, base: ya.e, e: { ...ya.e, details: v } }])) return false;
    saveData(ya.f);
    return true;
}

function errorMonto(v) {
    if (!(v > 0)) return { value: 'Escribe un monto mayor que 0.' };
    if (v > 1000000) return { value: 'El monto parece demasiado alto. Revísalo.' };
    return {};
}

// Lee los campos de detalle de cualquiera de los dos formularios. Lo que no es un número se señala, no se tira.
function leerDetalles(get, targetInputs) {
    const errores = {}, numero = (k, txt) => {
        if (!String(txt == null ? '' : txt).trim()) return '';
        const v = Suite.leerNumero(txt);
        if (!(v > 0)) { errores[k] = 'Escribe un número mayor que 0.'; return ''; }
        return v;
    };
    const targets = targetInputs.map((el, i) => numero('t' + (i + 1), el.value));
    const raw = { side: get('side'), leverage: numero('leverage', get('leverage')), entry: numero('entry', get('entry')), sl: numero('sl', get('sl')), notes: get('notes') };
    Object.assign(errores, erroresCortos(raw.side, raw.entry, validateTradePrices(raw.side, raw.entry, raw.sl, targets)), errores);
    return { details: sanitizeDetails({ ...raw, targets: targets.filter(v => v !== '') }), errores };
}
function readAddDetailsPanel(type) {
    const ids = { side: 'side', leverage: 'leverage', entry: 'entry', sl: 'sl-price', notes: 'notes' };
    return leerDetalles(k => $id(`${type}-${ids[k]}`).value, Array.from($id(`${type}-details-panel`).querySelectorAll('.target-input')));
}

function clearAddDetailsPanel(type) {
    const panel = $id(`${type}-details-panel`);
    ['leverage', 'entry', 'sl-price', 'notes'].forEach(s => { $id(`${type}-${s}`).value = ''; });
    $id(`${type}-side`).value = '';
    panel.querySelectorAll('[data-lado]').forEach(b => b.setAttribute('aria-pressed', 'false'));
    panel.querySelectorAll('.lee').forEach(x => x.remove());
    panel.querySelectorAll('[data-target-slot]').forEach((slot, i) => { if (i) slot.remove(); else slot.querySelector('input').value = ''; });
    if (!panel.classList.contains('hidden')) toggleAddDetails(type, false);
    pintarDetalles();
}

// Añade un hueco de target al final (sin límite)
function nuevoTarget(grid, sel, attrs) {
    const hay = grid.querySelectorAll(sel), n = hay.length + 1, caja = document.createElement('div');
    caja.innerHTML = campoHTML(`Target ${n}`, 'class="target-input"', '', { slot: attrs(n) });
    const slot = caja.firstElementChild;
    hay[hay.length - 1].after(slot);
    slot.querySelector('input').focus();
}
function addTargetSlot(type) {
    nuevoTarget($id(`${type}-details-panel`).querySelector('.details-grid'), '[data-target-slot]', n => `data-target-slot data-target-index="${n}"`);
}
function addRowTargetSlot() {
    nuevoTarget($id('row-editor-op').querySelector('.details-grid'), '[data-row-target-slot]', n => `data-row-target-slot="${n}"`);
}

function toggleAddDetails(type, enfoca = true) {
    const panel = $id(`${type}-details-panel`), btn = document.querySelector(`[data-details-toggle="${type}"]`), abrir = panel.classList.contains('hidden');
    panel.classList.toggle('hidden', !abrir);
    if (btn) {
        btn.setAttribute('aria-expanded', String(abrir));
        const i = btn.querySelector('.i');
        if (i) i.classList.toggle('flip', abrir);
    }
    if (abrir && enfoca) { $id(`${type}-leverage`).focus({ preventScroll: true }); if (btn) btn.scrollIntoView({ block: 'start' }); }
}

// --- Validación ---
function validateTradePrices(side, entry, sl, targets) {
    const errors = {};
    const entryNum = Number(entry);
    if (!side || !Number.isFinite(entryNum) || entryNum <= 0) return errors;
    const isLong = side === 'LONG';

    const slNum = Number(sl);
    if (Number.isFinite(slNum) && slNum > 0) {
        if (isLong && slNum >= entryNum) {
            errors.sl = `En LONG el Stop Loss debe estar por debajo del precio de entrada (${entryNum})`;
        } else if (!isLong && slNum <= entryNum) {
            errors.sl = `En SHORT el Stop Loss debe estar por encima del precio de entrada (${entryNum})`;
        }
    }

    if (Array.isArray(targets)) {
        targets.forEach((t, i) => {
            const tNum = Number(t);
            if (!Number.isFinite(tNum) || tNum <= 0) return;
            if (isLong && tNum <= entryNum) {
                errors['t' + (i + 1)] = `En LONG el Target ${i + 1} debe estar por encima del precio de entrada (${entryNum})`;
            } else if (!isLong && tNum >= entryNum) {
                errors['t' + (i + 1)] = `En SHORT el Target ${i + 1} debe estar por debajo del precio de entrada (${entryNum})`;
            }
        });
    }

    return errors;
}
// Los mismos fallos que da validateTradePrices, dichos en corto y junto al campo
function erroresCortos(side, entry, errs) {
    const L = side === 'LONG', S = L ? 'Long' : 'Short', e = Suite.fmt.precio(entry), r = {};
    Object.keys(errs).forEach(k => { r[k] = k === 'sl' ? `En ${S}, el stop va por ${L ? 'debajo' : 'encima'} de la entrada (${e}).` : `En ${S}, el target ${k.slice(1)} va por ${L ? 'encima' : 'debajo'} de la entrada (${e}).`; });
    return r;
}
const OP_CAMPOS = { value: '#op-input', leverage: '#op-leverage', entry: '#op-entry', sl: '#op-sl-price' };

// Marca los campos con error, escribe el texto debajo y lleva el foco al primero. errors vacío = limpiar.
function applyValidationErrors(container, errors, campos = {}) {
    if (!container) return null;
    container.querySelectorAll('.is-invalid').forEach(limpiarError);
    container.querySelectorAll('.err[data-err]').forEach(p => p.remove());
    const targets = container.querySelectorAll('.target-input');
    let primero = null;
    ['value', 'leverage', 'entry', 'sl', ...Object.keys(errors).filter(k => /^t\d+$/.test(k))].filter(k => errors[k]).forEach(k => {
        const el = /^t\d+$/.test(k) ? targets[Number(k.slice(1)) - 1] : container.querySelector(campos[k] || `[data-field="${k}"]`);
        if (!el) return;
        const p = document.createElement('p');
        p.className = 'err full';
        p.dataset.err = k;
        p.id = 'err-' + k;
        p.setAttribute('role', 'alert');
        p.innerHTML = Suite.ic('warn') + `<span>${escapeHtml(errors[k])}</span>`;
        el.classList.add('is-invalid');
        el.setAttribute('aria-invalid', 'true');
        el.setAttribute('aria-describedby', p.id);
        el.closest('.fld').after(p);
        primero = primero || el;
    });
    if (primero) { primero.focus({ preventScroll: true }); primero.scrollIntoView({ block: 'center' }); }
    return Object.values(errors)[0] || null;
}
function limpiarError(el) {
    el.classList.remove('is-invalid');
    el.removeAttribute('aria-invalid');
    const p = document.getElementById(el.getAttribute('aria-describedby') || '');
    if (p && p.dataset.err) p.remove();
    el.removeAttribute('aria-describedby');
}

// --- Editar ---
function buildRowEditorHTML(type, id, item) {
    const det = sanitizeDetails(item && item.details) || {}, targets = det.targets && det.targets.length ? det.targets : [''];
    if (esBybit(id)) return `<div class="fijo"><span class="t">${escapeHtml(nombreActivo(item.asset))}</span><b>${Suite.pnl(conSigno(type, item.value), modo())}</b><small>${resumenBybit(item)}. Los números vienen de Bybit y aquí no se cambian.</small></div>
    <div class="frm details-grid">
        <label class="fld full"><span>Nota</span><div class="in ta"><textarea rows="5" data-field="notes" maxlength="500" placeholder="Contexto, motivo de entrada">${escapeHtml(det.notes || '')}</textarea></div></label>
        ${campoHTML('Stop', 'data-field="sl"', numeroACampo(det.sl))}
        ${targets.map((t, i) => campoHTML(`Target ${i + 1}`, 'class="target-input"', numeroACampo(t), { slot: `data-row-target-slot="${i + 1}"` })).join('')}
        <button type="button" class="btn sm mas-target" data-row-add-target onclick="addRowTargetSlot('${type}', ${id})">${Suite.ic('plus')}Añadir target</button>
    </div>`;
    return `<div class="frm details-grid">
        ${campoHTML('Activo', 'data-field="asset" autocapitalize="characters" maxlength="40"', nombreActivo(item.asset) === 'Sin activo' ? '' : item.asset, { im: 'text', ph: 'BTC' })}
        ${campoHTML(type === 'tp' ? 'Ganancia' : 'Pérdida', 'data-field="value"', numeroACampo(dollarsToInputValue(item.value || 0)), { pre: modo() })}
        ${ladoHTML('data-field="side"', det.side, 'l-lado-editar')}
        ${campoHTML('Apalancamiento', 'data-field="leverage"', numeroACampo(det.leverage), { suf: 'x', ph: '1' })}
        ${campoHTML('Entrada', 'data-field="entry"', numeroACampo(det.entry))}
        ${campoHTML('Stop loss', 'data-field="sl"', numeroACampo(det.sl))}
        ${targets.map((t, i) => campoHTML(`Target ${i + 1}`, 'class="target-input"', numeroACampo(t), { slot: `data-row-target-slot="${i + 1}"` })).join('')}
        <button type="button" class="btn sm mas-target" data-row-add-target onclick="addRowTargetSlot('${type}', ${id})">${Suite.ic('plus')}Añadir target</button>
        <label class="fld full"><span>Notas</span><div class="in ta"><textarea rows="2" data-field="notes" maxlength="500" placeholder="Contexto, motivo de entrada">${escapeHtml(det.notes || '')}</textarea></div></label>
    </div>`;
}

function toggleEdit(type, id) {
    if (isAnyRowEditorOpen()) cancelEdit(type, id); else startEdit(type, id);
}
function startEdit(type, id) {
    const item = listaDe(type).find(i => Number(i.id) === Number(id)), editor = $id('row-editor-op');
    if (!item || isAnyRowEditorOpen() || Suite.hoja.abierta() || (esBybit(id) && bybitSinTocar())) return;
    __edicion = { type, id: Number(id), fecha: datePicker.value, base: JSON.parse(JSON.stringify(item)) };
    editor.innerHTML = buildRowEditorHTML(type, id, item);
    editor.classList.remove('hidden');                                          // desde aquí isAnyRowEditorOpen() dice que sí
    $id('op-titulo').textContent = esBybit(id) ? 'Nota de la operación' : 'Editar operación';
    modoHoja(true);
    Suite.hoja.abrir('hoja-op', { foco: esBybit(id) ? '[data-field="notes"]' : '[data-field="asset"]', alCerrar: cerrarEditor });
}
// Cualquier forma de cerrar la hoja (X, fondo, Escape, Atrás, Cancelar, Guardar) acaba aquí
function cerrarEditor() {
    const editor = $id('row-editor-op');
    editor.classList.add('hidden');                                             // al momento: si no, se saltaría el repintado
    setTimeout(() => { if (editor.classList.contains('hidden')) editor.innerHTML = ''; }, 240);
    __edicion = null;
    renderUI();                                                                 // lo que llegó mientras se escribía
    setTimeout(() => resyncFromFirestore('after-edit-close'), 50);
}
function cancelEdit() { return Suite.hoja.cerrar(undefined, 'hoja-op'); }

function saveEdit() {
    const editor = $id('row-editor-op'), ed = __edicion;
    if (!ed || editor.classList.contains('hidden')) return;
    if (esBybit(ed.id)) { guardarNotaBybit(editor, ed); return; }
    const get = f => editor.querySelector(`[data-field="${f}"]`).value;
    const value = Math.round(inputValueToDollars(get('value')) * 100) / 100, { details, errores } = leerDetalles(get, Array.from(editor.querySelectorAll('.target-input')));
    const errs = Object.assign(errorMonto(value), errores);
    if (Object.keys(errs).length) { applyValidationErrors(editor, errs); return; }
    const e = { id: ed.id, value, asset: (get('asset') || '').trim().toUpperCase() || '---' };
    if (details) e.details = details;
    const igual = (a, b) => Pendientes.firma(Pendientes.entrada(a, ed.id, ed.type)) === Pendientes.firma(Pendientes.entrada(b, ed.id, ed.type));
    if (!igual(e, ed.base)) {
        if (!aplicarCambios(ed.fecha, [{ tipo: ed.type, acc: 'edit', id: ed.id, e, base: ed.base }])) return;
        saveData(ed.fecha);
        showToast('Operación editada', 'success', 4500, () => { if (aplicarCambios(ed.fecha, [{ tipo: ed.type, acc: 'edit', id: ed.id, e: ed.base, base: e }])) saveData(ed.fecha); });
    }
    Suite.hoja.cerrar('guardada', 'hoja-op');
}

// Operación de Bybit: solo nota, stop y targets. El importe queda exacto, tal como lo dio Bybit (también si es 0)
function guardarNotaBybit(editor, ed) {
    const suyo = sanitizeDetails(ed.base.details) || {}, get = f => f === 'side' ? suyo.side : f === 'entry' ? numeroACampo(suyo.entry) : f === 'leverage' ? numeroACampo(suyo.leverage) : editor.querySelector(`[data-field="${f}"]`).value;
    const { details, errores } = leerDetalles(get, Array.from(editor.querySelectorAll('.target-input')));
    if (Object.keys(errores).length) { applyValidationErrors(editor, errores); return; }
    const pon = (de) => { const d = { ...(ed.base.details || {}) }; ['notes', 'sl', 'targets'].forEach(f => { if (de && de[f] !== undefined) d[f] = de[f]; else delete d[f]; }); const e = { ...ed.base, details: d }; if (!Object.keys(d).length) delete e.details; return e; };
    const e = pon(details);
    if (Pendientes.firma(e) !== Pendientes.firma(pon(suyo))) {
        if (!aplicarCambios(ed.fecha, [{ tipo: ed.type, acc: 'edit', id: ed.id, e, base: ed.base }])) return;
        saveData(ed.fecha);
        showToast('Nota guardada', 'success', 4500, () => { if (aplicarCambios(ed.fecha, [{ tipo: ed.type, acc: 'edit', id: ed.id, e: ed.base, base: e }])) saveData(ed.fecha); });
    }
    Suite.hoja.cerrar('guardada', 'hoja-op');
}

// --- Eliminar y vaciar ---
async function deleteEntry(type, id) {
    const fecha = datePicker.value, uid = uidActual(), item = listaDe(type).find(i => Number(i.id) === Number(id));
    if (!item || (esBybit(id) && bybitSinTocar())) return;
    const suya = esBybit(id);
    if (suya) Suite.toast.quitar();   // el aviso anterior taparía la explicación
    const ok = suya ? await showConfirmModal(`${nombreActivo(item.asset)}, ${formatAmount(conSigno(type, item.value), { showSign: true })}. ${resumenBybit(item)}. Deja de contar en tu día y en tu capital, y no vuelve al actualizar. Puedes devolverla desde Capital, Bybit. En Bybit no cambia nada.`, { titulo: 'Quitar de Jornada', ok: 'Quitar' }) : await showConfirmModal(`${nombreTipo(type)}${item.asset && item.asset !== '---' ? ' de ' + item.asset : ' sin activo'}, ${formatAmount(conSigno(type, item.value), { showSign: true })}.`, { titulo: 'Eliminar operación' });
    if (!ok || uidActual() !== uid) return;
    const li = document.querySelector(`[data-entry-id="${Number(id)}"][data-entry-type="${type}"]`);
    if (li) { li.classList.add('is-leaving'); await new Promise(r => setTimeout(r, 160)); }
    if (!aplicarCambios(fecha, [{ tipo: type, acc: 'del', id: item.id, base: item }])) { if (li) li.classList.remove('is-leaving'); return; }
    if (__filaAbierta && __filaAbierta.id === Number(id)) __filaAbierta = null;
    saveData(fecha);
    showToast(suya ? 'Operación quitada' : 'Operación eliminada', 'success', 4500, () => { if (aplicarCambios(fecha, [{ tipo: type, acc: 'add', id: item.id, e: item }])) saveData(fecha); });
}

async function clearList(type) {
    const fecha = datePicker.value, uid = uidActual(), lista = listaDe(type).slice();
    if (!lista.length || (lista.some(x => esBybit(x.id)) && bybitSinTocar())) return;
    const total = lista.reduce((s, x) => s + conSigno(type, x.value), 0);
    const ok = await showConfirmModal(`${lista.length === 1 ? 'Se elimina 1 operación' : `Se eliminan ${lista.length} operaciones`} del ${Suite.fmt.fecha(fecha, { min: 1 })} por ${formatAmount(total, { showSign: true })}. Los demás días no cambian.${lista.some(x => esBybit(x.id)) ? ' Las de Bybit se pueden devolver desde Capital, Bybit.' : ''}`, { titulo: `Vaciar ${nombreTipo(type)}`, ok: 'Vaciar' });
    if (!ok || uidActual() !== uid) return;
    // Se borra lo que se contó, no lo que llegara de otro equipo mientras se confirmaba
    if (!aplicarCambios(fecha, lista.map(x => ({ tipo: type, acc: 'del', id: x.id, base: x })))) return;
    __filaAbierta = null;
    saveData(fecha);
    showToast(`${nombreTipo(type)} de este día, vacío`, 'success', 4500, () => { if (aplicarCambios(fecha, lista.map(x => ({ tipo: type, acc: 'add', id: x.id, e: x })))) saveData(fecha); });
}

// ==================== BORRAR TODO ====================
// Abre una hoja que cuenta lo que se va a borrar. El borrado está en borrarTodo().
function clearAll() {
    const s = computeStats(__lastJournalsCache), con = !!uidActual();
    $id('borrar-texto').textContent = con ? `Se eliminan de ${Suite.enApp ? 'este teléfono' : 'este navegador'} y de la nube, sin forma de recuperarlos:` : `Se eliminan de ${Suite.enApp ? 'este teléfono' : 'este navegador'}, sin forma de recuperarlos:`;
    $id('borrar-bybit').classList.toggle('hidden', !hayBybit());
    $id('borrar-dias').textContent = s.daysCount;
    $id('borrar-ops').textContent = s.totalTrades;
    $id('borrar-movs').textContent = getDeposits().length + getWithdrawals().length;
    $id('borrar-capital').textContent = 'vuelve a ' + saldo(0);
    avisoBorrar();
    Suite.hoja.abrir('hoja-borrar', { foco: '#borrar-no' });
}
function avisoBorrar(texto) {
    const p = $id('borrar-aviso'), t = texto || (uidActual() && (!uidConNube() || !navigator.onLine) ? 'Hace falta internet para borrar también la nube. No se ha borrado nada.' : '');
    p.classList.toggle('hidden', !t);
    p.innerHTML = t ? Suite.ic('warn') + `<span>${t}</span>` : '';
}
async function borrarTodo() {
    if (__borrando) return;
    const uid = uidConNube(), btn = $id('borrar-si');
    avisoBorrar();
    if (uidActual() && (!uid || !navigator.onLine)) return;                      // a medias no: el teléfono vacío y la nube llena
    __borrando = true;
    btn.disabled = true;
    btn.textContent = 'Borrando…';
    try {
        if (uid) await vaciarNubeDe(uid);
        if (uidActual() !== uid) throw new Error('la cuenta cambió');
        __borrados++;
        Pendientes.vaciar(uid);
        Pendientes.vaciar('');
        getLocalTradingKeys().forEach(k => localStorage.removeItem(`trading_${k}`));
        __remotos.clear(); __tick.clear(); __journalCache.clear();
        __copia = null; __lastJournalsCache = {}; __coleccionViva = false;
        currentData = { tps: [], sls: [] };
        capitalConfig = { initial: 0, withdrawals: [], deposits: [] };
        capitalTimeline = [];
        __capRemoto = uid ? { deposits: [], withdrawals: [] } : null;
        saveCapitalLocal();
        borrarResumen();
        ResumenHoy.quitaLibro();
        await Suite.hoja.cerrarTodas();
        showToast('Todos los datos se borraron', 'success', 4500);
    } catch (err) {
        console.warn('No se pudo borrar todo', err);
        avisoBorrar(err && err.code === 'version' ? 'Actualiza la app para borrar: lo de Bybit lo guardó una versión más nueva. No se ha borrado nada.' : err && err.empezado ? 'Se cortó a medias: una parte ya se borró de la nube. Púlsalo otra vez para terminar.' : err && (err.code === 'lento' || err.duda) ? 'La nube no contestó. Comprueba tus días antes de repetirlo.' : 'No se pudo borrar en la nube. Aquí no se ha borrado nada; inténtalo otra vez.');
    } finally {
        __borrando = false;
        btn.disabled = false;
        btn.textContent = 'Borrar todo';
        __errorSubida = '';
        pintarCapitalInicial(capitalConfig.initial);
        updateCapMoveUI();
        if (uid) { cleanupJournalCollectionListener(); ensureJournalCollectionListener(); loadDataFirestore(); }
        repintar();
    }
}
// Días y capital en la misma transacción: o se borra todo o nada (Firestore admite 500 escrituras por transacción).
// Otro equipo puede estar guardando lo de Bybit a la vez. El registro se comprueba dentro de la transacción, y desde que vuelve a empezar nadie sigue
// escribiendo lo de antes; lo que hubiera entrado entre mirar y borrar se borra en otra vuelta.
async function vaciarNubeDe(uid) {
    const db = window._firebase.db, mod = await ensureFirestoreModule(), de = (...r) => window.firebaseFirestoreDoc(db, 'users', uid, ...r);
    if (!mod) throw new Error('sin red');
    if (__subiendo) await Promise.race([__subiendo, new Promise(r => setTimeout(r, 11000))]);
    const lee = async n => { const s = await conLimite((mod.getDocsFromServer || mod.getDocs)(mod.collection(db, 'users', uid, n))), q = {}; if (deCache(s)) throw new Error('sin red'); s.forEach(d => { q[d.id] = d.data() || {}; }); return q; };
    const deBybit = d => ['tps', 'sls'].some(k => (d[k] || []).some(x => esBybit(x.id)));
    let desde = 0, empezado = false, enviado = false;                                              // desde: cuándo vuelve a empezar Bybit
    try {
        for (let vuelta = 0; ; vuelta++) {
            const [dias, suyo] = await Promise.all([lee('journals'), lee('bybit')]), { estado = null, ...resto } = suyo;
            if (estado && Number(estado.v) > BYBIT_VERSION) throw Object.assign(new Error('versión'), { code: 'version' });
            const nuevo = f => Object.values((suyo[f] || {}).ops || {}).some(L => L.h && L.h.cierra >= desde);   // cerrada después de borrar: ya es del registro nuevo
            const ids = desde ? [...Object.keys(dias).filter(f => deBybit(dias[f]) && !nuevo(f)).map(f => ['journals', f]), ...Object.keys(resto).filter(f => !nuevo(f)).map(f => ['bybit', f])]
                : [...Object.keys(dias).map(f => ['journals', f]), ...Object.keys(resto).map(f => ['bybit', f])];
            if (desde && !ids.length) return;
            const primera = !desde, ahora = Date.now();
            let primero = true, otra = false;
            do {
                const lote = ids.splice(0, 450), ultimo = !ids.length;
                enviado = true;
                otra = await conLimite(window.firebaseFirestoreRunTransaction(db, async t => {
                    if (uidConNube() !== uid) throw new Error('la cuenta cambió');
                    const e = await t.get(de('bybit', 'estado')), E = e.exists() ? e.data() : null;
                    if (E && Number(E.v) > BYBIT_VERSION) throw Object.assign(new Error('versión'), { code: 'version' });
                    // en otro equipo se guardó por primera vez, o se quitó lo importado, mientras tanto: se mira otra vez
                    if (primera && (primero ? !E !== !estado : !!E !== !!estado || E && E.desde !== ahora)) return true;
                    // Bybit vuelve a empezar desde ahora, para no traer otra vez lo que se acaba de borrar
                    if (primera && primero && E) {
                        const c = await t.get(de('config', 'capital')), { deposits, withdrawals, ...cap } = c.exists() ? c.data() : {};
                        t.set(de('bybit', 'estado'), { v: BYBIT_VERSION, marca: BybitSync.marca(), cuenta: E.cuenta || '', desde: ahora, motor: BybitJornada.semana(ahora), ini: { v: 0, de: 'borrado' }, antes: { cap: { ...cap, initialCapital: 0 } }, conectado: E.conectado !== false });
                    }
                    lote.forEach(ruta => t.delete(de(...ruta)));
                    if (ultimo && primera) t.set(de('config', 'capital'), { initialCapital: 0, withdrawals: [], deposits: [] }, { merge: true });
                    return false;
                }), 25000);
                if (!otra) empezado = true;
                primero = false;
            } while (ids.length && !otra);
            if (otra) { if (vuelta >= 5) throw new Error('otro equipo no para de guardar'); continue; }
            if (!estado) return;
            if (primera) desde = ahora;
            if (vuelta >= 5) return;
        }
    } catch (err) { if (empezado && err) err.empezado = true; else if (enviado && err && /unavailable|deadline|internal|unknown/.test(err.code || '')) err.duda = true; throw err; }   // duda: pudo borrarse y perderse la respuesta
}

// ==================== AVISOS Y CONFIRMACIONES ====================
function showToast(message, type = 'info', duration, deshacer) {
    Suite.toast(message, { tipo: type, ms: duration || (type === 'error' ? 5000 : 3000), deshacer });
}
// Devuelve una promesa que siempre se resuelve: true solo con el botón de aceptar
function showConfirmModal(message, { titulo = 'Confirmar', ok = 'Eliminar', no = 'Conservar', peligro = true } = {}) {
    return Suite.confirmar({ titulo, texto: message, ok, no, peligro });
}
async function showAddWarningIfNeeded() {
    const key = 'suppress_add_warning';
    if (localStorage.getItem(key) === 'true') return true;
    const ok = await Suite.confirmar({ titulo: 'Estás sin sesión', texto: `Esta operación queda solo ${DONDE}. Entra para guardarla en tu cuenta.`, ok: 'Anotar igual', no: 'Cancelar', peligro: false, casilla: 'No volver a avisar' });
    if (ok && Suite.confirmar.casilla) { try { localStorage.setItem(key, 'true'); } catch (e) { /* ignore */ } }
    return ok;
}

// ==================== CUENTA ====================
function correoSesion() {
    const a = window._firebase && window._firebase.auth, u = a && a.currentUser;
    if (u) return u.email || 'Conectado';
    try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.indexOf('firebase:authUser:') === 0) return JSON.parse(localStorage.getItem(k)).email || 'Conectado'; } } catch (e) { /* ignore */ }
    return 'Conectado';
}
function updateAuthUI() {
    const uid = uidActual(), correo = uid ? correoSesion() : '';
    document.querySelectorAll('[data-con-sesion]').forEach(el => el.classList.toggle('hidden', !uid));
    document.querySelectorAll('[data-sin-sesion]').forEach(el => el.classList.toggle('hidden', !!uid));
    document.querySelectorAll('[data-correo]').forEach(el => { el.textContent = correo; });
    const t = $id('auth-text'), u = $id('auth-uid'), h = $id('cuenta-titulo'), b = $id('cuenta-boton');
    if (t) t.textContent = correo;
    if (u) u.textContent = uid.length > 12 ? `${uid.slice(0, 6)}...${uid.slice(-4)}` : uid;
    if (h) h.textContent = uid ? 'Tu cuenta' : 'Cuenta y ajustes';
    if (b) {
        b.innerHTML = uid ? `<span class="avatar" aria-hidden="true">${escapeHtml((correo[0] || 'U').toUpperCase())}</span>` : Suite.ic('user');
        b.setAttribute('aria-label', uid ? 'Tu cuenta' : 'Cuenta y ajustes');
    }
    pintarSync();
}
// Antes era el menú del teléfono; ahora es la hoja «Tu cuenta»
function toggleMobileMenu() {
    if (Suite.hoja.abierta() === 'hoja-cuenta') return Suite.hoja.cerrar(undefined, 'hoja-cuenta');
    return Suite.hoja.abrir('hoja-cuenta');
}
async function cerrarSesion() {
    const uid = uidActual();
    if (!uid) return;
    if (!uidConNube() && navigator.onLine && !window.__sinFirebase) {            // Firebase aún está arrancando
        showToast('Comprobando tu cuenta…', 'info', 10000);
        await new Promise(r => { window.addEventListener('firebase-auth-ready', r, { once: true }); window.addEventListener('firebase-fallo', r, { once: true }); setTimeout(r, 10000); });
        Suite.toast.quitar();
        if (uidActual() !== uid) return;
    }
    const nube = uidConNube() === uid;
    return Cierre.cerrar({
        uid, copia: __copia, vigente: () => uidActual() === uid,
        subir: nube ? () => subirPendientes({ manual: true, todo: true }) : null,
        leer: nube ? async () => Cierre.leerNube(await ensureFirestoreModule(), window._firebase.db, uid) : null,
        soltar: nube && window.BybitSync ? async () => BybitSync.soltar({ fs: BybitSync.conMod(await ensureFirestoreModule(), window._firebase.db), uid, vigente: () => uidConNube() === uid }) : null,
        salir: nube ? window.signOutUser : null,
        olvida: olvidarCuenta
    });
}
// El usuario cerró la sesión (aquí o en otra pestaña): nada de esa cuenta queda en memoria ni a la vista.
// Lo guardado en el teléfono lo borra Cierre; lo anotado sin sesión vive en Pendientes y se vuelve a ver.
function olvidarCuenta() {
    __uidVista = '';
    Cierre.limpiar();
    if (window.BybitUI) BybitUI.olvidar();
    cleanupJournalCollectionListener();
    clearTimeout(__reintento);
    __remotos.clear(); __tick.clear(); __journalCache.clear();
    __copia = __capRemoto = __filaAbierta = __edicion = __leyendoColeccion = null;
    __coleccionViva = __huboLectura = __errorLectura = __cacheFiable = __leyendoNube = false;
    __calculado = true;                   // con lo que quede en Pendientes sin sesión; no espera a ninguna lectura a medias
    __errorSubida = ''; __intentos = 0; __listExpanded = { tp: false, sl: false };
    __cuadra = true; __deHoy = __alAbrir = null; __cambioMio = false;
    __lastJournalsCache = {}; __serie = []; __meses = {}; __diasMes = {}; __diaSel = '';
    capitalTimeline = [];
    capitalConfig = { initial: 0, withdrawals: [], deposits: [] };
    currentData = { tps: [], sls: [] };
    document.querySelectorAll('#hoja-op input, #hoja-op textarea, #op-rapido input, #hoja-mov input:not([type=date])').forEach(c => { c.value = ''; });
    limpiarAlta();                        // también el lado marcado, los targets añadidos y el panel abierto
    volverAHoy();
    Pendientes.fechas('').forEach(refrescarDia);
    refrescarCapital();
    loadData();
    capitalTimeline = computeCapitalTimelineFromJournals(__lastJournalsCache);
    pintarCalculos();
    pintarRecientes();
    updateAuthUI();
}
let __uidVista = __uidAlCargar;           // última cuenta que tuvo datos en esta página
function mirarSalida() { if (__uidVista && !uidActual() && Cierre.fue(__uidVista)) olvidarCuenta(); }

// Trae todo lo de la cuenta. Sube lo pendiente a la vez: son transacciones, no dependen de haber leído.
async function refreshUserDataAfterLogin() {
    const uid = uidConNube();
    __leyendoNube = true;
    updateAuthUI();
    subirPendientes({ manual: true, todo: true });
    const [capital, , dias] = await Promise.all([loadCapitalConfig(true), loadDataFirestore().catch(() => false), leerColeccion()]);
    if (uidConNube() !== uid) return;
    if (!dias && !__coleccionViva) {
        // La lectura falló: vuelve lo que había en este teléfono, si era de esta cuenta
        __errorLectura = true;
        if (__copia) Object.keys(__copia).forEach(k => { if (!__remotos.has(k) && localStorage.getItem(`trading_${k}`) == null) guardarDiaLocal(k, conPendientes(k, __copia[k])); });
        if (!capital) refrescarCapital();
    }
    __copia = null;
    __leyendoNube = false;
    if (alMomento) {                      // todo a la vez: el modo, los movimientos, las cuentas y la lista
        refreshDisplayModeUI();
        refrescarCapital();
        if (__coleccionViva) await recalcCapitalTimeline(); else soltarPuerta();
        if (uidConNube() !== uid) return;
    }
    loadData();
    scheduleCapitalRecalc(0);
    updateAuthUI();
}

function alCambiarSesion() {
    const nuevo = uidConNube(), previo = alCambiarSesion.previo || '';
    // Se cerró sin que Firebase estuviera cargado y ahora la recupera: se cierra también en Firebase
    if (nuevo && !Cierre.alEntrar(nuevo, alCambiarSesion.previo === undefined)) { __uidVista = nuevo; window.signOutUser().catch(() => {}); return; }
    alCambiarSesion.previo = nuevo;
    if (alMomento && !nuevo) soltarPuerta();
    const otraCuenta = !!nuevo && !!__uidVista && __uidVista !== nuevo;
    if (nuevo) __uidVista = nuevo;
    else {
        Cierre.sinSesion();
        if (__uidVista && Cierre.fue(__uidVista)) { Suite.toast.quitar(); olvidarCuenta(); return; }
    }
    if (nuevo === previo) { updateAuthUI(); return; }
    if (!(nuevo && !previo && nuevo === __uidAlCargar)) Suite.toast.quitar();     // si solo se confirma la que ya era, «Deshacer» sigue
    if (otraCuenta) volverAHoy(); else recordarDia();
    cleanupJournalCollectionListener();
    clearTimeout(__reintento);
    // La nube manda: se borra lo local para que una copia vieja no resucite lo que se borró en otro equipo.
    // Lo anotado sin subir vive aparte, en Pendientes. Si es la misma cuenta de antes, los días quedan en memoria por si falla la lectura.
    const misma = !!nuevo && !previo && nuevo === __uidAlCargar;
    // El capital guardado aquí puede ser de otra cuenta: no se mezcla ni se sube a esta
    let deOtra = false;
    if (nuevo) try {
        const de = localStorage.getItem('jornada_capital_de');
        deOtra = !!de && de !== nuevo;
        localStorage.setItem('jornada_capital_de', nuevo);
    } catch (e) { /* ignore */ }
    if (nuevo) {
        __copia = misma && !deOtra ? Object.fromEntries(getLocalTradingKeys().map(k => [k, leerDiaLocal(k)])) : null;
        // Con alMomento y la misma cuenta los días se quedan: la lectura entera quita los que ya no existan (recibirColeccion)
        if (!alMomento || !misma || deOtra) try {
            for (let i = localStorage.length - 1; i >= 0; i--) {
                const k = localStorage.key(i);
                if (k && k.startsWith('trading_')) localStorage.removeItem(k);
            }
        } catch (e) { console.warn('No se pudo limpiar la copia local tras iniciar sesión', e); }
    }
    __remotos.clear(); __tick.clear(); __journalCache.clear();
    __capRemoto = null; __coleccionViva = __huboLectura = __errorLectura = false; __leyendoColeccion = null; __errorSubida = '';
    if (!misma || deOtra) {
        __cacheFiable = false;
        __cuadra = true; __deHoy = __alAbrir = null; __cambioMio = false;
        if (nuevo) {
            __calculado = false; __lastJournalsCache = {}; capitalTimeline = []; __filaAbierta = null;
            currentData = { tps: [], sls: [] };
            capitalConfig = { initial: previo || deOtra ? 0 : capitalConfig.initial, withdrawals: [], deposits: [] };
        }
    }
    if (nuevo) { if (!misma || deOtra) loadData(); refreshUserDataAfterLogin(); }
    else { __leyendoNube = false; loadData(); updateAuthUI(); }                  // caducó: aquí no se borra nada
}
function watchAuthChanges() {
    const conecta = () => {
        window._firebase.auth.onAuthStateChanged(alCambiarSesion);
        updateAuthUI();
    };
    if (window._firebase && window._firebase.auth) conecta();
    else window.addEventListener('firebase-auth-ready', conecta, { once: true });
}

let authModalMode = 'register'; // 'register' o 'login'
function translateAuthError(err) {
    if (!err) return 'Error de autenticación.';
    const code = (err && err.code) || '';
    const map = {
        'auth/invalid-email': 'El correo electrónico no es válido.',
        'auth/user-disabled': 'Esta cuenta ha sido deshabilitada.',
        'auth/user-not-found': 'No existe una cuenta con ese correo.',
        'auth/wrong-password': 'La contraseña es incorrecta.',
        'auth/invalid-credential': 'Correo o contraseña incorrectos.',
        'auth/invalid-login-credentials': 'Correo o contraseña incorrectos.',
        'auth/email-already-in-use': 'Ya existe una cuenta con ese correo. Inicia sesión.',
        'auth/weak-password': 'La contraseña es muy débil (mínimo 6 caracteres).',
        'auth/missing-password': 'Ingresa tu contraseña.',
        'auth/missing-email': 'Ingresa tu correo electrónico.',
        'auth/too-many-requests': 'Demasiados intentos. Espera un momento e inténtalo de nuevo.',
        'auth/network-request-failed': 'Sin conexión. Revisa tu internet e inténtalo de nuevo.',
        'auth/popup-closed-by-user': 'Cerraste la ventana antes de iniciar sesión.',
        'auth/popup-blocked': 'El navegador bloqueó la ventana emergente. Permítela e inténtalo de nuevo.',
        'auth/cancelled-popup-request': 'Se canceló el inicio de sesión.',
        'auth/operation-not-allowed': 'Este método de inicio de sesión no está habilitado.',
        'auth/account-exists-with-different-credential': 'Ya existe una cuenta con este correo usando otro método.',
    };
    if (map[code]) return map[code];
    if (err.message) return err.message.replace(/^Firebase:\s*/i, '');
    return 'Error de autenticación.';
}
function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function setAuthFormError(message, ok) {
    const el = $id('auth-error');
    if (!el) return;
    el.classList.toggle('hidden', !message);
    el.className = `${ok ? 'okm' : 'err'}${message ? '' : ' hidden'}`;
    el.innerHTML = message ? Suite.ic(ok ? 'ok' : 'warn') + `<span>${escapeHtml(message)}</span>` : '';
}
function setAuthSubmitLoading(loading) {
    $id('auth-modal-submit').disabled = $id('auth-google-btn').disabled = !!loading;
    $id('auth-modal-submit-spinner').classList.toggle('hidden', !loading);
    $id('auth-modal-submit-text').textContent = loading ? 'Procesando…' : authModalMode === 'register' ? 'Crear cuenta' : 'Entrar';
}

function openAuthModal(mode = 'register') {
    const nueva = mode === 'register', pass = $id('auth-password'), abierta = Suite.hoja.abierta() === 'auth-modal-overlay';
    authModalMode = nueva ? 'register' : 'login';
    setAuthFormError('');
    setAuthSubmitLoading(false);
    $id('auth-modal-title').textContent = nueva ? 'Crear cuenta' : 'Entrar';
    $id('auth-modal-subtitle').textContent = nueva ? 'Regístrate para sincronizar tu jornada de trading.' : 'Bienvenido de vuelta. Accede a tu cuenta.';
    $id('auth-password-label').textContent = nueva ? 'Contraseña, mínimo 6 caracteres' : 'Contraseña';
    pass.setAttribute('autocomplete', nueva ? 'new-password' : 'current-password');
    $id('auth-forgot-row').classList.toggle('hidden', nueva);
    [['auth-modal-switch-login', !nueva], ['auth-modal-switch', nueva]].forEach(([id, on]) => { const b = $id(id); b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; });
    if (abierta) return;
    const foco = $id('auth-email').value ? '#auth-password' : '#auth-email', abre = () => Suite.hoja.abrir('auth-modal-overlay', { foco, alCerrar: () => { pass.value = ''; setAuthFormError(''); verClave(false); } });
    return Suite.hoja.abierta() ? Suite.hoja.cerrarTodas().then(abre) : abre();
}
function closeAuthModal() { return Suite.hoja.cerrar(undefined, 'auth-modal-overlay'); }
function verClave(ver) {
    $id('auth-password').setAttribute('type', ver ? 'text' : 'password');
    $id('auth-toggle-password').setAttribute('aria-label', ver ? 'Ocultar contraseña' : 'Mostrar contraseña');
    $id('auth-toggle-password').setAttribute('aria-pressed', String(!!ver));
}

// Los tres accesos: mismo indicador de espera, mismos errores en español. Sin Firebase no hay función: es falta de red.
async function pedirAcceso(fn, ...args) {
    setAuthFormError('');
    setAuthSubmitLoading(true);
    try {
        if (typeof window[fn] !== 'function') throw { code: 'auth/network-request-failed' };
        await window[fn](...args);
        return true;
    } catch (err) {
        console.warn('Acceso:', err);
        setAuthFormError(translateAuthError(err));
        return false;
    } finally { setAuthSubmitLoading(false); }
}
async function handleAuthSubmit() {
    const emailEl = $id('auth-email'), passEl = $id('auth-password'), email = emailEl.value.trim(), password = passEl.value;
    const falla = (m, el) => { setAuthFormError(m); el.focus(); };
    if (!email) return falla('Ingresa tu correo electrónico.', emailEl);
    if (!isValidEmail(email)) return falla('El correo no tiene un formato válido.', emailEl);
    if (!password) return falla('Ingresa tu contraseña.', passEl);
    if (password.length < 6) return falla('La contraseña debe tener al menos 6 caracteres.', passEl);
    const nueva = authModalMode === 'register';
    if (!await pedirAcceso(nueva ? 'registerWithEmailPassword' : 'loginWithEmailPassword', email, password)) return;
    emailEl.value = '';
    await closeAuthModal();
    showToast(nueva ? 'Cuenta creada. Sesión iniciada.' : 'Sesión iniciada', 'success');
}
async function handleForgotPassword() {
    const emailEl = $id('auth-email'), email = emailEl.value.trim();
    if (!isValidEmail(email)) { setAuthFormError('Escribe tu correo arriba para enviarte el enlace de recuperación.'); emailEl.focus(); return; }
    if (await pedirAcceso('sendPasswordReset', email)) setAuthFormError('Te enviamos un correo para restablecer tu contraseña.', true);
}
function setupAuthModal() {
    $id('auth-form').addEventListener('submit', e => { e.preventDefault(); handleAuthSubmit(); });
    $id('auth-modal-switch').addEventListener('click', () => openAuthModal('register'));
    $id('auth-modal-switch-login').addEventListener('click', () => openAuthModal('login'));
    $id('auth-toggle-password').addEventListener('click', () => verClave($id('auth-password').getAttribute('type') !== 'text'));
    $id('auth-forgot-btn').addEventListener('click', handleForgotPassword);
    ['auth-email', 'auth-password'].forEach(id => $id(id).addEventListener('input', () => setAuthFormError('')));
    $id('auth-google-btn').addEventListener('click', async () => {
        if (!await pedirAcceso('signInWithGoogle')) return;
        await closeAuthModal();
        showToast('Sesión iniciada con Google.', 'success');
    });
}

// ==================== RE-SINCRONIZAR ====================
// En el teléfono el sistema duerme la página y el listener deja de recibir. Al volver al primer plano, o al volver la
// red, se sube lo pendiente y se lee de nuevo.
let __lastForegroundSync = 0;
async function resyncFromFirestore(reason) {
    const now = Date.now();
    if (now - __lastForegroundSync < 500) return;                               // visibilitychange y focus llegan juntos
    __lastForegroundSync = now;
    const uid = uidConNube();
    if (!navigator.onLine || !uid || __borrando || __leyendoNube) return;
    try {
        ensureJournalCollectionListener();
        subirPendientes({ todo: true });
        const [, dias] = await Promise.all([loadDataFirestore(), leerColeccion(), __capRemoto ? true : loadCapitalConfig()]);
        if (uidConNube() !== uid) return;
        if (!dias && !__huboLectura) __errorLectura = true;
        scheduleCapitalRecalc(0);
        pintarSync();
    } catch (err) {
        console.warn('resyncFromFirestore (' + reason + ') falló:', err);
    }
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') resyncFromFirestore('visibilitychange'); });
window.addEventListener('focus', () => resyncFromFirestore('focus'));
Cierre.vigila(uidActual);
window.addEventListener('pageshow', (e) => { if (e.persisted) resyncFromFirestore('pageshow-bfcache'); });
window.addEventListener('online', () => {
    pintarSync();
    if (!window._firebase) { recargarCuandoSePueda(true); return; }                 // Firebase no llegó a cargar: hace falta recargar
    __lastForegroundSync = 0;
    resyncFromFirestore('online');
});
window.addEventListener('offline', pintarSync);
window.addEventListener('firebase-fallo', () => { updateAuthUI(); scheduleCapitalRecalc(0); });
// Otra pestaña cambió los pendientes
window.addEventListener('storage', (e) => { if (!e.key || e.key === Cierre.CLAVE || e.key.startsWith(Cierre.AUTH)) mirarSalida(); });
window.addEventListener('storage', (e) => { if (e.key === Pendientes.CLAVE) { refrescarDia(datePicker.value); refrescarCapital(); repintar(); } });

// ==================== PWA: SERVICE WORKER E INSTALACIÓN ====================
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        const primera = !navigator.serviceWorker.controller;
        navigator.serviceWorker.register('./sw.js').then((reg) => {
            if (reg.waiting) reg.waiting.postMessage({ type: 'SKIP_WAITING' });
            reg.addEventListener('updatefound', () => {
                const sw = reg.installing;
                if (sw) sw.addEventListener('statechange', () => { if (sw.state === 'installed' && navigator.serviceWorker.controller) sw.postMessage({ type: 'SKIP_WAITING' }); });
            });
        }).catch((err) => { console.warn('Service Worker registration failed:', err); });
        // Versión nueva: se recarga cuando no haya nada a medio escribir. En la primera visita no hace falta.
        let ya = primera;
        navigator.serviceWorker.addEventListener('controllerchange', () => { if (ya) { ya = false; return; } setTimeout(() => recargarCuandoSePueda(), 300); });
    });
}

let __deferredInstallPrompt = null;
const enIOS = /iphone|ipad|ipod/i.test(navigator.userAgent || '');
const verInstalar = (si) => ['btn-install-pwa', 'btn-instalar-d'].forEach(id => { const b = $id(id); if (b) b.classList.toggle('hidden', !si); });
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); __deferredInstallPrompt = e; verInstalar(true); });
async function triggerInstall() {
    if (!__deferredInstallPrompt) {
        const puesta = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
        if (puesta) showToast('La app ya está instalada en este dispositivo.', 'info', 3500);
        else showToast('Para instalar: usa "Compartir → Añadir a inicio" en tu navegador.', 'info', 5000);
        return;
    }
    try {
        __deferredInstallPrompt.prompt();
        const { outcome } = await __deferredInstallPrompt.userChoice;
        if (outcome === 'accepted') showToast('¡App instalada!', 'success');
    } catch (err) {
        console.warn('Install prompt error:', err);
    } finally {
        __deferredInstallPrompt = null;
        verInstalar(false);
    }
}
window.addEventListener('appinstalled', () => { __deferredInstallPrompt = null; verInstalar(false); showToast('¡App instalada en tu dispositivo!', 'success', 3500); });

// ==================== CONTROLES ====================
// La fila del escritorio y la hoja escriben en los mismos campos
function reflejar(el) {
    const id = el.dataset.opMirror || el.id, v = el.value;
    if (el.dataset.opMirror) { $id(id).value = v; pintarLectura($id(id)); }
    else document.querySelectorAll(`[data-op-mirror="${id}"]`).forEach(x => { x.value = v; pintarLectura(x); });
}
document.addEventListener('input', (e) => {
    const t = e.target;
    if (!t || !t.classList) return;
    if (t.classList.contains('is-invalid')) limpiarError(t);
    if (t.id === 'op-asset' || t.dataset.opMirror === 'op-asset' || t.dataset.field === 'asset') {
        const mayus = t.value.toUpperCase();
        if (mayus !== t.value) { const a = t.selectionStart, b = t.selectionEnd; t.value = mayus; try { t.setSelectionRange(a, b); } catch (err) { /* ignore */ } }
    }
    if (t.getAttribute('inputmode') === 'decimal') pintarLectura(t);
    if (t.id === 'op-asset' || t.id === 'op-input' || t.dataset.opMirror) reflejar(t);
    if (t.closest('#op-details-panel')) pintarDetalles();
});
document.addEventListener('keydown', (e) => {
    const t = e.target, d = t && t.dataset;
    if (!d) return;
    // Enter en Activo pasa a Monto; en Monto lleva a Take Profit y no guarda: no se sabe si fue ganancia o pérdida
    if (e.key === 'Enter' && !e.isComposing) {
        const campo = t.id === 'op-asset' || t.id === 'op-input' ? t.id : d.opMirror, fila = d.opMirror ? $id('op-rapido') : $id('hoja-op');
        if (campo) {
            e.preventDefault();
            const sig = campo === 'op-asset' ? (d.opMirror ? fila.querySelector('[data-op-mirror="op-input"]') : $id('op-input')) : fila.querySelector('.btn.tp');
            sig.focus();
        } else if (t.matches && t.matches('#row-editor-op input')) { e.preventDefault(); saveEdit(); }
        else if (t.matches && t.matches('#hoja-mov input')) { e.preventDefault(); submitCapMove(t.id.startsWith('deposit') ? 'deposits' : 'withdrawals'); }
    }
    // Pestañas con flechas (movimientos y acceso)
    if (/^Arrow(Left|Right)$/.test(e.key) && t.getAttribute('role') === 'tab' && t.closest('.seg')) {
        const otra = [...t.closest('.seg').querySelectorAll('[role=tab]')].find(b => b !== t);
        e.preventDefault(); otra.click(); otra.focus();
    }
});
document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('button');
    if (!b || b.disabled) return;
    const d = b.dataset;
    if (d.lado) ponerLado(b.closest('.lado'), b.getAttribute('aria-pressed') === 'true' ? '' : d.lado);
    else if (d.reciente) { $id('op-asset').value = d.reciente; reflejar($id('op-asset')); $id('op-input').focus(); }
    else if (d.dia) ponerFecha(moverDia(datePicker.value, Number(d.dia)));
    else if (d.mes) { const M = listaMeses(), k = M[M.indexOf(__mes) + Number(d.mes)]; if (k) irAMes(k); }
    else if (d.irMes) irAMes(d.irMes);
    else if (d.dateKey) { if (Suite.esEscritorio()) ponerFecha(d.dateKey); else { __diaSel = d.dateKey; pintarMes(); } }
    else if (d.abrirDia) { ponerFecha(d.abrirDia); switchJornadaTab('operar'); }
    else if (d.borraMov) deleteCapMove(d.kind, d.borraMov);
    else if (d.clave) resolverCambio(d.clave, d.rev);
    else if (d.anon) d.anon === 'subir' ? subirSinSesion() : descartarSinSesion();
    else if ('reintentar' in d) reintentar();
    else if ('registrarOp' in d) abrirRegistro({ detalles: d.registrarOp === 'detalles' });
});

// ==================== ARRANQUE ====================
(function arrancar() {
    const hoy = hoyKey();
    // Venir de otra página con #registrar anota siempre en el día de hoy; «Neto de hoy», en el inicio de la app, abre hoy (#hoy)
    const destino = location.hash, enHoy = destino === '#registrar' || destino === '#hoy';
    if (enHoy || destino === '#mes' || destino === '#bybit') history.replaceState(history.state, '', location.pathname + location.search);
    // La versión anterior lo guardaba en localStorage, sin caducidad: solo vale si es ella la que se acaba de recargar para dar paso a esta
    let anterior = '';
    try {
        const nav = performance.getEntriesByType('navigation')[0];
        if (nav && nav.type === 'reload' && !Suite.enApp) anterior = localStorage.getItem(DATE_STORAGE_KEY) || '';
        localStorage.removeItem(DATE_STORAGE_KEY);
    } catch (e) { /* ignore */ }
    datePicker.value = !enHoy && (diaDeLaVisita() || anterior) || hoy;
    if (!datePicker.value) datePicker.value = hoy;
    __fechaBuena = datePicker.value;
    __diaElegido = __fechaBuena !== hoy;
    recordarDia();
    window.addEventListener('pagehide', recordarDia);
    __mes = Suite.esEscritorio() ? __fechaBuena.slice(0, 7) : hoy.slice(0, 7);
    const resumen = Suite.leerJSON(RESUMEN_KEY);
    __cacheFiable = !!(resumen && resumen.uid && resumen.uid === __uidAlCargar);

    datePicker.addEventListener('change', alCambiarFecha);
    // Pulsar la fecha abre el selector del sistema
    const caja = $id('date-picker-wrapper'), abre = e => { e.preventDefault(); try { datePicker.showPicker(); } catch (err) { datePicker.focus(); } };
    if (caja) {
        caja.addEventListener('click', abre);
        caja.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') abre(e); });
    }
    setupAuthModal();
    setupCapitalInput();
    setupCurva();
    verInstalar(enIOS && !Suite.enApp && !window.navigator.standalone);

    __consola = Suite.consola({
        actual: 'jornada', activa: 'operar', registrar: () => abrirRegistro(), alCambiar: switchJornadaTab,
        secciones: Object.keys(TITULOS).map(n => ({ id: n, nombre: TITULOS[n], attrs: `id="jt-tab-${n}"`, controla: 'tab-' + n }))
    });
    switchJornadaTab(destino === '#mes' ? 'mes' : destino === '#bybit' ? 'capital' : 'operar');
    refreshDisplayModeUI();
    pintarFecha();
    loadCapitalConfig();
    loadData();
    updateAuthUI();
    if (alMomento) saleAlMomento(resumen);
    let dia = hoy;
    Suite.reloj(() => { if (hoyKey() !== dia) { dia = hoyKey(); pintarFecha(); pintarCalculos(); } pintarSync(); });
    const ancho = window.matchMedia('(min-width:1080px)');
    if (ancho.addEventListener) ancho.addEventListener('change', () => { renderUI(); pintarMes(); renderCapitalSparkline(); });

    watchAuthChanges();
    if (destino === '#registrar') abrirRegistro({ volver: true });
    if (destino === '#bybit') window.__abreBybit = true;   // la abre bybit.js cuando sepa cómo está la clave
})();
