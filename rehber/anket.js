/* BireBir · Ayrılış anketleri (veli ve öğrenci). Uygulamadan bağımsız: anket.html (bağlantıyla açılan sayfa)
   ve koç uygulaması (index.html › Rehberlik › Ayrılış anketi) aynı tanımı kullanır. İleride Sınıf Pusulası'na da taşınabilir.
   window.RHANKET = {anket(a), formHtml(A,c), tikla(ev,A,c), yaz(ev,A,c), temizle(A,c), dolu(A,c), sonucHtml(A,c,ad), ozet(A,c), css()}
   Cevap nesnesi c: {<k>: …} · coklu → [seçim sırası…] (+ c[k+'_x'] diğer metni) · likert → {<madde sırası>:1-5} · nps → 0-10
   · tek → seçim sırası · acik → metin · onay → 1/0 */
(function(){
'use strict';
var L5=[[1,'Hiç memnun değilim'],[2,'Memnun değilim'],[3,'Kararsızım'],[4,'Memnunum'],[5,'Çok memnunum']];
var L5o=[[1,'Hiç katılmıyorum'],[2,'Katılmıyorum'],[3,'Kararsızım'],[4,'Katılıyorum'],[5,'Tamamen katılıyorum']];
var A={
 v:{id:'v',ad:'Veli görüş ve öneri anketi',kisa:'Veli anketi',ic:'👪',sure:'3-4 dakika',
  giris:'Çocuğunuzla birlikte yürüttüğümüz koçluk süreci için teşekkür ederiz. Koçluk sürecini geliştirmek için görüşlerinizi, önerilerinizi ve varsa şikâyetlerinizi açıkça yazmanızı rica ederiz. Cevaplarınız yalnızca koçunuza ulaşır.',
  bol:[
   {k:'neden',tur:'coklu',s:'Koçluk sürecini sonlandırma nedenleriniz nelerdi?',not:'Birden fazla seçebilirsiniz.',diger:1,sec:['Maddi nedenler','Beklediğimiz akademik gelişme olmadı','Zaman ve program uyumu zorlaştı','Çocuğumun motivasyonu ve isteği azaldı','Başka bir kuruma, dershaneye ya da özel derse geçtik','Sınav dönemi bitti / hedefe ulaşıldı','İletişimden memnun kalmadık','Taşınma ya da ailevi nedenler','Koçluğa artık ihtiyaç duymuyoruz']},
   {k:'mem',tur:'likert',s:'Aşağıdaki konulardan ne kadar memnun kaldınız?',sec:L5,mad:['Koçla iletişim ve ulaşılabilirlik','Çalışma programının çocuğuma uygunluğu','Gelişimin takip edilmesi ve size raporlanması','Çocuğumun motivasyonuna ve özgüvenine katkı','Akademik başarıya (net, not) katkı','Uygulamanın (BireBir) kullanım kolaylığı','Ücret ve hizmet dengesi']},
   {k:'nps',tur:'nps',s:'Bu koçluk hizmetini bir arkadaşınıza ya da yakınınıza tavsiye etme olasılığınız nedir?',uc:['Hiç tavsiye etmem','Kesinlikle tavsiye ederim']},
   {k:'beg',tur:'acik',s:'Süreçte en çok neyi beğendiniz? En faydalı bulduğunuz şey neydi?'},
   {k:'sik',tur:'acik',s:'Şikâyetleriniz: Sizi rahatsız eden, eksik ya da yanlış bulduğunuz durumlar oldu mu?',sik:1},
   {k:'one',tur:'acik',s:'Önerileriniz: Koçluk sürecinin daha iyi olması için neyi değiştirmemizi, eklememizi ya da bırakmamızı önerirsiniz?'},
   {k:'don',tur:'tek',s:'İleride koçluk hizmetine yeniden başlamayı düşünür müsünüz?',sec:['Evet','Belki','Hayır']},
   {k:'ara',tur:'onay',s:'Görüşlerim hakkında koçun benimle iletişime geçmesini isterim.'}
  ]},
 o:{id:'o',ad:'Öğrenci görüş ve öneri anketi',kisa:'Öğrenci anketi',ic:'🎒',sure:'3 dakika',
  giris:'Koçluk sürecinde birlikte çalıştığımız için teşekkürler! Neyin işe yaradığını, neyin yaramadığını senden duymak istiyoruz. Doğru ya da yanlış cevap yok; içinden geldiği gibi, açıkça yaz. Cevapların yalnızca koçuna ulaşır.',
  bol:[
   {k:'neden',tur:'coklu',s:'Koçluğu bırakmanın nedenleri neydi?',not:'Birden fazla seçebilirsin.',diger:1,sec:['Ailem bırakmaya karar verdi','Programı uygulamakta zorlandım','Ders yüküm ve zamanım yetmedi','Yeterince fayda görmediğimi düşündüm','İsteğim ve motivasyonum azaldı','Dershaneye, kursa ya da özel derse başladım','Sınavım bitti / hedefime ulaştım','Koçumla iletişimde zorlandım']},
   {k:'mem',tur:'likert',s:'Aşağıdaki cümlelere ne kadar katılıyorsun?',sec:L5o,mad:['Koçumla rahatça konuşabildim','Haftalık program bana uygundu, gerçekçiydi','Görevlerin zorluğu bana göreydi','Koçluk ders çalışma isteğimi artırdı','Nasıl çalışacağımı (yöntem, teknik) öğrendim','Netlerimde ve notlarımda gelişme oldu','Öğrenci sayfasını (uygulamayı) kullanmak kolaydı']},
   {k:'nps',tur:'nps',s:'Bu koçluğu bir arkadaşına önerir misin?',uc:['Asla önermem','Kesinlikle öneririm']},
   {k:'beg',tur:'acik',s:'Sana en çok ne iyi geldi, en faydalı ne oldu?'},
   {k:'sik',tur:'acik',s:'Hoşuna gitmeyen, zorlandığın ya da şikâyet etmek istediğin bir şey oldu mu?',sik:1},
   {k:'one',tur:'acik',s:'Koçluk nasıl daha iyi olurdu? Ne değişmeli, ne eklenmeli?'},
   {k:'don',tur:'tek',s:'İleride yeniden koçluk almak ister misin?',sec:['Evet','Belki','Hayır']}
  ]}
};
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function anket(a){return A[a]||null}
/* ---------- form (anket.html) ---------- */
function formHtml(X,c){c=c||{};var n=0;return '<div class="ankf" data-ank="'+X.id+'">'+X.bol.map(function(q){n++;var h='<div class="ankq" data-k="'+q.k+'"><p class="ankt"><i>'+n+'</i><span>'+esc(q.s)+(q.not?' <small>'+esc(q.not)+'</small>':'')+'</span></p>';
  if(q.tur==='coklu'){var cur=c[q.k]||[];h+='<div class="ankch">'+q.sec.map(function(s,i){return '<button type="button" class="ankc'+(cur.indexOf(i)>=0?' on':'')+'" data-q="'+q.k+'" data-i="'+i+'">'+esc(s)+'</button>'}).join('')+'</div>';
    if(q.diger)h+='<input class="anki" data-x="'+q.k+'_x" maxlength="200" placeholder="Diğer (yazınız)" value="'+esc(c[q.k+'_x']||'')+'">'}
  else if(q.tur==='likert'){var cv=c[q.k]||{};h+='<div class="ankl">'+q.mad.map(function(m,i){return '<div class="anklm"><b>'+esc(m)+'</b><div class="ankls">'+q.sec.map(function(s){return '<button type="button" class="ankb'+(+cv[i]===s[0]?' on':'')+'" data-q="'+q.k+'" data-m="'+i+'" data-v="'+s[0]+'" title="'+esc(s[1])+'"><em>'+s[0]+'</em><span>'+esc(s[1])+'</span></button>'}).join('')+'</div></div>'}).join('')+'</div>'}
  else if(q.tur==='nps'){h+='<div class="ankn">'+[0,1,2,3,4,5,6,7,8,9,10].map(function(v){return '<button type="button" class="ankb'+(c[q.k]===v?' on':'')+'" data-q="'+q.k+'" data-v="'+v+'">'+v+'</button>'}).join('')+'</div><div class="ankne"><span>'+esc(q.uc[0])+'</span><span>'+esc(q.uc[1])+'</span></div>'}
  else if(q.tur==='tek'){h+='<div class="ankch">'+q.sec.map(function(s,i){return '<button type="button" class="ankc'+(c[q.k]===i?' on':'')+'" data-q="'+q.k+'" data-i="'+i+'">'+esc(s)+'</button>'}).join('')+'</div>'}
  else if(q.tur==='acik'){h+='<textarea class="anki" data-x="'+q.k+'" rows="3" maxlength="1500" placeholder="Yazınız…">'+esc(c[q.k]||'')+'</textarea>'}
  else if(q.tur==='onay'){h+='<button type="button" class="ankc ankok'+(c[q.k]?' on':'')+'" data-q="'+q.k+'">'+(c[q.k]?'✓ ':'')+'Evet, iletişime geçilsin</button>'}
  return h+'</div>'}).join('')+'</div>'}
function soru(X,k){return X.bol.filter(function(q){return q.k===k})[0]}
/* tıklama: değiştiyse true */
function tikla(ev,X,c){var b=ev.target.closest('[data-q]');if(!b)return false;var q=soru(X,b.dataset.q);if(!q)return false;
  if(q.tur==='coklu'){var L=c[q.k]=Array.isArray(c[q.k])?c[q.k]:[],i=+b.dataset.i,p=L.indexOf(i);if(p>=0)L.splice(p,1);else L.push(i);b.classList.toggle('on',p<0);return true}
  if(q.tur==='tek'){var j=+b.dataset.i;c[q.k]=c[q.k]===j?null:j;b.parentNode.querySelectorAll('.ankc').forEach(function(x){x.classList.toggle('on',+x.dataset.i===c[q.k])});return true}
  if(q.tur==='likert'){var O=c[q.k]=c[q.k]&&typeof c[q.k]==='object'?c[q.k]:{},m=b.dataset.m;O[m]=+b.dataset.v;b.parentNode.querySelectorAll('.ankb').forEach(function(x){x.classList.toggle('on',x===b)});return true}
  if(q.tur==='nps'){c[q.k]=+b.dataset.v;b.parentNode.querySelectorAll('.ankb').forEach(function(x){x.classList.toggle('on',x===b)});return true}
  if(q.tur==='onay'){c[q.k]=c[q.k]?0:1;b.classList.toggle('on',!!c[q.k]);b.textContent=(c[q.k]?'✓ ':'')+'Evet, iletişime geçilsin';return true}
  return false}
function yaz(ev,X,c){var t=ev.target.closest('[data-x]');if(!t)return false;c[t.dataset.x]=String(t.value||'').slice(0,1500);return true}
/* gelen cevabı tanıma göre süzer (koç tarafı, güvenlik) */
function temizle(X,c){var o={};if(!c||typeof c!=='object')return o;X.bol.forEach(function(q){var v=c[q.k];
  if(q.tur==='coklu'){if(Array.isArray(v))o[q.k]=v.map(Number).filter(function(i,p,a){return i>=0&&i<q.sec.length&&a.indexOf(i)===p});var x=c[q.k+'_x'];if(q.diger&&typeof x==='string'&&x.trim())o[q.k+'_x']=x.trim().slice(0,200)}
  else if(q.tur==='likert'){if(v&&typeof v==='object'){var r={};Object.keys(v).forEach(function(i){var n=+v[i];if(+i>=0&&+i<q.mad.length&&n>=1&&n<=5)r[+i]=n});o[q.k]=r}}
  else if(q.tur==='nps'){var n=+v;if(v!==null&&v!==''&&n>=0&&n<=10)o[q.k]=Math.round(n)}
  else if(q.tur==='tek'){var j=+v;if(v!==null&&v!==''&&j>=0&&j<q.sec.length)o[q.k]=j}
  else if(q.tur==='acik'){if(typeof v==='string'&&v.trim())o[q.k]=v.trim().slice(0,1500)}
  else if(q.tur==='onay'){if(v)o[q.k]=1}});return o}
function dolu(X,c){var n=0;X.bol.forEach(function(q){var v=c[q.k];if(q.tur==='coklu'?(v&&v.length)||c[q.k+'_x']:q.tur==='likert'?v&&Object.keys(v).length:q.tur==='onay'?0:v!=null&&v!=='')n++});return n}
/* ---------- koç tarafı ---------- */
function ozet(X,c){var r={},m=soru(X,'mem'),M=c.mem||{},ks=Object.keys(M);
  if(ks.length)r.mem=Math.round(ks.reduce(function(s,k){return s+M[k]},0)/ks.length*10)/10;
  if(c.nps!=null){r.nps=c.nps;r.npsT=c.nps>=9?'Destekçi':c.nps>=7?'Kararsız':'Memnun değil'}
  var nd=soru(X,'neden');r.neden=(c.neden||[]).map(function(i){return nd.sec[i]});if(c.neden_x)r.neden.push('Diğer: '+c.neden_x);
  var dn=soru(X,'don');if(c.don!=null)r.don=dn.sec[c.don];r.sik=!!c.sik;r.ara=!!c.ara;return r}
function renk(v){return v>=4?'#2E9E6A':v>=3?'#E0A526':'#D9534F'}
function sonucHtml(X,c){var z=ozet(X,c),h='<div class="anks">';
  h+='<div class="ankst">'+(z.mem!=null?'<span style="--c:'+renk(z.mem)+'"><b>'+String(z.mem).replace('.',',')+'</b><small>Memnuniyet / 5</small></span>':'')+(z.nps!=null?'<span style="--c:'+(z.nps>=9?'#2E9E6A':z.nps>=7?'#E0A526':'#D9534F')+'"><b>'+z.nps+'</b><small>Tavsiye / 10 · '+z.npsT+'</small></span>':'')+(z.don?'<span style="--c:'+(z.don==='Evet'?'#2E9E6A':z.don==='Belki'?'#E0A526':'#8C8370')+'"><b>'+esc(z.don)+'</b><small>Yeniden başlar mı?</small></span>':'')+'</div>';
  if(z.ara)h+='<p class="ankw">📞 Görüşleri hakkında sizinle iletişime geçilmesini istiyor.</p>';
  X.bol.forEach(function(q){var v=c[q.k];
    if(q.tur==='coklu'){if(z.neden.length)h+='<div class="anksb"><b>'+esc(q.s)+'</b><ul>'+z.neden.map(function(t){return '<li>'+esc(t)+'</li>'}).join('')+'</ul></div>'}
    else if(q.tur==='likert'&&v&&Object.keys(v).length){h+='<div class="anksb"><b>'+esc(q.s)+'</b>'+q.mad.map(function(m,i){var n=v[i];if(!n)return '';return '<div class="anklr"><span>'+esc(m)+'</span><i><em style="width:'+(n*20)+'%;background:'+renk(n)+'"></em></i><small>'+esc(q.sec[n-1][1])+'</small></div>'}).join('')+'</div>'}
    else if(q.tur==='acik'&&v)h+='<div class="anksb'+(q.sik?' sik':'')+'"><b>'+esc(q.s)+'</b><p>'+esc(v).replace(/\n/g,'<br>')+'</p></div>'});
  return h+'</div>'}
/* yazdırma / PDF için düz satırlar */
function satirlar(X,c){var z=ozet(X,c),R=[];if(z.mem!=null)R.push(['Ortalama memnuniyet',String(z.mem).replace('.',',')+' / 5']);if(z.nps!=null)R.push(['Tavsiye puanı',z.nps+' / 10 ('+z.npsT+')']);if(z.don)R.push(['Yeniden başlar mı?',z.don]);if(z.neden.length)R.push(['Ayrılma nedenleri',z.neden.join('; ')]);
  X.bol.forEach(function(q){if(q.tur==='acik'&&c[q.k])R.push([q.s,c[q.k]])});if(z.ara)R.push(['İletişim','Koçun iletişime geçmesini istiyor']);return R}
var CSSD=0;
function css(){if(CSSD||typeof document==='undefined')return;CSSD=1;var s=document.createElement('style');s.id='ankcss';s.textContent=
 '.ankq{padding:14px 0;border-top:1px solid #EFE6D0}.ankq:first-child{border-top:0}.ankt{display:flex;gap:10px;margin:0 0 10px;font-weight:600;font-size:16px;line-height:1.4}.ankt i{flex:none;font-style:normal;width:26px;height:26px;border-radius:50%;background:#FBDD86;color:#5E4A10;display:grid;place-items:center;font-size:13px;font-weight:700}.ankt small{display:block;font-weight:400;color:#8C8370;font-size:12.5px;margin-top:2px}'+
 '.ankch{display:flex;flex-wrap:wrap;gap:7px}.ankc{all:unset;box-sizing:border-box;cursor:pointer;padding:9px 13px;border-radius:14px;border:1.5px solid #E8DDC2;background:#fff;font-weight:500;font-size:14px;line-height:1.3;color:#3A3325;-webkit-tap-highlight-color:transparent}.ankc.on{background:linear-gradient(135deg,#FFF3C9,#FBDD86);border-color:#E0A526;color:#5E4A10}'+
 '.anki{display:block;width:100%;box-sizing:border-box;margin-top:8px;padding:11px 12px;border-radius:12px;border:1.5px solid #E8DDC2;background:#fff;font:inherit;font-size:15px;resize:vertical}.anki:focus{outline:none;border-color:#E0A526}'+
 '.ankl{display:flex;flex-direction:column;gap:12px}.anklm b{display:block;font-size:14px;font-weight:500;margin-bottom:6px;color:#3A3325}.ankls{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:5px}'+
 '.ankb{all:unset;box-sizing:border-box;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-height:44px;padding:5px 2px;border-radius:12px;border:1.5px solid #E8DDC2;background:#fff;text-align:center;font-weight:600;color:#3A3325;-webkit-tap-highlight-color:transparent}.ankb em{font-style:normal;font-size:15px}.ankb span{font-size:10px;font-weight:500;line-height:1.1;color:#8C8370}.ankb.on{background:linear-gradient(135deg,#FFF3C9,#FBDD86);border-color:#E0A526}.ankb.on span{color:#5E4A10}'+
 '.ankn{display:grid;grid-template-columns:repeat(11,minmax(0,1fr));gap:4px}.ankn .ankb{min-height:40px;font-size:14px;padding:0}.ankne{display:flex;justify-content:space-between;font-size:11.5px;color:#8C8370;margin-top:5px;gap:10px}'+
 '@media(max-width:420px){.ankb span{display:none}.ankls .ankb{min-height:40px}}'+
 '.anks{font-family:inherit;color:#2B2618;display:flex;flex-direction:column;gap:10px}.ankst{display:flex;flex-wrap:wrap;gap:8px}.ankst span{flex:1;min-width:110px;padding:10px 12px;border-radius:14px;background:#fff;border:1px solid #EFE6D0;border-left:4px solid var(--c)}.ankst b{display:block;font-size:22px;font-weight:700;color:var(--c)}.ankst small{font-size:12px;color:#8C8370;font-weight:500}'+
 '.ankw{margin:0;padding:8px 12px;border-radius:12px;background:#EAF3FF;color:#1E4E8C;font-weight:600;font-size:13.5px}'+
 '.anksb{padding:10px 12px;border-radius:12px;background:#FFFCF3;border:1px solid #F1E7CC}.anksb>b{display:block;font-size:13px;font-weight:600;color:#8A6D12;margin-bottom:6px}.anksb p{margin:0;line-height:1.5;color:#2B2618;font-weight:400}.anksb ul{margin:0;padding-left:20px;line-height:1.5;color:#2B2618;font-weight:400}.anksb.sik{background:#FDF1EF;border-color:#F2CFC8}.anksb.sik>b{color:#8E2C1E}'+
 '.anklr{display:grid;grid-template-columns:minmax(0,1.4fr) 80px minmax(0,.9fr);gap:8px;align-items:center;font-size:13px;font-weight:400;color:#2B2618;padding:3px 0}.anklr i{height:8px;border-radius:9px;background:#F1EBDD;overflow:hidden}.anklr em{display:block;height:100%;border-radius:9px}.anklr small{color:#6E6350;font-weight:500}';
 document.head.appendChild(s)}
window.RHANKET={surum:'2026-12-15',anketler:A,anket:anket,formHtml:formHtml,tikla:tikla,yaz:yaz,temizle:temizle,dolu:dolu,ozet:ozet,sonucHtml:sonucHtml,satirlar:satirlar,css:css,esc:esc};
})();
