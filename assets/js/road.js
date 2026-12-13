/* Дорожная карта: узлы и линии загораются по очереди, когда блок виден.
   Блоки с классом .rv поднимаются мягче, по одному при появлении на экране.
   Без JS всё уже видно. */
(function () {
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  var road = document.getElementById('road');
  if (road) {
    if (reduced || !('IntersectionObserver' in window)) { road.classList.add('in'); }
    else {
      var io = new IntersectionObserver(function (e) {
        if (!e[0].isIntersecting) return;
        io.disconnect();
        road.classList.add('in');
      }, { threshold: 0.5 });
      io.observe(road);
    }
  }

  var rvs = [].slice.call(document.querySelectorAll('.rv'));
  if (!rvs.length) return;
  if (reduced || !('IntersectionObserver' in window)) {
    rvs.forEach(function (el) { el.classList.add('in'); });
    return;
  }
  var rio = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      en.target.classList.add('in');
      rio.unobserve(en.target);
    });
  }, { threshold: 0.25 });
  rvs.forEach(function (el) { rio.observe(el); });
})();
