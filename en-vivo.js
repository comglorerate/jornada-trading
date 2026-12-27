/* Trading Suite · el trade abierto, en vivo. Solo dentro de la app, en la portada y en «Abiertas» de Jornada. Va después de bybit-sync.js y resumen-hoy.js.
   El precio llega del canal público de Bybit, sin clave. La posición la confirman las miradas de siempre (BybitSync.vigia): aquí no se pregunta nada más.
   Nada de esto entra en el neto, ni en la nube, ni en el widget. Sin BybitNativo no hace nada.

   suite_vivo_v1 = {alto, at}   el alto del bloque de la portada, en píxeles, para que no salte al abrir. Vale 24 h
   La edad de cada dato se cuenta con performance.now(), nunca con la hora del teléfono contra la de Bybit. */
(function(raiz){'use strict';
const MEMORIA='suite_vivo_v1',URL_='wss://stream.bybit.com/v5/public/linear',DIA=864e5,SALTOS=[1000,2000,4000,8000,15000,30000];
const PING=10000,MUDO=20000,VIVO=15000,NADA=25000,VIEJA=60000,MARCA=.0005,QUEDA=6e5;
const num=v=>Number(v)||0,c2=v=>{const r=Math.round((Math.abs(v)+1e-9)*100)/100;return r?Math.sign(v)*r:0};

/* ══════════ Las cuentas. Puras ══════════ */
/* p = {s: 1 long, -1 short · q tamaño · e entrada · R ya cobrado · f comisión · ap apalancamiento}; r = {u último, c mejor compra, v mejor venta} */
const deja=(p,x)=>c2(p.s*p.q*(x-p.e)+p.R-p.f*p.q*x),lejos=(x,u)=>Math.abs(x-u)/u*100;
function cuentas(p,r){const u=r.u,sal=(p.s>0?r.c:r.v)||u,aire=p.s*p.q*(u-p.e),sin=c2(aire),neto=deja(p,sal),R=c2(p.R);
 return{u,sin,neto,R,cuesta:c2(neto-sin-R),roi:p.ap>0&&p.e>0?aire/(p.e*p.q/p.ap)*100:null}}
/* la comisión de verdad: la última ejecución a mercado de esa moneda. El funding va en la misma lista y su tasa es otra cosa */
function comisiones(ejec){const m={};for(const e of ejec||[]){const f=num(e.feeRate);if(e.execType!=='Trade'||e.isMaker===true||e.isMaker==='true'||!(f>0&&f<=.0012))continue;const t=num(e.execTime),y=m[e.symbol];if(!y||t>=y.t)m[e.symbol]={t,f}}const r={};for(const k in m)r[k]=m[k].f;return r}
function comision(x,f){if(f>0)return f;const be=num(x.breakEvenPrice),q=num(x.size),e=num(x.avgPrice),s=x.side==='Sell'?-1:1;if(be>0&&q>0){const g=(s*(be-e)+num(x.curRealisedPnl)/q)/be;if(g>=.00054&&g<=.0012)return g}return.00055}
/* las salidas puestas en cada lado, de la posición y de las órdenes. todo: si cubre la posición entera */
function niveles(x,ordenes){const s=x.side==='Sell'?-1:1,q=num(x.size),n={sl:[],tp:[],persigue:num(x.trailingStop)>0},mete=(l,px,todo)=>{const y=l.find(z=>z.px===px);if(!y)l.push({px,todo});else if(!todo)y.todo=false};
 for(const o of ordenes||[]){if(o.symbol!==x.symbol||(o.side==='Sell')!==(s>0)||num(o.positionIdx)!==num(x.positionIdx))continue;const t=o.stopOrderType||'',px=num(o.triggerPrice);if(t==='TrailingStop'){n.persigue=true;continue}
  const l=/StopLoss$/.test(t)?n.sl:/TakeProfit$/.test(t)?n.tp:null;if(l&&px>0)mete(l,px,!/^Partial/.test(t)&&(!(num(o.qty)>0)||num(o.qty)>=q-1e-9)||/^Partial/.test(t)&&num(o.qty)>=q-1e-9)}
 for(const[l,c]of[[n.sl,x.stopLoss],[n.tp,x.takeProfit]]){const px=num(c);if(px>0&&!l.some(z=>z.px===px))l.push({px,todo:x.tpslMode!=='Partial'})}
 return n}
/* el que se enseña: el más cercano sin cruzar. solo: es uno y cubre todo, así que se puede decir cuánto dejaría */
function cual(l,s,u,stop){if(!l.length)return null;const falta=z=>(stop?1:-1)*s*(u-z.px),v=l.slice().sort((a,b)=>u?(falta(a)>0?falta(a):1e18-falta(a))-(falta(b)>0?falta(b):1e18-falta(b)):a.px-b.px);return{px:v[0].px,n:l.length,solo:l.length===1&&l[0].todo,pasado:u>0&&falta(v[0])<=0}}
/* qué niveles están cruzados. El precio de activación del que persigue no está en ninguna lista: no se vigila */
function cruzados(p,u){const r=[];if(!(u>0))return r;for(const z of p.n.sl)if(p.s*(u-z.px)<=0)r.push({k:'sl'+z.px,que:'el stop'});for(const z of p.n.tp)if(p.s*(u-z.px)>=0)r.push({k:'tp'+z.px,que:p.n.tp.length>1||!z.todo?'un target':'el target'});if(p.liq>0&&p.s*(u-p.liq)<=0)r.unshift({k:'liq',que:'la liquidación'});return r}
const decDe=t=>{const m=/^\d*\.?(\d*?)0*$/.exec(String(t??''));return m?Math.min(8,m[1].length):0};
/* de una lectura a lo que hace falta aquí. Tamaño, entrada y cobrado salen siempre de la misma */
function posiciones(inf){const l=[];for(const x of inf.posiciones||[]){if(!(num(x.size)>0)||!/USDT$/.test(x.symbol||'')||/-/.test(x.symbol))continue;const largo=x.side!=='Sell',lado=largo?'LONG':'SHORT',op=(inf.lec&&inf.lec.ops||[]).find(q=>q.estado==='abierta'&&q.simbolo===x.symbol&&q.lado===lado),hay=x.curRealisedPnl!==undefined&&x.curRealisedPnl!=='';
  l.push({k:x.symbol+'|'+lado,sym:x.symbol,s:largo?1:-1,q:num(x.size),e:num(x.avgPrice),R:hay?num(x.curRealisedPnl):op?num(op.netoBilletera):0,ap:num(x.leverage),f:comision(x,(inf.comision||{})[x.symbol]),liq:num(x.liqPrice),marca:num(x.markPrice),n:niveles(x,inf.ordenes),
   abre:op&&op.apertura||num(x.openTime),ciclo:num(x.openTime),salidas:op&&op.partes?op.partes.length:0,dec:Math.max(decDe(x.stopLoss),decDe(x.takeProfit),...(inf.ordenes||[]).filter(o=>o.symbol===x.symbol).map(o=>decDe(o.triggerPrice)))})}
 return l.sort((a,b)=>b.abre-a.abre||(a.k<b.k?-1:1))}
/* ── en qué está, para todas. Manda el primero que se cumple ──
   o = {ahora, red, desde: cuándo se abrió o se volvió, canal: el último precio o pong (-1 ninguno), mirada: cuándo contestó Bybit la última buena (-1), esta: ya hubo una desde que se abrió, viva: llega el precio} */
function estado(o){const canal=o.canal>=0&&o.ahora-o.canal<VIVO,algo=Math.max(o.desde,o.mirada);
 if(!o.red||!canal&&o.ahora-algo>NADA)return'sinred';
 if(!o.esta&&o.ahora-o.desde<=NADA)return'busca';
 if(o.mirada<0||o.ahora-o.mirada>VIEJA)return'vieja';
 return o.viva&&canal?'vivo':'lento'}
const COLOR={vivo:1,lento:1};

/* ══════════ El canal ══════════ */
function canal(alPrecio){let ws=null,n=0,con=0,fallos=0,tR=0,tP=0,tM=0,temas=new Set(),llega=-1;const P={},pedido={},malos=new Set(),reloj=()=>performance.now();
 const manda=o=>{try{if(ws&&ws.readyState===1)ws.send(JSON.stringify(o))}catch(e){}},pide=s=>{pedido[s]=reloj();manda({req_id:s,op:'subscribe',args:['tickers.'+s]})};
 const suelta=()=>{clearTimeout(tR);clearInterval(tP);clearTimeout(tM);tR=0;const w=ws;ws=null;con=0;if(w){w.onopen=w.onmessage=w.onclose=w.onerror=null;try{w.close()}catch(e){}}};
 const vigila=()=>{clearTimeout(tM);tM=setTimeout(cae,MUDO)};
 function cae(){suelta();if(!temas.size)return;tR=setTimeout(abre,SALTOS[Math.min(fallos++,SALTOS.length-1)])}
 function abre(){suelta();if(!temas.size)return;let w;try{w=ws=new raiz.WebSocket(URL_)}catch(e){return cae()}const yo=++n;vigila();
  w.onopen=()=>{con=yo;malos.clear();temas.forEach(pide);tP=setInterval(()=>manda({op:'ping'}),PING)};w.onclose=cae;w.onerror=()=>{};
  w.onmessage=ev=>{let m;try{m=JSON.parse(ev.data)}catch(e){return}vigila();
   if(m.op==='ping'||m.op==='pong'||m.ret_msg==='pong'){llega=reloj();fallos=0;return}
   if(m.op==='subscribe'){if(m.success===false&&m.req_id)malos.add(m.req_id);return}
   const s=(m.topic||'').startsWith('tickers.')?m.topic.slice(8):'',d=m.data;if(!s||!d||!temas.has(s))return;
   const y=P[s];if(m.type==='snapshot')P[s]={con:yo};else if(!y||y.con!==yo)return;   // un cambio suelto, sin su foto en esta conexión, no dice nada
   const p=P[s];for(const[a,b]of[['u','lastPrice'],['c','bid1Price'],['v','ask1Price'],['m','markPrice']])if(d[b]!==undefined&&num(d[b])>0){p[a]=num(d[b]);if(a!=='m')p.dec=Math.max(p.dec||0,decDe(d[b]))}
   llega=p.at=reloj();p.hora=Date.now();fallos=0;if(p.u>0)alPrecio(s,p)}}
 return{temas(l){const q=new Set(l);if(q.size===temas.size&&[...q].every(x=>temas.has(x)))return;const va=[...q].filter(x=>!temas.has(x)),fuera=[...temas].filter(x=>!q.has(x));temas=q;if(!q.size)return suelta();if(!ws&&!tR)return abre();if(con){va.forEach(pide);fuera.forEach(x=>manda({op:'unsubscribe',args:['tickers.'+x]}))}for(const x of fuera)delete P[x]},
  /* al volver a la app o a la red, sin esperar. f: canal nuevo aunque parezca abierto, porque la red cambió */
  ya(f){fallos=0;if(temas.size&&(f||!con&&!(ws&&ws.readyState===0)))abre()},
  cierra(){temas=new Set();suelta();fallos=0;llega=-1;for(const k in P)delete P[k]},
  /* pedir el tema otra vez: hasta que llegue su foto no vale */
  otra(s){if(P[s])P[s].con=-1;manda({op:'unsubscribe',args:['tickers.'+s]});pide(s)},
  /* conectado y sin su foto desde hace rato: se vuelve a pedir */
  falta(s){if(con&&!malos.has(s)&&reloj()-(pedido[s]||0)>PING)this.otra(s)},
  precio:s=>P[s],viva:s=>!!con&&!!P[s]&&P[s].con===con&&P[s].u>0,llega:()=>llega,malos}}

/* ══════════ Lo que se sabe, y cuándo se supo ══════════ */
const reloj=()=>performance.now(),hora=ms=>{const d=new Date(ms);return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')};
let O=null,C=null,pos=[],cerradas=[],desde=0,bien=-1,bienHora=0,esta=false,sabe=false,frio=true,fuera=null,ult={},dec={},visto={},fijado=0,toques=[],pedidas=[],bloque='',alto=0,tT=0,serie=0;
const dentro=()=>!!(raiz.BybitNativo&&O),enRed=()=>!raiz.navigator||raiz.navigator.onLine!==false,oculta=()=>!!raiz.document&&raiz.document.hidden;
const memo=()=>{try{const m=JSON.parse(raiz.localStorage.getItem(MEMORIA));return m&&m.alto>0&&m.alto<2000&&Math.abs(Date.now()-m.at)<DIA?m:null}catch(e){return null}},borra=()=>{try{raiz.localStorage.removeItem(MEMORIA)}catch(e){}};
const canalVivo=()=>C.llega()>=0&&reloj()-C.llega()<VIVO,viva=s=>canalVivo()&&C.viva(s);
/* mas: una mirada antes de su hora. Como mucho 2 por minuto y 90 por hora, entre todos los niveles */
function mas(){const t=reloj();toques=toques.filter(x=>t-x<36e5);if(toques.length>=90||toques.filter(x=>t-x<6e4).length>=2)return;toques.push(t);if(O&&!oculta())O.pide()}
/* us: los precios de ahora, el último y el de marca. Está cruzado si lo cruza cualquiera de los dos */
function toca(p,us){const hay=us.flatMap(u=>cruzados(p,u)),t=reloj();for(const k of[...p.sigue])if(!hay.some(z=>z.k===k))p.sigue.delete(k);
 const z=hay.find(z=>!p.sigue.has(z.k)&&!(p.toca&&p.toca.k===z.k));if(!z||p.toca)return false;p.toca={k:z.k,que:z.que,at:t,miradas:0};const clave=p.k+z.k;if(!(t-(p.pedido[clave]??-1e9)<6e4)){p.pedido[clave]=t;mas();pedidas.push(setTimeout(mas,6000))}return true}
function alPrecio(s,p){ult[s]={u:p.u,c:p.c||0,v:p.v||0,at:p.at,hora:p.hora};dec[s]=Math.max(dec[s]||0,p.dec||0);let ya=false;for(const x of pos)if(x.sym===s&&!frio&&toca(x,[p.u,p.m]))ya=true;llegoPrecio=true;if(ya)pinta(true)}
let llegoPrecio=false;

/* Una lectura de red que salió bien. bien: cuándo contestó Bybit, en performance.now() (-1: no se sabe). frenada: devolvió lo guardado, y su precio de marca puede ser de hace rato */
function mirada(inf,o){if(!dentro()||!inf||!(o.bien>=0)||oculta())return;const nuevo=o.bien>bien;esta=true;if(!nuevo){temas();return pinta(true)}
 const antes=bien;bien=o.bien;bienHora=Date.now()-(reloj()-o.bien);sabe=true;const vieja=frio;frio=false;const l=posiciones(inf),de=new Map(pos.map(p=>[p.k,p])),hechos=(k)=>(inf.hechos||[]).filter(h=>h.simbolo+'|'+h.lado===k);
 for(const p of pos){const n=l.find(x=>x.k===p.k);if(n&&!(n.ciclo>0&&p.ciclo>0&&n.ciclo!==p.ciclo))continue;cerradas.push({...p,cierre:true,at:reloj(),n0:++serie,res:null});if(n)de.delete(p.k)}
 for(const n of l){const p=de.get(n.k);n.sigue=p?p.sigue:new Set();n.toca=p?p.toca:null;n.pedido=p?p.pedido:{};n.antes=p?p.antes:new Set(hechos(n.k).map(h=>h.clave));
  if(n.toca){const sigue=n.toca.k==='liq'?n.liq>0:[...n.n.sl.map(z=>'sl'+z.px),...n.n.tp.map(z=>'tp'+z.px)].includes(n.toca.k);if(!sigue)n.toca=null;else if(o.bien>n.toca.at&&++n.toca.miradas>=2){n.sigue.add(n.toca.k);n.toca=null}}
  dec[n.sym]=Math.max(dec[n.sym]||0,n.dec)}
 /* si reaparece la misma, no se había cerrado */
 cerradas=cerradas.filter(c=>c.res||!l.some(n=>n.k===c.k&&n.ciclo===c.ciclo&&n.abre===c.abre));pos=l;
 for(const s of new Set(l.map(p=>p.sym))){const m=l.find(p=>p.sym===s).marca,y=C.precio(s);
  if(!o.frenada&&m>0){if(viva(s)&&y.at<antes&&antes>=0&&Math.abs(m-(y.m||y.u))/m>MARCA)C.otra(s);   // no llega nada suyo y Bybit ya va por otro precio
   else if(!viva(s))C.falta(s);
   if(!viva(s)){ult[s]={u:m,c:0,v:0,at:o.bien,hora:bienHora};if(!dec[s])dec[s]=decDe(m)}for(const p of l)if(p.sym===s)toca(p,viva(s)?[y.u,y.m,m]:[m])}
  else if(!ult[s])ult[s]=null}
 if(vieja)fijado=0;if(!l.length&&!cerradas.length)borra();temas();fija(true);pinta(true)}
/* las que se cerraron y aún no tienen resultado, con el que ya se ve en la lectura. La página dice después si quedó guardado */
/* el suyo es el primer cierre después de abrirse; si no se sabe cuándo se abrió, uno que no estuviera ya. La más nueva elige antes, y un cierre no vale para dos */
function porResolver(inf){const dados=new Set(cerradas.filter(p=>p.res).map(p=>p.res.clave)),r=[];for(const p of cerradas.filter(p=>!p.res).sort((a,b)=>Math.max(b.abre,b.ciclo)-Math.max(a.abre,a.ciclo))){const t=Math.max(p.abre,p.ciclo),h=(inf.hechos||[]).filter(h=>h.simbolo+'|'+h.lado===p.k&&(t?h.cierra>t:!p.antes.has(h.clave))&&!dados.has(h.clave)).sort((a,b)=>a.cierra-b.cierra)[0];if(h){dados.add(h.clave);r.push({id:p.n0,h})}}return r}
/* como: 'hoy' · 'revisar' · 'otro' */
function resuelve(id,h,como){const p=cerradas.find(x=>x.n0===id);if(!p||p.res)return;p.hora=Date.now();p.res={clave:h.clave,neto:h.neto,cierra:h.cierra,salida:h.salida,como};p.at=reloj();pinta(true)}

/* ── cuándo se abre el canal ── */
function temas(){if(!dentro())return;C.temas(!oculta()&&O.uid()&&O.ve()?[...new Set(pos.map(p=>p.sym))]:[])}
const de=()=>estado({ahora:reloj(),red:enRed(),desde,canal:C.llega(),mirada:frio?-1:bien,esta,viva:pos.some(p=>viva(p.sym))});
/* el de una sola: el toque va por delante de todo menos de no tener red */
const estadoDe=(p,g)=>g==='sinred'?g:p.toca?'toca':g==='busca'||g==='vieja'?g:viva(p.sym)?'vivo':'lento';
function textoDe(e,p){const h=(t,ms)=>ms>0?t+' desde las '+hora(ms):t;return e==='vivo'?'En vivo':e==='lento'?'Precio cada 15 s':e==='busca'?'Comprobando…':e==='toca'?`Tocó ${p.toca.que}. Comprobando…`:e==='vieja'?h('Sin comprobar',bienHora):h('Sin conexión',sabe?Math.max(0,...pos.map(q=>ult[q.sym]?ult[q.sym].hora:0)):0)}
const PUNTO={vivo:'vivo',lento:'lento',busca:'busca',toca:'busca',vieja:'busca',sinred:'parado'};
/* como mucho un cambio de precio por segundo: lo que se enseña se fija aquí */
let firma='';
function fija(ya){const t=reloj(),q=pos.map(p=>viva(p.sym)?1:0).join('');if(!ya&&q===firma&&t-fijado<990)return false;firma=q;fijado=t;visto={...ult};return true}

/* ══════════ Lo que se ve ══════════ */
const F=()=>raiz.Suite.fmt,esc=t=>raiz.Suite.esc(t),px=(p,x)=>x>0?x.toLocaleString('en-US',{minimumFractionDigits:dec[p.sym]||0,maximumFractionDigits:dec[p.sym]||0}):'—',pc=(v,d=2)=>Math.abs(v).toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d})+'%';
const act=s=>{try{return raiz.BybitJornada.activo(s)}catch(e){return s.replace(/USDT$/,'')}},lado=p=>(p.s>0?'Long':'Short')+(p.ap>0?' '+F().precio(p.ap)+'x':''),pt=(e,t,x='')=>`<span class="pt" data-e="${e}" role="status"><i></i><span>${t}${x}</span></span>`;
/* el triángulo tiene siempre su hueco: al pasar por cero no se mueve nada */
const pnl=v=>{if(v===null)return'<span class="pnl"><svg class="tri" viewBox="0 0 10 10"></svg><span>—</span></span>';const g=F().sg(v);return`<span class="pnl ${g==='+'?'up':g?'down':''}"><svg class="tri" viewBox="0 0 10 10">${g?`<path d="${g==='+'?'M5 1l4.6 8H.4z':'M5 9L.4 1h9.2z'}"/>`:''}</svg><span>${F().signo(v)}</span></span>`};
const grande=v=>pnl(v).replace('class="pnl','class="num');
const precioDe=p=>frio?null:visto[p.sym]||(visto[p.sym]=ult[p.sym])||null;
function pista(p,u,fina){const a=cual(p.n.sl,p.s,u,true),b=cual(p.n.tp,p.s,u,false);if(p.n.persigue||!a||!b||a.px===b.px)return'';const d=x=>Math.min(100,Math.max(0,(x-a.px)/(b.px-a.px)*100)),e=d(p.e),h=u?d(u):e;
 return`<div class="pista${fina?' fina':''}" aria-hidden="true"><div class="via"></div><div class="va ${h>=e?'g':'p'}" style="left:${Math.min(h,e).toFixed(2)}%;width:${Math.abs(h-e).toFixed(2)}%"></div><div class="en" style="left:${e.toFixed(2)}%"></div>${u?`<div class="ah" style="left:${h.toFixed(2)}%"></div>`:''}</div>`}
const pe=(p,u)=>`<div class="pe"><span class="p"><i></i>Precio <b>${px(p,u)}</b></span><span><i></i>Entrada <b>${px(p,p.e)}</b></span></div>`;
function nivel(p,u,stop){const l=stop?p.n.sl:p.n.tp,z=cual(l,p.s,u,stop),n=stop?'Stop':'Target';if(!z)return null;const k=(stop?'sl':'tp')+z.px;
 return[`${n} ${px(p,z.px)}`,!u?'—':z.pasado?p.sigue.has(k)?'pasado, sigue abierta':'tocado':`faltan ${pc(lejos(z.px,u))}, ${z.solo?F().signo(deja(p,z.px)):z.n>1?'1 de '+z.n:'de una parte'}`]}
function extremos(p,u,detalle){const a=nivel(p,u,true),b=nivel(p,u,false),c=([x,y])=>`<b>${x}</b><small>${y}</small>`,q=u?lejos(p.liq,u):0,liq=p.liq>0?`Liquidación ${px(p,p.liq)}${u?`, faltan ${pc(q,q<10?2:0)}`:''}`:'';
 return`<div class="ext"><div>${p.n.persigue?c(['Stop que persigue al precio','Lo mueve Bybit'])+(detalle&&a?`<small>${a[0].replace('Stop','Stop fijo')}, ${a[1]}</small>`:''):a?c(a):c(['Sin stop',liq])}</div><div>${b?c(b):c(['Sin target',''])}</div></div>`}
const pie=t=>`<div class="pie">${t}</div>`,NADA_AUN='Nada de esto está aún en el neto de hoy.',cab=(a,b,c)=>`<div class="cab"><b>${esc(a)}</b><span class="la">${b}</span>${c}</div>`;
const caja=(clase,h)=>`<a class="vivo${clase}" href="jornada/index.html#hoy" data-abrir${alto&&/cerrada|frio/.test(clase)?` style="min-height:${alto}px"`:''}>${h}</a>`;
function una(p,g){const e=estadoDe(p,g),r=precioDe(p),k=r?cuentas(p,r):{sin:null,neto:null},u=r?r.u:0,q=!COLOR[e];
 return caja(q?' quieto':'',cab(act(p.sym),lado(p),pt(PUNTO[e],textoDe(e,p)))+`<div class="dos"><div><div class="lab">Sin cerrar</div>${grande(k.sin)}</div><dl class="side">${p.salidas?`<div><dt>Ya cobrado de esta</dt><dd>${F().signo(c2(p.R))}</dd></div>`:''}<div><dt>Si cierras ahora${p.salidas?', en total':''}</dt><dd>${pnl(k.neto)}</dd></div></dl></div>${pe(p,u)}${pista(p,u)||'<div class="hueco"></div>'}${extremos(p,u)}${pie(NADA_AUN)}`)}
/* se guarda el sitio de una posición, sin ninguna cifra. Con el alto de la última vez: sin barra o sin pie si no los tenía */
const vacia=g=>caja(' quieto frio',cab('Tu posición','',pt(PUNTO[g],textoDe(g)))+`<div class="dos"><div><div class="lab">Sin cerrar</div>${grande(null)}</div><dl class="side"><div><dt>Si cierras ahora</dt><dd>—</dd></div></dl></div><div class="pe"><span class="p"><i></i>Precio <b>—</b></span><span><i></i>Entrada <b>—</b></span></div>${alto&&alto<230?'<div class="hueco"></div>':'<div class="pista"><div class="via"></div></div>'}<div class="ext"><div><b>Stop</b><small>—</small></div><div><b>Target</b><small>—</small></div></div>${alto&&alto<210?'':pie(NADA_AUN)}`);
const FINAL={hoy:'Ya está en el neto de hoy. Toca para verla en Jornada.',revisar:'Está por revisar en Jornada.',otro:'Ya está en Jornada, en el día en que se cerró.'};
const fin=p=>!p.res?caja(' cerrada',cab(act(p.sym),lado(p),pt('busca','Cerrada'))+'<div class="lab busco">Buscando el resultado en Bybit para sumarlo al neto de hoy.</div>')
 :caja(' cerrada',cab(act(p.sym),lado(p),pt('lento','Cerrada a las '+hora(p.res.cierra)))+`<div class="lab">Resultado</div>${grande(p.res.neto)}<div class="pe"><span><i></i>Salida <b>${px(p,p.res.salida)}</b></span><span><i></i>Entrada <b>${px(p,p.e)}</b></span></div>${pie(FINAL[p.res.como==='hoy'&&new Date(p.res.cierra).toDateString()!==new Date().toDateString()?'otro':p.res.como])}`);
const cerca=(p,u)=>{const z=cual(p.n.sl,p.s,u,true);return p.n.persigue?'el stop persigue':z?u&&!z.pasado?`stop a ${pc(lejos(z.px,u))}`:'stop pasado':'sin stop'};
function varias(l,g){const ab=l.filter(p=>!p.cierre).length,todas=!pos.some(p=>viva(p.sym)),mal=!COLOR[g];let tot=0,falta=false;
 for(const p of l){if(p.cierre){if(!p.res)falta=true;continue}const r=precioDe(p);if(!r)falta=true;else tot+=cuentas(p,r).sin}
 const filas=l.slice(0,3).map(p=>{if(p.cierre)return`<div class="fv quieto"><b class="s">${esc(act(p.sym))}</b><span>${p.res?'Cerrada a las '+hora(p.res.cierra):'Cerrada. Buscando el resultado…'}</span>${pnl(p.res?p.res.neto:null)}</div>${pista(p,0,true)?'<div class="hueco fina"></div>':''}`;
  const e=estadoDe(p,g),r=precioDe(p),u=r?r.u:0,q=e==='toca';return`<div class="fv${q?' quieto':''}"><b class="s">${esc(act(p.sym))}</b><span>${q?textoDe(e,p):e==='lento'&&!todas?'Precio cada 15 s':!u?'sin precio':`${lado(p)}, ${cerca(p,u)}`}</span>${pnl(r?cuentas(p,r).sin:null)}</div><div class="${q?'quieto':''}">${pista(p,u,true)}</div>`}).join(''),mas_=l.length-3;
 return caja(!ab?' cerrada':mal?' quieto':'',(ab?cab('Abiertas',String(ab),pt(PUNTO[g],textoDe(g))):cab('Cerradas',String(l.length),''))+filas+(mas_>0?`<div class="fv mas"><span>${mas_} más, en Jornada</span></div>`:'')+(ab?`<div class="fv tot"><span>Sin cerrar, en total</span><span></span>${pnl(falta?null:tot)}</div>`:'')+pie(!ab?'Toca para verlas en Jornada.':ab<l.length?'Lo que sigue abierto aún no está en el neto de hoy.':NADA_AUN))}
function portada(){if(!O.hay())return'';const g=de();cerradas=cerradas.filter(p=>!p.res||reloj()-p.at<QUEDA&&Math.abs(Date.now()-p.hora)<QUEDA);
 if(frio)return sabe?pos.length?vacia(g):'':memo()?vacia(g):'';
 const l=[...pos,...cerradas].sort((a,b)=>b.abre-a.abre||(a.k<b.k?-1:1));return!l.length?'':l.length>1?varias(l,g):l[0].cierre?fin(l[0]):una(l[0],g)}

/* ── «Abiertas», en Jornada ── nube: las que dejó la última vez en la nube, para no empezar en blanco. Sin cifras hasta la primera mirada */
const deNube=x=>{dec[x.simbolo]=Math.max(dec[x.simbolo]||0,decDe(x.sl),...(x.tps||[]).map(decDe),decDe(x.marca));return{k:x.simbolo+'|'+x.lado,sym:x.simbolo,s:x.lado==='SHORT'?-1:1,q:x.cant,e:x.entrada,R:x.real||0,ap:x.apal,f:.00055,liq:x.liq||0,n:{sl:x.sl>0?[{px:x.sl,todo:true}]:[],tp:(x.tps||[]).map(q=>({px:q,todo:x.tps.length===1})),persigue:false},abre:x.abre||0,salidas:x.salidas||0,sigue:new Set(),toca:null}};
function jornada(nube,o){if(!dentro())return null;const g=de(),sin=frio||!sabe,l=sin?(nube||[]).map(deNube):[...pos,...cerradas.filter(p=>!p.res)].sort((a,b)=>b.abre-a.abre||(a.k<b.k?-1:1));if(!l.length)return'';
 const v=l.filter(p=>!p.cierre),solo=l.length===1&&v[0],e0=solo?sin?g:estadoDe(solo,g):g,todas=!pos.some(p=>viva(p.sym)),S=raiz.Suite;
 return`<div class="grp"><h2>${S.ic('clock')}<span>Abiertas</span><small>${v.length}</small></h2><span class="edad">${solo&&e0==='toca'?pt('vivo'===g?'vivo':PUNTO[g],textoDe(g),COLOR[g]?', no cuentan en el neto':''):pt(PUNTO[e0],textoDe(e0,solo),COLOR[e0]?', no cuentan en el neto':'')}</span></div><ul>${l.map(p=>{const k=esc(p.k),on=o.abierta===p.k&&!p.cierre,r=sin||p.cierre?null:precioDe(p),u=r?r.u:0,c=r?cuentas(p,r):null,e=p.cierre?'cerrada':sin?g:estadoDe(p,g),q=!COLOR[e],a=esc(act(p.sym)),d=(x,y)=>`<div><dt>${x}</dt><dd>${y}</dd></div>`,sm=(x,y,z,s='')=>`<div class="${s}"><dt>${x}${z?`<small>${z}</small>`:''}</dt><dd>${y}</dd></div>`,s$=x=>c?F().signo(x):'—';
  const abajo=p.cierre?'Cerrada. Buscando el resultado…':e==='toca'?textoDe(e,p):e==='lento'&&!todas&&!solo?'Precio cada 15 s':p.n.persigue?'Stop que persigue al precio':u?cerca(p,u).replace(/^s/,'S'):p.n.sl.length?'Stop '+px(p,p.n.sl[0].px):'Sin stop';
  return`<li class="tr dos viva${on?' open':''}${q?' quieto':''}"><button type="button" data-k="ab${k}" data-bybit="ab:${k}" aria-expanded="${on}"><span class="sym">${a}</span><span class="meta">${lado(p)} a ${px(p,p.e)}<small>${abajo}</small></span><span class="amt">${pnl(c?c.sin:null)}</span>${S.ic('dn','cv')}</button>${on?`<div class="det">${pe(p,u)}${pista(p,u)||'<div class="hueco"></div>'}${extremos(p,u,true)}<dl class="cta">${sm('Sin cerrar',s$(c&&c.sin))}${sm('Ya cobrado de esta',s$(c&&c.R),p.salidas?'con lo que ya cerraste':'comisiones')}${sm('Lo que cuesta cerrar',s$(c&&c.cuesta),'aprox.')}${sm('Si cierras ahora'+(p.salidas?', en total':''),pnl(c?c.neto:null),'','sum')}</dl><dl class="kv">${d('Tamaño',F().precio(p.q)+' '+a)}${d('Liquidación',p.liq>0?px(p,p.liq):'Sin dato')}${d('ROI',c&&c.roi!==null?F().signo(c.roi,'%'):'—')}</dl><p class="when">${o.abrio(p.abre)}${p.salidas?'Ya cerraste una parte. ':''}Entrará en el día en que se cierre del todo.</p></div>`:''}</li>`}).join('')}</ul>`}

/* cambia solo lo que es distinto: ni la caja se rehace ni se pierde el foco */
function iguala(a,b){for(const t of[...a.attributes])if(!b.hasAttribute(t.name))a.removeAttribute(t.name);for(const t of[...b.attributes])if(a.getAttribute(t.name)!==t.value)a.setAttribute(t.name,t.value);morfa(a,b)}
function morfa(a,b){const x=[...a.childNodes],y=[...b.childNodes];y.forEach((n,i)=>{const o=x[i];if(!o)a.appendChild(n);else if(o.nodeType!==n.nodeType||o.nodeName!==n.nodeName)a.replaceChild(n,o);else if(n.nodeType===3){if(o.data!==n.data)o.data=n.data}else iguala(o,n)});x.slice(y.length).forEach(n=>n.remove())}
function pon(e,h){if(!e||e.__v===h)return false;e.__v=h;const t=raiz.document.createElement('template');t.innerHTML=h;morfa(e,t.content);return true}
function pinta(){if(!dentro()||oculta())return;fija();if(O.pinta)O.pinta();else{const e=raiz.document.getElementById(O.caja);if(!e)return;let h='';try{h=portada()}catch(x){console.warn('vivo',x)}pon(e,h);
  const v=e.querySelector('.vivo:not(.frio):not(.cerrada)');if(v){const a=Math.round(v.getBoundingClientRect().height*100)/100,m=memo();if(a>0){alto=a;if(!m||m.alto!==a||Date.now()-m.at>36e5)try{raiz.localStorage.setItem(MEMORIA,JSON.stringify({alto:a,at:Date.now()}))}catch(x){}}}}
 if(llegoPrecio&&de()==='vivo'){llegoPrecio=false;const q=raiz.document.querySelector('.pt[data-e=vivo]');if(q){q.classList.remove('late');void q.offsetWidth;q.classList.add('late')}}}
const late=()=>{temas();pinta()};
function vuelve(){if(!fuera&&tT)return;const f=fuera;fuera=null;desde=reloj();esta=false;if(!f||reloj()-f.t>VIEJA||Date.now()-f.h>VIEJA||Date.now()<f.h)frio=true;clearInterval(tT);tT=setInterval(late,1000);temas();C.ya();pinta()}
function seVa(){if(!fuera)fuera={t:reloj(),h:Date.now()};clearInterval(tT);tT=0;pedidas.forEach(clearTimeout);pedidas=[];if(C)C.cierra()}
/* o = {caja: el id del bloque, o pinta(): quien pinta es la página · uid(): la cuenta con clave en este teléfono · hay(): ¿se enseña la línea de Bybit? · ve(): ¿está en pantalla? · pide(): mirar ya} */
function monta(o){if(!raiz.BybitNativo||O)return;O=o;C=canal(alPrecio);const m=memo();alto=m?m.alto:0;desde=reloj();const d=raiz.document;
 d.addEventListener('visibilitychange',()=>d.hidden?seVa():vuelve());raiz.addEventListener('pagehide',seVa);raiz.addEventListener('pageshow',e=>{if(e.persisted)vuelve()});
 raiz.addEventListener('offline',()=>pinta());raiz.addEventListener('online',()=>{C.ya(true);pinta()});
 if(o.caja)d.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#'+o.caja))cerradas=cerradas.filter(p=>!p.res)},true);
 if(!d.hidden){tT=setInterval(late,1000);pinta()}}
/* salió de la cuenta */
function olvida(){pos=[];cerradas=[];bien=-1;bienHora=0;esta=sabe=false;frio=true;ult={};visto={};dec={};desde=reloj();if(C)C.cierra();if(dentro())pinta()}
function limpia(){borra();alto=0;olvida()}

const E={cuentas,deja,comision,comisiones,niveles,cual,cruzados,posiciones,estado,canal,decDe,mirada,porResolver,resuelve,monta,jornada,pinta,pon,olvida,limpia,temas,_ver:()=>({pos,cerradas,bien,esta,frio,toques:toques.length,estado:O?de():''})};
raiz.EnVivo=E;if(typeof module!=='undefined'&&module.exports)module.exports=E;
})(typeof window!=='undefined'?window:globalThis);
