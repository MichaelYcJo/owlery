# Phase 3: 1798715304-what-owlery-reads-is-read-as-it-is-written

## What this phase found

**The frame holds.** Each statement of `frame/design.md` that this phase stands on (*Scope* 8 and 9, H4, H9, R3) was read against HEAD, and none was false.

**Choices from the `left to the build` rows of `frame/plan.md`.**

- *The words of H4 and H9.* The text stands in `apps/desktop/src/shared/idle-merge-patterns.ts#idleMergesSay`. It calls no pattern wrong. It says that such a pattern can stay for a branch still to come, or for one on GitHub that this clone has not fetched, since the branches Owlery reads are those of the last fetch. H4 asks for the first of the two alone.
- *H4's "Owlery can merge into a branch that stands now and was meant by it"* reads "If you meant a branch whose name it does not match, it does not keep Owlery from merging there." The default branch, or another pattern, can still hold the merge there, so "can merge" would be false of it. Judged against `apps/desktop/src/shared/protocol-route.ts#mergesInto`.
- *Where git cannot list the branches at a Save*, the answer reads "Owlery could not tell which branches the patterns of "Branches you merge" match: <why>". The Save stands. Judged against S17.

**Gaps of the frame this phase filled.**

- *Who writes "The settings are saved."* Both sentences could stand in one answer, so `idle-patterns.ts#idleSays` no longer opens with it, and `repository-settings.ts#savedSays` puts it once before the parts. The answer to idle files to copy alone reads as before. Judged against H4.
- *A later Save during the reading.* Each part is dropped where the store holds other patterns by the time git has answered, as the files' part already was. Judged against S17.
- *Which patterns the window judges.* It takes them from the plan's own `personMerges` and not from its lists, so patterns and branches are of one answer. Judged against H9.
- *A copied object hid the wait.* The settings ask under a copy of their dialog's object, and `apps/desktop/src/renderer/dialog.ts#waiting` compared the objects, so it answered false while a Save of the settings waited. The hint then stood beside the answer with the same words. `waiting` now compares the dialogs. Every dialog has one such object, and `ask` forgets a dialog's earlier request, so the other callers read what they read before. Judged against H9.

**What decides, and by which value.** A Save and the settings' opening judge by one function over the branches that `worktrees.ts#basesOf` lists. A merge into the base in the clone and the refusal at a creation judge by `mergesInto` over the work item's base. A pull request's merge judges by the base's name on GitHub. All go through `matchesBranch`, and the name of a remote's branch comes from `protocol-route.ts#branchOf` alone.

**The run on the real path**, by a probe that is not committed. The app was built from the tree of `d6186422c`, the phase's last commit of code or tests, and drove a scratch repository with a remote. Each line is what the settings showed:

| Step | What stood in the settings |
|---|---|
| `relase/*` saved | the dialog stays open, "The settings are saved. No branch of this clone matches this pattern of "Branches you merge" now:" with `"relase/*"`, in the ink of an answer carried out; the store holds the pattern |
| `release/*` saved while `release/1.4` stands | the dialog closes; opened again, no pattern is named |
| `release/1.4` deleted in the clone and gone from its remote-tracking branches, held by the remote | `"release/*"` is named under the field in the hint's ink |
| fetched | no pattern is named |
| the branch deleted on the remote and pruned | `"release/*"` is named |
| `release/1.4` made again as a local branch | no pattern is named |

**The screenshot run** drew every view of Night Watch in both appearances, and the shots of `settings-merges` in both and of `settings-setup` in the dark one were opened. Those of `settings` were not. The settings of `settings-merges` stand at their top, with the text between the hint and the next field. Its two shots stand under `screenshots/`.

```
OWLERY_BACKGROUND=1 OWLERY_SCREENSHOTS=1 OWLERY_SCREENSHOT_DIR=<scratch>/screens node scripts/test-in-electron.mjs test/screenshots.test.ts test/screenshot-command.test.ts <the probe>
     Tests  4 passed | 22 skipped (26)
```

**Seen red.** The cases of the three new test files load modules this phase added, so the breaks stand for them against the code before the phase. In the shared rule, `view/settings.ts`, `savedSays` and `branchOf`:

```
agentic mutate src/shared/idle-merge-patterns.ts (seven breaks) --tests "node scripts/test-in-electron.mjs test/idle-merge-patterns.test.ts --bail 1"
agentic mutate: 7 mutants, 7 red, 0 SURVIVED, 0 with no verdict (13.0s)
agentic mutate src/renderer/view/settings.ts (the hint always empty) --tests "node scripts/test-in-electron.mjs test/view-settings.test.ts --bail 1"
red: the cases failed against the mutation (exit 1) (3.2s)
agentic mutate src/daemon/repository-settings.ts (two breaks) --tests "node scripts/test-in-electron.mjs test/repository-settings.test.ts --bail 1"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (4.3s)
agentic mutate src/shared/protocol-route.ts (the remote's name kept) --tests "node scripts/test-in-electron.mjs test/protocol.test.ts --bail 1"
red: the cases failed against the mutation (exit 1) (2.9s)
```

The seams were broken by hand from a copy and restored, each run being `node scripts/test-in-electron.mjs` over the files named, `-t` leaving the cases of this phase and the case that adds the second repository:

| Break | What went red |
|---|---|
| `daemon-repositories.ts`: a word said of patterns a later Save replaced | `daemon-idle-merges.test.ts`, S17 |
| `daemon-repositories.ts`: the Save never asks for the patterns | `daemon-idle-merges.test.ts`, both cases |
| `daemon-repositories.ts`: the lists sent only after the reading | `daemon-idle-merges.test.ts`, both cases |
| `idle-merges.ts`: a remote's branches left out | `idle-merges.test.ts`, S14 and S16 |
| `idle-merges.ts`: git's failure said to nobody; git asked for `~DEFAULT_BRANCH` alone | `idle-merges.test.ts`, S17 |
| `dialog.ts#waiting` comparing objects again; `showIdleMerges` drawing during an answer; its call after a Save taken out | `menu-dialogs.test.ts`, at the second Save |
| `repository-dialogs.ts`: its call at the plan's arrival taken out | `menu-dialogs.test.ts`, at the opening |
| `index.html`: the hint's lines run together | `menu-dialogs.test.ts`, at the opening |

The call of `showIdleMerges` in `openSettings` is watched by no case: it clears what an earlier opening left until the plan arrives, and no case reads the settings in between.

With `basesOf` answering 2 s late, the cases of `daemon-idle-merges.test.ts` and `menu-dialogs.test.ts` still pass (exit 0).

**The test files that read the change** were found with `git grep -l` over the changed files' names and over `personMerges`, `setRepository`, `basesOf`, `planWorktree`, `mergesInto`, `idleSays`, `settings-dialog`, `settings-merges` and `settings-error`, and with `git grep -l "traced(\|watchedGit"` for the cases that count git's processes. The files run and their results stand under *The runs*. The rest of the 685 files that `scripts/tests-reading.mjs` prints read the change through `protocol.ts` and `index.html` alone, and are the broad run's.

**The runs.**

Each is `node scripts/test-in-electron.mjs` over files of `apps/desktop/test/`, named here without `.test.ts`.

- At `d6186422c`, with the real path's probe, `Tests  401 passed (401)`: `setup-approval-window`, `dialog-keeps-place`, `settings-budgets`, `work-item-form`, `daemon-person-setup`, `daemon-creation`, `daemon-releases`, `daemon-ledger-export`, `worktree-repository`, `worktree-stands`, `idle-patterns`, `idle-merges`, `idle-merge-patterns`, `protocol`, `view-settings`, `repository-settings`, `screenshot-command`, `chain-routing`, `own-routing`, `names`, `reach-guard`, `reader-rows`, `added-sentences`, `tests-reading`, `citations`, `file-sizes`, `themes`, `role-bundle-texts`.
- At `d6186422c`, `Tests  23 passed (23)`: `daemon-idle-merges`, `menu-dialogs`.
- At `4a8e14c83`, all passed: `held-dialogs`, `merge-ask`, `daemon-repositories`, `daemon-setup-approval`, `daemon-ready-worktree`, `daemon-bring-up`, `worktrees`, `worktree-bases`, `merge-into-base`, `view-route`, `view-release`, `view-form`, `view-ready-worktree`, `view-repository-setup`, `view-setup-approval`, `pull-request-owed`, `release-hold`, `release-opening`, `navigation`, `page-documents`. The commits after it change `dialog.ts#waiting` and test files, and none of these files drives a dialog whose reading of `waiting` changed.
- `node scripts/documents-check.mjs`: "The documents' leg passed: 8 documents, each with its Korean twin."
- `npx tsc --noEmit` in `apps/desktop`: exit 0. It reads the desktop app alone.

**R3's statements** are rewritten where the frame says so, and two more that its search does not print: the comment of `idle-patterns.ts#idleSays`, which no longer opens the answer, and the comment of `repository-dialogs.ts#openSettings`. `docs/product.md` and `docs/design.md`, with their Korean twins, hold the rule.

**What the last phase needs.** `screenshots.ts` counts one view more, so `screenshot-command.test.ts` holds 702 shots. A phase built on another branch that adds a view meets that number at its merge.

Cases that drive another program:

- `apps/desktop/test/menu-dialogs.test.ts` "stays open at a Save of a branch pattern that matches no branch": the first Save at line 325 stands on the settings' plan read, shown reached by `openSettings` at line 323, which waits for the ready worktree's sentence that the plan draws; the reads at lines 327 and 338 stand on the Save's answer, shown reached by the wait for the answer's text and the button at lines 326 and 337; each opening after a Save or a cancel, at lines 331, 341, 349, 357, and in `reopened`, stands on the dialog closed, shown reached by `dialogClosed` before it; the read of the hint at line 332 and in `reopened` stands on the plan read, shown reached by `openSettings`; the store's reads at lines 345 and 361 stand on the Save carried out, shown reached by `dialogClosed`, which only the answer brings
- `apps/desktop/test/daemon-idle-merges.test.ts` "names each pattern that matches no branch once the Save is kept and told": the read of the lists at line 43 and the refused creation at line 47 stand on the Save carried out, shown reached by its answer at line 40
- `apps/desktop/test/daemon-idle-merges.test.ts` "answers a Save of both kinds of patterns": the later Save at line 67 stands on the first one's branches being read, shown reached by the wait for the file `asked` at line 65; the end of the reading at line 69 stands on the later Save in the store, shown reached by the `inbox` at line 68
- `apps/desktop/test/setup-approval-window.test.ts`, helper `tellsOf`: each read of the settings after a Save stands on the answer, shown reached by the wait for its text and the button in `tellsOf`
- `apps/desktop/test/screenshots-ready.ts`, helpers `ownSettings` and `idleMergeSettings`: the shot stands on the text drawn, shown reached by the wait for it in each; `noMerges`: the next view stands on the pattern taken back, shown reached by the answer and `pressRefresh`
- none in `apps/desktop/test/idle-merges.test.ts`: git run to its end by each call; `apps/desktop/test/idle-patterns.test.ts`: git run to its end by each call; `apps/desktop/test/idle-merge-patterns.test.ts`, `apps/desktop/test/repository-settings.test.ts`, `apps/desktop/test/view-settings.test.ts`, `apps/desktop/test/screenshot-command.test.ts`: a function called; `apps/desktop/test/screenshots.ts`, `apps/desktop/test/screenshots-views.ts`, `apps/desktop/test/screenshots.test.ts`: the table of views and its opening comment
