# Review round 5: 1798017253-a-file-the-daemon-cannot-read-is-kept-aside

```aicd
target: fabe03c0b, fixes 80ee6b00a..fabe03c0b
```

The range holds the commits that answer the withheld inspection, and a merge of `origin/release/next` at `50364b7c1`. This round read the branch's own commits, the lines the merge joined by hand, and the merged tree where #1842 meets this work. Round 4 left no finding, so no close is confirmed here.

## Findings

None.

What matched: the inspection's first reason, the Save that changes no field. The case of `apps/desktop/test/settings-budgets.test.ts` compares the inode of `budgets.json` before the Save and after it. The daemon writes that file through `writeWholeFile`, which renames a new file into its place, so each write changes the inode. With `budgetsChanged` taken out of the condition of the send, the case fails at that comparison and the other four pass; without the break, five pass. The comparison waits for the write where one is asked: a Save that sends closes the dialog only once the daemon answered, and the case reads the inode after the close.

What matched: the second reason, the fallback name. Both editions of `docs/architecture.md` say that a folder Owlery made is named "Account" with one more than the accounts then kept beside System default, as `apps/desktop/src/daemon/daemon-accounts.ts:323` does it. A folder handed over keeps the last name of its path.

What matched: the third and the fourth reason. `changelog.md:11` now speaks of an account in a folder Owlery makes, and `changelog.md:7` says what Owlery started with only where it moved the file. `changelog.md:9` and `pr.md:3` take the inspection's two notes too, as `waitingSays` and `asideSays` give them.

What matched: whether another built-app file starts on a state file whose status line the change alters. A file whose store takes the whole or nothing was refused by the base's reading too, so a case that reads the values it wrote there is on a file that reads. What the change could alter without a case noticing is a file of settings with one value that does not read. The files of the layer `app` and the screenshot run's scene write `budgets.json`, `limits.json`, `stage-models.json`, `stage-ranges.json` and `ready-worktrees.json`. Outside `settings-budgets.test.ts`, each store kept none of these files aside. `role-bundle-app.test.ts` starts on unread files on purpose. The broad gate at `80ee6b00a` ran the files of this layer that a gate runs, and `settings-budgets.test.ts` alone failed. The files the gate skips and that this work reaches write no settings file but the scene's.

What matched: the merge. The one conflict stood above `accountId` in `apps/desktop/src/shared/protocol-work-item.ts`. The resolution keeps the base's `lateReversals` with its comment, and this branch's comment on `accountId` word for word. The remerge shows no other line joined by hand.

What matched: what #1842 brought in. `apps/desktop/src/daemon/late-reversals.ts` keeps its readings in memory under a work item's id, drops them where the work item is deleted, and writes no file. `carry-place.ts` finds a work item by its id in the store and refuses one of another repository. `origin-repository.ts` and `decision-carry-checkout.ts` read git and `gh`. None reads a state file, and none reads a setting of an account. A dialog of the window that names a work item across a daemon's restart meets no other one beside an unread list, since the ids given then are drawn.

What matched: each item of `## Rule changes` against the diff of `docs/`, over the new base. Each `from:` stands in the base and each `to:` at the target, in both editions, and the documents' check passes. The new row of `## Removes` says what the changed case holds.

The two commands of the review rules name nothing this range changed: `file-sizes-notice.mjs --grew` prints `chain-command-stages.test.ts` alone, which round 4 judged, and no line of `case-candidates.mjs --new` names `settings-budgets.test.ts`.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the lint and the typecheck at the merged tree; the gate's newest run stands at a commit before the last change of `settings-budgets.test.ts` and before the merge | `agentory/threads/1798017253-a-file-the-daemon-cannot-read-is-kept-aside/trail/gate.md` | the orchestrator, at the broad run |

## Probes

Each ran with `node scripts/test-in-electron.mjs` in `apps/desktop` of a clone, which is deleted.

| Command | Result |
|---|---|
| `--all test/settings-budgets.test.ts` at `e98c4bcea` | 5 passed |
| the same with `&& budgetsChanged` taken out of the send in `apps/desktop/src/renderer/app-settings.ts` | 1 failed, at `settings-budgets.test.ts:98`, where the inode differs; 4 passed |
| `test_tmp_round5.test.ts` at `fabe03c0b`: each settings store started on the file that the screenshot run's scene, `machine-dialog.test.ts` or `expected-spend-line.test.ts` writes, and on one file with a value that does not read for each store | the first seven were kept in place, the five others were kept aside |
