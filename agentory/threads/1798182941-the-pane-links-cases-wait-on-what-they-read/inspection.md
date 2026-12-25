# Inspection: 1798182941-the-pane-links-cases-wait-on-what-they-read

Each command ran in `apps/desktop` of a clone at `04140ef10`, with `OWLERY_BACKGROUND=1`, unless its row says otherwise. `<run>` is `node scripts/test-in-electron.mjs`.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The harness as it stood hangs where the card covers the row with no link | `trail/phases/phase-1.md` *What this phase found* | `<run> test/pane-links.test.ts -t "scenario L1"`, with `test/terminal-pane.ts` of the base and only `EMPTY_ROW` exported in it | holds: 3 of 3 failed after 30 s with "the window never showed no link under the pointer, and no card" |
| That place under the card is what produces #879's failure, with the app's own card at its own size | `changelog.md`, first bullet | `<run> test/pane-links.test.ts -t "makes a path a pane printed"`, at the base and at HEAD, each with a rest of 1.5 s on the link put before the harness's move away | holds: the base failed with the message of the hosted failures, and HEAD passed |
| The file passes slowed | `frame/plan.md`, phase 1 | `OWLERY_TEST_SLOW=1 <run> test/pane-links.test.ts test/pointer-notes.test.ts` | holds: 24 of 24 passed |
| N1 to N3 go red with the note each names taken out | `trail/phases/phase-2.md` *Mutation claims* | `agentic mutate apps/desktop/test/pointer-notes.ts` over `-t "scenario N" --bail 1`: the pane's size, the pointer's leaving, the words "nothing else reached the page" | holds: 3 mutants, 3 red, each at the assertion of its own case |
| round-1#1: a press of a key and one of the mouse are named, each red with its listener out | `trail/rounds/round-1.md`, finding 1 | `agentic mutate apps/desktop/test/pointer-notes.ts` over `<run> test/pointer-notes.test.ts --bail 1`, the `keydown` and the `mousedown` listener each taken out | holds: both red, each in the case that names it. Every caller of `hideCard` and `cardLeaves` in `src/renderer/` is a key, a press, the pointer's leaving or the timer of that leaving |
| round-1#2: a move of another at the place the pointer rested before is not the harness's | `trail/rounds/round-1.md`, finding 2 | the same, the count set back by one point as before the fix | holds: red in "names a move of another to the place the harness's pointer rested at before" |
| The first judged clause of a small change, for `7cb5dd9cb` and `19703ab94` | `trail/rounds/round-1.md` | the two rows above | holds: a case fails with each change taken out. The new cases wait for the link under the pointer before they act |
| The second judged clause, for the same commits | `trail/rounds/round-1.md` | `git show 7cb5dd9cb 19703ab94` | holds: the clause is a failure's words, which no program reads |
| The hosted job `app` passed the two cases of #879 in the four attempts a runner took | `gaps.md` *Not verified*, row 1 | `gh api` for the logs and the `case-times-app-*` records of run 51762969430 | holds: `pane-links.test.ts` passed 21 of 21 in each, both cases among them, in 1.9 s to 2.3 s and 4.3 s to 5.0 s. The last of the four failed `update-app.test.ts` at its teardown, with `ENOTEMPTY` |

The files had passed 24 of 24 at full speed first, and the clone's `git status --porcelain` listed nothing after the runs. `trail/gate.md` names a passed run at `04140ef10` and no file that failed in one run of two.

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| #879, as its comment of 2026-12-15 has it: what keeps the window from reading the pointer's leaving is named | `apps/desktop/test/terminal-pane.ts#pointAway`; `apps/desktop/src/renderer/links.ts#initLinks` | holds: the pointer came to rest on the card, which the app keeps for as long as it does. The harness goes on past the card once, and no bound grew |
| #879: both cases pass ten hosted `app` jobs in a row | run 51762969430 | not met, and not claimed: `gaps.md` and `frame/plan.md` leave #879 open. The work takes a part of #879 |
| #1681: a run names what keeps the card from showing, and a change of what produces it lands | `apps/desktop/test/pointer-notes.ts` | not met, and not claimed: `changelog.md` says that the issue stays open and its cause is unknown. The work gives the next failure a list of what reached the page |
| Nothing in the app changes | `git diff --stat` against the base | holds: outside the records, files of `apps/desktop/test/` alone |

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `frame/plan.md` *Judgments of the run*, last row, "four hosted runs in a row of the ten", and `gaps.md`, row 1, "counts on" | `docs/roadmap.md` *Releases and the tracker*: a job that fails another case breaks the count, which starts again from the next job. The last of the four jobs failed in `update-app.test.ts`, so by that rule the count after the merge starts from none and not from four |
| `frame/plan.md`, the same row, "three of seven attempts", and `gaps.md`, row 1, "three attempts no runner" | The run's first attempt lost its job `app` to the same want of a runner, so four such jobs were cancelled and four ran. The job counted as attempt 4 ran in attempt 2 and was carried on |
| `gaps.md`, row 1 | The four jobs ran at `069c2c935`, before the fixes of round 1, so `pointer-notes.test.ts` has not run on a hosted runner |
| `trail/phases/phase-2.md`, "or at the last point before" | HEAD credits the harness only with the points sent since the notes began, as the answer to round-1#2 says |

```aicd
target: 04140ef10330175a672f96964895749453c9301b against d6e569f4fc72f48e5960b3b6094066839ff7eecd
confirms: round-1#1
confirms: round-1#2
Verdict: cleared
```
