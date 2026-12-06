(function () {
  'use strict';

  // Mobile menu toggle
  var toggle = document.querySelector('.menu-toggle');
  var navList = document.getElementById('site-menu');
  if (toggle && navList) {
    toggle.addEventListener('click', function () {
      var open = navList.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      var openLabel = toggle.querySelector('.menu-toggle-label-open');
      var closeLabel = toggle.querySelector('.menu-toggle-label-close');
      if (openLabel && closeLabel) {
        openLabel.hidden = open;
        closeLabel.hidden = !open;
      }
    });
  }

  // Contact form validation
  var form = document.querySelector('form.contact-form');
  if (!form) return;

  var fields = {
    name: {
      input: form.elements.name,
      error: document.getElementById('name-error'),
      validate: function (value) { return value.trim().length > 0; }
    },
    email: {
      input: form.elements.email,
      error: document.getElementById('email-error'),
      validate: function (value) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
      }
    },
    message: {
      input: form.elements.message,
      error: document.getElementById('message-error'),
      validate: function (value) { return value.trim().length >= 10; }
    }
  };

  function setFieldState(field, valid) {
    field.input.setAttribute('aria-invalid', valid ? 'false' : 'true');
    if (field.error) {
      field.error.textContent = valid ? '' : field.error.dataset.message;
    }
  }

  Object.keys(fields).forEach(function (key) {
    var field = fields[key];
    field.input.addEventListener('blur', function () {
      setFieldState(field, field.validate(field.input.value));
    });
    field.input.addEventListener('input', function () {
      if (field.input.getAttribute('aria-invalid') === 'true') {
        setFieldState(field, field.validate(field.input.value));
      }
    });
  });

  form.addEventListener('submit', function (event) {
    event.preventDefault();

    var firstInvalid = null;
    Object.keys(fields).forEach(function (key) {
      var field = fields[key];
      var valid = field.validate(field.input.value);
      setFieldState(field, valid);
      if (!valid && !firstInvalid) firstInvalid = field;
    });

    var status = document.getElementById('form-status');
    if (firstInvalid) {
      firstInvalid.input.focus();
      if (status) {
        status.hidden = true;
        status.textContent = '';
        status.className = 'form-status';
      }
      return;
    }

    var name = fields.name.input.value.trim();
    var email = fields.email.input.value.trim();
    var message = fields.message.input.value.trim();
    var subject = 'Message from ' + name + ' (nurzhan-website)';
    var body = name + ' <' + email + '>\n\n' + message;

    if (status) {
      status.textContent = form.dataset.sendingMessage || '';
      status.className = 'form-status form-status--success';
      status.hidden = false;
    }

    window.location.href =
      'mailto:nurzhan.kalmurat@example.com' +
      '?subject=' + encodeURIComponent(subject) +
      '&body=' + encodeURIComponent(body);
  });
})();
