#!/usr/bin/env python3
"""Renumber a chapter's figure captions in reading order and update in-text references.

Usage (from the repository root):
    python3 tools/renumber_figures.py chapters/p2-07-kafka-event-driven.html [--dry-run]

Captions must start with "Figure <number> — …" (AGENTS.md section 6). The chapter keeps
its existing scheme: the prefix is taken from the first numbered caption
("7" in "Figure 7.3", "8.4" in "Figure 8.4.2"), and figures are numbered upward
from the first caption's number (1 for most chapters; e.g. 11 where a part numbers
figures continuously across chapters) in the order they appear. Captions without a "Figure" number (e.g. the opener's
"The big picture") are left alone.

In-text references ("see Figure 7.4") are updated using the old→new mapping. A
reference to a number that two old captions shared is reported and left unchanged.
"""
from __future__ import annotations

import re
import sys
from collections import Counter
from pathlib import Path

CAP = re.compile(r"(<figcaption>\s*Figure\s+)(\d+(?:\.\d+)*[a-z]?)(\s*[—–-])")
REF = re.compile(r"(Figure\s+)(\d+(?:\.\d+)*[a-z]?)\b")


def main(argv: list[str]) -> int:
    if not argv:
        print(__doc__)
        return 2
    path = Path(argv[0])
    dry = "--dry-run" in argv
    html = path.read_text(encoding="utf-8")
    olds = [m.group(2) for m in CAP.finditer(html)]
    if not olds:
        print("No numbered figure captions found.")
        return 0
    first = re.sub(r"[a-z]$", "", olds[0])
    prefix = first.rsplit(".", 1)[0] if "." in first else ""
    # keep the chapter's starting number: some parts number figures continuously
    # across chapters (Part 3 ch. 2 starts at 3.11, Part 10 ch. 2 at 10.9)
    start = int(first.rsplit(".", 1)[-1])
    news = [f"{prefix}.{i}" if prefix else str(i) for i in range(start, start + len(olds))]
    dupes = {o for o, c in Counter(olds).items() if c > 1}
    mapping = {o: n for o, n in zip(olds, news) if o not in dupes}

    # 1. captions, in order
    it = iter(news)
    html = CAP.sub(lambda m: m.group(1) + next(it) + m.group(3), html)

    # 2. in-text references outside captions
    parts = re.split(r"(<figcaption>.*?</figcaption>)", html, flags=re.S)
    unresolved = set()
    for i in range(0, len(parts), 2):
        def fix(m: re.Match) -> str:
            n = m.group(2)
            if n in dupes:
                unresolved.add(n)
                return m.group(0)
            return m.group(1) + mapping.get(n, n)
        parts[i] = REF.sub(fix, parts[i])
    html = "".join(parts)

    changed = [(o, n) for o, n in zip(olds, news) if o != n]
    print(f"{path.name}: {len(olds)} figures, {len(changed)} renumbered")
    for o, n in changed:
        print(f"  Figure {o} -> Figure {n}")
    for n in sorted(unresolved):
        print(f"  warning: in-text reference 'Figure {n}' is ambiguous (several old captions used it); check it by hand")
    if not dry:
        path.write_text(html, encoding="utf-8")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
