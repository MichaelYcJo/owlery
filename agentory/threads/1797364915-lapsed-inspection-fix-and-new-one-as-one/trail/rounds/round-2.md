# Review round 2: 1797364915-lapsed-inspection-fix-and-new-one-as-one

```iadd
target: 0fa5604d4, fixes 28dba29d9..0fa5604d4
```

This is a verifying round over fix pass 1. It read round 1's record first, then issue #72 and `routing.md`, then the fix diff `28dba29d9..0fa5604d4` and the code it calls. After that it read the correction rows of `frame/plan.md` *Judgments of the run*, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md` and `changelog.md` whole at the target. Carried from round 1 as coordinates and not re-established: where each finding stood, and the phase records' account of the build, which the range does not change. This round read `trail/phases/phase-2.md` *What this phase found* again for the claim that what came back stays on a work item after it cleared again. Every verdict below was reached at the target. The range holds no merge of the base. The base gained #74 (`d37f987c6`) after the branch merged it at `28943e6eb`, and that merge is not reviewed here (`## Not judged`).

## Findings

### 1. After a way back ends, a pane's state and the wait for the machine still name what came back

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/renderer/view/line.ts:290`, `apps/desktop/src/renderer/view/line.ts:294`, `apps/desktop/src/renderer/view/line.ts:309`, `apps/desktop/test/view-line.test.ts`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_round2.test.ts` in `apps/desktop` of the round's clone (the first probe of `## Probes`); read `apps/desktop/src/shared/line-state.ts:163`, `apps/desktop/src/shared/line-state.ts:170`, `apps/desktop/src/shared/line-state.ts:178`, `apps/desktop/src/daemon/came-back.ts:139-142`, `docs/product.md:85`, `agentory/threads/1797364915-lapsed-inspection-fix-and-new-one-as-one/trail/phases/phase-2.md:23`
regression: round-1#4
recurs: round-1#3
```

Why it matters: the person sees "Check records came back" on the line of a work item whose way back ended, so the line reads as if a fix were still on its way. The `add` on `docs/product.md` *Foundation* (`docs/product.md:85`) says the line names what came back "until the inspection clears again and the checks pass".

The unit is `lineText` of `apps/desktop/src/renderer/view/line.ts`, which round 1's findings 3 and 4 also named. `frame/design.md` W6 has the line name what came back before the words of each state the way passes through, the wait for the machine and a pane's stage or a pane among them. Commit `666462a68` applied `told` to the machine's row (`:294`) and to the rows `pane-stage` and `pane` (`:309`) wherever `cameBack` is not null. The defect comes from what H4 gives once the way back has ended. After the inspection clears again, `cameBack` still holds the events, now with `cleared` naming the cleared commit (`came-back.ts:139-142`). It stays there while that verdict is the newest one, and `trail/phases/phase-2.md:23` says the same. The rule of a line's state puts a waiting pane (row 6, `line-state.ts:163`) and a working pane (row 11, `:170`) ahead of the inspection cleared (row 18, `:178`). So a person who opens a pane on the cleared work item, or runs a heavy command there, gets the way back's words again. The probe gave a work item whose way back ended, with its inspection cleared again, its checks passed and the end already told. Its line said "Check records came back · Running the tests" with a working pane, "Check records came back · May I run the tests?" with a waiting pane, and "Check records came back · Waiting for the machine (1 ahead)" with one command ahead. Before `666462a68` these rows said the pane's words and the machine's wait alone.

The same `told` already stood on the rows `stopped` (`:291`) and `stage` (`:296`), and `between` (`:297`) calls `wayBackLine` itself. Those rows show the same words after the end, for example while a later merge stage runs, so the fix below makes the decision once inside `told` and the `between` row. The end is read as the notification reads it (`view/came-back.ts#wayBackEnds`): a cleared commit in `cameBack`, and a pull request whose row is finished, with its checks passed, listing none, merged or closed. The row `cleared` keeps "Cleared again", which W6 names as the way's last state. A row of the case "names what came back before the wait for the machine..." of `view-line.test.ts` should give a work item whose way back ended, with a working pane, a waiting pane and one command ahead, and expect the pane's words and the machine's wait alone.

```ts
// apps/desktop/src/renderer/view/line.ts: import `pullRequestRow` beside `lineSession` from "../../shared/line-state"
  const back = workItem.cameBack ?? null;
  // A way back ends once its inspection cleared again and the pull request's row is finished, its checks passed or none listed (`came-back.ts#wayBackEnds`); after that only the row `cleared` names what came back.
  const shown = pullRequestOf(workItem);
  const over = back !== null && back.cleared !== null && shown !== null && pullRequestRow(shown).is === "finished";
  const told = (stands: string): string => (back === null || over ? stands : wayBackLine(back, stands));
  // ...
  if (why === "between" && back !== null && !over) return { says: "stage", text: wayBackLine(back, BETWEEN_STAGES) };
```

```iadd
verdict: fixed 63f0ca156
answer: `dbde9f87a` reads the end of a way back once in `lineText`, as `over`: what came back names a cleared commit, and the pull request's row (`line-state.ts#pullRequestRow`) is finished, its checks passed or none listed, merged or closed, or no pull request was read. `told` and the row `between` name what came back only while `over` is false, and the row `cleared` keeps "Cleared again". The paste-ready fix was taken with one change: it left `over` false where no pull request was read, while `came-back.ts#wayBackEnds` reads the row `cleared` with no pull request as an end, so the line would have kept the words after the end the notification tells; the fix reads no pull request as an end too. The merge `ad987d947` gave the row `usage` of #74 the same `told` as `stopped`, so it is covered too. The new case "names what came back on no row but the inspection cleared again once the way back ended, ..." of `apps/desktop/test/view-line.test.ts` holds a working pane, a waiting pane, a pane's stage, the machine's wait, a running stage, the chain between stages, a stopped chain and the row `usage` after an end with checks passed, a merged pull request and none read, and the way still open before the inspection cleared again with checks passed and after it with a failed check or checks running; `agentic red --from 8287159b3` printed `agentic red: red (exit 1 with the paths as 8287159b3 holds them, exit 0 at HEAD dbde9f87a; ...)`, failing at "checks passed" with "Check records came back (and 1 more) · Running the tests". `agentic mutate` over `src/renderer/view/line.ts` broke `over` out of `told`, `!over` out of `between`, the no-pull-request end (`pulled !== null &&`), the merged and closed end (`.why === "pull-request"`) and the row `usage` apart from `stopped`, each red; the break that dropped `back.cleared !== null` survived, which is no equivalent mutant since a lapsed way back with passed checks then lost its words, and the case's line added in `63f0ca156` turns it red ("Proofer, round 2" in place of the way back's words). The paths into and out of `lineText`, read from its code at `63f0ca156`, each with the case that holds it: a typed search (`view-line.test.ts` "says the branch while a search is typed, whatever else it could say"), a parked question ("keeps a parked work item's question before the question an agent asks"), `batch` and `request` (`view-questions.test.ts` "gives a line of a ready request ..."), `stopped` (`view-line.test.ts` "says a stopped chain's sentence in the line's second row ..." and, on a way back, "keeps the state and the row the rule gives ..."), `usage` (`view-line-state.test.ts` "says the chain's sentence in the second row of a line whose chain rests on its account's usage limit ..." and, on a way back, "keeps the state and the row the rule gives ..."), `took` ("says the reading's sentence in the line's second row ..."), the machine's wait ("says in the line's second row that a session of the work item waits for the machine ..." and, on a way back, "names what came back before the wait for the machine ..."), `stage` ("names the stage a running chain runs in the line's second row ..." and the way back's first case), `between` on a way back (the way back's first case), `framing` (`view-questions.test.ts` "gives a line of a ready request ..."), `lapsed` with nothing come back, with a section open and with each closed (`view-line.test.ts` "says a check that failed at the new head as it says one otherwise ..." and "names what came back before the wait for the machine ..."), `cleared` with nothing and with something come back ("says a check that failed at the new head ..." and the way back's first case), `checks` on a way back (the way back's first case), `reviewed` ("says that the route took no inspection where the head owes the step reviewed ..."), `wrote` (`view-line-state.test.ts` "says in the second row the words of the row the daemon sent ..."), the pull request's rows ("says the result in the line's second row, and names the first failed check"), `pane-stage` and `pane` on a way back ("names what came back before the wait for the machine ...") and after its end (the new case), and every other row through `paneText` ("says the question a waiting agent asks ...", "says the newest commit's subject where the state carried nothing ..." and the row "a-later-row" of "names what came back before the wait for the machine ..."); and each end after the way back's end (the new case). The fix replaces no way of deciding and fixes no race: it adds a guard to `told` and to `between`. Runs: the 45 files of the layers before the built app that `tests-reading.mjs` lists for the merge's paths and the fix's at `63f0ca156`, 957 cases passed; the 56 built-app files at `63f0ca156` in a clone, 49 passed and 7 skipped; `npx tsc --noEmit` exit 0; both changed test files are of the layer `logic`, so no slowed run was owed. The fix changed no drawn view: the screenshot run of Night watch at `63f0ca156` drew the line of the way back as before, and the eight shots differ only by the merge's scene, as `trail/phases/base-merge-2.md` records. `changelog.md` came along in `cf1f2c403`, its line's bullet naming the row `usage` and the end. The phase records state what their phases found at their commits and no sentence of them states the line after the end, so none is named here. The finding's `evidence:` line names a probe and no command that lists the places stating the fact.
location: `agentory/threads/1797364915-lapsed-inspection-fix-and-new-one-as-one/changelog.md`
```

## Confirmations

```iadd
confirms: round-1#1
```
What holds: `notifications.ts#pullRequestNotifications` records the cleared commit of each end it finds in `endsTold` before it leaves out a muted work item or the one in front. It tells "Inspection cleared again" only for a cleared commit it has not recorded, and for a recorded end it tells neither that nor the pull request's "Finished". `renderer.ts:400` hands it `held.wayBacksTold`, which `shared.ts` keeps across the lists. The probe ran the lists of round 1's probe, `none`, `pending` and `passed`, through one map and got one notification, after the list `none`. The lists `none` then `passed` also gave one, executed. The new case of `view-notifications.test.ts` holds the three lists and a muted end, and the close says it was seen red with `agentic red`, read as a claim. The fix replaces no way of deciding and fixes no race, so the close owes no list beyond the case. The window passing its map is held by no case (`git grep -n wayBacksTold -- apps/desktop/test` prints nothing, executed), and the close says so. `frame/plan.md` *Phases* row 3 gives the run on the real path for this promise to the orchestrator, and `gaps.md` *Not verified* names the orchestrator for Done when 2, so that run holds the wiring (`## Not judged`).

```iadd
confirms: round-1#2
```
What holds: where no inspection stands, `came-back.ts#cameBackAt` reads the handed sections a commit added after the commit `clearedBefore` gives, with `cleared` null, and gives null where no earlier verdict cleared a commit the head holds (`apps/desktop/src/daemon/came-back.ts:125-131`). `inspectionAt` returns null for no `inspection.md`, for a record the reader refuses, and for a newest verdict that withheld or left undecided (`inspection-state.ts:131-132`). `lastVerdict` and `clearedBefore` use the same reader, so the first two still give null (`chain-records.ts:43-46`), read. `daemon-reads.ts#cameBackOf` passes a null inspection through, so the field reaches the window. The new case of `came-back.test.ts` holds a withheld verdict on a way back that handed nothing, a withheld and an undecided verdict after a hand, and a first verdict that withheld, read. H4's rewritten text and the docstrings of `CameBack` and `WorkItem.cameBack` say what the code does.

```iadd
confirms: round-1#3
```
What holds: a lapsed line says the batch waits for its pass while a handed section stands open, and "Inspection lapsed" once every section is closed (`line.ts:299`). The new case of `view-line.test.ts` holds a lapse whose sections are fixed and rejected, and one with a section open, which are round 1's probe inputs, read.

```iadd
confirms: round-1#4
```
What holds: while a way back runs, the line names what came back before the wait for the machine, a pane's stage and a pane (`line.ts:294`, `:309`). The new case holds the machine's wait, a pane's stage, a working pane and a waiting pane on a lapsed way back, read. The close's list of the rows `lineText` leaves as they were reads right against `line-state.ts#lineState`. The same unit now names what came back after the way back ended, which is finding 1 of this round.

```iadd
confirms: round-1#5
```
What holds: `showPullRequestComments` asks for the texts only where an event stands (`apps/desktop/src/renderer/pull-request-comments.ts:202`), and its docstring says so. The built-app case counts no `readPullRequestComments` while the view of a pull request with no event is open, and the close quotes its red at the guard's removal, read as a claim.

```iadd
confirms: round-1#6
```
What holds: `RecordShown`, `SheetActs`, `stageKey`, `stageLine`, `stageLines`, `findingLine`, `roundPart`, `earlierList` and `backParts` moved from `renderer/shared.ts` into `renderer/sheet.ts` unchanged. A diff of the lines the range removes from `shared.ts` against the lines it adds to `sheet.ts` differs only in the dropped `export` words, the imports and the comments that cited `./shared`, executed. `git grep` of the nine names outside the round records prints `sheet.ts` alone, executed. `shared.ts` stands at 619 lines and its opening comment names what the window's parts share. The notice no longer names it. The fix took `sheet.ts`, the sheet's own module, in place of the new module round 1 proposed, and that keeps the drawing with the sheet it belongs to. The breaks of the split's seams in the close (`backParts`, `item`, `listOf`, `opener`) are read as claims, and the cases that hold them run the built app, which holds both modules.

```iadd
confirms: round-1#7
```
What holds: the Korean `to:` at `frame/design.md:196` is word for word the paragraph at `docs/design.ko.md:654` (`diff` of the two lines prints nothing, executed).

What matched: whether the fix diff does what the issue asks. The closes keep Done when 2's one line and its one notification at the end, except for the line after the end in finding 1, read and executed as above.

What matched: whether what worked before still works. The sheet's move is unchanged in behaviour, executed as above. `pullRequestNotifications` keeps its earlier rows for a work item with no way back: a muted work item and the one in front still get nothing, and the finish logic is unchanged below the end, read at `apps/desktop/src/renderer/view/notifications.ts:160-181`.

What matched: whether the tests protect the fix diff. Each close names its case and its red, read as claims. The seams the range touches are the split of `shared.ts` and `sheet.ts`, whose breaks the close claims, and the window's new argument to `pullRequestNotifications`, which is no seam by the row of `skills/verify/SKILL.md` and which the run on the real path holds.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` its opening comment names the pull request, with its stage, its watch and its merge, and the build's growth is the watch's store of a hand and its read of a handed check's failure; the fix range does not change it.

One subject: `apps/desktop/src/renderer/index.html` it is the window's page, its markup and its style with no logic, which `EXCEPTIONS` of `scripts/file-sizes.mjs` names, and the build added style rules alone.

One subject: `apps/desktop/test/screenshots-views.ts` it brings each view of the screenshot run to the front, and the build added the import and the two spreads of the new views' file.

One subject: `apps/desktop/test/view-line.test.ts` it holds the cases of the inbox line of `view/line.ts`, and the fix range added one case of that line's way back, which grew it from 793 to 814 lines.

The two lines `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.9.0` printed, executed:

- `paired` `apps/desktop/test/check-failures.test.ts:112` and `apps/desktop/test/comment-events.test.ts:103`: both cases stand. Their titles match, but they hold two units, `check-failures.ts#checksHandedIn` over failed-check events and `comment-events.ts#handedIn` over comment events, and a break of either unit fails its own case and not the other.
- `unreached` `apps/desktop/test/screenshots.ts:12` `VIEWS`: it stands. `shots` in the same file reads the list, which the build widened by the views `way-back` and `came-back-sheet`, and the `export` that no file imports was there before this change.

## Nits

| What differs | Location |
|---|---|
| The row of W10's cut names "the proofer of the round that reads phase 1" as its answerer. Round 1 answered it under its `## Confirmations`, and the row stands open with no `closed`. | `agentory/threads/1797364915-lapsed-inspection-fix-and-new-one-as-one/gaps.md` *Not verified* |
| The third correction row's *Judged against* cell names `docs/product.md` *The inspection*. The rewrite of W6 and W7 rests on the `add` on *Foundation*, which says the line names what came back in every state and that the end raises one notification. | `agentory/threads/1797364915-lapsed-inspection-fix-and-new-one-as-one/frame/plan.md` *Judgments of the run* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Done when 1, 2, 3, 4 and 6 on the real path, and W13. Each is an open row of `gaps.md` *Not verified* that names the orchestrator, as `frame/plan.md` *Phases* row 3 gives it, so the open rows are no finding. The run beside this round drives an app built from an earlier commit of the branch. Unless that commit holds `fec29617f` and `666462a68`, the run cannot show W7's one notification across the lists or the line of fix pass 1, and it does not hold the window's map, which no case holds. | `agentory/threads/1797364915-lapsed-inspection-fix-and-new-one-as-one/gaps.md` *Not verified* | the orchestrator |
| The base's #74 (`d37f987c6`), which the branch has not merged. It changes the line `if (why === "stopped" && chain)` of `view/line.ts`, where `told` stands, to take its row `usage`, and it changes `view/notifications.ts`, whose `pullRequestNotifications` this range rewrote. Whether the merge gives the row `usage` what came back is a question for the merge and for the round that reads it. | `apps/desktop/src/renderer/view/line.ts`, `apps/desktop/src/renderer/view/notifications.ts` | the orchestrator, and the round after the merge |
| The suite at the target. The fix pass labels it by its narrow runs, and no whole run was taken. | the target | the orchestrator's broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_round2.test.ts` in `apps/desktop` of the round's clone at `0fa5604d4`, a probe file of the layer `logic` that stays in the round's scratch directory | exit 0. A work item whose way back ended, with its inspection cleared at the commit `cameBack` names and its checks passed, gave "Check records came back · Cleared again" with no pane, "Check records came back · Running the tests" with a working pane, "Check records came back · May I run the tests?" with a waiting pane, and "Check records came back · Waiting for the machine (1 ahead)" with one command ahead. The lists of a way back at the push, then `none`, `pending` and `passed`, through one map, told "Inspection cleared again after check records came back" once, after `none`. The lists at the push, then `none` and `passed`, told it once too. |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.9.0` at the worktree's top | exit 0. Four files are named: `apps/desktop/src/daemon/daemon-pull-request.ts` 805 lines (799 at the merge base), `apps/desktop/src/renderer/index.html` 1922 (1915), `apps/desktop/test/screenshots-views.ts` 865 (862) and `apps/desktop/test/view-line.test.ts` 814 (759). Each is judged under `## Confirmations`. |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.9.0` at the worktree's top | exit 0. It prints two lines, one `paired` and one `unreached`, each judged under `## Confirmations`. |
| `python3 skills/code-review/scripts/chain_check.py --baseline origin/release/v0.9.0 --root <root> --worktree`, the script the plugin's root holds, `<root>` the branch's worktree | exit 0, before the record and after it. Before it, the check owed a verifying round on the closes of round 1's findings 1 to 6. After it, the check refuses this record's finding 1 as open, which a fix pass's close block answers, and it names no gate record and no inspection file, which the orchestrator's steps write. It prints no notice at the frame and no line for the `File length` key. |
