# Review round 1: 1798039755-one-daemon-holds-a-run-folder

```aicd
target: b4c565261 against origin/release/next
```

This is the work item's first round, so it carries no fact from an earlier round. The merge base is `5ef761397`. The probes ran in a clone at the target, with the Electron the repository pins, 45.3.3. Every start of the app was in the background, on a user data folder of the probe's own.

No finding stands in the hold of the run folder itself. The findings are one missing case, one false sentence of the release note, one instruction to a person that does not work, one start that fails in silence, and two sentences an agent acts on.

## Findings

### 1. No case fails where the running app does not listen for a second open, nor where a failed restart into an update does not take the lock again

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/src/main/main.ts:79`, `apps/desktop/src/main/main.ts:335`, `apps/desktop/src/main/single-instance.ts`, `apps/desktop/test/single-instance.test.ts`
evidence: executed `node scripts/test-in-electron.mjs test/single-instance-app.test.ts test/single-instance.test.ts test/update.test.ts test/background.test.ts` against each of three breaks of `apps/desktop/src/main/main.ts` (`## Probes`); executed `test_tmp_retake.mjs`; read `apps/desktop/test/single-instance-app.test.ts:45`
```

Why it matters: the line `app.on("second-instance", …)` is what issue 1084 asks for. Taken out whole, it leaves all 58 cases of the four files green, and the app a person opens again then shows nothing. With the listener handing on `undefined` in place of the open, the cases stay green too. An agent's start in the background would then bring the person's window forward, which B3 forbids, since a value of another shape is read as an open of a person's.

The built app's case does not see it. It adds a `second-instance` listener of its own, and its running app is in the background, where the module does nothing with an open. The window's coming forward on the screen is Q1's, a person's run after the merge, so nothing holds the listener at a later change. `trail/phases/phase-2.md` lists three seams that no case holds, and this one is not among them.

The third break takes `instance.stays()` out of the update's handler, and the cases stay green. B11 of `frame/design.md` says that no case holds that call and points to Q2, but Q2 asks only about a restart that succeeds. What the call relies on does work: in the probe one process let the lock go twice and asked again, was given it, and then received the open of a second process.

Both wirings can move into the module, where the logic cases reach them. The fix keeps what the two lines of `main.ts` do.

```ts
// apps/desktop/src/main/single-instance.ts. Not typechecked against Electron's `App`.
export interface InstanceLock {
  // … the two methods as they stand, and:
  /** Hears each app that opens on this one's folder. Electron gives the open as the fourth argument. */
  on(event: "second-instance", heard: (event: unknown, argv: string[], folder: string, open: unknown) => void): unknown;
}
export interface SingleInstance {
  // … as it stands, with `stays` replaced by:
  /** Runs the restart into an update and gives its answer. An answer says that the app goes on, so the app asks for the lock again. */
  restarts<T>(restart: () => Promise<T>): Promise<T>;
}
// in singleInstance, with the object it returns named `instance`, and `stays` kept as a function inside it:
lock.on("second-instance", (_event, _argv, _folder, open) => void instance.opened(open));
async restarts(restart) {
  const answer = await restart();
  stays();
  return answer;
},

// apps/desktop/src/main/main.ts: the line `app.on("second-instance", …)` goes, and the handler reads
ipcMain.handle(Channel.restartUpdate, (): Promise<UpdateRestart | null> => instance.restarts(() => update.restart()));

// apps/desktop/test/single-instance.test.ts: the stand-in lock keeps `heard`. One case calls it with
// ({}, [], "/", { background: true }) and expects no call, and with ({}, [], "/", { background: false }) and
// expects FORWARD. The cases of `stays` call `restarts` with a restart that calls `quitsIntoUpdate` and answers.
```

```aicd
verdict: fixed dd8d3e2b3
answer: `singleInstance` registers the `second-instance` listener itself, through the `on` its lock gained, so `main.ts` has no line of its own to lose, and the logic cases hand each open in through that listener with the open as the fourth argument. Taking the listener out and handing on `undefined` are both red in `single-instance.test.ts`. `stays` and its call in the update's handler are kept, in place of the snippet's `restarts`, since a wrapper in the module would leave its call in `main.ts` as unheld as before. A new case of `single-instance-app.test.ts` has Electron's updater say `before-quit-for-update` in the running app, reads that the lock went, asks for the restart through the window's page and reads that the lock is back. It is red without `instance.stays()`, and red without the listener of `before-quit-for-update`, which is now set in every build and not only in one that updates itself. The sentence of `trail/phases/phase-2.md` on three seams no case holds was true of its commit, and at HEAD the window's coming forward on the screen (Q1) is the one left of the three.
```

### 2. The release note says that `pnpm start` shows the Owlery that already runs, and beside an installed Owlery it opens a second app

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798039755-one-daemon-holds-a-run-folder/changelog.md:20`
evidence: executed `git grep -n -F "pnpm start" -- agentory/threads/1798039755-one-daemon-holds-a-run-folder README.md README.ko.md docs`; read `apps/desktop/src/package/package.ts:116`, `apps/desktop/src/package/package.ts:377`, `apps/desktop/package.json:2`
```

Why it matters: the fragment becomes the release's note. An app started from a checkout keeps its user data under the package's name, `@owlery/desktop`, and the packaged app under `Owlery`, so the two hold two locks. A person with the installed Owlery open who runs `pnpm start` gets a second app and not the running one. F9 of `frame/grounding.md` says the same, and `frame/plan.md` *Operational impact* states it rightly for two checkouts. The search printed no other sentence that states it wrongly.

```markdown
- **From a checkout, `pnpm start` shows the app that another `pnpm start` already runs, from whichever checkout.** Pass `--user-data-dir` with another folder to start one beside it. An installed Owlery keeps its data in a folder of its own, so the two run beside each other as before.
```

```aicd
verdict: fixed dd8d3e2b3
answer: The changelog says that `pnpm start` shows the app another `pnpm start` already runs, and that an installed Owlery and a checkout's app run beside each other. `git grep -n -F "pnpm start"` over the work item, both READMEs and `docs` prints no other sentence that says otherwise: `frame/plan.md` *Operational impact* and `frame/grounding.md` speak of checkouts, the two editions of `docs/testing.md` of what builds `dist/`, and the two editions of `docs/architecture.md` of the folder the checkouts share.
```

### 3. A person told to end the background process in Activity Monitor can choose "Quit" there, and a process that does not answer does not end at it

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/main/daemon-client.ts:183`, `apps/desktop/test/daemon-client.test.ts:219`, `agentory/threads/1798039755-one-daemon-holds-a-run-folder/changelog.md:9`
evidence: executed `test_tmp_quit.mjs`; executed `git grep -n -F "Activity Monitor"`; read `apps/desktop/src/daemon/main.ts:79`, `apps/desktop/src/daemon/main.ts:145`
```

Why it matters: this message is the only way out the person is given, and since this work no second daemon starts beside the silent one. Activity Monitor offers "Quit", which sends SIGTERM, and "Force Quit", which sends SIGKILL. The daemon handles SIGTERM in its own JavaScript, so a daemon whose thread stands still never reads it. One that began to stop and hangs ignores a second one (`if (stopping) return`). Those are the daemons this message is about.

In the probe the built daemon under SIGSTOP, and a process with the same kind of handler and a busy thread, both lived 5 seconds after SIGTERM. Both ended at SIGKILL. What the two buttons send was not run here.

```ts
// apps/desktop/src/main/daemon-client.ts:183, and the same words at apps/desktop/test/daemon-client.test.ts:219
const [which, end] = holder === undefined ? ["", "restart the Mac"] : [` It is process ${holder}.`, `end process ${holder} with "Force Quit" in Activity Monitor`];
// changelog.md:9, in place of "end the process with that number in Activity Monitor":
//   end the process with that number with "Force Quit" in Activity Monitor
```

```aicd
verdict: fixed dd8d3e2b3
answer: The window's message, the case that pins it and the changelog name "Force Quit", and the comment of `silentSays` says why. The case is red on the code before. `git grep -n -F "Activity Monitor"` still prints the measurements' comments, which name the tool that shows memory, and `trail/phases/phase-1.md`, which records the words at its own commit.
```

### 4. Owlery opened from Finder on a user data folder it cannot write into ends with no window and no word

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/main/main.ts:74`, `apps/desktop/src/main/single-instance.ts`, `agentory/threads/1798039755-one-daemon-holds-a-run-folder/changelog.md:18`
evidence: executed `test_tmp_unwritable.mjs` with the app of `5ef761397` and of the target; executed `test_tmp_lock.mjs` (P7)
```

Why it matters: Electron answers `false` for a lock it could not make as well as for one a running app has, and the app exits for both with a line on standard error. A person who opens Owlery from Finder or the Dock never sees that line. The probe gave a user data folder whose `run/` stood and whose top could no longer be written. The base's app opened its window there. The target's exits with 0 and shows nothing.

So this is a failure path the work adds. `trail/phases/phase-2.md` grounds it on "The app could not keep a run folder there before either", which holds only where `run/` did not stand yet. B10 of `frame/design.md` tells the build to exit with the line, so that row changes with the fix. The changelog says of a disk that takes no file lock that "the window says why", and a disk on which Electron's lock cannot be made shows no window either.

A disk with no space left may give the same silent end while sessions run in the daemon. That was not run (`## Not judged`), and the check below does not catch it.

```ts
// apps/desktop/src/main/main.ts, in the refusal, before app.exit(0). Electron documents showErrorBox as callable before `ready`.
if (!instance.take()) {
  process.stderr.write(`${refusedSays(userData, process.pid)}\n`);
  // A folder nothing can be written into gives no lock, and then no running app shows its window in this one's place.
  if (!background && !writable(userData)) dialog.showErrorBox("Owlery could not open", unwritableSays(userData)); // NAMES NOT IN TREE: writable, unwritableSays
  app.exit(0);
}
// apps/desktop/src/main/single-instance.ts
/** Whether the user may write into the folder. It asks the folder's permissions and nothing of the disk's space. */
export function writable(folder: string): boolean {
  try {
    accessSync(folder, constants.W_OK);
    return true;
  } catch {
    return false;
  }
}
/** What a person reads where Owlery cannot write into its folder. */
export function unwritableSays(userData: string): string {
  return `Owlery cannot write into its folder ${userData}, so it did not open. Make the folder one you can write, and open Owlery again.`;
}
```

```aicd
verdict: fixed dd8d3e2b3
answer: A refused start reads what Electron's lock left in the folder, in place of the folder's permissions. A running app has the lock where `SingletonLock` names a living process of the person's that is not the start itself and something stands where `SingletonSocket` leads. Otherwise a person's start shows a dialog, and a background start writes the same words on standard error. `test_tmp_left.mjs`, with Electron alone, gave no `SingletonLock` for an unwritable folder and for a lock Electron could not finish, and the old link for a stale lock it could not remove, while a running app's link and socket stood, also once its folder could no longer be written. The words name no cause: they say that the lock was not taken, that no running Owlery of the person's was found to have it, and what to check. One logic case holds each way to tell the two apart, and an app case starts the built app in the background on an unwritable folder. The rule in both editions, the module's comments and the changelog say so. Unverified: that the dialog shows on the screen and that `main.ts` hands it to Electron, which a person's start on such a folder answers, and a disk with no space left. `gaps.md` names the two starts that still show no dialog. The sentence of `trail/phases/phase-2.md` that a person who opens it from the Finder sees nothing was true of its commit, and at HEAD a dialog is shown.
```

### 5. A copy of a running app's user data folder leads a start on it to the original app, against the module's comment and the line the start prints

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/main/single-instance.ts:3`, `apps/desktop/src/main/single-instance.ts:101`, `docs/architecture.md:83`, `docs/architecture.ko.md:83`
evidence: executed `test_tmp_lock.mjs` (P3); executed `git grep -n -i "know nothing of each other\|names a user data folder of its own\|자기 사용자 데이터 폴더"`
```

Why it matters: Electron's lock is three links in the folder, `SingletonLock`, `SingletonCookie` and `SingletonSocket`, and the last names a socket outside it. A copy made while the app runs holds the same three. In the probe a start on such a copy, with its `run/` removed, was refused in 208 ms. Its open goes to the app of the original folder, so a person's start on the copy asks that app to show its window.

The rule tells an agent to name a user data folder of its own, and a copy of a person's folder is one way to get a folder with content. The line that start prints then says to pass `--user-data-dir` with another folder, which is what the agent did. The comment says that two apps on two folders know nothing of each other.

A folder copied or restored after the app ended keeps nobody out: a link that names another host, or this host with a dead process, was taken over at once (P1, P2).

The snippet covers the comment, the line and the rule in both editions. The rule's text in `frame/design.md` *Rule changes* is owed the same words, and `apps/desktop/test/single-instance.test.ts:55` quotes the line.

```text
single-instance.ts:2-4
// single-instance lock, which stands in the user data folder, so two apps
// on two folders know nothing of each other, unless one folder is a copy
// made while an app ran on the other: the copy holds that app's lock. An app
// that is not given the lock exits.

single-instance.ts:101, the last sentence
A start with its own window passes --user-data-dir with another folder. In a copy of a running Owlery's folder, remove SingletonLock, SingletonCookie and SingletonSocket first.

docs/architecture.md:83, after "… because on the folder of a running app it starts nothing."
A copy of a user data folder made while its app runs holds that app's lock, so a start on the copy goes to that app until `SingletonLock`, `SingletonCookie` and `SingletonSocket` are removed from the copy.

docs/architecture.ko.md:83, "… 자기 사용자 데이터 폴더를 지정해 앱을 시작합니다." 뒤
앱이 도는 동안 복사한 사용자 데이터 폴더에는 그 앱의 잠금도 들어 있으므로, 사본에서 `SingletonLock`, `SingletonCookie`, `SingletonSocket`을 지우기 전에는 사본으로 연 앱도 원래 앱으로 넘어갑니다.
```

```aicd
verdict: fixed b23ceffad
answer: The module's comment, the line a refused start prints where a running app has the lock, the rule in both editions and the changelog say that a copy made while an app runs holds that app's lock, and which three links to remove. Each but the printed line limits it to while that app runs, since the round's P2 shows a dead process's lock taken over. The printed line stands only where such an app was found. The searches of the `evidence:` line print the corrected places and `frame/design.md` *Rule changes*, which the orchestrator writes from the diff.
```

### 6. The rule an agent opens to start the app does not say that the start needs a user data folder of its own

```aicd
severity: should
kind: unforeseen defect
location: `docs/architecture.md:817`, `docs/architecture.ko.md:817`
evidence: executed `git grep -n -E "OWLERY_BACKGROUND=1|user-data-dir" -- docs CLAUDE.md README.md`; read `CLAUDE.md` *Where the other rules stand*, `docs/architecture.md:83`
```

Why it matters: `CLAUDE.md` sends an agent that starts the app to *Measure before building*, and the bullet there names `OWLERY_BACKGROUND=1` alone. The new need stands only in *Overall layout*. An agent that follows the first one and runs `OWLERY_BACKGROUND=1 pnpm start` takes the lock of the one folder every checkout shares. The app it started shows nobody a window and answers an open with nothing. So the person's own `pnpm start` ends with no window until the agent's app is stopped. Before this work both ran.

`frame/design.md` *Rule changes* is owed a `- change` item for this bullet. The Korean sentence follows the same place in its edition.

```text
docs/architecture.md:817, after the bold sentence
Such a start also passes `--user-data-dir` with a folder of its own: on the folder every checkout shares it starts nothing where an app runs, and where none runs it keeps a person's own `pnpm start` from opening a window ([Overall layout](#overall-layout)).

docs/architecture.ko.md:817, 굵은 문장 뒤
이때 `--user-data-dir`로 자기 폴더도 지정합니다. 모든 체크아웃이 함께 쓰는 폴더에서는 이미 도는 앱이 있으면 아무것도 시작하지 않고, 없으면 사람이 돌린 `pnpm start`가 창을 열지 못하게 막습니다([전체 구성](#전체-구성)).
```

```aicd
verdict: fixed dd8d3e2b3
answer: The bullet of *Measure before building* in both editions asks for `--user-data-dir` with a folder of the start's own, and says what the shared folder costs each side. `git grep -n -E "OWLERY_BACKGROUND=1|user-data-dir"` still prints `docs/testing.md` *The runs of a work item*, which sends the reader to that bullet for the reason and stays true, commands of the suite and the measurements, whose starts take a folder of their own, and sentences on what an app in the background does.
```

## Confirmations

What matched: the change does what the two issues ask. Two starts of the built daemon at gaps of 0, 50, 100 and 150 ms gave one daemon, a refused one left the folder as it stood, and a second start of the built app exited with no window and no daemon. The round ran the five test files of the change at the target as the ground of its breaks and probes. The way from a second open to the window was read, at `apps/desktop/src/main/main.ts:79` and `apps/desktop/src/main/single-instance.ts#singleInstance`.

What matched: what worked before still works, but for finding 4. The load's replacement of a daemon of another build, the stop of a daemon and the removal of other copies keep their code. A restart into an update lets the lock go before the windows close.

What matched: the tests protect the hold and the app's attach. The round ran no break of the daemon's seams again, since `trail/phases/phase-1.md` names one for each and the test file on each side. The app's two seams are finding 1.

What matched: who can be shut out of a run folder. The hold ends with the process, and the file's content decides nothing, so a copied, restored or older folder starts. A `daemon.lock` that cannot be written fails the start with a line the window shows. A daemon that hangs while it stops now keeps the folder, where before a second one started beside it, and the window then names it (finding 3).

What matched: nothing the daemon starts keeps the hold. The cases hold it for a child process and for a pane's shell that outlives a killed daemon. `gh`, git and a role session start through the same two ways, Node's `spawn` and `node-pty`.

What matched: the attach to a holder that answers late or that is stopping is held by cases. For one of another build, the app reads only that the answer is a `ready`, as before this work, so another protocol changes nothing here.

What matched: no test, script or start of this repository meets the installed app. `apps/desktop/test/built-app.ts:463`, which the screenshot run uses too, and `apps/desktop/src/package/package.ts:408` each pass a folder of their own and start in the background. `pnpm start` uses the checkouts' folder, `@owlery/desktop`, and not the installed app's (findings 2 and 6).

What a frozen app costs: in the probe Electron ended an app under SIGSTOP 20.2 seconds after the second start, and the daemon lived on. The window's page goes with it. The text of a file being edited is handed to the daemon while the person types, so at most what the daemon had not yet answered is lost. Text that stands in the page alone is lost, such as a form not sent and an edit the daemon refused to keep. Before this work the second app opened beside the frozen one, which could recover. No finding stands on it, since the frame's B8 states the end, and a quit loses the text that stands in the page alone too.

Whether a healthy main process can stand still that long: its own synchronous work is small files, the daemon's log at a failed start, and one `statSync` of a path a person clicked, which a dead network drive could hold. A machine out of CPU is the likelier way. `apps/desktop/test/built-app.ts` records an app in the background that got 30 ms of CPU or less in 10 seconds at loads of 46 to 85. The rule says "answers nothing", which covers that case.

`node scripts/file-sizes-notice.mjs --grew origin/release/next` names no file. `apps/desktop/src/main/main.ts` has 367 lines and still wires the main process alone. `apps/desktop/src/main/daemon-client.ts` has 232 and still answers for finding, starting and stopping the daemon.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` prints two lines, both `paired`:

- `single-instance.test.ts:54` with nine cases of other files: it stands, since it alone holds the words of `refusedSays`. The pair is the shape of one call and one comparison.
- `single-instance.test.ts:60` with `:101`: both stand. The first holds that a shown window comes forward and none is made, and the second that a value of another shape is read as an open of a person's.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether a second open brings the window to the front of the screen | `frame/questions.md` Q1 | a person |
| Whether the restart into an update opens the newer app with the lock in place | `frame/questions.md` Q2 | a person |
| Whether a disk with no space left refuses Electron's lock, so the app ends in silence while its daemon runs. The probe needed a small disk image filled to its end, and the machine's automatic check refused the command | `apps/desktop/src/main/main.ts:74` | the orchestrator |
| What a real disk without file locks answers to the daemon's lock and to Electron's | `gaps.md` *Not done* | the orchestrator |
| The rest of the suite and the repository-wide checks | `gaps.md` *Not verified* | the broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs` over `run-folder-hold`, `run-folder-hold-app`, `single-instance-app`, `single-instance` and `daemon-client` (`.test.ts`) at the target, the ground of the breaks | 73 passed |
| The command of finding 1 with `instance.stays();` taken out of `apps/desktop/src/main/main.ts` | 58 passed, no case failed |
| The same command with `instance.opened(undefined)` in place of `instance.opened(open)` | 58 passed, no case failed |
| The same command with the line `app.on("second-instance", …)` taken out | 58 passed, no case failed |
| `test_tmp_lock.mjs`: the built app on a `SingletonLock` that names another host (P1) and this host with a dead process (P2) | Both started, with a daemon in 3.1 s and 1.1 s |
| `test_tmp_lock.mjs` P3: a start on a copy of a running app's folder, its `run/` removed | Refused, exit code 0 after 208 ms |
| `test_tmp_lock.mjs` P4: the running app's lock socket removed, then a second start | Neither app was ended in 60 s |
| `test_tmp_lock.mjs` P5: the running app under SIGSTOP, then a second start | The first ended by SIGKILL after 20,212 ms, and the daemon lived |
| `test_tmp_lock.mjs` P6: a `SingletonLock` whose id is the living daemon's | The app was not refused, and the daemon was alive after 42 s |
| `test_tmp_lock.mjs` P7: a user data folder nothing can be written into | Exit code 0, with the line on standard error |
| `test_tmp_unwritable.mjs`: the same with `run/` standing, for the app of `5ef761397` and of the target | The base's opened its window, the target's exited with 0 |
| `test_tmp_retake.mjs`: Electron alone, two releases, a second ask, then a second process | The second ask was given, the second process was refused and its open arrived. No line after `app.exit(0)` ran |
| `test_tmp_quit.mjs`: SIGTERM, then SIGKILL, to the built daemon under SIGSTOP and to a process with a busy thread | Both lived 5 s after SIGTERM and ended at SIGKILL |
