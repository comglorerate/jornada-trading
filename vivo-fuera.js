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
let caen=[],plazo=0;const acuse=new Set(),nuevas=new Set();const quita=()=>{caen=[];Suite.toast.quitar()},tapada=()=>document.hidden||!!window.Pantalla&&Pantalla.puesta(),
 acusa=()=>{if(!acuse.size||tapada())return;const l=[...acuse];acuse.clear();EnVivo.dichas([...nuevas]);nuevas.clear();BybitSync.dichos(uid,l).catch(()=>{})},
 trajo=l=>{if(!l.length||document.hidden)return;const n=EnVivo.nuevos(l);for(const x of l)acuse.add(x.s);if(n.length){n.forEach(s=>nuevas.add(s));cayo(n)}else acusa()};
function cayo(l){for(const s of l){const a=s.replace(/USDT$/,'');if(!caen.includes(a))caen.push(a)}
 const n=caen.length;Suite.toast(n>1?caen.slice(0,-1).join(', ')+' y '+caen[n-1]+' se cerraron. Míralos en Jornada.':caen[0]+' se cerró. Míralo en Jornada.',{ms:864e5});
 document.removeEventListener('pointerdown',quita,true);clearInterval(plazo);acusa();let t=0;plazo=setInterval(()=>{if(tapada())return;acusa();if(++t===16){clearInterval(plazo);document.addEventListener('pointerdown',quita,{capture:true,once:true})}},500)}
(async()=>{for(const f of['bybit-sync.js','en-vivo.js',...(pantalla?['pantalla.js']:[])])await trae(f);let vale=false;
 /* con el interruptor quitado, cerrado el último trade se deja de preguntar */
 const vig=BybitSync.vigia({linea:'',hay:()=>false,puede:()=>true,mira:async()=>{if(!pantalla&&!EnVivo._ver().pos.length)return null;const r=await BybitSync.vistazo(uid);if(!r){vale=false;EnVivo.olvida()}else if(r.inf){vale=true;EnVivo.mirada(r.inf,{bien:r.bien,frenada:r.espera>0,ligera:true});trajo(r.cerradas)}return r}});
 EnVivo.monta({pinta(){},cerro:cayo,uid:()=>Suite.uid(),hay:()=>vale,ve:()=>true,pide:()=>vig.ahora({vuelve:true}),sinResultado:true});vale=EnVivo.sabe();vig.ahora({abre:true})})().catch(e=>console.warn('vivo',e));
})();
