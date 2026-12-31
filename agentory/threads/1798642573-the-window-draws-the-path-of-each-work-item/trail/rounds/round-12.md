# Review round 12: 1798642573-the-window-draws-the-path-of-each-work-item

```aicd
target: a4004f530d3460149b3482f5144eeb7d6d92f9a3, fixes a733aa332..a4004f530
```

The round reads the fix pass of round 11. Its three findings are closed, and nothing is open.

## Findings

None.

## Confirmations

```aicd
confirms: round-11#1
```
What holds: the column stays where it stood over any number of openings. What was measured is under *Probes*. The departure from the round's fix is right: a kept path that grows with the opening's answer also took the column down, and `part.hidden` lets that through.

```aicd
confirms: round-11#2
```
What holds: the next opening shows the decision whole, with the strip standing. The case "comes in above a heavy decision" holds it.

```aicd
confirms: round-11#3
```
What holds: both editions of `docs/design` and `trail/phases/phase-2.md` say what a column too short to scroll does, and they say one thing. The rest of the new sentences hold against the code.

**The strip's word that an opening waits**, read as new code. What matched, for each order of the answers in `path-strip.ts`:

- The answer of a work item the person has left comes first: the opening waits on, since the strip asks for its own path at that moment.
- The answer left over is another's, and the work item's own path is the newest already: the opening ends there, and the next answer is a later one.
- The branch moved while the read was under way: the strip asks again, and that answer is still the opening's.
- The read fails: the opening ends with the refusal. One that is never answered leaves the opening waiting, which holds less and moves nothing.
- A view that was left draws no work item, so coming back is an opening again. Only the list in front draws a preview, so no hidden list takes the pointer's move away.

**A decision scrolls by itself once.** The first time a view with an unread heavy decision opens, the decision is brought into sight, and once more where the strip pushes it out. The column keeps that place for the next work item, as it did before this work. Opening it again goes to the place the person left.

The lines of `case-candidates.mjs --new origin/release/next` and the files of `file-sizes-notice.mjs --grew origin/release/next` are those of round 11, and stand for the same reasons.

One subject: what an opening waits for is told by `path-strip.ts`, and what is held then by `column-place.ts`.

Cases that drive another program: `apps/desktop/test/path-strip.test.ts`:

- "leaves the column where it stood": each opening stands on its title and on the answer kept back, shown reached by its `until` and `answerKept`; each read of the column on the refusal or the third review, shown reached by the `until` for it and two frames; the kept path that grows on the lists that name the new head, shown reached by `moveShort`
- "comes in above a heavy decision": the reads stand on the refusal, the strip's nodes and the view with its decision, each shown reached by its `until` and two frames, and the kept answers by `keptBack(1)`
- "comes in late with": each place on the answer kept back, shown reached by `answerKept`, and on the refusal, shown reached by the `until` for `.path-instead` and two frames
- "grows with": the press of the second view on the first one's kept answer, shown reached by `answerKept`; the growth on no read under way, shown reached by `quiet`; each growth on the last of its reviews, shown reached by its `until` and two frames
- "stands in a list's preview": the keys on no read under way, shown reached by `quiet`

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite at the target | `apps/desktop` | the broad run |
| The drawing at the target | `screenshots/` | the orchestrator's screenshot run |

## Probes

Each probe was a case of its own in `path-strip.test.ts` in the round's clone, in the built app.

| What a person does | Where the column stood |
|---|---|
| opens seven work items 25 ms apart, the daemon answering as it does | at 39 px, the place that brought the one heavy decision into sight, with the last one's path drawn |
| goes back to five with their paths kept | where it stood; the heavy decision, pushed out by its strip, was brought back once, by the strip's 80 px |
| opens five while an answer never comes, and then all of them come | where it stood, before and after |
| scrolls before the first answer, with the keys, with the wheel under a pointer that lay there, and with one that moved | where the scroll ended, 140, 160 and 160 px, the same after the answer; what follows the strip went down once, by its height |
| turns the wheel with the pointer on the sidebar | unmoved |
| scrolls away from a heavy decision before the answer | where the person scrolled to, at 0 and at 400 px |
| goes through the inbox with J and K, fast and slowly, and opens a view with Return | the previews never went down; the view opened where the column stood |

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/path-strip.test.ts` | 18 passed |
| `tsc --noEmit` in `apps/desktop`, `node scripts/documents-check.mjs` | exit 0 |
