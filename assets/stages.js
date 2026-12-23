// Ilustracje etapów w case study: rusza się jedna naraz, następna zaczyna, gdy poprzednia skończy.
// Kolejka działa tylko wtedy, gdy sekcja jest na ekranie, i pomija ilustracje poza widokiem (na telefonie stoją jedna pod drugą).
// Ruch opisuje CSS: .is-reset cofa ilustrację do stanu wyjściowego, .is-on rozgrywa ruch; czasy w data-reset i data-dur (ms).
document.querySelectorAll('[data-stages]').forEach((box) => {
  const items = [...box.querySelectorAll('.cs-stage')];
  if (!items.length || !window.IntersectionObserver || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let i = 0, timer = null, live = false;
  const wait = (ms, fn) => { timer = setTimeout(fn, ms); };
  const seen = (el) => {
    const r = el.getBoundingClientRect();
    return r.bottom > innerHeight * 0.25 && r.top < innerHeight * 0.75;
  };
  const next = () => { i = (i + 1) % items.length; };
  const play = () => {
    // szuka najbliższej ilustracji w widoku; gdy żadnej nie ma, sprawdza ponownie za chwilę
    let tries = items.length;
    while (tries-- && !seen(items[i])) next();
    if (tries < 0) return wait(400, play);
    const el = items[i];
    el.classList.add('is-reset');
    wait(+el.dataset.reset || 600, () => {
      el.classList.replace('is-reset', 'is-on');
      wait(+el.dataset.dur || 3600, () => {
        el.classList.remove('is-on');
        next();
        wait(350, play);
      });
    });
  };
  const stop = () => {
    clearTimeout(timer);
    items.forEach((el) => el.classList.remove('is-reset', 'is-on'));
  };
  new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting === live) return;
    live = entry.isIntersecting;
    if (live) { i = 0; play(); } else stop();
  }, { threshold: 0.15 }).observe(box);
});

// Animacje w pętli (np. plansza marki) grają tylko wtedy, gdy są na ekranie: [data-play] dostaje klasę is-on.
if (window.IntersectionObserver) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => entry.target.classList.toggle('is-on', entry.isIntersecting));
  }, { threshold: 0.2 });
  document.querySelectorAll('[data-play]').forEach((el) => io.observe(el));
}
