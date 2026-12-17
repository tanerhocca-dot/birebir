/* BireBir · konu ilerlemesi (window.BBKI)
   Koç (index.html › Konular) ve öğrenci/veli (birebir.html › Analiz › Konular) ortak kullanır; uygulamadan bağımsızdır.
   BBKI.view(ctx) bağlamı:
     ders  : [{k,n,s,col,konu:[..],kw:[..]}] konusu olan dersler
     kt    : {'ds|konu': 0 başlanmadı · 1 çalışılıyor · 2 tamamlandı}
     logs  : çalışma kayıtları [{d,ds,kn,D,Y,B,x}] (aktarılanlar dahil)
     dn    : denemeler [{d,k:[{ds,kn,t:'y'|'b',n}]}]
     plan  : programdaki gelecek görevler [{d,ds,kn}]
     td    : bugün (yyyy-mm-dd)
     esc(s), yt(ds,kn) (konu anlatım videosu adresi)
     tg    : durum düğmesinin öznitelikleri (koç): function(key) → ' data-bb="ktTg" data-k="…"'; yoksa salt okunur
     plan2 : programa ekleme düğmesi (koç): function(ds,kn) → öznitelikler; yoksa gösterilmez
     me    : 1 ise öğrencinin kendi dili ("Konularım")
   Seçili ders ve süzgeç BBKI.st içinde; değişince BBKI.on() çağrılır (sayfa yeniden çizer). */
(function(){
'use strict';
var BBKI=window.BBKI={st:{ds:'',f:'all'},on:function(){}};
var ST=[['Başlanmadı','ks0'],['Çalışılıyor','ks1'],['Tamamlandı','ks2']];
function pct(a){var q=a.D+a.Y+a.B;return q?Math.round(a.D/q*100):null}
function lvl(p,q){if(p==null||q<5)return ['Az veri','lv0'];return p>=85?['Çok iyi','lv4']:p>=70?['İyi','lv3']:p>=50?['Orta','lv2']:['Zayıf','lv1']}
function days(a,b){return Math.round((new Date(b+'T12:00')-new Date(a+'T12:00'))/864e5)}
function ago(d,td){if(!d)return '';var n=days(d,td);return n<=0?'bugün':n===1?'dün':n<7?n+' gün önce':n<30?Math.floor(n/7)+' hafta önce':n<365?Math.floor(n/30)+' ay önce':'1 yıldan eski'}
function when(d,td){var n=days(td,d);return n<=0?'bugün':n===1?'yarın':new Date(d+'T12:00').toLocaleDateString('tr-TR',{day:'numeric',month:'short',weekday:'short'})}

/* ---------- veri ---------- */
BBKI.data=function(c){var K={},td=c.td;
  (c.ders||[]).forEach(function(d){(d.konu||[]).forEach(function(kn,j){var key=d.k+'|'+kn;K[key]={ds:d.k,kn:kn,no:j+1,w:(d.kw&&d.kw[j])||0,s:+(c.kt||{})[key]||0,D:0,Y:0,B:0,q:0,last:'',first:'',dnE:0,dnR:0,dnN:0,dnLast:'',plan:''}})});
  (c.logs||[]).forEach(function(l){if(l.x||!l.kn)return;var z=K[l.ds+'|'+l.kn];if(!z)return;var D=+l.D||0,Y=+l.Y||0,B=+l.B||0;z.D+=D;z.Y+=Y;z.B+=B;z.q+=D+Y+B;if(!l.im&&l.d){if(l.d>z.last)z.last=l.d;if(!z.first||l.d<z.first)z.first=l.d}});
  var DN=(c.dn||[]).filter(function(x){return !x.x}).sort(function(a,b){return (a.d||'').localeCompare(b.d||'')}),rec=DN.filter(function(x){return x.k&&x.k.length}).slice(-3);
  DN.forEach(function(x){var seen={},r=rec.indexOf(x)>=0;(x.k||[]).forEach(function(it){var z=K[it.ds+'|'+it.kn];if(!z)return;z.dnE+=+it.n||0;if(r)z.dnR+=+it.n||0;if(!seen[it.ds+'|'+it.kn]){seen[it.ds+'|'+it.kn]=1;z.dnN++}if(x.d>z.dnLast)z.dnLast=x.d})});
  (c.plan||[]).forEach(function(t){var z=K[t.ds+'|'+t.kn];if(z&&t.d>=td&&(!z.plan||t.d<z.plan))z.plan=t.d});
  Object.keys(K).forEach(function(k){var z=K[k];z.p=pct(z);z.lv=lvl(z.p,z.q);
    /* tekrar gerekenler: soru başarısı %60'ın altında ya da son 3 denemede 3+ yanlış/boş */
    z.warn=(z.q>=10&&z.p<60)||z.dnR>=3;
    z.why=z.q>=10&&z.p<60?'başarı %'+z.p:z.dnR>=3?'son '+rec.length+' denemede '+z.dnR+' yanlış/boş':'';
    z.unm=z.s===0&&z.q>0;
    z.stale=z.s===2&&!z.warn&&z.last&&days(z.last,td)>=45});
  return K};
function sum(L){var o={n:L.length,s0:0,s1:0,s2:0,w:0,D:0,Y:0,B:0,q:0};L.forEach(function(z){o['s'+z.s]++;if(z.warn)o.w++;o.D+=z.D;o.Y+=z.Y;o.B+=z.B;o.q+=z.q});o.p=pct(o);o.done=o.n?Math.round(o.s2/o.n*100):0;o.prog=o.n?Math.round((o.s2+o.s1*.5)/o.n*100):0;return o}

/* ---------- parçalar ---------- */
function ring(p,col,cap){var r=34,C=2*Math.PI*r;return '<svg class="bki-ring" viewBox="0 0 84 84" aria-hidden="true"><circle cx="42" cy="42" r="'+r+'" class="rbk"/><circle cx="42" cy="42" r="'+r+'" class="rfg" style="stroke:'+(col||'#C9A227')+';stroke-dasharray:'+(C*p/100).toFixed(1)+' '+C.toFixed(1)+'"/><text x="42" y="'+(cap?44:47)+'" text-anchor="middle">%'+p+'</text>'+(cap?'<text x="42" y="58" text-anchor="middle" class="cp">'+cap+'</text>':'')+'</svg>'}
function seg(o){if(!o.n)return '<div class="bki-seg"></div>';return '<div class="bki-seg" title="Tamamlandı '+o.s2+' · Çalışılıyor '+o.s1+' · Başlanmadı '+o.s0+'"><i class="sg2" style="width:'+(o.s2/o.n*100)+'%"></i><i class="sg1" style="width:'+(o.s1/o.n*100)+'%"></i></div>'}
function dyb(z){if(!z.q)return '<div class="bki-dyb e"></div>';return '<div class="bki-dyb" title="Doğru '+z.D+' · Yanlış '+z.Y+' · Boş '+z.B+'"><i class="xd" style="width:'+(z.D/z.q*100)+'%"></i><i class="xy" style="width:'+(z.Y/z.q*100)+'%"></i><i class="xb" style="width:'+(z.B/z.q*100)+'%"></i></div>'}
var PLAY='<svg viewBox="0 0 24 24" width="12" height="12"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>';

/* ---------- görünüm ---------- */
BBKI.view=function(c){var e=c.esc,K=BBKI.data(c),D=(c.ders||[]).filter(function(d){return d.konu&&d.konu.length});if(!D.length)return '<div class="card"><p class="mut">Bu sınıf için konu listesi yok.</p></div>';
  var all=Object.keys(K).map(function(k){return K[k]}),T=sum(all),st=BBKI.st;
  if(!D.some(function(d){return d.k===st.ds}))st.ds=D[0].k;
  var me=c.me,h='<div class="bki">';
  /* 1) genel tablo */
  var W=all.filter(function(z){return z.warn}).sort(function(a,b){return (a.p==null?101:a.p)-(b.p==null?101:b.p)||b.dnE-a.dnE}),U=all.filter(function(z){return z.unm});
  var line=me?'Toplam <b>'+T.n+'</b> konunun <b>'+T.s2+'</b> tanesini bitirdin'+(T.s1?', <b>'+T.s1+'</b> tanesi üzerinde çalışıyorsun':'')+'.':'Toplam <b>'+T.n+'</b> konunun <b>'+T.s2+'</b> tanesi tamamlandı'+(T.s1?', <b>'+T.s1+'</b> tanesi çalışılıyor':'')+'.';
  if(W.length)line+=' Tekrar edilmesi gereken <b>'+W.length+'</b> konu var: '+W.slice(0,3).map(function(z){return '<b>'+e(z.kn)+'</b>'}).join(', ')+(W.length>3?' ve diğerleri':'')+'.';
  h+='<div class="card bki-top"><div class="bki-th">'+ring(T.done,'','bitti')+'<div><h3>🧭 '+(me?'Konu ilerlemem':'Konu ilerlemesi')+'</h3><p>'+line+'</p></div></div>'+
    '<div class="bki-k"><div class="k2"><b>'+T.s2+'</b><small>✓ Tamamlandı</small></div><div class="k1"><b>'+T.s1+'</b><small>◐ Çalışılıyor</small></div><div class="k0"><b>'+T.s0+'</b><small>○ Başlanmadı</small></div><div class="kwt"><b>'+T.w+'</b><small>⚠ Tekrar gerekli</small></div></div>'+
    (c.tg&&U.length?'<p class="bki-tip">💡 <b>'+U.length+'</b> konuda soru çözülmüş ama durumu “Başlanmadı” görünüyor. Bu konuları “Çalışılıyor” ya da “Tamamlandı” olarak işaretlerseniz ilerleme doğru görünür.</p>':'')+'</div>';
  /* 2) ders kartları */
  var bal=function(m){var r=Math.ceil(D.length/m);return Math.ceil(D.length/r)};
  h+='<div class="bki-ds" role="tablist" aria-label="Dersler" style="--c1:'+bal(6)+';--c2:'+bal(4)+';--c3:'+bal(2)+'">'+D.map(function(d){var L=d.konu.map(function(kn){return K[d.k+'|'+kn]}),o=sum(L);
    return '<button role="tab" aria-selected="'+(d.k===st.ds)+'" class="bki-dc'+(d.k===st.ds?' bki-on':'')+'" data-ki="ds" data-v="'+e(d.k)+'" style="--dc:'+d.col+'"><span class="bki-dn"><b>'+e(d.s||d.n)+'</b>'+(o.w?'<span class="bki-wr" title="'+o.w+' konu tekrar gerekli">⚠ '+o.w+'</span>':'')+'<em>%'+o.done+'</em></span>'+seg(o)+'<small>'+o.s2+'/'+o.n+' tamam'+(o.p!=null?' · başarı %'+o.p:'')+'</small></button>'}).join('')+'</div>';
  /* 3) seçili dersin konuları */
  var d=D.filter(function(x){return x.k===st.ds})[0],L=d.konu.map(function(kn){return K[d.k+'|'+kn]}),o=sum(L);
  var F=[['all','Tümü',o.n],['s0','Başlanmadı',o.s0],['s1','Çalışılıyor',o.s1],['s2','Tamamlandı',o.s2],['w','⚠ Tekrar gerekli',o.w]];
  if(!F.some(function(f){return f[0]===st.f&&(f[2]||f[0]==='all')}))st.f='all';
  var V=L.filter(function(z){return st.f==='all'||(st.f==='w'?z.warn:'s'+z.s===st.f)});
  h+='<div class="card bki-l" style="--dc:'+d.col+'"><div class="bki-lh"><div><h3>'+e(d.n)+'</h3><small>'+o.s2+'/'+o.n+' konu tamamlandı'+(o.s1?' · '+o.s1+' konu çalışılıyor':'')+(o.q?' · '+o.q.toLocaleString('tr-TR')+' soru çözüldü':'')+'</small></div>'+ring(o.done,d.col)+'</div>'+
    '<div class="bki-f">'+F.map(function(f){return f[2]||f[0]==='all'?'<button class="'+(st.f===f[0]?'bki-on':'')+'" data-ki="f" data-v="'+f[0]+'">'+f[1]+' <em>'+f[2]+'</em></button>':''}).join('')+'</div>'+
    '<p class="bki-lg">'+(c.tg?'Durumu değiştirmek için soldaki düğmeye dokunun. ':'')+'Renkli çubuk çözülen soruların <i class="xd"></i> doğru · <i class="xy"></i> yanlış · <i class="xb"></i> boş dağılımıdır.</p>';
  h+=V.length?V.map(function(z){var key=z.ds+'|'+z.kn,s=ST[z.s],meta=[];
      meta.push(z.q?z.q.toLocaleString('tr-TR')+' soru · D '+z.D+' Y '+z.Y+' B '+z.B:'henüz soru çözülmedi');
      if(z.last)meta.push('son çalışma '+ago(z.last,c.td));
      var tags='';
      if(z.warn)tags+='<span class="bki-t bt-w">⚠ Tekrar gerekli'+(z.why?' · '+z.why:'')+'</span>';
      else if(z.dnE)tags+='<span class="bki-t bt-dn">📝 Denemelerde '+z.dnE+' yanlış/boş</span>';
      if(z.plan)tags+='<span class="bki-t bt-pl">📅 Programda · '+when(z.plan,c.td)+'</span>';
      if(z.stale&&!z.plan)tags+='<span class="bki-t bt-st">🔁 '+ago(z.last,c.td)+' çalışıldı, tekrar zamanı</span>';
      if(z.unm&&c.tg)tags+='<span class="bki-t bt-um">Soru çözülmüş, durumu işaretlenmemiş</span>';
      if(z.w)tags+='<span class="bki-t bt-kw">Sınavda ~'+z.w+' soru</span>';
      var btn=c.tg?'<button class="bki-s '+s[1]+'"'+c.tg(key)+' title="Durumu değiştir" aria-label="'+e(z.kn)+': '+s[0]+'. Değiştirmek için dokunun">'+s[0]+'</button>':'<span class="bki-s '+s[1]+'">'+s[0]+'</span>';
      return '<div class="bki-r'+(z.warn?' bki-wn':'')+'"><span class="bki-no">'+z.no+'</span>'+btn+
        '<div class="bki-n"><b>'+e(z.kn)+'</b><small>'+meta.join(' · ')+'</small>'+(tags?'<div class="bki-tg">'+tags+'</div>':'')+'</div>'+
        '<div class="bki-p">'+dyb(z)+'<span><b class="'+z.lv[1]+'">'+(z.p!=null?'%'+z.p:'—')+'</b><small>'+z.lv[0]+'</small></span></div>'+
        '<div class="bki-a">'+(c.plan2?'<button class="bki-pb"'+c.plan2(z.ds,z.kn)+' title="Yarınki programa ekle" aria-label="'+e(z.kn)+' konusunu programa ekle">＋📅</button>':'')+'<a class="bki-yt" href="'+c.yt(z.ds,z.kn)+'" target="_blank" rel="noopener" title="Konu anlatım videoları" aria-label="Konu anlatım videoları">'+PLAY+'</a></div></div>'}).join(''):'<p class="mut bki-e">Bu süzgeçte konu yok.</p>';
  return h+'</div></div>'};

document.addEventListener('click',function(ev){var b=ev.target.closest&&ev.target.closest('[data-ki]');if(!b)return;var k=b.dataset.ki;if(k==='ds'){BBKI.st.ds=b.dataset.v;BBKI.st.f='all'}else if(k==='f')BBKI.st.f=b.dataset.v;else return;ev.preventDefault();BBKI.on()});

/* ---------- görünüm (CSS) ---------- */
try{var css=document.createElement('style');css.textContent=
'.bki{display:flex;flex-direction:column;gap:12px}.bki .card{margin:0}.bki h3{margin:0;font-size:17px;font-weight:900}'+
'.bki-ring{width:76px;height:76px;flex:none}.bki-ring circle{fill:none;stroke-width:9}.bki-ring .rbk{stroke:color-mix(in srgb,var(--mut) 16%,transparent)}.bki-ring .rfg{stroke-linecap:round;transform:rotate(-90deg);transform-origin:42px 42px}.bki-ring text{font:900 17px/1 inherit;fill:var(--tx)}.bki-ring text.cp{font:800 10px/1 inherit;fill:var(--mut)}'+
'.bki-th{display:flex;align-items:center;gap:14px}.bki-th p{margin:4px 0 0;font-size:13.5px;line-height:1.5;color:var(--tx)}'+
'.bki-k{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin-top:12px}.bki-k>div{border-radius:14px;padding:9px 11px;background:color-mix(in srgb,var(--cc) 10%,var(--card));border:1.5px solid color-mix(in srgb,var(--cc) 35%,transparent)}.bki-k b{display:block;font-size:22px;font-weight:900;color:var(--cc)}.bki-k small{font-size:12px;font-weight:800;color:var(--mut);white-space:nowrap}'+
'.bki-k .k2{--cc:var(--ok,#23845F)}.bki-k .k1{--cc:var(--warn,#B9741F)}.bki-k .k0{--cc:var(--mut,#7D786E)}.bki-k .kwt{--cc:var(--bad,#C4503F)}'+
'.bki-tip{margin:10px 0 0;font-size:13px;padding:8px 11px;border-radius:12px;background:color-mix(in srgb,#C9A227 12%,transparent)}'+
'.bki{container-type:inline-size}.bki-ds{--c:var(--c1);display:flex;flex-wrap:wrap;gap:8px}.bki-dc{flex:1 1 calc((100% - (var(--c) - 1) * 8px) / var(--c));min-width:0;box-sizing:border-box;font:inherit;color:var(--tx);text-align:left;cursor:pointer;background:var(--card);border:1.5px solid var(--bd);border-radius:16px;padding:9px 11px;display:flex;flex-direction:column;gap:6px;border-left:5px solid var(--dc)}.bki-dc.bki-on{border-color:var(--dc);box-shadow:0 0 0 2px color-mix(in srgb,var(--dc) 30%,transparent);background:color-mix(in srgb,var(--dc) 7%,var(--card))}'+
'.bki-dn{display:flex;align-items:center;gap:6px}.bki-dn em{margin-left:auto}.bki-dn b{min-width:0;font-size:14px;font-weight:900;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.bki-dn em{font-style:normal;font-weight:900;color:var(--dc)}.bki-dc small{font-size:11.5px;font-weight:700;color:var(--mut)}.bki-dc .bki-wr{flex:none;font-size:10.5px;font-weight:900;color:var(--bad,#C4503F);background:color-mix(in srgb,var(--bad,#C4503F) 12%,transparent);border-radius:7px;padding:1px 5px;white-space:nowrap}.bki-dc small{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'+
'.bki-seg{display:flex;height:8px;border-radius:99px;overflow:hidden;background:color-mix(in srgb,var(--mut) 16%,transparent)}.bki-seg i{display:block;height:100%}.bki-seg .sg2{background:var(--ok,#23845F)}.bki-seg .sg1{background:color-mix(in srgb,var(--warn,#B9741F) 70%,#fff)}'+
'.bki-lh{display:flex;justify-content:space-between;align-items:center;gap:10px;border-left:5px solid var(--dc);padding-left:10px}.bki-lh small{font-size:12.5px;font-weight:700;color:var(--mut)}.bki-lh .bki-ring{width:60px;height:60px}'+
'.bki-f{display:flex;gap:6px;overflow-x:auto;margin:12px 0 4px;padding-bottom:2px}.bki-f button{flex:none;font:inherit;font-size:12.5px;font-weight:800;border:1.5px solid var(--bd);background:var(--card);color:var(--tx);border-radius:99px;padding:6px 11px;cursor:pointer}.bki-f button.bki-on{background:var(--tx);color:var(--card);border-color:var(--tx)}.bki-f em{font-style:normal;opacity:.65;margin-left:2px}'+
'.bki-lg{font-size:12px;color:var(--mut);margin:6px 0 4px}.bki-lg i{display:inline-block;width:9px;height:9px;border-radius:3px;vertical-align:-1px}'+
'.bki i.xd{background:var(--ok,#23845F)}.bki i.xy{background:var(--bad,#C4503F)}.bki i.xb{background:color-mix(in srgb,var(--mut) 45%,transparent)}'+
'.bki-r{display:grid;grid-template-columns:24px 112px minmax(0,1fr) 170px auto;gap:10px;align-items:center;padding:10px 0;border-top:1px solid var(--bd)}.bki-r.bki-wn .bki-n>b{color:var(--bad,#C4503F)}'+
'.bki-no{font-size:12px;font-weight:900;color:var(--mut);text-align:right}'+
'.bki-s{font:inherit;font-size:12px;font-weight:900;border-radius:99px;padding:7px 8px;text-align:center;border:1.5px solid;white-space:nowrap}button.bki-s{cursor:pointer}'+
'.bki-s.ks0{color:var(--mut);border-color:var(--bd);background:var(--card)}.bki-s.ks0:before{content:"○ "}.bki-s.ks1{color:var(--warn,#B9741F);border-color:color-mix(in srgb,var(--warn,#B9741F) 55%,transparent);background:color-mix(in srgb,var(--warn,#B9741F) 10%,var(--card))}.bki-s.ks1:before{content:"◐ "}.bki-s.ks2{color:#fff;border-color:var(--ok,#23845F);background:var(--ok,#23845F)}.bki-s.ks2:before{content:"✓ "}'+
'.bki-n{min-width:0}.bki-n>b{display:block;font-size:14.5px;font-weight:800}.bki-n>small{display:block;font-size:12px;color:var(--mut);font-weight:700;margin-top:1px}'+
'.bki-tg{display:flex;flex-wrap:wrap;gap:4px;margin-top:5px}.bki-t{font-size:11px;font-weight:800;border-radius:8px;padding:2px 7px;background:color-mix(in srgb,var(--mut) 12%,transparent);color:var(--mut)}.bki-t.bt-w{background:color-mix(in srgb,var(--bad,#C4503F) 12%,transparent);color:var(--bad,#C4503F)}.bki-t.bt-dn{background:color-mix(in srgb,#C9A227 16%,transparent);color:#8A6D12}.bki-t.bt-pl{background:color-mix(in srgb,#3B7DDD 13%,transparent);color:#2D62B0}.bki-t.bt-st{background:color-mix(in srgb,#8A5CC9 13%,transparent);color:#6E46A6}.bki-t.bt-um{background:color-mix(in srgb,var(--warn,#B9741F) 12%,transparent);color:var(--warn,#B9741F)}'+
'.bki-p{display:grid;grid-template-columns:1fr 54px;gap:8px;align-items:center}.bki-p span{text-align:right;line-height:1.1}.bki-p b{display:block;font-size:15px;font-weight:900;font-variant-numeric:tabular-nums}.bki-p small{font-size:10.5px;font-weight:800;color:var(--mut)}'+
'.bki-p .lv1{color:var(--bad,#C4503F)}.bki-p .lv2{color:var(--warn,#B9741F)}.bki-p .lv3,.bki-p .lv4{color:var(--ok,#23845F)}.bki-p .lv0{color:var(--mut)}'+
'.bki-dyb{display:flex;height:10px;border-radius:99px;overflow:hidden;background:color-mix(in srgb,var(--mut) 14%,transparent)}.bki-dyb i{display:block;height:100%}'+
'.bki-a{display:flex;gap:6px;align-items:center}.bki-pb{font:inherit;font-size:12px;font-weight:800;border:1.5px solid var(--bd);background:var(--card);color:var(--tx);border-radius:10px;padding:6px 7px;cursor:pointer}'+
'.bki-yt{width:32px;height:32px;border-radius:50%;display:grid;place-items:center;background:#E0574F;color:#fff!important;flex:none}.bki-e{text-align:center;padding:14px 0}'+
'@container (max-width:900px){.bki-ds{--c:var(--c2)}}@container (max-width:560px){.bki-ds{--c:var(--c3)}}@media (max-width:720px){.bki-k{grid-template-columns:repeat(2,minmax(0,1fr))}.bki-r{grid-template-columns:auto minmax(0,1fr) auto;grid-template-areas:"n n a" "s p p";gap:8px 10px}.bki-no{display:none}.bki-s{grid-area:s;font-size:11.5px;padding:5px 9px}.bki-n{grid-area:n}.bki-p{grid-area:p}.bki-a{grid-area:a;align-self:start}.bki-th{align-items:flex-start}.bki-ring{width:64px;height:64px}}';
document.head.appendChild(css)}catch(e){}
})();
