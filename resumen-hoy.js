/* Trading Suite · el resultado de hoy. Una sola cuenta para la portada, Jornada y el widget «Hoy»: sale de suite_resumen_v1.
   Va después de suite.js y antes de cierre.js. Fuera de la app no hay window.AndroidWidget y no manda nada.

   suite_hoy_v1 = {uid, hasta, tope, falta, bybit}   lo que sabe esta cuenta de hasta cuándo está contada. No lleva importes.
     hasta: cuándo contestó Bybit en la última lectura guardada y sumada entera, en hora del teléfono
     tope:  la hora de Bybit del último cierre que esa lectura conocía. Los dos avanzan juntos o no avanzan
     falta: 1 si una posición se cerró y Bybit aún no da su resultado · bybit: 1 si la clave de este teléfono guarda en esta Jornada
   Al widget nunca se le dice nada de una posición abierta, ni para uso interno. */
(function(raiz){'use strict';
const RESUMEN='suite_resumen_v1',MEMORIA='suite_hoy_v1',S=()=>raiz.Suite,L=()=>raiz.localStorage;
/* Jornada sale al momento al venir de otra página de la app, y Hoy pone al día los días de este teléfono cuando sube algo. Va junto: con false, Jornada carga como en la 2.8.0 y Hoy no toca los días */
const AL_MOMENTO=true;
const json=k=>{try{return JSON.parse(L().getItem(k))}catch(e){return null}},num=x=>isFinite(x)?+x:0;
const claveDe=ms=>{const d=new Date(ms);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};

/* ── el resumen, solo si es de esta cuenta ── */
function leer(uid){const r=json(RESUMEN);if(!r||r.v!==1||!uid||r.uid!==uid)return null;
 const h=r.hoy||{},m=r.mes||{},dias={};for(const k in m.dias||{})if(/^\d\d$/.test(k)&&isFinite(m.dias[k]))dias[k]=+m.dias[k];
 return{at:num(r.at),mode:r.mode==='%'?'%':'$',capital:num(r.capital),duda:!!r.duda,hoy:{k:h.k,tp:num(h.tp),sl:num(h.sl),neto:num(h.neto),mov:h.mov===0?0:1},mes:{k:m.k,dias}}}
/* 1 si ese día entró o salió dinero a mano o de Bybit. Los ajustes automáticos (bb_aj_<fecha>) no son un movimiento */
const mov=(cap,k)=>['deposits','withdrawals'].some(q=>(cap&&Array.isArray(cap[q])?cap[q]:[]).some(m=>m&&m.date===k&&!String(m.id).startsWith('bb_aj_')))?1:0;
/* el día k, tal y como se enseña. pct: '' cuando la cuenta saldría falsa o no dice nada. Sin `mov` (lo escribió la 2.7.1) no se sabe: tampoco */
function dia(r,k){const F=S().fmt,es=r.hoy.k===k,h=es?r.hoy:{tp:0,sl:0,neto:0,mov:1},v=h.neto,base=r.capital-v;
 return{es,v,tp:h.tp,sl:h.sl,hay:h.tp+h.sl>0,modo:r.mode,cap:r.capital,pct:r.mode==='$'&&F.sg(v)&&base>0&&!h.mov?F.signo(v/base*100,'%'):''}}

/* 1: hay que rehacerlo con la nube · 2: además sabe más que los días de este teléfono, y lo que se anote se le suma encima */
function enDuda(uid,n){const r=json(RESUMEN);if(r&&uid&&r.uid===uid&&!r.duda)try{L().setItem(RESUMEN,JSON.stringify(Object.assign({},r,{duda:n})))}catch(e){}}

/* ── a qué hora se cerró cada una de Bybit ── jornada_libro_v1 = {v, uid, d:{fecha:{id: hora de cierre}}}, solo en la app: hoy y el día que esté abierto en Jornada.
   Es para que la lista salga con su hora y en su orden antes de que llegue el libro de la nube. No lleva importes y no se usa para nada más */
const LIBRO='jornada_libro_v1';
const libro=uid=>{const x=json(LIBRO);return x&&x.v===1&&uid&&x.uid===uid&&x.d?x.d:null};
/* dias: {fecha: el libro como está en la nube, o null}. quedan: los días que se guardan; si no se dice, los que había y hoy */
function ponLibro(uid,dias,quedan){if(!AL_MOMENTO||!raiz.BybitNativo||!uid)return;const de=Object.assign({},libro(uid)),d={};
 for(const f in dias){const o=(dias[f]||{}).ops||{};de[f]={};for(const i in o)if(o[i].h&&num(o[i].h.cierra)>0)de[f][i]=num(o[i].h.cierra)}
 for(const f of quedan||Object.keys(libro(uid)||{}).concat(claveDe(Date.now())))if(de[f])d[f]=de[f];try{L().setItem(LIBRO,JSON.stringify({v:1,uid,d}))}catch(e){}}
const quitaLibro=()=>{try{L().removeItem(LIBRO)}catch(e){}};

/* ── los días de este teléfono, al día ── Hoy acaba de guardar algo en la nube. docs = [[ruta, el documento entero como quedó, o null si se borró]].
   Reemplaza el día, el capital y las horas; nunca suma. Lo que falte por subir se pone encima, como hace Jornada. Solo si lo que hay aquí es de esta cuenta.
   Orden de quien llama: nube, días, resumen y al final quitar lo pendiente. Cortado en cualquier punto, o Jornada cuadra o sale con el velo. → true: puesto */
function alDia(uid,docs){const P=raiz.Pendientes,r=json(RESUMEN);if(!AL_MOMENTO||!raiz.BybitNativo||!P||!uid||!r||r.uid!==uid)return false;
 try{if(L().getItem('jornada_capital_de')!==uid)return false;const libros={};
  for(const[ruta,n]of docs){const[q,f]=ruta.split('/');
   if(q==='journals'){const d=P.mezclarDia(n,P.deFecha(uid,f),{optimista:true}).dia;if(n||d.tps.length||d.sls.length)L().setItem('trading_'+f,JSON.stringify({tps:d.tps,sls:d.sls}));else L().removeItem('trading_'+f)}
   else if(ruta==='config/capital'&&n){const m=P.mezclarCapital(n,P.movimientos(uid),{optimista:true}),i=Number(n.initialCapital??n.initial);
    L().setItem('trading_capital_config',JSON.stringify({initial:i>=0&&isFinite(i)?i:num((json('trading_capital_config')||{}).initial),withdrawals:m.withdrawals,deposits:m.deposits}));
    if(n.displayMode==='dollars'||n.displayMode==='percent')L().setItem('trading_display_pref',JSON.stringify({mode:n.displayMode}))}
   else if(q==='bybit'&&/^\d{4}-\d\d-\d\d$/.test(f))libros[f]=n}
  if(Object.keys(libros).length)ponLibro(uid,libros);return true}catch(e){return false}}

/* ── hasta cuándo está contado ── */
const memoria=uid=>{const m=json(MEMORIA);return m&&m.uid===uid?m:{uid}};
const apunta=(uid,o)=>{if(!uid)return;const m=memoria(uid),n=Object.assign({},m,o),t=JSON.stringify(n);if(t!==JSON.stringify(m))try{L().setItem(MEMORIA,t)}catch(e){}};
const puso=uid=>{try{return L().getItem('bybit_clave_v1:'+uid)==='1'}catch(e){return false}};
/* ¿la clave de este teléfono guarda en esta Jornada? */
const bybit=(uid,si)=>{apunta(uid,{bybit:si?1:0});avisa()};
/* Tras cada lectura de red buena. o = {hasta, tope, falta, entera}: `entera` es que todo lo que dijo quedó en la nube.
   Solo avanza con el resumen de hoy y sin dudas: si la app muere entre guardar y sumar, el widget dirá que hay un cierre sin sumar */
function contado(uid,o){const r=leer(uid),m=memoria(uid),n={falta:o.falta?1:0,bybit:1};
 if(o.entera&&!o.falta&&o.hasta>0&&o.tope>0&&r&&!r.duda&&r.hoy.k===claveDe(Date.now())){n.hasta=Math.max(num(m.hasta),Math.round(o.hasta));n.tope=o.tope}
 apunta(uid,n);avisa()}

/* ¿se cerró algo de lo que Bybit aún no da el resultado? Las provisionales no cuentan: ya están sumadas. Y nunca lo que solo diría que hay algo abierto */
function falta(inf){const hoy=claveDe(Date.now());return raiz.BybitSync.falta(inf).split(',').some(x=>x[0]==='-')||(inf.lec.retenidas||[]).some(p=>claveDe(p.cierre)===hoy)}
/* de una lectura de red a lo que pide `contado`. bien sale del reloj de bybit-sync.js, que sigue de una página a otra */
const reloj=()=>(performance.timeOrigin||0)+performance.now();
const lectura=(inf,r,entera)=>({hasta:r.bien>=0?Date.now()-(reloj()-r.bien):0,tope:inf.tope||0,falta:falta(inf),entera:!!entera});

/* ── el mes ── lo que comparten el calendario de Jornada y el del widget. fuerza: 1, 2 o 3, lo grande que es un día al lado del mayor del mes. verde: el neto de ese día es mayor que cero */
const fuerza=(v,mayor)=>{const q=mayor?Math.abs(v)/mayor:0;return q>=.66?3:q>=.33?2:1},verde=v=>v>0;
/* el del widget: {k, neto, signo, verdes, de, dias: {'23': [−3 a 3, lo que pone la casilla]}} */
function mes(r){if(!/^\d{4}-\d\d$/.test(r.mes.k||''))return;const F=S().fmt,l=Object.keys(r.mes.dias).sort(),n=l.reduce((s,k)=>s+r.mes.dias[k],0),mayor=Math.max(0,...l.map(k=>Math.abs(r.mes.dias[k]))),dias={};
 for(const k of l){const v=r.mes.dias[k];dias[k]=[v?(verde(v)?1:-1)*fuerza(v,mayor):0,F.corto(v)]}
 return{k:r.mes.k,...importe(n,r.mode),verdes:l.filter(k=>verde(r.mes.dias[k])).length,de:l.length,dias}}

/* ── al widget ── los importes viajan ya escritos: Java no suma ni da formato al dinero */
const importe=(v,modo)=>{const F=S().fmt,sg=F.sg(v),u=modo==='%'?'':'$';return{signo:sg==='+'?1:sg?-1:0,neto:[F.signo(v,modo),sg+u+F.corto(Math.abs(v)).replace('+','')+(u?'':'%')]}};
function paquete(uid){if(!uid)return{v:1,nada:'sesion'};const r=leer(uid);if(!r)return{v:1,nada:'jornada'};
 const F=S().fmt,d=dia(r,r.hoy.k),m=memoria(uid),corto=v=>F.corto(Math.abs(v)).replace('+',''),neg=r.capital<=-.005?'−':'';
 return{v:1,uid,k:r.hoy.k,...importe(d.v,r.mode),tp:d.tp,sl:d.sl,pct:d.pct,mes:mes(r),
  cap:[F.usd(r.capital),neg+'$'+F.num(Math.abs(r.capital),0),neg+'$'+corto(r.capital)],cero:F.signo(0,r.mode),hasta:num(m.hasta),tope:num(m.tope),falta:m.falta?1:0,bybit:(m.bybit===undefined?puso(uid):m.bybit)?1:0}}
let dicho='',entero='';
/* si solo cambió la hora, espera a que la app se oculte */
function avisa(ya){const w=raiz.AndroidWidget;if(!w||!S())return;let p;try{p=paquete(S().uid())}catch(e){return}
 const t=JSON.stringify(p),q=JSON.stringify(Object.assign({},p,{hasta:p.hasta?claveDe(p.hasta):0}));if(t===entero||!ya&&q===dicho)return;
 try{w.postMessage('dia:'+t);entero=t;dicho=q}catch(e){}}
/* salió de la cuenta */
function limpia(){try{L().removeItem(MEMORIA)}catch(e){}avisa()}

const R={AL_MOMENTO,enDuda,libro,ponLibro,quitaLibro,alDia,leer,dia,fuerza,verde,mov,contado,falta,lectura,bybit,avisa,limpia,claveDe,memoria,paquete};
raiz.ResumenHoy=R;if(typeof module!=='undefined'&&module.exports)module.exports=R;
if(raiz.document&&raiz.addEventListener){raiz.document.addEventListener('visibilitychange',()=>{if(raiz.document.hidden)avisa(true)});raiz.addEventListener('pagehide',()=>avisa(true));
 raiz.addEventListener('storage',e=>{if(e.key===RESUMEN||e.key===null)avisa()});avisa()}
})(typeof window!=='undefined'?window:globalThis);
