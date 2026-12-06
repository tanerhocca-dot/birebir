/* ================= SINIF PUSULASI · KÜÇÜK EKRAN DAVRANIŞI (≤599px) =================
   Ana menüyü (#nav) telefonda alt çubuğa taşır, "Daha" düğmesi ve sayfası ekler.
   Uygulamanın kendi kodu #nav'ı kimliğiyle bulduğu için yer değiştirmesi bir şeyi bozmaz;
   tıklamalar document üzerinden yakalandığı için aynen çalışır. Geniş ekranda her şey eski yerine döner. */
(function () {
  'use strict';
  var mq = window.matchMedia('(max-width:599px)');
  var home = null, homeNext = null, bar = null, sheet = null, obs = null;
  var MORE = [
    { t: 'kulup', n: 'Kulüp / DYK', s: 'Kulüpler ve destekleme kursları' },
    { t: 'evrak', n: 'Evrak', s: 'Planlar, listeler, BEP, tutanaklar' },
    { t: 'settings', n: 'Ayarlar', s: 'Profil, görünüm, yedek ve tanıtım' }
  ];
  var DOTS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/></svg>';

  function nav() { return document.getElementById('nav'); }
  function iconOf(t) {
    var b = nav() && nav().querySelector('button[data-t="' + t + '"] .ni');
    return b ? b.innerHTML : '';
  }
  function moreBtn() {
    var n = nav(); if (!n) return null;
    var m = n.querySelector('.mmore');
    if (!m) {
      m = document.createElement('button');
      m.type = 'button'; m.className = 'mmore';
      m.setAttribute('aria-label', 'Daha fazla');
      m.innerHTML = '<span class="ni">' + DOTS + '</span><span class="ns">Daha</span>';
      m.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); openMore(); });
      n.appendChild(m);
    }
    return m;
  }
  function sync() {
    var n = nav(); if (!n || !bar || !bar.contains(n)) return;
    var m = moreBtn(); if (!m) return;
    if (m !== n.lastElementChild) n.appendChild(m); // uygulama menüyü yeniden yazınca sona ekle
    var on = MORE.some(function (x) { var b = n.querySelector('button[data-t="' + x.t + '"]'); return b && b.classList.contains('on'); });
    m.classList.toggle('on', on);
  }
  function openMore() {
    if (!sheet) {
      sheet = document.createElement('div'); sheet.id = 'mmore'; sheet.hidden = true;
      sheet.addEventListener('click', function (e) {
        var it = e.target.closest('[data-mt]');
        if (it) {
          closeMore();
          var b = nav() && nav().querySelector('button[data-t="' + it.dataset.mt + '"]');
          if (b) b.click();
          return;
        }
        if (e.target === sheet) closeMore();
      });
      document.body.appendChild(sheet);
    }
    var n = nav();
    sheet.innerHTML = '<div class="msh" role="menu">' + MORE.map(function (x) {
      var on = n && n.querySelector('button[data-t="' + x.t + '"].on');
      return '<button class="mit' + (on ? ' on' : '') + '" data-mt="' + x.t + '"><span class="mi">' + iconOf(x.t) + '</span><span><b>' + x.n + '</b><small>' + x.s + '</small></span></button>';
    }).join('') + '</div>';
    sheet.hidden = false;
  }
  function closeMore() { if (sheet) sheet.hidden = true; }

  function toBar() {
    var n = nav(); if (!n) return;
    if (!bar) { bar = document.createElement('div'); bar.id = 'mnav'; }
    if (!bar.parentNode) document.body.appendChild(bar);
    if (!bar.contains(n)) { home = n.parentNode; homeNext = n.nextSibling; bar.appendChild(n); }
    if (!document.body.classList.contains('mbar')) { document.body.classList.add('mbar'); document.documentElement.classList.add('mbar'); refit(); }
    if (!obs) { obs = new MutationObserver(sync); }
    obs.observe(n, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
    sync();
  }
  function toTop() {
    var n = nav();
    if (obs) obs.disconnect();
    if (n && bar && bar.contains(n) && home) { home.insertBefore(n, homeNext && homeNext.parentNode === home ? homeNext : null); }
    var m = n && n.querySelector('.mmore'); if (m) m.remove();
    if (bar && bar.parentNode) bar.remove();
    if (document.body.classList.contains('mbar')) { document.body.classList.remove('mbar'); document.documentElement.classList.remove('mbar'); refit(); }
    closeMore();
  }
  function refit() { setTimeout(function () { try { window.dispatchEvent(new Event('resize')); } catch (e) {} }, 30); }
  function apply() {
    if (document.body.classList.contains('spport')) { toTop(); return; } // veli/öğrenci sayfasında menü yok
    mq.matches ? toBar() : toTop();
  }
  /* Birebir sekme şeridinde etkin sekmeyi ortaya getir */
  function centerBB() {
    if (!mq.matches) return;
    var on = document.querySelector('.bbL .bbside .bbsi.on');
    if (on) { var sd = on.parentNode, x = on.offsetLeft - (sd.clientWidth - on.offsetWidth) / 2;
    if (Math.abs(sd.scrollLeft - x) > 4) sd.scrollLeft = x; }
    var w = document.querySelector('.bbwgw'), now = w && w.querySelector('.bbcol.now');
    if (w && now && !w._spc) { w._spc = 1; w.scrollLeft = Math.max(0, now.offsetLeft - 12); }
  }
  /* Birebir: menüyü öğrenci seçimiyle aynı satıra al, açılır yap */
  var bbHome = false, bbProg = false;
  function bbArrange() {
    if (!mq.matches) return;
    var main = document.querySelector('#view .bbmain'), side = document.querySelector('#view .bbside');
    if (!main || !side || side.closest('.bbmrow')) return;
    var row = document.createElement('div'); row.className = 'bbmrow';
    row.appendChild(side);
    var stc = main.querySelector('.bbstc');
    if (stc && !stc.closest('.bbmsg,.bbch,.bbwchip')) {
      var par = stc.parentElement; row.appendChild(stc);
      if (par && par.classList.contains('bbstb') && !par.children.length) par.remove();
    } else row.classList.add('solo');
    main.insertBefore(row, main.firstChild);
  }
  function bbClose() { var o = document.querySelector('.bbmrow .bbside.bbopen'); if (o) o.classList.remove('bbopen'); }
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (t.closest && t.closest('[data-a="tab"][data-t="bb"]')) bbHome = true;
    if (!mq.matches || bbProg) return;
    var side = t.closest && t.closest('.bbmrow .bbside');
    if (side) {
      var on = t.closest('.bbsi.on');
      if (on) { e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); side.classList.toggle('bbopen'); return; }
      if (!side.classList.contains('bbopen')) { e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); side.classList.add('bbopen'); return; }
      setTimeout(bbClose, 0); // seçilen sekme / eylem uygulamaya gider, menü kapanır
      return;
    }
    bbClose();
  }, true);
  function bbDefault() {
    if (!bbHome) return;
    var dash = document.querySelector('#view .bbside [data-bb="tab"][data-v="dash"]');
    if (!dash) return;
    bbHome = false;
    if (!dash.classList.contains('on')) { bbProg = true; try { dash.click(); } finally { bbProg = false; } }
  }
  function start() {
    if (!nav()) { setTimeout(start, 120); return; }
    apply();
    (mq.addEventListener ? mq.addEventListener('change', apply) : mq.addListener(apply));
    new MutationObserver(function () { apply(); }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMore(); });
    var v = document.getElementById('view');
    if (v) new MutationObserver(function () { bbDefault(); bbArrange(); requestAnimationFrame(centerBB); }).observe(v, { childList: true });
  }
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', start) : start();
})();
