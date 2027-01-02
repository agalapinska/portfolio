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

// Menu na wąskich ekranach: przycisk „Menu” w nagłówku otwiera listę stron pod nim.
const menuBtn = document.querySelector('.nav__menu');
const mnav = document.getElementById('mnav');
if (menuBtn && mnav) {
  const setMenu = (on) => {
    mnav.hidden = !on;
    menuBtn.setAttribute('aria-expanded', String(on));
    document.documentElement.classList.toggle('menu-open', on);
  };
  menuBtn.addEventListener('click', () => setMenu(mnav.hidden));
  mnav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('click', (e) => { if (!mnav.hidden && !mnav.contains(e.target) && !menuBtn.contains(e.target)) setMenu(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || mnav.hidden) return;
    setMenu(false);
    menuBtn.focus();
  });
  // po poszerzeniu okna wracają linki w nagłówku, więc lista się zamyka
  matchMedia('(min-width: 861px)').addEventListener('change', (e) => { if (e.matches) setMenu(false); });
}

// Pasek nad nawigacją: chowa się przy przewijaniu w dół, wraca przy przewijaniu w górę
// i zawsze na samej górze strony. Sam ruch (z easingiem) jest w CSS, tu tylko klasa.
const bar = document.querySelector('.announce');
// Lista języków w pasku: zamyka się po kliknięciu obok i po Escape.
const lang = document.querySelector('.lang');
if (lang) {
  document.addEventListener('click', (e) => { if (lang.open && !lang.contains(e.target)) lang.open = false; });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !lang.open) return;
    lang.open = false;
    lang.querySelector('summary').focus();
  });
}
if (bar) {
  const root = document.documentElement;
  const SLOP = 10;                    // tyle px w jedną stronę, zanim uznamy to za zmianę kierunku
  let last = Math.max(0, window.scrollY);
  let turn = last;                    // miejsce, w którym ostatnio zmienił się kierunek
  let dir = 0;
  let hidden = false;
  let queued = false;

  const set = (h) => {
    if (h === hidden) return;
    hidden = h;
    root.style.setProperty('--bar-h', bar.offsetHeight + 'px');
    root.classList.toggle('bar-hidden', h);
  };
  const update = () => {
    queued = false;
    const y = Math.max(0, window.scrollY);
    const d = Math.sign(y - last);
    if (d && d !== dir) { dir = d; turn = last; }
    last = y;
    if (y <= bar.offsetHeight || bar.contains(document.activeElement) || (lang && lang.open) || root.classList.contains('menu-open')) set(false);
    else if (y - turn > SLOP) set(true);
    else if (turn - y > SLOP) set(false);
  };
  window.addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(update); } }, { passive: true });
  bar.addEventListener('focusin', () => set(false)); // z klawiatury pasek zawsze wraca na ekran
  update();
}

// Nagrania w treści strony (data-autoplay): grają w pętli tylko wtedy, gdy są na ekranie.
// Przy systemowym „ogranicz ruch” stoją na pierwszym kadrze i dostają zwykłe przyciski odtwarzania.
{
  const clips = document.querySelectorAll('video[data-autoplay]');
  if (clips.length && window.IntersectionObserver) {
    const still = matchMedia('(prefers-reduced-motion: reduce)');
    const seen = new Set();
    const sync = (v) => {
      v.controls = still.matches;
      if (seen.has(v) && !still.matches) v.play().catch(() => {});
      else if (!still.matches || !seen.has(v)) v.pause();
    };
    const watch = new IntersectionObserver((list) => list.forEach((e) => {
      e.isIntersecting ? seen.add(e.target) : seen.delete(e.target);
      sync(e.target);
    }), { threshold: 0.25 });
    clips.forEach((v) => { sync(v); watch.observe(v); });
    still.addEventListener('change', () => clips.forEach(sync));
  }
}

// Okno przed wyjściem na GitHub: projekty i pliki leżą poza tą stroną (kreczkowska.github.io, github.com/kreczkowska),
// więc przed przejściem pokazujemy, dokąd prowadzi link. Bez JS linki działają zwyczajnie.
{
  const leave = document.getElementById('leave');
  if (leave && leave.showModal) {
    const go = leave.querySelector('[data-leave-go]');
    const url = leave.querySelector('[data-leave-url]');
    let from = null;
    document.addEventListener('click', (e) => {
      const a = e.target.closest ? e.target.closest('a[href*="kreczkowska.github.io"], a[href*="github.com/kreczkowska"]') : null;
      if (!a || a === go || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      from = a;
      go.href = a.href;
      if (a.target) go.target = a.target; else go.removeAttribute('target');
      url.textContent = a.href.replace(/^https?:\/\//, '').replace(/\/$/, '');
      leave.showModal();
    });
    go.addEventListener('click', () => leave.close());
    for (const b of leave.querySelectorAll('[data-leave-cancel]')) b.addEventListener('click', () => leave.close());
    leave.addEventListener('click', (e) => { if (e.target === leave) leave.close(); });   // klik w tło
    leave.addEventListener('close', () => { if (from) from.focus({ preventScroll: true }); });
  }
}

// Case study: gdy dolny link „Wszystkie case studies” jest na ekranie, górny pasek powrotu znika.
{
  const end = document.querySelector('.cs-back--end');
  const top = document.querySelector('.cs-back:not(.cs-back--end)');
  if (end && top && window.IntersectionObserver) {
    new IntersectionObserver(([e]) => top.classList.toggle('is-off', e.isIntersecting)).observe(end);
  }
}

// Przycisk z adresem e-mail (Kontakt): kopiuje adres do schowka i na chwilę pokazuje „Skopiowano” z ptaszkiem.
// Gdy przeglądarka odmawia dostępu do schowka, kopiuje starszym sposobem (zaznaczenie w ukrytym polu).
// Bez JS przycisk zostaje ukryty, obok jest zwykły link do poczty.
{
  const copy = async (text) => {
    try { await navigator.clipboard.writeText(text); return true; } catch (err) {}
    const field = document.createElement('textarea');
    field.value = text;
    field.setAttribute('readonly', '');
    field.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
    document.body.append(field);
    field.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (err) {}
    field.remove();
    return ok;
  };
  for (const btn of document.querySelectorAll('[data-copy]')) {
    const msg = btn.querySelector('.copy__msg');
    let back;
    btn.hidden = false;
    btn.addEventListener('click', async () => {
      if (!(await copy(btn.dataset.copy))) return;
      btn.focus({ preventScroll: true });
      if (msg) msg.textContent = btn.dataset.copied || '';     // pole ze statusem: czytnik ekranu odczyta potwierdzenie
      btn.classList.add('is-copied');
      clearTimeout(back);
      back = setTimeout(() => { btn.classList.remove('is-copied'); if (msg) msg.textContent = ''; }, 2000);
    });
  }
}
