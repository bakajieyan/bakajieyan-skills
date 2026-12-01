------------------------------- MODULE Lease -------------------------------
(* Single-owner task lease. A lease expiring does not stop the process that   *)
(* held it, so ownership moves to a new worker only after the old one is      *)
(* confirmed stopped; otherwise the old worker reattaches.                    *)
EXTENDS Naturals, FiniteSets

CONSTANTS Workers, NoOne

ASSUME NoOne \notin Workers

VARIABLES owner, live, alive, active

vars == <<owner, live, alive, active>>

TypeOK ==
    /\ owner \in Workers \cup {NoOne}
    /\ live \in BOOLEAN
    /\ alive \in [Workers -> BOOLEAN]
    /\ active \in [Workers -> BOOLEAN]

Init ==
    /\ owner = NoOne
    /\ live = FALSE
    /\ alive = [w \in Workers |-> FALSE]
    /\ active = [w \in Workers |-> FALSE]

\* The coordinator dispatches a free task to a fresh worker process.
Start(w) ==
    /\ owner = NoOne
    /\ owner' = w
    /\ live' = TRUE
    /\ alive' = [alive EXCEPT ![w] = TRUE]
    /\ active' = [active EXCEPT ![w] = TRUE]

\* Time passes; the lease lapses while the process may still be running.
Expire ==
    /\ live
    /\ live' = FALSE
    /\ UNCHANGED <<owner, alive, active>>

\* A recent heartbeat proves the same worker is alive: renew, do not replace.
Reattach(w) ==
    /\ owner = w
    /\ ~live
    /\ alive[w]
    /\ live' = TRUE
    /\ UNCHANGED <<owner, alive, active>>

Crash(w) ==
    /\ alive[w]
    /\ alive' = [alive EXCEPT ![w] = FALSE]
    /\ active' = [active EXCEPT ![w] = FALSE]
    /\ UNCHANGED <<owner, live>>

Finish(w) ==
    /\ owner = w
    /\ active[w]
    /\ owner' = NoOne
    /\ live' = FALSE
    /\ active' = [active EXCEPT ![w] = FALSE]
    /\ UNCHANGED alive

\* Hand the task to another worker only when the old owner is confirmed stopped.
Redelegate(w) ==
    /\ owner \in Workers
    /\ w # owner
    /\ ~live
    /\ ~alive[owner]
    /\ owner' = w
    /\ live' = TRUE
    /\ alive' = [alive EXCEPT ![w] = TRUE]
    /\ active' = [active EXCEPT ![w] = TRUE]

Next ==
    \/ Expire
    \/ \E w \in Workers :
        Start(w) \/ Reattach(w) \/ Crash(w) \/ Finish(w) \/ Redelegate(w)

Spec == Init /\ [][Next]_vars

SingleWriter == Cardinality({w \in Workers : active[w]}) <= 1

ActiveIsOwner == \A w \in Workers : active[w] => owner = w
=============================================================================
