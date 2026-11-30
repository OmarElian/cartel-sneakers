// Detalle de un tenis: tallas, agregar al carrito y relacionados de la misma marca.
(function () {
  const root = document.getElementById('product-root');
  const product = CS.byId(new URLSearchParams(window.location.search).get('id'));
  const esc = CS.esc;

  if (!product) {
    document.title = 'Producto no encontrado | CartelSneakers';
    root.innerHTML = '<section class="empty-state"><h1>Producto no encontrado.</h1><a class="button button-dark" href="' + CS.catalogUrl() + '">Ver catálogo <span>↗</span></a></section>';
    return;
  }

  document.title = product.name + ' | CartelSneakers';
  const sizes = [36, 37, 38, 39, 40, 41, 42, 43, 44];
  const askUrl = CS.whatsappUrl('Hola, quiero información sobre los ' + product.name);
  const related = CS.products.filter(function (p) { return p.brand === product.brand && p.id !== product.id; }).slice(0, 4);

  root.innerHTML =
    '<nav class="breadcrumb" aria-label="Ruta"><a href="/">Inicio</a> / <a href="' + CS.catalogUrl({ brand: product.brand }) + '">' + esc(product.brand) + '</a> / <span>' + esc(product.name) + '</span></nav>' +
    '<section class="detail">' +
      '<div class="detail-image"><img src="/images/' + esc(product.image) + '" alt="' + esc(product.name) + '" /></div>' +
      '<div class="detail-info">' +
        '<p class="eyebrow">' + esc(product.brand.toUpperCase()) + '</p>' +
        '<h1>' + esc(product.name) + '</h1>' +
        '<p class="detail-price">' + CS.money(product.price) + '</p>' +
        '<p class="detail-description">' + esc(product.description) + '</p>' +
        '<form class="cart-form" id="size-form">' +
          '<fieldset class="size-picker"><legend>Selecciona tu talla (EU)</legend><div class="size-options">' +
            sizes.map(function (s) { return '<label><input type="radio" name="size" value="EU ' + s + '" required /><span>' + s + '</span></label>'; }).join('') +
          '</div></fieldset>' +
          '<button class="button button-dark" type="submit">Agregar al carrito <span>↗</span></button>' +
          '<a class="button button-ghost" href="' + askUrl + '" target="_blank" rel="noopener">¿Dudas con la talla? Escríbenos <span>💬</span></a>' +
        '</form>' +
        '<ul class="detail-perks">' +
          '<li>🚚 Envío a toda Colombia en 24–48 h hábiles</li>' +
          '<li>💸 Paga por Nequi o desde cualquier banco con nuestra llave</li>' +
          '<li>🔁 Cambio de talla sin complicaciones</li>' +
        '</ul>' +
      '</div>' +
    '</section>' +
    (related.length
      ? '<section class="shop-section related"><div class="section-heading"><div><p class="eyebrow">TAMBIÉN TE PUEDE GUSTAR</p><h2>Más de ' + esc(product.brand) + '</h2></div><a class="see-more" href="' + CS.catalogUrl({ brand: product.brand }) + '">Ver todos →</a></div>' +
        '<div class="product-grid">' + related.map(CS.card).join('') + '</div></section>'
      : '');

  const form = document.getElementById('size-form');
  form.addEventListener('submit', function (event) {
    event.preventDefault();
    const size = form.querySelector('input[name="size"]:checked');
    if (!size) return;
    CS.addToCart(product.id, size.value);
    window.location.href = '/carrito';
  });
})();
