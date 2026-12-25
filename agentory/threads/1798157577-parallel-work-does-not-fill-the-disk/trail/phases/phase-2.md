# Phase 2: 1798157577-parallel-work-does-not-fill-the-disk

## What this phase found

**Choices the frame left to the build**, for the proofer.

- *The sentence of the row "Disk kept free"* (`apps/desktop/src/shared/machine.ts#diskKeptFreeSays`) names the default, the three readers the number has today, and that 0 holds nothing back. N1 also has it say that a stage waits while less is free. No stage waits before phase 3, so the sentence does not say it yet.
- *The row's place*: after "Heavy commands at once" and before "Hold runs at usage", as the item of `## Rule changes` lists them.
- *The refusal*: "The disk kept free is a whole number of gigabytes from 0.", in the dialog and from the daemon.

**Gaps of the frame filled**, for the proofer.

- *A number whose bytes are more than a number holds.* H1 sets no upper bound, and such a number's bytes would reach a window as null. `apps/desktop/src/shared/machine.ts#keptFreeBytes` gives the largest number in place of them.
- *When a ready worktree meets a changed number.* The keeper reads the number where it reads the cap on worktrees: at a plan, after a fetch of a base, after a creation took the ready worktree, at its start and at the turn-on. A change alone wakes it no more than a change of that cap does, so the sentence of one that is held can name the earlier number until the next of these reads.

**A stored value.** Absent, the number is 10. 0 and one larger than the disk are kept as they are. A negative one, a fraction, a text and null read as none set. The limits beside it are kept, and the file is set aside as for any value the daemon refuses.

**The readers of the 10 GB (R3).** The search of R3, run after the change, prints no `KEEP_FREE_BYTES`. The places left that say 10 GB are the default itself in the two editions of `README.md` and in the comment of `diskKeptFree` in `apps/desktop/src/shared/protocol-machine.ts`, the dated measurement, and cases whose number is the default or their own. A search of `apps/desktop/src` and `scripts` for the number written in bytes (`10e9`, `1e10`, `10_000_000_000`) finds no other reader.

**The item of `## Rule changes` on the queue's line** ("says what the session waits for") waits for phase 3 with the two `add` items and those on "Waiting for disk space".

**N1 and N3 on the real path.** The built app was started twice on one folder of its own data, with the machine's real reading and no `OWLERY_MACHINE`. The row showed 10. A Save of 250 wrote `{"diskKeptFree":250}`, a new daemon showed 250, and "Use the default" with a Save showed 10 and wrote `{}`. Of N2, the built-app case of the form's warning ran at the default alone. That each reader takes another number is held by cases: the plan and the proposal from a running daemon, and the sentences of the form and of the ready worktree's hold from what the daemon sends.

**For phase 3.** The number in force is `worktrees.keepFreeBytes` of `MachineSubject.machineNow()`. `takeCaps` calls `drainQueue` after it takes any change, so a lowered number starts what waited with no further call. The row's sentence, its case in `apps/desktop/test/machine.test.ts` and its text in `apps/desktop/test/machine-dialog.test.ts` gain the wait.

**Mutants.** Each reader, the bounds of the refusal, the default, the key of the store and the row were broken, one at a time. Each line gives the mutated file, put in here, and the totals its run printed last:

```
agentic mutate apps/desktop/src/shared/machine.ts: 7 mutants, 7 red, 0 SURVIVED, 0 with no verdict (24.4s)
agentic mutate apps/desktop/src/daemon/machine.ts: red: the cases failed against the mutation (exit 1) (6.0s)
agentic mutate apps/desktop/src/renderer/view/machine.ts: red: the cases failed against the mutation (exit 1) (6.9s)
agentic mutate apps/desktop/src/daemon/daemon-machine.ts: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (85.0s)
```
