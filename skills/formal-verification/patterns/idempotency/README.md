# Idempotent request / duplicate delivery

Method: TLA+ ([spec](Idempotency.tla), [config](Idempotency.cfg)).

| Item | Content |
| ---- | ------- |
| Models | A client or network delivering keyed requests up to `MaxDeliveries` times; a handler that records processed keys |
| Invariants | `AtMostOnce` (one side effect per key), `EffectNeedsRequest`, `TypeOK` |
| Liveness | `EveryRequestHandled` under weak fairness on `Handle` |
| Assumptions | The key is chosen by the client and stable across retries; the processed-key store and the side effect commit atomically; keys never expire during the retry window |
| Seeded mutant | Replace `IF k \in processed` with `IF FALSE` (no dedupe) -> `AtMostOnce` violated |
| Known limits | No key expiry, no concurrent handlers racing on the same key, no partial commit between store and effect |

Adapt: map `Keys` to the real idempotency key, `effects` to the external side
effect (charge, email, row). If the store and the effect are not atomic, add an
intermediate state and a crash action between them; the invariant must still hold.
Implementation tests: duplicate request returns the first response; concurrent
duplicates produce one effect (property or integration test).

Last checked: TLC 2.19, `Keys = {k1, k2}`, `MaxDeliveries = 3`: 100 distinct
states, no error; mutant detected (exit 12).
