# Implementation Plan: 1798136103-an-inspection-that-leaves-a-step-stands

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| One rule on what a commit does to `decisions.md`, H1: marks of steps, and the inspector's own steps with a verdict | A stricter reading than needed costs one more inspection, as today, and never passes a change the rule does not name | chosen: one question of one commit answers both promises of the issue, and a commit that holds both changes passes it |
| The inspector's step is known by its commit and its words together | A block with the same words in a later commit passes as the inspector's | chosen: each half alone lets a change through that no inspector read, as `frame/grounding.md` *Alternatives dropped* shows |
| A mark counts whoever left the step and whoever wrote the mark | An agent writes a mark, and a delegated merge no longer waits for the act | chosen: the two programs read bytes, a second inspection could not tell the writer either, and the mark changes nothing the inspection covers, as `frame/grounding.md` *Facts* shows |
| A mark with another change beside it is judged as today | The person who reverses a decision and marks a step in one commit pays for an inspection | chosen: the reversal is what an inspector has to read |
| Both readers change in one pull request | A daemon that goes on where the check refuses only moves the stop | chosen: the daemon and the check answer for the same branch |
| The same rule for a verdict that does not clear | A withheld verdict with a step sends the chain to another inspection in place of the fix's reading | chosen: whatever the verdict reads, its step says nothing an inspector has to read again |
| The same rule for the broad gate and the inspector module's other checks | A repository whose gate reads the records runs its gate again for the step, and then the inspection | chosen: both readers ask the same question of a run, and neither the step nor the mark is a change that a run judged |
| A module of its own for H1 in each program | A longer list of files | chosen: whose change of `decisions.md` a commit makes is a subject apart from how a commit is read |
| How the two modules are cut inside, and how each place that reads the paths asks them | None | left to the build: the two programs share H1 and no code, and S1 to S14 hold their answers |
| How many of git's commands H1's question costs, and whether one reading is shared | A slower read of a branch whose `decisions.md` changed | left to the build: H1 is asked only where that file changed, and no other program reads the cost |
| Which file each case stands in, beside `apps/desktop/test/left-steps.test.ts`, which the check line of the added rule names | None | left to the build: a case holds its scenario wherever it stands |
| The wording of the sentences of R1, R2 and R3 in the role bundle, `pr-check/README.md` and the comments | A wording that departs from H1 misleads a role | left to the build: H1 fixes the meaning, and the rounds read the texts against it |

## Phases

The three phases go into one pull request, because neither reader may merge without the other. No part merges on its own.

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | The pull request check passes a branch whose inspector left a step and one whose person marked a step taken, and still refuses any other later change of the decisions. *Scope* items 1 and 2, H1 in the check, S2, S4 to S8, S10, S12 and S14 for the check, the statements of R1 and R2 in the check's code | In `apps/desktop`: `pnpm run typecheck`, and `node scripts/test-in-electron.mjs` with `test/left-steps.test.ts` and each file `node scripts/tests-reading.mjs <the changed paths>` prints. The cases run the check's script in a process of its own on a git repository, with the records Owlery's code writes. | 1469531ce |
| 2 | H1 | Owlery's chain goes on after an inspection that cleared the work and left a step, and after the person marked it taken, with no second inspector. *Scope* item 3, S1, S3 to S10 and S12 to S14 for the daemon, the statements of R1 and R3 in the daemon's code and its cases. Each history of phase 1's cases is given to both readers | The commands of phase 1, with the files the listing prints for this phase's paths. S1 and S13 are each held by a case that runs the daemon's chain with a stand-in for the agent, and S13's with one for GitHub. The issue's two promises on the real path are given to the orchestrator, because the run spawns agents: the app built from the branch, on a run folder and a repository of its own in scratch, with a small issue that asks the inspector to leave one step for the person. The ledger then holds one inspection, the step stands `left`, the inspection reads cleared at the head, and `chain_check.py` of the branch exits 0 on that head. The step is then marked taken with "Mark taken". The ledger still holds one inspection, the inspection reads cleared at the mark's commit, and `chain_check.py` exits 0 there too. Bound: 40 minutes, the mark included, since it starts no session. The stages it takes are the app's build and start, one crafter's session, the review the route holds, the broad gate, one inspection and the mark, and it ends one minute after the mark's commit. Where the inspector leaves no step, the run showed nothing of the first promise and its row says so, and the mark is made on a step another role left, where one stands. The limits outside the repository are the agents' time to answer and the account's usage limit. That any other change is judged as today is held by the cases of S4, S5 and S12, which run both programs on real commits. | efa6dddd3 |
| 3 | H1 | The policy documents, the inspector's own rules and the check's description say what the two programs now do. *Scope* item 4, `## Rule changes`, and the statements of R1, R2 and R3 in `docs/`, `apps/desktop/role-bundle` and `pr-check/README.md` | `node scripts/documents-check.mjs` from the repository's top, and in `apps/desktop` `node scripts/test-in-electron.mjs` with `test/role-bundle-review.test.ts` and each file the listing prints for this phase's paths. The cases read the bundle's texts in the tree. | f4de68f62 |

## Overlap with the release

Read on 2026-12-25: each item's issue or frame, as its worktree held it. The frame of #1978 with #1969 and #1982 was a skeleton with no scope yet.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1940, of release 0.19.6 | `apps/desktop/src/daemon/chain/step.ts`, `chain/record-names.ts`, `build-stages.ts`, and `docs/architecture.md`; the commit H1 reads is made by the code it changed | #1940 | It is of the release before this one. The build of this work starts once it has merged |
| #1824 | `pr-check/skills/code-review/scripts/chain_check.py` and `chain/step.ts` and `chain/standing.ts` of the daemon, where it changes how a round's `fixed` commit is read; `docs/aicd.md` in another section | #1824 | Its frame states the same order, and its first phase can be built before #1940's merge. The two change different arms of the check, and this work, coming second, keeps both |
| #1204 with #783 | `docs/aicd.md` *The three states, as Owlery reads them* and its Korean edition, where it adds a paragraph and this work rewrites one sentence. It also changes how the check and the daemon build a git command | either | No sentence is shared. Where it merges first, H1's readers build their commands through what it leaves |
| #1978 with #1969 and #1982 | At most `chain/step.ts`, in the order of the steps before a build | either | This work changes what counts as a change after the inspection, and no order of steps |
| #705 | `apps/desktop/src/daemon/daemon-word.ts`, where this work changes one comment, and the merge of a pull request, which it holds while the chain runs again | either | S13's restart of the chain after a mark is one such run, and it is held the same way in either order |

#1981 and #1971 meet no file and no rule of this work, as their issues and frames stand.

## Operational impact

No migration, no new environment variable and no new dependency. A repository's pull request check gives the new answer once its workflow names a version that holds this work. Until then an app of the new version goes on to the pull request, and the older check fails there as it does today. This pull request moves no version.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-25 | What the reading of the frame against the issue proposed: 1 proposal, 1 agreed, 0 rejected: the person's mark that a step is taken leaves the inspection standing too, since the merge waits for that mark. The issue's second *Done when* item was amended with it on 2026-12-25. | The frame as it stands in this work item's first commit, read against the issue | The plugin's `skills/implement/frame-reading.md` *The frame is read against the issue at the spawn* |
| 2026-12-25 | Which prefix the pull request's title takes: `fix:` | A cleared inspection is paid for a second time; no feature is added. | `docs/roadmap.md` *Releases and the tracker*; the AgenticSeal plugin's `skills/commit-pr-convention/SKILL.md` |
| 2026-12-25 | H1 holds the line of first parents too, and S8 leaves a clean merge of another text of the file to today's reading. | Phase 1's builder found two histories in which H1 as framed let another text of the file pass, and closed both, each with a case that fails without its guard. S8's last sentence claimed a lapse that no reader gives today. | `frame/design.md` *Scope*, item 1: every other change of the file is judged as it is today |
| 2026-12-25 | The two runs on the real path showed neither promise, and no third is taken. Both promises rest on the cases, which run the real daemon and real git with a stand-in for the agent. | Both runs were the app built from `503922b40` with real sessions. In the first, the inspector cleared the work and left no step, since the issue's text ordered it to and its rules take no instruction from an issue. In the second, an ordinary issue whose *Done when* needs an act of the person, the crafter left the step and the inspector withheld its verdict, so no cleared inspection stood for "Mark taken" to leave standing. The inspector's definition never asks it for a step, so a third run would most likely answer the same. The ledger held one inspection in each run, also after the mark. The runs met two other defects, filed as #1994 and #1995. | #1977's first *Done when* item asks for a case, and the second is about the reading, which the cases hold |
