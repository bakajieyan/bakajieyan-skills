------------------------------ MODULE Payment ------------------------------
(* Local payment status versus the gateway's truth. Client timeouts lead to *)
(* UNKNOWN, resolved only by webhook or reconciliation after the gateway    *)
(* decides. Duplicate webhooks never move a settled status.                 *)
EXTENDS Naturals

CONSTANT MaxWebhooks

VARIABLES status, submitted, decided, captured, refunds, webhooks

vars == <<status, submitted, decided, captured, refunds, webhooks>>

Statuses == {"PENDING", "PROCESSING", "UNKNOWN", "SUCCEEDED", "FAILED",
             "EXPIRED", "CANCELLED", "REFUND_PENDING", "REFUNDED"}

Unsettled == {"PROCESSING", "UNKNOWN"}

TypeOK ==
    /\ status \in Statuses
    /\ submitted \in BOOLEAN
    /\ decided \in BOOLEAN
    /\ captured \in BOOLEAN
    /\ refunds \in Nat
    /\ webhooks \in 0..MaxWebhooks

Init ==
    /\ status = "PENDING"
    /\ submitted = FALSE
    /\ decided = FALSE
    /\ captured = FALSE
    /\ refunds = 0
    /\ webhooks = 0

Resolved == IF captured THEN "SUCCEEDED" ELSE "FAILED"

Submit ==
    /\ status = "PENDING"
    /\ status' = "PROCESSING"
    /\ submitted' = TRUE
    /\ UNCHANGED <<decided, captured, refunds, webhooks>>

Expire ==
    /\ status = "PENDING"
    /\ status' = "EXPIRED"
    /\ UNCHANGED <<submitted, decided, captured, refunds, webhooks>>

Cancel ==
    /\ status = "PENDING"
    /\ status' = "CANCELLED"
    /\ UNCHANGED <<submitted, decided, captured, refunds, webhooks>>

\* The gateway decides on its own clock, whatever the local status says.
GatewayDecide ==
    /\ submitted
    /\ ~decided
    /\ decided' = TRUE
    /\ captured' \in BOOLEAN
    /\ UNCHANGED <<status, submitted, refunds, webhooks>>

Timeout ==
    /\ status = "PROCESSING"
    /\ status' = "UNKNOWN"
    /\ UNCHANGED <<submitted, decided, captured, refunds, webhooks>>

\* Webhooks may repeat; only an unsettled status takes the gateway's answer.
Webhook ==
    /\ decided
    /\ webhooks < MaxWebhooks
    /\ webhooks' = webhooks + 1
    /\ status' = IF status \in Unsettled THEN Resolved ELSE status
    /\ UNCHANGED <<submitted, decided, captured, refunds>>

\* Poll the gateway; it can answer only once it has decided.
Reconcile ==
    /\ status = "UNKNOWN"
    /\ decided
    /\ status' = Resolved
    /\ UNCHANGED <<submitted, decided, captured, refunds, webhooks>>

RequestRefund ==
    /\ status = "SUCCEEDED"
    /\ status' = "REFUND_PENDING"
    /\ UNCHANGED <<submitted, decided, captured, refunds, webhooks>>

RefundSettled ==
    /\ status = "REFUND_PENDING"
    /\ status' = "REFUNDED"
    /\ refunds' = refunds + 1
    /\ UNCHANGED <<submitted, decided, captured, webhooks>>

Next ==
    \/ Submit \/ Expire \/ Cancel \/ GatewayDecide \/ Timeout
    \/ Webhook \/ Reconcile \/ RequestRefund \/ RefundSettled

Spec == Init /\ [][Next]_vars /\ WF_vars(GatewayDecide) /\ WF_vars(Reconcile)

SuccessMeansCaptured ==
    status \in {"SUCCEEDED", "REFUND_PENDING", "REFUNDED"} => captured

FailureMeansNotCaptured ==
    status \in {"FAILED", "EXPIRED", "CANCELLED"} => ~captured

RefundNeedsCapture == refunds > 0 => captured

AtMostOneRefund == refunds <= 1

UnknownResolves == (status = "UNKNOWN") ~> (status # "UNKNOWN")
=============================================================================
