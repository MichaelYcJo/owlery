# Grounding: a late key reaches no other file

In the commands below, `<frame>` is the framer's scratch directory, `<electron>` is an installed Electron 45.3.3 run as Node (24.22.3), and `<pty>` is node-pty 1.1.0 with the repository's patch, as another worktree of this repository had it installed. The probes are not in the tree. They ran on macOS, on a machine that other work shared.

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *Overall layout*, the rule that what a pane's process printed reaches the pane | The kill keeps writing Control-Q (*Scope* item 3), and no write of a key may close the terminal before its output is read |
| `docs/testing.md` *The layers* | The cases need a terminal and no daemon, so they stand in the layer `pty`: *Scope* item 4 |
| `docs/testing.md` *Waits* | S2's case waits for something that does not happen, so its fixed wait says why in its comment |
| `CLAUDE.md` *Framing and research*, the rule on what produces a symptom | The late write itself is replaced (*Scope* item 1), and a wait before the close is dropped |

## Facts

What produces the symptom:

- **node-pty's write runs on the pool with a bare number.** Its write queue calls Node's asynchronous `fs.write` with the descriptor's number, and nothing cancels that call when the library closes the terminal. Read in `lib/unixTerminal.js` of `<pty>`. The library stands outside the repository, but the repository chooses to call it, so the change is of that call.
- **The defect stands.** executed: `<electron> <frame>/test_tmp_queue.cjs <pty>`, part B. With the pool held, a key was written, the process was killed and a file took the number. The files held the stray byte in 10 of 10 runs through node-pty's write, and in 0 of 10 through a queue as *Scope* item 1 states it.
- **The order of a key and a kill turns.** executed: `<electron> <frame>/test_tmp_queue2.cjs <pty>`, part D. With the pool held, Control-S was written and then a kill's hangup and Control-Q in the same turn. A raw reader that ignores the hangup read Control-Q first in 10 of 10 through node-pty's write, and Control-S first in 10 of 10 through the queue.
- **#1861 left the keys as they were.** Its change to `apps/desktop/src/daemon/pty.ts` writes Control-Q synchronously where the terminal's socket is not destroyed. `TerminalSession.write` still calls node-pty's `write`.
- **A key typed after the end writes nothing today.** executed: `test_tmp_queue.cjs`, part A: 0 bytes in 10 of 10 runs in which a file had the number. The library replaces its own `write` by one that does nothing at the terminal's close. The window sends keys for an ended pane too (`apps/desktop/src/renderer/stage.ts`), so the queue has to hold this itself.

What the plan assumes:

- **The terminal closes on the daemon's own thread, and its socket says so first.** The library closes it by destroying a socket of Node's, which marks itself destroyed before it closes the descriptor. A synchronous write after a read of that mark cannot meet a closed number. The runs of part B hold it. The existing kill in `apps/desktop/src/daemon/pty.ts` stands on the same reading.
- **The descriptor does not block, and a full terminal takes part of a write.** executed: `test_tmp_queue.cjs`, part F: of 10,000 bytes a raw terminal that nobody reads took 1,022, and the next write was refused with `EAGAIN`. That size is macOS's and no number of the frame is set from it.
- **One module of the daemon writes to terminals.** executed: `git grep -n -E 'terminal\??\.|TerminalSession\.' -- apps/desktop/src`: a pane's keys reach `apps/desktop/src/daemon/pty.ts` from `apps/desktop/src/daemon/daemon-panes.ts`, and a kill from there, from `apps/desktop/src/daemon/daemon-work-items.ts` and from `apps/desktop/src/daemon/daemon.ts`. A worktree setup gets no keys through it.
- **No module does this already.** `apps/desktop/src/daemon` holds no file on a terminal's input beside `pty.ts`.
- **A resize meets no closed terminal in a turn of its own.** executed: `test_tmp_queue2.cjs`, part G: in 200 ends the exit was reported at most 0.18 ms after the socket's destroy, with no turn of the event loop between. No run was taken under load.

What the change costs, each executed. "Library" is node-pty's write, "queue" the one of *Scope* items 1 and 2, with waits that double from 1 ms to 50 ms:

| Run | Library | Queue |
|---|---|---|
| 1 MB pasted to a program that reads as fast as it can, two runs each (`test_tmp_queue2.cjs`, part E) | 67 and 64 ms, longest gap of the event loop 2.4 ms | 64 and 64 ms, longest gap 2.0 ms |
| 100 kB to a program that pauses 2 ms between reads (`test_tmp_queue3.cjs`, part K) | 232 and 224 ms, 229 and 230 ms of processor time | 255 and 250 ms, 11 and 10 ms of processor time |
| 50 kB to a program that pauses 20 ms between reads (the same part) | 1,021 and 1,036 ms, 1,023 and 892 ms of processor time | 1,065 and 1,056 ms, 20 and 10 ms of processor time |
| 3 s of a full terminal nobody reads (`test_tmp_queue2.cjs`, part F) | 3,062 ms of processor time | 7 ms of processor time |

Every paste of 100 kB and 1 MB arrived whole. The times bound nothing in the frame: how fast a program reads and how the machine schedules it are outside the repository.

- **Keys that wait at a kill still arrive, and Control-Q after them.** executed: `test_tmp_queue4.cjs`, part I: 8,978 bytes waited at the kill of a program that ignores the hangup, and the last three bytes it read were two of those keys and Control-Q.
- **A full terminal with stopped output holds its ending process either way.** executed: `test_tmp_queue4.cjs`, part H, with `ixany` off: 0 of 3 ended in 2 s with today's write of Control-Q and 0 of 3 with the queue. With the default `ixany`, or with 500 bytes waiting in the terminal, 3 of 3 ended both ways.
- **node-pty's socket cannot take the keys.** executed: `test_tmp_queue3.cjs`, part J: a write of 10,000 bytes to a terminal nobody read failed with `EIO`, which destroyed the socket and ended the pane's process. `test_tmp_queue2.cjs`, part E: a 1 MB paste through it held the event loop for 55 to 61 ms.
- **No other text states the limit this work removes.** executed: `git grep -l 1876 -- . ':!agentory/threads'` prints the two editions of `docs/architecture.md`, both in *Rule changes*. A search for `control-q` and `later, on another thread` over the tree, records aside, adds `apps/desktop/src/daemon/pty.ts`, whose comment *Scope* item 3 changes, and `apps/desktop/test/pty.test.ts`, whose comments speak of node-pty's own write and stay true.
- **Size.** `apps/desktop/src/daemon/pty.ts` holds 140 lines and `apps/desktop/test/pty.test.ts` 226, against the limit of `scripts/file-sizes.mjs`.

## Alternatives dropped

| Approach | Failure scenario | Why dropped |
|---|---|---|
| A queue that holds a duplicate of the descriptor open for its writes | Each pane costs a second descriptor. The terminal stays open past the pane's close while a key waits, and a write handed to the pool still lands after the kill's Control-Q | It answers the wrong file and not the order |
| Hand the keys to the socket node-pty reads the terminal through | A full terminal fails the write, which closes the pane and loses its unread output. A long paste holds the daemon's thread | It turns a paste into the end of a pane |
| Keep node-pty's write and clear its queue at the close | The write already handed to the pool runs on with the number | That write is the defect |
| Change the write in the repository's patch of node-pty | Each version of the library asks for the change again, and the order with a kill still needs the kill in the same queue | The daemon can own the write with no change of the library |
| Drop the waiting keys at a kill, then write Control-Q | A pane whose process ignores the hangup lives on with part of a paste missing. On a full terminal Control-Q is refused and lost | The order holds without the loss |
| Wait at the close until the pool's writes are done | A busy pool holds each pane's end, and the order with a kill stays turned | It answers the symptom |
| Try a full terminal again at each turn of the event loop, as the library does | A program that reads nothing costs a whole core until it reads or ends | The wait costs a slow reader a few hundredths of its time |
| Keep the queue inside `apps/desktop/src/daemon/pty.ts` | The file answers for starting a terminal and its environment, and a queue is a second subject | A new subject has a module of its own |
| Say in the pane or the log that keys were dropped | A line at ordinary ends, such as a person who types past an `exit` | The exit line says what a person can act on |
| Refuse a resize of a closed terminal in the same change | None was shown | No run showed the state, and the issue is about keys |
