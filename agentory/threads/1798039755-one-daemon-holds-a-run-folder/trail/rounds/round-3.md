# Review round 3: 1798039755-one-daemon-holds-a-run-folder

```aicd
target: 8dab2dfa2, fixes 14f2ab561..8dab2dfa2
```

This is the verifying round of round 2's two closes, by the proofer that wrote rounds 1 and 2. The range holds a merge of the base, `8dab2dfa2`, whose resolution changes nothing. The code reviewed is that of `b11c0d83d`, `74eeffe8c` and `dc9d6751a`. The probes ran in a clone at the target, each start in the background on a folder of the probe's own, and no dialog was shown.

Both closes hold and the round leaves nothing open. What comes due is the orchestrator's: its runs on the real path, then the broad run.

Two chains of findings stood at their second finding before this round: round-1#4 with round-2#1, and round-1#5 with round-2#2. Neither has a third.

## Findings

None.

## Confirmations

```aicd
confirms: round-2#1
```
What holds: the refused start reads the lock's socket and neither `SingletonLock` nor a process id (`apps/desktop/src/main/single-instance.ts:126`). In 10 pairs of starts at one moment the refused one gave no dialog, and a third start on each folder gave none either and was heard by the running app. The pairs 1 and 2 ms apart gave no dialog in any of 20. The close's `answer:` lists what the replaced lines handled and each path of the unit, and the cases it names are in `apps/desktop/test/single-instance.test.ts` and `apps/desktop/test/single-instance-app.test.ts`.

```aicd
confirms: round-2#2
```
What holds: the line, the rule in both editions and the changelog say to remove `run/` whole beside the three links. The crafter's ground for going past the snippet is right, by reading. The store reads a chain stored `running` as one the daemon's end cut. `apps/desktop/src/daemon/daemon-chain-start.ts#resumeCut` then takes the stage's stored process id and start time. `endCut` compares that time with what `ps` prints for the id and signals the process's group where they agree. On a copy they agree, since the original's stage still runs. A daemon of the copy would so end the original's stage and start the chain in the same worktree. That was not run, as asked.

What matched: what a refused app does while it asks. `main.ts` goes on past the refusal, and what stands at its top level makes objects, reads whether files stand, takes `OWLERY_OPENER` out of the environment and sets the activation policy. It starts no timer, no child and no daemon and writes nothing. The run folder, the channels, the menu, the window, the updater's look and its listener, and the `activate` listener all stand in `whenReady`'s callback behind the guard. Two listeners stand outside it. `window-all-closed` has no window to fire for. `before-quit` lets go a lock this app does not have. The app registers no `open-url` and no `open-file`.

What matched: a refused start ends by itself, also in the background. Six on the folder of the running built app ended with 0 after 186 to 213 ms and changed no file of that folder. One on a folder it cannot write into ended with 0 after 1.2 seconds, left none of its two helper processes and wrote nothing there. With the guard taken out, the case of B10 on the built app is red.

What matched: an app that is just starting or just quitting. The first is covered by the pairs above. Where the running app let its lock go at 0 ms after it heard the open, the second start gave the dialog in 3 of 6, and at 1 ms in 1 of 6. The dialog's words hold there, since no Owlery runs by then and they say to open it again. At 5, 20 and 100 ms it gave none in all 18, and then a person gets neither a window nor a dialog, since the app they reached is going. The open came before the quit began, so no sentence of the changelog is false for it. The nit below names the one record that counts these states.

What matched: the merge brought the work of issues 1876 and 1894, in the daemon's terminal input and in the bring-up of a branch to its base. Neither touches the two locks, the app's start or a sentence of this work.

What matched: the changed sentences of both editions, `changelog.md`, `gaps.md`, `pr.md` and B10, but for the nit. "It then starts with empty lists" holds, since the lists stand in `run/`.

No finding, but for whoever next writes there: a folder copied after its app quit, while its daemon still runs sessions, holds no lock, so a start on the copy is not refused and prints nothing. Its `run/daemon.json` leads to that live daemon all the same. The rule's sentence on `run/daemon.json` is true of such a copy, but it follows a sentence on a copy made while an app runs.

`node scripts/file-sizes-notice.mjs --grew origin/release/next` names no file.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` prints one line, `paired`, of the two cases of `single-instance.test.ts` that round 2 judged: the shown window that comes forward, and a value of another shape read as an open of a person's. Both stand on the same grounds, since each fails for a break the other passes.

## Nits

| What differs | Location |
|---|---|
| "`gaps.md` holds the one state in which a person still reads nothing": an app that begins to quit within a moment of hearing the open is a second one. Words that hold: "`gaps.md` holds a state in which a person still reads nothing" | `agentory/threads/1798039755-one-daemon-holds-a-run-folder/frame/design.md:46` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the dialog shows on the screen, and whether the app ends once it is closed | `frame/questions.md` Q3 | a person |
| Whether a second open brings the window to the front of the screen, and whether the restart into an update opens the newer app | `frame/questions.md` Q1 and Q2 | a person |
| What a start does on a disk with no space left | `gaps.md` *Not done* | the orchestrator |
| That a connection to a stopped listener with a full queue opens or is refused at once, which the comment of `refusedSays` states from the crafter's probe. The round did not run it again | `apps/desktop/src/main/single-instance.ts:119` | the inspector, by the close of round-2#1 |
| The rest of the suite and the repository-wide checks | `gaps.md` *Not verified* | the broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/single-instance-app.test.ts test/single-instance.test.ts` at the target, the ground of the break | 32 passed |
| `node scripts/test-in-electron.mjs test/single-instance-app.test.ts` with `if (refused) return;` out of `apps/desktop/src/main/main.ts` | Red: the case of B10 on a folder it cannot write into |
| `test_tmp_r3.mjs`: Electron alone with the target's `refusedSays`, 10 pairs of starts at each gap, then a third start | 0 ms: one lock and no dialog in 10. 1 ms: both got the lock in 8, one lock and no dialog in 2. 2 ms: one lock and no dialog in 10. The third start gave no dialog and was heard in all 30 |
| `test_tmp_r3.mjs`: a second start, with the running app letting the lock go after it heard the open, 6 runs at each time | The dialog in 3 at 0 ms, in 1 at 1 ms, and in none at 5, 20 and 100 ms |
| `test_tmp_r3.mjs`: six starts of the built app on the folder of a running one, with each file's inode, size and time compared | Each ended with 0 after 186 to 213 ms, and no file changed |
| `test_tmp_r3.mjs`: the built app on a folder it cannot write into | Ended with 0 after 1,201 ms, two helper processes while it asked and none after, and an empty folder |
