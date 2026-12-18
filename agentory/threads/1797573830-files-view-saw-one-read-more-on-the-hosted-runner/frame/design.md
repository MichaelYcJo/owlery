# Design: files-view's case that the Files tab asks nothing until its tab is in front saw one read more than it expects on the hosted runner (#1451)

## Grounding

The tree as read at `d0c815568`.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/testing.md` *Waits*, the paragraph opening **A case that reads the daemon's record, its store or git after an act it sent reads them once the daemon's sign that it answered the act has come** | The case's commit is an act the daemon takes up in its own time (G4). The rule asks the case to read the window once the lists carry the state that act set. *Scope* item 1 stands on it, and so does the `chosen` row of `plan.md` *Alternatives considered*. |
| `docs/testing.md` *Waits*, the paragraph opening **Every wait of a test file or a helper goes through `apps/desktop/test/waits.ts`** | The wait of *Scope* item 1 is a wait for a state and takes the module's bound for a state. It spans the daemon's own interval (G4), so the work sets no number of its own. |
| `docs/product.md` *Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call*, item 1 | A started place of the approval line is a button that puts the inspection sheet in front. The sheet's tab that appears once the crafter's place starts is the product as the document states it (G3), so the work changes the case and leaves the view as it stands (*Scope*, out item 1). |
| `docs/testing.md` *The runs of a work item* | It gives the commands of the phase's *Verified by* cell: one built-app file run alone, and the other files the listing names. |
| `docs/testing.md` *`check` on GitHub* | The hosted `app` job runs only on a pull request into `main`. So the hosted run of the changed case is the release's pull request into `main`, after this work merges (`plan.md` *Phases*, phase 1's *Verified by* cell). |

**G1. What the hosted run printed** (executed). `gh run view 49993872125 --job 154103905200 --log` reads the `app` job of the run on pull request #1423, a draft into `main` that probed #1416 on the hosted runner and was closed unmerged (`gh pr view 1423`, executed). The job failed the first case of `apps/desktop/test/files-view.test.ts` at line 182 with `expected [ false, false, true, false ] to deeply equal [ false, true, false ]`. That line reads, for every tab of the view's strip, whether it is the active one. It counts no read of the Files tab. So the issue's reading, one read more, is not what the line holds: the strip held one tab more. `git log -- apps/desktop/test/files-view.test.ts` (executed) names #1217 as the file's last change before `d0c815568`, so the line is the same at the tree read.

**G2. Which tab the fourth one is** (read). The strip is `#place-tabs` and then `#tabs` (`apps/desktop/src/renderer/index.html`). `apps/desktop/src/renderer/work-item-view.ts` fills `#place-tabs` with the sheet's tab, labelled "Inspection sheet" (`apps/desktop/src/renderer/view/inspection.ts`), only where the work item has a sheet, and then with Changes and Files. `#tabs` holds the panes' tabs after them. Four tabs with the third active after the press of Files can only be the sheet's tab, Changes, Files and Shell. Line 176, which passed in the same run, had read three labels. So the sheet's tab appeared between line 176 and line 182.

**G3. What puts the sheet's tab in the strip** (read). In `apps/desktop/src/renderer/view/inspection.ts` the view holds the sheet's tab where a place of the approval line has started. In `apps/desktop/src/renderer/view/approval-line.ts` the crafter's place starts where the branch holds a commit after its base that is not the records' alone. The setup of the case commits `feat: change the committed file` on the shown work item's branch. So once the daemon has read that commit, the shown work item's view holds the sheet's tab, as `docs/product.md` item 1 states (policy table). This is no defect of the view.

**G4. When the daemon reads the case's commit** (read). `apps/desktop/src/daemon/daemon-reads.ts` reads the branch of every open work item on a timer, 3000 ms after its last read, while a client is connected. No caller under `apps/desktop/src` sets another interval (`git grep -n commitPollMs -- apps/desktop/src`, executed), so the built app reads every 3000 ms. No act of the case asks for that read. Its result reaches the window at a time the case does not order: up to one interval after the commit, and then the read's own time.

**G5. The probe** (executed). The first case of the file, copied as `test_tmp_1451_files_view.test.ts` into a scratch clone of `d0c815568`, logged the strip's labels at its lines 176 and 182 and 7 s later. It also logged, from the setup's second client, each inbox entry of the shown work item with its time since the setup's commit. It ran once, alone, on 2026-12-18, with `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_1451_files_view.test.ts` in `apps/desktop`, and the case passed:

- at 119 ms after the commit, at line 176: `["Changes","Files","Shell"]`;
- at 293 ms, at line 182: `["Changes","Files","Shell"]`;
- the inbox carried `newCommits` 0 until 2657 ms, then `newCommits` 1 and `buildCommits` 1;
- at 7295 ms: `["Inspection sheet","Changes","Files","Shell"]`.

**G6. What produces the symptom** (read, from G1 to G5). The case reads the strip twice with no order against the daemon's timed read of the case's own commit. Where that read reaches the window between line 176 and line 182, the strip grows the sheet's tab and line 182 fails, as on the hosted runner. Where it reaches the window before line 176, line 176 fails. What in the case reads the machine's speed is the span from the setup's commit to line 182: 293 ms of a 3000 ms interval in G5, and longer on a slower runner, so the read lands inside it more often. The producer stands in the repository: the case's order and the daemon's timer. The timer and the tab are the product as the documents state it (G3, G4). The issue's second *Done when* item asks the case to count what its own act makes, so the work changes the case's order.

**G7. The same read moves the Files tab's key** (read). `apps/desktop/src/renderer/view/diff.ts#changesKey` is built from the head commit and the changes the lists carry, and from the panes' states. `apps/desktop/src/renderer/files-view.ts` reads its open folders and its file again where that key moved. Until the daemon's first read of the setup's commit, the shown work item carries no commit. So the same unordered read, reaching the window while the Files tab is in front in any case of the file, sends a read of the folders and the file that the case did not make. Whether the extra reads #1219 collects come from this read is not shown by any run: #1219 holds that question (*Scope*, out item 2).

**G8. The other cases that read the whole strip or count the Files tab's reads** (executed, a sample by the spelling searched). `git grep -n -F 'querySelectorAll("#place-tabs .tab' d0c815568 -- apps/desktop/test` prints lines of four files: `apps/desktop/test/files-view.test.ts` and the three below. `git grep -l -e '"readFolder"' -e '"readWorktreeFile"' d0c815568 -- apps/desktop/test` prints `apps/desktop/test/files-view.test.ts` and two files of the daemon's layer, `apps/desktop/test/daemon-diffs.test.ts` and `apps/desktop/test/daemon-hand-save.test.ts`, which send those requests to the daemon themselves and read no window. `apps/desktop/test/diff-view.test.ts` waits until the work item's line shows the inspection the daemon read at the branch's head before it opens the view (read). `apps/desktop/test/inspection-sheet-view.test.ts` waits for the inspections' marks in the list before it opens a view (read). `apps/desktop/test/pane-tabs.test.ts` reads the place tabs' boxes and not their number (read). So `apps/desktop/test/files-view.test.ts` is the reader among them that orders nothing against the daemon's read. A case that reads another part of the window the daemon's timed read changes is outside what these spellings find.

**G9. What the checks of the tree hold the phase's commit to** (executed). `wc -l apps/desktop/test/files-view.test.ts` prints 394, against the guide of 800 lines and the limit of 1000 in `scripts/file-sizes.mjs`. `node apps/desktop/scripts/tests-reading.mjs apps/desktop/test/files-view.test.ts` prints `apps/desktop/test/citations.test.ts`, `apps/desktop/test/file-sizes.test.ts` and the file itself. The `test:app` and `screenshots` entries of `Check inputs` in `agentory/config.json` select no path under `apps/desktop/test/files-view.test.ts` (read), so the work owes no batch of the built-app files and no screenshot run.

## Scope

In:

1. `apps/desktop/test/files-view.test.ts`, its setup: after its commit on the shown work item's branch, and before the first case reads the window, the setup waits until the window shows the daemon's read of that commit. The wait reads a state the window draws from the daemon's lists, never a time (`plan.md` *Alternatives considered*). From then on no case of the file reads the strip, or counts the Files tab's reads, across that first read (S1, S2).
2. The same file, its first case: its two reads of the strip hold the strip as it stands once that read is drawn (S1).
3. The same file's opening comment, which describes the setup, says the setup waits for that read.

Out:

1. The daemon's timer and the sheet's tab for a commit alone. The documents state both (G3, G4), and the issue asks for no change of the product. A read at once on a commit is named under *What the daemon could do beyond the issue*.
2. #1219's extra reads in the file's other cases. G7 gives a reading that the wait of *Scope* item 1 may also answer, and no run shows it. This work does not close #1219, and the comment the frame drafts for it says what to read once this work merges.
3. Other built-app files. G8 shows the other readers of the whole strip already wait for the daemon's read.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1. The strip, whatever the time of the daemon's read | Given the setup's commit on the shown work item's branch, when the setup has opened the view, after it wraps the page's sending, and the first case presses Files, then the strip reads "Inspection sheet", "Changes", "Files", "Shell" at both reads, and Files is the one active tab after the press. A slower or a faster machine gives the same strip, since the case reads it only after the daemon's read is drawn. | The first case of `apps/desktop/test/files-view.test.ts`, run alone. Shown red by removing the setup's wait with `agentic mutate`: the case then reads the strip before the daemon's read reaches the window, three tabs in G5's timing, and fails at its first read of the strip. |
| S2. The Files tab asks only what the case pressed | Given the wait of S1, when each case of the file presses in the Files tab, then the page sends the reads that case counts and no read the daemon's first read of the setup's commit would start. | The file's existing counts of `readFolder` and `readWorktreeFile`, run alone with the file. |
| S3. The daemon's read never comes | Given a daemon that never reads the setup's commit, when the setup waits, then the wait runs out at the bound of `apps/desktop/test/waits.ts` and names the state it waited for, before any case runs. | The module's own cases in `apps/desktop/test/waits.test.ts` hold how a wait runs out; the work adds no case for it. |
| S4. The hosted runner | Given the release's pull request into `main`, when its `app` job runs the file on the hosted runner, then the first case passes at its strip reads. | The orchestrator reads the `app` job of that pull request, after this work merges into the release branch (`plan.md` *Phases*, phase 1). |

## User flow

The work changes no flow a user follows: it changes one test file.

## Data & interfaces

The work has no handover: one phase changes one test file that no other phase, program or person reads.

## Rule changes

- nothing
  why: `docs/testing.md` *Waits* already asks a case to read the window once the daemon's lists carry the state its act set. The work brings the case to that rule and changes no rule.

## Removes

- nothing
  why: The first case's two reads of the strip are rewritten in place and hold one tab more. No case, assertion, unit or rule leaves the tree.

## What the daemon could do beyond the issue

The daemon reads every work item's branch and every check result on the machine, so it knows more than this case shows.

- **Beyond the scope: read a branch at once when its worktree makes a commit.** The daemon finds a person's commit only at its next timed read (G4), so the view shows the commit, the crafter's place and the sheet's tab up to one interval late. A watch of the worktree's branch refs would show them at once. It changes the product, and the case would still owe the wait of *Scope* item 1, since a watch also answers at a time the case does not order. Drafted as a follow-up.
- **Beyond the scope: gather one case's failures on the hosted runner across pull requests.** The daemon reads each pull request's check results. It could name a case that failed on several pull requests whose change did not reach it, with each run, as #1219's comments did by hand for five runs of this file. Drafted as a follow-up.
- No part is inside the scope and cheap: the issue asks for one case's order, and *Scope* takes it whole.

Framed 2026-12-18 by framer, before the build.
