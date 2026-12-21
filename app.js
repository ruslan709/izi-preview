// Сайт ИЗИ: форма, галерея, плавное появление. Без библиотек.
// Куда уходит заявка и куда ведём после отправки. Работает, если сайт лежит на poddonvdush.ru

(function () {
  var goal = function () {};  // тестовая версия: без Метрики

  // ---------- форма во всплывающем окне ----------
  var modal = document.getElementById('modal');
  var form = document.getElementById('lead-form');
  var title = document.getElementById('modal-title');
  var err = form.querySelector('.err');
  var btn = form.querySelector('button[type=submit]');
  var mode = 'kp', lastFocus = null;

  function open(m) {
    mode = m;
    title.textContent = m === 'kp' ? 'Получить коммерческое предложение' : 'Оставить заявку';
    modal.classList.toggle('is-kp', m === 'kp');
    err.hidden = true;
    lastFocus = document.activeElement;
    modal.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    setTimeout(function () { form.name.focus(); }, 50);
    goal(m === 'kp' ? 'kp_open' : 'lead_open');
  }
  function close() {
    modal.hidden = true;
    document.documentElement.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-form]');
    if (b) { e.preventDefault(); open(b.getAttribute('data-form')); return; }
    if (e.target === modal || e.target.closest('[data-close]')) close();
    var a = e.target.closest('a[href]');
    if (a && /^tel:/.test(a.getAttribute('href'))) goal('phone_click');
    if (a && /wa\.me|t\.me/.test(a.href)) goal('messenger_click');
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !modal.hidden) close(); });

  // Телефон: при вводе только чистим, код страны подставляем при отправке
  function maskPhone(raw) {
    var d = String(raw || '').replace(/\D/g, '');
    if (d.length === 11 && d[0] === '8') d = '7' + d.slice(1);
    d = d.slice(0, 15);
    return d ? '+' + d : (String(raw).trim() === '+' ? '+' : '');
  }
  function normPhone(raw) {
    var d = String(raw || '').replace(/\D/g, '');
    if (!d) return '';
    if (d.length === 11 && d[0] === '8') d = '7' + d.slice(1);
    else if (d.length === 10) d = '7' + d;
    return '+' + d.slice(0, 15);
  }
  form.phone.addEventListener('input', function () { form.phone.value = maskPhone(form.phone.value); });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = form.name.value.trim();
    var ph = normPhone(form.phone.value);
    var em = form.email.value.trim();
    var phoneOk = ph.replace(/\D/g, '').length >= 11;
    var emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em);
    var show = function (t) { err.textContent = t; err.hidden = false; };
    if (!name) return show('Пожалуйста, укажите ваше имя.');
    if (!phoneOk && !emailOk) return show('Укажите номер телефона полностью или email — чтобы мы могли связаться.');
    var company = mode === 'kp' ? form.company.value.trim() : '';
    var size = (mode === 'kp' ? 'КП ИЗИ' : 'Заявка ИЗИ') + ', ' + form.size.value + (company ? ', ' + company : '');
    show('Это тестовая версия: заявка не отправлена. Выбрано: ' + size);
  });

  // ---------- галерея: прокрутка с привязкой, стрелки, точки ----------
  var gal = document.querySelector('.gal');
  if (gal) {
    var slides = gal.querySelectorAll('.slide');
    var count = document.querySelector('.gal-count');
    var dots = document.querySelector('.gal-dots');
    slides.forEach(function (_, i) {
      var d = document.createElement('button'), im = slides[i].querySelector('img');
      d.type = 'button';
      d.innerHTML = '<span class="sw"></span><b></b>';
      d.querySelector('.sw').style.backgroundImage = 'url("' + im.getAttribute('src') + '")';
      d.querySelector('b').textContent = slides[i].querySelector('figcaption').textContent;
      d.addEventListener('click', function () { go(i); });
      dots.appendChild(d);
    });
    var cur = 0, busy = false;
    function go(i) {
      i = (i + slides.length) % slides.length;
      gal.scrollTo({ left: slides[i].offsetLeft - gal.offsetLeft, behavior: 'smooth' });
      cur = i; paint();
      busy = true; clearTimeout(go._t); go._t = setTimeout(function () { busy = false; }, 700);
    }
    function sync() {
      var x = gal.scrollLeft, best = 0;
      slides.forEach(function (s, i) { if (Math.abs(s.offsetLeft - gal.offsetLeft - x) < Math.abs(slides[best].offsetLeft - gal.offsetLeft - x)) best = i; });
      if (!busy) cur = best;
      paint();
    }
    function paint() {
      count.textContent = (cur + 1) + ' / ' + slides.length;
      dots.querySelectorAll('button').forEach(function (d, i) { d.classList.toggle('on', i === cur); });
    }
    gal.addEventListener('scroll', function () { requestAnimationFrame(sync); }, { passive: true });
    document.querySelectorAll('[data-gal]').forEach(function (b) {
      b.addEventListener('click', function () { go(cur + Number(b.getAttribute('data-gal'))); });
    });
    gal.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(cur + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(cur - 1); }
    });
    sync();
  }

  // ---------- схемы монтажа: вкладки ----------
  var tabs = document.querySelectorAll('[data-sch]'), panes = document.querySelectorAll('.sch-pane');
  tabs.forEach(function (t) {
    t.addEventListener('click', function () {
      var n = Number(t.getAttribute('data-sch'));
      tabs.forEach(function (x, i) { x.classList.toggle('on', i === n); x.setAttribute('aria-selected', i === n ? 'true' : 'false'); });
      panes.forEach(function (p, i) { p.classList.toggle('on', i === n); });
    });
  });

  // ---------- плавное появление блоков (без JS всё видно сразу) ----------
  if ('IntersectionObserver' in window && !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) {
    var els = document.querySelectorAll('.h2,.text,.lead,.bento,.pipe,.schemes,.prices,.ideal,.partner,.drain,.ship,.docs,.gal');
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12 });
    document.documentElement.classList.add('anim');
    els.forEach(function (el) { io.observe(el); });
  }
})();
