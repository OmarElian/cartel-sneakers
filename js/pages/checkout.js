// Checkout: datos de envío, pago por Nequi / llave y pedido por WhatsApp.
(function () {
  const root = document.getElementById('checkout-root');
  const lines = CS.cartLines();
  const esc = CS.esc;
  const key = CS.config.paymentKey;
  const keyDisplay = key.length === 10 ? key.slice(0, 3) + ' ' + key.slice(3, 6) + ' ' + key.slice(6) : key;

  if (!lines.length) {
    window.location.replace('/carrito');
    return;
  }

  const total = CS.cartTotal();

  root.innerHTML =
    '<div class="section-heading"><div><p class="eyebrow">ÚLTIMO PASO</p><h1>Finalizar compra.</h1></div></div>' +
    '<div class="checkout-layout">' +
      '<form class="checkout-form" id="checkout-form" novalidate>' +
        '<fieldset><legend>1. Tus datos de envío</legend>' +
          '<label>Nombre completo<input name="name" autocomplete="name" required /><span class="inline-form-note" data-error-for="name"></span></label>' +
          '<label>Teléfono / WhatsApp<input name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="300 123 4567" required pattern="[0-9 +()-]{7,}" /><span class="inline-form-note" data-error-for="phone"></span></label>' +
          '<div class="form-row">' +
            '<label>Dirección<input name="address" autocomplete="street-address" placeholder="Calle 10 # 5-20, apto 301" required /><span class="inline-form-note" data-error-for="address"></span></label>' +
            '<label>Ciudad<input name="city" autocomplete="address-level2" placeholder="Tunja" required /><span class="inline-form-note" data-error-for="city"></span></label>' +
          '</div>' +
          '<label>Notas (opcional)<textarea name="notes" rows="2" placeholder="Horario de entrega, punto de referencia…"></textarea></label>' +
        '</fieldset>' +
        '<fieldset><legend>2. Paga con Nequi o desde cualquier banco</legend>' +
          '<div class="pay-card">' +
            '<div class="pay-card-head"><span class="pay-chip">NEQUI</span><span class="pay-chip">LLAVE · TODOS LOS BANCOS</span></div>' +
            '<p class="pay-card-label">Transfiere el total a</p>' +
            '<div class="pay-key"><strong>' + esc(keyDisplay) + '</strong><button type="button" class="copy-btn" data-copy="' + esc(key) + '">Copiar</button></div>' +
            '<ol class="pay-steps">' +
              '<li>Abre Nequi o la app de tu banco y envía <b>' + CS.money(total) + '</b> a la llave o número <b>' + esc(keyDisplay) + '</b>.</li>' +
              '<li>Toca <b>Enviar pedido por WhatsApp</b> aquí abajo.</li>' +
              '<li>Adjunta el comprobante en el chat y despachamos tu pedido.</li>' +
            '</ol>' +
          '</div>' +
        '</fieldset>' +
        '<button class="button button-dark" type="submit" data-pay-button><span data-pay-label>Enviar pedido por WhatsApp</span> <span>↗</span></button>' +
        '<p class="form-note">Al continuar aceptas nuestra <a href="/privacidad">política de privacidad</a>.</p>' +
      '</form>' +
      '<aside class="summary"><p class="eyebrow">TU PEDIDO</p><ul class="summary-items">' +
        lines.map(function (l) {
          return '<li><img src="/images/' + esc(l.product.image) + '" alt="" /><span>' + esc(l.product.name) + '<small>Talla ' + esc(l.size.replace('EU ', '')) + ' · x' + l.qty + '</small></span><strong>' + CS.money(l.total) + '</strong></li>';
        }).join('') +
        '</ul><div><span>Total</span><strong>' + CS.money(total) + '</strong></div>' +
        '<a class="continue-link" href="/carrito">← Editar carrito</a>' +
      '</aside>' +
    '</div>';

  const messages = {
    name: 'El nombre completo es obligatorio.',
    phone: 'Ingresa un teléfono válido.',
    address: 'La dirección de envío es obligatoria.',
    city: 'La ciudad es obligatoria.'
  };

  function buildMessage(data) {
    const out = [];
    out.push('🔥 *¡NUEVO PEDIDO - CARTEL SNEAKERS!* 🔥');
    out.push('----------------------------------------');
    out.push('👤 *Cliente:* ' + data.name);
    out.push('📞 *Teléfono:* ' + data.phone);
    out.push('📍 *Envío a:* ' + data.address + ', ' + data.city);
    out.push('💳 *Método de Pago:* Transferencia Nequi / Llave ' + key);
    out.push('');
    out.push('🛒 *DETALLE DEL PEDIDO:*');
    lines.forEach(function (l) {
      out.push('• ' + l.product.name + ' | Talla: ' + l.size + ' | Cant: ' + l.qty + ' - ' + CS.money(l.total));
    });
    out.push('----------------------------------------');
    out.push('💰 *TOTAL A PAGAR:* ' + CS.money(total));
    out.push('');
    out.push('📝 *Notas:* ' + (data.notes || 'Sin notas adicionales'));
    return out.join('\n');
  }

  const form = document.getElementById('checkout-form');
  form.addEventListener('submit', function (event) {
    event.preventDefault();
    let ok = true;
    Object.keys(messages).forEach(function (name) {
      const input = form.elements[name];
      input.value = input.value.trim();
      const note = form.querySelector('[data-error-for="' + name + '"]');
      const valid = input.checkValidity();
      note.textContent = valid ? '' : messages[name];
      if (!valid && ok) { input.focus(); ok = false; }
    });
    if (!ok) return;

    const data = {
      name: form.elements.name.value,
      phone: form.elements.phone.value,
      address: form.elements.address.value,
      city: form.elements.city.value,
      notes: form.elements.notes.value.trim()
    };
    const url = CS.whatsappUrl(buildMessage(data));
    CS.clearCart();

    root.innerHTML =
      '<div class="auth-panel checkout-panel" style="margin:0 auto">' +
        '<p class="eyebrow">REDIRIGIENDO</p><h1>Tu pedido está listo.</h1>' +
        '<p>Se abrirá WhatsApp con tu pedido. Envía el mensaje y adjunta el comprobante de la transferencia para despachar.</p>' +
        '<a class="button button-dark" href="' + url + '" target="_blank" rel="noopener">Abrir WhatsApp</a> ' +
        '<a class="button button-light" href="' + CS.catalogUrl() + '">Seguir comprando</a>' +
      '</div>';
    window.open(url, '_blank', 'noopener');
  });
})();
