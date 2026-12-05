# Work-type procedures

`ticket.json` `work_type` selects one section below. The section adds steps to the
phases in the [command](../../commands/ship.md); it does not replace PRD approval,
review or verification. Cite [principles](principles.md) by name when they shape a
choice.

## Feature

1. Trace the affected subsystem end to end before planning.
2. Name the data shape and the structure that organizes it (state machine, typed
   model, table) before any logic. Record it in `design.json` `shape`.
3. When the change crosses a function or module boundary, sketch two different
   shapes (types, signatures, module boundaries) and pick the one where each piece
   of state has one owner, each task has one way to do it, and callers need to know
   least. Record both and the reason in `design.json` `shapes`. A large or contested
   shape goes to an arena: two or more independent attempts on different models,
   one picked by rubric, the best parts of the others folded in.
4. Write the throughput checkpoint in the slice proposal (see
   [ship-slice](../../agents/ship-slice.md)).
5. Verify on the surface a user touches. Wrong-surface or inconclusive is not a pass.

## Bug

Every shipped line traces to runtime evidence. A change that "might help" is a
hypothesis, not a fix, and does not ship. When evidence refutes a hypothesis,
revert what it motivated.

Redact first: every command, output and captured artifact shown in a receipt writes
`<REDACTED>` for secrets, loops read credentials from the environment, and captured
artifacts are quoted only for the lines that carry the signal.

1. **Build a tight loop that goes red.** This is most of the work. Find one command
   that drives the real bug path and asserts the user's exact symptom on the matching
   surface (UI, CLI, API, job): a failing test at the seam that reaches it, an HTTP
   script against a dev server, a CLI run diffed against a known-good snapshot, a
   headless browser script, a replayed captured payload, a throwaway harness, a fuzz
   loop, a `git bisect run` harness or a differential run of two versions. Tighten it
   until it is fast (seconds), deterministic (seeded time, RNG, filesystem, network)
   and agent-runnable. A flaky bug needs a pinned, high reproduction rate, not a clean
   one. A human-only trigger uses a [wizard](human-steps.md#wizard)-style script so
   the loop stays structured. No red-capable command, no hypothesis: if one cannot be
   built, return `env` with what was tried and what access or artifact would unblock
   it. Record expected vs actual and the loop command in `ticket.json`.
2. **Minimise.** Cut inputs, callers, config, data and steps one at a time, re-running
   the loop, until every remaining element is load-bearing.
3. **Hypothesise.** List 3-5 ranked, falsifiable hypotheses, seeded by a trace of the
   subsystem and the change history, each stating its prediction ("if X, changing Y
   makes it disappear"). Record the list in the receipt and trail before testing; the
   parent may add it to the next form, but work does not block on an answer.
4. **Instrument and eliminate.** Each probe maps to one prediction and changes one
   variable. Prefer a debugger, then targeted logs tagged with a unique prefix
   (`[DEBUG-a4f2]`) at boundaries that separate hypotheses. Binary-search: take the
   split that removes the most remaining space. Performance regressions measure a
   baseline and bisect instead of logging. Confirm the surviving mechanism before
   planning the fix.
5. **Fix at the root cause, test first.** Turn the minimised repro into a failing
   test at a correct seam, one that exercises the real bug pattern as the call site
   produces it, and commit it before the fix so history shows it failing then
   passing. When a red was forced by mutating code or a fixture, `diff` against a
   pristine copy to prove the mutation landed. No correct seam is itself a finding:
   record it for the retro instead of writing a shallow test that gives false
   confidence. Ship the smallest fix the evidence justifies.
6. **Verify and clean up** on the same surface: the original, un-minimised loop now
   passes and the receipt pastes failing-then-passing output. Unit tests show branch
   behavior, not bug absence. Grep the debug prefix to zero, delete or park throwaway
   harnesses, and state the confirmed hypothesis in the commit or PR.

## Performance

Record the claim you expect to ship before measuring ("export is 30% faster at p50
on the 60k-row dataset"). Measure the baseline on the base revision first. Vet every
number with these questions, each answered from a run:

1. **What limits it?** Name the limiter (CPU, I/O, lock, load generator) from a
   profile in a separate, unreported run.
2. **Was every side tuned like production?** Release build, production flags,
   pools, cache state, same data and versions. An untuned side picks no winner.
3. **Does it break a physical limit?** Bandwidth, cores, or the share of time the
   changed piece took. A result past a limit measured something else.
4. **Did anything error?** Count failures and check outputs are correct.
5. **Does it reproduce?** At least five alternating runs per side; report median and
   range. A gap inside run-to-run variation is no measurable difference.
6. **Does it matter end to end?** Measure the path a user waits on.
7. **Did the work happen inside the timed region?** Rule out lazy, skipped or
   discarded work.

Verdict: faster, slower, no measurable difference, or inconclusive (when the
limiter is unknown, a side was untuned, or questions 4 and 7 were not checked).
Keep one primary number in the PR; put runs and ranges in an evidence file.

## Refactoring

Behavior is preserved and proven unchanged: characterize current behavior with tests
or golden output before moving code. Subtract dead code first. Migrate every caller
of an internal API and delete the old one in the same change. Prefer a script or
codemod for repeated edits and keep it as evidence.

A **wide refactor** (one mechanical change, such as a renamed column or retyped
shared symbol, that breaks every call site at once) cannot land as one green
vertical slice. Slice it expand, migrate, contract: add the new form beside the old,
migrate callers in batches sized by blast radius (per package or directory), each a
unit depending on the expand, then delete the old form in a unit depending on every
batch. When batches cannot stay green alone, they share the run's delivery branch and
all block a final integrate-and-verify unit; green is promised only there.

## Prototype (decision spike)

A prototype exists only to make one named decision: which layout, interaction,
behavior, timing or approach. No decision, no prototype. The question picks the
branch; when it is ambiguous and nobody is reachable, pick the branch matching the
surrounding code (a backend module means logic, a page means UI) and state the
assumption at the top of the prototype.

- **Logic or state model:** one self-contained HTML file (plain HTML, CSS and JS, no
  build, no server) that a non-developer opens by double-click. It shows a labelled
  state panel, always-available free-play buttons for every action, and tabbed guided
  walkthroughs, each a scenario with the ordered buttons to press. Keep the pure logic
  in a portable module that could lift into real code; the HTML shell is throwaway.
- **UI:** several radically different variants on one route that follows the
  project's routing convention, switched by a URL search param and a floating bottom
  bar, or [ship-prototype](../../agents/ship-prototype.md) when screen references
  are needed.

Both branches start from one command or a double-click, keep state in memory (a
database the question is about gets a scratch copy named for wiping), skip tests and
polish, and render the full relevant state after every action or variant switch.
Name files so nobody mistakes them for production code. Observe each alternative on
the matching surface and return the variants, the evidence, the trade-offs and a
recommendation.

The output is the decision, never shippable code. Capture it twice: the verdict and
the question it settled go into the trail, the PRD or an ADR; the prototype itself is
committed as a primary source on a throwaway `prototype/<name>` branch, out of the
delivery branch, linked from the run or ticket. The delivery branch keeps only the
validated decision.
