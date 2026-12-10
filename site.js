/* NOVUS — mobil menü, etkin menü bağlantısı, video hero, hizmet kaydırıcısı, görünce belirme, sunucusuz iletişim formu. */
(function () {
  'use strict';
  document.documentElement.classList.add('js');
  var en = document.documentElement.lang === 'en';
  var M = en ? {
    ac: 'Open menu', kapat: 'Close menu', video: 'Hotel ambience video',
    eksik: 'Please enter your first name, last name and a valid email address.',
    aciliyor: 'Your email app is opening; you can send the message from there.', konu: 'Message from the website: '
  } : {
    ac: 'Menüyü aç', kapat: 'Menüyü kapat', video: 'Otel ortamı videosu',
    eksik: 'Lütfen adınızı, soyadınızı ve geçerli bir e-posta adresi yazın.',
    aciliyor: 'E-posta uygulamanız açılıyor; iletiyi oradan gönderebilirsiniz.', konu: 'Web sitesinden ileti: '
  };
  var az = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(s, k) { return (k || document).querySelector(s); }
  function $$(s, k) { return [].slice.call((k || document).querySelectorAll(s)); }

  /* Mobil menü */
  var ust = $('#ust'), burger = $('#burger');
  function menu(ac) {
    ust.classList.toggle('acik', ac);
    burger.setAttribute('aria-expanded', ac ? 'true' : 'false');
    burger.setAttribute('aria-label', ac ? M.kapat : M.ac);
  }
  burger.addEventListener('click', function () { menu(!ust.classList.contains('acik')); });
  $$('#menu a').forEach(function (a) { a.addEventListener('click', function () { menu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && ust.classList.contains('acik')) { menu(false); burger.focus(); } });
  document.addEventListener('click', function (e) { if (ust.classList.contains('acik') && !ust.contains(e.target)) menu(false); });

  /* Etkin menü bağlantısı (kaydırmaya göre) */
  var baglar = $$('#menu a'), bolumler = baglar.map(function (a) { return $(a.getAttribute('href')); });
  function etkin() {
    var y = window.scrollY + window.innerHeight * .4, i = 0;
    bolumler.forEach(function (b, k) { if (b && b.offsetTop <= y) i = k; });
    baglar.forEach(function (a, k) { a.classList.toggle('su-an', k === i); });
  }
  etkin();
  window.addEventListener('scroll', etkin, { passive: true });

  /* Video hero: YouTube yalnızca gerçekten oynayınca görünür; o zamana kadar poster kalır */
  var vk = $('.hero-video');
  // Dar ekranda (dokunmatik) YouTube kendi oynatma düğmelerini başlığın üstünde gösteriyor; orada yalnız poster
  if (vk && !az && !window.matchMedia('(max-width: 767px)').matches && !(navigator.connection && navigator.connection.saveData)) {
    window.addEventListener('load', function () {
      var id = vk.getAttribute('data-video'), f = document.createElement('iframe');
      f.title = M.video;
      f.setAttribute('allow', 'autoplay; encrypted-media');
      f.setAttribute('tabindex', '-1');
      f.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&mute=1&loop=1&playlist=' + id +
        '&controls=0&disablekb=1&fs=0&iv_load_policy=3&modestbranding=1&playsinline=1&rel=0&enablejsapi=1&origin=' + encodeURIComponent(location.origin);
      window.addEventListener('message', function (e) {
        if (!/^https:\/\/www\.youtube(-nocookie)?\.com$/.test(e.origin)) return;
        var d; try { d = JSON.parse(e.data); } catch (_) { return; }
        var st = d && d.info && d.info.playerState;
        if (typeof st !== 'number') return;
        // Yalnız gerçekten oynarken göster; arabellek, duraklama ya da bitişte poster geri gelir (yükleme halkası görünmesin)
        clearTimeout(vk._t);
        if (st === 1) vk._t = setTimeout(function () { vk.classList.add('oynuyor'); }, 3500);
        else vk.classList.remove('oynuyor');
      });
      f.addEventListener('load', function () {
        f.contentWindow.postMessage(JSON.stringify({ event: 'listening', id: 1, channel: 'widget' }), '*');
      });
      vk.appendChild(f);
    });
  }

  /* Hizmet kaydırıcısı: sekmeler (masaüstü), noktalar (dar ekran), kaydırma ve ok tuşları */
  var hz = $('#hizmetler'), slaytlar = $$('.slayt', hz), sekmeler = $$('.sekme', hz), noktalar = $$('.nokta', hz), si = 0;
  function git(i) {
    i = (i + slaytlar.length) % slaytlar.length;
    if (i === si) return;
    si = i;
    slaytlar.forEach(function (s, k) {
      s.classList.toggle('aktif', k === i);
      if (k === i) s.removeAttribute('aria-hidden'); else s.setAttribute('aria-hidden', 'true');
    });
    sekmeler.forEach(function (b, k) { b.classList.toggle('aktif', k === i); b.setAttribute('aria-selected', k === i ? 'true' : 'false'); });
    noktalar.forEach(function (b, k) { b.classList.toggle('aktif', k === i); if (k === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
  }
  sekmeler.forEach(function (b, k) {
    b.addEventListener('click', function () { git(k); });
    b.addEventListener('keydown', function (e) {
      var y = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (y) { e.preventDefault(); git(si + y); sekmeler[si].focus(); }
    });
  });
  noktalar.forEach(function (b, k) { b.addEventListener('click', function () { git(k); }); });
  var x0 = null, y0 = 0;
  hz.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') { x0 = e.clientX; y0 = e.clientY; } });
  hz.addEventListener('pointerup', function (e) {
    if (x0 === null) return;
    var dx = e.clientX - x0, dy = e.clientY - y0; x0 = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) git(si + (dx < 0 ? 1 : -1));
  });
  hz.addEventListener('pointercancel', function () { x0 = null; });

  /* Görünce belirme */
  var bel = $$('.belir');
  if (az || !('IntersectionObserver' in window)) bel.forEach(function (e) { e.classList.add('gorundu'); });
  else {
    var io = new IntersectionObserver(function (g) {
      g.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('gorundu'); io.unobserve(x.target); } });
    }, { threshold: .12, rootMargin: '0px 0px -40px 0px' });
    bel.forEach(function (e) { io.observe(e); });
  }

  /* İletişim formu: sunucu yok; ileti e-posta uygulamasında hazır açılır */
  var form = $('#form'), not = $('#form-not');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var a = form.ad, s = form.soyad, p = form.eposta, eksik = [];
    [a, s, p].forEach(function (g) { g.classList.remove('hata'); g.removeAttribute('aria-invalid'); });
    if (!a.value.trim()) eksik.push(a);
    if (!s.value.trim()) eksik.push(s);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.value.trim())) eksik.push(p);
    if (eksik.length) {
      eksik.forEach(function (g) { g.classList.add('hata'); g.setAttribute('aria-invalid', 'true'); });
      not.textContent = M.eksik;
      not.classList.add('uyari'); eksik[0].focus(); return;
    }
    not.classList.remove('uyari');
    not.textContent = M.aciliyor;
    var govde = form.mesaj.value.trim() + '\n\n' + a.value.trim() + ' ' + s.value.trim() + '\n' + p.value.trim() +
      (form.web.value.trim() ? '\n' + form.web.value.trim() : '');
    location.href = 'mailto:emrullah.akcakaya@ea-novus.com?subject=' + encodeURIComponent(M.konu + a.value.trim() + ' ' + s.value.trim()) +
      '&body=' + encodeURIComponent(govde);
  });
})();
