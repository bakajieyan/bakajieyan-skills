---------------------------- MODULE ShipWorkflow ----------------------------
(* Run-level gates of /ship phases 0-11. Advance guards mirror the router  *)
(* (hooks/lib/ship-run.mjs); the other actions are events that can occur  *)
(* out of order: critique, amendment, audit, waiver, findings, verdicts.   *)
(* stale and auditCurrent are facts about the world, not router state:     *)
(* they let invariants catch a router that trusts outdated evidence.       *)
EXTENDS Naturals

Levels == {"standard", "advanced", "formal"}

VARIABLES phase, level, riskFive, prdBlock, prdApproved, modelDone,
          modelBlock, waived, riskApproved, reviewOpen, verdict,
          releaseAuth, released, closed, stale, auditCurrent

gates == <<level, riskFive, prdBlock, prdApproved, modelDone, modelBlock,
           waived, riskApproved, reviewOpen, verdict, releaseAuth, released, closed>>

facts == <<stale, auditCurrent>>

vars == <<phase, gates, facts>>

TypeOK ==
    /\ phase \in 0..11
    /\ level \in Levels
    /\ verdict \in {"none", "pass", "fail"}
    /\ {riskFive, prdBlock, prdApproved, modelDone, modelBlock, waived, riskApproved,
        reviewOpen, releaseAuth, released, closed, stale, auditCurrent} \subseteq BOOLEAN

Init ==
    /\ phase = 0
    /\ level \in Levels
    /\ riskFive \in BOOLEAN
    /\ prdBlock = FALSE
    /\ prdApproved = FALSE
    /\ modelDone = FALSE
    /\ modelBlock = FALSE
    /\ waived = FALSE
    /\ riskApproved = FALSE
    /\ reviewOpen = FALSE
    /\ verdict = "none"
    /\ releaseAuth = FALSE
    /\ released = FALSE
    /\ closed = FALSE
    /\ stale = FALSE
    /\ auditCurrent = FALSE

ModelGateOpen == level = "standard" \/ (modelDone /\ (~modelBlock \/ waived))

CanLeave(p) ==
    CASE p = 4 -> prdApproved /\ ~prdBlock
      [] p = 7 -> ModelGateOpen /\ (~riskFive \/ riskApproved)
      [] p = 9 -> ~reviewOpen
      [] p = 10 -> verdict = "pass"
      [] OTHER -> TRUE

\* Entering execute (7 -> 8) changes code, so any earlier verdict is stale.
Advance ==
    /\ phase < 11
    /\ CanLeave(phase)
    /\ phase' = phase + 1
    /\ stale' = IF phase = 7 THEN TRUE ELSE stale
    /\ UNCHANGED <<gates, auditCurrent>>

CritiquePRD ==
    /\ phase = 4
    /\ prdBlock' \in BOOLEAN
    /\ UNCHANGED <<phase, level, riskFive, prdApproved, modelDone, modelBlock, waived,
                   riskApproved, reviewOpen, verdict, releaseAuth, released, closed, facts>>

ApprovePRD ==
    /\ phase = 4
    /\ ~prdBlock
    /\ prdApproved' = TRUE
    /\ UNCHANGED <<phase, level, riskFive, prdBlock, modelDone, modelBlock, waived,
                   riskApproved, reviewOpen, verdict, releaseAuth, released, closed, facts>>

\* A material amendment changes the PRD: the router must clear approval, the
\* model audit, any waiver and the verdict. The PRD change itself is a fact.
Amend ==
    /\ phase \in 5..10
    /\ phase' = 4
    /\ prdApproved' = FALSE
    /\ modelDone' = FALSE
    /\ modelBlock' = FALSE
    /\ waived' = FALSE
    /\ verdict' = "none"
    /\ stale' = TRUE
    /\ auditCurrent' = FALSE
    /\ UNCHANGED <<level, riskFive, prdBlock, riskApproved, reviewOpen,
                   releaseAuth, released, closed>>

AuditModel ==
    /\ phase = 7
    /\ level # "standard"
    /\ modelDone' = TRUE
    /\ modelBlock' \in BOOLEAN
    /\ auditCurrent' = TRUE
    /\ UNCHANGED <<phase, level, riskFive, prdBlock, prdApproved, waived, riskApproved,
                   reviewOpen, verdict, releaseAuth, released, closed, stale>>

Waive ==
    /\ phase = 7
    /\ modelBlock
    /\ ~waived
    /\ waived' = TRUE
    /\ UNCHANGED <<phase, level, riskFive, prdBlock, prdApproved, modelDone, modelBlock,
                   riskApproved, reviewOpen, verdict, releaseAuth, released, closed, facts>>

ApproveRisk ==
    /\ riskFive
    /\ ~riskApproved
    /\ riskApproved' = TRUE
    /\ UNCHANGED <<phase, level, riskFive, prdBlock, prdApproved, modelDone, modelBlock,
                   waived, reviewOpen, verdict, releaseAuth, released, closed, facts>>

Review ==
    /\ phase = 9
    /\ reviewOpen' \in BOOLEAN
    /\ UNCHANGED <<phase, level, riskFive, prdBlock, prdApproved, modelDone, modelBlock,
                   waived, riskApproved, verdict, releaseAuth, released, closed, facts>>

FixRound ==
    /\ phase = 9
    /\ reviewOpen
    /\ reviewOpen' = FALSE
    /\ stale' = TRUE
    /\ UNCHANGED <<phase, level, riskFive, prdBlock, prdApproved, modelDone, modelBlock,
                   waived, riskApproved, verdict, releaseAuth, released, closed, auditCurrent>>

Verify ==
    /\ phase = 10
    /\ verdict = "none"
    /\ verdict' \in {"pass", "fail"}
    /\ stale' = FALSE
    /\ UNCHANGED <<phase, level, riskFive, prdBlock, prdApproved, modelDone, modelBlock,
                   waived, riskApproved, reviewOpen, releaseAuth, released, closed, auditCurrent>>

ReturnToExecute ==
    /\ phase = 10
    /\ verdict = "fail"
    /\ phase' = 8
    /\ verdict' = "none"
    /\ stale' = TRUE
    /\ UNCHANGED <<level, riskFive, prdBlock, prdApproved, modelDone, modelBlock,
                   waived, riskApproved, reviewOpen, releaseAuth, released, closed, auditCurrent>>

AuthorizeRelease ==
    /\ phase = 11
    /\ ~releaseAuth
    /\ releaseAuth' = TRUE
    /\ UNCHANGED <<phase, level, riskFive, prdBlock, prdApproved, modelDone, modelBlock,
                   waived, riskApproved, reviewOpen, verdict, released, closed, facts>>

Release ==
    /\ phase = 11
    /\ releaseAuth
    /\ ~released
    /\ released' = TRUE
    /\ UNCHANGED <<phase, level, riskFive, prdBlock, prdApproved, modelDone, modelBlock,
                   waived, riskApproved, reviewOpen, verdict, releaseAuth, closed, facts>>

\* Release disposition may be not-requested; closing does not imply deployment.
Close ==
    /\ phase = 11
    /\ ~closed
    /\ closed' = TRUE
    /\ UNCHANGED <<phase, level, riskFive, prdBlock, prdApproved, modelDone, modelBlock,
                   waived, riskApproved, reviewOpen, verdict, releaseAuth, released, facts>>

Next ==
    \/ Advance \/ CritiquePRD \/ ApprovePRD \/ Amend \/ AuditModel \/ Waive
    \/ ApproveRisk \/ Review \/ FixRound \/ Verify \/ ReturnToExecute
    \/ AuthorizeRelease \/ Release \/ Close

Spec == Init /\ [][Next]_vars

ApprovedBeforePlanning == phase >= 5 => prdApproved /\ ~prdBlock

ModelGateBeforeExecute == phase >= 8 => ModelGateOpen

CurrentAuditBeforeExecute == phase >= 8 /\ level # "standard" => auditCurrent

RiskApprovedBeforeExecute == phase >= 8 /\ riskFive => riskApproved

ReviewCleanBeforeVerify == phase >= 10 => ~reviewOpen

FreshPassBeforeRelease == phase = 11 => verdict = "pass" /\ ~stale

ReleaseNeedsAuthorization == released => releaseAuth /\ verdict = "pass"

ClosedMeansVerified == closed => phase = 11 /\ verdict = "pass" /\ prdApproved
=============================================================================
