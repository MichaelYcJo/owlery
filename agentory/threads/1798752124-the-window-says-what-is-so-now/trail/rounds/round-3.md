# Review round 3: 1798752124-the-window-says-what-is-so-now

```aicd
target: 2c0b946e7, fixes 06551daca..2c0b946e7
```

A verifying round over the fix of round 2's finding, e4aa7b917 and 351149bbe, and over the merge of the base a5ebde396. It read and searched, and ran no test: the fix changes words alone, whose two cases the broad run takes.

## Findings

None.

## Confirmations

```aicd
confirms: round-2#1
```
What holds: a window with an open connection still reads "and Owlery starts a new one", and its page loads again at the close (`apps/desktop/src/renderer/connect.ts#loadsAtClose`). Every other window reads "If your work items do not appear then, quit Owlery and open it again to start a new one." That is true in both of its cases: where the process takes the waiting connection the work items appear with no act, as round 2's probe showed, and where it stops without one the status line says that it has ended, as round 1's part B showed. The comment of `daemonSilent` names the same two. Both cases hold the sentence as the source has it, and `git grep -n -F "Then quit Owlery and open it again" -- apps docs` prints nothing.

What matched: `user-flow.md` leads from "Cancel" to three ends, and each is the code's: a process that connects the window before it stops, after which Owlery starts a new one; one that stops without, which the status line says; and one that still does not answer, which leads back to the complete quit. The changelog's line says what the dialog does in a connected window and in one that is not.

What matched: the merge a5ebde396 was resolved with no edit by hand (`git show --remerge-diff` prints no change). Three files were changed on both sides. In `apps/desktop/src/renderer/renderer.ts` the base adds an import and two handlers of the work item's path, which this work's connection hands on as any message after `ready`. In `docs/architecture.md` and its Korean twin it adds a paragraph elsewhere, which says nothing of the window's connection. The base adds no caller of what this work moved or renamed, and no sentence of this work's records is made false by it.

`node apps/desktop/scripts/case-candidates.mjs --new c83f6f964` prints no line, and `node scripts/file-sizes-notice.mjs --grew origin/release/next` names no file.

What matched: the fix touches no seam, so no break is owed.

Cases that drive another program:

- `apps/desktop/test/window-without-daemon-app.test.ts` "connects by itself once the daemon goes on": only the words the case expects of the offer changed, and the read of them stands on the daemon that did not hear, shown reached by the `app.until` on the button's words; its other acts and reads stand as round 2 gives them
- none in `apps/desktop/test/view-removal.test.ts`: the words of the dialog alone

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the repository-wide lint and the typecheck over the merged tree | `gaps.md`, row 1 | the broad run |

## Probes

| Command | Result |
|---|---|
