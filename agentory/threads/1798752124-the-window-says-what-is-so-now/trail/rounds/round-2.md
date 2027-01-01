# Review round 2: 1798752124-the-window-says-what-is-so-now

```aicd
target: 06551daca, fixes f9f9e901e..06551daca
```

A verifying round over the fix of round 1's three findings, 8890e7fad, and the records beside it. The range holds no merge of the base.

## Findings

### 1. The dialog now tells a person whose window is not connected to open Owlery again for a new process, and where the held process had named its address Owlery starts one by itself

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/renderer/view/removal.ts:258`, `apps/desktop/test/view-removal.test.ts:269`, `apps/desktop/test/window-without-daemon-app.test.ts:118`, `agentory/threads/1798752124-the-window-says-what-is-so-now/changelog.md:8`
evidence: executed the probe `test_tmp_pending.test.ts` (*Probes*) and `git grep -n -F "Then quit Owlery and open it again" -- apps docs`; read `apps/desktop/src/renderer/connect.ts:68`, `apps/desktop/src/renderer/connect.ts:121`, `apps/desktop/src/renderer/shared.ts:99`
regression: round-1#1
recurs: round-1#1
```

The unit is `daemonSilent`, whose words the fix parted in two. The frame has no row for the dialog's words. Round 1 proposed the split as "connected or not", the fix took it as it stood, and the defect comes of that proposal: round 1 had run a process held before it named its address, and no other.

Why it matters: `connected()` is true only of an open connection. A window that is not connected can still have one that waits on the held process. That holds of a load whose process was held right after the load found it, and of the look, which opens one wherever `daemon.json` names a living process. So it holds in the ordinary case: a process that ran and is held by a disk, and a window opened beside it. Once the process comes free it takes the waiting connection, sends `ready`, and stops. The page then loads again and starts a new process, as `loadsAtClose` has it.

In the built app, with a connection of a load that waited, the dialog said "Then quit Owlery and open it again to start a new one." The window connected 0.2 s after the process came free. It said "Reconnecting to the daemon…" at 10.1 s, and a new process ran without an act of the person. For the look's own connection the same follows by reading, since the daemon sees no difference between the two; it was not run.

The harm is small: the person quits and opens Owlery once for nothing, or quits it while it starts the process. Round 1's case, a process that named no address, still gets the right words.

The window cannot know which of the two comes, so its words name both. The fix below leaves `connected()` as it is, and the connected window's words with it. It was not run.

```diff
--- a/apps/desktop/src/renderer/view/removal.ts
+++ b/apps/desktop/src/renderer/view/removal.ts
-Once the process has stopped, a window that was connected to it loads again, which starts a new one, and one that never was (`connected`) starts none (../connect). */
+Once the process has stopped, a window that was connected to it loads again, which starts a new one (../connect). So does one that was not (`connected`) where the process took its waiting connection before it stopped, and otherwise that one starts none, so its words name both. */
-${connected ? ", and Owlery starts a new one" : ". Then quit Owlery and open it again to start a new one"}.`,
+${connected ? ", and Owlery starts a new one" : ". If your work items do not appear then, quit Owlery and open it again to start a new one"}.`,
--- a/apps/desktop/test/view-removal.test.ts
+++ b/apps/desktop/test/view-removal.test.ts
-    ["quit", "End It and Quit", false, ". Then quit Owlery and open it again to start a new one."],
+    ["quit", "End It and Quit", false, ". If your work items do not appear then, quit Owlery and open it again to start a new one."],
--- a/apps/desktop/test/window-without-daemon-app.test.ts
+++ b/apps/desktop/test/window-without-daemon-app.test.ts
-    expect(await offered(app)).toMatch(/\. Then quit Owlery and open it again to start a new one\.$/u);
+    expect(await offered(app)).toMatch(/\. If your work items do not appear then, quit Owlery and open it again to start a new one\.$/u);
--- a/agentory/threads/1798752124-the-window-says-what-is-so-now/changelog.md
+++ b/agentory/threads/1798752124-the-window-says-what-is-so-now/changelog.md
-  - The dialog that offers to end a process that does not answer now says who starts a new one if you press "Cancel" instead. A connected window does it by itself. In one that never connected, you quit Owlery and open it again.
+  - The dialog that offers to end a process that does not answer now says who starts a new one if you press "Cancel" instead. A connected window does it by itself. In one that is not connected, you quit Owlery and open it again if your work items do not appear.
```

```aicd
verdict: fixed e4aa7b917
answer: the record's sentence, in the source, its two cases and `changelog.md`; `test/view-removal.test.ts` is red with the earlier sentence put back (`agentic mutate`). `user-flow.md` said after "Cancel" only that the process stops by itself and led back to the question what it does; it now parts the process that connects the window before it stops, after which a new one starts by itself, from the one that stops without (351149bbe). Each way into `daemonSilent` and what follows it: a connected window, whose words name the new process, held by both cases; a window whose connection waits on the held process, and one that has none, which share the other words, held for the words by both cases, and for what follows by the round's two probes, round 1 part B and this round's. The word `chosen` decides the button alone, held by `test/view-removal.test.ts`. The search for the earlier sentence over `apps` and `docs` prints none. Cases that drive another program: `apps/desktop/test/window-without-daemon-app.test.ts` "connects by itself once the daemon goes on": the read of the offer, whose expected words alone changed, stands on the daemon that did not hear, shown reached by the `app.until` on the button's words; none in `apps/desktop/test/view-removal.test.ts`: the words of the dialog alone
```

## Confirmations

```aicd
confirms: round-1#1
```
What holds: `apps/desktop/src/renderer/removal.ts:456` asks `connected()` each time the dialog is drawn, and a connected window and one whose process named no address each read what then comes. The words do not go stale in a connected window: its connection closes as the process ends, the page loads again a second later, and the dialog goes with it. In a window the look connects while the dialog stands open, the `ready` draws the dialog anew with the connected words, which are right by then. The build's case reads both halves, and its break of the argument is the one that had no case. What the split still says wrongly is finding 1.

```aicd
confirms: round-1#2
```
What holds: `apps/desktop/src/main/daemon-look.ts#load` numbers each ask, and a failure writes what the look knows only where its ask is the newest. Where the older one fails last it writes nothing. Where the newest succeeds, its page is connected and does not look, and the older one's later failure writes nothing either. Where the newest still waits, no page looks yet, and its own ending is the next that counts. The number is taken before the first wait of the handler, so the order is that of the loads. The case of round 1's part C ran in the built app and passed.

```aicd
confirms: round-1#3
```
What holds: the comment of `unquit` says what the function gives, and its one reader asks `ending` first (`apps/desktop/src/main/daemon-look.ts#again`).

What matched: H1 of `frame/design.md` says what the look reads and when it gives null, as the code has it. The two closed rows of `gaps.md` say what round 1 recorded, the half that was not broken among them.

What matched: the seams the fix touches hold. Round 1 broke the guard of the newest load, and the fix pass the argument that `removal.ts` hands on. `main.ts` takes `look.load()` before it waits, and the built-app case goes through it with the two loads overlapping. No other caller of `daemonSilent` or of `failed` stands in the tree.

What matched: the fix pass's new lines hold the types, which it had not run `tsc` over (*Probes*).

`node apps/desktop/scripts/case-candidates.mjs --new f9f9e901e` prints no line, so there is none to judge.

Cases that drive another program:

- `apps/desktop/test/window-without-daemon-app.test.ts` "connects by itself once the daemon goes on": each choice of the menu's entry, at line 48, stands on a page whose script listens, shown reached by the wait of `app.reload`, which waits until the document is complete, or by the window's lists or sentence before it; the click on "Quit" stands on the open dialog, shown reached by `app.until(OPEN, …)`; the reload after a press stands on the press sent to the main process, shown reached by the wait for the words of the wait, after which the page has sent it, since it holds no unsaved edit; the read of the offer stands on the daemon that did not hear, shown reached by the `app.until` on the button's words; the read of the quit's end stands on its sentence, shown reached by its own `app.until`; the quit and the second reload stand on a start that still waits and a quit that is not over, held open by the daemon that stands still, shown by `standsStill`, for the ten seconds of the start and the six of the quit; the last read stands on each holder of the folder ended, shown reached by the `until` that ends the holder at each poll
- none in `apps/desktop/test/daemon-look.test.ts`: a folder the case writes, and processes stood in for; `apps/desktop/test/view-removal.test.ts`: the words of the dialog alone

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite and the repository-wide lint over the work item | `gaps.md`, row 1 | the broad run |

## Probes

Each ran in a clone of the target in the round's scratch folder, in `apps/desktop`. The probe file stays there.

| Command | Result |
|---|---|
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs --project app test/test_tmp_pending.test.ts test/window-without-daemon-app.test.ts -t "a load whose connection waits\|connects by itself once"`. The probe has the app's own daemon stop by SIGSTOP as the main process answers a load that found it, chooses the complete quit, reads the offer, presses "Cancel" and sends SIGCONT | the status line was empty while the connection waited; the dialog said "Then quit Owlery and open it again to start a new one."; "Daemon running, no agent" stood at 0.2 s, "Reconnecting to the daemon…" at 10.1 s, and then another process held the run folder. Finding 1 |
| The same run, the built-app case of the fix, which takes the events of round 1's parts B and C | passed, in 66.6 s |
| `tsc --noEmit` over the target | exit 0 |
