// Utilidades compartidas: catálogo, precios, carrito (guardado en el navegador) y WhatsApp.
window.CS = (function () {
  const config = window.CARTEL_CONFIG;
  const products = window.CARTEL_PRODUCTS;
  const CART_KEY = 'cartel-cart';

  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  // $159.900
  function money(value) {
    return '$' + Math.round(value).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }

  function byId(id) {
    return products.find(function (p) { return p.id === Number(id); }) || null;
  }

  function brands() {
    const counts = {};
    products.forEach(function (p) { counts[p.brand] = (counts[p.brand] || 0) + 1; });
    return Object.keys(counts)
      .map(function (name) { return { name: name, count: counts[name] }; })
      .sort(function (a, b) { return b.count - a.count || a.name.localeCompare(b.name); });
  }

  function isFor(product, gender) {
    return product.gender === gender || product.gender === 'Unisex';
  }

  function catalogUrl(params) {
    const search = new URLSearchParams();
    Object.keys(params || {}).forEach(function (key) {
      if (params[key] != null && params[key] !== '') search.set(key, params[key]);
    });
    const qs = search.toString();
    return '/catalogo' + (qs ? '?' + qs : '') + '#products';
  }

  function card(p) {
    const url = '/producto?id=' + p.id;
    return '<article class="product-card" data-search="' + esc((p.name + ' ' + p.brand).toLowerCase()) + '">' +
      '<a href="' + url + '" class="product-image"><img src="/images/' + esc(p.image) + '" alt="' + esc(p.name) + '" loading="lazy" decoding="async" /></a>' +
      '<div class="product-meta"><div><p class="product-brand">' + esc(p.brand) + '</p>' +
      '<h3><a href="' + url + '">' + esc(p.name) + '</a></h3></div><strong>' + money(p.price) + '</strong></div>' +
      '</article>';
  }

  // ---------- Carrito ----------
  function getCart() {
    try {
      const items = JSON.parse(localStorage.getItem(CART_KEY) || '[]');
      return Array.isArray(items) ? items.filter(function (i) { return byId(i.id); }) : [];
    } catch (e) {
      return [];
    }
  }

  function saveCart(items) {
    try { localStorage.setItem(CART_KEY, JSON.stringify(items)); } catch (e) { /* sin almacenamiento */ }
    document.dispatchEvent(new CustomEvent('cart:change'));
  }

  function addToCart(id, size) {
    const items = getCart();
    const found = items.find(function (i) { return i.id === Number(id) && i.size === size; });
    if (found) found.qty = Math.min(20, found.qty + 1);
    else items.push({ id: Number(id), size: size, qty: 1 });
    saveCart(items);
  }

  function setQty(id, size, qty) {
    const items = getCart();
    const found = items.find(function (i) { return i.id === Number(id) && i.size === size; });
    if (found) found.qty = Math.max(1, Math.min(20, qty));
    saveCart(items);
  }

  function removeFromCart(id, size) {
    saveCart(getCart().filter(function (i) { return !(i.id === Number(id) && i.size === size); }));
  }

  function clearCart() { saveCart([]); }

  function cartLines() {
    return getCart().map(function (i) {
      const p = byId(i.id);
      return { id: i.id, size: i.size, qty: i.qty, product: p, total: p.price * i.qty };
    });
  }

  function cartCount() {
    return getCart().reduce(function (sum, i) { return sum + i.qty; }, 0);
  }

  function cartTotal() {
    return cartLines().reduce(function (sum, l) { return sum + l.total; }, 0);
  }

  function whatsappUrl(text) {
    return 'https://wa.me/' + config.whatsapp + (text ? '?text=' + encodeURIComponent(text) : '');
  }

  return {
    config: config, products: products, esc: esc, money: money, byId: byId, brands: brands, isFor: isFor,
    catalogUrl: catalogUrl, card: card, getCart: getCart, addToCart: addToCart, setQty: setQty,
    removeFromCart: removeFromCart, clearCart: clearCart, cartLines: cartLines, cartCount: cartCount,
    cartTotal: cartTotal, whatsappUrl: whatsappUrl
  };
})();
