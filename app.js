var DEVICES = {
  phone:   { label: 'Смартфон',  mult: 1.0 },
  laptop:  { label: 'Ноутбук',   mult: 1.55 },
  tablet:  { label: 'Планшет',   mult: 1.25 },
  console: { label: 'Консоль',   mult: 1.35 }
};

var FAULTS = {
  phone: [
    { id: 'screen',  name: 'Разбит экран',        price: 3900, time: '40 мин' },
    { id: 'battery', name: 'Держит плохо батарею', price: 2400, time: '30 мин' },
    { id: 'charge',  name: 'Не заряжается',        price: 1900, time: '45 мин' },
    { id: 'water',   name: 'Попал в воду',         price: 4500, time: '1 день' },
    { id: 'camera',  name: 'Не работает камера',   price: 2200, time: '40 мин' },
    { id: 'speaker', name: 'Нет звука',            price: 1900, time: '40 мин' },
    { id: 'board',   name: 'Плата / чип',          price: 5900, time: '2–3 дня' }
  ],
  laptop: [
    { id: 'screen',  name: 'Разбит экран',        price: 6900, time: '1 день' },
    { id: 'battery', name: 'Не держит батарею',    price: 3900, time: '40 мин' },
    { id: 'keyboard', name: 'Залипает клавиатура', price: 3400, time: '1 день' },
    { id: 'cooling', name: 'Шумит / греется',      price: 2900, time: '1 час' },
    { id: 'board',   name: 'Не включается',        price: 7900, time: '2–3 дня' },
    { id: 'ssd',     name: 'Заменить диск',        price: 2900, time: '40 мин' }
  ],
  tablet: [
    { id: 'screen',  name: 'Разбит экран',        price: 4900, time: '1 день' },
    { id: 'battery', name: 'Держит плохо батарею', price: 2900, time: '40 мин' },
    { id: 'charge',  name: 'Не заряжается',        price: 2400, time: '1 час' },
    { id: 'glass',   name: 'Только стекло',        price: 2900, time: '40 мин' },
    { id: 'board',   name: 'Плата / чип',          price: 6900, time: '2–3 дня' }
  ],
  console: [
    { id: 'hdmi',    name: 'Нет изображения',      price: 3900, time: '1 день' },
    { id: 'cooling', name: 'Шумит / греется',      price: 2900, time: '1 час' },
    { id: 'charge',  name: 'Не заряжается',        price: 2400, time: '1 час' },
    { id: 'stick',   name: 'Дрифт стика',          price: 1900, time: '40 мин' },
    { id: 'board',   name: 'Плата / чип',          price: 5900, time: '2–3 дня' }
  ]
};

var $ = function (s, r) { return (r || document).querySelector(s); };
var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
var money = function (n) { return Number(n).toLocaleString('ru-RU') + ' ₽'; };

var device = 'phone';
var fault = null;

function toast(msg) {
  var t = $('#toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(t._t);
  t._t = setTimeout(function () { t.classList.remove('show'); }, 3400);
}

function renderFaults() {
  var wrap = $('#faultChips');
  if (!wrap) return;
  wrap.innerHTML = FAULTS[device].map(function (f) {
    return '<button class="chip chip--fault" data-fault="' + f.id + '">' + f.name + '</button>';
  }).join('');
  $$('.chip--fault', wrap).forEach(function (b) {
    b.onclick = function () {
      $$('.chip--fault', wrap).forEach(function (x) { x.classList.remove('active'); });
      b.classList.add('active');
      fault = FAULTS[device].filter(function (f) { return f.id === b.getAttribute('data-fault'); })[0];
      renderResult();
    };
  });
  fault = null;
  renderResult();
}

function renderResult() {
  var priceEl = $('#calcPrice'), timeEl = $('#calcTime');
  if (!priceEl) return;
  if (!fault) {
    priceEl.textContent = '— ₽';
    timeEl.textContent = 'выберите неисправность';
    return;
  }
  var total = Math.round(fault.price * DEVICES[device].mult / 100) * 100;
  priceEl.textContent = money(total);
  timeEl.textContent = fault.time;
}

$$('#deviceChips .chip').forEach(function (b) {
  b.onclick = function () {
    $$('#deviceChips .chip').forEach(function (x) { x.classList.remove('active'); });
    b.classList.add('active');
    device = b.getAttribute('data-device');
    renderFaults();
  };
});

renderFaults();

/* ---------- заказчики: запись ---------- */
var goBtn = $('#calcGo');
if (goBtn) {
  goBtn.onclick = function () {
    if (!fault) { toast('Сначала выберите неисправность'); return; }
    var total = Math.round(fault.price * DEVICES[device].mult / 100) * 100;
    toast(DEVICES[device].label + ' · ' + fault.name + ' — ' + money(total) + '. Заявка демо.');
  };
}

/* ---------- трекинг ---------- */
var ORDERS = {
  'PL-2481': {
    device: 'iPhone 14 Pro',
    fault: 'Замена экрана',
    price: 12900,
    stage: 2,
    stages: ['принято', 'диагностика', 'ремонт', 'готово']
  },
  'PL-1092': {
    device: 'MacBook Air M1',
    fault: 'Замена батареи',
    price: 6900,
    stage: 3,
    stages: ['принято', 'диагностика', 'ремонт', 'готово']
  }
};

function renderTrack(order) {
  var card = $('#trackCard');
  if (!card) return;
  if (!order) {
    card.innerHTML = '<p class="track-empty">Заказ не найден. Проверьте номер или позвоните нам.</p>';
    return;
  }
  var bars = order.stages.map(function (s, i) {
    var cls = i < order.stage ? 'done' : (i === order.stage ? 'now' : '');
    return '<li class="' + cls + '"><i></i><span>' + s + '</span></li>';
  }).join('');
  card.innerHTML =
    '<div class="track-head">' +
      '<div><span class="track-ord">заказ</span><h3>' + order.device + '</h3><p>' + order.fault + '</p></div>' +
      '<div class="track-price"><span>стоимость</span><b>' + money(order.price) + '</b></div>' +
    '</div>' +
    '<ol class="track-steps">' + bars + '</ol>' +
    '<div class="track-progress"><i style="width:' + Math.round((order.stage / (order.stages.length - 1)) * 100) + '%"></i></div>' +
    (order.stage >= order.stages.length - 1
      ? '<p class="track-ready">Готово к выдаче — ждём вас с 10:00 до 21:00</p>'
      : '<p class="track-ready">Статус обновляется автоматически</p>');
}

var tf = $('#trackForm');
if (tf) {
  tf.onsubmit = function (e) {
    e.preventDefault();
    var v = ($('#orderInput').value || '').trim().toUpperCase();
    if (!v) { toast('Введите номер заказа'); return; }
    if (v.indexOf('PL-') !== 0) v = 'PL-' + v.replace(/^#/, '');
    renderTrack(ORDERS[v]);
  };
}
var td1 = $('#trackDemo'), td2 = $('#trackDemo2');
if (td1) td1.onclick = function () { $('#orderInput').value = 'PL-2481'; renderTrack(ORDERS['PL-2481']); };
if (td2) td2.onclick = function () { $('#orderInput').value = 'PL-1092'; renderTrack(ORDERS['PL-1092']); };

/* ---------- мягкие ссылки ---------- */
$$('a[href^="#"]').forEach(function (a) {
  a.addEventListener('click', function (e) {
    var id = a.getAttribute('href');
    if (id.length < 2) return;
    var t = document.querySelector(id);
    if (!t) return;
    e.preventDefault();
    t.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});

/* ---------- lightbox ---------- */
(function () {
  var dlg = document.getElementById('lightbox');
  if (!dlg || typeof dlg.showModal !== 'function') return;
  var img = document.getElementById('lightboxImg');
  function bind() {
    var hits = document.querySelectorAll('[data-full]');
    Array.prototype.forEach.call(hits, function (el) {
      el.addEventListener('click', function (e) {
        if (el.tagName === 'A') e.preventDefault();
        img.src = el.getAttribute('data-full');
        dlg.showModal();
      });
    });
  }
  document.getElementById('lightboxClose').onclick = function () { dlg.close(); };
  dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
  bind();
})();
