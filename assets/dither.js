// Animowany dithering (shader z Paper) w miejscach oznaczonych [data-dither].
// Format: data-dither="shape,type,size,scale,speed,frame" — wartości 1:1 z projektu.
// Bez WebGL lub JS zostaje statyczny obrazek w środku elementu.
// Biblioteka leży w repozytorium (assets/vendor). Zapas z CDN przydaje się tylko wtedy,
// gdy stronę otwiera się prosto z pliku, bo przeglądarka nie wczyta wtedy lokalnego modułu.
const LIB = new URL('vendor/paper-dithering.js', document.currentScript.src).href;
const LIB_CDN = 'https://cdn.jsdelivr.net/npm/@paper-design/shaders@0.0.84/+esm';
const els = [...document.querySelectorAll('[data-dither]')];
const mounts = new Map();

// Animacja wejścia na stronie głównej — trzy klatki z projektu:
// 1) dithering na cały hero (margines 20 px), 2) ramka w marginesach hero,
// 3) ramka zmniejsza się do karty case study, a tekst się pojawia.
const intro = document.querySelector('.hero-intro');
const root = document.documentElement;
if (intro && root.classList.contains('intro')) {
  const hero = intro.parentElement;
  const slot = hero.querySelector('.feature-card__media');
  const px = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v + 'px']));
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const reach = (a, b) => Math.max(...Object.keys(a).map((k) => Math.abs(a[k] - b[k])));
  (async () => {
    // Czekamy na fonty (najwyżej chwilę), żeby pozycja karty była już ostateczna.
    await Promise.race([document.fonts.ready, wait(700)]);
    await wait(200);
    const cs = getComputedStyle(hero);
    const full = { top: 20, right: 20, bottom: 20, left: 20 };
    const framed = { top: parseFloat(cs.paddingTop), right: parseFloat(cs.paddingRight),
                     bottom: parseFloat(cs.paddingBottom), left: parseFloat(cs.paddingLeft) };
    const h = hero.getBoundingClientRect(), s = slot.getBoundingClientRect();
    const card = { top: s.top - h.top - 1, right: h.right - s.right - 1,
                   bottom: h.bottom - s.bottom - 1, left: s.left - h.left - 1 };
    // Jeden ciągły ruch przez wszystkie trzy klatki: środkowa wypada w takim momencie,
    // żeby ramka zmniejszała się równym tempem, bez zatrzymań i zmian prędkości.
    const d1 = reach(full, framed), d2 = reach(framed, card);
    const move = intro.animate(
      [px(full), { ...px(framed), offset: d1 / (d1 + d2 || 1) }, px(card)],
      { duration: 1100, easing: 'cubic-bezier(.45,.05,.3,1)', fill: 'forwards' });
    setTimeout(() => root.classList.add('intro-reveal'), 350);
    await move.finished;
  })().catch(() => {}).finally(() => {
    root.classList.remove('intro', 'intro-reveal');
    mounts.get(intro.firstElementChild)?.m.dispose();
    intro.remove();
  });
}

if (els.length) {
  import(LIB).catch(() => import(LIB_CDN)).then((lib) => {
    const { ShaderMount, ditheringFragmentShader, getShaderColorFromString,
            DitheringShapes, DitheringTypes, ShaderFitOptions } = lib;
    const still = matchMedia('(prefers-reduced-motion: reduce)');

    const mount = (el) => {
      const [shape, type, size, scale, speed, frame] = el.dataset.dither.split(',');
      const dark = el.classList.contains('dither--dark');
      try {
        const m = new ShaderMount(el, ditheringFragmentShader, {
          u_colorBack: getShaderColorFromString('#00000000'),
          u_colorFront: getShaderColorFromString(dark ? '#EFECE6' : '#1A1A1A'),
          u_shape: DitheringShapes[shape],
          u_type: DitheringTypes[type],
          u_pxSize: +size,
          u_fit: ShaderFitOptions.none,
          u_scale: +scale,
          u_rotation: 0,
          u_offsetX: 0,
          u_offsetY: 0,
          u_originX: 0.5,
          u_originY: 0.5,
          u_worldWidth: 0,
          u_worldHeight: 0,
        }, undefined, 0, +frame);
        mounts.set(el, { m, speed: +speed });
        el.classList.add('is-live');
      } catch (e) { /* brak WebGL: zostaje obrazek */ }
    };

    // Shader startuje dopiero w pobliżu ekranu i zatrzymuje się poza nim.
    const io = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting && !mounts.has(target)) mount(target);
        const it = mounts.get(target);
        if (it) it.m.setSpeed(isIntersecting && !still.matches ? it.speed : 0);
      }
    }, { rootMargin: '200px' });
    els.forEach((el) => io.observe(el));
    still.addEventListener('change', () => els.forEach((el) => { io.unobserve(el); io.observe(el); }));
  }).catch(() => {});
}
