# Single-owner task lease

Method: TLA+ ([spec](Lease.tla), [config](Lease.cfg)). This is the shape of `/ship`
worker leases: reattach on a recent heartbeat, redelegate only a confirmed-dead worker.

| Item | Content |
| ---- | ------- |
| Models | A coordinator dispatching one task to workers; lease expiry; worker crash; reattach; redelegate; finish |
| Invariants | `SingleWriter` (at most one active worker), `ActiveIsOwner`, `TypeOK` |
| Assumptions | "Alive" is observable (heartbeat, process status) before redelegation; a crashed worker never resumes writing; the coordinator is the only writer of `owner` |
| Seeded mutant | Delete `/\ ~alive[owner]` from `Redelegate` -> `SingleWriter` violated (Start, Expire, Redelegate) |
| Known limits | Liveness is not checked (a worker may hold the task forever); clock skew and split-brain coordinators are out of scope |

The key fact the model makes explicit: a lease expiring says nothing about whether
the process stopped. Implementation tests: an expired lease with a recent heartbeat
reattaches; an expired lease with a live worker never starts a second one.

Last checked: TLC 2.19, three workers: 56 distinct states, no error; mutant detected (exit 12).
