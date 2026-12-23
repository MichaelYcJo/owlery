# Phase 1: 1798017256-a-command-that-exits-at-once-keeps-its-output

## What this phase found

The frame held against the tree, and no gap of it was filled.

Choices taken from `left to the build` rows of `frame/plan.md`:

- How long the case of S2 holds its thread and how the cases learn of the process: S2 holds for 2 s after a marker file the command writes, in a shell the case waits on. The case of S4 reads the first line, writes Control-S, lets the process print again by a second file, and learns that it printed by a third.
- Order in the kill: the signal first, then Control-Q.
- Places outside the policy root that say how a pane's output ends: the comment of `apps/desktop/src/daemon/pty.ts` on `TerminalSession.kill`, and two comments in `patches/node-pty@1.1.0.patch`, one at the daemon's close of the slave and one at the helper's open of `/dev/tty`.

The new hash in `pnpm-lock.yaml` was written by `pnpm install --no-frozen-lockfile`, and `pnpm install --frozen-lockfile` exits 0 after it.

The case of S2 was seen red against the install made before the patch changed, where it received the exit code 7 and an empty output. The line is the run's count, and the command ran in `apps/desktop`:

```
node scripts/test-in-electron.mjs test/pty.test.ts
      Tests  1 failed | 10 passed (11)
```

The case of S4 passes against that earlier install, since zsh ended after 0.6 s there. It was seen red with the write of Control-Q in `TerminalSession.kill` removed, the seam from the kill to the terminal, where it timed out waiting for the stopped session's exit:

```
agentic mutate apps/desktop/src/daemon/pty.ts --replace '    this.proc.write("\x11");' '' --tests "pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs test/pty.test.ts" --timeout 500 --out <scratch>/mutants-pty
red: the cases failed against the mutation (exit 1) (38.1s)
```

Runs of the *Verified by* cell, at `fd9af42dc`, on macOS:

- executed: `node scripts/test-in-electron.mjs test/pty.test.ts` in `apps/desktop`, 11 passed, and again under `OWLERY_TEST_SLOW=1`, 11 passed. Both ran on the change before its commit.
- executed: `OWLERY_BACKGROUND=1 pnpm run test:app` in `apps/desktop`, 63 files passed and 12 skipped, 473 cases passed and 20 skipped.
- executed, S1: a probe of 400 starts of `/bin/echo` through node-pty, 8 at once, beside 48 busy loops and 8 loops that start processes, taken once: 400 ended, 0 with nothing read, 0 starts over 500 ms, in 8.9 s.
- executed, S3: a probe with a `Daemon` of the tree in the test runner's process, on the fake adapter, and a client over its socket. Its pane ran `/bin/zsh -l -i -c` with an empty `ZDOTDIR` and a command that does not exist, and the thread was held for 2 s right after the start. In 3 runs of 3 the replay held the shell's message and then the exit line. The node-pty of the install made before the patch changed, under the same command and hold, gave an empty output in 3 of 3.
