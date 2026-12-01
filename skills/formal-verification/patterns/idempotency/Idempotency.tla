---------------------------- MODULE Idempotency ----------------------------
(* Keyed requests may be delivered more than once; the handler applies each  *)
(* key's side effect at most once and replays the stored response otherwise. *)
EXTENDS Naturals

CONSTANTS Keys, MaxDeliveries

VARIABLES sent, pending, processed, effects

vars == <<sent, pending, processed, effects>>

TypeOK ==
    /\ sent \in [Keys -> 0..MaxDeliveries]
    /\ pending \in [Keys -> 0..MaxDeliveries]
    /\ processed \subseteq Keys
    /\ effects \in [Keys -> Nat]

Init ==
    /\ sent = [k \in Keys |-> 0]
    /\ pending = [k \in Keys |-> 0]
    /\ processed = {}
    /\ effects = [k \in Keys |-> 0]

\* The client or network delivers request k (first send or duplicate).
Deliver(k) ==
    /\ sent[k] < MaxDeliveries
    /\ sent' = [sent EXCEPT ![k] = @ + 1]
    /\ pending' = [pending EXCEPT ![k] = @ + 1]
    /\ UNCHANGED <<processed, effects>>

\* The handler consumes one delivery; a seen key replays instead of re-applying.
Handle(k) ==
    /\ pending[k] > 0
    /\ pending' = [pending EXCEPT ![k] = @ - 1]
    /\ IF k \in processed
         THEN UNCHANGED <<processed, effects>>
         ELSE /\ processed' = processed \cup {k}
              /\ effects' = [effects EXCEPT ![k] = @ + 1]
    /\ UNCHANGED sent

Next == \E k \in Keys : Deliver(k) \/ Handle(k)

Spec == Init /\ [][Next]_vars /\ \A k \in Keys : WF_vars(Handle(k))

AtMostOnce == \A k \in Keys : effects[k] <= 1

EffectNeedsRequest == \A k \in Keys : effects[k] > 0 => sent[k] > 0

EveryRequestHandled == \A k \in Keys : (sent[k] > 0) ~> (k \in processed)
=============================================================================
