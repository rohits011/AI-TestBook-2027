#!/usr/bin/env python3
"""Quality ratchet: content may only grow, never shrink.

Compares every changed chapter in the working tree with the same file at a git
reference (default: HEAD) and fails if any measure of content went down.

Usage (from the repository root):
    python3 tools/quality_guard.py              # compare working tree with HEAD
    python3 tools/quality_guard.py origin/main  # compare with another ref

Exit code 1 when a chapter lost content. If a decrease is genuinely justified
(e.g. removing a factually wrong paragraph that is replaced elsewhere, or
splitting one overloaded diagram into two), explain it in the commit message
and run with --allow <chapter-id> for that chapter only.
"""
from __future__ import annotations

import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

METRICS = {
    "words": None,  # prose + code words, computed separately
    "sections": r'<section id="',
    "diagrams": r'class="mermaid"',
    "widgets": r'data-widget="',
    "code blocks": r'<code class="language-',
    "tables": r"<table",
    "exercises": r'class="exercise"',
    "interview Q&As": r'class="qa"',
    "quiz questions": r'class="quiz"',
    "takeaways": r"<li",  # counted only inside ul.takeaways, see below
    "references": r'class="ref-kind"',
    "truth labels": r'class="tag (?:fact|illus|opinion|version)"',
    "callouts": r'class="callout',
}


def measure(html: str) -> dict[str, int]:
    out: dict[str, int] = {}
    text = re.sub(r"<[^>]+>", " ", html)
    out["words"] = len(text.split())
    for name, pat in METRICS.items():
        if pat is None or name == "takeaways":
            continue
        out[name] = len(re.findall(pat, html))
    m = re.search(r'<ul class="takeaways">(.*?)</ul>', html, re.S)
    out["takeaways"] = len(re.findall(r"<li", m.group(1))) if m else 0
    return out


def git(*args: str) -> str:
    return subprocess.run(["git", *args], cwd=ROOT, capture_output=True, text=True, check=False).stdout


def main(argv: list[str]) -> int:
    allow = set()
    ref = "HEAD"
    args = list(argv)
    while args:
        a = args.pop(0)
        if a == "--allow" and args:
            allow.add(args.pop(0))
        else:
            ref = a
    changed = [l for l in git("diff", "--name-only", ref, "--", "chapters/").splitlines() if l.endswith(".html")]
    if not changed:
        print(f"No chapter changes against {ref}.")
        return 0
    failed = False
    for rel in changed:
        cid = Path(rel).stem
        new_path = ROOT / rel
        if not new_path.exists():
            print(f"[FAIL] {rel}: file deleted. Chapters must not be removed.")
            failed = True
            continue
        old_html = git("show", f"{ref}:{rel}")
        if not old_html:
            print(f"[new ] {rel}: new chapter (no baseline).")
            continue
        old, new = measure(old_html), measure(new_path.read_text(encoding="utf-8"))
        drops = {k: (old[k], new[k]) for k in old if new[k] < old[k]}
        gains = {k: (old[k], new[k]) for k in old if new[k] > old[k]}
        if drops and cid not in allow:
            failed = True
            print(f"[FAIL] {rel}: content decreased")
        elif drops:
            print(f"[warn] {rel}: decrease allowed explicitly")
        else:
            print(f"[ok  ] {rel}")
        for k, (o, n) in drops.items():
            print(f"        - {k}: {o} -> {n}")
        for k, (o, n) in gains.items():
            print(f"        + {k}: {o} -> {n}")
    if failed:
        print("\nQuality ratchet failed: content may only increase. See AGENTS.md, section 1.")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
