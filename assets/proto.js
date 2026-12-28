// Prototypy w case study: przycisk [data-proto] otwiera okno z nagraniem (siatka ekranów),
// a po nim podgląd, w którym ekrany działają: pola przyjmują tekst, klawiatury ekranowe piszą, koszyk się liczy.
// Ekran to obraz z projektu w Figmie; na nim leży warstwa żywych kontrolek w wymiarach projektu (px z Figmy), skalowana do ekranu.
// Ekran: n = nazwa, s = numer kroku z listy (−1 = poza listą), v = pętla animacji (1) albo animacja jednorazowa (2),
// h = klikalne pola [lewo %, góra %, szerokość %, wysokość %, ekran docelowy], a = [ekran docelowy, po ilu sekundach] albo funkcja stanu,
// pop = [x, y, szerokość, wysokość] okna dialogowego na ekranie, under = ekran widoczny pod przyciemnieniem.
// Karta z samym nagraniem: przycisk [data-video] zamienia się w odtwarzacz w tym samym miejscu.
document.querySelectorAll('[data-video]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const img = btn.querySelector('img');
    const v = document.createElement('video');
    v.className = 'cs-img cs-product__video';
    v.src = btn.dataset.video;
    v.poster = img.currentSrc || img.src;
    v.width = img.width; v.height = img.height;
    v.controls = true; v.loop = true; v.muted = true; v.playsInline = true; v.autoplay = true;
    v.setAttribute('aria-label', btn.dataset.label || (document.documentElement.lang === 'en' ? 'Recording' : 'Nagranie'));
    btn.replaceWith(v);
    const playing = v.play();
    if (playing) playing.catch(() => {});
    v.focus({ preventScroll: true });
  });
});

(() => {
  // Katalog z plikami prototypów liczony od adresu tego skryptu: działa też na stronach w /en/.
  const ASSETS = new URL('.', document.currentScript.src).href;
  // Na stronach angielskich (/en/) okno prototypu mówi po angielsku. Same ekrany produktu zostają polskie, bo taki jest produkt.
  const EN = document.documentElement.lang === 'en';
  const DICT = {
    'Sportdata · Kiosk biletowy': 'Sportdata · Ticket kiosk', 'Kiosk biletowy': 'Ticket kiosk', 'Kup bilet w kiosku': 'Buy a ticket at the kiosk',
    'Prototyp działa jak kiosk: dodaj bilety, wpisz kod rabatowy i NIP klawiaturą z ekranu albo własną, zapłać kartą. Produkt powstał m.in. dla ToBilet i Expo Kielce.': 'The prototype works like the kiosk: add tickets, type a discount code and a tax number (NIP) on the on-screen keyboard or your own, pay by card. The product was built for ToBilet and Expo Kielce, among others. The kiosk screens are in Polish.',
    'Wygaszacz i wybór języka': 'Screensaver and language choice', 'Wydarzenia i bilety': 'Events and tickets', 'Koszyk z kodem rabatowym': 'Basket with a discount code', 'NIP i płatność kartą': 'Tax number and card payment', 'Wydruk, sukces i pożegnanie': 'Printout, success and goodbye',
    'Tryb dostępności · interfejs niżej o 30%': 'Accessibility mode · interface 30% lower',
    'W kioskach samoobsługowych trzeba uwzględnić wysokość: osoby poruszające się na wózku i bardzo niskie muszą dosięgnąć wszystkich funkcji.': 'Self-service kiosks have to account for height: wheelchair users and very short people must be able to reach every function.',
    'Sportdata · Aplikacja Smartphoto': 'Sportdata · Smartphoto app', 'Aplikacja Smartphoto': 'Smartphoto app', 'Sprawdź bilet w aplikacji': 'Check a ticket in the app',
    'Prototyp działa jak aplikacja: aparat skanuje bilet, numer wpiszesz ręcznie, a zapisane ustawienia zmieniają skanowanie. Numer biletu z kadru: 0042 7781 9035 1126.': 'The prototype works like the app: the camera scans a ticket, you can type the number by hand, and saved settings change how scanning works. Ticket number in the frame: 0042 7781 9035 1126. The app screens are in Polish.',
    'Skanowanie i wynik kontroli': 'Scanning and the check result', 'Ręczne wpisanie numeru biletu': 'Typing a ticket number by hand', 'Tryb offline i lista logów': 'Offline mode and the log list', 'Ustawienia skanera i aplikacji': 'Scanner and app settings',
    // nazwy ekranów
    'Bilet niepoprawny': 'Invalid ticket', 'Bilet poprawny': 'Valid ticket', 'Bilety': 'Tickets', 'Forma płatności': 'Payment method', 'Hasło do ustawień': 'Settings password', 'Kierunek skanowania': 'Scanning direction', 'Kod rabatowy': 'Discount code', 'Koszyk z rabatem': 'Basket with a discount', 'Koszyk': 'Basket', 'Lista logów': 'Log list', 'NIP do faktury': 'Tax number for the invoice', 'NIP dodany': 'Tax number added', 'O aplikacji': 'About the app', 'Opcje zaawansowane': 'Advanced options', 'Pożegnanie': 'Goodbye', 'Płatność kartą': 'Card payment', 'Ręczne wpisanie biletu': 'Typing a ticket by hand', 'Skanowanie': 'Scanning', 'Sukces': 'Success', 'Szczegóły biletu': 'Ticket details', 'Transakcja anulowana': 'Transaction cancelled', 'Tryb offline': 'Offline mode', 'Ustawienia aplikacji': 'App settings', 'Ustawienia skanera': 'Scanner settings', 'Ustawienia trybu skanowania': 'Scanning mode settings', 'Ustawienia': 'Settings', 'Wybór języka': 'Language choice', 'Wydarzenia': 'Events', 'Wydruk potwierdzenia': 'Printing the confirmation', 'Wygaszacz': 'Screensaver', 'Zmiana hasła': 'Password change',
    // komunikaty pod ekranem
    'Koszyk jest pusty': 'The basket is empty', 'Tryb dostępności: interfejs niżej o 30%': 'Accessibility mode: interface 30% lower', 'Tryb dostępności wyłączony': 'Accessibility mode off', 'Najpierw dodaj bilet przyciskiem +': 'Add a ticket with the + button first', 'Wpisz kod rabatowy': 'Type a discount code', 'NIP ma 10 cyfr': 'A NIP tax number has 10 digits', 'Zapisano zmiany': 'Changes saved', 'Wpisz numer biletu': 'Type a ticket number', 'Bilet dodany do bazy offline': 'Ticket added to the offline database', 'Log wyczyszczony': 'Log cleared', 'Baza wyczyszczona': 'Database cleared', 'Wpisz hasło': 'Type the password', 'Hasło nie pasuje': 'The password does not match', 'Wpisz nowe hasło': 'Type a new password', 'Hasła się różnią': 'The passwords differ', 'Hasło zmienione': 'Password changed',
    // okno prototypu
    'Pomiń nagranie': 'Skip the recording', 'Zamknij': 'Close', 'Nagranie: siatka ekranów produktu. Kliknij, żeby przejść do prototypu.': 'Recording: a grid of the product’s screens. Click to go to the prototype.', 'Pokaż, gdzie kliknąć': 'Show me where to click', 'Zacznij od początku': 'Start over', 'Odtwórz nagranie jeszcze raz': 'Play the recording again', 'W prototypie': 'In the prototype', 'Prototyp': 'Prototype', 'Kliknij ekran, żeby zacząć': 'Click the screen to start', 'Ekran': 'Screen', 'Przejdź do ekranu': 'Go to screen',
  };
  const L = (s) => (EN && DICT[s]) || s;
  const triggers = document.querySelectorAll('[data-proto]');
  if (!triggers.length || !window.HTMLDialogElement) return;

  // ---------- pomocnicze ----------
  const mk = (parent, tag, cls, css, props) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (css) e.style.cssText = css;
    if (props) Object.assign(e, props);
    parent.append(e);
    return e;
  };
  const box = (x, y, w, h) => `left:${x}px;top:${y}px;width:${w}px;height:${h}px;`;
  const f = (weight, size, line) => `font-weight:${weight};font-size:${size}px;line-height:${line}px;`;
  const svg = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  const ICON = {
    minus: svg('M5 11h14v2H5z'),
    plus: svg('M11 5h2v6h6v2h-6v6h-2v-6H5v-2h6z'),
    trash: svg('M16 9v10H8V9h8m-1.5-6h-5l-1 1H5v2h14V4h-3.5l-1-1zM18 7H6v12c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7z'),
    back: svg('M22 3H7c-.69 0-1.23.35-1.59.88L0 12l5.41 8.11c.36.53.9.89 1.59.89h15c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H7.07L2.4 12l4.66-7H22v14zm-11.59-2L14 13.41 17.59 17 19 15.59 15.41 12 19 8.41 17.59 7 14 10.59 10.41 7 9 8.41 12.59 12 9 15.59z'),
  };
  const zl = (n) => n.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' zł';
  const digits = (v) => v.replace(/\D/g, '');
  const TOUCH = !matchMedia('(hover: hover)').matches;
  // kwota mieści się w swoim miejscu: za długa dostaje mniejszy stopień pisma
  const fit = (e, inner, max) => {
    if (!e.dataset.fs) e.dataset.fs = parseFloat(getComputedStyle(e).fontSize);
    e.style.fontSize = e.dataset.fs + 'px';
    const w = inner.offsetWidth;
    if (w > max) e.style.fontSize = (e.dataset.fs * max / w).toFixed(1) + 'px';
  };

  // ---------- kiosk: koszyk, klawiatury, pola ----------
  const K_EVENT = 'Koncert muzyki klasycznej';
  const kName = (i) => (i === 2 ? 'Tekst dłuższy do demonstracji działania koncepcji gridu' : 'Bilet dwudniowy i strefą VIP');
  const kSum = (st) => st.qty.reduce((a, q) => a + q, 0) * 200;
  const kPay = (st) => Math.max(0, kSum(st) - (st.code ? 10 : 0));
  // tło pod listą biletów: te same odcienie co w projekcie (cień pod nagłówkiem, na ekranie z klawiaturą także nad panelem)
  const K_BG = 'linear-gradient(#f6f6f6 0, #f8f8f8 28px, #fafafa 88px, #fcfbfc 148px, #fcfbfc 268px';
  const K_GRAD = { D: K_BG + ')', K: K_BG + ', #f9f9f9 298px, #f7f7f7 328px, #f3f3f3 358px, #ebebeb 366px)' };
  const K_SUM = f(700, 36, 54) + 'text-align:right;background:#fefefe;';

  function kTotal(ui, max) {
    ui.txt(132, 1052, max ? 130 : 240, 58, f(700, 32, 58) + 'padding-left:5px;background:#fefefe;', (st) => (kSum(st) ? zl(kSum(st)) : null), max);
  }

  function kCart(ui, bottom, grad) {
    const st = ui.st;
    mk(ui.root, 'div', 'lv', box(20, 122, 680, 366) + 'background:' + grad);
    const list = mk(ui.root, 'div', 'lv kc', box(20, 122, 680, bottom - 122));
    let sig = null;
    ui.sync(() => {
      const ids = st.qty.map((q, i) => (q ? i : -1)).filter((i) => i >= 0);
      if (ids.join() !== sig) {
        sig = ids.join();
        list.replaceChildren();
        if (!ids.length) mk(list, 'p', 'kc__empty', '', { textContent: 'Koszyk jest pusty' });
        ids.forEach((i) => {
          const r = mk(list, 'div', 'kr');
          r.dataset.i = i;
          const act = (cls, html, label, fn) => {
            const b = mk(r, 'button', cls + ' lv-hot', '', { type: 'button', innerHTML: html });
            b.setAttribute('aria-label', label + ': ' + kName(i));
            b.addEventListener('click', () => { fn(); ui.refresh(); });
          };
          act('kr__del', ICON.trash + '<span>Usuń</span>', 'Usuń z koszyka', () => {
            st.qty[i] = 0;
            if (!kSum(st) && st.code) { st.code = ''; ui.go('D'); } // pusty koszyk nie trzyma rabatu
          });
          mk(r, 'p', 'kr__t', '', { textContent: K_EVENT });
          mk(r, 'p', 'kr__s', '', { textContent: kName(i) });
          act('kr__st kr__st--m', ICON.minus, 'Jeden bilet mniej', () => { st.qty[i] = Math.max(1, st.qty[i] - 1); });
          mk(r, 'span', 'kr__q');
          act('kr__st kr__st--p', ICON.plus, 'Jeden bilet więcej', () => { st.qty[i] = Math.min(9, st.qty[i] + 1); });
          mk(mk(r, 'span', 'kr__p'), 'span');
        });
      }
      list.querySelectorAll('.kr').forEach((r) => {
        const q = st.qty[+r.dataset.i];
        r.querySelector('.kr__q').textContent = q;
        const p = r.querySelector('.kr__p');
        p.firstChild.textContent = zl(q * 200);
        fit(p, p.firstChild, 138);
      });
    });
  }

  function kPayBtn(ui) {
    const st = ui.st;
    ui.btn(60, 1044, 600, 74, 'Przejdź do płatności', () => (kSum(st) ? ui.go(st.nip ? 'N2' : 'P') : ui.nope('Koszyk jest pusty')));
  }

  // pole kiosku: pisze się w nim klawiaturą z ekranu albo własną; na telefonie klawiatura systemowa wysuwa się dopiero po dotknięciu pola
  function kField(ui, x, y, w, h, label, key, max, enter) {
    const st = ui.st;
    return ui.field(x, y, w, h, {
      cls: 'kf', label, mode: TOUCH ? (max === 10 ? 'numeric' : 'text') : 'none', max, enter,
      get: () => st[key], set: (v) => { st[key] = v; },
      clean: (v) => v.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, max),
    });
  }

  // klawiatura ekranowa w dwóch układach, przełączana przyciskiem nad klawiszami
  function kKeys(ui, x, y, w, h, key, input) {
    const st = ui.st;
    const panel = mk(ui.root, 'div', 'lv kb', box(x, y, w, h));
    const type = (ch) => {
      input.value = ch === null ? input.value.slice(0, -1) : input.value + ch;
      input.dispatchEvent(new Event('input'));
      if (!TOUCH) input.focus({ preventScroll: true });
    };
    const cap = (kx, ky, kw, kh, html, label, cls, fn) => {
      const b = mk(panel, 'button', 'lv-hot' + (cls ? ' ' + cls : ''), box(kx, ky, kw, kh), { type: 'button', innerHTML: html });
      b.setAttribute('aria-label', label);
      b.addEventListener('pointerdown', (e) => e.preventDefault()); // kursor zostaje w polu
      b.addEventListener('click', () => { fn(); ui.refresh(); });
    };
    let mode = null;
    ui.sync(() => {
      if (st.kb[key] === mode) return;
      mode = st.kb[key];
      panel.replaceChildren();
      const abc = mode === 'abc';
      const top = Math.round((h - (abc ? 323 : 325)) / 2);
      const swap = abc ? 'Zmień na klawiaturę cyfrową' : 'Zmień na pełną klawiaturę';
      cap(abc ? 24 : 106, top, abc ? 552 : 388, 60, swap, swap, 'kb__sw', () => { st.kb[key] = abc ? '123' : 'abc'; });
      if (abc) {
        [['qwertyuiop', 48, 56], ['asdfghjkl', 53, 62.4], ['zxcvbnm', 51, 60]].forEach(([row, kw, pitch], r) => {
          [...row].forEach((ch, i) => cap(24 + i * pitch, top + 80 + r * 87, kw, 69, ch, 'Litera ' + ch.toUpperCase(), '', () => type(ch)));
        });
        cap(444, top + 254, 132, 69, ICON.back, 'Usuń znak', 'kb__bs', () => type(null));
      } else {
        [...'1234567890'].forEach((ch, i) => {
          const col = ch === '0' ? 1 : i % 3, row = ch === '0' ? 3 : Math.floor(i / 3);
          cap(106 + col * 134.5, top + 80 + row * 65.3, 119, 49, ch, 'Cyfra ' + ch, 'kb__n', () => type(ch));
        });
        cap(375, top + 80 + 3 * 65.3, 119, 49, ICON.back, 'Usuń znak', 'kb__n kb__bs', () => type(null));
      }
    });
  }

  // Tryb dostępności: przycisk „Dostępność” (na tych ekranach) obniża interfejs o 30% wysokości ekranu,
  // żeby dało się go dosięgnąć z wózka albo przy niskim wzroście. Tryb trzyma się do końca zakupu.
  const K_A11Y = new Set(['A', 'L', 'B', 'C', 'D', 'D2', 'X']);
  function kA11y(id, ui) {
    if (!K_A11Y.has(id)) return;
    const st = ui.st;
    const b = ui.btn(370, 1149, 290, 60, 'Tryb dostępności: interfejs niżej o 30% ekranu', () => {
      st.low = !st.low;
      ui.lower();
      ui.say(st.low ? 'Tryb dostępności: interfejs niżej o 30%' : 'Tryb dostępności wyłączony');
    });
    ui.sync(() => b.setAttribute('aria-pressed', !!st.low));
  }
  // Jak ekran ustępuje miejsca: b = [koniec nagłówka, początek dolnego panelu]. Nagłówek zjeżdża, lista między nimi
  // się skraca (scroll: przewija się, liczba to pozycja startowa), dolny panel zostaje. crop: grafika przycięta od góry,
  // fit: ilustracja [od, do] pomniejszona do skróconego pola.
  const K_LOW = {
    A: { crop: 400 },
    L: { b: [100, 1072] },
    B: { b: [278, 984], scroll: 50 },
    C: { b: [94, 984], scroll: 240 },
    D: { b: [100, 790] },
    D2: { b: [100, 650] },
    K: { b: [100, 491] },
    X: { b: [0, 740], fit: [240, 700] },
  };

  const KIOSK_LIVE = {
    B(ui) {
      const st = ui.st;
      [[50, 152, 122, 'Wszystkie'], [180, 152, 120, 'Rolnictwo'], [308, 152, 227, 'Wydarzenia branżowe'], [543, 152, 122, 'Muzyczne'], [50, 206, 112, 'Wystawy'], [170, 206, 115, 'Przemysł']].forEach(([x, y, w, name], i) => {
        const b = ui.btn(x, y, w, 46, 'Kategoria: ' + name, () => { st.cat = i; }, 'kchip');
        b.textContent = name;
        ui.sync(() => b.setAttribute('aria-pressed', st.cat === i));
      });
      kTotal(ui);
    },
    C(ui) {
      const st = ui.st;
      for (let i = 0; i < 6; i++) {
        const x = 36 + (i % 3) * 216, y = i < 3 ? 668 : 898;
        ui.btn(x, y, 56, 56, 'Jeden bilet mniej: ' + kName(i), () => { st.qty[i] = Math.max(0, st.qty[i] - 1); }, 'lv-round');
        ui.btn(x + 124, y, 56, 56, 'Jeden bilet więcej: ' + kName(i), () => { st.qty[i] = Math.min(9, st.qty[i] + 1); }, 'lv-round');
        ui.txt(x + 58, y + 10, 64, 36, f(400, 24, 36) + 'text-align:center;background:#fefefe;', () => (st.qty[i] ? String(st.qty[i]) : null));
      }
      kTotal(ui, 116);
      ui.btn(266, 1044, 394, 74, 'Przejdź dalej', () => (kSum(st) ? ui.go('D') : ui.nope('Najpierw dodaj bilet przyciskiem +')));
    },
    D(ui) {
      const st = ui.st;
      kCart(ui, 790, K_GRAD.D);
      const code = () => (kSum(st) ? ui.go('K') : ui.nope('Koszyk jest pusty'));
      ui.btn(60, 836, 360, 56, 'Wpisz kod rabatowy', code);
      ui.btn(440, 836, 220, 56, 'Wprowadź kod', code);
      ui.txt(380, 950, 280, 54, K_SUM, () => zl(kPay(st)));
      kPayBtn(ui);
    },
    D2(ui) {
      const st = ui.st;
      kCart(ui, 625, K_GRAD.D);
      ui.txt(64, 732, 306, 48, f(500, 24, 48) + 'padding-left:12px;color:#005d2b;background:#f3fcf4;', () => st.code);
      ui.btn(60, 728, 360, 56, 'Zmień kod rabatowy', () => ui.go('K'));
      ui.txt(420, 842, 240, 42, f(500, 28, 42) + 'text-align:right;background:#fefefe;', () => zl(kSum(st)));
      ui.txt(380, 884, 280, 54, K_SUM, () => zl(kPay(st)));
      kPayBtn(ui);
    },
    K(ui) {
      const st = ui.st;
      kCart(ui, 488, K_GRAD.K);
      const ok = () => {
        if (!st.codeDraft) return ui.nope('Wpisz kod rabatowy', input);
        st.code = st.codeDraft;
        ui.go('D2');
      };
      const input = kField(ui, 62, 585, 596, 52, 'Kod rabatowy', 'codeDraft', 12, ok);
      kKeys(ui, 60, 695, 600, 411, 'K', input);
      ui.btn(60, 1130, 290, 60, 'Anuluj', () => ui.go('D'));
      ui.btn(370, 1130, 290, 60, 'Zatwierdź', ok);
    },
    P(ui) {
      ui.txt(380, 626, 280, 54, K_SUM, (st) => zl(kPay(st)));
    },
    N(ui) {
      const st = ui.st;
      ui.txt(372, 380, 280, 54, K_SUM, () => zl(kPay(st)));
      const ok = () => {
        if (!/^\d{10}$/.test(st.nipDraft)) return ui.nope('NIP ma 10 cyfr', input);
        st.nip = st.nipDraft;
        ui.go('N2');
      };
      const input = kField(ui, 70, 544, 574, 52, 'Numer NIP', 'nipDraft', 10, ok);
      kKeys(ui, 60, 646, 600, 373, 'N', input);
      ui.btn(60, 1051, 290, 60, 'Anuluj', () => ui.go(st.nip ? 'N2' : 'P'));
      ui.btn(370, 1051, 290, 60, 'Zatwierdź', ok);
    },
    N2(ui) {
      ui.txt(332, 583, 280, 54, K_SUM, (st) => zl(kPay(st)));
    },
  };

  // ---------- Smartphoto: pola, przełączniki, wybór ----------
  const TICKET = '0042778190351126'; // numer z biletu w kadrze aparatu
  const MODES = ['wejście', 'wyjście', 'info'];
  const A_NAV = new Set(['scan', 'dir', 'menu', 'insert', 'details', 'offline', 'logs', 'pass', 'settings', 'scanset', 'scanner', 'appset', 'about']);
  const A_CFG = { showDetails: false, mode: 0, reader: 0, continuous: false, secs: '', bid: '', blogin: '', bpass: '', burl: '', bint: '', auth: false, block: false, nfc: false, timeout: '', ssid: '', appMode: 0, ssl: false, wifi: false, dirInView: false, offline: false, checkDir: false };
  const aSecs = (st) => { const n = parseInt(st.cfg.secs, 10); return n >= 1 ? Math.min(n, 9) : 1.4; };
  // ustawienia z przyciskiem „Zapisz zmiany” trafiają najpierw do kopii roboczej (st.d); bez zapisu przepadają
  const aSw = (ui, x, y, label, key, now) => {
    const of = () => (now ? ui.st.cfg : ui.st.d);
    const b = ui.btn(x - 8, y - 8, 64, 40, label, () => { of()[key] = !of()[key]; }, 'asw');
    b.setAttribute('role', 'switch');
    mk(b, 'span');
    ui.sync(() => b.setAttribute('aria-checked', !!of()[key]));
  };
  const aRadio = (ui, label, rows, key) => rows.forEach(([y, name], i) => {
    const b = ui.btn(16, y - 14, 380, 48, label + ': ' + name, () => { ui.st.d[key] = i; }, 'ard');
    b.setAttribute('role', 'radio');
    mk(b, 'span');
    ui.sync(() => b.setAttribute('aria-checked', ui.st.d[key] === i));
  });
  const aIn = (ui, y, label, ph, of, key, o) => ui.field(28, y + 9, 356, 26, Object.assign({ cls: 'af', label, ph, get: () => of()[key], set: (v) => { of()[key] = v; } }, o));
  const aSave = (ui, y, to, check) => ui.btn(16, y, 380, 56, 'Zapisz zmiany', () => {
    const st = ui.st;
    if (check && !check()) return;
    const before = st.cfg;
    st.cfg = Object.assign({}, st.d);
    ui.go(typeof to === 'function' ? to(st, before) : to);
    ui.say('Zapisano zmiany');
  });
  function aMode(ui) {
    const on = ui.st.cfg.mode !== 0;
    ui.txt(14, 186, 174, 26, f(500, 14, 26) + 'padding-left:3px;letter-spacing:.1px;background:#2a2a2a;', (st) => (st.cfg.mode ? 'tryb skanowania: ' + MODES[st.cfg.mode] : null));
    // film i obraz różnią się o ton, więc pod zmienioną etykietą górny pasek pochodzi z obrazu, a film zaczyna się pod paskiem
    if (on && ui.clip) {
      ui.clip.style.clipPath = 'inset(25.06% 0 0 0)';
      ui.img.style.visibility = '';
    }
  }
  function aNav(ui, camera, shot) {
    const st = ui.st;
    const glow = camera ? mk(ui.root, 'div', 'lv aglow', box(0, 224, 412, 564)) : null;
    // aktywna latarka: pomarańczowa pastylka jak przy „Skanuj”, a na niej ikona wycięta z obrazu ekranu
    const pill = mk(ui.root, 'div', 'lv aflash', box(38.7, 800, 60, 31.3));
    mk(pill, 'i', '', box(17.3, 1, 26, 29) + `background:url(${shot}) -56px -801px / 412px 892px no-repeat;`);
    const b = ui.btn(0, 788, 137, 80, 'Latarka', () => { st.flash = !st.flash; });
    ui.sync(() => {
      b.setAttribute('aria-pressed', st.flash);
      pill.hidden = !st.flash;
      if (glow) glow.hidden = !st.flash;
    });
  }

  const APP_LIVE = {
    dir(ui) {
      const st = ui.st;
      ui.btn(17, 664, 174, 84, 'Wyjście', () => { st.cfg.mode = 1; ui.go('ok'); });
      ui.btn(221, 664, 174, 84, 'Wejście', () => { st.cfg.mode = 0; ui.go('ok'); });
    },
    insert(ui) {
      const st = ui.st;
      const check = () => {
        if (!st.num.trim()) return ui.nope('Wpisz numer biletu', input);
        if (st.addOffline) {
          st.base += 1; st.num = '';
          ui.go('offline');
          return ui.say('Bilet dodany do bazy offline');
        }
        ui.go(digits(st.num) === TICKET ? 'ok' : 'no');
      };
      const input = ui.field(18, 170, 376, 48, { cls: 'af af--box af--dim', label: 'Numer biletu', ph: 'Wprowadź numer biletu', mode: 'numeric', max: 24, get: () => st.num, set: (v) => { st.num = v; }, enter: check });
      ui.btn(16, 640, 380, 56, 'Wprowadź bilet', check);
      ui.btn(16, 712, 380, 56, 'Pokaż szczegóły', () => (st.num.trim() ? ui.go('details') : ui.nope('Wpisz numer biletu', input)));
    },
    details(ui) {
      const st = ui.st;
      const known = () => digits(st.num) === TICKET;
      const row = (y, fn) => ui.txt(150, y, 230, 24, f(400, 16, 24) + 'text-align:right;letter-spacing:.15px;', () => (st.num.trim() ? fn() : null));
      row(152, () => st.num.trim());
      row(224, () => (known() ? '7' : '—'));
      row(280, () => (known() ? '12' : '—'));
      row(336, () => (known() ? 'Sektor B' : '—'));
    },
    offline(ui) {
      const st = ui.st;
      ui.txt(28, 146, 356, 28, f(500, 18, 28) + 'padding-left:4px;letter-spacing:.5px;background:#2a2a2a;', () => 'Ilość biletów w bazie: ' + st.base);
      aSw(ui, 332, 220, 'Tryb offline', 'offline', true);
      aSw(ui, 332, 276, 'Sprawdzaj kierunek skanowania', 'checkDir', true);
      ui.btn(16, 389, 380, 56, 'Wyczyść log', () => { st.logs = 0; ui.say('Log wyczyszczony'); });
      ui.btn(16, 446, 380, 56, 'Wyczyść bazę log', () => { st.base = 0; ui.say('Baza wyczyszczona'); });
      ui.btn(16, 702, 380, 56, 'Dodaj bilet offline', () => { st.addOffline = true; st.num = ''; ui.go('insert'); });
    },
    logs(ui) {
      const st = ui.st;
      const cover = mk(ui.root, 'div', 'lv', box(0, 124, 412, 660) + 'background:#161616;');
      const list = mk(ui.root, 'div', 'lv alog', box(16, 136, 380, 0));
      let n = -1;
      ui.sync(() => {
        cover.hidden = list.hidden = st.logs === 8; // osiem wpisów jest już na obrazie ekranu
        if (st.logs === n) return;
        n = st.logs;
        list.replaceChildren();
        for (let i = 1; i <= n; i++) mk(list, 'p', '', '', { textContent: 'log ' + String(i).padStart(2, '0') });
      });
    },
    pass(ui) {
      const st = ui.st;
      const enter = () => {
        if (!st.try) return ui.nope('Wpisz hasło', input);
        if (st.pwd && st.try !== st.pwd) return ui.nope('Hasło nie pasuje', input);
        ui.go('settings');
      };
      const input = ui.field(18, 170, 376, 48, { cls: 'af af--box lv-pw', label: 'Hasło do ustawień', ph: 'Wprowadź hasło', get: () => st.try, set: (v) => { st.try = v; }, enter });
      ui.btn(16, 250, 380, 56, 'Kontynuuj', enter);
    },
    scanset(ui) {
      aSw(ui, 332, 152, 'Pokaż szczegóły biletu', 'showDetails');
      aRadio(ui, 'Kierunek skanowania', [[274, 'Wejście'], [322, 'Wyjście'], [370, 'Info']], 'mode');
      aSave(ui, 640, 'settings');
    },
    scanner(ui) {
      const st = ui.st;
      mk(ui.root, 'div', 'lv', box(200, 148, 192, 48) + 'background:#2a2a2a;');
      const pill = mk(ui.root, 'div', 'lv aseg');
      [[206, 88, 'Kamera'], [310, 70, 'Laser']].forEach(([x, w, name], i) => {
        const b = ui.btn(x, 152, w, 40, 'Czytnik: ' + name, () => { st.d.reader = i; }, 'aseg__b');
        b.textContent = name;
        b.setAttribute('role', 'radio');
        ui.sync(() => {
          b.setAttribute('aria-checked', st.d.reader === i);
          if (st.d.reader === i) pill.style.cssText = box(x, 152, w, 40);
        });
      });
      aSw(ui, 332, 240, 'Ciągłe skanowanie', 'continuous');
      aIn(ui, 320, 'Czas wyświetlania wyniku skanowania w sekundach', 'ilość sekund wyświetlania komunikatu', () => st.d, 'secs', { mode: 'numeric', max: 1, clean: digits });
      aSave(ui, 640, 'settings');
    },
    broker(ui) {
      const d = () => ui.st.d;
      aIn(ui, 154, 'ID urządzenia', 'ID urządzenia', d, 'bid');
      aIn(ui, 234, 'Login', 'Login', d, 'blogin');
      aIn(ui, 314, 'Hasło', 'Hasło', d, 'bpass', { cls: 'af lv-pw' });
      aIn(ui, 394, 'Adres brokera', 'https://test.ticketapi.pl/api', d, 'burl', { mode: 'url' });
      aIn(ui, 474, 'Interwał sprawdzania połączenia w sekundach', 'ilość sekund interwału', d, 'bint', { mode: 'numeric', max: 4, clean: digits });
      aSw(ui, 332, 550, 'Wymagaj autoryzacji', 'auth');
      aSw(ui, 332, 618, 'Blokuj skanowanie, gdy nie ma połączenia z serwerem', 'block');
      aSw(ui, 332, 686, 'Odwracaj NFC ID', 'nfc');
      aSave(ui, 742, 'appset');
    },
    passchg(ui) {
      const st = ui.st;
      const c = () => st.chg;
      aIn(ui, 160, 'Login', 'Login', c, 'login');
      const p1 = aIn(ui, 240, 'Nowe hasło', 'Hasło', c, 'p1', { cls: 'af lv-pw' });
      const p2 = aIn(ui, 320, 'Powtórz hasło', 'Powtórz hasło', c, 'p2', { cls: 'af lv-pw' });
      ui.btn(16, 734, 380, 56, 'Zapisz zmiany', () => {
        if (!st.chg.p1) return ui.nope('Wpisz nowe hasło', p1);
        if (st.chg.p1 !== st.chg.p2) return ui.nope('Hasła się różnią', p2);
        st.pwd = st.chg.p1;
        ui.go('appset');
        ui.say('Hasło zmienione');
      });
    },
    adv(ui) {
      const d = () => ui.st.d;
      aIn(ui, 160, 'TimeOut', 'TimeOut', d, 'timeout', { mode: 'numeric', max: 4, clean: digits });
      aIn(ui, 240, 'WiFi SSID', 'WiFi SSID', d, 'ssid');
      aRadio(ui, 'Tryb aplikacji', [[366, 'skaner'], [414, 'interaktywny serwis']], 'appMode');
      aSw(ui, 332, 496, 'Sprawdzanie certyfikatu SSL', 'ssl');
      aSw(ui, 332, 552, 'Sprawdź połączenie WiFi', 'wifi');
      aSw(ui, 332, 608, 'Wybór zmiany kierunku w widoku', 'dirInView');
      // po włączeniu wyboru kierunku od razu widać ekran skanowania z przyciskami wejścia i wyjścia
      aSave(ui, 734, (st, before) => (st.cfg.dirInView && !before.dirInView ? 'scan' : 'appset'));
    },
  };

  const PROTOS = {
    kiosk: {
      label: 'Sportdata · Kiosk biletowy',
      short: 'Kiosk biletowy',
      title: 'Kup bilet w kiosku',
      body: 'Prototyp działa jak kiosk: dodaj bilety, wpisz kod rabatowy i NIP klawiaturą z ekranu albo własną, zapłać kartą. Produkt powstał m.in. dla ToBilet i Expo Kielce.',
      reel: ASSETS + 'sd-kiosk-reel.mp4',
      base: ASSETS + 'sd-kiosk-',
      size: [720, 1280], dw: 0.35625, rad: 0.0444,
      start: 'A',
      steps: [['Wygaszacz i wybór języka', 'A'], ['Wydarzenia i bilety', 'B'], ['Koszyk z kodem rabatowym', 'D'], ['NIP i płatność kartą', 'P'], ['Wydruk, sukces i pożegnanie', 'Q']],
      init: () => ({ qty: [0, 0, 0, 0, 0, 0], cat: 0, code: '', codeDraft: '', nip: '', nipDraft: '', kb: { K: 'abc', N: '123' }, low: false }),
      // koszyk ma dwa wyglądy: bez kodu rabatowego i z kodem
      resolve: (id, st) => (id === 'D' || id === 'D2' ? (st.code ? 'D2' : 'D') : id),
      enter(id, st, from, jumped) {
        if (id === 'X' || id === 'BYE') Object.assign(st, this.init()); // koniec zakupu: kiosk wraca do stanu wyjściowego
        if (id === 'K') st.codeDraft = st.code;
        if (id === 'N') st.nipDraft = st.nip;
        // skok z listy kroków prosto do koszyka albo płatności: w koszyku czeka jeden bilet
        if (jumped && ['D', 'D2', 'K', 'P', 'N', 'N2', 'T', 'Q', 'OK'].includes(id) && !kSum(st)) st.qty[0] = 1;
      },
      low: (st) => st.low, drop: 400, lo: K_LOW,
      note: ['Tryb dostępności · interfejs niżej o 30%', 'W kioskach samoobsługowych trzeba uwzględnić wysokość: osoby poruszające się na wózku i bardzo niskie muszą dosięgnąć wszystkich funkcji.'],
      all: kA11y,
      live: KIOSK_LIVE,
      screens: {
        A: { n: 'Wygaszacz', s: 0, v: 1, h: [[8.3, 81.6, 83.3, 5.8, 'B'], [8.3, 89.8, 40.3, 4.7, 'L']] },
        L: { n: 'Wybór języka', s: 0, h: [[8.3, 89.8, 40.3, 4.7, 'A'], [5.6, 10.2, 27.8, 9.4, 'A'], [36.1, 10.2, 27.8, 9.4, 'A'], [66.7, 10.2, 27.8, 9.4, 'A'], [5.6, 21.1, 27.8, 9.4, 'A']] },
        B: { n: 'Wydarzenia', s: 1, h: [[4.4, 27.7, 27.8, 22.3, 'C'], [33.6, 27.7, 27.8, 22.3, 'C'], [62.8, 27.7, 27.8, 22.3, 'C'], [4.4, 50.9, 27.8, 22.3, 'C'], [33.6, 50.9, 27.8, 22.3, 'C'], [62.8, 50.9, 27.8, 22.3, 'C'], [8.3, 89.8, 40.3, 4.7, 'X']] },
        C: { n: 'Bilety', s: 1, h: [[2.8, 26.7, 94.4, 5.6, 'B'], [8.3, 89.8, 40.3, 4.7, 'X']] },
        D: { n: 'Koszyk', s: 2, h: [[8.3, 89.8, 40.3, 4.7, 'X']] },
        K: { n: 'Kod rabatowy', s: 2, h: [] },
        D2: { n: 'Koszyk z rabatem', s: 2, h: [[8.3, 89.8, 40.3, 4.7, 'X']] },
        P: { n: 'Forma płatności', s: 3, under: 'D', pop: [20, 518, 680, 386], h: [[8.3, 55.6, 83.3, 4.7, 'T'], [8.3, 62.8, 40.3, 4.7, 'D'], [51.4, 62.8, 40.3, 4.7, 'N']] },
        N: { n: 'NIP do faktury', s: 3, under: 'D', pop: [20, 272, 680, 879], h: [] },
        N2: { n: 'NIP dodany', s: 3, under: 'D', pop: [61, 475, 599, 472], h: [[70.6, 51.6, 15.5, 2.9, 'N'], [14, 66.2, 33.3, 4.7, 'D'], [50.1, 66.2, 36, 4.7, 'T']] },
        T: { n: 'Płatność kartą', s: 3, v: 1, h: [[9.9, 74.1, 80.1, 4.7, 'X']], a: ['Q', 3] },
        Q: { n: 'Wydruk potwierdzenia', s: 4, h: [[21.5, 50.3, 27.4, 4.7, 'OK'], [51.2, 50.3, 27.4, 4.7, 'OK']] },
        OK: { n: 'Sukces', s: 4, v: 1, h: [], a: ['BYE', 3.4] },
        BYE: { n: 'Pożegnanie', s: 4, v: 1, h: [], a: ['A', 3.4] },
        X: { n: 'Transakcja anulowana', s: -1, v: 1, h: [[8.3, 81.6, 83.3, 5.8, 'B'], [8.3, 89.8, 40.3, 4.7, 'L']] },
      },
    },
    smartphoto: {
      label: 'Sportdata · Aplikacja Smartphoto',
      short: 'Aplikacja Smartphoto',
      title: 'Sprawdź bilet w aplikacji',
      body: 'Prototyp działa jak aplikacja: aparat skanuje bilet, numer wpiszesz ręcznie, a zapisane ustawienia zmieniają skanowanie. Numer biletu z kadru: 0042 7781 9035 1126.',
      reel: ASSETS + 'sd-app-reel.mp4',
      base: ASSETS + 'sd-app-',
      size: [412, 892], dw: 0.2929, rad: 0.108,
      start: 'scan',
      steps: [['Skanowanie i wynik kontroli', 'scan'], ['Ręczne wpisanie numeru biletu', 'insert'], ['Tryb offline i lista logów', 'offline'], ['Ustawienia skanera i aplikacji', 'settings']],
      init: () => ({ cfg: Object.assign({}, A_CFG), d: Object.assign({}, A_CFG), chg: { login: '', p1: '', p2: '' }, num: '', try: '', pwd: '', logs: 8, base: 0, flash: false, back: 'scan', addOffline: false }),
      // z włączonym wyborem kierunku ekran skanowania ma przyciski wejścia i wyjścia
      resolve: (id, st) => (id === 'scan' && st.cfg.dirInView ? 'dir' : id === 'dir' && !st.cfg.dirInView ? 'scan' : id),
      enter(id, st, from) {
        if (id === 'ok' || id === 'no') {
          st.back = from === 'insert' ? 'insert' : 'scan';
          st.logs = Math.min(st.logs + 1, 40); // każda kontrola zostawia wpis w logu
          if (from !== 'insert') st.num = '0042 7781 9035 1126';
        }
        if (['scanset', 'scanner', 'broker', 'adv'].includes(id)) st.d = Object.assign({}, st.cfg);
        if (id === 'passchg') st.chg = { login: '', p1: '', p2: '' };
        if (id === 'pass') st.try = '';
        if (id === 'insert' && from === 'ok') st.num = ''; // po poprawnym bilecie pole czeka na następny
        if (!['insert', 'ok', 'no'].includes(id)) st.addOffline = false;
      },
      all(id, ui) {
        if (A_NAV.has(id)) aNav(ui, id === 'scan' || id === 'dir', file(this, id, 'webp'));
        if (['scan', 'dir', 'ok', 'no'].includes(id)) aMode(ui);
      },
      live: APP_LIVE,
      screens: {
        // aparat działa od wejścia na ekran: bilet wjeżdża w kadr i po chwili aplikacja sama pokazuje wynik
        scan: { n: 'Skanowanie', s: 0, v: 2, h: [[33.3, 88.3, 33.5, 9, 'insert'], [0, 24.9, 100, 63.5, 'ok'], [0, 5.8, 100, 7.8, 'menu']], a: ['ok', 2.3] },
        dir: { n: 'Kierunek skanowania', s: 0, h: [[33.3, 88.3, 33.5, 9, 'insert'], [66.7, 88.3, 33.3, 9.4, 'scan'], [0, 5.8, 100, 7.8, 'menu']] },
        ok: { n: 'Bilet poprawny', s: 0, v: 2, h: [], a: (st) => [st.cfg.showDetails ? 'details' : st.back, aSecs(st)] },
        no: { n: 'Bilet niepoprawny', s: 1, v: 2, h: [], a: (st) => [st.back, aSecs(st)] },
        menu: { n: 'Menu', s: -1, h: [[33.3, 88.3, 33.5, 9, 'insert'], [66.7, 88.3, 33.3, 9.4, 'scan'], [3.9, 15.2, 92.2, 6.3, 'scan'], [3.9, 22.4, 92.2, 6.3, 'insert'], [3.9, 29.6, 92.2, 6.3, 'offline'], [3.9, 36.8, 92.2, 6.3, 'pass'], [3.9, 43.9, 92.2, 6.3, 'about'], [0, 5.8, 100, 7.6, 'scan']] },
        insert: { n: 'Ręczne wpisanie biletu', s: 1, h: [[66.7, 88.3, 33.3, 9.4, 'scan'], [0, 5.8, 100, 7.6, 'menu']] },
        details: { n: 'Szczegóły biletu', s: 1, h: [[33.3, 88.3, 33.5, 9, 'insert'], [66.7, 88.3, 33.3, 9.4, 'scan'], [0, 5.8, 100, 7.6, 'insert']] },
        offline: { n: 'Tryb offline', s: 2, h: [[33.3, 88.3, 33.5, 9, 'insert'], [66.7, 88.3, 33.3, 9.4, 'scan'], [3.9, 37.2, 92.2, 6.3, 'logs'], [0, 5.8, 100, 7.6, 'menu']] },
        logs: { n: 'Lista logów', s: 2, h: [[33.3, 88.3, 33.5, 9, 'insert'], [66.7, 88.3, 33.3, 9.4, 'scan'], [0, 5.8, 100, 7.6, 'offline']] },
        pass: { n: 'Hasło do ustawień', s: 3, h: [[33.3, 88.3, 33.5, 9, 'insert'], [66.7, 88.3, 33.3, 9.4, 'scan'], [0, 5.8, 100, 7.6, 'menu']] },
        settings: { n: 'Ustawienia', s: 3, h: [[33.3, 88.3, 33.5, 9, 'insert'], [66.7, 88.3, 33.3, 9.4, 'scan'], [3.9, 15.7, 92.2, 6.3, 'scanset'], [3.9, 22.9, 92.2, 6.3, 'scanner'], [3.9, 30, 92.2, 6.3, 'appset'], [0, 5.8, 100, 7.6, 'menu']] },
        scanset: { n: 'Ustawienia trybu skanowania', s: 3, h: [[33.3, 88.3, 33.5, 9, 'insert'], [66.7, 88.3, 33.3, 9.4, 'scan'], [3.9, 79.8, 92.2, 6.3, 'settings'], [0, 5.8, 100, 7.6, 'settings']] },
        scanner: { n: 'Ustawienia skanera', s: 3, h: [[33.3, 88.3, 33.5, 9, 'insert'], [66.7, 88.3, 33.3, 9.4, 'scan'], [3.9, 79.8, 92.2, 6.3, 'settings'], [0, 5.8, 100, 7.6, 'settings']] },
        appset: { n: 'Ustawienia aplikacji', s: 3, h: [[33.3, 88.3, 33.5, 9, 'insert'], [66.7, 88.3, 33.3, 9.4, 'scan'], [3.9, 15.7, 92.2, 6.3, 'broker'], [3.9, 22.9, 92.2, 6.3, 'passchg'], [3.9, 30, 92.2, 6.3, 'adv'], [0, 5.8, 100, 7.6, 'settings']] },
        broker: { n: 'Broker', s: 3, h: [[3.9, 91.3, 92.2, 6.3, 'appset'], [0, 5.8, 100, 7.6, 'appset']] },
        passchg: { n: 'Zmiana hasła', s: 3, h: [[3.9, 90.4, 92.2, 6.3, 'appset'], [0, 5.8, 100, 7.6, 'appset']] },
        adv: { n: 'Opcje zaawansowane', s: 3, h: [[3.9, 90.4, 92.2, 6.3, 'appset'], [0, 5.8, 100, 7.6, 'appset']] },
        about: { n: 'O aplikacji', s: -1, h: [[33.3, 88.3, 33.5, 9, 'insert'], [66.7, 88.3, 33.3, 9.4, 'scan'], [0, 5.8, 100, 7.6, 'menu']] },
      },
    },
  };

  // ---------- odtwarzacz ----------
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const file = (p, id, ext) => p.base + id.toLowerCase() + '.' + ext;
  let dlg, el, proto, st, current, timer, opener;
  let clips = {};

  function build() {
    dlg = document.createElement('dialog');
    dlg.className = 'proto';
    dlg.innerHTML = `
      <div class="proto__bar">
        <p class="proto__label eyebrow"></p>
        <div class="proto__actions">
          <button type="button" class="proto__btn proto__skip">${L('Pomiń nagranie')}</button>
          <button type="button" class="proto__btn proto__close">${L('Zamknij')} <span aria-hidden="true">✕</span></button>
        </div>
      </div>
      <div class="proto__stage">
        <div class="proto__reel"><video muted playsinline preload="auto" aria-label="${L('Nagranie: siatka ekranów produktu. Kliknij, żeby przejść do prototypu.')}"></video></div>
        <div class="proto__view">
          <div class="proto__info">
            <p class="proto__eyebrow eyebrow"></p>
            <h2 class="proto__title"></h2>
            <p class="proto__body"></p>
            <button type="button" class="btn btn--light proto__show">${L('Pokaż, gdzie kliknąć')}</button>
            <div class="proto__links">
              <button type="button" class="proto__link proto__restart">${L('Zacznij od początku')}</button>
              <button type="button" class="proto__link proto__replay">↺ ${L('Odtwórz nagranie jeszcze raz')}</button>
            </div>
          </div>
          <div class="proto__device">
            <div class="proto__screen" tabindex="-1"></div>
            <aside class="proto__note" aria-hidden="true"><p class="proto__note-tag"></p><p class="proto__note-text"></p></aside>
            <p class="proto__where" aria-live="polite"></p>
          </div>
          <div class="proto__side">
            <p class="eyebrow">${L('W prototypie')}</p>
            <ol class="proto__steps"></ol>
          </div>
        </div>
      </div>`;
    document.body.append(dlg);
    const q = (s) => dlg.querySelector(s);
    el = {
      label: q('.proto__label'), skip: q('.proto__skip'), close: q('.proto__close'), reel: q('.proto__reel video'),
      eyebrow: q('.proto__eyebrow'), title: q('.proto__title'), body: q('.proto__body'), show: q('.proto__show'),
      restart: q('.proto__restart'), replay: q('.proto__replay'), screen: q('.proto__screen'), where: q('.proto__where'), steps: q('.proto__steps'), note: q('.proto__note'),
    };
    el.skip.addEventListener('click', toView);
    el.close.addEventListener('click', () => dlg.close());
    el.reel.addEventListener('ended', toView);
    el.reel.addEventListener('error', toView);
    el.reel.addEventListener('click', toView);
    el.show.addEventListener('click', hint);
    el.restart.addEventListener('click', () => { st = proto.init(); jump(proto.start); });
    el.replay.addEventListener('click', playReel);
    dlg.addEventListener('close', () => {
      clearTimeout(timer);
      el.reel.pause();
      Object.values(clips).forEach((v) => v.pause());
      el.screen.replaceChildren();
      document.documentElement.classList.remove('proto-open');
      if (opener) opener.focus();
    });
    // warstwa kontrolek ma wymiary projektu; --k przelicza ją na bieżącą szerokość ekranu urządzenia
    new ResizeObserver(scale).observe(el.screen);
  }

  function scale() {
    if (proto && el.screen.clientWidth) el.screen.style.setProperty('--k', el.screen.clientWidth / proto.size[0]);
  }

  function open(key, trigger) {
    if (!PROTOS[key]) return;
    if (!dlg) build();
    proto = PROTOS[key];
    proto.key = key;
    st = proto.init();
    opener = trigger;
    // kontrolki na ekranach są złożone Roboto, jak w projekcie; krój ładuje się dopiero z prototypem
    if (!document.getElementById('proto-font')) {
      const link = document.createElement('link');
      link.id = 'proto-font'; link.rel = 'stylesheet';
      link.href = 'https://fonts.googleapis.com/css2?family=Roboto:wght@400;500;700&display=swap';
      // odmiany ładują się w czasie nagrania, żeby pierwszy ekran miał już właściwy krój
      link.addEventListener('load', () => [400, 500, 700].forEach((w) => document.fonts.load(w + ' 16px Roboto').catch(() => {})));
      document.head.append(link);
    }
    dlg.setAttribute('aria-label', L('Prototyp') + ': ' + L(proto.short));
    dlg.style.setProperty('--dw', proto.dw);
    dlg.style.setProperty('--rad', proto.rad);
    dlg.style.setProperty('--ar', proto.size[0] + ' / ' + proto.size[1]);
    dlg.style.setProperty('--arn', proto.size[0] / proto.size[1]);
    el.label.textContent = L(proto.label);
    el.eyebrow.textContent = L('Prototyp') + ' · ' + L(proto.short);
    el.title.textContent = L(proto.title);
    el.body.textContent = L(proto.body);
    el.steps.replaceChildren(...proto.steps.map(([text, to], i) => {
      const li = document.createElement('li');
      const b = document.createElement('button');
      b.type = 'button';
      b.innerHTML = `<span>${String(i + 1).padStart(2, '0')}</span><span></span>`;
      b.lastChild.textContent = L(text);
      b.addEventListener('click', () => jump(to));
      li.append(b);
      return li;
    }));
    // ekrany i pętle animacji ładują się w tle, zanim skończy się nagranie
    clips = {};
    Object.entries(proto.screens).forEach(([id, s]) => {
      new Image().src = file(proto, id, 'webp');
      if (!s.v || reduce.matches) return;
      const v = document.createElement('video');
      v.muted = true; v.playsInline = true; v.preload = 'auto'; v.loop = s.v === 1;
      v.setAttribute('aria-hidden', 'true');
      v.src = file(proto, id, 'mp4');
      clips[id] = v;
    });
    el.screen.replaceChildren();
    current = null;
    if (el.reel.getAttribute('src') !== proto.reel) el.reel.src = proto.reel;
    document.documentElement.classList.add('proto-open');
    dlg.showModal();
    scale();
    if (reduce.matches) toView(); else playReel();
  }

  function playReel() {
    clearTimeout(timer);
    Object.values(clips).forEach((v) => v.pause());
    dlg.dataset.phase = 'reel';
    el.skip.hidden = false;
    el.reel.currentTime = 0;
    const playing = el.reel.play();
    if (playing) playing.catch(toView);
    el.skip.focus();
  }

  function toView() {
    if (dlg.dataset.phase === 'view') return;
    el.reel.pause();
    dlg.dataset.phase = 'view';
    el.skip.hidden = true;
    scale();
    go(proto.start);
    el.where.textContent = L('Kliknij ekran, żeby zacząć');
    el.screen.focus({ preventScroll: true });
  }

  // skok z listy kroków: na wąskim oknie ekran leży nad listą, więc wraca w pole widzenia
  function jump(id) {
    go(id, false, false, true);
    el.screen.scrollIntoView({ block: 'center', behavior: reduce.matches ? 'auto' : 'smooth' });
  }

  function hint() {
    const frame = el.screen.lastElementChild;
    if (!frame) return;
    frame.classList.remove('is-hint');
    void frame.offsetWidth;
    frame.classList.add('is-hint');
  }

  // komunikat pod ekranem: podpowiedź albo potwierdzenie tego, co się właśnie stało
  function say(msg) {
    el.where.setAttribute('aria-live', 'polite');
    el.where.textContent = L(msg);
  }

  // Tryb dostępności: ekran dzieli się na pasma (nagłówek, lista, dolny panel). Nagłówek i lista zjeżdżają,
  // lista się skraca, a w zwolnionym miejscu u góry pokazuje się dopisek projektantki.
  const isLow = () => !!(proto.low && proto.low(st));
  function strips(root, cfg, url, W, H, drop) {
    const [h, e] = cfg.b;
    const bg = (y) => `background:url(${url}) 0 ${-y}px / ${W}px ${H}px no-repeat;`;
    const a = mk(root, 'div', 'lv lo-a', box(0, 0, W, h) + bg(0));
    const m = mk(root, 'div', 'lv lo-m' + (cfg.scroll ? ' lo-scroll' : ''), box(0, h, W, e - h));
    const mi = mk(m, 'div', 'lo-mi', `height:${e - h}px;` + bg(h));
    const z = mk(root, 'div', 'lv lo-z', box(0, e, W, H - e) + bg(e));
    const view = e - h - drop;
    root.style.setProperty('--lo-drop', drop + 'px');
    root.style.setProperty('--lo-view', view + 'px');
    if (cfg.scroll) m.dataset.at = cfg.scroll;
    if (cfg.fit) {
      const k = view / (cfg.fit[1] - cfg.fit[0]);
      mi.style.setProperty('--lo-fit', `translateY(${(-(cfg.fit[0] - h) * k).toFixed(1)}px) scale(${k.toFixed(4)})`);
    }
    // kontrolka trafia do pasma, w którym leży
    const put = (el, y, hh) => {
      if (y + hh <= h) return a.append(el);
      const into = y >= e ? z : mi;
      into.append(el);
      el.style.top = (y - (into === z ? e : h)) + 'px';
      if (el.classList.contains('kc')) el.style.setProperty('--lo-y', (y - h) + 'px'); // lista koszyka skraca się razem z pasmem
    };
    return { put, sort() { [...root.children].forEach((el) => { if (el !== a && el !== m && el !== z) put(el, parseFloat(el.style.top) || 0, parseFloat(el.style.height) || 0); }); } };
  }
  function lower(frame, instant) {
    const low = isLow() && !!frame && +frame.dataset.drop > 0;
    if (frame && frame.dataset.drop) {
      clearTimeout(frame.loTimer);
      if (low) frame.classList.add('is-banded');
      if (!instant) void frame.offsetWidth;
      frame.classList.toggle('is-low', low);
      // lista ustawia się na swojej pozycji startowej dopiero, gdy pasmo skończy się skracać
      const quick = instant || reduce.matches;
      const roll = () => frame.querySelectorAll('.lo-scroll').forEach((m) => m.scrollTo({ top: frame.classList.contains('is-low') ? +m.dataset.at : 0, behavior: quick ? 'auto' : 'smooth' }));
      clearTimeout(frame.loRoll);
      if (low && !quick) frame.loRoll = setTimeout(roll, 620); else roll();
      // po powrocie pasma znikają, żeby znów było widać animację ekranu
      if (!low) frame.loTimer = setTimeout(() => frame.classList.remove('is-banded'), instant || reduce.matches ? 0 : 650);
    }
    el.note.classList.toggle('is-on', low);
    el.note.setAttribute('aria-hidden', !low);
    if (!low || !proto.note) return;
    el.note.firstChild.textContent = L(proto.note[0]);
    el.note.lastChild.textContent = L(proto.note[1]);
    el.note.style.aspectRatio = proto.size[0] + ' / ' + frame.dataset.drop;
  }

  // żywe kontrolki jednego ekranu; po każdej akcji refresh() przepisuje stan na ekran
  function controls(root, frame) {
    const syncs = [];
    const ui = {
      root, st, say,
      go: (id) => go(id),
      sync(fn) { syncs.push(fn); },
      refresh() { syncs.forEach((fn) => fn()); },
      lower() { lower(frame); },
      // kontrolki ekranu spod okna dialogowego rysują się w osobnym, nieaktywnym pojemniku
      sub(into) { return Object.assign(Object.create(ui), { root: into }); },
      // odmowa: drgnięcie pola albo całego ekranu i powód pod ekranem
      nope(msg, target) {
        const t = target || frame;
        t.classList.remove('lv-shake');
        void t.offsetWidth;
        t.classList.add('lv-shake');
        if (target && target.focus && !TOUCH) target.focus({ preventScroll: true });
        say(msg);
      },
      // tekst ze stanu; null zostawia to, co jest na obrazie ekranu
      txt(x, y, w, h, css, fn, max) {
        const e = mk(this.root, 'div', 'lv lv-t', box(x, y, w, h) + css);
        const inner = mk(e, 'span');
        this.sync(() => {
          const v = fn(st);
          e.hidden = v == null;
          if (v == null || inner.textContent === v) return;
          inner.textContent = v;
          if (max) fit(e, inner, max);
        });
        return e;
      },
      btn(x, y, w, h, label, fn, cls) {
        const b = mk(this.root, 'button', 'lv lv-hot' + (cls ? ' ' + cls : ''), box(x, y, w, h), { type: 'button' });
        b.setAttribute('aria-label', label);
        b.addEventListener('click', () => { fn(b); ui.refresh(); });
        return b;
      },
      field(x, y, w, h, o) {
        const i = mk(this.root, 'input', 'lv lv-in ' + o.cls, box(x, y, w, h), { type: 'text', autocomplete: 'off', spellcheck: false, placeholder: o.ph || '' });
        i.setAttribute('aria-label', o.label);
        i.setAttribute('autocapitalize', 'off');
        i.setAttribute('autocorrect', 'off');
        if (o.mode) i.setAttribute('inputmode', o.mode);
        if (o.max) i.maxLength = o.max;
        i.value = o.get();
        i.addEventListener('input', () => {
          const v = o.clean ? o.clean(i.value) : i.value;
          if (v !== i.value) i.value = v;
          o.set(v);
          ui.refresh();
        });
        i.addEventListener('keydown', (e) => {
          if (e.key !== 'Enter' || !o.enter) return;
          e.preventDefault();
          o.enter();
          ui.refresh();
        });
        return i;
      },
    };
    return ui;
  }

  function go(id, byKeyboard, auto, jumped) {
    if (proto.resolve) id = proto.resolve(id, st);
    const s = proto.screens[id];
    if (!s) return;
    clearTimeout(timer);
    const from = current;
    current = id;
    if (proto.enter) proto.enter(id, st, from, jumped);
    [...el.screen.children].forEach((old) => {
      old.inert = true;
      old.classList.add('is-out');
      const v = old.querySelector('video');
      setTimeout(() => { if (v) v.pause(); old.remove(); }, 360);
    });
    const [W, H] = proto.size;
    const under = s.under ? proto.resolve(s.under, st) : null;
    const frame = document.createElement('div');
    frame.className = 'proto__frame';
    // tryb dostępności: jak ten ekran (albo ekran pod oknem dialogowym) ustępuje miejsca u góry
    const cfg = proto.lo ? proto.lo[under || id] : null;
    const drop = cfg ? cfg.crop || Math.min(proto.drop, cfg.b[1] - cfg.b[0]) : 0;
    if (drop) frame.dataset.drop = drop;
    if (cfg && cfg.crop) { frame.classList.add('lo-crop'); frame.style.setProperty('--lo-crop', (drop / H * 100).toFixed(2) + '%'); }
    if (drop && isLow()) frame.classList.add('is-banded', 'is-low');
    // okno dialogowe zjeżdża razem z ekranem, o ile mieści się niżej
    const dy = under && drop && isLow() ? Math.max(0, Math.min(drop - s.pop[1], H - s.pop[1] - s.pop[3])) : 0;
    const img = new Image();
    img.src = file(proto, under || id, 'webp');
    img.alt = L('Ekran') + ': ' + L(s.n);
    img.draggable = false;
    frame.append(img);
    const clip = clips[id];
    if (clip && !clip.error) {
      try { clip.currentTime = 0; } catch (err) { /* jeszcze bez danych */ }
      clip.style.clipPath = '';
      frame.append(clip);
      // gotowa animacja zakrywa obraz od pierwszej klatki; gdy jeszcze się ładuje, widać obraz
      if (clip.readyState >= 2) img.style.visibility = 'hidden';
      const playing = clip.play();
      if (playing) playing.catch(() => { clip.remove(); img.style.visibility = ''; });
    }
    // warstwa żywych kontrolek leży nad polami przejść
    const live = mk(frame, 'div', 'proto__live lv-' + proto.key, `width:${W}px;height:${H}px;`);
    live.addEventListener('click', (e) => { if (e.target.closest('button, input, .kc, .alog')) e.stopPropagation(); });
    const strip = cfg && cfg.b && !under ? strips(live, cfg, file(proto, id, 'webp'), W, H, drop) : null;
    s.h.forEach(([x, y, w, h, to]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'proto__hot';
      b.setAttribute('aria-label', L('Przejdź do ekranu') + ': ' + L(proto.screens[proto.resolve ? proto.resolve(to, st) : to].n));
      b.addEventListener('click', (e) => { e.stopPropagation(); go(to, e.detail === 0); });
      if (strip) {
        // ekran z pasmami: pole przejścia jedzie razem ze swoim pasmem
        b.style.cssText = box(x * W / 100, y * H / 100, w * W / 100, h * H / 100);
        strip.put(b, y * H / 100, h * H / 100);
      } else {
        b.style.cssText = `left:${x}%;top:${(y + dy / H * 100).toFixed(2)}%;width:${w}%;height:${h}%`;
        frame.insertBefore(b, live);
      }
    });
    const ui = controls(live, frame);
    ui.clip = clip && clip.parentNode === frame ? clip : null;
    ui.img = img;
    if (under) {
      // okno dialogowe: pod spodem żywy, ale nieaktywny ekran koszyka, na nim przyciemnienie i samo okno wycięte z obrazu
      const below = mk(live, 'div', 'lv', box(0, 0, W, H));
      below.inert = true;
      const under2 = cfg && cfg.b ? strips(below, cfg, file(proto, under, 'webp'), W, H, drop) : null;
      if (proto.live[under]) proto.live[under](ui.sub(below));
      if (under2) under2.sort();
      mk(live, 'div', 'lv lv-dim', box(0, 0, W, H));
      const [px, py, pw, ph] = s.pop;
      if (dy) ui.root = mk(live, 'div', 'lv', box(0, dy, W, H));
      mk(ui.root, 'div', 'lv lv-pop', box(px, py, pw, ph) + `background:url(${file(proto, id, 'webp')}) ${-px}px ${-py}px / ${W}px ${H}px no-repeat;`);
    }
    if (proto.all) proto.all(id, ui);
    if (proto.live && proto.live[id]) proto.live[id](ui);
    if (strip) strip.sort();
    frame.addEventListener('click', hint); // kliknięcie obok pola pokazuje, co jest klikalne
    el.screen.append(frame);
    lower(frame, true);
    ui.refresh(); // po wstawieniu ekranu: kwoty mierzą swoją szerokość
    requestAnimationFrame(() => requestAnimationFrame(() => frame.classList.add('is-in')));
    el.where.setAttribute('aria-live', auto ? 'off' : 'polite');
    el.where.textContent = L('Ekran') + ': ' + L(s.n);
    [...el.steps.children].forEach((li, i) => {
      if (i === s.s) li.firstChild.setAttribute('aria-current', 'step'); else li.firstChild.removeAttribute('aria-current');
    });
    // pole do pisania dostaje kursor od razu; na telefonie dopiero po dotknięciu, żeby klawiatura systemowa nie zasłaniała ekranu
    const input = [...live.querySelectorAll('input')].find((i) => !i.closest('[inert]'));
    if (input && !TOUCH) input.focus({ preventScroll: true });
    else if (byKeyboard) (frame.querySelector('.proto__hot, .lv-hot') || el.screen).focus({ preventScroll: true });
    const next = typeof s.a === 'function' ? s.a(st) : s.a;
    if (next) timer = setTimeout(() => { if (current === id) go(next[0], false, true); }, next[1] * 1000);
  }

  triggers.forEach((t) => t.addEventListener('click', () => open(t.dataset.proto, t)));
})();
