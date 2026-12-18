// Wiersze-kafle (liczby, usługi, pytania, oś czasu) wjeżdżają „schodkami”:
// im niżej na ekranie, tym bardziej przesunięte w prawo; przy przewijaniu dosuwają się
// w lewo na swoje miejsce. Skrypt podaje tylko postęp (--slide, 0–1), wygląd jest w styles.css.
{
  const root = document.documentElement;
  const rows = [...document.querySelectorAll('.stat, .service, .faq__item, .timeline li')];

  if (rows.length && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    root.classList.add('rows');
    const SETTLE = 0.28;            // wiersz stoi na miejscu, gdy jego góra jest w górnych 28% ekranu
    let pins = new Map(), queued = false;

    // Kafle przypięte (sticky) dosuwają się aż do miejsca przypięcia, żeby było widać,
    // jak kolejny nasuwa się na poprzedni.
    const measure = () => {
      pins = new Map();
      for (const el of rows) {
        if (!el.classList.contains('stat')) continue;
        const cs = getComputedStyle(el);
        if (cs.position === 'sticky') pins.set(el, parseFloat(cs.top) || 0);
      }
    };

    const update = () => {
      queued = false;
      const vh = window.innerHeight;
      const left = Math.max(0, root.scrollHeight - vh - window.scrollY);   // ile strony zostało do końca
      for (const el of rows) {
        const top = el.getBoundingClientRect().top;
        const pin = pins.get(el);
        // Koniec strony: wiersz, który nie dojedzie wyżej, ma stać równo już tam, gdzie się zatrzyma.
        const end = Math.max(pin ?? vh * SETTLE, top - left);
        let p = end >= vh ? 0 : Math.min(1, Math.max(0, (top - end) / (vh - end)));
        if (pin !== undefined) p = 1 - (1 - p) ** 2;
        el.style.setProperty('--slide', p.toFixed(4));
      }
    };
    const queue = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };

    measure(); update();
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', () => { measure(); queue(); });
    window.addEventListener('load', () => { measure(); queue(); });
    document.addEventListener('toggle', queue, true);       // rozwinięcie usługi lub pytania przesuwa resztę
  }
}
