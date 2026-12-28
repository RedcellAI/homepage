"""Check both public pages after Azure deploys the static site."""
from html.parser import HTMLParser
from pathlib import Path
from subprocess import run
from time import sleep

ROOT = Path(__file__).resolve().parents[1] / "doc"
ORIGIN = "https://nice-coast-032376700.6.azurestaticapps.net"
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


def check(host, path):
    source = (ROOT / path.strip("/") / "index.html").read_bytes()
    url = host + path
    response = run([
        "curl", "--silent", "--show-error", "--compressed", "--max-time", "15",
        "--max-filesize", "1048576", "--write-out", "%{http_code}", url,
    ], stdout=-1)
    data, status = response.stdout[:-3], response.stdout[-3:]
    print(url, "HTTP", status.decode("ascii", "replace"), flush=True)
    if response.returncode or status != b"200":
        # Surface network restrictions separately. Never treat denial as a match.
        return "restricted" if status in (b"403", b"429") else "unavailable"
    expected = Page(source)
    try:
        actual = Page(data)
    except UnicodeError:
        return "mismatch"
    checks = {field: getattr(actual, field) == getattr(expected, field)
              for field in ("lang", "copy", "anchors", "assets")}
    print("Identical bytes", data == source, "content blocks", len(actual.copy), checks, flush=True)
    return "match" if all(checks.values()) else "mismatch"


def verify(host, path):
    for attempt in range(3):
        if attempt:
            sleep(10)
        result = check(host, path)
        if result != "mismatch":
            break
    return result


if __name__ == "__main__":
    errors = []
    for host in (ORIGIN, SITE):
        for path in ("/", "/en/"):
            result = verify(host, path)
            if result == "match":
                print("Verified", host + path, flush=True)
            elif host == SITE and result == "restricted":
                print("::warning::Public URL denied the runner request. Check in browser: " + host + path)
            else:
                errors.append(host + path + " " + result)
    if errors:
        raise SystemExit(", ".join(errors))
