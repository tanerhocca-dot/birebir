/* BireBir Kütüphanesi · salonun mevsim görünümü ve açılış saatleri (koç ekranı ve öğrenci sayfası ortak; Sınıf Pusulası'ndan uyarlandı).
   Oda j.th: 'oto' (tarihe göre) | 'kis' | 'bahar' | 'yaz' | 'guz' | 'sinav'. Katmanlar: kutup/m-*.webp (salon4 ile aynı ölçü, saydam). */
(function(){
var AD={kis:'❄️ Kış',bahar:'🌸 Bahar',yaz:'☀️ Yaz',guz:'🍂 Sonbahar',sinav:'📝 Sınav haftası'};
function mevsim(d){var m=(d||new Date()).getMonth()+1;return m===12||m<3?'kis':m<6?'bahar':m<9?'yaz':'guz'}
function css(){if(document.getElementById('kutemacss'))return;var s=document.createElement('style');s.id='kutemacss';s.textContent=
'.kuth{position:absolute;inset:0;pointer-events:none;overflow:hidden;border-radius:inherit}.kuth>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;animation:kuthIn .8s ease}@keyframes kuthIn{from{opacity:0}}'+
'.kuthp{position:absolute;inset:0;clip-path:polygon(0 0,45% 0,2.6% 23%,2.6% 68%,58% 100%,98% 68%,98% 25%,52% 0,100% 0,100% 100%,0 100%)}'+
'.kuthp i{position:absolute;top:-5%;width:var(--s);height:var(--s);border-radius:50%;background:#fff;opacity:.9;animation:kuthF var(--d) linear infinite;animation-delay:var(--w);will-change:transform}'+
'.kuth.bahar .kuthp i{background:#F9C3D4;border-radius:70% 20% 70% 20%}.kuth.guz .kuthp i{background:var(--c);border-radius:80% 10% 80% 10%}'+
'@keyframes kuthF{0%{transform:translate(0,0) rotate(0)}50%{transform:translate(22px,320px) rotate(170deg)}100%{transform:translate(-8px,640px) rotate(350deg)}}'+
'.kuths{position:absolute;left:50%;bottom:3%;transform:translateX(-50%);background:#1E1D1A;color:#FFE27D;font:800 12px BBUI,"Plus Jakarta Sans",Nunito,system-ui,sans-serif;border-radius:99px;padding:6px 13px;white-space:nowrap}'+
'@media (prefers-reduced-motion:reduce){.kuthp{display:none}}';document.head.appendChild(s)}
function uygula(root,th){var box=root&&root.querySelector('.kusc');if(!box)return;var bg=box.querySelector('img.ku2bg');if(!bg)return;
  var t=AD[th]?th:mevsim(),el=box.querySelector('.kuth');if(el&&el._t===t)return;if(el)el.remove();css();
  el=document.createElement('div');el.className='kuth '+t;el._t=t;el.setAttribute('aria-hidden','true');
  var h=t==='yaz'?'':'<img src="kutup/m-'+t+'.webp" alt="" draggable="false">';
  if(t==='kis'||t==='bahar'||t==='guz'){var n=t==='kis'?34:14,P=['#D9772F','#EBA63A','#B9552B'];h+='<div class="kuthp">';for(var i=0;i<n;i++){var s=t==='kis'?3+i%4*1.4:7+i%3*2,d=(t==='kis'?9:12)+i*1.7%7;h+='<i style="left:'+((i*37.7)%100).toFixed(1)+'%;--s:'+s.toFixed(1)+'px;--d:'+d.toFixed(1)+'s;--w:-'+((i*2.9)%d).toFixed(1)+'s;--c:'+P[i%3]+'"></i>'}h+='</div>'}
  if(t==='sinav')h+='<span class="kuths">📝 Sınav haftası · hepinize kolay gelsin</span>';
  el.innerHTML=h;bg.insertAdjacentElement('afterend',el)}
/* salon açık mı? oda j.op={m:'on'|'off'|'auto',s:[{d:[1-7],w:[['HH:MM','HH:MM']]}]} (Türkiye saati) → {o:1|0,t:'Kapanış 21:00'} */
function acik(op,now){now=now||Date.now();var L=new Date(now+3*3600e3),dw=(L.getUTCDay()+6)%7+1,mn=L.getUTCHours()*60+L.getUTCMinutes(),hm=function(s){var p=String(s||'').split(':');return (+p[0]||0)*60+(+p[1]||0)},f=function(m){return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')},DN=['','Pazartesi','Salı','Çarşamba','Perşembe','Cuma','Cumartesi','Pazar'];
  if(!op||!op.m||op.m==='on')return {o:1,t:''};if(op.m==='off')return {o:0,t:'Koç salonu kapattı'};
  /* op.s: birbirinden bağımsız zamanlayıcılar [{d:[günler],w:[[baş,bit]]}]; eski kayıtta yalnız op.d + op.w */
  var SS=op.s&&op.s.length?op.s:[{d:op.d,w:op.w}],G=function(dd){var a=[];SS.forEach(function(s){if((s.d||[]).indexOf(dd)>=0)(s.w||[]).forEach(function(x){var b=hm(x[0]),e=hm(x[1]);if(e>b)a.push([b,e])})});a.sort(function(x,y){return x[0]-y[0]});var r=[];a.forEach(function(x){var l=r[r.length-1];if(l&&x[0]<=l[1])l[1]=Math.max(l[1],x[1]);else r.push(x)});return r},T=G(dw);
  for(var i=0;i<T.length;i++)if(mn>=T[i][0]&&mn<T[i][1])return {o:1,t:'Kapanış '+f(T[i][1])};
  for(var k=0;k<8;k++){var dd=(dw-1+k)%7+1,st=G(dd).map(function(x){return x[0]}).filter(function(s){return k>0||s>mn})[0];if(st!=null)return {o:0,t:'Açılış: '+(k===0?'bugün':k===1?'yarın':DN[dd])+' '+f(st)}}
  return {o:0,t:'Açılış saati belirlenmedi'}}
window.KUTEMA={ad:AD,mevsim:mevsim,uygula:uygula,acik:acik};
})();
