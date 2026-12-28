/* Trading Suite · la pantalla no se apaga con un trade abierto: el interruptor, la vista oscura, cuándo sube el brillo y lo que se le dice a Android.
   Va justo después de en-vivo.js. Solo hace algo dentro de la app, donde existe AndroidPantalla (PantallaPuente.java).
   Se le dice, al cambiar y cada 5 s: 'hay' un trade abierto y confirmado · 'ojo' lo mismo, con el brillo de siempre · 'no' · y 'uso' cuando alguien escribe o vuelve.
   Contesta en qué está: 'clara' · 'oscura' · 'bateria'. La vista se pone y se quita solo con esa respuesta. suite_pantalla_v1 = '0': interruptor quitado */
(function(raiz){'use strict';
const d=raiz.document,P=raiz.AndroidPantalla,CLAVE='suite_pantalla_v1',REPITE=5000,ALTO=12e4,OTRA=3e5,ya=()=>performance.now();
/* ── el brillo ── sube 2 minutos con cada motivo nuevo. Es nuevo si no se ha visto en los 5 minutos de antes. Un cierre y su resultado lo son siempre */
let desde=-1e12;const visto={};
function alto(t,motivos){for(const k of motivos){if(!(t-(visto[k]??-1e12)<OTRA))desde=t;visto[k]=t}return t-desde<ALTO}
/* ── contra las marcas ── 2 px cada 30 s, un eje cada vez: 8 a cada lado y 20 arriba y abajo. Sale del reloj: cada vez empieza en otro sitio */
const PASO=3e4,va=(k,A)=>{const n=2*A,q=((k%n)+n)%n;return(q<=A?q:n-q)*2-A};
function sitio(ms){const n=Math.floor(ms/PASO);return[va(Math.ceil(n/2),8),va(Math.floor(n/2),20)]}

/* ── lo que se le dice a Android ── */
let puesto=true,poca=false,dicho='',cuando=0,tecleo=-1e9;try{puesto=raiz.localStorage.getItem(CLAVE)!=='0'}catch(e){}
function di(x){const t=ya();if(x===dicho&&(x==='no'||t-cuando<REPITE))return;dicho=x;cuando=t;P.postMessage(x)}
const uso=()=>P.postMessage('uso');

/* ── la vista ── una capa por encima de todo: ni hoja ni historial. Lo de debajo no se mueve ni se pinta */
let e=null,antes=null,xy='',luego=[];const NADA={estado:'',cuerpo:'',dice:'',motivos:[]},puesta=()=>!!e&&!e.classList.contains('va');
function entra(){if(puesta())return;if(e)e.remove();const a=d.activeElement;antes={a,i:null,f:null};try{antes.i=a.selectionStart;antes.f=a.selectionEnd}catch(x){}
 e=d.createElement('section');e.className='os';e.id='os';e.tabIndex=-1;e.setAttribute('role','dialog');e.setAttribute('aria-modal','true');e.setAttribute('aria-label','Tu trade, con la pantalla oscura');
 e.innerHTML='<div class="os-m"><div class="os-c"></div><div class="os-t"></div><button type="button" class="os-v">Toca para volver</button></div><p class="vh" role="status"></p>';
 e.addEventListener('click',x=>{x.preventDefault();x.stopPropagation();uso()});       // el dedo se lo queda Android; esto es para el lector de pantalla
 d.addEventListener('keydown',tecla,true);xy='';d.body.appendChild(e);raiz.EnVivo.oscura(true);raiz.EnVivo.temas();raiz.EnVivo.pinta();void e.offsetWidth;e.classList.add('on');e.focus({preventScroll:true})}
const tecla=x=>{if(!puesta())return;x.preventDefault();x.stopImmediatePropagation();if(!/^(Shift|Control|Alt|Meta)$/.test(x.key))uso()};
/* seco: la app se oculta, y al volver no se tiene que ver */
function sal(seco){if(!puesta())return;const x=e,q=antes.a;x.classList.add('va');raiz.EnVivo.pinta();x.classList.remove('on');d.removeEventListener('keydown',tecla,true);       // lo de debajo, al día antes de verse
 if(q&&q.isConnected&&q!==d.body){q.focus({preventScroll:true});if(antes.i!==null&&antes.i!==undefined)try{q.setSelectionRange(antes.i,antes.f)}catch(z){}}else x.blur();
 const fin=()=>{x.remove();if(e===x)e=null};seco===true?fin():setTimeout(fin,350);luego.splice(0).forEach(f=>f());suelta()}
/* un mensaje que llega con la vista puesta no se ve: se guarda el último y sale al volver, con su tiempo entero. Lo olvida quien quita los mensajes, o uno más nuevo que sí se enseña; que caduque el que había antes en pantalla, no */
let mensaje=null;const suelta=()=>{if(mensaje&&!puesta()&&!d.hidden){const m=mensaje;mensaje=null;raiz.Suite.toast(...m)}};
function dibuja(v,a){const p=raiz.EnVivo.pon;p(e.querySelector('.os-c'),v.estado);const t=e.querySelector('.os-t');t.classList.toggle('varias',!!v.varias);p(t,v.cuerpo);const l=e.querySelector('p.vh');if(l.textContent!==v.dice)l.textContent=v.dice;e.classList.toggle('alto',a);
 const z=raiz.devicePixelRatio||1,s=sitio(Date.now()).map(x=>Math.round(x*z)/z).join('px ')+'px';if(s!==xy){xy=s;e.querySelector('.os-m').style.translate=s}}       // píxeles enteros: la letra no se emborrona

/* Lo llama EnVivo.pinta(): cada segundo y en cuanto pasa algo. true: está puesta la vista, y no hay que pintar lo de debajo */
function late(){if(!P)return false;const v=puesta()&&(raiz.EnVivo.oscura()||NADA),a=!!v&&v!==NADA&&alto(ya(),v.motivos);if(v)dibuja(v,a);
 di(!puesto?'no':a?'ojo':raiz.EnVivo.abierta()?'hay':'no');return!!v}

/* ── el interruptor, debajo del trade en Hoy ── */
function boton(){const b=d.getElementById('sigue');if(!b)return;b.setAttribute('aria-checked',String(puesto));b.toggleAttribute('data-pausa',puesto&&poca);const t=b.querySelector('small'),x=!puesto?'Se apaga como siempre':poca?'Batería baja. Se apaga como siempre':'Mientras tengas un trade abierto';if(t.textContent!==x)t.textContent=x}

if(P){P.onmessage=m=>{const x=m.data;if(poca!==(x==='bateria')){poca=!poca;boton()}x==='oscura'?entra():sal()};
 d.addEventListener('input',()=>{const t=ya();if(t-tecleo>2000){tecleo=t;uso()}},true);
 d.addEventListener('click',x=>{if(!x.target.closest||!x.target.closest('#sigue'))return;puesto=!puesto;try{raiz.localStorage.setItem(CLAVE,puesto?'1':'0')}catch(z){}boton();raiz.EnVivo.pinta()});
 d.addEventListener('visibilitychange',()=>{d.hidden?sal(true):suelta()});
 const T=raiz.Suite.toast,quita=()=>{mensaje=null;T.quitar()},S=raiz.Suite.toast=(...m)=>{if(puesta()){mensaje=m;return}mensaje=null;S.quitar=T.quitar;try{T(...m)}finally{S.quitar=quita}};S.quitar=quita;       // suite.js se queda con el `quitar` de ese momento para cuando acabe su tiempo: el que no toca lo guardado
 const libre=raiz.Suite.cuandoLibre;raiz.Suite.cuandoLibre=f=>libre(()=>puesta()?luego.push(f):f());       // una recarga sola daría un destello en claro: espera a que vuelva
 boton()}
raiz.Pantalla={late,puesta,alto,sitio};if(typeof module!=='undefined'&&module.exports)module.exports=raiz.Pantalla;
})(typeof window!=='undefined'?window:globalThis);
