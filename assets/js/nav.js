/* На узком экране меню можно листать вбок: текущий раздел сразу показываем. */
(function () {
  var nav = document.querySelector('.nav');
  var cur = nav && nav.querySelector('.on');
  if (!cur) return;
  nav.scrollLeft = Math.max(0, cur.offsetLeft - (nav.clientWidth - cur.offsetWidth) / 2);
})();
/* «Этапы реализации» в меню показывает этапы, даже если страницу открыли с главной */
(function () {
  var root = document.documentElement;
  if (location.hash === '#approach') root.classList.remove('from-home');
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href$="#approach"]');
    if (a) root.classList.remove('from-home');
  });
})();

/* Управление раскрывающимся мобильным меню. */
(function () {
  var header = document.querySelector('.site-header');
  var button = header && header.querySelector('.menu-toggle');
  var nav = header && header.querySelector('.nav');
  if (!header || !button || !nav) return;

  function closeMenu() {
    header.classList.remove('menu-open');
    button.setAttribute('aria-expanded', 'false');
    button.setAttribute('aria-label', 'Открыть меню');
  }
  button.addEventListener('click', function () {
    var isOpen = header.classList.toggle('menu-open');
    button.setAttribute('aria-expanded', String(isOpen));
    button.setAttribute('aria-label', isOpen ? 'Закрыть меню' : 'Открыть меню');
  });
  nav.addEventListener('click', function (event) {
    if (event.target.closest('a')) closeMenu();
  });
  document.addEventListener('click', function (event) {
    if (!header.contains(event.target)) closeMenu();
  });
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') {
      closeMenu();
      button.focus();
    }
  });
  window.addEventListener('resize', function () {
    if (window.innerWidth > 700) closeMenu();
  });
})();
