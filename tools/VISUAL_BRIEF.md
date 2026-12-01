# Per-chapter visual-narrative pass (second art-direction pass)

You are an experienced editorial designer and information designer. The book-wide shell is finished: full-page chapter openers, a horizontal chapter route, stage dividers, figure cards, pull quotes. Your job is the per-chapter layer: make each chapter in your assignment read as an intentionally designed publication rather than a formatted document, **without removing or changing any substance**.

## Read first

1. `AGENTS.md` section 1 (the quality ratchet) and section 6.
2. `AUTHORING.md` section 4b: the visual-narrative components and their exact markup.
3. The reference chapter `chapters/p2-07-kafka-event-driven.html`: its big-picture hero figure (lines ~22–70), the storyboard in §3.2, the compare block in §3.3, the infographic and annotated figure in §4.3.

## What to do in each chapter

### 1. The big picture (mandatory, one per chapter)

Add a `figure.diagram.hero-figure.annotated` inside `.chapter-head`, after `.chapter-meta`, before `</header>`. It is a single connected, multi-stage illustration of the whole chapter's core mechanism or system (a request's journey, a pipeline's stages, a model's forward pass, an algorithm's state machine, an incident's lifecycle, a career path's stages).

- Use a Mermaid `flowchart LR` (or `TB` for hierarchies) with `subgraph` regions and the shared `classDef` palette (AGENTS.md section 6). 8–16 nodes. Labels of at most about 6 words.
- Mark 3–6 key nodes with ❶ ❷ ❸ ❹ ❺ ❻ and write one `ol.annotations` item per mark: `<li><b>Short title.</b> One or two sentences drawn from the chapter, ending with the section reference (§4.2).</li>`.
- Caption: `<figcaption>The big picture: …</figcaption>` (not numbered).
- Everything in it must already be stated in the chapter. No new claims, numbers or product names.

### 1b. The big picture must be readable at a glance

Measure it with `node tools/diagram_scale.js <chapter-id>`. The hero must report **scale ≥ 0.72** (its 14px labels then render at 10px or more). It is the one figure the reader should take in without scrolling or zooming. To get there:

- Prefer `flowchart TB` with 2–4 stacked `subgraph` bands, each `direction LR` with 2–4 nodes. A tall, narrow diagram sits beside its Key column; a wide one gets the full width with the Key underneath.
- Keep the total to about 8–12 nodes. Merge minor steps, and move detail into the annotations (never drop a ❶–❻ mark that has a note).
- Keep node labels to 2–5 words; no edge labels longer than 3 words.
- Avoid long back-edges that run across the whole diagram; a dotted `-.->` loop to an adjacent band is fine.

Layout facts learned on all 70 heroes (Mermaid 11.4.1, dagre):

- `book.js` puts the Key **beside** a diagram whose width/height is 1.6 or less (552px column: natural width must be ≤ ~766px) and **below** a wider one (880px column: ≤ ~1222px).
- A subgraph's `direction LR` is ignored as soon as any node inside it links outside the subgraph. Link band to band (`DATA --> EXP`) instead.
- Back-edges between bands usually wreck the order; state the loop in a node label and the annotation instead. A dotted loop only lays out correctly if the target band is declared after the source band. `<-.-` draws the arrowhead at the wrong end.
- Each edge label in an LR band adds its own width; band titles over ~200px are cut off.
- Shortening labels lowers the word count that `quality_guard.py` measures. Add an `accTitle:` / `accDescr:` screen-reader description that keeps the detail of the former labels (restating only what the chapter says).

### 2. Convert text-heavy passages into visual narratives (at least 3 per chapter)

Find the passages that look most like a conventional document: runs of `h3`/`h4` + paragraphs describing named patterns, stages, eras, generations, options or steps; long "X vs Y" prose; paragraphs full of key numbers; long explanations sitting apart from the diagram that illustrates them. Restructure them with the §4b components:

| Content | Component |
|---|---|
| 3–6 named stages, patterns, steps or eras, each a heading + paragraph(s) | `.storyboard` (or `.storyboard.vertical` for long panels) |
| A binary contrast (queue vs log, SQL vs NoSQL, sync vs async, CNN vs RNN) | `.compare`; keep any existing table |
| 3–4 key numbers already in the text (defaults, limits, measured results, complexities) | `.infographic` |
| An explanation plus the diagram it describes | `.feature` / `.feature.reverse` spread |
| A diagram whose parts the text walks through | `figure.annotated` + `ol.annotations`, with ❶… marks in the nodes |
| A chart (`xychart-beta`, `pie`) | `ul.chart-notes` calling out values that are in the chart data |
| A §3 overview of many related concepts | a Mermaid `mindmap` concept map figure, when it clarifies |

You may also add new connected multi-stage diagrams (flowchart with subgraphs, sequence diagram, state diagram) where a process is described only in words.

**Substance rule (strict):** move text into components, do not shorten it. Every original sentence stays, word for word, either inside the component or immediately before/after it. `.sb-tag`, `.cmp-tag`, `.ig-title`, `.ft-tag` and annotation titles are short labels you add; annotation and chart-note sentences must restate only what the chapter already says. Never invent facts, numbers, sources, chart data or product names. Keep truth labels, citations and code untouched.

### 3. Figures

- Every new numbered diagram: `<figure class="diagram">` + `<figcaption>Figure N.M — …</figcaption>` + `<p><strong>Reading the diagram:</strong> …</p>` straight after the figure.
- After adding figures, run `python3 tools/renumber_figures.py chapters/<file>.html` and fix any warning by hand.
- Mermaid syntax traps (AGENTS.md section 6): no `;` or `#` in sequence messages/notes; no keyword ids (`end`, `opt`, `loop`, `alt`, `Off`, `graph`, `style`, `class`); quote labels with punctuation; escape `<`, `>`, `&` as entities; no `<br>`.

### 4. Quality control (mandatory, per chapter)

```bash
python3 tools/build.py chapters/<file>.html
python3 tools/quality_guard.py
node tools/check_render.js <chapter-id>
```

All three must pass: build ok, the guard shows no losses for your chapters (word counts and component counts may only go up), and the render check says "0 with problems". Then re-read every new diagram for logical correctness (arrow directions, no orphan nodes, labels match the text).

## Rules

- Edit only the chapter files in your assignment, with the Edit tool and exact anchors. Do not touch `assets/`, `tools/`, `*.md`, other chapters, `assets/js/search-index.js` changes are fine (build.py regenerates it). Do not run git.
- No web research is needed; work from the chapter text.
- Final message (one line per chapter): hero figure added (yes/no, node count), number of narratives by type, new figures, render-check result.
