// Koło z nagraniem w hero: w środku leci zapętlony podgląd, kliknięcie otwiera pełne nagranie w oknie.
// Bez JS link prowadzi prosto do pliku z nagraniem.
const reel = document.querySelector('.reel');
const dialog = document.getElementById('reel-dialog');

if (reel && dialog && dialog.showModal) {
  const preview = reel.querySelector('video');
  const full = dialog.querySelector('video');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let visible = false;
  const sync = () => {
    if (visible && !still.matches && !dialog.open) preview.play().catch(() => {});
    else preview.pause();
  };
  // Podgląd gra tylko wtedy, gdy koło jest na ekranie.
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; sync(); }).observe(reel);
  still.addEventListener('change', sync);

  reel.addEventListener('click', (e) => {
    e.preventDefault();
    dialog.showModal();
    sync();
    full.currentTime = 0;
    full.play().catch(() => {});
  });
  dialog.querySelector('.reel-dialog__close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });   // klik w tło
  dialog.addEventListener('close', () => { full.pause(); sync(); reel.focus({ preventScroll: true }); });
}

// Telefon: „Zobacz case studies” jako pasek przy dolnej krawędzi. Pokazuje się, gdy przycisk z hero
// schowa się pod nawigacją, i znika, gdy na ekran wchodzi lista case studies (dalej byłby zbędny).
{
  const heroBtn = document.querySelector('.hero__cta .btn');
  const cases = document.querySelector('.cases');
  if (heroBtn && document.querySelector('.mcta')) {
    const mark = () => {
      const past = heroBtn.getBoundingClientRect().bottom < 72;
      const reached = cases ? cases.getBoundingClientRect().top < window.innerHeight * 0.6 : false;
      document.documentElement.classList.toggle('cta-bar', past && !reached);
    };
    window.addEventListener('scroll', mark, { passive: true });
    window.addEventListener('resize', mark);
    mark();
  }
}

// Wejście na stronie głównej (telefon i desktop): czyste tło, na środku pojawia się koło z shotami,
// trochę większe; potem zmniejsza się i zjeżdża na swoje miejsce, a tło odsłania resztę strony.
{
  const root = document.documentElement;
  const cover = document.querySelector('.hero-intro');
  const reel = document.querySelector('.reel');
  if (cover && reel && root.classList.contains('intro')) {
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    (async () => {
      // Krótko czekamy na fonty, żeby docelowe miejsce koła było już ostateczne.
      await Promise.race([document.fonts.ready, wait(250)]);
      await wait(60);
      if (window.scrollY > 40) return;               // strona otwarta niżej: bez wejścia
      const r = reel.getBoundingClientRect();
      const dx = root.clientWidth / 2 - (r.left + r.width / 2);
      const dy = window.innerHeight / 2 - (r.top + r.height / 2);
      const at = (k) => `translate(${dx}px, ${dy}px) scale(${k})`;
      const big = 1.2, time = { duration: 2100, fill: 'both' };
      // 0–20%: koło się pojawia, do 48%: stoi na środku, potem zjeżdża na miejsce
      const move = reel.animate(
        [{ opacity: 0, transform: at(big * 0.95) },
         { opacity: 1, transform: at(big), offset: 0.2 },
         { opacity: 1, transform: at(big), offset: 0.48, easing: 'cubic-bezier(.5,0,.2,1)' },
         { opacity: 1, transform: 'none' }], time);
      cover.animate(
        [{ opacity: 1 }, { opacity: 1, offset: 0.5 }, { opacity: 0, offset: 0.88 }, { opacity: 0 }], time);
      await move.finished;
      move.cancel();
    })().catch(() => {}).finally(() => {
      root.classList.remove('intro', 'intro-reveal');
      cover.remove();
    });
  }
}
