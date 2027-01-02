#!/usr/bin/env python3
"""Składa strony z src/*.html i wspólnego szablonu (nawigacja, stopka).

Użycie:  python3 build.py
Treść stron edytuj w src/, a nie w plikach .html w katalogu głównym.
"""
from pathlib import Path
import hashlib
import json

import i18n
import re

ROOT = Path(__file__).parent
EMAIL = "agata.kreczkowska@gmail.com"
# Wersja w adresach styli i skryptu: przeglądarka nie pokaże starej kopii z pamięci.
VER_FILES = ["styles.css", "assets/dither.js", "assets/nav.js", "assets/consent.js", "assets/reel.js", "assets/rows.js", "assets/compare.js", "assets/proto.js", "assets/stages.js", "assets/shots.js"]
VER_FILES += sorted(f.name for f in ROOT.glob("case-*.css"))  # arkusze case studies też dostają ?v=
VER = hashlib.md5(b"".join((ROOT / f).read_bytes() for f in VER_FILES)).hexdigest()[:8]
CV_URL = "assets/Agata_Kreczkowska_CV.pdf"
CV_URL_EN = "assets/Agata_Kreczkowska_CV_EN.pdf"   # na stronach /en/
LINKEDIN_URL = "https://www.linkedin.com/in/akreczkowska"
GITHUB_URL = "https://github.com/kreczkowska"
YEAR = __import__("datetime").date.today().year   # rok w stopce bierze się z dnia builda

NAV = [
    ("case-studies.html", "Case studies"),
    ("o-mnie.html", "O mnie"),
    ("kontakt.html", "Kontakt"),
    ("eksperymenty.html", "Eksperymenty"),
]

# menu pod przyciskiem „Menu” na wąskich ekranach
MOBILE_NAV = [
    ("case-studies.html", "Case studies"),
    ("o-mnie.html", "O mnie"),
    ("eksperymenty.html", "Eksperymenty"),
    ("referencje.html", "Referencje"),
    ("kontakt.html", "Kontakt"),
]

FOOTER_NAV = [
    ("case-studies.html", "Case studies"),
    ("referencje.html", "Referencje"),
    ("o-mnie.html", "O mnie"),
    ("eksperymenty.html", "Eksperymenty"),
]

# Skrypt trafia na stronę tylko wtedy, gdy jest na niej element, którym się zajmuje
# (wzorzec szukany w treści strony i w panelach menu). None = na każdej stronie.
SCRIPTS = [
    ("assets/dither.js", r"data-dither"),
    ("assets/nav.js", None),
    ("assets/consent.js", None),
    ("assets/reel.js", r'id="reel-dialog"'),
    ("assets/rows.js", r'class="(service|faq__item|timeline)\b'),
    ("assets/compare.js", r"cs-compare__stage"),
    ("assets/proto.js", r"data-proto|data-video"),
    ("assets/stages.js", r'class="cs-stage"|data-play|data-stages'),
    ("assets/shots.js", r'class="case"|feature-card--wide'),
]

# plik: (tytuł, opis, aktywna pozycja menu, pasek z case study u góry)
PAGES = {
    "index.html": ("Agata Kręczkowska | Lead Product Designer | AI Native",
                   "Lead Product Designer, AI Native. Zadaję pytania, prowadzę badania i projektuję produkty, żeby decyzje opierały się na wiedzy o użytkownikach, a nie na zgadywaniu.",
                   None, True),
    "case-studies.html": ("Case studies | Agata Kręczkowska",
                          "Case studies z badań UX, strategii i projektowania produktów: ubezpieczenia, sport, zdrowie, nieruchomości i dane produktowe. Od pytania do decyzji.",
                          "case-studies.html", True),
    "referencje.html": ("Referencje | Agata Kręczkowska",
                        "Rekomendacje osób, z którymi pracowałam: tych, którzy zlecali badania, wdrażali wnioski, i tych, których prowadziłam jako mentorka.",
                        None, True),
    "o-mnie.html": ("O mnie | Agata Kręczkowska",
                    "Jestem Agata, Lead Product Designer i inżynierka architektka. Od 8 lat badam i projektuję produkty fizyczne i cyfrowe: najpierw rozumiem, potem buduję.",
                    "o-mnie.html", True),
    "kontakt.html": ("Kontakt | Agata Kręczkowska",
                     "Napisz, nad czym pracujesz: e-mail, LinkedIn i CV Agaty Kręczkowskiej, Lead Product Designer. Pracuję zdalnie i jestem otwarta na nowe projekty.",
                     "kontakt.html", True),
    "404.html": ("Nie ma takiej strony | Agata Kręczkowska",
                 "Adres jest błędny albo strona zmieniła miejsce.",
                 None, False),
    "eksperymenty.html": ("Eksperymenty | Agata Kręczkowska",
                          "Prototypy, narzędzia i projekty po godzinach: Pathboard, Panel Ceramika, Ogród od zera, Vetmed24h i Budżet domowy. Testuję, buduję, sprawdzam.",
                          "eksperymenty.html", True),
    "pathboard.html": ("Pathboard · eksperyment | Agata Kręczkowska",
                       "Pathboard: mapa ścieżek produktu na macOS, zsynchronizowana z Claude. Krótki shot i aplikacja do pobrania.",
                       "eksperymenty.html", True),
}

# Strona 404 pokazuje się pod dowolnym, także zagnieżdżonym adresem, więc sama ustala, skąd brać style i linki:
# na *.github.io katalogiem strony jest pierwszy człon ścieżki, wszędzie indziej korzeń domeny.
# Hotjar: kod śledzący w <head> każdej strony (identyfikator witryny w hjid). Włącza się dopiero
# po zgodzie z baneru (assets/consent.js) i nigdy w podglądzie lokalnym.
HOTJAR = """
  <!-- Hotjar Tracking Code for kreczkowska portfolio -->
  <script>
    window.loadHotjar = function () {
      if (window.hj || /^(localhost|127\\.0\\.0\\.1)$/.test(location.hostname)) return;
      (function(h,o,t,j,a,r){
        h.hj=h.hj||function(){(h.hj.q=h.hj.q||[]).push(arguments)};
        h._hjSettings={hjid:6858308,hjsv:6};
        a=o.getElementsByTagName('head')[0];
        r=o.createElement('script');r.async=1;
        r.src=t+h._hjSettings.hjid+j+h._hjSettings.hjsv;
        a.appendChild(r);
      })(window,document,'https://static.hotjar.com/c/hotjar-','.js?sv=');
    };
    try { if (localStorage.getItem('consent-analytics') === 'yes') loadHotjar(); } catch (e) {}
  </script>"""

POSTHOG = """
  <!-- PostHog (projekt 851009): włącza się po zgodzie z banera, tak jak Hotjar -->
  <script>
    window.loadPosthog = function () {
      if (window.posthog || /^(localhost|127\\.0\\.0\\.1)$/.test(location.hostname)) return;
      !function(t,e){var o,n,p,r;e.__SV||(window.posthog=e,e._i=[],e.init=function(i,s,a){function g(t,e){var o=e.split(".");2==o.length&&(t=t[o[0]],e=o[1]),t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}}(p=t.createElement("script")).type="text/javascript",p.crossOrigin="anonymous",p.async=!0,p.src=s.api_host.replace(".i.posthog.com","-assets.i.posthog.com")+"/static/array.js",(r=t.getElementsByTagName("script")[0]).parentNode.insertBefore(p,r);var u=e;for(void 0!==a?u=e[a]=[]:a="posthog",u.people=u.people||[],Object.defineProperty(u,"toString",{configurable:!0,enumerable:!0,writable:!0,value:function(t){var e="posthog";return"posthog"!==a&&(e+="."+a),t||(e+=" (stub)"),e}}),Object.defineProperty(u.people,"toString",{configurable:!0,enumerable:!0,writable:!0,value:function(){return u.toString(1)+".people (stub)"}}),o="init capture register register_once register_for_session unregister unregister_for_session getFeatureFlag getFeatureFlagResult isFeatureEnabled reloadFeatureFlags updateEarlyAccessFeatureEnrollment getEarlyAccessFeatures on onFeatureFlags onSessionId getSurveys getActiveMatchingSurveys renderSurvey canRenderSurvey getNextSurveyStep identify setPersonProperties group resetGroups setPersonPropertiesForFlags resetPersonPropertiesForFlags setGroupPropertiesForFlags resetGroupPropertiesForFlags reset get_distinct_id getGroups get_session_id get_session_replay_url alias set_config startSessionRecording stopSessionRecording sessionRecordingStarted captureException loadToolbar get_property getSessionProperty createPersonProfile opt_in_capturing opt_out_capturing has_opted_in_capturing has_opted_out_capturing clear_opt_in_out_capturing debug".split(" "),n=0;n<o.length;n++)g(u,o[n]);e._i.push([i,s,a])},e.__SV=1)}(document,window.posthog||[]);
      posthog.init('phc_tUjpBkEhrUuepcQb7gLLiKEYwjFX37bZBKtEA4Pn7Fnt', {
        api_host: 'https://us.i.posthog.com',
        defaults: '2026-08-30'
      });
    };
    try { if (localStorage.getItem('consent-analytics') === 'yes') loadPosthog(); } catch (e) {}
  </script>"""

HEAD_404 = """
  <meta name="robots" content="noindex">
  <script>document.write('<base href="' + (location.hostname.endsWith('.github.io') ? '/' + location.pathname.split('/')[1] + '/' : '/') + '">')</script>"""

SITE = "https://kreczkowska.pro/"
OG_VER = hashlib.md5(b"".join(f.read_bytes() for f in sorted((ROOT / "assets" / "og").glob("*.png")))).hexdigest()[:8]
CHEVRON = '<svg class="lang__chevron" viewBox="0 0 12 8" width="12" height="8" aria-hidden="true"><path d="M1 1.5l5 5 5-5" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>'


def lang_switch(name, lang="pl"):
    """Przełącznik języka w pasku u góry. Strony EN leżą w katalogu en/ pod tymi samymi nazwami."""
    other = "" if name in ("index.html", "404.html") else name  # strona główna pod adresem katalogu, bez index.html
    if lang == "pl":
        cur, short, label, items = "Polski", "PL", "Język: polski. Zmień język", (
            '<span class="lang__item is-current" aria-current="true">Polski</span>'
            f'<a class="lang__item" href="en/{other}" lang="en" hreflang="en">English</a>')
    else:
        cur, short, label, items = "English", "EN", "Language: English. Change language", (
            '<span class="lang__item is-current" aria-current="true">English</span>'
            f'<a class="lang__item" href="../{other}" lang="pl" hreflang="pl">Polski</a>')
    return f"""<details class="lang" translate="no">
      <summary class="lang__btn" aria-label="{label}"><span class="lang__full">{cur}</span><span class="lang__short" aria-hidden="true">{short}</span>{CHEVRON}</summary>
      <div class="lang__menu">{items}</div>
    </details>"""


def lang_link(name, lang="pl"):
    """Zmiana języka w stopce: jest na każdej stronie, także tam, gdzie nie ma paska u góry."""
    other = "" if name in ("index.html", "404.html") else name  # strona główna pod adresem katalogu, bez index.html
    if lang == "pl":
        return f'<a class="footer__privacy" href="en/{other}" lang="en" hreflang="en" translate="no">English</a>'
    return f'<a class="footer__privacy" href="../{other}" lang="pl" hreflang="pl" translate="no">Polski</a>'


def announce_bar(name, lang="pl"):
    return f"""
  <div class="announce">
    <a class="announce__link" href="case-formularz.html">
      <span class="announce__label">Case study</span>
      <span class="announce__title">Czasami to nie formularz jest problemem</span>
      <span aria-hidden="true">→</span>
    </a>
    {lang_switch(name, lang)}
  </div>
"""

# Wersja w adresie ikony: przeglądarki trzymają favikonę długo, a po zmianie rysunku mają pobrać nową.
FAV_VER = hashlib.md5((ROOT / "assets" / "favicon.svg").read_bytes()).hexdigest()[:8]
ICONS = f"""
  <link rel="icon" href="assets/favicon.svg?v={FAV_VER}" type="image/svg+xml">
  <link rel="icon" href="assets/favicon-32.png?v={FAV_VER}" sizes="32x32" type="image/png">
  <link rel="apple-touch-icon" href="assets/apple-touch-icon.png?v={FAV_VER}">
  <meta name="theme-color" content="#EFECE6">"""


def social(name, lang="pl"):
    """Adres kanoniczny i podgląd linku (Open Graph, X): okładka 1200 × 630 z assets/og/, osobna dla każdego języka.
    Okładki powstają poza buildem; po zmianie nagłówka strony trzeba wygenerować nową."""
    if name == "404.html":
        return ""
    path = "" if name == "index.html" else name
    pre = "en/" if lang == "en" else ""
    url = f"{SITE}{pre}{path}"
    img = f"{SITE}assets/og/{pre}{name[:-5]}.png?v={OG_VER}"
    return f"""
  <meta property="og:site_name" content="Agata Kręczkowska">
  <meta property="og:locale" content="{'en_GB' if lang == 'en' else 'pl_PL'}">
  <meta property="og:url" content="{url}">
  <meta property="og:image" content="{img}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:image" content="{img}">
  <link rel="canonical" href="{url}">"""


# ---------- SEO i GEO: dane strukturalne, mapa strony, robots.txt, llms.txt ----------
PERSON_ID, WEBSITE_ID = SITE + "#agata", SITE + "#website"
PERSON = {
    "pl": "Lead Product Designer, AI Native. Od 8 lat bada i projektuje produkty fizyczne i cyfrowe: prowadzi badania UX, "
          "projektuje UX/UI i buduje działające prototypy z AI. Założycielka Vetmed24h i autorka aplikacji Pathboard.",
    "en": "Lead Product Designer, AI Native. For 8 years she has been researching and designing physical and digital products: "
          "she runs UX research, designs UX/UI and builds working prototypes with AI. Founder of Vetmed24h and author of the Pathboard app.",
}
KNOWS = ["Product design", "UX research", "UX/UI design", "Usability testing", "RITE testing", "Product discovery",
         "Service design", "Design systems", "Prototyping with AI", "Product strategy"]
_TABLE = None


def tr(text, lang):
    """Tekst po angielsku ze słownika i18n (dla danych strukturalnych i llms.txt); po polsku bez zmian."""
    global _TABLE
    if lang != "en":
        return text
    if _TABLE is None:
        _TABLE = i18n.load() or {}
    return _TABLE.get(i18n.norm(text), text)


def plain(html):
    """Tekst bez znaczników i twardych spacji."""
    import html as _html
    return " ".join(_html.unescape(re.sub(r"<[^>]+>", " ", html)).replace("\xa0", " ").split()).replace(" .", ".").replace(" ,", ",")


def page_url(name, lang="pl"):
    return SITE + ("en/" if lang == "en" else "") + ("" if name == "index.html" else name)


def src_date(name, first=False):
    """Data z historii gita: ostatnia zmiana pliku src/<name> (albo pierwsza, gdy first). Plik zmieniony od ostatniego commita dostaje dzisiejszą."""
    import subprocess, datetime
    path = f"src/{name}"
    run = lambda *a: subprocess.run(["git", *a], cwd=ROOT, capture_output=True, text=True).stdout.strip()
    if not first and run("status", "--porcelain", "--", path):
        return datetime.date.today().isoformat()
    dates = run("log", "--format=%cs", "--", path).split()
    return (dates[-1] if first else dates[0]) if dates else datetime.date.today().isoformat()


def schema(name, title, desc, body, lang="pl"):
    """Opis strony dla wyszukiwarek i modeli AI (JSON-LD): kim jest autorka, czym jest ta podstrona, jej pytania i odpowiedzi."""
    if name == "404.html":
        return ""
    url = page_url(name, lang)
    is_case = name.startswith("case-") and name != "case-studies.html"
    person = {
        "@type": "Person", "@id": PERSON_ID, "name": "Agata Kręczkowska", "url": SITE,
        "jobTitle": "Lead Product Designer", "description": PERSON[lang],
        "image": SITE + "assets/portrait-duo.jpg",
        "knowsAbout": KNOWS, "knowsLanguage": ["pl", "en"], "sameAs": [LINKEDIN_URL, GITHUB_URL],
        "alumniOf": [{"@type": "CollegeOrUniversity", "name": n} for n in
                     ("Politechnika Bydgoska", "Uniwersytet SWPS", "Collegium Da Vinci")],
    }
    website = {"@type": "WebSite", "@id": WEBSITE_ID, "url": SITE, "name": "Agata Kręczkowska",
               "inLanguage": ["pl", "en"], "publisher": {"@id": PERSON_ID}}
    kind = {"o-mnie.html": "ProfilePage", "case-studies.html": "CollectionPage", "eksperymenty.html": "CollectionPage"}.get(name, "WebPage")
    page = {"@type": kind, "@id": url + "#page", "url": url, "name": tr(title, lang), "description": tr(desc, lang),
            "inLanguage": lang, "isPartOf": {"@id": WEBSITE_ID}, "about": {"@id": PERSON_ID},
            "dateModified": src_date(name)}
    if name in ("index.html", "o-mnie.html"):
        page["mainEntity"] = {"@id": PERSON_ID}
    graph = [person, website, page]
    vetmed = {"@type": "WebApplication", "@id": SITE + "#vetmed24h", "name": "Vetmed24h", "url": "https://vetmed24.pl",
              "applicationCategory": "BusinessApplication", "operatingSystem": "Web",
              "description": tr("Produkt mojego autorstwa: system dla klinik weterynaryjnych i karta zdrowia pupila dla opiekunów. Od diagnozy w gabinetach do pilotażu w marcu 2027.", lang),
              "creator": {"@id": PERSON_ID}}
    pathboard = {"@type": "SoftwareApplication", "@id": SITE + "#pathboard", "name": "Pathboard", "url": page_url("pathboard.html", lang),
                 "applicationCategory": "DesignApplication", "operatingSystem": "macOS",
                 "description": tr(PAGES["pathboard.html"][1], lang), "creator": {"@id": PERSON_ID}}
    if name in ("index.html", "o-mnie.html", "eksperymenty.html"):
        graph += [vetmed, pathboard]
    elif name == "case-vetmed24h.html":
        graph.append(vetmed)
    elif name == "pathboard.html":
        graph.append(pathboard)
    if is_case:
        h1 = re.search(r"<h1[^>]*>(.*?)</h1>", body, re.S).group(1).strip()
        graph.append({
            "@type": "Article", "@id": url + "#article", "headline": plain(tr(h1, lang)), "description": tr(desc, lang),
            "inLanguage": lang, "mainEntityOfPage": {"@id": url + "#page"},
            "author": {"@id": PERSON_ID}, "publisher": {"@id": PERSON_ID},
            "datePublished": src_date(name, first=True), "dateModified": src_date(name),
            "image": f"{SITE}assets/og/{'en/' if lang == 'en' else ''}{name[:-5]}.png",
            "articleSection": "Case study",
        })
        graph.append({"@type": "BreadcrumbList", "@id": url + "#breadcrumb", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Agata Kręczkowska", "item": page_url("index.html", lang)},
            {"@type": "ListItem", "position": 2, "name": "Case studies", "item": page_url("case-studies.html", lang)},
            {"@type": "ListItem", "position": 3, "name": plain(tr(h1, lang))},
        ]})
    faq = re.findall(r'<details class="faq__item">\s*<summary><span>(.*?)</span>.*?</summary>\s*<p class="text">(.*?)</p>', body, re.S)
    if faq:
        graph.append({"@type": "FAQPage", "@id": url + "#faq", "inLanguage": lang, "mainEntity": [
            {"@type": "Question", "name": plain(tr(q, lang)),
             "acceptedAnswer": {"@type": "Answer", "text": plain(tr(a, lang))}} for q, a in faq]})
    data = json.dumps({"@context": "https://schema.org", "@graph": graph}, ensure_ascii=False, indent=1)
    return '\n  <script type="application/ld+json">\n' + data.replace("</", "<\\/") + "\n  </script>"


def seo_files(pages):
    """robots.txt, sitemap.xml i llms.txt w katalogu głównym, z tej samej listy stron co reszta builda."""
    names = [n for n in pages if n != "404.html"]
    urls = []
    for n in names:
        for lang in ("pl", "en"):
            alt = "".join(f'\n    <xhtml:link rel="alternate" hreflang="{l}" href="{page_url(n, l if l != "x-default" else "pl")}"/>'
                          for l in ("pl", "en", "x-default"))
            urls.append(f"  <url>\n    <loc>{page_url(n, lang)}</loc>\n    <lastmod>{src_date(n)}</lastmod>{alt}\n  </url>")
    (ROOT / "sitemap.xml").write_text(
        '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" '
        'xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' + "\n".join(urls) + "\n</urlset>\n", encoding="utf-8")
    (ROOT / "robots.txt").write_text(f"User-agent: *\nAllow: /\n\nSitemap: {SITE}sitemap.xml\n", encoding="utf-8")
    cases = [n for n in names if n.startswith("case-") and n != "case-studies.html"]
    line = lambda n, lang: f"- [{tr(pages[n][0], lang).split(' | ')[0]}]({page_url(n, lang)}): {tr(pages[n][1], lang)}"
    block = lambda lang, ns: "\n".join(line(n, lang) for n in ns)
    main_pages = ["index.html", "o-mnie.html", "case-studies.html", "referencje.html", "eksperymenty.html", "pathboard.html", "kontakt.html"]
    (ROOT / "llms.txt").write_text(f"""# Agata Kręczkowska

> {PERSON['en']}

Agata Kręczkowska is a Lead Product Designer (AI Native) who works remotely. Lead Product Designer is the main role she is looking for; she is also open to senior product designer and UX/UI roles. She is the founder of Vetmed24h, a system for veterinary clinics with a pet health record for owners, and the author of Pathboard, a macOS app that maps paths through a product. Her case studies cover insurance, sport and access control, health, real estate and product data. Clients she has worked with include mBank, mObywatel, PayU, GS1, Exura and Sportdata; some projects are under NDA and anonymised.

Contact: {EMAIL} · LinkedIn: {LINKEDIN_URL}

## Pages

{block('en', main_pages)}

## Case studies

{block('en', cases)}

## Wersja polska

{block('pl', main_pages + cases)}
""", encoding="utf-8")


def alternates(name):
    """Powiązanie wersji językowych tej samej strony (dla wyszukiwarek)."""
    if name == "404.html":
        return ""
    path = "" if name == "index.html" else name
    return f"""
  <link rel="alternate" hreflang="pl" href="{SITE}{path}">
  <link rel="alternate" hreflang="en" href="{SITE}en/{path}">
  <link rel="alternate" hreflang="x-default" href="{SITE}{path}">"""


def cta(heading, text):
    return f"""
    <section class="dark cta">
      <div class="cta__text">
        <h2 class="cta__title">{heading}</h2>
        <p>{text}</p>
      </div>
      <div class="btn-row">
        <a class="btn btn--light" href="mailto:{EMAIL}">Porozmawiajmy</a>
        <a class="btn btn--ghost" href="mailto:{EMAIL}">{EMAIL} ↗</a>
      </div>
    </section>
"""


CTA = cta("Masz pytanie, na które zespół <em>nie zna</em> odpowiedzi?",
          "Opowiedz mi o nim. Odpiszę, jak bym do niego podeszła i ile to zajmie.")
CTA_HOME = cta("Zespół <em>nie wie, co</em> zrobić?",
               "Opowiedz mi o nim, a ja pomogę Ci znaleźć drogę.")


# Panel rozwijany po najechaniu na pozycję menu: plik strony -> identyfikator panelu.
MEGA = {"case-studies.html": "mega-cases", "eksperymenty.html": "mega-exp"}

# Case study pokazywane w panelu „Case studies” (okładka jak na liście).
# Wzór rastra w okładce dostaje w panelu własny identyfikator (xm-dth-…): panel bywa ukryty,
# a wzór z ukrytego SVG nie rysuje się w tej samej okładce na karcie.
MEGA_CASE = {
    "href": "case-nieruchomosci.html",
    "label": "Case study",
    "title": "Testy RITE, czyli co uwiera użytkownika",
    "cover": "cover-rite",
}


def nav_links(active, indent, links=NAV, panels=None):
    out = []
    for href, label in links:
        cur = ' aria-current="page"' if href == active else ""
        pid = MEGA.get(href) if panels else None
        ctl = f' data-mega="{pid}" aria-controls="{pid}" aria-expanded="false"' if pid else ""
        out.append(f'{indent}<a href="{href}"{cur}{ctl}>{label}</a>')
        if pid:
            out.append(panels[pid])
    return "\n".join(out)


def mega_panels(parts, n_cases):
    """Panele pod nawigacją. Treść bierze się z istniejących fragmentów
    (referencje, liczby, lista eksperymentów), żeby nie trzymać jej w dwóch miejscach."""
    # cytat: druga, krótsza referencja z src/_partials.html
    q = re.findall(r'<blockquote>(.*?)</blockquote>.*?<a class="h4 quote__name"[^>]*>(.*?) ↗</a>.*?<span class="quote__role">(.*?)</span>',
                   parts["quotes"], re.S)[1]
    stats = re.findall(r'<p class="stat__value">(.*?)</p>\s*<p class="stat__label">(.*?)</p>', parts["stats"], re.S)
    stats = [stats[0], stats[-1]]
    exps = re.findall(r'<(?:a|article) class="exp(?: [\w -]+)?" (?:data-)?href="(.*?)".*?<span>(\d+)</span><span class="muted">(.*?)</span>.*?<h2 class="h3">(.*?)</h2>\s*<p class="text">(.*?)</p>',
                      (ROOT / "src/eksperymenty.html").read_text(encoding="utf-8"), re.S)
    c = MEGA_CASE
    stat_html = "\n".join(
        f'          <div class="mega__stat"><p class="mega__value">{v}</p><p class="mega__note">{l}</p></div>' for v, l in stats)
    # Panel „Eksperymenty” ma układ panelu „Case studies”: okładka Vetmed24h, obok dwie listy.
    # Opis pozycji to początek opisu ze strony eksperymentów (do dwukropka), żeby nie trzymać go w dwóch miejscach.
    def item(href, num, tags, name, text):
        ext = ' target="_blank" rel="noopener"' if href.startswith("http") else ""
        return f"""          <a class="mega__item" href="{href}"{ext}>
            <span class="mega__value">{name}</span>
            <span class="mega__note">{text.split(":")[0].rstrip(".")}.</span>
          </a>"""
    first = ["case-vetmed24h.html", "pathboard.html"]   # kolejność na liście: najpierw te dwa
    lead = sorted((e for e in exps if e[0] in first), key=lambda e: first.index(e[0]))
    assert len(lead) == 2, "w src/eksperymenty.html brakuje Vetmed24h albo Pathboard"
    rest = [e for e in exps if e[0] not in first]
    own = lead[0]
    own_label = own[2].split(" · ")[0]
    cases = f"""      <div class="mega" id="mega-cases" hidden>
        <div class="mega__links">
          <a href="case-studies.html">Case studies<sup>{n_cases}</sup></a>
          <a href="case-studies.html#pozostale">Pozostałe projekty</a>
          <a href="referencje.html">Referencje</a>
        </div>
        <a class="mega__feature" href="{c['href']}">
          <div class="exp__cover exp__cover--art exp__cover--dark mega__art">
{parts[c['cover']].rstrip().replace("xa-dth-", "xm-dth-")}
          </div>
          <span class="mega__caption">
            <span class="label">{c['label']}</span>
            <span class="mega__caption-title">{c['title']} <span aria-hidden="true">→</span></span>
          </span>
        </a>
        <figure class="mega__quote mega__glass">
          <blockquote>{q[0]}</blockquote>
          <figcaption><span class="mega__name">{q[1]}</span><span class="label">{q[2]}</span></figcaption>
        </figure>
        <div class="mega__stats mega__glass">
{stat_html}
        </div>
      </div>"""
    exp = f"""      <div class="mega mega--exp" id="mega-exp" hidden>
        <div class="mega__links">
          <a href="eksperymenty.html">Eksperymenty<sup>{len(exps)}</sup></a>
          <a href="eksperymenty.html#jak">Jak eksperymentuję</a>
        </div>
        <a class="mega__feature" href="{own[0]}">
          <div class="exp__cover exp__cover--art exp__cover--dark mega__art">
{parts["cover-vetmed"].rstrip().replace("xa-dth-", "xm-dth-")}
          </div>
          <span class="mega__caption">
            <span class="label">{own_label}</span>
            <span class="mega__caption-title" translate="no">{own[3]} <span aria-hidden="true">→</span></span>
          </span>
        </a>
        <div class="mega__list mega__list--lead mega__glass">
{chr(10).join(item(*e) for e in lead)}
        </div>
        <div class="mega__list mega__glass">
{chr(10).join(item(*e) for e in rest)}
        </div>
      </div>"""
    return {"mega-cases": cases, "mega-exp": exp}


def partials():
    """Wspólne fragmenty: src/_cases.html, _stats.html, _faq.html oraz
    src/_partials.html (kilka fragmentów rozdzielonych <!-- nazwa -->)."""
    src = ROOT / "src"
    parts = {n: (src / f"_{n}.html").read_text(encoding="utf-8") for n in ("cases", "cases-more", "stats", "faq")}
    name = None
    # _covers.html: animowane okładki eksperymentów (fragmenty cover-…)
    lines = sum(((src / f).read_text(encoding="utf-8").splitlines(keepends=True) for f in ("_partials.html", "_covers.html")), [])
    for line in lines:
        s = line.strip()
        if s.startswith("<!--") and s.endswith("-->"):
            name = s[4:-3].strip()
            parts[name] = ""
        elif name:
            parts[name] += line
    # nazwy firm: lista jedzie w jednym wierszu, więc dostaje dwie kopie (tylko dla oka),
    # żeby pętla nie miała przerwy także na bardzo szerokich ekranach
    ul = re.search(r'[ \t]*<ul class="clients__list">.*?</ul>\n', parts["clients"], re.S).group(0)
    copy = ul.replace('<ul class="clients__list">', '<ul class="clients__list" aria-hidden="true">')
    parts["clients"] = parts["clients"].replace(
        ul, f'        <div class="clients__marquee"><div class="clients__track">\n{ul}{copy}{copy}        </div></div>\n')
    # karty case studies mają okładki z _covers.html: wstawiamy je tu, zanim karty trafią na strony
    for key in ("cases", "cases-more"):
        for name, value in parts.items():
            if name.startswith("cover-"):
                parts[key] = parts[key].replace("{{" + name + "}}", value.rstrip("\n"))
    # lista case studies: pierwszy projekt jest tam wyróżnioną kartą, reszta idzie zwykłymi kartami
    parts["cases-rest"] = parts["cases"].split("</article>", 1)[1].lstrip("\n")
    parts.update({"cta": CTA, "cta-home": CTA_HOME, "email": EMAIL, "cv": CV_URL, "linkedin": LINKEDIN_URL})
    return parts


def render(name, title, desc, active, announce):
    body = (ROOT / "src" / name).read_text(encoding="utf-8")
    parts = partials()
    panels = mega_panels(parts, len(case_pages()))
    panels_html = "".join(panels.values())
    for key, value in parts.items():
        body = body.replace("{{" + key + "}}", value.rstrip("\n"))
    assert "{{" not in body, f"nieznany fragment w {name}"
    if name.startswith("case-") and name != "case-studies.html":
        # widoczna autorka i data ostatniej zmiany (ta sama, co dateModified w danych dla wyszukiwarek)
        y, m, day = src_date(name).split("-")
        byline = ('<p class="eyebrow eyebrow--row muted cs-byline"><span>Autorka: <a class="u" href="o-mnie.html">Agata Kręczkowska</a></span>'
                  f'<span><span>Aktualizacja:</span> <time datetime="{y}-{m}-{day}" translate="no">{day}.{m}.{y}</time></span></p>')
        assert body.count("</h1>") == 1
        body = body.replace("</h1>", "</h1>\n            " + byline)
    t = title.replace("&", "&amp;")
    # opcjonalny arkusz jednej strony, np. case-sportdata.css obok case-sportdata.html
    own = name[:-5] + ".css"
    own_css = f'\n  <link rel="stylesheet" href="{own}?v={VER}">' if (ROOT / own).exists() else ""
    # wspólny arkusz case studies trafia tylko na podstrony case studies
    is_case = name.startswith("case-") and name != "case-studies.html"
    case_css = f'\n  <link rel="stylesheet" href="case-study.css?v={VER}">' if is_case else ""
    scripts = "\n".join(f'  <script defer src="{src}?v={VER}"></script>'
                        for src, mark in SCRIPTS if mark is None or re.search(mark, body + panels_html))
    return f"""<!doctype html>
<html lang="pl">
<head>
  <meta charset="utf-8">{HEAD_404 if name == "404.html" else ""}
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{t}</title>
  <meta name="description" content="{desc}">
  <meta property="og:title" content="{t}">
  <meta property="og:description" content="{desc}">
  <meta property="og:type" content="{'article' if is_case else 'website'}">{'' if name == '404.html' else f'''
  <meta property="og:image:alt" content="{t}">'''}{social(name)}{alternates(name)}{ICONS}{schema(name, title, desc, body)}
  <link rel="preload" href="assets/fonts/bricolage-grotesque.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="assets/fonts/inter.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="assets/fonts/instrument-serif.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="styles.css?v={VER}">{case_css}{own_css}{HOTJAR}{POSTHOG}
</head>
<body>
  <div class="top">
{announce_bar(name) if announce else ""}
  <header class="nav">
    <a class="logo" href="./" aria-label="Kręczkowska — strona główna"><span translate="no">Kręczko<em>w</em>ska</span></a>
    <nav class="nav__links" aria-label="Główna nawigacja">
{nav_links(active, "      ", panels=panels)}
    </nav>
    <div class="nav__actions">
      <a class="btn btn--outline btn--sm nav__cv" href="{CV_URL}"><span class="u">Pobierz CV (ENG)</span> ↗</a>
      <a class="btn btn--solid btn--sm" href="mailto:{EMAIL}">Porozmawiajmy</a>
      <button type="button" class="btn btn--outline btn--sm nav__menu" aria-controls="mnav" aria-expanded="false">
        <svg class="nav__menu-open" viewBox="0 0 20 12" width="20" height="12" aria-hidden="true"><path d="M0 1h20M0 6h20M0 11h20" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>
        <svg class="nav__menu-close" viewBox="0 0 20 12" width="20" height="12" aria-hidden="true"><path d="M4.5 .5l11 11M15.5 .5l-11 11" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>
        <span>Menu</span>
      </button>
    </div>
  </header>
  <nav class="mnav" id="mnav" aria-label="Menu na telefonie" hidden>
{nav_links(active, "    ", MOBILE_NAV)}
    <a href="{CV_URL}">Pobierz CV (ENG) <span aria-hidden="true">↗</span></a>
    <div class="mnav__lang">{lang_link(name)}</div>
  </nav>
  </div>

  <main>
{body.rstrip()}
  </main>

  <footer class="footer" id="kontakt">
    <div class="footer__top">
      <a href="./" class="footer__logo"><img src="assets/logo.svg" alt="Kręczkowska" width="232" height="34" loading="lazy"></a>
      <nav class="footer__links" aria-label="Nawigacja w stopce">
{nav_links(None, "        ", FOOTER_NAV)}
      </nav>
    </div>
    <div class="footer__contact">
      <a href="mailto:{EMAIL}">
        <span class="footer__label">E-mail</span>
        <span class="footer__value">{EMAIL}</span>
      </a>
      <a href="{CV_URL}">
        <span class="footer__label">CV</span>
        <span class="footer__value">Pobierz CV (ENG) ↗</span>
      </a>
      <a href="{LINKEDIN_URL}" target="_blank" rel="noopener">
        <span class="footer__label">LinkedIn</span>
        <span class="footer__value">przejdź do profilu ↗</span>
      </a>
    </div>
    <div class="footer__bottom">
      <span translate="no">© {YEAR} Agata Kręczkowska</span>
      <span>Lead Product Designer | AI Native</span>
      <button type="button" class="footer__privacy" data-consent-open>Ustawienia prywatności</button>
      {lang_link(name)}
    </div>
  </footer>

  <dialog class="leave" id="leave" aria-labelledby="leave-title">
    <button class="leave__close" type="button" data-leave-cancel aria-label="Zamknij">✕</button>
    <p class="eyebrow muted">Link zewnętrzny</p>
    <p class="h3" id="leave-title">Przechodzisz na GitHub</p>
    <p class="text">Ten projekt leży na moim GitHubie, więc za chwilę opuścisz tę stronę i zobaczysz inny adres:</p>
    <p class="leave__url" translate="no" data-leave-url></p>
    <div class="leave__actions">
      <a class="btn btn--solid" href="#" rel="noopener" data-leave-go>Przejdź ↗</a>
      <button class="btn btn--outline" type="button" data-leave-cancel>Anuluj</button>
    </div>
  </dialog>
{scripts}
</body>
</html>
"""


_SKIPPED = "script|style|svg|pre|code|textarea|title"
_TOKEN = re.compile(rf"<!--.*?-->|<(?:{_SKIPPED})\b.*?</(?:{_SKIPPED})\s*>|<[^>]+>", re.S)   # komentarz, cały pomijany element albo znacznik
_SHORT = re.compile(r"(?<![\w&’'\-])(\w{1,2})\s+(?=\S)")
_SHORT_END = re.compile(r"(?<![\w&’'\-])(\w{1,2}) +$")
_INLINE = re.compile(r"<(em|strong|b|i|a|span)[\s>]")
_VISIBLE_ATTR = re.compile(r'(data-(?:caption|title|label)=")([^"]*)(")')


def orphans(html):
    """Krótkie słowa (1–2 znaki: a, i, o, u, w, z, do, na, co, to, liczby…) nigdy nie zostają na końcu wiersza:
    odstęp po nich zamienia się na twardą spację, więc przechodzą do następnego wiersza razem z kolejnym wyrazem.
    Działa na cały widoczny tekst każdej strony (PL i EN), poza skryptami, stylami, SVG i nagłówkiem <head>."""
    start = html.find("<body")
    if start < 0:
        return html
    out, pos = [html[:start]], start
    tokens = list(_TOKEN.finditer(html, start))
    for n, m in enumerate(tokens):
        text = html[pos:m.start()]
        if text.strip():
            text = _SHORT.sub(r"\1&nbsp;", text)
            if _INLINE.match(m.group()):                     # „to <em>zgadywanie</em>”
                text = _SHORT_END.sub(r"\1&nbsp;", text)
        tag = m.group()
        if "data-" in tag and not tag.startswith(("<!--", "<script", "<style", "<svg")):
            tag = _VISIBLE_ATTR.sub(lambda a: a.group(1) + _SHORT.sub(r"\1&nbsp;", a.group(2)) + a.group(3), tag)
        out += [text, tag]
        pos = m.end()
    out.append(_SHORT.sub(r"\1&nbsp;", html[pos:]) if html[pos:].strip() else html[pos:])
    return "".join(out)


def case_pages():
    """Podstrony case studies: każdy plik src/case-<slug>.html zaczyna się od
    komentarza <!-- title: Tytuł | desc: Opis --> i rejestruje się sam."""
    out = {}
    for f in sorted((ROOT / "src").glob("case-*.html")):
        if f.name == "case-studies.html":
            continue
        first = f.read_text(encoding="utf-8").splitlines()[0].strip()
        assert first.startswith("<!-- title:") and first.endswith("-->"), f"brak nagłówka w {f.name}"
        title, desc = first[4:-3].split("| desc:", 1)   # w tytule może być „|”, więc dzielimy na „| desc:”
        out[f.name] = (title.split(":", 1)[1].strip(), desc.strip(),
                       "case-studies.html", False)
    return out


if __name__ == "__main__":
    PAGES.update(case_pages())
    table, missing = i18n.load(), []
    (ROOT / "en").mkdir(exist_ok=True)
    for name, meta in PAGES.items():
        html = render(name, *meta)
        (ROOT / name).write_text(orphans(html), encoding="utf-8")
        print("zbudowano", name)
        if name == "404.html" or not table:
            continue
        # wersja angielska: ta sama strona z tekstami ze słownika i18n/en.json
        en = html.replace('<html lang="pl">', '<html lang="en">', 1)
        en = en.replace(lang_switch(name), lang_switch(name, "en")).replace(lang_link(name), lang_link(name, "en"))
        en = en.replace(social(name), social(name, "en"))
        body = (ROOT / "src" / name).read_text(encoding="utf-8")
        for key, value in partials().items():
            body = body.replace("{{" + key + "}}", value)
        en = en.replace(schema(name, meta[0], meta[1], body), schema(name, meta[0], meta[1], body, "en"))
        en = i18n.relocate(i18n.translate(en, table, missing).replace(CV_URL, CV_URL_EN))
        (ROOT / "en" / name).write_text(orphans(en), encoding="utf-8")
    seo_files(PAGES)
    if table and missing:
        (ROOT / "i18n" / "missing.json").write_text(json.dumps(missing, ensure_ascii=False, indent=1), encoding="utf-8")
        print(f"wersja EN: {len(missing)} tekstów bez tłumaczenia (lista w i18n/missing.json)")
    elif table:
        (ROOT / "i18n" / "missing.json").unlink(missing_ok=True)
        print("wersja EN: komplet tłumaczeń")
