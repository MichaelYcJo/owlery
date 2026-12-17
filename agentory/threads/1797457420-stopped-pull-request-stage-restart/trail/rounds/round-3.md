# Review round 3: 1797457420-stopped-pull-request-stage-restart

```iadd
target: 82baf2f38, fixes c22d46d17..82baf2f38
```

This is a verifying round. Round 2 left no finding open and closed none, so no finding of it is answered here. The range after round 2's target holds the records commits `e4a83e196`, `7b1bb8e41`, `389016641`, `7186f4ff8` and `82baf2f38`, and two merges of the base: `3f741b785`, which merged `release/v0.10.0` and shows no resolution of its own (`git show --cc 3f741b785` prints nothing), and `4530bf0a5`, which merged `release/v0.10.1` at `59a1f079e`. The round reviewed what the merge `4530bf0a5` resolved and the records the branch's own commits changed, and held this work's diff and its records against the merged tree, as the plugin's `skills/code-review/merge-round.md` states. It did not review the text the base brought in.

The round carried, and did not re-establish, the build's account of the code of phases 1 to 3, which round 1 reviewed and which no commit of the range changes outside the merge. It carried the frame's *Grounding* coordinates. It re-derived where 0.10.0's merges meet this work, the count of the scene, the operations of `## Rule changes` against the new base, and the run on the real path that the closed row of `gaps.md` names.

## Findings

### 1. The closed row of `gaps.md` quotes the probe's command at a scratch path of the orchestrator's machine, and the pull request body copies it

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1797457420-stopped-pull-request-stage-restart/gaps.md:7`
evidence: executed `git grep -n -F '/private/' HEAD -- agentory/threads/1797457420-stopped-pull-request-stage-restart` (one line, `gaps.md:7`); read the plugin's `skills/code-review/scripts/pr_body.py:36` and `:1312-1318`, and its `lib/machine_paths.py:35-43`
```

Why it matters: the `Who must answer` cell of the closed row quotes the probe's command as typed, with the absolute path of the orchestrator's scratch directory under the system's temporary folder. That path holds the account's user number and the session's directory. `agentic pr-body` copies `gaps.md` `## Not verified` whole into the pull request's body (`pr_body.py:1312-1318`), so the path goes into the body of a pull request on the public repository. A reader of that body, or of the record at the settle, cannot open the path: the driver, its log and its summary stand only in that scratch directory, which the tree does not keep and a reboot clears. `agentic pr-body` refuses only the home directory and the worktrees' paths, and reads no temporary directory (`lib/machine_paths.py:35-43`). So no check stops this line, and contract rule 6 has the path written as a placeholder whose meaning the record states. The search above found no other line of the work item's records that names such a path. It is a sample over one spelling of the folder, and a path in other words escapes it.

The fix replaces the command quoted after "the orchestrator's run of 2026-12-17," in the row's second cell. The rest of the cell stays as it stands:

```text
the orchestrator's run of 2026-12-17, `node <probe>/drive.mjs --issue 1418`, where `<probe>` is the orchestrator's scratch directory for the probe, which the tree does not keep, on the app built from the branch at `4530bf0a5` with a `gh` first on the daemon's login `PATH` that refused the first `gh pr create`: ...
```

```iadd
verdict: fixed b0ccf72f9
answer: The closed row names the probe's command as `node <probe>/drive.mjs --issue 1418`, with `<probe>` the orchestrator's scratch folder of the probe, which the tree does not hold; no record of the work item outside `trail/` names a path under `/private/` (searched with `grep -rn -e '/private/' -e 'claude-501'`).
location: `agentory/threads/1797457420-stopped-pull-request-stage-restart/gaps.md:7`
```

## Confirmations

What matched: whether the change still does what the issue asks after the merge. The merge's own resolution touches three files (`git show --cc 4530bf0a5`). In `apps/desktop/test/screenshots-app.ts` the scene's import list is the union of both parents' names and nothing else (executed: a script in the round's scratch directory compared the three lists). This branch's `RETRYABLE`, `RETRYABLE_RECORDS` and `RETRYABLE_FAILURE` and the base's `FINISHED_RISES` and `clearedBefore` are each used below the import (`grep -c -w`: 4, 2, 3, 2 and 2). In `docs/design.md` and `docs/design.ko.md` the hunks are git's line merge of this work's two rows of *Components and their states* beside the base's rows of the shared workflows dialog and the Settings dialog. The run on the real path, taken on the app built at the merge `4530bf0a5` (the driver's log, its first line), held each criterion of *Phases* row 2 as the correction row of 2026-12-17 places it. The stage stopped on the refused `gh pr create`. The view offered "Retry pull request" with "Open pull request" hidden. The chain read `running` 445 ms after the press and rested with "Pull request #1419 is open." (`summary.json`; `gh.log`, lines 6 to 10). This round read on GitHub: `gh pr view 1419` gives `CLOSED` with no `mergedAt`, the base `release/v0.10.1` and the head `559eb47b4`. The body opens with `<!-- owlery:inspection -->`, the check `inspection` at `559eb47b4` is `completed` `success`, and `gh issue view 1418` gives `CLOSED`. `git ls-remote` lists no branch of the probe (executed).

What matched: whether what worked before still works where 0.10.0's merges meet this work. `apps/desktop/src/daemon/daemon-wiring-load.ts` gained the expected spend's subject from the base, and its `runChain` line still hands the run's `alone` through. `git grep -n 'runChain('` lists three callers at HEAD (`daemon-chain-run.ts:309`, `daemon-chain-start.ts:259`, `daemon-wiring-load.ts:56`), and none passes the old boolean. In `apps/desktop/src/renderer/renderer.ts` the base added `refusalsInSight`, and the retry's `done` and `error` dispatch lines stand as the branch wrote them. In `apps/desktop/src/renderer/index.html` the base's rules move every dialog's foot and the inspection sheet's columns, and the retry's style and its element stand before `#pull-request-offer` as they did. The base changed no file of the chain's run, the pull request stage or the offers (`git diff --name-only 3f741b785^2 59a1f079e`, read against this work's files). The base's expected spend (`apps/desktop/src/daemon/expected-spend.ts:128-131`) reads the line's state and not the chain's stages, so it does not meet the retry's offer.

What matched: the frame's `## Rule changes` against the new base. Each of the sixteen operations' `from` stands once in its file at `origin/release/v0.10.1`, and each `to`, with each `add`'s row, stands once at HEAD and not at the base (executed: a script in the round's scratch directory counted each text with `git show`). The scene's `WORK_ITEMS` is the same at `c22d46d17` and at HEAD, and the same at `42fc84549` and at `59a1f079e` (executed: the list cut out at each commit and compared with `diff`). So the merge left the count of twenty-four that both editions and the scene's comments state.

What matched: the seams the fix diff touches. The merge's resolution is an import list that keeps both parents' names. It wires in no unit a split moves and narrows no behaviour a case held, so it touches no seam that the plugin's `skills/verify/SKILL.md` seams row names, and it owes no break.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` it grew by the mode `Alone` and its docstring and still holds the chain's run loop.

One subject: `apps/desktop/src/renderer/index.html` it grew by the retry control's element and its style rules, and the base's dialog and sheet rules beside them, and still holds the window's one page.

One subject: `apps/desktop/src/renderer/renderer.ts` it grew by the dispatch of the retry's two answers and still holds the root's dispatch of the daemon's messages.

One subject: `apps/desktop/test/screenshots-views.ts` it grew by the script of the view `pull-request-retry` and a scroll before another view's press, and still holds the scripts of the screenshot run's views.

The one line that `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.1` printed, `unreached export apps/desktop/test/screenshots.ts:12 VIEWS`, names no case to remove. `VIEWS` is read by `shots` in its own file (`apps/desktop/test/screenshots.ts:44`), and only its `export` keyword goes unimported. The diff adds one view to the list and leaves the keyword as it stood.

What comes due after this round, besides the fix of finding 1, is the orchestrator's. The broad gate's record in `trail/gate.md` names `3f741b785`, and the merge `4530bf0a5` brought code after it, so the broad run at HEAD is owed. The suite is `unverified` at this target, and the orchestrator answers it. The inspector's spawn follows.

## Nits

| What differs | Location |
|---|---|
| The correction row says that no item of 0.10.1 other than #1383 and #1388 changes a file this work changes, "as the milestone's description and the release's frames read on 2026-12-17 say". The frames committed on the release's branches before `82baf2f38` name such changes. #1350's *Scope* item 1 changes `apps/desktop/src/renderer/column.ts`. #1408's *Scope* item 1 changes the sheet's style in `apps/desktop/src/renderer/index.html`. #1359's *Scope* item 4 changes `apps/desktop/test/chain-run.ts`. Each of those plans orders #1374 first in its own *Overlap with the release*, so no merge is ordered wrongly by the sentence. | `agentory/threads/1797457420-stopped-pull-request-stage-restart/frame/plan.md` *Judgments of the run*, the correction row of 2026-12-17 that gives the run to the orchestrator |
| The **Order** bullet still says the build merges the base once #1375's version move has merged, and *Why this way* still says each cleared work item merges into `release/v0.10.0`. The new bullet below them carries the work to `release/v0.10.1` after #1383, so the record holds two orders, and only the later bullet says which one holds. | `agentory/threads/1797457420-stopped-pull-request-stage-restart/routing.md` *Why this way* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the committed shots of the view `pull-request-retry`, taken at `19ca6f455` before both merges of the base, still show what the merged tree draws. The merge `4530bf0a5` changes screenshot inputs: `apps/desktop/src/renderer/index.html`, `renderer.ts`, and the scene's `screenshots-app.ts`, `screenshots-scene.ts` and `screenshots-views.ts`. The round ran no screenshot run. | `agentory/threads/1797457420-stopped-pull-request-stage-restart/screenshots/` | the orchestrator, by the screenshot run after the merge that the repository's `CLAUDE.md` gives a work item that commits shots |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.1` | named four files, judged under Confirmations as `One subject:` lines |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.1` | one line, `unreached export apps/desktop/test/screenshots.ts:12 VIEWS`, judged under Confirmations |
| a script in the round's scratch directory comparing the scene's import list of `screenshots-app.ts` at `4530bf0a5^1`, `4530bf0a5^2` and `4530bf0a5` | the merged list equals the union; this branch alone held the three `RETRYABLE` names, the base alone `FINISHED_RISES` and `clearedBefore` |
| a script in the round's scratch directory counting each `## Rule changes` operation's `from` at `origin/release/v0.10.1` and `to` at both commits | sixteen operations, each `from` once at the base, each `to` none at the base and once at HEAD |
| `git show <commit>:apps/desktop/test/screenshots-scene.ts`, `WORK_ITEMS` cut out at `42fc84549`, `59a1f079e`, `c22d46d17` and HEAD, then `diff` | no difference between `c22d46d17` and HEAD, and none between the two bases |
| `gh pr view 1419`, `gh issue view 1418`, `gh api repos/MichaelYcJo/owlery/commits/559eb47b47de6a497b22a8449c32b6b7c2c72b0f/check-runs`, `git ls-remote origin 'refs/heads/owlery/test-probe-for-1374*'` | the pull request closed unmerged into `release/v0.10.1` at `559eb47b4`, the check `inspection` `success` there, the issue closed, no branch left |
| `git grep -n -F '/private/' HEAD -- agentory/threads/1797457420-stopped-pull-request-stage-restart` | one line, `gaps.md:7` (finding 1) |
| `git show origin/<branch>:agentory/threads/<id>/frame/design.md` and `frame/plan.md` for the release's other branches that hold a frame | #1350, #1408 and #1359 change `column.ts`, `index.html` and `test/chain-run.ts`, and each plan orders #1374 first (the first nit) |
