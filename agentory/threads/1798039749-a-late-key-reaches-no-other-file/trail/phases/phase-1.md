# Phase 1: 1798039749-a-late-key-reaches-no-other-file

## What this phase found

The frame held against the tree but for the two departures below, and no gap of it was filled.

Departures from the frame:

- The case of S5 finds the processor time under a tenth of the stretch, and not under half of it. A queue that tried its write at each turn of the event loop spent about 0.4 s of a stretch of 1 s, so it passed the frame's bound. The queue of this phase spent about 4 ms of it. node-pty's write spent the whole stretch. Judged against `docs/testing.md` *The layers*, by which a case fails when the behaviour its title names breaks.
- One case stands outside `apps/desktop/test/pty.test.ts`, in the new `apps/desktop/test/terminal-input.test.ts`: a write that fails for another reason than a full terminal throws nothing and keeps nothing, which is a `chosen` row of `frame/plan.md`. A throw there would reach the daemon from a message handler or a timer. The case needs no terminal, so it stands in the layer `logic`, as `docs/testing.md` *The layers* asks.

Choices taken from `left to the build` rows of `frame/plan.md`:

- The first and the longest wait: 1 ms and 50 ms. Each refusal in a row doubles the wait, and a write that takes bytes sets it back.
- How the queue learns that the terminal is closed: it reads `destroyed` of node-pty's socket before each write. The queue is `TerminalInput` in `apps/desktop/src/daemon/terminal-input.ts`.
- How the cases drive their process: `heldPool`, `filesUpTo`, `readySession` and `waitingBytes` of `apps/desktop/test/pty.test.ts`. Two cases that stood there, on the kill of a stopped session and of one that has ended, now call the first two in place of their own copies, with their assertions unchanged.
- Places outside the policy root that say how a key is written: the comments of `apps/desktop/src/daemon/pty.ts` on `TerminalSession.write`, on `TerminalSession.kill` and in the constructor, and one comment in `apps/desktop/test/pty.test.ts`, on the stop that the kill's case writes past the queue.

No case holds that the wait goes back to 1 ms once bytes are taken, nor that a try makes one write and not several. Both are matters of time, for which S6 asks the probe's count and no case.

The cases of S1, of S3's first half and of S5 were seen red against the code before the change:

```
agentic red --from 105dc7fb3 --tests "pnpm -C apps/desktop exec node scripts/test-in-electron.mjs test/pty.test.ts -t 'typed as the pane ends'" apps/desktop/src/daemon/pty.ts
agentic red: red (exit 1 with the paths as 105dc7fb3 holds them, exit 0 at HEAD 28e12ee53; 0 of 1 paths did not stand at 105dc7fb3, and 0 files of HEAD's were taken out; 2.7s)
```

```
agentic red --from 105dc7fb3 --tests "pnpm -C apps/desktop exec node scripts/test-in-electron.mjs test/pty.test.ts -t 'typed just before a kill'" apps/desktop/src/daemon/pty.ts
agentic red: red (exit 1 with the paths as 105dc7fb3 holds them, exit 0 at HEAD 28e12ee53; 0 of 1 paths did not stand at 105dc7fb3, and 0 files of HEAD's were taken out; 2.5s)
```

```
agentic red --timeout 1500 --from 105dc7fb3 --tests "pnpm -C apps/desktop exec node scripts/test-in-electron.mjs test/pty.test.ts -t 'spends little processor'" apps/desktop/src/daemon/pty.ts
agentic red: red (exit 1 with the paths as 105dc7fb3 holds them, exit 0 at HEAD 41c42524e; 0 of 1 paths did not stand at 105dc7fb3, and 0 files of HEAD's were taken out; 22.9s)
```

The seams of `apps/desktop/src/daemon/pty.ts` were seen red when broken: the check of the open terminal (S2), Control-Q written past the queue (S3's second half), the kill's call of the queue, and `TerminalSession.write`'s call of it (S1). `<scratch>` is the builder's scratch directory:

```
agentic mutate apps/desktop/src/daemon/pty.ts --out <scratch>/mut-pty --tests "pnpm -C apps/desktop exec node scripts/test-in-electron.mjs test/pty.test.ts --bail 1" --replace 'closed: () => _socket.destroyed' 'closed: () => _socket.destroyed && false' --replace 'this.input.write("\x11");' 'try { process.getBuiltinModule("node:fs").writeSync((this.proc as unknown as { fd: number }).fd, "\x11"); } catch {}' --replace 'this.input.write("\x11");' '' --replace 'this.input.write(data);' 'this.proc.write(data);'
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (48.3s)
```

The units of `apps/desktop/src/daemon/terminal-input.ts` were seen red when broken: the rest of a write the terminal took in part left out (S4), a throw and a drop at each refusal, no try after a write that left bytes, the drop at the close taken out, and the check of the close taken out:

```
agentic mutate apps/desktop/src/daemon/terminal-input.ts --out <scratch>/mut-input --tests "pnpm -C apps/desktop exec node scripts/test-in-electron.mjs test/terminal-input.test.ts test/pty.test.ts --bail 1" --replace 'this.waiting[0] = bytes.subarray(taken)' 'this.waiting.shift()' --replace 'setTimeout(() => this.try(), this.wait)' 'setImmediate(() => this.try())' --replace 'if (!this.scheduled) this.try()' 'this.try()' --replace 'if ((error as NodeJS.ErrnoException).code !== "EAGAIN") {' 'if ((error as NodeJS.ErrnoException).code !== "EAGAIN") { throw error;' --replace 'if ((error as NodeJS.ErrnoException).code !== "EAGAIN") {' 'if (true) {' --replace '<the last three lines of TerminalInput.try>' '' --replace 'if (this.terminal.closed()) { this.waiting.length = 0;' 'if (this.terminal.closed()) {' --replace 'if (this.terminal.closed()) {' 'if (false) {'
agentic mutate: 8 mutants, 6 red, 2 SURVIVED, 0 with no verdict (94.6s)
```

The two that survived are a try at each turn and a try added by each key that waits. The case of S5 was tightened for them, and both were seen red after:

```
agentic mutate apps/desktop/src/daemon/terminal-input.ts --timeout 1500 --out <scratch>/mut-input4 --tests "pnpm -C apps/desktop exec node scripts/test-in-electron.mjs test/pty.test.ts --bail 1" --replace 'setTimeout(() => this.try(), this.wait)' 'setImmediate(() => this.try())' --replace 'if (!this.scheduled) this.try()' 'this.try()'
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (232.8s)
```

Runs of the *Verified by* cell, on macOS, in `apps/desktop`:

- executed: `node scripts/test-in-electron.mjs test/daemon-panes-sessions.test.ts test/pty.test.ts test/terminal-input.test.ts`, 30 passed.
- executed: `OWLERY_BACKGROUND=1 pnpm run test:app`, 64 files passed and 12 skipped, 480 cases passed and 20 skipped.
- executed, both *Done when* items, with a `Daemon` in the test runner's process, a client over its socket and every thread of that process's pool held. A pane of `/bin/zsh -l` with an empty `ZDOTDIR` was sent a key and closed, a file took the number, and it was empty 300 ms after the pool was free. The code before the change left `k` in that file. A pane of `/bin/zsh` that goes on printing was sent Control-S and closed, and its process ended within 104 ms. It ended there on the code before the change too, so this run does not tell the two apart, and the case of S3's first half does.
- executed, S6 through that daemon and client: a paste of 1,012,891 bytes, in which each number is followed by two Korean characters and an emoji, and then a key. The program read all of it in order in 13 pastes of 13, in 83 to 177 ms in the 12 that ran after the first, and the first, of 1,000,011 bytes, took 747 ms. The code before the change took 202 to 536 ms in 6. In the 12, the terminal's writes ended inside a character 386 to 473 times a paste. The longest gap between two turns of a timer of 1 ms was 9.0 ms in the 12, 48.3 ms in the first and 24.5 ms before the change. Other work ran on the machine meanwhile.
- executed, S6 through `TerminalSession` beside node-pty's write, 1 MB, three of each in turn: 124, 76 and 94 ms through the queue, 78, 77 and 94 ms through node-pty's.
- executed, S5 through that daemon and client: with 1 MB sent to a pane that reads nothing, the process spent 12 ms of 3 s, 3 ms with nothing sent, and 1,197 ms on the code before the change.
