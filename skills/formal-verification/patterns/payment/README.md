# Payment state machine with UNKNOWN and reconciliation

Method: TLA+ ([spec](Payment.tla), [config](Payment.cfg)).

| Item | Content |
| ---- | ------- |
| Models | Local status (PENDING, PROCESSING, UNKNOWN, SUCCEEDED, FAILED, EXPIRED, CANCELLED, REFUND_PENDING, REFUNDED) versus gateway truth (`decided`, `captured`); client timeout; duplicate webhooks; reconciliation; refund |
| Invariants | `SuccessMeansCaptured`, `FailureMeansNotCaptured`, `RefundNeedsCapture`, `AtMostOneRefund`, `TypeOK` |
| Liveness | `UnknownResolves` under weak fairness on gateway decision and reconciliation |
| Assumptions | The gateway eventually decides; webhooks and polling report gateway truth; refunds always settle; the states are illustrative and must be mapped to the real gateway |
| Seeded mutants | (1) Drop `decided` from `Reconcile` -> `FailureMeansNotCaptured` violated (timeout, early reconcile, late capture). (2) Let a webhook overwrite any status -> `AtMostOneRefund` violated (refunded payment re-opened and refunded again) |
| Known limits | Single payment; partial refunds, chargebacks and capture-after-authorization are not modeled |

Worked lesson: the first draft let the gateway decide only while the local status
was unsettled. Both mutants passed, which exposed the model, not the code, as wrong:
a real gateway decides on its own clock. The fix (`submitted` flag, refund counter)
is what made the invariants meaningful. Run the mutants every time the model changes.

Last checked: TLC 2.19, `MaxWebhooks = 2`: 21 distinct states, no error; both mutants detected (exit 12).
