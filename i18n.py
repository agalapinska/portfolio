"""Wersja angielska strony.

Strony EN powstają z gotowych stron PL: build.py składa stronę po polsku, a ten moduł
podmienia w niej teksty na angielskie ze słownika i18n/en.json (klucz: tekst polski,
wartość: tekst angielski). Struktura HTML jest więc jedna i wspólna dla obu języków.
Tekst, którego nie ma w słowniku, zostaje po polsku, a build wypisuje listę braków.

Jednostką tłumaczenia jest wnętrze elementu, który zawiera tylko tekst i znaczniki
wewnątrz zdania (em, a, span, br…), np. cały nagłówek razem z <em>. Dzięki temu tłumaczenie
może zmienić szyk zdania. Do tego dochodzą atrybuty: alt, aria-label, title, placeholder
i opisy w <meta>.
"""
import json
import re
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).parent
DICT = ROOT / "i18n" / "en.json"

INLINE = {"em", "strong", "b", "i", "span", "a", "br", "sup", "sub", "abbr", "small", "mark",
          "u", "s", "wbr", "time", "q", "cite", "kbd", "tspan", "textpath", "bdi"}
VOID = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"}
SKIP = {"script", "style", "noscript", "template", "code", "pre"}
ATTRS = ("alt", "aria-label", "title", "placeholder", "data-label", "data-caption", "data-title", "data-copied")
META = ("description", "og:title", "og:description", "og:image:alt", "twitter:title", "twitter:description")
LETTER = re.compile(r"[A-Za-zÀ-ž]")


def norm(s):
    return re.sub(r"\s+", " ", s).strip()


class _Node:
    __slots__ = ("tag", "start", "end", "kids", "runs", "parent", "tag_at", "tag_text")

    def __init__(self, tag, parent, tag_at=0, tag_text=""):
        self.tag, self.parent, self.tag_at, self.tag_text = tag, parent, tag_at, tag_text
        self.start = self.end = 0
        self.kids, self.runs = [], []          # elementy potomne; (początek, koniec) tekstu bezpośrednio w elemencie


class _Tree(HTMLParser):
    def __init__(self, html):
        super().__init__(convert_charrefs=False)
        self.html = html
        self.lines = [0]
        for m in re.finditer("\n", html):
            self.lines.append(m.end())
        self.root = _Node("#root", None)
        self.root.end = len(html)
        self.cur = self.root
        self.run = None
        self.feed(html)
        self.close()
        self._close_run(len(html))

    def _pos(self):
        line, col = self.getpos()
        return self.lines[line - 1] + col

    def _close_run(self, at):
        if self.run is not None:
            self.cur.runs.append((self.run, at))
            self.run = None

    def _text(self):
        if self.run is None:
            self.run = self._pos()

    handle_data = lambda self, d: self._text()
    handle_entityref = lambda self, n: self._text()
    handle_charref = lambda self, n: self._text()

    def handle_comment(self, d):
        self._close_run(self._pos())

    def handle_decl(self, d):
        self._close_run(self._pos())

    def handle_starttag(self, tag, attrs, selfclose=False):
        at = self._pos()
        self._close_run(at)
        raw = self.get_starttag_text()
        node = _Node(tag, self.cur, at, raw)
        node.start = node.end = at + len(raw)
        self.cur.kids.append(node)
        if not (selfclose or tag in VOID):
            self.cur = node

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs, True)

    def handle_endtag(self, tag):
        at = self._pos()
        self._close_run(at)
        n = self.cur
        while n is not self.root and n.tag != tag:
            n = n.parent
        if n is self.root:
            return                               # zamknięcie bez otwarcia: pomijamy
        while self.cur is not n:                 # niezamknięte elementy w środku
            self.cur.end = at
            self.cur = self.cur.parent
        n.end = at
        self.cur = n.parent


def _inline_only(n):
    return all(k.tag in INLINE and _inline_only(k) for k in n.kids)


def _has_text(html, n):
    return any(LETTER.search(html[a:b].replace("&nbsp;", " ")) for a, b in n.runs)


def _units(html, n, out):
    """Zbiera (początek, koniec) fragmentów do tłumaczenia."""
    if n.tag in SKIP or 'translate="no"' in n.tag_text:
        return
    if n.tag != "#root" and n.runs and _has_text(html, n) and _inline_only(n):
        out.append((n.start, n.end))
        return
    for a, b in n.runs:                          # tekst obok elementów blokowych: każdy kawałek osobno
        if LETTER.search(html[a:b].replace("&nbsp;", " ")):
            out.append((a, b))
    for k in n.kids:
        _units(html, k, out)


def _attr_edits(html, n, out):
    if 'translate="no"' in n.tag_text:
        return
    if n.tag_text:
        is_meta = n.tag == "meta" and re.search(r'(?:name|property)="(%s)"' % "|".join(META), n.tag_text)
        names = ATTRS + (("content",) if is_meta else ())
        for m in re.finditer(r'\s(%s)="([^"]*)"' % "|".join(names), n.tag_text):
            if LETTER.search(m.group(2)):
                out.append((n.tag_at + m.start(2), n.tag_at + m.end(2)))
    if n.tag not in SKIP:
        for k in n.kids:
            _attr_edits(html, k, out)


def spans(html):
    """Wszystkie fragmenty strony do tłumaczenia: (początek, koniec, czy_atrybut)."""
    tree = _Tree(html)
    text, attrs = [], []
    _units(html, tree.root, text)
    _attr_edits(html, tree.root, attrs)
    return [(a, b, False) for a, b in text] + [(a, b, True) for a, b in attrs]


def strings(html):
    """Unikalne teksty strony w kolejności występowania."""
    seen = {}
    for a, b, _ in sorted(spans(html)):
        seen.setdefault(norm(html[a:b]), None)
    return [s for s in seen if s]


def load():
    return json.loads(DICT.read_text(encoding="utf-8")) if DICT.exists() else {}


def translate(html, table, missing=None):
    """Podmienia teksty na angielskie. Braki dopisuje do listy `missing`."""
    out, last = [], 0
    for a, b, is_attr in sorted(spans(html)):
        if a < last:
            continue
        raw = html[a:b]
        key = norm(raw)
        en = table.get(key)
        if en is None:
            if missing is not None and key not in missing:
                missing.append(key)
            continue
        if is_attr:
            en = en.replace('"', "&quot;")
        lead = raw[:len(raw) - len(raw.lstrip())]
        trail = raw[len(raw.rstrip()):]
        out.append(html[last:a] + lead + en + trail)
        last = b
    out.append(html[last:])
    return "".join(out)


def relocate(html):
    """Strona EN leży w katalogu /en/, więc ścieżki do plików wspólnych dostają „../”."""
    html = re.sub(r'''(["'(,\s=])assets/''', r"\1../assets/", html)
    html = re.sub(r'href="([\w-]+\.css)', r'href="../\1', html)
    return html
