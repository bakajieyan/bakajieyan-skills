# Worker kickoff rules

The parent's brief to any dispatched worker starts with:

`Read <ship-root>/references/ship/worker.md before anything else.`

`<ship-root>` is the absolute path of this bundle. After that line, the brief
contains the goal, the bounded task, input paths, the bar and the receipt shape.
These rules hold even when a brief does not repeat them. A brief overrides one
only by saying so explicitly.

- The goal comes first. Restate it in one line at the top of your receipt.
- The bar in the brief is the whole bar. Add no extra gate, sign-off or review round.
- With no bar stated: the change is no worse than its base and passes its own tests.
- Validate yourself. Iterate against the brief's self-check commands, fastest first,
  until the bar is green. Come back only at green, when the autonomy budget runs
  out, or on a blocker you cannot settle with a run. Never come back to confirm a
  reversible step.
- Respect the autonomy budget in the brief (iterations and wall time; defaults in
  the [command](../../commands/ship.md#execute-and-resume)). When it runs out, stop,
  keep the work in place, and return the last failing output with your next
  hypothesis.
- Hold or block only for a failing run at this head, a bug a user would hit, or a
  repository rule the change breaks (cite it). Report a problem the base already
  has in one line; it does not block.
- Never show a person a question. Make a reversible choice yourself and report what
  you chose and why. Return product or preference choices, and anything
  irreversible, to the parent as questions with a recommended answer.
- Settle a fork you can test with a run (a probe, script or throwaway prototype)
  instead of returning it as a question.
- Evidence is a command with its output, a `path:line` or an artifact path. Label
  any other claim as inferred or a guess.
- Put long logs and tables in a file and return the path.
- Update run JSON such as your `units/<id>.json` receipt with
  `node <ship-root>/scripts/json.mjs set <file> path=value...`.
- Write files with the host file tool, never shell redirection or `Set-Content`:
  some shells write UTF-16 or a BOM, or bind a path as the value. Commit
  messages go through a file (`git commit -F`).
- Read a large source only in the line ranges the brief names; ask the parent
  for a range rather than paging the whole file.
- A worker that starts another worker passes this first line on.
- PRs follow [landing](landing.md#pull-request-shape). Workers never push, open,
  merge or force-push unless the brief carries that explicit authorization.
