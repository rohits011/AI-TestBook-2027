# Instructions for AI tools

Read [`AGENTS.md`](../AGENTS.md) at the repository root before making any change. It holds all the conventions for this textbook. Then read [`AUTHORING.md`](../AUTHORING.md) for the exact HTML markup of a chapter.

The most important rule, from AGENTS.md section 1:

**The quality ratchet.** The depth, completeness and accuracy of the book may only increase. Never delete, shorten, summarise or simplify existing explanations, code, diagrams, exercises, interview answers, quiz questions, takeaways, case studies or references. Never invent facts, numbers, sources or chart data. Correct errors by replacing them with sourced, accurate content.

Before committing, all three must pass:

```bash
python3 tools/build.py
python3 tools/quality_guard.py
node tools/check_render.js <changed-chapter-ids>
```

The GitHub Action "Book quality checks" runs the same checks on every push and pull request. A change that loses content fails unless the commit message carries an explained `Quality-Allow: <chapter-id>` exception (see AGENTS.md section 1).
