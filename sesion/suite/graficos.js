/* Trading Suite · gráficos. Formas en SVG, texto en HTML encima (.tx): nítido a 1x y a 3x.
   Todo entra por parámetros, en milisegundos. Forma de `d` en datosDelDia() de sesion/app.js (ESPECIFICACION 8.3). */
(function(){'use strict';
var S=window.Suite=window.Suite||{};
const H1=3600000,isD=()=>matchMedia('(min-width:1080px)').matches,R1=v=>(+v).toFixed(1),esc=s=>S.esc(s);
/* textos por defecto; con op.txt se cambian (inglés en Sesión) */
const TXT={liq:['Baja','Media','Media-alta','Alta'],finde:'Mercado de divisas cerrado',findeL:'Mercado de divisas cerrado por fin de semana',cerradoPor:'Cerrado por ',sinKz:'Sin killzones hoy',cierraA:'Cierra a las ',
 lLiq:'Liquidez cripto',lCme:'CME y funding',lSes:'Sesiones forex',lKz:'Killzones',lNas:'NASDAQ',lNews:'Noticias USD',cme:'Futuros CME',funding:'Funding',volatil:'Volátil',tranquila:'Tranquila',findeN:'Cerrado por fin de semana',
 sinNews:'Sin noticias de alto impacto hoy',sinCal:'Sin calendario guardado',aria24:'Sesiones de hoy en 24 horas',ariaT:'Tablero del día: liquidez, CME, sesiones, killzones, NASDAQ y noticias',ariaL:'Liquidez por ventana en 24 horas',ariaN:'Fases de la jornada del NASDAQ'};
const T=o=>o.txt?Object.assign({},TXT,o.txt):TXT;
const tx=(x,y,t,o={})=>{const a=o.a||'start',W=o.w||160,st=[`top:${Math.round(y)}px`,a==='start'?`left:${Math.round(x)}px`:a==='end'?`left:${Math.round(x-W)}px;width:${W}px;text-align:right`:`left:${Math.round(x-W/2)}px;width:${W}px;text-align:center`,`color:var(--${o.c||'mute'})`];
 let s=o.s;if(o.b&&isD())s=Math.max(s||0,14);if(s)st.push(`font-size:${s}px`);if(o.b)st.push(`font-weight:${o.b}`);if(o.bg)st.push('background:var(--bg);padding:0 3px;margin-left:-3px');return`<span class="tx" style="${st.join(';')}">${esc(t)}</span>`};
const caja=(w,h,shapes,labels,aria)=>`<svg viewBox="0 0 ${w} ${h}" height="${h}" role="img" aria-label="${esc(aria)}">${shapes}</svg>${labels}`;
/* barra: abierta clara; cerrada apagada con borde de 1 px que sí se ve */
const barR=(x,y,w,h,on)=>on?`<rect x="${R1(x)}" y="${y}" width="${R1(Math.max(w,1))}" height="${h}" fill="var(--bar-on)"/>`:`<rect x="${R1(x+.5)}" y="${y+.5}" width="${R1(Math.max(w-1,1))}" height="${h-1}" fill="var(--bar)" stroke="var(--ctl)"/>`;
const dentro=(tr,d)=>(tr||[]).filter(([a,b])=>b>d.lo&&a<d.hi).map(([a,b])=>({a,b,a0:Math.max(a,d.lo),b0:Math.min(b,d.hi)}));
const act=(tr,m)=>(tr||[]).some(([a,b])=>m>=a&&m<b);

/* escala de 24 h de la cabecera */
S.escala=function(el,o){if(!el)return;o=o||{};const w=el.clientWidth||innerWidth,h=12,L=o.L||0,W=L?w-L-24:w,p=S.fmt.hora(Date.now()).split(':'),n=+p[0]*60+ +p[1],st=W>900?15:30;let a='',b='';
 for(let m=st;m<1440;m+=st){const l=m%360===0?9:m%60===0?6:3,q=`M${R1(L+m/1440*W)} ${h}v${-l}`;m<=n?a+=q:b+=q}
 const x=R1(L+n/1440*W);
 el.innerHTML=`<svg viewBox="0 0 ${w} ${h}" aria-hidden="true"><path d="M0 ${h-.5}H${w}" stroke="var(--line2)"/><path d="${b}" stroke="var(--line2)"/><path d="${a}" stroke="var(--mute)"/><path d="M${x} 0V${h}" stroke="var(--mark)" stroke-width="2.5"/></svg>`};

/* eje de horas locales; esconde la hora que tape la marca */
function eje(d,L,W,y,o={}){const cada=W>760?1:3,N=Math.round((d.hi-d.lo)/H1),X=h=>L+h*H1/(d.hi-d.lo)*W;let g='',t='',ant=-1;
 for(let h=0;h<=N;h++){const hh=h===N?24:+S.fmt.hora(d.lo+h*H1,d.tz).slice(0,2);if(hh===ant)continue;ant=hh;const x=X(h);if(h&&h<N&&hh%3===0)g+=`M${R1(x)} ${o.top||0}V${y}`;
  if(hh%cada===0&&(o.hide==null||Math.abs(x-o.hide)>22)){const br=L<20;t+=tx(br&&h===0?4:br&&h===N?L+W-4:x,y+13,String(hh).padStart(2,'0'),{a:br&&h===0?'start':br&&h===N?'end':'middle',w:30})}}
 return{s:`<path d="${g}" stroke="var(--line)"/><path d="M${L} ${y+.5}H${L+W}" stroke="var(--line2)"/>`,t}}
/* solape de dos o más sesiones, entre los bordes reales */
function bandas(X,y,h,d){const E=new Set([d.lo,d.hi]);d.sesiones.forEach(q=>dentro(q.tramos,d).forEach(p=>{E.add(p.a0);E.add(p.b0)}));const v=[...E].sort((a,b)=>a-b);let s='';
 for(let i=0;i<v.length-1;i++){const m=(v[i]+v[i+1])/2,c=d.sesiones.filter(q=>act(q.tramos,m)).length;if(c>1)s+=`<rect x="${R1(X(v[i]))}" y="${y}" width="${R1(X(v[i+1])-X(v[i]))}" height="${h}" fill="var(--${c>2?'band2':'band'})"/>`}return s}
/* rótulo dentro de una barra, esquivando la marca de ahora y, al arrastrar, también la del dedo */
function enBarra(t,xa,xb,y,nx,c,s=14){if(isD())s=Math.max(s,14);const lw=t.length*s*.5+4,N=[].concat(nx),libre=x=>x>=xa+5&&x+lw<=xb+2&&!N.some(m=>m>x-5&&m<x+lw+3),x=[xa+7,...N.map(m=>m+7).sort((a,b)=>a-b),xb-7-lw].find(libre);return x==null?'':tx(x,y,t,{c,b:500,s})}
const tirador=(x,y,c)=>`<path d="M${x} ${y+1}l11 9v13h-22v-13z" fill="${c}"/><path d="M${x-3.5} ${y+12}v7M${x+3.5} ${y+12}v7" stroke="var(--bg)" stroke-width="1.6"/>`;
const marcas=(X,ahora,cur,y,yb,kn)=>{const live=cur==null,x=X(live?ahora:cur),c=live?'var(--mark)':'var(--ink)';let s=`<path d="M${R1(x)} ${y}V${yb}" stroke="var(--bg)" stroke-width="4"/><path d="M${R1(x)} ${y}V${yb+3}" stroke="${c}" stroke-width="2"/>`;
 if(!live){const r=R1(X(ahora));s=`<path d="M${r} ${y}V${yb+3}" stroke="var(--mark)" stroke-width="2" stroke-dasharray="4 3"/>`+s}return s+(kn?tirador(+R1(x),yb,c):'')};
const cerrado=(d,t,l)=>d.feriado&&!d.feriado.cierreAnticipado?t.cerradoPor+d.feriado.nombre:l?t.findeL:t.finde;

/* línea de tiempo del teléfono: 24 h a todo el ancho, sin scroll horizontal.
   op: {ahora, cur, lh, kz, txt}. Deja en el._g la geometría {L,W,lo,hi} para el arrastre.
   Devuelve false si no hay ninguna sesión hoy (Hoy omite el gráfico; Forex enseña el texto). */
S.linea24=function(el,d,o){o=o||{};const w=el.clientWidth;if(!w||!d)return;const t_=T(o),ahora=o.ahora||Date.now(),lh=o.lh||24,gp=3,X=m=>(m-d.lo)/(d.hi-d.lo)*w,c=o.cur==null?ahora:o.cur,nx=X(c),nn=o.cur==null?nx:[nx,X(ahora)];let s='',t='',y=4,hay=0;
 const h1=y+4*(lh+gp),kh=32,yA=h1+(o.kz?9+2*kh:0)+3,ax=eje(d,0,w,yA,{hide:o.kz?nx:null});
 if(o.kz)s+=bandas(X,0,h1,d);
 for(const q of d.sesiones){const on=act(q.tramos,c);for(const p of dentro(q.tramos,d)){hay=1;s+=barR(X(p.a0),y,X(p.b0)-X(p.a0),lh,on);t+=enBarra(q.nombre||q.corto,X(p.a0),X(p.b0),y+lh/2,nn,on?'bar-on-ink':'ink')}y+=lh+gp}
 el.style.display=hay||o.kz?'':'none';const lf=nx<w/2,sx=lf?nx+16:nx-16,fr=(y,m,q)=>tx(sx,y,m,{a:lf?'start':'end',w:240,c:'soft',...q});
 if(!hay)t+=fr(h1/2,cerrado(d,t_),{s:15,b:500});
 if(o.kz){y+=9;s+=`<path d="M0 ${y-6.5}H${w}" stroke="var(--line)"/>`;let k1=0;
  for(const k of d.killzones){const on=act(k.tramos,c);for(const p of dentro(k.tramos,d)){k1=1;const yy=y+(k.fila||0)*kh,x=X(p.a0),W=X(p.b0)-x;
   s+=`<rect x="${R1(x+.5)}" y="${yy+.5}" width="${R1(Math.max(W-1,1))}" height="12" fill="${on?'var(--bar-on)':'var(--bg)'}" stroke="var(${on?'--bar-on':'--ctl'})"/>`;
   for(const b of dentro(lista(k.sb).filter(b=>b[0]>=p.a&&b[1]<=p.b),d))s+=`<rect x="${R1(X(b.a0)+2)}" y="${yy+4}" width="${R1(Math.max(X(b.b0)-X(b.a0)-4,1))}" height="5" fill="var(${on?'--bar-on-ink':'--ink'})"/>`;
   const fin=x+k.corto.length*7>w-4;t+=tx(fin?w-4:x,yy+22,k.corto,{a:fin?'end':'start',c:on?'ink':'soft',b:500,bg:!fin})}}
  if(!k1)t+=fr(y+18,t_.sinKz,{s:14})}
 el._g={L:0,W:w,lo:d.lo,hi:d.hi};el.innerHTML=caja(w,yA+(o.kz?25:21),ax.s+s+marcas(X,ahora,o.cur,0,yA,o.kz),ax.t+t,t_.aria24);return!!hay};
/* sb puede venir como [a,b] o como [[a,b],…] (dos tramos si el día corta la killzone) */
function lista(v){return!v||!v.length?[]:Array.isArray(v[0])?v:[v]}

/* tablero del escritorio: todas las capas en el mismo eje. op.noticias: [{ms,titulo}] de alto impacto en USD, o null sin calendario */
S.tablero24=function(el,d,o){o=o||{};const w=el.clientWidth;if(!w||!d)return;const t_=T(o),ahora=o.ahora||Date.now(),L=132,W=w-L-24,X=m=>L+Math.max(0,Math.min(1,(m-d.lo)/(d.hi-d.lo)))*W,c=o.cur==null?ahora:o.cur,nx=X(c),nn=o.cur==null?nx:[nx,X(ahora)];let s='',t='';
 const via=(y,n)=>`<span class="lane" style="top:${y}px">${esc(n)}</span>`,yA=342,ax=eje(d,L,W,yA,{hide:nx}),hm=m=>S.fmt.hora(m,d.tz);
 s+=bandas(X,100,109,d);
 const hv=[9,19,30,41];t+=via(50,t_.lLiq);
 for(const q of d.liquidez){const on=c>=q.a&&c<q.b;for(const p of dentro([[q.a,q.b]],d)){s+=barR(X(p.a0),60-hv[q.nivel],X(p.b0)-X(p.a0)-1,hv[q.nivel],on);t+=enBarra(t_.liq[q.nivel],X(p.a0)-6,X(p.b0),60-hv[q.nivel]-9,nn,on?'ink':'mute',13.5)}}
 t+=via(80,t_.lCme);const cm=dentro(d.cme,d);for(const p of cm)s+=`<rect x="${R1(X(p.a0)+.5)}" y="72.5" width="${R1(X(p.b0)-X(p.a0)-1)}" height="15" fill="none" stroke="var(--ctl)"/>`;
 if(cm[0]&&cm[0].a0<=d.lo+H1/2)t+=tx(X(d.lo)+7,80,t_.cme,{c:'mute'});
 const nf=d.funding.find(m=>m>c);for(const m of d.funding){if(m<d.lo||m>=d.hi)continue;const x=X(m),nxt=m===nf;s+=`<path d="M${R1(x)} 73l7 7-7 7-7-7z" fill="var(--${nxt?'ink':'bg'})" stroke="var(--${nxt?'ink':'ctl'})"/>`;if(nxt)t+=x>L+W-120?tx(x-14,80,`${t_.funding} ${hm(m)}`,{c:'ink',b:500,a:'end'}):tx(x+14,80,`${t_.funding} ${hm(m)}`,{c:'ink',b:500,bg:1})}
 t+=via(115,t_.lSes);let y=103,hay=0;
 for(const q of d.sesiones){const on=act(q.tramos,c);for(const p of dentro(q.tramos,d)){hay=1;s+=barR(X(p.a0),y,X(p.b0)-X(p.a0),24,on);t+=enBarra(q.nombre||q.corto,X(p.a0),X(p.b0),y+12,nn,on?'bar-on-ink':'ink')}y+=27}
 if(!hay){const der=nx<L+W/2;t+=Math.abs(nx-L-W/2)>210?tx(L+W/2,154,cerrado(d,t_,1),{a:'middle',w:400,c:'soft',s:15,b:500}):tx(nx+(der?14:-14),154,cerrado(d,t_,1),{a:der?'start':'end',w:400,c:'soft',s:15,b:500})}
 t+=via(232,t_.lKz);let k1=0;
 for(const k of d.killzones){const on=act(k.tramos,c);for(const p of dentro(k.tramos,d)){k1=1;const yy=222+(k.fila||0)*25,x=X(p.a0),q=X(p.b0),sb=dentro(lista(k.sb).filter(b=>b[0]>=p.a&&b[1]<=p.b),d);s+=`<rect x="${R1(x+.5)}" y="${yy+.5}" width="${R1(Math.max(q-x-1,1))}" height="20" fill="${on?'var(--bar-on)':'var(--bg)'}" stroke="var(${on?'--bar-on':'--ctl'})"/>`;
  for(const b of sb)s+=`<rect x="${R1(X(b.a0)+3)}" y="${yy+17}" width="${R1(Math.max(X(b.b0)-X(b.a0)-6,1))}" height="2.5" fill="var(${on?'--bar-on-ink':'--ink'})"/>`;t+=enBarra(k.corto,x,q,yy+(sb.length?7.5:10),nn,on?'bar-on-ink':'ink',13)||(q+8+k.corto.length*7.5<L+W?tx(q+8,yy+10,k.corto,{c:'ink',b:500}):tx(x-8,yy+10,k.corto,{c:'ink',b:500,a:'end'}))}}
 if(!k1)t+=tx(L+7,232,t_.sinKz,{});
 t+=via(284,t_.lNas);const N=d.nasdaq,na=dentro(N.tramos,d),nh=N.feriado;
 for(const p of na){const on=c>=p.a&&c<p.b;s+=barR(X(p.a0),274,X(p.b0)-X(p.a0),20,on);
  for(const f of N.fases){if(f.a<p.a||f.b>p.b)continue;const g=dentro([[f.a,f.b]],d)[0];if(!g)continue;const x=X(g.a0),q=X(g.b0);
   if(f.tipo==='tranquila')s+=`<rect x="${R1(x+.5)}" y="274.5" width="${R1(q-x-1)}" height="19" fill="var(--bg)" stroke="var(--ctl)"/>`;if(f.tipo==='volatil')s+=`<rect x="${R1(x+3)}" y="289.5" width="${R1(Math.max(q-x-6,1))}" height="2.5" fill="var(--${on?'bar-on-ink':'ink'})"/>`;
   if(f.tipo!=='normal'&&q-x>44)t+=tx((x+q)/2,283,f.tipo==='volatil'?t_.volatil:t_.tranquila,{a:'middle',w:80,b:500,c:f.tipo==='tranquila'?'soft':on?'bar-on-ink':'ink'})}
  if(nh&&nh.cierreAnticipado)t+=tx(X(p.b0)+8,284,`${t_.cierraA}${hm(p.b)}, ${nh.nombre}`,{c:'soft',w:320})}
 if(!na.length)t+=tx(L+7,284,nh?t_.cerradoPor+nh.nombre:t_.findeN,{});
 t+=via(318,t_.lNews);
 if(o.noticias){const ev=o.noticias.filter(e=>e.ms>=d.lo&&e.ms<d.hi).sort((p,q)=>p.ms-q.ms);let us=L;ev.forEach((e,i)=>{const x=X(e.ms),past=e.ms<=c,nxt=ev[i+1]?X(ev[i+1].ms)-9:L+W,c1=past?{}:{c:'ink',b:500},free=(p,q)=>p>=us&&q<=nxt&&(nx<p-3||nx>q+3);s+=`<circle cx="${R1(x)}" cy="318" r="5" fill="var(--${past?'bg':'ink'})" stroke="var(--${past?'ctl':'ink'})" stroke-width="1.5"/>`;let fin=x+7;
  for(const l of[`${e.titulo} ${hm(e.ms)}`,hm(e.ms)]){const lw=l.length*(past?6.6:7.3);if(free(x+11,x+11+lw)){t+=tx(x+11,318,l,{...c1,w:300});fin=x+11+lw;break}if(free(x-11-lw,x-11)){t+=tx(x-11,318,l,{...c1,a:'end',w:300});break}}us=fin+8});
  if(!ev.length)t+=tx(L+7,318,t_.sinNews,{})}else t+=tx(L+7,318,t_.sinCal,{});
 s=`<path d="M${L} 66.500H${L+W}M${L} 94.500H${L+W}M${L} 215.500H${L+W}M${L} 304.500H${L+W}" stroke="var(--line)"/>`+s;
 el._g={L,W,lo:d.lo,hi:d.hi};el.innerHTML=caja(w,yA+25,ax.s+s+marcas(X,ahora,o.cur,0,yA,1),ax.t+t,t_.ariaT)};

/* perfil de liquidez cripto; la ventana actual entera encendida */
S.liquidez24=function(el,d,o){o=o||{};const w=el.clientWidth;if(!w||!d)return;const t_=T(o),H=92,X=m=>(m-d.lo)/(d.hi-d.lo)*w,c=o.ahora||Date.now(),nx=X(c),hv=[14,36,54,70];let s='',t='';const ax=eje(d,0,w,H,{});
 for(const q of d.liquidez){const on=c>=q.a&&c<q.b;for(const p of dentro([[q.a,q.b]],d)){s+=barR(X(p.a0),H-hv[q.nivel],X(p.b0)-X(p.a0)-1,hv[q.nivel],on);const n=t_.liq[q.nivel],lw=n.length*6.8;let lx=X(p.a0)+2;if(nx>lx-4&&nx<lx+lw+3)lx=nx+6;if(X(p.b0)-lx>lw)t+=tx(lx,H-hv[q.nivel]-9,n,{c:on?'ink':'soft',b:on?600:500})}}
 el.innerHTML=caja(w,H+21,ax.s+s+marcas(X,c,null,0,H,0),ax.t+t,t_.ariaL)};

/* fases del NASDAQ a escala. j = {a, b, fases:[{a,b,tipo}]} de la jornada en curso o la próxima */
S.nasdaqFases=function(el,j,o){o=o||{};const w=el.clientWidth;if(!w||!j)return;const t_=T(o),X=m=>(m-j.a)/(j.b-j.a)*w,n=o.ahora||Date.now(),on=n>=j.a&&n<j.b,hm=m=>S.fmt.hora(m,o.tz);let s='',t='';
 j.fases.forEach((f,i)=>{const lit=on&&n>=f.a&&n<f.b,x=X(f.a),W=X(f.b)-x,v=f.tipo;s+=v==='tranquila'&&!lit?`<rect x="${R1(x+.5)}" y="22.500" width="${R1(W-1)}" height="21" fill="var(--bg)" stroke="var(--ctl)"/>`:barR(x,22,W,22,lit);
  if(v==='volatil')s+=`<rect x="${R1(x+4)}" y="37" width="${R1(W-8)}" height="3" fill="var(--${lit?'bar-on-ink':'ink'})"/>`;
  if(v==='volatil')t+=i===0?tx(0,11,t_.volatil,{c:'soft',b:500}):tx(w,11,t_.volatil,{a:'end',c:'soft',b:500});if(v==='tranquila')t+=tx(x+W/2,11,t_.tranquila,{a:'middle',w:100,c:'soft',b:500})});
 const E=[...new Set(j.fases.flatMap(f=>[f.a,f.b]))].sort((a,b)=>a-b),M=[];
 for(const m of E){const x=X(m);if(m!==j.a&&m!==j.b&&(x<52||x>w-52||M.length&&x-X(M[M.length-1])<44||w<350&&(m===E[1]||m===E[E.length-2]&&E.length>4)))continue;M.push(m)}
 for(const m of M){const x=Math.min(Math.max(X(m),.5),w-.5);s+=`<path d="M${R1(x)} 44v5" stroke="var(--ctl)"/>`;t+=tx(m===j.a?0:m===j.b?w:X(m),59,hm(m),{a:m===j.a?'start':m===j.b?'end':'middle',w:60})}
 if(on)s+=`<path d="M${R1(X(n))} 17V49" stroke="var(--bg)" stroke-width="5"/><path d="M${R1(X(n))} 17V49" stroke="var(--mark)" stroke-width="2.500"/>`;
 el.innerHTML=caja(w,68,s,t,t_.ariaN)};

/* neto por día del mes. netos = {'01':83.5,…}; hoy = 22 o 0 si no es el mes en curso; dias = días del mes */
S.barrasMes=function(el,netos,hoy,dias){const w=el.clientWidth;if(!w)return;const N=dias||31,v=[];for(let i=1;i<=N;i++)v.push(+(netos||{})[String(i).padStart(2,'0')]||0);
 const pad=16,mx=Math.max(...v,0),mn=Math.min(...v,0),H=84,cw=(w-2*pad)/N,k=mx-mn?H/(mx-mn):0,z=k?mx*k:H-1;let s=`<path d="M${pad} ${R1(z)}H${w-pad}" stroke="var(--line2)"/>`,t='';
 v.forEach((x,i)=>{const X=pad+i*cw+1.5,h=Math.abs(x)*k;if(x)s+=`<rect x="${R1(X)}" y="${R1(x>0?z-Math.max(h,2):z)}" width="${R1(cw-3)}" height="${R1(Math.max(h,2))}" fill="var(${x>0?'--up':'--down'})"/>`;
  const n=i+1;if(n===hoy||([1,8,15,22,29].includes(n)&&Math.abs(n-hoy)>2))t+=tx(X+cw/2-1.5,H+13,n,{a:'middle',w:24,c:n===hoy?'now':'mute',b:n===hoy?600:400})});
 if(!k)t+=tx(w/2,H/2,'Aquí verás el neto de cada día',{a:'middle',w:260,c:'soft',s:14});
 el.innerHTML=caja(w,H+22,s,t,'Neto por día del mes')};

/* curva de capital. serie = [{k:'2026-12-22', c, dep, wit}]; hx = índice señalado o null; usd = función de formato. Deja el._x(px) → índice */
S.curvaCapital=function(el,q,hx,usd){const w=el.clientWidth;if(!w||!q||q.length<2)return;usd=usd||S.fmt.usd;const d=isD(),H=d?92:128,l=16,r=16,cs=q.map(p=>p.c),mx=Math.max(...cs),mn=Math.min(...cs),X=i=>l+i/(q.length-1)*(w-l-r),xk=Math.min(62/(w-l-r)*(q.length-1),q.length-1),xj=Math.min(Math.floor(xk),q.length-2),ini=[...cs.slice(0,xj+1),cs[xj]+(cs[xj+1]-cs[xj])*(xk-xj)],m1=Math.max(...ini),m0=Math.min(...ini);
 /* el importe del primer día va pegado a su punto y sin tocar la línea: debajo si la línea sube desde él, encima si baja. Arriba o abajo se le hace sitio */
 const deb=mx>mn&&m1-cs[0]>cs[0]-m0,k0=mx===mn?0:1/(mx-mn),top=!deb&&(mx-m1)*k0*(H-18)<10?20:10,bot=deb&&(m0-mn)*k0*(H-18)<16?24:8,Y=v=>mx===mn?H/2:top+(mx-v)*k0*(H-top-bot),yi=deb?Y(m0)+15:Y(m1)-13;
 const path=q.map((p,i)=>(i?'L':'M')+R1(X(i))+' '+R1(Y(p.c))).join('');let s='',t='',ult=-1e9;const mov=p=>p.dep&&p.wit?'Movim.':p.dep?'Depósito':p.wit?'Retiro':'',de=p=>{const f=S.fmt.fecha(p.k,{dia:0}),n=mov(p);return n?f+', '+n.toLowerCase():f},f0=de(q[0]),f1=de(q[q.length-1]),e0=mov(q[0])?64:0,e1=mov(q[q.length-1])?64:0;
 q.forEach((p,i)=>{if(!p.dep&&!p.wit)return;const x=X(i);s+=`<path d="M${R1(x)} ${R1(Y(p.c)+7)}V${H}" stroke="var(--ctl)"/><circle cx="${R1(x)}" cy="${R1(Y(p.c))}" r="4" fill="var(--bg)" stroke="var(--soft)" stroke-width="1.600"/>`;
  const m=p.dep?80:62;if(x-ult>66&&x>l+m+e0&&x<w-r-m-e1){t+=tx(x,H+13,mov(p),{a:'middle',w:80,c:'soft'});ult=x}});
 const i=hx==null?q.length-1:hx;s+=hx!=null?`<path d="M${R1(X(i))} 0V${H}" stroke="var(--ink)"/><circle cx="${R1(X(i))}" cy="${R1(Y(q[i].c))}" r="4.500" fill="var(--ink)" stroke="var(--bg)" stroke-width="2"/>`:`<circle cx="${R1(X(i))}" cy="${R1(Y(q[i].c))}" r="5" fill="var(--mark)" stroke="var(--bg)" stroke-width="2"/>`;
 t+=tx(l+(deb&&mov(q[0])?7:0),yi,usd(q[0].c),{c:'soft'})+tx(l,H+13,f0)+tx(w-r,H+13,f1,{a:'end'});
 el.innerHTML=caja(w,H+22,`<path d="M${l} ${H+.5}H${w-r}" stroke="var(--line2)"/><path d="${path}L${R1(X(q.length-1))} ${H}L${l} ${H}Z" fill="var(--band)"/><path d="${path}" fill="none" stroke="var(--ink)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`+s,t,'Capital en 30 días');
 el._x=x=>Math.max(0,Math.min(q.length-1,Math.round((x-l)/(w-l-r)*(q.length-1))))};

/* escala stop / entrada / beneficio. r = {loss, win, tm, tp, mult} */
S.escalaTrade=function(el,r){const w=el.clientWidth;if(!w||!r)return;const f=S.fmt,k=r.mult+1,H=30,l=1,W=w-2,X=q=>l+(q+1)/k*W;let s='';
 const paso=Math.max(1,Math.ceil(r.mult/20));for(let q=-1;q<=r.mult+.001;q+=q<0?1:paso)s+=`<path d="M${R1(X(q))} ${H-9}V${H}" stroke="var(--${q===0?'ink':'ctl'})"/>`;
 const cero=v=>Math.abs(v)<.005,fin=(u,v,p)=>`${cero(v)?'':S.tri(u)}<b style="font-weight:600;margin:0 6px 0 ${cero(v)?0:'5px'}">${cero(v)?'':u?'+':'−'}$${f.num(v)}</b><span style="color:var(--soft)">${cero(p)?'':u?'+':'−'}${f.num(p)}%</span>`,sm=((f.num(r.loss)+f.num(r.win)).length*7.4+130)>w?12:14;
 const lx=X(0),st=x=>`${x};top:8px;font-size:${sm}px;display:flex;align-items:center`,t=`<span class="tx ${cero(r.loss)?'':'down'}" style="${st('left:0')}">${fin(0,r.loss,r.tm)}</span><span class="tx ${cero(r.win)?'':'up'}" style="${st('right:0')}">${fin(1,r.win,r.tp)}</span>`+tx(0,H+13,'Stop')+(lx>70&&w-lx>150?tx(lx,H+13,'Entrada',{a:'middle',w:80}):'')+tx(w,H+13,`Beneficio ${f.num(r.mult,0,2)}R`,{a:'end'});
 el.innerHTML=caja(w,H+22,`<rect x="${R1(X(-1))}" y="${H-9}" width="${R1(X(0)-X(-1)-1)}" height="5" fill="var(--down)"/><rect x="${R1(X(0)+1)}" y="${H-9}" width="${R1(Math.max(X(r.mult)-X(0)-1,0))}" height="5" fill="var(--up)"/><path d="M${l} ${H}H${w-1}" stroke="var(--ctl)"/>`+s,t,'Escala de la operación')};
S.esEscritorio=isD;
})();
