"""Rewrite the measured tables in refs/render-deltas.md from metrics.json.

The tables in the document are the evidence behind the stylesheet, so they are
generated rather than typed: every cell that comes out of a measurement is
written here from the same `metrics.json` that `audit-table.py` checks. This is
the writer; `audit-table.py` is the reader that fails when the two disagree.

    PDF_DELTAS_DIR=/tmp/pdf-deltas python3 tools/pdf-deltas/regen-tables.py
    PDF_DELTAS_DIR=/tmp/pdf-deltas python3 tools/pdf-deltas/regen-tables.py --check

`--check` writes nothing and exits 1 if any cell would change, so it can gate a
regeneration the way the audit gates a commit.

Two rules keep it honest:

- rows are matched by display (slug and source), never by macro name: two rows
  can share a macro (`\\aringx` with and without `(m)`);
- it never invents a classification. A display already in the over-0.05 table
  keeps its cause and status verbatim; a display that has just crossed the line
  is written with an empty cause and an `**open**` status for a person to fill
  in. A generated cause would be a guess wearing the clothes of a measurement.
"""
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(HERE))
BASE = os.environ.get("PDF_DELTAS_DIR") or "/tmp/pdf-deltas"
MINUS = "−"
OVER = 0.0501
OPEN_CAUSE = "—"
OPEN_STATUS = "**open**"


def clean(cell):
    return cell.replace("`", "").replace("**", "").replace(" ", "")


def num(value):
    if abs(value) < 0.005:
        return "0.00"
    return ("%+.2f" % value).replace("-", MINUS)


def cells(line):
    return [c.strip() for c in line.strip().strip("|").split("|")]


def deltas(row):
    return row["web"]["top"] - row["ref"]["top"], row["web"]["bottom"] - row["ref"]["bottom"]


def pair(row):
    return "%.2f → %.2f top, %.2f → %.2f bottom" % (
        row["ref"]["top"], row["web"]["top"], row["ref"]["bottom"], row["web"]["bottom"])


def key(row):
    return (row["slug"], clean(row["tex"]))


def main(argv):
    check = "--check" in argv
    doc = next((a for a in argv if not a.startswith("-")), os.path.join(REPO, "refs", "render-deltas.md"))

    raw = json.load(open(os.path.join(BASE, "metrics.json")))
    # A row with no reference crop cannot be written from a measurement, and a
    # KeyError does not say why. Name the rows and the step that makes them.
    unreferenced = [r["slug"] for r in raw if not r.get("refmeta")]
    if unreferenced:
        raise SystemExit(
            "no reference crop for %s: run make-ref.py after extract.py"
            % ", ".join(unreferenced)
        )
    rows = [r for r in raw if r["refmeta"].get("refsource", "pdf") == "pdf"]
    by_tex, by_name = {}, {}
    for r in rows:
        by_tex.setdefault(clean(r["tex"]), r)
        by_name[r["slug"]] = r
        by_name.setdefault(clean(r.get("macro", "")), r)

    def lookup(construct, example):
        return by_tex.get(clean(example)) or by_name.get(clean(construct).lstrip("\\"))

    lines = open(doc).read().splitlines()
    changes = []

    # 1. the measured table: PDF top, browser top, Δtop, Δbottom
    start = next(i for i, l in enumerate(lines) if l.startswith("| construct | example | PDF top"))
    measured = []
    for i in range(start, len(lines)):
        line = lines[i]
        if not line.startswith("| `"):
            if measured and not line.strip():
                break
            continue
        c = cells(line)
        if len(c) != 6 or "—" in c[4]:
            continue
        row = lookup(c[0], c[1])
        if row is None:
            continue
        dt, db = deltas(row)
        new = "| %s | %s | %s | %s | %s | %s |" % (
            c[0], c[1], num(row["ref"]["top"]), num(row["web"]["top"]), num(dt), num(db))
        if new != line:
            changes.append((i, c[0], line, new))
            lines[i] = new
        measured.append((c[0], c[1], row))

    # 2. the over-0.05 table: membership from the metrics, text from the document
    head = next(i for i, l in enumerate(lines) if l.startswith("## Rows that keep a delta over 0.05 em"))
    end = next((i for i in range(head + 1, len(lines)) if lines[i].startswith("## ")), len(lines))
    header = next(i for i in range(head, end) if lines[i].startswith("| construct | example | Δtop"))
    body_start = header + 2
    body_end = body_start
    while body_end < len(lines) and lines[body_end].startswith("| `"):
        body_end += 1

    known = {}
    for line in lines[body_start:body_end]:
        c = cells(line)
        row = lookup(c[0], c[1])
        if row is not None:
            known[key(row)] = (c[5], c[6])

    body = []
    for construct, example, row in measured:
        dt, db = deltas(row)
        if max(abs(dt), abs(db)) <= OVER:
            continue
        cause, status = known.get(key(row), (OPEN_CAUSE, OPEN_STATUS))
        body.append("| %s | %s | %s | %s | %s | %s | %s |" % (
            construct, example, num(dt), num(db), pair(row), cause, status))

    old_body = lines[body_start:body_end]
    if body != old_body:
        changes.append((body_start, "over-0.05 body",
                        "%d row(s)" % len(old_body), "%d row(s)" % len(body)))
        lines[body_start:body_end] = body

    for _, name, before, after in changes:
        print(f"{name}: {before} → {after}")
    print("%d measured row(s), %d over 0.05 em, %d cell(s) would change"
          % (len(measured), len(body), len(changes)))

    if check:
        return 1 if changes else 0
    if changes:
        open(doc, "w").write("\n".join(lines) + "\n")
        print(f"rewrote {doc}")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
