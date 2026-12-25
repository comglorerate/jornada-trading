/* Trading Suite · lógica común de las cuatro páginas. Un único global: Suite (ESPECIFICACION 5.3).
   Orden de carga: iconos.js, graficos.js, suite.js. */
(function(){'use strict';
var S=window.Suite=window.Suite||{},d=document,H=d.documentElement,ss=function(k,v){try{if(v===undefined)return sessionStorage.getItem(k);v===null?sessionStorage.removeItem(k):sessionStorage.setItem(k,v)}catch(e){return null}};
S.enApp=!!window.AndroidAuth;

/* ── tema (2.3) ── */
function pinta(l){H.classList.toggle('light',l);H.classList.toggle('dark',!l);var m=d.querySelector('meta[name=theme-color]');if(m)m.content=l?'#f5f6f6':'#141617';
 try{window.AndroidUi&&AndroidUi.setTheme(l?'light':'dark')}catch(e){}window.dispatchEvent(new CustomEvent('suite-tema'))}
S.tema={es:function(){return H.classList.contains('light')?'light':'dark'},alternar:function(){var l=S.tema.es()!=='light';try{localStorage.setItem('theme',l?'light':'dark')}catch(e){}pinta(l);return S.tema.es()}};
window.addEventListener('storage',function(e){if(e.key==='theme')pinta(e.newValue==='light')});

/* ── números (10.7) ── devuelve {v, ambiguo} */
S.leer=function(t){t=String(t==null?'':t).replace(/[\s\u00a0$%x]/gi,'').replace(/\u2212/g,'-');var c=t.lastIndexOf(','),p=t.lastIndexOf('.'),amb=false;
 if(c>=0&&p>=0){var mil=c>p?'.':',';t=t.split(mil).join('').replace(',','.')}
 else if(c>=0||p>=0){var s=c>=0?',':'.',q=t.split(s);if(q.length>2)t=q.slice(1).every(function(x){return x.length===3})?q.join(''):'?';else{amb=/^-?[1-9]\d{0,2}$/.test(q[0])&&/^\d{3}$/.test(q[1])&&s===',';t=q.join('.')}}
 return{v:/^-?(\d+\.?\d*|\.\d+)$/.test(t)?parseFloat(t):NaN,ambiguo:amb}};
S.leerNumero=function(t){return S.leer(t).v};

/* ── uid: también sin red, cuando Firebase no llegó a cargar (11.4) ── */
S.uid=function(){if(window._firebase&&window._firebase.authReady)return window._firebase.uid||'';
 try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(k.indexOf('firebase:authUser:')===0)return(JSON.parse(localStorage.getItem(k))||{}).uid||''}}catch(e){}return''};

/* ── historial (6.2): history.state = {n, h}; n = pasos desde Hoy, h = hojas abiertas ── */
var st=history.state||{},n=typeof st.n==='number'?st.n:(parseInt(ss('suite_nav'),10)||0),h0=st.h||0,pila=[],espera=[],cola=Promise.resolve();
ss('suite_nav',null);
if(h0)history.go(-h0);else history.replaceState({n:n,h:0},'');            // recarga con una hoja abierta: vuelve a la página
S.nav={n:function(){return n},
 abrir:function(url){ss('suite_nav',n+1);location.href=url},               // Hoy a herramienta, y [+] desde otra página
 cambiar:function(url){ss('suite_nav',n);location.replace(url)},           // herramienta a herramienta
 aHoy:function(url){var k=n+pila.length;if(k>0)history.go(-k);else location.replace(url)}};

/* ── hojas (6.4) ── */
var FOCO='a[href],button:not([disabled]),input:not([disabled]):not([type=hidden]),select,textarea,[tabindex="0"]';
function el(id){return d.getElementById(id)}
function fondo(){if(!el('scrim')){var x=d.createElement('div');x.id='scrim';x.className='scrim';d.body.appendChild(x);void x.offsetWidth}d.body.classList.toggle('sheet-on',pila.length>0)}
function quita(){var q=pila.pop(),e=el(q.id);e.classList.remove('on');fondo();setTimeout(function(){if(!pila.some(function(p){return p.id===q.id}))e.classList.add('hidden')},220);
 if(q.foco&&q.foco.isConnected)q.foco.focus({preventScroll:true});if(q.alCerrar)q.alCerrar(q.valor);if(q.foco&&q.foco.isConnected&&d.activeElement===d.body)q.foco.focus({preventScroll:true})}
window.addEventListener('popstate',function(e){var h=(e.state&&e.state.h)||0;if(h>pila.length){history.go(pila.length-h);return}while(pila.length>h)quita();espera.splice(0).forEach(function(r){r()});if(!pila.length&&libre.length)setTimeout(function(){if(!pila.length)libre.splice(0).forEach(function(f){f()})},260)});
/* ejecuta f ahora o, si hay una hoja abierta, cuando se cierren todas */
var libre=[];S.cuandoLibre=function(f){pila.length?libre.push(f):f()};
S.hoja={abierta:function(){return pila.length?pila[pila.length-1].id:''},
 abrir:function(id,op){op=op||{};return cola=cola.then(function(){var e=el(id);if(!e||pila.some(function(p){return p.id===id}))return;
  pila.push({id:id,alCerrar:op.alCerrar,foco:d.activeElement});history.pushState({n:n,h:pila.length},'');
  e.classList.remove('hidden');e.style.zIndex=50+pila.length;void e.offsetWidth;e.classList.add('on');fondo();(op.foco&&e.querySelector(op.foco)||e).focus({preventScroll:true})})},
 /* toda forma de cerrar (X, fondo, Escape, Atrás, código) termina en popstate; con id, un doble toque no cierra la hoja de debajo */
 cerrar:function(valor,id){return cola=cola.then(function(){if(!pila.length||id&&S.hoja.abierta()!==id)return;pila[pila.length-1].valor=valor;return new Promise(function(r){espera.push(r);history.back()})})},
 cerrarTodas:function(){return cola=cola.then(function(){if(!pila.length)return;return new Promise(function(r){espera.push(r);history.go(-pila.length)})})}};
d.addEventListener('click',function(e){var b=e.target.closest('[data-cerrar]');if(b||e.target.id==='scrim')S.hoja.cerrar(undefined,b?b.closest('.sheet').id:S.hoja.abierta())});
d.addEventListener('keydown',function(e){if(!pila.length)return;if(e.key==='Escape'){e.preventDefault();S.hoja.cerrar(undefined,S.hoja.abierta());return}
 if(e.key!=='Tab')return;var c=el(S.hoja.abierta()),f=[].filter.call(c.querySelectorAll(FOCO),function(x){return x.offsetParent!==null});if(!f.length)return;
 var a=d.activeElement;if(!c.contains(a)){e.preventDefault();f[0].focus();return}if(e.shiftKey&&(a===f[0]||a===c)){e.preventDefault();f[f.length-1].focus()}else if(!e.shiftKey&&a===f[f.length-1]){e.preventDefault();f[0].focus()}});

/* ── confirmar: la promesa SIEMPRE se resuelve; cerrar de cualquier modo = false (9.5) ── */
/* o: {titulo, texto, ok, no, peligro, casilla}. Con casilla, su estado queda en Suite.confirmar.casilla */
S.confirmar=function(o){return new Promise(function(r){hojaConfirmar();el('modal-title').textContent=o.titulo||'';el('modal-message').textContent=o.texto||'';
 var ok=el('modal-confirm'),no=el('modal-cancel'),ck=el('modal-suppress-checkbox');ok.textContent=o.ok||'Eliminar';no.textContent=o.no||'Conservar';ok.className='btn '+(o.peligro===false?'pri':'danger');
 ck.checked=false;el('modal-suppress').classList.toggle('hidden',!o.casilla);el('modal-suppress-text').textContent=o.casilla||'';S.confirmar.casilla=false;
 ok.onclick=function(){S.hoja.cerrar(true,'modal-overlay')};no.onclick=function(){S.hoja.cerrar(false,'modal-overlay')};      // onclick, no addEventListener: no se acumulan
 var veces=0;(function abre(){S.hoja.abrir('modal-overlay',{foco:'#modal-cancel',alCerrar:function(v){S.confirmar.casilla=ck.checked;r(v===true)}}).then(function(){if(S.hoja.abierta()!=='modal-overlay'&&!veces++)r(false)})})()})};
function hojaConfirmar(){if(el('modal-overlay'))return;var x=d.createElement('div');x.id='modal-overlay';x.className='sheet hidden';x.tabIndex=-1;x.setAttribute('role','dialog');x.setAttribute('aria-modal','true');x.setAttribute('aria-labelledby','modal-title');x.setAttribute('aria-describedby','modal-message');
 x.innerHTML='<div class="sh-h"><h2 id="modal-title"></h2><button type="button" class="ib" data-cerrar aria-label="'+(S.idioma==='en'?'Close':'Cerrar')+'">'+S.ic('x')+'</button></div><div class="sh-b" style="padding:16px"><p id="modal-message" style="font-size:16px;line-height:1.45;color:var(--soft)"></p><label id="modal-suppress" class="pw hidden" style="margin:12px -16px -16px;width:auto;border:0;border-top:1px solid var(--line)"><span class="n" id="modal-suppress-text"></span><input type="checkbox" class="vh" id="modal-suppress-checkbox"><span class="sw"></span></label></div><div class="sh-f"><button type="button" class="btn" id="modal-cancel"></button><button type="button" class="btn danger" id="modal-confirm"></button></div>';
 d.body.appendChild(x)}

/* ── teclado (6.5): por diferencia con el alto máximo visto, no por un alto fijo ── */
var maxH={};function kb(){var w=innerWidth,a=d.activeElement;maxH[w]=Math.max(maxH[w]||0,innerHeight);
 var esc=a&&a.matches&&a.matches('input:not([type=checkbox]):not([type=date]):not([type=time]):not([type=hidden]),textarea'),on=!!esc&&(maxH[w]-innerHeight>120||innerHeight<=560);
 H.classList.toggle('kb',on);H.classList.toggle('bajo',on||innerHeight<=560);if(on)a.scrollIntoView({block:'nearest'})}
window.addEventListener('resize',kb);d.addEventListener('focusin',function(){requestAnimationFrame(kb)});d.addEventListener('focusout',function(){setTimeout(kb,60)});kb();

/* ── escapar, zona e idioma ── */
S.esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
S.idioma='es';                                                             // Sesión puede ponerlo en 'en'
S.leerJSON=function(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}};
/* Una sola vez (2.1.0): el Nueva York que quedó guardado de antes vuelve a la zona del aparato. Lo que se elija después se respeta. */
S.migrarZona=function(L,sis){try{if(!sis||L.getItem('user_tz_v2'))return;L.setItem('user_tz_v2','1');if(L.getItem('user_tz')==='America/New_York'&&sis!=='America/New_York')L.removeItem('user_tz')}catch(e){}};
try{S.migrarZona(localStorage,Intl.DateTimeFormat().resolvedOptions().timeZone)}catch(e){}
var zonaOk={};
S.zona=function(){var z='';try{z=localStorage.getItem('user_tz')||''}catch(e){}
 if(z){if(!(z in zonaOk)){try{new Intl.DateTimeFormat('en-US',{timeZone:z});zonaOk[z]=true}catch(e){zonaOk[z]=false}}if(zonaOk[z])return z}
 return Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC'};

/* ── formato único (sección 1) ── */
var MES={es:['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'],en:['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']},
 MESL={es:['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'],en:['January','February','March','April','May','June','July','August','September','October','November','December']},
 DIA={es:['Dom','Lun','Mar','Mié','Jue','Vie','Sáb'],en:['Sun','Mon','Tue','Wed','Thu','Fri','Sat']},
 DIAL={es:['Domingo','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'],en:['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']};
var dtf={};function partes(ms,tz){tz=tz||S.zona();var f=dtf[tz]||(dtf[tz]=new Intl.DateTimeFormat('en-US',{timeZone:tz,hourCycle:'h23',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric',second:'numeric'})),o={};f.formatToParts(ms).forEach(function(p){o[p.type]=+p.value});o.w=new Date(Date.UTC(o.year,o.month-1,o.day)).getUTCDay();return o}
/* clave 'YYYY-MM-DD', milisegundos o Date → {y,m,d,w} */
function dia(x,tz){if(typeof x==='string'){var a=x.split('-').map(Number);return{y:a[0],m:a[1],d:a[2],w:new Date(Date.UTC(a[0],a[1]-1,a[2])).getUTCDay()}}var p=partes(+x,tz);return{y:p.year,m:p.month,d:p.day,w:p.w}}
function p2(n){return String(n).padStart(2,'0')}
function n2(v,min,max){min=min==null?2:min;return Math.abs(v).toLocaleString('en-US',{minimumFractionDigits:min,maximumFractionDigits:max==null?min:max})}
function sg(v){return v>=.005?'+':v<=-.005?'−':''}
var L=function(){return S.idioma==='en'?'en':'es'};
S.fmt={partes:partes,dia:dia,sg:sg,
 num:function(v,min,max){return(v<0&&+n2(v,min,max).replace(/,/g,'')?'−':'')+n2(v,min,max)},      // 1,234.56
 usd:function(v){return(v<=-.005?'−':'')+'$'+n2(v)},                                                // $1,843.11
 signo:function(v,modo){return sg(v)+(modo==='%'?n2(v)+'%':'$'+n2(v))},                             // +$42.50; con '%', +42.50%
 precio:function(v){v=+v;return Math.abs(v)>=100?v.toLocaleString('en-US',{maximumFractionDigits:8}):String(v)},   // 97,250
 pct:function(v,d){return S.fmt.num(v,d==null?2:d)+'%'},
 /* celdas del calendario: cinco cifras o menos */
 corto:function(v){var a=Math.abs(v),r=function(x,s){return(x<99.95?x.toFixed(1):x.toFixed(0))+s};return sg(v)+(a>=999500?r(a/1e6,'M'):a>=999.5?r(a/1e3,'k'):a>=99.95?String(Math.round(a)):n2(a,1))},
 clave:function(ms,tz){var o=dia(ms,tz);return o.y+'-'+p2(o.m)+'-'+p2(o.d)},
 /* 'Mar 22 dic'. op: {dia:0} sin día de la semana, {anio:1}, {min:1} en minúscula, {tz} */
 fecha:function(x,op){op=op||{};var o=dia(x,op.tz),l=L(),w=op.dia===0?'':DIA[l][o.w]+' ';if(op.min&&l==='es')w=w.toLowerCase();return w+o.d+' '+MES[l][o.m-1]+(op.anio?' '+o.y:'')},
 fechaLarga:function(x,op){op=op||{};var o=dia(x,op.tz),l=L();return DIAL[l][o.w]+(l==='es'?' '+o.d+' de '+MESL.es[o.m-1]:', '+o.d+' '+MESL.en[o.m-1])},
 mes:function(k){var a=String(k).split('-'),l=L(),m=MESL[l][+a[1]-1];return m.charAt(0).toUpperCase()+m.slice(1)},          // '2026-12' → Diciembre
 hora:function(ms,tz){var p=partes(+ms,tz);return p2(p.hour)+':'+p2(p.minute)},
 /* milisegundos que faltan → '1 h 40 min', '10 min', '1 d 23 h', 'ahora' */
 cuenta:function(ms){var m=Math.ceil(ms/60000);if(!(m>=1))return L()==='en'?'now':'ahora';if(m<60)return m+' min';var h=Math.floor(m/60);if(h<24)return h+' h'+(m%60?' '+(m%60)+' min':'');return Math.floor(h/24)+' d'+(h%24?' '+h%24+' h':'')}};
/* signo, triángulo y color siempre juntos. Devuelve HTML */
S.pnl=function(v,modo,x){var c=sg(v)==='+'?'up':sg(v)?'down':'';return'<b class="pnl '+c+(x?' '+x:'')+'" style="font-weight:inherit">'+(c?S.tri(c==='up'):'')+S.fmt.signo(v,modo)+'</b>'};
/* pinta una cifra principal (.num) con su triángulo, color y tamaño. color=false → en tinta y sin signo */
S.cifra=function(e,v,o){if(!e)return;o=o||{};var t=o.color===false?S.fmt.usd(v):S.fmt.signo(v,o.modo),c=o.color===false?'':sg(v)==='+'?'up':sg(v)?'down':'';if(o.color===false&&o.modo==='%')t=S.fmt.pct(v);
 e.classList.add('num');e.classList.toggle('long',t.length>11);e.classList.toggle('up',c==='up');e.classList.toggle('down',c==='down');e.innerHTML=(c?S.tri(c==='up'):'')+'<span>'+t+'</span>'};
S.impacto=function(n,texto){var a=n>=3?(L()==='en'?'High':'Alto'):n===2?(L()==='en'?'Medium':'Medio'):(L()==='en'?'Low':'Bajo');return'<span class="imp" '+(texto?'aria-hidden="true"':'role="img" aria-label="'+(L()==='en'?'Impact ':'Impacto ')+a.toLowerCase()+'"')+'>'+[1,2,3].map(function(k){return'<i class="'+(k<=n?'on':'')+'"></i>'}).join('')+'</span>'+(texto?'<span>'+a+'</span>':'')};
/* <span data-cd="ms">: la actualiza Suite.reloj() */
S.cd=function(ms){return'<span data-cd="'+ms+'">'+S.fmt.cuenta(ms-Date.now())+'</span>'};
S.aviso=function(i,html,boton,clase){return'<div class="strip '+(clase||'')+(boton?'':' solo')+'" role="'+(clase==='bad'?'alert':'status')+'">'+S.ic(i)+'<div>'+html+'</div>'+(boton||'')+'</div>'};

/* ── toast: uno a la vez, por encima de las hojas ── msg es texto, no HTML */
var tq;S.toast=function(msg,op){op=op||{};var e=el('toast');if(!e){e=d.createElement('div');e.id='toast';e.className='toast';e.setAttribute('role','status');e.setAttribute('aria-live','polite');d.body.appendChild(e);void e.offsetWidth}
 e.innerHTML='<span></span>';e.firstChild.textContent=msg;e.dataset.tipo=op.tipo||'';
 if(op.deshacer){var b=d.createElement('button');b.type='button';b.textContent=S.idioma==='en'?'Undo':'Deshacer';b.onclick=function(){S.toast.quitar();op.deshacer()};e.appendChild(b)}
 e.classList.add('on');clearTimeout(tq);tq=setTimeout(S.toast.quitar,op.ms||4500);e.onmouseenter=e.onfocusin=function(){clearTimeout(tq)};e.onmouseleave=e.onfocusout=function(){clearTimeout(tq);tq=setTimeout(S.toast.quitar,2000)}};
S.toast.quitar=function(){clearTimeout(tq);var e=el('toast');if(e){e.classList.remove('on');var b=e.querySelector('button');if(b)b.disabled=true}};

/* ── consola inferior (6.1) ──
   {actual:'hoy'|'jornada'|'sesion'|'calc', base:'../' (launcher: ''), secciones:[{id,nombre,attrs,controla}], activa, alCambiar(id), registrar()}
   attrs: atributos extra del botón ('id="jt-tab-mes"', 'data-tab-btn="forex"'). registrar solo en Jornada; en el resto [+] navega.
   Devuelve {activar(id), el}. En la web sin secciones no pinta nada. */
S.consola=function(o){var app=S.enApp,sec=o.secciones||[],base=o.base==null?'../':o.base,H_=function(x){H.style.setProperty('--deck',x+'px')},nav=d.querySelector('nav.deck')||d.createElement('nav');
 if(!app&&!sec.length){H_(0);if(nav.isConnected)nav.remove();return{activar:function(){},el:null}}
 H_(app?(sec.length?104:60):60);nav.className='deck'+(app?'':' web');nav.setAttribute('aria-label',app?'Trading Suite':S.idioma==='en'?'Sections':'Secciones');
 var mas=function(t){return t==='a'?'<a class="reg" href="'+base+'jornada/index.html#registrar" data-registrar aria-label="'+(S.idioma==='en'?'Log trade':'Registrar operación')+'">'+S.ic('plus')+'</a>':'<button type="button" class="reg" data-registrar aria-label="'+(S.idioma==='en'?'Log trade':'Registrar operación')+'">'+S.ic('plus')+'</button>'};
 var tab=function(x){var on=x.id===o.activa;return'<button type="button" role="tab" data-sec="'+x.id+'" '+(x.attrs||'')+' aria-selected="'+on+'" tabindex="'+(on?0:-1)+'"'+(x.controla?' aria-controls="'+x.controla+'"':'')+'>'+x.nombre+'</button>'},t=sec.map(tab);
 if(!app&&o.registrar)t.splice(Math.ceil(t.length/2),0,mas('b'));
 var h=sec.length?'<div class="sections" role="tablist" aria-label="'+(S.idioma==='en'?'Sections':'Secciones')+'">'+t.join('')+'</div>':'';
 if(app){var T=[['hoy','Hoy',base+'index.html'],['jornada','Jornada',base+'jornada/index.html'],0,['sesion','Sesión',base+'sesion/index.html'],['calc','Calculadora',base+'calculadora/index.html']];
  if(S.idioma==='en')T=[['hoy','Today',T[0][2]],['jornada','Journal',T[1][2]],0,['sesion','Sessions',T[3][2]],['calc','Calculator',T[4][2]]];
  h+='<div class="suite">'+T.map(function(x){return x?'<a href="'+x[2]+'" data-ir="'+x[0]+'"'+(x[0]==='hoy'?' id="__ts_home"':'')+(x[0]===o.actual?' aria-current="page"':'')+'>'+S.ic(x[0])+x[1]+'</a>':mas(o.registrar?'b':'a')}).join('')+'</div>'}
 nav.innerHTML=h;if(!nav.isConnected)d.body.appendChild(nav);
 var tabs=function(){return[].slice.call(nav.querySelectorAll('[data-sec]'))},api={el:nav,activar:function(id){tabs().forEach(function(b){var on=b.dataset.sec===id;b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1})}};
 nav.onclick=function(e){var b=e.target.closest('[data-sec]');if(b){api.activar(b.dataset.sec);if(o.alCambiar)o.alCambiar(b.dataset.sec);return}
  var r=e.target.closest('[data-registrar]');if(r){if(o.registrar){e.preventDefault();o.registrar()}else{e.preventDefault();S.nav.abrir(r.getAttribute('href'))}return}
  var a=e.target.closest('[data-ir]');if(!a||e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();var u=a.getAttribute('href');
  if(a.dataset.ir===o.actual){scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});return}
  a.dataset.ir==='hoy'?S.nav.aHoy(u):o.actual==='hoy'?S.nav.abrir(u):S.nav.cambiar(u)};
 nav.onkeydown=function(e){if(!e.target.matches('[data-sec]')||!/^(Arrow(Left|Right)|Home|End)$/.test(e.key))return;e.preventDefault();var t=tabs(),i=t.indexOf(e.target),n=e.key==='Home'?0:e.key==='End'?t.length-1:(i+(e.key==='ArrowRight'?1:-1)+t.length)%t.length;t[n].focus();t[n].click()};
 return api};
/* pantallas de 780 px o menos: las secciones se pliegan al bajar y vuelven al subir */
var ly=0;window.addEventListener('scroll',function(){var y=window.scrollY;if(y>ly+6&&y>40)H.classList.add('sec-off');else if(y<ly-6||y<20)H.classList.remove('sec-off');ly=y},{passive:true});

/* ── reloj de la página ── cada segundo: [data-clock], [data-cd], [data-cd-hasta] y, al cambiar el minuto, [data-scale] y alMinuto().
   data-scale="132" deja ese margen a la izquierda en escritorio (tablero de Sesión) */
var fMin=[],um=-1;function escalas(){[].forEach.call(d.querySelectorAll('[data-scale]'),function(e){S.escala(e,{L:S.esEscritorio()?+e.dataset.scale||0:0})})}
function tic(f){var a=Date.now(),m=Math.floor(a/60000);[].forEach.call(d.querySelectorAll('[data-cd]'),function(e){var t=S.fmt.cuenta(+e.dataset.cd-a);if(e.textContent!==t)e.textContent=t});if(m===um&&!f)return;um=m;var h=S.fmt.hora(a);[].forEach.call(d.querySelectorAll('[data-clock]'),function(e){e.textContent=h});escalas();fMin.forEach(function(g){g(a)})}
S.reloj=function(alMinuto){if(alMinuto)fMin.push(alMinuto);if(!S.reloj.t){S.reloj.t=setInterval(tic,1000);var w=innerWidth,z;window.addEventListener('resize',function(){if(innerWidth===w)return;w=innerWidth;clearTimeout(z);z=setTimeout(escalas,120)});d.addEventListener('visibilitychange',function(){if(!d.hidden)tic(1)});if(d.fonts&&d.fonts.ready)d.fonts.ready.then(escalas)}tic(1)};
S.reloj.ya=function(){tic(1)};
/* botón sol/luna: <button data-tema class="ib"> */
function temaB(){var l=S.tema.es()==='light',en=S.idioma==='en';[].forEach.call(d.querySelectorAll('[data-tema]'),function(b){if(b.classList.contains('ib'))b.innerHTML=S.ic(l?'moon':'sun');b.setAttribute('aria-label',en?(l?'Switch to dark theme':'Switch to light theme'):'Cambiar a tema '+(l?'oscuro':'claro'))});
 [].forEach.call(d.querySelectorAll('[data-tema-texto]'),function(b){b.textContent=en?(l?'Light':'Dark'):l?'Claro':'Oscuro'})}
S.tema.pintarBotones=temaB;window.addEventListener('suite-tema',temaB);d.addEventListener('click',function(e){if(e.target.closest('[data-tema]'))S.tema.alternar()});
/* iconos declarados en el HTML: <i data-ic="bell"></i> */
S.iconos=function(r){[].forEach.call((r||d).querySelectorAll('[data-ic]'),function(e){e.outerHTML=S.ic(e.dataset.ic,e.dataset.c||'')})};
function listo(){S.iconos();temaB()}d.readyState==='loading'?d.addEventListener('DOMContentLoaded',listo):listo();
})();
