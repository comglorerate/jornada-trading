/* Trading Suite · Bybit: habla con la parte nativa (window.BybitNativo) y junta lo que lee. Sin pantallas.
   Lee de Bybit y, cuando el dueño lo decidió, guarda en su nube. En localStorage apunta una sola cosa: qué cuentas de Jornada conectaron Bybit en este teléfono (para saber, al cerrar sesión, si hay clave que borrar). La clave no pasa por aquí: la pide y la guarda la parte nativa. */
(function(raiz){'use strict';
const J = () => raiz.BybitJornada || require('./bybit-jornada.js'), C = () => raiz.BybitComprobar || require('./bybit-comprobar.js');
const DESDE = Date.UTC(2026, 11, 23, 5);                       // el registro empieza el 23 dic 2026 a las 05:00 UTC. Nada anterior
const ESPERA = 15000, LARGA = 15 * 60000, zona = () => Intl.DateTimeFormat().resolvedOptions().timeZone;
/* el mismo en todas las páginas de la app (en-vivo.js, resumen-hoy.js): no empieza de cero al cambiar. -1 es siempre «no se sabe» */
const reloj = () => (performance.timeOrigin || 0) + performance.now();
let n = 0, puesto = null; const pend = new Map(), oyentes = new Set();
const puente = () => raiz.BybitNativo && typeof raiz.BybitNativo.postMessage === 'function' ? raiz.BybitNativo : null, hay = () => !!puente();

function llega(e) { let m; try { m = JSON.parse(e.data); } catch (x) { return; } if (!m || typeof m !== 'object') return;
  if (m.evento) { if (m.evento === 'abierto') { muda = false; if (adelanto && adelanto.uid === m.uid) adelanto.abierto = true; } oyentes.forEach(f => f(m)); return; }
  const p = pend.get(m.id); if (p) { pend.delete(m.id); clearTimeout(p.t); p.ok(m); } }
/* Siempre responde: si la parte nativa calla, {error:'SIN_RESPUESTA'}. ms = 0: sin límite, porque delante hay un diálogo */
/* ¿hay una lectura de red en marcha? Mientras la parte nativa siga con ella no se dice «Sin conexión»: lo dirá ella si no llega a Bybit. Pasado un minuto sin respuesta deja de valer.
   muda: la última no llegó a Bybit. Hasta que llegue otra, lo que hay en marcha no cuenta: si no, sin salida a internet se iría de «Sin conexión» a «Comprobando…» con cada intento */
const enMarcha = new Map(), leyendo = () => !muda && [...enMarcha.values()].some(t => reloj() - t < 60000); let muda = false;
function pide(orden, datos, ms = ESPERA) { if (orden !== 'sincronizar' || datos.disco) return pideYa(orden, datos, ms); const c = {}; enMarcha.set(c, reloj()); return pideYa(orden, datos, ms).then(r => { enMarcha.delete(c); muda = /^SIN_RE/.test(r.error || ''); return r; }); }
function pideYa(orden, datos, ms) { const p = puente(); if (!p) return Promise.resolve({ error: 'SIN_RESPUESTA' });
  if (puesto !== p) { puesto = p; p.onmessage = llega; }
  return new Promise(ok => { const id = 'j' + (++n) + '_' + Date.now(), t = ms ? setTimeout(() => { pend.delete(id); ok({ error: 'SIN_RESPUESTA' }); }, ms) : 0; pend.set(id, { ok, t });
    try { p.postMessage(JSON.stringify({ ...datos, id, orden })); } catch (e) { clearTimeout(t); pend.delete(id); ok({ error: 'SIN_RESPUESTA' }); } }); }
const alCambiar = f => { oyentes.add(f); return () => oyentes.delete(f); };
/* ¿esta cuenta puso una clave aquí? Se apunta al abrir la pantalla de la clave y con cada estado; se borra cuando la parte nativa dice que no queda nada */
const PUSO = 'bybit_clave_v1:', puso = uid => { try { return raiz.localStorage.getItem(PUSO + uid) === '1'; } catch (e) { return false; } }, apunta = (uid, si) => { try { if (si) raiz.localStorage.setItem(PUSO + uid, '1'); else raiz.localStorage.removeItem(PUSO + uid); } catch (e) { /* sin espacio */ } };
const suya = e => !!e && !e.otraCuenta && (e.conectado === true || !!e.cuenta || e.ultima > 0 || e.conectada > 0);
const ajeno = new Set();   // cuentas a las que no les va el borrado a medias que hay: es de otra
async function estado(uid, ms) { const e = await pide('estado', { uid }, ms); if (typeof e.conectado === 'boolean') { if (suya(e)) apunta(uid, true); else if (e.otraCuenta || !e.error) apunta(uid, false); }
  const medias = e.error === 'ALMACEN' && e.codigo === 4; if (medias && (ajeno.has(uid) || !puso(uid))) { ajeno.add(uid); apunta(uid, false); return { ...e, error: '', codigo: 0 }; } if (typeof e.conectado === 'boolean' && !medias) ajeno.delete(uid); return e; }
// al cerrarse la pantalla de la clave se mira en qué quedó: quien la abrió y se arrepintió no tiene clave
const conectar = async uid => { const antes = puso(uid); let abrio = false; apunta(uid, true); const quita = alCambiar(m => { if (m.evento === 'cambio') { abrio = true; quita(); estado(uid); } }), r = await pide('conectar', { uid });
  if (r.error && !abrio) { quita(); apunta(uid, antes); } return r; };   // no llegó a abrirse: queda como estaba
/* Con plazo, salvo mientras la persona tiene el diálogo delante: la parte nativa avisa al abrirlo y al cerrarlo */
const desconectar = (uid, motivo) => new Promise(ok => { let t; const pon = () => { clearTimeout(t); t = setTimeout(() => fin({ error: 'SIN_RESPUESTA' }), ESPERA); }, quita = alCambiar(m => { if (m.evento === 'dialogo') { if (m.abierto) clearTimeout(t); else pon(); } }), fin = r => { clearTimeout(t); quita(); ok(r); };
  pon(); pide('desconectar', { uid, hasta: Date.now() + ESPERA, ...(motivo ? { motivo } : {}) }, 0).then(fin); });

/* filas de cada semana, por su huella: si no cambió, no se vuelven a pedir */
let guarda = { uid: '', s: new Map(), revisar: [], que: '' }, ult = null;   // ult: el último informe de esta página, por si Bybit no tiene nada nuevo
const olvidar = () => { guarda = { uid: '', s: new Map(), revisar: [], que: '' }; ult = null; adelanto = null; revisado = { que: '', at: -1e9 }; calla = false; };
async function semana(uid, k, rev) { const v = guarda.s.get(k); if (v && v.rev === rev) return v;
  for (let vez = 0; vez < 3; vez++) { const f = { log: [], ejec: [], cierres: [] }; let tras = 0, de = null, bien = true;
    while (tras !== null) { const r = await pide('filas', { uid, k, tras }); if (r.error) return r;
      if (!Array.isArray(r.filas) || de !== null && r.rev !== de || typeof r.sigue === 'number' && r.sigue <= tras) { bien = false; break; }
      de = r.rev; for (const [tipo, fila] of r.filas) if (Object.prototype.hasOwnProperty.call(f, tipo)) f[tipo].push(fila); tras = typeof r.sigue === 'number' ? r.sigue : null; }
    if (bien) { const x = { rev: de, f }; if (guarda.uid === uid) guarda.s.set(k, x); return x; } }
  return { error: 'ALMACEN', codigo: 0 }; }

/* De una respuesta con semanas y saldo a un informe. dias y cap: lo que ya hay en Jornada, solo para comparar */
async function arma(uid, r, { dias, cap, desde, ini, vistas: otras }) { const inicio = desde || DESDE; if (guarda.uid !== uid) { const a = adelanto; olvidar(); adelanto = a; guarda.uid = uid; } const f = { log: [], ejec: [], cierres: [] };
  for (const { k, rev } of r.semanas) { const s = await semana(uid, k, rev); if (s.error) return s; for (const t in f) for (const x of s.f[t]) f[t].push(x); }
  const a = r.ahora || {}; if (!a.saldo || !isFinite(a.saldo.usdt) || !(a.saldo.at > 0)) return { error: 'SERVIDOR', codigo: 0 };
  let i; try { const v = vistas(a.vistas); for (const k in otras || {}) if (!v[k] || otras[k].visto > v[k].visto) v[k] = otras[k];   // el stop que vio otro teléfono también vale
    i = C().informe(f, { desde: inicio, zona: zona(), saldo: a.saldo, posiciones: a.posiciones, vistas: v, dias, cap }); i.vistasDe = v; i.cuenta = r.cuenta || ''; } catch (e) { return { error: 'FORMATO', codigo: 0 }; }
  guarda.revisar = [...new Set([...(i.hueco || []).slice(0, 2).filter(Boolean).map(J().semana), ...[...new Set(i.lec.provis.map(p => J().semana(p.cierre)))].slice(-6)])]; guarda.que = guarda.revisar.length ? JSON.stringify([i.hueco || 0, i.lec.provis.map(p => p.idCierre)]) : ''; return Object.assign(i, { ultima: r.ultima, paginas: r.paginas ?? null, repetidas: r.repetidas || 0, corta: corta(ini, i), ordenes: a.ordenes || [], comision: raiz.EnVivo ? raiz.EnVivo.comisiones(f.ejec) : {}, tope: tope(f.ejec, inicio) }); }
/* la hora de Bybit del último cierre que conoce esta lectura. Las ejecuciones llegan antes que la lista de cierres. Sin ninguno, desde cuándo se lee */
const tope = (ejec, desde) => ejec.reduce((t, e) => /^(Trade|AdlTrade|BustTrade)$/.test(e.execType) && /USDT$/.test(e.symbol) && Number(e.closedSize) > 0 ? Math.max(t, Number(e.execTime) || 0) : t, desde);
const vistas = v => { const s = {}; for (const k in v || {}) s[k] = { ...(Number(v[k].sl) > 0 ? { sl: Number(v[k].sl) } : {}), tps: (v[k].tps || []).map(Number).filter(x => x > 0), visto: Number(v[k].visto) || 0 }; return s; };

/* ══════════ Guardar en Jornada (ESPECIFICACION de Bybit, 5.1). Todo son transacciones: o entra entero, o no entra ══════════
   o = {fs:{db, doc, collection, runTransaction, getDoc, getDocs}, uid, vigente():¿sigue abierta esa cuenta?, con: estado de la clave, avance(hechos, total), va([[ruta, documento o null]]): lo que se acaba de escribir}
   Orden: 1) estado y capital inicial; 2) grupos de hasta 20 días, cada uno con sus días, libros, movimientos y ajustes; 3) estado final. Si se corta, lo escrito está completo hasta el último grupo. */
const V = 1, GRUPO = 20, KS = ['deposits', 'withdrawals'], CALMA = 15 * 60000;
const limpio = x => JSON.parse(JSON.stringify(x)), falla = code => Object.assign(new Error(code), { code }), Pe = () => raiz.Pendientes;
const plazo = (p, ms = 25000) => { let t; return Promise.race([p, new Promise((_, no) => { t = setTimeout(() => no(falla('lento')), ms); })]).finally(() => clearTimeout(t)); };
const conMod = (mod, db) => ({ db, doc: mod.doc, collection: mod.collection, runTransaction: mod.runTransaction, getDoc: mod.getDocFromServer || mod.getDoc, getDocs: mod.getDocsFromServer || mod.getDocs });
/* de una en una entre la portada y Jornada. Si el navegador no tiene llaves, bastan las transacciones */
const llave = f => raiz.navigator && raiz.navigator.locks ? raiz.navigator.locks.request('suite-bybit', f) : f();
const cuentaDia = d => { const s = l => ((d || {})[l] || []).reduce((a, x) => a + (Number(x.value) || 0), 0); return { tp: ((d || {}).tps || []).length, sl: ((d || {}).sls || []).length, neto: s('tps') - s('sls') }; };
const cuentaCap = c => { const s = k => ((c || {})[k] || []).reduce((a, x) => a + (Number(x.amount) || 0), 0); return (Number((c || {}).initialCapital) || 0) + s('deposits') - s('withdrawals'); };
/* f(lee) → {pon: {ruta: documento | null (se borra)}, da}. Primero se lee todo, después se escribe, y solo lo que cambia */
async function tx(o, R, f) { const { fs, uid } = o; if (raiz.navigator && raiz.navigator.onLine === false) throw falla('unavailable'); let previo = null;
  const hecho = await plazo(fs.runTransaction(fs.db, async t => { const vio = new Map(), lee = async ruta => { if (!vio.has(ruta)) vio.set(ruta, t.get(fs.doc(fs.db, 'users', uid, ...ruta.split('/'))).then(s => s.exists() ? JSON.stringify(s.data()) : 'null')); return JSON.parse(await vio.get(ruta)); };   // una copia cada vez: quien la cambia no cambia lo leído
    if (previo && (await Promise.all(previo.va.map(async ([ruta, n]) => J().J(await lee(ruta)) === J().J(n)))).every(Boolean)) return previo;   // el intento anterior llegó y se perdió la respuesta: está hecho
    const { pon = {}, da } = await f(lee) || {}, antes = {}, va = []; for (const ruta in pon) { antes[ruta] = await lee(ruta); const n = pon[ruta] === null ? null : limpio(pon[ruta]); if (J().J(antes[ruta]) !== J().J(n)) va.push([ruta, n]); }
    if (o.vigente && !o.vigente()) throw falla('otra-cuenta'); for (const [ruta, n] of va) { const r = fs.doc(fs.db, 'users', uid, ...ruta.split('/')); if (n === null) t.delete(r); else t.set(r, n); } const r = { da, va, antes }; if (va.length) { previo = r; if (va.some(([ruta]) => /^(journals|config)\//.test(ruta))) dudaResumen(uid); } return r; }));
  if (o.va && hecho.va.length) o.va(hecho.va);   // los documentos como quedaron: Hoy pone al día con ellos los de este teléfono, antes de tocar el resumen
  for (const [ruta, n] of hecho.va) { R.escrituras++; const a = hecho.antes[ruta], [q, d] = ruta.split('/'); if (q === 'journals') { const x = cuentaDia(a), y = cuentaDia(n), c = R.cambios.dias[d] ||= { tp: 0, sl: 0, neto: 0 }; c.tp += y.tp - x.tp; c.sl += y.sl - x.sl; c.neto += y.neto - x.neto; c.n = y.tp + y.sl; R.cambios.capital += y.neto - x.neto; }
    if (ruta === 'config/capital') { R.cambios.capital += cuentaCap(n) - cuentaCap(a); R.cambios.movs = KS.flatMap(k => (n || {})[k] || []).filter(m => !String(m.id).startsWith('bb_aj_')).map(m => m.date); if (n && a && n.displayMode !== a.displayMode) R.cambios.mode = n.displayMode === 'percent' ? '%' : '$'; } }
  return hecho.da; }
/* El resumen de Hoy se cambia después de escribir en la nube. Si la app se cierra en medio, queda esta marca y la portada lo rehace */
const dudaResumen = uid => { try { const s = JSON.parse(raiz.localStorage.getItem('suite_resumen_v1')); if (s && s.uid === uid && !s.duda) raiz.localStorage.setItem('suite_resumen_v1', JSON.stringify({ ...s, duda: 1 })); } catch (e) { /* sin resumen */ } };
const nuevoR = () => ({ ok: true, error: '', escrituras: 0, nuevas: 0, cambios: { dias: {}, capital: 0 } });
/* error: NO_HAY (nadie guardó todavía, o se quitó) · VERSION (lo escribió una app más nueva) · OTRA_CUENTA_NUBE · QUITANDO · DESDE (hay que leer otra vez) · NUBE_NO (sin permiso) · CAMBIO · NUBE (no contesta) */
const PROPIOS = /^(NO_HAY|VERSION|OTRA_CUENTA_NUBE|QUITANDO|DESDE|CAMBIO|SIN_SUBIR|NO_VALE)$/;
const cual = e => { const c = String(e && e.code || ''); return PROPIOS.test(c) ? c : c === 'otra-cuenta' ? 'SESION' : /permission-denied|unauthenticated/.test(c) ? 'NUBE_NO' : 'NUBE'; };
const entera = async f => { const R = nuevoR(); try { await f(R); } catch (e) { R.ok = false; R.error = cual(e); if (R.error === 'NUBE' && !/lento|unavailable/.test(e && e.code || '')) R.detalle = String(e && e.message || e).slice(0, 120); } return R; };
/* ¿se puede escribir sobre este registro? */
function mira(E, inf) { if (!E) throw falla('NO_HAY'); if (Number(E.v) > V) throw falla('VERSION'); if (E.quitando) throw falla('QUITANDO'); if (inf) { if (E.cuenta !== inf.cuenta) throw falla('OTRA_CUENTA_NUBE'); if (E.desde !== inf.desde) throw falla('DESDE'); } return E; }
/* otro equipo quitó lo importado y volvió a guardar mientras este iba por la mitad: hay que empezar de nuevo, o faltarían semanas */
const sigue = (E, prim, o) => { if (E.motor < prim || o.marca !== undefined && (E.marca || null) !== o.marca) throw falla('CAMBIO'); return E; }, marca = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);   // cada registro nace con la suya
/* V8: escribir, leer y borrar un documento de prueba. En transacción: sin red falla y no se queda en ninguna cola */
async function probarNube(o, vez = 0) { const { fs, uid } = o, r = fs.doc(fs.db, 'users', uid, 'bybit', 'prueba'); await plazo(fs.runTransaction(fs.db, async t => { if (o.vigente && !o.vigente()) throw falla('otra-cuenta'); t.set(r, { prueba: 1 }); }), 12000);
  const s = await plazo(fs.getDoc(r), 12000), bien = s.exists() && s.data().prueba === 1; if (!bien && !vez) return probarNube(o, 1); await plazo(fs.runTransaction(fs.db, async t => { t.delete(r); }), 12000); if (!bien) throw falla('no-esta'); }

/* 1. Solo al pulsar «Guardar en Jornada» la primera vez. quitar: ids de los movimientos a mano que él dejó en «Quitar» */
const primera = (o, R, inf, quitar, sueltos = []) => tx(o, R, async lee => { const [E, cap] = await Promise.all([lee('bybit/estado'), lee('config/capital')]); if (E) { mira(E, inf); return; }   // otro equipo llegó antes: se sigue con lo suyo
  const { deposits, withdrawals, ...suelto } = cap || {}, C = { ...cap }, sin = KS.filter(k => !Array.isArray(C[k])), at = Date.now(); for (const k of sin) C[k] = [];
  const n = { v: V, marca: marca(), cuenta: inf.cuenta, desde: inf.desde, motor: J().semana(inf.desde), ini: inf.ini, antes: { cap: cap ? suelto : null, ...(sin.length ? { sin } : {}) }, importando: '0', conectado: true, ...(o.dejar && o.dejar.length ? { dejados: o.dejar } : {}) };
  let q = 0; for (const id of quitar || []) if (!KS.some(k => J().quitarManual(C, n, k, id, at + q++))) throw falla('CAMBIO');
  C.initialCapital = inf.ini.v; if (C.displayMode === 'percent' || o.modo === 'percent') C.displayMode = 'dollars'; return { pon: { ...Object.fromEntries(sueltos.map(f => ['bybit/' + f, null])), 'bybit/estado': n, 'config/capital': C } }; });
/* 2. Un grupo de días. h: hechos por fecha; m: movimientos por fecha; propias: días que se repasan con lo que ya dice su libro */
/* lo que va a leer se pide todo junto al empezar: son los mismos documentos, pero se espera una vez y no cinco */
const grupo = (o, R, inf, prim, fechas, h, m, propias) => tx(o, R, async lee => { const Jo = J(), mas = Jo.mas, deEllos = fechas.filter(f => h[f] || propias.has(f)); await Promise.all(['bybit/estado', 'bybit/movimientos', 'config/capital', ...new Set(deEllos.flatMap(f => [...[-2, -1, 0, 1, 2].map(i => 'bybit/' + mas(f, i)), ...[-1, 0, 1].map(i => 'journals/' + mas(f, i))]))].map(lee)); if (corta((await lee('bybit/estado') || {}).ini, inf)) throw falla('CAMBIO'); const E = sigue(mira(await lee('bybit/estado'), inf), prim, o), D = {}, B = {}, trae = async (q, l) => { await Promise.all([...new Set(l)].map(async f => { q[f] ??= await lee((q === D ? 'journals/' : 'bybit/') + f); })); };
  await trae(B, fechas.flatMap(f => h[f] || propias.has(f) ? [-2, -1, 0, 1, 2].map(i => mas(f, i)) : []));
  const por = {}, donde = (id, f) => [0, -1, 1, -2, 2].map(i => mas(f, i)).find(g => B[g] && B[g].ops && B[g].ops[id]) || f; for (const f of fechas) for (const x of h[f] || []) (por[donde(Jo.idDe(x.clave), f)] ||= []).push(x);
  for (const f of fechas) if (propias.has(f) && B[f]) { const ya = new Set((por[f] || []).map(x => Jo.idDe(x.clave))); for (const [i, L] of Object.entries(B[f].ops || {})) if (L.h && !ya.has(+i)) (por[f] ||= []).push(L.h); }
  const F = Object.keys(por).sort(); await Promise.all([trae(D, F.flatMap(f => [-1, 0, 1].map(i => mas(f, i)))), trae(B, F.flatMap(f => [-2, -1, 0, 1, 2].map(i => mas(f, i))))]); const movs = await lee('bybit/movimientos'), cap = await lee('config/capital');
  const P = Pe(), mias = P ? P.deUid(o.uid) : [], ocupados = new Set(mias.filter(x => x.t === 'op' && Jo.esBybit(x.id)).map(x => x.id)), aj = {}, pon = {}; let nuevas = 0;
  const manuales = f => [-1, 0, 1].flatMap(i => { const g = mas(f, i), p = mias.filter(x => x.t === 'op' && x.fecha === g && !Jo.esBybit(x.id)), d = p.length ? P.mezclarDia(D[g], p, { optimista: true }).dia : D[g]; return ['tp', 'sl'].flatMap(t => ((d || {})[t + 's'] || []).filter(e => !Jo.esBybit(e.id)).map(e => ({ fecha: g, tipo: t, e }))); });
  for (const f of F) { const usadas = new Set([-2, -1, 1, 2].flatMap(i => Object.values((B[mas(f, i)] || {}).ops || {}).flatMap(x => x.con ? [x.con[2]] : []))), r = Jo.mezclar(f, D[f], B[f], por[f], { manuales: manuales(f), usadas, ocupados });
    if (r.dia) pon['journals/' + f] = D[f] = r.dia; if (r.libro) { nuevas += Object.entries(r.libro.ops).filter(([i, L]) => L.st === 'puesta' && !((B[f] || {}).ops || {})[i]).length; pon['bybit/' + f] = B[f] = r.libro; } aj[f] = Jo.ajusteDe(B[f]); }
  for (const f of fechas) if (propias.has(f)) aj[f] ??= Jo.ajusteDe(B[f]);
  const c = Jo.mezclarCapital(cap, movs, fechas.flatMap(f => m[f] || []), aj); if (c.cap) pon['config/capital'] = c.cap; if (c.libro) pon['bybit/movimientos'] = c.libro; if (E.importando && fechas.length) pon['bybit/estado'] = { ...E, importando: fechas[fechas.length - 1] };
  const vivas = new Set([...inf.lec.ops.map(x => Jo.idDe(x.idCierre || '')), ...inf.hechos.map(x => Jo.idDe(x.clave))]), sobran = F.flatMap(f => Object.entries(B[f]?.ops || {}).filter(([i, L]) => L.st === 'puesta' && L.h && L.h.cierra >= Math.max(inf.desde, prim * Jo.SEM) && !vivas.has(+i)).map(([i]) => +i));
  return { pon, da: { nuevas, sobran } }; });
/* las posiciones abiertas, para verlas también donde no está la clave. Sin contar en ningún total */
function abiertas(inf) { const num = v => Number(v) || 0; return (inf.posiciones || []).filter(p => num(p.size) > 0 && J().esUsdt(p.symbol)).map(p => { const lado = p.side === 'Sell' ? 'SHORT' : 'LONG', x = inf.lec.ops.find(q => q.estado === 'abierta' && q.simbolo === p.symbol && q.lado === lado), v = inf.vistasDe[p.symbol + '|' + lado] || {};
  return { simbolo: p.symbol, lado, apal: num(p.leverage), cant: num(p.size), entrada: num(p.avgPrice), marca: num(p.markPrice), sin: num(p.unrealisedPnl), liq: num(p.liqPrice), sl: v.sl || 0, tps: v.tps || [], visto: v.visto || inf.ahora, abre: x && x.apertura || 0, real: x ? num(x.netoBilletera) : 0, salidas: x ? x.partes.length : 0 }; }).sort((a, b) => b.abre - a.abre || (a.simbolo < b.simbolo ? -1 : 1)); }
const fijo = E => { const { ultima, saldo, caduca, abiertas: a, cuadre: c, ...R } = E; return J().J({ ...R, caduca: Math.floor((caduca || 0) / 864e5), a: (a || []).map(({ marca, sin, liq, visto, ...x }) => x), c: c && { real: c.real, abiertas: c.abiertas, ret: c.ret, sobran: c.sobran } }); };
/* 3. Lo último: el arranque siguiente, el saldo y las abiertas. Si solo cambió la hora o el precio del momento, no se escribe cada vez */
const remata = (o, R, inf, prim, sobran) => tx(o, R, async lee => { const [E0, cap] = await Promise.all([lee('bybit/estado'), lee('config/capital')]), E = sigue(mira(E0, inf), prim, o); if (E.cuadre && E.cuadre.at > inf.ahora) { if (!E.importando) return; const { importando, ...q } = E; return { pon: { 'bybit/estado': q } }; }   // otro equipo ya leyó algo más nuevo: el saldo y las abiertas son los suyos
  const libros = {}; for (const q of inf.saldoDe.ret.l || []) libros[q.f] ??= await lee('bybit/' + q.f); const ret = J().retDe({ l: inf.saldoDe.ret.l || [] }, id => Object.values(libros).some(B => B && B.ops && B.ops[id])), motor = J().arranque(inf.lec, { ahora: inf.ahora, desde: inf.desde, prim }), n = { ...E, motor, conectado: true, ultima: inf.ultima || inf.ahora, saldo: { usdt: inf.saldo, at: inf.ahora }, abiertas: abiertas(inf), caduca: o.con && o.con.caduca || 0 }, pon = {}; delete n.importando;
  n.cuadre = { real: inf.saldoDe.real, abiertas: inf.saldoDe.abiertas, ret, sobran, at: inf.ahora };
  if (!E.ini.fijo) { if (inf.ini.v !== E.ini.v || inf.ini.de !== E.ini.de) { if (cap && cap.initialCapital === E.ini.v) pon['config/capital'] = { ...cap, initialCapital: inf.ini.v }; n.ini = inf.ini; } if (E.importando) n.motor = J().semana(E.desde);   // el primer guardado no da por bueno el principio con una sola lectura: la siguiente lo vuelve a mirar entero
    else if (n.ini.de === 'fila' && motor > n.ini.sem) n.ini = { ...n.ini, fijo: true }; }
  if (fijo(n) !== fijo(E) || E.importando || !(n.ultima - (E.ultima || 0) < CALMA)) pon['bybit/estado'] = n; return { pon }; });
/* También con el capital inicial ya fijo: sin el principio, una operación se guardaría sin su apertura. A las 100 semanas ya no se mira, porque esa semana deja de leerse */
const corta = (I, inf) => !!I && I.de === 'fila' && I.ts > 0 && I.sem > J().semana(inf.ahora) - 100 && (inf.ini.de !== 'fila' || inf.ini.ts > I.ts || inf.ini.ts === I.ts && inf.ini.n < I.n);
async function escribe(o0, R, inf, propias = new Set(), sabe = null) { const Jo = J(), leeBase = () => tx(o0, R, async lee => { const [E, movs] = await Promise.all([lee('bybit/estado'), lee('bybit/movimientos')]); return { da: { E: mira(E, inf), espera: Object.values((movs || {}).ops || {}).some(L => L.st === 'espera') } }; }), base = sabe ? { E: mira(sabe.E, inf) } : await leeBase(), prim = base.E.motor, o = { ...o0, marca: base.E.marca || null }, h = {}, m = {}, z = o.zona || zona(), G = o.grupo || GRUPO, pone = (q, f, x) => (q[f] ||= []).push(x), I = base.E.ini || {};
  // a esta lectura le falta el principio, que ya se había leído: no se escribe nada, y la próxima vez se pide otra vez esa semana
  if (corta(I, inf)) { guarda.revisar = [I.sem, ...guarda.revisar.filter(k => k !== I.sem)]; R.corta = true; return; }
  for (const x of inf.hechos) if (Jo.semana(x.cierra) >= prim) pone(h, Jo.claveDia(x.cierra, z), x); for (const x of inf.lec.movs) if (Jo.semana(x.ts) >= prim) pone(m, x.fecha, x);
  const fechas = [...new Set([...Object.keys(h), ...Object.keys(m), ...propias])].sort(), sobran = new Set(); for (let i = 0; i < fechas.length; i += G) { const d = await grupo(o, R, inf, prim, fechas.slice(i, i + G), h, m, propias); if (sabe) sabe.vale = true; R.nuevas += d.nuevas; d.sobran.forEach(x => sobran.add(x)); if (o.avance) o.avance(Math.min(i + G, fechas.length), fechas.length); }
  if (!fechas.length && (base.espera ?? (await leeBase()).espera)) await grupo(o, R, inf, prim, [], h, m, propias);   // sin nada nuevo, aún hay un movimiento por decidir: pudo borrar el suyo
  if (o.puestas && R.escrituras) o.puestas(R);   // las operaciones ya están en su nube: se pueden enseñar. Falta el saldo y las abiertas
  await remata(o, R, inf, prim, [...sobran]); }
/* El primer guardado. Un libro sin registro es un resto (una app 2.4.1 que subió tarde un «Quitar»): se borra, o esa operación no entraría. Antes de llamarlo, la pantalla ya enseñó qué va a pasar */
const empieza = (o, inf, quitar) => entera(R => llave(async () => { const n = await leerNube(o), sueltos = n.estado ? [] : [...Object.keys(n.libros), ...(n.movs ? ['movimientos'] : [])].slice(0, 400); await primera(o, R, inf, quitar, sueltos); await escribe(o, R, inf); }));
const guardar = async (o, inf, quitar) => { const p = await entera(async () => { if (C().impide(inf)) throw falla('NO_VALE'); await probarNube(o); }); return p.ok ? empieza(o, inf, quitar) : { ...p, antes: true }; };   // antes: aún no se había escrito nada
/* Las veces siguientes, solo si ya hay registro. repasa: días en los que el libro y el día no dicen lo mismo */
/* o.E: el registro que la página ya tiene. Ahorra una ida a la nube: cada transacción lo compara con el de verdad antes de escribir. Si ya en la primera es otro, aún no se escribió nada y se empieza leyéndolo; si cambia después, se para como siempre */
const poner = (o, inf, repasa) => entera(R => llave(async () => { const sabe = o.E ? { E: o.E } : null, va = q => escribe(o, R, inf, new Set(repasa || []), q); try { await va(sabe); } catch (e) { if (!sabe || sabe.vale || cual(e) !== 'CAMBIO') throw e; await va(null); } }));

/* ── lo que decide el dueño: una transacción por decisión, con internet. d = {id, fecha: día de la de Bybit, con?: [fecha, tipo, id] de la suya} ── */
const decide = (o, que, d) => entera(R => llave(() => tx(o, R, async lee => { const Jo = J(), E = mira(await lee('bybit/estado')), cap0 = await lee('config/capital'), movs = await lee('bybit/movimientos'), cap = { ...cap0, deposits: [...((cap0 || {}).deposits || [])], withdrawals: [...((cap0 || {}).withdrawals || [])] }, at = Date.now(), otra = () => { throw falla('CAMBIO'); };
  if (que === 'mov-devolver' && (E.quitados || []).some(x => String(x.e.id) === String(d.id))) { Jo.devolverManual(cap, E, d.id); return { pon: { 'bybit/estado': E, 'config/capital': cap } }; }
  if (que === 'mov-sacar') { if (!KS.some(k => Jo.quitarManual(cap, E, k, d.id, at))) otra(); return { pon: { 'bybit/estado': E, 'config/capital': cap } }; }
  if (que === 'mov-dejar') return { pon: { 'bybit/estado': { ...E, dejados: [...new Set([...(E.dejados || []), String(d.id)])] } } };
  if (que.startsWith('mov-')) { const L = movs && movs.ops[d.id]; if (!L) otra(); const esta = KS.some(k => cap[k].some(x => String(x.id) === d.id)); if (que === 'mov-unir') { if (L.st !== 'espera' || !KS.some(k => cap[k].some(x => String(x.id) === L.con))) otra(); Jo.unirMov(cap, movs, d.id, at); } else if (que === 'mov-distintas') { if (L.st !== 'espera') otra(); Jo.distintasMov(cap, movs, d.id); } else if (que === 'mov-fuera') { if (esta) otra(); L.st = 'quitada'; } else Jo.ponerMov(cap, movs, d.id);
    return { pon: { 'bybit/movimientos': movs, 'config/capital': cap } }; }
  const B = await lee('bybit/' + d.fecha), L = B && B.ops && B.ops[d.id]; if (!L || !L.h) otra(); const con = que === 'unir' ? d.con || L.con : que === 'otravez' ? L.unida && [L.unida.fecha, L.unida.tipo, L.unida.e.id] : L.unida && [L.unida.fecha], fechas = [...new Set([d.fecha, ...(con ? [con[0]] : [])])], D = {}, mas = {}, sin = {}, LL = ['tps', 'sls']; for (const f of fechas) { const x = await lee('journals/' + f); sin[f] = LL.filter(k => !Array.isArray((x || {})[k])); D[f] = { ...x, tps: [...((x || {}).tps || [])], sls: [...((x || {}).sls || [])] }; }
  const hay = f => ['tps', 'sls'].some(k => D[f][k].some(x => Number(x.id) === Number(d.id))), suya = () => { if (!con) return null; for (const [k, t] of [['tps', 'tp'], ['sls', 'sl']]) { const e = D[con[0]][k].find(x => Number(x.id) === Number(con[2])); if (e) return [e, t]; } return null; };
  if (que === 'unir' || que === 'otravez') { const s = suya(); if (!s || L.unida && que === 'unir') otra(); const u = L.unida; let otro; if (que === 'unir' && d.con) for (const f of [-1, 0, 1].map(i => Jo.mas(con[0], i))) { const b = f === d.fecha ? B : await lee('bybit/' + f); for (const [i, x] of Object.entries((b || {}).ops || {})) if (+i !== Number(d.id) && x.st === 'espera' && x.con && Number(x.con[2]) === Number(con[2])) otro = [f, +i]; }   // otra de Bybit esperaba por esa: si se deshace, vuelve a esperar
    Jo.unir(D, B, d.id, s[0], s[1], con[0], d.fecha, at, que === 'unir' && !!d.con); if (otro) L.unida.era.otro = otro; if (u && que === 'otravez') { L.unida.i = u.i; L.unida.at = u.at; } }
  else if (que === 'desunir' || que === 'separar') { if (!L.unida) otra(); { const u = L.unida, q = u.era && u.era.otro, c = u.era && u.era.con; if (que === 'desunir') Jo.desunir(D, B, d.id, d.fecha); else { if (!hay(d.fecha)) otra(); Jo.separar(D, B, d.id);
      const j = c && (D[c[0]] || await lee('journals/' + c[0])); if (u.era && u.era.st === 'espera' && c && Number(c[2]) !== Number(u.e.id) && LL.some(k => ((j || {})[k] || []).some(x => Number(x.id) === Number(c[2])))) { const s = Jo.saca(D[d.fecha], d.id), nota = (s.e.details || {}).notes; if (nota && nota !== (u.e.details || {}).notes) Jo.pon(D[d.fecha], s.tipo, s.e); else { L.st = 'espera'; L.con = c; delete L.p; } } }   // esperaba por otra tuya: vuelve a preguntar, salvo que le hayas escrito algo
     
      if (q) { const [f, i] = q, b = f === d.fecha ? B : await lee('bybit/' + f), x = b && b.ops && b.ops[i]; if (x && x.st === 'puesta' && !x.unida) { if (!D[f]) { const y = await lee('journals/' + f); sin[f] = LL.filter(k => !Array.isArray((y || {})[k])); D[f] = { ...y, tps: [...((y || {}).tps || [])], sls: [...((y || {}).sls || [])] }; fechas.push(f); } const s = Jo.saca(D[f], i); if (s && (s.e.details || {}).notes) Jo.pon(D[f], s.tipo, s.e); else { x.st = 'espera'; x.con = [u.fecha, u.tipo, u.e.id]; delete x.p; if (b !== B) mas[f] = b; } } } } }
  else if (que === 'distintas') { if (L.st !== 'espera') otra(); if (L.con) Jo.distintas(B, d.id); Jo.pon(D[d.fecha], Jo.entradaDe(L.h).type, Jo.entradaDe(L.h)); L.st = 'puesta'; L.p = Jo.entradaDe(L.h); }
  else if (que === 'devolver' || que === 'volver') { if (L.st === 'espera') otra(); if (!hay(d.fecha)) Jo.devolver(D[d.fecha], B, d.id); else L.st = 'puesta'; } else if (que === 'fuera') { if (hay(d.fecha) || L.st === 'espera') otra(); Jo.fuera(B, d.id); } else if (que === 'usar') { if (!hay(d.fecha)) otra(); Jo.usarBybit(D[d.fecha], B, d.id); } else throw falla('NO_VALE');
  const c = Jo.mezclarCapital(cap0, movs, [], { [d.fecha]: Jo.ajusteDe(B), ...Object.fromEntries(Object.entries(mas).map(([f, b]) => [f, Jo.ajusteDe(b)])) }), pon = { ['bybit/' + d.fecha]: B }; for (const f in mas) pon['bybit/' + f] = mas[f]; for (const f of fechas) { for (const k of sin[f]) if (!D[f][k].length) delete D[f][k]; pon['journals/' + f] = D[f]; } if (c.cap) pon['config/capital'] = c.cap; if (c.libro) pon['bybit/movimientos'] = c.libro; return { pon }; })));
/* todo lo guardado de Bybit, del servidor. conDias: también los días y el capital */
async function leerNube(o, conDias) { const { fs, uid } = o, col = async n => { const s = await plazo(fs.getDocs(fs.collection(fs.db, 'users', uid, n))); if (s.metadata && s.metadata.fromCache) throw falla('unavailable'); const r = {}; s.forEach(d => { r[d.id] = limpio(d.data()); }); return r; };
  const [b, dias, c] = await Promise.all([col('bybit'), conDias ? col('journals') : null, conDias ? plazo(fs.getDoc(fs.doc(fs.db, 'users', uid, 'config', 'capital'))) : null]), { estado = null, movimientos = null, prueba, ...libros } = b; return { estado, movs: movimientos, libros, ...(conDias ? { dias, cap: c.exists() ? limpio(c.data()) : null } : {}) }; }
/* «Quitar lo importado» (13.1). Primero se marca, y desde ahí nadie más escribe. Se calcula cómo tiene que quedar todo y se escribe por partes, comprobando en cada una que la nube sigue siendo la que se miró.
   Si se corta, se repite: lo ya limpio no cambia. Lo último es el capital, junto con el registro */
const quitar = o => entera(R => llave(async () => { await tx(o, R, async lee => { const E = await lee('bybit/estado'); if (!E) throw falla('NO_HAY'); if (Number(E.v) > V) throw falla('VERSION'); return { pon: { 'bybit/estado': { ...E, quitando: true } } }; });
  for (let vez = 0; ; vez++) { const n = await leerNube(o, true); if (!n.estado) return; const fin = J().quitarImportado(n), partes = J().partesDeQuitar(n, fin), lotes = []; for (const p of partes) { const u = lotes[lotes.length - 1]; if (u && u.length + p.length <= 40) u.push(...p); else lotes.push([...p]); }
    const igual = async (lee, ruta, x) => { if (J().J(await lee(ruta)) !== J().J(x ?? null)) throw falla('CAMBIO'); };
    try { let k = 0; for (const l of lotes) { await tx(o, R, async lee => { const pon = {}; if (!((await lee('bybit/estado')) || {}).quitando) throw falla('CAMBIO'); for (const f of l) { await Promise.all([igual(lee, 'journals/' + f, n.dias[f]), igual(lee, 'bybit/' + f, n.libros[f])]); pon['journals/' + f] = fin.dias[f] ?? null; pon['bybit/' + f] = null; } return { pon }; }); if (o.avance) o.avance(++k, lotes.length); }
      await tx(o, R, async lee => { await Promise.all([igual(lee, 'config/capital', n.cap), igual(lee, 'bybit/movimientos', n.movs)]); if (!((await lee('bybit/estado')) || {}).quitando) throw falla('CAMBIO'); return { pon: { 'config/capital': fin.cap, 'bybit/movimientos': null, 'bybit/estado': null, 'bybit/prueba': null } }; }); return; }
    catch (e) { if (cual(e) === 'NUBE' && await yaNo(o)) return; if (cual(e) !== 'CAMBIO' || vez >= 6) throw e; } } }));
/* la última parte pudo escribirse y perderse la respuesta: se mira antes de decir que no terminó */
const yaNo = async ({ fs, uid }) => { try { const s = await plazo(fs.getDoc(fs.doc(fs.db, 'users', uid, 'bybit', 'estado')), 8000); return !s.exists() && !(s.metadata && s.metadata.fromCache); } catch (e) { return false; } };
/* Al desconectar o cerrar sesión: lo que solo valía con la clave puesta se va de la nube. Si no se puede, caduca solo a las 24 h */
const soltar = o => entera(R => llave(() => tx(o, R, async lee => { const E = await lee('bybit/estado'); if (!E || Number(E.v) > V) return; const { abiertas: a, saldo, caduca, ...n } = E; return { pon: { 'bybit/estado': { ...n, conectado: false } } }; })));

/* Lee Bybit y compara. → {informe} · {error, codigo, ruta, vpn, informe?} con lo último que hubiera en el teléfono */
let curso = null;
function leer(uid, o = {}) { if (o.disco) return _leer(uid, o); if (curso && curso.uid === uid) return curso.p; const p = _leer(uid, o).finally(() => { if (curso && curso.p === p) curso = null; }); curso = { uid, p }; return p; }
/* 2.10.0. Con RAPIDA en false la página pide lo mismo que la 2.9.0, menos la lectura repetida al abrir */
const RAPIDA = true;
/* mientras el capital inicial no sea fijo, su semana se vuelve a leer entera en el repaso de cada día. Sin saber cómo está (Sesión, o nada más abrir) no se dice nada, y la parte nativa se queda con lo que tenía */
const repasar = d0 => RAPIDA && d0.ini ? { repasar: d0.ini.fijo ? [] : [J().semana(d0.desde || DESDE)] } : {};
/* Las semanas donde algo no cuadra se vuelven a leer enteras: la primera vez en seguida, y después cuando toca (TRAS) y cada cuarto de hora, no en cada mirada. Solo cuenta como pedida la que se mandó y salió bien. Si cambia lo que no cuadra, es otra duda y se pide ya */
let revisado = { que: '', at: -1e9 }, calla = false;      // calla: Bybit no ha devuelto algo que ya había dado, y la parte nativa sigue preguntando. No falta nada en el teléfono
const dudosa = uid => guarda.uid === uid && guarda.que !== '', porPedir = uid => RAPIDA && dudosa(uid) && guarda.que !== revisado.que;
const tocaRevisar = (uid, o) => dudosa(uid) && (!RAPIDA || o.entera || o.forzar || porPedir(uid) || reloj() - revisado.at >= CALMA);
const porRevisar = (uid, o, d0) => [...new Set([...(o.revisar || []), ...(!RAPIDA && d0.ini && !d0.ini.fijo ? [J().semana(d0.desde || DESDE)] : []), ...(tocaRevisar(uid, o) ? guarda.revisar : [])])].slice(0, 8);
/* q: la duda que iba en esa petición. Devolver lo guardado porque el freno no deja leer no es haberla leído */
const anota = (q, r) => { if (r.error || r.nada) return; calla = Array.isArray(r.dudas) && r.dudas.length > 0; if (q && !(r.espera > 0)) revisado = { que: q, at: reloj() }; };
/* cuándo contestó Bybit, según reloj(); -1: no se sabe. h0: las dos horas al empezar. Si se durmió a medias, lo que trae ya no es de ahora; y si fue poco rato, ese rato también cuenta */
const deAhora = () => ({ h: Date.now(), r: reloj() });
const cuando = (r, h0, llego) => { const p = Date.now() - h0.h, d = p - (reloj() - h0.r), t = llego - (d > 100 ? d : 0); return Math.abs(p) > 60000 ? -1 : r.hace >= 0 ? t - r.hace : r.espera > 0 ? -1 : t; };
async function _leer(uid, o) { let h0 = deAhora(); const d0 = o.jornada ? o.jornada() : {}, revisar = porRevisar(uid, o, d0), duda = !o.disco && tocaRevisar(uid, o) ? guarda.que : '';   // mientras el capital inicial no sea fijo, la primera semana se pide otra vez: la copia del teléfono pudo quedar cortada. La parte nativa no admite más de 8
  const ya = o.mirar && !o.forzar && adelanto && adelanto.uid === uid ? await adelanto.p : null; if (ya) { adelanto = null; if (ya.r.semanas && !ya.r.error && reloj() - ya.at < 5000) h0 = ya.h0; }   // la que se pidió al abrir la página: no se pregunta dos veces. Pasados 5 s ya no vale
  // y si esa tardó y no llegó a Bybit, ya se sabe que no hay salida: se dice, y se vuelve a probar a los 2 s
  const vale = ya && reloj() - ya.at < 5000 && (ya.r.semanas && !ya.r.error || RAPIDA && ya.r.error === 'SIN_RED' && ya.at - ya.de > 8000), r = vale ? ya.r : await pide('sincronizar', { uid, primera: J().semana(DESDE), ...(o.disco ? { disco: true } : { ...(revisar.length ? { revisar } : {}), ...repasar(d0), ...(o.forzar ? { forzar: true } : {}), ...(o.mirar ? mirada(ult && ult.uid === uid ? ult.i.ultima : o.ultima, o.entera || !RAPIDA && dudosa(uid)) : {}) }) }, o.disco ? ESPERA : LARGA), llego = ya && ya.r === r ? ya.at : reloj(), datos = o.jornada ? o.jornada() : {}, de = { ...(r.espera > 0 ? { espera: r.espera, listo: llego + r.espera } : {}), bien: cuando(r, h0, llego), ...(r.igual ? { igual: true } : {}) }; if (r.nada) return { nada: true }; if (!o.disco) anota(ya && ya.r === r ? ya.duda : duda, r);
  if (!r.error && ult && ult.uid === uid && datos.desde && ult.desde === datos.desde && ult.i.ultima === r.ultima) { if (r.igual) { ult.i.posiciones = (r.ahora || {}).posiciones || ult.i.posiciones; ult.i.ordenes = (r.ahora || {}).ordenes || ult.i.ordenes; ult.i.visto = Date.now(); } return { informe: ult.i, ...de }; }
  if (!r.error) { const i = await arma(uid, r, datos); if (!i.error && !o.otra && corta(datos.ini, i)) { const q = await _leer(uid, { ...o, otra: true, forzar: true, revisar: [datos.ini.sem, ...(o.revisar || [])] }); if (q.informe && !q.error) return q; } if (i.error) return i; ult = datos.desde && !corta(datos.ini, i) ? { uid, desde: datos.desde, i } : null; if (r.igual) i.visto = Date.now(); return { informe: i, ...de }; }
  const i = r.antes && Array.isArray(r.antes.semanas) ? await arma(uid, { ...r.antes, paginas: null }, datos) : null; return { ...r, ...(de.listo ? { listo: de.listo } : {}), antes: undefined, ...(i && !i.error ? { informe: i } : {}) }; }

/* Pedir solo lo nuevo. Que pasado un cuarto de hora no valga el «no hay nada nuevo» lo lleva la parte nativa, con la hora de Bybit */
const mirada = (ultima, entera) => ({ mirar: true, ...(entera || !RAPIDA && !(Date.now() - (ultima || 0) < CALMA) ? { entera: true } : {}) });
/* Nada más abrir la página, sin esperar a Firebase, y al volver a ella, sin esperar a que la nube diga cómo está el registro: la parte nativa empieza a leer con lo de la última vez. Lo que traiga queda en el teléfono y la lectura de verdad lo encuentra hecho */
let adelanto = null;
async function adelanta(uid, o = {}) { if (!hay() || !puso(uid) || document.hidden || descansa() > 0) return; const e = await estado(uid); if (e.conectado === true && !e.otraCuenta && e.ultima > 0 && !FIN.test(e.error || '')) { const h0 = deAhora(), d0 = o.jornada ? o.jornada() : {}, duda = tocaRevisar(uid, o) ? guarda.que : '', de = reloj(); adelanto = { uid, fin: false, abierto: false, at: de, p: pide('sincronizar', { uid, ...(q => q.length ? { primera: J().semana(DESDE), revisar: q } : {})(porRevisar(uid, o, d0)), ...repasar(d0), ...mirada(e.ultima, o.entera || !RAPIDA && dudosa(uid)) }, LARGA).then(r => { if (adelanto && adelanto.uid === uid) adelanto.fin = true; return { r, h0, duda, de, at: reloj() }; }) }; } }
/* al llegar de otra página de la app con todo recién leído, la primera mirada espera su turno (en-vivo.js) */
const descansa = () => raiz.EnVivo && raiz.EnVivo.descansa ? raiz.EnVivo.descansa() : 0;
const adelantada = () => !!adelanto && adelanto.fin;
/* ¿Está, o llega en seguida, la lectura que se pidió al abrir? Ya no dura medio minuto: se la espera, y así lo que dejó la tarea de fondo no se guarda en la nube aparte, que son tres viajes más.
   6 s, y 12 si ya trajo lo abierto: entonces la red va, aunque despacio. Si falla o tarda más, false: primero lo del teléfono, como siempre */
const pronto = async uid => { const a = adelanto; if (!RAPIDA || !a || a.uid !== uid) return adelantada(); const hasta = ms => Promise.race([a.p, new Promise(r => setTimeout(() => r(null), Math.max(0, a.at + ms - reloj())))]), q = await hasta(6000) || (a.abierto ? await hasta(12000) : null); return !!q && !!q.r.semanas && !q.r.error; };
/* Solo lo que está abierto, para Sesión y Calculadora: sin nube, sin motor y sin guardar nada. Con la clave puesta lee siempre: el error de estado() es el de la última lectura, y solo se va con otra buena. → null: aquí no hay clave que valga · {error} · {inf: para EnVivo.mirada, y lo que pide la vigía} */
async function vistazo(uid) { const e = await estado(uid); if (e.otraCuenta || !e.conectado) return e.error && !e.otraCuenta ? { error: e.error } : null; const h0 = deAhora(), r = await pide('sincronizar', { uid, mirar: true, ligera: true }, LARGA), llego = reloj(), a = r.ahora || {}; if (r.nada) return null; anota('', r); if (r.error) return r;
  return { inf: { ultima: r.ultima, cuenta: r.cuenta, posiciones: a.posiciones || [], ordenes: a.ordenes || [], comision: {}, lec: { ops: [] }, hechos: [] }, bien: cuando(r, h0, llego), ...(r.espera > 0 ? { espera: r.espera, listo: llego + r.espera } : {}), ultima: r.ultima, abiertas: (a.posiciones || []).some(x => Number(x.size) > 0), falta: '', nuevas: 0, nube: false, cerradas: r.cerradas || [] }; }
/* los cierres que la página ya ha enseñado: la parte nativa quita su aviso y no los repite */
const dichos = (uid, cierres) => pide('dichos', { uid, cierres });
/* ¿A esta lectura le falta algo que acaba de pasar? El saldo o las posiciones ya cambiaron y sus filas todavía no salen. '' = no; si no, una firma, para saber si sigue faltando lo mismo */
function falta(inf) { if (!inf) return ''; const l = [], hay = new Map(), cerca = t => t > 0 && inf.ahora - t < 72e5, vio = new Set(), tocadas = new Set(); for (const p of inf.posiciones || []) if (Number(p.size) > 0 && J().esUsdt(p.symbol)) { const k = p.symbol + '|' + (p.side === 'Sell' ? 'SHORT' : 'LONG'); hay.set(k, (hay.get(k) || 0) + Number(p.size)); if (!(Number(p.updatedTime) > 0) || cerca(Number(p.updatedTime))) tocadas.add(k); }
  for (const x of inf.lec.ops) if (x.estado === 'abierta') { const k = x.simbolo + '|' + x.lado, q = hay.get(k); vio.add(k); if (q === undefined) l.push('-' + k); else if (tocadas.has(k) && Math.abs(q - Number(x.qtyAbierta)) > 1e-9) l.push('~' + k + q); } for (const k of tocadas) if (!vio.has(k)) l.push('+' + k);
  for (const p of [...inf.lec.retenidas, ...inf.lec.provis]) if (cerca(p.cierre)) l.push('r' + p.idCierre); if (inf.hueco && cerca(inf.hueco[1] || inf.ahora)) l.push('h' + inf.hueco[2]); return l.sort().join(','); }

/* ══════════ Mirar solo, mientras la página está a la vista. El mismo código en la portada y en Jornada ══════════
   o = {hay(): ¿se enseña la línea?, puede(): true · false · 'espera' (se está guardando otra cosa) · {error}, va(): si la toca y desde aquí no se puede mirar, mira(op) → {error, espera, listo (cuándo se puede otra vez), bien (cuándo contestó Bybit, según reloj(); -1: no se sabe), ultima, falta, abiertas, nuevas, nube} · null (ya no toca), linea: el botón}
   Ritmo: 15 s con una posición abierta y 60 s sin ninguna. Cada vuelta corta son 4 consultas, 5 con una posición abierta: unas 1.200 por hora. Bybit admite 600 cada 5 segundos por conexión, y 10 por segundo en la más estrecha de las cuatro. */
const ABIERTA = 15000, TRANQUILO = 60000, TRAS = [5100, 5100, 8000, 15000, 30000, 60000, 120000, 120000, ...Array(12).fill(300000)], OTRA = [2000, 4000, 8000, 15000, 30000, 60000];
const FIN = /^(CLAVE_|SECRETO_|PUEDE_|PERMISOS_|SIN_PERMISO|IP$|OTRA_CUENTA|NO_CONECTADO)/, PAUSA = /^(LIMITE|REGION)$/;   // lo que tiene que arreglar él no se repite solo; la pausa se respeta entera
const hacer = ms => { const m = Math.floor(ms / 60000); return m < 1 ? 'hace un momento' : m < 60 ? `hace ${m} min` : m < 1440 ? `hace ${Math.floor(m / 60)} h` : `hace ${Math.floor(m / 1440)} d`; }, faltan = ms => ms < 60000 ? Math.max(1, Math.ceil(ms / 1000)) + ' s' : Math.ceil(ms / 60000) + ' min';
function dice({ busca, visto, mal, hasta, falta, calla }, ahora = Date.now()) { if (busca) return ['Buscando operaciones nuevas…', 'busca']; const e = mal && mal.error, de = visto ? ` Datos de ${hacer(ahora - visto)}.` : '';
  if (!mal) return falta ? ['Bybit aún no da el último cambio. Sigo mirando', 'busca'] : calla ? ['Bybit no lo ha dado todo. Sigo mirando', 'busca'] : visto ? [`Bybit, ${hacer(ahora - visto)}`, 'bien'] : ['Bybit, sin mirar todavía', ''];
  if (e === 'SIN_RED') return [`Sin conexión.${de || ' Sigo probando'}`, 'mal']; if (e === 'NUBE') return ['Tu nube no contesta. Sigo probando', 'mal'];
  if (PAUSA.test(e)) return [`${e === 'LIMITE' ? 'Bybit pide una pausa' : 'Bybit no atiende desde esta red'}. Miro en ${faltan(Math.max(1000, hasta - ahora))}`, 'mal'];
  if (e === 'CLAVE_CADUCADA') return ['Tu clave de Bybit caducó. No entra nada nuevo', 'mal']; if (/^(CLAVE_|SECRETO_)/.test(e)) return ['Bybit no acepta tu clave. No entra nada nuevo', 'mal']; if (FIN.test(e)) return ['La clave de Bybit necesita un arreglo', 'mal'];
  return [`Bybit no contesta bien.${de || ' Sigo probando'}`, 'mal']; }
/* La app no llegó a preguntar o cortó ella la pregunta: hay otra lectura en marcha, muchas veces de la página que se acaba de dejar. No es que Bybit falle: se sigue buscando y se repite enseguida */
const SUYO = r => r.error === 'OCUPADO' || r.error === 'PARADA' && !r.codigo, CORTES = 20;
function vigia(o) { let cortes = 0, t = 0, curso = null, desde = 0, otra = false, mano = false, fallos = 0, firma = '', veces = 0, toca = 0, intento = 0, quieto = false; const nacio = reloj(), E = { busca: true, visto: 0, mal: null, hasta: 0, falta: false };
  const boton = () => document.getElementById(o.linea), pinta = () => { const b = boton(); if (!b) return; const ver = !quieto && !!o.hay(); b.classList.toggle('hidden', !ver); if (!ver) return; const [x, c] = dice(E), s = b.querySelector('span'); if (s.textContent !== x) s.textContent = x; if (b.dataset.e !== c) b.dataset.e = c; };
  const pon = ms => { clearTimeout(t); if (ms !== null && !document.hidden && !quieto) t = setTimeout(() => ahora(), ms); };
  /* op: {abre} al abrir · {vuelve} al volver a la app o a la red · {mano} la tocó · nada: le toca */
  async function ahora(op = {}) { if (quieto || document.hidden) return; const pedido = op.abre || op.vuelve || op.mano; if (pedido) { desde = op.abre ? nacio : reloj(); fallos = 0; } if (op.mano) mano = true;
    if (curso) { otra = otra || !!pedido; if (pedido) { E.busca = true; pinta(); } return curso; }
    if (op.vuelve && E.mal && FIN.test(E.mal.error) && Date.now() - intento < 20000) return pinta();
    const p = o.puede(); if (pedido && p && !(op.abre && E.visto)) E.busca = true; if (p && p.error) return supo(p); if (p !== true) { if (p === 'espera') pon(300); else if (mano) { mano = false; if (o.va) o.va(); } return pinta(); }
    if (!intento && !op.mano && !op.vuelve) { const x = descansa(); if (x > 0) { pinta(); return pon(x); } }
    clearTimeout(t); pinta(); intento = Date.now(); const suya = mano, entera = toca > 0 && Date.now() >= toca;
    curso = (async () => { try { return navigator.onLine === false && !suya ? { error: 'SIN_RED' } : await o.mira({ mirar: true, ...(entera ? { entera } : {}), ...(suya ? { forzar: true } : {}) }); } catch (e) { console.warn('bybit', e); return { error: 'SERVIDOR' }; } })(); const r = await curso; curso = null; supo(r); }
  /* lo que se supo, por aquí o por la hoja de Bybit: se enseña, y se decide cuándo se mira otra vez */
  function supo(r) { const app = !!(r && r.error && SUYO(r)); if (app && cortes++ < CORTES) { E.busca = !E.visto || mano || otra; pinta(); return pon(1500); } if (!app) cortes = 0;
    const suya = mano, mas = otra; mano = otra = false; E.busca = false; if (!r || r.nada) { E.busca = !r && mas; pinta(); return pon(r ? TRANQUILO : mas ? 0 : null); }
    const bien = r.bien, at = Date.now(); let sig; if (r.error) { E.mal = r; if (!r.espera) fallos++; E.hasta = at + (r.espera || 600000); sig = FIN.test(r.error) ? (r.espera > 0 ? r.espera + 50 : null) : PAUSA.test(r.error) ? (r.espera || 600000) + 1000 : Math.max(OTRA[Math.min(Math.max(fallos, 1), OTRA.length) - 1], (r.espera || 0) + 50); }
    else { if (bien >= 0 || !E.visto) E.visto = at - (bien >= 0 ? reloj() - bien : at - (r.ultima || at)); E.mal = r.nube ? { error: 'NUBE' } : null; if (r.nube) fallos++; else fallos = 0; const f = r.falta || ''; if (f !== firma) { firma = f; veces = 0; toca = 0; } if (!f) toca = 0; else if (at >= toca) toca = veces < TRAS.length ? at + TRAS[veces++] : 0; const ya = porPedir(guarda.uid); E.falta = !!f && veces <= 8 || ya; E.calla = calla;
      sig = r.nube ? OTRA[Math.min(fallos, OTRA.length) - 1] : r.abiertas ? ABIERTA : TRANQUILO; if (toca) sig = Math.min(sig, Math.max(0, toca - at)); if (ya) sig = Math.min(sig, 5100); if (r.espera > 0 && (r.pronto || bien < desde)) { sig = Math.min(sig, Math.max(0, r.listo - reloj()) + 50); } if (mas) sig = Math.min(sig, 5050); }
    pinta(); pon(sig);
    if (suya && o.avisa) { const x = r.error ? PAUSA.test(r.error) && r.espera ? `${r.error === 'LIMITE' ? 'Bybit pide una pausa' : 'Bybit no atiende desde esta red'}. Se puede mirar otra vez en ${faltan(r.espera)}.` : dice(E)[0] + '.' + (r.espera > 0 ? ` Puedes probar otra vez en ${faltan(r.espera)}.` : '') : r.espera > 0 && !r.nuevas ? `Acabo de mirar. Se puede otra vez en ${faltan(r.espera)}.` : r.nube ? dice(E)[0] + '.' : r.nuevas ? '' : firma ? 'Bybit todavía no da el último cambio. Sigo mirando.' : 'Sin operaciones nuevas.'; if (x) o.avisa(x.replace('..', '.')); } }
  document.addEventListener('visibilitychange', () => { if (document.hidden) clearTimeout(t); else ahora({ vuelve: true }); }); raiz.addEventListener('online', () => ahora({ vuelve: true })); raiz.addEventListener('pageshow', e => { if (e.persisted) ahora({ vuelve: true }); });
  document.addEventListener('click', e => { if (o.linea && e.target.closest && e.target.closest('#' + o.linea)) ahora({ mano: true }); }); setInterval(() => { if (!document.hidden) pinta(); }, 15000); pinta();
  /* visto: al llegar de otra página de la app, cuándo se miró allí. Hasta la primera lectura se dice eso, y no «Buscando…» */
  return { ahora, supo, pinta, hereda: visto => { if (visto > 0) { E.visto = visto; E.busca = false; pinta(); } }, calla: si => { quieto = si; if (si) clearTimeout(t); pinta(); }, olvida: () => { clearTimeout(t); Object.assign(E, { busca: true, visto: 0, mal: null, falta: false, calla: false }); fallos = veces = toca = 0; firma = ''; otra = mano = false; pinta(); }, estado: () => ({ ...E, firma, veces }) }; }

/* Al cerrar sesión. Quien nunca puso una clave no depende de la parte nativa: conteste o no, se sigue.
   → true: no había clave · 'borrada' · false: canceló · 'calla': no contesta · 'error': no se pudo borrar */
async function alSalir(uid) { if (!hay()) return true; const antes = puso(uid), e = await estado(uid, antes ? ESPERA : 3000);
  if (!suya(e) && !(antes && e.error && !e.otraCuenta)) return true; if (e.error === 'SIN_RESPUESTA') return 'calla';
  const r = await desconectar(uid, 'sesion'); if (r.cancelado) return false; if (r.error === 'SIN_RESPUESTA') return 'calla'; if (r.conectado !== false) return 'error'; apunta(uid, false); olvidar(); return 'borrada'; }
/* lo que una lectura necesita saber del registro: desde cuándo, y los stops que vio otro teléfono */
const deNube = E => E ? { desde: E.desde, ini: E.ini, vistas: Object.fromEntries((E.abiertas || []).map(x => [x.simbolo + '|' + x.lado, { ...(x.sl > 0 ? { sl: x.sl } : {}), tps: x.tps || [], visto: x.visto || 0 }])) } : {};
/* Los ajustes de Android de esta app: solo donde la parte nativa sabe si la frena */
const ajustes = uid => pide('ajustes', { uid });
/* Qué decir de la clave en Hoy y en Día, también en la web (cap. 41): {b, t, mal} o null. con: lo que dice la parte nativa; E: el registro de la nube, para donde no está la clave.
   La fecha se cuenta en días del calendario. Sin fecha clara, 90 días desde que se conectó, «más o menos»; si después de ellos leyó bien, la renovó y no se dice nada */
const vence = c => c && c.caduca > 0 ? c.caduca : c && c.caduca === -1 && c.conectada > 0 && !(c.ultima > c.conectada + 90 * 864e5) ? c.conectada + 90 * 864e5 : 0;
const diaDe = ms => { const d = new Date(ms); return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5; }, quedan = (f, ahora = Date.now()) => Math.max(0, diaDe(f) - diaDe(ahora));
function avisoClave(con, E, ahora = Date.now()) { const mia = !!con && !con.otraCuenta && (con.conectado || !!con.error), e = mia ? con.error : '', ya = mia ? '' : ' Si ya lo hiciste, abre la app en el teléfono.';
  if (/^PUEDE_/.test(e)) return { b: 'Bybit está desconectado.', t: 'Borré la clave de este teléfono. Mira por qué.', mal: true };
  if (e === 'CLAVE_INVALIDA') return { b: 'Bybit ya no acepta tu clave.', t: 'No entra nada nuevo hasta que conectes otra.', mal: true };
  if (e === 'SECRETO_MALO') return { b: 'El teléfono perdió la clave de Bybit.', t: 'Hay que conectar una nueva.', mal: true };
  if (mia && !con.conectado || !mia && (!E || E.quitando || E.conectado === false)) return null;
  const f = mia ? vence(con) : E.caduca > 0 ? E.caduca : 0, aprox = mia && !(con.caduca > 0); if (e === 'CLAVE_CADUCADA' || f > 0 && f <= ahora) return { b: aprox && e !== 'CLAVE_CADUCADA' ? 'Tu clave de Bybit puede haber caducado.' : 'Tu clave de Bybit caducó.', t: 'Renuévala y se lee todo lo que falta.' + ya, mal: true };
  const d = f ? quedan(f, ahora) : 99; return d > 7 ? null : { b: `Tu clave de Bybit caduca ${d < 1 ? 'hoy' : d === 1 ? 'mañana' : `en ${d} días`}${aprox ? ', más o menos' : ''}.`, t: 'Renuévala y todo sigue igual.' + ya }; }
const P = { V, marca, conMod, deNube, probarNube, guardar, _empieza: empieza, poner, decide, quitar, soltar, leerNube, abiertas, DESDE, hay, estado, conectar, desconectar, leer, alCambiar, alSalir, puso, olvidar, zona, vistas, ajustes, avisoClave, vence, quedan, vigia, adelanta, adelantada, pronto, leyendo, vistazo, dichos, falta, dice, suyo: SUYO, faltan, conPlazo: plazo, _pide: pide };
raiz.BybitSync=P;if(typeof module!=='undefined'&&module.exports)module.exports=P;
})(typeof window!=='undefined'?window:globalThis);
