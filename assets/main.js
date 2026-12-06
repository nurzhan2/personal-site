(function () {
  'use strict';
  document.documentElement.classList.add('js');

  var btn = document.querySelector('.menu-btn');
  var nav = document.getElementById('nav');
  if (btn && nav) {
    btn.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', String(open));
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) {
        nav.classList.remove('is-open');
        btn.setAttribute('aria-expanded', 'false');
        btn.focus();
      }
    });
  }

  // localStorage can throw in private mode, so it only highlights, never redirects
  var lang = document.documentElement.lang;
  try {
    if (document.body.classList.contains('root')) {
      var last = localStorage.getItem('lang');
      var pick = last && document.querySelector('.pick[data-lang="' + last + '"]');
      if (pick) pick.classList.add('is-last');
    } else if (lang) {
      localStorage.setItem('lang', lang);
    }
  } catch { /* storage blocked */ }

  var items = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('is-in'); });
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) {
        en.target.classList.add('is-in');
        io.unobserve(en.target);
      }
    });
  }, { rootMargin: '0px 0px -40px 0px' });
  items.forEach(function (el) { io.observe(el); });
})();
