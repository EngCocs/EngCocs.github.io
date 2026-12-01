(function () {
  'use strict';

  var EMAIL = 'engel200221@gmail.com';
  var ENDPOINT = 'https://api.web3forms.com/submit';
  var WEB3FORMS_KEY = '44510d9c-3c1e-4e36-8658-f129ee896791';

  /* ---------- Navbar: clase de scroll ---------- */
  var header = document.getElementById('site-header');
  function onScroll() {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 16);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Menú móvil ---------- */
  var menuBtn = document.getElementById('mobile-menu-btn');
  var menu = document.getElementById('mobile-menu');
  var iconOpen = document.getElementById('menu-icon-open');
  var iconClose = document.getElementById('menu-icon-close');
  function setMenu(open) {
    if (!menu || !menuBtn) return;
    menu.classList.toggle('hidden', !open);
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (iconOpen) iconOpen.classList.toggle('hidden', open);
    if (iconClose) iconClose.classList.toggle('hidden', !open);
    if (header && open) header.classList.add('is-scrolled');
    else onScroll();
  }
  if (menuBtn) {
    menuBtn.addEventListener('click', function () {
      setMenu(menuBtn.getAttribute('aria-expanded') !== 'true');
    });
    menu.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { setMenu(false); });
    });
    window.addEventListener('resize', function () { if (window.innerWidth >= 768) setMenu(false); });
  }

  /* ---------- Copiar correo ---------- */
  function flash(btn) {
    var label = btn.querySelector('[data-copy-label]');
    if (!label) return;
    var original = btn.getAttribute('data-original') || label.textContent;
    btn.setAttribute('data-original', original);
    label.textContent = 'Copiado';
    btn.classList.add('is-done');
    clearTimeout(btn._t);
    btn._t = setTimeout(function () {
      label.textContent = original;
      btn.classList.remove('is-done');
    }, 2000);
  }
  function fallbackCopy(btn) {
    var ta = document.createElement('textarea');
    ta.value = EMAIL;
    ta.setAttribute('readonly', '');
    ta.style.position = 'absolute';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    try { if (document.execCommand('copy')) flash(btn); } catch (e) { /* noop */ }
    document.body.removeChild(ta);
  }
  document.querySelectorAll('[data-copy-email]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(EMAIL).then(function () { flash(btn); }, function () { fallbackCopy(btn); });
      } else {
        fallbackCopy(btn);
      }
    });
  });

  /* ---------- Lightbox ---------- */
  var box = document.getElementById('lightbox');
  var img = document.getElementById('lightbox-img');
  var cap = document.getElementById('lightbox-caption');
  var stage = document.getElementById('lightbox-stage');
  var closeBtn = document.getElementById('lightbox-close');
  var lastTrigger = null;

  function openBox(trigger) {
    lastTrigger = trigger;
    img.src = trigger.getAttribute('data-lightbox-src');
    img.alt = trigger.getAttribute('data-lightbox-alt') || '';
    cap.textContent = trigger.getAttribute('data-lightbox-caption') || '';
    var light = trigger.getAttribute('data-lightbox-light') === 'true';
    stage.classList.toggle('is-light', light);
    stage.classList.toggle('is-dark', !light);
    box.classList.add('is-open');
    box.setAttribute('aria-hidden', 'false');
    document.body.classList.add('overflow-hidden');
    closeBtn.focus();
  }
  function closeBox() {
    if (!box.classList.contains('is-open')) return;
    box.classList.remove('is-open');
    box.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('overflow-hidden');
    img.removeAttribute('src');
    if (lastTrigger) lastTrigger.focus();
  }
  document.querySelectorAll('[data-lightbox-src]').forEach(function (t) {
    t.addEventListener('click', function () { openBox(t); });
  });
  closeBtn.addEventListener('click', closeBox);
  box.addEventListener('click', function (e) { if (e.target === box) closeBox(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeBox(); setMenu(false); }
  });

  /* ---------- Formulario → Web3Forms (AJAX) ---------- */
  var form = document.getElementById('contact-form');
  var botcheckEl = document.getElementById('contact-botcheck');
  var statusEl = document.getElementById('contact-status');
  var submitBtn = document.getElementById('contact-submit');
  var submitLabel = submitBtn.querySelector('[data-submit-label]');
  var SUBMIT_TEXT = submitLabel.textContent;

  function setStatus(kind, text) {
    statusEl.className = 'form-status' + (kind ? ' is-' + kind : '');
    statusEl.textContent = text || '';
  }
  var fields = {
    name: document.getElementById('contact-name'),
    email: document.getElementById('contact-email'),
    subject: document.getElementById('contact-subject'),
    message: document.getElementById('contact-message')
  };
  Object.keys(fields).forEach(function (k) {
    fields[k].addEventListener('input', function () { fields[k].removeAttribute('aria-invalid'); });
  });
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var values = {};
    var firstInvalid = null;
    Object.keys(fields).forEach(function (k) {
      values[k] = fields[k].value.trim();
      var bad = !values[k] || (k === 'email' && !EMAIL_RE.test(values[k]));
      if (bad) {
        fields[k].setAttribute('aria-invalid', 'true');
        if (!firstInvalid) firstInvalid = fields[k];
      }
    });
    if (firstInvalid) {
      setStatus('error', 'Completa todos los campos y revisa que el correo sea válido.');
      firstInvalid.focus();
      return;
    }

    submitBtn.disabled = true;
    submitLabel.textContent = 'Enviando...';
    setStatus('info', 'Enviando tu mensaje...');

    fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({
        access_key: WEB3FORMS_KEY,
        from_name: 'Portafolio Web',
        name: values.name,
        email: values.email,
        subject: values.subject,
        message: values.message,
        botcheck: botcheckEl && botcheckEl.checked ? 'true' : ''
      })
    })
      .then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (data) {
          if (!(res.ok && data && data.success === true)) {
            throw new Error((data && data.message) || 'Error ' + res.status);
          }
          return data;
        });
      })
      .then(function () {
        setStatus('success', 'Mensaje enviado correctamente. Te responderé pronto.');
        form.reset();
      })
      .catch(function (err) {
        console.error('Error al enviar formulario (Web3Forms):', err);
        if (window.location.protocol === 'file:') {
          setStatus('error', 'No se pudo enviar: el envío puede fallar abriendo el archivo local (file://). Publica el sitio en GitHub Pages o escríbeme a ' + EMAIL + '.');
        } else {
          setStatus('error', 'No se pudo enviar el mensaje. Inténtalo de nuevo en unos minutos o escríbeme directamente a ' + EMAIL + '.');
        }
      })
      .then(function () {
        submitBtn.disabled = false;
        submitLabel.textContent = SUBMIT_TEXT;
      });
  });

  /* ---------- Aparición discreta al hacer scroll ---------- */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-visible'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  }
})();
