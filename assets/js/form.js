/* Форма заявки: пусто, ошибка, успех. Заявка уходит POST-запросом в Google Форму
   (адрес и номера полей — в assets/js/config.js), ответ владельцу формы приходит
   письмом. Получилось: окно «Заявка отправлена». Не получилось: окно с контактами
   для прямой связи. */
(function () {
  var form = document.getElementById('applyForm');
  if (!form) return;
  var M = window.Memory || { get: function () {}, set: function () {} };
  var contact = document.getElementById('f-contact');
  var field = contact.closest('.field');
  var comment = document.getElementById('f-comment');
  var sendBtn = form.querySelector('button[type="submit"]');
  var dlgOk = document.getElementById('applyOk');
  var dlgFail = document.getElementById('applyFail');

  /* пришли со страницы «Внедрение» с выбранным вариантом: подставляем его в комментарий */
  try {
    var variants = { pilot: 'Пилот на одном проекте', all: 'Кабинеты для всех клиентов' };
    var chosen = new URLSearchParams(location.search).get('variant') || M.get('variant');
    if (variants[chosen] && comment && !comment.value) comment.value = 'Интересует вариант: ' + variants[chosen];
  } catch (e) {}

  function payload() {
    var v = function (id) { return document.getElementById(id).value.trim(); };
    return { name: v('f-name'), agency: v('f-agency'), contact: v('f-contact'), comment: v('f-comment') };
  }

  /* отправка в Google Форму: no-cors POST. Ответ с чужого домена непрозрачен
     (прочитать его нельзя), но само разрешение fetch означает, что запрос дошёл
     и сервер его принял. Если сеть недоступна — fetch падает, и посетитель видит
     честное окно ошибки с контактами. */
  function send(data) {
    var cfg = (window.SITE_CONFIG || {}).googleForm;
    if (!cfg || !cfg.action || !cfg.fields) return Promise.reject(new Error('форма не подключена'));
    if (navigator.onLine === false) return Promise.reject(new Error('нет сети'));

    var body = new URLSearchParams();
    ['name', 'agency', 'contact', 'comment'].forEach(function (k) {
      if (cfg.fields[k]) body.append(cfg.fields[k], data[k] || '');
    });

    return new Promise(function (resolve, reject) {
      var finished = false;
      function finish(ok, err) {
        if (finished) return;
        finished = true;
        if (ok) resolve(); else reject(err || new Error('отправка не удалась'));
      }
      /* сеть молчит слишком долго — считаем ошибкой */
      setTimeout(function () { finish(false, new Error('таймаут отправки')); }, 15000);
      fetch(cfg.action, { method: 'POST', mode: 'no-cors', body: body })
        .then(function () { finish(true); })
        .catch(function (e) { finish(false, e); });
    });
  }

  function open(dlg) {
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
  }
  [dlgOk, dlgFail].forEach(function (d) {
    d.addEventListener('click', function (e) {
      if (e.target.closest('[data-close]')) { d.close(); if (d === dlgFail) contact.focus(); }
    });
  });

  contact.addEventListener('input', function () { field.removeAttribute('data-error'); contact.removeAttribute('aria-invalid'); });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (contact.value.trim().length < 3) {
      field.setAttribute('data-error', '');
      contact.setAttribute('aria-invalid', 'true');
      contact.focus();
      return;
    }
    var label = sendBtn.textContent;
    sendBtn.disabled = true; sendBtn.textContent = 'Отправляем…';
    send(payload()).then(function () {
      M.set('applied', true);
      form.reset();
      open(dlgOk);
    }, function () {
      open(dlgFail);
    }).then(function () {
      sendBtn.disabled = false; sendBtn.textContent = label;
    });
  });
})();