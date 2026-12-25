# Implementation Plan: a stage's questions outlive the daemon (#1969)

## Alternatives considered

The facts cited as F<n> stand in `frame/grounding.md` *Facts*, and each alternative dropped in its *Alternatives dropped*.

| Approach | Failure scenario | Verdict |
|---|---|---|
| A stage's questions are committed as blocks of `decisions.md` of a kind of their own (H1), with the stage's record or alone (H3) | A build before this work does not read the block, so it gives the question no ruling (F11). | chosen: the questions then travel with the branch and outlive every end between the stage and its ruling (F1), and nothing is kept beside the tree for them. The kind's grammar stands with the other blocks' in `record-blocks.ts` and its text in `decision-record-text.ts`, whose subjects they are. |
| A ruling is told by the opening of its grounds (H2) | A person who rewrites that opening by hand has the question ruled on again. | chosen: the ruling's block is its own mark, written in one write, in the form the inspector's ruling has (F2). |
| The ruling is a step of the order, the first one, read from the record the head holds (H6) | A pane's session that meets the step cannot go on until the daemon's chain ran. A window that showed `cleared` over such a record shows `lapsed`. | chosen: every end leaves the debt in the records, and the order is the one function of the records that the chain's run, the inspection at the head and a pane all ask (F5). Before `parked` keeps today's order, where the ruling follows its stage at once. The head's record is read, as for the inspector's question (F2), so a ruling written and not committed is committed and never taken as made. |
| The ruling rests on a usage limit as any stage does (Q7) | A ruling waits for a limit's reset where today it ran past the hold. | chosen: the questions stand in the record, so the wait loses nothing, and the exception that stood on their living in memory goes. |
| The inspector's question keeps its own form and its own read, weighed against moving it into H1 | Two forms of a question a ruling answers stand in the code. | chosen: keeping. The premise is that the inspector's question already stands in its own commit and the order reads it there, which F2 checked. |
| The chain command of a pane writes no block of H1 and records no ruling (Q12, Q19) | A pane's session that ends before it decided a question of its own stage loses it, as today. A pane on a branch that holds a daemon's question waits for the daemon's chain. | chosen: the pane's session is handed its own stage's questions in the same output and decides them itself, and a block its ruling does not mark would be ruled on again by a daemon's chain. A pane is told of a step it does not run in the form it is told of a frame and a build (F6). |
| How the order learns that a question lacks its ruling: a value of the standing, a step of `step.ts`, a pass through each skeleton, or another cut | | left to the build: H6 and Q3 state what every reader is answered, and no other program reads the order's code. |
| The words of the sentences Q17 and Q19 name | | left to the build: each row states what the sentence says, a pane's session reads `says` whole (F6), and no check reads its words. |
| The cut of a file that a phase takes past the limit of `scripts/file-sizes.mjs`, `daemon-chain-run.ts` and `chain-command-stages.ts` first among them (F4) | | left to the build: the proofer stands on which unit left the file, and reads it in the phase record of that phase, under `## What this phase found`. |
| Each further statement of R1 to R4 outside the policy root that the searches of `frame/design.md` did not print, a statement broken across two lines among them | | left to the build: the proofer stands on which were rewritten, and reads them in the phase record of the phase that rewrites the fact, under `## What this phase found`. |
| How a kept commit of `form` 1 has its `then.asks` written into the commit (Q13) | | left to the build: Q13 states the result, and H5 states what each build reads. |

## Phases

Each phase runs, in `apps/desktop`, `pnpm run typecheck` and `node scripts/test-in-electron.mjs` with the files its cell names and each file `node scripts/tests-reading.mjs <the changed paths>` prints, a file of the layers `process`, `daemon`, `pty` or `app` whose case it adds or changes once more under `OWLERY_TEST_SLOW=1`, and from the repository's top `node scripts/documents-check.mjs`. The whole suite is the broad gate's.

The phases are cut so that each leaves a tree that runs: phases 1 and 2 add what reads a stage's question, and no stage writes one until phase 3.

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | The record of decisions reads and writes a stage's question, and tells one that has its ruling from one that lacks it. H1 as the record's reader and writer, H2 as what is read, the module of *Scope* item 2, `apps/desktop/test/stage-questions.test.ts` of H4, Q11, Q14, Q15 but for its commit, R2, and the `change` items of `## Rule changes` on `docs/aicd.md` *The record blocks* and *A work item's directory*. No stage writes the block yet. | `test/record-blocks.test.ts`, `test/decision-record-text.test.ts`, `test/stage-questions.test.ts`. The phase delivers no promise of #1969: phase 3 does. | 22de5d397 |
| 2 | H1, H2 | The order owes the ruling first where the head's record holds a stage's question without one, and each reader of the order answers for it. *Scope* item 3, H6, the daemon's run at that step with H2 as what it writes, `apps/desktop/test/chain-stage-questions.test.ts` of H4, Q3, Q5 to Q7 but for the usage limit, Q17 to Q19, R3, R4, and the `change` items on `docs/aicd.md` *The three states, as Owlery reads them*. Its cases start from a record that holds the block, since no stage writes one yet, and the ruling a stage's own run asks for stays. | `test/chain.test.ts`, `test/chain-skeletons.test.ts`, `test/chain-stage-questions.test.ts`, `test/inspection-state.test.ts`, `test/chain-command-ruling.test.ts`, `test/chain-judgments.test.ts`. The phase delivers no promise of #1969. | f95b22479 |
| 3 | H1, H2, H6 | A stage's questions are committed with its record and get their ruling at the chain's next run after any end between the stage's commit and the ruling's, and none is ruled on twice. *Scope* items 1 and 4, H3, H5, Q1, Q2, Q4, Q8 to Q10, Q12, Q13, Q16, the usage limit of Q7, R1, the rows of `## Removes`, and the `add` items of `## Rule changes`. | `test/chain-stage-questions.test.ts`, `test/stage-commit-kept.test.ts`, `test/chain-stage-cut.test.ts`, `test/chain-merge-cut.test.ts`, `test/chain-usage-hold.test.ts`, `test/chain-command-ruling.test.ts`. #1969's promise is Q4 to Q6. Q4's case by `SIGKILL` of a daemon in its own process is the run on the product's path but for the agent, which is a stand-in. The run with an agent is the orchestrator's, since it spawns one: it starts the app as `docs/architecture.md` *Measure before building* has an agent start it, hands over a work item whose crafter is told to ask one question, ends the daemon once the build's commit stands, starts it again, and reads that the ruling's commit follows with no second build session. Its bound is 45 minutes, set from no run: one crafter session, one start and one orchestrator session. It stands within the usage limit of the account the sessions run under and the response time of Claude Code's service, and within the machine's free slots where another suite runs beside it. | c332f5efc |

## Overlap with the release

Read on 2026-12-25 in the other items' worktrees.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1940, of the release before | `apps/desktop/src/daemon/cut-commit.ts`, `stage-commit.ts`, `stage-commit-kept.ts`, `daemon-chain-run.ts`, and the rule on a kept commit in `docs/architecture.md` *Code runs the order, the orchestrator judges* | #1940 | This work removes a unit of its file and reads and rewrites its kept commit, so the build starts once the base holds it. |
| #1977 | What a commit that changes `decisions.md` owes the order, in `apps/desktop/src/daemon/chain/standing.ts` and `chain/step.ts`, and the sentence of `docs/aicd.md` *The three states, as Owlery reads them* on the pull request check, whose first half it rewrites and whose second half this work rewrites | #1977 | It is the smaller change, and F7 stands on its rule. The `from:` of this work's item is the half #1977 leaves as it is. |
| #1978 with #1982 | `apps/desktop/src/daemon/cut-commit.ts`, where that work rewrites two sentences of a stop and this work changes what the finishing writes, and `docs/architecture.md` *Code runs the order, the orchestrator judges* with its Korean edition, where each adds a rule of its own | #1978 with #1982 | It is the smaller change and stands on nothing of this work. This work takes it by merging the base. |
| #1824 | `apps/desktop/src/daemon/chain/step.ts`, `chain/standing.ts` and comments of `build-stages.ts` | #1824 | Its diff in these files is the smaller, and this work's rounds take the merge of the base anyway. |

#1971, #1204 with #783, and #705 meet no file and no rule of this work: their documents' changes stand in other sections of `docs/aicd.md` and `docs/architecture.md`.
#1981 changes four files of this work, `apps/desktop/src/daemon/daemon-chain-start.ts`, `apps/desktop/test/chain-no-request.test.ts`, `docs/architecture.md` and `docs/architecture.ko.md`, and no rule of it: this work queues no step among the daemon's changes. Its merge is taken at `77ec5baf5`, with both sides' cases kept, and round 4 read it.

## Operational impact

No migration, no new setting and no new dependency. Three things reach a build before this work that opens the same branch or the same run folder:

- A record of decisions that holds a stage's question holds a block that build does not read. Its chain runs on and gives the question no ruling, and its window names the line it did not read (`frame/grounding.md` F11).
- A kept commit of `form` 2 is removed by that build, which runs the stage again (`frame/design.md` H5).
- A pull request check of an earlier version reads the branch as today, since it reads no question (`frame/grounding.md` F8).

A ruling can now wait for a usage limit's reset where it ran past the hold before (Q7).

This pull request carries no move of the version.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| | | | |
| 2026-12-25 | What the reading of the frame against the issue proposed: 0 proposals. The orchestrator took the first of the two results the issue's *Done when* allows, under the owner's hand-over. | The frame as it stands in this work item's first commit, read against the issue | The plugin's `skills/implement/frame-reading.md` *The frame is read against the issue at the spawn* |
| 2026-12-25 | Which prefix the pull request's title takes: `fix:` | A decision a session asked for is lost without a word; no feature is added. | `docs/roadmap.md` *Releases and the tracker*; the AgenticSeal plugin's `skills/commit-pr-convention/SKILL.md` |
| 2026-12-25 | What phase 3 takes beside its row: the prose a new record of decisions opens with says that the record holds a stage's question, in `decision-record.ts#head`, in the daemon's reader of a left step's commit and in `pr-check/lib/left_steps.py#OPENINGS` in one change, once #1977's pull request has merged and brought that list; and the paragraph of `docs/architecture.md` that opens "A work item's records are the one source of the decisions made for it without asking" names a stage's question among what `decisions.md` holds, with an item of `## Rule changes`. | Phase 1's hand-back: the check compares that prose word for word, so new wording left out of the list would lapse an inspection | `frame/design.md` R2 |
| 2026-12-25 | What the run with a real agent showed of row 4 of `gaps.md`, on the app built at `c1bbaa0b3`, inside its bound of 45 minutes: a crafter's build asked one question and committed it with its phase record at `2a08984`, the daemon was ended by SIGKILL 91 ms after that commit was seen and before a ruling was listed, the window started the next daemon, and the ruling's commit `7761704` followed 25 s later with one ruling and no second build session. The work item was then cleared. The person's answer in the batch had left the choice open, which gave the crafter its question. | One run, five stages, $4.32. It shows Q4 alone, for a build that took its default and wrote its phase record. A cut during the orchestrator's session or after its rulings were written, and a build that asks and writes no phase record, are held by cases with a stand-in agent. | Phase 3's *Verified by* cell; the plugin's `skills/implement/before-the-preflight.md` |
