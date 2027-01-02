# Inspection: 1798715304-what-owlery-reads-is-read-as-it-is-written

## Claims re-run

Each command ran in a clone of its own, in `apps/desktop`. `<clone scratch>` is that run's own folder for the output. The rows that name no commit ran at 2ab6ff054, and no commit since changed a file they name. The rows that name e3fd22c6f ran there.

| Claim | Source | Command | Result |
|---|---|---|---|
| The breaks of the shared rule go red | `trail/phases/phase-3.md`, *Seen red* | `agentic mutate src/shared/idle-merge-patterns.ts` with five breaks (`~DEFAULT_BRANCH` judged as any pattern, a remote's name kept, the local branches left out, one word of the text, a text said of none) `--tests "node scripts/test-in-electron.mjs test/idle-merge-patterns.test.ts --bail 1" --out <clone scratch>/m1` | holds: 5 red, 0 survived |
| The settings' hint always empty goes red | `trail/phases/phase-3.md`, *Seen red* | `agentic mutate src/renderer/view/settings.ts`, `idleMergesHint` answering `""`, `--tests "node scripts/test-in-electron.mjs test/view-settings.test.ts --bail 1"` | holds: red |
| The two breaks of `savedSays` go red | `trail/phases/phase-3.md`, *Seen red* | `agentic mutate src/daemon/repository-settings.ts`, the parts joined by one line end, and a text said where no part says anything, `--tests "node scripts/test-in-electron.mjs test/repository-settings.test.ts --bail 1"` | holds: 2 red, 0 survived |
| `branchOf` keeping the remote's name goes red | `trail/phases/phase-3.md`, *Seen red* | `agentic mutate src/shared/protocol-route.ts`, `branchOf` answering `base`, `--tests "node scripts/test-in-electron.mjs test/protocol.test.ts --bail 1"` | holds: red |
| A remote's branches left out, and git asked for `~DEFAULT_BRANCH` alone, go red | `trail/phases/phase-3.md`, the table of breaks | `agentic mutate src/daemon/idle-merges.ts`, `remoteBases: []`, and the early return taken out, `--tests "node scripts/test-in-electron.mjs test/idle-merges.test.ts --bail 1"` | holds: 2 red, 0 survived |
| At a Save, a word said of patterns a later Save replaced, the patterns never asked for, and the lists sent only after the reading go red | `trail/phases/phase-3.md`, the table of breaks | at e3fd22c6f, `agentic mutate src/daemon/daemon-repositories.ts` with the three breaks, `--tests "node scripts/test-in-electron.mjs test/daemon-idle-merges.test.ts --bail 1"` | holds: 3 red, 0 survived. The first fails in the case of both kinds of patterns, the other two in the case of a Save kept and told. Each read of the two cases waits for the daemon's answer, its lists or the file the stand-in for git writes |
| The status line keeping the words beside the open settings goes red | `trail/rounds/round-1.md`, the close of finding 1 | at e3fd22c6f, `agentic mutate src/renderer/renderer.ts`, the line of `done` that calls `untell` taken out, `--tests 'node scripts/test-in-electron.mjs test/menu-dialogs.test.ts -t "registers a repository alone\|stays open at a Save of a branch pattern"'` | holds: red at the read of the status line beside the answer |
| The settings opening with another repository's patterns goes red | `trail/rounds/round-1.md`, the close of finding 2 | at e3fd22c6f, `agentic mutate src/renderer/repository-dialogs.ts`, the call of `showIdleMerges` in `openSettings` taken out, the same `--tests` | holds: red on `[true, ""]` |
| The text under the hint drawn beside an answer goes red | `trail/phases/phase-3.md`, the table of breaks | at e3fd22c6f, the same call, `showIdleMerges` drawing whatever stands | holds: red. Each act and read of the case waits for the answer's text, the dialog's closing or the plan's sentence, or shares one turn of the page with its press |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| *Done when* 1, first half: a person who saves a pattern that matches no branch of the repository now is told so, with the pattern, as #2036 has it | `apps/desktop/src/daemon/daemon-repositories.ts#RepositoriesSubject.setRepository`, `apps/desktop/src/daemon/idle-merges.ts#idleMergesSaid`, `apps/desktop/src/shared/idle-merge-patterns.ts#idleMergePatterns`, `apps/desktop/src/renderer/repository-dialogs.ts#saveSettings` | holds. The patterns judged are those `repository-settings.ts#personMergesSetting` stores, trimmed and each once, and they are judged by `matchesBranch`, which the merge goes by in `apps/desktop/src/daemon/chain/pull-request.ts`. The branches are the local ones, a worktree's among them, and those of every remote. In a clone whose remote has a slash in its own name, a pattern such as `origin/hotfix/*` is not named. `branchOf` holds the cut that `mergesInto` made before this work, #2243 holds its repair, and `changelog.md` tells the person |
| *Done when* 1, second half: a pattern for a branch that does not exist yet may stay | `daemon-repositories.ts#RepositoriesSubject.setRepository`, which stores the patterns before git is asked; `apps/desktop/test/daemon-idle-merges.test.ts`, first case | holds: the pattern is stored, the text says to leave it, and it refuses the merge once its branch stands |
| *Done when* 2: a case holds it, red without the change | `apps/desktop/test/idle-merge-patterns.test.ts`, `apps/desktop/test/idle-merges.test.ts`, `apps/desktop/test/daemon-idle-merges.test.ts`, `apps/desktop/test/menu-dialogs.test.ts` | holds: the units, the daemon's answer and the settings that show it each go red when broken, as *Claims re-run* shows |
| Line 549 of `docs/design.md` and `docs/design.ko.md`, as 120ba821d rewrote it | `apps/desktop/src/renderer/renderer.ts` `done`, `apps/desktop/src/renderer/dialog.ts#opened`, `dialog.ts#ask`, `dialog.ts#answered`, `apps/desktop/src/renderer/repository-dialogs.ts#showIdleMerges` | holds in both editions. Settings that wait on the answer alone say it, since the status line takes the words and gives them back in one turn. Where they closed first, `answered` gives false and the status line keeps the words, also where settings of this repository or another are open again, or wait on a later Save. After a refusal, and where git could not list the branches, the place of the answer is filled and nothing stands under the hint. After the window loads again no answer comes |
| The other sentences of the diff in the documents and the code | `docs/product.md:75` and `docs/product.ko.md:75`, lines 624 and 664 of both editions of `docs/design.md`, the comments of `setRepository` and `done` in `apps/desktop/src/shared/protocol.ts`, and the changed comments of the other files under `apps/desktop` | holds |
| `changelog.md` against HEAD and the issue | each sentence, read against the code named above and `apps/desktop/src/daemon/chain/pull-request.ts` | holds. It says that the line at the sidebar's foot says the answer where the settings closed before it came. In a clone whose remote's name has a slash, the pull request's merge judges by GitHub's own name, as it says |
| `## Removes` of `frame/design.md` | its rows | no row is of this phase |

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `trail/phases/phase-3.md`, *What decides, and by which value*: "the name of a remote's branch comes from `protocol-route.ts#branchOf` alone" | `apps/desktop/src/daemon/merge-into-base.ts:41` cuts the remote's name once more by hand, for the sentence that says why it refuses. #2243 names it. Both cuts give one name |
| `gaps.md`, *Not done*: `origin/release/*` "holds no merge there", of a remote named `team/origin` | True of the pull request's merge. `apps/desktop/src/daemon/merge-into-base.ts` refuses that pattern where a work item is made on the base `team/origin/release/1.4` or its route is changed, as #2243 says |

```aicd
target: 2ab6ff054452d4ff033d8c7cd7fdf648f1725301 against ab20ec7acd3c0b319c106ef379356972eb0c2492
Verdict: withheld reason: two sentences the build wrote in line 549 of `docs/design.md` and `docs/design.ko.md` are contradicted by the code: "The status line says none of it while the settings are open" and "so the same words never stand twice". Where the person presses "Save", closes the settings before the answer and opens them again, `dialog.ts#opened` has forgotten the request, `dialog.ts#answered` gives false, and the `done` handler of `renderer.ts` leaves the whole text in the status line while the settings are open. Both hold only for settings that wait on the answer, as the comment of `done` in `protocol.ts` says it. The broad gate's record was not read, since its run had not ended
```

```aicd
target: e3fd22c6f57b027fb1f7432847953e1688a698fd against ab20ec7acd3c0b319c106ef379356972eb0c2492
Verdict: cleared
```
