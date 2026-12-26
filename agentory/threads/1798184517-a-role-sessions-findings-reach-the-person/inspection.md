# Inspection: 1798184517-a-role-sessions-findings-reach-the-person

The tables are those of the run at `8ea93cf54`. `<clone>` is this inspection's own clone at that commit, and `<scratch>` its scratch directory. Each `agentic mutate` ran in `<clone>` with `--cwd apps/desktop` and `node scripts/test-in-electron.mjs --bail 1 <file>`.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| Neither body of the settle's pull request holds a word of a finding, the first reason of the block at `06f6d0cb5` | `changelog.md`, the paragraph that opens "Owlery adds nothing"; `docs/architecture.md:634` | `node <scratch>/test_tmp_settle.cjs` and `node <scratch>/test_tmp_body.cjs`: `settleBody` and `judgedBody` over a repository git made, with a step that costs `exposes` and one whose `how:` line does not read | holds: each names the step by its number and its line, or the refused line alone, and holds no word, path or cost of the finding |
| The breaks of what the settle posts are red | `trail/rounds/round-3.md` *Probes* | `agentic mutate` on `settle.ts` (2) and `release-settle.ts` (1) under `test/settle-removal.test.ts` | holds: 3 red |
| `round-3#1`: a finding with a key below its first blank line keeps each line, and an example below one that never closes stays quoted | `trail/rounds/round-3.md` finding 1 | round 3's `test_tmp_real.cjs` over its 41,356 answers, against the code of `4e43d9adf` and of `8ea93cf54` | holds: with no other fence open, 572 answers gained an action or a question and 2 lost one before the fix, and none does after it. Findings cut: 709 before, 2 after |
| `round-3#1`: its case was red before the fix | the same | `node scripts/test-in-electron.mjs test/met-findings.test.ts` in `<clone>`, with `met-findings.ts` of `4e43d9adf`, then with HEAD's | holds: 1 failed, the finding's case, and 45 of 45 pass at HEAD |
| `round-3#1`, first judged clause: a case fails with the change taken out | the fix's diff | `agentic mutate apps/desktop/src/daemon/chain/met-findings.ts`, 4 breaks, one for each condition and the cut, under `test/met-findings.test.ts` | holds: 4 red |
| `round-3#1`, second judged clause: no format another program reads changes | the fix's diff, `32ef5de80` and `aaf4450e3` | read | holds: the pass moves where one block of an answer ends, and the block, the step and the record keep their form |
| `round-3#2`: the changelog says what the bodies hold | `trail/rounds/round-3.md` finding 2 | `node <scratch>/test_tmp_body.cjs`: `pullRequestBody`, `settleBody` and `judgedBody` over one record with two findings, an action, a heavy decision and an open row of the memo | holds: no body has a word of either finding; the work item's body has the review's finding by its title, the action, the decision and the changelog, and the settle's has the row's `item:`, as the paragraph says |
| `round-3#2`, both judged clauses | the fix's diff, `5250acff7` and `9a91fe81a` | read | holds: the fix changes records alone, no behaviour and no format |
| 41 answers lose an action or a question and 78 gain one, each with a second open fence | `gaps.md` *Not done* | the run of `round-3#1` | holds: 41 and 78, and none without such a fence |
| No block of a finding fails a stage, a broken one among them | `apps/desktop/src/daemon/daemon-chain-stage.ts`, the comment above `metFindingsOf` | `node <scratch>/test_tmp_forms.cjs` and `node <scratch>/test_tmp_unclosed.cjs`: 21 forms for each of the five roles | holds: none threw. The action the last run lost below a finding that never closes is read now |
| A stage's questions, its actions and its record are read from the answer without its findings | `trail/rounds/round-1.md` finding 4 | `agentic mutate` on `daemon-chain-stage.ts`, 3 breaks, under `test/chain-met-findings.test.ts` | holds: 3 red |
| An action that opens as a finding's step does stands behind Owlery's words | `trail/rounds/round-1.md` finding 1 | `agentic mutate` on `chain/answers.ts` and `chain/judgments.ts`, under `test/finding-step.test.ts` | holds: 2 red |
| The body of a work item's pull request leaves out each step that holds a finding | `trail/rounds/round-2.md` *Confirmations* | `agentic mutate` on `github.ts`, under `test/pull-request.test.ts` | holds: red |
| A step that files an issue keeps the directory at a settle, and no other step does | `trail/phases/phase-4.md` | `agentic mutate` on `settle.ts`, 2 breaks, under `test/settle.test.ts` | holds: 2 red |
| A finding's step holds no merge, and a lost step of another kind does | `trail/phases/phase-1.md` | `agentic mutate` on `pull-request-watch.ts`, 2 breaks, under `test/pull-request-watch.test.ts` | holds: 2 red |
| The list of kept findings opens closed | `trail/phases/phase-2.md` | `OWLERY_BACKGROUND=1 agentic mutate` on `renderer/shared.ts`, under `test/kept-findings-view.test.ts` | holds: red |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| A role hands a defect over in a form that says its cost, its place and whether it was run or read, the record keeps it, and a case holds it for each role | rule 25 of `apps/desktop/role-bundle/skills/agent-contract/SKILL.md`; `chain/met-findings.ts`; `test/chain-met-findings.test.ts` | holds |
| Owlery sorts such a finding, and a put-off finding of a round, by its cost | `chain/met-findings.ts#stepOf`; `changelog.md`, "is still filed in one step for each round, as before" | holds for a finding met outside the work. The half on a round's put-off `should` is the second pull request's, and no sentence read claims it |
| The person sees both in the window, and nothing is filed without them | `renderer/shared.ts`, `renderer/view/kept-findings.ts` | holds: "Copy issue" writes the clipboard alone |
| What the sorting said, and by whom, stands in the record, and the person can turn it over | the `grounds:` and `by:` of the step; "Mark taken" and "Copy issue" on a row of either kind | holds, as `frame/questions.md` Q1's default reads the turn |

## Notes

No note. The second reason of the block at `06f6d0cb5` is closed too: `docs/product.ko.md:58` gives the reason behind the filing step, as the English edition does.

```aicd
target: 06f6d0cb54e41522434944e181274faed6e58680 against eb023a217bcb214bc32f43d4578b915791eb0464
Verdict: withheld reason: (1) `changelog.md` says "The body of a new pull request lists nothing a role met outside its work", and the body of the settle's pull request, which Owlery opens for a release, lists each finding nobody filed in the role's own words with its paths: `apps/desktop/src/daemon/settle.ts:194` writes the step's `does:` into the row, and `apps/desktop/src/daemon/release-settle.ts:104-113` writes the row into the body, so a finding that costs `exposes` is posted by Owlery; (2) `docs/product.ko.md:58` now gives "a delegated merge does not wait for that step" as why a kept finding is on no line, since the added sentence stands between the filing step and its reason, where the English edition and `apps/desktop/src/renderer/view/decisions.ts#decisionMark` give it as why the filing step stays on the line
```

```aicd
target: 8ea93cf54a7dd9a52652597a3927bc1e8d1a7f24 against eb023a217bcb214bc32f43d4578b915791eb0464
confirms: round-3#1
confirms: round-3#2
Verdict: cleared
```
