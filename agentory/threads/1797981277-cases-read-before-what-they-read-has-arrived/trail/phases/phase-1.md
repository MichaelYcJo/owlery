# Phase 1: 1797981277-cases-read-before-what-they-read-has-arrived

## What this phase found

Choices from the `left to the build` rows of `frame/plan.md` *Alternatives considered*:

- *How the process of Scope item 2 is let go and says it has printed.* The pane's script waits for a file `go` in the work item's folder, prints `second`, and writes the file `printed`. The case writes `go` once the first client's socket reads `CLOSED`, and connects the second client once `printed` exists.
- *How the case of Scope item 3 holds its thread.* It runs a shell loop with `execFileSync` until the process's file exists, with `STATE_MS` as its timeout, and names that timeout where it runs out. This is a wait outside `apps/desktop/test/waits.ts`. `docs/testing.md` *Waits* sends every wait of a test file through that module, and each wait there gives up the thread, which would let the session's output be read before the kill. The round reads whether the rule holds this case. The case also asserts that nothing had been read at the kill.
- *Whether the wait of Scope item 1 is shared.* It is written in the case, in the form of the file's other cases.

In the commands below, `<root>` is the main checkout and `<scratch>` the phase's scratch directory. Each runs in `apps/desktop`.

S1 and S2, seen red: the cases as they stood at `9e3b1126a`, with `sleep 1;` put before the archive case's `echo` and before the `echo second` of the default pane command in `test/daemon-run.ts`.

```
node scripts/test-in-electron.mjs test/daemon-work-items-archive-panes.test.ts test/daemon-panes-sessions.test.ts -t "archives a work item whose pane runs only|keeps a session alive when its client leaves"
The run's failures are kept in <root>/.git/owlery-run-failures/1797980464624-55725.json
```

S1 and S2 as changed, with the same delay put before the print each case's own script waits for: the command above exited 0 with both cases passed.

S3, seen red, a mutation claim for the session's kill replaced by node-pty's `destroy`, at `f93465a84`:

```
agentic mutate src/daemon/pty.ts --replace "this.proc.kill();" "(this.proc as any).destroy();" --tests "node scripts/test-in-electron.mjs test/pty.test.ts -t 'gives the output nobody has read'" --out <scratch>/mutants-pty2
The run's failures are kept in <root>/.git/owlery-run-failures/1797980561832-77889.json
```

The command of the *Verified by* cell exited 0 at `f93465a84` with 28 cases passed: `node scripts/test-in-electron.mjs test/daemon-work-items-archive-panes.test.ts test/daemon-panes-sessions.test.ts test/pty.test.ts`.
