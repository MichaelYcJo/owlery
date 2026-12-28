# Review round 7: 1798312220-a-stopped-merge-says-why

```aicd
target: bb5ead985b344cc3675c0554c421851c12a17899, fixes 7f4ca2c7da6add569835649e34d5f8a158af9e6d..bb5ead985b344cc3675c0554c421851c12a17899
```

## Findings

None.

## Confirmations

```aicd
confirms: round-6#1
```

What holds: the three records take the texts of the finding word for word, and `line-state.ts#lineSession` reads the newest live pane alone, as they now say. The nit on a body refused for a second fault stands in `gaps.md`.

```aicd
confirms: round-6#2
```

What holds: the comment of `RefusalEnds` is left as it was. The row of phase 5 in `frame/plan.md` takes it by the finding's text, and the sentence below the table counts three findings.

What matched: the merge of the base with #2151. Git met two conflicts, in `daemon-pull-request.ts` and in an import of `pull-request.test.ts`, and every other file is git's own merge but for the comment of the stage. No sentence of either side is lost in the six files both sides changed. The stage stands once, in `daemon-pull-request-stage.ts`, with #2151's words on the title in its comment, and gives `sendHead` the base it reads from.

What matched: what goes into a pull request. This work writes no text of its own there: its changes of `github.ts` and `pull-request-send.ts` are what a missing remote throws, the fields the store keeps and the names in comments. `held`, `rewriteFailure` and the hold's words stay in the window and the notifications. Each part of the body that holds a role's words goes through `quietText`, and the title through `quietTitle`.

What matched: a failed read in the watch's rewrite. `bases` is read inside the same `try` as before, so its failure gives the sentence a failed list gives and no hold of the person's, and it keeps a stored refusal of the body or a stored count of several pull requests. `commitNamed` throws nothing: a base it does not name gives way to the next. `branchClosings` throws nothing either, and is read outside the `try` that marks a refusal as the person's.

What matched: the last commit moves the breaks of two comments and no word. `daemon-pull-request.ts` holds 998 lines. The merge had left it at 1,001, and `file-sizes.test.ts` failed for it there.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` holds the watch's read of a pull request, and the merge adds to its rewrite what git reads the branch's commits from.

The lines of `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` are six, each `paired`, and each case stands:

- `agent-state.test.ts:17` and `chain-store.test.ts:168`: one judges an agent's state, the other a sentence the store gives after a restart
- `base-again.test.ts:51` and `base-tip.test.ts:52`: two calls of `gh`, each read by a module of its own
- `base-again.test.ts:51` and `head-runs.test.ts:94`: the same, for the runs of a head
- `chain-start-refusal.test.ts:130` with `cut-files-merge.test.ts:208`, `left-steps.test.ts:180` and `left-steps.test.ts:285`: the title is `%s` in each, and no row of one table stands in another

Cases that drive another program:

- none in `apps/desktop/test/pull-request.test.ts`: the merge changes its import alone

## Nits

None.

## Not judged

| What | Location | Who answers |
|---|---|---|
| What GitHub itself gives for a workflow run that waits for an approval, whose status and conclusion the cases take from a stand-in | `apps/desktop/src/daemon/head-runs.ts` | the orchestrator, at a repository that asks for such an approval |
| Why the case of `daemon-bring-up.test.ts` that frees the turn where GitHub names no such branch timed out in an earlier full run | `apps/desktop/test/daemon-bring-up.test.ts` | the broad run, where it comes again |

## Probes

Each command runs in `apps/desktop` of a clone.

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/watch-merge-persons.test.ts -t doubled`, at the target with the second read of `bases` made to throw | passed: the failure came between the refusal and the repair, the hold `body` and its reason stood, and the pull request merged after the repair |
| `node scripts/test-in-electron.mjs test/file-sizes.test.ts`, at the merge before the last commit | failed for `daemon-pull-request.ts` at 1,001 lines |
| `git merge-tree --write-tree` of the merge's two parents, compared with the merge | two files in conflict, and one more difference, the comment of `daemon-pull-request-stage.ts` |
