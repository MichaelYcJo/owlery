# Review round 2: 1796129244-the-built-app-layer-times-out-with-the-lid-closed

```iadd
target: dc47e9b0, fixes 724b9529..dc47e9b0
```

This is the verifying round after round 1. Its range, `724b9529..dc47e9b0`, holds the record of round 1 (`1e64d2d7`), the framer's fold (`03711076`) and its record (`4fbd74d1`), the fix pass (`0b57aa50`) and the close of round 1's findings (`dc47e9b0`). The range holds no merge: `git merge-base origin/release/v0.3.2 HEAD` and `origin/release/v0.3.2` both print `5e71528b`, the commit the routing names as the branch's cut. The fix diff changes no logic. It changes the docstring of `blockSuspension` (`apps/desktop/src/main/background.ts:63-70`), one comment in `apps/desktop/src/main/main.ts:204`, the module comment of `apps/desktop/test/page-drawing.ts:1-9`, and the work item's `frame/design.md`, `frame/plan.md` and `changelog.md`. So the round reviewed no new unit as code. It read the fix diff and the records a later step acts on at `dc47e9b0` with `git` in the branch's worktree, and changed nothing there but this record. It made no clone, since it ran no test and no probe.

Carried from round 1 and not re-established: that no contribution guide or pull request template exists for `pr.md` to be read against, that no test file declares `TARGET`, and the reading of the code that the fix range did not touch (`built-app.ts`, `terminal-pane.ts`, `launch.ts`, the functions of `background.ts`, `page-drawing.ts` below its module comment, and the cases). The evidence commands of round 1's findings were run again at `dc47e9b0` and not carried.

## Findings

None.

## Confirmations

```iadd
confirms: round-1#1
```
What holds: the rule now covers only a wait that fails because what it waited for never came, and the code matches it. The `to:` lines at `frame/design.md:93` and `:98`, *Scope* item 1 at `:34` and H1 at `:66` name the waits that throw at their bound, and these three are the waits that end with the words. Those are `BuiltApp.until`, `comeOnto` and `untilReady`, which the fix range left unchanged. *Scope* item 1 now states that the two waits of `find-bar.test.ts` stay as they are. So does the new rejected row at `frame/plan.md:28`. The second sentence of each `to:` says that a wait which returns what it read at its bound leaves the failure to its case's assertion. That is what `find-bar.test.ts:76-94` does, and `git diff --stat 724b9529 HEAD -- 'apps/desktop/test/*.ts'` shows that only the comment of `page-drawing.ts` changed under the test folder. `changelog.md:6` uses the fold's words. The close claimed that the evidence command prints 95 lines at `0b57aa50`, and it does. `git grep -n -i "that never came\|never came says\|오지 않으면\|오지 않아"` over `apps/desktop`, the work item and `docs` printed `frame/design.md:13`, `:57`, `:58`, `:93` and `:98`, `changelog.md:6`, `page-drawing-app.test.ts:7` and `page-drawing.ts:59`, plus one unrelated hit in `docs/architecture.ko.md:566`. Line 13 is a *Grounding* row. S5 and S6 (`:57-58`) name scenarios, and their *Verifiable how* cells name `until` in the case of `page-drawing-app.test.ts` and `page-drawing.test.ts`, so a reader who acts on them checks the waits that throw. The class is statements of one rule, so the search is a sample. Executed.

```iadd
confirms: round-1#2
```
What holds: every statement of the hold that round 1 listed now says that on macOS the hold is an assertion against the system's idle sleep, so the Mac does not idle-sleep while such an app runs, whatever the person's keep-awake choice. These are *Scope* item 2 (`frame/design.md:35`), the two `to:` lines (`:83`, `:88`), the chosen row and *Operational impact* of `frame/plan.md` (`:18`, `:54`), `changelog.md:5`, the docstring of `blockSuspension` (`background.ts:63-70`) and the comment on its call (`main.ts:204`). The framer's fold answered round 1's `## Not judged` row on "Never" (`frame/plan.md:18`, and the row of *Judgments of the run*). It keeps the hold for the starts a harness or an agent makes. The new rejected row at `frame/plan.md:19` says that Electron 45.3.3's `powerSaveBlocker.start` takes only `prevent-app-suspension` or `prevent-display-sleep`. That claim holds: `electron.d.ts:11850` in the worktree's Electron, version 45.3.3, reads `start(type: 'prevent-app-suspension' | 'prevent-display-sleep'): number;`. The round reran round 1's evidence search, extended with `idle-sleep` and `idle sleep`, over `apps/desktop/src`, the work item and `docs`. Its other hits state no effect that is wrong: `background.ts:13` and `:38-39`, `main.ts:9` and `:205`, G10 and S3, `plan.md:22` and `:49`, and `gaps.md:14`. So do the keep-awake modules of the daemon and the window, and `docs/architecture.md:38`, which says what the daemon holds under "Never", and that remains true. The labels a person sees for the choice (`apps/desktop/src/shared/keep-awake.ts:8-12`) promise nothing about other processes. This search is a sample too. Executed.

```iadd
confirms: round-1#3
```
What holds: the module comment at `apps/desktop/test/page-drawing.ts:1-9` now presents a page drawing nothing with the lid closed as issue #496's reading, not shown, as round 1's paste-ready fix had it. The round reran round 1's evidence command at `dc47e9b0`: `git diff origin/release/v0.3.2...HEAD -- apps | grep -n "^+" | grep -i "lid\|displays\|display off\|drew no\|draws nothing\|draw no"`. Its other hits state an aim ("is to keep", "so that the page keeps drawing", `background.ts:11-13`, `:36-40`, the comment on the switches in `main.ts`). They state the issue's timeouts (`background.ts:52-54`), the #164 reading that the frame's G4 carries (`background.ts:34-35`), a condition (`page-drawing-app.test.ts:24`), or the given readings of `page-drawing.test.ts`. None of them states that a run has shown a page draw nothing. Executed.

What matched: the fix range adds no unit, no case and no failure path. The close of round 1's finding 3 claimed runs at `0b57aa50`. Those were the 8 files of the layers before the built app, `pnpm run typecheck`, `OWLERY_BACKGROUND=1 pnpm run test:app`, and `pmset -g assertions` after that batch. The round did not run them again, since the range changed comments and records alone. The 8 files are the ones `node apps/desktop/scripts/tests-reading.mjs` prints outside the built-app layer for the three changed code paths: `background`, `built-app`, `chain-gate`, `daemon-client`, `daemon-panes-claude`, `file-sizes`, `gate` and `page-drawing`, each `.test.ts`. The round ran that command and read its output against the claim, but the runs' results themselves are read only.

What matched: the frame's chosen rows place the reading in `page-drawing.ts` and the set in `background.ts`, and the fix range moved no logic between files. Read.

What matched: `pr.md` quotes the *Judgments of the run* row it cites word for word, and `Commit and pull request language` is English (`agentory/config.json`), so no `pr.<lang>.md` is owed. The row the fold added to *Judgments of the run* (`frame/plan.md:62`) names `03711076` and leaves the comments and `changelog.md` to the fix pass, and `0b57aa50` made them. `gaps.md` is unchanged in the range, so no row left it. Both `## Not verified` rows still name the orchestrator for S1's run. Read.

What matched: `node scripts/file-sizes-notice.mjs --grew origin/release/v0.3.2`, run from the worktree's top, printed "No file under apps/desktop/src or apps/desktop/test grew past the guide of 800 lines since the merge base with origin/release/v0.3.2." It exited 0, so this round owes no file a judgment of its subjects. Executed.

This round leaves nothing open. What comes due is the orchestrator's run on the real path for S1, and then its broad run, in the order `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives them. The inspector's spawn follows them.

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the three switches and the hold make the page draw in dark wake with the lid closed (S1, the issue's *Done when* 1 and 2), and so Q3 | `agentory/threads/1796129244-the-built-app-layer-times-out-with-the-lid-closed/gaps.md:8` | The orchestrator, by the run on the real path that `frame/questions.md` Q1 gives it |
| The suite, the lint and the typecheck at `dc47e9b0`: `unverified`. This round ran no test. The fix pass reports its runs at `0b57aa50` in the close of round 1's finding 3 | `node scripts/gate.mjs` | The orchestrator, by its broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.3.2` from the worktree's top | Exit 0. It named no file grown past the guide |
| `git grep -n "Date.now() + " 0b57aa50 -- 'apps/desktop/test/*.ts' \| wc -l` | 95, as the close of finding 1 claims |
| `node apps/desktop/scripts/tests-reading.mjs apps/desktop/src/main/background.ts apps/desktop/src/main/main.ts apps/desktop/test/page-drawing.ts` | 32 test files. The 8 outside the built-app layer are the 8 that the close of finding 3 ran |
