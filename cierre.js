/* Trading Suite · cerrar sesión y quitar del dispositivo lo de esa cuenta. Lo usan Jornada y el launcher (va después de pendientes.js).

   Solo lo pone en marcha el usuario con «Cerrar sesión». Un token caducado, la falta de red o un arranque lento no pasan por aquí.
   Nunca escribe ni borra en la nube, salvo subir antes lo que estuviera pendiente.

   Orden: 1) lo local que no conste en la nube pasa a Pendientes; 2) se sube lo pendiente; 3) si queda algo se pregunta: seguir, o cerrar y
   conservarlo, y en la app se borra la clave de Bybit del teléfono (lo confirma un diálogo nativo; si cancela, no se cierra); 4) se anota la salida; 5) se cierra la sesión; 6) se borra lo local.

   suite_salida_v1 = {uid, at, pend?, hecho?}   última salida pedida; se quita al volver a entrar alguien.
     sirve para rematar si la app se cerró a medias, para que otra pestaña abierta también olvide, y (pend) para que Firebase,
     si no estaba cargado al salir, no recupere la sesión al arrancar.

   Se quita: trading_AAAA-MM-DD, trading_capital_config, trading_selected_date, jornada_capital_de, suite_resumen_v1, lo que recuerdan resumen-hoy.js y en-vivo.js, el relevo entre páginas y,
             en la calculadora, el capital si salió de Jornada.
   Se queda: todo lo demás (ajustes, avisos, calendario, datos propios de la calculadora) y suite_pendientes_v1. */
(function(raiz){'use strict';
const CLAVE='suite_salida_v1',AUTH='firebase:authUser:',RESUMEN='suite_resumen_v1',CAPITAL='trading_capital_config',DE='jornada_capital_de',DIA=/^trading_(\d{4}-\d\d-\d\d)$/;
const FIJAS=[CAPITAL,'trading_selected_date','bybit_revision_v1','jornada_capital_visto'],CALC=['suite_calc','suite_calc_v1'];
const L=()=>raiz.localStorage,P=()=>raiz.Pendientes,enLinea=()=>!raiz.navigator||raiz.navigator.onLine!==false;
const json=(k,st)=>{try{return JSON.parse((st||L()).getItem(k))}catch(e){return null}};
const claves=()=>{const r=[];try{for(let i=0;i<L().length;i++)r.push(L().key(i))}catch(e){}return r};
const quita=k=>{try{L().removeItem(k)}catch(e){}};
const limite=(p,ms)=>{let t;return Promise.race([p,new Promise((_,no)=>{t=setTimeout(()=>no(new Error('lento')),ms)})]).finally(()=>clearTimeout(t))};

/* ── la última salida ── */
const registro=()=>{const r=json(CLAVE);return r&&typeof r.uid==='string'&&r.uid?r:null};
const anota=r=>{try{L().setItem(CLAVE,JSON.stringify(r))}catch(e){}};
const guardada=()=>{for(const k of claves())if(k.indexOf(AUTH)===0){const u=json(k);return u&&u.uid||''}return''};
const fue=uid=>{const r=registro();return!!(uid&&r&&r.uid===uid)};
/* Firebase dice que hay sesión. false = es la que se cerró cuando Firebase no estaba cargado: quien llama debe cerrarla */
function alEntrar(uid,primera){const r=registro();if(r&&r.pend&&primera&&r.uid===uid)return false;if(r)quita(CLAVE);return true}
/* Firebase dice que no hay sesión: ya no hace falta vigilar que la recupere */
function sinSesion(){const r=registro();if(r&&r.pend){delete r.pend;anota(r)}}

/* ── lo local que no consta en la nube ──
   Con el resumen de esa cuenta, Jornada ya leyó la nube y todo cambio posterior está en Pendientes: no hay nada que rescatar.
   Sin él (copia de una versión anterior, primera lectura sin terminar) no se sabe: pasa a Pendientes como «enviado sin respuesta»,
   así lo que ya esté en la nube desaparece solo y lo que no, se pregunta. Lo de Bybit no: solo viene de la nube, y si falta allí es que se quitó. */
function sinConfirmar(uid,copia){const de=(()=>{try{return L().getItem(DE)}catch(e){return''}})()||uid,r=json(RESUMEN);if(r&&r.uid===de)return[];
 const q=(t,a,id)=>[t,a,id].join('|'),ya=new Set(P().leer().filter(o=>o.uid===de||o.uid==='').map(o=>o.t==='op'?q(o.fecha,o.tipo,o.id):q('cap',o.kind,o.id))),dias=Object.assign({},copia),ops=[];
 for(const k of claves()){const m=DIA.exec(k);if(m)dias[m[1]]=json(k)}
 for(const f in dias)for(const[l,tipo]of[['tps','tp'],['sls','sl']])(dias[f]&&Array.isArray(dias[f][l])?dias[f][l]:[]).forEach((x,i)=>{const e=P().entrada(x,i,tipo);if(e.id<2**52&&!ya.has(q(f,tipo,e.id)))ops.push({t:'op',uid:de,fecha:f,tipo,acc:'add',id:e.id,e,env:1})});
 const c=json(CAPITAL);for(const kind of['deposits','withdrawals'])(c&&Array.isArray(c[kind])?c[kind]:[]).forEach(x=>{const e=P().mov(x);if(x&&x.id!=null&&!e.id.startsWith('bb_')&&!ya.has(q('cap',kind,e.id)))ops.push({t:'mov',uid:de,kind,acc:'add',id:e.id,e,env:1})});
 return ops}
const enNube=(n,o)=>{const l=o.t==='op'?(n.dias[o.fecha]||{})[o.tipo==='tp'?'tps':'sls']:n.capital[o.kind];return(Array.isArray(l)?l:[]).some((x,i)=>P().firma(o.t==='op'?P().entrada(x,i,o.tipo):P().mov(x))===P().firma(o.e))};
/* todo lo de la cuenta, del servidor. mod = módulo de Firestore */
async function leerNube(mod,db,uid){const[s,c]=await Promise.all([(mod.getDocsFromServer||mod.getDocs)(mod.collection(db,'users',uid,'journals')),(mod.getDocFromServer||mod.getDoc)(mod.doc(db,'users',uid,'config','capital'))]);
 if([s,c].some(x=>x.metadata&&x.metadata.fromCache))throw new Error('sin red');const dias={};s.forEach(d=>{dias[d.id]=d.data()});return{dias,capital:c.exists()&&c.data()||{}}}

/* ── borrado local. El resumen, casi al final: es la prueba de que lo demás consta en la nube ── */
function limpiar(){const r=json(RESUMEN),cap=r&&r.mode!==undefined&&isFinite(r.capital)?(+r.capital).toFixed(2):null;
 for(const k of claves())if(DIA.test(k))quita(k);
 FIJAS.forEach(quita);
 for(const st of['sessionStorage','localStorage'])for(const k of CALC)try{const s=raiz[st],o=json(k,s);if(o&&typeof o==='object'&&(o.capDe||cap&&cap!=='0.00'&&o.capital===cap)){delete o.capital;delete o.capDe;s.setItem(k,JSON.stringify(o))}}catch(e){}
 quita(RESUMEN);quita(DE);if(raiz.EnVivo)raiz.EnVivo.limpia();else{quita('suite_vivo_v1');quita('suite_abiertas_v1')}quita('jornada_libro_v1');try{raiz.sessionStorage.removeItem('suite_vivo_paso_v1')}catch(e){}if(raiz.ResumenHoy)raiz.ResumenHoy.limpia();
 const s=registro();if(s&&!s.hecho){s.hecho=1;anota(s)}}
/* la app se cerró entre cerrar la sesión y borrar */
function rematar(){const r=registro();if(r&&!r.hecho&&!guardada())limpiar()}

/* ── todo el recorrido ──
   o.uid · o.vigente() ¿sigue abierta esa cuenta? · o.subir() sube lo pendiente (null: no hay nube) · o.leer() ver leerNube · o.copia días en memoria
   o.soltar() apunta en la nube que ya no hay clave de Bybit (opcional) · o.salir() cierra la sesión en Firebase (null: Firebase no está cargado) · o.olvida() vacía lo que la página tenga en memoria y a la vista
   Devuelve true si se cerró. */
let activo=null;
function cerrar(o){return activo||(activo=_cerrar(o).finally(()=>{activo=null}))}
async function _cerrar(o){const S=raiz.Suite,uid=o.uid,donde=S.enApp?'en este teléfono':'en este navegador';if(!uid)return false;
 const plu=n=>n===1?'1 cambio':n+' cambios',avisa=t=>S.toast(t,{ms:60000});let dicho='';
 const espera=t=>{dicho=t;avisa(t)},calla=()=>{const e=raiz.document.getElementById('toast');if(dicho&&e&&e.textContent===dicho)S.toast.quitar();dicho=''};
 let sueltos=sinConfirmar(uid,o.copia);
 if(sueltos.length){let n=null;
  if(enLinea()&&o.leer&&sueltos[0].uid===uid){espera('Comprobando tus datos antes de cerrar sesión…');n=await limite(o.leer(),12000).catch(()=>null);calla()}
  if(!o.vigente())return false;
  if(n)sueltos=sueltos.filter(x=>!enNube(n,x));
  if(sueltos.length&&!P().apuntar(sueltos)){S.toast('No se cerró la sesión: hay datos sin subir y no queda espacio '+donde+'.',{tipo:'error',ms:7000});return false}}
 let n=P().contar(uid);
 if(n&&enLinea()&&o.subir){espera('Subiendo '+plu(n)+' antes de cerrar sesión…');await limite(o.subir(),30000).catch(()=>{});calla();if(!o.vigente())return false}
 n=P().contar(uid);
 if(n){const uno=n===1,rev=P().porRevisar(uid).length;
  const por=rev===n?(uno?'Espera':'Esperan')+' que decidas en Jornada qué versión vale.':!enLinea()||!o.subir?'No hay conexión con la nube.':'La nube no lo'+(uno?'':'s')+' confirmó.';
  const si=await S.confirmar({titulo:plu(n)+' sin subir',peligro:false,ok:'Cerrar y conservar'+(uno?'lo':'los'),no:'Seguir con la sesión',
   texto:por+' Si cierras la sesión, '+(uno?'se queda guardado':'se quedan guardados')+' '+donde+' sin que nadie '+(uno?'lo':'los')+' vea, y '+(uno?'se sube':'se suben')+' cuando vuelvas a entrar con esta misma cuenta.'});
  if(!si||!o.vigente())return false}
 // la clave, lo último: si se arrepiente antes, no la ha perdido
 let borrada=false;
 if(raiz.BybitNativo){const t=setTimeout(()=>espera('Cerrando sesión…'),1500);let b;try{b=raiz.BybitSync?await raiz.BybitSync.alSalir(uid):raiz.localStorage.getItem('bybit_clave_v1:'+uid)?'error':true}finally{clearTimeout(t);calla()}
  if(!o.vigente()||b===false)return false;
  if(b==='calla'||b==='error'){S.toast(b==='calla'?'No se cerró la sesión: la app no contesta y no sé si la clave de Bybit se borró de este teléfono. Cierra la app del todo, ábrela y prueba otra vez.':'No se cerró la sesión: no se pudo borrar la clave de Bybit de este teléfono. Cierra la app y prueba otra vez.',{tipo:'error',ms:8000});return false}
  borrada=b==='borrada';
  // en la nube queda dicho que ya no hay clave, para que la web no espere novedades. Si no se puede, caduca solo
  if(borrada&&o.soltar&&enLinea()){await limite(Promise.resolve().then(o.soltar),6000).catch(()=>{});if(!o.vigente())return false}}
 await S.hoja.cerrarTodas();
 anota(Object.assign({uid,at:Date.now()},o.salir?{}:{pend:1}));
 if(o.salir)try{await o.salir()}catch(e){console.warn('cerrar sesión',e);quita(CLAVE);S.toast('No se pudo cerrar la sesión. Inténtalo otra vez.'+(borrada?' La clave de Bybit ya no está en este teléfono.':''),{tipo:'error',ms:5000});return false}
 else claves().filter(k=>k.indexOf(AUTH)===0).forEach(quita);
 limpiar();o.olvida();n=P().contar(uid);
 S.toast(n?'Sesión cerrada. '+plu(n)+(n===1?' queda':' quedan')+' sin subir hasta que vuelvas a entrar.':'Sesión cerrada',{ms:n?7000:3000});
 return true}

/* página recuperada de la memoria del navegador con otra sesión (o ninguna): se tapa y se carga de nuevo. uid() = la cuenta que tiene a la vista */
function vigila(uid){raiz.addEventListener('pageshow',e=>{if(e.persisted&&uid()!==guardada()){raiz.document.documentElement.style.visibility='hidden';raiz.location.reload()}})}

const C={CLAVE,AUTH,cerrar,limpiar,rematar,alEntrar,sinSesion,fue,guardada,registro,sinConfirmar,leerNube,vigila};
raiz.Cierre=C;if(typeof module!=='undefined'&&module.exports)module.exports=C;
rematar();
})(typeof window!=='undefined'?window:globalThis);
