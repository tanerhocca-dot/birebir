#!/usr/bin/env python3
"""Claude'daki LGS Kaynak Rehberi sayfasından (tools/kaynak/rehber.html) BireBir sürümünü üretir: kaynak/index.html.

Kullanım: python3 tools/kaynak/build_page.py
- claude.use(...) yerine siteye uygun bir köprü konur: veri kaynak/data.json'dan okunur (salt okunur),
  yapay zekâ BireBir'in kendi köprüsünü (bbai.js → Firebase AI Logic) kullanır.
- Sayfa yalnız BireBir koç uygulaması ya da öğrenci/veli sayfası içinden (aynı site, iframe) açılır.
"""
import os, re
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
src = open(os.path.join(ROOT, 'tools/kaynak/rehber.html'), encoding='utf-8').read()

REPL = [
    ("Claude kullanım sınırına ulaşıldı; biraz sonra tekrar deneyin.", "Yapay zekâ kullanım sınırına ulaşıldı; biraz sonra tekrar deneyin."),
    ("Claude hesabınızla giriş yaptığınızdan emin olup sayfayı yenileyin", "İnternet bağlantınızı kontrol edip sayfayı yenileyin"),
]
for a, b in REPL:
    if a in src:
        src = src.replace(a, b)

HEAD = r"""<!doctype html>
<html lang="tr"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex">
<style>[hidden]{display:none!important}body{margin:0}img{max-width:100%}
#kgate{position:fixed;inset:0;z-index:999;display:flex;align-items:center;justify-content:center;padding:24px;background:#FAF7F1;font:16px/1.5 system-ui,-apple-system,sans-serif;color:#2F3F5C;text-align:center}
#kgate a{display:inline-block;margin-top:14px;padding:10px 18px;border-radius:12px;background:#FFF0C7;color:#5C4A1C;font-weight:700;text-decoration:none}</style>
<script>
/* BireBir köprüsü: Claude artifact çalışma zamanının (claude.use) yerine geçer. */
(function(){
  var Q=new URLSearchParams(location.search);
  /* Erişim: yalnız aynı sitedeki BireBir sayfalarının içinden (iframe) */
  var inApp=false;try{inApp=window.top!==window&&window.top.location.host===location.host}catch(e){}
  if(!inApp&&!Q.has('dev')){document.addEventListener('DOMContentLoaded',function(){var g=document.createElement('div');g.id='kgate';g.innerHTML='<div><b style="font-size:19px">LGS Kaynak Rehberi</b><br>Bu sayfa BireBir uygulamasının içinden açılır.<br><a href="/">BireBir’e git</a></div>';document.body.appendChild(g)})}
  /* Sınıf: ?g=5..8 verilirse ilk açılışta o sınıf seçilir */
  var g=+Q.get('g');if(g>=5&&g<=8){try{if(!localStorage.getItem('lgs-kaynak-sinif-bb'))localStorage.setItem('lgs-kaynak-sinif',String(g));localStorage.setItem('lgs-kaynak-sinif-bb','1')}catch(e){}}
  var DATA=null,DP=fetch('data.json',{cache:'no-cache'}).then(function(r){if(!r.ok)throw new Error('veri '+r.status);return r.json()}).then(function(d){DATA=d;return d});
  function snap(n){return {docs:(DATA[n]||[]).map(function(o){return {id:o.id,data:function(){return o.d}}})}}
  function ro(){return Promise.reject({code:'read_only',message:'Bu sürüm salt okunurdur'})}
  function docRef(){return {set:ro,update:ro,delete:ro}}
  var db={
    collection:function(n){return {onSnapshot:function(cb,err){DP.then(function(){cb(snap(n))},function(e){if(err)err(e)});return function(){}},doc:docRef}},
    doc:function(p){return {onSnapshot:function(cb,err){DP.then(function(){var m=DATA.meta||{};cb({exists:true,id:'bilgi',data:function(){return m}})},function(e){if(err)err(e)});return function(){}},set:ro,update:ro,delete:ro}}
  };
  var user={can:function(){return Promise.resolve(false)},isOwner:function(){return false},canEdit:function(){return false}};
  /* Yapay zekâ: bbai.js (BireBir · Firebase AI Logic) */
  var bbP=null;
  function loadAI(){if(window.BBAI)return Promise.resolve(window.BBAI);if(bbP)return bbP;bbP=new Promise(function(ok,no){
    var c=document.createElement('script');c.src='../config.js';c.onload=function(){var s=document.createElement('script');s.src='../bbai.js';s.onload=function(){window.BBAI?ok(window.BBAI):no({code:'sampling_disabled'})};s.onerror=function(){bbP=null;no({code:'network'})};document.head.appendChild(s)};c.onerror=function(){bbP=null;no({code:'network'})};document.head.appendChild(c)});return bbP}
  var SYS='Sen Taner Hoca\'nın LGS Kaynak Rehberi uygulamasındaki öneri asistanısın. Türkçe yaz. Yalnızca kullanıcı mesajında verilen katalogdan seç ve istenen JSON biçiminde, başka hiçbir metin eklemeden yanıt ver.';
  function toPrompt(input){if(typeof input==='string')return input;return input.map(function(t){return (t.role==='assistant'?'ÖNCEKİ YANITIN:\n':'')+t.content}).join('\n\n---\n\n')}
  var CODE={quota:'rate_limited',credit:'rate_limited',appcheck:'sampling_disabled',disabled:'sampling_disabled',config:'sampling_disabled',model:'sampling_disabled'};
  function json(input,opts){opts=opts||{};var sig=opts.signal;
    return new Promise(function(ok,no){
      var done=false;function fin(f,v){if(!done){done=true;f(v)}}
      if(sig){if(sig.aborted)return fin(no,{code:'cancelled'});sig.addEventListener('abort',function(){fin(no,{code:'cancelled'})})}
      loadAI().then(function(A){return A.json(SYS,toPrompt(input))}).then(function(r){fin(ok,r)},function(e){var c=e&&e.code;fin(no,{code:CODE[c]||(c==='network'?'network':'error'),message:e&&e.message})});
    })}
  function sample(input,opts){return json(input,opts).then(function(r){return {text:JSON.stringify(r),truncated:false}})}
  sample.json=json;sample.limits=function(){return Promise.resolve({images:false})};
  var CAP={db:db,user:user,sample:sample,downloads:null};
  window.claude={use:function(n){return Promise.resolve(CAP.hasOwnProperty(n)?CAP[n]:null)}};
})();
</script>
</head><body>
"""
out = HEAD + src + "</body></html>\n"
dst = os.path.join(ROOT, 'kaynak/index.html')
os.makedirs(os.path.dirname(dst), exist_ok=True)
open(dst, 'w', encoding='utf-8').write(out)
print(dst, len(out) // 1024, 'KB')
