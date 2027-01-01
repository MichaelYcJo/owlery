# Review round 27: 1798642573-the-window-draws-the-path-of-each-work-item

```aicd
target: 0f34bdd2db622edd88a7a12c1b257b6d086fa2b4, fixes e775b4d138c346e3529e559da72fb5ee9c9dfe17..0f34bdd2db622edd88a7a12c1b257b6d086fa2b4
```

The round answers the two findings of round 26, which `a9f1c607a` fixes, and reads that commit whole with the two record commits around it. Both closes hold and no finding is open. No sentence the window, a test or a policy document holds still calls the milestone a release that Owlery did not open; four in the work item's own records do, and they are nits.

## Findings

None.

## Confirmations

```aicd
confirms: round-26#1
```
What holds: `test/board.test.ts` holds the case as round 26 wrote it, and at the target the file's 21 cases pass. With `leaveRemoved()` taken out of `showBoard` the case fails at its own wait, "no lane of the repository that was removed". Before the fix the same break failed no case.

```aicd
confirms: round-26#2
```
What holds: the lane says "Owlery opened no release for this milestone, so it has no settle, pull request or tag to show." That is true of a release opened elsewhere and of a goal alike. The comment above `releaseLane`, the two tests with their titles, `docs/product.md`, its Korean edition, the Korean edition of `docs/design.md`, the changelog and `user-flow.md` with its arrow say the same. The two editions of each document agree.

**Round 26's record as it was committed.** What matched: the new paragraph on the numbers says what the one it replaced meant, and the row on the order of the records was answered by the new numbers, so nothing is lost with it. The `confirms: round-24#1` line of round 25 stands over a target that did not hold that fix, and the sentence under it says so rightly, that round 26 read the close. The rest of round 25 is what round 23 was, but for its number.

What matched: H7 of `frame/design.md` names the repositories the sidebar shows, as the board does.

The line of `case-candidates.mjs --new origin/release/next`, `unreached export apps/desktop/test/screenshots.ts:13 VIEWS`, stands: the list was exported before, and the phase added a member.

Cases that drive another program:

- `apps/desktop/test/board.test.ts` "lets go of the milestone of a repository removed while another screen is in front": the press on the sidebar's item stands on the lists without the repository, which `handLists` has handed to the page before it returns; the read of the menu stands on the board drawn without a lane, shown reached by the `until`.
- none in `apps/desktop/test/view-board.test.ts`: calls in the case's own process.

The fixes made no file past the guide of 800 lines longer, so round 26's `One subject:` lines stand for the files they name.

## Nits

| What differs | Location |
|---|---|
| Four sentences still have the last lane say that Owlery did not open the release. The lane says that Owlery opened no release for the milestone. The question Q2 and its two answers are unchanged by it | `frame/design.md:141`, `frame/questions.md:14`, `frame/plan.md:89`, `trail/phases/phase-6.md:70` |
| Carried from round 26: two sentences state the board before its fixes | `trail/phases/phase-6.md:30`, `trail/phases/phase-6.md:99` |

Row 9 of `gaps.md` quotes the old sentence too, as what the look at its commit read, and stays.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite of `apps/desktop` and the type check on the merged tree | `gaps.md` row 8 | the broad run |
| The shots of the view `board` in each theme, taken again with the new sentence | `gaps.md` row 10 | the orchestrator |
| The pull request's body, which the records check did not read, since it was given none | `pr.md` | the orchestrator, by the same command with `--body` |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs --reporter=verbose test/board.test.ts` at the target | exit 0, 21 passed |
| The same with `leaveRemoved()` taken out of `showBoard` | 5 failed, 16 passed: the new case at its own wait, and the four after it, which start from the page it left |
| A search of the window's code, its tests, the measurements, both editions of the documents and the work item's records for the old sentence and its like | the four places under *Nits*, and the dated row 9 of `gaps.md` |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | one line, judged above |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | the five files round 26 judged, at the same lengths |
| `node scripts/records-check.mjs origin/release/next` at the target, before this record | exit 1: the two closes this record confirms, the gate run, the lapsed inspection with its `confirms: round-24#1` line, and row 10 of `gaps.md` |
