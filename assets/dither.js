// Animowany dithering (shader z Paper) w miejscach oznaczonych [data-dither].
// Format: data-dither="shape,type,size,scale,speed,frame" — wartości 1:1 z projektu.
// Bez WebGL lub JS zostaje statyczny obrazek w środku elementu.
// Biblioteka leży w repozytorium (assets/vendor). Zapas z CDN przydaje się tylko wtedy,
// gdy stronę otwiera się prosto z pliku, bo przeglądarka nie wczyta wtedy lokalnego modułu.
const LIB = new URL('vendor/paper-dithering.js', document.currentScript.src).href;
const LIB_CDN = 'https://cdn.jsdelivr.net/npm/@paper-design/shaders@0.0.84/+esm';
const els = [...document.querySelectorAll('[data-dither]')];
const mounts = new Map();

if (els.length) {
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  // Biblioteka pobiera się dopiero wtedy, gdy pierwszy shader zbliża się do ekranu.
  // Strona, na której dithering jest tylko w rozwijanym menu, nie ściąga jej bez potrzeby.
  let lib;
  const load = () => (lib = lib || import(LIB).catch(() => import(LIB_CDN)));

  const mount = (el, mod) => {
    const { ShaderMount, ditheringFragmentShader, getShaderColorFromString,
            DitheringShapes, DitheringTypes, ShaderFitOptions } = mod;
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
  const seen = new Set();
  const update = (el) => {
    const it = mounts.get(el);
    if (it) it.m.setSpeed(seen.has(el) && !still.matches ? it.speed : 0);
  };
  const io = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (isIntersecting) seen.add(target); else seen.delete(target);
      if (isIntersecting && !mounts.has(target)) {
        load().then((mod) => { if (!mounts.has(target)) mount(target, mod); update(target); }).catch(() => {});
      }
      update(target);
    }
  }, { rootMargin: '200px' });
  els.forEach((el) => io.observe(el));
  still.addEventListener('change', () => els.forEach(update));
}
