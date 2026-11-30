(function () {
  // Menú móvil
  const navToggle = document.querySelector('[data-nav-toggle]');
  const nav = document.getElementById('main-nav');
  if (navToggle && nav) {
    navToggle.addEventListener('click', function () {
      const open = nav.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(open));
    });
  }

  // Botón "Todos los productos": despliega el catálogo completo sin recargar la página
  const allToggle = document.querySelector('[data-all-toggle]');
  const allPanel = document.getElementById('all-products');
  const brandSections = document.querySelector('[data-brand-sections]');
  const allLabel = document.querySelector('[data-all-label]');
  const allCount = document.querySelector('[data-all-count]');
  const allEmpty = document.querySelector('[data-all-empty]');
  const cards = allPanel ? Array.from(allPanel.querySelectorAll('.product-card')) : [];
  const totalLabel = allLabel ? allLabel.textContent : '';

  function setAllOpen(open) {
    if (!allToggle || !allPanel) return;
    allPanel.hidden = !open;
    if (brandSections) brandSections.hidden = open;
    allToggle.setAttribute('aria-expanded', String(open));
    const next = new URL(window.location.href);
    next.searchParams.set('all', open ? 'false' : 'true');
    next.hash = 'products';
    allToggle.setAttribute('href', next.search + next.hash);
    if (allLabel) allLabel.textContent = open ? 'Ver por marcas' : totalLabel;
  }

  if (allToggle && allPanel) {
    allToggle.addEventListener('click', function (event) {
      event.preventDefault();
      const open = allPanel.hidden;
      setAllOpen(open);
      if (!open) {
        filterCards('');
        if (searchInput) searchInput.value = '';
      }
      const url = new URL(window.location.href);
      if (open) url.searchParams.set('all', 'true'); else url.searchParams.delete('all');
      history.replaceState(null, '', url);
    });
  }

  // Búsqueda en vivo sobre el catálogo completo
  const searchForm = document.querySelector('[data-catalog-search]');
  const searchInput = searchForm ? searchForm.querySelector('input[name="q"]') : null;

  function normalize(text) {
    return text.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim();
  }

  function filterCards(term) {
    const q = normalize(term);
    let visible = 0;
    cards.forEach(function (card) {
      const match = !q || normalize(card.dataset.search || '').includes(q);
      card.hidden = !match;
      if (match) visible++;
    });
    if (allEmpty) allEmpty.hidden = visible > 0;
    if (allCount) allCount.textContent = q ? visible + (visible === 1 ? ' resultado' : ' resultados') : '';
  }

  if (searchForm && searchInput && allPanel) {
    searchInput.addEventListener('input', function () {
      if (searchInput.value.trim()) setAllOpen(true);
      filterCards(searchInput.value);
    });
    searchForm.addEventListener('submit', function (event) {
      event.preventDefault();
      setAllOpen(true);
      filterCards(searchInput.value);
      allPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  // Talla: limpiar el aviso al elegir una
  const sizeForm = document.getElementById('size-form');
  if (sizeForm) {
    sizeForm.addEventListener('change', function () {
      const note = sizeForm.querySelector('.inline-form-note');
      if (note) note.remove();
    });
  }

  // Checkout: copiar la llave de pago
  document.querySelectorAll('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const value = btn.getAttribute('data-copy');
      const done = function () {
        btn.textContent = '¡Copiado!';
        btn.classList.add('copied');
        setTimeout(function () { btn.textContent = 'Copiar'; btn.classList.remove('copied'); }, 1800);
      };
      if (navigator.clipboard) {
        navigator.clipboard.writeText(value).then(done, function () { window.prompt('Copia la llave:', value); });
      } else {
        window.prompt('Copia la llave:', value);
      }
    });
  });

  // Checkout: evitar doble envío
  const payButton = document.querySelector('[data-pay-button]');
  const payLabel = document.querySelector('[data-pay-label]');
  if (payButton && payLabel) {
    const original = payLabel.textContent;
    window.addEventListener('pageshow', function () {
      payButton.style.pointerEvents = '';
      payLabel.textContent = original;
    });
    payButton.form.addEventListener('submit', function () {
      if (payButton.form.checkValidity()) {
        payButton.style.pointerEvents = 'none';
        payLabel.textContent = 'Abriendo WhatsApp…';
      }
    });
  }

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Aparición al hacer scroll, escalonada por fila
  const revealTargets = document.querySelectorAll('.product-card, .brand-section-head, .section-heading, .catalog-search, .brand-chips, .all-toggle-bar, .detail-info, .cart-item, .checkout-form fieldset, .summary');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

    revealTargets.forEach(function (el) {
      if (!el.classList.contains('section-heading')) el.classList.add('reveal');
      const siblings = el.parentElement ? Array.from(el.parentElement.children) : [];
      el.style.setProperty('--stagger', ((siblings.indexOf(el) % 4) * 0.07) + 's');
      observer.observe(el);
    });
  } else {
    revealTargets.forEach(function (el) { el.classList.add('is-visible'); });
  }

  // Inclinación 3D y brillo que sigue al cursor en las tarjetas
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches && !reduceMotion) {
    document.addEventListener('pointermove', function (event) {
      const card = event.target.closest && event.target.closest('.product-card');
      if (!card) return;
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;
      card.style.setProperty('--ry', ((x - 0.5) * 8).toFixed(2) + 'deg');
      card.style.setProperty('--rx', ((0.5 - y) * 8).toFixed(2) + 'deg');
      const image = card.querySelector('.product-image');
      if (image) {
        const ir = image.getBoundingClientRect();
        image.style.setProperty('--mx', ((event.clientX - ir.left) / ir.width * 100).toFixed(1) + '%');
        image.style.setProperty('--my', ((event.clientY - ir.top) / ir.height * 100).toFixed(1) + '%');
      }
    });
    document.addEventListener('pointerout', function (event) {
      const card = event.target.closest && event.target.closest('.product-card');
      if (card && !card.contains(event.relatedTarget)) {
        card.style.removeProperty('--rx');
        card.style.removeProperty('--ry');
      }
    });
  }

  // El contador del carrito "salta" cuando agregas un producto
  const bagCount = document.querySelector('.bag-link sup');
  if (bagCount) {
    const now = parseInt(bagCount.textContent, 10) || 0;
    let before = now;
    try { before = parseInt(sessionStorage.getItem('cart-count') || String(now), 10); sessionStorage.setItem('cart-count', String(now)); } catch (e) { /* sin almacenamiento */ }
    if (now > before) bagCount.classList.add('bump');
  }
})();
