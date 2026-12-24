# Inspection: 1798136105-a-chain-asks-where-a-person-can-answer

`<clone>` is a clone of the audited commit in the inspection's scratch directory, with the dependencies copied into it. "The run" is `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs <file> --bail=1` in its `apps/desktop`. A mutant is run on that clone, or on a copy of it, and taken back after the run. `git status --porcelain` printed nothing in them before the first run, and nothing after the last run in each clone whose runs ended by themselves.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The cases of `apps/desktop/test/chain-no-request.test.ts` are red against the daemon's code before the change | `trail/phases/phase-2.md:23` | `agentic red --timeout 0 --from d4c11b7bc --tests "<the run of test/chain-no-request.test.ts>" apps/desktop/src/daemon` | holds: red, exit 1 at the merge base and 0 at the audited commit. The case of N1 expects the chain `rested` with a pull request and gets it `parked` with none, which is #1978's defect. |
| Who takes a request of its own is held by cases: an archived work item, one in a request, and a question that parks take none | `trail/phases/phase-2.md:30` | the record's `agentic mutate` over `request-hold.ts`, with `test/request-hold.test.ts` | holds: 3 mutants, 3 red |
| The call that gives the request at the read of a record is held by a case | `trail/phases/phase-2.md:37` | the record's `agentic mutate` over `daemon-record.ts`, with `test/chain-no-request.test.ts` | holds: red, at the case of the picked branch that carries the question |
| The frame's reading of `requested` is held by a case | `trail/phases/phase-2.md:44`, its second mutant | the run of `test/chain-no-request.test.ts` with `const batched = issue` | holds: exit 1, at the case of N3 |
| The calls of the chain that hand the request in for a judgment left and for the reframe are held by cases | `trail/phases/phase-2.md:51`, two of its five mutants | the run of `test/chain-no-request.test.ts`, once with `true` for each | holds: exit 1 at the case of N2, `parked` for `rested`, and exit 1 at the case of N3 |
| A parked chain that its own open questions refuse stays `parked`, and both cases are red with the condition taken back to `cut` alone | `trail/rounds/round-1.md:33` | `agentic mutate --timeout 0 apps/desktop/src/daemon/chain-restart.ts --replace '(from === "cut" \|\| from === "parked")' 'from === "cut"'`, once with `test/chain-restart.test.ts` and once with `test/chain-no-request.test.ts` | holds: red in each, `stopped` for `parked` |
| Which of the two texts takes which sentence, and the words that say to commit, are held by a case | `trail/phases/phase-1.md:17` | the run of `test/cut-commit.test.ts`, once with each of the record's two mutants | holds: exit 1 each, at the case of #1982, whose expected sentence says to commit |
| The question screen's head is held with a time and without one | `trail/phases/phase-3.md:22` | the record's `agentic mutate` over `view/questions.ts`, with `test/view-questions.test.ts` | holds: 2 mutants, 2 red |
| What R1 rewrites stands nowhere in its old words | `trail/phases/phase-1.md` | `git grep -n "Mend that record" -- docs apps README.md` | holds: the one unit of `apps/desktop/src/daemon/cut-commit.ts:490` and the cases that quote it |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| #1978: a work item with no request whose route is judged by the chain is never parked on a question of the batch: it goes on by the judgment, or the question can be answered where the work item is shown. A case holds it. | `apps/desktop/src/daemon/stages-before-build.ts:296` and `:751`, the calls of `apps/desktop/src/daemon/daemon-chain-run.ts`, `apps/desktop/src/daemon/request-hold.ts:132`, `apps/desktop/src/daemon/daemon-record.ts:341`, `apps/desktop/test/chain-no-request.test.ts` | holds: the chain writes it no such question at a judgment, a judgment left, a frame or a reframe, and goes on. Where the record holds one all the same, the read gives the work item a request before a list carries the question, the view and the question screen offer it, and the answer starts the parked chain. |
| #1978: a work item with a request is asked as today. | the same units with `requested` true, which the store's request gives, and `apps/desktop/test/stages-before-build.test.ts`, `apps/desktop/test/chain-orchestrator.test.ts` and `apps/desktop/test/frame-batch.test.ts` | holds: the conditions are the ones of the merge base once `requested` is true, and the diff changes none of the three files |
| #1982: the stop over the text the branch's last commit holds says to mend the record, to commit it and to start the chain again, and a case holds it. | `apps/desktop/src/daemon/cut-commit.ts:490`, `apps/desktop/test/cut-commit.test.ts:495` | holds: both throws take the sentence. The case also shows that a text mended in the worktree alone gives the same stop, and that a commit of it ends the stop. |
| #1982: the stop over a refused commit's text in the worktree stays as it is. | the same unit where `head` is null, and the case of a kept commit that is refused | holds: the sentence is unchanged there, and the next start commits the mended text |

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `changelog.md:9`, "Answering that one first left the work stopped after the other was answered." | No contradiction: `chain-restart.ts` stored such a chain `stopped`, and no later answer started it. The sentence leaves out that before this work a work item in no request could have the other question answered by an edit of its record alone, and that the fix also reaches a work item made from an issue. A text that says both: "Where a work item holds both a question of the question screen and one you answer in its own view, the order of your answers no longer matters. Answering the one in its view first stopped the work, and answering the other did not start it again." |

```aicd
target: f5641d820 against d4c11b7bc
Verdict: cleared
```
