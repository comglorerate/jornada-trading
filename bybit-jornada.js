/* Trading Suite · Bybit en Jornada: de operaciones de Bybit a qué cambia en cada día, y las comprobaciones de dinero.
   Puro: sin DOM, sin red y sin escribir en ningún sitio. ESPECIFICACION de Bybit, secciones 3 a 7. */
(function(raiz){'use strict';
/* SHA-256 en JavaScript: el del navegador es asíncrono y aquí hace falta dentro de cuentas puras. Se compara con el de Node en las pruebas. */
const KK = [], HH = []; { const frac = x => (x - Math.floor(x)) * 4294967296 | 0; let p = 2; while (KK.length < 64) { let primo = true; for (let i = 2; i * i <= p; i++) if (p % i === 0) { primo = false; break; } if (primo) { if (HH.length < 8) HH.push(frac(Math.sqrt(p))); KK.push(frac(Math.cbrt(p))); } p++; } }
function sha256(texto) {
  const b = [...unescape(encodeURIComponent(texto))].map(x => x.charCodeAt(0)), largo = b.length * 8, w = new Int32Array(64), h = HH.slice(), rot = (x, n) => x >>> n | x << 32 - n; b.push(128); while (b.length % 64 !== 56) b.push(0); for (let i = 7; i >= 0; i--) b.push(Math.floor(largo / 2 ** (8 * i)) & 255);
  for (let o = 0; o < b.length; o += 64) { for (let i = 0; i < 16; i++) w[i] = b[o + 4 * i] << 24 | b[o + 4 * i + 1] << 16 | b[o + 4 * i + 2] << 8 | b[o + 4 * i + 3]; for (let i = 16; i < 64; i++) w[i] = (rot(w[i - 2], 17) ^ rot(w[i - 2], 19) ^ w[i - 2] >>> 10) + w[i - 7] + (rot(w[i - 15], 7) ^ rot(w[i - 15], 18) ^ w[i - 15] >>> 3) + w[i - 16] | 0;
    let [a, c, d, e, f, g, j, k] = h; for (let i = 0; i < 64; i++) { const t1 = k + (rot(f, 6) ^ rot(f, 11) ^ rot(f, 25)) + (f & g ^ ~f & j) + KK[i] + w[i] | 0, t2 = (rot(a, 2) ^ rot(a, 13) ^ rot(a, 22)) + (a & c ^ a & d ^ c & d) | 0; k = j; j = g; g = f; f = e + t1 | 0; e = d; d = c; c = a; a = t1 + t2 | 0; }
    [a, c, d, e, f, g, j, k].forEach((x, i) => { h[i] = h[i] + x | 0; }); }
  return h.map(x => (x >>> 0).toString(16).padStart(8, '0')).join(''); }
const BASE = 2 ** 52, esBybit = id => Number(id) >= BASE, hex = c => sha256('bybit|' + c).slice(0, 13);
const idDe = clave => BASE + Number(BigInt('0x' + hex(clave))), idMov = clave => 'bb_' + hex(clave);
const claveDia = (ms, zona) => { const p = {}; new Intl.DateTimeFormat('en-US', { timeZone: zona, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(ms).forEach(x => p[x.type] = x.value); return `${p.year}-${p.month}-${p.day}`; };
const mas = (f, n) => new Date(Date.parse(f) + n * 864e5).toISOString().slice(0, 10);
// BTCUSDT-26MAR27 -> BTC. Los símbolos llegan de Bybit; lo escrito a mano pasa por la misma función
const activo = s => String(s || '').toUpperCase().replace(/-\d{1,2}[A-Z]{3}\d{2}$/, '').replace(/[\s/_-]/g, '').replace(/(\.P|PERP)$/, '').replace(/(?<=.)USDT$/, '') || '---';
const r2 = v => Math.round(v * 100) / 100, cl = x => x == null ? x : JSON.parse(JSON.stringify(x));
const ord = x => Array.isArray(x) ? x.map(ord) : x && typeof x === 'object' ? Object.keys(x).sort().reduce((o, k) => (x[k] === undefined || (o[k] = ord(x[k])), o), {}) : x, J = x => JSON.stringify(ord(x));
const lista = t => t === 'tp' ? 'tps' : 'sls', LS = ['tps', 'sls'];
function entradaDe(h) { const L = h.lado === 'LONG', d = { side: h.lado }; if (h.apal > 0) d.leverage = h.apal; if (h.entrada > 0) d.entry = h.entrada;
  if (h.sl > 0 && (L ? h.sl < h.entrada : h.sl > h.entrada)) d.sl = h.sl; const t = (h.tps || []).filter(x => L ? x > h.entrada : x < h.entrada); if (t.length) d.targets = t;
  return { id: idDe(h.clave), value: Math.abs(h.neto), asset: activo(h.simbolo), type: h.neto > 0 ? 'tp' : 'sl', details: d }; }

/* ¿la manual M es la de Bybit h? Solo si el IMPORTE casa (neto, o antes de comisiones): lo demás no retiene nada. null = no; número = distancia */
function casa(M, mt, mf, h, f) { if (esBybit(M.id)) return null; const a = activo(M.asset), d = M.details || {};
  if (a !== '---' && a !== activo(h.simbolo) || Math.abs(Date.parse(mf) - Date.parse(f)) > 864e5 || d.side && d.side !== h.lado || (mt === 'tp') !== (h.neto > 0)) return null;   // una ganada nunca es una perdida, por céntimos que sean
  const m = (mt === 'tp' ? 1 : -1) * M.value, bruto = h.neto + (h.comis || 0) - (h.fund || 0), c = Math.min(Math.abs(m - h.neto), Math.abs(m - bruto)); return c <= Math.max(.05, .02 * Math.abs(h.neto)) ? c + (a === '---' ? .001 : 0) : null; }

/* dia, libro: documentos leídos en la transacción (o null). manuales: [{fecha,tipo,e}] de ese día y los vecinos.
   usadas: ids de manuales ya emparejadas en libros vecinos. ocupados: ids con un «Quitar» sin subir. */
function mezclar(fecha, dia, libro, hechos, { manuales = [], ocupados = new Set(), usadas = new Set() } = {}) {
  const D = { ...dia, tps: [...(dia?.tps || [])], sls: [...(dia?.sls || [])] }, B = { v: 1, ...libro, ops: { ...(libro?.ops || {}) } }, a0 = J([D.tps, D.sls]), b0 = J(B.ops);
  if (!dia && !libro) B.nuevo = true; else if (dia && !libro) { const sin = LS.filter(k => !Array.isArray(dia[k])); if (sin.length) B.sin = sin; }                                               // este día lo creó la importación: al quitarla se borra
  const donde = id => LS.find(k => D[k].some(x => Number(x.id) === id));
  // parecidas: una manual con una de Bybit, la más cercana primero
  const pares = [], ya = new Set(usadas); for (const h of hechos) { const id = idDe(h.clave), L = B.ops[id]; if (ocupados.has(id) || donde(id) || L && L.st !== 'espera') continue;
    for (const m of manuales) if (!(L?.no || []).includes(m.e.id)) { const c = casa(m.e, m.tipo, m.fecha, h, fecha); if (c !== null) pares.push([c, id, m]); } }
  const pareja = new Map(); for (const [, id, m] of pares.sort((x, y) => x[0] - y[0])) if (!pareja.has(id) && !ya.has(m.e.id)) { pareja.set(id, m); ya.add(m.e.id); }
  for (let h of hechos) { const id = idDe(h.clave); if (ocupados.has(id)) continue; let L = B.ops[id]; const k = donde(id), cur = k && D[k].find(x => Number(x.id) === id);
    if (L?.h) {
      // una lectura truncada no pisa a otra hecha con más historial
      if (h.trunc && (!L.h.trunc || h.m > L.h.m)) h = L.h;
      // stop y targets: manda la vista más reciente; no haberlos visto nunca borra
      if (!(h.visto > (L.h.visto || 0))) { h = { ...h }; for (const c of ['sl', 'tps', 'visto']) if (L.h[c] === undefined) delete h[c]; else h[c] = L.h[c]; } }
    const n = entradaDe(h);
    if (!cur && (!L || L.st === 'espera')) { const m = pareja.get(id);
      if (m) B.ops[id] = { ...L, h, st: 'espera', con: [m.fecha, m.tipo, m.e.id] }; else { D[lista(n.type)].push(n); const { con, ...R } = L || {}; B.ops[id] = { ...R, h, st: 'puesta', p: n }; } continue; }
    if (!L || !L.h) { B.ops[id] = { ...L, h, st: L?.st || 'puesta', p: n }; if (!L?.st || L.st === 'puesta') { if (!cur) D[lista(n.type)].push(n); continue; } L = B.ops[id]; }
    L = { ...L, h };
    if (L.st === 'quitada') { if (cur) { L.e = cl(cur); D[k] = D[k].filter(x => x !== cur); } }                     // la quitó él: una pestaña vieja no la devuelve
    else if (!cur) L.st = 'falta';
    else { L.st = 'puesta'; const p = L.p || n, x = JSON.parse(J(cur)), igualV = r2(cur.value) === r2(p.value) && (k === 'tps' ? 'tp' : 'sl') === p.type;
      if (igualV) { x.value = n.value; x.type = n.type; } if (x.asset === p.asset) x.asset = n.asset; x.details = x.details || {};
      for (const f of ['side', 'leverage', 'entry', 'sl', 'targets']) if (J(x.details[f]) === J(p.details[f])) { if (n.details[f] === undefined) delete x.details[f]; else x.details[f] = n.details[f]; }
      const i = D[k].indexOf(cur); if (lista(x.type) === k) D[k][i] = x; else { D[k].splice(i, 1); D[lista(x.type)].push(x); } L.p = n; if (igualV) delete L.tocada; else L.tocada = true; }
    B.ops[id] = L; }
  const faltan = Object.entries(B.ops).filter(([, x]) => x.st === 'falta').map(([i, x]) => ({ id: +i, unirOtraVez: !!x.unida && manuales.some(m => m.e.id === x.unida.e.id) }));
  const cambiaL = J(B.ops) !== b0; return { dia: J([D.tps, D.sls]) !== a0 ? D : null, libro: cambiaL ? B : null, espera: Object.values(B.ops).filter(x => x.st === 'espera').length, faltan }; }
/* lo que hay que sumar a los netos de ese día para que cuadre con la billetera. Sale del LIBRO entero del día, nunca de las filas recién leídas */
const ajusteDe = libro => Object.values(libro?.ops || {}).reduce((s, x) => s + (x.st === 'puesta' && x.h ? x.h.aj || 0 : 0), 0);

/* ── lo que decide el dueño. dia/libro son copias que se pueden cambiar ── */
const manuales = l => (l || []).filter(x => !esBybit(x.id)), puesto = (dia, id) => { for (const k of LS) { const i = manuales(dia?.[k]).findIndex(x => Number(x.id) === Number(id)); if (i >= 0) return i; } return 0; };   // su lugar entre las manuales, para devolverla al mismo sitio
const saca = (dia, id) => { for (const k of LS) { const e = (dia[k] || []).find(x => Number(x.id) === Number(id)); if (e) { dia[k] = dia[k].filter(x => x !== e); return { e, tipo: k === 'tps' ? 'tp' : 'sl' }; } } return null; };
const pon = (dia, tipo, e) => { saca(dia, e.id); (dia[lista(tipo)] ||= []).push(e); };
function unir(dias, libro, id, M, mt, mf, fecha, at = Date.now(), elegida) { const L = libro.ops[id], n = entradaDe(L.h), d = { ...(M.details || {}) }, sale = saca(dias[fecha], id)?.e, suya = (sale || L.e || {}).details || {},
    era = elegida && cl({ st: L.st, con: L.con, p: L.p, e: sale || L.e, tocada: L.tocada }), i = puesto(dias[mf], M.id);
  if (suya.notes && suya.notes !== d.notes) d.notes = [d.notes, suya.notes].filter(Boolean).join('\n').slice(0, 500);                                   // las dos notas son suyas
  for (const f of ['notes', 'sl', 'targets']) if (d[f] !== undefined && (f === 'notes' || n.details[f] === undefined)) n.details[f] = d[f];
  saca(dias[mf], M.id); pon(dias[fecha], n.type, n); L.st = 'puesta'; L.p = entradaDe(L.h); L.unida = { fecha: mf, tipo: mt, e: M, i, at, ...(era ? { era } : {}) }; delete L.con; delete L.e; delete L.tocada; }
const repone = (l, e, i, bb) => { const q = l.filter(x => !bb(x)), a = q[Math.min(i ?? q.length, q.length)], k = a === undefined ? l.length : l.indexOf(a); return [...l.slice(0, k), e, ...l.slice(k)]; };   // en su sitio de antes, contando solo las que no son de Bybit
const vuelve = (dia, u) => { saca(dia, u.e.id); const k = lista(u.tipo); dia[k] = repone(dia[k] || [], u.e, u.i, x => esBybit(x.id)); };
function separar(dias, libro, id) { const L = libro.ops[id], u = L.unida; vuelve(dias[u.fecha], u); delete L.unida; L.no = [...(L.no || []), u.e.id]; }   // quedan las dos y no se vuelve a preguntar
/* si él no había cambiado el importe, vuelve con los números que Bybit diga ahora y su nota */
function devolver(dia, libro, id) { const L = libro.ops[id], n = entradaDe(L.h), p = L.p; let e = L.e || n; if (L.e && p && !L.tocada && r2(e.value) === r2(p.value) && (e.type || p.type) === p.type) { const d = { ...(e.details || {}) }; for (const f of ['side', 'leverage', 'entry', 'sl', 'targets']) if (J(d[f]) === J(p.details[f])) { if (n.details[f] === undefined) delete d[f]; else d[f] = n.details[f]; }
    e = { ...e, value: n.value, type: n.type, asset: e.asset === p.asset ? n.asset : e.asset, details: d }; L.p = n; }
  pon(dia, e.type || n.type, e); L.st = 'puesta'; L.p = L.p || n; delete L.e; }
/* «Deshacer» justo después de unir: todo como estaba. Si la app las propuso, vuelve a esperar su decisión; si la eligió él, vuelve a lo que hubiera antes */
function desunir(dias, libro, id, fecha) { const L = libro.ops[id], u = L.unida, a = u.era; saca(dias[fecha], id); vuelve(dias[u.fecha], u); delete L.unida; delete L.p; if (!a) { L.st = 'espera'; L.con = [u.fecha, u.tipo, u.e.id]; return; }
  L.st = a.st; for (const c of ['con', 'p', 'tocada']) if (a[c] !== undefined) L[c] = a[c]; if (a.e) { if (a.st === 'puesta') { L.e = a.e; devolver(dias[fecha], libro, id); } else L.e = a.e; } }
function distintas(libro, id) { const L = libro.ops[id]; L.no = [...(L.no || []), L.con[2]]; delete L.con; }                                                      // la siguiente mezcla la pone
/* falta: la dejó fuera, o un importe que cambió una versión vieja vuelve a ser el de Bybit */
function fuera(libro, id) { const L = libro.ops[id]; L.e = L.e || L.p; L.st = 'quitada'; }
function usarBybit(dia, libro, id) { const L = libro.ops[id], n = entradaDe(L.h), s = saca(dia, id); if (!s) return; const d = { ...(s.e.details || {}) }; for (const f of ['side', 'leverage', 'entry']) if (n.details[f] === undefined) delete d[f]; else d[f] = n.details[f]; pon(dia, n.type, { ...s.e, value: n.value, asset: n.asset, type: n.type, details: d }); L.p = n; delete L.tocada; }

/* ── movimientos de capital ──
   hechos: UNO por fila del registro [{clave, fecha, monto (con signo), nota}]. ajustes: {fecha: importe} de los días tocados en esta vuelta. */
const KS = ['deposits', 'withdrawals'];
function mezclarCapital(cap, libro, hechos, ajustes = {}) {
  const C = { ...cap, deposits: [...(cap?.deposits || [])], withdrawals: [...(cap?.withdrawals || [])] }, B = { v: 1, ...libro, ops: { ...(libro?.ops || {}) } }, c0 = J([C.deposits, C.withdrawals]), b0 = J(B.ops);
  const kind = v => v >= 0 ? 'deposits' : 'withdrawals', donde = id => KS.find(k => C[k].some(x => String(x.id) === id)), usadas = new Set(Object.values(B.ops).filter(x => x.con).map(x => x.con)), pares = [];
  const manual = (h, no = []) => C[kind(h.monto)].filter(x => !String(x.id).startsWith('bb_') && !no.includes(String(x.id)) && Math.abs(x.amount - Math.abs(h.monto)) < .005 && Math.abs(Date.parse(x.date) - Date.parse(h.fecha)) <= 2 * 864e5);
  // los que esperan se miran siempre, aunque sean antiguos: si él borró el suyo, el de Bybit entra
  const leidos = hechos.map(h => [idMov(h.clave), h]), van = new Set(leidos.map(x => x[0])); for (const [id, L] of Object.entries(B.ops)) if (L.st === 'espera' && !van.has(id)) leidos.push([id, { fecha: L.p.date, monto: (L.k === 'withdrawals' ? -1 : 1) * L.p.amount, nota: L.p.note }]);
  for (const [id, h] of leidos) { let L = B.ops[id]; const k = donde(id), p = { id, date: h.fecha, amount: Math.abs(h.monto), note: h.nota || '' };
    if (!L || L.st === 'espera') { const f = L ? L.p.date : h.fecha, q = { ...p, date: f }, l = k ? [] : manual({ ...h, fecha: f }, L?.no), m = l.find(x => L?.con === String(x.id)) || l.find(x => !usadas.has(String(x.id)));   // la que ya esperaba, primero
      if (m) { usadas.add(String(m.id)); B.ops[id] = { ...L, st: 'espera', k: kind(h.monto), p: q, con: String(m.id) }; } else { if (!k) C[kind(h.monto)].push(q); const { con, ...R } = L || {}; B.ops[id] = { ...R, st: 'puesta', k: kind(h.monto), p: q }; } continue; }
    if (L.st === 'quitada') { if (k) C[k] = C[k].filter(x => String(x.id) !== id); } else if (!k) B.ops[id] = { ...L, st: 'falta' }; else if (L.st === 'falta') B.ops[id] = { ...L, st: 'puesta' }; }
  for (const f in ajustes) { const id = 'bb_aj_' + f, v = ajustes[f]; for (const k of KS) { const i = C[k].findIndex(x => x.id === id), va = Math.abs(v) >= 1e-6 && kind(v) === k; if (!va) { if (i >= 0) C[k] = C[k].filter(x => x.id !== id); } else { const m = { id, date: f, amount: Math.abs(v), note: 'Ajuste de Bybit' }; if (i < 0) C[k].push(m); else if (Math.abs(C[k][i].amount - m.amount) > 1e-9) C[k] = C[k].map((x, j) => j === i ? m : x); } } }
  return { cap: J([C.deposits, C.withdrawals]) !== c0 ? C : null, libro: J(B.ops) !== b0 ? B : null, espera: Object.values(B.ops).filter(x => x.st === 'espera').length }; }
const esBb = x => String(x.id).startsWith('bb_');
function unirMov(cap, libro, id, at = Date.now()) { const L = libro.ops[id]; for (const k of KS) { const m = cap[k].find(x => String(x.id) === L.con); if (m) { const i = cap[k].filter(x => !esBb(x)).indexOf(m); cap[k] = cap[k].filter(x => x !== m).concat({ ...L.p, note: m.note || L.p.note }); L.unida = { kind: k, e: m, i, at }; } } L.st = 'puesta'; delete L.con; }
/* un movimiento anotado a mano que no está en Bybit: sale, y se guarda entero en estado.quitados para poder devolverlo */
function quitarManual(cap, estado, kind, id, at) { const l = cap[kind] || [], e = l.find(x => String(x.id) === String(id)); if (!e || esBb(e)) return false; const i = l.filter(x => !esBb(x)).indexOf(e); cap[kind] = l.filter(x => x !== e); estado.quitados = [...(estado.quitados || []), { kind, e, i, at }]; return true; }
function devolverManual(cap, estado, id) { const q = (estado.quitados || []).find(x => String(x.e.id) === String(id)); if (!q) return false; estado.quitados = estado.quitados.filter(x => x !== q); if (!estado.quitados.length) delete estado.quitados; if (!(cap[q.kind] || []).some(x => String(x.id) === String(id))) cap[q.kind] = repone(cap[q.kind] || [], q.e, q.i, esBb); return true; }
function distintasMov(cap, libro, id) { const L = libro.ops[id]; L.no = [...(L.no || []), L.con]; ponerMov(cap, libro, id); }
function ponerMov(cap, libro, id) { const L = libro.ops[id]; if (!(cap[L.k] || []).some(x => String(x.id) === id)) cap[L.k] = [...(cap[L.k] || []), L.p]; L.st = 'puesta'; delete L.con; }

/* ── «Quitar lo importado». nube = {dias:{f}, libros:{f}, cap, movs, estado}. Devuelve la nube como estaba, con lo que él haya anotado a mano desde entonces ──
   Lo unido y lo quitado vuelve a su sitio exacto: se deshace del último al primero. Vale también a medias: lo que un corte ya dejó limpio no cambia. */
const alReves = l => l.map((x, n) => [x, n]).sort((a, b) => (b[0].at || 0) - (a[0].at || 0) || b[1] - a[1]).map(x => x[0]);
function quitarImportado(n) { const N = cl(n), notas = []; for (const f in N.dias) for (const k of LS) if (Array.isArray(N.dias[f][k]) && N.dias[f][k].some(x => esBybit(x.id))) { for (const x of N.dias[f][k]) if (esBybit(x.id) && x.details?.notes) notas.push(x.id); N.dias[f][k] = N.dias[f][k].filter(x => !esBybit(x.id)); }
  for (const u of alReves(Object.values(N.libros).flatMap(l => Object.values(l.ops || {}).filter(L => L.unida).map(L => L.unida)))) vuelve(N.dias[u.fecha] ||= { tps: [], sls: [] }, u);
  for (const f in N.libros) { const D = N.dias[f], B = N.libros[f]; if (!D) continue; if (B.nuevo && !(D.tps || []).length && !(D.sls || []).length) delete N.dias[f]; else for (const k of B.sin || []) if (!(D[k] || []).length) delete D[k]; }
  const E = N.estado || {}, a = E.antes || {}, C = N.cap || {}; for (const k of KS) if (C[k]) C[k] = C[k].filter(x => !esBb(x));
  for (const u of alReves([...Object.values(N.movs?.ops || {}).filter(L => L.unida).map(L => L.unida), ...(E.quitados || []), ...(E.diez ? [{ kind: 'deposits', e: E.diez }] : [])])) if (!(C[u.kind] || []).some(x => String(x.id) === String(u.e.id))) C[u.kind] = repone(C[u.kind] || [], u.e, u.i, esBb);
  if (N.estado) { for (const c of ['initialCapital', 'displayMode']) if (a.cap && c in a.cap) C[c] = a.cap[c]; else delete C[c]; for (const k of a.sin || (a.cap ? [] : KS)) if (!(C[k] || []).length) delete C[k]; }
  return { dias: N.dias, libros: {}, cap: N.estado && !a.cap && !Object.keys(C).length || !n.cap && !Object.keys(C).length ? null : C, movs: null, estado: null, notas: notas.length }; }
/* cómo se escribe: los días y libros que cambian, en partes que se pueden escribir por separado. Un libro va siempre con los días que toca */
function partesDeQuitar(n, fin) { const de = {}, raizDe = f => de[f] === undefined || de[f] === f ? f : raizDe(de[f]), une = (a, b) => { de[raizDe(a)] = raizDe(b); };
  for (const f in n.libros) for (const L of Object.values(n.libros[f].ops || {})) if (L.unida) une(f, L.unida.fecha);
  const g = new Map(); for (const f of [...new Set([...Object.keys(n.dias), ...Object.keys(n.libros), ...Object.keys(fin.dias)])].sort()) if (n.libros[f] || J(n.dias[f] ?? null) !== J(fin.dias[f] ?? null)) (g.get(raizDe(f)) || g.set(raizDe(f), []).get(raizDe(f))).push(f); return [...g.values()]; }

/* ── De Jornada a Bybit (6.2). Cada fila es lo que hay que sumar a Jornada para llegar al saldo real, con su motivo ──
   x = {estado, dias (todos, como se ven), libros (todos), cap, movs, real, abiertas, ret:{n,v}, sobran:[ids], hechos?, movsB?, quitando?:Set de ids con un «Quitar» sin subir}. hechos y movsB solo si este teléfono acaba de leer. */
/* las que Bybit aún no da enteras. Si una ya se guardó y ahora la da a medias, no cuenta dos veces */
const retDe = (ret, ya) => { const l = ret.l.filter(q => !ya(q.id)); return { n: l.length, v: l.reduce((s, q) => s + q.v, 0) }; };
function cuadre(x) { const E = x.estado || {}, F = {}, pon = (k, v, q) => { const f = F[k] ||= { k, v: 0, n: 0, l: [] }; f.v += v; f.n++; if (q) f.l.push(q); }, sobran = new Set((x.sobran || []).map(Number)), dentro = new Map(), manos = [], cap = x.cap || {}; let jornada = Number(cap.initialCapital) || 0;
  for (const f in x.dias) for (const k of LS) for (const e of (x.dias[f] || {})[k] || []) { const v = (k === 'tps' ? 1 : -1) * (Number(e.value) || 0); jornada += v; if (esBybit(e.id)) dentro.set(Number(e.id), { v, f, e }); else manos.push({ v, f, e, id: Number(e.id) }); }   // las muy antiguas no tienen id propio: se cuentan una a una
  const movs = new Map(); for (const k of KS) for (const m of cap[k] || []) { const v = (k === 'deposits' ? 1 : -1) * (Number(m.amount) || 0); jornada += v; movs.set(String(m.id), { v, m, k }); }
  if (E.ini) pon('inicial', E.ini.v - (Number(cap.initialCapital) || 0));
  const vistos = new Set(), ajDe = {}, enLibro = new Set(), aparte = new Set();
  for (const f in x.libros) for (const [i, L] of Object.entries(x.libros[f].ops || {})) { const id = +i, d = dentro.get(id), h = L.h; enLibro.add(id); if (d) vistos.add(id); const q = { id, f, simbolo: h?.simbolo, asset: d?.e.asset || L.p?.asset || (h ? activo(h.simbolo) : '---') };
    if (!h) { if (d) pon('sobra', -d.v, q); continue; } const aj = h.aj || 0, vale = h.neto + aj;
    if (sobran.has(id)) { if (d) { pon('sobra', -d.v - aj, q); ajDe[f] = (ajDe[f] || 0) + aj; } continue; }
    if (d) { ajDe[f] = (ajDe[f] || 0) + (L.st === 'puesta' || L.st === 'falta' ? aj : 0); if (L.st === 'quitada') pon('quitada', vale - d.v, q); else if (Math.abs(h.neto - d.v) >= 1e-9) pon('tocada', h.neto - d.v, q); }
    else if (L.st === 'espera') { const m = L.con && manos.find(y => y.id === Number(L.con[2]) && y.f === L.con[0]); if (m && !aparte.has(m)) { aparte.add(m); pon('espera', vale - m.v, q); } else pon('espera', vale, q); }
    else pon(L.st === 'quitada' || x.quitando?.has(id) ? 'quitada' : 'falta', vale, q); }
  for (const h of x.hechos || []) { const id = idDe(h.clave); if (!enLibro.has(id)) { const d = dentro.get(id); if (d) vistos.add(id); pon('guardar', h.neto + (h.aj || 0) - (d ? d.v : 0), { id, simbolo: h.simbolo, asset: activo(h.simbolo) }); } }
  for (const [id, d] of dentro) if (!vistos.has(id)) pon('sobra', -d.v, { id, f: d.f, asset: d.e.asset }); for (const d of manos) if (!aparte.has(d)) pon('manual', -d.v, { id: d.id, f: d.f, asset: d.e.asset });
  const mios = new Set(), yaB = new Set(); for (const [id, L] of Object.entries(x.movs?.ops || {})) { yaB.add(id); const m = movs.get(id), v = (L.k === 'withdrawals' ? -1 : 1) * L.p.amount; if (m) { mios.add(id); if (Math.abs(m.v - v) >= 1e-9) pon('mov-falta', v - m.v, { id, m: L.p }); if (L.st === 'quitada') pon('mov-quitado', 0, { id, m: L.p }); }
    else if (L.st === 'espera') { const c = L.con && movs.get(L.con); if (c && !mios.has(L.con)) { mios.add(L.con); pon('mov-espera', v - c.v, { id, m: L.p }); } else pon('mov-espera', v, { id, m: L.p }); } else pon(L.st === 'quitada' ? 'mov-quitado' : 'mov-falta', v, { id, m: L.p }); }
  for (const h of x.movsB || []) { const id = idMov(h.clave); if (!yaB.has(id) && !movs.has(id)) pon('guardar', h.monto, { id }); }
  for (const f of new Set([...Object.keys(ajDe), ...[...movs.keys()].filter(i => i.startsWith('bb_aj_')).map(i => i.slice(6))])) { const m = movs.get('bb_aj_' + f), d = (ajDe[f] || 0) - (m ? m.v : 0); mios.add('bb_aj_' + f); if (Math.abs(d) >= 1e-9) pon('ajuste', d, { f }); }
  for (const [id, m] of movs) if (!mios.has(id)) pon(id.startsWith('bb_') ? 'mov-sobra' : 'mov-manual', -m.v, { id, m: m.m, k: m.k });
  pon('abiertas', Number(x.abiertas) || 0); const re = x.ret?.l ? retDe(x.ret, id => enLibro.has(id)) : x.ret; if (re?.n) { pon('retenidas', re.v); F.retenidas.n = re.n; }
  const filas = ORDEN.map(k => F[k]).filter(f => f && (Math.abs(f.v) >= .005 || f.l.length || f.k === 'retenidas')), suma = Object.values(F).reduce((s, f) => s + f.v, 0), resto = x.real - jornada - suma;
  return { jornada, filas, real: x.real, resto, bien: Math.abs(resto) < .01 }; }
const ORDEN = ['inicial', 'manual', 'mov-manual', 'espera', 'mov-espera', 'quitada', 'mov-quitado', 'falta', 'mov-falta', 'tocada', 'ajuste', 'guardar', 'sobra', 'mov-sobra', 'abiertas', 'retenidas'];

/* ── El resumen de Hoy, cuando quien escribe es la portada: se le suma lo mismo que cambió en la nube ── cambios = {dias:{f:{tp,sl,neto,n}}, capital, mode?, movs?: días con un ingreso o una retirada, si la transacción tocó el capital} */
function parcheaResumen(r, c) { const R = cl(r), r8 = v => Math.round(v * 1e8) / 1e8; R.capital = r8((Number(R.capital) || 0) + c.capital); if (c.mode && R.mode !== undefined) R.mode = c.mode; if (c.movs && R.hoy) R.hoy.mov = c.movs.includes(R.hoy.k) ? 1 : 0;
  for (const f in c.dias) { const d = c.dias[f]; if (R.hoy && R.hoy.k === f) { R.hoy.tp = Math.max(0, R.hoy.tp + d.tp); R.hoy.sl = Math.max(0, R.hoy.sl + d.sl); R.hoy.neto = r8(R.hoy.neto + d.neto); }
    if (R.mes && R.mes.k === f.slice(0, 7)) { const k = f.slice(8), v = r8((R.mes.dias[k] || 0) + d.neto); if (!d.n && Math.abs(v) < 1e-7) delete R.mes.dias[k]; else R.mes.dias[k] = v; } } return R; }

/* ══════════ De las filas a los hechos (3.1, 3.2, 6.1). Lee lo descargado; no escribe nada ══════════
   Mt = BybitMotor. f = {log, ejec, cierres} de todas las semanas leídas.
   o = {desde, ahora, prim (semana de arranque), zona, vistas:{'BTCUSDT|LONG':{sl,tps,visto}}} */
const SEM = 604800000, DIA = 864e5, PROV = 14 * DIA, ESPERA = DIA;   // sin closed-pnl: provisional 14 días · falta una fila: se espera 24 h como mucho
const semana = ms => Math.floor(ms / SEM);
const NOTA = { transferencia: '', 'ingreso-o-gasto-ajeno': 'Bono o interés', 'cambio-de-moneda': 'Conversión' };
const esUsdt = s => /USDT(-\d{1,2}[A-Z]{3}\d{2})?$/.test(String(s || ''));
/* Una orden a caballo de `desde`, con un registro por tramo: fuera los de antes, si los que quedan cubren lo cerrado desde entonces */
function desdeAqui(Mt, cierres, ejec, desde) { const { D, unicos, cerradasUnicas } = Mt, q = new Map(), g = new Map(), fuera = new Set();
  for (const e of unicos(ejec, x => x.execId)) if (Number(e.closedSize) > 0) q.set(e.orderId, (q.get(e.orderId) || 0n) + D(e.closedSize));
  for (const c of cerradasUnicas(cierres)) if (q.has(c.orderId)) (g.get(c.orderId) || g.set(c.orderId, []).get(c.orderId)).push(c);
  for (const [o, l] of g) { let t = l.reduce((s, c) => s + D(c.closedSize), 0n); if (l.length < 2) continue; for (const c of l.sort((a, b) => Number(a.updatedTime) - Number(b.updatedTime))) if (Number(c.updatedTime) < desde && t - D(c.closedSize) >= q.get(o)) { t -= D(c.closedSize); fuera.add(o + '|' + c.createdTime); } }
  return fuera.size ? cierres.filter(c => !fuera.has(c.orderId + '|' + c.createdTime)) : cierres; }
function lectura(f, o) {
  const Mt = raiz.BybitMotor || require('./bybit-motor.js'), { D, T, unicos, claveFila, clasificar } = Mt, n = Number;
  const log = f.log.filter(r => n(r.transactionTime) >= o.desde), ejecuciones = f.ejec.filter(r => n(r.execTime) >= o.desde), cerradas = desdeAqui(Mt, f.cierres, ejecuciones, o.desde);
  const r = Mt.agrupar({ log, ejecuciones, cerradas }), cad = Mt.cadena(log);
  // Falta una fila: la cadena de saldos se rompe, o hay un relleno en uno de los dos listados y no en el otro
  const enLog = new Set(log.map(x => x.tradeId)), enEjec = new Set(ejecuciones.map(e => e.execId));
  const rellenosLog = unicos(log, claveFila).filter(x => x.category === 'linear' && x.currency === 'USDT' && /^(TRADE|LIQUIDATION|ADL)$/.test(x.type));
  const pend = ejecuciones.filter(e => /^(Trade|AdlTrade|BustTrade)$/.test(e.execType) && !enLog.has(e.execId)).map(e => n(e.execTime) - 1);
  for (const x of rellenosLog) if (x.tradeId && !enEjec.has(x.tradeId)) pend.push(n(x.transactionTime) - 1);
  const sinPareja = pend.length; if (pend.length) cad.corte = pend.reduce((a, b) => Math.min(a, b), cad.corte ?? Infinity);
  const esperaHueco = cad.corte !== null && o.ahora - cad.corte < ESPERA, retenidas = [], hechos = [], provis = [];
  for (const p of r.operaciones) { if (p.estado !== 'cerrada') continue; if (esperaHueco && p.cierre > cad.corte) { retenidas.push(p); continue; }
    const sinPnl = /sin-closed-pnl/.test(p.verificacion), v = (o.vistas || {})[p.simbolo + '|' + p.lado];
    // el stop visto vale solo si se vio mientras ESA posición estaba abierta, no una anterior del mismo símbolo
    const suya = v && v.visto <= p.cierre && (p.apertura === null || v.visto >= p.apertura) ? v : null;
    const aj = /^(truncada|comision-en-otra-moneda|orden-compartida)$/.test(p.verificacion) ? n(T(D(p.netoBilletera) - D(p.neto), 12)) : 0; if (sinPnl && p.cierre > o.ahora - PROV) provis.push(p);
    hechos.push({ clave: p.idCierre || `${p.simbolo}|${p.lado}|${p.cierre}`, simbolo: p.simbolo, lado: p.lado, apal: +p.apalancamiento || 0, cant: +p.qtyMax, entrada: +p.entrada, salida: +p.salida, neto: +p.neto, aj, comis: +p.comisiones, fund: +p.funding, abre: p.apertura, cierra: p.cierre,
      cierres: p.partes.length, motivo: p.motivo, ver: p.hueco ? 'hueco' : p.verificacion, ...(p.verificacion === 'no-cuadra' ? { dif: +p.diferencia } : {}), ...(p.truncada || p.hueco ? { trunc: true, m: o.prim } : {}), ...(suya ? { sl: suya.sl, tps: suya.tps, visto: suya.visto } : {}) }); }
  // Un movimiento por fila. Nada en USDT se queda sin destino
  const esOp = x => x.category === 'linear' && clasificar(x) === 'resultado', huerf = new Set(r.avisos.filter(a => a.tipo === 'funding-huerfano').map(a => a.simbolo + a.ts)), movs = [];
  for (const x of unicos(log, claveFila)) if (x.currency === 'USDT' && D(x.change) !== 0n && (!esOp(x) || x.type === 'SETTLEMENT' && huerf.has(x.symbol + x.transactionTime)))
    movs.push({ clave: claveFila(x), ts: n(x.transactionTime), fecha: claveDia(n(x.transactionTime), o.zona), monto: n(T(D(x.change), 12)), nota: NOTA[clasificar(x)] ?? 'Otros de Bybit', clase: clasificar(x) });
  // Cierres que no son de USDT: se cuentan y se dicen, no entran
  const fuera = Mt.cerradasUnicas(cerradas).filter(c => n(c.updatedTime) >= o.desde && !esUsdt(c.symbol)).length;
  return { ops: r.operaciones, avisos: r.avisos, cad, sinPareja, esperaHueco, retenidas, provis, hechos, movs, desde: o.desde, log, ejecuciones, cerradas, fuera, rellenosLog: rellenosLog.length }; }
/* Capital inicial: saldo antes de la primera fila posterior a `desde`; sin filas, el saldo de ahora */
const inicial = (lec, saldo) => lec.cad.primera === null ? { v: Number(saldo), de: 'saldo' } : { v: Number(lec.cad.ini), de: 'fila', sem: semana(lec.cad.primera), ts: lec.cad.primera, n: new Set(lec.log.filter(x => x.currency === 'USDT' && +x.transactionTime === lec.cad.primera).map((raiz.BybitMotor || require('./bybit-motor.js')).claveFila)).size };
/* Semana desde la que hay que leer la próxima vez */
function arranque(lec, { ahora, desde, prim }) { let m = semana(ahora) - 1; for (const p of [...lec.ops.filter(p => p.estado === 'abierta'), ...lec.provis, ...lec.retenidas]) m = Math.min(m, p.apertura ? semana(p.apertura) : prim);
  if (lec.cad.corte !== null) m = Math.min(m, semana(lec.cad.corte)); return Math.max(semana(desde), m, semana(ahora) - 103); }
/* Lo cobrado o pagado en posiciones que siguen abiertas, y lo que cambió después de leer el saldo (6.2) */
const enAbiertas = lec => lec.ops.reduce((s, p) => s + (p.estado === 'abierta' ? +p.netoBilletera : 0), 0);
function despuesDe(lec, at) { const { D, T, unicos, claveFila } = raiz.BybitMotor || require('./bybit-motor.js'); let s = 0n; for (const x of unicos(lec.log, claveFila)) if (x.currency === 'USDT' && Number(x.transactionTime) > at) s += D(x.change); return Number(T(s, 12)); }

/* ── Comprobaciones con las cifras de Bybit (7.1 A y D) ──
   Un registro de closed-pnl cuenta si su orden tiene un relleno de cierre en ejecuciones, que ya vienen en USDT y desde `desde`. Una orden partida por `desde` se reparte. */
function cierresBybit({ cerradas, ejecuciones, desde }) { const { D, unicos, cerradasUnicas } = raiz.BybitMotor || require('./bybit-motor.js'), n = Number, q = new Map(), m = new Map(), sueltos = [];
  for (const e of unicos(ejecuciones, x => x.execId)) if (n(e.closedSize) > 0) q.set(e.orderId, (q.get(e.orderId) || 0n) + D(e.closedSize));
  for (const c of cerradasUnicas(cerradas)) { if (!q.has(c.orderId)) { if (desde && n(c.createdTime) >= desde && esUsdt(c.symbol)) sueltos.push({ orden: c.orderId, at: n(c.updatedTime), pnl: D(c.closedPnl), simbolo: c.symbol }); continue; }
    const f = m.get(c.orderId) || { tam: 0n, pnl: 0n, regs: 0, lista: [], simbolo: c.symbol }; f.tam += D(c.closedSize); f.pnl += D(c.closedPnl); f.lista.push([n(c.updatedTime), D(c.closedPnl)]); f.regs++; m.set(c.orderId, f); } for (const [o, f] of m) f.cerro = q.get(o) || 0n;
  return { q, m, sueltos }; }
const parte = (f, q, pnl = f.pnl) => { const b = f.cerro > f.tam ? f.cerro : f.tam; return b === q ? pnl : pnl * q / b; };   // si Bybit aún trae menos de lo cerrado, no se agranda
/* sueltos: cierres de Bybit en USDT, desde `desde`, sin su ejecución. Cuentan en la suma de Bybit: si faltan aquí, tiene que verse */
/* A: Σ de Bybit − salidas de posiciones abiertas − diferencias con nombre − lo guardado en Jornada. sinRegistro: cierres que closed-pnl aún no trae (C6, C7) */
function comprobarA({ cerradas, ejecuciones, ops, jornada, desde }) { const { D, T } = raiz.BybitMotor || require('./bybit-motor.js'), n = Number, { q, m, sueltos } = cierresBybit({ cerradas, ejecuciones, desde }); let by = 0n, medias = 0n, regs = 0; const sinRegistro = [], corto = [], largo = [];
  for (const [o, c] of q) { const f = m.get(o); if (!f) { sinRegistro.push(o); continue; } regs += f.regs; if (f.tam < c) { corto.push(o); medias += parte(f, c); } if (f.tam > c) largo.push(o); by += parte(f, c); }
  for (const x of sueltos) { by += x.pnl; regs++; }
  const deAb = ops.filter(o => o.estado === 'abierta').reduce((s, o) => s + D(o.pnlBybit), 0n), nombre = ops.filter(o => o.estado === 'cerrada').reduce((s, o) => s + D(o.pnlBybit) - D(o.neto), 0n);
  return { bybit: n(T(by)), medias: n(T(medias)), abiertas: n(T(deAb)), conNombre: n(T(nombre)), resto: n(T(by - medias - deAb - nombre)) - jornada, sinRegistro, corto, largo, sueltos: sueltos.map(x => ({ orden: x.orden, at: x.at, simbolo: x.simbolo, pnl: n(T(x.pnl)) })), varios: [...m.values()].filter(f => f.regs > 1).length, ordenes: q.size, regs }; }
/* D: el rango que él mira en Bybit, cierre a cierre en su fecha, y de qué se compone la diferencia con Jornada */
function comparaRango({ cerradas, ejecuciones, ops, desde }, a, b) { const { D, T } = raiz.BybitMotor || require('./bybit-motor.js'), n = Number, { q, m, sueltos } = cierresBybit({ cerradas, ejecuciones, desde }), en = t => t >= a && t < b, enDias = (f, c) => f.lista.reduce((s, [t, p]) => en(t) ? s + n(T(parte(f, c, p))) : s, 0); let by = 0, regs = 0, vistos = 0, cuantas = 0; const ve = p => { if (Math.abs(n(T(p))) >= .01) vistos++; };
  for (const [o, c] of q) { const f = m.get(o); if (f) { by += enDias(f, c); const l = f.lista.filter(x => en(x[0])); regs += l.length; l.forEach(x => ve(parte(f, c, x[1]))); } }
  for (const x of sueltos) if (en(x.at)) { by += n(T(x.pnl)); regs++; ve(x.pnl); }
  let jo = 0; const lista = []; for (const o of ops) { const dentro = o.partes.reduce((s, [x, c]) => { const f = m.get(x); return s + (f ? enDias(f, D(c)) : 0); }, 0), suya = o.estado === 'cerrada' && en(o.cierre), neto = suya ? n(o.neto) : 0; if (suya) cuantas++; jo += neto;
    if (Math.abs(dentro - neto) >= .005) lista.push({ op: o.simbolo + ' ' + o.lado, simbolo: o.simbolo, lado: o.lado, por: o.estado === 'abierta' ? 'sigue abierta' : !en(o.cierre) ? (o.cierre >= b ? 'se cerró después de esos días' : 'Bybit anotó su cierre después') : 'tuvo salidas antes, o Bybit da otro neto', dif: dentro - neto }); }
  return { bybit: by, jornada: jo, regs, vistos, cuantas, lista, resto: by - jo - lista.reduce((s, x) => s + x.dif, 0) }; }
/* Lo mismo que hará el primer guardado, sin escribir: qué operaciones y qué movimientos suyos se parecen a los de Bybit y van a esperar. Usa las mismas funciones, en el mismo orden */
function ensayo({ hechos, movs, dias = {}, cap, zona }) { const h = {}, m = {}, B = {}; for (const x of hechos) (h[claveDia(x.cierra, zona)] ||= []).push(x); for (const x of movs || []) (m[x.fecha] ||= []).push(x);
  const suyas = f => LS.flatMap(k => manuales((dias[f] || {})[k]).map(e => ({ fecha: f, tipo: k === 'tps' ? 'tp' : 'sl', e }))); let n = 0, v = 0;
  for (const f of Object.keys(h).sort()) { const usadas = new Set([-2, -1, 1, 2].flatMap(i => Object.values((B[mas(f, i)] || {}).ops || {}).flatMap(x => x.con ? [x.con[2]] : []))); B[f] = mezclar(f, null, null, h[f], { manuales: [-1, 0, 1].flatMap(i => suyas(mas(f, i))), usadas }).libro; for (const L of Object.values(B[f].ops)) if (L.st === 'espera') { n++; v += L.h.neto + (L.h.aj || 0); } }
  const c = cap || {}, solo = { deposits: (c.deposits || []).filter(x => !esBb(x)), withdrawals: (c.withdrawals || []).filter(x => !esBb(x)) }, r = mezclarCapital(solo, null, Object.keys(m).sort().flatMap(f => m[f])), esperan = Object.values((r.libro || {}).ops || {}).filter(L => L.st === 'espera');
  return { n, v, movs: new Set(esperan.map(L => L.con)) }; }

const P = { ensayo, retDe, BASE, idDe, idMov, claveDia, mas, activo, entradaDe, casa, mezclar, ajusteDe, unir, separar, distintas, devolver, fuera, usarBybit, desunir, saca, pon, mezclarCapital, unirMov, distintasMov, ponerMov, quitarManual, devolverManual, quitarImportado, partesDeQuitar, cuadre, parcheaResumen, esBybit, r2, J, cl, sha256, SEM, DIA, semana, esUsdt, lectura, inicial, arranque, enAbiertas, despuesDe, cierresBybit, comprobarA, comparaRango };
raiz.BybitJornada=P;if(typeof module!=='undefined'&&module.exports)module.exports=P;
})(typeof window!=='undefined'?window:globalThis);
