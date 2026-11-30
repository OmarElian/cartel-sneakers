// Mono grafitero: respira, mira hacia el cursor y dispara pintura con el aerosol contra la pantalla.
// Corre siempre, también con "reducir movimiento" activo en el sistema: es la animación principal de la marca.
(function () {
  const roots = document.querySelectorAll('[data-monkey-scene]');
  if (!roots.length) return;

  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const colors = ['#ff4d6d', '#ffb703', '#4cc9f0', '#f72585', '#ff8a3d', '#7bff7b', '#ffffff'];

  function pick(list) { return list[Math.floor(Math.random() * list.length)]; }
  function rand(a, b) { return a + Math.random() * (b - a); }

  function Scene(root) {
    this.root = root;
    this.paint = root.querySelector('.spray-canvas');
    this.fx = this.paint.cloneNode();
    this.fx.classList.add('spray-fx');
    root.appendChild(this.fx);
    this.pctx = this.paint.getContext('2d');
    this.fctx = this.fx.getContext('2d');
    this.rig = root.querySelector('[data-monkey-rig]');
    this.nozzle = root.querySelector('[data-nozzle]');
    this.drops = [];
    this.drips = [];
    this.visible = true;
    this.pointer = { x: 0, y: 0 };
    this.tilt = { x: 0, y: 0 };
    this.time = 0;
    this.spraying = false;
    this.phase = 0.6; // segundos hasta la primera ráfaga
    this.carry = 0;
    this.color = pick(colors);
  }

  Scene.prototype.resize = function () {
    const w = this.root.clientWidth;
    const h = this.root.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    [this.paint, this.fx].forEach(function (c) {
      c.width = Math.round(w * dpr);
      c.height = Math.round(h * dpr);
    });
    this.pctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.fctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.w = w;
    this.h = h;
    this.unit = Math.max(8, Math.min(w, h) / 22);
  };

  Scene.prototype.nozzlePoint = function () {
    const r = this.root.getBoundingClientRect();
    const n = this.nozzle.getBoundingClientRect();
    return { x: n.left - r.left, y: n.top - r.top };
  };

  // Una gota sale de la boquilla y "viene hacia la pantalla": crece mientras viaja.
  Scene.prototype.shoot = function () {
    const n = this.nozzlePoint();
    const reach = Math.min(this.w, this.h) * rand(0.12, 0.7);
    const angle = rand(Math.PI * 0.85, Math.PI * 1.6); // hacia la izquierda y arriba: lejos de su propia cara
    const tx = Math.max(10, Math.min(this.w - 10, n.x + Math.cos(angle) * reach * 1.4));
    const ty = Math.max(10, Math.min(this.h - 10, n.y + Math.sin(angle) * reach));
    this.drops.push({ x0: n.x, y0: n.y, x1: tx, y1: ty, t: 0, dur: rand(0.22, 0.4), size: this.unit * rand(0.35, 1.25), color: this.color });
  };

  // Mancha al chocar contra el vidrio: centro, salpicaduras alrededor y chorreones.
  Scene.prototype.splat = function (x, y, size, color) {
    const c = this.pctx;
    c.fillStyle = color;
    c.strokeStyle = color;
    c.lineCap = 'round';
    c.globalAlpha = 0.95;
    // Centro irregular: varios círculos solapados en vez de uno perfecto
    for (let i = 0; i < 4; i++) {
      c.beginPath();
      c.arc(x + rand(-0.35, 0.35) * size, y + rand(-0.35, 0.35) * size, size * rand(0.55, 0.85), 0, Math.PI * 2);
      c.fill();
    }
    // Pocas salpicaduras alargadas que se afinan hacia la punta
    const streaks = 2 + Math.floor(Math.random() * 4);
    for (let i = 0; i < streaks; i++) {
      const a = Math.random() * Math.PI * 2;
      const d = size * rand(1.2, 2.6);
      const steps = 5;
      for (let k = 1; k <= steps; k++) {
        const f = k / steps;
        c.beginPath();
        c.arc(x + Math.cos(a) * d * f, y + Math.sin(a) * d * f, size * 0.32 * (1 - f * 0.75), 0, Math.PI * 2);
        c.fill();
      }
    }
    // Gotitas sueltas alrededor
    c.globalAlpha = 0.85;
    const specks = 4 + Math.floor(Math.random() * 6);
    for (let i = 0; i < specks; i++) {
      const a = Math.random() * Math.PI * 2;
      const d = size * rand(1.4, 3.4);
      c.beginPath();
      c.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, size * rand(0.05, 0.16), 0, Math.PI * 2);
      c.fill();
    }
    c.globalAlpha = 1;
    const drips = Math.random() < 0.6 ? 1 + Math.floor(Math.random() * 2) : 0;
    for (let i = 0; i < drips; i++) {
      this.drips.push({ x: x + rand(-0.6, 0.6) * size, y: y + size * 0.5, len: 0, max: size * rand(2, 6), w: size * rand(0.22, 0.4), color: color, speed: size * rand(1.4, 2.6) });
    }
  };

  Scene.prototype.update = function (dt) {
    this.time += dt;

    // Giro hacia el cursor (en pantallas táctiles, un vaivén suave)
    const target = finePointer ? this.pointer : { x: Math.sin(this.time * 0.7) * 0.4, y: Math.sin(this.time * 1.1) * 0.15 };
    this.tilt.x += (target.x - this.tilt.x) * Math.min(1, dt * 4);
    this.tilt.y += (target.y - this.tilt.y) * Math.min(1, dt * 4);
    this.rig.style.transform = 'perspective(900px) rotateY(' + (this.tilt.x * 14).toFixed(2) + 'deg) rotateX(' + (-this.tilt.y * 7).toFixed(2) + 'deg)';

    // Ráfagas: aprieta el aerosol ~1.6 s, suelta ~1.2 s
    this.phase -= dt;
    if (this.phase <= 0) {
      this.spraying = !this.spraying;
      this.phase = this.spraying ? rand(1.3, 2) : rand(0.9, 1.5);
      if (this.spraying) this.color = pick(colors);
    }
    this.rig.classList.toggle('spraying', this.spraying);

    if (this.spraying) {
      this.carry += dt * 11;
      while (this.carry >= 1) { this.carry -= 1; this.shoot(); }
    }

    // La pintura vieja se va desvaneciendo poco a poco
    const p = this.pctx;
    p.globalCompositeOperation = 'destination-out';
    p.fillStyle = 'rgba(0,0,0,' + Math.min(1, dt * 0.38) + ')';
    p.fillRect(0, 0, this.w, this.h);
    p.globalCompositeOperation = 'source-over';

    // Chorreones que escurren
    for (let i = this.drips.length - 1; i >= 0; i--) {
      const d = this.drips[i];
      if (d.len >= d.max) { this.drips.splice(i, 1); continue; }
      const grow = Math.min(d.max - d.len, dt * d.speed);
      p.strokeStyle = d.color;
      p.lineWidth = d.w * (1 - d.len / d.max * 0.4);
      p.lineCap = 'round';
      p.beginPath();
      p.moveTo(d.x, d.y + d.len);
      p.lineTo(d.x, d.y + d.len + grow);
      p.stroke();
      d.len += grow;
      if (d.len >= d.max) {
        p.fillStyle = d.color;
        p.beginPath();
        p.arc(d.x, d.y + d.len, d.w * 0.7, 0, Math.PI * 2);
        p.fill();
      }
    }

    // Gotas en el aire y nube de spray en la boquilla
    const f = this.fctx;
    f.clearRect(0, 0, this.w, this.h);
    for (let i = this.drops.length - 1; i >= 0; i--) {
      const q = this.drops[i];
      q.t += dt / q.dur;
      if (q.t >= 1) {
        this.splat(q.x1, q.y1, q.size, q.color);
        this.drops.splice(i, 1);
        continue;
      }
      const e = q.t * q.t; // acelera al acercarse a la pantalla
      const x = q.x0 + (q.x1 - q.x0) * e;
      const y = q.y0 + (q.y1 - q.y0) * e;
      const r = 1.5 + q.size * 0.55 * e;
      f.fillStyle = q.color;
      f.globalAlpha = 0.9;
      f.beginPath();
      f.arc(x, y, r, 0, Math.PI * 2);
      f.fill();
      f.globalAlpha = 0.35;
      f.beginPath();
      f.arc(q.x0 + (q.x1 - q.x0) * e * 0.8, q.y0 + (q.y1 - q.y0) * e * 0.8, r * 0.6, 0, Math.PI * 2);
      f.fill();
    }
    f.globalAlpha = 1;
    if (this.spraying) {
      const n = this.nozzlePoint();
      const r = this.unit * rand(1.4, 2.2);
      const g = f.createRadialGradient(n.x, n.y, 0, n.x, n.y, r);
      g.addColorStop(0, 'rgba(255,245,230,0.65)');
      g.addColorStop(0.5, this.color + '55');
      g.addColorStop(1, 'rgba(255,245,230,0)');
      f.fillStyle = g;
      f.beginPath();
      f.arc(n.x, n.y, r, 0, Math.PI * 2);
      f.fill();
    }
  };

  const scenes = Array.prototype.map.call(roots, function (root) { return new Scene(root); });
  scenes.forEach(function (s) { s.resize(); });

  if ('ResizeObserver' in window) {
    let pending = null;
    const ro = new ResizeObserver(function () {
      clearTimeout(pending);
      pending = setTimeout(function () { scenes.forEach(function (s) { s.resize(); }); }, 150);
    });
    scenes.forEach(function (s) { ro.observe(s.root); });
  }

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        const s = scenes.find(function (x) { return x.root === entry.target; });
        if (s) s.visible = entry.isIntersecting;
      });
    });
    scenes.forEach(function (s) { io.observe(s.root); });
  }

  if (finePointer) {
    window.addEventListener('pointermove', function (event) {
      scenes.forEach(function (s) {
        const r = s.rig.getBoundingClientRect();
        s.pointer.x = Math.max(-1, Math.min(1, (event.clientX - (r.left + r.width / 2)) / (window.innerWidth / 2)));
        s.pointer.y = Math.max(-1, Math.min(1, (event.clientY - (r.top + r.height * 0.3)) / (window.innerHeight / 2)));
      });
    }, { passive: true });
  }

  let last = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!document.hidden) {
      scenes.forEach(function (s) { if (s.visible && s.w) s.update(dt); });
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
