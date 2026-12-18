// Panele pod nawigacją („Case studies”, „Eksperymenty”): otwierają się po najechaniu
// myszą albo po wejściu klawiaturą na pozycję menu. Bez JS zostają zwykłe linki.
const header = document.querySelector('.nav');
const triggers = header ? [...header.querySelectorAll('[data-mega]')] : [];

if (triggers.length) {
  const panelOf = (t) => document.getElementById(t.dataset.mega);
  let open = null;      // aktualnie otwarta pozycja menu
  let timer = 0;

  const hide = (t) => {
    const p = panelOf(t);
    t.setAttribute('aria-expanded', 'false');
    p.classList.remove('is-open');
    // Po wygaszeniu panel znika z układu, więc animacja w środku też się zatrzymuje.
    setTimeout(() => { if (!p.classList.contains('is-open')) p.hidden = true; }, 240);
  };
  const show = (t) => {
    clearTimeout(timer);
    if (open === t) return;
    if (open) hide(open);
    open = t;
    const p = panelOf(t);
    p.hidden = false;
    void p.offsetWidth;               // start przejścia od stanu ukrytego
    p.classList.add('is-open');
    t.setAttribute('aria-expanded', 'true');
  };
  const close = () => { clearTimeout(timer); if (open) { hide(open); open = null; } };
  const later = (fn, ms) => { clearTimeout(timer); timer = setTimeout(fn, ms); };
  const mouse = (e) => e.pointerType === 'mouse';

  for (const t of triggers) {
    const p = panelOf(t);
    t.addEventListener('pointerenter', (e) => mouse(e) && later(() => show(t), open ? 0 : 70));
    t.addEventListener('focus', () => show(t));
    p.addEventListener('pointerenter', (e) => mouse(e) && clearTimeout(timer));
  }
  // Inne pozycje menu zamykają panel po chwili, żeby ruch na ukos do panelu go nie gasił.
  for (const a of header.querySelectorAll('.nav__links > a:not([data-mega]), .logo, .nav__actions a')) {
    a.addEventListener('pointerenter', (e) => mouse(e) && later(close, 180));
    a.addEventListener('focus', close);
  }
  header.addEventListener('pointerleave', (e) => mouse(e) && later(close, 160));
  header.addEventListener('pointerenter', (e) => mouse(e) && open && clearTimeout(timer));
  header.addEventListener('focusout', (e) => { if (!header.contains(e.relatedTarget)) later(close, 0); });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !open) return;
    const t = open;
    close();
    if (header.contains(document.activeElement)) t.focus({ preventScroll: true });
  });
}
