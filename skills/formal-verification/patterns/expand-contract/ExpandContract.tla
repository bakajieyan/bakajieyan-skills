--------------------------- MODULE ExpandContract ---------------------------
(* Rolling schema migration: expand -> dual-write deploy -> backfill ->    *)
(* read-new deploy -> contract. Instances upgrade one at a time and may     *)
(* roll back while the old column still exists.                            *)
CONSTANT Instances

VARIABLES schema, backfilled, version

vars == <<schema, backfilled, version>>

Versions == {"v1", "v2", "v3"}  \* v1 old only; v2 writes both, reads old; v3 new only

Uses(v) == CASE v = "v1" -> {"old"}
             [] v = "v2" -> {"old", "new"}
             [] v = "v3" -> {"new"}

TypeOK ==
    /\ schema \subseteq {"old", "new"}
    /\ backfilled \in BOOLEAN
    /\ version \in [Instances -> Versions]

Init ==
    /\ schema = {"old"}
    /\ backfilled = FALSE
    /\ version = [i \in Instances |-> "v1"]

Expand ==
    /\ schema = {"old"}
    /\ schema' = {"old", "new"}
    /\ UNCHANGED <<backfilled, version>>

DeployDualWrite(i) ==
    /\ "new" \in schema
    /\ version[i] = "v1"
    /\ version' = [version EXCEPT ![i] = "v2"]
    /\ UNCHANGED <<schema, backfilled>>

\* Copy existing rows only once no instance writes the old column alone.
Backfill ==
    /\ ~backfilled
    /\ "new" \in schema
    /\ \A i \in Instances : version[i] # "v1"
    /\ backfilled' = TRUE
    /\ UNCHANGED <<schema, version>>

DeployReadNew(i) ==
    /\ backfilled
    /\ version[i] = "v2"
    /\ version' = [version EXCEPT ![i] = "v3"]
    /\ UNCHANGED <<schema, backfilled>>

\* Dropping the old column is a separate step after every instance reads new.
Contract ==
    /\ "old" \in schema
    /\ \A i \in Instances : version[i] = "v3"
    /\ schema' = {"new"}
    /\ UNCHANGED <<backfilled, version>>

RollbackReadNew(i) ==
    /\ version[i] = "v3"
    /\ "old" \in schema
    /\ version' = [version EXCEPT ![i] = "v2"]
    /\ UNCHANGED <<schema, backfilled>>

\* Returning to old-only writes is safe only before the backfill.
RollbackDualWrite(i) ==
    /\ version[i] = "v2"
    /\ ~backfilled
    /\ version' = [version EXCEPT ![i] = "v1"]
    /\ UNCHANGED <<schema, backfilled>>

Next ==
    \/ Expand \/ Backfill \/ Contract
    \/ \E i \in Instances :
        DeployDualWrite(i) \/ DeployReadNew(i) \/ RollbackReadNew(i) \/ RollbackDualWrite(i)

Spec == Init /\ [][Next]_vars

ColumnsExist == \A i \in Instances : Uses(version[i]) \subseteq schema

ReadNewNeedsBackfill == \A i \in Instances : version[i] = "v3" => backfilled

NoOldOnlyWriterAfterBackfill == backfilled => \A i \in Instances : version[i] # "v1"
=============================================================================
