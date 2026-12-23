# Review round 2: 1798039755-one-daemon-holds-a-run-folder

```aicd
target: 14f2ab561, fixes b4c565261..14f2ab561
```

This is the verifying round of round 1's six closes, by the proofer that wrote round 1. The range holds a merge of the base, `4ee2ee507`, whose resolution changes nothing. The code reviewed is that of `dd8d3e2b3`, `df846f662` and `b23ceffad`. The probes ran in a clone at the target. Every start of the app was in the background on a folder of the probe's own, and no dialog was shown: the probes on Electron alone call the target's `refusedSays` and print what it answers.

All six closes hold. The two findings are in what the fixes of findings 4 and 5 added.

## Findings

### 1. After two starts at one moment, each later open shows the running window and also a dialog that says no running Owlery was found

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/main/single-instance.ts:120`, `apps/desktop/src/main/main.ts:75`, `apps/desktop/test/single-instance.test.ts`, `agentory/threads/1798039755-one-daemon-holds-a-run-folder/gaps.md`
evidence: executed `test_tmp_pairs.mjs`, `test_tmp_pairs2.mjs`, `test_tmp_after.mjs`, `test_tmp_after2.mjs` and `test_tmp_after3.mjs` (`## Probes`); read `apps/desktop/src/main/single-instance.ts:103-137`
regression: round-1#4
recurs: round-1#5
```

Why it matters: `refusedSays` is the unit the fix of round 1's finding 4 changed. B10 of `frame/design.md` asks for the dialog where no lock can be made. The fix infers a running app from the link `SingletonLock`, and Electron can take that link away from an app that runs on.

With two starts at the same moment, 11 of 12 pairs gave one app the lock and refused the other because the link stood already. The refused one's `refusedSays` answered with the dialog, though the other app was running. On its way out it also removed the running app's `SingletonLock`. `SingletonSocket` stayed, and the running app went on listening there.

So the state lasts until that app quits. In each of 3 runs a third start, about four seconds later, was refused, and `refusedSays` answered with the dialog again. In a run that listened for it, the running app heard that open. A person would then see the window come forward and beside it a dialog that says Owlery could not take its lock, found no running Owlery, and that they should check the disk. A second ask half a second after the refusal does not help: 12 of 12 pairs still gave the dialog.

Two starts have to meet within about a millisecond, which is rare for a person. At gaps of 2 to 12 ms none of 72 refused starts gave a dialog. An app that let the lock go as it heard the open gave the second start the lock in 12 of 12 runs.

What the replaced lines decide, and what the fix keeps: a folder with no lock, a lock of a process that ended, one that names the start itself, one that names no process and a socket that went all still give the dialog, since nothing answers at the socket. Another user's app is expected to give it too, which was not run. The fix also answers the last row of `gaps.md` *Not done*, a killed app whose id went to another process, since it reads no id. On a running app's socket `/usr/bin/nc -U` with empty input ended with 0 and the app ran on. On a killed app's standing socket file it ended with 1.

The first look can still come before the running app listens, so the fix looks again for up to a second.

```ts
// apps/desktop/src/main/single-instance.ts. `listens` is passed in, so the logic cases start no process.
/**
 * Whether an app listens at the socket Electron's lock left in the folder. A running app does for as long as it has
 * the lock, also where a start that met it at the same moment took its `SingletonLock` away, and a killed app does not,
 * though its socket's file stands.
 * It assumes macOS's own `nc`, which ends with 0 where the socket took the connection and with 1 where none did.
 */
export function socketListens(userData: string): boolean {
  const asked = spawnSync("/usr/bin/nc", ["-U", join(userData, "SingletonSocket")], { input: "", timeout: 1000 });
  // Ended by the time limit, it was connected to an app that is slow to close.
  return asked.status === 0 || asked.signal !== null;
}

// in refusedSays, in place of `held`: `listens: () => boolean` is a fourth parameter
//   if (listens()) { … the line of a running app, dialog: null … }
// in main.ts, a start at the same moment may not listen yet, so it is asked again for up to a second:
//   refusedSays(userData, process.pid, background, () => listensWithin(1000, () => socketListens(userData)))
// NAME NOT IN TREE: listensWithin, which asks, waits 100 ms and asks again until the time is over.
```

The probe reached the socket by its full path, read from the link. The link's own path can be longer than a socket's path may be, so the fix pass passes `readlinkSync(join(userData, "SingletonSocket"))` where the link stands, and answers false where it does not. The comment above `refusedSays`, B10's cases in `apps/desktop/test/single-instance.test.ts` and the last row of `gaps.md` *Not done* state the old reading and change with it. A case that has a real socket listen, with no `SingletonLock` in the folder, is the one that is red today.

```aicd
verdict: fixed b11c0d83d
answer: The refused start connects to the socket `SingletonSocket` leads to, through `node:net`, and reads neither `SingletonLock` nor a process id. It asks again every 100 ms for a second. `node:net` was taken over `nc`, since it held in each measured case, starts no other program and does not stop the app's main thread. It costs that `main.ts` cannot end at the refusal's line, so `whenReady`'s callback does nothing in a refused app. `74eeffe8c` took out a limit on each connection, which two surviving mutants showed no case could reach: a connection to a stopped listener with a full queue was opened or refused at once, 40 of 40. Probed with Electron alone and the module at HEAD: 12 pairs of starts at one moment gave no dialog, a third start after 4 of them gave none and its open was heard, and a killed app and a folder that cannot be written gave the dialog after about a second. 250 bare connections to a running app's socket gave it no open and it ran on and heard the next one. Each leaves one line of Electron's, `Invalid socket message (wrong length)`, on the running app's standard error. The replaced lines handled: no lock link, a dead id, the start's own id, no id and another user's id, all dropped since no id is read; and a socket's path with nothing there, kept by the case where the link leads to nothing. The paths of `refusedSays`, each with its case: an app answers whatever the lock's link says, one that listens later, no link, a link to nothing, a folder in the link's place, a killed app's socket file, and each of the last four in the background. The built app's cases hold that a refused app writes nothing under `run/` and that a running app whose link was taken away is found and hears each open. Another user's running app was not run. The last row of `gaps.md` *Not done* is gone.
location: `docs/architecture.md`, `docs/architecture.ko.md`, `agentory/threads/1798039755-one-daemon-holds-a-run-folder/changelog.md`
```

### 2. A start on a copied folder, made as the new line says, opens on the original Owlery's background process and not on one of its own

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/main/single-instance.ts:132`, `apps/desktop/test/single-instance.test.ts:85`, `docs/architecture.md:83`, `docs/architecture.ko.md:83`, `agentory/threads/1798039755-one-daemon-holds-a-run-folder/changelog.md:21`
evidence: executed `test_tmp_copy.mjs`; executed `git grep -n -F "SingletonCookie"`
regression: round-1#5
recurs: round-1#5
```

Why it matters: the line, the rule in both editions and the changelog tell a reader to remove `SingletonLock`, `SingletonCookie` and `SingletonSocket` from the copy. Round 1's snippet gave those words, and its probe had removed the copy's `run/` before the start, which the words left out.

A whole copy also holds `run/daemon.json`, which names the original's background process, its port and its token. In the probe an app started on such a copy after the three links were removed. Its `daemon.json` still named the original's process, that process then held two connections, and none of the copy's own started. With `run/daemon.json` removed as well, the copy got a background process of its own, and both ran.

An agent that follows the line to try something on a copy of a person's folder then acts on that person's sessions and work items. "Restart Daemon…" in that window ends them. The app attached to a copied `daemon.json` before this work too. What is new is a text that sends a reader there and calls it a second Owlery on the copy.

A copy made after both ended names a process that no longer answers, so it needs nothing removed. The search printed the places below, `frame/design.md` *Rule changes* in both languages, which is owed the same words, and round 1's record.

```text
single-instance.ts:132 and single-instance.test.ts:85, the last sentence
A copy made of a folder while Owlery ran on it holds the lock of that Owlery and the address of its background process: remove SingletonLock, SingletonCookie, SingletonSocket and run/daemon.json from the copy first.

docs/architecture.md:83, in place of "… until `SingletonLock`, `SingletonCookie` and `SingletonSocket` are removed from the copy."
… until `SingletonLock`, `SingletonCookie` and `SingletonSocket` are removed from the copy. Its `run/daemon.json` names the daemon of the original folder, and a start on the copy attaches to that daemon while it runs, until that file is removed from the copy too.

docs/architecture.ko.md:83, "… 사본으로 연 앱이 그 앱으로 넘어갑니다." 뒤
사본의 `run/daemon.json`은 원래 폴더의 데몬을 가리킵니다. 그래서 그 데몬이 도는 동안에는, 사본에서 이 파일도 지우기 전까지 사본으로 연 앱이 그 데몬에 붙습니다.

changelog.md:21, the last sentence
To open a second Owlery with a background process of its own on the copy, first remove `SingletonLock`, `SingletonCookie`, `SingletonSocket` and `run/daemon.json` from the copy.
```

```aicd
verdict: fixed dc9d6751a
answer: Each text now says to remove the folder `run` whole beside the three links, and not `run/daemon.json` alone as the snippet did. With only that file removed the copy gets a daemon of its own, which reads in the copied `run/repositories.json` the chain stages the original's daemon runs, and `apps/desktop/src/daemon/daemon-chain-start.ts#resumeCut` then ends their process groups and starts them again, as `apps/desktop/test/chain-handover-cut.test.ts` holds for a daemon's own cut stages. That was read and not run on a copy. The two editions and the changelog name `run/daemon.json`, and the line speaks of the address of the background process. The rest of a copied `run/`: `daemon.lock` leads nowhere, since the copied file carries no lock and its id is only shown to a person; `cp` copied neither socket, and a daemon makes its own at its start; `owl-run` names the original's run folder until a daemon of the copy writes it anew; `panes.json` names the conversations of the original's panes. With the three links and `run/` removed, the built app on the copy started a daemon of its own and both ran. The code, the case, the Korean edition and the changelog changed in `b11c0d83d`, and `dc9d6751a` holds the last wording of the English one. `git grep -n -F "SingletonCookie"` still prints `frame/design.md` *Rule changes*, the orchestrator's, and the two round records.
location: `apps/desktop/src/main/single-instance.ts`, `apps/desktop/test/single-instance.test.ts`, `agentory/threads/1798039755-one-daemon-holds-a-run-folder/changelog.md`
```

## Confirmations

```aicd
confirms: round-1#1
```
What holds: `singleInstance` registers the listener itself, and the cases hand each open in as Electron's fourth argument. Four breaks were each red: the listener not registered, the open not read, `instance.stays()` out, and the listener of `before-quit-for-update` out. That last listener is now set in every build. In a build that cannot update itself nothing says the event, and the built app's case ran with the listener in place.

```aicd
confirms: round-1#2
```
What holds: `changelog.md:20` names the app that another `pnpm start` runs, and says that an installed Owlery runs beside it, as the two folders of `apps/desktop/src/package/package.ts:116` and `apps/desktop/package.json` give.

```aicd
confirms: round-1#3
```
What holds: `apps/desktop/src/main/daemon-client.ts:183`, the case that pins it and `changelog.md` name "Force Quit". `user-flow.md` does too.

```aicd
confirms: round-1#4
```
What holds: a person's start on a folder that gives no lock now gets a text for a dialog, and the built app in the background writes it on standard error and leaves no `run/`. The other half of the reading, that a running app is always seen as one, is finding 1.

```aicd
confirms: round-1#5
```
What holds: the comment, the line, the rule in both editions and the changelog say that a copy leads to the running original while that one runs. What the words tell the reader to remove is finding 2.

```aicd
confirms: round-1#6
```
What holds: the bullet of *Measure before building* in both editions asks for `--user-data-dir` with a folder of the start's own, and says what the shared folder costs each side.

What matched: the change does what the two issues ask, and what worked before still works. The fix diff touches the refusal of a second start, the wiring of the listener, the updater's listener and one message.

What matched: the tests protect the fix's seams, but for the two findings. The call of `dialog.showErrorBox` in `main.ts` is held by no case, since a case that reached it would show a dialog. Q3 of `frame/questions.md` gives it to a person.

What matched: the merge `4ee2ee507` needed no resolution, and nothing it brought contradicts this work's code, rules or records. Release 0.19.1's settle and the fields kept in the lists of repositories and accounts touch neither lock.

What matched: `user-flow.md` read edge by edge against `apps/desktop/src/main/main.ts:75`, `apps/desktop/src/main/daemon-client.ts#ensureDaemon` and `silentSays`. Each edge is what the code does, outside the state of finding 1. `pr.md` holds but for the nit below.

`node scripts/file-sizes-notice.mjs --grew origin/release/next` names no file.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` prints one line, `paired`: `single-instance.test.ts:104` with `:145`. Both stand. The first holds that a shown window comes forward and none is made, and the second that a value of another shape is read as an open of a person's.

## Nits

| What differs | Location |
|---|---|
| "a person reads why in a dialog": the dialog names no cause, as the comment of `refusedSays` says. It says that no running Owlery was found and what to check. Words that hold: "a dialog says so and what to check, and no window opens" | `agentory/threads/1798039755-one-daemon-holds-a-run-folder/pr.md:5` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the dialog shows on the screen, and whether the app ends once it is closed | `frame/questions.md` Q3 | a person |
| Whether a second open brings the window to the front of the screen, and whether the restart into an update opens the newer app | `frame/questions.md` Q1 and Q2 | a person |
| What a start does on a disk with no space left. The machine's permission check refused that probe in round 1, and it was not tried again | `gaps.md` *Not done* | the orchestrator |
| The rest of the suite and the repository-wide checks | `gaps.md` *Not verified* | the broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/single-instance-app.test.ts test/single-instance.test.ts` at the target, the ground of the breaks | 30 passed |
| The same with `lock.on("second-instance", …)` not registered in `apps/desktop/src/main/single-instance.ts` | Red: the cases of B1 and H4 |
| The same with the open not read, `inBackground(undefined)` | Red: the case of B3 |
| The same with `instance.stays()` out of `apps/desktop/src/main/main.ts` | Red: the case of B7 and B11 |
| The same with the listener of `before-quit-for-update` out | Red: the case of B7 and B11 |
| `test_tmp_pairs.mjs`: Electron alone with the target's `refusedSays`, 12 pairs of starts at each gap | 0 ms: 11 pairs of one lock and a dialog, 1 of one lock and none. 1 ms: 10 pairs in which both got the lock, 2 of one lock and no dialog. 2, 3, 4, 6, 8 and 12 ms: one lock and no dialog in all 72 |
| `test_tmp_pairs.mjs`: a second start against an app that lets the lock go as it hears the open | The second got the lock in 12 of 12 |
| `test_tmp_pairs2.mjs`: pairs at 0 ms, with one more ask half a second after a refusal | The dialog in 12 of 12 |
| `test_tmp_after.mjs`: two starts at 0 ms, then a third about four seconds later, three times | Each time the folder held no `SingletonLock` while the running app's socket stood, and the third start's answer was the dialog |
| `test_tmp_after2.mjs`: the same once, with the running app noting each open | It noted the third start's open |
| `test_tmp_after3.mjs`: `/usr/bin/nc -U <socket>` with empty input | 0 on the running app's socket, which ran on. 1 on a killed app's standing socket file |
| `test_tmp_copy.mjs`: the built app on a whole copy of a running app's folder, the three links removed | It ran on the original's daemon, which held two connections. With `run/daemon.json` removed too, it started its own and both ran |
