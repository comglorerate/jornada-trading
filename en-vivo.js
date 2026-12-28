/* Trading Suite · el trade abierto, en vivo. Solo dentro de la app, en la portada y en «Abiertas» de Jornada. Va después de bybit-sync.js y resumen-hoy.js.
   El precio llega del canal público de Bybit, sin clave. La posición la confirman las miradas de siempre (BybitSync.vigia): aquí no se pregunta nada más.
   Nada de esto entra en el neto, ni en la nube, ni en el widget. Sin BybitNativo no hace nada.

   suite_vivo_paso_v1   el relevo: lo que una página deja escrito al irse para la que llega. En sessionStorage, que muere al cerrar la app. Más abajo
   suite_vivo_v1 = {alto, at, f}   el alto del bloque de la portada, en píxeles, para que no salte al abrir. Vale 24 h. f: 2 desde que el stop y el target van en dos renglones
   La edad de cada dato se cuenta con reloj(), que sigue de una página a otra, y nunca con la hora del teléfono contra la de Bybit. */
(function(raiz){'use strict';
const MEMORIA='suite_vivo_v1',URL_='wss://stream.bybit.com/v5/public/linear',DIA=864e5,SALTOS=[1000,2000,4000,8000,15000,30000];
const PING=10000,MUDO=20000,VIVO=15000,NADA=25000,VIEJA=60000,MARCA=.0005,QUEDA=6e5,VALE=3e5;      // VALE: 5 minutos desde que Bybit lo confirmó. Lo que dura el relevo, lo que se sujeta la pantalla y lo que se busca un resultado
/* el mismo en todas las páginas de la app: no empieza de cero al cambiar. -1 es siempre «no se sabe» */
const reloj=()=>(performance.timeOrigin||0)+performance.now();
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
   o = {ahora, red, desde: cuándo se abrió o se volvió, canal: el último precio o pong (-1 ninguno), mirada: cuándo contestó Bybit la última buena (-1), esta: ya hubo una desde que se abrió, leyendo: hay una en marcha y la anterior no fue «sin red», viva: llega el precio} */
function estado(o){const canal=o.canal>=0&&o.ahora-o.canal<VIVO,algo=Math.max(o.desde,o.mirada);
 if(!o.red||!canal&&!(o.leyendo&&!o.esta)&&o.ahora-algo>NADA)return'sinred';
 if(!o.esta&&(o.leyendo||o.ahora-o.desde<=NADA))return'busca';
 if(o.mirada<0||o.ahora-o.mirada>VIEJA)return'vieja';
 return o.viva&&canal?'vivo':'lento'}
/* las que llevan una cifra que vale. Verde y rojo, solo con «vivo» */
const COLOR={vivo:1,lento:1};

/* ══════════ El canal ══════════ */
function canal(alPrecio){let ws=null,n=0,con=0,fallos=0,tR=0,tP=0,tM=0,temas=new Set(),llega=-1;const P={},pedido={},malos=new Set();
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
  falta(s){if(con&&temas.has(s)&&!malos.has(s)&&reloj()-(pedido[s]||0)>PING)this.otra(s)},
  /* sin nada suyo desde hace rato: se vuelve a pedir sin dar por perdido el que hay. Si está quieta contesta con el mismo; si no contesta, a los 15 s deja de ser de ahora */
  repide(s){if(con&&temas.has(s)&&!malos.has(s)&&reloj()-(pedido[s]||0)>PING){manda({op:'unsubscribe',args:['tickers.'+s]});pide(s)}},
  /* mal: el canal ha fallado y aún no ha vuelto */
  mal:()=>fallos>0,precio:s=>P[s],viva:s=>!!con&&!!P[s]&&P[s].con===con&&P[s].u>0,llega:()=>llega,malos}}

/* ══════════ Lo que se sabe, y cuándo se supo ══════════ */
const hora=ms=>{const d=new Date(ms);return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')};
let O=null,C=null,pos=[],cerradas=[],desde=0,bien=-1,bienHora=0,esta=false,sabe=false,frio=true,fuera=null,ult={},dec={},visto={},fijado=0,toques=[],pedidas=[],debe=true,leida=false,bloque='',alto=0,tT=0,serie=0;
const dentro=()=>!!(raiz.BybitNativo&&O),enRed=()=>!raiz.navigator||raiz.navigator.onLine!==false,oculta=()=>!!raiz.document&&raiz.document.hidden;
const memo=()=>{try{const m=JSON.parse(raiz.localStorage.getItem(MEMORIA));if(m&&m.f!==2)m.alto+=14;return m&&m.alto>0&&m.alto<2000&&Math.abs(Date.now()-m.at)<DIA?m:null}catch(e){return null}},borra=()=>{try{raiz.localStorage.removeItem(MEMORIA)}catch(e){}};
const canalVivo=()=>C.llega()>=0&&reloj()-C.llega()<VIVO,viva=s=>canalVivo()&&C.viva(s)&&reloj()-C.precio(s).at<VIVO,vivas=()=>pos.map(p=>viva(p.sym)?1:0).join('');
/* mas: una mirada antes de su hora. Como mucho 2 por minuto y 90 por hora, entre todos los niveles */
function mas(){const t=reloj();toques=toques.filter(x=>t-x<36e5);if(toques.length>=90||toques.filter(x=>t-x<6e4).length>=2)return;toques.push(t);if(O&&!oculta())O.pide()}
/* us: los precios de ahora, el último y el de marca. Está cruzado si lo cruza cualquiera de los dos */
function toca(p,us){const hay=us.flatMap(u=>cruzados(p,u)),t=reloj();for(const k of[...p.sigue])if(!hay.some(z=>z.k===k))p.sigue.delete(k);
 const z=hay.find(z=>!p.sigue.has(z.k)&&!(p.toca&&p.toca.k===z.k));if(!z||p.toca)return false;p.toca={k:z.k,que:z.que,at:t,miradas:0};const clave=p.k+z.k;if(!(t-(p.pedido[clave]??-1e9)<6e4)){p.pedido[clave]=t;mas();pedidas.push(setTimeout(mas,6000))}return true}
function alPrecio(s,p){ult[s]={u:p.u,c:p.c||0,v:p.v||0,at:p.at,hora:p.hora};dec[s]=Math.max(dec[s]||0,p.dec||0);let ya=false;for(const x of pos)if(x.sym===s&&!frio&&toca(x,[p.u,p.m]))ya=true;llegoPrecio=true;if(ya||vivas()!==firma)pinta(true)}
let llegoPrecio=false;

/* Una lectura de red que salió bien. bien: cuándo contestó Bybit, según reloj() (-1: no se sabe). frenada: devolvió lo guardado, y su precio de marca puede ser de hace rato.
   ligera: la de Sesión y Calculadora, solo con lo abierto. De la misma posición se conserva lo que esa no trae
   parte: el aviso `abierto`, con la lectura aún en marcha. Vale para enseñar, y no cuenta como mirada: ni para el turno de la página siguiente, ni para la línea de Bybit, ni para decir que un nivel tocado sigue abierto */
function mirada(inf,o){if(!dentro()||!inf||!(o.bien>=0)||oculta())return;if(inf.cuenta&&ctaB&&inf.cuenta!==ctaB)olvida();if(inf.cuenta)ctaB=inf.cuenta;      // otra cuenta de Bybit: lo de la anterior no se ha cerrado, se olvida
 const antes=o.parte?-1:toda;if(!o.parte&&o.bien>toda){toda=o.bien;todaHora=Date.now()-(reloj()-o.bien)}if(inf.ultima>deBybit)deBybit=inf.ultima;
 const nuevo=o.bien>bien+(o.frenada&&bien>=0?1000:0);esta=true;      // la misma lectura, repetida por el freno, no cuenta dos veces. Dos de verdad pueden ir muy seguidas
 if(!nuevo){temas();return pinta(true)}
 bien=o.bien;propia=true;bienHora=Date.now()-(reloj()-o.bien);const primera=!sabe;sabe=true;const vieja=frio;frio=false;const l=posiciones(inf),de=new Map(pos.map(p=>[p.k,p])),hechos=(k)=>(inf.hechos||[]).filter(h=>h.simbolo+'|'+h.lado===k);
 const van=[];for(const p of pos){const n=l.find(x=>x.k===p.k);if(n&&!(n.ciclo>0&&p.ciclo>0&&n.ciclo!==p.ciclo))continue;van.push(cae(p));if(n)de.delete(p.k)}cerradas.push(...van);
 if(!o.ligera)debe=leida=true;else if(van.length||pos.some(p=>l.some(n=>n.k===p.k&&n.q<p.q-1e-9)))debe=true;      // debe: se cerró algo en Sesión o en Calculadora y Hoy o Jornada aún no han leído el resultado, o lo leído aún no está guardado (ver hecho)
 for(const n of l){const p=de.get(n.k);n.sigue=p?p.sigue:new Set();n.toca=p?p.toca:null;n.pedido=p?p.pedido:{};n.antes=p&&p.antes?p.antes:o.ligera?null:new Set(hechos(n.k).map(h=>h.clave));if(o.ligera&&p){n.f=p.f;n.abre=p.abre;n.salidas=p.salidas+(n.q<p.q-1e-9?1:0)}
  if(n.toca){const sigue=n.toca.k==='liq'?n.liq>0:[...n.n.sl.map(z=>'sl'+z.px),...n.n.tp.map(z=>'tp'+z.px)].includes(n.toca.k);if(!sigue)n.toca=null;else if(!o.parte&&o.bien>n.toca.at&&++n.toca.miradas>=2){n.sigue.add(n.toca.k);n.toca=null}}
  dec[n.sym]=Math.max(dec[n.sym]||0,n.dec)}
 /* si reaparece la misma, no se había cerrado */
 cerradas=cerradas.filter(c=>c.res||!l.some(n=>n.k===c.k&&n.ciclo===c.ciclo&&(o.ligera||n.abre===c.abre)));pos=l;if(l.length)apuntados(m=>{for(const p of l)if(m[p.sym])m[p.sym][1]=0});
 for(const s of new Set(l.map(p=>p.sym))){const m=l.find(p=>p.sym===s).marca,y=C.precio(s);
  if(!o.frenada&&m>0){if(viva(s)&&y.at<antes&&antes>=0&&Math.abs(m-(y.m||y.u))/m>MARCA)C.otra(s);   // no llega nada suyo y Bybit ya va por otro precio
   else if(!viva(s))C.falta(s);
   if(!viva(s)&&!hereda(s)){ult[s]={u:m,c:0,v:0,at:o.bien,hora:bienHora};if(!dec[s])dec[s]=decDe(m)}for(const p of l)if(p.sym===s)toca(p,viva(s)?[y.u,y.m,m]:[m])}
  else if(!ult[s])ult[s]=null}
 if(vieja)fijado=0;if(van.length)seCerro(van.map(p=>p.sym));apunta(l,primera);if(!l.length&&!cerradas.length)borra();temas();fija(true);pinta(true)}
/* Lo que la parte nativa manda en cuanto Bybit acepta la clave: {uid, cuenta, posiciones, ordenes, hora: la de Bybit, at: la del teléfono al mandarlo}. Si tardó en llegar (el teléfono se durmió), no vale: ya lo dirá la lectura */
/* En Sesión y Calculadora solo se dice que algo se cerró, y a qué hora: eso lo trae la lectura. Si en el aviso falta algo de lo que había, o de lo apuntado, se la espera; menos si se vio abierto hace menos de 50 s, que entonces se acaba de cerrar y va sin hora */
const ausente=m=>{if(sabe&&bien>=0&&reloj()-bien<5e4&&Math.abs(Date.now()-bienHora)<5e4)return false;const l=posiciones(m),no=(k,c)=>!l.some(p=>p.k===k&&!(c>0&&p.ciclo>0&&c!==p.ciclo));let a=[];try{const x=JSON.parse(raiz.localStorage.getItem(ABIERTAS));if(x.uid===m.uid)a=x.l}catch(e){}return pos.some(p=>no(p.k,p.ciclo))||!sabe&&a.some(([k,c])=>no(k,c))};
function abierto(m){if(m.evento!=='abierto'||!O||!m.uid||m.uid!==O.uid())return;const h=Date.now()-m.at;if(!(h>=0&&h<5000)||O.sinResultado&&ausente(m))return;mirada({ultima:m.hora,cuenta:m.cuenta,posiciones:m.posiciones,ordenes:m.ordenes,comision:{},lec:{ops:[]},hechos:[]},{bien:reloj()-h,ligera:true,parte:true})}
/* ── una que ya no está ── at y hora: cuándo se vio, por los dos relojes. nose: ni su hora de apertura ni la lista de cierres de antes, así que no se puede saber cuál es su resultado, y no se le pone ninguno */
const cae=p=>({...p,cierre:true,at:reloj(),hora:Date.now(),nose:!Math.max(p.abre||0,p.ciclo||0)&&!p.antes,n0:++serie,res:null}),
/* 10 minutos en la tarjeta, por el reloj que más corra. A los 5 sin resultado se deja de decir que se busca */
 queda=p=>reloj()-p.at<QUEDA&&!(p.hora>0&&Math.abs(Date.now()-p.hora)>=QUEDA),tarda=p=>!p.res&&(p.nose||reloj()-p.at>=VALE);
/* Lo que la tarea de fondo dejó en el teléfono, justo antes de sumarlo: lo que ya no está abierto ahí se cerró, y no puede verse a la vez en el neto y «En vivo». No confirma nada: ni la hora de Bybit ni los precios. Y si lo que se ve aquí es posterior, no dice nada: las dos horas son de Bybit */
function cierran(inf){if(!dentro()||!inf||!pos.length||inf.ultima<deBybit)return;if(inf.cuenta&&ctaB&&inf.cuenta!==ctaB)return olvida();const l=posiciones(inf),van=pos.filter(p=>{const n=l.find(x=>x.k===p.k);return!n||n.ciclo>0&&p.ciclo>0&&n.ciclo!==p.ciclo});if(!van.length)return;
 cerradas.push(...van.map(cae));pos=pos.filter(p=>!van.includes(p));seCerro(van.map(p=>p.sym));temas();pinta(true)}
/* Por aquí pasan todos los cierres, una vez cada uno y en las cuatro páginas: lo que se ve cerrarse, lo que ya se había cerrado al llegar y, en Sesión y Calculadora, lo que estaba apuntado y ya no está. Lo que venía dicho de la página de antes no pasa.
   Lo que haya que hacer siempre que se cierre un trade (un sonido, por ejemplo) va aquí y en ningún otro sitio. l: las monedas */
function seCerro(l){const t=Date.now(),n=apuntados(m=>l.filter(s=>{const y=m[s];m[s]=[t,0];return!(y&&y[1]&&Math.abs(t-y[0])<12e4)}));if(n.length&&O.cerro)O.cerro(n)}
/* suite_dichos_v1 = {moneda: [cuándo se dijo, 1 si lo supo la parte nativa]}, en sessionStorage: el mismo cierre se puede saber por las posiciones y por ella (vivo-fuera.js), en dos páginas distintas, y se dice una vez.
   nuevos: de los que trae ella, [{s, at: cuándo se cerró}], los que nadie ha dicho · dichas: [[s, at]], se acaban de enseñar. Si hay otra igual abierta, la marca no vale para ella: cuando se cierre se dirá
   otra: la que hay abierta se abrió después de cerrarse esa. Si es de antes, es la misma y la lectura aún no se ha enterado */
const DICHOS='suite_dichos_v1',apuntados=f=>{let m={};try{m=JSON.parse(raiz.sessionStorage.getItem(DICHOS))||{}}catch(e){}const a=JSON.stringify(m),r=f(m),b=JSON.stringify(m);if(a!==b)try{raiz.sessionStorage.setItem(DICHOS,b)}catch(e){}return r},
 nuevos=l=>apuntados(m=>l.filter(({s,at})=>!(m[s]&&!(at>m[s][0]+5000)))).map(x=>x.s),otra=(s,at)=>pos.some(p=>p.sym===s&&!(p.ciclo>0&&p.ciclo<=at)),dichas=l=>apuntados(m=>{for(const[s,at]of l)m[s]=[Date.now(),otra(s,at)?0:1]});
/* las que se cerraron y aún no tienen resultado, con el que ya se ve en la lectura. La página dice después si quedó guardado */
/* el suyo es el primer cierre después de abrirse; si no se sabe cuándo se abrió, uno que no estuviera ya. La más nueva elige antes, y un cierre no vale para dos */
function porResolver(inf){const dados=new Set(cerradas.filter(p=>p.res).map(p=>p.res.clave)),r=[];for(const p of cerradas.filter(p=>!p.res&&!p.nose&&queda(p)).sort((a,b)=>Math.max(b.abre,b.ciclo)-Math.max(a.abre,a.ciclo))){const t=Math.max(p.abre,p.ciclo),h=(inf.hechos||[]).filter(h=>h.simbolo+'|'+h.lado===p.k&&(t?h.cierra>t:!p.antes.has(h.clave))&&!dados.has(h.clave)).sort((a,b)=>a.cierra-b.cierra)[0];if(h){dados.add(h.clave);r.push({id:p.n0,h})}}return r}
/* como: 'hoy' · 'revisar' · 'otro' */
function resuelve(id,h,como){const p=cerradas.find(x=>x.n0===id);if(!p||p.res)return;p.hora=Date.now();p.res={clave:h.clave,neto:h.neto,cierra:h.cierra,salida:h.salida,como};p.at=reloj();pinta(true)}

/* ── cuándo se abre el canal ── */
function temas(){if(!dentro())return;C.temas(!oculta()&&O.uid()&&(raiz.Pantalla&&raiz.Pantalla.puesta()||O.ve())?[...new Set(pos.map(p=>p.sym))]:[])}
/* «Precio cada 15 s» es verdad mientras el precio no pase de 25 s. Después, sin comprobar */
const fresco=s=>!!ult[s]&&reloj()-ult[s].at<=NADA;
/* PROPIA: lo que vino de otra página vale mientras esta pregunta. Si a los 22 s Bybit no le ha contestado a ella, deja de darse por bueno */
const PROPIA=22000,de=()=>{const h=pos.some(p=>hereda(p.sym)),g=estado({leyendo:!!(raiz.BybitSync&&raiz.BybitSync.leyendo&&raiz.BybitSync.leyendo()),ahora:reloj(),red:enRed(),desde,canal:h?reloj():C.llega(),mirada:frio?-1:bien,esta,viva:h||pos.some(p=>viva(p.sym))});return g==='lento'&&pos.length&&!pos.some(p=>fresco(p.sym))?'vieja':COLOR[g]&&!propia&&reloj()-salto>PROPIA?'busca':g};
/* el de una sola: el toque va por delante de todo menos de no tener red */
const estadoDe=(p,g)=>g==='sinred'?g:p.toca?'toca':g==='busca'||g==='vieja'?g:viva(p.sym)||hereda(p.sym)?'vivo':fresco(p.sym)?'lento':'vieja';
function textoDe(e,p){const h=(t,ms)=>ms>0?t+' desde las '+hora(ms):t;return e==='vivo'?'En vivo':e==='lento'?'Precio cada 15 s':e==='busca'?'Comprobando…':e==='toca'?`Tocó ${p.toca.que}. Comprobando…`:e==='vieja'?h('Sin comprobar',p&&ult[p.sym]?Math.min(bienHora,ult[p.sym].hora):bienHora):h('Sin conexión',sabe?Math.max(0,...pos.map(q=>ult[q.sym]?ult[q.sym].hora:0)):0)}
const PUNTO={vivo:'vivo',lento:'lento',busca:'busca',toca:'busca',vieja:'busca',sinred:'parado'};
/* como mucho un cambio de precio por segundo: lo que se enseña se fija aquí */
let firma='';
function fija(ya){const t=reloj(),q=vivas();if(!ya&&q===firma&&t-fijado<990)return false;firma=q;fijado=t;visto={...ult};return true}

/* ══════════ Lo que se ve ══════════ */
const F=()=>raiz.Suite.fmt,esc=t=>raiz.Suite.esc(t),px=(p,x)=>x>0?x.toLocaleString('en-US',{minimumFractionDigits:dec[p.sym]||0,maximumFractionDigits:dec[p.sym]||0}):'—',pc=(v,d=2)=>Math.abs(v).toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d})+'%';
const act=s=>{try{return raiz.BybitJornada.activo(s)}catch(e){return s.replace(/USDT$/,'')}},lado=p=>(p.s>0?'Long':'Short')+(p.ap>0?' '+F().precio(p.ap)+'x':''),pt=(e,t,x='')=>`<span class="pt" data-e="${e}" role="status"><i></i><span>${t}${x}</span></span>`;
/* el triángulo tiene siempre su hueco: al pasar por cero no se mueve nada */
const pnl=v=>{if(v===null)return'<span class="pnl"><svg class="tri" viewBox="0 0 10 10"></svg><span>—</span></span>';const g=F().sg(v);return`<span class="pnl ${g==='+'?'up':g?'down':''}"><svg class="tri" viewBox="0 0 10 10">${g?`<path d="${g==='+'?'M5 1l4.6 8H.4z':'M5 9L.4 1h9.2z'}"/>`:''}</svg><span>${F().signo(v)}</span></span>`};
const grande=v=>pnl(v).replace('class="pnl','class="num'+(v!==null&&F().signo(v).length>10?' l11':''));
const precioDe=p=>frio?null:visto[p.sym]||(visto[p.sym]=ult[p.sym])||null;
function pista(p,u,fina){const a=cual(p.n.sl,p.s,u,true),b=cual(p.n.tp,p.s,u,false);if(p.n.persigue||!a||!b||a.px===b.px)return'';const d=x=>Math.min(100,Math.max(0,(x-a.px)/(b.px-a.px)*100)),e=d(p.e),h=u?d(u):e;
 return`<div class="pista${fina?' fina':''}" aria-hidden="true"><div class="via"></div><div class="va ${h>=e?'g':'p'}" style="left:${Math.min(h,e).toFixed(2)}%;width:${Math.abs(h-e).toFixed(2)}%"></div><div class="en" style="left:${e.toFixed(2)}%"></div>${u?`<div class="ah" style="left:${h.toFixed(2)}%"></div>`:''}</div>`}
const pe=(p,u)=>`<div class="pe"><span class="p"><i></i>Precio <b>${px(p,u)}</b></span><span><i></i>Entrada <b>${px(p,p.e)}</b></span></div>`;
/* lo que se dice de un nivel, en todas las vistas: su precio, a cuánto está y lo que dejaría cerrar ahí, con la misma cuenta que «Si cierras ahora». v: null si no se puede saber: sin precio, ya tocado, o si solo cierra una parte */
function nivel(p,u,stop){const z=cual(stop?p.n.sl:p.n.tp,p.s,u,stop);if(!z)return null;const k=(stop?'sl':'tp')+z.px,va=u>0&&!z.pasado;
 return{k:p.k+k,px:px(p,z.px),pasa:!z.pasado?'':p.sigue.has(k)?'pasado, sigue abierta':'tocado',lejos:va?pc(lejos(z.px,u)):'',v:va&&z.solo?deja(p,z.px):null,parte:va&&!z.solo?z.n>1?'1 de '+z.n:'de una parte':''}}
/* dos renglones: el stop y el target, cada uno con su importe al lado. Si no cabe se va primero la distancia (.le) y luego «loss» (.lo). Ver encaja() */
const LOSS='Stop<span class="lo"> loss</span>';
function extremos(p,u,detalle){const a=nivel(p,u,true),b=nivel(p,u,false),q=u?lejos(p.liq,u):0,liq=p.liq>0?`Liquidación ${px(p,p.liq)}${u?`<span class="le">, faltan ${pc(q,q<10?2:0)}</span>`:''}`:'',
  c=(n,z)=>`<b>${n} ${z.px}</b>`+(z.v!==null?`${pnl(z.v)}<small class="le">faltan ${z.lejos}</small>`:`<small class="an">${z.pasa||(z.lejos?`<span class="le">faltan ${z.lejos}, </span>${z.parte}`:'')}</small>`);
 return`<div class="niv" data-cabe>${p.n.persigue?`<div class="li"><b>Stop que persigue al precio</b><small class="le">Lo mueve Bybit</small></div>${detalle&&a?`<small class="fi">Stop fijo ${a.px}${a.pasa?', '+a.pasa:a.lejos?`, faltan ${a.lejos}, ${a.v!==null?F().signo(a.v):a.parte}`:''}</small>`:''}`:a?c(LOSS,a):`<b class="so">Sin stop</b><small class="an">${liq}</small>`}${b?c('Target',b):'<b class="so">Sin target</b>'}</div>`}
/* el stop en una fila, con varias o sin desplegar: su precio y su importe; si no caben, a cuánto está, como siempre */
const enFila=(p,u,S)=>{const z=nivel(p,u,true);return!p.n.persigue&&z&&z.v!==null?`<span class="co">${S} ${z.px} ${imp(z.v)}</span><span class="cl">${S} a ${z.lejos}</span>`:''};
const pie=t=>`<div class="pie">${t}</div>`,NADA_AUN='Nada de esto está aún en el neto de hoy.',cab=(a,b,c)=>`<div class="cab"><b>${esc(a)}</b><span class="la">${b}</span>${c}</div>`;
const caja=(clase,h)=>`<a class="vivo${clase}" href="jornada/index.html#hoy" data-abrir${alto&&/cerrada|frio/.test(clase)?` style="min-height:${alto}px"`:''}>${h}</a>`;
function una(p,g){const e=estadoDe(p,g),r=precioDe(p),k=r?cuentas(p,r):{sin:null,neto:null},u=r?r.u:0,q=e!=='vivo';
 return caja(q?' quieto':'',cab(act(p.sym),lado(p),pt(PUNTO[e],textoDe(e,p)))+`<div class="dos"><div><div class="lab">Sin cerrar</div>${grande(k.sin)}</div><dl class="side">${p.salidas?`<div><dt>Ya cobrado de esta</dt><dd>${F().signo(c2(p.R))}</dd></div>`:''}<div><dt>Si cierras ahora${p.salidas?', en total':''}</dt><dd>${pnl(k.neto)}</dd></div></dl></div>${pe(p,u)}${pista(p,u)||'<div class="hueco"></div>'}${extremos(p,u)}${pie(NADA_AUN)}`)}
/* se guarda el sitio de una posición, sin ninguna cifra. Con el alto de la última vez: sin barra o sin pie si no los tenía */
const vacia=g=>caja(' quieto frio',cab('Tu posición','',pt(PUNTO[g],textoDe(g)))+`<div class="dos"><div><div class="lab">Sin cerrar</div>${grande(null)}</div><dl class="side"><div><dt>Si cierras ahora</dt><dd>—</dd></div></dl></div><div class="pe"><span class="p"><i></i>Precio <b>—</b></span><span><i></i>Entrada <b>—</b></span></div>${alto&&alto<242?'<div class="hueco"></div>':'<div class="pista"><div class="via"></div></div>'}<div class="niv"><b class="so">Stop loss —</b>${alto&&alto<210?'':'<b class="so">Target —</b>'}</div>${alto&&alto<231?'':pie(NADA_AUN)}`);
const FINAL={hoy:'Ya está en el neto de hoy. Toca para verla en Jornada.',revisar:'Está por revisar en Jornada.',otro:'Ya está en Jornada, en el día en que se cerró.'};
const fin=p=>!p.res?caja(' cerrada',cab(act(p.sym),lado(p),pt('busca','Cerrada'))+'<div class="lab busco">'+(tarda(p)?'Míralo en Jornada.':'Buscando el resultado en Bybit.')+'</div>')
 :caja(' cerrada',cab(act(p.sym),lado(p),pt('lento','Cerrada a las '+hora(p.res.cierra)))+`<div class="lab">Resultado</div>${grande(p.res.neto)}<div class="pe"><span><i></i>Salida <b>${px(p,p.res.salida)}</b></span><span><i></i>Entrada <b>${px(p,p.e)}</b></span></div>${pie(FINAL[p.res.como==='hoy'&&new Date(p.res.cierra).toDateString()!==new Date().toDateString()?'otro':p.res.como])}`);
const cerca=(p,u)=>{const z=cual(p.n.sl,p.s,u,true);return p.n.persigue?'el stop persigue':z?u&&!z.pasado?`stop a ${pc(lejos(z.px,u))}`:'stop pasado':'sin stop'};
function varias(l,g){const ab=l.filter(p=>!p.cierre).length,todas=!pos.some(p=>viva(p.sym)||hereda(p.sym)),mal=g!=='vivo';let tot=0,falta=false,gris=false;
 for(const p of l){if(p.cierre){if(!p.res)falta=true;continue}const r=precioDe(p);if(!r)falta=true;else tot+=cuentas(p,r).sin;if(estadoDe(p,g)!=='vivo')gris=true}
 const filas=l.slice(0,3).map(p=>{if(p.cierre)return`<div class="fv quieto"><b class="s">${esc(act(p.sym))}</b><span>${p.res?'Cerrada a las '+hora(p.res.cierra):tarda(p)?'Cerrada. Míralo en Jornada.':'Cerrada. Buscando el resultado…'}</span>${pnl(p.res?p.res.neto:null)}</div>${pista(p,0,true)?'<div class="hueco fina"></div>':''}`;
  const e=estadoDe(p,g),r=precioDe(p),u=r?r.u:0,q=e!=='vivo';return`<div class="fv${q?' quieto':''}"><b class="s">${esc(act(p.sym))}</b><span data-cabe>${e==='toca'||e==='vieja'&&!mal?textoDe(e,p):e==='lento'&&!todas?'Precio cada 15 s':!u?'sin precio':`<span class="lo">${lado(p)}, </span>${enFila(p,u,'stop')||cerca(p,u)}`}</span>${pnl(r?cuentas(p,r).sin:null)}</div><div class="${q?'quieto':''}">${pista(p,u,true)}</div>`}).join(''),mas_=l.length-3;
 return caja(!ab?' cerrada':mal?' quieto':'',(ab?cab('Abiertas',String(ab),pt(PUNTO[g],textoDe(g))):cab('Cerradas',String(l.length),''))+filas+(mas_>0?`<div class="fv mas"><span>${mas_} más, en Jornada</span></div>`:'')+(ab?`<div class="fv tot${gris?' quieto':''}"><span>Sin cerrar, en total</span><span></span>${pnl(falta?null:tot)}</div>`:'')+pie(!ab?'Toca para verlas en Jornada.':ab<l.length?'Lo que sigue abierto aún no está en el neto de hoy.':NADA_AUN))}
function portada(){if(!O.hay())return'';const g=de();cerradas=cerradas.filter(queda);
 if(frio)return sabe?pos.length?vacia(g):'':memo()?vacia(g):'';
 const l=[...pos,...cerradas].sort((a,b)=>b.abre-a.abre||(a.k<b.k?-1:1));return!l.length?'':l.length>1?varias(l,g):l[0].cierre?fin(l[0]):una(l[0],g)}

/* ── «Abiertas», en Jornada ── nube: las que dejó la última vez en la nube, para no empezar en blanco. Sin cifras hasta la primera mirada */
const deNube=x=>{dec[x.simbolo]=Math.max(dec[x.simbolo]||0,decDe(x.sl),...(x.tps||[]).map(decDe),decDe(x.marca));return{k:x.simbolo+'|'+x.lado,sym:x.simbolo,s:x.lado==='SHORT'?-1:1,q:x.cant,e:x.entrada,R:x.real||0,ap:x.apal,f:.00055,liq:x.liq||0,n:{sl:x.sl>0?[{px:x.sl,todo:true}]:[],tp:(x.tps||[]).map(q=>({px:q,todo:x.tps.length===1})),persigue:false},abre:x.abre||0,salidas:x.salidas||0,sigue:new Set(),toca:null,sitio:x.sin}};
/* sin precio aún: el hueco de lo que va a decir, para que la fila no crezca cuando llegue. No se ve ni se lee: visibility:hidden */
const hueco=h=>`<span class="aun">${h}</span>`,stopFila=p=>`<span class="co">Stop ${px(p,p.n.sl[0].px)}${p.n.sl.length===1&&p.n.sl[0].todo?' '+hueco(imp(deja(p,p.n.sl[0].px))):''}</span>`;
function jornada(nube,o){if(!dentro())return null;const g=de(),sin=frio||!sabe,l=sin?(nube||[]).map(deNube):[...pos,...cerradas.filter(p=>!p.res&&!p.nose&&queda(p))].sort((a,b)=>b.abre-a.abre||(a.k<b.k?-1:1));if(!l.length)return'';
 const v=l.filter(p=>!p.cierre),solo=l.length===1&&v[0],e0=solo?sin?g:estadoDe(solo,g):g,todas=!pos.some(p=>viva(p.sym)||hereda(p.sym)),S=raiz.Suite;
 return`<div class="grp"><h2>${S.ic('clock')}<span>${v.length?'Abiertas':l.length>1?'Cerradas':'Cerrada'}</span><small>${v.length||l.length}</small></h2><span class="edad">${!v.length?'':solo&&e0==='toca'?pt('vivo'===g?'vivo':PUNTO[g],textoDe(g),COLOR[g]?', no cuentan en el neto':''):pt(PUNTO[e0],textoDe(e0,solo),COLOR[e0]?', no cuentan en el neto':'')}</span></div><ul>${l.map(p=>{const k=esc(p.k),on=o.abierta===p.k&&!p.cierre,r=sin||p.cierre?null:precioDe(p),u=r?r.u:0,c=r?cuentas(p,r):null,e=p.cierre?'cerrada':sin?g:estadoDe(p,g),q=e!=='vivo',a=esc(act(p.sym)),d=(x,y)=>`<div><dt>${x}</dt><dd>${y}</dd></div>`,sm=(x,y,z,s='')=>`<div class="${s}"><dt>${x}${z?`<small>${z}</small>`:''}</dt><dd>${y}</dd></div>`,s$=x=>c?F().signo(x):'—';
  const abajo=p.cierre?'Cerrada. Buscando el resultado…':e==='toca'||e==='vieja'&&g==='vivo'&&!solo?textoDe(e,p):e==='lento'&&!todas&&!solo?'Precio cada 15 s':p.n.persigue?'Stop que persigue al precio':u?enFila(p,u,'Stop')||cerca(p,u).replace(/^s/,'S'):p.n.sl.length?stopFila(p):'Sin stop';
  return`<li class="tr dos viva${on?' open':''}${q?' quieto':''}"><button type="button" data-k="ab${k}" data-bybit="ab:${k}" aria-expanded="${on}"><span class="sym">${a}</span><span class="meta">${lado(p)} a ${px(p,p.e)}<small>${abajo}</small></span><span class="amt">${!c&&p.sitio?hueco(pnl(p.sitio)):''}${pnl(c?c.sin:null)}</span>${S.ic('dn','cv')}</button>${on?`<div class="det">${pe(p,u)}${pista(p,u)||'<div class="hueco"></div>'}${extremos(p,u,true)}<dl class="cta">${sm('Sin cerrar',s$(c&&c.sin))}${sm('Ya cobrado de esta',s$(c&&c.R),p.salidas?'con comisiones y funding':'comisiones y funding')}${sm('Lo que cuesta cerrar',s$(c&&c.cuesta),'aprox.')}${sm('Si cierras ahora'+(p.salidas?', en total':''),pnl(c?c.neto:null),'','sum')}</dl><dl class="kv">${d('Tamaño',F().precio(p.q)+' '+a)}${d('Liquidación',p.liq>0?px(p,p.liq):'Sin dato')}${d('ROI',c&&c.roi!==null?F().signo(c.roi,'%'):'—')}</dl><p class="when">${o.abrio(p.abre)}${p.salidas?'Ya cerraste una parte. ':''}Entrará en el día en que se cierre del todo.</p></div>`:''}</li>`}).join('')}</ul>`}

/* cambia solo lo que es distinto: ni la caja se rehace ni se pierde el foco */
/* lo que no cabe se quita por orden: data-q 0, todo · 1, sin .le, y .cl en vez de .co · 2, tampoco .lo. Se mide al pintar, y solo si cambia el sitio, la letra o el largo de lo que se dice: las cifras miden todas lo mismo */
function encaja(e){if(!e.querySelectorAll)return;const f=raiz.document.fonts;for(const n of e.querySelectorAll('[data-cabe]')){const k=n.clientWidth+'|'+(f?f.status:'')+'|'+n.textContent.replace(/\d/g,'0');if(n.__q===k)continue;n.__q=k;for(let q=0;q<3;q++){n.setAttribute('data-q',q);if(n.scrollWidth<=n.clientWidth)break}}}
const ojo=raiz.ResizeObserver&&new raiz.ResizeObserver(l=>l.forEach(x=>encaja(x.target)));
function iguala(a,b){for(const t of[...a.attributes])if(t.name!=='data-q'&&!b.hasAttribute(t.name))a.removeAttribute(t.name);for(const t of[...b.attributes])if(a.getAttribute(t.name)!==t.value)a.setAttribute(t.name,t.value);morfa(a,b)}
function morfa(a,b){const x=[...a.childNodes],y=[...b.childNodes];y.forEach((n,i)=>{const o=x[i];if(!o)a.appendChild(n);else if(o.nodeType!==n.nodeType||o.nodeName!==n.nodeName)a.replaceChild(n,o);else if(n.nodeType===3){if(o.data!==n.data)o.data=n.data}else iguala(o,n)});x.slice(y.length).forEach(n=>n.remove())}
function pon(e,h){if(!e||e.__v===h)return false;e.__v=h;const t=raiz.document.createElement('template');t.innerHTML=h;morfa(e,t.content);encaja(e);if(ojo&&!e.__ojo){e.__ojo=true;ojo.observe(e)}return true}
function pinta(){if(!dentro()||oculta())return;fija();if(raiz.Pantalla&&raiz.Pantalla.late())return;if(O.pinta)O.pinta();else{const e=raiz.document.getElementById(O.caja);if(!e)return;let h='';try{h=portada()}catch(x){console.warn('vivo',x)}pon(e,h);
  const v=e.querySelector('.vivo:not(.frio):not(.cerrada)');if(v){const a=Math.round(v.getBoundingClientRect().height*100)/100,m=memo();if(a>0){alto=a;if(!m||m.alto!==a||Date.now()-m.at>36e5)try{raiz.localStorage.setItem(MEMORIA,JSON.stringify({alto:a,at:Date.now(),f:2}))}catch(x){}}}}
 if(llegoPrecio&&de()==='vivo'){llegoPrecio=false;const q=raiz.document.querySelector('.pt[data-e=vivo]');if(q){q.classList.remove('late');void q.offsetWidth;q.classList.add('late')}}}
const late=()=>{temas();for(const p of pos){const y=C.precio(p.sym);if(y&&reloj()-y.at>PING)C.repide(p.sym)}pinta()};
function vuelve(){if(!fuera&&tT)return;const f=fuera;fuera=null;desde=reloj();esta=false;if(!f||reloj()-f.t>VIEJA||Date.now()-f.h>VIEJA||Date.now()<f.h)frio=true;
 else{const d=Date.now()-f.h-(reloj()-f.t);if(d>0){bien-=d;for(const s in ult)if(ult[s])ult[s].at-=d}}      // lo dormido no lo cuenta el reloj de la página, y también envejece
 clearInterval(tT);tT=setInterval(late,1000);temas();C.ya();pinta()}
function seVa(){if(!fuera)fuera={t:reloj(),h:Date.now()};clearInterval(tT);tT=0;pedidas.forEach(clearTimeout);pedidas=[];if(C)C.cierra()}

/* ══════════ El relevo ══════════ de una página de la app a la siguiente, para que el trade no se recargue. Con RELEVO en false cada una empieza de cero, como en la 2.8.0.
   {v, uid, cta: la cuenta de Bybit, w y m: cuándo se escribió, por la hora del teléfono y por reloj(), bien, bienHora, esta, pos, cerradas, ult: el precio que se estaba viendo, dec, toques, serie}. Las edades van en ms hasta ese momento, y aquí siguen contando.
   También dice que no hay nada abierto. Vale 5 minutos desde que Bybit lo confirmó. Pasa el tiempo que diga el reloj que más haya corrido; si alguno va hacia atrás, no vale. Nada de esto va a localStorage: la copia de seguridad de Android podría llevárselo */
const RELEVO=true,PASO='suite_vivo_paso_v1',SALTO=5000,tira=()=>{try{raiz.sessionStorage.removeItem(PASO)}catch(e){}};
/* toda y todaHora: cuándo se leyó todo por última vez, no solo lo abierto, por reloj() y por la hora del teléfono. deBybit: la hora de Bybit de lo más nuevo que se ha visto */
let salto=-1e9,ctaB='',propia=true,toda=-1,todaHora=0,deBybit=0;
/* «En vivo» heredado, mientras conecta el canal de esta página: lo estaba al irse, precio de menos de 15 s, menos de 5 s desde el cambio y sin que el canal nuevo haya fallado */
const hereda=s=>!!ult[s]&&ult[s].de==='canal'&&!C.mal()&&reloj()-salto<SALTO&&reloj()-ult[s].at<VIVO;
/* La página que se va sin saber todavía quién es, o sin haber leído nada, no tiene relevo que dejar y tampoco borra el que hubiera: lo dejó otra y vale por sus propias cuentas. Al salir de la cuenta lo borra olvida() */
function guarda(){try{if(!O.uid()||frio||!sabe)return;if(!RELEVO||!dentro()||oculta()||!O.hay())return tira();const t=reloj(),hace=x=>Math.round(t-x),
  va=p=>{const{sigue,antes,toca,pedido,...q}=p;return{...q,sigue:[...sigue],antes:Math.max(p.abre||0,p.ciclo||0)?[]:antes?[...antes]:null,toca:toca&&{...toca,at:hace(toca.at)},pedido:Object.entries(pedido).map(([k,x])=>[k,hace(x)]).filter(x=>x[1]<6e4)}},
  precios=pos.map(p=>p.sym).filter((s,i,l)=>ult[s]&&l.indexOf(s)===i).map(s=>{const x=visto[s]||ult[s];return[s,{u:x.u,c:x.c,v:x.v,hora:x.hora,at:hace(x.at),de:viva(s)||hereda(s)?'canal':''}]});
 raiz.sessionStorage.setItem(PASO,JSON.stringify({v:1,uid:O.uid(),cta:ctaB,w:Date.now(),m:t,bien:hace(bien),bienHora,toda:toda>=0?hace(toda):-1,todaHora,deBybit,esta,pos:pos.map(va),cerradas:cerradas.filter(queda).map(p=>({...va(p),at:hace(p.at)})),ult:Object.fromEntries(precios),dec,debe,toques:toques.map(hace),serie}))}catch(e){tira()}}
/* → true: había relevo y se puso. Se borra al leerlo, valga o no, salvo que aún no se sepa de quién es esta página */
function trae(){if(!O.uid())return false;let o=null;try{o=JSON.parse(raiz.sessionStorage.getItem(PASO))}catch(e){}tira();if(!RELEVO||!o||o.v!==1||!o.uid||o.uid!==O.uid()||oculta())return false;
 const t=reloj(),a=Date.now()-o.w,b=t-o.m,pasa=Math.max(a,b),en=x=>t-x-pasa;if(!(a>=0&&b>=-50&&pasa+o.bien<=VALE))return false;
 const viene=p=>({...p,sigue:new Set(p.sigue),antes:p.antes&&new Set(p.antes),toca:p.toca&&{...p.toca,at:en(p.toca.at)},pedido:Object.fromEntries(p.pedido.map(([k,x])=>[k,en(x)]))});
 pos=o.pos.map(viene);cerradas=o.cerradas.map(p=>({...viene(p),at:en(p.at)}));for(const s in o.ult)ult[s]={...o.ult[s],at:en(o.ult[s].at)};
 ctaB=o.cta||'';dec=o.dec;debe=o.debe!==false;toques=o.toques.map(en);serie=o.serie;bien=en(o.bien);bienHora=o.bienHora;toda=o.toda>=0?en(o.toda):-1;todaHora=o.todaHora||0;deBybit=o.deBybit||0;esta=o.esta;sabe=true;frio=false;propia=false;salto=en(0);
 for(const p of pos)if(p.toca&&p.toca.miradas<2)pedidas.push(setTimeout(mas,Math.max(300,6000-(t-p.toca.at))));return true}
/* o = {caja: el id del bloque, o pinta(): quien pinta es la página · uid(): la cuenta con clave en este teléfono · hay(): ¿se enseña la línea de Bybit? · ve(): ¿está en pantalla? · pide(): mirar ya · sinResultado: aquí nadie busca el resultado de lo que se cierra · cerro(l): se cerraron estas monedas. Con él se avisa también de las que estaban apuntadas y en la primera lectura ya no están} */
function monta(o){if(!raiz.BybitNativo||O)return;O=o;C=canal(alPrecio);const m=memo();alto=m?m.alto:0;desde=reloj();const d=raiz.document;
 d.addEventListener('visibilitychange',()=>d.hidden?seVa():vuelve());raiz.addEventListener('pagehide',()=>{guarda();seVa()});raiz.addEventListener('pageshow',e=>{if(e.persisted)vuelve()});
 raiz.addEventListener('offline',()=>pinta());raiz.addEventListener('online',()=>{C.ya(true);pinta()});
 if(o.caja)d.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#'+o.caja))cerradas=cerradas.filter(p=>!p.res)},true);
 if(raiz.BybitSync&&raiz.BybitSync.alCambiar)raiz.BybitSync.alCambiar(abierto);
 const r=trae();if(!d.hidden){tT=setInterval(late,1000);if(r)temas();pinta()}}
/* Hoy o Jornada: lo que trajo la última lectura completa ya está guardado */
const hecho=()=>{if(leida)debe=false};
/* Al llegar de otra página: cuánto falta para que toque mirar otra vez, 12 s después de la última entera. Así, saltando sin parar no se llega al freno de 400 miradas por hora (Nucleo.java): 300, y 90 más si el precio cruza niveles.
   En Hoy y en Jornada, 0 si queda un cierre sin resultado o si hay algo leído o cerrado que aún no está guardado: eso no espera */
const TURNO=12000,descansa=()=>!dentro()||!sabe||frio||toda<0||!O.sinResultado&&(debe||cerradas.some(p=>!p.res&&!tarda(p)))?0:Math.max(0,TURNO-(reloj()-toda));
/* salió de la cuenta */
/* sabe: hay algo que enseñar, leído aquí o heredado · visto: cuándo lo confirmó Bybit, en la hora del teléfono; 0, no se sabe · leido: lo mismo, de la última lectura entera */
const sabido=()=>sabe,confirmado=()=>sabe&&bien>=0?bienHora:0,leido=()=>sabe&&toda>=0?todaHora:0;
function olvida(){borraAbiertas();tira();try{raiz.sessionStorage.removeItem(DICHOS)}catch(e){}propia=true;ctaB='';pos=[];cerradas=[];bien=toda=-1;bienHora=todaHora=deBybit=0;esta=sabe=false;frio=debe=true;leida=false;ult={};visto={};dec={};desde=reloj();if(C)C.cierra();if(dentro())pinta()}
function limpia(){borra();alto=0;olvida()}

/* ══════════ La pantalla encendida ══════════ (pantalla.js) */
/* ── lo que había abierto en la última lectura buena ── suite_abiertas_v1 = {uid, l: [[moneda|lado, hora de apertura]]}. Ni tamaño, ni precio, ni ganancia.
   Va en localStorage porque tiene que durar con la app cerrada: es para poder decir en Sesión y en Calculadora lo que se cerró mientras nadie miraba. Se borra al cambiar de cuenta y al salir */
const ABIERTAS='suite_abiertas_v1',borraAbiertas=()=>{try{raiz.localStorage.removeItem(ABIERTAS)}catch(e){}};
function apunta(l,primera){const uid=O.uid();if(!uid)return;try{const t=raiz.localStorage.getItem(ABIERTAS),n=JSON.stringify({uid,l:l.map(p=>[p.k,p.ciclo])});if(t!==n)raiz.localStorage.setItem(ABIERTAS,n);if(!primera||!O.cerro||!t)return;
  const m=JSON.parse(t),f=m.uid===uid?m.l.filter(([k,c])=>!l.some(p=>p.k===k&&!(c>0&&p.ciclo>0&&c!==p.ciclo))):[];if(f.length)seCerro(f.map(x=>x[0].split('|')[0]))}catch(e){}}
/* ¿hay un trade abierto? Vale hasta 5 minutos después de la última vez que Bybit lo confirmó: `pos` no caduca sola, y con la clave caducada la pantalla se quedaría encendida toda la noche */
const abierta=()=>dentro()&&!!O.uid()&&O.hay()&&!frio&&pos.length>0&&reloj()-bien<VALE;
/* ══════════ La vista oscura ══════════ lo mismo que la portada, con menos. Nada se calcula aparte: salen de cuentas(), cual(), estadoDe() y textoDe() */
/* sin canal, «Precio cada 15 s» es verdad mientras las lecturas salgan bien. A los 25 s sin una, ya no */
const estadoO=(p,g)=>{const e=estadoDe(p,g);return e==='lento'&&reloj()-bien>NADA?'vieja':e};
/* una cerrada sin resultado deja el sitio a los 2 minutos si queda otra abierta: la cifra en vivo va primero. Si llega el resultado, vuelve a salir */
const junto=()=>[...pos,...(cerradas=cerradas.filter(queda)).filter(p=>p.res||!pos.length||reloj()-p.at<12e4)].sort((a,b)=>b.abre-a.abre||(a.k<b.k?-1:1));
/* cuándo queda poco: la última cuarta parte del camino entre la entrada y el nivel, y nunca más de 0.5%. Con el nivel ya al otro lado de la entrada (stop movido a ganancia), 0.15% */
function umbral(p,px,stop,u){return(stop?1:-1)*p.s*(px-p.e)>=0?u*.0015:Math.min(Math.abs(p.e-px)/4,u*.005)}
/* los niveles que se vigilan de una: el stop y el target que se enseñan; sin stop, la liquidación. El stop que persigue no está en ninguna lista. us: el último y el de marca */
function falta(p,us){const r=[],mete=(k,px,stop)=>{const d=Math.min(...us.map(u=>(stop?1:-1)*p.s*(u-px)));if(d>0)r.push({k:p.k+k,d:d/umbral(p,px,stop,us[0])})},a=cual(p.n.sl,p.s,us[0],true),b=cual(p.n.tp,p.s,us[0],false);
 if(a)mete('sl'+a.px,a.px,true);else if(p.liq>0)mete('liq',p.liq,true);if(b)mete('tp'+b.px,b.px,false);return r}
/* entra al llegar al umbral y sale al alejarse la mitad más: en el borde no parpadea */
let cercas=new Set(),ancho=0;
function mide(g){const n=new Set();for(const p of pos){if(!COLOR[estadoO(p,g)])continue;const r=precioDe(p),y=viva(p.sym)&&C.precio(p.sym);if(!r)continue;for(const f of falta(p,[r.u,...(y&&y.m>0?[y.m]:[])]))if(f.d<=(cercas.has(f.k)?1.5:1))n.add(f.k)}cercas=n}
const cifra=(v,que='Sin cerrar')=>{const g=v===null?'':F().sg(v),t=v===null?'—':F().signo(v);ancho=Math.max(ancho,t.length);return`<div class="num ${g==='+'?'up':g?'down':''}${ancho>11?' l13':ancho>9?' l11':ancho>7?' l9':''}"><span class="vh">${que} </span>${t}</div>`},
 imp=v=>{const g=v===null?'':F().sg(v);return`<span class="pnl ${g==='+'?'up':g?'down':''}">${v===null?'—':F().signo(v)}</span>`},
 cabO=(a,b,c='')=>`<div class="os-n"><b>${esc(a)}</b><span>${b}</span>${c}</div>`,sub=t=>`<p class="os-s">${t}</p>`;
const liqO=(p,u)=>p.liq>0&&u?`Liquidación a ${pc(lejos(p.liq,u),lejos(p.liq,u)<10?2:0)}`:'',yaO=(p,z)=>cercas.has(z?z.k:p.k+'liq')||z&&z.pasa?' ya':'';
/* varias: en una línea */
function lados(p,u){const uno=stop=>{const n=stop?'Stop':'Target',z=nivel(p,u,stop);if(stop&&p.n.persigue)return'<span>Stop que persigue al precio</span>';
  if(!z)return`<span>${stop?'Sin stop':'Sin target'}${stop&&liqO(p,u)?`<small class="${yaO(p).trim()}">${liqO(p,u)}</small>`:''}</span>`;
  return`<span class="${yaO(p,z).trim()}">${!u?n:z.pasa?n+' '+z.pasa:stop&&enFila(p,u,n)||`${n} a ${z.lejos}`}</span>`};return`<div class="os-x" data-cabe>${uno(true)}${uno(false)}</div>`}
/* una: los dos renglones de la portada. Lo que está cerca, o tocado, destacado */
function ladosU(p,u){const uno=stop=>{const n=stop?LOSS:'Target',z=nivel(p,u,stop);if(stop&&p.n.persigue)return'<span class="li">Stop que persigue al precio</span>';if(!z)return stop?`<span class="so">Sin stop</span><small class="an${yaO(p)}">${liqO(p,u)}</small>`:'<span class="so">Sin target</span>';
  const y=yaO(p,z);return`<b class="${y.trim()}">${n} ${z.px}</b>`+(z.v!==null?`<span class="im${y}">${imp(z.v)}</span><small class="le${y}">${z.lejos}</small>`:`<small class="an${y}">${z.pasa||(z.lejos?`<span class="le">a ${z.lejos}, </span>${z.parte}`:'')}</small>`)};return`<div class="os-y" data-cabe>${uno(true)}${uno(false)}</div>`}
/* el hueco grande: la cifra, si es de ahora; si no, lo que pasa. Una cifra vieja nunca va en grande ni en color. Las palabras son las de textoDe() */
const dicho=t=>{const i=t.indexOf(' desde '),j=t.indexOf('. ');return i>0?[t.slice(0,i),'Desde'+t.slice(i+6)]:j>0?[t.slice(0,j),t.slice(j+2)]:[t,'']},
 palabra=([a,b])=>`<div class="os-w${a.length>17?' l18':a.length>12?' l14':''}">${a}</div>${sub(b||'&nbsp;')}`;
/* «Precio cada 15 s»: vale, pero no es de ahora mismo. En tinta, sin verde, rojo ni ámbar */
const tinta=e=>COLOR[e]?e==='lento'?' tinta':'':' quieto';
function unaO(p,g){const e=estadoO(p,g),r=precioDe(p),k=r?cuentas(p,r):{sin:null,neto:null},u=r?r.u:0,ca=cabO(act(p.sym),lado(p));
 if(!COLOR[e])return`<div class="os-u quieto">${ca}${palabra(dicho(textoDe(e,p)))}${r?`<div class="os-p"><span>Lo último que se vio</span><b>${F().signo(k.sin)}</b></div><div class="os-x"><span>Precio ${px(p,u)}</span></div>`:''}</div>`;
 return`<div class="os-u${tinta(e)}">${ca}${cifra(k.sin)}${sub(`Si cierras ahora${p.salidas?', en total':''} ${imp(k.neto)}`)}<div class="os-p"><span>Precio</span><b>${px(p,u)}</b></div>${pista(p,u)}${ladosU(p,u)}</div>`}
/* en Sesión y en Calculadora nadie busca el resultado: O.sinResultado. Se manda a Jornada, que lo tiene siempre, sea del día que sea */
const buscando=p=>O.sinResultado||tarda(p)?'Míralo en Jornada.':'Buscando el resultado…';
/* dónde quedó lo dice solo Hoy: Jornada ya lo enseña en la lista */
const finO=p=>`<div class="os-u">${cabO(act(p.sym),lado(p))}${!p.res?palabra(['Cerrada',buscando(p)])
 :`${cifra(p.res.neto,'Resultado')}${sub('Resultado, cerrada a las '+hora(p.res.cierra))}<div class="os-p sale"><span>Salida</span><b>${px(p,p.res.salida)}</b></div>${O.caja?`<div class="os-x"><span>${FINAL[p.res.como==='hoy'&&new Date(p.res.cierra).toDateString()!==new Date().toDateString()?'otro':p.res.como].replace(/ Toca.*$/,'')}</span></div>`:''}`}</div>`;
const FILAS=5;
function variasO(l,g){const ab=l.filter(p=>!p.cierre),todas=!pos.some(p=>viva(p.sym)||hereda(p.sym)),mal=!COLOR[g],toc=ab.find(p=>p.toca),fin=l.find(p=>p.cierre&&!p.res);let tot=0,nada=false,color=true;for(const p of ab){const r=precioDe(p),e=estadoO(p,g);if(!r||e==='vieja')nada=true;else tot+=cuentas(p,r).sin;if(e!=='vivo')color=false}       // con una sin comprobar no hay total: sumaría una cifra vieja
 /* el orden de la portada. Si una que no cabe está cerca, tocada o cerrada, se queda con la última fila */
 const v=l.slice(0,FILAS),x=l.slice(FILAS).find(p=>p.cierre||p.toca||[...cercas].some(k=>k.startsWith(p.k)));if(x)v[FILAS-1]=x;const mas=l.length-v.length;
 const filas=v.map(p=>{if(p.cierre)return`<li>${cabO(act(p.sym),'',imp(p.res?p.res.neto:null))}<div class="os-x"><span>${p.res?'Cerrada a las '+hora(p.res.cierra):'Cerrada. '+buscando(p)}</span></div></li>`;
  const e=estadoO(p,g),r=precioDe(p),u=r?r.u:0;return`<li class="${tinta(e).trim()}">${cabO(act(p.sym),e==='lento'&&!todas?'Precio cada 15 s':lado(p),imp(r?cuentas(p,r).sin:null))}${l.length<4?pista(p,u):''}${!COLOR[e]?`<div class="os-x"><span class="ya">${textoDe(e,p)}</span></div>`:lados(p,u)}</li>`}).join('');
 /* arriba manda lo primero que no sea normal: sin red o sin comprobar, un nivel tocado, una que se acaba de cerrar. Si no, el total */
 const arriba=!ab.length?palabra(['Cerradas','']):mal?palabra(dicho(textoDe(g))):toc?(([a,b])=>palabra([a,act(toc.sym)+'. '+b]))(dicho(textoDe('toca',toc))):fin?palabra(['Cerrada',act(fin.sym)+'. '+buscando(fin)]):cifra(nada?null:tot,'Sin cerrar, en total')+sub('Sin cerrar, en total');
 return`<div class="os-a${color?'':' tinta'}">${ab.length?`<div class="os-n"><span><b>Abiertas</b> ${ab.length}</span></div>`:''}${arriba}</div><ul class="os-l">${filas}${mas>0?`<li class="mas">${mas} más, en Jornada</li>`:''}</ul>`}
/* con varias, arriba se dice lo peor de las abiertas: «En vivo» solo si lo están todas. '': alguna está sin comprobar, y lo dice su fila. El toque no cuenta: ya va en grande */
const deTodas=g=>{if(!COLOR[g])return g;const l=pos.map(p=>estadoO({...p,toca:null},g));return l.includes('vieja')?'':l.includes('lento')?'lento':g};
/* lo que dice el lector de pantalla: los cambios de estado, nunca los números que se mueven */
const puntoO=(g,p)=>pt(PUNTO[g],textoDe(g,p)).replace(' role="status"',''),deQue=k=>k.includes('|')?/liq$/.test(k)?'de la liquidación':/\|[A-Z]+tp/.test(k)?'del target':'del stop':'';
const dice=(g,l=[],t=deTodas(g))=>[...pos.filter(p=>p.toca).map(p=>act(p.sym)+'. '+textoDe('toca',p)),...[...cercas].map(k=>act(k.split('|')[0])+', cerca '+deQue(k)),...l.filter(p=>p.cierre).map(p=>act(p.sym)+' cerrada. '+(p.res?'Resultado '+F().signo(p.res.neto):buscando(p).replace(/[….]$/,''))),...((pos.length||frio)&&!(g==='vivo'&&pos.some(p=>p.toca))?t?[textoDe(t)]:pos.filter(p=>estadoO({...p,toca:null},g)==='vieja').map(p=>act(p.sym)+', sin comprobar'):[])].join('. ').replace(/…\. /g,'… ');
/* → null: no hay nada que enseñar · {estado: el de arriba, o nada si ya lo dice el hueco grande, cuerpo, varias, dice, motivos: por qué sube el brillo}. nueva: acaba de salir la vista, y la cifra puede volver a su tamaño */
function oscura(nueva){if(!dentro()||!O.hay()||!O.uid())return null;if(nueva)ancho=0;let g=de();if(g==='lento'&&reloj()-bien>NADA)g='vieja';mide(g);if(frio)return{estado:'',dice:dice(g),cuerpo:`<div class="os-u quieto">${cabO('Tu posición','')}${palabra(dicho(textoDe(g)))}</div>`,motivos:[]};
 const l=junto();if(!l.length)return null;const uno=l.length===1&&l[0],e=uno?uno.cierre?g:estadoO(uno,g):deTodas(g);
 return{estado:pos.length&&COLOR[e]?puntoO(e,uno||undefined):'',dice:dice(g,l),cuerpo:uno?uno.cierre?finO(uno):unaO(uno,g):variasO(l,g),varias:!uno,
  motivos:[...cercas].map(k=>'cerca '+k).concat(pos.filter(p=>p.toca).map(p=>'toca '+p.k+p.toca.k),cerradas.filter(p=>reloj()-p.at<5000).map(p=>(p.res?'resultado ':'cierre ')+p.n0))      /* cerrarse y saber el resultado son momentos: a los 2 minutos baja */}}

const E={abierta,oscura,umbral,falta,cuentas,deja,comision,comisiones,niveles,cual,cruzados,posiciones,estado,canal,decDe,mirada,hecho,cierran,descansa,sabe:sabido,visto:confirmado,leido,porResolver,resuelve,nuevos,dichas,otra,monta,jornada,pinta,pon,olvida,limpia,temas,_ver:()=>({edad:{precio:Math.max(-1,...pos.map(p=>ult[p.sym]?reloj()-ult[p.sym].at:-1)),mirada:bien>=0?reloj()-bien:-1},nueva:1,pos,cerradas,bien,esta,frio,toques:toques.length,estado:O?de():''})};
raiz.EnVivo=E;if(typeof module!=='undefined'&&module.exports)module.exports=E;
})(typeof window!=='undefined'?window:globalThis);
