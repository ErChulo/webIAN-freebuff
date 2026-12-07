"""Run every step of the delta pipeline in the only order that works.

The steps have an order for reasons that are easy to forget:

- `extract.py` writes `ref/index.json` from the manual and `make-ref.py` appends
  its typeset crops to the same file, so the typeset step must follow it;
- `make-ref.py --check` proves the crop path on a construct the manual has
  before any row is measured against a crop cut that way, so it gates the crop;
- `capture.mjs` screenshots `dist/`, so `npm run build` has to run first;
- `analyze.py` needs both indexes, `regen-tables.py` needs `metrics.json`, and
  `audit-table.py` reads the tables the regeneration wrote.

Running this script as one command is the record of that order:

    PDF_DELTAS_DIR=/tmp/pdf-deltas python3 tools/pdf-deltas/run-deltas.py

It creates `$PDF_DELTAS_DIR`, copies `spec.json` in from this directory (so a
stale copy cannot be measured), traces the manual, and stops at the first step
that fails. It shows the tables against `refs/render-deltas.md` with
`regen-tables.py --check`; pass `--write` to rewrite the document and the
over-0.05 membership instead.

It ends by writing the commit-ready sheet: `compare.png` at 0.62 scale, 16
colours, as `test/visual/screenshots/pdf-deltas.png`, so the picture the
numbers are read from comes out of the same run that measured them.

`capture.mjs` needs the harness on 127.0.0.1:5599. An already running one is
reused and left alone; otherwise the script starts `python3 -m http.server`
and stops it again afterwards. `DELTAS_PORT` moves both the server and the
capture to another port, for a run that must not disturb one already there.
Playwright is not a dependency of the package, so `PLAYWRIGHT_MODULE` has to
point at an installed copy unless plain `playwright` resolves.
"""
import os
import shutil
import subprocess
import sys
import time
import urllib.error
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(HERE))
BASE = os.environ.get("PDF_DELTAS_DIR") or "/tmp/pdf-deltas"
PDF = os.path.join(REPO, "refs", "actuarialsymbol.pdf")
PORT = int(os.environ.get("DELTAS_PORT") or 5599)
HARNESS = f"http://127.0.0.1:{PORT}/test/visual/harness.html"
SHEET = os.path.join(REPO, "test", "visual", "screenshots", "pdf-deltas.png")
SHEET_SCALE = 0.62


def say(step, text):
    print(f"[{step}] {text}", flush=True)


def run(step, cmd, cwd=REPO):
    """Run one step, echoing what it is; return False on a non-zero exit."""
    say(step, " ".join(cmd))
    env = dict(os.environ, PDF_DELTAS_DIR=BASE, DELTAS_URL=HARNESS)
    done = subprocess.run(cmd, cwd=cwd, env=env)
    if done.returncode != 0:
        say(step, f"failed with exit {done.returncode}; later steps would read a half-built tree")
        return False
    return True


def make_sheet():
    """The committed screenshot, cut from the compare.png this run produced.

    It used to be resized by hand after the fact, which is how a document and
    its picture can drift apart: the sheet is the measurement sheet.
    """
    from PIL import Image

    image = Image.open(os.path.join(BASE, "compare.png")).convert("RGB")
    image = image.resize(
        (int(image.width * SHEET_SCALE), int(image.height * SHEET_SCALE)),
        Image.LANCZOS,
    )
    adaptive = getattr(getattr(Image, "Palette", None), "ADAPTIVE", None) or Image.ADAPTIVE
    image = image.convert("P", palette=adaptive, colors=16)
    os.makedirs(os.path.dirname(SHEET), exist_ok=True)
    image.save(SHEET, optimize=True)
    return image.size, os.path.getsize(SHEET)


def harness_up():
    try:
        with urllib.request.urlopen(HARNESS, timeout=2) as response:
            return response.status == 200
    except (urllib.error.URLError, OSError):
        return False


def main(argv):
    write = "--write" in argv
    for tool in ("mutool", "pdflatex", "pdftoppm", "python3", "node", "npm"):
        if not shutil.which(tool):
            print(f"!! {tool} is not on PATH", file=sys.stderr)
            return 1
    if not os.path.exists(PDF):
        print(f"!! the manual is missing: {PDF}", file=sys.stderr)
        return 1

    os.makedirs(BASE, exist_ok=True)
    say(0, f"PDF_DELTAS_DIR={BASE}")

    if not run(0, ["mutool", "draw", "-F", "stext", "-o",
                   os.path.join(BASE, "f%d.xml"), PDF, "1-37"]):
        return 1
    # The scripts read spec.json from the working directory, so the copy made
    # here is the one they see: no step can measure a spec left from earlier.
    shutil.copyfile(os.path.join(HERE, "spec.json"), os.path.join(BASE, "spec.json"))
    say(0, "spec.json copied from tools/pdf-deltas")

    if not run(1, [sys.executable, os.path.join(HERE, "extract.py")]):
        return 1
    # The typeset crop is a regression witness: if it cannot reproduce a foot
    # the manual has, no row may be measured against a crop cut that way.
    if not run(2, [sys.executable, os.path.join(HERE, "make-ref.py"), "--check"]):
        return 1
    if not run(3, [sys.executable, os.path.join(HERE, "make-ref.py")]):
        return 1
    if not run(4, ["npm", "run", "build"]):
        return 1

    server = None
    if harness_up():
        say(5, f"reusing the harness already on 127.0.0.1:{PORT}")
    else:
        say(5, f"starting python3 -m http.server {PORT} on 127.0.0.1")
        server = subprocess.Popen(
            [sys.executable, "-m", "http.server", str(PORT), "--bind", "127.0.0.1"],
            cwd=REPO, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
        )
        deadline = time.time() + 20
        while time.time() < deadline and not harness_up():
            time.sleep(0.2)
        if not harness_up():
            server.terminate()
            say(5, f"the harness did not answer on {HARNESS}")
            return 1
    try:
        if not run(5, ["node", os.path.join(HERE, "capture.mjs")]):
            return 1
    finally:
        if server is not None:
            server.terminate()
            server.wait()
            say(5, "stopped the server it started")

    if not run(6, [sys.executable, os.path.join(HERE, "analyze.py")]):
        return 1
    regen = [sys.executable, os.path.join(HERE, "regen-tables.py")]
    size, size_bytes = make_sheet()
    say(7, f"{os.path.relpath(SHEET, REPO)} {size[0]}x{size[1]} {size_bytes} B")
    if not run(8, regen if write else regen + ["--check"]):
        say(8, "the tables and metrics.json disagree; --write rewrites them")
        return 1
    if not run(9, [sys.executable, os.path.join(HERE, "audit-table.py")]):
        return 1
    say(10, f"pipeline complete: {os.path.join(BASE, 'metrics.json')}, "
           f"{os.path.join(BASE, 'compare.png')}")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
