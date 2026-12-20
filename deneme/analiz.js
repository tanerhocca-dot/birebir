/* BireBir · deneme analizi eklentileri (window.BBDA)
   Koç (index.html) ve öğrenci/veli (birebir.html) sayfaları ortak kullanır; uygulamadan bağımsızdır.
   Her işlev bir bağlam (ctx) alır:
     D      : denemeler, tarihe göre eski → yeni
     ders   : [{k,n,s,q,col}] (o an geçerli sınavın dersleri)
     net(x,k), tot(x), puan(x), coef(d) (dersin puan katsayısı; puan yoksa 0)
     fmt(n), esc(s), fd(iso, opts)
   Durum BBDA.st içinde tutulur; seçim değişince BBDA.on() çağrılır (sayfa yeniden çizer). */
(function(){
'use strict';
var BBDA=window.BBDA={st:{cmp:[],kz:'all',kzAll:0},on:function(){}};
var COL=['#3B7DDD','#E9A23B','#2E9E6A','#C04A7A'];
function r2(v){return Math.round(v*100)/100}
function avg(a){return a.length?a.reduce(function(s,v){return s+v},0)/a.length:null}
function fold(s){return String(s||'').toLocaleLowerCase('tr-TR').replace(/[^a-z0-9çğıöşü]+/g,' ').trim()}
function dlt(c,v){if(v==null||isNaN(v))return '';v=r2(v);return '<span class="bda-d '+(v>0?'up':v<0?'dn':'eq')+'">'+(v>0?'▲ ':v<0?'▼ ':'±')+c.fmt(Math.abs(v))+'</span>'}
/* 75 soruluk denemede (x.f=75) ham doğru/yanlış/boş x.r75'te; net ve puan x.r'deki 90'lık karşılıktan */
function dyb(x,d){var f=x.f===75&&x.r75,r=(f?x.r75:x.r||{})[d.k];if(!r||(r[0]===''&&r[1]===''))return null;var q=f?({tr:15,mat:15,fen:15}[d.k]||d.q):d.q,D=+r[0]||0,Y=+r[1]||0,B=r[2]===''||r[2]==null?Math.max(0,q-D-Y):+r[2];return [D,Y,B]}
function valid(c){return c.D.filter(function(x){return c.tot(x)!=null})}
function sh(c,x){return c.fd(x.d,{day:'numeric',month:'short'})}

/* ---------- 1) Seçilen 2-4 denemeyi karşılaştırma ---------- */
BBDA.cmpSel=function(c){var V=valid(c),ids=V.map(function(x){return x.id}),S=BBDA.st.cmp.filter(function(id){return ids.indexOf(id)>=0});
  if(S.length<2)S=ids.slice(-2);BBDA.st.cmp=S.slice();
  return V.filter(function(x){return S.indexOf(x.id)>=0})};
BBDA.cmp=function(c){var V=valid(c);if(V.length<2)return '<div class="card bda"><div class="bda-h"><b>⚖️ Denemeleri karşılaştır</b></div><p class="mut">Karşılaştırma için en az 2 deneme gerekir.</p></div>';
  var S=BBDA.cmpSel(c),sel=BBDA.st.cmp,cl=function(x){return COL[S.indexOf(x)]||COL[0]};
  var h='<div class="card bda bda-cmp"><div class="bda-h"><b>⚖️ Denemeleri karşılaştır</b><small>2-4 deneme seçin · en fazla 4</small></div>';
  h+='<div class="bda-chips">'+V.slice().reverse().map(function(x){var on=sel.indexOf(x.id)>=0;return '<button type="button" class="bda-chip'+(on?' on':'')+'" data-bbda="cmp" data-id="'+c.esc(x.id)+'"'+(on?' style="--cc:'+cl(x)+'"':'')+'><b>'+c.esc(x.n||'Deneme')+'</b><small>'+sh(c,x)+'</small></button>'}).join('')+'</div>';
  /* toplam net ve puan kutuları */
  var f=S[0],l=S[S.length-1];
  h+='<div class="bda-tot" style="--n:'+S.length+'">'+S.map(function(x,i){var t=c.tot(x),p=c.puan(x);return '<div style="--cc:'+cl(x)+'"><small>'+c.esc(x.n||'Deneme')+' · '+sh(c,x)+'</small><b>'+c.fmt(t)+' <i>net</i></b>'+(i?dlt(c,t-c.tot(S[i-1])):'<span class="bda-d eq">ilk</span>')+(p!=null?'<em>'+c.fmt(p)+' puan</em>':'')+'</div>'}).join('')+'</div>';
  /* ders ders */
  var R=c.ders.filter(function(d){return S.some(function(x){return c.net(x,d.k)!=null})}),ch=[];
  h+='<div class="bda-rows">'+R.map(function(d){var N=S.map(function(x){return c.net(x,d.k)}),Vn=N.filter(function(v){return v!=null}),mx=Vn.length?Math.max.apply(0,Vn):null,a=c.net(f,d.k),b=c.net(l,d.k);if(a!=null&&b!=null)ch.push([d,b-a,a,b]);
    return '<div class="bda-row"><div class="bda-rn" style="--dc:'+d.col+'"><b>'+c.esc(d.n)+'</b>'+(a!=null&&b!=null?dlt(c,b-a):'')+'</div><div class="bda-bars">'+S.map(function(x,i){var n=N[i],r=dyb(x,d);return '<div class="bda-bar" style="--cc:'+cl(x)+'"><span class="bda-bt"><i style="width:'+(n==null?0:Math.max(0,Math.min(100,n/d.q*100)))+'%"></i></span><b class="'+(n!=null&&n===mx&&Vn.length>1?'best':'')+'">'+(n==null?'—':c.fmt(n))+'</b><small>'+(r?r[0]+'D '+r[1]+'Y '+r[2]+'B':'girilmedi')+'</small></div>'}).join('')+'</div></div>'}).join('')+'</div>';
  /* çıkarımlar */
  var ins=[];ch.sort(function(x,y){return y[1]-x[1]});
  var up=ch.filter(function(x){return x[1]>0.01}),dn=ch.filter(function(x){return x[1]<-0.01}).reverse();
  var dt=c.tot(l)-c.tot(f);ins.push(['📝','İlk seçilen denemeden ('+c.esc(f.n||'Deneme')+') son seçilene toplam net '+(dt>0?'<b>'+c.fmt(r2(dt))+' arttı</b>':dt<0?'<b>'+c.fmt(r2(-dt))+' düştü</b>':'değişmedi')+'.']);
  if(up.length)ins.push(['📈','En çok gelişen: '+up.slice(0,3).map(function(x){return '<b>'+c.esc(x[0].n)+'</b> (+'+c.fmt(r2(x[1]))+')'}).join(', ')+'.']);
  if(dn.length)ins.push(['📉','Geriye giden: '+dn.slice(0,3).map(function(x){return '<b>'+c.esc(x[0].n)+'</b> (−'+c.fmt(r2(-x[1]))+')'}).join(', ')+'.']);
  var wy=function(x){var y=0,b=0;R.forEach(function(d){var r=dyb(x,d);if(r){y+=r[1];b+=r[2]}});return [y,b]},w0=wy(f),w1=wy(l);
  if(w0[0]!==w1[0]||w0[1]!==w1[1])ins.push(['🔍','Yanlış '+w0[0]+' → '+w1[0]+', boş '+w0[1]+' → '+w1[1]+'.']);
  /* ortak hatalı kazanımlar */
  var Q=S.filter(function(x){return x.q&&x.q.length});if(Q.length>=2){var K={};Q.forEach(function(x,i){x.q.forEach(function(q){if(q.s==='d')return;var k=q.ds+'|'+fold(q.kz||q.kn),z=K[k]=K[k]||{kz:q.kz||q.kn,ds:q.ds,s:{}};z.s[i]=1})});
    var com=Object.keys(K).map(function(k){return K[k]}).filter(function(z){return Object.keys(z.s).length>=2}).sort(function(a,b){return Object.keys(b.s).length-Object.keys(a.s).length});
    if(com.length)ins.push(['🔄','Birden çok denemede hatalı kazanım: '+com.slice(0,5).map(function(z){return '<b>'+c.esc(z.kz)+'</b> ('+Object.keys(z.s).length+')'}).join(', ')+(com.length>5?' ve '+(com.length-5)+' tane daha':'')+'.'])}
  h+='<div class="bda-ins">'+ins.map(function(i){return '<p><span>'+i[0]+'</span><span>'+i[1]+'</span></p>'}).join('')+'</div>';
  return h+'</div>'};

/* ---------- 2) Birikimli kazanım analizi ---------- */
BBDA.kzData=function(c,D){var K={},src=(D||c.D).filter(function(x){return x.q&&x.q.length});src.forEach(function(x,i){x.q.forEach(function(q){var k=q.ds+'|'+fold(q.kz||q.kn),z=K[k]=K[k]||{ds:q.ds,kz:q.kz||q.kn,n:0,y:0,b:0,e:{},seen:{}};z.n++;z.seen[i]=1;if(q.s==='y')z.y++;else if(q.s==='b')z.b++;if(q.s!=='d')z.e[i]=(z.e[i]||0)+1})});
  return {src:src,L:Object.keys(K).map(function(k){var z=K[k];z.err=z.y+z.b;z.dn=Object.keys(z.e).length;z.sn=Object.keys(z.seen).length;z.pct=Math.round((z.n-z.err)/z.n*100);return z})}};
BBDA.kzCum=function(c,o){o=o||{};var X=BBDA.kzData(c),src=X.src;
  var h='<div class="card bda bda-kz"><div class="bda-h"><b>🧩 Kazanım karnesi · tüm denemeler</b><small>'+src.length+' denemenin soru soru kazanım verisi</small></div>';
  if(src.length<2)return o.quiet&&!src.length?'':h+'<p class="mut">'+(src.length?'Şu an yalnız 1 denemede kazanım tablosu var. ':'')+'Kazanım (konu analizi) tablosu olan denemeler PDF’ten eklendikçe burada hangi kazanımın kaç denemede yanlış çıktığı birikerek görünür.</p></div>';
  var ds=BBDA.st.kz,dl=c.ders.filter(function(d){return X.L.some(function(z){return z.ds===d.k})});if(ds!=='all'&&!dl.some(function(d){return d.k===ds}))ds='all';
  var L=X.L.filter(function(z){return ds==='all'||z.ds===ds}),E=L.filter(function(z){return z.err}).sort(function(a,b){return b.dn-a.dn||b.err-a.err||a.pct-b.pct}),rep=E.filter(function(z){return z.dn>=2}).length,ok=L.filter(function(z){return !z.err&&z.sn>=2}).length;
  h+='<div class="bda-k4"><div><b>'+L.length+'</b><small>kazanım</small></div><div><b>'+E.length+'</b><small>hatalı</small></div><div><b>'+rep+'</b><small>tekrarlayan hata</small></div><div><b>'+ok+'</b><small>hep doğru (2+ deneme)</small></div></div>';
  h+='<div class="bda-chips sm"><button type="button" class="bda-chip'+(ds==='all'?' on':'')+'" data-bbda="kz" data-v="all">Tümü</button>'+dl.map(function(d){return '<button type="button" class="bda-chip'+(ds===d.k?' on':'')+'" data-bbda="kz" data-v="'+d.k+'" style="--cc:'+d.col+'">'+c.esc(d.s||d.n)+'</button>'}).join('')+'</div>';
  if(!E.length)return h+'<p class="bda-ok">Bu seçimde hatalı kazanım yok 🎉</p></div>';
  var lim=BBDA.st.kzAll?E.length:Math.min(E.length,12),dn=function(k){for(var i=0;i<c.ders.length;i++)if(c.ders[i].k===k)return c.ders[i];return {n:k,col:'#8A97AD'}};
  h+='<div class="bda-kl">'+E.slice(0,lim).map(function(z){var d=dn(z.ds);return '<div class="bda-kr" style="--dc:'+d.col+'"><div class="bda-kn"><b>'+c.esc(z.kz)+'</b><small>'+c.esc(d.n)+' · '+z.sn+' denemede '+z.n+' soru'+(z.y?' · '+z.y+' yanlış':'')+(z.b?' · '+z.b+' boş':'')+'</small></div>'+(z.dn>=2?'<span class="bda-tag">'+z.dn+' denemede hata</span>':'<span></span>')+'<span class="bda-pc"><span class="bda-bt"><i style="width:'+z.pct+'%"></i></span><b class="'+(z.pct<50?'lo':z.pct<75?'mi':'hi')+'">%'+z.pct+'</b></span></div>'}).join('')+'</div>';
  if(E.length>12)h+='<button type="button" class="bda-more" data-bbda="kzAll">'+(BBDA.st.kzAll?'Daha az göster':'Tümünü göster ('+E.length+')')+'</button>';
  return h+'<p class="mut bda-ft">Yüzde, o kazanımdan gelen soruların doğru oranıdır. Birden çok denemede hata çıkan kazanımlar önce gelir.</p></div>'};

/* ---------- 3) Hedefe giden yol: hedef puan için ders ders gereken net ---------- */
BBDA.goal=function(c,o){o=o||{};var V=valid(c);if(!V.length)return '';var L3=V.slice(-3),hp=+o.hp||0,hn=o.hn||{};
  var P=L3.map(function(x){return c.puan(x)}).filter(function(v){return v!=null}),cur=P.length?r2(avg(P)):null,canP=cur!=null&&c.ders.some(function(d){return c.coef(d)>0});
  var rows=c.ders.map(function(d){var N=L3.map(function(x){return c.net(x,d.k)}).filter(function(v){return v!=null});return {d:d,cn:N.length?r2(avg(N)):null,c:c.coef(d),hn:+hn[d.k]||0}}).filter(function(r){return r.cn!=null||r.hn});
  var h='<div class="card bda bda-goal"><div class="bda-h"><b>🏁 Hedefe giden yol</b><small>son '+L3.length+' denemenin ortalamasına göre'+(o.lab?' · '+c.esc(o.lab):'')+'</small></div>';
  if(o.edit&&canP)h+='<label class="bda-hp">Hedef puan<input type="number" inputmode="decimal" min="100" max="500" step="0.01" data-bbda-hp="1" value="'+(hp||'')+'" placeholder="ör. 450"></label>';
  if(canP&&hp){var gap=r2(hp-cur);
    h+='<div class="bda-g3"><div><small>Şu anki ortalama</small><b>'+c.fmt(cur)+'</b></div><div><small>Hedef puan</small><b>'+c.fmt(hp)+'</b></div><div><small>'+(gap>0?'Gereken artış':'Durum')+'</small><b class="'+(gap>0?'lo':'hi')+'">'+(gap>0?'+'+c.fmt(gap):'Hedefte ✓')+'</b></div></div>';
    if(gap>0){var R=rows.filter(function(r){return r.c>0}),room=function(r){return Math.max(0,r.d.q-Math.max(0,r.cn||0))},W=R.reduce(function(s,r){return s+room(r)*r.c},0);
      if(W<gap)h+='<p class="bda-warn">Bu sınavdaki tüm boşluk kapansa bile '+c.fmt(r2(W))+' puan kazanılabiliyor; hedef puan bu sınav türü için çok yüksek görünüyor.</p>';
      else{var f=gap/W,tot=0;
        h+='<div class="bda-gt"><div class="bda-gh"><span>Ders</span><span>Şu an</span><span>Hedef net</span><span>Artış</span><span>Yalnız bu dersten</span></div>'+R.map(function(r){var need=Math.ceil(room(r)*f*2)/2,tg=Math.min(r.d.q,r2(Math.max(0,r.cn||0)+need)),solo=gap/r.c;tot+=need;
          return '<div class="bda-gr" style="--dc:'+r.d.col+'"><b>'+c.esc(r.d.n)+'</b><span>'+c.fmt(r.cn)+'<small>/'+r.d.q+'</small></span><span><b>'+c.fmt(tg)+'</b>'+(r.hn?'<small>koç hedefi '+c.fmt(r.hn)+'</small>':'')+'</span><span class="bda-d up">+'+c.fmt(need)+'</span><span class="mut">'+(solo<=room(r)?'+'+c.fmt(Math.ceil(solo*2)/2)+' net':'yetmez')+'</span></div>'}).join('')+'</div>';
        h+='<p class="mut bda-ft">Gereken puan, her dersin boş kalan net payına ve puan katsayısına göre paylaştırıldı (toplam yaklaşık +'+c.fmt(tot)+' net). “Yalnız bu dersten” sütunu, artışın tamamı tek dersten gelirse kaç net gerektiğini gösterir.</p>'}}
    return h+'</div>'}
  var G=rows.filter(function(r){return r.hn});
  if(G.length){h+='<div class="bda-gt"><div class="bda-gh h4"><span>Ders</span><span>Şu an</span><span>Hedef net</span><span>Kalan</span></div>'+G.map(function(r){var k=r2(r.hn-(r.cn||0));return '<div class="bda-gr h4" style="--dc:'+r.d.col+'"><b>'+c.esc(r.d.n)+'</b><span>'+c.fmt(r.cn)+'<small>/'+r.d.q+'</small></span><span><b>'+c.fmt(r.hn)+'</b></span>'+(k>0?'<span class="bda-d dn">'+c.fmt(k)+' kaldı</span>':'<span class="bda-d up">hedefte ✓</span>')+'</div>'}).join('')+'</div>'}
  if(canP&&!hp)h+='<p class="mut">'+(o.edit?'Hedef puan girin; hangi dersten kaç net daha gerektiği hesaplansın.':'Koçun hedef puan girince hangi dersten kaç net daha gerektiği burada görünür.')+'</p>';
  else if(!canP&&!G.length)return '';
  return h+'</div>'};

/* ---------- 4) WhatsApp için deneme özeti ---------- */
BBDA.waText=function(c,x,o){o=o||{};var V=valid(c),i=V.indexOf(x),pv=i>0?V[i-1]:null,t=c.tot(x),p=c.puan(x),fn=String(o.name||'').split(' ')[0],ve=o.to!=='o';
  var s=(ve?'Sayın velimiz,\n'+(o.name||'')+' · deneme sonucu':'Merhaba '+fn+' 👋\nDeneme sonucun')+'\n📝 '+(x.n||'Deneme')+' · '+c.fd(x.d,{day:'numeric',month:'long',year:'numeric'})+(x.f===75?'\n(75 soruluk deneme; net ve puan 90 soruluk denemeye oranlandı)':'')+'\n\n';
  s+='Toplam: '+c.fmt(t)+' net';if(pv){var dd=r2(t-c.tot(pv));s+=' ('+(dd>0?'▲ +'+c.fmt(dd):dd<0?'▼ '+c.fmt(-dd):'±0')+' önceki denemeye göre)'}if(p!=null)s+='\nTahmini puan: '+c.fmt(p);s+='\n\n';
  var best=null,worst=null;c.ders.forEach(function(d){var r=dyb(x,d),n=c.net(x,d.k);if(!r)return;var pn=pv?c.net(pv,d.k):null,pc=n/d.q;s+='• '+d.n+': '+c.fmt(n)+' net (D '+r[0]+' · Y '+r[1]+' · B '+r[2]+')'+(pn!=null&&r2(n-pn)?' '+(n>pn?'▲':'▼')+c.fmt(Math.abs(r2(n-pn))):'')+'\n';if(d.q>=5){if(!best||pc>best[1])best=[d,pc];if(!worst||pc<worst[1])worst=[d,pc]}});
  if(best&&worst&&best[0]!==worst[0])s+='\n💪 En güçlü ders: '+best[0].n+' (%'+Math.round(best[1]*100)+')\n🎯 Üzerinde duracağımız ders: '+worst[0].n+' (%'+Math.max(0,Math.round(worst[1]*100))+')\n';
  var E=(x.q||[]).filter(function(q){return q.s!=='d'});if(E.length){var seen={},K=[];E.forEach(function(q){var k=fold(q.kz||q.kn);if(!seen[k]){seen[k]=1;K.push(q.kz||q.kn)}});s+='\n❗ Tekrar edilecek kazanımlar:\n'+K.slice(0,6).map(function(k){return '- '+k}).join('\n')+(K.length>6?'\n(+'+(K.length-6)+' kazanım daha)':'')+'\n'}
  if(+o.hp&&p!=null){var g=r2(+o.hp-p);s+='\n🏁 Hedef: '+c.fmt(+o.hp)+' puan · '+(g>0?c.fmt(g)+' puan kaldı':'hedefe ulaşıldı 🎉')+'\n'}
  s+=ve?'\nSaygılarımla'+(o.coach?',\n'+o.coach:'.'):'\nHer deneme bir adım, devam! 💪'+(o.coach?'\n'+o.coach:'');
  return s};

/* ---------- 5) Öğrenci için sade özet ---------- */
BBDA.simple=function(c,o){o=o||{};var V=valid(c);if(!V.length)return '';var x=V[V.length-1],pv=V[V.length-2],t=c.tot(x),mx=Math.max.apply(0,V.map(function(y){return c.tot(y)})),L=[];
  if(pv){var d=r2(t-c.tot(pv));L.push(d>0?['📈','Son denemede netin <b>'+c.fmt(d)+' arttı</b>. Harika gidiyorsun!','up']:d<0?['💪','Son denemede netin '+c.fmt(-d)+' düştü. Bir deneme her şey değil; yanlışlarına bakıp devam.','dn']:['➖','Netin bir önceki denemeyle aynı.',''])}
  if(V.length>1&&t>=mx)L.push(['🏆','Bu, <b>en yüksek netin</b>!','up']);
  var ch=[];if(pv)c.ders.forEach(function(d){var a=c.net(pv,d.k),b=c.net(x,d.k);if(a!=null&&b!=null)ch.push([d,r2(b-a)])});ch.sort(function(a,b){return b[1]-a[1]});
  if(ch.length&&ch[0][1]>0)L.push(['⭐','En çok gelişen dersin: <b>'+c.esc(ch[0][0].n)+'</b> (+'+c.fmt(ch[0][1])+' net)','up']);
  var low=null;c.ders.forEach(function(d){var n=c.net(x,d.k);if(n==null||d.q<5)return;var pc=n/d.q;if(!low||pc<low[1])low=[d,pc]});if(low)L.push(['🎯','Bu hafta en çok <b>'+c.esc(low[0].n)+'</b> çalışmana değer (%'+Math.max(0,Math.round(low[1]*100))+' başarı).','']);
  var E=(x.q||[]).filter(function(q){return q.s!=='d'});if(E.length){var seen={},K=[];E.forEach(function(q){var k=fold(q.kz||q.kn);if(!seen[k]){seen[k]=1;K.push(q.kz||q.kn)}});L.push(['📌','Tekrar et: '+K.slice(0,3).map(function(k){return '<b>'+c.esc(k)+'</b>'}).join(', ')+(K.length>3?' ve '+(K.length-3)+' kazanım daha':''),''])}
  var p=c.puan(x);if(+o.hp&&p!=null){var g=r2(+o.hp-p);L.push(g>0?['🏁','Hedef puanına <b>'+c.fmt(g)+' puan</b> kaldı.','']:['🎉','Hedef puanına ulaştın!','up'])}
  return '<div class="card bda bda-sim"><div class="bda-h"><b>✨ Kısaca</b><small>'+c.esc(x.n||'Deneme')+' · '+sh(c,x)+'</small></div>'+L.map(function(l){return '<p class="'+l[2]+'"><span>'+l[0]+'</span><span>'+l[1]+'</span></p>'}).join('')+'</div>'};

/* ---------- olaylar ---------- */
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-bbda]');if(!b)return;var a=b.dataset.bbda,S=BBDA.st;
  if(a==='cmp'){var id=b.dataset.id,i=S.cmp.indexOf(id);if(i>=0){if(S.cmp.length<=2){BBDA.toast&&BBDA.toast('En az 2 deneme seçili kalmalı');return}S.cmp.splice(i,1)}else{S.cmp.push(id);if(S.cmp.length>4)S.cmp.shift()}}
  else if(a==='kz'){S.kz=b.dataset.v;S.kzAll=0}else if(a==='kzAll')S.kzAll=S.kzAll?0:1;else return;
  BBDA.on()});
document.addEventListener('change',function(e){var t=e.target;if(!t||!t.dataset||!t.dataset.bbdaHp)return;var v=parseFloat(String(t.value).replace(',','.'));BBDA.onHp&&BBDA.onHp(v>0?Math.min(500,Math.round(v*100)/100):'')});

/* ---------- görünüm ---------- */
try{var css=document.createElement('style');css.textContent=
'.bda .bda-h{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 10px;margin-bottom:10px}.bda .bda-h b{font-size:16px;font-weight:800}.bda .bda-h small{color:var(--mut);font-size:12px}'+
'.bda-chips{display:flex;gap:6px;overflow-x:auto;padding:2px 0 8px;margin-bottom:6px;scrollbar-width:thin}.bda-chip{flex:none;display:flex;flex-direction:column;align-items:flex-start;gap:1px;border:1.5px solid var(--bd);background:var(--card);color:var(--tx);border-radius:12px;padding:6px 11px;font:inherit;cursor:pointer;text-align:left}.bda-chip b{font-size:12.5px;font-weight:700;max-width:150px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.bda-chip small{font-size:11px;color:var(--mut)}.bda-chip.on{border-color:var(--cc,#C9A227);background:color-mix(in srgb,var(--cc,#C9A227) 12%,var(--card));box-shadow:inset 0 0 0 1px var(--cc,#C9A227)}.bda-chips.sm .bda-chip{flex-direction:row;padding:5px 11px;font-size:12.5px;font-weight:700}'+
'.bda-tot{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:8px;margin:4px 0 12px}.bda-tot>div{border-radius:14px;padding:9px 11px;background:color-mix(in srgb,var(--cc) 9%,var(--card));border:1.5px solid color-mix(in srgb,var(--cc) 35%,transparent);display:flex;flex-direction:column;gap:2px;min-width:0}.bda-tot small{font-size:11px;color:var(--mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.bda-tot b{font-size:20px;font-weight:900;font-variant-numeric:tabular-nums}.bda-tot b i{font-style:normal;font-size:12px;color:var(--mut)}.bda-tot em{font-style:normal;font-size:12px;color:var(--mut)}'+
'.bda-d{font-size:11.5px;font-weight:800;white-space:nowrap}.bda-d.up{color:var(--ok,#23845F)}.bda-d.dn{color:var(--bad,#C4503F)}.bda-d.eq{color:var(--mut)}'+
'.bda-row{display:grid;grid-template-columns:minmax(90px,150px) 1fr;gap:10px;align-items:center;padding:8px 0;border-top:1px solid var(--bd)}.bda-rn{display:flex;flex-direction:column;gap:2px;padding-left:9px;border-left:3px solid var(--dc)}.bda-rn b{font-size:13px}'+
'.bda-bars{display:flex;flex-direction:column;gap:3px}.bda-bar{display:grid;grid-template-columns:1fr 46px 86px;gap:8px;align-items:center}.bda-bt{height:8px;border-radius:5px;background:color-mix(in srgb,var(--mut) 14%,transparent);overflow:hidden}.bda-bt i{display:block;height:100%;border-radius:5px;background:var(--cc,var(--dc,#C9A227))}.bda-bar>b{font-size:13px;text-align:right;font-variant-numeric:tabular-nums}.bda-bar>b.best{color:var(--ok,#23845F)}.bda-bar>small{font-size:11px;color:var(--mut);white-space:nowrap}'+
'.bda-ins{margin-top:10px;display:flex;flex-direction:column;gap:6px}.bda-ins p,.bda-sim p{display:flex;gap:8px;margin:0;font-size:13.5px;line-height:1.45}.bda-sim p{padding:8px 10px;border-radius:12px;background:color-mix(in srgb,var(--mut) 7%,transparent);margin-top:6px}.bda-sim p.up{background:color-mix(in srgb,var(--ok,#23845F) 10%,transparent)}.bda-sim p.dn{background:color-mix(in srgb,var(--bad,#C4503F) 8%,transparent)}'+
'.bda-k4,.bda-g3{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin-bottom:10px}.bda-g3{grid-template-columns:repeat(3,minmax(0,1fr))}.bda-k4>div,.bda-g3>div{border:1.5px solid var(--bd);border-radius:12px;padding:8px 10px;display:flex;flex-direction:column}.bda-k4 b,.bda-g3 b{font-size:19px;font-weight:900}.bda-k4 small,.bda-g3 small{font-size:11px;color:var(--mut);font-weight:700}.bda-g3 b.lo{color:var(--bad,#C4503F)}.bda-g3 b.hi{color:var(--ok,#23845F)}'+
'.bda-kr{display:grid;grid-template-columns:1fr auto 130px;gap:10px;align-items:center;padding:8px 0 8px 10px;border-top:1px solid var(--bd);border-left:3px solid var(--dc)}.bda-kn{display:flex;flex-direction:column;gap:2px;min-width:0}.bda-kn b{font-size:13px;font-weight:700}.bda-kn small{font-size:11.5px;color:var(--mut)}.bda-tag{font-size:11px;font-weight:800;color:var(--bad,#C4503F);background:color-mix(in srgb,var(--bad,#C4503F) 11%,transparent);border-radius:8px;padding:3px 7px;white-space:nowrap}'+
'.bda-pc{display:grid;grid-template-columns:1fr 40px;gap:6px;align-items:center}.bda-pc .bda-bt i{background:linear-gradient(90deg,#E0574F,#E9A23B 55%,#2E9E6A)}.bda-pc b{font-size:12.5px;text-align:right}.bda-pc b.lo{color:var(--bad,#C4503F)}.bda-pc b.mi{color:var(--warn,#B9741F)}.bda-pc b.hi{color:var(--ok,#23845F)}'+
'.bda-more{margin-top:8px;border:0;background:none;color:var(--tx);font:inherit;font-weight:800;text-decoration:underline;cursor:pointer;padding:4px 0}.bda-ok{margin:6px 0 0;font-weight:700;color:var(--ok,#23845F)}.bda-ft{font-size:12px;margin:10px 0 0}.bda-warn{margin:6px 0 0;padding:9px 11px;border-radius:12px;background:color-mix(in srgb,var(--warn,#B9741F) 12%,transparent);font-size:13px}'+
'.bda-hp{display:flex;align-items:center;gap:8px;font-size:13px;font-weight:700;margin:0 0 10px}.bda-hp input{width:110px;padding:7px 10px;border:1.5px solid var(--bd);border-radius:10px;font:inherit;background:var(--card);color:var(--tx)}'+
'.bda-gt{display:flex;flex-direction:column}.bda-gh,.bda-gr{display:grid;grid-template-columns:minmax(90px,1.4fr) 1fr 1.2fr .9fr 1.2fr;gap:8px;align-items:center;padding:7px 0}.bda-gh.h4,.bda-gr.h4{grid-template-columns:minmax(90px,1.4fr) 1fr 1fr 1fr}.bda-gh{font-size:11px;font-weight:800;color:var(--mut);text-transform:uppercase;letter-spacing:.02em}.bda-gr{border-top:1px solid var(--bd);font-size:13px}.bda-gr>b{padding-left:9px;border-left:3px solid var(--dc)}.bda-gr span{display:flex;flex-direction:column;font-variant-numeric:tabular-nums}.bda-gr small{font-size:11px;color:var(--mut)}'+
'@media(max-width:560px){.bda-tot{grid-template-columns:repeat(2,minmax(0,1fr))}.bda-row{grid-template-columns:1fr}.bda-bar{grid-template-columns:1fr 42px 80px}.bda-k4{grid-template-columns:repeat(2,minmax(0,1fr))}.bda-kr{grid-template-columns:1fr 92px}.bda-kr .bda-tag{grid-column:1;grid-row:2;justify-self:start}.bda-kr .bda-pc{grid-row:1/3;grid-column:2}.bda-gh,.bda-gr{grid-template-columns:1.3fr .9fr 1fr .8fr;font-size:12px}.bda-gh>span:last-child,.bda-gr>span:last-child{display:none}.bda-gh.h4>span:last-child,.bda-gr.h4>span:last-child{display:flex}.bda-gh.h4,.bda-gr.h4{grid-template-columns:1.3fr 1fr 1fr 1fr}}';
document.head.appendChild(css)}catch(e){}
})();
