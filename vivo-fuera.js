/* Trading Suite · Sesión y Calculadora, dentro de la app: el trade abierto se sigue mirando para que al volver a Hoy o a Jornada no se cargue otra vez, y la pantalla tampoco se apaga ahí.
   Lo carga la última línea de cada página, solo si existe BybitNativo. No toca la nube. En claro solo enseña un mensaje, cuando se cierra un trade. */
(function(){'use strict';
try{sessionStorage.setItem('suite_dentro_v1','1')}catch(e){}       // de aquí se va a otra página de la app: Jornada puede salir al momento
const lee=k=>{try{return localStorage.getItem(k)}catch(e){return null}},uid=Suite.uid(),base=document.currentScript.src.replace(/[^/]*$/,'');
if(!uid||lee('bybit_clave_v1:'+uid)!=='1')return;       // sin clave en este teléfono no se pregunta nada
/* trabaja con la pantalla encendida, o si se viene con un trade abierto. Aquí solo se mira: el relevo lo recoge en-vivo.js, y si no hay que trabajar se queda para la página siguiente */
const pantalla=!!window.AndroidPantalla&&lee('suite_pantalla_v1')!=='0',viene=()=>{try{const r=JSON.parse(sessionStorage.getItem('suite_vivo_paso_v1'));return r.v===1&&r.uid===uid&&r.pos.length>0&&Date.now()-r.w+r.bien<=3e5}catch(e){return false}};
if(!pantalla&&!viene())return;
if(pantalla)document.head.appendChild(Object.assign(document.createElement('link'),{rel:'stylesheet',href:base+'pantalla.css'}));
const trae=f=>new Promise((si,no)=>{document.body.appendChild(Object.assign(document.createElement('script'),{src:base+f,onload:si,onerror:no}))});
/* un cierre se dice aquí una vez, lo vean las posiciones o lo traiga la parte nativa (r.cerradas: también el que tenía su aviso en la barra). Se queda hasta que toque la pantalla, y 8 s a la vista como poco.
   Ella no quita el aviso ni lo olvida hasta que se le dice que ya se ha enseñado: si esta página se va antes, lo enseña la siguiente o lo avisa la tarea de fondo (Nucleo.java, vistosCierres) */
let caen=[],plazo=0,cree=false,puesto='';const acuse=new Set(),nuevas=new Map();const quita=()=>{caen=[];Suite.toast.quitar()},tapada=()=>document.hidden||!!window.Pantalla&&Pantalla.puesta(),
 acusa=()=>{if(!acuse.size||tapada())return;const l=[...acuse];acuse.clear();EnVivo.dichas([...nuevas]);nuevas.clear();BybitSync.dichos(uid,l).catch(()=>{})},
 trajo=l=>{if(!l.length||document.hidden)return;const n=EnVivo.nuevos(l);for(const x of l){acuse.add(x.s);for(const o of caen)if(o.s===x.s&&o.e.some(([,c])=>x.at>c))o.e=[]}if(n.length){n.forEach(s=>nuevas.set(s,l.find(x=>x.s===s).at||0));cayo(n,l)}else acusa()};
/* suyos: los que trae la parte nativa, con su hora. Puede ser de hace rato: se dice cuándo fue, y si ahora hay otro igual abierto, que es el de antes. Lo que se ve cerrarse aquí es de ahora mismo y va sin hora; si la lectura dice que fue hace más de un minuto, con ella */
const cuando=at=>{const F=Suite.fmt,k=ms=>F.fecha(ms,{dia:0});return!(at>0)?'':(k(at)===k(Date.now())?'':' el '+k(at))+' a las '+F.hora(at)};
/* e: qué posiciones echó en falta, con su apertura, si no hay más prueba que esa. Si la mirada siguiente trae abiertas esas mismas, Bybit se equivocó: fuera el letrero. Con la salida en la mano no se quita.
   cree: se acaba de creer un cierre sin tener su salida. La mirada siguiente, a los 15 s */
let deElla=[],eran=[];const era=()=>{try{return JSON.parse(lee('suite_abiertas_v1')).l||[]}catch(e){return[]}};       // lo que ella dice en esta misma lectura, y lo que había abierto antes de ella
const abierta=(k,c)=>EnVivo._ver().pos.some(p=>p.k===k&&p.ciclo===c),
 letrero=()=>{const n=caen.length,di=caen.map((o,i)=>o.antes?(i?'el ':'El ')+o.a+' de antes':o.a);puesto=n>1?di.slice(0,-1).join(', ')+' y '+di[n-1]+' se cerraron. Míralos en Jornada.':di[0]+' se cerró'+cuando(caen[0].at)+'. Míralo en Jornada.';Suite.toast(puesto,{ms:864e5})},
 vuelven=()=>{const n=caen.filter(o=>!o.e.length||!o.e.every(([k,c])=>abierta(k,c)));if(n.length===caen.length)return;caen=n;const t=document.getElementById('toast');if(n.length)return letrero();clearInterval(plazo);document.removeEventListener('pointerdown',quita,true);if(t&&t.textContent===puesto)Suite.toast.quitar()};
function cayo(l,suyos){for(const s of l){const a=s.replace(/USDT$/,''),x=(suyos||deElla.filter(y=>Date.now()-y.at>6e4&&!eran.some(([k,c])=>k.startsWith(s+'|')&&c>y.at))).find(y=>y.s===s),falta=eran.filter(([k,c])=>c>0&&k.startsWith(s+'|')&&!abierta(k,c)),sale=!!x||falta.some(([,c])=>deElla.some(y=>y.s===s&&y.at>c)),o={a,s,at:x?x.at:0,antes:x?EnVivo.otra(s,x.at):EnVivo._ver().pos.some(p=>p.sym===s&&!eran.some(([k,c])=>k===p.k&&c===p.ciclo))},i=caen.findIndex(y=>y.a===a),ya=caen[i];if(!sale)cree=true;o.e=sale||ya&&!ya.e.length?[]:[...(ya?ya.e:[]),...falta];if(i<0)caen.push(o);else caen[i]=o}
 letrero();document.removeEventListener('pointerdown',quita,true);clearInterval(plazo);acusa();let t=0;plazo=setInterval(()=>{if(tapada())return;acusa();if(++t===16){clearInterval(plazo);document.addEventListener('pointerdown',quita,{capture:true,once:true})}},500)}
(async()=>{for(const f of['bybit-sync.js','en-vivo.js',...(pantalla?['pantalla.js']:[])])await trae(f);let vale=false;
 /* con el interruptor quitado, cerrado el último trade se deja de preguntar */
 const vig=BybitSync.vigia({linea:'',hay:()=>false,puede:()=>true,mira:async()=>{const otra=cree;cree=false;if(!pantalla&&!EnVivo._ver().pos.length&&!otra)return null;const r=await BybitSync.vistazo(uid);if(!r){vale=false;EnVivo.olvida()}else if(r.inf){vale=true;deElla=r.cerradas;eran=era();EnVivo.mirada(r.inf,{bien:r.bien,frenada:r.espera>0,ligera:true});vuelven();trajo(r.cerradas);deElla=[]}else if(r.error&&otra)cree=true;return cree&&r&&!r.error?{...r,abiertas:true}:r}});
 EnVivo.monta({pinta(){},cerro:cayo,uid:()=>Suite.uid(),hay:()=>vale||EnVivo.sabe(),ve:()=>true,pide:()=>vig.ahora({vuelve:true}),sinResultado:true});vale=EnVivo.sabe();vig.ahora({abre:true})})().catch(e=>console.warn('vivo',e));
})();
