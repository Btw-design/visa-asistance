/**
 * My Visa Assistance: shared behaviour for every page.
 * Navigation menus, FAQ accordion, reading progress, scroll to top, cookie notice, checklist download.
 */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement;

  /* ---------- Navigation: disclosure menus on desktop, full panel with accordions on small screens ---------- */
  (function () {
    var nav = doc.getElementById('siteNav'), toggle = doc.getElementById('navToggle');
    if (!nav || !toggle) return;
    var tops = [].slice.call(nav.querySelectorAll('button.s-top'));
    var small = window.matchMedia('(max-width:1020px)');

    function panel(b) { return doc.getElementById(b.getAttribute('aria-controls')); }
    function set(b, open) { b.setAttribute('aria-expanded', String(open)); panel(b).classList.toggle('open', open); }
    function closeAll(except) { tops.forEach(function (b) { if (b !== except) set(b, false); }); }
    function drawer(open) {
      nav.classList.toggle('open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.querySelector('.s-burger-t').textContent = open ? 'Close' : 'Menu';
      doc.body.classList.toggle('nav-open', open);
      if (!open) closeAll();
    }

    tops.forEach(function (b) {
      b.addEventListener('click', function () {
        var open = b.getAttribute('aria-expanded') !== 'true';
        closeAll(b);
        set(b, open);
      });
    });
    toggle.addEventListener('click', function () { drawer(!nav.classList.contains('open')); });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) { closeAll(); drawer(false); } });
    doc.addEventListener('click', function (e) { if (!small.matches && !e.target.closest('.s-has')) closeAll(); });
    nav.addEventListener('focusout', function (e) {
      if (!small.matches && e.relatedTarget && !e.relatedTarget.closest('.s-has')) closeAll();
    });
    doc.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      var open = tops.filter(function (b) { return b.getAttribute('aria-expanded') === 'true'; })[0];
      if (open) { set(open, false); open.focus(); }
      else if (nav.classList.contains('open')) { drawer(false); toggle.focus(); }
    });
    (small.addEventListener ? small.addEventListener.bind(small, 'change') : small.addListener.bind(small))(function () { drawer(false); });

    /* Mark the section this page belongs to */
    var p = location.pathname;
    var key = /^\/(visa-guide|visa-requirements)\//.test(p) ? 'guides'
      : /^\/services\//.test(p) ? 'services'
      : /^\/(visa-photo-requirements|tracking-links|embassy-address|passport-ranking|visa-news|upcoming-events)\//.test(p) ? 'tools'
      : /^\/(blog|post)\//.test(p) ? 'blog'
      : /^\/about\//.test(p) ? 'about'
      : /^\/contact\//.test(p) ? 'contact' : '';
    var li = key && nav.querySelector('[data-nav="' + key + '"]');
    if (li) li.classList.add('on');
    [].forEach.call(nav.querySelectorAll('a[href="' + p + '"]'), function (a) { a.setAttribute('aria-current', 'page'); });
  })();

  /* ---------- FAQ accordion used inside articles ---------- */
  [].forEach.call(doc.querySelectorAll('.faq-question'), function (q) {
    q.setAttribute('aria-expanded', String(!!q.closest('.faq-item.active')));
  });
  doc.addEventListener('click', function (e) {
    var q = e.target.closest('.faq-question');
    var item = q && q.closest('.faq-item');
    if (!item) return;
    var open = !item.classList.contains('active');
    [].forEach.call((item.closest('.faq-list') || item.parentNode).querySelectorAll('.faq-item.active'), function (i) {
      i.classList.remove('active');
      var b = i.querySelector('.faq-question');
      if (b) b.setAttribute('aria-expanded', 'false');
    });
    item.classList.toggle('active', open);
    q.setAttribute('aria-expanded', String(open));
  });

  /* ---------- Articles: reading progress and the current section in the table of contents ---------- */
  (function () {
    var bar = doc.getElementById('readingProgress'), art = doc.getElementById('article');
    var links = [].slice.call(doc.querySelectorAll('.n-toc a[href^="#"], .n-toc-m a[href^="#"]'));
    if (!art || (!bar && !links.length)) return;
    var heads = [];
    links.forEach(function (a) {
      var h = doc.getElementById(decodeURIComponent(a.getAttribute('href').slice(1)));
      if (h && heads.indexOf(h) < 0) heads.push(h);
    });
    var strip = doc.querySelector('.n-toc-m'), last = null, queued = false;
    function update() {
      queued = false;
      var r = art.getBoundingClientRect(), span = r.height - window.innerHeight * 0.6;
      if (bar) bar.style.width = Math.max(0, Math.min(1, -r.top / Math.max(span, 1))) * 100 + '%';
      var cur = null;
      heads.forEach(function (h) { if (h.getBoundingClientRect().top < 170) cur = h; });
      if (cur === last) return;
      last = cur;
      links.forEach(function (a) {
        var on = !!cur && a.getAttribute('href') === '#' + cur.id;
        a.classList.toggle('on', on);
        if (on) {
          a.setAttribute('aria-current', 'true');
          if (strip && strip.contains(a) && strip.offsetParent) strip.scrollLeft = a.offsetLeft - 20;
        } else a.removeAttribute('aria-current');
      });
    }
    function ask() { if (!queued) { queued = true; requestAnimationFrame(update); } }
    window.addEventListener('scroll', ask, { passive: true });
    window.addEventListener('resize', ask);
    update();
  })();

  /* ---------- Scroll to top ---------- */
  (function () {
    var btn = doc.querySelector('.scroll-top');
    if (!btn) return;
    var queued = false;
    function update() { queued = false; btn.classList.toggle('visible', window.scrollY > 900); }
    window.addEventListener('scroll', function () { if (!queued) { queued = true; requestAnimationFrame(update); } }, { passive: true });
    btn.addEventListener('click', function () { window.scrollTo(0, 0); });
    update();
  })();

  /* ---------- Copyright year ---------- */
  var year = doc.getElementById('currentYear');
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- Cookie notice (once, when the page is idle) ---------- */
  function cookieNotice() {
    var KEY = 'mva-cookie-consent';
    try { if (localStorage.getItem(KEY)) return; } catch (e) { return; }
    var b = doc.createElement('div');
    b.id = 'cookie-consent-banner';
    b.setAttribute('role', 'region');
    b.setAttribute('aria-label', 'Cookie notice');
    b.innerHTML = '<span>This site uses cookies, including for analytics. Read our <a href="/privacy-policy/">privacy policy</a>.</span><button type="button" id="cookie-accept">Accept</button>';
    doc.body.appendChild(b);
    b.querySelector('button').addEventListener('click', function () {
      try { localStorage.setItem(KEY, 'accepted'); } catch (e) { /* private mode */ }
      b.remove();
    });
  }
  if (window.requestIdleCallback) requestIdleCallback(cookieNotice, { timeout: 2000 }); else setTimeout(cookieNotice, 500);

  /* ---------- Processing time lookup (homepage) ---------- */
  window.estimateVisaTimeline = function () {
    var $ = function (id) { return doc.getElementById(id); };
    var country = $('tlCountry'), type = $('tlVisaType'), result = $('tlResult'), time = $('tlDays'), label = $('tlLabel'), note = $('tlNote');
    if (!country || !type || !result) return;
    /* Published times from our own guides, December 2026. v = tourist and business, w = work (wg = work guide). */
    var EU = 'Usually 15 days, up to 45 if the file needs a closer look', DATA = {
      usa:       { v: 'Depends on the interview wait', w: 'Varies by petition and interview wait', wg: 'usa-work-visa' },
      uk:        { v: 'Usually within 3 weeks', w: 'Usually within 3 weeks from outside the UK', wg: 'uk-work-visa' },
      canada:    { v: 'Varies, see the IRCC online tool', w: 'Varies, see the IRCC online tool', wg: 'canada-work-permit' },
      australia: { v: 'Varies, Home Affairs publishes current times', w: 'Varies by stream and sector', wg: 'australia-work-visa' },
      schengen:  { v: EU },
      japan:     { v: 'At least 5 working days' },
      china:     { v: '7 working days regular, 4 express' },
      thailand:  { tourist: 'No visa needed for up to 30 days' },
      uae:       { v: 'Usually a few working days', w: 'About 5 working days through the Work Bundle', wg: 'uae-work-visa' },
      singapore: { v: 'Generally 3 to 5 working days', w: 'Within 10 business days for online applications', wg: 'singapore-work-visa' },
      malaysia:  { v: '2 to 7 working days' }
    };
    var d = DATA[country.value], work = type.value === 'work', t = d && (work ? d.w : (d[type.value] || d.v));
    var name = country.value ? country.options[country.selectedIndex].text : '';
    label.textContent = '';
    if (!country.value || !type.value) {
      time.textContent = 'Choose a country and a visa type';
    } else {
      time.textContent = t || 'No published time that we can quote';
      var a = doc.createElement('a');
      a.href = '/visa-guide/' + (work && d && d.wg ? d.wg : country.value + '-visa') + '/';
      a.textContent = 'Open the ' + name + ' guide';
      label.appendChild(a);
    }
    if (note) note.hidden = country.value !== 'usa' || !type.value;
    result.classList.add('show');
  };
})();

/* ---------- Download the document checklist of a guide as a text file ---------- */
function downloadChecklist() {
  var items = [];
  var allHeadings = document.querySelectorAll('h2');
  var section = null;
  for (var i = 0; i < allHeadings.length; i++) {
    if (/documents (are )?required|required documents|what to carry|documents to carry/i.test(allHeadings[i].textContent)) {
      section = allHeadings[i];
      break;
    }
  }
  if (!section) { alert('This page has no document list to download.'); return; }
  var el = section.nextElementSibling;
  while (el) {
    if (el.tagName === 'H2') break;
    if (el.tagName === 'UL') {
      var lis = el.querySelectorAll('li');
      for (var j = 0; j < lis.length; j++) items.push(lis[j].textContent.trim());
    }
    el = el.nextElementSibling;
  }
  if (items.length === 0) { alert('This page has no document list to download.'); return; }
  var countryName = (section.textContent.replace(/documents required( for)?|required documents/i, '').replace(/visa/i, '').trim() || 'Visa') + ' Checklist';
  var text = countryName + '\n' + Array(countryName.length + 1).join('=') + '\n\n';
  for (var k = 0; k < items.length; k++) text += (k + 1) + '. ' + items[k] + '\n';
  text += '\n\nSource: My Visa Assistance (https://www.myvisaassistance.com)\n';
  var blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
  var url = URL.createObjectURL(blob);
  var a = document.createElement('a');
  a.href = url;
  a.download = countryName.toLowerCase().replace(/\s+/g, '-') + '.txt';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/* Chat launcher (the site's own chat button in place of Tawk's bubble) lives in its own file so pages
   that do not use main.js can load it directly. */
(function () {
  if (document.querySelector('script[src*="chat-launcher.js"]')) return;
  var s = document.createElement('script');
  s.src = '/js/chat-launcher.js?v=20261212';
  s.async = true;
  document.head.appendChild(s);
})();
