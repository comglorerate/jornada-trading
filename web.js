/* Solo en la web, en Jornada y en sesion/. En la app no hace nada. */
(function(){'use strict';
if(window.AndroidAuth)return;
var S=window.Suite,lee=function(k){try{return localStorage.getItem(k)||''}catch(e){return''}},zona=lee('user_tz');
/* Otra pestaña, o la página de la que se vuelve con Atrás, pueden haber cambiado el tema o la zona horaria. En Jornada la zona solo mueve la
   marca de la escala de arriba, así que basta con repintarla. El día en que se guarda sale siempre del reloj del aparato, no de esta zona.
   Sesión, además, relee la zona por su cuenta. */
function mira(){
 if((lee('theme')==='light')!==(S.tema.es()==='light'))S.tema.alternar();
 var z=lee('user_tz');if(z===zona)return;zona=z;S.reloj.ya()}
window.addEventListener('pageshow',function(e){if(e.persisted)mira()});
window.addEventListener('storage',function(e){if(!e.key||e.key==='user_tz')mira()});
/* Pulsar la página en la que ya se está sube al principio, como en la app. Con Ctrl, Cmd, Mayús, Alt u otro botón, lo normal del navegador. */
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('.sitio a[aria-current=page]');
 if(!a||e.defaultPrevented||e.button||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
 e.preventDefault();scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})});
/* Busca una versión nueva al cargar, al volver a la pestaña (cinco minutos después de la última vez, como poco) y cada hora si sigue abierta.
   Solo pregunta: si la hay, cada página decide cuándo recargarse, y nunca con algo a medio escribir. */
var MIN=60000,ultima=0;
function busca(cada){if(document.hidden||Date.now()-ultima<cada||!('serviceWorker'in navigator))return;ultima=Date.now();
 navigator.serviceWorker.getRegistration().then(function(r){return r&&r.update()}).catch(function(){})}
window.addEventListener('load',function(){busca(0)});
document.addEventListener('visibilitychange',function(){busca(5*MIN)});
setInterval(function(){busca(60*MIN)},MIN);
})();
