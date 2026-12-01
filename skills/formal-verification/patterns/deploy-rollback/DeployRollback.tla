--------------------------- MODULE DeployRollback ---------------------------
(* Canary deploy of an immutable artifact with approval, health probes and *)
(* rollback. The recorded outcome must match what is actually serving.     *)
VARIABLES serving, health, approved, canaryPassed, record

vars == <<serving, health, approved, canaryPassed, record>>

TypeOK ==
    /\ serving \in {"old", "canary", "new"}
    /\ health \in {"unknown", "healthy", "failing"}
    /\ approved \in BOOLEAN
    /\ canaryPassed \in BOOLEAN
    /\ record \in {"none", "success", "rolled_back"}

Init ==
    /\ serving = "old"
    /\ health = "unknown"
    /\ approved = FALSE
    /\ canaryPassed = FALSE
    /\ record = "none"

Approve ==
    /\ ~approved
    /\ approved' = TRUE
    /\ UNCHANGED <<serving, health, canaryPassed, record>>

StartCanary ==
    /\ serving = "old"
    /\ record = "none"
    /\ serving' = "canary"
    /\ health' = "unknown"
    /\ UNCHANGED <<approved, canaryPassed, record>>

Probe ==
    /\ serving \in {"canary", "new"}
    /\ health' \in {"healthy", "failing"}
    /\ canaryPassed' = (canaryPassed \/ (serving = "canary" /\ health' = "healthy"))
    /\ UNCHANGED <<serving, approved, record>>

Promote ==
    /\ serving = "canary"
    /\ health = "healthy"
    /\ approved
    /\ serving' = "new"
    /\ UNCHANGED <<health, approved, canaryPassed, record>>

Rollback ==
    /\ serving \in {"canary", "new"}
    /\ health = "failing"
    /\ serving' = "old"
    /\ record' = "rolled_back"
    /\ UNCHANGED <<health, approved, canaryPassed>>

RecordSuccess ==
    /\ serving = "new"
    /\ health = "healthy"
    /\ record = "none"
    /\ record' = "success"
    /\ UNCHANGED <<serving, health, approved, canaryPassed>>

Next == Approve \/ StartCanary \/ Probe \/ Promote \/ Rollback \/ RecordSuccess

Spec == Init /\ [][Next]_vars

PromotionNeedsApproval == serving = "new" => approved

PromotionNeedsHealthyCanary == serving = "new" => canaryPassed

SuccessMeansServingNew == record = "success" => serving = "new"

RollbackMeansServingOld == record = "rolled_back" => serving = "old"
=============================================================================
