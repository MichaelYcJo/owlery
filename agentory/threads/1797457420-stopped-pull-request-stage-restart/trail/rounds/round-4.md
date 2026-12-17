# Review round 4: 1797457420-stopped-pull-request-stage-restart

```iadd
target: fd16875ab, fixes 82baf2f38..fd16875ab
```

This is a verifying round over a merge of the base. The range after round 3's target holds the records commits `b0ccf72f9`, `7b1cd366d`, `a582da569`, `c7397d69b`, `e2e1ed7c6`, `d7fda12bb` and `25e45c033`, and three merges of `release/v0.10.1`: `decf1ad6f` and `f2c924077`, which show no resolution of their own (`git show --remerge-diff` prints nothing below either header), and `fd16875ab`, whose resolution touches five files. The round reviewed what the merge `fd16875ab` resolved, the files both of its sides changed that git merged without a conflict, and the records the branch's own commits changed. It held this work's diff and its records against the merged tree, as the plugin's `skills/code-review/merge-round.md` states, and it did not review the text the base brought in.

The round carried, and did not re-establish, the build's account of the code of phases 1 to 3, which round 1 reviewed and which no commit of the range changes outside the merges, and the frame's *Grounding* coordinates. It re-derived what each side of the merge changed and whether the merged tree keeps both, the count of the scene's work items and of the run's views, and the operations of `## Rule changes` against the new base.

Outside the merge, the round found that the docstring of `VIEWS` at `apps/desktop/test/screenshots.ts:11`, which lists "the views a run captures, in the order it draws them", names no view of a work item whose pull request stage stopped. Phase 3 (`2a9b40f16`) added `pull-request-retry` to the list below it and left the docstring as it stood. The docstring is read by whoever next edits the list and by no party at a step, so the round opens no finding for it. The fix pass that answers finding 1 can add the clause after "with the sentence that names the cleared commit,".

## Findings

### 1. The merge leaves the shot count at 510, and the run now names 516 shots, so `screenshot-command.test.ts` fails

```iadd
severity: must
kind: unforeseen defect
location: `apps/desktop/test/screenshot-command.test.ts:210-212`
evidence: executed `node scripts/test-in-electron.mjs test/screenshot-command.test.ts` in `apps/desktop` at `fd16875ab` (exit 1: "expected [ …(516) ] to have a length of 510 but got 516", at `:210`); executed `git grep -n -w -E '509|510|516' fd16875ab -- apps/desktop/test apps/desktop/src docs` (the shot count stands at `:210`, `:211` and `:212` alone); executed a count of `VIEWS` in `apps/desktop/test/screenshots.ts` at `fd16875ab^1`, `fd16875ab^2` and `fd16875ab` (85, 85 and 86 views)
```

Why it matters: each side of the merge added one view to `VIEWS`. This branch added `pull-request-retry` and the base added `pull-request-merges-over` (#1359). Each side then raised the count of the case that opens "names one file for each view in each appearance of each theme" from 504 to 510, over three themes and two appearances. The two edits are the same lines, so git took them once and raised no conflict there. The merged list holds 86 views, which is 516 shots, and the case still expects 510. The case fails at its first count, so the broad gate at this commit fails in this file. The resolution of the five conflicted files is right (*Confirmations*), and this count is the one fact the clean merge got wrong: a search for every line both sides changed in the same way finds no other line of code or of the documents (the probe below). The search over the count's words is a sample over its digits, and a statement of the count in other words would escape it. The commit is a merge already on the branch, so the fix is a new commit.

```ts
    const all = shots(["night-watch", "register", "desk"]);
    expect(all).toHaveLength(516);
    expect(new Set(all.map((shot) => shot.file)).size).toBe(516);
    expect(all[515]).toEqual({ theme: "desk", appearance: "light", view: "update-waits", file: "desk-light-update-waits.png" });
```

```iadd
verdict: fixed 72bcca880
answer: The case's three count lines now read 516, 516 and 515, which is 86 views over three themes and two appearances; `node scripts/test-in-electron.mjs test/screenshot-command.test.ts` in `apps/desktop` passes with 8 cases (it failed at `fd16875ab` with a length of 516 against 510). No other line states the count (the round's search over `509`, `510` and `516` found these three alone).
location: `apps/desktop/test/screenshot-command.test.ts:210-212`
```

## Confirmations

```iadd
confirms: round-3#1
```
What holds: at `fd16875ab`, the closed row at `agentory/threads/1797457420-stopped-pull-request-stage-restart/gaps.md:7` names the probe's command as `node <probe>/drive.mjs --issue 1418` and says what `<probe>` is. `git grep -n -F '/private/' fd16875ab -- agentory/threads/1797457420-stopped-pull-request-stage-restart` prints lines of `trail/rounds/round-3.md` and `inspection.md` alone, each quoting a search and naming no path of the machine (executed). No later commit of the range changes the row. The close changed only that row and the carry correction row of `frame/plan.md`, so it replaced no mechanism and owed no class beyond the one spelling its answer names as searched.

What matched: whether the merge's resolution keeps both sides' additions in the five conflicted files. `git show --remerge-diff fd16875ab` shows each resolution (executed). In `apps/desktop/test/screenshots-app.ts:400` the stored work items keep the base's `route` on the finished work item and this branch's `RETRYABLE` work item with `retryableChain`. In `apps/desktop/test/screenshots-views.ts:26-27` the import from the scene holds the base's `FINISHED_SAYS` and this branch's `RETRYABLE` and `RETRYABLE_FAILURE`, and the import from `screenshots-app` keeps `RETRYABLE_ID`. In `apps/desktop/test/screenshots.ts:12` `VIEWS` holds both `pull-request-retry` and `pull-request-merges-over`, and the docstring is the base's. In `docs/design.md:574` and `docs/design.ko.md:574`, the list of views in each edition holds the base's two items and this branch's one: a script in the round's scratch directory split each edition's paragraph at its commas and compared it with each parent's, and each parent's paragraph differs from the merged one by the other side's items alone (executed).

What matched: whether git's clean merge of the other files both sides changed kept both. For each such file, the lines of `git diff -U0 9bb0bb975 fd16875ab^1` equal those of `git diff -U0 fd16875ab^2 fd16875ab`, and the lines of `git diff -U0 9bb0bb975 fd16875ab^2` equal those of `git diff -U0 fd16875ab^1 fd16875ab`, in `apps/desktop/src/daemon/daemon-chain-run.ts`, `apps/desktop/src/shared/protocol-chain.ts`, `apps/desktop/test/chain-run.ts`, `apps/desktop/test/screenshots-scene.ts`, `apps/desktop/test/screenshots.test.ts`, and both editions of `docs/architecture.md` and `docs/product.md` (executed; `9bb0bb975` is the merge base). In `apps/desktop/test/screenshot-command.test.ts` this holds for every line but the count of finding 1. In the five conflicted files each side's hunks stand in the merged tree, by the hunk headers of the same two diffs (executed).

What matched: whether the base's delegated merge on the finished work item and this work's stopped work item meet in the screenshot run. The stopped work item is stored with no `pullRequest` and no `route` (`apps/desktop/test/screenshots-app.ts:400`). The script of the view `pull-request-retry` (`apps/desktop/test/screenshots-views.ts:387-393`) presses no control, so the daemon calls no `gh` for that work item, and the base's assertion that no `gh pr merge` stands among the scene's calls (`apps/desktop/test/screenshots.test.ts`) is not reached by it. The base's remote `mirror` stands on the scene's repository, and the retry's offer (`apps/desktop/src/shared/pull-request-retry.ts`) and its view's words read no remote. The base's new row of the line's state (`apps/desktop/src/shared/line-state.ts`, row 15) needs an open pull request, which the stopped work item does not store (read). Whether the run draws both views is the screenshot run's (*Not judged*).

What matched: the design document's count against the scene. `WORK_ITEMS` of `apps/desktop/test/screenshots-scene.ts` holds 23 entries at `9bb0bb975` and at `fd16875ab^2`, and 24 at `fd16875ab^1` and at `fd16875ab` (executed: the entries counted at each commit). The base added no work item, so both editions' "twenty-four" (스물네 개) at `docs/design.md:576` and `docs/design.ko.md:576`, and the comments at `apps/desktop/test/screenshots-views.ts:375` and `apps/desktop/test/screenshots.test.ts:4` and `:200`, agree with the merged scene. The base's paragraph still reads "twenty-two", one short of its own scene, and this work's `to` corrects it.

What matched: the frame's `## Rule changes` against the new base. Each of the sixteen operations' `from` stands once in its file at `8ef368789`, and each `to`, with each `add`'s row, stands once at `fd16875ab` and not at the base (executed: a script in the round's scratch directory counted each text with `git show`).

What matched: the two earlier merges of the range. `decf1ad6f` brought #1421 and `f2c924077` brought #1424. Each shows no resolution, and of this work's files each changed both editions of `docs/architecture.md` alone, in paragraphs other than the one this work changes (executed: `git diff -U0` hunk headers of each side).

What matched: the seams the fix diff touches. The merge's resolution wires both sides' scene entries, imports and views into the screenshot run. The cases that read them are `apps/desktop/test/screenshot-command.test.ts`, which the round ran and which fails at finding 1, and `apps/desktop/test/screenshots.test.ts` with the screenshot run, which the orchestrator runs at this commit. The round ran no break of its own, because each seam's one reader is one of those two runs.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` it grew by this work's mode `Alone` and the base's docstring line of the `AICD-Built-By:` trailer, and still holds the chain's run loop.

One subject: `apps/desktop/src/renderer/index.html` it grew by the retry control's element and style rules, which the merge did not touch, and still holds the window's one page.

One subject: `apps/desktop/src/renderer/renderer.ts` it grew by the dispatch of the retry's two answers and still holds the root's dispatch of the daemon's messages.

One subject: `apps/desktop/test/screenshots-views.ts` it grew by the script of the view `pull-request-retry`, a scroll before another view's press and the merged import lines, and still holds the scripts of the screenshot run's views.

The one line that `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.1` printed, `unreached export apps/desktop/test/screenshots.ts:12 VIEWS`, names no case to remove. `VIEWS` is read by `shots` in its own file, and only its `export` keyword goes unimported. The diff adds one view to the list and leaves the keyword as it stood.

What comes due after this round is the fix of finding 1 and a verifying round over it, then the orchestrator's broad run and screenshot run at the fixed head. The suite is `unverified` at this target, and the orchestrator answers it. The inspection recorded in `inspection.md` audited `389016641`, and three merges of the base followed it. The plugin's chain check, run with `--worktree` on this record, says of it: "the inspection has lapsed: merge fd16875a after its commit changed `apps/desktop/test/screenshots-app.ts` in its resolution, outside the closing records". So the inspector's spawn is due again after the broad run, as the plugin's `skills/code-review/orchestration.md` *Orchestrator: the pull request opens once the work item is cleared* states.

## Nits

| What differs | Location |
|---|---|
| The closed row's second cell reads "which the tree does not hold,, on the app built from the branch", with two commas. `agentic pr-body` copies the row into the pull request's body as it stands. | `agentory/threads/1797457420-stopped-pull-request-stage-restart/gaps.md:7` |
| The close block's `answer:` of finding 1 quotes its search with the name of the system temporary folder's directory as one of its two terms. That name holds the account's user number, which finding 1 named as the reason to keep the path out. `inspection.md:59` writes the same term as the placeholder `<tmpname>`. | `agentory/threads/1797457420-stopped-pull-request-stage-restart/trail/rounds/round-3.md:32` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the screenshot run passes at `fd16875ab` with both sides' scene entries, the base's delegated merge on the finished work item with its remote `mirror`, and this work's stopped work item, and draws both `pull-request-retry` and `pull-request-merges-over` | `apps/desktop/test/screenshots.test.ts`, `apps/desktop/test/screenshots-app.ts:400` | the orchestrator, by the screenshot run at this commit |
| Whether the committed shots of the view `pull-request-retry`, taken at `a582da569` before this merge, still show what the merged tree draws. The base's row of the line's state for a request for changes changes the finished work item's line, which the sidebar beside the view likely draws; the round did not open the shots. | `agentory/threads/1797457420-stopped-pull-request-stage-restart/screenshots/` | the orchestrator, by the screenshot run after the merge that the repository's `CLAUDE.md` gives a work item that commits shots |
| The suite at this target | the whole suite | the orchestrator, by its broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/screenshot-command.test.ts`, in `apps/desktop` at `fd16875ab` | exit 1: 1 case failed of 8, "names one file for each view in each appearance of each theme", 516 shots against 510 (finding 1) |
| `git show --remerge-diff fd16875ab` | five conflicted files, each resolved with both sides' text, as *Confirmations* reads them |
| a script in the round's scratch directory splitting the view list paragraph of each edition of `docs/design.md` at `fd16875ab^1`, `fd16875ab^2` and `fd16875ab` and comparing the parts | each parent differs from the merged paragraph by the other side's items alone |
| for each file both sides changed, the sorted changed lines of `git diff -U0 9bb0bb975 <parent>` against those of `git diff -U0 <other parent> fd16875ab` | equal in every file without a conflict but `screenshot-command.test.ts`, whose count lines differ |
| the changed lines common to `git diff -U0 9bb0bb975 fd16875ab^1` and `git diff -U0 9bb0bb975 fd16875ab^2` | the conflicted lines, the three count lines of finding 1, and lines of other work items' records; no other line of code or of the documents |
| `VIEWS` of `apps/desktop/test/screenshots.ts` parsed at `fd16875ab^1`, `fd16875ab^2` and `fd16875ab` | 85, 85 and 86 views |
| `WORK_ITEMS` of `apps/desktop/test/screenshots-scene.ts` counted at `9bb0bb975`, `fd16875ab^2`, `fd16875ab^1` and `fd16875ab` | 23, 23, 24 and 24 |
| a script in the round's scratch directory counting each `## Rule changes` operation's `from` at `8ef368789` and `to` at both commits | sixteen operations, each `from` once at the base, each `to` none at the base and once at `fd16875ab` |
| `git show --remerge-diff decf1ad6f` and `git show --remerge-diff f2c924077` | nothing below either header |
| `git grep -n -F '/private/' fd16875ab -- agentory/threads/1797457420-stopped-pull-request-stage-restart` | lines of `trail/rounds/round-3.md` and `inspection.md` alone, each quoting a search |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.1` | named four files, judged under *Confirmations* as `One subject:` lines |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.1` | one line, `unreached export apps/desktop/test/screenshots.ts:12 VIEWS`, judged under *Confirmations* |
