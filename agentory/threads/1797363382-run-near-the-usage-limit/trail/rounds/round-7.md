# Review round 7: 1797363382-run-near-the-usage-limit

```iadd
target: 1f212bd1b, fixes 35b925f59..1f212bd1b
```

This verifying round read round 6's record first, then issue #74 through `gh issue view 74` and `routing.md`. Round 6 closed no finding, so no `confirms:`, `regression:` or `reopens:` line is owed. The range holds one merge of the release branch, `1f212bd1b`, which takes #1355 (#1107, the daemon's close of a release) at `28943e6eb`, so the round reviewed as `skills/code-review/merge-round.md` states. The branch's own commits in the range are `969999ea5`, `0fcaa99f9`, `14e108290` and `efec50171`, and `git diff --stat 35b925f59 efec50171 -- apps docs scripts` prints nothing: they change the work item's records alone. The round read the merge's resolution with `git show 1f212bd1b`, which prints three files, and held this work's diff and its records against the merged tree.

Round 5's one finding stands closed `deferred #1347`. The unit it names, the catch of `UsageHoldSubject.turn` in `apps/desktop/src/daemon/daemon-usage-hold.ts`, is not changed by the range, so this round does not write it up again.

Carried from rounds 1 to 6 and not established again: the stage 1 answers for this work's code, round 1's six breaks, round 6's three breaks of the usage hold's wiring, and where each subject of the work lives. The merge leaves each of their lines as it was (`## Probes`, the comparison of each path). Every verdict below on the merge is this round's own.

## Findings

## Confirmations

What matched: the merge's resolution keeps both works in each of the three files git could not merge alone. In `docs/architecture.md` and `docs/architecture.ko.md`, the paragraph on a release's opening takes #1107's ending, which grants the merge and the tag in the release's close, the base's new paragraph on the close follows it with its `check:` line, and the paragraph on a build that waits for its prerequisites keeps this work's sentence that a merged pull request stops the chain. In `apps/desktop/test/screenshots-app.ts`, the import of the scene takes this work's `HELD`, `HELD_AT`, `HELD_RECORDS`, `HOME`, `HOME_ID` and `HOME_USED` and the base's `SCENE_RELEASES`, and the run folder's writes keep the base's `releases.json` beside this work's two accounts in `accounts.json` and its `limits.json` (`screenshots-app.ts:392` to `:398`), with `limits` declared once at `:326`. Read.

What matched: nothing of the merge changed this work. For each of the 74 paths of `git diff --name-only 28943e6eb 1f212bd1b -- apps docs scripts`, the lines this work adds and removes match those of `git diff a4625dfdb efec50171` in every path but `apps/desktop/test/screenshots-app.ts`, where they differ by `SCENE_RELEASES` in the import alone. For each of the 56 paths #1355 changed, the lines `git diff efec50171 1f212bd1b` adds and removes match those of `git diff a4625dfdb 28943e6eb` in every path but that same file, so the merge dropped nothing of the base either. Of the files both works changed, the fields stand side by side: `DaemonParts` holds `releaseClose` (`apps/desktop/src/daemon/daemon-parts.ts:131`) and `usageHold` (`:145`); `wirePullRequest` builds `releaseClose` (`apps/desktop/src/daemon/daemon-wiring-pull-request.ts:34`), and `wireChain` builds `usageHold` at its end (`apps/desktop/src/daemon/daemon-wiring-chain.ts:68`), both before `wireClients` (`apps/desktop/src/daemon/daemon.ts:238` to `:240`); `wireClients` hands `usageHold` to the table of the handlers (`apps/desktop/src/daemon/daemon-wiring-clients.ts:12`) and `releaseClose` to the clients' connection. The table holds both `answerReleaseMerge` and `startPastHold` (`apps/desktop/src/daemon/daemon-handlers.ts`), `ClientMessage` both `AnswerReleaseMerge` and `startPastHold` (`apps/desktop/src/shared/protocol.ts`), and `ClientsSubject` both the close's `storeChanged` and this work's busy read of a chain that rests on the usage limit (`apps/desktop/src/daemon/daemon-clients.ts`). Executed and read.

What matched: what worked before still works across the two works. The release's close reads each work item's stored pull request (`apps/desktop/src/daemon/release-close.ts:64`), and a work item whose chain rests on the usage limit holds none that reads `merged`, so the close waits for it as it waits for any work item that has not merged. `apps/desktop/src/daemon/daemon-release-close.ts` names no chain, so the close starts, stops and rests none, and `apps/desktop/src/daemon/daemon-usage-hold.ts` reads no release. Executed (`grep`) and read.

What matched: the resolution touches no seam of this work. Its one change to code is an import list of a test helper, and the seams of the usage hold's wiring that round 6 broke stand on the same lines after the merge, so no break is owed.

What matched: the views this work commits, `held` and `machine-hold`, draw after the merge what they drew before it, in every theme and appearance. The merge's diff changes paths that the `screenshots` entry of `Check inputs` in `agentory/config.json` selects: the renderer's `index.html`, `release-dialog.ts` and `view/release.ts`, the shared `protocol-release.ts` and `protocol.ts`, and the screenshot files `screenshots-app.ts`, `screenshots-release.ts` and `screenshots-scene.ts`. So the round took the screenshot run for those two views alone (`## Probes`). It compared each of the twelve new shots with the one this work commits, and read the difference image of `night-watch-dark-held.png`, `night-watch-dark-machine-hold.png` and `desk-light-machine-hold.png`. Every difference is a value the run makes anew: the reset time in the place's sentence and in the dialog, the hashes of the scene's commits, and the temporary folder's name in the row "Worktree", in the status bar and in the Machine dialog's ready worktrees not removed, with the line each wraps at. The counts of differing pixels stand between 3104 and 3376 for every `held` shot and between 5800 and 5979 for every `machine-hold` shot, so no theme differs in a part the three images do not show. No shot differs in what the view draws, and nothing of #1107's release dialog or its releases reaches either view. The round commits no shot.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` grew by 12 lines on `UsageHeld` and the end of the run "Start now" began, both acts of the chain's run, and the merge does not change it.

One subject: `apps/desktop/src/renderer/index.html` grew by the hold's place, its style and its dialog, and stays the window's page of markup and style, which `EXCEPTIONS` of `scripts/file-sizes.mjs` names. Its count at the merge base rose from 1908 to 1915 by #1107's seven lines of the release dialog's style, and this work's 27 lines are those round 6 read.

One subject: `apps/desktop/test/screenshots-views.ts` grew by 7 lines that scroll sidebar rows into sight and the list to its top, and by the type import of `HeldView`, each a step of the views it already draws. The merge does not change it.

The lines `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.9.0` printed, each judged. They are the six lines of round 6, and the merge adds none:

- `paired bodies apps/desktop/test/machine.test.ts:271` and `:291`: the case at 291 stands. It pins `usageHold` kept in `limits.json` under its own key and read back, and the case at 271 pins `heavyCommands`, each a member of the store's list of caps.
- `paired titles apps/desktop/test/machine.test.ts:271` and `:281`: both cases stood before this work, which changed only their expected objects.
- `paired titles apps/desktop/test/accounts.test.ts:189` and `apps/desktop/test/machine.test.ts:312`: two stores, the accounts and the caps; this work changed only the expected object of 312.
- `paired titles apps/desktop/test/line-comments.test.ts:170` and `apps/desktop/test/machine.test.ts:312`: two stores, the comments and the caps.
- `paired titles apps/desktop/test/machine.test.ts:312` and `:357`: the caps' store and the measures' store, a pair that stood before this work.
- `unreached export apps/desktop/test/screenshots.ts:12 VIEWS`: it stands, since `screenshots.ts` reads `VIEWS` itself to name each shot.

The records were read whole at the target against the merged tree. Each operation of `## Rule changes` holds: each `from:` stands once in the release branch's edition at `28943e6eb`, each `to:` once in the target's, and each section's heading stands (`## Probes`). #1107 changed the paragraph before the one this work's `change` on `docs/architecture.md` *Code runs the order, the orchestrator judges* amends, and added a paragraph between them, and the `from:` texts stand whole in the paragraph they name. The rows of `gaps.md` the range closed keep their items and name the party and the run. The correction row the range added to *Judgments of the run* opens with the correction row's words and agrees with *Phases* rows 2 and 3, `gaps.md` and Q2. *Overlap with the release* is dated to its read and names no item #1107 merged before this one, and no reader of it acts on #1107: the close reads this work's merge as it reads any.

The broad gate's record that the worktree holds uncommitted at `1f212bd1b` says a case of `apps/desktop/test/tests-reading.test.ts` failed and passed on the rerun. That file reads `scripts/suite-reads.mjs`, where this work adds one reader to the entry of `docs/architecture.md`, and its cases bound each listing at 60 s. The 1-minute load was 52.09 on 12 cores when the run ended, so the round reads the timeout as the machine's and not the change's; it ran no case of the file.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether Claude Code hands over a limit value of status `rejected` before it ends a turn the usage limit stopped. | `agentory/threads/1797363382-run-near-the-usage-limit/frame/questions.md` Q1 | the owner |
| The run on the real path of the issue's second *Done when* item, a held chain that starts by itself at its reset. | `agentory/threads/1797363382-run-near-the-usage-limit/frame/questions.md` Q2 | a person, as Q2 names |
| The request's turn starts a chain resting on its request's hold without reading whether its pull request merged. It is the base's code, outside this work, carried from round 3. | `apps/desktop/src/daemon/request-hold.ts` (`startsAtTurn`), `apps/desktop/src/daemon/daemon-chain-start.ts` (`startRequest`) | the orchestrator, to file as an issue where it has not |
| The suite and the typecheck are `unverified` by this round at `1f212bd1b`. The prompt names a broad run there whose suite arm passed on its rerun, and a typecheck that passed; the round read the uncommitted lines of `trail/gate.md` as claims and ran neither. | `agentory/threads/1797363382-run-near-the-usage-limit/trail/gate.md` | the orchestrator, by the broad run and its chain arm |

This round leaves nothing open. Next come the orchestrator's chain arm of the broad run at `1f212bd1b` and the inspector's spawn, in the order `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives them.

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.9.0` at the repository's top | exit 0; it named `daemon-chain-run.ts` (917, 905 at the merge base), `renderer/index.html` (1942, 1915) and `test/screenshots-views.ts` (869, 862) |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.9.0` at the repository's top | exit 0; the six lines judged above |
| For each path of `git diff --name-only 28943e6eb 1f212bd1b -- apps docs scripts`, the sorted added and removed lines of that diff against those of `git diff a4625dfdb efec50171` for the same path | the same 74 paths; the lines differ in `apps/desktop/test/screenshots-app.ts` alone, by `SCENE_RELEASES` in the import |
| For each path of `git diff --name-only a4625dfdb 28943e6eb`, the sorted added and removed lines of `git diff efec50171 1f212bd1b` against those of `git diff a4625dfdb 28943e6eb` | they differ in `apps/desktop/test/screenshots-app.ts` alone, by this work's names in the import |
| `python3 -I <scratch>/test_tmp_rules.py <root>`, which for each operation of `## Rule changes` counts its `from:` in `git show 28943e6eb:<file>`, its `to:` in `git show 1f212bd1b:<file>`, and finds its section's heading there; `<scratch>` is the round's scratch folder | 18 operations; each heading found, each `from:` once, each `to:` once |
| `OWLERY_TEST_ALONE=1 OWLERY_SCREENSHOT_THEMES=all OWLERY_SCREENSHOT_DIR=<shots> pnpm run screenshots` in `apps/desktop` of `<clone>`, a clone of the branch at `1f212bd1b` in the round's scratch folder with its own install, with `wanted` of `test/screenshots.test.ts` narrowed to the views `held` and `machine-hold` for the run and restored after it; `<shots>` is a folder of the round's scratch folder | after 128 s of waiting for the machine's slots, the 12 shots were written; the case then failed at `screenshots.test.ts:311`, which counts the calls of `gh issue list` that the views left out make, so its failure is the narrowing's, as in round 6 |
| `magick compare -metric AE -fuzz 2%` of each new shot against the committed one in the work item's `screenshots/`, and a look at the difference images named above | `held`: 3104 to 3376 pixels; `machine-hold`: 5800 to 5979; every difference at the reset time, the commits' hashes and the temporary folder's name |
