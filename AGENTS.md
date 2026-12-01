# AGENTS.md: conventions for AI tools and contributors

This repository is **AI-Era Software Engineering**, an interactive HTML textbook: 72 chapters in 13 parts, plus a 12-month roadmap and a reference library. It takes an experienced Java/Spring Boot engineer through:

- system design
- DSA
- Python
- Go
- ML and deep learning
- LLM engineering
- data engineering
- MLOps
- security
- cloud-native engineering
- capstone projects

This file is the **entry point for any AI tool** (Claude Code, Codex, Cursor, Copilot, Gemini, Aider, …) asked to update, extend or fix the book. Read it fully before editing anything. Then read [`AUTHORING.md`](AUTHORING.md), the exact HTML markup contract.

> If anything in this file conflicts with a request to "make it shorter", "simplify" or "clean up", section 1 wins. Ask the person before reducing anything.

---

## 1. The quality ratchet (mandatory, non-negotiable)

**Quality and quantity of knowledge in this book may only go up, never down.** Every change must leave each chapter at least as deep, complete, accurate and well explained as it was before, and preferably better.

### Never do these

1. Never delete or shorten explanations, sections, subsections, examples, worked numbers, code, diagrams, charts, tables, exercises, solutions, interview Q&As, quiz questions, key takeaways, case studies, references or truth labels.
2. Never replace a full explanation with a summary, a bullet fragment, a "see X" link, or "left as an exercise".
3. Never turn a written-out interview answer or exercise solution into clipped notes.
4. Never simplify a technical explanation by removing the hard part. Make the hard part clearer instead.
5. Never remove the Java/Spring Boot bridge box, the intuition-first explanation of a formula, or the "Reading the diagram" paragraph after a figure.
6. Never invent facts, statistics, benchmarks, quotes, prices, version numbers, URLs, case studies or chart data.
7. Never change the meaning of existing content unless it is factually wrong (see the next list).
8. Never remove or rename a chapter file, a section `id`, or a TOC entry. Links and search depend on them.

### What you may do

| Change | Allowed when |
|---|---|
| Add content | Always, if it meets the quality bar in section 4. |
| Rewrite a passage | Only if the new version keeps every fact, step and example of the old one and is clearer, more accurate or deeper. |
| Correct an error | When a statement is wrong or outdated, replace it with the correct, sourced statement. Don't just delete it. Keep useful history: "Before Kafka 4.0, … ; since 4.0, …". Say what you corrected in the commit message. |
| Move content | Moving text to a better section, or into a list, table, callout or diagram, is fine if nothing is lost. |
| Split a diagram | Splitting one overloaded diagram into two clearer ones is fine. The guard sees diagram count go up, not down. |

### The guard enforces this

`tools/quality_guard.py` compares every edited chapter with the last commit. It fails if any of these went down:

- words
- sections
- diagrams
- widgets
- code blocks
- tables
- exercises
- interview Q&As
- quiz questions
- takeaways
- references
- truth labels
- callouts

You must run it before committing (section 7).

**CI enforces it too.** The GitHub Action `.github/workflows/quality.yml` runs all three checks on every push to `main` and on every pull request:

- structure, and whether the search index is up to date;
- the quality ratchet;
- browser rendering.

A change that loses content fails the build.

**Exceptions.** For a genuine, explained exception, such as removing a factually wrong paragraph that is replaced elsewhere:

- Locally, run the guard with `--allow <chapter-id>`.
- For CI, add this line to the commit message, together with the reason:

  ```
  Quality-Allow: <chapter-id>
  ```

  Several chapters can be listed, separated by commas. The exception covers only the chapters named; any other chapter that loses content still fails. Never use it to shorten or simplify content.

---

## 2. Who the book is for, and how it is written

- **Reader:** a backend engineer with about 5 years of Java/Spring Boot experience who also reads Python and Go, aiming for senior, staff and principal roles.
- **Never teach beginner material:** no syntax tutorials, loops, OOP basics, or basic CRUD/REST.
- **Anchor in Spring Boot:** every new concept starts from what the reader already knows in Java/Spring (the bridge box), then explains:
  - why that is not enough;
  - the modern approach;
  - where Python and Go fit;
  - how it is done in production;
  - when to use it and when **not** to.
- **Depth of a premium textbook:**
  - Benchmarks: Kleppmann (*DDIA*), Alex Xu, Géron, Goodfellow, Chip Huyen.
  - If a topic has subtopics, every subtopic is explained, not just named.
  - Chapters run about 9,000–29,000 words, code included.
- **Intuition first, then formalism:**
  - Explain every formula in plain words, with a concrete numeric example, **before** its KaTeX form.
  - Explain every diagram in a "Reading the diagram" paragraph right after it.
- **Original words only:** use reference books as reading, not as text to copy. Never reproduce copyrighted text, figures or exercises. Paraphrase interview questions; never copy LeetCode/GFG problem statements verbatim.
- **Voice:**
  - Clear, direct and confident; prose rather than fragments.
  - British or American spelling: match the chapter you are editing.
  - Bold the key term at the point it is defined.
  - Avoid filler and marketing language.
- **Security content is defensive only:**
  - Explain an attack only as far as needed to prevent it.
  - Pair every vulnerable example with the secure version.
  - Labs run against local targets the reader owns.

---

## 3. Facts, sources and truth labels

Every claim that a reader might rely on is either sourced or labelled. Use these inline tags (styles already exist):

| Tag | Use for |
|---|---|
| `<span class="tag fact">Verified</span>` | Backed by a cited, linked source you have actually checked. |
| `<span class="tag illus">Illustrative</span>` | Made-up numbers or scenarios for teaching (estimates, sample outputs, example costs). |
| `<span class="tag opinion">Opinion</span>` | Engineering judgement or recommendations. |
| `<span class="tag version">Version-sensitive · checked Mon YYYY</span>` | Versions, defaults, limits, prices, model names. Use the real month and year when you checked. |

Rules:

- **Verify version-sensitive facts against current official sources** (docs, release notes, pricing pages) before writing them. When you update one, update its "checked" date.
- **Case studies** link to the company's own engineering blog, paper or talk. If you can't find the original, drop the claim or label it Illustrative.
- **Don't mark something Verified unless you checked it** in this session. "From memory" is never Verified.
- **Charts and figures use only numbers already in the text,** with the same labels. Never extrapolate or round misleadingly.
- **Further reading:** real resources only, with working links.

---

## 4. Chapter contract (summary; full markup in AUTHORING.md)

Every chapter is `chapters/<id>.html`, where `<id>` matches an entry in `assets/js/toc.js`. It has these **17 sections, in this order, with these exact ids**:

`introduction` · `history` · `fundamentals` · `internals` · `architecture` · `math` · `code` · `applications` · `case-studies` · `tradeoffs-limits` · `tradeoffs` · `mistakes` · `production` · `exercises` · `interview` · `knowledge-check` · `further-reading`

Each section's `<h2>` starts with its number: `<h2>7. Code: …</h2>`. The site turns that number into the coloured stage badge.

### Minimums per chapter

The validator warns below these. Existing chapters are far above them, and you must not reduce anything.

| Item | Minimum |
|---|---|
| Java bridge box (`<div class="bridge">`) | 1, in §1 |
| Diagrams or widgets | 2 |
| Exercises, each with a `<details class="solution">` worked solution | 4 |
| Interview Q&As (`<details class="qa">`) with full model answers, across Conceptual, Architecture, Coding, Scenario and Behavioral | 8 |
| Quiz questions (`.quiz` with valid `data-answer`) | 5 |
| Real external links in §17 Further reading | 4 |

The chapter's `ul.takeaways` in §16 matters twice: the site also shows its first five items as the "At a glance" card on the chapter's opening page. Keep takeaways complete, accurate and self-contained.

---

## 5. Code conventions

- **Order of languages:** Java 21 / Spring Boot first where relevant, then Python and Go, using code tabs (`<div class="code-tabs">` with `<pre data-lang="Java|Python|Go">`).
- **Code must be complete and runnable:** imports, package declarations, and versions where relevant. Mark partial snippets explicitly ("partial: helpers omitted").
- **Compile or run new code whenever the toolchain is available:**
  - Java: `javac`/`java` on JDK 21.
  - Python: `python3`.
  - Go: `go run`, `go vet`, and `-race` for concurrency examples.
  - SQL: DuckDB, if installed.
- If you can't run something, say so in the text or label the output Illustrative. Never present invented output as captured.
- **HTML-escape inside `<code>`, `<pre class="ascii">` and Mermaid:** `<` → `&lt;`, `>` → `&gt;`, `&` → `&amp;`. Java generics, `i < n` and Go's `<-ch` are the usual breakages.
- **Always set the language class:** `language-java`, `language-python`, `language-go`, `language-sql`, `language-yaml`, `language-bash`, and so on.
- **Use current versions:** Spring Boot 4.x, Spring AI 2.x, Java 21, current Go and Python releases. Check before you write them, and tag them Version-sensitive.

---

## 6. Diagrams, charts and visual design

The book-wide design system lives in `assets/css/book.css` (section "EDITORIAL DESIGN SYSTEM v3 · Midnight Editorial") and `assets/js/book.js`. **Chapters contain content only:** no `<style>`, no inline `style=""`, no extra `<script>`.

### The design system and how chapter markup drives it

**Art direction:** a premium technical handbook crossed with an editorial magazine.

| Element | Choice |
|---|---|
| Large headings | Fraunces (display serif) |
| Body text | Inter (sans) |
| Lede paragraph | Source Serif 4 |
| Code | JetBrains Mono |
| Palette | Midnight navy, charcoal, warm white, muted blue, teal and amber |
| Layout | Asymmetric grid: a reading column plus a margin column on wide screens |

All fonts are vendored in `assets/vendor/fonts/` (OFL licences included).

`book.js` builds the page compositions **from ordinary chapter markup**, so you get them by writing the standard components correctly. Nothing is added to the source files.

| You write (AUTHORING.md) | Reader sees |
|---|---|
| `.chapter-head` with `h1`, `.lede`, `.chapter-meta` | Full-page midnight **chapter opener**: outlined amber chapter numeral, large white display title, serif lede beside the prerequisites/outcomes column, counts of figures, exercises, Q&As and quizzes, and a horizontal **chapter route** of all 17 sections grouped into the five stages |
| `figure.diagram.hero-figure` in `.chapter-head` (AUTHORING.md §4b) | **The big picture**: a wide annotated illustration overlapping the bottom of the opener. Every chapter should have one. |
| `.storyboard`, `.infographic`, `.compare`, `.feature`, `figure.annotated` + `ol.annotations`, `ul.chart-notes` (AUTHORING.md §4b) | Visual narratives: connected numbered panels, big-number infographics, side-by-side contrasts, asymmetric text-and-figure spreads, numbered diagram keys and chart call-outs. They reformat existing content; they never replace it. |
| §16 `ul.takeaways` | Its first five items become the **At a glance** band on the opening spread |
| The first chapter of a part | A full-bleed midnight **part opener** listing the part's chapters |
| `<h2>N. Title</h2>` in each section | Stage label, large serif numeral, display-serif title. A full-width **stage divider** (Understand → Build → Apply → Practice → Explore) opens each new stage. |
| First `<p>` of §1 | Drop cap |
| `.bridge` with its six `dt`/`dd` pairs | A two-panel spread. The first two pairs, "What you already know" and "Why that is not enough", form **Where you are**; the other four form **Where you are going**. Keep the six-pair order. |
| `<figure class="diagram">` followed immediately by `<p><strong>Reading the diagram:</strong> …</p>` | A wide figure card with a type label (Architecture, Sequence, Decision, Lifecycle, Timeline, Chart, Interactive), a figure number, and the reading paragraph as its **How to read this figure** annotation panel. Keep the reading paragraph directly after the figure, and start it with `<strong>Reading the …:</strong>`. |
| A figure whose Mermaid is `xychart-beta` or `pie` | **Chart + insight panel** layout: chart on the left; the caption and reading notes on the right |
| A plain `<ol>` (no class) inside a section | A connected **numbered step sequence**. Use `<ol>` only for genuinely ordered steps; use `<ul>` for unordered points. |
| `.callout.note` / `.callout.tip` under about 500 characters, with no code, table or list | A **side note** in the margin column on wide screens |
| `.callout.insight` | An editorial **pull quote** with a large amber quotation mark. Keep insights to one or two strong sentences. |
| `.exercise-title` like "Exercise 3 · Intermediate" | The difficulty becomes a colour-coded badge: Foundational / Intermediate / Advanced / Expert |
| `.qa-kind` | A colour-coded chip per kind (Conceptual, Architecture, Scenario, Coding, Behavioral) |
| `ul.refs` with `.ref-kind` | A **library-card grid**, colour-coded by kind |
| Tables with three or more columns | Comparison-matrix style with a highlighted first column. Numeric cells are right-aligned automatically; `<strong>` marks the recommended cell. |
| Code blocks | Dark charcoal "editor" panels in both themes; `data-file` adds a title bar |

When you change `assets/css/book.css` or `assets/js/book.js`, render every page (`node tools/check_render.js`) and look at screenshots in light and dark mode, at desktop width (≥1420px shows the margin column) and phone width.

### Choose the right diagram type

| Content | Diagram |
|---|---|
| Multi-actor process (request flow, OAuth, saga, incident) | `sequenceDiagram`, or a swimlane `flowchart LR` with one `subgraph` per actor |
| System or architecture | `flowchart` with `subgraph` tiers: client / edge / services / data / infra, trust zones, regions |
| Choice or "when to use which" | Decision tree: diamond nodes `{Question?}` with labelled yes/no edges, and no missing branches |
| Lifecycle | `stateDiagram-v2` |
| History (§2) | `timeline`. Every chapter has one; extend it rather than replacing it. |
| Data model | `erDiagram` |
| Numeric data from the text | `xychart-beta` (bar/line) or `pie`, with the exact values and units, and the source's label carried into the caption |

### Colour-code flowchart stages with the shared classes

Use these classes and no others:

```
classDef client fill:#e8eef8,stroke:#2b5ba8,color:#0f1c2e
classDef service fill:#e3f1f2,stroke:#0e7c86,color:#0f1c2e
classDef data fill:#fbf0dc,stroke:#a9690e,color:#0f1c2e
classDef infra fill:#eeebf7,stroke:#5b4a9e,color:#0f1c2e
classDef risk fill:#f8e6e3,stroke:#b03a32,color:#0f1c2e
classDef decision fill:#ffffff,stroke:#0f1c2e,color:#0f1c2e
```

### Diagram rules

- **Figure markup:** every diagram or widget sits in `<figure class="diagram">` with a `<figcaption>` that starts "Figure N.M — …", followed by a "Reading the diagram" paragraph.
- **Figure numbering:** keep the scheme the chapter already uses. Most use `Figure C.M`, where C is the chapter number within its part; Part 8 uses `Figure 8.C.N`. Number figures sequentially in reading order. After inserting a figure, renumber the ones after it and update every in-text "Figure …" reference.
- **Node labels:** at most about 6 words per node; put detail in the caption. Use `flowchart LR` for pipelines and `flowchart TB` for hierarchies. Split an overloaded diagram rather than letting edges cross everywhere.
- **Correctness:** arrows connect the correct stages, every decision has all its branches, and there are no orphan nodes.
- **Mermaid syntax traps** that have broken this book before:
  - no `;` or `#` inside `sequenceDiagram` messages or `Note` text;
  - never use a Mermaid keyword as a participant, node or subgraph id (`end`, `opt`, `loop`, `alt`, `Off`, `graph`, `style`, `class`);
  - quote labels containing punctuation: `A["Label (detail)"]`;
  - don't use `<br>` or raw `<`/`>` (escape them);
  - a bare `(("+"))` node renders as "Unsupported markdown"; write `(("plus"))` or quote it.
- **Charts** inherit the book palette automatically. Only add an `%%{init}%%` colour override if you need specific colours, and check it in dark mode.

### Breaking up walls of text

Four or more consecutive plain paragraphs with no visual should be restructured:

- pull the key point into `<div class="callout insight">`;
- turn enumerations into lists or tables;
- add a diagram.

- convert a run of named stages or patterns into a `.storyboard`, a binary contrast into a `.compare`, key numbers already in the text into an `.infographic`, or an explanation plus its diagram into a `.feature` spread (AUTHORING.md §4b).

Never delete sentences while doing this. After adding figures, run `python3 tools/renumber_figures.py chapters/<file>.html`.

### Interactive widgets

There are 20 interactive widgets (list in AUTHORING.md §5). Embed them with `<div class="widget" data-widget="NAME"></div>` inside a figure, plus a "What to try" paragraph. New widgets go in `assets/js/widgets*.js` and need a design and code review of their own.

---

## 7. Workflow: updating or adding a topic

When someone asks you to update a topic:

1. **Locate it.** Search the chapters (`grep -rn -i "<topic>" chapters/`) or the TOC (`assets/js/toc.js`). A topic often touches several chapters; update all the places it belongs, and cross-link them (`<a href="p2-07-kafka-event-driven.html">…</a>`).
2. **Read before you write.** Read the relevant sections in full, plus the chapter's §1 bridge box and §16 takeaways, so the new material fits the chapter's voice, numbering and examples.
3. **Research.** Verify current facts in official docs and primary sources (section 3).
4. **Edit additively,** with targeted edits at exact anchors. Never regenerate or rewrite a whole chapter file. For a substantial new subtopic, add all of these where they belong, not just one paragraph:
   - explanation in §3 Fundamentals or §4 Internals;
   - a diagram if it helps, in §5;
   - maths, intuition first, in §6;
   - code in §7;
   - a common mistake in §12;
   - production notes in §13;
   - an exercise with a full solution in §14;
   - an interview Q&A with a full answer in §15;
   - a takeaway and a quiz question in §16;
   - a reference in §17.
5. **Validate structure:**
   ```bash
   python3 tools/build.py
   ```
   This validates all chapters (sections, escaping, quiz answers, Mermaid lint) and **regenerates the search index** (`assets/js/search-index.js`). Commit the regenerated index with your change.
6. **Check the quality ratchet:**
   ```bash
   python3 tools/quality_guard.py
   ```
   It must print no `[FAIL]` lines.
7. **Check rendering in a real browser:**
   ```bash
   npm install --no-save playwright && npx playwright install chromium   # first time only
   node tools/check_render.js <chapter-id> [...]
   ```
   It must end with `0 with problems`. It catches Mermaid diagrams that fail to render, widget failures, KaTeX errors and layout overflow, none of which `build.py` can see.
8. **Look at it.** Open the page (`python3 -m http.server 8000`, then <http://localhost:8000>) in light and dark mode, at desktop and phone width.
9. **Commit** with a message that says what was added or corrected, in which chapters, and which sources were used. Add a `Quality-Allow: <chapter-id>` line, with the reason, only for a justified exception (section 1).
10. **Push and check CI.** The "Book quality checks" workflow must pass. If it fails, fix the cause. Never weaken a check, edit the guard, or add `Quality-Allow` to get a green build.

### Adding a new chapter

1. Add an entry to `assets/js/toc.js` in the right part: `{ id: "p2-13-new-topic", title: "…", mins: 90 }`.
2. Create `chapters/p2-13-new-topic.html` from the skeleton in AUTHORING.md §1, with all 17 sections.
3. Meet the full quality bar of the existing chapters in that part, not just the minimums.
4. Link to it from related chapters and, if it changes the study plan, from `chapters/roadmap.html`.
5. Run the full workflow above.

To add a placeholder for a chapter that will be written later, add `planned: true` to its TOC entry and give the page `data-status="planned"`. This keeps it out of validation and search.

---

## 8. Review and redesign procedures

- **Coverage review:** `tools/REVIEW_BRIEF.md` describes how the book was audited against real interview questions at five levels, from beginner to principal (results in `reviews/`). Use it to audit any part again after major updates. New gaps must be fixed by **adding** content.
- **Visual pass:** `tools/DESIGN_BRIEF.md` describes the per-chapter visual standard (diagram upgrades, charts from real data, breaking up walls of text).

---

## 9. Repository map

```
index.html                 cover, contents, reading conventions (home page)
chapters/<id>.html         one file per chapter, plus roadmap.html and references.html
assets/css/book.css        design system (base layer + EDITORIAL DESIGN SYSTEM v3)
assets/js/toc.js           table of contents, the single source of chapter order
assets/js/book.js          shell: navigation, search, quizzes, chapter openers, Mermaid theme
assets/js/widgets*.js      interactive simulations
assets/js/search-index.js  generated by tools/build.py (commit it)
assets/vendor/             highlight.js, Mermaid, KaTeX, fonts (vendored; works offline)
tools/build.py             validator + search-index generator (Python 3, no dependencies)
tools/quality_guard.py     quality ratchet: fails if a chapter lost content
tools/check_render.js      headless-browser render check (Playwright)
.github/workflows/quality.yml  CI: runs all three checks on every push to main and every PR
tools/REVIEW_BRIEF.md      interview-coverage review procedure
tools/DESIGN_BRIEF.md      per-chapter visual design procedure
reviews/                   coverage review reports
AUTHORING.md               exact HTML markup contract for chapters
DEPLOY_FIREBASE.md         deployment guide (firebase.json is ready)
```

Do not edit `assets/vendor/`, and do not weaken `tools/quality_guard.py`, `tools/build.py`, `tools/check_render.js` or the CI workflow to make a change pass. Change `assets/css`, `assets/js` and `index.html` only when a request is about the platform or design itself, and then re-check every page with `node tools/check_render.js`.

---

## 10. Final checklist (paste into your reply when you finish)

- [ ] Nothing removed or shortened; `tools/quality_guard.py` passes.
- [ ] Every new claim is sourced or labelled; versions carry a fresh "checked" date.
- [ ] New code compiled or run, or clearly marked as not run.
- [ ] New diagrams explained, numbered in sequence, and use the shared classes.
- [ ] Related chapters cross-linked; exercises, Q&As, takeaways and quiz updated where the topic warrants it.
- [ ] `python3 tools/build.py`: no errors; search index regenerated.
- [ ] `node tools/check_render.js <chapters>`: 0 with problems.
- [ ] Looked at in light and dark mode, desktop and phone.
- [ ] The "Book quality checks" GitHub Action passes.
