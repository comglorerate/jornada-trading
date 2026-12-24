/* Trading Suite · cambios pendientes de subir (ESPECIFICACION 11.4).
   Se guarda un registro de CAMBIOS, no una copia de los datos: así el borrado local al iniciar sesión sigue funcionando
   y nada viejo revive. Lo usan Jornada y el launcher. Sin DOM y sin Firebase dentro: la nube entra por `tx`.

   suite_pendientes_v1 = {v:1, ops:[…]}
     operación  {t:'op',  n, uid, fecha:'2026-12-22', tipo:'tp'|'sl', acc:'add'|'edit'|'del', id, e?, base?, at, env?, rev?}
     movimiento {t:'mov', n, uid, kind:'deposits'|'withdrawals',      acc:'add'|'del',        id, e?, base?, at, env?, rev?}
   n = identificador del cambio · e = cómo queda · base = cómo estaba antes (edit y del) · env = hora del primer envío sin
   respuesta · rev = 'dudosa' | 'conflicto': espera a que el usuario decida · uid '' = anotado sin sesión.

   Reglas:
   - Cada subida es una transacción leer-mezclar-escribir sobre lo que haya en la nube en ese momento. Nunca se escribe el día
     entero a ciegas ni queda nada en la cola del SDK, que al volver la red pisaría lo hecho en otro equipo.
   - Lo que no aparece en el registro no se toca.
   - Un cambio solo se aplica sobre la versión que el usuario vio. Si en la nube hay otra más nueva, no se pisa: se pregunta.
   - Un alta que se envió, quedó sin respuesta y no está en la nube puede no haber llegado o haberse borrado en otro equipo.
     Si el envío fue hace menos de un minuto se repite; si no, se pregunta. */
(function(raiz){'use strict';
const CLAVE='suite_pendientes_v1',MIN=60000,ESPERA=10000;
let alm=null;const almacen=()=>alm||(alm=raiz.localStorage);

/* ── misma normalización que app.js (normalizeTradeEntry, sanitizeDetails); la prueba comprueba que coinciden ── */
function detalles(raw){if(!raw||typeof raw!=='object')return null;const o={},s=String(raw.side||'').toUpperCase();if(s==='LONG'||s==='SHORT')o.side=s;
 ['leverage','entry','sl'].forEach(k=>{const v=Number(raw[k]);if(Number.isFinite(v)&&v>0)o[k]=v});let t=[];
 if(Array.isArray(raw.targets))t=raw.targets.map(Number).filter(v=>Number.isFinite(v)&&v>0);else for(let i=1;i<=99;i++){const v=Number(raw['t'+i]);if(Number.isFinite(v)&&v>0)t.push(v);else if(raw['t'+i]===undefined)break}
 if(t.length)o.targets=t;if(raw.notes!=null){const n=String(raw.notes).trim().slice(0,500);if(n)o.notes=n}return Object.keys(o).length?o:null}
function entrada(it,idx,tipo){const v=Number(it&&it.value),id=(it&&(it.id||it.id===0))?Number(it.id):idx,o={id:Number.isFinite(id)?id:idx,value:Number.isFinite(v)?Math.abs(v):0,asset:(it&&it.asset?String(it.asset).trim().toUpperCase():'---')||'---',type:tipo};const d=detalles(it&&it.details);if(d)o.details=d;return o}
const mov=m=>({id:String(m&&m.id),date:String(m&&m.date||''),amount:Number(m&&m.amount)||0,note:String(m&&m.note||'')});
const orden=x=>Array.isArray(x)?x.map(orden):x&&typeof x==='object'?Object.keys(x).sort().reduce((o,k)=>(o[k]=orden(x[k]),o),{}):x;
const firma=x=>x==null?'':JSON.stringify(orden(x));

/* ── registro ── */
const valida=o=>o&&typeof o==='object'&&typeof o.n==='string'&&typeof o.uid==='string'&&['add','edit','del'].includes(o.acc)&&(o.acc==='del'||o.e&&typeof o.e==='object')&&
 (o.t==='op'?/^\d{4}-\d\d-\d\d$/.test(o.fecha)&&(o.tipo==='tp'||o.tipo==='sl')&&Number.isFinite(o.id):o.t==='mov'&&(o.kind==='deposits'||o.kind==='withdrawals')&&o.id!=null&&o.acc!=='edit');
function leer(){let s=null;try{s=almacen().getItem(CLAVE)}catch(e){return[]}if(!s)return[];
 try{const r=JSON.parse(s);if(r&&Array.isArray(r.ops)){const b=r.ops.filter(valida);if(b.length!==r.ops.length)aparta(s);return b}}catch(e){}aparta(s);return[]}
/* un registro estropeado no se tira: se aparta para poder recuperarlo */
function aparta(s){try{if(almacen().getItem(CLAVE+'_roto')!==s)almacen().setItem(CLAVE+'_roto',s)}catch(e){}}
function escribir(ops){try{ops.length?almacen().setItem(CLAVE,JSON.stringify({v:1,ops})):almacen().removeItem(CLAVE);return true}catch(e){return false}}
let sec=0;const nuevoN=()=>Date.now().toString(36)+'-'+(++sec).toString(36)+'-'+Math.random().toString(36).slice(2,8);
/* Apunta uno o varios cambios. Devuelve false si el teléfono no pudo guardarlos (almacenamiento lleno): quien llama NO puede decir que está guardado. */
function apuntar(c){const ops=leer();for(const x of [].concat(c)){const o=JSON.parse(JSON.stringify(x));o.n=nuevoN();o.at=o.at||Date.now();o.uid=o.uid||'';if(o.t==='mov'){o.id=String(o.id);if(o.e)o.e=mov(o.e);if(o.base)o.base=mov(o.base)}else{o.t='op';o.id=Number(o.id);if(o.e)o.e=entrada(o.e,o.id,o.tipo);if(o.base)o.base=entrada(o.base,o.id,o.tipo)}
  if(!valida(o))throw new Error('cambio pendiente mal formado: '+JSON.stringify(x));ops.push(o)}return escribir(compacta(ops))}
/* lo que se hizo y se deshizo antes de enviarse no deja rastro */
function compacta(ops){const g=grupos(ops),fuera=new Set();for(const l of g.values()){if(l.some(o=>o.env||o.rev))continue;const a=l[0],z=l[l.length-1];
  if(a.acc==='add'&&z.acc==='del')l.forEach(o=>fuera.add(o.n));else if(a.acc!=='add'&&z.acc!=='del'&&firma(a.base)===firma(z.e))l.forEach(o=>fuera.add(o.n))}return ops.filter(o=>!fuera.has(o.n))}
const claveG=o=>[o.uid,o.t==='op'?o.fecha+'/'+o.tipo:o.kind,o.id].join('|');
function grupos(ops){const m=new Map();for(const o of ops){const k=claveG(o);m.has(k)?m.get(k).push(o):m.set(k,[o])}return m}
const deUid=uid=>leer().filter(o=>o.uid===uid);

/* ── mezcla (pura) ──
   lista: lo que hay en la nube, ya normalizado. Devuelve {lista, cambio, revisar:[{clave,motivo,mia,nube,ns}], borradas:[…]}
   op.optimista: para PINTAR. Enseña los cambios del usuario también cuando están por revisar. */
function mezclar(lista,ops,op){op=op||{};const ahora=op.ahora||Date.now(),opt=!!op.optimista;let L=lista.slice(),cambio=false;const revisar=[],borradas=[];
 for(const [clave,g] of grupos(ops)){const id=g[0].id,i=L.findIndex(x=>x.id===id),r=i>=0?L[i]:null,z=g[g.length-1],fin=z.acc==='del'?null:z.e,ns=g.map(o=>o.n);
  const vistos=new Set();g.forEach(o=>{if(o.base)vistos.add(firma(o.base));if(o.e)vistos.add(firma(o.e))});
  const rev=m=>revisar.push({clave,motivo:m,mia:fin,nube:r,ns,op:z});
  if(r){if(fin&&firma(r)===firma(fin))continue;                                    // ya está
   if(vistos.has(firma(r))||opt){if(fin)L[i]=fin;else L=L.filter(x=>x.id!==id);cambio=true}else rev('conflicto');continue}
  if(!fin)continue;                                                                 // borrada aquí y en la nube
  if(g[0].acc==='edit'&&!g.some(o=>o.env&&o.acc==='del')){borradas.push({clave,ns,e:fin,op:z});continue}             // la borró otro equipo: no revive. Si el borrado salió de aquí, fue el suyo
  if(g[0].acc==='del'&&!g.some(o=>o.env)){borradas.push({clave,ns,e:fin,op:z});continue}
  const env=g.reduce((a,o)=>o.env?Math.min(a,o.env):a,Infinity);
  if(!opt&&env!==Infinity&&ahora-env>=MIN){rev('dudosa');continue}
  L.push(fin);cambio=true}
 return{lista:L,cambio,revisar,borradas}}
const lista=(d,k,tipo)=>(d&&Array.isArray(d[k])?d[k]:[]).map((x,i)=>entrada(x,i,tipo));
/* remoto: documento del día o null. Devuelve {dia:{tps,sls}, cambio, revisar, borradas}. Los campos desconocidos se conservan. */
/* Operaciones de Bybit (id >= 2^52): los números son de Bybit y pueden cambiar mientras el dueño escribe. De una edición solo se aplican nota, stop y targets,
   sobre la versión que haya AHORA en la nube y en la lista en la que esté. Quitar y devolver dejan además su marca en el libro (al quitar, con la operación entera y su nota), en la misma transacción. */
const BASE=2**52,PROPIOS=['notes','sl','targets'],esBb=o=>o.t==='op'&&o.id>=BASE,V_BYBIT=1;
function mezclarBybit(dia,ops,op){const R={dia,cambio:false,revisar:[],borradas:[],libro:{}};for(const [clave,g] of grupos(ops)){const id=g[0].id,z=g[g.length-1],ns=g.map(o=>o.n),k=['tps','sls'].find(k=>dia[k].some(x=>x.id===id)),r=k&&dia[k].find(x=>x.id===id);
  if(z.acc==='del'){R.libro[id]=r?{st:'quitada',e:r}:{st:'quitada'};if(r)dia[k]=dia[k].filter(x=>x.id!==id);R.cambio=true;continue}
  if(!r){if(g.some(o=>o.acc==='add')){dia[z.tipo==='tp'?'tps':'sls'].push(z.e);R.libro[id]={st:'puesta',e:null};R.cambio=true}else R.borradas.push({clave,ns,e:z.e,op:z});continue}
  const de=(g.find(o=>o.base)||{}).base||r,a=de.details||{},b=z.e.details||{},n=Object.assign({},r,{details:Object.assign({},r.details)}),nr=n.details.notes;
  // la nota de la nube no la vio este teléfono: es de otro equipo. Se quedan las dos; si no caben, se pregunta
  const otra=nr&&nr!==b.notes&&a.notes!==b.notes&&!g.some(o=>[o.base,o.e].some(x=>x&&(x.details||{}).notes===nr)),dos=otra&&b.notes&&!('\n'+nr+'\n').includes('\n'+b.notes+'\n')?nr+'\n'+b.notes:nr;
  if(otra&&dos.length>500&&!(op&&op.optimista)){R.revisar.push({clave,motivo:'conflicto',mia:z.e,nube:r,ns,op:z});continue}
  for(const f of PROPIOS)if(firma(a[f])!==firma(b[f])||firma(n.details[f])!==firma(b[f])&&g.some(o=>o.env&&o.e&&firma((o.e.details||{})[f])===firma(n.details[f]))){if(f==='notes'&&otra)n.details.notes=dos;else if(b[f]===undefined)delete n.details[f];else n.details[f]=b[f]}
  if(!Object.keys(n.details).length)delete n.details;if(firma(n)!==firma(r)){dia[k]=dia[k].map(x=>x===r?n:x);R.cambio=true}}
 return R}
function mezclarDia(remoto,ops,op){const suyas=ops.filter(esBb);if(suyas.length){const m=mezclarDia(remoto,ops.filter(o=>!esBb(o)),op),b=mezclarBybit(m.dia,suyas,op);
  return{dia:b.dia,cambio:m.cambio||b.cambio,revisar:m.revisar.concat(b.revisar),borradas:m.borradas.concat(b.borradas),libro:b.libro}}
 const a=mezclar(lista(remoto,'tps','tp'),ops.filter(o=>o.t==='op'&&o.tipo==='tp'),op),b=mezclar(lista(remoto,'sls','sl'),ops.filter(o=>o.t==='op'&&o.tipo==='sl'),op);
 return{dia:Object.assign({},remoto,{tps:a.lista,sls:b.lista}),cambio:a.cambio||b.cambio,revisar:a.revisar.concat(b.revisar),borradas:a.borradas.concat(b.borradas)}}
function mezclarCapital(remoto,ops,op){const o={cambio:false,revisar:[],borradas:[]};for(const k of['deposits','withdrawals']){const r=mezclar((remoto&&Array.isArray(remoto[k])?remoto[k]:[]).map(mov),ops.filter(x=>x.t==='mov'&&x.kind===k),op);o[k]=r.lista;o.cambio=o.cambio||r.cambio;o.revisar.push(...r.revisar);o.borradas.push(...r.borradas)}return o}
const quita=(ns)=>{const f=new Set(ns);escribir(leer().filter(o=>!f.has(o.n)))};
const marca=(ns,c)=>{const f=new Set(ns);return escribir(leer().map(o=>f.has(o.n)?Object.assign({},o,c):o).map(o=>{Object.keys(o).forEach(k=>o[k]===null&&delete o[k]);return o}))};

/* ── subida ──
   o.uid     cuenta con la sesión abierta
   o.tx      (ruta, f) => promesa. ruta: ['journals',fecha] o ['config','capital']. Ejecuta f(datos|null) DENTRO de una transacción;
             f devuelve null (nada que escribir) o {data, merge}. f(d,{sinBybit:true}): sin tocar las de Bybit, que siguen pendientes. Ver adaptador().
   o.vigente () => boolean: ¿sigue abierta esa misma cuenta? Se mira justo antes de escribir.
   o.fecha   solo ese día (opcional)
   Devuelve {ok, subidas, revisar, borradas, error}. ok = la nube confirmó todo lo que se podía subir. Nunca rechaza. */
const NO_LLEGO=/version|permission-denied|invalid-argument|failed-precondition|aborted|not-found|unauthenticated|resource-exhausted|out-of-range|unimplemented/;
let turno=Promise.resolve();
function subir(o){const f=()=>raiz.navigator&&raiz.navigator.locks?conLlave(()=>_subir(o)):_subir(o);const p=turno.then(f,f);turno=p.catch(()=>{});return p}
/* dos pestañas a la vez: de una en una; si la llave no llega, se sigue sin ella (la mezcla es idempotente) */
function conLlave(f){return new Promise(res=>{let ya=0;const corre=()=>{if(ya++)return;const p=f();p.then(res);return p};const t=setTimeout(corre,ESPERA+2000);raiz.navigator.locks.request('suite-pendientes',()=>{clearTimeout(t);return corre()}).catch(corre)})}
async function _subir(o){const R={ok:true,subidas:0,revisar:[],borradas:[],error:''},uid=o.uid;if(!uid)return Object.assign(R,{ok:false,error:'sin-sesion'});
 const mias=()=>deUid(uid).filter(x=>!o.fecha||x.t==='op'&&x.fecha===o.fecha),rutas=[...new Set(mias().map(x=>x.t==='op'?x.fecha:'capital'))];
 for(const ruta of rutas){const suyos=()=>mias().filter(x=>(x.t==='op'?x.fecha:'capital')===ruta);if(!suyos().length)continue;
  let ns=[];const sinEnv=[];let res=null,envio=false,listo=false,quietas=new Set();
  if(raiz.navigator&&raiz.navigator.onLine===false){R.ok=false;R.error='sin-red';break}
  const cierra=()=>{listo=true;const esp=new Set(res.revisar.flatMap(x=>x.ns).concat([...quietas]));if(quietas.size)marca([...quietas],{env:null});for(const x of res.revisar)marca(x.ns,{rev:x.motivo});quita(ns.filter(n=>!esp.has(n)))};
  const p=Promise.resolve().then(()=>o.tx(ruta==='capital'?['config','capital']:['journals',ruta],(d,q)=>{
   if(o.vigente&&!o.vigente())throw Object.assign(new Error('otra cuenta'),{code:'otra-cuenta'});
   // se cogen aquí, ya con lo que hay en la nube: un «Deshacer» pulsado mientras llegaba esa respuesta cuenta. Se marcan en el mismo instante, y desde ahí compacta() no los junta
   const ops=suyos();ns=ops.map(x=>x.n);const cap=ruta==='capital',van=q&&q.sinBybit?ops.filter(x=>!esBb(x)):ops;quietas=new Set(ops.filter(x=>!van.includes(x)).map(x=>x.n));res=cap?mezclarCapital(d,van):mezclarDia(d,van);if(!res.cambio)return null;
   envio=true;const m=ops.filter(x=>!x.env).map(x=>x.n);if(m.length){sinEnv.push(...m);marca(m,{env:Date.now()})}
   return cap?{data:{deposits:res.deposits,withdrawals:res.withdrawals},merge:true}:{data:res.dia,merge:false,libro:res.libro,bybit:van.some(esBb)}}));
  p.then(()=>{if(!listo&&res)cierra()},()=>{});                                     // si contesta tarde, también cuenta
  let to;try{await Promise.race([p,new Promise((_,no)=>{to=setTimeout(()=>no(Object.assign(new Error('la nube no responde'),{code:'lento'})),o.espera||ESPERA)})]);if(!listo&&res)cierra();
   R.subidas+=ns.length-quietas.size-res.revisar.reduce((a,x)=>a+x.ns.length,0);if(quietas.size){R.ok=false;R.error='version'}R.revisar.push(...res.revisar);R.borradas.push(...res.borradas)}
  catch(e){const c=String(e&&e.code||e);if(envio&&NO_LLEGO.test(c))marca(sinEnv,{env:null});R.ok=false;R.error=c;if(c==='otra-cuenta'||c==='lento'||/unavailable/.test(c)){clearTimeout(to);break}}
  clearTimeout(to)}
 if(R.revisar.length)R.ok=false;return R}
/* puente con el SDK: fs = {db, doc, runTransaction}. → {queda: el documento como quedó, cap?: el capital si cambió, aj: cuánto cambió}
   Con operaciones de Bybit, el día, su libro y el ajuste de ese día van en la MISMA transacción: si la app se cierra, no queda uno sin otro. */
const suma=c=>['deposits','withdrawals'].reduce((s,k,i)=>s+((c||{})[k]||[]).reduce((a,x)=>a+(Number(x.amount)||0),0)*(i?-1:1),0);
const adaptador=(fs,uid)=>(ruta,f)=>fs.runTransaction(fs.db,async t=>{const de=(...r)=>fs.doc(fs.db,'users',uid,...r),lee=async(...r)=>{const s=await t.get(de(...r));return s.exists()?s.data():null};
 const d=await lee(...ruta),nada={queda:d,aj:0};let w=f(d),libro=null,cap=null,aj=0;if(!w)return nada;
 if(w.bybit){const E=await lee('bybit','estado');
  if(E&&Number(E.v)>V_BYBIT){w=f(d,{sinBybit:true});if(!w)return nada}                                      // lo escribió una versión más nueva: esperan a que se actualice la app
  else if(Object.keys(w.libro).length){const B=E&&!E.quitando?await lee('bybit',ruta[1]):null,ops=Object.assign({},B&&B.ops),va=Object.keys(w.libro).filter(i=>ops[i]);
   // si entretanto se quitó lo importado o se borró todo, su libro no está: ni libro ni operaciones de Bybit que vuelvan solas
   const v=Object.assign({},w.data);for(const k of['tps','sls'])v[k]=v[k].filter(x=>!(w.libro[x.id]&&w.libro[x.id].st==='puesta'&&!ops[x.id]));nada.fuera=['tps','sls'].some(k=>v[k].length<w.data[k].length);w.data=v;
   if(va.length){for(const i of va)ops[i]=Object.assign({},ops[i],w.libro[i]);libro=Object.assign({},B,{ops});
    const Jo=raiz.BybitJornada;if(Jo){const c0=await lee('config','capital');cap=Jo.mezclarCapital(c0,null,[],{[ruta[1]]:Jo.ajusteDe(libro)}).cap;if(cap)aj=suma(cap)-suma(c0)}}
   else if(firma({tps:lista(d,'tps','tp'),sls:lista(d,'sls','sl')})===firma({tps:v.tps,sls:v.sls}))return nada}}
 w.merge?t.set(de(...ruta),w.data,{merge:true}):t.set(de(...ruta),w.data);if(libro)t.set(de('bybit',ruta[1]),libro);if(cap)t.set(de('config','capital'),cap);
 return{queda:w.merge?Object.assign({},d,w.data):w.data,cap,aj,fuera:nada.fuera}});

const P={CLAVE,leer,apuntar,entrada,mov,firma,mezclarDia,mezclarCapital,subir,adaptador,
 deUid,contar:uid=>grupos(deUid(uid)).size,
 fechas:uid=>[...new Set(deUid(uid).filter(o=>o.t==='op').map(o=>o.fecha))].sort(),
 deFecha:(uid,f)=>deUid(uid).filter(o=>o.t==='op'&&o.fecha===f),
 movimientos:uid=>deUid(uid).filter(o=>o.t==='mov'),
 /* cambios que esperan una decisión: [{clave, motivo, op, mia}] */
 porRevisar:uid=>[...grupos(deUid(uid))].filter(([,g])=>g.some(o=>o.rev)).map(([clave,g])=>{const z=g[g.length-1];return{clave,motivo:g.find(o=>o.rev).rev,op:z,mia:z.acc==='del'?null:z.e}}),
 /* 'mia': se sube tal cual en la próxima subida (nube = lo que hay ahora allí, o null). 'nube': se olvida el cambio */
 resolver(clave,cual,nube){const ops=leer(),g=ops.filter(o=>claveG(o)===clave);if(!g.length)return true;const ns=new Set(g.map(o=>o.n));if(cual!=='mia')return escribir(ops.filter(o=>!ns.has(o.n)));
  const z=g[g.length-1],b=nube?(z.t==='op'?entrada(nube,z.id,z.tipo):mov(nube)):null,q=Object.assign({},z,{n:nuevoN(),at:Date.now()});delete q.env;delete q.rev;delete q.base;q.acc=z.acc==='del'?'del':b?'edit':'add';if(b)q.base=b;
  if(q.t==='mov'&&q.acc==='edit')q.acc='add';return escribir(ops.filter(o=>!ns.has(o.n)).concat(q))},
 adoptar(uid){return escribir(leer().map(o=>o.uid===''?Object.assign({},o,{uid}):o))},       // «¿Las subimos a esta cuenta?» Subir
 vaciar(uid){return escribir(leer().filter(o=>o.uid!==uid))}};                                  // borrar todo, o Descartar con uid ''
raiz.Pendientes=P;if(typeof module!=='undefined'&&module.exports)module.exports=P;
})(typeof window!=='undefined'?window:globalThis);
