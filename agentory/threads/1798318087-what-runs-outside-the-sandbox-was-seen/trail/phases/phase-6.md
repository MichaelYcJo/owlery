# Phase 6: 1798318087-what-runs-outside-the-sandbox-was-seen

## What this phase found

**The paragraph has one form, one line, and phase 13 builds on it** (`apps/desktop/src/daemon/gate-where.ts#RAN_IN_WORKTREE`):

```
This check ran in the work item's worktree, so any file it loaded at a path git ignores was loaded as it stood there, and no review is shown such a file.
```

- `inspection-records.ts#gateText` writes it above the run block of every passed run, the broad gate's and each other check's, the daemon's and a pane's. The notes of the command and the paragraph of the processes a run left stand above it.
- What S27 and S29 state goes behind these words on the same line, so a reader that knows the opening knows both. The reader that #724 brings in 0.24.0 matches each line whole, so it reads a run under this line as "passed, with notes" until it knows the line.
- A run block that stood in a record before keeps no such line. Nothing says where that run was made.

**The paragraph alone is no note of a run** (`inspection-records.ts#holdsNotes`). The frame does not speak of it. The inspection's prompt names the inspector's rule on notes where the newest run wrote text above its block, and a line that stands above every run in the same words would have named that rule at every inspection. So that line is passed over where it stands in exactly these words, and the prompt is what it was. The inspector's definition says what the line is, and that it needs no row and is no reason. A line that names changed files is no such line, so the prompt names the rule for it as soon as phase 13 writes one. Judged against H5, whose first reader is the inspector.

**Which failures say where they ran** (`gate-outcome.ts#gateOutcome`'s `where`). H5 and S18 said it of "a run that fails there". The words `in the work item's worktree, with the files there that git ignores, ` open the sentence where the command itself failed: it exited with another code than 0, reached its time limit, or was ended by a signal Owlery did not send. They stand in the stage's failure and in the chain's sentence, and once where the sentence names two runs. A command that did not start, a run that a person, Owlery's end or a signal to the chain command stopped, and a passed run whose record was refused say why themselves, and no file git ignores is why. H5 and S18 state this now.

**The sentences of the frame that spoke of a setup or of a checkout** say what holds in this release: the check ran in the work item's worktree and loaded what stands there where git ignores it, whether or not a setup runs in the repository's new worktrees. They are the opening of `frame/design.md`, *Scope* items 4 and 7, S18, H5 and three rows of `## Rule changes`. What #2212 brings is named as #2212's.

**What the policy says.** `docs/architecture.md` states the two forms in *Code runs the order, the orchestrator judges*, and in *Agent adapters* that a check runs files at paths git ignores. `docs/aicd.md` says in the rule on the inspection's prompt that the line is no note.

**Seen red and broken.** The first three breaks are the `seen red` of the plan's case, `apps/desktop/test/chain-gate-where.test.ts`, which starts a daemon on a real repository whose check loads a file git ignores: with no paragraph, with a stage that does not say where, and with a chain that does not. The other breaks are of which failures say it, of the line passed over as a note, and of the pane's two refusals.

```
agentic mutate apps/desktop/src/daemon/inspection-records.ts --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/chain-gate-where.test.ts" --replace '${above(RAN_IN_WORKTREE)}' ''
red: the cases failed against the mutation (exit 1) (362.1s)
agentic mutate apps/desktop/src/daemon/daemon-gate.ts --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/chain-gate-where.test.ts" --replace '`${where}${kept}`' 'kept'
red: the cases failed against the mutation (exit 1) (1823.2s)
agentic mutate apps/desktop/src/daemon/gate-stage.ts --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/chain-gate-where.test.ts" --replace 'return `${first.where}$' 'return `$'
red: the cases failed against the mutation (exit 1) (52.2s)
agentic mutate apps/desktop/src/daemon/gate-outcome.ts --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/gate-outcome.test.ts --bail 1" --replace … (four pairs)
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (9.8s)
agentic mutate apps/desktop/src/daemon/inspection-records.ts --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/inspection-records.test.ts --bail 1" --replace ' && line !== RAN_IN_WORKTREE' ''
red: the cases failed against the mutation (exit 1) (3.0s)
agentic mutate apps/desktop/src/daemon/chain-command-stages.ts --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/chain-command-stages.test.ts -t broad.gate --bail 1" --replace … (two pairs)
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (35.9s)
```

**The set of phases 12 and 6**: 79 files. They are the ones that a search of `apps/desktop/test` for the changed modules, units and texts prints, the ones that read the changed documents and definitions, and `gate-line-view.test.ts` of the layer `app`, whose text changed. The other files of that layer wait for the broad run. The eight that failed expected a record or a sentence in its old words, or a line's number in such a record; they were corrected and ran again, with the new case and the ones that read the documents.

```
pnpm --filter @owlery/desktop run test <the 79 files>
      Tests  8 failed | 1298 passed (1306)
pnpm --filter @owlery/desktop run test test/inspection-records.test.ts test/chain-command-gate-leftovers.test.ts test/chain-command-inspection-reads.test.ts test/chain-standing.test.ts test/stage-records.test.ts test/gate-line-view.test.ts test/chain-gate-where.test.ts test/citations.test.ts test/documents-check.test.ts test/file-sizes.test.ts
      Tests  156 passed (156)
OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs <the 18 changed files of the layers process, daemon and app>
      Tests  2 failed | 300 passed (302)
OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/chain-judgments.test.ts
      Tests  36 passed (36)
```

The two cases that failed slowed stand in `apps/desktop/test/chain-judgments.test.ts`: "stays in the record where it is the ruling on an inspector's question" and "asks the judgment at a chain's second finding". Each ended at the 30 s bound of its wait for the chain's rest, with the chain still running. The phase changed one expected text of that file, in neither of the two, and no wait. The file by itself passed slowed, so the bound is near for these two in a slowed run beside other files. Whether they pass so on the base was not run.

Cases that drive another program:
- `apps/desktop/test/chain-gate-where.test.ts` "commits a passed run with one line": the read of the record stands on the chain's rest, shown reached by the wait of `c.chain(a.id, "rested")`; the read of the failure stands on the chain's stop, shown reached by the wait of `c.chain(a.id, "stopped")`
- none in the other changed files: each changes the text a case expects, and no act and no wait
