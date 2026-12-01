# OKF write (consuming repo)

Use the OKF v0.2 shape below. `/ship` writes durable, proven knowledge for the next run; it does not require an external format document or context skill. No second tree, pack dump or session transcript.

## Home (discover first)

| Prefer if present | Else create |
| ----------------- | ----------- |
| `Knowledge/index.md` · `knowledge/index.md` · `docs/knowledge/index.md` · `okf/index.md` | **`Knowledge/index.md`** |

One root. Never add `Knowledge/` beside an existing other root.

## Init

No OKF root → copy [`init/knowledge-index.md`](init/knowledge-index.md) → `Knowledge/index.md`.

Bundle-root `index.md` frontmatter is only `okf_version: "0.2"`. No `type` / `title` on the index. Body = headings + `* Title - description`. Keep existing valid metadata/content; do not mass-rewrite an existing bundle.

## Execute (new backend role files)

When the unit adds a `.port` / `.adapter` / `.repository` / `.gateway` / `.use-case` / `.entity` / `.value-object` (or repo suffix equivalent):

1. Concept id = bundle-relative path minus `.md`. Reuse an existing concept for the module; otherwise create `<discovered-root>/<slug>.md` (slug = unit ID kebab). `Knowledge/` is only the fallback root.
2. Concept frontmatter (`type` required; `okf_version` only on root index):

```yaml
---
type: Module
title: <unit title>
description: <one sentence>
tags: [backend, <layer>]
generated: { by: process:ship-execute, at: <ISO-8601> }
status: stable
---
```

Body: structural table `layer | path | suffix`, using real repository paths only.
Include a short source/evidence pointer for non-obvious decisions; never paste code,
secrets or user data. Public usage docs remain separate.

3. Append one index bullet if missing: `* title - <description>`. Link the concept from that title using the bundle's existing convention; verify the target resolves.
4. Commit with the unit.

**Skip:** UI-only · no new backend role file · `docs_only` · concept already lists the same paths (tighten, ⊥ duplicate).

**Phase 10 backstop:** if new backend role paths are missing from knowledge, parent adds them in the same shape (`generated.by: process:ship`), then includes that diff in final validation/review. Do not bypass these checks for a late documentation write.

## Domain glossary and ADRs

The glossary is the project's shared language; agents name variables, tests, PRD
sections and PR text with its terms. ADRs record hard-to-reverse decisions and the
reason behind them. Both are separate from the OKF bundle: discover them, never
duplicate one into the other.

| Prefer if present | Else create when the first term or decision lands |
| ----------------- | ------------------------------------------------- |
| `GLOSSARY-MAP.md` pointing at per-context `GLOSSARY.md` files; root `GLOSSARY.md`; `docs/adr/`, `src/*/docs/adr/`; an ADR home the existing knowledge root already names | Root `GLOSSARY.md` and `docs/adr/` |

A legacy `CONTEXT.md` or `CONTEXT-MAP.md` is the same thing under an older name;
use it and propose the rename in a form rather than creating a second glossary.

**Who writes:** Phase 3 clarify rounds and Phase 5 plan, inline as decisions land,
in the run's commits. Execute only reads them.

**Glossary entry:**

```markdown
**<Term>**:
<one-sentence definition in domain words, not implementation words>
_Avoid_: <synonyms that caused confusion>
```

Add a `## Relationships` bullet when terms relate, and a `## Flagged ambiguities`
bullet when one word was doing several jobs: name each meaning and which term won.
Challenge a fuzzy or overloaded term in the next form before recording it.

**ADR:** one file per decision, `docs/adr/<NNNN>-<slug>.md`, numbered after the
highest existing one. Title states the decision; body gives the context, the
decision, the options rejected and the consequences or invariants it creates. Write
one only when the decision is hard to reverse, surprising without its reason, or
the result of a real trade-off. A superseding ADR links the old one and marks it
superseded; the old text stays.

## Learn

Error patterns qualify only after a blocked or recurrent failure; the
[retro](../../agents/ship-retro.md) owns the write. Reuse an existing
error-patterns page or AGENTS learned facts; otherwise create one Playbook concept
under the discovered knowledge root. Record symptom -> cause -> guard -> proving
test/source, at most three deduplicated patterns. Index the chosen sink from that
same root. No clean-run diary, NIT collection, compliance claims or unverified lesson.

Preserve useful existing facts. Correct stale paths when proven; merge duplicates
rather than adding competing pages. Other durable discoveries (entrypoints, package
boundaries, verified commands) update the existing repository map/agent entry.
