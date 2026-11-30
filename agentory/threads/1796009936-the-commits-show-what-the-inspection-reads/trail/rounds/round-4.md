# Review round 4: 1796009936-the-commits-show-what-the-inspection-reads

```iadd
target: b0c01ba4, fixes aa4a8931..b0c01ba4
```

A verifying round over what followed round 3's target, with a merge of the base in the range. Round 3 closed no finding, so no close of it is answered here. The range holds `e2b4c4a7`, the merge of `origin/release/v0.3.0` at `8fb1e441`, and eight commits of the branch's own: `52100337` and `694d4afe`, the wording of the view's foot; `3f33c2b2` and `79ea967c`, the phase record and `gaps.md`; `6fe97573` and `b0c01ba4`, the orchestrator's folds; `6d63c322`, the fix of the commit row; and `b880123c`, the 48 shots. The code this round reviewed is `git log --ignore-submodules=none --no-merges -p aa4a8931..b0c01ba4 ^origin/release/v0.3.0` and the merge's resolution, `git show --remerge-diff e2b4c4a7`. The text the merge brought from the base is other work items' and was not reviewed. This work's diff and records were held against the merged tree.

The round read `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md` and `pr.md` whole at `b0c01ba4`, then `trail/phases/phase-3.md` and rounds 1 to 3. No `pr.<lang>.md` stands, since `Record language` and `Commit and pull request language` are English. Facts carried from rounds 1 to 3 and not established again: where `inspection-sheet-records.ts#commitMarks`, `view.ts#untakenSays` and `view.ts#commitLines` stand and what each is for. The round opened `daemon.ts#readBranch` (`:6491` to `:6531`) and `daemon.ts#close` (`:1139` to `:1187`) again, because the merge changed the code around them.

## Findings

### 1. The frame says no later phase changes a kept line, and at the merged tree phase 1's keep command prints lines of the kept kinds and kept lines the base rewrote

```iadd
severity: should
location: `agentory/threads/1796009936-the-commits-show-what-the-inspection-reads/frame/design.md:178`
evidence: executed phase 1's keep command (`frame/plan.md:49`) from the top of a clone at `b0c01ba4`; read `frame/design.md:82`, `frame/plan.md:46-52`, `trail/phases/phase-3.md:41`; executed `git grep -n -e "changes a kept line" -e "keep command" -e "chain-judgments.test.ts" HEAD -- agentory/threads/1796009936-the-commits-show-what-the-inspection-reads ':!*/trail/rounds/*'`
```

Why it matters: `frame/design.md:178` closes *Removes* with "No later phase changes a kept line". It also names where the daemon's own `chain.ts#reviewedSays` is kept: "its calls in `daemon.ts` and its cases in `chain.test.ts`, `chain-judgments.test.ts` and `chain-pull-request.test.ts`". The merge in phase 3's range makes both false. Phase 1's keep command, run at `b0c01ba4`, exits 1 and prints 27 lines. 17 are `<` lines, lines the tree holds and `frame/keep-1.txt` does not:

- one in `apps/desktop/src/daemon/daemon.ts`, the rest with `, true` that #393 (`19376625`) added;
- nine in `apps/desktop/test/chain.test.ts`;
- two in `apps/desktop/test/role-session.test.ts`, a file #54 added that the paragraph does not name;
- five in other work items' records: one in `1795925893-a-work-items-route-changes-from-the-view/trail/rounds/round-1.md`, three in `1795974793-the-cases-that-failed-under-a-run-wait-for-what-they-read/inspection.md` and one in that work item's `trail/rounds/round-4.md`.

Three are `>` lines, kept lines the base rewrote: one in `daemon.ts` and two in `chain.test.ts`.

Each printed line is of a kind *Removes* keeps: the daemon's function, or another work item's record. None stands in `apps/desktop/src/renderer` or `apps/desktop/test/view.test.ts`, so the renderer's `reviewedSays` is still gone. Scenario 4 (`frame/design.md:82`) and phase 1's *Verified by* cell are stated at phase 1's close. `skills/verify/SKILL.md` *A search that is to print lines the design keeps compares them with a keep file* keeps the keep file at that close. So `frame/keep-1.txt` stays as it is. The sentence that says no later phase changes a kept line does not stay. The inspector reads the frame whole and may run the keep command at HEAD. It then meets 27 lines against a frame that promises none, with a list of holders that leaves out `role-session.test.ts`. The search above printed `frame/design.md:82`, `:178`, `frame/plan.md:40`, `:46`, `trail/phases/phase-1.md:35` and `trail/phases/phase-3.md:41`. Of these only `:178` states the present. The others are stated at phase 1's close or at a dated run. The search reads one wording, so it is a sample. This is a fold of a frame sentence that the merged tree contradicts. It is the framer's or the orchestrator's to write, by `skills/implement/orchestration.md` *The framer writes a decision's fold*.

```markdown
The keep file `frame/keep-1.txt` holds two kinds of line, as phase 1's keep command printed them at phase 1's close. The daemon's own `chain.ts#reviewedSays(round)`, the sentence of a chain that rests at `reviewed`, is another function of the same name: its definition, its calls and its cases stay, in whichever file they stand. The records of other work items under `agentory/threads/` that name either function are history, which their own settle removes. No phase of this work writes a line of either kind. The merge of the release branch at `e2b4c4a7` brought lines of both kinds from other work items and rewrote kept lines of the first kind, so the keep command run at a later head prints them, each of a kind this paragraph keeps, and the keep file stays as phase 1 closed it.
```

```iadd
verdict: fixed 59649cdc
location: `agentory/threads/1796009936-the-commits-show-what-the-inspection-reads/frame/design.md`
answer: The orchestrator folded the round's paragraph into *Removes*: the keep file stays as phase 1 closed it, and the keep command run at a later head prints the lines the merge `e2b4c4a7` brought or rewrote, each of a kind the paragraph keeps. The fix touches the work item's records alone, so the inspector reads it.
```

## Confirmations

What matched: the merge's resolution of its seven conflicts keeps both sides (executed, `git show --remerge-diff --format= e2b4c4a7`). The docstring of `daemon.ts#workItemOf` keeps "the commits its records there name" and #393's words on what the route's commit waits for. The import lines of `shared.ts` and `view.ts` hold `routeOwedSays`, `pairKey`, `PairKey`, `untakenSays`, `CommitLine`, `CommitMark` and `joined`. `test/screenshots.ts#VIEWS` holds 35 views, `commits` after `lapsed`, `build` after `frame` and `route` after `menu`. Its docstring describes each of them. The count of `test/screenshots.test.ts` is 210, 35 views by three themes by two appearances. Its listing passed 8 of 9 cases, the run itself skipped (executed, in the clone). The paragraphs of `docs/design.md` and `docs/design.ko.md` list the view `commits`, #54's failed build and #393's route dialog, and the scene holds seventeen work items in both editions.

What matched: each meaning the merge decided (`trail/phases/phase-3.md:57-63`), judged against this work's frame and the other work's.

- A build stage's commits get no mark. `frame/design.md:130` names a phase's commit as an item filed as #498. #54's frame (`agentory/threads/1795924369-a-role-session-builds-what-the-design-says/frame/design.md`) asks for no mark on the commit list (executed, `grep -n -i` for "commits list", "commit's row", "row of a list", "marks" and "#426"). The view `build` of the run that the committed shots come from (`apps/desktop/screenshots/20261130T134414Z/night-watch-dark-build.png`, git ignores it) shows its three commits with no mark and "No inspection yet" (read).
- A route change committed after a cleared commit lapses the inspection, and "Lapsed it" names that commit. #393's frame states it (`agentory/threads/1795925893-a-work-items-route-changes-from-the-view/frame/design.md:24`): `routing.md` is not among `CLOSING_RECORDS`, so a commit of it after a cleared inspection leaves the inspection owed again. `lapsedByOf` excludes exactly `CLOSING_RECORDS` (`inspection-sheet-records.ts:101-105`, `chain.ts:117`). So the mark adds no rule of its own.
- The marks read paths, not `isRecordSubject`. This holds by the same `firstCommitOutside` call (read).
- The daemon's close waits for the marks' read. `readBranch` reads the marks in the same `Promise.all` as the inspection (`daemon.ts:6528`). `close` waits for `readingCommits` and every `branchReads` (`daemon.ts:1183`). That holds what `frame/plan.md:61` expected of #410's close (read).

The merge record also claims that a change to "Review only" or "Direct, no records" draws `untaken` "with the new route's words" (`trail/phases/phase-3.md:62`). The code does that only where `reviewed` is unset. `daemon.ts:3790` sends `reviewed` from the head's reading whatever change waits, and `view.ts:732` gives `reviewedLine` before the route's words. So a reviewed work item changed to "Direct, no records" says "Reviewed: the route takes no inspection" until the change's commit lands. That follows *Scope* item 1. The sentence stands in the phase's trail, which states that moment and not the present, so the round opens no finding on it.

What matched: the fix of the commit row. `index.html:215` gives the subject `1fr`, `:221` gives it `min-width: 12ch`, and `:223` has the tail wrap with no `min-width: 0`. The view's grid at `:518` gives the subject `1fr`. This is what `docs/design.md:461` and its Korean twin, `changelog.md` and the folded *Scope* item 11 say: the subject keeps about a dozen characters, and the marks and the lines wrap, each whole, in the preview and in the view. At `b0c01ba4` in the clone, `test/approval-line.test.ts` passed 10 of 10 after `pnpm run build` (executed). `test/themes.test.ts` passed 17 of 17, and `node scripts/documents-check.mjs` passed (executed).

What matched: the open row of `gaps.md` on the lines the two mutants of `index.html` failed on. Each mutant was run in the clone after `pnpm run build` (executed, *Probes*). Each failed only the new case, and 9 cases passed.

- Without `min-width: 12ch` the failing lines are "preview, night-watch dark: d9eb31b's subject is 0 wide, its first word 36" and the same line for each of the other five themes and appearances.
- Without `flex-wrap: wrap` they are "preview, night-watch dark: f24fcee: age past the row" and the same line for each of the other five.

This answers the rows of `gaps.md` at `:25` and `:26`, which name this round. Closing them is the implementer's.

So the new case is the one that fails, on the lines of the guard each mutant removes. Neither mutant made the view's half of the case fail. The facts column is 488 px wide (`index.html:49`), so the view's rows never run short of room in this scene. The case reads the view's row but pins none of the fix's guards there. A third mutant, without `white-space: nowrap` on `.commit-mark` (`index.html:226`, phase 2's guard, which this range did not change), left the file green at 10 of 10. The words "each mark whole" in the case's title (`test/approval-line.test.ts:439`) are held by the overlap reading where a mark would run over another part, not by a reading of a mark's lines. The case states a frame fact, no overlap within the row, and pins what the diff changed. So that gap opens no finding. The new case covers a part of the page that no case of its group read before: the commit row's layout under its marks. The section's own layout case (`:218`) reads the approval line.

What matched: the committed shots, opened and read against `docs/design.md` rows *The inspection's place* (`:473`) and *A row of a list of records* (`:461`). The shots opened were `commits` in Night watch dark, Register light and Desk dark; `lapsed` in Night watch light; `direct` in Register dark; `judged-direct` in Desk light; `reviewed` in Night watch dark; and `inbox` in Night watch light.

- In `commits` the row of `252be21` reads "chore: record …" beside "Gate passed", the parted place and "Cleared", and the marks wrap in their column. "Lapsed it" on `199e478` stands in the strong ink at the heavier weight. Nothing is red but the inspection's places, and no part stands over another. In Night watch "less than a minute" wraps to two lines in the age's column, which the row's text allows.
- In `lapsed`, "Lapsed by 199e478 add avatars.ts" on the sheet names the commit the facts column marks "Lapsed it". That is what `changelog.md` says.
- `direct`, `reviewed` and `judged-direct` show the route's words at the foot's head with no drawing. No sentence of the inspection stands under the head. The note stands there, as `docs/design.md:473` now gives it after `52100337`.
- In `inbox` the line of "Trim the log's timestamps" keeps the place's room with nothing drawn in it.

What matched: the frame folds `6fe97573` and `b0c01ba4`. *Scope* item 6, scenario 1, the row "Keep the foot's sentence under the head" and *Scope* item 11 now say what HEAD draws, and the row of 2026-11-30 in *Judgments of the run* (`frame/plan.md:77`) gives the grounds. `git grep` for "nothing under", "nothing stands under", "with nothing" and "Nothing then stands" at `b0c01ba4`, over the work item, `docs`, `apps/desktop/src` and `apps/desktop/test`, finds no sentence that keeps the old wording (executed). It finds it only in `trail/phases/phase-3.md:65`, which tells of the correction. `changelog.md` and `pr.md` hold against HEAD, and each quote of `pr.md` stands in the frame as quoted (read).

## Not judged

| What | Location | Who answers |
|---|---|---|
| Contract rule 15's red for phase 1's and phase 2's built-app cases and phase 3's waits, the mutation over `shared.ts#commitTail` and phase 2's rules in `index.html`, and the built-app batch at phases 1 and 2. This round ran none of them | `gaps.md:8`, `:9`, `:12`, `:13`, `:14`, `:18` | the orchestrator, alone on the machine with the display on |
| The test files phase 2's and the merge's records do not name as run, and the built-app batch at the merge, which the fix pass's run at `6d63c322` covers for that pass's tree | `gaps.md:15`, `:28` | the orchestrator, at the broad gate |
| The whole suite, the repository's typecheck and the broad gate, `unverified` here (contract rule 2) | `gaps.md:10`, `:16`, `:21`, `:24`, `:27` | the orchestrator, at the broad gate |

## Probes

| Command | Result |
|---|---|
| `pnpm run build`, then `OWLERY_BACKGROUND=1 caffeinate -s -i node scripts/test-in-electron.mjs test/approval-line.test.ts` in `apps/desktop` of a clone at `b0c01ba4`, with `min-width: 12ch` removed from `.commit .subject` (`index.html:221`) | 1 failed, 9 passed, exit 1; the new case listed "preview, night-watch dark: d9eb31b's subject is 0 wide, its first word 36" and the same line in the other five |
| The same, with the fix restored and `flex-wrap: wrap` removed from `.commit .tail` (`index.html:223`) | 1 failed, 9 passed, exit 1; the new case listed "preview, night-watch dark: f24fcee: age past the row" and the same line in the other five |
| The same, with the fix restored and `white-space: nowrap` removed from `.commit-mark` (`index.html:226`) | 10 passed, exit 0 |
| The same on the clone at `b0c01ba4` unchanged | 10 passed, exit 0 |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/screenshots.test.ts` in `apps/desktop` of the clone, without `OWLERY_SCREENSHOTS` | 8 passed, 1 skipped, exit 0 |
| `node scripts/test-in-electron.mjs test/themes.test.ts` in `apps/desktop` of the clone, and `node scripts/documents-check.mjs` from its top | 17 passed, exit 0; "The documents' leg passed: 8 documents, each with its Korean twin.", exit 0 |
| Phase 1's keep command (`frame/plan.md:49`) from the top of the clone | exit 1, 27 lines of `diff`: 17 `<` lines and 3 `>` lines, each of a kind `frame/design.md` *Removes* keeps, none in `apps/desktop/src/renderer` or `apps/desktop/test/view.test.ts` |
