// Catálogo: filtros por marca, género, búsqueda y orden, igual que la versión anterior en .NET.
(function () {
  const params = new URLSearchParams(window.location.search);
  const brand = params.get('brand') || null;
  const sort = params.get('sort') || null;
  const query = (params.get('q') || '').trim() || null;
  const generoParam = (params.get('genero') || '').toLowerCase();
  const gender = generoParam === 'hombre' ? 'Hombre' : generoParam === 'mujer' ? 'Mujer' : null;
  const genero = gender ? gender.toLowerCase() : null;
  const showAll = params.get('all') === 'true';
  const esc = CS.esc;

  let products = CS.products.slice();
  if (gender) products = products.filter(function (p) { return CS.isFor(p, gender); });
  if (brand) products = products.filter(function (p) { return p.brand === brand; });
  if (query) {
    const term = query.toLowerCase();
    products = products.filter(function (p) {
      return p.name.toLowerCase().includes(term) || p.brand.toLowerCase().includes(term);
    });
  }
  products.sort(function (a, b) {
    if (sort === 'low') return a.price - b.price;
    if (sort === 'high') return b.price - a.price;
    return a.id - b.id;
  });

  const brands = CS.brands();
  const isFiltered = !!brand || !!query;

  // Cinta de marcas
  const track = document.querySelector('[data-marquee]');
  if (track) {
    const names = brands.filter(function (b) { return b.count >= 5; }).map(function (b) { return b.name; }).concat(['Cartel Sneakers']);
    const once = names.map(function (n) { return '<span>' + esc(n) + '</span><span class="star">✦</span>'; }).join('');
    track.innerHTML = once + once;
  }

  let heading = query ? 'Resultados para “' + query + '”' : brand || gender || 'Catálogo';
  if (gender && (brand || query)) heading += ' · ' + gender;
  document.title = (brand || gender || 'Catálogo') + ' | CartelSneakers';

  const base = { brand: brand, genero: genero, q: query, all: showAll ? 'true' : null };
  function sortLink(value, label) {
    return '<a class="' + (sort === value ? 'active' : '') + '" href="' + CS.catalogUrl(Object.assign({}, base, { sort: value })) + '">' + label + '</a>';
  }

  let html =
    '<div class="section-heading">' +
      '<div><p class="eyebrow">' + (isFiltered ? products.length + ' PRODUCTOS' : 'EXPLORA') + '</p><h2>' + esc(heading) + '</h2></div>' +
      '<div class="filters" aria-label="Ordenar por precio">' + sortLink('low', 'Precio ↑') + sortLink('high', 'Precio ↓') + '</div>' +
    '</div>' +
    '<form class="catalog-search" method="get" action="/catalogo#products" role="search" data-catalog-search>' +
      (brand ? '<input type="hidden" name="brand" value="' + esc(brand) + '" />' : '') +
      (genero ? '<input type="hidden" name="genero" value="' + genero + '" />' : '') +
      '<label class="visually-hidden" for="catalog-q">Buscar tenis</label>' +
      '<input id="catalog-q" name="q" type="search" value="' + esc(query || '') + '" placeholder="Busca por modelo o marca: Jordan, Samba, Dunk…" autocomplete="off" />' +
      '<button class="button button-light" type="submit">Buscar</button>' +
    '</form>' +
    '<nav class="gender-tabs" aria-label="Filtrar por género">' +
      '<a class="' + (!gender ? 'active' : '') + '" href="' + CS.catalogUrl({ brand: brand }) + '">Todos</a>' +
      '<a class="' + (gender === 'Hombre' ? 'active' : '') + '" href="' + CS.catalogUrl({ brand: brand, genero: 'hombre' }) + '">Hombre</a>' +
      '<a class="' + (gender === 'Mujer' ? 'active' : '') + '" href="' + CS.catalogUrl({ brand: brand, genero: 'mujer' }) + '">Mujer</a>' +
    '</nav>' +
    '<nav class="brand-chips" aria-label="Filtrar por marca">' +
      '<a class="' + (!brand ? 'active' : '') + '" href="' + CS.catalogUrl({ genero: genero }) + '">Todas</a>' +
      brands.map(function (b) {
        return '<a class="' + (b.name === brand ? 'active' : '') + '" href="' + CS.catalogUrl({ brand: b.name, genero: genero }) + '">' + esc(b.name) + ' <small>' + b.count + '</small></a>';
      }).join('') +
    '</nav>';

  if (isFiltered) {
    html += products.length === 0
      ? '<div class="empty-state compact"><h2>No encontramos ese modelo.</h2><p>Prueba con otra palabra o escríbenos por WhatsApp y lo buscamos por ti.</p><a class="button button-dark" href="' + CS.catalogUrl() + '">Ver todo el catálogo <span>↗</span></a></div>'
      : '<div class="product-grid">' + products.map(CS.card).join('') + '</div>';
  } else {
    const groups = {};
    products.forEach(function (p) { (groups[p.brand] = groups[p.brand] || []).push(p); });
    const ordered = Object.keys(groups).sort(function (a, b) { return groups[b].length - groups[a].length || a.localeCompare(b); });

    html +=
      '<div class="all-toggle-bar">' +
        '<a class="button button-light all-toggle" href="?' + (genero ? 'genero=' + genero + '&' : '') + 'all=' + (showAll ? 'false' : 'true') + '#products" data-all-toggle aria-controls="all-products" aria-expanded="' + showAll + '">' +
          '<span data-all-label>' + (showAll ? 'Ver por marcas' : 'Todos los productos (' + products.length + ')') + '</span>' +
          '<span class="chevron" aria-hidden="true">▾</span>' +
        '</a>' +
        '<p class="all-toggle-hint" data-all-count aria-live="polite"></p>' +
      '</div>' +
      '<div id="all-products" class="all-products"' + (showAll ? '' : ' hidden') + '>' +
        '<div class="product-grid">' + products.map(CS.card).join('') + '</div>' +
        '<div class="empty-state compact" data-all-empty hidden><h2>No encontramos ese modelo.</h2><p>Prueba con otra palabra o escríbenos por WhatsApp.</p></div>' +
      '</div>' +
      '<div class="brand-sections" data-brand-sections' + (showAll ? ' hidden' : '') + '>' +
        ordered.map(function (name) {
          const list = groups[name];
          return '<section class="brand-section"><div class="brand-section-head">' +
            '<h3>' + esc(name) + ' <small>' + list.length + ' modelos</small></h3>' +
            (list.length > 4 ? '<a href="' + CS.catalogUrl({ brand: name, genero: genero }) + '">Ver los ' + list.length + ' →</a>' : '') +
            '</div><div class="product-grid compact">' + list.slice(0, 4).map(CS.card).join('') + '</div></section>';
        }).join('') +
      '</div>';
  }

  document.getElementById('products').innerHTML = html;
})();
