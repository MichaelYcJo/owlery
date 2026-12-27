# Implementation Plan: a reversal reads applied once a pass says it is (#2048)

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| The pass that got the reversal says what became of it, in a block of its answer | A crafter may say `applied` of a commit that does not do it | chosen: it alone knows what it could not do, and the next round and the inspection hold the tree to the person's words. Its cost is one block |
| The commit is the one the pass names, checked to be on the branch | A pass names a commit that holds something else | chosen: a script reads exactly whether the branch holds it, and the readers judge the rest |
| A state `returned` for a reversal a pass did not carry out | An earlier build refuses the block and holds a merge given to it, naming the line | chosen: the record, the order, the settle and the row each need to tell "no pass yet" from "a pass answered no" |
| A step for the person beside it | A second thing to end where the person reverses again | chosen: it holds the merge, stands in the pull request and can be ended with no new inspection. "Reverse" ends it by itself |
| A pass that says nothing leaves the decision `returned`, but where it asked a question and may pass again | A pass that did it and forgot the block costs the person a look | chosen: nothing reads as applied with nobody's word for it, and the chain does not stop |
| A block that does not read fails the pass, as a close does | A finished pass is called again for a mistyped block | chosen: #2021 decided it for an answer's other blocks, and its fixes are committed already |
| A reversal on a route without a review holds the merge and gets no pass | The person has to change the route or merge by hand | chosen: a pass of a crafter that no party reads after it is what that route leaves out, and nothing goes out unsaid (`frame/design.md` *Cases left out*) |
| Every standing reversal holds a merge given to Owlery, heavy or not | A small word holds a merge until "New inspection" | chosen: a merge past a reversal nobody answered leaves the person's word out of the work, as the comment of 2026-12-26 on #2048 says |
| The units and their names inside `apps/desktop/src/daemon/chain/reversal-answers.ts` | Phase 2 reads the step's opening another way | left to the build: phase 2 stands on them and reads them in `trail/phases/phase-1.md` under `## What this phase found` |
| The words of the row, the step, the hold and the prompt beyond what S11, H1, H3 and S13 to S15 state | Another wording says the same | left to the build: a person or an agent reads what is stated in either wording, and no program matches the text |
| The name of the kept commit's field and of the window's field with the reason | None | left to the build: H6 and H7 state who reads across builds, and an optional field of any name reads there |

## Phases

One pull request carries the three. Phase 3 stands on nothing of the others and could merge alone.

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | A reversal reads as applied only where the pass said so, and one it did not carry out says why. *Scope* items 1, 2, 3 and 6, and the row of item 5; S1 to S6 and the row of S11; H1, H2, H3, H6 and H7; R1 but for the settle and the carry; the rules on a decision's states, the pass's block, the record's block and the row. The first two rows of *Removes*. Holds the first and the third *Done when* item, and the first half of the second | `pnpm --filter @owlery/desktop run typecheck`; `node scripts/documents-check.mjs`; in `apps/desktop`, `node scripts/test-in-electron.mjs test/<file>` for each test file the phase changes and each that `node apps/desktop/scripts/tests-reading.mjs <the changed paths>` prints and that reads the changed subject. The suite is `pnpm --filter @owlery/desktop run test`, which the broad gate runs. **On the real path, taken by the crafter, since it starts no agent:** `node build.mjs` in `apps/desktop`, then the built `dist/chain.js` in a scratch repository whose round 1 holds no finding and whose decision stands `reversed`: `fix-pass` with an answer whose block says `returned`, and read the decision and the step in the commit | |
| 2 | H2, H3, H6, and what phase 1 found | The person answers a returned reversal in the window, a settle keeps it, and a pane's session hears of it. *Scope* items 4 and 5 and the pane of item 6; S7 to S12; H4; the rest of R1; the rule on the settle and the carry. Closes the second *Done when* item. The scene of the screenshots gains a returned decision with its step, and `docs/design.md` with its Korean edition says so | The same commands over this phase's paths; `OWLERY_BACKGROUND=1 pnpm run test:app` in `apps/desktop` once at its end; `pnpm --filter @owlery/desktop run screenshots`, with the shots of the work item's view and the settle's dialog committed. **On the real path, given to the orchestrator, since it starts an agent:** a scratch repository with a round that holds no finding, commits that are not signed, and the reversal "Sign them with my key."; one Claude Code session on the branch's role bundle makes the pass in a pane. Read that it answers with H1's block, what `fix-pass` prints under `reversals`, and that the session tells the person. Bound: 20 minutes, for the build, the setup, one crafter's pass and the read. Limits outside the repository: the account's usage limit and the service's rate | |
| 3 | nothing | A merge given to Owlery waits while a reversal stands that no pass has answered. *Scope* item 7; S13 to S15; H5; R2; the rule on a delegated merge; the last row of *Removes*. Holds the comment on #2048 | The same commands as phase 1, over this phase's paths, and the screenshots only where a shot shows the hold's sentence | |

## Overlap with the release

Read on 2026-12-27, from the branches and the frames that stood then. The frames of #2097 with #2064, #2026 with #2074, #2076 with #1843 and #2023 were being written, so their rows rest on the issues.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #2037 | `apps/desktop/src/daemon/build-stages.ts` and the rules on a decision's writer in `docs/architecture.md` and `docs/aicd.md` | #2037 | It says which text of `decisions.md` is Owlery's own, and it keeps the write of `applied` as one. This work changes what is written, by the same hand |
| #2059 with #2079 | `apps/desktop/src/daemon/chain/answers.ts`, the recorder of a fix pass, `fix-pass` in `apps/desktop/src/daemon/chain-command-stages.ts` and the inspection skill | #2059 with #2079 | H1's kind joins its table of the kinds Owlery reads in a crafter's answer. Without that, each such block becomes a step for the person. H4's key stands beside its `asks` |
| #2016 with #996 | `apps/desktop/src/daemon/chain/says.ts`, `apps/desktop/src/daemon/pull-request-watch.ts`, in phase 3 | #2016 | It is framed and its hold carries who ends it. It counts a reversal's hold as one that ends by itself. After phase 3 the person ends it, by "New inspection", by the route or by hand, so phase 3 marks it so |
| #2017 | The same files, and `apps/desktop/src/shared/protocol-github.ts` | #2017 | It is built, and it marks the holds a person ends |
| #2015's second part | `apps/desktop/src/daemon/settle.ts`, `apps/desktop/src/daemon/record-blocks.ts`, `apps/desktop/src/daemon/chain/prompts.ts`, the role texts of the proofer and the inspector, `docs/aicd.md` | #2015 | It merged into the release branch on 2026-12-27 by #2106, after the commit this frame read, and the build starts from it |
| #1744 with #2010 | `apps/desktop/src/daemon/settle.ts`, and the rules on the settle | #1744 | It is built further. This work adds one row a directory is kept for |
| #2054 with #2055 and #2050 | `apps/desktop/src/daemon/build-stages.ts`, `apps/desktop/src/daemon/cut-commit.ts`, `apps/desktop/src/daemon/stage-commit-kept.ts` | #2054 | It is built. Where it moves the kept commit's form, H7 takes the number above that |
| #2097 with #2064 | none found in a file. "Mark taken" on H3's step makes a commit, and that work brings such a commit to the pull request | either | Until it merges, a merge given to Owlery waits after the mark, as after any step's |
| #2023 | The rows a settle keeps a directory for, and their presses | either | The one that merges second adds its row to the other's: a `returned` decision's step is one that work can end from the settle |
| #2026 with #2074, #2076 with #1843, #2072 | none found | either | They change a chain's stop, a pane's end and the window's dialogs |

## Operational impact

No dependency, variable or migration. A record that holds `returned` is refused by an earlier build of Owlery, which names its line and holds a merge given to it. A merge given to Owlery that went on past a reversal of a decision that is not heavy now waits. The version move is the settle's.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| | | | |
| 2026-12-27 | What did the reading of the frame against the issue propose? Proposals 1, agree 1, agree with a change 0, reject 0: four places gave a comment on #2048 to the owner, and a session wrote it | the comment's own last line, which names the session's tool | `skills/implement/frame-reading.md`, *The frame is read against the issue at the spawn* |
| 2026-12-27 | Is each part of *What the daemon could do beyond the issue* taken? The hold of a delegated merge is; the others are lines of #2006 | the comment on the issue asks for the first, and none of the others meets a condition of an issue | `docs/roadmap.md` *How a finding becomes an issue* |
