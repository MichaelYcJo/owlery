# Review round 4: 1798039755-one-daemon-holds-a-run-folder

```aicd
target: c40f674d6, fixes 8dab2dfa2..c40f674d6
```

This is a verifying round after the inspection withheld, by the proofer that wrote rounds 1 to 3. Round 3 left no finding to confirm. The code reviewed is what the branch's own commits after `daa11a2bd` left standing. The range holds two merges of the base, `daa11a2bd` and `c40f674d6`, and the resolution of each changes nothing. The probes ran in a clone at the target. Each start of the app was in the background on a folder of the probe's own.

The order the app now follows holds, and both reasons of the inspection are answered in the code. The four findings are in sentences the passes wrote, or that the new order made false.

Chains of findings: none of the four is the third of its chain. Findings 2 and 3 are on the quit, which the inspection's second reason named first, so each is the second there. Findings 1 and 4 open their own. The two chains round 3 counted, on the refused start's answer and on the copied folder, have no new finding.

## Findings

### 1. Two Owlerys opened up to a fiftieth of a second apart can both open, and the texts say a thousandth

```aicd
severity: should
kind: unforeseen defect
location: `docs/architecture.md:86`, `docs/architecture.ko.md:86`, `agentory/threads/1798039755-one-daemon-holds-a-run-folder/changelog.md:19`, `agentory/threads/1798039755-one-daemon-holds-a-run-folder/frame/design.md:45`
evidence: executed `test_tmp_starting.mjs` and `test_tmp_gap.mjs` (`## Probes`)
```

Why it matters: the gap in Electron's lock is still about a millisecond, but it lies between the two asks and no longer between the two starts. Each app now asks once Electron is ready, and the time to that moment differs from start to start by some hundredths of a second. With the built app, both got the lock in 1 of 16 pairs started together, in 2 of 12 started 5 ms apart and in 1 of 16 started 20 ms apart. In pairs 10 to 30 ms apart the later start was the one that ran in 14 of 36. So a person or a script can meet it at a wider gap than the release note says. The row of `gaps.md` on the gap speaks of the lock and holds.

`docs/architecture.md`, in place of the sentence that opens "Two starts about a millisecond apart", and the same in `## Rule changes`:

```text
Two starts that ask for the lock about a millisecond apart can both get it, since the first one's stands for that long before it can be asked. Each asks once Electron is ready, so two apps started some hundredths of a second apart can meet there (probed 2026-12-24).
```

`docs/architecture.ko.md`, in place of the two sentences that open "약 1밀리초 간격으로", and the same in `## Rule changes`:

```text
약 1밀리초 간격으로 잠금을 요청한 두 앱은 둘 다 잠금을 잡을 수 있습니다. 먼저 잡은 잠금이 그동안은 물음에 답하지 못하기 때문입니다. 앱은 저마다 Electron이 준비된 뒤에 요청하므로, 수십 밀리초 간격으로 시작한 두 앱도 그렇게 만날 수 있습니다(2026-12-24에 확인).
```

`changelog.md`:

```text
- **Two Owlerys opened within a few hundredths of a second of each other can both open.** Where both hold this change, they share one background process.
```

`frame/design.md` B9, the second and fourth cells:

```text
Given two starts that ask for the lock about a millisecond apart, which two apps started some hundredths of a second apart can do, then both can get the lock and both open. They share one daemon, by A1
Probed in phase 2 on Electron alone, and in round 4 on the built app: both opened in 1 of 16 pairs started together, 2 of 12 at 5 ms and 1 of 16 at 20 ms. Stated in the rule and in `changelog.md`
```

```aicd
verdict: fixed 6bbd77b73
answer: the round's wording was pasted in each place it names
```

### 2. The texts say when an open near a quit starts and when it is refused by the moment it is opened, and the moment it asks for the lock decides

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798039755-one-daemon-holds-a-run-folder/frame/design.md:43`, `agentory/threads/1798039755-one-daemon-holds-a-run-folder/changelog.md:15`, `agentory/threads/1798039755-one-daemon-holds-a-run-folder/pr.md:5`
evidence: executed `test_tmp_r4.mjs`, its starts around a quit (`## Probes`); read `apps/desktop/src/main/daemon-control.ts:61` and `apps/desktop/src/main/daemon-client.ts:219`
```

Why it matters: three cases differ from the texts.

- B7 says that the app starts whole "also where it reached the first just as that one let the lock go". An app that hears the open and then quits has already refused it. With the quit sent 300 ms after the second start was launched, that start closed in 5 of 6 runs, and no Owlery was left. Round 3 gave the same where the lock went just after the open was heard.
- The release note says an Owlery opened while "Quit Owlery Completely…" stops the background process "closes by itself". One opened in the last quarter of a second of that stop does not. It asks after the lock was let go, and starts: 250 ms and less before a quit, 36 of 36 did.
- "Owlery quits after it" does not hold where the background process has not stopped after 5 seconds. The app then goes on and the window says why.

`changelog.md`:

```text
- **An Owlery you open once another has begun to quit starts as usual.** One you open just before that can close by itself, and none is left once the first has quit. Open it again then. "Quit Owlery Completely…" first stops the background process, for which it waits up to 5 seconds, and begins to quit once that has stopped. Until then the running Owlery takes each open.
```

`pr.md`, in place of the two sentences that open "An app that begins to quit" and "“Quit Owlery Completely…” begins the quit":

```text
An app that begins to quit lets its lock go first, so one opened from then on starts as usual. One that asks for the lock just before that is refused and closes, and none is left once the first has quit. "Quit Owlery Completely…" begins the quit only once the background process has stopped, for which it waits up to 5 seconds, and until then the app has its lock.
```

`frame/design.md` B7, the second cell:

```text
Given an app that has begun to quit, by Quit, by the end of "Quit Owlery Completely…" or by the restart into an update, when an app opens on the same folder, then that app starts whole, also where it reached the first and that one ended or let the lock go before it answered. An app the first one answered before it began to quit is refused and exits, and none is left once the first has quit. The quitting one makes no window. While "Quit Owlery Completely…" still waits for the daemon to stop, for up to 5 seconds, the app has the lock, and an app that asks for it then is refused and exits
```

```aicd
verdict: fixed 6bbd77b73
answer: the round's wording was pasted in each place it names
```

### 3. The rule gives a reason for the order of a complete quit that the rule above it contradicts, and says "no sooner" of a moment it does not name

```aicd
severity: should
kind: unforeseen defect
location: `docs/architecture.md:86`, `docs/architecture.ko.md:86`
evidence: read `docs/architecture.md:83`, `apps/desktop/src/main/daemon-control.ts:33`; executed `test_tmp_r4.mjs`, its starts around a quit
```

Why it matters: the rule says that a complete quit stops the daemon first "so that no second app starts a daemon beside the one that stops". The rule before it, on the run folder, already keeps that from happening: a second daemon refuses to start, and its app waits for the holder's end. The module gives the reason that holds, which is that the app does not quit where the stop fails. A reader who takes the written reason would think the order can go now that the hold stands.

"The app asks for the lock no sooner" stands after the sentence on a restart into an update that failed, so it reads as no sooner than that. The Korean "그보다 먼저" has the same reading. "An app opened during that stop" is finding 2's second case.

`docs/architecture.md`, in place of the sentence that opens "\"Quit Owlery Completely…\" stops", and the same in `## Rule changes`:

```text
"Quit Owlery Completely…" stops the daemon first and begins the quit once it has stopped, since the app goes on where the stop fails. That stop lasts up to 5 seconds, and an app that asks for the lock before it is over is refused and exits, so once the first has quit none is left.
```

And in place of the sentence that opens "The app asks for the lock no sooner":

```text
No app asks for the lock before Electron is ready, because one that does, reaches another app and is then given the lock never becomes ready and opens no window.
```

`docs/architecture.ko.md`, in place of the two sentences that open "\"Quit Owlery Completely…\"는 멈추는" and "데몬이 멈추는 데는", and the same in `## Rule changes`:

```text
"Quit Owlery Completely…"는 데몬을 먼저 멈추고, 데몬이 멈춘 뒤에 종료를 시작합니다. 데몬을 멈추지 못하면 앱이 계속 돌아야 하기 때문입니다. 데몬이 멈추는 데는 길게는 5초가 걸리고, 그 전에 잠금을 요청한 앱은 잠금을 얻지 못해 종료하므로, 먼저 있던 앱까지 종료하면 남는 앱이 없습니다.
```

And in place of "앱은 그보다 먼저 잠금을 요청하지 않습니다.", with the sentence after it kept:

```text
앱은 Electron이 준비되기 전에는 잠금을 요청하지 않습니다.
```

```aicd
verdict: fixed 6bbd77b73
answer: the round's wording was pasted in each place it names
```

### 4. A refused app started with a debugging port writes over the running app's `DevToolsActivePort`, and the comment says it touched nothing

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/main/main.ts:268`
evidence: executed `test_tmp_r4.mjs`, its refused starts on a running app's folder (`## Probes`)
```

Why it matters: "so an app that is refused has touched nothing of the running one" is the ground the comment gives for asking so late. 15 refused starts changed no file of the running app's folder, by inode, size, time and content. One started with `--remote-debugging-port=0` changed `DevToolsActivePort`, because Electron opens that port itself, refused or not. Whoever drives the running app through that file then reaches a port nobody listens at. Only a start for a test or an agent passes the switch, and such a start takes a folder of its own, so the words change and not the order.

In place of the sentence that opens "Nothing above this line writes a file":

```ts
  // Nothing above this line writes a file, starts a process or makes a window, so an app that is refused leaves the running one's files as they are, but for `DevToolsActivePort`, which Electron itself writes where a test or an agent starts the app with a debugging port.
```

```aicd
verdict: fixed 6bbd77b73
answer: the round's wording was pasted in each place it names
```

## Confirmations

Round 3 closed no finding, so none is confirmed here. What follows is what the round read and found to hold.

What matched: the order in `main.ts`. What stands above `whenReady` makes objects, reads whether files stand, takes two variables out of the environment and sets the activation policy. The lock is the first act of the callback, and a refused app returns there. The channels, the menu, the window, the update's look and the `activate` listener stand below that return, so a refused app has none of them. No `open-file` or `open-url` and no second listener of `ready` is registered. `window-all-closed` and `before-quit` stand outside, and there is no window to close and no lock to let go. Each of 15 refused starts ended with 0, after 335 to 627 ms. A person's refused start shows at most the dialog of B10.

What matched: the wait for the first window is gone rightly. The callback runs from the lock to `createWindow()` with nothing awaited, so an open is heard after the window was made. In 28 starts of a second app 0 to 450 ms after the first, one app ran on in 27, and in the other both had the lock, which is finding 1. The daemon starts at the page's request, after the window, and a daemon that fails to start leaves the window with its sentence. One path leaves a running app with no window: a run folder that cannot be made, as where `run` is a file. The app then has the lock and later starts are refused. Before this work each start was left without a window there too, so it is no finding.

What matched: a start beside a frozen app. It was given the lock after 35.7 seconds, made its processes and attached to the daemon that lived on, and it changed no file of the folder in the first 18 seconds.

What matched: the daemon's lock on the run folder. `apps/desktop/src/daemon/main.ts`, `run-folder-hold.ts`, `daemon-client.ts` and the two files of its cases are the same at round 3's target and at this one.

What matched: the two cases that end the first app. With the lock asked for at the top of `main.ts`, as before, both are red, each on the window that never comes, which is the reason each names. They took 5.0 and 1.3 seconds of the suite. Four of the first one's seconds are a fixed wait. A start on a running app's folder ends within 0.7 seconds here, so half of that wait would do, and the round asks for no change. That break also turned the case of B1 red, since the refused start did not end under it.

What matched: the merges of the base, which brought the work of issues 1878, 1877, 1855 and 1875. None of it touches the app's start, the two locks or the quit, and no sentence of this work is false for it.

What matched: the other sentences the passes wrote. "About 35 seconds" holds in `changelog.md`, `pr.md`, `user-flow.md`, B8, both editions and the comment of `requestSingleInstanceLock`.

`node scripts/file-sizes-notice.mjs --grew origin/release/next` names no file.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` prints one line, `paired`, of the two cases of `single-instance.test.ts` that rounds 2 and 3 judged. Both stand: each fails for a break the other passes.

## Nits

| What differs | Location |
|---|---|
| "Electron's single-instance lock, taken at the start": it is taken once Electron is ready | `agentory/threads/1798039755-one-daemon-holds-a-run-folder/frame/plan.md:13` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the window comes to the front, whether the restart into an update opens the newer app, and whether the dialog shows | `frame/questions.md` Q1 to Q3 | a person |
| What a person sees of the second app in the Dock during the 35 seconds beside a frozen one | `docs/architecture.md:86` | a person, with Q1's run |
| That each way tried to shorten that wait wrote into the running app's folder | `gaps.md` *Not done* | the inspector |
| What a start does on a disk with no space left | `gaps.md` *Not done* | the orchestrator |
| The rest of the suite and the repository-wide checks | `gaps.md` *Not verified* | the broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/single-instance-app.test.ts test/single-instance.test.ts` at the target, the ground of the break | 33 passed |
| `node scripts/test-in-electron.mjs test/single-instance-app.test.ts` with the lock asked for at the top of `apps/desktop/src/main/main.ts` | 3 red: B8, B7 where the app ends as the start reaches it, and B1 |
| `test_tmp_r4.mjs`: 15 refused starts of the built app on a running one's folder, each file compared by inode, size, time and content, then one with `--remote-debugging-port=0` | No file changed. The one with the port changed `DevToolsActivePort` |
| `test_tmp_r4.mjs`: a start beside the running app under SIGSTOP | The frozen app was killed after 35.7 s, and the start had the lock and the same daemon |
| `test_tmp_r4.mjs`: SIGTERM to the running app from 50 ms before to 300 ms after a second start's launch, 6 runs at each of 8 times | The second ran in all 42 runs up to 250 ms. At 300 ms it was refused in 5 of 6 |
| `test_tmp_r4.mjs`: `run` is a file | The first app has the lock and no window, and the second is refused |
| `test_tmp_starting.mjs`: two starts of the built app on a new folder, 4 pairs at each of 0, 20, 60, 120, 200, 300 and 450 ms | One app ran in 27, with one window where it was the first. Both ran in 1, at 20 ms |
| `test_tmp_gap.mjs`: the same, 12 pairs at each of 0, 5, 10, 20, 30, 45, 60 and 80 ms | Both ran in 1 at 0 ms and in 2 at 5 ms. The later start alone ran in 6, 4, 5, 5 and 4 at 0 to 30 ms, and in none from 45 ms on |
