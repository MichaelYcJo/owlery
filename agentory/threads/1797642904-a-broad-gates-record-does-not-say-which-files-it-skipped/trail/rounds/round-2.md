# Review round 2: 1797642904-a-broad-gates-record-does-not-say-which-files-it-skipped

```aicd
target: 6b07cc367, fixes f8f4f76c7..6b07cc367
```

This is a verifying round. Its range holds the fix commit `e6b0274a8`, the records commit `22debee36`, and `6b07cc367`, a merge of `origin/release/v0.11.0` at `13a46341d`. The round reviewed the branch's own commits of the range and the merge's resolution, as the plugin's `skills/code-review/merge-round.md` states. `git show --cc 6b07cc367` printed no hunk, so the merge resolved no conflict. In the probe commands, `<clone>` stands for a `git clone --no-local` of the worktree at `6b07cc367` in this round's scratch directory, outside the repository, with the worktree's two `node_modules` folders copied in.

Carried from round 1, and not re-derived: the coordinates of the inspector's paragraph at `apps/desktop/role-bundle/agents/inspector.md:283-287`, and of its case at `apps/desktop/test/role-bundle-review.test.ts:163`. Round 1's verdicts on the build of phase 1 are not carried as verdicts. This round did not re-review that code, because `git diff --stat f8f4f76c7 HEAD` over `scripts`, `apps/desktop/scripts`, `apps/desktop/role-bundle`, `docs/testing.md`, `docs/testing.ko.md` and the six test files of phase 1 printed nothing (executed).

## Findings

## Confirmations

```aicd
confirms: round-1#1
```
What holds: `e6b0274a8` adds the inspector's sentence on the line of the test files a run skipped whole to the list the case "tells the inspector what a note above a run block of the gate's record is" pins, at `apps/desktop/test/role-bundle-review.test.ts:175`. The case's title names #1140. The round re-ran the finding's `evidence: executed` line in `<clone>`, with the sentence taken out of `apps/desktop/role-bundle/agents/inspector.md:283-287`. The case now fails, and its AssertionError quotes that sentence (`## Probes`). The fix replaced no mechanism and is no fix of a race. It ran no mutation, since it changes no unit of behaviour, and the finding holds no `recurs:` line. So no list of the plugin's `skills/implement/fix-pass.md` *A fix covers the class, not the coordinate* is owed beyond the class the `answer:` names. That class is each statement of the rule. `git grep -n -F "The run at" -- apps/desktop/role-bundle apps/desktop/src docs` names the inspector's definition, `docs/aicd.md:171` and `docs/aicd.ko.md:171` (executed). The definition is pinned now. The two editions of `docs/aicd.md` name the role bundle's case on their paragraph's `check:` line, as `docs/architecture.md` does on its rules for the inspector. The search is a sample, since a statement of the rule in other words escapes it.

What matched: whether the fix does what round 1's finding asked. The case holds the sentence, and the sentence's removal turns it red (executed, `## Probes`). The `check:` lines of `docs/aicd.md:172` and `docs/aicd.ko.md:172` name `apps/desktop/test/chain-prompts.test.ts apps/desktop/test/role-bundle-review.test.ts`, and both files stand in the tree (read).

What matched: whether what worked before still works. The fix changes one string of a case's title, one entry of its list and two `check:` lines, and no code (read, `git show e6b0274a8`). The merge brought #1436's change of `docs/aicd.md` item 7 and of `docs/architecture.md` on the release's close. It also brought the daemon's files on a pull request's reviews and the release's close. `git diff 22debee36 6b07cc367` changes no file of this work's code diff and no paragraph of `docs/aicd.md` or `docs/testing.md` that this work changed (executed). Its change of `docs/aicd.md` replaces one line at `:244`, so the coordinates at `:171` that this work's records cite still hold. No sentence of this work's records states what the merged text changes (read, step 6).

What matched: whether the tests protect the fix. The one seam the fix diff touches is the role bundle's case against the inspector's definition. The round broke it, and the case failed (`## Probes`).

What matched: each case the change adds or changes. `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.11.0`, run from the repository's top, printed no line and exited 0 (executed). No candidate stands to judge. The changed case covers a sentence that no other case of its group pins.

What matched: the notice of the files past the guide. `node scripts/file-sizes-notice.mjs --grew origin/release/v0.11.0` printed "No file under apps/desktop/src or apps/desktop/test grew past the guide of 800 lines since the merge base with origin/release/v0.11.0." (executed). So no file takes a `One subject:` line.

What matched: the records at the target. `frame/design.md` `## Rule changes` now gives each operation on `docs/aicd.md` and `docs/aicd.ko.md` the `check:` line the two texts hold at `:172`. Its `to:` texts match `:171` of each edition (read). `gaps.md` and `changelog.md` did not change since round 1's target, and they state nothing the fix or the merge contradicts (read).

## Nits

| What differs | Location |
|---|---|
| The third row of *Judgments of the run* says the rounds end at round 1, and that `chain_check.py --worktree` reads the fix as small by count. Run at this round's target, before this record was written, `chain_check.py --worktree` says otherwise. It reads "the commits after it change 2 files outside the work item's records and its tests, with 4 lines added and deleted, and a change is small by count at one such file or none", and owes a verifying round. The two files are `docs/aicd.md` and `docs/aicd.ko.md`. This round is that verifying round, and the check refuses a ready pull request without it. So no reader can merge or clear on the row. The orchestrator corrects the row. | `agentory/threads/1797642904-a-broad-gates-record-does-not-say-which-files-it-skipped/frame/plan.md` *Judgments of the run* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the real suite's first broad gate writes the line of the skipped files below its run line, naming `apps/desktop/test/launch.test.ts` with `measure:launch` and `OWLERY_MEASURE_LAUNCH=1`. | `gaps.md` *Not verified*, first row; `frame/plan.md` *Phases* row 1 | the orchestrator, by the work item's first broad gate, bounded at 45 minutes |
| Whether the closing row of the broad gate cites the line as it stands, and says of a skipped file's reach only that it stayed unrun (A12). | `gaps.md` *Not verified*, second row | the orchestrator, at its close of that row; the inspector reads it |
| The suite beyond the two files this round's break ran. The `unverified` label of `gaps.md` *Not verified*, third row, is honest: no party has run every test file at this target. | `gaps.md` *Not verified*, third row | the orchestrator, by the broad gate |

This round leaves no finding open. The orchestrator's runs on the real path come due next, with the two rows above. Then come its broad run and the inspector's spawn, in the order the plugin's `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives.

## Probes

| Command | Result |
|---|---|
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/role-bundle-review.test.ts test/chain-prompts.test.ts` from `<clone>/apps/desktop`, with the sentence on the line of the test files a run skipped whole taken out of `apps/desktop/role-bundle/agents/inspector.md:283-287`, then restored | exit 1: 1 case failed and 69 passed, in 2 files. The failing case is "tells the inspector what a note above a run block of the gate's record is", at `test/role-bundle-review.test.ts:178`, and its AssertionError quotes the removed sentence. |
