#!/usr/bin/env python3
"""Składa strony z src/*.html i wspólnego szablonu (nawigacja, stopka).

Użycie:  python3 build.py
Treść stron edytuj w src/, a nie w plikach .html w katalogu głównym.
"""
from pathlib import Path
import hashlib

ROOT = Path(__file__).parent
EMAIL = "agata.kreczkowska@gmail.com"
# Wersja w adresach styli i skryptu: przeglądarka nie pokaże starej kopii z pamięci.
VER = hashlib.md5((ROOT / "styles.css").read_bytes() + (ROOT / "assets/dither.js").read_bytes()).hexdigest()[:8]
CV_URL = "assets/Agata_Kreczkowska_CV.pdf"
LINKEDIN_URL = "https://www.linkedin.com/in/akreczkowska"

NAV = [
    ("case-studies.html", "Case studies"),
    ("o-mnie.html", "O mnie"),
    ("#kontakt", "Kontakt"),          # kotwica do stopki (sekcja „Kontakt” w projekcie)
    ("eksperymenty.html", "Eksperymenty"),
]

FOOTER_NAV = [
    ("case-studies.html", "Case studies"),
    ("referencje.html", "Referencje"),
    ("o-mnie.html", "O mnie"),
    ("eksperymenty.html", "Eksperymenty"),
]

# plik: (tytuł, opis, aktywna pozycja menu, pasek z case study u góry)
PAGES = {
    "index.html": ("Agata Kręczkowska — UX Researcher & Product Builder",
                   "Zadaję pytania i pokazuję kierunek. Z AI każdy postawi produkt w tydzień. Ja pytam: po co, ile i skąd to wiemy.",
                   None, True),
    "case-studies.html": ("Case studies — Agata Kręczkowska",
                          "Od pytania do decyzji: case studies z badań, strategii i projektowania produktów.",
                          "case-studies.html", True),
    "referencje.html": ("Referencje — Agata Kręczkowska",
                        "Słowa osób, z którymi pracowałam: przełożonych, developerów i klientów.",
                        None, True),
    "o-mnie.html": ("O mnie — Agata Kręczkowska",
                    "Najpierw rozumiem. Potem buduję. UX Researcher & Product Builder.",
                    "o-mnie.html", True),
    "eksperymenty.html": ("Eksperymenty — Agata Kręczkowska",
                          "Testuję, buduję, sprawdzam: prototypy, narzędzia i projekty po godzinach.",
                          "eksperymenty.html", True),
}

ANNOUNCE = """
  <a class="announce" href="case-formularz.html">
    <span class="announce__label">Case study</span>
    <span>Czasami to nie formularz jest problemem</span>
    <span aria-hidden="true">→</span>
  </a>
"""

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
               "Opowiedz mi o nim, a ja Wam pomogę znaleźć drogę.")


def nav_links(active, indent, links=NAV):
    out = []
    for href, label in links:
        cur = ' aria-current="page"' if href == active else ""
        out.append(f'{indent}<a href="{href}"{cur}>{label}</a>')
    return "\n".join(out)


def partials():
    """Wspólne fragmenty: src/_cases.html, _stats.html, _faq.html oraz
    src/_partials.html (kilka fragmentów rozdzielonych <!-- nazwa -->)."""
    src = ROOT / "src"
    parts = {n: (src / f"_{n}.html").read_text(encoding="utf-8") for n in ("cases", "cases-more", "stats", "faq")}
    name = None
    for line in (src / "_partials.html").read_text(encoding="utf-8").splitlines(keepends=True):
        s = line.strip()
        if s.startswith("<!--") and s.endswith("-->"):
            name = s[4:-3].strip()
            parts[name] = ""
        elif name:
            parts[name] += line
    # lista case studies: pierwszy projekt jest tam wyróżnioną kartą, reszta idzie zwykłymi kartami
    parts["cases-rest"] = parts["cases"].split("</article>", 1)[1].lstrip("\n")
    parts.update({"cta": CTA, "cta-home": CTA_HOME, "email": EMAIL, "cv": CV_URL, "linkedin": LINKEDIN_URL})
    return parts


def render(name, title, desc, active, announce):
    body = (ROOT / "src" / name).read_text(encoding="utf-8")
    for key, value in partials().items():
        body = body.replace("{{" + key + "}}", value.rstrip("\n"))
    assert "{{" not in body, f"nieznany fragment w {name}"
    t = title.replace("&", "&amp;")
    # opcjonalny arkusz jednej strony, np. case-sportdata.css obok case-sportdata.html
    own = name[:-5] + ".css"
    own_css = f'\n  <link rel="stylesheet" href="{own}">' if (ROOT / own).exists() else ""
    return f"""<!doctype html>
<html lang="pl">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{t}</title>
  <meta name="description" content="{desc}">
  <meta property="og:title" content="{t}">
  <meta property="og:description" content="{desc}">
  <meta property="og:type" content="website">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400;12..96,500;12..96,600&family=Instrument+Serif:ital@1&family=Inter:ital,opsz,wght@0,14..32,400;0,14..32,500;1,14..32,300;1,14..32,400&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="styles.css?v={VER}">
  <link rel="stylesheet" href="case-study.css">{own_css}
</head>
<body>
{ANNOUNCE if announce else ""}
  <header class="nav">
    <a class="logo" href="index.html" aria-label="Kręczkowska — strona główna">Kręczko<em>w</em>ska</a>
    <nav class="nav__links" aria-label="Główna nawigacja">
{nav_links(active, "      ")}
    </nav>
    <div class="nav__actions">
      <a class="btn btn--outline btn--sm nav__cv" href="{CV_URL}"><span class="u">CV (PDF)</span> ↗</a>
      <a class="btn btn--solid btn--sm" href="mailto:{EMAIL}">Porozmawiajmy</a>
    </div>
  </header>

  <main>
{body.rstrip()}
  </main>

  <footer class="footer" id="kontakt">
    <div class="footer__top">
      <a href="index.html" class="footer__logo"><img src="assets/logo.svg" alt="Kręczkowska" width="232" height="34"></a>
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
        <span class="footer__value">pobierz PDF ↗</span>
      </a>
      <a href="{LINKEDIN_URL}" target="_blank" rel="noopener">
        <span class="footer__label">LinkedIn</span>
        <span class="footer__value">przejdź do profilu ↗</span>
      </a>
    </div>
    <div class="footer__bottom">
      <span>© 2026 Agata Kręczkowska</span>
      <span>Lead Product Designer</span>
      <span>Polityka prywatności</span>
    </div>
  </footer>
  <script defer src="assets/dither.js?v={VER}"></script>
</body>
</html>
"""


def case_pages():
    """Podstrony case studies: każdy plik src/case-<slug>.html zaczyna się od
    komentarza <!-- title: Tytuł | desc: Opis --> i rejestruje się sam."""
    out = {}
    for f in sorted((ROOT / "src").glob("case-*.html")):
        if f.name == "case-studies.html":
            continue
        first = f.read_text(encoding="utf-8").splitlines()[0].strip()
        assert first.startswith("<!-- title:") and first.endswith("-->"), f"brak nagłówka w {f.name}"
        title, desc = first[4:-3].split("|", 1)
        out[f.name] = (title.split(":", 1)[1].strip(), desc.split(":", 1)[1].strip(),
                       "case-studies.html", False)
    return out


if __name__ == "__main__":
    PAGES.update(case_pages())
    for name, meta in PAGES.items():
        (ROOT / name).write_text(render(name, *meta), encoding="utf-8")
        print("zbudowano", name)
