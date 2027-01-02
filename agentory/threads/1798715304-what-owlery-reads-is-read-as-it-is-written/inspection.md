# Inspection: 1798715304-what-owlery-reads-is-read-as-it-is-written

The first verdict covers phases 2 and 7, which merged as one pull request for #2104 and #2237 (#2256), and the later ones phase 3, for #2080. The next three sentences are of the first. Every command ran in a clone. The rows that name no commit were taken at `37ff72338`, and what came after it was read and run again at `3e123b533`. "The small runner" bundles one file of cases and runs it outside the suite, whose whole run is the broad gate's.

Of phase 3, each command ran in a clone of its own, in `apps/desktop`. `<clone scratch>` is that run's own folder for the output. Its rows that name no commit ran at 2ab6ff054, and the others at the commit they name. No commit since changed a file whose unit they break.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The cases of phase 2 are red with the base's sources | `trail/phases/phase-2.md:22` | built texts of both issues through the readers of the base and of HEAD, in both languages | holds: HTML, a placeholder in angle brackets, a closed details section, a quoted fence, a fence in a list and a comment above a block are refused at the base and read at HEAD |
| The cases of phase 7 are red with the base's readers | `trail/phases/phase-7.md:18` | the small runner on `inspection-runs` with the base's `inspection-records.ts`, and on `prerequisites-record` with the base's `prerequisites-record.ts` | holds: 6 of the 16 cases of the first fail, and the new rows of the second |
| The mutants of phases 2 and 7 are red | `trail/phases/phase-2.md:26`, `trail/phases/phase-7.md:27` | `agentic mutate` on the two readers of lines, the two readers of runs and the reader of a plan, 15 breaks of my own, `--tests` the small runner on the module's file of cases | holds: 13 red. One of the other two changes nothing a text can show. The other, the closing tag of a text area in `record_lines.py`, is held by the row that `78d8d6992` adds |
| No text of the history reads otherwise | `trail/phases/phase-2.md:33`, `trail/phases/phase-7.md:32` | the readers of the base and of `3e123b533` over 1,489 records: this branch's, those of `origin/main`, and a sample of inspections, rounds, gates, memos and plans of the history | holds: 0 read otherwise |
| The two built readers agree on generated texts | `trail/phases/phase-7.md:34` | 12,000 texts of my own generator through both languages, and the 6,000 inspections among them again at `3e123b533` | holds: 0 differ |
| No run that the page hides reads as the newest verdict | `trail/phases/phase-7.md:45` | the same inspections rendered with `commonmark`, each cleared one searched for its verdict on the page | holds: 683 read cleared, and none of them is hidden |
| The check refuses a newer section with no readable verdict | `trail/phases/phase-7.md:47` | `chain_check.py` on scratch repositories, at the base and at HEAD | holds: the base lets the older `cleared` stand with no word, and HEAD names the newer run's heading |
| Round 24: the four mends of `78d8d6992` hold | `trail/rounds/round-24.md:7` | the small runner at `3e123b533` on `inspection-runs` and `record-lines`, and the 12,000 texts at `37ff72338` and at `3e123b533` | holds: 16 and 6 cases pass, no text moves between refused and read, and the 76 that changed are refused in both, now with the sentence of the quoted heading alone |
| `63c8ea477`, which no round read: a closing memo with a comment reads, and one with quoted code left open does not | `frame/plan.md:89` | the small runner on `plan-parts` at `3e123b533`, and on the file as it stood before that commit | holds: 19 of 19 pass, and the earlier file fails at the one case the gate named. The case follows the rule of this work, one behaviour in one test file, and no product code changed |
| The removals of phases 2 and 7 | `frame/design.md` *Removes* | `git grep` for the unit, the names of the cases, and the sentences that said a record carries no HTML | holds: the second reading of fences is gone, the cases hold that the block is read or refused as their row says, and no sentence still states the old rule |
| The breaks of the shared rule go red | `trail/phases/phase-3.md`, *Seen red* | `agentic mutate src/shared/idle-merge-patterns.ts` with five breaks (`~DEFAULT_BRANCH` judged as any pattern, a remote's name kept, the local branches left out, one word of the text, a text said of none) `--tests "node scripts/test-in-electron.mjs test/idle-merge-patterns.test.ts --bail 1" --out <clone scratch>/m1` | holds: 5 red, 0 survived |
| The settings' hint always empty goes red | `trail/phases/phase-3.md`, *Seen red* | `agentic mutate src/renderer/view/settings.ts`, `idleMergesHint` answering `""`, `--tests "node scripts/test-in-electron.mjs test/view-settings.test.ts --bail 1"` | holds: red |
| The two breaks of `savedSays` go red | `trail/phases/phase-3.md`, *Seen red* | `agentic mutate src/daemon/repository-settings.ts`, the parts joined by one line end, and a text said where no part says anything, `--tests "node scripts/test-in-electron.mjs test/repository-settings.test.ts --bail 1"` | holds: 2 red, 0 survived |
| `branchOf` keeping the remote's name goes red | `trail/phases/phase-3.md`, *Seen red* | `agentic mutate src/shared/protocol-route.ts`, `branchOf` answering `base`, `--tests "node scripts/test-in-electron.mjs test/protocol.test.ts --bail 1"` | holds: red |
| A remote's branches left out, and git asked for `~DEFAULT_BRANCH` alone, go red | `trail/phases/phase-3.md`, the table of breaks | `agentic mutate src/daemon/idle-merges.ts`, `remoteBases: []`, and the early return taken out, `--tests "node scripts/test-in-electron.mjs test/idle-merges.test.ts --bail 1"` | holds: 2 red, 0 survived |
| At a Save, a word said of patterns a later Save replaced, the patterns never asked for, and the lists sent only after the reading go red | `trail/phases/phase-3.md`, the table of breaks | at e3fd22c6f, `agentic mutate src/daemon/daemon-repositories.ts` with the three breaks, `--tests "node scripts/test-in-electron.mjs test/daemon-idle-merges.test.ts --bail 1"` | holds: 3 red, 0 survived. The first fails in the case of both kinds of patterns, the other two in the case of a Save kept and told. Each read of the two cases waits for the daemon's answer, its lists or the file the stand-in for git writes |
| The status line keeping the words beside the open settings goes red | `trail/rounds/round-25.md`, the close of finding 1 | at 9720eb418, which holds the base's change of that file (#2254), `agentic mutate src/renderer/renderer.ts`, the line of `done` that calls `untell` taken out, `--tests 'node scripts/test-in-electron.mjs test/menu-dialogs.test.ts -t "registers a repository alone\|stays open at a Save of a branch pattern"'` | holds: red at the read of the status line beside the answer |
| The settings opening with another repository's patterns goes red | `trail/rounds/round-25.md`, the close of finding 2 | at e3fd22c6f, `agentic mutate src/renderer/repository-dialogs.ts`, the call of `showIdleMerges` in `openSettings` taken out, the same `--tests` | holds: red on `[true, ""]` |
| The text under the hint drawn beside an answer goes red | `trail/phases/phase-3.md`, the table of breaks | at e3fd22c6f, the same call, `showIdleMerges` drawing whatever stands | holds: red. Each act and read of the case waits for the answer's text, the dialog's closing or the plan's sentence, or shares one turn of the page with its press |
| With the window that connects by itself (#2254), a Save's answer is said where `changelog.md` says it | `changelog.md`, the point "What a Save says stays in the settings" | at 9720eb418, a probe of the built app, not committed: a daemon stopped at its start and let go, then a Save read in the open settings, one whose settings closed before the answer, one whose daemon was ended before it answered, and one after the page had loaded again | holds: the settings say it and the status line does not, also after they close. Where they closed before the answer, the status line says it. While the window looks for a daemon it draws no repository, so no settings open and no Save waits. Where the daemon ended under a Save, the page loads again, no answer comes, and the settings name what is stored at their next opening |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| #2104: a round record and an inspection's section with well-formed blocks are read, whatever Markdown stands above them | `apps/desktop/src/daemon/record-lines.ts`, `round-record.ts` and `inspection-runs.ts` beside it | holds: what is still refused is a block that may be an example, and `docs/aicd.md` *The record blocks* names each such case |
| #2104: the check's port reads the same text the same way | `pr-check/lib/record_lines.py`, `pr-check/lib/inspection_runs.py` | holds: no record and no generated text reads otherwise in the two |
| #2104: a record that cannot be read still fails, with its line | the refusals of both readers | holds: each names its line, and a finding below an open fence, which the base dropped with no word, is refused |
| #2104: cases hold a line of HTML, a closed details section and a quoted fence above a block, red without the change | `apps/desktop/test/record-lines.test.ts`, `apps/desktop/test/round-record.test.ts` | holds |
| #2237, place 1: a block in a `pre` tag is refused at its line in both readers, held by a case, and no text of the history reads otherwise | the table for such HTML in `apps/desktop/test/record-lines.test.ts`, run in both languages | holds |
| #2237, place 2: a plan whose wait cannot be read stops the chain with the line and what to change, held by a case | `apps/desktop/src/daemon/prerequisites-record.ts`, `apps/desktop/test/prerequisites-record.test.ts` | holds: the base read such a plan as waiting for nothing |
| #2237, place 3: a section with no readable verdict makes the work item read as not cleared, with the section named, held by a case in both | `apps/desktop/src/daemon/inspection-runs.ts`, `pr-check/lib/inspection_runs.py`, `apps/desktop/test/inspection-runs.test.ts` | holds |
| #2237, place 4: a section that leaves a fence in a list or a comment open stops no later inspection, held by a case in both, and nothing of the history is refused for it | the same files, and 4,000 pairs of sections written one after the other | holds: each pair reads as two verdicts in both languages |
| The release note, against HEAD and both issues | `changelog.md` | holds: each point was read against the readers, those that `78d8d6992` rewrites among them |
| *Done when* 1, first half: a person who saves a pattern that matches no branch of the repository now is told so, with the pattern, as #2036 has it | `apps/desktop/src/daemon/daemon-repositories.ts#RepositoriesSubject.setRepository`, `apps/desktop/src/daemon/idle-merges.ts#idleMergesSaid`, `apps/desktop/src/shared/idle-merge-patterns.ts#idleMergePatterns`, `apps/desktop/src/renderer/repository-dialogs.ts#saveSettings` | holds. The patterns judged are those `repository-settings.ts#personMergesSetting` stores, trimmed and each once, and they are judged by `matchesBranch`, which the merge goes by in `apps/desktop/src/daemon/chain/pull-request.ts`. The branches are the local ones, a worktree's among them, and those of every remote. In a clone whose remote has a slash in its own name, a pattern such as `origin/hotfix/*` is not named. `branchOf` holds the cut that `mergesInto` made before this work, #2243 holds its repair, and `changelog.md` tells the person |
| *Done when* 1, second half: a pattern for a branch that does not exist yet may stay | `daemon-repositories.ts#RepositoriesSubject.setRepository`, which stores the patterns before git is asked; `apps/desktop/test/daemon-idle-merges.test.ts`, first case | holds: the pattern is stored, the text says to leave it, and it refuses the merge once its branch stands |
| *Done when* 2: a case holds it, red without the change | `apps/desktop/test/idle-merge-patterns.test.ts`, `apps/desktop/test/idle-merges.test.ts`, `apps/desktop/test/daemon-idle-merges.test.ts`, `apps/desktop/test/menu-dialogs.test.ts` | holds: the units, the daemon's answer and the settings that show it each go red when broken, as *Claims re-run* shows |
| Line 549 of `docs/design.md` and `docs/design.ko.md`, as 120ba821d rewrote it | `apps/desktop/src/renderer/renderer.ts` `done`, `apps/desktop/src/renderer/dialog.ts#opened`, `dialog.ts#ask`, `dialog.ts#answered`, `apps/desktop/src/renderer/repository-dialogs.ts#showIdleMerges` | holds in both editions. Settings that wait on the answer alone say it, since the status line takes the words and gives them back in one turn. Where they closed first, `answered` gives false and the status line keeps the words, also where settings of this repository or another are open again, or wait on a later Save. After a refusal, and where git could not list the branches, the place of the answer is filled and nothing stands under the hint. After the window loads again no answer comes |
| The other sentences of the diff in the documents and the code | `docs/product.md:75` and `docs/product.ko.md:75`, lines 624 and 664 of both editions of `docs/design.md`, the comments of `setRepository` and `done` in `apps/desktop/src/shared/protocol.ts`, and the changed comments of the other files under `apps/desktop` | holds |
| `changelog.md` against HEAD and the issue | each sentence, read against the code named above and `apps/desktop/src/daemon/chain/pull-request.ts` | holds. It says that the line at the sidebar's foot says the answer where the settings closed before it came. In a clone whose remote's name has a slash, the pull request's merge judges by GitHub's own name, as it says |
| `## Removes` of `frame/design.md` | its rows | no row is of this phase |
| The records as the merge 29e3170b1 joined them, and both sections of `changelog.md` against HEAD | each record of both parents, line by line against HEAD; `git show --remerge-diff` of 29e3170b1 and of 4bfbcc1b4 | holds. Nothing of either part that a later step acts on is lost, and each `confirms:` line of `round-25` to `round-29` names its finding by the new number. The first merge's resolution changed this directory alone, and the second resolved nothing by hand. No commit since #2256 changed the readers of the records, in the daemon or in `pr-check/`, which its section speaks of, and the lines phase 3 changes outside this directory are the ones cleared before |

## Notes

Phases 2 and 7 (#2104, #2237): no note.

Phase 3 (#2080):

| Record | What HEAD or the issue gives |
|---|---|
| `trail/phases/phase-3.md`, *What decides, and by which value*: "the name of a remote's branch comes from `protocol-route.ts#branchOf` alone" | `apps/desktop/src/daemon/merge-into-base.ts:41` cuts the remote's name once more by hand, for the sentence that says why it refuses. #2243 names it. Both cuts give one name |
| `gaps.md`, *Not done*: `origin/release/*` "holds no merge there", of a remote named `team/origin` | True of the pull request's merge. `apps/desktop/src/daemon/merge-into-base.ts` refuses that pattern where a work item is made on the base `team/origin/release/1.4` or its route is changed, as #2243 says |
| `frame/plan.md`, *Judgments of the run* | the join left out the other part's row on the prefix of its pull request's title, `fix:`. That pull request is merged as #2256, so no step reads it |

```aicd
target: 3e123b533f36ea16198ecbf1637490f023fb8ca7 against a0b87d113f9cdd772c26ddeda4b100a8d4dcffa4
Verdict: cleared
```

```aicd
target: 2ab6ff054452d4ff033d8c7cd7fdf648f1725301 against ab20ec7acd3c0b319c106ef379356972eb0c2492
Verdict: withheld reason: two sentences the build wrote in line 549 of `docs/design.md` and `docs/design.ko.md` are contradicted by the code: "The status line says none of it while the settings are open" and "so the same words never stand twice". Where the person presses "Save", closes the settings before the answer and opens them again, `dialog.ts#opened` has forgotten the request, `dialog.ts#answered` gives false, and the `done` handler of `renderer.ts` leaves the whole text in the status line while the settings are open. Both hold only for settings that wait on the answer, as the comment of `done` in `protocol.ts` says it. The broad gate's record was not read, since its run had not ended
```

```aicd
target: e3fd22c6f57b027fb1f7432847953e1688a698fd against ab20ec7acd3c0b319c106ef379356972eb0c2492
Verdict: cleared
```

```aicd
target: fc1e120e808303cb2b5697449115da0598da64b9 against f5b040ecda41561f6a5578aede79d6f1071a9c4e
Verdict: cleared
```
