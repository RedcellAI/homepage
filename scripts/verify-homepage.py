"""Check both public pages after Azure deploys the static site."""
from html.parser import HTMLParser
from pathlib import Path
from time import sleep
from urllib.request import urlopen
from urllib.error import URLError

ROOT = Path(__file__).resolve().parents[1] / "doc"
SITE = "https://www.redcell-ai.com"


class Page(HTMLParser):
    """Compare visitor-facing content even if a proxy adjusts the HTML."""
    def __init__(self, data):
        super().__init__()
        self.lang = None
        self.copy = []
        self.anchors = []
        self.assets = []
        self.block = None
        self.feed(data.decode("utf-8-sig"))
        self.close()

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "html":
            self.lang = attrs.get("lang")
        if tag in ("title", "h1", "h2", "h3", "p", "summary"):
            self.block = tag
            self.words = []
        if tag == "section" and attrs.get("id"):
            self.anchors.append(attrs["id"])
        if tag in ("script", "link", "img"):
            url = attrs.get("src") or attrs.get("href") or ""
            if url.startswith("/assets/"):
                self.assets.append(url)

    def handle_data(self, data):
        if self.block:
            self.words.append(data)

    def handle_endtag(self, tag):
        if self.block == tag:
            self.copy.append((tag, " ".join("".join(self.words).split())))
            self.block = None


def check(path):
    source = (ROOT / path.strip("/") / "index.html").read_bytes()
    expected = Page(source)
    url = SITE + path
    try:
        with urlopen(url, timeout=15) as response:
            data = response.read(1024 * 1024)
            actual = Page(data)
            checks = {field: getattr(actual, field) == getattr(expected, field)
                      for field in ("lang", "copy", "anchors", "assets")}
            cache = response.headers.get("CF-Cache-Status", "-")
            age = response.headers.get("Age", "-")
            print(url, response.status, "cache", cache, "age", age,
                  "identical bytes", data == source, "blocks", len(actual.copy), checks, flush=True)
            return response.status == 200 and response.url == url and all(checks.values())
    except (URLError, OSError, UnicodeError) as error:
        print(url, type(error).__name__, getattr(error, "code", ""), flush=True)
        return False


if __name__ == "__main__":
    pending = ["/", "/en/"]
    for attempt in range(4):
        if attempt:
            sleep(10)
        pending = [path for path in pending if not check(path)]
        if not pending:
            print("Verified both public pages against the deployed source.")
            break
    if pending:
        raise SystemExit("Public content mismatch on " + ", ".join(pending))
