# Review round 1: 1798182941-the-pane-links-cases-wait-on-what-they-read

```aicd
target: 069c2c935 against origin/release/next
```

## Findings

### 1. A missed card whose cause is a key or a press of the mouse names no cause

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/pointer-notes.ts:4`, `apps/desktop/test/pointer-notes.ts:53`, `apps/desktop/test/pane-links.test.ts:508`
evidence: executed `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_notes.test.ts`, the rows "a key", "a press" and "a key with no link" of *Probes*; read `apps/desktop/src/renderer/links.ts`, `hideCard` and `initLinks`
```

Why it matters: the clause ships for one use, to name what took the card in the next failure of #1681. The app takes a card away, and stops one that only waits to show, at two acts: a key and a press of the mouse outside the card (`initLinks`, `keydown` and `mousedown`, both call `hideCard`). The notes watch neither. With a key pressed between the link and its card, the message ended "at 6 ms a move of the pointer to 340, 106, which the harness sent; at 7 ms a link came under the pointer", and the same with a press. On a row with no link, a key that reached the page left the message at "nothing else reached the page", which is false.

A reader of such a failure is sent the wrong way: Q1 of `frame/questions.md` reads a clause with no event as "the terminal's own lookup of links is read next". The opening comment of the module says that what can take a link or a card "each leaves another mark in the page", and lists neither act. H1 of `frame/design.md` *Data & interfaces* lists neither as well, so the build followed the frame here. H1's list, Q1's first option and the list in `changelog.md` owe the same two events.

Both lines below were tried in the clone: the messages then ended "at 10 ms a press of the key a" and "at 10 ms a press of the mouse", and the file's 21 cases passed with the one changed expectation.

```ts
// apps/desktop/test/pointer-notes.ts, in KEEP, after the "mouseout" line
  window.addEventListener("keydown", (event) => note("a press of the key " + event.key), true);
  window.addEventListener("mousedown", () => note("a press of the mouse"), true);

// apps/desktop/test/pointer-notes.ts, the opening comment, lines 6 to 8
// the page (issue #1681): a move, the pointer leaving, a press of a key or of
// the mouse, a change of a size, the page hidden, or output. The notes stand in
// the page and note each of them as it arrives there, and no code of the app
// knows of them.

// apps/desktop/test/pane-links.test.ts:508, whose Escape is now named
    expect(says).toMatch(/ ms the card showed; at \d+ ms a press of the key Escape; at \d+ ms the card went; at \d+ ms the page became visible, 2 times until \d+ ms; at \d+ ms a move of the pointer to \d+, \d+, which the case made in the page; /);

// A press of the mouse needs a case too. In "names a move the harness did not send…", a third part:
    await restBeforeTheCard(async () => {
      const at = await cell(9, 0);
      const press = { button: "left", clickCount: 1, x: Math.floor(at.x), y: Math.floor(at.y) };
      await pointerEvent({ type: "mouseDown", ...press });
      await pointerEvent({ type: "mouseUp", ...press });
      expect(await missedCard()).toMatch(/; at \d+ ms a link came under the pointer; at \d+ ms a press of the mouse$/);
    });
```

```aicd
verdict: fixed 7cb5dd9cb
answer: The notes watch `keydown` and `mousedown`, the two events at which the app hides a card or cancels one that waits (`initLinks`), and the module's opening names them. The class is every caller of `hideCard` and `cardLeaves` in `apps/desktop/src/renderer/links.ts`: the key and the press are now noted, a press of the card's own row is a press of the mouse, and the pointer's leaving of the link or of the card was noted already. The cases "names a press of a key, on a link and on a row with none" and "names a press of the mouse" stand in the new `apps/desktop/test/pointer-notes.test.ts`, since `apps/desktop/test/pane-links.test.ts` would pass 800 lines with them. Each was red with its listener taken out (`agentic mutate`, 3 mutants, 3 red, for this finding and the next). H1, Q1's first option and `changelog.md` name both events. The Verified by cell of phase 2 does not name the new file, which the same launcher runs: `node scripts/test-in-electron.mjs test/pointer-notes.test.ts`.
```

### 2. A move the harness did not send reads "which the harness sent" where it lands at the place the pointer last rested

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/pointer-notes.ts:96`, `apps/desktop/test/pointer-notes.ts:98`
evidence: executed `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_notes.test.ts`, the row "another's move" of *Probes*
```

Why it matters: `beginNotes` counts the last point sent before the notes began among the harness's moves since. The harness waits for the page's answer to each move, so that move has reached the page before the notes begin. A later move at that place is never the harness's own.

This is the step at which #1681 failed. At "the card of the address, again" the case moves the pointer onto the link in the page's own code, while the debugging port's pointer still rests on the row with no link. A move that arrives there takes the link and its card. The probe sent such a move from the main process, and the message said "at 7 ms a move of the pointer to 340, 316, which the harness sent; at 7 ms the link under the pointer went". The harness had sent nothing. The reader would take the one event that explains the miss for the harness's own step.

With the change below the same probe read "which the harness did not send", and the file's 21 cases passed, "the page saw no move of the pointer" among them.

```ts
// apps/desktop/test/pointer-notes.ts
/** Has the page begin its notes anew, as the harness begins to take the pointer off every link where `leaving`, and otherwise once it is off. The harness waits for the page's answer to each move, so every move it sent before has reached the page, and one that comes later to the place the pointer rests at is not the harness's. */
export async function beginNotes(app: Noted, leaving: boolean): Promise<void> {
  const begun = { leaving, sent: app.pointerSent.length, list: [] };

// apps/desktop/test/pane-links.test.ts, in "names a link that went and came again within one task of the page" or beside it
    await pointAway();
    const rest = await cell(9, EMPTY_ROW);
    await movesInOneTask([[9, 0]]);
    await pointerEvent({ type: "mouseMove", x: Math.floor(rest.x), y: Math.floor(rest.y) });
    await app.until(`!(${OVER_LINK})`, "no link under the pointer, at the move");
    expect(await missedCard()).toMatch(/, which the harness did not send; at \d+ ms the link under the pointer went$/);
```

`trail/phases/phase-2.md` states the old rule, "or at the last point before". No later step acts on that sentence.

```aicd
verdict: fixed 7cb5dd9cb
answer: The count starts after the last point sent, as proposed, so no point sent before the notes began is credited. The case "names a move of another to the place the harness's pointer rested at before" in `apps/desktop/test/pointer-notes.test.ts` brings the pointer onto the link through the harness and sends the move from the main process; it was red with the count as it stood. `trail/phases/phase-2.md` says "or at the last point before", which was its commit's rule; HEAD counts only the points sent since the notes began.
```

## Confirmations

What matched: whether the change does what the issues ask. For #879, the cause is named and treated, not waited out: the harness moved the pointer onto the card, which the app keeps for as long as the pointer is on it (`apps/desktop/src/renderer/links.ts`, the `mouseenter` listener), and `apps/desktop/test/terminal-pane.ts:220` now moves on to a cell outside the card's box. No bound grew. The ten hosted jobs are the first row of `gaps.md`. For #1681, `frame/design.md` *Scope* item 4 and `changelog.md` say that the cause is unknown and that the issue stays open.

What matched: whether what worked before still works, and whether a defect of the app can now hide. The file passed as it stands, 21 of 21. Five breaks of `apps/desktop/src/renderer/links.ts` each failed a case, whose message says what was missed (*Probes*). The pointer goes past the card once, so a card that stays after that fails the case.

What matched: whether the tests protect the change, and whether the notes change what they watch. The seams are the calls of the notes and the points kept in `apps/desktop/test/built-app.ts`, whose breaks phase 2 claims. The notes listen, observe attributes, and wrap the getter of a message's data, which returns the value unchanged. A hundred calls of `beginNotes` took 26 ms, so they cost a case nothing a person would see.

What matched: the two commands of `CLAUDE.md` *Review*. `node scripts/file-sizes-notice.mjs --grew origin/release/next` names no file. `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` prints one line, `gated`, for "asks for an editor at the first click on a file with the Command key…". The case stands: its condition is older than this work, since a Mac that holds no editor of the list has none to ask for, and the work changed its assertions' wrapper alone.

The cell past the card, the fall to the last row and the failure where the card covers both rows, which the frame left to the build, each have a case. The cell stays inside the terminal, so the terminal asks for the next row's links as before.

## Nits

| What differs | Location |
|---|---|
| The row names "the case … whose pointer leaves a link's card". #879's *Done when*, as retitled on 2026-12-15, asks that both cases pass ten hosted jobs in a row: "makes a path a pane printed a link only where…" and "shows a path's file in Finder…" | `agentory/threads/1798182941-the-pane-links-cases-wait-on-what-they-read/gaps.md` *Not verified* |
| The opening says the cases of both issues "ran out of time on GitHub's runner". #1681 was seen on the owner's Mac. In its place: "cases of `apps/desktop/test/pane-links.test.ts` ran out of time, those of #879 on GitHub's runner and that of #1681 on the owner's Mac" | `agentory/threads/1798182941-the-pane-links-cases-wait-on-what-they-read/changelog.md` *Changelog* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Ten hosted `app` jobs in a row | `gaps.md`, row 1 | the orchestrator |
| The full suite, the lint and the typecheck | `gaps.md`, row 2 | the orchestrator, by the broad run |
| The file slowed (`OWLERY_TEST_SLOW=1`), which phase 1 reports and this round did not run again | `trail/phases/phase-1.md` | the orchestrator, by the hosted runs |

## Probes

Each ran in the round's clone at the target, from `apps/desktop`. `test/test_tmp_notes.test.ts` is the round's own file: each case takes the pointer off the links, brings it to a cell, sends one event with the main process's `webContents.sendInputEvent`, and prints the message of a wait for the card of 1.5 s.

| Command | Result |
|---|---|
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_notes.test.ts`, "a key" and "a press" | the card did not come, and the message ended at "a link came under the pointer", with no word of the key or the press |
| the same, "a key with no link" | the message ended "nothing else reached the page" |
| the same, "another's move": a move made in the page onto the link, then a move of the main process to the harness's resting place | "a move of the pointer to 340, 316, which the harness sent; at 7 ms the link under the pointer went" |
| the same, 100 calls of `beginNotes` | 26 ms |
| the same file with `test/pane-links.test.ts`, on the two fixes above without their two new cases | 26 passed of 26, and the messages named the key, the press and the move the harness did not send |
| `agentic mutate apps/desktop/src/renderer/links.ts`, five breaks, over `test/pane-links.test.ts` with `--bail 1` | baseline 21 of 21; 5 red, 0 survived |
| break 1, the card never leaves (`cardLeaves` sets no timer) | "shows a card under a link the pointer rests on…": "no link under the pointer, and no card", with the link gone and no card gone |
| break 2, the card does not hear the pointer leave it | the first case of L1: the same words, with both of the harness's moves |
| break 3, no path is ever a link | "makes a path a pane printed a link…": "the window never showed the link of the pane's last line" |
| break 4, a path's link starts a cell late | the same case: `expected false to be true`, with the place of the pointer |
| break 5, the card never shows | "shows a card under a link the pointer rests on…": "the window never showed the card of the address", after "a link came under the pointer" |
