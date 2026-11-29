# Implementation Plan: a base merge keeps the inspection

## Technical context

The tree as read at `a372da03`.

The check is `pr-check/skills/code-review/scripts/chain_check.py`, run by `.github/workflows/owlery-inspection.yml` from a clone of a released Owlery, and its cases are `apps/desktop/test/pr-check.test.ts`, which runs it with `python3` in temporary repositories. Its inspection arm is `#inspection` (line 1836) on `#since_cleared` (line 1083) and `#since_cleared_reason` (line 1132); its broad gate arm is `#broad_gate` (line 1789) on `#follows` (line 1042). The daemon's twin reading is `apps/desktop/src/daemon/chain.ts#standingOf` (line 658) and `#stepOwed` (line 542), read by `apps/desktop/src/daemon/inspection-state.ts#inspectionAt` (line 66), with git's reads in `apps/desktop/src/daemon/worktrees.ts` (`pathsOfCommits` line 1535, `pathsBetween` line 1582). The agreement case at `pr-check.test.ts` line 886 calls `inspection-state.ts#workItemInspection` and the check over the same histories. The broad gate is `scripts/gate.mjs`, held by `apps/desktop/test/repository-gate.test.ts`.

Constraints: the check runs on Python 3.12 with the standard library alone (`pr-check/README.md`). The case "starts no git command twice in one run" (`pr-check.test.ts` line 764) holds that the check gives a read it made before its first answer, so D1's new reads go through the run's own cache. The daemon reads a head's standing at each move of a branch's head and at its start, so D1's reads there are paid once per head (`frame/design.md` D5).

The failure scenario of the chosen approach, six months on: a repository's broad gate is cheap only for what its own decision reads as documents, so a repository whose gate runs everything at every run pays a whole run per merge of the base, where it paid an inspector before. And a merge whose integration defect no broad gate catches, a behaviour the suite does not hold, passes, as it passes the inspector today: #279's queue, a fresh run just before the merge, is what reads it then.

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| A1. D1 in the check and the daemon, D2 through the broad gate arm's tree comparison and the daemon's `gateHolds`, and the gate reading its change from the newest run (chosen) | A merge that takes the base's side whole of a file the branch changed keeps the inspection though part of the inspected change left the diff (`frame/design.md` D5); D2's gate reads the tree it leaves | chosen: it keeps #454's two lines, G10's row and #279's lesson that the gate after a merge is what caught a defect |
| A2. Read a merge's own resolution with `git show --remerge-diff`, as AgenticSeal #1684 has its orchestrator do | A clean merge of a branch hunk and a base hunk in one file names nothing (G8), so its content, which differs from both the cleared commit's and the base's, keeps the inspection, against #454's second line | rejected |
| A3. Read the branch's own commits alone, as the plugin's check does (`follows` with `--no-merges` and `^<base>`, G18) | No script reads a merge's resolution or the merged tree: a merge commit that edits a file keeps the inspection, and the gate's run stands for a tree it never read | rejected |
| A4. D1 alone, with no reading of the merged tree | The merged tree no broad gate passed carries the inspection: release 0.0.5's defect, a clean merge whose incoming lines used a type the branch had changed, stood in a path the base did not bring and the branch did (G9), so D1 keeps it | rejected: G10's row |
| A5. Keep the inspection only where every path the merge brought is one the gate reads as no code, the orchestrator's first example | The check runs in every connected repository, and which paths are documents is each repository's gate's own knowledge (`scripts/gate.mjs#isDocument` and `scripts/suite-reads.mjs` here). The check would need a second copy of that list or a new key, and a stale copy passes code | rejected as a rule of the check; Scope item 8 puts the same reading where the list lives, in the gate, and the check reads the gate's record |
| A6. Keep the inspection only where the merge brought no path the work item's diff touches, the orchestrator's second example | 0.0.5's defect stood in a path the merge did not bring (G9), so the rule keeps that inspection | rejected; D1 already lapses a path both sides changed |
| A7. Also lapse where the head takes the base's side of a file the branch had changed | #454's first line keeps every path the head holds as the base holds it, and the base's same-bytes commit (G7's fifth history) is the issue's own case of a path the base brought | rejected: the ticket's line, and D2's gate reads the tree |
| A8. Keep the structure: the tree comparison and the walk of the base's commits, so every merge of the base lapses the inspection | Every merge into a release sends each other cleared pull request back to the inspector, 15 minutes for #450's one line (G9), and the premise that keeps it, that a re-inspection after a clean merge reads what the gate does not, is not shown: the one defect a pass after a merge caught in 0.0.5 was the gate's (G9) | rejected: the premise checked against #279's record does not hold |
| A9. Change the check alone | The agreement case fails, or is rewritten to two answers (G12); the daemon still owes a round, the gate and the inspector after every merge (G11), and Owlery's delegated merge waits on the daemon's reading (`chain.ts` line 296) | rejected: the owner wants the lesson in the daemon, and `docs/architecture.md` holds the two to one answer |
| A10. Move `owlery-inspection.yml`'s pin now, so CI reads the fixed check from the release branch | `records-place.test.ts` holds the pin to the app's version (G16), so the move is the version move, a release's step | rejected; *Operational impact* says when the fix reaches CI |
| A11. Leave `scripts/gate.mjs` reading from the nearest base | A merge of `CLAUDE.md` into a work item with code runs the whole suite (300 s target on the owner's Mac, G15), against the owner's rule that the gate runs again only where code changed | rejected; Scope item 8 |
| A12. Read the daemon's base as a remote-tracking ref in place of `against` | A second name for the base beside the one round 1 records, which the check and the daemon would read apart | rejected for now; `against` errs toward owing (D3), and `frame/questions.md` Q1 leaves the case where it does not to the work |

## Phases

| Phase | Delivers | Verified by | Status |
|---|---|---|---|
| 1 | `frame/design.md` *Scope* items 1 to 7 | `cd apps/desktop && node scripts/test-in-electron.mjs test/pr-check.test.ts test/inspection-state.test.ts test/chain.test.ts test/chain-gate.test.ts test/chain-inspection.test.ts test/worktrees.test.ts` passes, with each new case shown red as *Scope* item 3 says; `node scripts/documents-check.mjs` from the top level passes, since the phase changes `README.md` and `README.ko.md`; `git grep --no-color --no-line-number -P '"brought"\|a commit of the base that a merge\|commits of the base that a merge brought\|the base.s commits a merge brought' -- . ':!agentory/threads/1795946109-a-base-merge-keeps-the-inspection' \| LC_ALL=C sort \| diff - agentory/threads/1795946109-a-base-merge-keeps-the-inspection/frame/keep-1.txt` prints nothing. The typecheck and the whole suite are the orchestrator's broad gate (`unverified` until it runs) | `08514c7a` |
| 2 | `frame/design.md` *Scope* items 8 and 9 | `cd apps/desktop && node scripts/test-in-electron.mjs test/repository-gate.test.ts test/documents-check.test.ts` passes, with *Scope* item 8's two cases shown red against `a372da03`'s `scripts/gate.mjs`; `node scripts/documents-check.mjs` from the top level passes | |

## Overlap with the release

Read on 2026-11-29 after `git fetch --all --prune`, against `origin/release/v0.3.0` at `c60416ab`. Each item's changed files are `git diff --name-only origin/release/v0.3.0...origin/<branch>`.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #452 (`fix/440-load-flaky-cases-find-their-causes`, merged on 2026-11-29 as `c60416ab`) | `apps/desktop/test/worktrees.test.ts`, which phase 1 adds a case to | #452 | It merged before this frame; this branch, cut at `84985880`, merges the release branch before phase 1, so the build starts from it |
| #220 (`feat/220-an-owl-chain-pane-asks-the-route`, at `d35c2bd9` with a withheld verdict) | `apps/desktop/src/daemon/chain.ts` (its routing text, after `standingOf`) and `apps/desktop/src/daemon/inspection-state.ts#routeAt`, where phase 1 changes `standingOf`, `stepOwed` and `inspectionAt` | #220 | Its build and rounds are done and its inspection ran, so it is the likelier to be cleared first; its hunks stand in other functions of the two files, so the merge into this branch integrates inside rounds this work spends anyway |
| #52 (`feat/52-a-role-session-frames-the-work`, at `9f95525c`, building) | `chain.ts#standingOf`'s returned fields and a line of `stepOwed`, `inspection-state.ts#owedSays`, and `apps/desktop/test/pr-check.test.ts` (a case at line 761 and one at its end) | this work | This diff is the smaller and touches two lines beside #52's in `standingOf`; #52 still has phases to build, so its next merge of the base takes this work inside rounds it spends anyway, and from then on #52's own merges of the base keep its inspection in the daemon |
| #453 (`feat/453-the-orchestrator-judges-every-route`, at `e6c922e8`, its `routing.md` alone) | none in its branch; its issue changes how a route left to the orchestrator is judged, which `chain.ts` holds | this work | No frame of it stands to meet; its build will read the `stepOwed` this work leaves |

## Operational impact

- **The fixed check reaches this repository's pull requests with the version move.** `.github/workflows/owlery-inspection.yml` clones the check at `v0.2.2`, and a case holds it to the app's version (`frame/design.md` G16). Until the work item that carries the version move rewrites the pin, a merge into `release/v0.3.0` still lapses every other open pull request's check `inspection`, while the daemon, once this merges, reads the same heads as D1 and D2 do. The orchestrator can run this branch's `chain_check.py` at a head to tell a merge's lapse from a real one meanwhile.
- **A connected repository gets the fix at the release that carries it**, through the workflow `records-place.ts#workflowText` writes for that version.
- **The check's broad gate arm refuses more than before**: a merge of the base after the newest run, with no run at the merged head, fails at `trail/gate.md`. The inspection's posted titles are unchanged.
- No migration, environment variable or dependency.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| | | | |
