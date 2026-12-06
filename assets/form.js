(function (root) {
  'use strict';

  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  // 800 chars: Cyrillic is %-encoded to 6 bytes per letter, longer mailto URLs get cut by some mail apps
  function check(v, max) {
    var MAX = max || 800;
    var name = (v.name || '').trim();
    var email = (v.email || '').trim();
    var msg = (v.message || '').trim();
    var bad = {};
    if (!name) bad.name = 'name';
    if (!EMAIL.test(email)) bad.email = 'email';
    if (msg.length < 10) bad.message = 'short';
    else if (msg.length > MAX) bad.message = 'long';
    return bad;
  }

  function mailto(to, subject, v) {
    var body = v.message.trim() + '\n\n— ' + v.name.trim() + ' <' + v.email.trim() + '>';
    return 'mailto:' + to + '?subject=' + encodeURIComponent(subject + ': ' + v.name.trim()) +
      '&body=' + encodeURIComponent(body);
  }

  if (typeof module !== 'undefined') module.exports = { check: check, mailto: mailto };
  if (!root.document) return;

  var form = document.getElementById('contact-form');
  if (!form) return;
  var errs = JSON.parse(form.getAttribute('data-errors'));
  var status = document.getElementById('form-status');

  function show(field, key) {
    var input = form.elements[field];
    var out = document.getElementById('f-' + field + '-err');
    if (key) {
      input.setAttribute('aria-invalid', 'true');
      out.textContent = errs[key];
      out.hidden = false;
    } else {
      input.removeAttribute('aria-invalid');
      out.textContent = '';
      out.hidden = true;
    }
  }

  function values() {
    return { name: form.elements.name.value, email: form.elements.email.value, message: form.elements.message.value };
  }

  ['name', 'email', 'message'].forEach(function (f) {
    form.elements[f].addEventListener('input', function () {
      if (form.elements[f].getAttribute('aria-invalid')) show(f, check(values(), +form.getAttribute('data-max'))[f]);
    });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var v = values();
    var bad = check(v, +form.getAttribute('data-max'));
    var first = null;
    ['name', 'email', 'message'].forEach(function (f) {
      show(f, bad[f]);
      if (bad[f] && !first) first = f;
    });
    status.textContent = '';
    if (first) {
      form.elements[first].focus();
      return;
    }
    status.textContent = status.getAttribute('data-ok');
    window.location.href = mailto(form.getAttribute('data-to'), form.getAttribute('data-subject'), v);
  });
})(typeof window !== 'undefined' ? window : globalThis);
