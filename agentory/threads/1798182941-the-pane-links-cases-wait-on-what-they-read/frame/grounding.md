# Grounding: the pane-links cases take the pointer off a link's card, and a missed card says what reached the page

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `docs/roadmap.md` *Releases and the tracker*, "A case that fails under load or on the hosted runner and passes alone gets an issue that finds its cause" | the load is written nowhere as a cause; #1681 stays open; #879's count of ten jobs goes on from the merge where the draft's run did not reach it |
| `docs/testing.md` *`check` on GitHub*, "A case that fails on GitHub's runner and passes on the owner's Mac is read on the runner before the inspection" | the draft pull request into `main` of phase 1, its bound, and the end of #1681's part: the work delivers the reads that name what they read |
| `docs/testing.md` *Waits*, on a limit that stops a hang and stands while the measured runs are shorter | the bound of 30 s stays |
| `docs/testing.md` *The runs of a work item*, on the slowed run of a changed case file | phase 1 and phase 2 run the file slowed once |

## Facts

The probes ran on 2026-12-25 in a clone of `4a369364f` under the scratch directory, through the suite's launcher, with notes added to the app's link code in that clone. Other sessions ran their suites on the machine meanwhile, at 1-minute loads of 88 to 206.

**What produces #879**

- F1. The card stays while the pointer is on it: coming onto the card stops the timer that would take it away (`apps/desktop/src/renderer/links.ts`). The harness takes the pointer to column 10 of the sixteenth row and waits for the card to go (`apps/desktop/test/terminal-pane.ts`).
- F2. `executed`, a probe of the pane those two cases open, in a window of 92 columns by 54 rows, whose rows are 14 px high. With the card up, the card of the pane's last line covered the rows from the ninth into the eighteenth, and the card of the wrapped path's second row covered those from the seventh into the sixteenth. For both, the harness's move brought the pointer onto the card, and the card still stood after 5 s. For the four links whose card ends above the sixteenth row, the card was gone about 200 ms after the move.
- F3. `executed`, `gh run view <run> --attempt <n> --log-failed` for the runs 48066899725, 48282618876, 49003149173, 49518827928 and 51490650206. The first case failed at the first move away from the pane's last line in four of them, and at the first move away from the wrapped path's second row in the fifth: the two links of F2. The next case then failed at its first move, which goes to the place where the pointer already lay on the card. The case after it passed, since it begins with a press outside the card, and such a press takes the card away.
- The two links differ from a run that passes in one thing. The card shows 300 ms after the pointer came onto the link. A run whose harness moves on sooner never meets it. A slower step meets it, and then no wait is long enough. So the runner's speed decides how often the fault shows, and the place of the move produces it.

**Whether the app is at fault**

- F4. It is not, for #879. A person who moves from a link down over its card is on the card, and it stays so that a row can be pressed. It goes once the pointer leaves it.

**#1681**

- F5. It has another cause than #879. The card its case waits for, of the address on the first row, ends in the eighth row (F2's probe), and the case's wait for the pointer's leaving had passed before the failing step.
- F6. `executed`: 390 rounds of the steps that failed, in three probes, missed no card, and neither did three runs of the whole file. One probe opened and closed windows of a second process over the app's window meanwhile, and no move the case had not sent reached the page. The person's pointer lay still over the window during it, so what a moving one does is `unverified`, and a person answers it.
- F7. `executed`: two acts took the link and the card from a resting pointer, and neither came back in 3 s. One is a change of the pane's size. The other is the window hidden and shown again: the pointer left the page, and a move then arrived at the place of the system's own pointer, though the window lets the system's pointer through.
- F8. Each failure kept for the case names another of its steps: `a link under the pointer`, `the card of the address`, and `the card of the address, again` (three records of `owlery-run-failures` in the clone's shared git folder, of 2026-12-18 and 2026-12-20), and the card gone at a read (#879, 2026-12-18). All were batches of built-app files on the owner's Mac. So what takes the card comes at no fixed step.
- F9. The terminal looks a row's links up when the pointer comes to another cell, and not while it rests. A row drawn again under a resting pointer can so lose its link. A pointer that goes from the terminal to the card and back to the very same cell finds no link either, by a reading of the terminal's own code. Neither was seen in a failing run.

**Structural assumptions of the plan**

- The harness's helper that takes the pointer off is the one place the cases leave a link by, in `apps/desktop/test/terminal-pane.ts`.
- The window receives a pane's output over a socket its page opens (`apps/desktop/src/renderer/renderer.ts`), and the cases of `apps/desktop/test/pane-links.test.ts` load the page again before the first of them. So the suite can note what the socket brings with no change of the app. `unverified`: the build of phase 2 shows it.
- That a pointer which goes on from the card to a place past it makes the card leave is read in `apps/desktop/src/renderer/links.ts`. `unverified` by a run: L1's case shows it.
- `scripts/file-sizes.mjs` holds a test file to 1000 lines, with a guide of 800. `apps/desktop/test/pane-links.test.ts` holds 605 and `apps/desktop/test/terminal-pane.ts` 419.

## Alternatives dropped

| Approach | Failure scenario | Why dropped |
|---|---|---|
| Wait longer for the pointer's leaving, or try the move again to the same place | each failure costs more, and the pointer still lies on the card | it answers the symptom; F2 shows that the state never comes |
| Move the row with no link to another fixed row | a longer path, a file's third row of the card or a smaller tile covers the new row | the height of a card turns on the machine's own paths, so a fixed row holds until it does not |
| Take the pointer out of the terminal | the terminal keeps the last cell it saw, and finds no link when the pointer comes back to it (F9) | the next approach to the same cell would miss its link |
| Press a key or the mouse to take the card away | the pane's process receives the key, and the cases read what it received | it changes what the cases read, and is no way a pointer leaves |
| Have the card leave in the app although the pointer is on it | a person can press no row of a card | the app is right (F4) |
| Look a link up again in the app when the pane's size changes under a resting pointer | a change lands for a cause no failing run showed | F7 shows that it can happen, and nothing shows that it did in #1681 |
| Close #1681 with the clause | the case fails again and no issue holds it | its *Done when* asks for a named cause |
| Put the notes into the harness's own file | the file answers for moving the pointer and for what the page saw | a subject of its own takes a module of its own |
