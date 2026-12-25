# Design: the pane-links cases take the pointer off a link's card, and a missed card says what reached the page

The tree as read at `4a369364f`.

Words used below. A **card** is the box that shows under a link the pointer rests on. The **harness** is `apps/desktop/test/terminal-pane.ts`, whose helpers move the pointer for the cases. The **row with no link** is the row to which the harness takes the pointer to leave a link.

## Scope

1. **The harness takes the pointer to a place that is on no link and on no card** (L1 to L3). Today its row with no link can lie under the card of the link it leaves. The pointer then comes onto the card, and the card stays as long as the pointer is on it, as the app means it to. This closes the fault of #879.
2. **A case holds the first item with a card that covers the row with no link** (L1), in `apps/desktop/test/pane-links.test.ts`.
3. **A read that misses a link or a card says what reached the page meanwhile** (H1; N1 to N3). The new module is `apps/desktop/test/pointer-notes.ts`. It notes in the page what can take a link or a card from a resting pointer, and gives the clause of H1. It is a part of the suite, and the app does not change for it.
4. **#1681 stays open.** No run of this frame showed the card missed, so nothing names what took it (`frame/grounding.md` *Facts*, F6 to F8). The third item makes the next failure name it. The pull request closes no issue by it and says so.

Out, with why:

- **The app's card and its lookup of links.** A card that stays under the pointer is what a person needs to press a row of it. The two ways the app loses a link under a resting pointer (F7, F9) were not seen in a failing run, so a change of them would answer no failure that was met.
- **The bound of the waits.** The state did not come in 30 s, and never comes while the pointer is on the card.
- **What takes the pointer from a page whose window is hidden and shown again** (F7). It is a candidate for #1681, and H1 names it where it happens.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| L1 the card covers the row with no link | Given a pane whose link's card shows and covers the row with no link, when a case takes the pointer off the link, then the pointer ends on no link and on no card and the card leaves, whatever the card's height | a case of `apps/desktop/test/pane-links.test.ts` that first asserts that the card covers the row, and that fails on the harness as it stands |
| L2 the card shows late | Given a link the pointer has just come onto, when the card shows between the case's read of the link and its next move, then L1 holds too | the same helper's use in the two cases of #879, run slowed |
| L3 a card above its link, a pane of another size | Given a card that stands above its link at the foot of the pane, or a tile beside another, when a case takes the pointer off, then it ends on no link and on no card | the cases of `apps/desktop/test/pane-links.test.ts`, `apps/desktop/test/pane-menu.test.ts`, `apps/desktop/test/find-bar.test.ts` and `apps/desktop/test/terminal-basics.test.ts` that use the helper today |
| N1 the pane's size changed | Given a pointer that rests on a link, when the pane's size changes before the card shows and the wait for the card runs out, then the failure's message holds the change in the clause of H1 | a case that changes the window's size under the resting pointer and reads the message of a wait with a short bound |
| N2 a move the case did not send | Given the same, when a move of the pointer that the harness did not send reaches the page, or the pointer leaves the page, then the message names it with its place | a case that sends such a move past the harness |
| N3 nothing reached the page | Given a wait that runs out with none of the events of H1, then the message says so in so many words | a case that waits for a card at a row with no link |
| N4 the page loaded anew | Given that a case loaded the page again, when a later read misses, then the clause speaks of the page that stands | the file's cases, which run after such a load |

## User flow

The work changes no flow a user follows. It changes the suite alone.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | **The clause of a missed link or card.** Where a read of the harness or of `apps/desktop/test/pane-links.test.ts` misses a link under the pointer, a card, the leaving of either, or an address or a path a click hands to the opener, the failure's message opens with today's words and ends with a clause. The clause lists, in order and with the milliseconds since the harness last took the pointer off every link, each of these that the page saw: a move of the pointer, with its place and whether the harness sent it; the pointer leaving the page; a press of a key, with the key, and one of the mouse; a link coming under the pointer or going; the card showing or going; the pane's size changing, from which to which; the window's size changing; the page becoming hidden or visible; output or a replay reaching the window for the pane in front. Where the page saw none of them but the harness's own moves, the clause says that nothing else reached the page | the person or the session that reads the next failure for #1681, in the log of the run or in a kept failure of `apps/desktop/scripts/kept-failures.mjs` |

## Rule changes

- nothing
  why: How a case waits stands in `docs/testing.md` *Waits* already, and where the harness puts the pointer is the harness's own, held by a case and its comment.

## Statements of a rewritten fact

### R1 where the harness takes the pointer to leave a link

*Scope* item 1.

```
git grep -nE "EMPTY_ROW|pointAway|row with no link|the rows under its link" -- apps docs scripts
```

| Statement | The build |
|---|---|
| `apps/desktop/test/terminal-pane.ts`, "A row of the screen no case prints on" | stands: it says where no link is, and the pane's menu opens there too |
| `apps/desktop/test/terminal-pane.ts`, "Takes the pointer to a row of a tile" | rewritten |
| `apps/desktop/test/terminal-pane.ts`, "Brings the pointer onto a cell of a tile" | stands: the pointer still comes from a row with no link |
| `apps/desktop/test/terminal-pane.ts`, "Without `onLink` the pointer comes from a row with no link" | stands: the same |
| `apps/desktop/test/pane-links.test.ts`, "The pointer comes from a row with no link" | stands: the same |

The search also printed the uses of the helper, which state nothing.

## Removes

- nothing
  why: The helper keeps its name and its callers, and no case goes.

## What the daemon could do beyond the issue

- **Name a case that fails again and again with one message.** The daemon already shows, in the inbox's group "Failing on this machine", a case the broad gates of two branches failed. Were the message grouped too, #879's two cases would have stood as one fault with one message in place of fifteen comments. It costs a second key in a list the daemon keeps. The work does not take it: it is another surface.
- **Read the failures of the hosted `app` job into that same group.** #879 failed on GitHub's runner alone, which the group does not hold. It costs a read of a job's record for each failed run. The work does not take it, for the same reason.

Framed 2026-12-25 by framer, before the build.
