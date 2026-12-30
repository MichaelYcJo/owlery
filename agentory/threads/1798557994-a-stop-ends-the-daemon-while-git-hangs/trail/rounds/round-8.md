# Review round 8: 1798557994-a-stop-ends-the-daemon-while-git-hangs

```aicd
target: 2471736b8, fixes 626a4c3f2..2471736b8
```

The round answers round 6. Round 7 stands on the branch of the work below this one. `<run>` below is `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs` in `apps/desktop` of a clone at the target, and `<probe>` a file of the round's own there. No probe signalled a process it had not started, and no guard was broken.

## Findings

### 1. The dialog tells the person that they can close it while it waits, and what comes of the press is then said nowhere

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/renderer/removal.ts:509`, `apps/desktop/src/renderer/view/removal.ts:267`, `apps/desktop/test/held-daemon-app.test.ts:113`
evidence: executed `<run> <probe>`, whose case holds the built app's daemon, presses "Quit", closes the dialog under the wait and reads the window 12 seconds later; read `apps/desktop/src/renderer/view/answer-row.ts:140` and `apps/desktop/src/renderer/dialog.ts:67`
regression: round-6#1
recurs: round-6#1
```

Why it matters: the unit is `endDaemon`. H5 (d) has the app report to the window that the daemon did not hear, and the first *Done when* item of #2173 asks that the entry says so. The fix added the line "Closing this dialog does not take that back", which is true, and with it the person closes the dialog and goes, sure that Owlery quits. The answer that comes after that is dropped: the process is offered only in an open dialog, and a refusal is written into the closed one, which the next opening clears. In the run the dialog was closed after 0.7 seconds, and 12 seconds later the window showed "Daemon running, no agent" and no other word, with the app and the daemon alive. So the person believes that everything ended, while the agents go on working and spending, which is the harm the issue names. The same holds for "macOS still holds it" after "End It and Quit".

The other dialogs that say "Closing this dialog does not stop it" go on with where Owlery says how it ended, the status line among them (`answer-row.ts:140`, `carry.ts:141`), and an answer to a dialog that closed goes to that line.

The change says the answer there where the dialog is closed, before the look at the opening, so an earlier opening's answer is said too. The status line keeps a notice until the next one. It was not run.

```diff
--- a/apps/desktop/src/renderer/view/removal.ts
+++ b/apps/desktop/src/renderer/view/removal.ts
@@ export function daemonWaits
-  return `${waits} Closing this dialog does not take that back.`;
+  return `${waits} Closing this dialog does not take that back. Where the process does not stop, Owlery then says so in the status line.`;
 }
+
+/** What the status line says where the daemon did not hear the end and the dialog that asked for it was closed meanwhile: the process, what did not come of it, and the entry that offers its end. */
+export function silentBehindDialog(chosen: DaemonEnd, pid: number): string {
+  const [not, entry] = chosen === "restart" ? ["restart it", "Restart Daemon…"] : ["quit", "Quit Owlery Completely…"];
+  return `Owlery's background process, process ${String(pid)}, does not answer, so Owlery did not ${not}. Choose "${entry}" again to end the process.`;
+}
--- a/apps/desktop/src/renderer/removal.ts
+++ b/apps/desktop/src/renderer/removal.ts
@@ function endDaemon
       return;
     }
+    if (!daemonDialog.open) tell(typeof answer === "string" ? answer : silentBehindDialog(then, answer.held));
     if (opening !== openings) return;
     byId("daemon-waits").textContent = "";
     if (typeof answer === "string") DAEMON.error.textContent = answer;
@@ the comment above it
- * each at the first press. Where the person closed the dialog meanwhile,
- * nothing is offered.
+ * each at the first press. Where the person closed the dialog meanwhile,
+ * the status line says what came of the press, and nothing is offered.
```

With it go the case of `daemonWaits` in `apps/desktop/test/view-removal.test.ts`, one of the new sentence beside it, and in `held-daemon-app.test.ts` a wait for the status line after a press whose dialog was closed and not opened again. The rows of the dialog in `docs/design.md` and `docs/design.ko.md` name the line too.

### 2. The Korean policy says that the window looks for the daemon once "when it loads the daemon"

```aicd
severity: should
kind: unforeseen defect
location: `docs/architecture.ko.md:101`
evidence: executed `git grep -n -F "데몬을 불러올 때" -- docs`; read `docs/architecture.md:101`
```

Why it matters: the English rule says "a window asks for the daemon once, at its load", the load of the page. The Korean sentence puts the load on the daemon, so the two editions differ, and the Korean one gives no reason why Owlery has to be opened again. The command printed this place alone.

```diff
-창은 데몬을 불러올 때 한 번만 찾기 때문에 앱을 다시 열어야 합니다.
+창은 페이지를 불러올 때 한 번만 데몬을 찾기 때문에 앱을 종료하고 다시 열어야 합니다.
```

## Confirmations

```aicd
confirms: round-6#1
```
What holds: a press while a complete quit waits is given that quit's answer, for a quit and for a restart, and a restart's failure no longer clears the quit's mark (`apps/desktop/src/main/daemon-control.ts:66` to `:86`). In the built app, "Restart Daemon…" pressed under a quit was offered "End It and Restart" with the quit's answer, and a quit pressed under a restart waited for its own stop and was offered "End It and Quit". The replaced lines' four kinds of request are each named with the case that holds them. What the new line of the dialog leaves is finding 1.

```aicd
confirms: round-6#2
```
What holds: `apps/desktop/src/main/held-daemon.ts:53` says to quit Owlery and open it again, and so do both test files, `user-flow.md`, S16, S33 and the policy in English.

```aicd
confirms: round-6#3
```
What holds: the dialog, the release note, `user-flow.md`, both editions of `docs/design.md` and both pictures say that the running sessions end after "Cancel" too. The price of the force still reads apart from it.

```aicd
confirms: round-6#4
```
What holds: `changelog.md:13` and `:20` say what the code does.

What matched: whether a daemon of an installed Owlery is still offered holds. Each release since the one that brought the lock starts the daemon with its script as the one argument, from `builds/<SHA-256>/daemon.js` of the run folder where it is packaged and from `dist/daemon.js` otherwise: `git show <tag>:apps/desktop/src/main/daemon-client.ts` and `daemon-files.ts` at `v0.19.2`, `v0.19.7`, `v0.20.0` and `v0.22.0`. No code sets the process's title. `ps` runs with the locale `C`, so the date has one form in every language of the Mac, and `-ww` cuts no long path. A script under a folder whose name holds Korean, an emoji, a line break, a tab, quotes, or two spaces and a date was known in each. The build's case in `apps/desktop/test/daemon-files-app.test.ts` reads the command line of a daemon the app started from its copy, so a later build that starts it another way turns red there.

What matched: whether the tests protect the change holds: the two orders in `apps/desktop/test/daemon-control.test.ts`, the reopened dialog in the built app, the command line in `apps/desktop/test/held-daemon-guards.test.ts` with a program of the person's that began early enough, and the stand-ins moved to `dist/daemon.js`, so each older guard is still told apart from the new one. It does not hold for the dialog that stays closed, which finding 1 takes.

Cases that drive another program:

- `apps/desktop/test/held-daemon-app.test.ts` "is named at": the press at line 111 stands on the open dialog, shown reached by the wait at line 110; the press of "Cancel" at 113 on the wait's words, by the wait at 112; the entry chosen at 115 on the closed dialog, by the wait at 114; the reads at 116 and 117 on the offer, by the wait in `asked`. Where the machine is slow and the first answer comes before the second press, the second starts a stop anew and the reads hold as well
- `apps/desktop/test/held-daemon.test.ts` "offers no end of one that is stopping already": the ask at line 101 stands on the stop the daemon began, shown reached by the wait at line 99, which now stands on the last thing the stand-in does
- `apps/desktop/test/held-daemon-guards.test.ts`: each act stands on the stand-in's hold, awaited in `apps/desktop/test/held-daemon-process.ts`; "knows a daemon by a command line of any length" reads a process right after its start, whose command line stands once the start returned
- `apps/desktop/test/daemon-files-app.test.ts` "runs with a command line": the read stands on the `daemon.json` the cases before it waited for
- none in `apps/desktop/test/daemon-client.test.ts`, `apps/desktop/test/daemon-control.test.ts`, `apps/desktop/test/view-removal.test.ts` and `apps/desktop/test/held-daemon-process.ts`: the changed lines name where a stand-in's script stands or a sentence, or call functions

A gap of the case, and no finding: where `apps/desktop/test/held-daemon-app.test.ts` "is named at" fails while its daemon is held, nothing ends that daemon. `app.stop()` at line 77 asks it with a signal it does not hear, the hook gives up after 10 seconds, and the process lives on past the run. The round's own probe, which ends its case with the daemon held, left one so, and the round ended it by its id. In `hold`, a cleanup such as the second case has, which runs before `app.stop()`, closes it: `cleanups.push(() => { if (lookAtHold(runDir)?.pid === pid) process.kill(pid, "SIGKILL"); });`

One subject: `apps/desktop/src/renderer/index.html` is the window's one page, and the fix gives the dialog of the daemon's end the form of the wait that another dialog there has.

The two commands of the repository's own rules on a review print two lines that round 6 did not judge. `paired`, `apps/desktop/test/held-daemon-guards.test.ts:90` with four cases of other files, and `paired`, `apps/desktop/test/view-removal.test.ts:278` with cases of other files: each pair shares the shape of a table or of two sentences compared, and no two hold one fact.

## Nits

| What differs | Location |
|---|---|
| H5 (b) says "runs Owlery's `daemon.js` by its command line", where the build asks that the line ends in `/dist/daemon.js` or in `/builds/`, 64 hex digits and `/daemon.js`. The last cell of H5 names what a later daemon has to keep, and this is one more of them, since an argument added after the script would leave a person of an older app with no offer | `agentory/threads/1798557994-a-stop-ends-the-daemon-while-git-hangs/frame/design.md` *Data & interfaces* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether `/bin/ps` gives the command line of a process that already took SIGKILL and that a disk keeps. Where it gives the name alone, a second try in that state says that Owlery cannot tell the process and names a restart of the Mac, in place of "macOS still holds it" | `apps/desktop/src/main/held-daemon.ts:104` | a person who has such a disk, as F7 of `frame/grounding.md` says |

## Probes

| Command | Result |
|---|---|
| `<run> <probe>`, the built app with its daemon held at a pipe: "Quit" and the dialog closed; then "Quit", closed, "Restart"; then "Restart", closed, "Quit" | 12 seconds after the first the window said nothing of the process; the second offered "End It and Restart"; the third said it waits after 7 seconds and offered "End It and Quit" within 19; the app and the daemon lived throughout. The run then counts as failed, since the end of the held daemon after the case took longer than the 10 seconds of the hook; the reads stood before that |
| `<run> <probe>`, `couldHaveWritten` on a process whose script stands as `builds/<64 hex digits>/daemon.js` under a folder with Korean and an emoji, with a line break, with a tab and quotes, and with two spaces and a date in its name | true in each |
