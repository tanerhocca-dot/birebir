/* BireBir · Oyun Ligi (oyun.js) — BireBir'e özel kopya, Sınıf Pusulası'ndan AYRI.
   ⚠️ Pusula'daki oyun.js ile EŞİTLEME: bu dosya yalnız BireBir öğrencilerini (c === 'BireBir') sıralar; Pusula sınıfları görünmez.
   Kullanan: birebir.html (öğrenci/veli).
   - 4 zekâ oyunu; her hafta biri aktif (Perşembe 08:00 TSİ'de değişir, sıra G dizisindeki gibi döner)
   - Öğrenci haftanın oyununu 3 kez sıralamaya sayılacak şekilde oynar; sonrası (ve velinin oyunu) antrenmandır
   - Öğrenci denemeleri → Firestore oyunreq/{portal id} {j, at}; sıralama → oyunlig/{öğretmen uid} {j, at}
     (oyunlig'i öğretmen uygulaması ve tools/push/oyun.mjs yazar; ikisi de aynı kurallarla hesaplar)
   ⚠️ G tablosu, best(), mask() ve hid() tools/push/oyun.mjs içinde de var: değiştirirsen ikisini birlikte değiştir. */
(function () {
  'use strict';
  if (window.SPOyun) return;
  var TR = 3 * 3600e3, EP = Date.UTC(2026, 11, 10, 5, 0, 0) /* 10 Aralık 2026 Perşembe 08:00 TSİ */, WK = 7 * 864e5, HAK = 3, KEEP = 8;
  var AY = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  var G = [
    { id: 'haf', ad: 'Hafıza Kartları', em: '🃏', ty: 't', min: 8000, col: '#7C5CFF', bg: '#F1EDFF', ds: '16 kartın altındaki 8 eşi en kısa sürede bul.', kr: 'En kısa süre kazanır.' },
    { id: 'say', ad: 'Sayı Avı', em: '🔢', ty: 't', min: 6000, col: '#14917F', bg: '#E5F6F2', ds: "1'den 25'e kadar sayılara sırayla dokun.", kr: 'Yanlış dokunuş +1 sn ceza. En kısa süre kazanır.' },
    { id: 'ren', ad: 'Renk Tuzağı', em: '🎨', ty: 's', max: 150, dur: 45000, col: '#E2553D', bg: '#FDECE8', ds: 'Kelimeyi okuma, yazının RENGİNİ seç. 45 saniye.', kr: 'Doğru +1, yanlış −1. En yüksek puan kazanır.' },
    { id: 'kel', ad: 'Kelime Çözücü', em: '🔤', ty: 's', max: 400, dur: 90000, col: '#C98410', bg: '#FFF4DC', ds: 'Karışık harflerden anlamlı kelimeyi bul. 90 saniye.', kr: 'Her kelime harf sayısı kadar puan. En yüksek puan kazanır.' }
  ];
  /* serbest oyunlar: ligde değil, hep antrenman (aşağıda GAMES.sud/oru/isl/yon) */
  var X = [
    { id: 'sud', ad: 'Mini Sudoku', em: '🔲', ty: 't', min: 3000, fx: 1, col: '#2F6FDB', bg: '#E8F0FD', ds: '4×4 tabloyu doldur: her satır, sütun ve kutuda 1–4 bir kez.', kr: 'Kurala aykırı sayı +2 sn ceza. En kısa süre kazanır.' },
    { id: 'oru', ad: 'Örüntü Bul', em: '🔁', ty: 's', max: 200, dur: 60000, fx: 1, col: '#0E8A6B', bg: '#E3F5EF', ds: 'Sayı dizisinin kuralını bul, devamını seç. 60 saniye.', kr: 'Doğru +1, yanlış −1. Sorular giderek zorlaşır.' },
    { id: 'isl', ad: 'İşlem Ustası', em: '➗', ty: 's', max: 200, dur: 60000, fx: 1, col: '#B5481F', bg: '#FCEBE3', ds: 'Zihinden dört işlem: doğru sonucu seç. 60 saniye.', kr: 'Doğru +1, yanlış −1. Sorular giderek zorlaşır.' },
    { id: 'yon', ad: 'Ok Yönü', em: '🧭', ty: 's', max: 300, dur: 45000, fx: 1, col: '#6A3FC9', bg: '#EFE8FC', ds: 'Yandaki oklara aldanma: ortadaki ok hangi yöne bakıyor? 45 saniye.', kr: 'Doğru +1, yanlış −1. Klavyede ← → tuşları da çalışır.' }
  ];
  var BRAIN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5.6A2.6 2.6 0 0 0 7.2 6.8 2.6 2.6 0 0 0 5 9.4c0 .8.3 1.5.9 2A2.8 2.8 0 0 0 5 13.6a2.7 2.7 0 0 0 2.2 2.6A2.7 2.7 0 0 0 12 18.4z"/><path d="M12 5.6a2.6 2.6 0 0 1 4.8 1.2A2.6 2.6 0 0 1 19 9.4c0 .8-.3 1.5-.9 2a2.8 2.8 0 0 1 .9 2.2 2.7 2.7 0 0 1-2.2 2.6A2.7 2.7 0 0 1 12 18.4"/><path d="M12 5.6v12.8M8.6 9.4c.9 0 1.7.5 2.1 1.2M15.4 9.4c-.9 0-1.7.5-2.1 1.2M8.4 13.6c1 0 1.9.4 2.4 1.2M15.6 13.6c-1 0-1.9.4-2.4 1.2"/></svg>';

  /* ---------- hafta / takvim ---------- */
  function p2(n) { return String(n).padStart(2, '0'); }
  function wIdx(t) { return Math.floor(((t == null ? Date.now() : t) - EP) / WK); }
  function wStart(i) { return EP + i * WK; }
  function ymd(t) { var d = new Date(t + TR); return d.getUTCFullYear() + '-' + p2(d.getUTCMonth() + 1) + '-' + p2(d.getUTCDate()); }
  function wKey(i) { return ymd(wStart(i)); }
  function keyIdx(k) { var m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(k || ''); if (!m) return null; return Math.round((Date.UTC(+m[1], +m[2] - 1, +m[3], 5) - EP) / WK); }
  function gameOf(i) { return G[((i % G.length) + G.length) % G.length]; }
  function gById(id) { var A = G.concat(X); for (var i = 0; i < A.length; i++) if (A[i].id === id) return A[i]; return null; }
  function wLab(i) { var a = new Date(wStart(i) + TR), b = new Date(wStart(i + 1) + TR); return a.getUTCDate() + (a.getUTCMonth() !== b.getUTCMonth() ? ' ' + AY[a.getUTCMonth()] : '') + '–' + b.getUTCDate() + ' ' + AY[b.getUTCMonth()]; }
  function dLab(t) { var d = new Date(t + TR); return d.getUTCDate() + ' ' + AY[d.getUTCMonth()]; }
  function left(ms) { if (ms <= 0) return 'şimdi'; var d = Math.floor(ms / 864e5), h = Math.floor(ms % 864e5 / 3600e3), m = Math.floor(ms % 3600e3 / 60e3); return d ? d + ' gün ' + h + ' sa' : h ? h + ' sa ' + m + ' dk' : m + ' dk'; }

  /* ---------- puan ---------- */
  function valid(g, x) { if (!x || !x.en) return false; return g.ty === 't' ? (x.t >= g.min && x.t < 600000) : (x.s >= 0 && x.s <= g.max); }
  function cmp(g) { return g.ty === 't' ? function (a, b) { return a.t - b.t || a.at - b.at; } : function (a, b) { return b.s - a.s || a.at - b.at; }; }
  /* haftanın kaydı {g, a:[{st, en, s, t}]} → ilk 3 denemenin en iyisi */
  function best(wr, g) {
    if (!wr || !Array.isArray(wr.a) || wr.g !== g.id) return null;
    var A = wr.a.slice().sort(function (a, b) { return a.st - b.st; }).slice(0, HAK), B = null, c = cmp(g);
    A.forEach(function (x) { if (!valid(g, x)) return; var e = { s: Math.round(+x.s || 0), t: Math.round(+x.t || 0), at: +x.en }; if (!B || c(e, B) < 0) B = e; });
    if (B) B.k = A.length; return B;
  }
  function fmtV(g, e) { if (!e) return '—'; return g.ty === 't' ? (e.t / 1000).toFixed(1).replace('.', ',') + ' sn' : e.s + ' puan'; }
  function mask(n) { var w = String(n || '').trim().split(/\s+/).filter(Boolean); if (!w.length) return 'Öğrenci'; return w.length > 1 ? w[0] + ' ' + w[w.length - 1].charAt(0).toLocaleUpperCase('tr-TR') + '.' : w[0]; }
  async function hid(pid) { var b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('oy|' + pid)); return Array.from(new Uint8Array(b)).map(function (x) { return x.toString(16).padStart(2, '0'); }).join('').slice(0, 12); }
  /* bir öğrencinin oyunreq kaydından haftalık lig satırları {haftaAnahtarı: satır} */
  function entries(j, n, c) {
    var o = {}; if (!j || !j.w) return o;
    Object.keys(j.w).forEach(function (k) { var i = keyIdx(k); if (i == null) return; var b = best(j.w[k], gameOf(i)); if (b) o[k] = { n: mask(n), c: String(c || '').slice(0, 24), s: b.s, t: b.t, at: b.at, k: b.k }; });
    return o;
  }
  function prune(L) { var ks = Object.keys(L.w || {}).sort(); while (ks.length > KEEP) delete L.w[ks.shift()]; return L; }
  function rank(L, k) { var g = gameOf(keyIdx(k)), W = L && L.w && L.w[k], E = W && W.e || {}; return Object.keys(E).map(function (h) { return Object.assign({ h: h }, E[h]); }).filter(function (e) { return e.c === 'BireBir'; }).sort(cmp(g)); }

  /* ---------- Firestore (REST, API anahtarıyla) ---------- */
  function base() { var c = window.SP_FIREBASE || {}; return { u: 'https://firestore.googleapis.com/v1/projects/' + c.projectId + '/databases/(default)/documents/', k: c.apiKey }; }
  async function rq(m, path, body, tok) {
    var B = base(); if (!B.k) throw new Error('nocfg');
    var h = { 'Content-Type': 'application/json' }; if (tok) h.Authorization = 'Bearer ' + tok;
    var ac = window.AbortController ? new AbortController() : null, tm = ac && setTimeout(function () { ac.abort(); }, 20000), r; // yanıt gelmezse 20 sn'de bırak
    try { r = await fetch(B.u + path + '?key=' + B.k, { method: m, headers: h, body: body ? JSON.stringify(body) : undefined, cache: 'no-store', signal: ac ? ac.signal : undefined }); } finally { clearTimeout(tm); }
    if (r.status === 404) return null; if (!r.ok) { var e = new Error('http ' + r.status); e.status = r.status; throw e; }
    return r.json();
  }
  async function dget(path, tok) { var d = await rq('GET', path, null, tok); if (!d || !d.fields) return null; var f = d.fields, j = null; try { j = JSON.parse(f.j && f.j.stringValue || 'null'); } catch (e) {} return { j: j, at: f.at ? +(f.at.integerValue || f.at.doubleValue || 0) : 0 }; }
  async function dput(path, j, tok) { return rq('PATCH', path, { fields: { j: { stringValue: JSON.stringify(j) }, at: { integerValue: String(Date.now()) } } }, tok); }

  /* ---------- öğrencinin kendi kaydı ---------- */
  var ME = { pid: '', rec: null, h: '', lig: null, ligAt: 0, own: '', busy: null };
  function lk(p) { return 'sp-oy-' + String(p).slice(0, 40); }
  function lread(p) { try { return JSON.parse(localStorage.getItem(lk(p)) || 'null'); } catch (e) { return null; } }
  function lwrite(p, r, pend) { try { localStorage.setItem(lk(p), JSON.stringify({ r: r, p: pend ? 1 : 0 })); } catch (e) {} }
  function mergeRec(a, b) {
    var o = { v: 1, w: {} };[a, b].forEach(function (R) {
      if (!R || !R.w) return; Object.keys(R.w).forEach(function (k) {
        var W = R.w[k]; if (!W || !Array.isArray(W.a)) return; var T = o.w[k] = o.w[k] || { g: W.g, a: [] };
        W.a.forEach(function (x) { if (!x || !x.st) return; var y = T.a.find(function (z) { return z.st === x.st; }); if (!y) T.a.push(Object.assign({}, x)); else if (x.en && !y.en) Object.assign(y, x); });
        T.a.sort(function (p, q) { return p.st - q.st; });
      });
    });
    var ks = Object.keys(o.w).sort(); while (ks.length > 4) delete o.w[ks.shift()]; return o;
  }
  async function loadMine(pid) {
    if (ME.pid !== pid) { ME = { pid: pid, rec: null, h: '', lig: null, ligAt: 0, own: '', busy: null }; }
    if (ME.rec) return ME.rec;
    if (ME.busy) return ME.busy;
    ME.busy = (async function () {
      var L = lread(pid), loc = L && L.r, rem = null;
      try { ME.h = await hid(pid); } catch (e) {}
      try { var d = await dget('oyunreq/' + pid); rem = d && d.j; ME.rok = 1; } catch (e) {}
      ME.rec = mergeRec(rem, loc);
      lwrite(pid, ME.rec, L && L.p);
      if (L && L.p) pushMine().catch(function () {});
      ME.busy = null; return ME.rec;
    })();
    return ME.busy;
  }
  async function pushMine() {
    if (!ME.pid || !ME.rec) return; lwrite(ME.pid, ME.rec, 1);
    // buluttaki kayıt henüz okunamadıysa önce oku ve birleştir; eski haftaların üstüne yazma
    if (!ME.rok) { var who = ME.pid; try { var d0 = await dget('oyunreq/' + who); if (ME.pid !== who) return false; ME.rec = mergeRec(d0 && d0.j, ME.rec); ME.rok = 1; lwrite(ME.pid, ME.rec, 1); } catch (e) { return false; } }
    try { await dput('oyunreq/' + ME.pid, ME.rec); lwrite(ME.pid, ME.rec, 0); return true; } catch (e) { return false; }
  }
  async function loadLig(own, force) {
    if (!own) return null;
    if (!force && ME.own === own && ME.lig && Date.now() - ME.ligAt < 45000) return ME.lig;
    try { var d = await dget('oyunlig/' + own); ME.lig = (d && d.j) || { w: {} }; } catch (e) { ME.lig = ME.lig || { w: {} }; }
    ME.own = own; ME.ligAt = Date.now(); return ME.lig;
  }
  /* sıralamaya kendi en son sonucunu hemen işle (sunucu derleyene kadar beklemesin) */
  function withMe(L, k, ctx) {
    var R = JSON.parse(JSON.stringify(L || { w: {} })); R.w = R.w || {};
    if (ctx.ranked && ME.rec && ME.h) { var e = entries({ w: ME.rec.w }, ctx.name, ctx.cls)[k]; if (e) { var W = R.w[k] = R.w[k] || { e: {} }; W.e = W.e || {}; W.e[ME.h] = e; } }
    return R;
  }
  function myWeek(k, g) { var W = ME.rec && ME.rec.w && ME.rec.w[k]; if (!W || W.g !== g.id) return { a: [] }; return W; }

  /* ---------- görünüm yardımcıları ---------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function css() {
    if (document.getElementById('oyCss')) return;
    var s = document.createElement('style'); s.id = 'oyCss'; s.textContent = CSS; document.head.appendChild(s);
  }
  var MED = ['🥇', '🥈', '🥉'];
  function rowH(g, e, i, me, full) {
    return '<div class="oy-r' + (me ? ' me' : '') + (i < 3 ? ' t' + (i + 1) : '') + '"><span class="oy-rk">' + (i < 3 ? MED[i] : (i + 1)) + '</span><span class="oy-rn"><b>' + esc(full || e.n) + (me ? ' <em>sen</em>' : '') + '</b>' + (e.c ? '<small>' + esc(e.c) + '</small>' : '') + '</span><span class="oy-rv">' + fmtV(g, e) + '</span></div>';
  }
  function listH(g, R, myH, lim, nameOf) {
    if (!R.length) return '<p class="oy-none">Bu hafta henüz kimse oynamadı. İlk sen ol!</p>';
    var h = '', mi = -1; R.forEach(function (e, i) { if (e.h === myH) mi = i; });
    R.slice(0, lim).forEach(function (e, i) { h += rowH(g, e, i, e.h === myH, nameOf && nameOf(e)); });
    if (mi >= lim) h += '<div class="oy-gap">⋯</div>' + rowH(g, R[mi], mi, true, nameOf && nameOf(R[mi]));
    return h;
  }
  function podH(g, R) {
    var o = [1, 0, 2].map(function (i) { var e = R[i]; if (!e) return '<div class="oy-pd e"></div>'; return '<div class="oy-pd p' + (i + 1) + '"><span class="oy-pm">' + MED[i] + '</span><span class="oy-pa">' + esc((e.n || '?').charAt(0)) + '</span><b>' + esc(e.n) + '</b><small>' + esc(e.c || '') + '</small><em>' + fmtV(g, e) + '</em><i></i></div>'; });
    return '<div class="oy-pod">' + o.join('') + '</div>';
  }
  function hakH(used) { var h = ''; for (var i = 0; i < HAK; i++) h += '<i class="' + (i < HAK - used ? 'on' : '') + '"></i>'; return '<span class="oy-hk" aria-label="' + (HAK - used) + ' hak kaldı">' + h + '</span>'; }

  /* ---------- ana sekme ---------- */
  /* ctx: {pid, own, role:'o'|'v'|'b'|'bv'|'t', name, cls, kid (veli için çocuğun adı), theme:'sp'|'bb', layer} */
  function rankedOf(ctx) { return !!(ctx.pid && ctx.own && (ctx.role === 'o' || ctx.role === 'b')); }
  async function mount(el, ctx) {
    if (!el) return; css(); ctx = Object.assign({}, ctx); ctx.ranked = rankedOf(ctx);
    el.classList.add('oy-root'); el.classList.toggle('oy-bb', ctx.theme === 'bb'); el._oy = ctx;
    var i = wIdx(), k = wKey(i), g = gameOf(i);
    if (cacheOk(ctx)) paint(el, ctx, ctx.own ? ME.lig : null);
    else if (!el.querySelector('.oy-w')) el.innerHTML = '<div class="oy-w"><div class="oy-c oy-load">' + BRAIN + 'Oyunlar yükleniyor…</div></div>';
    if (ctx.ranked) await loadMine(ctx.pid);
    var L = await loadLig(ctx.own);
    if (el._oy !== ctx) return;
    paint(el, ctx, L);
    if (!el._oyb) { el._oyb = 1; el.addEventListener('click', function (ev) { var b = ev.target.closest('[data-oy]'); if (!b || !el.contains(b)) return; act(b.dataset.oy, b, el); }); }
  }
  function cacheOk(c) { return (!c.ranked || (ME.pid === c.pid && !!ME.rec)) && (!c.own || (ME.own === c.own && !!ME.lig)); }
  function paint(el, ctx, L) {
    var i = wIdx(), k = wKey(i), g = gameOf(i), kp = wKey(i - 1), gp = gameOf(i - 1), now = Date.now();
    var LM = withMe(L, k, ctx), R = rank(LM, k), RP = rank(L, kp), my = ctx.ranked ? myWeek(k, g) : { a: [] }, used = Math.min(HAK, my.a.length), b = ctx.ranked ? best(my, g) : null;
    var myH = ctx.ranked ? ME.h : '', kidN = ctx.kid ? mask(ctx.kid) : '';
    if (!ctx.ranked && kidN) R.forEach(function (e) { if (e.n === kidN && (!ctx.cls || e.c === ctx.cls)) myH = e.h; });
    var mi = -1; R.forEach(function (e, x) { if (e.h === myH) mi = x; });
    var h = '<div class="oy-w">';
    h += '<div class="oy-hero" style="--gc:' + g.col + ';--gb:' + g.bg + '"><div class="oy-hb"><span class="oy-wk">' + BRAIN + 'Bu haftanın oyunu · ' + wLab(i) + '</span><span class="oy-cd">⏳ Yeni oyun ' + left(wStart(i + 1) - now) + ' sonra</span></div>';
    h += '<div class="oy-hm"><div class="oy-gi">' + g.em + '</div><div class="oy-ht"><h2>' + g.ad + '</h2><p>' + g.ds + '</p><small>' + g.kr + '</small></div></div>';
    if (ctx.ranked) {
      h += '<div class="oy-hak">' + hakH(used) + '<b>' + (used >= HAK ? 'Bu haftaki 3 hakkını kullandın' : (HAK - used) + ' hakkın kaldı') + '</b>' + (b ? '<span class="oy-best">En iyin: <strong>' + fmtV(g, b) + '</strong>' + (mi >= 0 ? ' · ' + (mi + 1) + '. sıradasın' : '') + '</span>' : '') + '</div>';
      h += '<div class="oy-act">' + (used < HAK ? '<button class="oy-b oy-bp" data-oy="play">▶ Oyna <small>(1 hak)</small></button>' : '') + '<button class="oy-b' + (used >= HAK ? ' oy-bp' : '') + '" data-oy="pr">🎯 Antrenman <small>(sayılmaz)</small></button></div>';
    } else {
      h += '<div class="oy-note">' + (ctx.role === 'v' || ctx.role === 'bv' ? '👨‍👩‍👧 Sıralamaya sayılan 3 hakkı ' + (ctx.kid ? esc(ctx.kid.split(' ')[0]) : 'çocuğunuz') + ' kendi girişinden kullanır. Siz antrenman modunda deneyebilirsiniz.' + (mi >= 0 ? ' <b>Bu hafta ' + (mi + 1) + '. sırada (' + fmtV(g, R[mi]) + ').</b>' : '') : ctx.role === 't' ? 'Öğretmen görünümü: oyunu antrenman modunda deneyebilirsiniz.' : 'Sıralama bu sayfada kapalı; oyunu antrenman modunda deneyebilirsin.') + '</div>';
      h += '<div class="oy-act"><button class="oy-b oy-bp" data-oy="pr">🎯 Antrenman</button></div>';
    }
    h += '</div>';
    h += '<div class="oy-g2"><div class="oy-c"><h3>🏆 Bu haftanın sıralaması <small>' + R.length + ' oyuncu · canlı</small></h3>' + listH(g, R, myH, 10) + '</div>';
    h += '<div class="oy-c oy-chp"><h3>👑 Geçen haftanın şampiyonları' + (i >= 1 ? ' <small>' + gp.em + ' ' + gp.ad + ' · ' + wLab(i - 1) + '</small>' : '') + '</h3>' + (RP.length ? podH(gp, RP) + (RP.length > 3 ? '<div class="oy-more">' + RP.slice(3, 10).map(function (e, x) { return rowH(gp, e, x + 3, e.h === myH); }).join('') + '</div>' : '') : '<p class="oy-none">İlk şampiyonlar ' + dLab(wStart(i + 1)) + ' Perşembe sabahı açıklanacak.</p>') + '</div></div>';
    h += '<div class="oy-c"><h3>🗓 Oyun takvimi <small>her Perşembe 08:00\'de yeni oyun</small></h3><div class="oy-cal">';
    for (var x = 0; x < 4; x++) { var gg = gameOf(i + x); h += '<div class="oy-cl' + (x === 0 ? ' on' : '') + '" style="--gc:' + gg.col + ';--gb:' + gg.bg + '"><span>' + gg.em + '</span><b>' + gg.ad + '</b><small>' + (x === 0 ? 'Bu hafta · aktif' : wLab(i + x)) + '</small></div>'; }
    h += '</div><p class="oy-fine">BireBir Oyun Ligi: yalnız koçuna bağlı BireBir öğrencileri aynı ligde. Her öğrencinin haftada 3 hakkı var; en iyi sonucu sayılır. Şampiyonlar her Perşembe sabahı ana sayfada.</p></div>';
    h += fxH(ctx);
    h += '</div>';
    if (el._oyh !== h) { el._oyh = h; el.innerHTML = h; }
  }
  function act(a, b, el) {
    var ctx = el._oy, i = wIdx(), g = gameOf(i);
    if (a === 'play') return intro(g, true, ctx, el);
    if (a === 'pr') return intro(g, false, ctx, el);
    if (a.indexOf('fx:') === 0) { var f = gById(a.slice(3)); if (f) return intro(f, false, ctx, el); }
  }

  /* ---------- ana sayfa kartı ---------- */
  async function home(el, ctx) {
    if (!el) return; css(); ctx = Object.assign({}, ctx); ctx.ranked = rankedOf(ctx); el._oy = ctx; el.setAttribute('data-oyhome', '1');
    if (cacheOk(ctx)) homePaint(el, ctx, ctx.own ? ME.lig : null);
    if (ctx.ranked) await loadMine(ctx.pid);
    var L = ctx.own ? await loadLig(ctx.own) : null; if (el._oy !== ctx) return;
    homePaint(el, ctx, L);
    if (!el._oyb) { el._oyb = 1; el.addEventListener('click', function (ev) { var b = ev.target.closest('[data-oyh]'); if (!b) return; var c = el._oy; if (c && c.go) c.go(); }); }
  }
  function homePaint(el, ctx, L) {
    var i = wIdx(), g = gameOf(i), k = wKey(i), kp = wKey(i - 1), gp = gameOf(i - 1);
    var RP = L && i >= 1 ? rank(L, kp) : [], R = rank(withMe(L, k, ctx), k), live = !RP.length, my = ctx.ranked ? myWeek(k, g) : { a: [] }, used = Math.min(HAK, my.a.length);
    var show = live ? R : RP, sg = live ? g : gp;
    var h = '<div class="oy-home' + (ctx.theme === 'bb' ? ' oy-bb' : '') + '" style="--gc:' + g.col + ';--gb:' + g.bg + '"><div class="oy-hh"><span class="oy-hi">' + BRAIN + '</span><span class="oy-htx"><b>Oyun Ligi · ' + (live ? 'bu haftanın liderleri' : 'haftanın şampiyonları') + '</b><small>' + sg.em + ' ' + sg.ad + ' · ' + wLab(live ? i : i - 1) + '</small></span></div>';
    h += show.length ? podH(sg, show) : '<p class="oy-none">' + (live ? 'Bu hafta henüz kimse oynamadı. İlk sen ol!' : '') + '</p>';
    h += '<button class="oy-go" data-oyh="go"><span>' + g.em + '</span><b>Bu haftanın oyunu: ' + g.ad + '</b><small>' + (ctx.ranked ? (used >= HAK ? 'Hakların bitti · antrenman' : (HAK - used) + ' hakkın var') : 'Oyna') + ' ›</small></button></div>';
    if (el._oyh !== h) { el._oyh = h; el.innerHTML = h; }
  }

  /* ---------- oyun ekranı ---------- */
  var RUN = null;
  function layer(ctx) { return (ctx && ctx.layer) || document.getElementById('spP') || document.body; }
  function closeO() { if (RUN && RUN.stop) RUN.stop(); RUN = null; var o = document.getElementById('oyO'); if (o) o.remove(); document.documentElement.classList.remove('oy-lock'); }
  function intro(g, ranked, ctx, host) {
    css(); closeO();
    var k = wKey(wIdx()), used = ranked ? Math.min(HAK, myWeek(k, g).a.length) : 0;
    if (ranked && used >= HAK) ranked = false;
    var o = document.createElement('div'); o.id = 'oyO'; o.className = ctx.theme === 'bb' ? 'oy-bb' : ''; o.style.setProperty('--gc', g.col); o.style.setProperty('--gb', g.bg);
    o.innerHTML = '<div class="oy-ob"><button class="oy-x" data-o="x" aria-label="Kapat">✕</button><div class="oy-in"><div class="oy-gi big">' + g.em + '</div><h2>' + g.ad + '</h2><p>' + g.ds + '</p><p class="oy-kr">' + g.kr + '</p>' +
      (ranked ? '<div class="oy-warn">' + hakH(used) + '<span>Bu oyun <b>1 hakkını</b> kullanır. Başladıktan sonra çıkarsan hak yanar.</span></div>' : '<div class="oy-warn pr">🎯 <span><b>Antrenman</b> · sıralamaya sayılmaz, istediğin kadar oyna.</span></div>') +
      '<button class="oy-b oy-bp oy-start" data-o="go">' + (ranked ? '▶ Başla' : '▶ Antrenmana başla') + '</button></div></div>';
    layer(ctx).appendChild(o); document.documentElement.classList.add('oy-lock');
    o.addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-o]'); if (!b) return; var a = b.dataset.o;
      if (a === 'x') { if (RUN && RUN.live && RUN.ranked && !RUN.done) { if (!b.dataset.arm) { b.dataset.arm = 1; b.textContent = 'Hak yanacak · çık?'; b.classList.add('arm'); setTimeout(function () { if (b.isConnected) { delete b.dataset.arm; b.textContent = '✕'; b.classList.remove('arm'); } }, 3000); return; } } closeO(); refresh(host); return; }
      if (a === 'go') return start(g, ranked, ctx, host, o);
      if (a === 'again') return intro(g, b.dataset.r === '1', ctx, host);
      if (a === 'back') { closeO(); refresh(host); }
    });
  }
  function refresh(host) { if (host && host._oy) { if (host.classList.contains('oy-root')) mount(host, host._oy); } var hs = document.querySelectorAll('[data-oyhome]'); hs.forEach(function (e) { if (e._oy) home(e, e._oy); }); }
  function start(g, ranked, ctx, host, o) {
    var att = null, k = wKey(wIdx());
    if (ranked) {
      var W = ME.rec.w[k] = ME.rec.w[k] || { g: g.id, a: [] }; if (W.g !== g.id) { W.g = g.id; W.a = []; }
      if (W.a.length >= HAK) return intro(g, false, ctx, host);
      att = { st: Date.now() }; W.a.push(att); pushMine();
    }
    var ob = o.querySelector('.oy-ob');
    ob.innerHTML = '<div class="oy-hud"><button class="oy-x" data-o="x" aria-label="Çık">✕</button><span class="oy-hn">' + (ranked ? g.em : '🎯') + ' ' + g.ad + '</span><span class="oy-hi2" id="oyInfo"></span><span class="oy-tm" id="oyTm">' + (g.ty === 't' ? '0,0' : Math.round(g.dur / 1000)) + '</span>' + (g.ty === 's' ? '<span class="oy-sc" id="oySc">0</span>' : '') + '</div><div class="oy-st" id="oySt"><div class="oy-cnt" id="oyCnt">3</div></div>';
    var stg = ob.querySelector('#oySt'), tm = ob.querySelector('#oyTm'), sc = ob.querySelector('#oySc'), inf = ob.querySelector('#oyInfo');
    RUN = { ranked: ranked, live: true, done: false, stop: null };
    var my = RUN, n = 3, cd = setInterval(function () {
      if (RUN !== my) return clearInterval(cd);
      n--; var c = stg.querySelector('#oyCnt'); if (n > 0) { if (c) { c.textContent = n; c.style.animation = 'none'; void c.offsetWidth; c.style.animation = ''; } return; }
      clearInterval(cd); stg.innerHTML = ''; go();
    }, 700);
    function go() {
      var t0 = performance.now(), pen = 0, raf = 0, score = 0, ended = false;
      var api = {
        pen: function (ms) { pen += ms; tm.classList.remove('pn'); void tm.offsetWidth; tm.classList.add('pn'); },
        score: function (v) { score = v; if (sc) { sc.textContent = v; sc.classList.remove('bp'); void sc.offsetWidth; sc.classList.add('bp'); } },
        info: function (t) { inf.textContent = t; },
        end: function (r) { finish(r); }
      };
      my.live = true;
      var G0 = GAMES[g.id](stg, api);
      function tick() {
        if (ended) return; var el = performance.now() - t0;
        if (g.ty === 't') tm.textContent = ((el + pen) / 1000).toFixed(1).replace('.', ',');
        else { var lf = Math.max(0, g.dur - el); tm.textContent = Math.ceil(lf / 1000); tm.classList.toggle('lo', lf < 10000); if (lf <= 0) return finish({ s: score }); }
        raf = requestAnimationFrame(tick);
      }
      raf = requestAnimationFrame(tick);
      my.stop = function () { ended = true; cancelAnimationFrame(raf); if (G0 && G0.stop) G0.stop(); };
      function finish(r) {
        if (ended) return; ended = true; my.done = true; cancelAnimationFrame(raf); if (G0 && G0.stop) G0.stop();
        var el = performance.now() - t0, res = g.ty === 't' ? { t: Math.round(el + pen), s: 0 } : { s: Math.max(0, Math.round(r && r.s != null ? r.s : score)), t: g.dur };
        var prevB = ranked ? best(myWeek(k, g), g) : null; if (g.fx) res.fxr = fxSave(g, res);
        if (att) { att.en = Date.now(); att.s = res.s; att.t = res.t; pushMine(); }
        setTimeout(function () { result(g, ranked, ctx, host, o, res, prevB); }, 450);
      }
    }
  }
  async function result(g, ranked, ctx, host, o, res, prevB) {
    if (!o.isConnected) return;
    var k = wKey(wIdx()), used = ranked ? Math.min(HAK, myWeek(k, g).a.length) : 0, e = { s: res.s, t: res.t, at: Date.now() }, ok = valid(g, { en: 1, s: res.s, t: res.t }), rec = ranked && ok && (!prevB || cmp(g)(e, prevB) < 0);
    var ob = o.querySelector('.oy-ob'), rk = '';
    if (ranked) { var L = await loadLig(ctx.own, true), R = rank(withMe(L, k, ctx), k), mi = -1; R.forEach(function (x, j) { if (x.h === ME.h) mi = j; }); if (mi >= 0) rk = '<div class="oy-rkb">Bu haftaki sıran <b>' + (mi + 1) + '</b> / ' + R.length + '</div>'; }
    ob.innerHTML = '<button class="oy-x" data-o="back" aria-label="Kapat">✕</button><div class="oy-in oy-res">' + (rec ? '<div class="oy-conf" aria-hidden="true">' + Array.from({ length: 18 }, function (_, j) { return '<i style="--x:' + (Math.random() * 100) + '%;--d:' + (Math.random() * .6) + 's;--c:' + ['#F6C445', '#7C5CFF', '#14917F', '#E2553D'][j % 4] + '"></i>'; }).join('') + '</div>' : '') +
      '<div class="oy-gi big">' + (rec ? '🏆' : g.em) + '</div><small class="oy-rl">' + (ranked ? (!ok ? 'Bu sonuç olağan dışı hızlı, sıralamaya sayılmadı' : rec ? 'Yeni en iyi sonucun!' : 'Sonucun kaydedildi') : g.fx ? (res.fxr ? 'Yeni en iyi sonucun! 🎉' : 'En iyin: ' + fmtV(g, fxBest(g.id))) : 'Antrenman sonucu · sıralamaya sayılmadı') + '</small><div class="oy-val">' + fmtV(g, e) + '</div>' + (ranked && prevB && !rec ? '<small class="oy-rl">Bu haftaki en iyin: ' + fmtV(g, prevB) + '</small>' : '') + rk +
      (ranked ? '<div class="oy-warn">' + hakH(used) + '<span>' + (used >= HAK ? 'Bu haftaki hakların bitti. Perşembe yeni oyun geliyor!' : (HAK - used) + ' hakkın kaldı.') + '</span></div>' : '') +
      '<div class="oy-act c">' + (ranked && used < HAK ? '<button class="oy-b oy-bp" data-o="again" data-r="1">▶ Tekrar (1 hak)</button>' : '') + '<button class="oy-b' + (ranked && used < HAK ? '' : ' oy-bp') + '" data-o="again" data-r="0">🎯 Antrenman</button><button class="oy-b" data-o="back">Sıralamaya dön</button></div></div>';
  }

  /* ---------- oyunlar ---------- */
  function shuf(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  var GAMES = {};
  /* Hafıza Kartları */
  GAMES.haf = function (st, api) {
    var P = shuf(['🦊', '🐢', '🐙', '🦉', '🍉', '🚀', '⚽', '🌵', '🎈', '🍄', '🐝', '🌈', '🎲', '🧩', '🦋', '🍋']).slice(0, 8), C = shuf(P.concat(P)), open = [], got = 0, lock = false, mv = 0, tmr = 0;
    st.innerHTML = '<div class="oy-haf">' + C.map(function (e, i) { return '<button class="oy-cr" data-i="' + i + '" aria-label="Kart ' + (i + 1) + '"><span class="f">' + e + '</span><span class="b">' + BRAIN + '</span></button>'; }).join('') + '</div>';
    api.info('Eş: 0/8');
    st.onclick = function (ev) {
      var b = ev.target.closest('.oy-cr'); if (!b || lock || b.classList.contains('op') || b.classList.contains('ok')) return;
      b.classList.add('op'); open.push(b);
      if (open.length < 2) return;
      mv++; var a = open[0], c = open[1]; open = [];
      if (C[a.dataset.i] === C[c.dataset.i]) { a.classList.add('ok'); c.classList.add('ok'); got++; api.info('Eş: ' + got + '/8 · ' + mv + ' hamle'); if (got === 8) api.end({}); }
      else { lock = true; api.info('Eş: ' + got + '/8 · ' + mv + ' hamle'); tmr = setTimeout(function () { a.classList.remove('op'); c.classList.remove('op'); lock = false; }, 650); }
    };
    return { stop: function () { clearTimeout(tmr); st.onclick = null; } };
  };
  /* Sayı Avı */
  GAMES.say = function (st, api) {
    var N = shuf(Array.from({ length: 25 }, function (_, i) { return i + 1; })), nx = 1;
    st.innerHTML = '<div class="oy-say">' + N.map(function (n) { return '<button data-n="' + n + '">' + n + '</button>'; }).join('') + '</div>';
    api.info('Sıradaki: 1');
    st.onclick = function (ev) {
      var b = ev.target.closest('[data-n]'); if (!b || b.classList.contains('ok')) return;
      if (+b.dataset.n === nx) { b.classList.add('ok'); nx++; if (nx > 25) { api.info('Bitti!'); return api.end({}); } api.info('Sıradaki: ' + nx); }
      else { api.pen(1000); b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); }
    };
    return { stop: function () { st.onclick = null; } };
  };
  /* Renk Tuzağı */
  GAMES.ren = function (st, api) {
    var C = [['KIRMIZI', '#E0332A'], ['MAVİ', '#2563EB'], ['YEŞİL', '#16A34A'], ['SARI', '#E5AD00'], ['MOR', '#8B3FD9']], s = 0, cur = null, lk = false, tm = 0;
    st.innerHTML = '<div class="oy-ren"><div class="oy-rw" id="oyRw"></div><p class="oy-rq">Yazının <b>rengi</b> hangisi?</p><div class="oy-ro" id="oyRo"></div></div>';
    var w = st.querySelector('#oyRw'), ro = st.querySelector('#oyRo');
    function next() {
      var wi = Math.floor(Math.random() * C.length), ki = Math.random() < .22 ? wi : (wi + 1 + Math.floor(Math.random() * (C.length - 1))) % C.length;
      var opts = shuf([ki].concat(shuf(C.map(function (_, i) { return i; }).filter(function (i) { return i !== ki; })).slice(0, 3)));
      cur = ki; w.textContent = C[wi][0]; w.style.color = C[ki][1]; w.classList.remove('in'); void w.offsetWidth; w.classList.add('in');
      ro.innerHTML = opts.map(function (i) { return '<button data-k="' + i + '">' + C[i][0] + '</button>'; }).join('');
    }
    st.onclick = function (ev) {
      var b = ev.target.closest('[data-k]'); if (!b || lk) return;
      var ok = +b.dataset.k === cur; s = ok ? s + 1 : Math.max(0, s - 1); api.score(s);
      b.classList.add(ok ? 'ok' : 'no'); lk = true; tm = setTimeout(function () { lk = false; next(); }, ok ? 140 : 380);
    };
    next();
    return { stop: function () { clearTimeout(tm); st.onclick = null; } };
  };
  /* Kelime Çözücü */
  var WORDS = 'KAPI MASA OKUL ELMA KEDİ KUZU SAAT YAZI KALE DERE TAVA KOVA LALE BOYA SOBA KUPA TOKA PERİ NOTA KAYA DOST KÖŞE ÖDEV ŞİİR BULUT GÜNEŞ ŞEKER KÖPRÜ ÇİÇEK BAHÇE KİTAP KALEM SİLGİ TAHTA SINIF MÜZİK RESİM HAYAL SEVGİ DÜNYA BALIK KÖPEK TAVUK ASLAN ZEBRA LİMON KİRAZ ÇORBA ŞAPKA ÇANTA KAŞIK TABAK MASAL ŞARKI ROMAN YAZAR ÇİLEK GÖLGE DENİZ ORMAN DEFTER YILDIZ PEYNİR BARDAK YAPRAK TOPRAK KELİME HİKAYE OKUMAK KARPUZ MANTAR TAVŞAN ZÜRAFA KAPLAN MEKTUP BAYRAK TÜRKÇE SÖZLÜK SÖZCÜK BAŞARI MACERA SANDIK ARKADAŞ ÖĞRENCİ BİSKÜVİ KARINCA KELEBEK PAPAĞAN ŞEMSİYE PENCERE GÖKYÜZÜ OYUNCAK DOMATES PATATES HEYECAN MERAKLI'.split(' ');
  function wkey(w) { return Array.from(w).sort().join(''); }
  GAMES.kel = function (st, api) {
    var K = {}; WORDS.forEach(function (w) { (K[wkey(w)] = K[wkey(w)] || []).push(w); });
    var T = {}; WORDS.forEach(function (w) { var n = Array.from(w).length; if (n < 4 || n > 7) return; (T[n] = T[n] || []).push(w); }); Object.keys(T).forEach(function (n) { T[n] = shuf(T[n]); });
    var used = {}, s = 0, q = 0, word = '', tiles = [], pick = [], lk = false, tm = 0;
    function take() { var n = q < 2 ? 4 : q < 5 ? 5 : q < 9 ? (Math.random() < .5 ? 5 : 6) : (Math.random() < .5 ? 6 : 7), L = T[n] || []; for (var i = 0; i < L.length; i++) if (!used[L[i]]) { used[L[i]] = 1; return L[i]; } used = {}; return L[0] || 'KİTAP'; }
    st.innerHTML = '<div class="oy-kel"><div class="oy-kb" id="oyKb"></div><div class="oy-kt" id="oyKt"></div><div class="oy-ka"><button class="oy-b" data-kk="clr">⌫ Sil</button><button class="oy-b" data-kk="pas">⏭ Pas</button></div></div>';
    var kb = st.querySelector('#oyKb'), kt = st.querySelector('#oyKt');
    function next() {
      word = take(); q++; var L = Array.from(word), S = shuf(L), g = 0; while (S.join('') === word && g++ < 20) S = shuf(L);
      tiles = S; pick = []; draw(); api.info(q + '. kelime · ' + L.length + ' harf');
    }
    function draw() {
      var n = tiles.length; kb.innerHTML = Array.from({ length: n }, function (_, i) { return '<span class="' + (pick[i] != null ? 'f' : '') + '">' + (pick[i] != null ? tiles[pick[i]] : '') + '</span>'; }).join('');
      kt.innerHTML = tiles.map(function (c, i) { return '<button data-t="' + i + '"' + (pick.indexOf(i) >= 0 ? ' disabled' : '') + '>' + c + '</button>'; }).join('');
    }
    function check() {
      var w = pick.map(function (i) { return tiles[i]; }).join(''), ok = (K[wkey(w)] || []).indexOf(w) >= 0 || w === word;
      lk = true;
      if (ok) { s += Array.from(w).length; api.score(s); kb.classList.add('ok'); tm = setTimeout(function () { kb.classList.remove('ok'); lk = false; next(); }, 420); }
      else { kb.classList.add('no'); tm = setTimeout(function () { kb.classList.remove('no'); pick = []; lk = false; draw(); }, 450); }
    }
    st.onclick = function (ev) {
      if (lk) return; var t = ev.target.closest('[data-t]'), k = ev.target.closest('[data-kk]');
      if (t) { var i = +t.dataset.t; if (pick.indexOf(i) >= 0) return; pick.push(i); draw(); if (pick.length === tiles.length) check(); return; }
      if (ev.target.closest('#oyKb')) { if (pick.length) { pick.pop(); draw(); } return; }
      if (!k) return;
      if (k.dataset.kk === 'clr') { pick = []; draw(); return; }
      if (k.dataset.kk === 'pas') { lk = true; kb.innerHTML = Array.from(word).map(function (c) { return '<span class="f sh">' + c + '</span>'; }).join(''); tm = setTimeout(function () { lk = false; next(); }, 750); }
    };
    next();
    return { stop: function () { clearTimeout(tm); st.onclick = null; } };
  };

  /* ---------- serbest oyunlar (BireBir, 12 Aralık 2026) ----------
     Lig dönüşüne (G) GİRMEZ: tools/push/oyun.mjs'deki G tablosu değişmesin diye ayrı X tablosu. Hep antrenman; en iyi sonuç yalnız cihazda (localStorage). */
  function fxBest(id) { try { return JSON.parse(localStorage.getItem('sp-oyx-' + id) || 'null'); } catch (e) { return null; } }
  function fxSave(g, res) { var b = fxBest(g.id), better = !b || (g.ty === 't' ? res.t < b.t : res.s > b.s); if (better) { try { localStorage.setItem('sp-oyx-' + g.id, JSON.stringify({ s: res.s, t: res.t, at: Date.now() })); } catch (e) {} } return better; }
  function fxH(ctx) {
    return '<div class="oy-c"><h3>🧩 Serbest oyunlar <small>sıralamaya sayılmaz · istediğin kadar oyna</small></h3><div class="oy-fx">' + X.map(function (g) {
      var b = fxBest(g.id); return '<button class="oy-fxb" data-oy="fx:' + g.id + '" style="--gc:' + g.col + ';--gb:' + g.bg + '"><span class="oy-fxe">' + g.em + '</span><b>' + g.ad + '</b><small>' + g.ds + '</small><em>' + (b ? 'En iyin: ' + fmtV(g, b) : '▶ Oyna') + '</em></button>';
    }).join('') + '</div></div>';
  }
  /* Mini Sudoku: 4×4, her satır, sütun ve 2×2 kutuda 1–4 */
  GAMES.sud = function (st, api) {
    var B = [[1, 2, 3, 4], [3, 4, 1, 2], [2, 1, 4, 3], [4, 3, 2, 1]], P = shuf([1, 2, 3, 4]), r, c;
    B = B.map(function (row) { return row.map(function (v) { return P[v - 1]; }); });
    if (Math.random() < .5) B = [B[1], B[0], B[2], B[3]]; if (Math.random() < .5) B = [B[0], B[1], B[3], B[2]]; if (Math.random() < .5) B = [B[2], B[3], B[0], B[1]];
    if (Math.random() < .5) B = B.map(function (row) { return [row[1], row[0], row[2], row[3]]; }); if (Math.random() < .5) B = B[0].map(function (_, j) { return B.map(function (row) { return row[j]; }); });
    var V = [], fix = [], hide = shuf(Array.from({ length: 16 }, function (_, i) { return i; })).slice(0, 10), sel = -1, tmr = 0;
    for (var i = 0; i < 16; i++) { var h = hide.indexOf(i) >= 0; V[i] = h ? 0 : B[i >> 2][i & 3]; fix[i] = !h; }
    function bad(i, v) { var r0 = i >> 2, c0 = i & 3; for (var j = 0; j < 16; j++) { if (j === i || V[j] !== v) continue; var r1 = j >> 2, c1 = j & 3; if (r1 === r0 || c1 === c0 || ((r1 >> 1) === (r0 >> 1) && (c1 >> 1) === (c0 >> 1))) return true; } return false; }
    function draw() {
      st.innerHTML = '<div class="oy-sud"><div class="oy-sg">' + V.map(function (v, i) { return '<button data-c="' + i + '" class="' + (fix[i] ? 'fx' : '') + (sel === i ? ' sel' : '') + ((i & 3) === 1 ? ' br' : '') + ((i >> 2) === 1 ? ' bb' : '') + '">' + (v || '') + '</button>'; }).join('') + '</div><div class="oy-sp">' + [1, 2, 3, 4].map(function (n) { return '<button data-n="' + n + '">' + n + '</button>'; }).join('') + '<button data-n="0">⌫</button></div></div>';
      var left = V.filter(function (v) { return !v; }).length; api.info(left ? left + ' boş kare' : 'Bitti!');
    }
    st.onclick = function (ev) {
      var c = ev.target.closest('[data-c]'), n = ev.target.closest('[data-n]');
      if (c) { var i = +c.dataset.c; if (!fix[i]) { sel = i; draw(); } return; }
      if (!n || sel < 0) return; var v = +n.dataset.n;
      if (v && bad(sel, v)) { api.pen(2000); var el = st.querySelector('[data-c="' + sel + '"]'); if (el) { el.classList.remove('no'); void el.offsetWidth; el.classList.add('no'); } return; }
      V[sel] = v; var nx = -1; for (var k = 1; k <= 16; k++) { var j = (sel + k) % 16; if (!fix[j] && !V[j]) { nx = j; break; } } if (v && nx >= 0) sel = nx; draw();
      if (V.every(function (x) { return x; })) api.end({});
    };
    sel = hide.slice().sort(function (a, b) { return a - b; })[0]; draw();
    return { stop: function () { clearTimeout(tmr); st.onclick = null; } };
  };
  /* ortak: 4 seçenekli hızlı soru oyunu */
  function quiz(st, api, gen, q) {
    var s = 0, cur = null, lk = false, tm = 0, n = 0;
    st.innerHTML = '<div class="oy-qz"><p class="oy-rq">' + q + '</p><div class="oy-qq" id="oyQq"></div><div class="oy-ro" id="oyQo"></div></div>';
    var w = st.querySelector('#oyQq'), ro = st.querySelector('#oyQo');
    function next() { var Q = gen(n++); cur = Q.a; w.innerHTML = Q.q; w.classList.remove('in'); void w.offsetWidth; w.classList.add('in'); ro.innerHTML = Q.o.map(function (x) { return '<button data-k="' + x + '">' + x + '</button>'; }).join(''); }
    st.onclick = function (ev) {
      var b = ev.target.closest('[data-k]'); if (!b || lk) return;
      var ok = String(b.dataset.k) === String(cur); s = ok ? s + 1 : Math.max(0, s - 1); api.score(s);
      b.classList.add(ok ? 'ok' : 'no'); if (!ok) { var r = ro.querySelector('[data-k="' + cur + '"]'); if (r) r.classList.add('ok'); }
      lk = true; tm = setTimeout(function () { lk = false; next(); }, ok ? 160 : 650);
    };
    next();
    return { stop: function () { clearTimeout(tm); st.onclick = null; } };
  }
  function ri(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function opts(a, near) { var o = [a], g = 0; while (o.length < 4 && g++ < 60) { var d = near[ri(0, near.length - 1)] * (Math.random() < .5 ? -1 : 1), v = a + d; if (v >= 0 && o.indexOf(v) < 0) o.push(v); } while (o.length < 4) o.push(a + o.length * 3); return shuf(o); }
  /* Örüntü Bul: sayı dizisinin devamı */
  GAMES.oru = function (st, api) {
    return quiz(st, api, function (n) {
      var L = n < 4 ? 0 : n < 9 ? 1 : 2, t = ri(0, [1, 3, 5][L]), a = ri(1, 9), d = ri(2, 4 + L * 3), s = [];
      if (t === 0) for (var i = 0; i < 5; i++) s.push(a + d * i);
      else if (t === 1) { a = ri(30, 60); for (i = 0; i < 5; i++) s.push(a - d * i); }
      else if (t === 2) { var m = ri(2, 3); a = ri(1, 4); for (i = 0; i < 5; i++) s.push(a * Math.pow(m, i)); }
      else if (t === 3) { var e = ri(1, 3), f = ri(4, 7); s.push(a); for (i = 1; i < 5; i++) s.push(s[i - 1] + (i % 2 ? e : f)); }
      else if (t === 4) { a = ri(1, 4); for (i = 0; i < 5; i++) s.push((a + i) * (a + i)); }
      else { s = [ri(1, 3), ri(2, 5)]; for (i = 2; i < 5; i++) s.push(s[i - 1] + s[i - 2]); }
      var ans = s.pop(); return { q: s.join('<i>,</i> ') + '<i>,</i> <b>?</b>', a: ans, o: opts(ans, [1, 2, 3, d, d + 1]) };
    }, 'Dizinin devamı hangisi?');
  };
  /* İşlem Ustası: hızlı zihinden işlem */
  GAMES.isl = function (st, api) {
    return quiz(st, api, function (n) {
      var L = n < 5 ? 0 : n < 12 ? 1 : 2, k = ri(0, [1, 2, 3][L]), a, b, ans, s;
      if (k === 0) { a = ri(5, 20 + L * 30); b = ri(3, 15 + L * 20); ans = a + b; s = a + ' + ' + b; }
      else if (k === 1) { a = ri(15, 40 + L * 40); b = ri(3, a - 2); ans = a - b; s = a + ' − ' + b; }
      else if (k === 2) { a = ri(2, 9 + L); b = ri(2, 9 + L); ans = a * b; s = a + ' × ' + b; }
      else { b = ri(2, 9); ans = ri(2, 12); a = b * ans; s = a + ' ÷ ' + b; }
      return { q: s + ' <i>=</i> <b>?</b>', a: ans, o: opts(ans, [1, 2, 10, k === 2 ? a : 3]) };
    }, 'Sonuç hangisi?');
  };
  /* Ok Yönü: ortadaki okun yönü (dikkat) */
  GAMES.yon = function (st, api) {
    var s = 0, cur = '', lk = false, tm = 0, kd;
    st.innerHTML = '<div class="oy-yon"><p class="oy-rq"><b>Ortadaki</b> ok hangi yöne bakıyor?</p><div class="oy-yr" id="oyYr"></div><div class="oy-ya"><button data-y="L" aria-label="Sol">⬅</button><button data-y="R" aria-label="Sağ">➡</button></div></div>';
    var w = st.querySelector('#oyYr');
    function next() { cur = Math.random() < .5 ? 'L' : 'R'; var side = Math.random() < .6 ? (cur === 'L' ? 'R' : 'L') : cur, ch = { L: '←', R: '→' }, off = ri(0, 2) * 14;
      w.innerHTML = [side, side, cur, side, side].map(function (d, i) { return '<span' + (i === 2 ? ' class="m"' : '') + '>' + ch[d] + '</span>'; }).join(''); w.style.transform = 'translateX(' + (Math.random() < .5 ? -off : off) + 'px)'; }
    function ans(d) { if (lk) return; var ok = d === cur; s = ok ? s + 1 : Math.max(0, s - 1); api.score(s); w.classList.remove('ok', 'no'); void w.offsetWidth; w.classList.add(ok ? 'ok' : 'no'); lk = true; tm = setTimeout(function () { lk = false; next(); }, ok ? 120 : 420); }
    st.onclick = function (ev) { var b = ev.target.closest('[data-y]'); if (b) ans(b.dataset.y); };
    kd = function (ev) { if (ev.key === 'ArrowLeft') { ev.preventDefault(); ans('L'); } else if (ev.key === 'ArrowRight') { ev.preventDefault(); ans('R'); } };
    document.addEventListener('keydown', kd); next();
    return { stop: function () { clearTimeout(tm); st.onclick = null; document.removeEventListener('keydown', kd); } };
  };

  /* ---------- öğretmen: derleme ---------- */
  /* students: [{pid, n, c}] · tok: öğretmen kimlik jetonu · uid: öğretmen uid → oyunlig/{uid} günceller */
  async function compile(students, tok, uid, onProg) {
    var cur = null; try { var d = await dget('oyunlig/' + uid, tok); cur = d && d.j; } catch (e) { if (e && e.status === 403) throw e; }
    var L = cur && cur.w ? JSON.parse(JSON.stringify(cur)) : { v: 1, w: {} }, names = {}, n = 0, done = 0;
    var Q = students.slice(), work = async function () {
      while (Q.length) {
        var s = Q.shift(); try {
          var h = await hid(s.pid); names[h] = s;
          var r = await dget('oyunreq/' + s.pid, tok); if (r && r.j) { var E = entries(r.j, s.n, s.c); Object.keys(E).forEach(function (k) { var W = L.w[k] = L.w[k] || { g: gameOf(keyIdx(k)).id, e: {} }; W.e = W.e || {}; W.e[h] = E[k]; n++; }); }
        } catch (e) {} done++; if (onProg) onProg(done, students.length);
      }
    };
    await Promise.all([work(), work(), work(), work(), work(), work()]);
    prune(L); L.v = 1;
    var ch = JSON.stringify(L.w) !== JSON.stringify((cur && cur.w) || {});
    if (ch) { L.at = Date.now(); await dput('oyunlig/' + uid, L, tok); }
    ME.lig = L; ME.own = uid; ME.ligAt = Date.now();
    return { lig: L, names: names, changed: ch, n: n };
  }

  var CSS = `
.oy-root{display:block}
.oyslot{margin:0 0 12px}.oyslot:empty{display:none}
.oy-w{display:grid;gap:14px;font-family:Nunito,system-ui,sans-serif;color:#1E1D1A}
.oy-c{background:rgba(255,255,255,.78);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);border:1px solid rgba(30,29,26,.08);border-radius:22px;padding:16px}
.oy-c h3{margin:0 0 10px;font-size:15.5px;font-weight:900;display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 8px}
.oy-c h3 small{font-size:11.5px;font-weight:800;color:#8A8270}
.oy-load{display:flex;align-items:center;gap:10px;font-weight:800;color:#8A8270}.oy-load svg{width:26px;height:26px;color:#C98410;animation:oyPu 1.2s ease-in-out infinite}
@keyframes oyPu{50%{transform:scale(1.12);opacity:.6}}
.oy-hero{position:relative;overflow:hidden;border-radius:26px;padding:18px;background:linear-gradient(135deg,var(--gb),#fff 70%);border:1px solid rgba(30,29,26,.08)}
.oy-hero::before{content:"";position:absolute;right:-60px;top:-60px;width:220px;height:220px;border-radius:50%;background:radial-gradient(circle,var(--gc),transparent 70%);opacity:.18}
.oy-hb{display:flex;flex-wrap:wrap;justify-content:space-between;gap:6px 10px;font-size:12px;font-weight:900;color:#6F6756;position:relative}
.oy-wk{display:inline-flex;align-items:center;gap:6px;text-transform:uppercase;letter-spacing:.04em}.oy-wk svg{width:17px;height:17px;color:var(--gc)}
.oy-cd{background:rgba(255,255,255,.75);border-radius:99px;padding:3px 10px;border:1px solid rgba(30,29,26,.08)}
.oy-hm{display:flex;gap:14px;align-items:center;margin:14px 0 12px;position:relative}
.oy-gi{flex:none;width:64px;height:64px;border-radius:20px;display:grid;place-items:center;font-size:34px;background:#fff;box-shadow:inset 0 0 0 2px var(--gc)}
.oy-gi.big{width:92px;height:92px;font-size:52px;border-radius:28px;margin:0 auto 10px}
.oy-ht h2{margin:0;font-size:22px;font-weight:900;line-height:1.1}.oy-ht p{margin:4px 0 2px;font-size:14px;font-weight:700}.oy-ht small{font-size:12px;font-weight:800;color:#8A8270}
.oy-hak{display:flex;flex-wrap:wrap;align-items:center;gap:6px 12px;font-size:13.5px;position:relative}
.oy-hk{display:inline-flex;gap:5px}.oy-hk i{width:14px;height:14px;border-radius:50%;background:rgba(30,29,26,.12)}.oy-hk i.on{background:var(--gc,#C98410);box-shadow:0 0 0 3px rgba(255,255,255,.8),0 0 0 4px var(--gc,#C98410)}
.oy-best{font-weight:700;color:#5C5545}.oy-best strong{color:#1E1D1A}
.oy-act{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px;position:relative}.oy-act.c{justify-content:center}
.oy-b{appearance:none;border:1px solid rgba(30,29,26,.14);background:#fff;color:#1E1D1A;font:900 14.5px/1.1 Nunito,system-ui,sans-serif;padding:12px 18px;border-radius:16px;cursor:pointer;display:inline-flex;align-items:center;gap:6px;transition:transform .12s}
.oy-b small{font-size:11.5px;font-weight:800;opacity:.7}.oy-b:active{transform:scale(.96)}
.oy-bp{background:linear-gradient(180deg,#FFE08A,#F6C445);border-color:#E0A020;box-shadow:0 6px 16px -8px rgba(201,132,16,.8)}
.oy-note{font-size:13.5px;font-weight:700;color:#5C5545;background:rgba(255,255,255,.7);border-radius:14px;padding:10px 12px;position:relative}
.oy-g2{display:grid;gap:14px}@media(min-width:760px){.oy-g2{grid-template-columns:1fr 1fr}}
.oy-r{display:flex;align-items:center;gap:10px;padding:8px 6px;border-radius:12px}.oy-r+.oy-r{border-top:1px solid rgba(30,29,26,.06)}
.oy-r.me{background:#FFF6CF;border-top-color:transparent;box-shadow:inset 0 0 0 1.5px #F6C445}.oy-r.me+.oy-r{border-top-color:transparent}
.oy-rk{flex:none;width:28px;text-align:center;font-weight:900;font-size:14px;color:#8A8270}.oy-r.t1 .oy-rk,.oy-r.t2 .oy-rk,.oy-r.t3 .oy-rk{font-size:19px}
.oy-rn{flex:1;min-width:0}.oy-rn b{display:block;font-size:14px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.oy-rn b em{font-style:normal;font-size:10.5px;background:#1E1D1A;color:#fff;border-radius:99px;padding:1px 6px;vertical-align:2px}
.oy-rn small{font-size:11.5px;font-weight:800;color:#8A8270}.oy-rv{font-weight:900;font-size:14px;white-space:nowrap}
.oy-gap{text-align:center;color:#B0A890;font-weight:900;line-height:1}
.oy-none{margin:6px 0;font-size:13.5px;font-weight:700;color:#8A8270}
.oy-pod{display:grid;grid-template-columns:1fr 1.15fr 1fr;align-items:end;gap:8px;margin-top:4px}
.oy-pd{position:relative;text-align:center;display:flex;flex-direction:column;align-items:center;gap:1px;min-width:0}
.oy-pd b{font-size:13px;font-weight:900;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.oy-pd small{font-size:11px;font-weight:800;color:#8A8270}.oy-pd em{font-style:normal;font-size:12.5px;font-weight:900;margin-bottom:5px}
.oy-pa{width:46px;height:46px;border-radius:50%;display:grid;place-items:center;font-weight:900;font-size:19px;background:#fff;box-shadow:0 0 0 3px #E6DFCB;margin-bottom:4px}
.oy-pd.p1 .oy-pa{width:56px;height:56px;font-size:23px;box-shadow:0 0 0 3px #F6C445,0 8px 18px -8px rgba(201,132,16,.9)}.oy-pd.p2 .oy-pa{box-shadow:0 0 0 3px #C9CED6}.oy-pd.p3 .oy-pa{box-shadow:0 0 0 3px #D9A27A}
.oy-pm{font-size:22px;line-height:1}
.oy-pd i{display:block;width:100%;border-radius:12px 12px 4px 4px;background:linear-gradient(180deg,#F3EEDF,#E8E0C8)}.oy-pd.p1 i{height:62px;background:linear-gradient(180deg,#FFE9A3,#F6C445)}.oy-pd.p2 i{height:44px}.oy-pd.p3 i{height:30px}
.oy-pd.e{visibility:hidden}
.oy-more{margin-top:8px}
.oy-cal{display:grid;grid-template-columns:repeat(2,1fr);gap:8px}@media(min-width:760px){.oy-cal{grid-template-columns:repeat(4,1fr)}}
.oy-cl{border-radius:16px;padding:10px 12px;background:#FBF8F0;border:1px solid rgba(30,29,26,.06);display:grid;grid-template-columns:auto 1fr;column-gap:8px;align-items:center}
.oy-cl span{grid-row:span 2;font-size:24px}.oy-cl b{font-size:13.5px;font-weight:900}.oy-cl small{font-size:11.5px;font-weight:800;color:#8A8270}
.oy-cl.on{background:linear-gradient(135deg,var(--gb),#fff);box-shadow:inset 0 0 0 2px var(--gc)}
.oy-fine{margin:10px 0 0;font-size:12px;font-weight:700;color:#8A8270}
/* ana sayfa kartı */
.oy-home{border-radius:22px;padding:14px 16px;background:linear-gradient(135deg,#FFF7DA,#fff 60%);border:1px solid rgba(201,132,16,.22);font-family:Nunito,system-ui,sans-serif;color:#1E1D1A;position:relative;overflow:hidden}
.oy-home::after{content:"";position:absolute;right:-40px;top:-50px;width:160px;height:160px;border-radius:50%;background:radial-gradient(circle,#F6C445,transparent 70%);opacity:.25;pointer-events:none}
.oy-hh{display:flex;align-items:center;gap:10px;margin-bottom:8px}.oy-hi{flex:none;width:38px;height:38px;border-radius:13px;display:grid;place-items:center;background:#1E1D1A;color:#F6C445}.oy-hi svg{width:23px;height:23px}
.oy-htx b{display:block;font-size:15px;font-weight:900}.oy-htx small{font-size:12px;font-weight:800;color:#8A8270}
.oy-go{position:relative;z-index:1;margin-top:10px;width:100%;display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:10px;text-align:left;border:0;border-radius:16px;padding:10px 12px;background:#1E1D1A;color:#fff;cursor:pointer;font-family:inherit}
.oy-go span{font-size:22px}.oy-go b{font-size:13.5px;font-weight:900}.oy-go small{font-size:12px;font-weight:900;color:#F6C445;white-space:nowrap}
/* BireBir teması */
.oy-bb .oy-bp,#oyO.oy-bb .oy-bp{background:linear-gradient(180deg,#F0C75A,#E09A1A);border-color:#B57708}
.oy-home.oy-bb{background:linear-gradient(135deg,#1C1A16,#2A2519);border-color:#3A3120;color:#F6F2E8}.oy-home.oy-bb .oy-htx small,.oy-home.oy-bb .oy-pd small{color:#B9AF92}.oy-home.oy-bb .oy-hi{background:#E09A1A;color:#161616}.oy-home.oy-bb .oy-go{background:#E09A1A;color:#161616}.oy-home.oy-bb .oy-go small{color:#161616}.oy-home.oy-bb .oy-pa{background:#2E291E;color:#F6F2E8}.oy-home.oy-bb .oy-pd i{background:linear-gradient(180deg,#3A3324,#2A2519)}.oy-home.oy-bb .oy-pd.p1 i{background:linear-gradient(180deg,#F0C75A,#E09A1A)}.oy-home.oy-bb .oy-none{color:#B9AF92}
/* oyun ekranı */
html.oy-lock,html.oy-lock body{overflow:hidden!important}
#oyO{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:stretch;justify-content:center;background:radial-gradient(120% 80% at 50% 0%,var(--gb),#FBF8F0 60%);font-family:Nunito,system-ui,sans-serif;color:#1E1D1A;animation:oyIn .22s ease;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}
@keyframes oyIn{from{opacity:0;transform:scale(.98)}}
.oy-ob{position:relative;width:min(640px,100%);display:flex;flex-direction:column;padding:calc(12px + env(safe-area-inset-top,0px)) 14px calc(14px + env(safe-area-inset-bottom,0px))}
.oy-x{position:absolute;right:14px;top:calc(12px + env(safe-area-inset-top,0px));z-index:2;min-width:42px;height:42px;border-radius:21px;border:1px solid rgba(30,29,26,.12);background:rgba(255,255,255,.85);font:900 16px/1 Nunito,system-ui,sans-serif;color:#1E1D1A;cursor:pointer;padding:0 12px}
.oy-x.arm{background:#E2553D;color:#fff;border-color:#E2553D;font-size:13px}
.oy-in{margin:auto;text-align:center;max-width:440px;padding:20px 6px;position:relative}
.oy-in h2{margin:0;font-size:28px;font-weight:900}.oy-in p{margin:8px 0 0;font-size:15.5px;font-weight:700}.oy-in .oy-kr{color:#6F6756;font-size:14px}
.oy-warn{display:flex;align-items:center;justify-content:center;gap:10px;margin:18px auto 0;background:rgba(255,255,255,.8);border:1px solid rgba(30,29,26,.08);border-radius:16px;padding:10px 14px;font-size:13.5px;font-weight:700;text-align:left}
.oy-start{margin-top:20px;font-size:18px;padding:16px 34px;border-radius:20px}
.oy-hud{position:relative;display:flex;align-items:center;gap:8px;padding-right:56px;min-height:44px}
.oy-hud .oy-x{top:0;right:0}
.oy-hn{font-weight:900;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.oy-hn em{font-style:normal;font-size:11px;background:#1E1D1A;color:#fff;border-radius:99px;padding:2px 7px;vertical-align:2px}
.oy-hi2{flex:1;text-align:center;font-size:12.5px;font-weight:800;color:#6F6756;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.oy-tm,.oy-sc{flex:none;min-width:58px;text-align:center;font-weight:900;font-size:18px;background:#fff;border-radius:14px;padding:6px 10px;border:1px solid rgba(30,29,26,.1);font-variant-numeric:tabular-nums}
.oy-sc{background:var(--gc);color:#fff;border-color:transparent}.oy-sc.bp{animation:oyBp .25s ease}@keyframes oyBp{50%{transform:scale(1.18)}}
.oy-tm.lo{color:#E2553D}.oy-tm.pn{animation:oyPn .5s ease}@keyframes oyPn{30%{background:#E2553D;color:#fff;transform:scale(1.1)}}
.oy-st{flex:1;display:flex;align-items:center;justify-content:center;padding:12px 0;min-height:0}
.oy-cnt{font-size:110px;font-weight:900;color:var(--gc);animation:oyCn .7s ease}@keyframes oyCn{from{transform:scale(1.6);opacity:0}}
.oy-haf{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;width:min(100%,62vh,520px)}
.oy-cr{position:relative;aspect-ratio:1;border:0;padding:0;background:none;cursor:pointer;perspective:600px}
.oy-cr span{position:absolute;inset:0;border-radius:18px;display:grid;place-items:center;backface-visibility:hidden;-webkit-backface-visibility:hidden;transition:transform .32s cubic-bezier(.3,1.3,.5,1)}
.oy-cr .b{background:linear-gradient(135deg,var(--gc),#1E1D1A 160%);color:rgba(255,255,255,.55)}.oy-cr .b svg{width:42%;height:42%}
.oy-cr .f{background:#fff;font-size:clamp(28px,8vw,44px);transform:rotateY(180deg);box-shadow:inset 0 0 0 2px rgba(30,29,26,.08)}
.oy-cr.op .b{transform:rotateY(-180deg)}.oy-cr.op .f{transform:none}.oy-cr.ok .f{box-shadow:inset 0 0 0 3px #16A34A;background:#ECFBF1}
.oy-say{display:grid;grid-template-columns:repeat(5,1fr);gap:8px;width:min(100%,62vh,520px)}
.oy-say button{aspect-ratio:1;border-radius:16px;border:1px solid rgba(30,29,26,.1);background:#fff;font:900 clamp(20px,6vw,30px)/1 Nunito,system-ui,sans-serif;color:#1E1D1A;cursor:pointer;touch-action:manipulation}
.oy-say button.ok{background:var(--gc);color:#fff;border-color:transparent;transform:scale(.92);transition:transform .15s}
.oy-say button.no{animation:oySh .35s ease;background:#FDECE8}@keyframes oySh{25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}
.oy-ren{width:min(100%,520px);text-align:center}
.oy-fx{display:grid;grid-template-columns:repeat(2,1fr);gap:8px}@media(min-width:760px){.oy-fx{grid-template-columns:repeat(4,1fr)}}
.oy-fxb{all:unset;box-sizing:border-box;cursor:pointer;display:flex;flex-direction:column;gap:3px;padding:12px;border-radius:16px;background:linear-gradient(180deg,var(--gb),#fff);border:1.5px solid color-mix(in srgb,var(--gc) 30%,#fff);font-family:Nunito,system-ui,sans-serif;color:#1E1D1A;transition:transform .15s}.oy-fxb:hover{transform:translateY(-2px)}
.oy-fxe{font-size:28px;line-height:1}.oy-fxb b{font-size:14.5px;font-weight:900;margin-top:4px}.oy-fxb small{font-size:12px;font-weight:700;color:#6F6756;line-height:1.35}.oy-fxb em{font-style:normal;font-size:12px;font-weight:900;color:var(--gc);margin-top:auto;padding-top:4px}
.oy-sud{display:grid;gap:16px;justify-items:center;width:min(100%,420px)}
.oy-sg{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;width:min(100%,56vh,380px);padding:6px;border-radius:18px;background:#1E1D1A}
.oy-sg button{aspect-ratio:1;border:0;border-radius:10px;background:#fff;font:900 clamp(24px,8vw,38px)/1 Nunito,system-ui,sans-serif;color:var(--gc);cursor:pointer;touch-action:manipulation}
.oy-sg button.fx{background:#F1EEE6;color:#1E1D1A;cursor:default}.oy-sg button.sel{box-shadow:inset 0 0 0 3px var(--gc);background:var(--gb)}.oy-sg button.br{margin-right:4px}.oy-sg button.bb{margin-bottom:4px}
.oy-sg button.no{animation:oySh .35s ease;background:#FDECE8}
.oy-sp{display:grid;grid-template-columns:repeat(5,1fr);gap:8px;width:min(100%,380px)}
.oy-sp button{border-radius:16px;border:1px solid rgba(30,29,26,.12);background:#fff;padding:14px 0;font:900 22px/1 Nunito,system-ui,sans-serif;color:#1E1D1A;cursor:pointer;touch-action:manipulation}.oy-sp button:active{background:var(--gb)}
.oy-qz{width:min(100%,520px);text-align:center}
.oy-qq{font-size:clamp(32px,10vw,54px);font-weight:900;min-height:1.3em;margin-bottom:18px;letter-spacing:.01em}.oy-qq i{font-style:normal;color:#B9AF92;margin:0 2px}.oy-qq b{color:var(--gc)}.oy-qq.in{animation:oyCn .25s ease}
.oy-yon{width:min(100%,520px);text-align:center}
.oy-yr{display:flex;justify-content:center;gap:4px;font-size:clamp(44px,13vw,72px);font-weight:900;margin:8px 0 22px;transition:transform .1s}.oy-yr span{color:#8A8270}.oy-yr span.m{color:#1E1D1A}
.oy-yr.ok span.m{color:#16A34A}.oy-yr.no{animation:oySh .35s ease}.oy-yr.no span.m{color:#E2553D}
.oy-ya{display:grid;grid-template-columns:1fr 1fr;gap:12px}.oy-ya button{border-radius:20px;border:1px solid rgba(30,29,26,.12);background:#fff;padding:22px 0;font:900 34px/1 Nunito,system-ui,sans-serif;cursor:pointer;touch-action:manipulation}.oy-ya button:active{background:var(--gb)}
.oy-rw{font-size:clamp(44px,13vw,76px);font-weight:900;letter-spacing:.02em;min-height:1.2em}.oy-rw.in{animation:oyCn .25s ease}
.oy-rq{margin:4px 0 18px;font-size:14px;font-weight:800;color:#6F6756}
.oy-ro{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.oy-ro button{border-radius:18px;border:1px solid rgba(30,29,26,.12);background:#fff;padding:20px 8px;font:900 18px/1 Nunito,system-ui,sans-serif;color:#1E1D1A;cursor:pointer;touch-action:manipulation}
.oy-ro button.ok{background:#16A34A;color:#fff}.oy-ro button.no{background:#E2553D;color:#fff;animation:oySh .35s ease}
.oy-kel{width:min(100%,520px);text-align:center}
.oy-kb{display:flex;justify-content:center;gap:6px;margin-bottom:22px;min-height:58px;cursor:pointer}
.oy-kb span{width:clamp(36px,11vw,54px);height:clamp(46px,13vw,58px);border-radius:14px;border:2px dashed rgba(30,29,26,.2);display:grid;place-items:center;font-size:clamp(22px,7vw,30px);font-weight:900;background:rgba(255,255,255,.6)}
.oy-kb span.f{border-style:solid;border-color:var(--gc);background:#fff}.oy-kb span.sh{border-color:#8A8270;color:#8A8270}
.oy-kb.ok span{background:#16A34A;color:#fff;border-color:#16A34A}.oy-kb.no{animation:oySh .35s ease}.oy-kb.no span{border-color:#E2553D}
.oy-kt{display:flex;flex-wrap:wrap;justify-content:center;gap:8px}
.oy-kt button{width:clamp(44px,13vw,60px);height:clamp(48px,14vw,62px);border-radius:16px;border:0;background:linear-gradient(180deg,#fff,#F3EEDF);box-shadow:0 4px 0 #D9CFB4;font:900 clamp(22px,7vw,30px)/1 Nunito,system-ui,sans-serif;color:#1E1D1A;cursor:pointer;touch-action:manipulation}
.oy-kt button:disabled{opacity:.25;box-shadow:none;transform:translateY(4px)}
.oy-ka{display:flex;justify-content:center;gap:10px;margin-top:22px}
.oy-res .oy-val{font-size:52px;font-weight:900;line-height:1.1;margin:4px 0}.oy-rl{display:block;font-size:14px;font-weight:800;color:#6F6756}
.oy-rkb{margin:14px auto 0;display:inline-block;background:#1E1D1A;color:#fff;border-radius:99px;padding:8px 16px;font-weight:800;font-size:14px}.oy-rkb b{color:#F6C445;font-size:18px}
.oy-conf{position:absolute;inset:-40px 0 auto;height:0;pointer-events:none}.oy-conf i{position:absolute;left:var(--x);top:0;width:9px;height:14px;border-radius:2px;background:var(--c);animation:oyCf 1.6s ease-in var(--d) both}
@keyframes oyCf{from{transform:translateY(-20px) rotate(0)}to{transform:translateY(520px) rotate(540deg);opacity:0}}
@media(prefers-reduced-motion:reduce){#oyO,.oy-cnt,.oy-rw.in,.oy-conf i{animation:none!important}}
/* öğretmen paneli */
#oyT{position:fixed;inset:0;z-index:2147482000;display:flex;align-items:center;justify-content:center;background:rgba(30,29,26,.32);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);font-family:Nunito,system-ui,sans-serif;color:#1E1D1A;animation:oyIn .18s ease}
.oy-tb{width:min(860px,calc(100% - 20px));max-height:calc(100% - 30px);overflow:auto;background:#FBF8F0;border-radius:26px;padding:18px;border:1px solid rgba(30,29,26,.1);position:relative}
.oy-tb .oy-x{top:12px;right:12px}
.oy-th{display:flex;align-items:center;gap:12px;padding-right:50px;margin-bottom:12px}.oy-th .oy-hi{width:44px;height:44px}.oy-th h2{margin:0;font-size:20px;font-weight:900}.oy-th small{font-size:12.5px;font-weight:800;color:#8A8270}
.oy-chips{display:flex;gap:6px;overflow:auto;padding-bottom:4px;margin-bottom:12px}.oy-chips button{flex:none;border:1px solid rgba(30,29,26,.12);background:#fff;border-radius:99px;padding:7px 12px;font:800 12.5px/1 Nunito,system-ui,sans-serif;color:#1E1D1A;cursor:pointer}.oy-chips button.on{background:#FFE08A;border-color:#E0A020}
.oy-tt{width:100%;border-collapse:collapse;font-size:13.5px}.oy-tt th{text-align:left;font-size:11.5px;font-weight:900;color:#8A8270;padding:6px 8px;border-bottom:1px solid rgba(30,29,26,.1)}.oy-tt td{padding:8px;border-bottom:1px solid rgba(30,29,26,.06);font-weight:700}.oy-tt td.v{font-weight:900;white-space:nowrap}.oy-tt tr.t1 td{background:#FFF6CF}.oy-tt tr.t2 td{background:#F4F5F7}.oy-tt tr.t3 td{background:#FBF0E7}
.oy-ts{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px}.oy-ts div{flex:1;min-width:120px;background:#fff;border-radius:16px;padding:10px 12px;border:1px solid rgba(30,29,26,.08)}.oy-ts b{display:block;font-size:20px;font-weight:900}.oy-ts small{font-size:11.5px;font-weight:800;color:#8A8270}
.oy-tf{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px;align-items:center}.oy-tf .oy-fine{flex:1;min-width:220px;margin:0}
#oyFab{display:none;position:fixed;right:max(18px,env(safe-area-inset-right,0px));bottom:calc(22px + env(safe-area-inset-bottom,0px));z-index:23;align-items:center;gap:8px;border:0;border-radius:99px;padding:10px 16px 10px 10px;background:#1E1D1A;color:#fff;font:900 14px/1 Nunito,system-ui,sans-serif;cursor:pointer;box-shadow:0 12px 28px -10px rgba(30,29,26,.7);animation:oyFab 3.4s ease-in-out infinite}
#oyFab .oy-fi{width:36px;height:36px;border-radius:50%;display:grid;place-items:center;background:linear-gradient(180deg,#FFE08A,#F6C445);color:#1E1D1A}#oyFab .oy-fi svg{width:23px;height:23px}
@keyframes oyFab{50%{transform:translateY(-4px)}}
body.ishub:not(.spport) #oyFab{display:inline-flex}
body.tbon #oyFab{display:none!important}
@media(max-width:899px){#oyFab{bottom:calc(92px + env(safe-area-inset-bottom,0px));padding:10px}#oyFab .oy-fl{display:none}}
`;

  window.SPOyun = {
    G: G, X: X, fxBest: fxBest, HAK: HAK, BRAIN: BRAIN, wIdx: wIdx, wKey: wKey, wLab: wLab, keyIdx: keyIdx, gameOf: gameOf, gById: gById, best: best, fmtV: fmtV, mask: mask, hid: hid, entries: entries, rank: rank, left: left, wStart: wStart,
    mount: mount, home: home, compile: compile, css: css, closeO: closeO,
    practice: function (ctx) { css(); intro(gameOf(wIdx()), false, ctx || { role: 't' }, null); },
    playGame: function (id, ctx) { var g = gById(id); if (g) { css(); intro(g, false, ctx || { role: 't' }, null); } },
    loadLig: loadLig
  };
})();
