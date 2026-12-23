# Inspection: 1798039749-a-late-key-reaches-no-other-file

The runs below were taken in the inspector's own clone at the audited commit, in `apps/desktop`, with `node scripts/test-in-electron.mjs <files>`. Each unit that was broken was restored after its run, and the clone's status was empty before the first run and after the last. "The three files" are `test/pty.test.ts`, `test/terminal-input.test.ts` and `test/terminal-input-waits.test.ts`.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The key typed as the pane ends was seen red on the code before the change | `trail/phases/phase-1.md`, first `agentic red` | `test/pty.test.ts -t 'typed as the pane ends'`, with `src/daemon/pty.ts` as `3703de544` holds it | holds: a file that took the number held bytes. Green at the audited commit |
| The key typed just before a kill was seen red on the code before the change | `trail/phases/phase-1.md`, second `agentic red` | `test/pty.test.ts -t 'typed just before a kill'`, with the same file | holds: the program read Control-Q and then Control-S. Green at the audited commit |
| The processor time of waiting keys was seen red on the code before the change | `trail/phases/phase-1.md`, third `agentic red` | `test/pty.test.ts -t 'spends little processor'`, with the same file | holds: 515 ms spent where the bound was 100 ms. Green at the audited commit |
| The check of the open terminal is held by a case | `trail/phases/phase-1.md`, the four breaks of `pty.ts` | `test/pty.test.ts`, with `closed` made to answer false | holds: 2 cases fail, each on bytes in a file that took the number |
| A Control-Q written past the queue is caught | the same | `test/pty.test.ts`, with the kill's byte written straight to the descriptor | holds: 2 cases fail |
| A kill that writes no Control-Q is caught | the same | `test/pty.test.ts`, with the kill's call of the queue removed | holds: 3 cases fail |
| Keys written by node-pty again are caught | the same | `test/pty.test.ts`, with `TerminalSession.write` calling node-pty's | holds: 6 cases fail |
| The rest of a write taken in part is kept | `trail/phases/phase-1.md`, the eight breaks of `terminal-input.ts` | the three files, with the rest dropped | holds: 5 cases fail |
| A write that fails otherwise throws nothing | the same | the three files, with the error thrown | holds: 1 case fails |
| A refusal of a full terminal drops nothing | the same | the three files, with every refusal dropping the queue | holds: 3 cases fail |
| Bytes left after a write are tried again | the same | the three files, with the next try removed | holds: 4 cases fail |
| Waiting keys are dropped at the close | the same | the three files, with the drop removed | holds: 1 case fails |
| The queue reads that the terminal is open before a write | the same | the three files, with the check removed | holds: 2 cases fail |
| A full terminal is not tried at each turn of the event loop | `trail/phases/phase-1.md`, the two breaks run again after the case was tightened | `test/pty.test.ts -t 'spends little processor'`, with the wait replaced by the next turn | holds: 246 ms spent where the bound was 100 ms |
| A key typed on a full terminal adds no try of its own | the same | the same case, with every key trying at once | holds: 474 ms spent where the bound was 100 ms |
| The wait starts again at 1 ms once bytes were taken | `trail/rounds/round-1.md` finding 1, its close | the three files, with the reset removed | holds: 1 case fails, 10 writes in place of 11 |
| A try makes one write | the same | the three files, with the next turn replaced by a call | holds: 2 cases fail, one with 3 writes in place of 1 |
| A Control-S typed just before a close no longer holds the process | `changelog.md`, its second point | a probe that sends Control-S and a kill in one turn to a process that goes on printing, 20 times | holds: 20 of 20 ended within 2 s. With `src/daemon/pty.ts` of `3703de544`, 19 of 20 did |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| A key typed before a kill never lands after the kill's Control-Q | `apps/desktop/src/daemon/pty.ts` `write` and `kill`, which hand both to one `TerminalInput`; the cases "typed just before a kill" and "outlives its kill" of `apps/desktop/test/pty.test.ts` | holds |
| No key written to a pane reaches a file that took the pane's descriptor, and a case with the pool held shows it | `TerminalInput.try` of `apps/desktop/src/daemon/terminal-input.ts`, which checks and writes in one synchronous step on the thread where node-pty destroys the socket; the case "typed as the pane ends", which holds every thread of the pool | holds. The daemon's one path for keys, `input` of `apps/desktop/src/daemon/daemon-panes.ts`, calls `TerminalSession.write` |
| The keys need a queue that holds the descriptor open or drops what is left at the close | `TerminalInput.try`, which empties the queue once the terminal has closed | holds: it takes the second way |
| The rules and comments the change writes | `docs/architecture.md` and `docs/architecture.ko.md`, the changed rule and the new one, and the comments of `terminal-input.ts`, `pty.ts` and the three test files, against the code and node-pty's `unixTerminal.js` | holds, and the two editions state the same |
| The release note | `changelog.md`, each sentence against the code, the cases and the issue | holds: the limits of the resume stand beside its claim |
| The merge of the base after the last round | `git show --remerge-diff 40d84ddb1` | holds: it resolves nothing by hand, and the base brought no change to a file of this work but the two architecture documents, in another rule |

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `trail/phases/phase-1.md`, *What this phase found*: "No case holds that the wait goes back to 1 ms once bytes are taken, nor that a try makes one write and not several" | `apps/desktop/test/terminal-input-waits.test.ts` holds a case for each. The sentence was true at the phase's own commit |

```aicd
target: 40d84ddb1 against 3703de544
Verdict: cleared
```
