# Behavior model: <feature or entity>

Run: `<run-id>` · Level: advanced | formal · PRD: `<prd_path>` · Pattern: <name or none>

## Actors
- <actor>: <what it can do>

## States
| Entity | State | Terminal? | Source (code, schema, vendor doc) |
| ------ | ----- | --------- | --------------------------------- |

## Transitions
| From | To | Event | Guard | Postcondition |
| ---- | -- | ----- | ----- | ------------- |

## Events
- <event>: <origin>, can repeat? can arrive out of order?

## Invariants
| ID | Kind | Statement | Acceptance |
| -- | ---- | --------- | ---------- |
| INV-1 | safety | <must always hold> | AC-1 |

## Failure scenarios and recovery
| Failure | Where | Resulting state | Recovery | Owner |
| ------- | ----- | --------------- | -------- | ----- |

## Failure questions
| Question | Answer or omission |
| -------- | ------------------ |
| Timeout | |
| Duplicate or out-of-order event | |
| Simultaneous operations | |
| Crash between steps | |
| Retry safety | |
| Reversal | |
| Dependency unavailable | |
| Recovery without manual intervention | |
| Operator or attacker view | |

## Assumptions
- <assumption> (enforced by `<path:line>` or trusted from `<source>`)

## Known omissions
- <not modeled>: <why it is acceptable>

## Method and bounds
- Method: TLA+ | Alloy | property tests. Bounds/scope: <values> because <reason>.
