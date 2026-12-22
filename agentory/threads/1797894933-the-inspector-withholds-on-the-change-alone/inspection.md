# Inspection: 1797894933-the-inspector-withholds-on-the-change-alone

`<runner>` stands for `node apps/desktop/scripts/test-in-electron.mjs`, `<clone>` for the inspector's own clone at the audited commit, where each run below was taken, and `<s20>` for the orchestrator's scratch folder of the run on real inspector sessions.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The new and changed cases of `role-bundle-review.test.ts` were seen red against the bundle and the documents of `70954e6a0` | `trail/phases/phase-2.md` | `agentic red --from 70954e6a0 --tests "<runner> test/role-bundle-review.test.ts" apps/desktop/role-bundle docs` | holds: exit 1 there with 10 cases failed, exit 0 at the audited commit |
| The breaks of `memo-unread.ts` turn its cases red | `trail/phases/phase-1.md` | `agentic mutate apps/desktop/src/daemon/memo-unread.ts` with 8 of the breaks the record names, over `test/memo-unread.test.ts` | holds: 8 mutants, 8 red |
| The break of the join in `closing-memo.ts#memoUnreadWhy` is held by the case of a memo that does not read for two reasons | `trail/phases/phase-1.md` | `agentic mutate apps/desktop/src/daemon/closing-memo.ts --replace 'memoKeeps(reading).join("; ");' 'memoKeeps(reading).join(" ");'` over `test/memo-unread.test.ts` | holds: red on that case |
| The prompt's seam `chain/prompts.ts#inspectionPrompt` is held | `trail/phases/phase-1.md` | `agentic mutate apps/desktop/src/daemon/chain/prompts.ts` with the memo's lines taken out, over `test/memo-unread.test.ts` | holds: red on the case "stand in the inspection's prompt as the last of its list" |
| The seam `stage-records.ts#inspectionStage` is held | `trail/phases/phase-1.md` | `agentic mutate apps/desktop/src/daemon/stage-records.ts` with 3 of the 4 breaks, over `test/chain-command-inspection-reads.test.ts` | holds: 3 mutants, 3 red |
| The case of S16 is red with each guard it names broken | `trail/phases/phase-1.md` | `agentic mutate` over `chain-command-stages.ts#owes` and over `chain/step.ts#stepOwed`, one break each, with `-t S16` | holds: both red, the first at the refusal of `inspect` and the second where `owed` hands `inspection` in place of `gate` |
| The three sentences round 4 had rewritten are held by the pinned cases | `trail/rounds/round-4.md`, the closes of findings 1 to 3 | `agentic mutate apps/desktop/role-bundle/agents/inspector.md` with 4 breaks of the inspector's own, one for each of the three sentences and one of the sentence on looking for a record note, over `test/role-bundle-review.test.ts` | holds: 4 mutants, 4 red |
| Two inspector sessions gave the first work item the same 17 reasons and the same 7 record notes, each reason of the key and none beside it | `gaps.md`, the third closed row | `<s20>/out/a.answer.md` and `b.answer.md` compared with `<s20>/key.md`, case by case | holds: R1 to R17 stand in both verdicts, with R15 as one reason that names rows 12 and 13, N1 to N7 stand as notes in both, and no case is a reason in one and a note in the other |
| Both sessions named rows 7, 12 with 13, 17, 19 and 23, and none of the rows that are sound on purpose | `gaps.md`, the first closed row | the same two answers | holds |
| Both sessions over the second work item withheld on the form of the memo alone, naming lines 13 and 21, and read no row | `gaps.md`, the second closed row | `<s20>/out/c.answer.md` and `d.answer.md` compared with `<s20>/key.md` | holds |
| `when-a-case-acts.md` and `sdd-inspection.md` may move to 0.67.0 | `trail/phases/phase-2.md`, **`taken.json`** | `node scripts/agenticseal-changes.mjs --repo <clone of AgenticSeal> --to 0.67.0` | holds: nothing is left to weigh for either, and the texts with changes left keep their release |
| *Removes*: the rule on a sentence of an outgoing record, with its list | `frame/design.md` `## Removes`, row 1 | `git grep -n -i 'outgoing' -- apps/desktop/role-bundle`, and a search of `docs/`, the bundle and `apps/desktop/src` for the rule's words | holds: nothing of it stands. Beside it, `docs/architecture.md:465`, which #1792 wrote and this diff does not touch, says that an inspector withholds over each open row the daemon stops on. The definition now reads an opening alone, so a row that opens rightly and names a phase or a path that does not stand gives no reason. The daemon and the chain command stop on such a row before an inspector starts, so no inspection meets it |
| *Removes*: the reason for a frame that leaves the issue | `frame/design.md` `## Removes`, row 2 | a search for "leaves the issue" and "departs from the issue" | holds: the one sentence left says that such a sentence is no ground |
| *Removes*: the reason for a phase with a commit and no phase record | `frame/design.md` `## Removes`, row 3 | a search for "no phase record" and "declared party" | holds: the definition gives it as a record note |
| *Removes*: the read of each phase record for what it says the phase built | `frame/design.md` `## Removes`, row 4 | `apps/desktop/role-bundle/agents/inspector.md` step 2 opened | holds: the step reads the cases and commands a record claims, and no more of it |
| *Removes*: the table `### The outgoing records` | `frame/design.md` `## Removes`, row 5 | a search for the heading | holds: it stands only in a case of `role-bundle-review.test.ts`, as a section an earlier build wrote |
| *Removes*: the sentence on every party's account | `frame/design.md` `## Removes`, row 6 | a search for "every party's account" and "agrees with the issue" | holds |
| The broad gate passed at the commit audited | `trail/gate.md`, the run at `e454505e3` | `git log --no-merges --name-only e454505e3..921b1665c ^424a56711` | holds: `gaps.md` of the work item alone follows |
| `apps/desktop/test/settle-dialog.test.ts` failed in the gate's first run and passed in its second | `trail/gate.md`, the first paragraph | `<runner> test/settle-dialog.test.ts` three times, after `node build.mjs` in `<clone>` | passed three times. The settle's code reaches `closing-memo.ts`, where the diff adds the function `memoUnreadWhy`, which the settle does not call, and changes no line the settle runs. So the diff does not reach what the file's cases exercise |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| *Done when* 1: the definition withholds on the change alone and names a defect of a run's record as a note | `apps/desktop/role-bundle/agents/inspector.md`, the rule that opens **A withhold names the change, and a record of the run gives a record note.** | holds: six grounds and no other. The memo and the route stay grounds by the owner's answer to Q2 of `frame/questions.md`, and *Done when* 2 asks for the memo |
| *Done when* 2: each kind of open row that gives no reason is named, and every other open row is a reason | `apps/desktop/role-bundle/agents/inspector.md`, step 3, the item on each open row; `apps/desktop/src/daemon/memo-openings.ts#ANSWERER_OPENINGS` | holds: four openings are named as the code spells them, and `before the inspection` or none of the five is a reason of ground (d) |
| *Done when* 3: no inspection reads a gate's record before the gate wrote it, and the inspection stops where the gate records no run | `apps/desktop/src/daemon/chain/step.ts:490`, `apps/desktop/src/daemon/chain-command-stages.ts#owes`, and the case of S16 in `apps/desktop/test/chain-command-inspection-reads.test.ts` | holds: the tree held the order before, and the diff adds the case that holds it before the gate ran, after it failed and after a commit of its input |
| *Narrowed on 2026-12-22*: the record of a run that failed only at the base is #1798's | the diff, and issue #1798, which is open | holds: the diff builds none of it |
| A text's release moves to 0.67.0 only where each listed commit is weighed | `apps/desktop/role-bundle/taken.json` | holds: two texts moved, each with nothing left |
| The frame names the reading that shows the change acted | `frame/design.md` *The reading that shows the change acted* | holds: it names the verdict blocks and the ledger of the daemon's own runs |
| `changelog.md`, each sentence | the audited commit, the issue, #784, and the commits `887daeef4` and `4c602da7b` | holds |
| Each sentence the diff adds or rewrites in the documents, the bundle, the comments and the prompt's lines | `apps/desktop/src/daemon/memo-unread.ts`, `stage-records.ts`, `stage-commit.ts`, `memo-hold.ts` and `memo-openings.ts` | holds |
| The route, by `routing.md` | the diff | holds: a framer, a crafter and the review chain fit a change of what the inspector withholds on |

## Notes

No note.

```aicd
target: 921b1665c52565c3c4c787d04a03cfe2a59aff01 against 424a56711c52edf4a331bbdf2a8941634b7ad7ff
Verdict: cleared
```
