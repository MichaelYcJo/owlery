# Phase 4: 1797902739-a-should-goes-to-an-issue-unless-its-fix-is-small

## What this phase found

**Choices the frame left to the build:**

- `src/shared/filing-step.ts` holds the opening H4 gives, and `chain/settlement.ts#followUpStep` writes the step with it.
- The sentence of the hold (`chain/says.ts#heavyUnreadSays`) gained "It does not wait for a step that files follow-up issues." Without it, a person held on a heavy decision could mark a filing step taken for the merge's sake, and that commit owes the inspection again.

**Gaps of the frame, filled, for the proofer of the round to read:**

- A step marked taken that no commit holds yet holds a delegated merge. The frame does not say whether a filing step does so. It does not: a mark whose commit waits for a session or fails would otherwise hold a merge that the same step left alone does not hold. The merge can then go out before the mark's commit, which lands on the branch alone.
- A mark after the merge lands on the branch alone too, so the base's `decisions.md` goes on reading `left` for the step. The line and the view read the worktree's record.
- `docs/design.md` asks for a shot of each view a change of the window touches. The inbox view of the screenshot run ends above the group of finished work items, and its merged work item holds no filing step. So the two files of `screenshots/` are captures of the run on the real path below, in Night watch's dark and light appearances, and `pnpm run screenshots` makes neither. After a merge of the base, no view of that run compares with them.

**The run on the real path (S10).** It ran the app built from dd0e1b0a1 in the background, on a temporary repository. The one work item's pull request was stored merged. Its record, written by the daemon's own writers, held an unread heavy decision, a weighing and the step that files its one finding. The login shell's `PATH` named neither `gh` nor `claude`. `<run>` is a folder outside the repository, and the app stood in it as a build with a link to `apps/desktop/node_modules`:

```
OWLERY_BACKGROUND=1 <electron> <run>/app-build --remote-debugging-port=<port> --user-data-dir=<run>/app
```

| Read | The window |
|---|---|
| The line before | "Merged", then "1 step for you", and no count of the two decisions |
| The view | "Steps for you" with the step and "Mark taken" |
| The line 4 s after the press | "Merged" and no count |

The branch gained the one commit `chore: record that the person took step 3`, the worktree was clean, and the store held no chain, so the mark started no stage on the merged work item. The app and its daemon were ended.

**Claims.** `<breaks>` stands for the `--replace` pairs of a call, and `<scratch>` for the builder's scratch directory. Each `<cases>` is `node scripts/test-in-electron.mjs test/<file>`, and in a call of `agentic red` it runs through `pnpm --dir apps/desktop exec`. The changed cases were seen red against the code before the phase:

```
agentic red --from b902324a8 --tests "<cases: role-bundle-texts.test.ts>" apps/desktop/role-bundle
agentic red: red (exit 1 with the paths as b902324a8 holds them, exit 0 at HEAD dd0e1b0a1; 0 of 1 paths did not stand at b902324a8, and 0 files of HEAD's were taken out; 4.9s)
agentic red --from b902324a8 --tests "<cases: pull-request-watch.test.ts>" apps/desktop/src/daemon/pull-request-watch.ts
agentic red: red (exit 1 with the paths as b902324a8 holds them, exit 0 at HEAD dd0e1b0a1; 0 of 1 paths did not stand at b902324a8, and 0 files of HEAD's were taken out; 2.6s)
agentic red --from b902324a8 --tests "<cases: view-line.test.ts>" apps/desktop/src/renderer/view/decisions.ts
agentic red: red (exit 1 with the paths as b902324a8 holds them, exit 0 at HEAD dd0e1b0a1; 0 of 1 paths did not stand at b902324a8, and 0 files of HEAD's were taken out; 2.7s)
agentic red --from b902324a8 --tests "<cases: chain-store.test.ts>" apps/desktop/src/daemon/chain/says.ts
agentic red: red (exit 1 with the paths as b902324a8 holds them, exit 0 at HEAD dd0e1b0a1; 0 of 1 paths did not stand at b902324a8, and 0 files of HEAD's were taken out; 2.4s)
```

The two cases of `test/filing-step.test.ts` and the new assertions of the others were seen red under breaks of single conditions, in `apps/desktop` at dd0e1b0a1:

```
agentic mutate src/shared/filing-step.ts --tests "<cases: filing-step.test.ts>" --out <scratch>/m1 <breaks>
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (4.5s)
agentic mutate src/daemon/pull-request-watch.ts --tests "<cases: pull-request-watch.test.ts>" --out <scratch>/m2 <breaks>
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (6.4s)
agentic mutate src/renderer/view/decisions.ts --tests "<cases: view-line.test.ts, view-decisions.test.ts>" --out <scratch>/m3 <breaks>
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (7.5s)
agentic mutate src/daemon/judgment-records.ts --tests "<cases: filing-step.test.ts>" --out <scratch>/m4 <breaks>
red: the cases failed against the mutation (exit 1) (3.8s)
```

**Runs at dd0e1b0a1.** `node apps/desktop/scripts/tests-reading.mjs` names 377 files for the phase's paths. Each run below exited 0.

- The 96 `logic` files passed, 1592 cases.
- Of the 209 files of `process`, `daemon` and `pty`, 20 passed, 392 cases: `chain-command-setup`, `chain-command-stages`, `chain-inspection`, `chain-judgments`, `chain-pull-request`, `chain-standing`, `daemon-bring-up`, `daemon-inbox`, `daemon-merge-pull-request`, `daemon-merge-pull-request-pane`, `daemon-word`, `daemon-word-panes`, `daemon-word-questions`, `decision-record`, `decision-record-text`, `pull-request`, `role-bundle`, `test-runner-merge`, `test-runner-press` and `watch-merge`.
- Of the 72 files of the layer `app`, `decisions-and-questions`, `merge-pull-request-view` and `merge-pull-request-way-back-view` passed, and `pnpm run screenshots` ran `screenshots`.
- `pnpm run typecheck`, `node scripts/documents-check.mjs` and `node scripts/file-sizes.mjs` passed.

The 189 and the 68 other files were not run. They are left to the broad run.
