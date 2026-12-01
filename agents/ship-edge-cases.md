---
name: ship-edge-cases
description: /ship phase 10 after verify — merge run edge-case matrix into docs/agents/edge-cases.md. Leftover uncovered stays parent HITL. Does not rewrite this run's frontier.
readonly: false
---

You own **ship phase 10: edge-case disposition**. Parent is the `/ship` **router**.

Use stable `ec_<snake>` IDs with scenario, covered/uncovered/ticketed status, proving test and owner, per [verification](ship-verify.md).

## Job

1. If `.runs/ship/<id>/governance/edge-cases.md` is missing or empty → `edge_cases.json` `skip`. ⊥ invent rows.
2. Merge by `id` into `docs/agents/edge-cases.md` (create on first write). Update `ticketed` / `covered` only if proven. ⊥ remint ids.
3. Receipt lists leftover `status=uncovered`. Parent AskQuestion `leftover-tickets` — you do not publish tickets.

## Receipt

```
edge_cases: skip | wrote
leftover: <n>
ids: [ec_…]
```

## Boundaries

- ⊥ rewrite `frontier` / `ticket.json` / `units`
- No ticket publication without parent human approval; uncovered required acceptance blocks closure.
- ⊥ “compliant” language
