/* ЧЕПАЙ · 3D-демо
   Сцена: крафтовый тубус с орнаментом, летящие чипсы и ягоды.
   Плюс: reveal-анимации, шапка, лента, форма-демо. */

import * as THREE from './lib/three.module.min.js';

const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- 1. Three.js: тубус, чипсы, ягоды ---------- */
(function scene() {
  const canvas = document.getElementById('scene3d');
  const hero = document.getElementById('hero');
  if (!canvas || !hero) return;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 60);
  camera.position.set(0, 0.4, 7.4);

  /* свет: тёплый основной + красноватый контур */
  scene.add(new THREE.AmbientLight(0xfff3e0, 0.85));
  const key = new THREE.DirectionalLight(0xffe9c8, 1.6);
  key.position.set(3, 4, 5);
  scene.add(key);
  const rim = new THREE.PointLight(0xa3261f, 12, 20);
  rim.position.set(-4, 1.5, -2);
  scene.add(rim);

  const world = new THREE.Group();
  scene.add(world);

  /* --- тубус с текстурой, нарисованной на canvas --- */
  const tex = new THREE.CanvasTexture(drawLabel());
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;

  const tube = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.92, 0.92, 2.3, 48, 1, false),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85, metalness: 0.02 })
  );
  tube.add(body);
  const lidMat = new THREE.MeshStandardMaterial({ color: 0x1d1410, roughness: 0.5 });
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.96, 0.96, 0.22, 48), lidMat);
  lid.position.y = 1.26;
  tube.add(lid);
  const lidTop = new THREE.Mesh(new THREE.CircleGeometry(0.96, 48),
    new THREE.MeshStandardMaterial({ color: 0xa3261f, roughness: 0.45 }));
  lidTop.rotation.x = -Math.PI / 2;
  lidTop.position.y = 1.372;
  tube.add(lidTop);
  const bottom = new THREE.Mesh(new THREE.CylinderGeometry(0.94, 0.92, 0.1, 48), lidMat);
  bottom.position.y = -1.18;
  tube.add(bottom);
  tube.position.y = 0.15;
  world.add(tube);

  /* --- летящие чипсы: волнистые золотые лепестки --- */
  const chips = [];
  const chipMat = new THREE.MeshStandardMaterial({
    color: 0xe3b34c, roughness: 0.7, metalness: 0.05, side: THREE.DoubleSide
  });
  const chipMat2 = chipMat.clone(); chipMat2.color = new THREE.Color(0xd99f38);
  for (let i = 0; i < 9; i++) {
    const g = new THREE.PlaneGeometry(0.5, 0.5, 10, 10);
    const pos = g.attributes.position;
    for (let v = 0; v < pos.count; v++) {
      const x = pos.getX(v), y = pos.getY(v);
      pos.setZ(v, Math.sin(x * 6.2) * Math.cos(y * 5.1) * 0.11);
    }
    g.computeVertexNormals();
    const chip = new THREE.Mesh(g, i % 2 ? chipMat : chipMat2);
    const r = 1.7 + Math.random() * 1.1;
    const a = (i / 9) * Math.PI * 2;
    chip.userData = {
      r, a,
      speed: 0.12 + Math.random() * 0.18,
      y: -1.3 + Math.random() * 2.8,
      bob: Math.random() * Math.PI * 2,
      spin: 0.4 + Math.random() * 0.9
    };
    chip.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
    world.add(chip);
    chips.push(chip);
  }

  /* --- тёмно-красные ягоды на орбитах --- */
  const berries = [];
  const berryMat = new THREE.MeshStandardMaterial({ color: 0x7a1e18, roughness: 0.35 });
  for (let i = 0; i < 6; i++) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.09 + Math.random() * 0.05, 20, 20), berryMat);
    b.userData = {
      r: 2.2 + Math.random() * 0.9,
      a: Math.random() * Math.PI * 2,
      speed: -(0.08 + Math.random() * 0.12),
      y: -1 + Math.random() * 2.2,
      bob: Math.random() * Math.PI * 2
    };
    world.add(b);
    berries.push(b);
  }

  /* --- этикетка тубуса: крафт + орнамент + знак --- */
  function drawLabel() {
    const c = document.createElement('canvas');
    c.width = 1024; c.height = 1024;
    const g = c.getContext('2d');

    /* крафт */
    g.fillStyle = '#ece1cd';
    g.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 2600; i++) {           /* зернистость */
      g.fillStyle = `rgba(120,90,60,${Math.random() * 0.05})`;
      g.fillRect(Math.random() * 1024, Math.random() * 1024, 2, 2);
    }

    const diamond = (x, y, s, fill) => {
      g.beginPath();
      g.moveTo(x, y - s); g.lineTo(x + s, y); g.lineTo(x, y + s); g.lineTo(x - s, y);
      g.closePath();
      if (fill) { g.fillStyle = fill; g.fill(); } else { g.stroke(); }
    };

    /* красные орнамент-ленты сверху и снизу */
    const band = (y) => {
      g.fillStyle = '#a3261f';
      g.fillRect(0, y, 1024, 118);
      g.strokeStyle = '#ece1cd';
      g.lineWidth = 7;
      for (let x = 60; x < 1024; x += 128) {
        diamond(x, y + 59, 40);
        diamond(x, y + 59, 20);
        g.fillStyle = '#ece1cd';
        diamond(x, y + 59, 8, '#ece1cd');
      }
    };
    band(70);
    band(836);

    /* знак «Единство и Согласие» */
    g.strokeStyle = '#a3261f';
    g.lineWidth = 16;
    diamond(512, 420, 150);
    diamond(512, 420, 96);
    g.fillStyle = '#a3261f';
    diamond(512, 420, 34, '#a3261f');

    /* название */
    const font = () => (document.fonts && document.fonts.check('90px "Russo One"'))
      ? '"Russo One", sans-serif' : 'sans-serif';
    g.fillStyle = '#a3261f';
    g.textAlign = 'center';
    g.font = `400 118px ${font()}`;
    g.fillText('ЧЕПАЙ', 512, 700);
    g.fillStyle = '#1d1410';
    g.font = '500 34px sans-serif';
    g.letterSpacing = '10px';
    g.fillText('СНЕКИ · НАПИТКИ', 512, 762);

    return c;
  }

  /* перерисовать этикетку, когда догрузился Russo One */
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      body.material.map.image = drawLabel();
      body.material.map.needsUpdate = true;
      if (REDUCED) renderOnce();
    });
  }

  /* --- размер --- */
  function resize() {
    const w = hero.clientWidth, h = hero.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    /* на узком экране тубус чуть дальше и выше, чтобы не спорить с текстом */
    const narrow = w < 720;
    tube.scale.setScalar(narrow ? 0.72 : 0.85);
    camera.position.z = narrow ? 8.8 : 7.8;
  }
  new ResizeObserver(resize).observe(hero);
  resize();

  /* --- параллакс от мыши --- */
  let mx = 0, my = 0, tx = 0, ty = 0;
  window.addEventListener('pointermove', (e) => {
    tx = (e.clientX / window.innerWidth - 0.5) * 2;
    ty = (e.clientY / window.innerHeight - 0.5) * 2;
  }, { passive: true });

  let scrollT = 0, scrollC = 0;
  window.addEventListener('scroll', () => { scrollT = window.scrollY; }, { passive: true });

  const clock = new THREE.Clock();
  function tick() {
    const t = clock.getElapsedTime();
    mx += (tx - mx) * 0.045;
    my += (ty - my) * 0.045;
    scrollC += (scrollT - scrollC) * 0.08;

    tube.rotation.y = Math.PI + t * 0.22 + scrollC * 0.0012 + mx * 0.35;
    tube.rotation.z = mx * 0.04;
    tube.position.y = 0.15 + Math.sin(t * 0.7) * 0.05 - my * 0.12;

    for (const c of chips) {
      const u = c.userData;
      u.a += u.speed * 0.016;
      c.position.set(
        Math.cos(u.a) * u.r,
        u.y + Math.sin(t * 0.9 + u.bob) * 0.22,
        Math.sin(u.a) * u.r * 0.55          /* эллипс: глубина меньше ширины */
      );
      c.rotation.x += 0.004 * u.spin;
      c.rotation.y += 0.006 * u.spin;
    }
    for (const b of berries) {
      const u = b.userData;
      u.a += u.speed * 0.016;
      b.position.set(
        Math.cos(u.a) * u.r,
        u.y + Math.sin(t * 0.8 + u.bob) * 0.18,
        Math.sin(u.a) * u.r * 0.5
      );
    }
    world.rotation.y = mx * 0.08;
    renderer.render(scene, camera);
    requestAnimationFrame(tick);
  }

  function renderOnce() {
    /* статичный кадр для prefers-reduced-motion */
    tube.rotation.y = Math.PI + 0.3;
    for (const c of chips) {
      const u = c.userData;
      c.position.set(Math.cos(u.a) * u.r, u.y, Math.sin(u.a) * u.r * 0.55);
    }
    for (const b of berries) {
      const u = b.userData;
      b.position.set(Math.cos(u.a) * u.r, u.y, Math.sin(u.a) * u.r * 0.5);
    }
    renderer.render(scene, camera);
  }

  if (REDUCED) {
    renderOnce();
    new ResizeObserver(renderOnce).observe(hero);
  } else {
    requestAnimationFrame(tick);
  }
})();

/* ---------- 2. reveal-анимации ---------- */
(function reveal() {
  const items = document.querySelectorAll('.rise');
  /* порядковый индекс внутри группы – для каскадной задержки */
  const groups = new Map();
  items.forEach((el) => {
    const p = el.parentElement;
    const n = groups.get(p) || 0;
    el.style.setProperty('--i', n);
    groups.set(p, n + 1);
  });
  if (REDUCED || !('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('in'));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) {
        en.target.classList.add('in');
        io.unobserve(en.target);
      }
    });
  }, { threshold: 0.18 });
  items.forEach((el) => io.observe(el));
})();

/* ---------- 3. шапка при прокрутке ---------- */
(function bar() {
  const bar = document.getElementById('bar');
  if (!bar) return;
  const onScroll = () => bar.classList.toggle('is-scrolled', window.scrollY > 10);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();

/* ---------- 4. бегущая орнамент-лента ---------- */
(function ribbon() {
  const el = document.getElementById('ribbonIn');
  if (!el) return;
  const mark = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 4l8 8-8 8-8-8z" fill="none" stroke="currentColor" stroke-width="2.6"/><path d="M16 11l4 4-4 4-4-4z" fill="currentColor"/></svg>';
  const chunk = `<span>${mark} ЧЕПАЙ ${mark} СНЕКИ ${mark} НАПИТКИ ${mark}</span>`;
  /* одинаковые половины – для бесшовного translateX(-50%) */
  el.innerHTML = chunk.repeat(6) + chunk.repeat(6);
})();

/* ---------- 5. плашка «Демо для…» ---------- */
(function demoFor() {
  const box = document.getElementById('demoFor');
  const img = document.getElementById('demoForImg');
  if (!box || !img) return;
  if (img.complete && img.naturalWidth > 0) { box.hidden = false; return; }
  img.addEventListener('load', () => { box.hidden = false; });
  img.addEventListener('error', () => { box.hidden = true; });
})();

/* ---------- 6. форма-демо ---------- */
(function form() {
  const f = document.getElementById('orderForm');
  const done = document.getElementById('formDone');
  if (!f || !done) return;
  f.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!f.checkValidity()) { f.reportValidity(); return; }
    done.hidden = false;
    done.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'nearest' });
  });
})();
