// Inicio: menú fijo con todas las marcas e Instagram.
(function () {
  const nav = document.querySelector('[data-landing-brands]');
  if (nav) {
    nav.innerHTML = CS.brands().map(function (b) {
      return '<a href="' + CS.catalogUrl({ brand: b.name }) + '">' + CS.esc(b.name) + ' <small>' + b.count + '</small></a>';
    }).join('');
  }
  document.querySelectorAll('[data-instagram]').forEach(function (a) {
    a.href = CS.config.instagram;
    const label = a.querySelector('[data-instagram-handle]');
    if (label) label.textContent = CS.config.instagramHandle;
  });
})();
