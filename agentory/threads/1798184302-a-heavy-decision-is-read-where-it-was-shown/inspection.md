# Inspection: 1798184302-a-heavy-decision-is-read-where-it-was-shown

Every run was made in a clone at the audited commit, `d9cc871b6`, in `apps/desktop`, the built-app file with `OWLERY_BACKGROUND=1`. "Broken" names a unit changed in that clone for the run and put back. The rows the first verdict block below stands on are in this file at `a22789969`. The breaks of the daemon's units they name were not run again, since no commit after `96a337858` touches those units.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| Round 5's finding 1 is fixed: moves of the pointer alone read nothing, and a key then does | `trail/rounds/round-5.md`, the `answer:` of finding 1 | `node scripts/test-in-electron.mjs test/heavy-decision-view.test.ts` over `decisions-in-sight.ts` of `1ba507ca9`, over HEAD's with `pointermove` counted as an act again, and over HEAD's | holds: the case "though the pointer moved" fails over the first two, and passes over HEAD's |
| The first judged clause of a small change: a case fails with the change taken out | `cebebbbf9`, the diff of `apps/desktop/src/renderer/decisions-in-sight.ts` | the same runs | holds |
| The second judged clause: no format another program reads changes | `cebebbbf9` | read of its diff | holds: it takes two listeners and one variable out of the window's module |
| The first withheld reason is answered: a text drag that ends with no release reads nothing later | `apps/desktop/src/renderer/decisions-in-sight.ts` at `1ba507ca9` | `node scripts/test-in-electron.mjs test/heavy-decision-view.test.ts` over the module of `96a337858` and over HEAD's | holds: three cases fail over the first, that of the text drag with a read and a merge among them, and pass over HEAD's |
| The second withheld reason is answered: the case on the place the person left waits for the hold's sentence | `apps/desktop/test/heavy-decision-view.test.ts`, `scene` | `node scripts/test-in-electron.mjs test/heavy-decision-view.test.ts`, three times, and once with `OWLERY_TEST_SLOW=1` | holds: 11 of 11 passed in each of the four runs |
| What stood in sight during a drag of the scroll bar counts at the release alone, and another act before it forgets it | `frame/plan.md`, the row on the scroll bar; `trail/rounds/round-5.md`, probe 5 | `node scripts/test-in-electron.mjs test/heavy-decision-view.test.ts` with each condition broken, one at a time: the release not waited for, another act that forgets nothing, a drag held to five seconds | holds: each fails a case |
| Five seconds after an act, what comes into sight is not read | S27 | `node scripts/test-in-electron.mjs test/heavy-decision-view.test.ts` with the bound taken out | holds: two cases fail |
| A decision under a dialog is not read, and an earlier daemon is told no look while a decision nobody saw stands | `trail/phases/phase-2.md`; `trail/rounds/round-1.md`, the `answer:` of finding 6 | `node scripts/test-in-electron.mjs test/heavy-decision-view.test.ts` with the hit test broken, then with `withholdsLook` broken in `looked()` | holds: one case fails for each |
| Nothing reads a decision with nobody there after the five seconds, and a real drag of the bar does at its release | S27 | a scratch case on a decision taller than the column, by the port's mouse and the page's events | holds: 0 reads where the page scrolled through it by itself long after the opening, after twelve moves of the pointer, and after a press on the bar with no release and the window left and back; 0 after a next act at the column's top; 0 at the foot of a real drag of the bar with a rest past five seconds, then 1 read and 1 merge at its release |
| Both rows of `## Removes` are gone | `frame/design.md` `## Removes` | read of the tree for the member and the case | holds |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| A heavy decision counts as read only where the person opened the work item's view with the decision shown. The owner took the read under *Read before merging* out on 2026-12-26 (`frame/questions.md` Q2, and the issue's comment of that day) | `apps/desktop/src/renderer/decisions-in-sight.ts`, `apps/desktop/src/daemon/heavy-reads.ts` | holds |
| The delegated merge stays held until then, and the line says why | `apps/desktop/src/daemon/chain/says.ts#recordHoldOf`, `apps/desktop/src/shared/merge-left.ts` | holds |
| Cases hold a decision listed in the inbox but never opened, and one opened | `apps/desktop/test/heavy-decision-view.test.ts`, its first case | holds |

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `trail/phases/phase-2.md:15`, "It is read only after the person moved, pressed, scrolled or came back to the window" | neither a move of the pointer nor coming back to the window counts at HEAD: a press, a release, a key and the wheel do |
| `user-flow.md`, the ways out of "What do the hold's words ask of you?" | the words can also ask to take the branch out of another folder's `routing.md` (`apps/desktop/src/daemon/chain/says.ts#recordUnplacedSays`), which the flow does not draw |

```aicd
target: 96a3378583ba47eb88e063b786168afcc54113ed against c73ba859964433fc774cd3def1cd3f492bb318dd
Verdict: withheld reason: (1) round-4#1 does not hold, and a verifying round reads its next fix: in `apps/desktop/src/renderer/decisions-in-sight.ts` `691dbfc39` clears `pressing` at `pointerup` and at a move with no button down, and not at `pointercancel`, with which the browser ends the press of a text drag, so a later scroll of the page's own counts as the person's act, and a decision nobody was there for was read and its delegated merge asked nine seconds after the last act, which `changelog.md`'s bullet "A decision that arrives while its view already stands open needs a sign of you" says cannot be; (2) the case at `apps/desktop/test/heavy-decision-view.test.ts:385` reads the place the person left at line 396 before the hold's sentence it stands on is drawn, and failed in five runs of six; (3) no broad run at HEAD: `trail/gate.md` holds no run block, and the run beside this inspection had not ended
```

```aicd
target: d9cc871b684253f2e3039e65a6efefc04e9eb2a3 against c73ba859964433fc774cd3def1cd3f492bb318dd
confirms: round-5#1
Verdict: cleared
```
