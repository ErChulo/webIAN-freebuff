"""Check refs/render-deltas.md against the measured metrics.json.

Every cell in the two tables that comes out of a measurement is compared with
the metrics, including Δbottom: the tables were audited on tops alone once, and
two stale bottom cells (`\\qx`, `\\Vx`) sat there through several rounds. A row
count is not evidence that a number is right.

    PDF_DELTAS_DIR=/tmp/pdf-deltas python3 tools/pdf-deltas/audit-table.py
    python3 tools/pdf-deltas/audit-table.py /path/to/other/render-deltas.md

Exit status is 1 on any mismatch, so it can gate a regeneration by hand.
"""
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(HERE))
BASE = os.environ.get("PDF_DELTAS_DIR") or "/tmp/pdf-deltas"
DOC = sys.argv[1] if len(sys.argv) > 1 else os.path.join(REPO, "refs", "render-deltas.md")
MINUS = "−"
OVER = 0.0501


def clean(cell):
    return cell.replace("`", "").replace("**", "").replace(" ", "")


def num(value):
    text = "%+.2f" % value
    if abs(value) < 0.005:
        return "0.00"  # the doc writes +0.00 and −0.00 for the same thing
    return text.replace("-", MINUS)


def same(doc_cell, value):
    return doc_cell.replace("+0.00", "0.00").replace(MINUS + "0.00", "0.00") == num(value)


def deltas(row):
    return row["web"]["top"] - row["ref"]["top"], row["web"]["bottom"] - row["ref"]["bottom"]


def pair(row):
    return "%.2f → %.2f top, %.2f → %.2f bottom" % (
        row["ref"]["top"], row["web"]["top"], row["ref"]["bottom"], row["web"]["bottom"])


def cells(line):
    return [c.strip() for c in line.strip().strip("|").split("|")]


def main():
    raw = json.load(open(os.path.join(BASE, "metrics.json")))
    problems = []
    # A row measured against nothing is not a passing row: say which step is
    # missing rather than dropping it from both tables and reporting success.
    unreferenced = [r["slug"] for r in raw if not r.get("refmeta")]
    if unreferenced:
        problems.append(
            "no reference crop for %s: run make-ref.py after extract.py"
            % ", ".join(unreferenced)
        )
    rows = [r for r in raw
            if "refmeta" in r and r["refmeta"].get("refsource", "pdf") == "pdf"]
    by_tex = {}
    by_name = {}
    for row in rows:
        by_tex.setdefault(clean(row["tex"]), row)
        by_name[row["slug"]] = row
        by_name.setdefault(row.get("macro", "").lstrip("\\"), row)

    def lookup(construct, example):
        return by_tex.get(clean(example)) or by_name.get(clean(construct).lstrip("\\"))

    md = open(DOC).read().splitlines()

    # 1. the measured table: PDF top, browser top, Δtop and Δbottom
    start = next(i for i, l in enumerate(md) if l.startswith("| construct | example | PDF top"))
    checked = 0
    for i in range(start, len(md)):
        line = md[i]
        if not line.startswith("| `"):
            if checked and not line.strip():
                break
            continue
        c = cells(line)
        if len(c) != 6 or "—" in c[4]:
            continue
        row = lookup(c[0], c[1])
        checked += 1
        if row is None:
            problems.append(f"main table {c[0]}: no metric row")
            continue
        dt, db = deltas(row)
        for label, cell, value in (("PDF top", c[2], row["ref"]["top"]),
                                   ("browser top", c[3], row["web"]["top"]),
                                   ("Δtop", c[4], dt), ("Δbottom", c[5], db)):
            if not same(cell, value):
                problems.append(f"main table {c[0]}: {label} {cell} → {num(value)}")
    typeset = [r["slug"] for r in raw
               if r.get("refmeta") and r["refmeta"].get("refsource") == "typeset"]
    print(f"main table: {checked} measured rows checked against metrics.json"
          + (f" ({len(typeset)} typeset-referenced row(s) excluded: {', '.join(typeset)})" if typeset else ""))

    # 2. the rows over 0.05 em: membership, both deltas, the absolute pair, the columns
    head = next(i for i, l in enumerate(md) if l.startswith("## Rows that keep a delta over 0.05 em"))
    end = next((i for i in range(head + 1, len(md)) if md[i].startswith("## ")), len(md))
    over = [r for r in rows if max(abs(deltas(r)[0]), abs(deltas(r)[1])) > OVER]
    # Rows are matched by identity, not by macro name: two displays can share a
    # macro (`\\aringx` with and without `(m)`), and a name-keyed check called
    # the second row listed when only the first one was.
    def key(row):
        return (row["slug"], clean(row["tex"]))

    listed = []
    for line in md[head:end]:
        if not line.startswith("| `"):
            continue
        c = cells(line)
        listed.append((c, lookup(c[0], c[1])))
    seen = {}
    for c, row in listed:
        if row is not None:
            seen.setdefault(key(row), []).append(c[0])
    missing = [r for r in over if key(r) not in seen]
    for row in missing:
        problems.append(f"over 0.05 em: {row['macro']} ({row['slug']}: {row['tex']}) missing from the table")
    for k, names in seen.items():
        if len(names) > 1:
            problems.append(f"over 0.05 em: {' and '.join(names)} list the same display twice")
    for name, (c, row) in zip([c[0] for c, _ in listed], listed):
        if row is None:
            problems.append(f"over 0.05 em {name}: no metric row")
            continue
        dt, db = deltas(row)
        if len(c) < 7:
            problems.append(f"over 0.05 em {name}: malformed row")
            continue
        if max(abs(dt), abs(db)) <= OVER:
            problems.append(f"over 0.05 em {name}: listed but under 0.05 "
                            f"({num(dt)} top, {num(db)} bottom)")
        for label, cell, value in (("Δtop", c[2], dt), ("Δbottom", c[3], db)):
            if not same(cell, value):
                problems.append(f"over 0.05 em {name}: {label} {cell} → {num(value)}")
        if c[4] != pair(row):
            problems.append(f"over 0.05 em {name}: pair {c[4]} → {pair(row)}")
        if not c[5]:
            problems.append(f"over 0.05 em {name}: no cause")
        # "design step" is the third class: a size we chose, one step below the
        # typeset's, recorded in the row rather than tuned away.
        if c[6] not in ("face metric", "design step", "**open**"):
            problems.append(f"over 0.05 em {name}: status {c[6]}")
    print(f"rows over 0.05 em: {len(over)} in metrics, {len(listed)} in the table")

    for p in problems:
        print("  ", p)
    print(f"{len(problems)} problem(s)")
    return 1 if problems else 0


if __name__ == "__main__":
    sys.exit(main())
