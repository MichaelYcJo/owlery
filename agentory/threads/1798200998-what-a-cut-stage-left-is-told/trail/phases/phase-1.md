# Phase 1: 1798200998-what-a-cut-stage-left-is-told

## What this phase found

The frame holds against the tree with #2009 and #1641 in it. Its coordinates are units and sentences, and each was found where it names it.

### Gaps filled

- **The rule on a `.env` file's heavy decision stands in two more sections of `docs/architecture.md`**, *Records are committed to the repository* and *Code runs the order, the orchestrator judges*, each as "A stage's edit". Both now name no writer, in both editions, with their items in `## Rule changes` and a row in `frame/plan.md` *Judgments of the run*. Judged against the first row of 2026-12-25 there. The `check:` line of *Agent adapters* names the three new test files, with its items.
- **No kept read reads, or none stands though the stage names a file.** T6 asks for a decision and gives no word on `.env` files. One decision says that neither kind was read, heavy as that of the files that run. The error of the parse goes to the log and not to the record, since it can name a path of the machine. Judged against H1 and H2.
- **A kept read with no `env`**, of the build of #469 or where the `.env` read failed, says nothing of `.env` files, as a stage that ended says nothing where that read failed. Judged against H1.
- **A merge tells nothing while the daemon keeps a stage's commit**, since T13 has that commit finished first and only the chain finishes it. The sentence says so.
- **The chain stops where the record cannot be written**, with why, and the kept read stays for the next start. T10 covers a refused commit alone. Going on would list a stage before the telling.
- **The press asks again whether the work item can merge once its turn of the base comes**, right before the act, since the act writes in the worktree.

### Choices the frame left to the build

- The two sentences of a merge that waits are in `apps/desktop/src/daemon/cut-stage-files.ts#CutStageFilesSubject.beforeMerge`, one for what was recorded and one for what could not be. At the watch, the first stands on the pull request until the read after it, which then says that no inspection is cleared at the new head. The heavy decision itself stays on the work item's line.
- Of a cut stage, the decision names a frame, a build or a fix pass alone. The daemon keeps a read before those kinds alone, so a round that was cut is not named as the stage the read belongs to.
- `apps/desktop/test/chain-cut-files.test.ts` holds T1, T2, T4, T5, T10, T11, T12 and T14 over a chain, `apps/desktop/test/cut-files-merge.test.ts` T7, T8, T9 and T10 over a merge, and `apps/desktop/test/cut-stage-files.test.ts` the module's T4, T5, T6, T9, T10, T11 and T12. T3 is the rewritten case of `apps/desktop/test/chain-run-files-live.test.ts`, T13 its case that stays, and T14's dropped field is in `apps/desktop/test/chain-store.test.ts`.

### What the merge of #470 has to weigh

#470 and this work both read before the chain's act and before a merge. In the chain, its read stands in `beginChain`, before the first act here. On the merge path, `beforeMerge` writes the record and then commits through the bounded git, which #470 has refuse where planted configuration stands. So the record is written and not committed there, as T10 has it. Whoever merges second may have the act ask #470's read before it writes.

### Seen red

The cases of a chain and of a merge were seen red without the change, all 10, T1, T2, T4 and T7 among them. The commit before the change is this branch's merge of the base, which holds `d83094eff`, the commit the frame names, as an ancestor: at `d83094eff` itself the helpers of the base's newer cases do not stand.

```
agentic red --from 4ce19796a --tests "node scripts/test-in-electron.mjs test/chain-cut-files.test.ts test/cut-files-merge.test.ts" <the changed paths under apps/desktop/src>
agentic red: red (exit 1 with the paths as 4ce19796a holds them, exit 0 at HEAD 65108e504; 1 of 22 paths did not stand at 4ce19796a, and 1 files of HEAD's were taken out; 148.9s)
```

The two files import nothing of the new module, and each case failed on its own assertion or wait.

T7 and T8 were also seen red with the merge's own call of the act removed, `apps/desktop/src/daemon/daemon-pull-request.ts#mergeRead` and `apps/desktop/src/daemon/daemon-merge-pull-request.ts#press`.

```
agentic mutate apps/desktop/src/daemon/daemon-pull-request.ts --replace "const untold = await this.cutFiles.beforeMerge({ repository, item });" "const untold: string | null = null;" --tests "node scripts/test-in-electron.mjs test/cut-files-merge.test.ts --bail 1"
red: the cases failed against the mutation (exit 1) (82.3s)
```

```
agentic mutate apps/desktop/src/daemon/daemon-merge-pull-request.ts --replace "const untold = await this.uses.cutFiles.beforeMerge(held);" "const untold: string | null = null;" --tests "node scripts/test-in-electron.mjs test/cut-files-merge.test.ts --bail 1"
red: the cases failed against the mutation (exit 1) (728.3s)
```

### Mutations

The seam in `apps/desktop/src/daemon/daemon-chain-run.ts#runChain`, the call that tells before the step is read, was broken, and the first case of `chain-cut-files.test.ts` failed.

```
agentic mutate apps/desktop/src/daemon/daemon-chain-run.ts --replace "if (await this.cutFiles.beforeStage(held)) continue;" "" --tests "node scripts/test-in-electron.mjs test/chain-cut-files.test.ts --bail 1"
red: the cases failed against the mutation (exit 1) (74.8s)
```

The keeping of the `.env` read in `apps/desktop/src/daemon/daemon-chain-stage.ts#runStage` was broken.

```
agentic mutate apps/desktop/src/daemon/daemon-chain-stage.ts --replace "env: envBefore }" "env: null }" --tests "node scripts/test-in-electron.mjs test/chain-cut-files.test.ts --bail 1"
red: the cases failed against the mutation (exit 1) (359.1s)
```

The module, in 14 breaks. The one that survived took out the first look at whether the chain runs in `beforeMerge`. The case "touches nothing while the chain runs, whose read is that of the stage at work" now also asks while a stage's act holds the worktree's turn, and is red on that break.

```
agentic mutate apps/desktop/src/daemon/cut-stage-files.ts <14 pairs> --tests "node scripts/test-in-electron.mjs test/cut-stage-files.test.ts --bail 1"
agentic mutate: 14 mutants, 13 red, 1 SURVIVED, 0 with no verdict (73.3s)
```

```
agentic mutate apps/desktop/src/daemon/cut-stage-files.ts --replace "if (this.uses.chains.has(item.id) || !this.mayOwe(item)) return null;" "if (!this.mayOwe(item)) return null;" --tests "node scripts/test-in-electron.mjs test/cut-stage-files.test.ts --bail 1"
red: the cases failed against the mutation (exit 1) (24.6s)
```

The kept file's form, and the wording of a decision on `.env` files.

```
agentic mutate apps/desktop/src/daemon/run-files-kept.ts <3 pairs> --tests "node scripts/test-in-electron.mjs test/run-files.test.ts --bail 1"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (18.1s)
```

```
agentic mutate apps/desktop/src/daemon/chain/says.ts --replace "since Owlery read the worktree before it" "by it" --tests "node scripts/test-in-electron.mjs test/stage-outcome.test.ts --bail 1"
red: the cases failed against the mutation (exit 1) (6.8s)
```

### The case for the run on the real path

The second case of `role:run:run-files` was rehearsed with a stand-in for the session, from a copy of the file that is not committed, and passed: the chain listed round 1 after the decision's commit. That shows that the case's own steps hold, and says nothing of a real session.

### The account of the search

```
git grep -n -e 'next stage whose grant writes' -e 'next stage that writes' -e 'no decision names yet' -e 'until the chain lists its next stage' -e 'which one the daemon.s end cut held until now' -e '허락받은 다음 단계' -- docs apps/desktop scripts
git grep -n -e runFilesChanged -e RUN_FILES_CHANGED -e 'A file that runs changed' -- docs apps/desktop scripts
git grep -n -e 'file unmarked' -e 'since that read ends' -- docs apps/desktop scripts
git grep -n -i -e "stage's edit" -e "stage edited" -e "edits of a `.env`" -e '단계가 `.env`' -- docs apps/desktop scripts
git grep -n -i -e 'kept read' -e 'read before the session' -e 'run-files-kept' -e runFiles -- docs apps/desktop/src apps/desktop/role-bundle scripts
```

- `apps/desktop/test/chain-store.test.ts`: gives a stored stage the field `runFilesChanged` and holds that it is dropped (T14).
- `apps/desktop/test/chain-failed-questions.test.ts`, `apps/desktop/test/env-files.test.ts`, `apps/desktop/test/stage-outcome.test.ts`: each speaks of a stage's edits where the case has the stage make them.
- `docs/roadmap.md`, the row of 0.10.4: what that release did at its time.
