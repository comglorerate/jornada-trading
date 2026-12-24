/* Trading Suite · motor de Bybit: filas de Bybit V5 -> operaciones y capital. Sin DOM, sin red, sin nada de Jornada.
   Dinero en BigInt con 18 decimales. Algoritmo y casos: 01-api.md 5 y 6 y ESPECIFICACION de Bybit, sección 3. */
(function(raiz){'use strict';
const U = 10n ** 18n, abs = x => x < 0n ? -x : x, min = (a, b) => a < b ? a : b, sg = x => x > 0n ? 1 : x < 0n ? -1 : 0;
function D(s) { // texto decimal -> BigInt. Vacío = 0. Cualquier otra cosa: error, nunca NaN silencioso
  if (s === undefined || s === null || s === '') return 0n;
  const m = /^([+-]?)(\d*)(?:\.(\d*))?$/.exec(String(s)); if (!m || (!m[2] && !m[3])) throw new Error('Número no válido: ' + s);
  const f = (m[3] || '').padEnd(19, '0'), v = BigInt(m[2] || '0') * U + BigInt(f.slice(0, 18)) + (f[18] >= '5' ? 1n : 0n); return m[1] === '-' ? -v : v;
}
const divR = (a, b) => { const n = (a < 0n) !== (b < 0n), x = abs(a), y = abs(b), q = (x + y / 2n) / y; return n ? -q : q; };
const mul = (a, b) => divR(a * b, U), div = (a, b) => divR(a * U, b);
function T(v, dec = 8) { // BigInt -> texto con `dec` decimales, sin ceros sobrantes
  if (v === null) return null; const p = 10n ** BigInt(18 - dec), r = divR(v, p), s = abs(r).toString().padStart(dec + 1, '0');
  const t = dec ? (s.slice(0, -dec) + '.' + s.slice(-dec)).replace(/\.?0+$/, '') : s; return (r < 0n && t !== '0' ? '-' : '') + t;
}
const TOL = D('0.005'), POCO = D('0.0005'), GRACIA_FUNDING = 60000;
const LLENADO = new Set(['TRADE', 'LIQUIDATION', 'ADL', 'DELIVERY', 'FORWARD_SPLIT_SETTLE', 'FORWARD_SPLIT_OPEN', 'REVERSE_SPLIT_SETTLE', 'REVERSE_SPLIT_OPEN']);
const AJUSTE = new Set(['SETTLEMENT', 'DIVIDEND_SETTLEMENT']);

// ---------- 1. Sin duplicados. El `id` solo no basta: el ejemplo oficial repite el mismo id en dos filas distintas ----------
const claveFila = r => [r.id, r.type, r.transactionTime, r.tradeId, r.orderId, r.currency, T(D(r.qty)), T(D(r.size)), T(D(r.change), 12)].join('|');
function unicos(filas, clave) { const m = new Map(); for (const f of filas) if (!m.has(clave(f))) m.set(clave(f), f); return [...m.values()]; }
function cerradasUnicas(regs) { // misma orden, mismo createdTime: vale la versión con updatedTime mayor
  const m = new Map(); for (const r of regs) { const k = r.orderId + '|' + r.createdTime, v = m.get(k); if (!v || Number(r.updatedTime) >= Number(v.updatedTime)) m.set(k, r); } return [...m.values()];
}

// ---------- 2. Orden exacto dentro del mismo milisegundo ----------
// 2a. Preferido: cadena de saldo. cashBalance(fila) - change(fila) = cashBalance(fila anterior). `filas` = TODAS las de esa moneda en ese ms.
function ordenPorSaldo(filas) {
  const des = new Map(), sig = new Map(), k = v => v.toString();
  for (const f of filas) { const d = D(f.cashBalance), a = d - D(f.change); if (a === d && filas.length > 1 || sig.has(k(a)) || des.has(k(d))) return null; sig.set(k(a), f); des.set(k(d), f); }
  if (filas.some(f => !f.cashBalance)) return null; const ini = filas.filter(f => !des.has(k(D(f.cashBalance) - D(f.change)))); if (ini.length !== 1) return null;
  const out = []; for (let f = ini[0]; f; f = sig.get(k(D(f.cashBalance)))) out.push(f); return out.length === filas.length ? out : null;
}
// 2b. Si el saldo no decide: camino de Euler sobre la posición (antes -> después)
const conSigno = r => (r.side === 'Buy' ? 1n : -1n) * D(r.qty);
function ordenarGrupo(filas, inicios) {
  const aristas = filas.map(r => { const d = D(r.size); return { r, a: AJUSTE.has(r.type) ? d : d - conSigno(r), d, usada: false }; }), out = [];
  const camino = ini => { const pila = [[ini, null]], sal = [];
    while (pila.length) { const [n] = pila[pila.length - 1]; const e = aristas.find(x => !x.usada && x.a === n && x.d === n) || aristas.find(x => !x.usada && x.a === n);
      if (e) { e.usada = true; pila.push([e.d, e]); } else sal.push(pila.pop()[1]); }
    out.push(...sal.reverse().filter(Boolean).map(e => e.r)); };
  for (const i of inicios) camino(i);
  while (aristas.some(e => !e.usada)) { const libres = aristas.filter(e => !e.usada), ini = libres.find(e => !libres.some(o => o !== e && o.d === e.a)) || libres[0]; camino(ini.a); }
  return out;
}

// ---------- 3. Agrupar ----------
function agrupar({ log = [], ejecuciones = [], cerradas = [], moneda = 'USDT', uid = '0' }) {
  const ej = new Map(ejecuciones.map(e => [e.execId, e])), avisos = [];
  const otraMoneda = new Set([...log.filter(r => r.currency && r.currency !== moneda && r.category === 'linear' && r.tradeId && D(r.fee) !== 0n).map(r => r.tradeId), ...ejecuciones.filter(e => e.feeCurrency && e.feeCurrency !== moneda).map(e => e.execId)]);
  const filas = unicos(log, claveFila).filter(r => r.currency === moneda && r.transactionTime), esPos = r => r.category === 'linear' && (LLENADO.has(r.type) || AJUSTE.has(r.type)); filas
    .sort((x, y) => Number(x.transactionTime) - Number(y.transactionTime));
  const abiertas = new Map(), ultima = new Map(), fin = [], K = (s, l) => s + '|' + l;
  const nueva = (r, l, qtyPrevia) => ({ simbolo: r.symbol, lado: l, clave: null, idCierre: null, apertura: null, cierre: null, truncada: qtyPrevia > 0n, pos: qtyPrevia, posVal: qtyPrevia > 0n ? null : 0n, qtyMax: qtyPrevia,
    entQ: 0n, entV: 0n, salQ: 0n, salV: 0n, caja: 0n, comis: 0n, funding: 0n, comE: 0n, funE: 0n, comS: 0n, funS: 0n, porOrden: new Map(), rell: [], motivos: new Set(), hueco: false, otra: false });
  const terminar = (t, r) => { t.cierre = Number(r.transactionTime); t.idCierre = r.tradeId; abiertas.delete(K(t.simbolo, t.lado)); ultima.set(K(t.simbolo, t.lado), t); fin.push(t); };

  const ajuste = r => { // funding: `side` es el lado de la POSICIÓN
    const k = K(r.symbol, r.side === 'Buy' ? 'L' : 'S'), u = ultima.get(k);
    let t = abiertas.get(k); if (!t && u && Number(r.transactionTime) - u.cierre <= GRACIA_FUNDING) t = u;
    if (!t && D(r.size) !== 0n) { t = nueva(r, r.side === 'Buy' ? 'L' : 'S', abs(D(r.size))); abiertas.set(k, t); }
    if (!t) { avisos.push({ tipo: 'funding-huerfano', simbolo: r.symbol, ts: r.transactionTime, monto: r.change }); return; }
    t.funding += D(r.funding); t.funE += D(r.funding); t.caja += D(r.cashFlow); t.comis += D(r.fee);
  };
  const segunSize = r => { const del = conSigno(r), ant = D(r.size) - del; return sg(ant) === -sg(del) ? min(abs(ant), D(r.qty)) : 0n; };
  const segunEj = r => { const e = ej.get(r.tradeId); return e && D(e.execQty) === D(r.qty) ? D(e.closedSize) : null; };
  const sizeNoFiable = new Set(); for (const r of filas) if (esPos(r) && LLENADO.has(r.type)) { const x = segunEj(r); if (x !== null && x !== segunSize(r)) sizeNoFiable.add(r.symbol); } // p. ej. cobertura con size neto
  for (const s of sizeNoFiable) avisos.push({ tipo: 'size-no-fiable', simbolo: s });
  const llenado = r => { // `side` es el lado de la EJECUCIÓN
    const q = D(r.qty), p = D(r.tradePrice), des = D(r.size), fiable = !sizeNoFiable.has(r.symbol), porSize = segunSize(r), x = segunEj(r);
    const cierra = x !== null ? x : porSize, abre = q - cierra; // closedSize manda: sirve igual en one-way, hedge y volteo
    const fee = D(r.fee), feeC = q ? divR(fee * cierra, q) : 0n, feeA = fee - feeC;
    if (cierra > 0n) {
      const l = r.side === 'Sell' ? 'L' : 'S', k = K(r.symbol, l), t0 = abiertas.get(k), quedan = abre > 0n ? 0n : abs(des), antes = fiable ? quedan + cierra : t0 && t0.pos >= cierra ? t0.pos : cierra; let t = t0;
      if (!t) { t = nueva(r, l, antes); abiertas.set(k, t); } else if (t.pos !== antes) { t.hueco = true; avisos.push({ tipo: 'hueco', simbolo: r.symbol, ts: r.transactionTime }); t.pos = antes; t.posVal = null; }
      const v = mul(cierra, p), c = D(r.cashFlow); t.salQ += cierra; t.salV += v; t.caja += c; t.comis += feeC;
      { const ce = t.pos ? divR(t.comE * cierra, t.pos) : 0n, fe = t.pos ? divR(t.funE * cierra, t.pos) : 0n; t.comE -= ce; t.funE -= fe; t.comS += ce + feeC; t.funS += fe; }   // la parte de comisión de entrada y de funding que se lleva esta salida
      if (t.posVal !== null) t.posVal = t.pos === cierra ? 0n : t.posVal - divR(t.posVal * cierra, t.pos);
      if (otraMoneda.has(r.tradeId)) t.otra = true; t.rell.push([r.tradeId, T(cierra)]); t.pos -= cierra; t.porOrden.set(r.orderId, (t.porOrden.get(r.orderId) || 0n) + cierra); t.motivos.add(r.type);
      if (t.pos === 0n) terminar(t, r);
    }
    if (abre > 0n) {
      const l = r.side === 'Buy' ? 'L' : 'S', k = K(r.symbol, l), t0 = abiertas.get(k), antes = fiable ? abs(des) - abre : t0 ? t0.pos : 0n; let t = t0;
      if (!t) { t = nueva(r, l, antes); if (!t.truncada) { t.clave = r.tradeId; t.apertura = Number(r.transactionTime); } abiertas.set(k, t); }
      else if (t.pos !== antes) { t.hueco = true; avisos.push({ tipo: 'hueco', simbolo: r.symbol, ts: r.transactionTime }); t.pos = antes; t.posVal = null; }
      if (otraMoneda.has(r.tradeId)) t.otra = true; t.rell.push([r.tradeId, T(abre)]); t.entQ += abre; t.entV += mul(abre, p); t.comis += feeA; t.comE += feeA; t.pos += abre; if (t.posVal !== null) t.posVal += mul(abre, p); if (t.pos > t.qtyMax) t.qtyMax = t.pos;
    }
  };
  for (let i = 0; i < filas.length;) { // milisegundo a milisegundo, símbolo a símbolo
    const ts = filas[i].transactionTime; let j = i; while (j < filas.length && filas[j].transactionTime === ts) j++;
    const todas = filas.slice(i, j), exacto = todas.length > 1 ? ordenPorSaldo(todas) : todas; i = j;
    if (exacto) { for (const r of exacto) if (esPos(r)) AJUSTE.has(r.type) ? ajuste(r) : llenado(r); continue; }
    const g = new Map(); for (const r of todas.filter(esPos)) (g.get(r.symbol) || g.set(r.symbol, []).get(r.symbol)).push(r);
    for (const [s, rs] of g) { const L = abiertas.get(K(s, 'L')), S = abiertas.get(K(s, 'S')), ini = [L && L.pos, S && -S.pos].filter(x => x); if (!ini.length) ini.push(0n);
      for (const r of (rs.length > 1 ? ordenarGrupo(rs, ini) : rs)) AJUSTE.has(r.type) ? ajuste(r) : llenado(r); }
  }

  // ---------- 4. Cruzar con closed-pnl: apalancamiento y resultado que enseña Bybit ----------
  const porOrden = new Map(); for (const c of cerradasUnicas(cerradas)) (porOrden.get(c.orderId) || porOrden.set(c.orderId, []).get(c.orderId)).push(c);
  const cerro = new Map(); for (const t of [...fin, ...abiertas.values()]) for (const [o, q] of t.porOrden) cerro.set(o, (cerro.get(o) || 0n) + q); // lo que cerró cada orden, en todas sus operaciones
  const salida = (t, abierta) => {
    let ok = t.porOrden.size > 0, compartida = false, pnl = 0n, cf = 0n, entC = 0n; const lev = [];
    for (const [o, q] of t.porOrden) { const rs = (porOrden.get(o) || []).sort((a, b) => Number(a.updatedTime) - Number(b.updatedTime)), rq = rs.reduce((s, r) => s + D(r.closedSize), 0n);
      if (rq < cerro.get(o)) { ok = false; continue; } // aún no llegó: pedir otra vez
      if (rq > q) compartida = true;           // la misma orden cerró otra operación más: su closedPnl no se puede repartir
      for (const r of rs) { pnl += divR(D(r.closedPnl) * q, rq); cf += divR((D(r.openFee) + D(r.closeFee)) * q, rq); entC += divR(D(r.cumEntryValue) * q, rq); if (r.leverage && lev[lev.length - 1] !== r.leverage) lev.push(r.leverage); } }
    const signo = t.lado === 'L' ? 1n : -1n, billetera = t.caja + t.funding - t.comis;
    const completa = !t.truncada && !t.hueco, entV = completa && !abierta ? t.entV : t.salV - signo * t.caja, entQ = completa && !abierta ? t.entQ : t.salQ;
    let neto = billetera, comis = t.comis, fund = t.funding, ver = 'sin-closed-pnl', dif = null;
    if (!abierta && ok) {
      dif = pnl - billetera;
      if (!completa) { ver = 'truncada'; neto = pnl; comis = cf; fund = pnl - signo * (t.salV - entV) + cf; }
      else if (compartida && t.otra) { ver = 'orden-compartida'; dif = null; neto = billetera - (cf - comis); comis = cf; } // comisión en otra moneda: no está en la billetera de USDT; la parte de cada una la da closed-pnl
      else if (compartida) { ver = 'orden-compartida'; dif = null; }                             // manda la billetera
      else if ((t.otra || abs(cf - comis) >= TOL) && abs(dif + cf - comis) < TOL) { ver = 'comision-en-otra-moneda'; neto = pnl; comis = cf; }
      else if (abs(dif) < TOL && !(abs(dif) >= POCO && abs(dif + fund) * 10n < abs(dif))) { ver = 'cuadra'; neto = pnl; }   // si lo que falta es justo el funding, por pequeño que sea, manda la billetera
      else if (abs(dif + fund) < TOL && abs(cf - comis) < TOL) ver = 'closedPnl-sin-funding';      // manda la billetera
      else { ver = 'no-cuadra'; neto = pnl; }
    } else if (!abierta && !completa) ver = 'truncada-sin-closed-pnl';
    const l = t.lado === 'L' ? 'LONG' : 'SHORT', mot = t.motivos;
    return { clave: `bybit:${uid}:${t.simbolo}:${t.lado}:${t.clave || 'pre'}`, idCierre: t.idCierre, simbolo: t.simbolo, lado: l, estado: abierta ? 'abierta' : 'cerrada', apertura: t.apertura, cierre: t.cierre, truncada: t.truncada, hueco: t.hueco,
      qtyMax: T(t.qtyMax), qtyTotal: T(abierta ? t.entQ : t.salQ), entrada: entQ ? T(div(entV, entQ)) : (t.entQ ? T(div(t.entV, t.entQ)) : null), salida: t.salQ ? T(div(t.salV, t.salQ)) : null,
      bruto: T(t.caja), comisiones: T(comis), funding: T(fund), neto: T(neto), netoBilletera: T(billetera), verificacion: abierta ? 'abierta' : ver, diferencia: T(dif, 8),
      apalancamiento: lev.length ? lev[lev.length - 1] : null, apalancamientos: lev, motivo: abierta ? null : mot.has('LIQUIDATION') ? 'liquidacion' : mot.has('ADL') ? 'adl' : mot.has('DELIVERY') ? 'entrega' : /StopLoss|TrailingStop/.test(ej.get(t.idCierre)?.stopOrderType || '') ? 'stop' : /TakeProfit/.test(ej.get(t.idCierre)?.stopOrderType || '') ? 'objetivo' : 'mano',
      cierrePor: mot.has('LIQUIDATION') ? 'liquidacion' : mot.has('ADL') ? 'adl' : mot.has('DELIVERY') ? 'entrega' : abierta ? null : 'orden',
      ...(abierta ? { qtyAbierta: T(t.pos), precioMedioAbierto: t.posVal === null ? null : T(div(t.posVal, t.pos)), parcial: { llego: ok, compartida, otra: t.otra, bruto: T(t.caja), comis: T(t.comS), funding: T(t.funS) } } : {}), ordenesCierre: [...t.porOrden.keys()], pnlBybit: T(pnl), comisBybit: T(cf), comisSaldo: T(t.comis), rellenos: t.rell, partes: [...t.porOrden].map(([o, q]) => [o, T(q)]) };
  };
  const operaciones = [...fin.map(t => salida(t, false)), ...[...abiertas.values()].map(t => salida(t, true))];
  // órdenes compartidas con comisión en otra moneda: lo que falta en la billetera es de las que pagaron así, según valor × tarifa de sus rellenos (sin tarifa, o con signos mezclados, según valor)
  for (const g of gruposDeOrden(operaciones, cerradas)) { const pagan = g.ops.filter(o => o.rellenos.some(([id]) => otraMoneda.has(id))); if (!g.entero || !pagan.length || g.ops.some(o => o.verificacion !== 'orden-compartida')) continue;
    const pesa = (o, f) => o.rellenos.reduce((s, [id, q]) => { const e = ej.get(id); return otraMoneda.has(id) && e ? s + f(e, mul(D(q), D(e.execPrice))) : s; }, 0n), conT = pagan.every(o => o.rellenos.every(([id]) => !otraMoneda.has(id) || ej.get(id) && ej.get(id).feeRate));
    let w = conT ? pagan.map(o => pesa(o, (e, v) => mul(v, D(e.feeRate)))) : null; if (!w || !(w.every(x => x > 0n) || w.every(x => x < 0n))) w = pagan.map(o => pesa(o, (e, v) => v)); const base = w.reduce((s, x) => s + x, 0n); if (!base) continue;
    const falta = g.ops.reduce((s, o) => s + D(o.comisBybit) - D(o.comisSaldo), 0n); let queda = falta; pagan.forEach((o, i) => { const x = i === pagan.length - 1 ? queda : divR(falta * w[i], base); queda -= x; o.comisiones = T(D(o.comisSaldo) + x); o.neto = T(D(o.netoBilletera) - x); });
    for (const o of g.ops) if (!pagan.includes(o)) { o.comisiones = o.comisSaldo; o.neto = o.netoBilletera; } }
  return { operaciones, avisos };
}

/* Operaciones unidas por sus órdenes de cierre: [{ops, ids, entero}]. entero: está todo lo que cerró cada orden, y nada abierto ni a medias */
function gruposDeOrden(ops, cerradas) {
  const dice = new Map(), de = new Map(), grupos = []; for (const c of cerradasUnicas(cerradas)) dice.set(c.orderId, (dice.get(c.orderId) || 0n) + D(c.closedSize));
  for (const o of ops) { const g = { ops: [o], ids: new Set(o.ordenesCierre) }; for (const id of o.ordenesCierre) { const v = de.get(id); if (v && v !== g) { g.ops.push(...v.ops); v.ids.forEach(q => { g.ids.add(q); de.set(q, g); }); v.ops = []; } de.set(id, g); } grupos.push(g); }
  return grupos.filter(g => g.ops.length).map(g => { const q = new Map(); for (const o of g.ops) for (const [id, v] of o.partes) q.set(id, (q.get(id) || 0n) + D(v)); g.entero = g.ops.every(o => o.estado === 'cerrada' && !o.truncada && !o.hueco) && [...g.ids].every(id => dice.get(id) === q.get(id)); return g; });
}

// ---------- 4b. Historial anterior a pasar a cuenta unificada: no hay transaction-log de USDT, se fabrica desde execution/list + closed-pnl ----------
function logDesdeEjecuciones(ejecuciones, cerradas, moneda = 'USDT') {
  const cp = new Map(); for (const c of cerradasUnicas(cerradas)) { const v = cp.get(c.orderId) || [0n, 0n]; cp.set(c.orderId, [v[0] + D(c.closedSize), v[1] + D(c.cumEntryValue)]); }
  const pos = new Map(), g = k => pos.get(k) || pos.set(k, { q: 0n, v: 0n }).get(k), out = []; let n = 0;
  const TIPO = { Trade: 'TRADE', BustTrade: 'LIQUIDATION', AdlTrade: 'ADL', Delivery: 'DELIVERY' };
  for (const e of unicos(ejecuciones, x => x.execId).sort((a, b) => Number(a.execTime) - Number(b.execTime) || Number(a.seq || 0) - Number(b.seq || 0) || Number(b.leavesQty || 0) - Number(a.leavesQty || 0))) {
    const base = { id: 'x' + (++n), symbol: e.symbol, category: 'linear', currency: moneda, transactionTime: e.execTime, tradeId: e.execId, orderId: e.orderId, tradePrice: e.execPrice };
    if (e.execType === 'Funding') { // execFee positivo = pagado (signo contrario al de transaction-log)
      const L = g(e.symbol + 'L').q, S = g(e.symbol + 'S').q, l = L > 0n && S === 0n ? 'L' : S > 0n && L === 0n ? 'S' : null, f = -D(e.execFee);
      out.push({ ...base, type: 'SETTLEMENT', side: l === 'S' ? 'Sell' : l === 'L' ? 'Buy' : e.side, qty: e.execQty, size: T(l === 'S' ? -S : L), funding: T(f), fee: '0', cashFlow: '0', change: T(f), cashBalance: '', dudosa: !l }); continue; }
    const q = D(e.execQty), c = D(e.closedSize), a = q - c, p = D(e.execPrice), s = e.side === 'Sell', C = g(e.symbol + (s ? 'L' : 'S')), A = g(e.symbol + (s ? 'S' : 'L')); let caja = 0n;
    if (c) { const r = cp.get(e.orderId), medio = C.q >= c ? div(C.v, C.q) : r && r[0] ? div(r[1], r[0]) : null; caja = medio === null ? 0n : mul(c, s ? p - medio : medio - p);
      const v = C.q > c ? divR(C.v * c, C.q) : C.v; C.v -= v; C.q = C.q > c ? C.q - c : 0n; }
    if (a) { A.q += a; A.v += mul(a, p); }
    const des = a ? (s ? -A.q : A.q) : (s ? C.q : -C.q);
    out.push({ ...base, type: TIPO[e.execType] || 'TRADE', side: e.side, qty: e.execQty, size: T(des), funding: '', fee: e.execFee, cashFlow: T(caja, 12), change: T(caja - D(e.execFee), 12), cashBalance: '' });
  }
  return out;
}

// ---------- 5. Capital: nada entra como ganancia si no es de una posición ----------
const FLUJO = { TRANSFER_IN: 'transferencia', TRANSFER_OUT: 'transferencia' };
function clasificar(r) {
  if ((r.category === 'linear' || r.category === 'inverse' || r.category === 'option') && (LLENADO.has(r.type) || AJUSTE.has(r.type))) return 'resultado';
  if (FLUJO[r.type]) return 'transferencia';
  if (r.category === 'spot' || /^(CURRENCY_|SPOT_REPAYMENT|CONVERT)/.test(r.type)) return 'cambio-de-moneda';
  if (/SUBSCRIPTION|REDEMPTION|_REFUND$|MINT|CUSTODY|PEF_|EARN/.test(r.type) && r.type !== 'FEE_REFUND') return 'otro-producto';
  if (/BORROW|REPAY|LOAN/.test(r.type)) return 'prestamo';
  if (/^(BONUS|AIRDROP|FEE_REFUND|INTEREST)/.test(r.type)) return 'ingreso-o-gasto-ajeno';
  return 'sin-clasificar'; // se enseña al usuario; nunca se suma a la ganancia
}
function capital(log, moneda = 'USDT') {
  const fs = unicos(log, claveFila).filter(r => r.currency === moneda).sort((a, b) => Number(a.transactionTime) - Number(b.transactionTime)), sum = {}, flujos = []; if (!fs.length) return null;
  let total = 0n; for (const r of fs) { const c = clasificar(r), v = D(r.change); total += v; sum[c] = (sum[c] || 0n) + v; if (c !== 'resultado') flujos.push({ clave: claveFila(r), ts: Number(r.transactionTime), tipo: r.type, clase: c, monto: T(v) }); }
  // Saldo final e inicial por cadena de cashBalance: el único saldo que no es "antes" de otra fila es el último
  const antes = new Map(), des = new Map(), inc = (m, k) => m.set(k, (m.get(k) || 0) + 1); for (const r of fs) { inc(des, T(D(r.cashBalance), 12)); inc(antes, T(D(r.cashBalance) - D(r.change), 12)); }
  const solo = (a, b) => [...a].filter(([k, n]) => n > (b.get(k) || 0)).map(([k]) => k), ini = solo(antes, des), fin = solo(des, antes), ciclo = !ini.length && !fin.length, ult = T(D(fs[fs.length - 1].cashBalance)); if (ciclo) { ini.push(ult); fin.push(ult); } const una = ini.length === 1 && fin.length === 1;
  return { saldoInicial: una ? T(D(ini[0])) : null, saldoFinal: una ? T(D(fin[0])) : null, cadenaCompleta: una && D(ini[0]) + total === D(fin[0]), sumas: Object.fromEntries(Object.entries(sum).map(([k, v]) => [k, T(v)])), flujos };
}

/* Cadena de saldos: saldo antes de cada fila = saldo tras la anterior. Milisegundo a milisegundo, sin depender del orden dentro de él.
   ini = saldo antes de la primera fila · fin = saldo tras la última · corte = hora de la última fila buena antes del primer hueco (null: entera) */
const TOLC = D('0.000001');
function cadena(log, moneda = 'USDT') {
  const fs = unicos(log, claveFila).filter(r => r.currency === moneda && r.transactionTime).sort((a, b) => Number(a.transactionTime) - Number(b.transactionTime)); if (!fs.length) return { ini: null, fin: null, corte: null, huecos: [], primera: null };
  let P = null, ini = null, corte = null, antes = null; const huecos = [], des = r => D(r.cashBalance), pre = r => D(r.cashBalance) - D(r.change), cerca = (a, b) => abs(a - b) < TOLC;
  for (let i = 0; i < fs.length;) { const ts = fs[i].transactionTime, g = []; while (i < fs.length && fs[i].transactionTime === ts) g.push(fs[i++]);
    const tot = g.reduce((s, r) => s + D(r.change), 0n); if (P === null) { const p = g.find(r => g.some(x => cerca(des(x), pre(r) + tot)) && !g.some(x => x !== r && D(x.change) !== 0n && cerca(des(x), pre(r)))) || g.find(r => g.some(x => cerca(des(x), pre(r) + tot))) || g[0]; P = ini = pre(p); }
    const u = g.find(x => cerca(des(x), P + tot)); if (!u) { huecos.push([antes, Number(ts), T((g.length === 1 ? pre(g[0]) : pre(g[0])) - P, 4)]); if (corte === null) corte = antes; }
    P = u ? des(u) : des((ordenPorSaldo(g) || g).at(-1)); antes = Number(ts); }
  return { ini: T(ini), fin: T(P), corte, huecos, primera: Number(fs[0].transactionTime) }; }
const P = { D, mul, T, claveFila, unicos, cerradasUnicas, gruposDeOrden, agrupar, logDesdeEjecuciones, clasificar, capital, cadena, div };
raiz.BybitMotor=P;if(typeof module!=='undefined'&&module.exports)module.exports=P;
})(typeof window!=='undefined'?window:globalThis);
