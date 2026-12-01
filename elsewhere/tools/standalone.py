"""Bundle the static site into a single offline page using only the standard library."""
import argparse
import base64
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]

def embed_script(match):
    script = (ROOT / match[1].partition("?")[0]).read_text(encoding="utf-8")
    if Path(match[1]).name == "residents.js":
        def embed_picture(image):
            data = base64.b64encode((ROOT / image[1]).read_bytes()).decode("ascii")
            return '"data:image/webp;base64,' + data + '"'
        script = re.sub(r'"(art/[a-z0-9-]+\.webp)"', embed_picture, script)
    return "<script>" + script.replace("</script", "<\\/script") + "</script>"

def bundle(destination):
    page = (ROOT / "index.html").read_text(encoding="utf-8")
    page = re.sub(r'<link\s+rel="stylesheet"\s+href="([^"]+)"\s*/?>',
                  lambda tag: "<style>" + (ROOT / tag[1].partition("?")[0]).read_text(encoding="utf-8") + "</style>", page)
    page = re.sub(r'<script\s+src="([^"]+)"\s*>\s*</script>', embed_script, page)
    page = re.sub(r'data-track="([^"]+)"',
                  lambda track: 'data-track="data:audio/mpeg;base64,' +
                  base64.b64encode((ROOT / track[1].partition("?")[0]).read_bytes()).decode("ascii") + '"', page)
    destination.write_text(page, encoding="utf-8")

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("destination", type=Path)
    args = parser.parse_args()
    bundle(args.destination)
