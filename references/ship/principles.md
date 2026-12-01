# Engineering principles

Short rules that shape decisions during a run. When one changes a choice, name it
in `design.json`, the unit receipt or the decision trail, with the choice it
changed. Cite only principles that actually shaped the decision.

## Core

| Principle | Apply when | Rule |
| --------- | ---------- | ---- |
| Laziness protocol | Sizing a diff, tempted by a new layer | Prefer deletion and the smallest change that solves the problem |
| Foundational thinking | Before writing logic | Choose the data shape and what concurrent actors share first; downstream code follows |
| Redesign from first principles | A new requirement meets an old design | Shape it as if the requirement had always existed, rather than bolting it on |
| Attack the premise | Two fixes sharing one premise failed the same check | Write the premise down and test it directly before a third fix |
| Subtract before you add | Sequencing an addition or rewrite | Remove dead code, redundant validation and stubs first |
| Minimize reader load | Code is hard to trace | Collapse one-caller wrappers, shrink mutable scope, count hidden state |
| Outcome-oriented execution | A planned multi-phase migration | Converge on the target; no throwaway compatibility states between phases |
| Experience first | Product or scope trade-off | Fewer polished behaviors over more rough ones |
| Exhaust the design space | A decision with no precedent | Build two or three cheap prototypes and compare before committing |
| Build the lever | Repetitive or bulk work, or a check a reviewer must rerun | Write the script, codemod or generator; the tool is the evidence |
| Iterate on intent, not code | Output misses what was meant | Amend the PRD or brief and regenerate; do not steer code through a long back-and-forth |
| Decide reversible things fast | A decision blocks work | Two-way doors proceed on the recommendation and are confirmed later; deliberate on one-way doors |

## Architecture

| Principle | Apply when | Rule |
| --------- | ---------- | ---- |
| Model the domain | Stateful or branch-heavy logic | Encode it in one structure (state machine, typed model, table) instead of scattered conditionals |
| Boundary discipline | Validation, errors, adapters | Guard at system boundaries; trust internal types; keep business logic pure |
| Type system discipline | Designing types or signatures | Make illegal states unrepresentable; parse external data at the boundary; handle every variant |
| Make operations idempotent | Commands, jobs, lifecycle steps, retries | The same end state regardless of partial earlier runs |
| Migrate callers, then delete legacy APIs | A new internal API beside an old one | Move every caller and delete the old API in the same wave; published external contracts still follow expand/contract |
| Separate before serializing shared state | Concurrent writers to one file, branch, key or record | Remove the sharing first; serialize only when one writer is a real invariant |

## Verification

| Principle | Apply when | Rule |
| --------- | ---------- | ---- |
| Prove it works | Before calling anything done | Check the real artifact on the matching surface; "it compiles" or a self-report is not proof |
| Specify, then verify | Critical behavior (state, concurrency, money, ownership) | Give it an explicit model with invariants and a way to check the implementation respects them; a passing model is not completeness |
| Fix root causes | Debugging | Fix where the system first went wrong; a guard is a fix only when the state it handles is legitimate |
| Sequence verifiable units | Multi-step work, commits and stacked PRs | Small units that each end in a passing check, ordered so the history proves itself |
| Test behavior, not implementation | Writing or keeping a test | Assert what users of the code observe, so internals can change without breaking the test |
| Explain the number | Any measured speedup, regression or eval score | Name the limiter and rule out measuring the wrong work; see [work types](work-types.md#performance) |
| Fast feedback first | Choosing how a unit proves itself | Run the cheapest check that can fail first; local deterministic fakes over live services; see [validation](validation.md#fast-feedback-first) |

## Delegation and meta

| Principle | Apply when | Rule |
| --------- | ---------- | ---- |
| Guard the context window | Large outputs, fan-out | Route bulk reading to workers; keep summaries and paths in the parent |
| Prototype before asking | A fork a run could settle | Run the experiment; ask the human only product or preference questions |
| Encode lessons in structure | Writing the same instruction twice | Turn it into a check, schema field, lint or script instead of more prose |
| Feed, don't babysit | Dispatching any worker | Give the goal, the self-check commands, the bar and a budget, then leave it alone until it returns |
| Earn a place in context | Adding or keeping a steering line | Each line must change what the agent does; ask what context was missing after every mistake, and prune after model upgrades |
| Slow down to speed up | Agents keep failing in one area | Invest in the environment first (errors, tools, local fakes, structure, types) through [readiness](on-ramps.md#readiness) |
