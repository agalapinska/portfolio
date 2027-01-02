// Baner zgody na analitykę. Hotjar i PostHog (window.loadHotjar, window.loadPosthog z <head>) włączają się dopiero po „Zgadzam się”;
// decyzja siedzi w localStorage, a zmienić ją można przyciskiem „Ustawienia prywatności” w stopce.
(() => {
  const KEY = 'consent-analytics';
  const read = () => { try { return localStorage.getItem(KEY); } catch (e) { return null; } };
  const write = (v) => { try { localStorage.setItem(KEY, v); } catch (e) { /* tryb prywatny: pytamy ponownie */ } };

  // Teksty w języku strony (wersja angielska leży w katalogu /en/).
  const T = document.documentElement.lang === 'en' ? {
    title: 'May I see how you use this site?',
    text: 'If you agree, Hotjar and PostHog will record how you move around the site (pages visited, clicks, scrolling) and set cookies. Nothing is switched on without your consent. You can change your decision in the footer, under “Privacy settings”.',
    yes: 'I agree',
    no: 'I don’t agree',
  } : {
    title: 'Mogę zobaczyć, jak korzystasz z&nbsp;tej strony?',
    text: 'Jeśli się zgodzisz, narzędzia Hotjar i&nbsp;PostHog zapiszą, jak poruszasz się po stronie (odwiedzone podstrony, kliknięcia, przewijanie), i&nbsp;ustawią ciasteczka. Bez zgody nic się nie włącza. Decyzję zmienisz w&nbsp;stopce, w&nbsp;„Ustawieniach prywatności”.',
    yes: 'Zgadzam się',
    no: 'Nie zgadzam się',
  };

  let bar = null;
  let opener = null;

  // Krótkie słowa (a, i, w, z, do, na…) nie zostają na końcu wiersza: po nich twarda spacja, jak w buildzie stron.
  const glue = (t) => { for (let i = 0; i < 2; i++) t = t.replace(/(^|[^\p{L}\p{N}&’'-])([\p{L}\p{N}]{1,2}) +(?=\S)/gu, '$1$2\u00a0'); return t; };

  function build() {
    const el = document.createElement('section');
    el.className = 'consent';
    el.hidden = true;
    el.setAttribute('aria-labelledby', 'consent-title');
    el.innerHTML = `
      <h2 class="consent__title" id="consent-title">${glue(T.title)}</h2>
      <p class="consent__text">${glue(T.text)}</p>
      <div class="consent__actions">
        <button type="button" class="btn btn--sm btn--light" data-consent="yes">${T.yes}</button>
        <button type="button" class="btn btn--sm btn--ghost" data-consent="no">${T.no}</button>
      </div>`;
    el.querySelectorAll('[data-consent]').forEach((b) => b.addEventListener('click', () => decide(b.dataset.consent)));
    el.addEventListener('keydown', (e) => { if (e.key === 'Escape' && read()) hide(); });
    document.body.prepend(el);
    return el;
  }

  function show(focus) {
    bar = bar || build();
    bar.hidden = false;
    requestAnimationFrame(() => bar.classList.add('is-on'));
    if (focus) bar.querySelector('[data-consent]').focus();
  }

  function hide() {
    if (!bar) return;
    bar.classList.remove('is-on');
    bar.hidden = true;
    if (opener) { opener.focus(); opener = null; }
  }

  // Cofnięcie zgody: kasujemy ciasteczka i dane Hotjara oraz PostHoga i przeładowujemy stronę, żeby skrypty przestały działać.
  function forget() {
    const host = location.hostname;
    const root = host.split('.').slice(-2).join('.');
    document.cookie.split(';').map((c) => c.split('=')[0].trim()).filter((n) => /^(_hj|ph_|__ph_)/.test(n)).forEach((n) => {
      ['', `; domain=${host}`, `; domain=.${root}`].forEach((d) => {
        document.cookie = `${n}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${d}`;
      });
    });
    [localStorage, sessionStorage].forEach((store) => {
      try { Object.keys(store).filter((k) => /^(ph_|__ph_)/.test(k)).forEach((k) => store.removeItem(k)); } catch (e) { /* brak dostępu */ }
    });
  }

  function decide(v) {
    const running = !!(document.querySelector('script[src*="hotjar"]') || window.posthog);
    write(v);
    hide();
    if (v === 'yes') { ['loadHotjar', 'loadPosthog'].forEach((f) => { if (window[f]) window[f](); }); return; }
    if (running) { forget(); location.reload(); }
  }

  document.querySelectorAll('[data-consent-open]').forEach((b) => b.addEventListener('click', () => { opener = b; show(true); }));
  if (!read()) show(false);
})();
