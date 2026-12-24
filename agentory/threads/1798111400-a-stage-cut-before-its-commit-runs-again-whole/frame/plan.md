# Implementation Plan: a stage cut before its record is committed runs again whole

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| The daemon keeps the checked commit, and not the answer, until it stands (H1) | The daemon ends before the file stands, and the stage runs again. Nothing was written into the worktree by then. | chosen: every check has passed by then, so the next start judges nothing again, and one act serves every stage |
| The kept commit stands in the run folder, though the chain reads its place from the records | The file and the branch part, as after a reset, and the daemon acts on the file. | chosen: it is read only beside the chain's newest stage and only on a head that holds its commit, and the branch wins otherwise (S6 to S8, S12) |
| Owlery's structure of a commit, files written into the worktree and then committed with hooks, stays | A daemon ends between the two, as today. | chosen: the hooks run only for a commit made so, which `docs/architecture.md` promises, and the kept commit makes the end harmless |
| A head that gained commits still takes the kept commit | A round read an older tree than the head's. | chosen: the record names the target it read, and the order owes the later commits their round or lapses the inspection, as after any record |
| A kept commit that cannot be finished is taken back, and a decision by `owlery` says why (H2) | The person finds a stage run twice in the ledger and no reason. | chosen: the issue's *Done when* asks the record to say why |
| A refused commit is kept and made once more at the next start, as a cut one is; a second refusal takes it back and runs the stage again (S9, S16) | A hook refuses the stage's own content for good: the next start tries in vain for the hook's own time, then runs the stage. | chosen: one rule holds for a cut and a refusal, and for a stage and a judgment, and a mended hook costs no session. What makes the refusal is the repository's hook or git, outside Owlery, and what doubled the step is what F2 names, which this changes |
| Where the commit of H2's decision is refused too, no session starts | The chain stops at each start until a person mends the hook. | chosen: git then takes no commit at all, and a session's work would be refused like the first |
| The chain waits for the git a killed daemon left, up to the limit of one commit (S10) | A lock that a power loss left never goes, and the chain stops after the limit with the lock's path. | chosen: what makes the delay is the owed commit itself, still running its hook, so a wait lets it stand where a change of its producer, ending that git, would run the hook twice |
| Two new modules hold the kept file and the finishing | One module would answer for a form on disk and for an act on a worktree. | chosen: each is a subject of its own, and the take-back is one end of the finishing |
| The judgment of the route takes no part | A route cut in its commit still stops the chain until #1941 is built. | chosen: #1941 holds it with a *Done when* of its own |
| How the texts of a commit are computed before the first write, and how a stage hands over what follows its commit | None: H1 fixes what the file holds. | left to the build: no reader sees it but through H1 |
| The words of the chain's sentence while it waits, of its stop on the lock and of the log's lines | None: S10 and S14 fix what each says. | left to the build: a person reads the same facts in either wording |
| Each further statement of R1 in a comment that the search did not print | A comment says that a cut stage always runs again. | left to the build: the proofer reads it in `trail/phases/phase-N.md` under `## What this phase found` |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | A review round or a fix pass that the daemon's end cut in its commit is committed at the next start, with its step once and no second session. *Scope* items 1 and 2, for the round, the fix pass of a round, the pass of a batch of line comments and the pass on a failure of a check. S1 to S6, S11 to S15 for them. Where such a commit is refused or cannot be finished, the file is removed and the stage runs again as today, until phase 2. H1, H3, and the statements of R1 in the code. | In `apps/desktop`: `pnpm run typecheck`, and `node scripts/test-in-electron.mjs` with `test/chain-stage-cut.test.ts`, `test/stage-commit-kept.test.ts` and each file `node scripts/tests-reading.mjs <the changed paths>` prints. S1's case that ends a daemon in its own process with `SIGKILL` is the run on the product's path, but for the agent, which is a stand-in. The run with an agent is phase 3's. | 9dd428949 |
| 2 | H1, H3 | A cut commit that cannot be finished is taken back, the record says why, and a git the killed daemon left is waited for. *Scope* item 4, S7 to S10, H2, H4. A refused commit of the stages of phase 1 is kept and made once more: S16 for them, the statements of R2 in the code, but for the merge pass's. | The commands of phase 1, with the files the listing prints for this phase's paths. A case for each of the four reasons of H2, and one where the lock outlives the limit, which the daemon's options shorten. The cases that read a refused commit today, which the listing prints, `test/chain-command-stages.test.ts`, `test/comment-stages.test.ts` and `test/gate-failure-stages.test.ts` among them, keep the pane's sentences and change the daemon's. | |
| 3 | H1, H2, H3, H4 | The frame, the reframe, a build's phase, the pass on a merge of the base and the inspection are finished the same way, and a build cut there no longer stops its chain. *Scope* items 3, 5 and 6, S1 to S13 and S16 for these stages, the statements of R1 and R2 in `docs/`, and R2's of the merge pass. | The commands of phase 1, with the files the listing prints for this phase's paths, and `node scripts/documents-check.mjs`. The two promises of the issue on the real path, given to the orchestrator because the run spawns an agent: the app built from the branch, on a run folder and a repository of its own in scratch, whose `pre-commit` hook sleeps 60 seconds, runs a build whose issue asks for one step left for the person. The daemon is ended with `kill -9` of its process while the hook holds the record's commit, and the app is started again. The head then holds the step once, and the ledger one session of the build. Bound: 30 minutes. The stages it takes are the app's build and start, one crafter's session, the cut, and the finishing commit, and it ends before round 1. The limits outside the repository are the agent's time to answer and the account's usage limit. | |

The three phases make one pull request. Phase 1 could merge alone, since its stages then hold the issue's result, but the issue closes only with phase 3.

## Overlap with the release

Read on 2026-12-24, in the other items' worktrees, where each frame was an uncommitted draft. That of #1935 with #269 was not read again after its opening, so what is said of it stands on its issues.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1941, #1942 | The chain's turn in `apps/desktop/src/daemon/daemon-chain-run.ts`, `apps/desktop/src/daemon/daemon-chain-start.ts` and `chain-restart.ts` beside it, and the same section of `docs/architecture.md` and its Korean edition | #1941 | Its frame states the same order, it is the smaller diff, and neither waits for the other. This work's finishing comes before that work's look for a left judgment of the route. The two hold one rule: what a refused or cut commit wrote stays, with a person's word on it, and the next start commits it with no session. #1942's frame states it for a judgment and S16 for a stage, and neither uses a function of the other. They part at a second refusal, where a stage is taken back but for a block with a word (H4), because a new session may answer what the hook refuses. A judgment has no such end. |
| #1959, #1936 | The top of the chain's turn, where #1959 commits a branch's new name before the first stage | #1940 | #1959's frame states the same order. Its commit of the name takes its place after the finishing of a kept commit, so a phase's Status cell still names the commit right before its record's (`frame/grounding.md` F10), and it writes the joint case. |
| #1938, #1948 | `apps/desktop/src/daemon/build-stages.ts`, in which #1938 changes where a phase's commits start, and `apps/desktop/src/daemon/stage-records.ts`, in which #1948 changes the inspection's target | #1938 | It changes what the recorder reads, and this work what the recorder hands to the commit, so the later one only merges text. Its frame states the same order. |
| #1952, #1961 | The delete of a work item in `apps/desktop/src/daemon/daemon-work-items.ts`, where S15 adds one removal | #1952 | One line of this work follows whatever stands there, and #1952's frame states the same order. |

#1943 with #1953 changes other paragraphs of the same section of `docs/architecture.md` at most, and either may merge first. #1935 with #269 and #1645 meet none of these files or rules. #1148 adds a check to the broad gate that reads this work's records, shares no file with it, and has its own frame merge it first.

## Operational impact

None: no migration, no new setting and no new dependency. An earlier build does not read `stage-commits/` and runs the stage again as before. A later start of this build then removes the file, because its stage is no longer the chain's newest.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-24 | What the reading of the frame against the issue proposed: 1 proposal, 0 agreed, 1 agreed with a change, 0 rejected. It brought a stage's commit that a hook refuses into phase 2, and the framer chose to keep that commit for the next start in place of an immediate take-back. | The frame as it stands in this work item's first commit, read against the issue | The plugin's `skills/implement/frame-reading.md` *The frame is read against the issue at the spawn* |
