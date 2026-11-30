# Changelog: a test file run alone waits for the machine's turn

Issue #474.

- **A test file of the layer `pty` or `app` run alone waits for the machine's turn.** `scripts/test-in-electron.mjs` sorts each run before it starts vitest: a run whose words can select a `pty` or built-app file is heavy, and a run of `logic` and `process` files alone is light. A heavy run takes one loopback port on `127.0.0.1` and holds it until vitest exits; another heavy run that finds the port held waits, and starts when the holder ends. Before, two worktrees' single-file runs overlapped, and an agent's check of the process list before its run did not stop them. The sort reads a filter as vitest does, with a trailing `:<line>` taken off, so a run of `test/pty.test.ts:12` waits too.
- **A run that waits says so** on its error output, once when it starts to wait, once each time another run comes to hold the turn, and once when it starts. A run that finds the port free says nothing.
- **The launcher runs vitest without blocking,** so the holder answers a waiter while vitest runs. `SIGTERM` and `SIGHUP` reach vitest first, so the turn is not freed under a vitest that still runs; `SIGINT` ends a run that still waits.
- **A launcher started inside a run takes no turn,** since the launcher gives vitest `OWLERY_TEST_TURN=held`, and a port that cannot be bound, or that another program holds, starts the run at once with one sentence that says so.
- **The role bundle's contract and `CLAUDE.md` name the run and no read of the machine's processes:** rule 2 says a single file's run waits for its turn by itself, and the role bundle's case pins the sentences.
