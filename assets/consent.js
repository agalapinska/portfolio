// Baner zgody na analitykę. Hotjar (window.loadHotjar z <head>) włącza się dopiero po „Zgadzam się”;
// decyzja siedzi w localStorage, a zmienić ją można przyciskiem „Ustawienia prywatności” w stopce.
(() => {
  const KEY = 'consent-analytics';
  const read = () => { try { return localStorage.getItem(KEY); } catch (e) { return null; } };
  const write = (v) => { try { localStorage.setItem(KEY, v); } catch (e) { /* tryb prywatny: pytamy ponownie */ } };

  let bar = null;
  let opener = null;

  function build() {
    const el = document.createElement('section');
    el.className = 'consent';
    el.hidden = true;
    el.setAttribute('aria-labelledby', 'consent-title');
    el.innerHTML = `
      <h2 class="consent__title" id="consent-title">Mogę zobaczyć, jak korzystasz z&nbsp;tej strony?</h2>
      <p class="consent__text">Jeśli się zgodzisz, narzędzie Hotjar zapisze, jak poruszasz się po stronie (kliknięcia, przewijanie), i&nbsp;ustawi ciasteczka. Bez zgody nic się nie włącza. Decyzję zmienisz w&nbsp;stopce, w&nbsp;„Ustawieniach prywatności”.</p>
      <div class="consent__actions">
        <button type="button" class="btn btn--sm btn--light" data-consent="yes">Zgadzam się</button>
        <button type="button" class="btn btn--sm btn--ghost" data-consent="no">Nie zgadzam się</button>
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

  // Cofnięcie zgody: kasujemy ciasteczka Hotjara i przeładowujemy stronę, żeby skrypt przestał działać.
  function forget() {
    const host = location.hostname;
    const root = host.split('.').slice(-2).join('.');
    document.cookie.split(';').map((c) => c.split('=')[0].trim()).filter((n) => n.startsWith('_hj')).forEach((n) => {
      ['', `; domain=${host}`, `; domain=.${root}`].forEach((d) => {
        document.cookie = `${n}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${d}`;
      });
    });
  }

  function decide(v) {
    const running = !!document.querySelector('script[src*="hotjar"]');
    write(v);
    hide();
    if (v === 'yes') { if (window.loadHotjar) window.loadHotjar(); return; }
    if (running) { forget(); location.reload(); }
  }

  document.querySelectorAll('[data-consent-open]').forEach((b) => b.addEventListener('click', () => { opener = b; show(true); }));
  if (!read()) show(false);
})();
