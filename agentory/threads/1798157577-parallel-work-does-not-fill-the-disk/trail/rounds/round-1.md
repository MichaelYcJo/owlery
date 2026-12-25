# Review round 1: 1798157577-parallel-work-does-not-fill-the-disk

```aicd
target: 70f4e6d70 against release/next
```

## Findings

### 1. A release's session that waits for the disk is told to the person as one that runs

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/renderer/view/release-proposal.ts:134`, `apps/desktop/src/renderer/release-dialog.ts:242`, `apps/desktop/src/daemon/daemon-release-number.ts:175`, `apps/desktop/src/daemon/daemon-release-number.ts:194`, `apps/desktop/src/daemon/daemon-release-settle.ts:234`, `apps/desktop/src/renderer/view/machine.ts`
evidence: read `apps/desktop/src/daemon/daemon-release-proposal.ts:223`, `apps/desktop/src/renderer/view/release-proposal.ts:24`, `apps/desktop/src/renderer/view/release-proposal.ts:134`, `apps/desktop/src/daemon/release-number.ts:142`, `apps/desktop/src/daemon/daemon-release-number.ts:175`, `apps/desktop/src/daemon/daemon-release-number.ts:194`, `apps/desktop/src/daemon/release-settle-judgment.ts:163`, `apps/desktop/src/daemon/daemon-release-settle.ts:234`, `apps/desktop/src/renderer/view/machine.ts:104`
```

Why it matters: the hold covers each headless session, those begun for a repository and no work item among them (`apps/desktop/src/daemon/daemon-role-sessions.ts:662`). Three of them have a sentence in the window that a person reads while they wait, and none of the three reads that the session is queued:

- "Propose the number and the order" in the dialog "Open a release" says "Owlery is asking the orchestrator for the release's number and the order of its issues." for as long as the ask stands.
- A release's close says "The orchestrator is proposing the release's number from the pull requests that merged into its branch, and the close waits for its answer".
- A release's settle says "A settler's session writes the rule changes and decides the open rows".

With less free than is kept free, no session has started, and these sentences stay until somebody frees space or lowers the number. Under the cap on agents the same wait ended by itself, since what held the place ended. This one can need the person, and the person is shown work that goes on. The words "Waiting for disk space" stand only in the Machine dialog, where such a session has an empty title and "Orchestrator, judgment" under it, so a person who presses "Propose" has no reason to look there. D2 of `frame/design.md` gives words to a held work item alone, though D1 holds "a judgment for a release" too.

The window holds what it needs: `held.machine.agents.queue`, `held.machine.diskKeptFree.holds` and each session's `workItemId`, `NO_WORK_ITEM` for these.

```ts
// apps/desktop/src/renderer/view/machine.ts
/** What a sentence of a release adds while a session of no work item waits for disk space, or null where none does. */
export function releaseDiskSays(machine: Machine | null, headless: readonly HeadlessInfo[]): string | null { // NAME NOT IN TREE
  const disk = machine?.reading.disk ?? null;
  if (machine === null || disk === null || machine.diskKeptFree?.holds !== true) return null;
  if (!machine.agents.queue.some((id) => headless.some((info) => info.id === id && info.workItemId === NO_WORK_ITEM))) return null;
  return `Waiting for disk space: ${freeWords(disk.freeBytes)} of the worktrees' disk is free, and ${diskWords(machine.worktrees.keepFreeBytes)} is kept free. Free some space, or lower "Disk kept free" in the Machine dialog, and it goes on with no other press.`; // diskWords is not exported today
}
// release-dialog.ts: while an ask runs, `releaseDiskSays(...) ?? says` under the press.
// The release's row and view: the same sentence in place of the close's, where the close waits for the number's or the settler's session.
// Each is drawn again at a `machine` message, and each needs a case.
```

```aicd
verdict: fixed 955f96210
answer: The ask for a release's number and order, and the sessions that judge a release's number and its settle at its close, now say the foot's sentence in the place of the one that says the session works, with "the session" for "the stage". The sentence stands once, in `apps/desktop/src/shared/machine.ts#diskHoldSays`, and `apps/desktop/src/renderer/view/machine.ts#stageDiskSays` decides for a work item and for a release. The round's fix looked for any waiting session of no work item, so one release's wait would have shown on another; the session now carries what it was begun for, the optional `HeadlessInfo.begunFor` (H3 of `frame/design.md`), and only that ask or that release's row says it. D11 and H3 of the frame, both editions of the two documents and the changelog say so. Each case was red with its change taken out: the view's, the daemon's for the number and the settle, and two in the built app for the ask and the row. One mutant survived at first, the read of the queue in `stageDiskSays`, and an earlier ask that ended, listed first, now turns it red. Under the cap on agents alone these sentences stay as they were.
```

### 2. The Machine dialog says as much is free as is kept free while it says that sessions wait for disk space

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/shared/machine.ts:233`, `apps/desktop/src/shared/machine.ts:211`, `apps/desktop/src/daemon/ready-worktree.ts:99`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_round1.test.ts` in `apps/desktop` (P1 of *Probes*); `git grep -n -F "diskWords(" -- apps/desktop/src`
```

Why it matters: from 9.95 GB to just under 10 GB free, with the default number, the dialog reads "10 GB free of 494.4 GB on the worktrees' disk", "Disk kept free" shows 10, and the sessions stand under "Waiting for disk space". The foot of the same work item says 9.9 GB. The person sees no lack, and two figures for one disk. The build knew the fault and gave the foot alone a figure that is rounded down: the comment of `apps/desktop/src/shared/machine.ts#freeWords` says "so a disk that holds a session back never reads as having free what is kept free". The dialog is the place the foot sends the person to. The sentence of a ready worktree that is held has it too: "The disk would fall under the 10 GB kept free: 10 GB free."

The search lists each call of `diskWords` in the source. The ones on a free figure that stand beside the number are the reading's, the worktrees' proposal's and the form's warning. The form's stays right either way, since it subtracts what the worktree takes, and is changed with the others so that one disk has one figure. `apps/desktop/src/daemon/ready-worktree.ts#gigabytes` is a second unit of the same rounding.

```ts
// apps/desktop/src/shared/machine.ts: the free figure of readingSays, worktreesSays and planWarning
${freeWords(reading.disk.freeBytes)} free of ${diskWords(reading.disk.totalBytes)} on the worktrees' disk
// apps/desktop/src/daemon/ready-worktree.ts#heldBy: `freeWords(disk.freeBytes)` for what is free, `gigabytes(disk.keepFreeBytes)` for what is kept.
// The cases on 25_088_950_272 bytes then read "25 GB" where they read "25.1 GB" today:
//   git grep -l -F "25.1 GB" -- apps/desktop
// A new case: readingSays at 9.96e9 free says "9.9 GB free".
```

```aicd
verdict: fixed 05add6e0d
answer: Every sentence that names the free disk takes `apps/desktop/src/shared/machine.ts#freeWords`, rounded down: the dialog's reading, the worktrees' proposal, the form's warning, the ready worktree's hold and the foot. The second unit of the same rounding, `gigabytes` of `apps/desktop/src/daemon/ready-worktree.ts`, is gone. The cases at 9.96 GB free were red against the code before. `git grep -n -F "diskWords(" -- apps/desktop/src` still prints its definition and the calls on what is kept free and on the disk's whole size, which are no free figure.
```

### 3. The figure the hold goes by is not the one the Mac shows as available, and no text a person reads says so

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/shared/machine.ts:81`, `apps/desktop/src/shared/machine.ts:164`, `agentory/threads/1798157577-parallel-work-does-not-fill-the-disk/changelog.md`
evidence: executed `df -k /System/Volumes/Data`, and a read of `NSURLVolumeAvailableCapacityKey` and `NSURLVolumeAvailableCapacityForImportantUsageKey` of the same volume through `osascript -l JavaScript` (*Probes*)
```

Why it matters: the daemon reads `statfs`, which leaves out the space macOS frees by itself when something needs it. On the machine of this round the read gave 451.9 GB and macOS's own figure for what a program may still write 482.4 GB, 30.5 GB more, which is three times the number kept free by default. On a Mac with that difference the hold stands while macOS counts 40 GB as available. The person then reads "8.2 GB of the worktrees' disk is free. Free some space", and may take it for a fault or remove files for nothing. Before this work the figure fed a proposal and a warning. Now it stops every chain from the first start of this build. `frame/grounding.md` F15 names the difference as `unverified` and no row of `gaps.md` holds it, so nothing carries it to the person. That the Finder's "available" is the larger figure is `unverified` here, and the orchestrator can read it in the Finder.

To read the statfs figure is right, since what macOS can clear is not there when a clone writes. The words are what is owed. The comment of `diskWords`, "A disk's bytes as the Finder names them", is about the unit alone and should say so.

```ts
// apps/desktop/src/shared/machine.ts#diskKeptFreeSays, before "0 holds nothing back."
"Space that macOS can clear by itself does not count as free here, so the Finder may show more."
// #diskWords
/** A disk's bytes in the decimal gigabytes the Finder counts in, to one place. */
```

```md
<!-- changelog.md, `## What to know`, the first point -->
- On a Mac with less than 10 GB free, the next stage of each chain that runs an agent waits from this version's first start, until you free space or lower "Disk kept free". Space that macOS can clear by itself does not count as free, so the Finder may show more than Owlery does.
```

The sentence of `diskKeptFreeSays` stands again in `apps/desktop/test/machine.test.ts` and `apps/desktop/test/machine-dialog.test.ts`.

```aicd
verdict: fixed 7bdf4ea0f
answer: The sentence at the hold says "8.2 GB of the worktrees' disk is free, not counting what macOS can clear by itself, and 10 GB is kept free", in the foot and for a release alike. The dialog's row says "What macOS can clear by itself does not count as free, so macOS may show more.", and the changelog and both editions of `docs/architecture.md` say it too. No text names the Finder's figure, which nobody has read; "macOS may show more" rests on the round's read of the volume's two capacity keys. The row's wording is not the round's: that one made the Machine dialog taller than the app's own window and turned three cases of `apps/desktop/test/machine-dialog.test.ts` red, so the row's sentence was shortened and the dialog fits again. The comment of `diskWords` speaks of the unit alone. The cases of the sentences were red against the code before. The foot's sentence that `trail/phases/phase-3.md` quotes is the earlier one.
```

### 4. No case holds the two lines of the machine whose mutants survived, and both are needed

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-machine.ts:265`, `apps/desktop/src/daemon/daemon-machine.ts:400`, `apps/desktop/test/disk-hold.test.ts:148`
evidence: executed `node scripts/test-in-electron.mjs test/disk-hold.test.ts -t D6` with each line taken out, twice each: green; `node scripts/test-in-electron.mjs test/test_tmp_round1.test.ts` with both taken out: P2 and P3 red, and green at the target (*Probes*)
```

Why it matters: the phase 3 record left open whether the lines should stay. They should. With the lists at rest, which is how a machine stands while one long session holds the last place:

- Without `settleDiskReads` in `takeCaps`, a number raised above what is free tells every window that the disk holds the queue, and no timer reads the disk after that. The window went on saying so with the disk free again.
- Without the ask in `readMachineNow`, one window's read finds the disk low and tells that window alone. The other window went on saying that the session waits for the machine.

Neither leaves a session that never starts, since the end of the session that holds the place asks the queue. Each leaves a false word in a window. The case D6 passes without either line because the lists still change from the sessions' starts within its time, and `ClientsSubject.broadcastInbox` asks the queue at each change.

```ts
// apps/desktop/test/disk-hold.test.ts: in D6, after the first `tells(c, false, [waits.id])`, wait until the lists rest.
const inboxes = (): number => c.messages.filter((m) => m.type === "inbox").length;
for (let before = -1; before !== inboxes(); ) {
  before = inboxes();
  // A wait that measures time on purpose: a change of the lists asks the queue by itself, and hides what the case is on.
  await pause(700, "no change of the lists");
}
// Then: `readMachine` from `c` alone, and `tells(each, true, [waits.id])` for each of `both`;
// and after the number raised to 30 and `at.free = 35`, `tells(each, false, [waits.id])` for each of `both`.
// Shown red with each of the two lines taken out alone.
```

```aicd
verdict: fixed 4757d6141
answer: Both lines stay. D6 waits until the lists rest, then holds that every window is told of the disk after one window's read and after a raised number, and that the disk is read again from then on. With the round's wait alone both mutants still survived: the watch of the commits sent the lists again about three seconds later and asked the queue. The case now keeps that watch out with `commitPollMs`, and each line taken out alone turns it red. The sentence of `trail/phases/phase-3.md` that no case tells the two lines apart is no longer so.
```

## Confirmations

What matched: the change does what the issue asks of a session's start, by its own words of what the daemon "could do". The free disk is read while a session is held and before each start, a session is held under the number, and the work item's line, its view's foot and the Machine dialog say so. The hold of a heavy command and of a creation, and the list of what holds the disk, are cut with their grounds in the frame's *Scope*, the changelog names the first two, and the issue has no Done when.

What matched: what worked before still works. A session with a place and a disk that is free starts as before, a queue under the cap keeps its order, and a daemon given no reader holds nothing (`apps/desktop/src/daemon/daemon-role-sessions.ts:662-692`).

What matched: the tests protect the seams the diff touches, finding 4 excepted. The wiring of the look at each read of a held disk (`apps/desktop/src/daemon/daemon-wiring-sessions.ts:36`), which no claim of the build named, was broken and a case failed. The other seams are held by the build's mutation claims.

What matched: no folder that is not ours, or that is in use, was found to go. A link in the place of a folder or of `scratch/` stays, and `rm` follows none inside. A folder of this daemon stays in `given` from the same turn of the event loop that made it until its removal ended. The names are read before the processes. The adapter gives the folder to the process as the argument of `--add-dir`, and the read is `ps` with no cut of the line. A second daemon cannot start while the first holds the lock, and a build before the lock is told by the process `daemon.json` named, read before the new daemon writes that file. A process id given to another process keeps folders and removes none. What can lose files is a command that outlived its session and names the folder nowhere, which the frame states and which is so at each session's end today.

What matched: a shared clone survives the removal of its worktree and a `git gc --prune=now` of the repository. It broke only once the branch was deleted, its reflog expired and the objects pruned, and Owlery runs none of these while a session works.

What matched: no wait was found that nothing ends. The timer runs from every path that leaves a session held. A read that throws or gives no disk starts what waits. A lowered number, a freed disk, a stop and a delete each ask the queue. The queue's order lets no later session pass an earlier one. The volume read is the worktrees' folder's, or that of the nearest folder above it that stands.

What matched: the choice that "Start now" does not pass the disk. It ends the hold on the usage limit, whose words it stands under, and the foot then says at once what holds the stage and the two ways on. The number is the one way past the disk, and it answers for every later stage too. A pass for one stage would add a clone to a disk that has no room.

What matched: the choice that a waiting session keeps the daemon with no window open. The daemon alone starts the session, and an exit lost one that belongs to no chain. The app already counts a queued session as one that runs (`apps/desktop/src/main/daemon-client.ts#runsNothing`), so the two now agree. The cost is one `statfs` and one listing of a folder every 15 seconds, and one `ps` where a left folder stands.

What matched: the number. 0 holds nothing, a fraction, a negative and a text are refused by the window and the daemon in one sentence, a number over the disk's size is taken and the foot names it beside what is free, and the unit stands in the row's sentence.

One subject: `apps/desktop/test/role-session.test.ts` it holds what a role session is given and may do, and the change rewrote the clone command its stand-in runs.

The lines of `case-candidates.mjs`, each case stands:

- `gated`, `apps/desktop/test/role-session.test.ts:736`: it runs the person's own CLI in its real sandbox, which the run `role:refusal` asks for, and the phase 1 record names its three runs.
- `paired`, `apps/desktop/test/machine.test.ts:301` with `:321` and with `:311`: each holds another key of `limits.json`, which a break of that key alone reaches.
- `paired`, `apps/desktop/test/machine.test.ts:181` with `apps/desktop/test/names.test.ts:37`: a sentence and a random draw, alike in length alone.
- `paired`, `apps/desktop/test/machine.test.ts:369` with the cases of the accounts, the budgets, the line comments and the measures: each holds another store without a run folder.
- `unasserted`, `apps/desktop/test/machine-dialog.test.ts:559`: its waits compare the line, the whole foot and the label with their texts, and throw where one does not come.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether a shared clone still reads the repository's objects once the launch refuses more places (#285) | `agentory/threads/1798157577-parallel-work-does-not-fill-the-disk/gaps.md` *Not verified*, item 2 | the orchestrator, once that work has come in by a merge of the base |
| The whole suite, the lint and the typecheck, and the built-app cases of the dialog, which this round did not run | `agentory/threads/1798157577-parallel-work-does-not-fill-the-disk/gaps.md` *Not verified*, items 1, 3 and 4 | the broad run |

## Probes

`<scratch>` is this round's scratch folder. Each run of the suite stood in `apps/desktop` of a clone there at the target.

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_round1.test.ts`, a probe of three cases on a daemon with a disk of the probe's own | 3 passed. P1, 9.96 GB free: the dialog's reading "10 GB free of 494.4 GB", its label "Waiting for disk space", the foot "9.9 GB of the worktrees' disk is free, and 10 GB is kept free". P2 and P3, the lists at rest and one session under a cap of 1: a raised number and one window's read both reached every window, and the disk was read again |
| the same with `test/disk-hold.test.ts`, with the two lines of finding 4 taken out and `lookForLeftFolders` of `daemon-wiring-sessions.ts` made to do nothing | P2 and P3 failed. D6 failed. "stays up with no window open while a session of no chain waits, and looks at each read" failed on the left folder |
| `node scripts/test-in-electron.mjs test/disk-hold.test.ts -t D6`, with `settleDiskReads` out of `takeCaps`, then with the ask out of `readMachineNow`, twice each | passed all four times |
| `git clone --shared` of a linked worktree in `<scratch>`, then `git worktree remove`, `git gc --prune=now` and `git fsck --full` in the clone | the clone was whole. With the branch deleted, the reflog expired and a second `git gc --prune=now`, `fsck` named a missing blob |
| `df -k /System/Volumes/Data`; `osascript -l JavaScript` reading the volume's two capacity keys | 451.9 GB by `statfs`; 451.9 GB and 482.4 GB by the two keys |
