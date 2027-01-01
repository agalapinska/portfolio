// Podgląd shota po najechaniu na kartę case study.
// Klatki kluczowe pochodzą z Figmy (strona „Shoty — klatki kluczowe”): 4 klatki na shot,
// pętla 8 s jak w opisie shotów (0 s · 2 s · 4,5 s · 6,5 s). Pliki: assets/shots/<projekt>-<1–4>.webp,
// wersja angielska (sekcje „· EN” w Figmie): assets/shots/en/<projekt>-<1–4>.webp.
(() => {
  const SHOTS = ['formularz', 'sportdata', 'dane-produktowe', 'exura', 'nieruchomosci'];
  const STEPS = [2000, 2500, 2000, 1500];   // ile stoi każda klatka
  const GAP = 24, EDGE = 16, MAX_W = 560, SHARE = 0.42;   // szerokość: najwyżej 42% karty

  // tylko mysz; klatki w języku strony
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  // strony /en/ nie mają <base>, więc katalog klatek liczy się od adresu tego skryptu
  const DIR = new URL(document.documentElement.lang === 'en' ? 'shots/en/' : 'shots/', document.currentScript.src).href;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const cards = [];
  document.querySelectorAll('.case, .feature-card').forEach((card) => {
    const link = card.matches('a') ? card : card.querySelector('a.case__go');
    const m = link && /case-([a-z0-9-]+)\.html/.exec(link.getAttribute('href') || '');
    if (m && SHOTS.includes(m[1])) cards.push([card, m[1]]);
  });
  if (!cards.length) return;

  const peek = document.createElement('div');
  peek.className = 'peek';
  peek.setAttribute('aria-hidden', 'true');
  peek.innerHTML = '<div class="peek__screen">' + '<img alt="" decoding="async">'.repeat(4) + '</div>';
  document.body.append(peek);
  const frames = [...peek.querySelectorAll('img')];

  let active = null, slug = '', step = 0, wait = 0, cycle = 0, raf = 0;
  let x = 0, y = 0, tx = 0, ty = 0, w = 0, h = 0;

  const aim = (e) => {
    tx = e.clientX + GAP;
    if (tx + w > innerWidth - EDGE) tx = e.clientX - GAP - w;
    ty = e.clientY + GAP;
    if (ty + h > innerHeight - EDGE) ty = e.clientY - GAP - h;
    tx = Math.max(EDGE, tx);
    ty = Math.max(EDGE, ty);
  };
  const follow = () => {
    x += (tx - x) * 0.2;
    y += (ty - y) * 0.2;
    peek.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
    raf = requestAnimationFrame(follow);
  };
  const show = (i, wipe) => {
    frames.forEach((f, n) => {
      f.classList.toggle('is-prev', wipe && n === step);
      f.classList.toggle('is-cur', n === i);
      f.classList.toggle('is-wipe', wipe && n === i);
    });
    step = i;
    if (!still) cycle = setTimeout(() => show((step + 1) % 4, true), STEPS[i]);
  };
  const hide = () => {
    clearTimeout(wait);
    clearTimeout(cycle);
    cancelAnimationFrame(raf);
    peek.classList.remove('is-on');
    active = null;
  };

  cards.forEach(([card, name]) => {
    card.addEventListener('mouseenter', (e) => {
      hide();
      active = card;
      if (name !== slug) {
        slug = name;
        frames.forEach((f, n) => { f.src = `${DIR}${name}-${n + 1}.webp`; });
      }
      w = Math.round(Math.min(card.getBoundingClientRect().width * SHARE, MAX_W));
      peek.style.setProperty('--peek-w', w + 'px');
      h = peek.offsetHeight;
      aim(e);
      x = tx;
      y = ty;
      step = 0;
      wait = setTimeout(() => {
        show(0, false);
        peek.classList.add('is-on');
        raf = requestAnimationFrame(follow);
      }, 140);
    });
    card.addEventListener('mousemove', aim);
    card.addEventListener('mouseleave', hide);
  });
  // przewijanie kółkiem nie wysyła mouseleave od razu
  addEventListener('scroll', () => { if (active && !active.matches(':hover')) hide(); }, { passive: true });
})();
