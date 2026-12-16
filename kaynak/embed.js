/* BireBir · LGS Kaynak Rehberi yerleştirici
   Sayfa yeniden çizildiğinde rehber baştan yüklenmesin diye tek bir iframe sabit (position:fixed) tutulur ve
   o anki #kaySlot yer tutucusunun üstüne oturtulur. Yer tutucu yoksa iframe gizlenir. */
(function(){
  var F=null,raf=0;
  function frame(g){
    if(!F){F=document.createElement('iframe');F.id='kayF';F.title='LGS Kaynak Rehberi';
      F.style.cssText='position:fixed;border:0;z-index:10;display:none;background:transparent;color-scheme:light';
      F.setAttribute('allowtransparency','true');F._g=g||'';
      F.src='kaynak/'+(g?'?g='+encodeURIComponent(g):'');document.body.appendChild(F)}
    return F}
  function bottomInset(){var b=0;document.querySelectorAll('#bbbar,.bbnav').forEach(function(e){var cs=getComputedStyle(e);if(cs.display==='none'||cs.visibility==='hidden')return;var r=e.getBoundingClientRect();if(r.height&&r.top>innerHeight/2)b=Math.max(b,innerHeight-r.top)});return b}
  var LK=false;
  function lock(on){on=!!on;if(on!==LK){LK=on;document.documentElement.style.overflow=on?'hidden':''}if(on&&scrollY){scrollTo(0,0);q()}}
  function place(){raf=0;var s=document.getElementById('kaySlot');
    if(!s||!s.getClientRects().length){if(F)F.style.display='none';lock(0);return}
    var sg=s.getAttribute('data-g')||'',f=frame(sg);if(sg&&f._g!==sg){f._g=sg;try{f.contentWindow.postMessage({kayG:+sg},location.origin)}catch(e){}}
    var r=s.getBoundingClientRect(),top=Math.max(r.top,0),h=Math.max(320,Math.round(innerHeight-top-bottomInset()-10));
    if(Math.abs(s.offsetHeight-h)>2)s.style.height=h+'px';r=s.getBoundingClientRect();
    f.style.left=Math.round(r.left)+'px';f.style.top=Math.round(Math.max(r.top,0))+'px';f.style.width=Math.round(r.width)+'px';f.style.height=h+'px';f.style.display='block';
    /* rehber ekrana sığıyorsa arkadaki sayfa da kaymaz */
    lock(r.top+scrollY+320+bottomInset()+10<=innerHeight)}
  function q(){if(!raf)raf=requestAnimationFrame(place)}
  addEventListener('scroll',q,{passive:true});addEventListener('resize',q);
  function obs(){new MutationObserver(q).observe(document.body,{childList:true,subtree:true});q()}
  if(document.body)obs();else document.addEventListener('DOMContentLoaded',obs);
  window.KAY={slot:function(g){g=String(g||'');return '<div id="kaySlot" class="kayslot" data-g="'+(/^[5-8]$/.test(g)?g:'')+'" style="min-height:320px;border-radius:18px"></div>'},place:q};
})();
