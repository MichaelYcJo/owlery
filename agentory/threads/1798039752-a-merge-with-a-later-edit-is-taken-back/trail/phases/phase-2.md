# Phase 2: 1798039752-a-merge-with-a-later-edit-is-taken-back

## What this phase found

The frame held but for one statement. The rest of *Scope* is built, with the clause of H2 on the stage, the refused start and H3. Both documents carry the items of `## Rule changes`.

**The statement that did not hold is A11's removal of the copies with a repository that is removed.** `docs/product.md` *What we deliberately don't do* says that removing a repository from Owlery removes nothing on disk unless the person chooses it there. The policy outranks the frame, so such a removal leaves the copies. They go only where the work item is deleted, also by the choice in that dialog that deletes its work items. Where git reads nothing in the repository's folder, a delete removes nothing on disk, the copies neither, as it already leaves the store of an archive.

The added paragraph of both documents departs from the text of `## Rule changes` in three places, since the code is narrower or wider than that text:

- A file that holds what the branch's head holds is not copied (phase 1's reading).
- The sentence that names a copy is the chain's stop, the failure of the pass's stage, or the refusal of a start, and only while the daemon runs on.
- The copies stay where a repository is only removed from Owlery.

Each reader of a stage's `failure` was listed by renaming the field in `apps/desktop/src/shared/protocol-chain.ts` and reading what the typecheck refused. The classes, each with its case:

- Two decide from it, and compare it without the clause: `apps/desktop/src/daemon/chain-restart.ts#cutStage` and `apps/desktop/src/daemon/chain-start-refusal.ts#whyNoStart`.
- One hands it to an agent, without the clause: `apps/desktop/src/daemon/chain/step.ts#failedPass`. The copy is the person's, and an agent's commands read no file of the run folder.
- One shows a pass's failure to the person, with the clause: `apps/desktop/src/renderer/view/approval-line.ts`.
- The others copy it, write it, or read it of a gate's or a pull request's stage, which carries no clause.

Gaps of the frame, filled, which the proofer reads:

- H2 names the usage limit and the daemon's end. A stage that failed for another reason, such as a stop the person asked for, gets the clause too, beside the chain's sentence, since the next start writes over that sentence.
- A take-back that failed and left a copy writes `; Owlery could not take back its merge of <base>: <why>` before the clause.
- Where the limit held the pass before the chain listed its stage and a copy was made, the chain stops with the sentence that names the copy, and does not rest. No stage can carry the name there, as at a refused start.
- A work item that left Owlery's lists during its pass has no merge taken back. Where it left during the take-back, or the daemon closed then, the copy is named in the daemon's log alone.
- An id can be given again after the lists were lost. The copies that stand under it are moved to `<id>-earlier-<n>`, so a delete of the new work item does not remove an earlier one's text.
- Owlery follows no link in the place of `taken-back` or of a work item's folder in it, neither to make a copy nor to remove one.

What stays open, for the orchestrator:

- The dialog of a delete does not name the copies it removes. `docs/product.md` wants what a delete loses named, and naming them needs a field of the protocol, which *Operational impact* of `frame/plan.md` excludes.
- A copy is named nowhere where the daemon ends between the copy and the sentence (A12).

Choices taken from the rows `left to the build` of `frame/plan.md` *Alternatives considered*:

- The words of the refused start: `Owlery took back its merge of <base> left under way in the worktree and keeps ..., and the chain can start again`.
- The base stands with no backticks in the stage's clause, as H2 spells it, and with them in the refused start, as that sentence had them.
- `apps/desktop/src/daemon/daemon-chain-run.ts` gained no line: the write of the clause stands in `apps/desktop/src/daemon/daemon-chain-start.ts#ChainStartSubject.nameCopy`.

This departs from the phase's *Verified by* cell: the phase ran each test file it changed but `role-session-merge.test.ts`, which starts real agents. Beside them it ran `daemon-merge-pass.test.ts`, `daemon-usage-hold.test.ts`, `daemon-pull-request.test.ts`, `daemon-repositories.test.ts` and `file-sizes.test.ts`, and of the built-app files `approval-line.test.ts`, `usage-hold-view.test.ts` and `daemon-restart.test.ts`. `gaps.md` holds the other files that `node apps/desktop/scripts/tests-reading.mjs` prints for its paths.

`apps/desktop/test/role-session-merge.test.ts`, the run on the real path, now also holds that no copy is kept and that the pass's stage has no failure. Nobody has seen those two assertions run, or fail.

In each command below `<run>` is `pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs`, `<daemon>` is `apps/desktop/src/daemon`, and `<breaks>` is the `--replace` pairs the sentence above the block names.

The clause, against breaks of each condition, of its two forms and of the failure it follows:

```
agentic mutate <daemon>/chain/taken-back.ts --timeout 900 --tests "<run> test/taken-back.test.ts --bail 1" <breaks>
agentic mutate: 7 mutants, 7 red, 0 SURVIVED, 0 with no verdict (8.2s)
```

Each of the three readers with the clause left in the failure, under its own test file, `chain-restart.test.ts`, `chain-start-refusal.test.ts` and `chain.test.ts`:

```
agentic mutate <daemon>/chain-restart.ts --timeout 900 --tests "<run> test/chain-restart.test.ts --bail 1" <breaks>
red: the cases failed against the mutation (exit 1) (2.2s)
```

```
agentic mutate <daemon>/chain-start-refusal.ts --timeout 900 --tests "<run> test/chain-start-refusal.test.ts --bail 1" <breaks>
red: the cases failed against the mutation (exit 1) (2.4s)
```

```
agentic mutate <daemon>/chain/step.ts --timeout 900 --tests "<run> test/chain.test.ts --bail 1" <breaks>
red: the cases failed against the mutation (exit 1) (4.6s)
```

The pass that hands the copy on. Two breaks survived: the clause asked for with no copy, and the log written where a chain is. The cases were changed for them, and the second block is the run after.

```
agentic mutate <daemon>/daemon-merge-pass.ts --timeout 900 --tests "<run> test/merge-pass-stages.test.ts --bail 1" <breaks>
agentic mutate: 7 mutants, 5 red, 2 SURVIVED, 0 with no verdict (36.6s)
```

```
agentic mutate <daemon>/daemon-merge-pass.ts --timeout 900 --tests "<run> test/merge-pass-stages.test.ts --bail 1" <breaks>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (101.9s)
```

The removal of the copies, the move aside and the refusal of a link:

```
agentic mutate <daemon>/taken-back-copies.ts --timeout 900 --tests "<run> test/merge-take-back.test.ts --bail 1" <breaks>
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (44.7s)
```

The seams, under a real daemon. First the start: the clause not written, the refusal dropped in two ways, and the words of H3.

```
agentic mutate <daemon>/daemon-chain-start.ts --timeout 1800 --tests "<run> test/daemon-merge-pass-left.test.ts --bail 1" <breaks>
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (155.0s)
```

The pass's own call of it:

```
agentic mutate <daemon>/daemon-chain-run.ts --timeout 1800 --tests "<run> test/daemon-merge-pass-left.test.ts --bail 1" <breaks>
red: the cases failed against the mutation (exit 1) (42.2s)
```

The delete. The break that survived takes out the second removal, which runs once the work item's chain has ended. It guards a delete that lands while a take-back is copying, a moment no case reaches, so nothing holds it.

```
agentic mutate <daemon>/daemon-work-items.ts --timeout 1800 --tests "<run> test/daemon-merge-pass-left.test.ts --bail 1" <breaks>
agentic mutate: 2 mutants, 1 red, 1 SURVIVED, 0 with no verdict (88.3s)
```

The wiring of the delete and of the move aside, each taken out alone:

```
agentic mutate <daemon>/daemon-wiring-work-items.ts --timeout 1800 --tests "<run> test/daemon-merge-pass-left.test.ts --bail 1" <breaks>
red: the cases failed against the mutation (exit 1) (52.8s)
```

```
agentic mutate <daemon>/daemon-wiring-work-items.ts --timeout 1800 --tests "<run> test/daemon-gate.test.ts --bail 1" <breaks>
red: the cases failed against the mutation (exit 1) (25.4s)
```
