# Review round 2: 1797714359-the-daemon-merges-the-settle-pull-request-and-closes-the-release

```aicd
target: 6f85675ff, fixes 717a21670..6f85675ff
```

This round verifies round 1's closes and reads the merge of the base that no round has read. Its range holds the merge `466832fbd`, which took #683 (pull request #1657) and #1661. So the code the round reviews is the branch's own commits of the range, which `git log --no-merges 717a21670..HEAD ^origin/release/v0.13.0` lists (`fda3de833`, `38bde7776`, `9eeb86fbb`, `98ae86e13`, `22a3bd124`, `29c34b35f` and the record commits), and the merge's resolution, which `git show 466832fbd` prints. The round holds both, and the records a later step acts on, against the tree as merged. Every verdict below was reached at `6f85675ff`.

The round read issue #1107 with `gh issue view 1107` and `routing.md`, then round 1's record, then the diff and the code it calls, before it opened any other record of the work item. It carried from round 1 the coordinates of H1 to H3 and of the close's merge path (`release-merge.ts`, `daemon-release-close.ts`), which the fix diff does not touch, and re-derived each verdict on the units the fix diff and the merge touch.

## Findings

No finding.

## Confirmations

```aicd
confirms: round-1#1
```
What holds: `settleMergeOwed` now holds first on the view's state: a view that reads `merged` gives the sentence that the settle's pull request merged and the close goes on at its next read, and one that reads `closed` gives `settleSays.closed` (`apps/desktop/src/daemon/release-settle.ts:157-158`). `mergeSettle` calls `readSettleHead` only where the view reads open (`apps/desktop/src/daemon/daemon-release-settle.ts:118`), so a merged settle whose branch GitHub deleted fetches nothing. The class the close owed holds: the one other caller of `delegatedMerge`, the close's merge of the release's pull request, reads `viewed.state` before it judges (`apps/desktop/src/daemon/daemon-release-close.ts:282-283`). The window between the list that read the pull request open and the view is opened by the daemon case "asks no merge and fetches no settle's branch where the view reads the settle's pull request merged…" of `apps/desktop/test/daemon-release-settle.test.ts:557`, where the stand-in's list still reads `OPEN`. The round re-ran round 1's probe (`## Probes`). It now prints the merged sentence for a view that reads `merged` and the closed sentence for one that reads `closed`, where round 1 printed `{"owed":"read"}` for both. Executed.

```aicd
confirms: round-1#2
```
What holds: the case "keeps the close's sentence of a read that failed…" of `apps/desktop/test/daemon-release-settle.test.ts:573` fails the first `pr view` after a check held the merge, and waits for the close's sentence with gh's words. The round broke the seam again as round 1 did, so that `startSettle` swallows the throw of `mergeSettle` (`.catch(() => null)` at `apps/desktop/src/daemon/daemon-release-settle.ts:84`). Under that break this case failed alone: it timed out waiting for the sentence of the failed read, and the other 33 cases of the run passed (`## Probes`). The stand-in fails `view` by its own `fail-<kind>` key (`:119`, `:125`), so the failing call is the settle's view and not the close's. Executed.

```aicd
confirms: round-1#3
```
What holds: `mergesHint` now says that Owlery merges no work item's pull request into the default branch or a branch the patterns match, and into them only a release's pull request and its settle's where the person gave Owlery the release's merge (`apps/desktop/src/renderer/view/settings.ts:82-85`). The two `toBe` texts of `apps/desktop/test/view-settings.test.ts:67-68` pin it. The docstring of `Repository.personMerges` (`apps/desktop/src/shared/protocol-repository.ts:111`) and the row "The branches you merge of a repository's settings" of `docs/design.md:521` and `docs/design.ko.md:521` state the same fact. The last two are now written by the two operations of `## Rule changes` that the correction row of 2026-12-20 on `## Rule changes` adds. The finding's evidence command `git grep -n -i -E "never merges a pull request" -- apps/desktop/src docs/design.md` printed nothing. A wider search, `git grep -n -i -E "never merges|merges no |branches you merge" -- apps/desktop/src docs README.md README.ko.md`, printed the watch's holds (`apps/desktop/src/daemon/chain/pull-request.ts:136-140`), `apps/desktop/src/daemon/merge-into-base.ts:42-44`, `apps/desktop/src/daemon/release-opening.ts:57-58`, the route's hint (`apps/desktop/src/renderer/view/route.ts:48`) and `docs/roadmap.md:134`. Each is about a work item's pull request and true of it. The search is a sample. Executed.

```aicd
confirms: round-1#4
```
What holds: the correction row of 2026-12-20 on *Overlap with the release* gives the screenshot run to round 1's fix pass after the merge `466832fbd`. The shots under `screenshots/` were taken at `98ae86e13`, which holds that merge and finding 3's fix. No commit after it changes a path the `screenshots` entry of `Check inputs` selects: `22a3bd124` and `6f85675ff` change records alone, and `29c34b35f` changes a comment of `apps/desktop/test/release-settle.test.ts`. The round read both shots against the view. The hint under "Branches you merge" reads as `mergesHint(null)` gives it, in `--ink-muted` at the field's hint place. The sentence under "Settle a release once its work has merged" reads as `SETTLES_SAYS` (`settings.ts:88`). "Sessions run under", "Cancel" and "Save" stand inside the dialog in both themes. Read.

```aicd
confirms: round-1#5
```
What holds: item 7 of `docs/aicd.md:247` and of `docs/aicd.ko.md:247` cites the settle's rule of `docs/architecture.md` for the merge's conditions, what the settle's commit is among them, and keeps that a reading of the head stands in the place of an inspection. `grep -n -o "a commit whose one parent is the release branch's tip[^.]*\." docs/aicd.md docs/architecture.md` printed `docs/architecture.md:528` alone, and the Korean definition stands in `docs/architecture.ko.md` alone. `chain_check.py --worktree` at this round's target printed no notice that a `to` repeats a passage. Executed.

What matched: the fix diff does what round 1's findings asked, and adds no behaviour beyond them. The two holds of `settleMergeOwed` and the guard of `mergeSettle` change what the release's row says only where the view reads merged or closed. The hint and its documents change only the sentence. Read at `9eeb86fbb` and `98ae86e13`.

What matched: the merge's resolution keeps both sides of item 7. Against the base, `docs/aicd.md` and `docs/aicd.ko.md` at the target differ only by this work's four operations on item 7 and their `check:` line: #683's sentence "and the daemon merges the base into the branch of a work item that waits so, where git can make the merge alone" stands in both editions. Each of the 20 operations of `frame/design.md` `## Rule changes` reads with its `from` gone and its `to` present in its file, run with a script over the section in the round's scratch folder. Executed.

What matched: #683's bring-up and the settle's merge take their turns of the release branch from one `MergeTurns`. The watch's turn (`daemon-pull-request.ts:393`, `:642`), the press, and the close's two merges through `delegatedMerge` share it (`daemon-wiring-pull-request.ts:38-39`), keyed by the repository's folder and the base as GitHub names it. The bring-up runs inside the watch's turn (`daemon-pull-request.ts:651`). It fetches the base, tests the merge and starts the work item's chain there, and `startBringUp` returns once the chain is stored running (`daemon-chain-start.ts:408-413`). So the settle's merge waits behind it for a bounded time, and neither turn waits on the other subject, so no deadlock stands. The bring-up's own turn of a base (`BaseTurns`) is one the settle does not take, and it needs none. `settleStep` asks no merge while any other pull request is open into the release branch (`release-settle.ts:122`). A work item held on the release branch's tip has its pull request open there, so the two do not run on one base in the same read. A work item whose pull request opens after the close's list meets a settle that merged, and its next read brings its branch up to the tip that holds the settle's commit, as #683 builds it. Read.

What matched: the tests protect the fix diff. The round broke the one seam whose break no claim of the fix pass held, `startSettle` to `mergeSettle` in its throw, and a case failed (finding 2's confirmation). The fix pass's mutants of the two new holds and of the guard of `readSettleHead` each replaced the seam's own text and ran the modules on both sides, read as claims. The merge touched no unit of this work: `git diff origin/release/v0.13.0...HEAD --stat` and the merge's file list share no file under `apps/desktop`. Read, and executed for the break.

One line for each line that `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.13.0` printed:

- `paired bodies 12 tokens` at `view-settings.test.ts:87` and four others. Each case pins its own constant with one `toBe`, so the shared shape holds no shared fact. The case stands.
- `paired bodies 28 tokens` at `view-settings.test.ts:66`, the case finding 3's fix changed, and seven cases of other files. Each pins its own function's text with `toBe`, and only the shape of the body is shared. The case stands.
- `paired bodies 52 tokens`, `release-close.test.ts:154` and `release-settle.test.ts:91`. The first holds `closeMergeOwed` and the second `settleMergeOwed`, two functions whose conditions differ by the settle's head and now by the view's state. The case stands.
- `paired titles 18/24`, `release-close.test.ts:159` and `release-settle.test.ts:101`. They hold the order of holds of the same two separate functions, with different sentences. The case stands.
- `paired titles 19/27`, `release-close.test.ts:154` and `release-settle.test.ts:91`. This is the pair of the third line, and it stands for the same reason.

The cases the fix diff adds are read against their group. The logic case of `release-settle.test.ts:96` holds the two new holds and their place before the draft and the head. The daemon case of A10 holds that no fetch, comparison, base read or merge is asked, which no logic case can hold. The case of the failed read holds the throw's path. None covers what another case of its group already covers.

`node scripts/file-sizes-notice.mjs --grew origin/release/v0.13.0` printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines, so no file is judged for its subject.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Owlery's merge of a settle's pull request and of a release's pull request on GitHub (A1, A13), which no party of the run can take. | `agentory/threads/1797714359-the-daemon-merges-the-settle-pull-request-and-closes-the-release/gaps.md` | a person, as `frame/questions.md` Q1 gives it |
| The suite as a whole with the typecheck, at the merged tree. The round ran three test files in its clone and nothing more, so the label stays `unverified`. | `agentory/threads/1797714359-the-daemon-merges-the-settle-pull-request-and-closes-the-release/gaps.md` | the orchestrator, by the broad run |
| Whether the close's fetch of the release branch (`release-close-github.ts#fetchTip`) and #683's fetch of the same branch through `BaseFetches` (`daemon-bring-up.ts#BringUpSubject.onTip`), run by two subjects on their own timers in one clone, can collide on the lock of the branch's remote-tracking ref. Each failure gives a sentence and is read again at the next read. Neither fetch is this work's unit, and the round ran no probe of it. | `apps/desktop/src/daemon/release-close-github.ts:35`, `apps/desktop/src/daemon/daemon-bring-up.ts:87` | the orchestrator, which files it where it judges the collision worth a read |

## Probes

| Command | Result |
|---|---|
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_settle_state.test.ts test/daemon-release-settle.test.ts test/daemon-release-close.test.ts` in `apps/desktop` of the round's clone at `6f85675ff`, with the probe `test_tmp_settle_state.test.ts` calling `settleMergeOwed` with views whose state is `merged` and `closed`, and with `daemon-release-settle.ts:84` broken to `mergeSettle(…).catch(() => null)` through the `Edit` tool | The probe printed, for the view that reads `merged`, `owed` false with "The settle's pull request #91 merged into release/v0.12.0, and the close goes on at its next read." (the branch in backticks), and for the view that reads `closed`, `owed` false with "The settle's pull request #91 was closed without a merge, so the settle stopped: reopen it to settle the release, or settle the records by hand." Under the break, `Test Files  1 failed \| 2 passed (3)` and `Tests  1 failed \| 33 passed (34)`: the one failed case was "keeps the close's sentence of a read that failed…", which timed out waiting for the release whose close says the read failed. The break was restored and the probe file removed after the run, and the clone's `git status --porcelain` printed nothing. |
