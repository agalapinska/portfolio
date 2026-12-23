// Wiersze (usługi, pytania, oś czasu) wjeżdżają „schodkami”:
// im niżej na ekranie, tym bardziej przesunięte w prawo; przy przewijaniu dosuwają się
// w lewo na swoje miejsce. Skrypt podaje tylko postęp (--slide, 0–1), wygląd jest w styles.css.
// Kafle z liczbami (.stat) stoją w miejscu: nie przesuwają się i nie nasuwają na siebie.
{
  const root = document.documentElement;
  const rows = [...document.querySelectorAll('.service, .faq__item, .timeline li')];

  if (rows.length && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    root.classList.add('rows');
    const SETTLE = 0.28;            // wiersz stoi na miejscu, gdy jego góra jest w górnych 28% ekranu
    let queued = false;

    const update = () => {
      queued = false;
      const vh = window.innerHeight;
      const left = Math.max(0, root.scrollHeight - vh - window.scrollY);   // ile strony zostało do końca
      for (const el of rows) {
        const top = el.getBoundingClientRect().top;
        // Koniec strony: wiersz, który nie dojedzie wyżej, ma stać równo już tam, gdzie się zatrzyma.
        const end = Math.max(vh * SETTLE, top - left);
        const p = end >= vh ? 0 : Math.min(1, Math.max(0, (top - end) / (vh - end)));
        el.style.setProperty('--slide', p.toFixed(4));
      }
    };
    const queue = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };

    update();
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    window.addEventListener('load', queue);
    document.addEventListener('toggle', queue, true);       // rozwinięcie usługi lub pytania przesuwa resztę
  }
}
