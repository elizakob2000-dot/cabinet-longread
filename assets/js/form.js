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

  /* отправка в Google Форму: обычный POST в скрытый iframe, страница не перезагружается.
     Google отдаёт заглушку «ответ записан», её загрузка и означает успех. */
  function send(data) {
    var cfg = (window.SITE_CONFIG || {}).googleForm;
    if (!cfg || !cfg.action || !cfg.fields) return Promise.reject(new Error('форма не подключена'));
    return new Promise(function (resolve, reject) {
      var frameName = 'applyTarget';
      var frame = document.createElement('iframe');
      frame.name = frameName;
      frame.style.display = 'none';
      document.body.appendChild(frame);

      var finished = false;
      function finish(ok, err) {
        if (finished) return;
        finished = true;
        setTimeout(function () { frame.remove(); }, 100);
        if (ok) resolve(); else reject(err || new Error('отправка не удалась'));
      }
      /* страница-заглушка Google загрузилась — ответ записан */
      frame.addEventListener('load', function () { finish(true); });
      /* сеть молчит слишком долго — считаем ошибкой */
      setTimeout(function () { finish(false, new Error('таймаут отправки')); }, 15000);

      var f = document.createElement('form');
      f.action = cfg.action;
      f.method = 'POST';
      f.target = frameName;
      ['name', 'agency', 'contact', 'comment'].forEach(function (k) {
        var entry = cfg.fields[k];
        if (!entry) return;
        var input = document.createElement('input');
        input.type = 'hidden';
        input.name = entry;
        input.value = data[k] || '';
        f.appendChild(input);
      });
      document.body.appendChild(f);
      f.submit();
      setTimeout(function () { if (f.parentNode) f.parentNode.removeChild(f); }, 5000);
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