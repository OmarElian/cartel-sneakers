// Encabezado, pie de página y botones flotantes, iguales en todas las páginas.
(function () {
  const cfg = CS.config;
  const navBrands = CS.brands().slice(0, 4);
  const igIcon = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.4" cy="6.6" r="1.3" fill="currentColor"/></svg>';
  const logo = '<img src="/images/cartel-sneakers-logo.png" alt="CartelSneakers" /> <span>CARTEL SNEAKERS</span>';

  const header = document.createElement('header');
  header.className = 'site-header';
  header.innerHTML =
    '<a class="brand" href="/">' + logo + '</a>' +
    '<button class="nav-toggle" type="button" aria-controls="main-nav" aria-expanded="false" data-nav-toggle><span class="visually-hidden">Abrir menú</span><span aria-hidden="true">☰</span></button>' +
    '<nav class="main-nav" id="main-nav" aria-label="Navegación principal">' +
      '<a href="' + CS.catalogUrl() + '">Catálogo</a>' +
      '<a href="' + CS.catalogUrl({ genero: 'hombre' }) + '">Hombre</a>' +
      '<a href="' + CS.catalogUrl({ genero: 'mujer' }) + '">Mujer</a>' +
      navBrands.map(function (b) { return '<a href="' + CS.catalogUrl({ brand: b.name }) + '">' + CS.esc(b.name) + '</a>'; }).join('') +
    '</nav>' +
    '<div class="header-actions">' +
      '<a class="menu-open" href="/"><span aria-hidden="true">✦</span> Menú</a>' +
      '<a class="bag-link" href="/carrito"><span class="bag-label">Carrito</span> <sup data-cart-count>0</sup></a>' +
    '</div>';

  const skip = document.createElement('a');
  skip.className = 'skip-link';
  skip.href = '#main';
  skip.textContent = 'Saltar al contenido';

  document.body.prepend(header);
  document.body.prepend(skip);

  const quick = document.createElement('div');
  quick.className = 'quick-actions';
  quick.innerHTML =
    '<a class="quick-fab cart" href="/carrito" aria-label="Ir al carrito">👜<span class="count" data-cart-fab hidden>0</span></a>' +
    '<a class="quick-fab whatsapp" href="' + CS.whatsappUrl() + '" target="_blank" rel="noopener" aria-label="Contactar por WhatsApp">💬</a>';

  const footer = document.createElement('footer');
  footer.className = 'site-footer';
  footer.innerHTML =
    '<div><a class="brand" href="/">' + logo + '</a><p>Street culture, selected with intent.</p><p class="footer-pay">Pagos por Nequi · Llave para todos los bancos</p></div>' +
    '<div class="footer-links"><a href="/nosotros">Nosotros</a><a href="/envios">Envíos</a><a href="/privacidad">Privacidad</a><a href="' + CS.whatsappUrl() + '" target="_blank" rel="noopener">WhatsApp</a></div>' +
    '<a class="footer-ig" href="' + CS.esc(cfg.instagram) + '" target="_blank" rel="noopener">' + igIcon + '<span>Síguenos en Instagram<strong>' + CS.esc(cfg.instagramHandle) + '</strong></span></a>' +
    '<small>© ' + new Date().getFullYear() + ' CartelSneakers · Ilustración del mono: <a href="https://www.freepik.es" target="_blank" rel="noopener">Freepik</a></small>';

  document.body.appendChild(quick);
  document.body.appendChild(footer);

  function refreshCount() {
    const count = CS.cartCount();
    document.querySelectorAll('[data-cart-count]').forEach(function (el) { el.textContent = count; });
    document.querySelectorAll('[data-cart-fab]').forEach(function (el) { el.textContent = count; el.hidden = count === 0; });
  }

  refreshCount();
  document.addEventListener('cart:change', refreshCount);
  window.addEventListener('storage', refreshCount);
})();
