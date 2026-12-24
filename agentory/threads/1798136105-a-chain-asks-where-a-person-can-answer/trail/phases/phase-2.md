# Phase 2: 1798136105-a-chain-asks-where-a-person-can-answer

## What this phase found

Choices taken from the `left to the build` rows of `frame/plan.md` *Alternatives considered*:

- How the writers learn whether the work item stands in a request: `apps/desktop/src/daemon/stages-before-build.ts` takes a last parameter `requested`, true where the caller gives none. The daemon's chain gives what the store holds of the request. The chain command of a pane gives none, so it writes as before (`frame/design.md` *Scope*, Out).
- Which unit asks `request-hold.ts` at the read: `apps/desktop/src/daemon/daemon-record.ts#RecordSubject.keep`, the one place each read of a record reaches the lists from. So the question and its request reach the lists together, whatever was read: the worktree, an archive's store, or the branch of a work item whose folder a person removed, which takes its request at that read. `apps/desktop/src/daemon/daemon-chain-start.ts` gives no request at the read, so the meeting with #1981 that `frame/plan.md` *Overlap with the release* names is one comment's word there.
- Further statements of R2 that its search did not print: the comment of `stages-before-build.ts#recordRouteJudgment` that said a pane's judgment writes the same batch as the daemon's chain, the comments of `request` in `apps/desktop/src/daemon/repositories.ts` and `apps/desktop/src/shared/protocol-work-item.ts`, and three comments of `request-hold.ts` that called a work item in a request one handed over in it. Each is rewritten.

Departures from the frame:

- R2 marks the comment of `daemon-chain-start.ts` "or null where it was handed over in no request" as `stands`. A work item can now stand in a request no hand-over made, so the comment is rewritten to "stands in no request", and so is the comment of `withoutFolder` in that file.
- The two `add` items of `frame/design.md` `## Rule changes` said that the answer starts the chain, and that every work item in no request takes one. An answer starts a chain that rests on the question (`request-hold.ts#startsAtTurn`), and a chain a person never started waits for their start. An archived work item takes no request (N6). Both items are rewritten to say so, and the documents hold their text.
- `user-flow.md` drew one end for both cases of the answer. It is redrawn with the decision whether the chain had stopped at the questions. Its box of a pane's session named a work item made from no issue, and names one made on a picked branch, since the command writes the question only where the branch holds `issue.md`.
- Five test files held cases of a work item in no request that was asked. `test/chain-frame.test.ts`, `test/chain-frame-cut.test.ts`, `test/chain-workflow.test.ts` and `test/chain-route-left.test.ts` now stand that work item in a request, through the new option `request` of `test/chain-run.ts#standing`. `test/chain-branch-name.test.ts` removes the record of decisions where the first run wrote one, in a helper its cases share. The cases' own text, N4's among them, is unchanged there.

The run on the real path of N5, `test/chain-no-request.test.ts`, "takes one from a daemon in a process of its own": the daemon runs in a process of its own over a repository git made, its branch carries the question, and the answer goes over the socket in the message the window sends. The stored chain reads `parked` as an earlier build left it. The stages after the answer run on the fake adapter, and `gh` is a stand-in.

`seen red`, the cases of `test/chain-no-request.test.ts` against the daemon's code before the change. The run stops at the first case that fails, so the mutation claims below hold the others:

```
agentic red --timeout 0 --from d0734012d --tests "sh -c 'cd apps/desktop && OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/chain-no-request.test.ts --bail=1'" apps/desktop/src/daemon
agentic red: red (exit 1 with the paths as d0734012d holds them, exit 0 at HEAD f29ff5c50; 0 of 1 paths did not stand at d0734012d, and 0 files of HEAD's were taken out; 21.7s)
```

Mutation claim, over who takes a request:

```
agentic mutate --timeout 0 apps/desktop/src/daemon/request-hold.ts --replace 'item.archivedAt === null && item.request === null && openInBatch(questions)' 'item.request === null && openInBatch(questions)' --replace 'item.archivedAt === null && item.request === null && openInBatch(questions)' 'item.archivedAt === null && openInBatch(questions)' --replace 'item.request === null && openInBatch(questions).length > 0' 'item.request === null && questions.length > 0' --tests "sh -c 'cd apps/desktop && OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/request-hold.test.ts --bail=1'"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (14.4s)
```

Mutation claim, over the call that gives the request at the read:

```
agentic mutate --timeout 0 apps/desktop/src/daemon/daemon-record.ts --replace 'this.givesRequest(id, read) || ' '' --tests "sh -c 'cd apps/desktop && OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/chain-no-request.test.ts --bail=1'"
red: the cases failed against the mutation (exit 1) (71.2s)
```

Mutation claim, over the two readings of `requested`:

```
agentic mutate --timeout 0 apps/desktop/src/daemon/stages-before-build.ts --replace 'return requested && (await fileAt(' 'return (await fileAt(' --replace 'const batched = requested && issue' 'const batched = issue' --tests "sh -c 'cd apps/desktop && OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/chain-no-request.test.ts --bail=1'"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (61.1s)
```

Mutation claim, over the five calls of the daemon's chain that hand it in, for a judgment left, the frame, the reframe, the judgment's prompt and the judgment's commit:

```
agentic mutate --timeout 0 apps/desktop/src/daemon/daemon-chain-run.ts --replace 'this.turnOf(held.item), held.item.request !== null)' 'this.turnOf(held.item), true)' --replace 'null, skeleton, item.request !== null)' 'null, skeleton, true)' --replace 'fold.round, skeleton, item.request !== null)' 'fold.round, skeleton, true)' --replace 'skeletonOf(workflow), requested);' 'skeletonOf(workflow), true);' --replace 'this.turnOf(item), requested);' 'this.turnOf(item), true);' --tests "sh -c 'cd apps/desktop && OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/chain-no-request.test.ts --bail=1'"
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (80.4s)
```

The runs, in `apps/desktop`:

- `pnpm run typecheck` at 935769fb6: exit 0.
- `node scripts/test-in-electron.mjs` with 67 files that hold an issue's record, a question of the batch or a unit the phase changed, at 6b205c7df: exit 1, 6 cases of `test/chain-frame.test.ts`, `test/chain-frame-cut.test.ts` and `test/chain-workflow.test.ts` failed. They stood on a work item in no request that is asked, and f29ff5c50 stands it in one.
- `node scripts/test-in-electron.mjs` with the phase's files, `test/chain-orchestrator.test.ts` and `test/frame-batch.test.ts` of N7, `test/cut-commit.test.ts`, and the files whose case or helper changed, `test/chain-stage-cut.test.ts` and `test/chain-judgment-cut.test.ts` among them, at f29ff5c50: exit 0, 13 files and 216 cases.
- `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs` with the seven files of the layers `process` and `daemon` whose cases or worlds phases 1 and 2 added or changed: exit 0, 99 cases.

The commits after f29ff5c50 change comments and records alone. The other files that read a changed path are left to the broad run, which `gaps.md` holds.

The search for each fact the work changed, over every phase's commits:

```
git grep -n -F "Mend that record" -- docs apps README.md
git grep -n -E "handed over from an issue|made from an issue whose routing|in no request|stands in a request|이슈에서 넘겨받은|요청에 속하" -- docs apps/desktop/src apps/desktop/role-bundle README.md
git grep -n -i -E "the request its creation|handed over in a request|handed over in no|no hand-over" -- docs apps/desktop/src apps/desktop/role-bundle README.md
git grep -n -i -E "picked branch|branch (a|the) person picked|question of the batch" -- docs apps/desktop/src/daemon apps/desktop/role-bundle README.md
git grep -n -E 'Handed over [0-9]|"Handed over"|Handed over \$\{|when it was handed over|맡긴 때가' -- docs apps README.md
```

What they print and the build leaves standing, beside the rows the frame marks `stands`:

- `apps/desktop/src/daemon/daemon-chain-run.ts`, `daemon-chain-start.ts` and `chain-turn.ts`: they say what follows where a commit wrote the route question, and not when it does.
- `apps/desktop/src/daemon/decision-record-text.ts`, `record-blocks.ts`, `records-sent.ts`, `frame-answers.ts`, `frame-questions.ts`, `judged-models.ts`, `chain/routing.ts`, `stage-commit.ts`, `word-taken.ts` and `daemon-route.ts`: they give the form of a question of the batch and how its answer is taken, which the work leaves as it was.
- `apps/desktop/src/daemon/daemon-creation.ts`, `daemon.ts` and `chain/says.ts`: they are of a creation on a picked branch.
- `apps/desktop/src/renderer/form.ts`, `unsaved-edits.ts` and `apps/desktop/src/daemon/daemon-archive.ts`: their hand-over is the form's, or a file edit's.
