# Bounded retry with give-up and reconciliation

Method: TLA+ ([spec](Retry.tla), [config](Retry.cfg)).

| Item | Content |
| ---- | ------- |
| Models | Attempts that succeed, fail before reaching the remote, or time out after the remote applied; give-up after `MaxAttempts`; reconciliation |
| Invariants | `Bounded`, `AtMostOnce` (remote dedupes by key), `HonestOutcome` (succeeded means applied, failed means not applied), `TypeOK` |
| Liveness | `Terminates` under weak fairness |
| Assumptions | The remote dedupes by a stable request key; the remote can be asked what happened; backoff timing and jitter do not change correctness (they are load concerns, tested separately) |
| Seeded mutant | Replace `IF applied THEN effects ELSE effects + 1` with `effects + 1` (no remote dedupe) -> `AtMostOnce` violated (timeout then success) |
| Known limits | One request; no concurrent callers; no circuit breaker; reconciliation itself never fails |

Implementation tests: a timeout after the remote applied ends `succeeded` after
reconciliation, never a second effect; give-up never reports `failed` for an applied effect.

Last checked: TLC 2.19, `MaxAttempts = 3`: 11 distinct states, no error; mutant detected (exit 12).
