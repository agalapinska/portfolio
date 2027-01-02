// Podgląd shota po najechaniu na kartę case study.
// Animacje powstają w Figmie (strona „Shoty — klatki kluczowe”, sekcje „· animacja”): 8 s w pętli,
// grafiki przechodzą jedna w drugą, napisy wpisują się po literce. Pliki: assets/shots/<projekt>.mp4,
// wersja angielska: assets/shots/en/<projekt>.mp4. Przy ograniczonym ruchu zamiast wideo stoi
// pierwsza klatka kluczowa: assets/shots/<projekt>-1.webp (angielska w assets/shots/en/).
(() => {
  const SHOTS = ['formularz', 'sportdata', 'dane-produktowe', 'exura', 'nieruchomosci'];
  const GAP = 24, EDGE = 16, MAX_W = 560, SHARE = 0.42;   // szerokość: najwyżej 42% karty

  // tylko mysz; animacja w języku strony
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  // strony /en/ nie mają <base>, więc katalog plików liczy się od adresu tego skryptu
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
  peek.innerHTML = '<div class="peek__screen">' + (still
    ? '<img alt="" decoding="async">'
    : '<video muted loop playsinline disablepictureinpicture preload="auto" tabindex="-1"></video>') + '</div>';
  document.body.append(peek);
  const media = peek.querySelector('img, video');

  let active = null, slug = '', wait = 0, raf = 0;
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
  // animacja rusza od początku w chwili najechania, jeszcze zanim ramka się pokaże
  const play = () => {
    if (still) return;
    try { media.currentTime = 0; } catch (err) { /* plik jeszcze się nie wczytał: ruszy od zera */ }
    const p = media.play();
    if (p) p.catch(() => {});
  };
  const hide = () => {
    clearTimeout(wait);
    cancelAnimationFrame(raf);
    peek.classList.remove('is-on');
    if (!still) media.pause();
    active = null;
  };

  cards.forEach(([card, name]) => {
    card.addEventListener('mouseenter', (e) => {
      hide();
      active = card;
      if (name !== slug) {
        slug = name;
        media.src = still ? `${DIR}${name}-1.webp` : `${DIR}${name}.mp4`;
      }
      play();
      w = Math.round(Math.min(card.getBoundingClientRect().width * SHARE, MAX_W));
      peek.style.setProperty('--peek-w', w + 'px');
      h = peek.offsetHeight;
      aim(e);
      x = tx;
      y = ty;
      wait = setTimeout(() => {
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
