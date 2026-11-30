// Carrito: cantidades con +/-, eliminar y total.
(function () {
  const root = document.getElementById('cart-root');
  const esc = CS.esc;

  function render() {
    const lines = CS.cartLines();
    const count = CS.cartCount();
    let html = '<div class="section-heading"><div><p class="eyebrow">TU SELECCIÓN</p><h1>Tu carrito.</h1></div><span>' + count + ' ' + (count === 1 ? 'producto' : 'productos') + '</span></div>';

    if (!lines.length) {
      html += '<div class="empty-state"><h2>Tu carrito está vacío.</h2><p>Encuentra tu próximo par en el catálogo.</p><a class="button button-dark" href="' + CS.catalogUrl() + '">Ver tenis <span>↗</span></a></div>';
    } else {
      html += '<div class="cart-layout"><div class="cart-list">' +
        lines.map(function (l) {
          const url = '/producto?id=' + l.id;
          const key = 'data-id="' + l.id + '" data-size="' + esc(l.size) + '"';
          return '<article class="cart-item">' +
            '<a href="' + url + '"><img src="/images/' + esc(l.product.image) + '" alt="' + esc(l.product.name) + '" /></a>' +
            '<div class="cart-item-info"><p class="product-brand">Talla ' + esc(l.size.replace('EU ', '')) + '</p><h3><a href="' + url + '">' + esc(l.product.name) + '</a></h3><p>' + CS.money(l.product.price) + '</p></div>' +
            '<div class="qty-stepper" aria-label="Cantidad">' +
              '<button type="button" ' + key + ' data-qty="' + (l.qty - 1) + '" aria-label="Quitar uno"' + (l.qty <= 1 ? ' disabled' : '') + '>−</button>' +
              '<span>' + l.qty + '</span>' +
              '<button type="button" ' + key + ' data-qty="' + (l.qty + 1) + '" aria-label="Agregar uno"' + (l.qty >= 20 ? ' disabled' : '') + '>+</button>' +
            '</div>' +
            '<form><button class="remove" type="button" ' + key + ' data-remove>Eliminar</button></form>' +
          '</article>';
        }).join('') +
        '</div><aside class="summary"><p class="eyebrow">RESUMEN</p>' +
          '<div><span>Subtotal</span><strong>' + CS.money(CS.cartTotal()) + '</strong></div>' +
          '<div class="summary-note"><span>Envío</span><span>Se confirma al finalizar</span></div>' +
          '<a class="button button-dark" href="/checkout">Finalizar compra <span>↗</span></a>' +
          '<a class="continue-link" href="' + CS.catalogUrl() + '">← Seguir comprando</a>' +
        '</aside></div>';
    }
    root.innerHTML = html;
  }

  root.addEventListener('click', function (event) {
    const btn = event.target.closest('button[data-id]');
    if (!btn) return;
    if (btn.hasAttribute('data-remove')) CS.removeFromCart(btn.dataset.id, btn.dataset.size);
    else CS.setQty(btn.dataset.id, btn.dataset.size, Number(btn.dataset.qty));
    render();
  });

  render();
})();
