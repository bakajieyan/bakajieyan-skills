------------------------------- MODULE Retry -------------------------------
(* Bounded retries against a dependency whose failures are ambiguous: a     *)
(* timeout may arrive after the remote already applied the effect. The      *)
(* remote dedupes by request key, and give-up ends in reconciliation, not   *)
(* a guessed outcome.                                                       *)
EXTENDS Naturals

CONSTANT MaxAttempts

ASSUME MaxAttempts \in Nat \ {0}

VARIABLES attempts, status, applied, effects

vars == <<attempts, status, applied, effects>>

Statuses == {"pending", "gave_up", "succeeded", "failed"}

TypeOK ==
    /\ attempts \in 0..MaxAttempts
    /\ status \in Statuses
    /\ applied \in BOOLEAN
    /\ effects \in Nat

Init ==
    /\ attempts = 0
    /\ status = "pending"
    /\ applied = FALSE
    /\ effects = 0

\* The remote applies the effect once per request key.
Apply ==
    /\ effects' = IF applied THEN effects ELSE effects + 1
    /\ applied' = TRUE

AfterFailure == IF attempts + 1 = MaxAttempts THEN "gave_up" ELSE "pending"

AttemptOk ==
    /\ status = "pending"
    /\ attempts < MaxAttempts
    /\ attempts' = attempts + 1
    /\ Apply
    /\ status' = "succeeded"

\* The request failed before reaching the remote.
AttemptLost ==
    /\ status = "pending"
    /\ attempts < MaxAttempts
    /\ attempts' = attempts + 1
    /\ status' = AfterFailure
    /\ UNCHANGED <<applied, effects>>

\* The remote applied the effect but the response was lost.
AttemptTimeout ==
    /\ status = "pending"
    /\ attempts < MaxAttempts
    /\ attempts' = attempts + 1
    /\ Apply
    /\ status' = AfterFailure

\* After giving up, ask the remote what actually happened.
Reconcile ==
    /\ status = "gave_up"
    /\ status' = IF applied THEN "succeeded" ELSE "failed"
    /\ UNCHANGED <<attempts, applied, effects>>

Next == AttemptOk \/ AttemptLost \/ AttemptTimeout \/ Reconcile

Spec == Init /\ [][Next]_vars /\ WF_vars(Next)

Bounded == attempts <= MaxAttempts

AtMostOnce == effects <= 1

HonestOutcome ==
    /\ status = "succeeded" => effects = 1
    /\ status = "failed" => effects = 0

Terminates == <>(status \in {"succeeded", "failed"})
=============================================================================
