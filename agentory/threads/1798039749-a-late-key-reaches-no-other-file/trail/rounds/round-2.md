# Review round 2: 1798039749-a-late-key-reaches-no-other-file

```aicd
target: ffea0d6b4, fixes 3673667a1..ffea0d6b4
```

## Findings

This round opens no finding.

## Confirmations

```aicd
confirms: round-1#1
```
What holds: `apps/desktop/test/terminal-input-waits.test.ts` holds both facts under fake timers and reads no clock. With the reset of the wait at `apps/desktop/src/daemon/terminal-input.ts` removed, the run that round 1 saw stay green now fails in the first case (10 calls in place of 11). With `setImmediate(() => this.try())` replaced by `this.try()`, both cases fail. The fix changed no code, so it owes no list of a replaced mechanism, and the two breaks it names are the finding's whole class: the queue's pace after a refusal and after a write the terminal took in part.

```aicd
confirms: round-1#2
```
What holds: the sentences that differ from the pasted ones are the better ones, and both editions hold on each path read.

- The late Control-Q. The pasted text let a process wait "until the program reads" in every way a program holds Control-Q off. A read resumes nothing where `ixon` is off or the start character is another, so the new text is right to give the late Control-Q to the last way alone. It says "can resume", which also holds where the program ends or has changed its terminal meanwhile.
- The dropped keys. `apps/desktop/src/daemon/daemon-panes.ts:678` returns before the exit line of line 706 where a pane's account changes, as the close says, so the pasted "a pane that still stands shows its exit line" was wrong. The new sentence names no pane that must show the line. It holds for a pane that ended, one that was closed and one whose account changes.
- The Korean edition says what the English one does in each of the changed sentences. "이런 경우들에서" covers the three ways as "then" does, and the late Control-Q stands with the last way alone in both.

Each `from` line of `frame/design.md` *Rule changes* stands once in its document at the base, and each `to` line once at the target.

```aicd
confirms: round-1#3
```
What holds: the comments of `apps/desktop/src/daemon/terminal-input.ts` and `apps/desktop/src/daemon/pty.ts` were read against each path of `try`: closed, refused as full, failed otherwise, taken in part and taken whole. `write` leaves the drop to `try`, whose comment states both drops. `kill` names the full terminal and the other failure. The 36 ms and 37 ms are round 1's measurements, stated as such. The comments on `FIRST_WAIT_MS` and `TerminalSession.write`, which the fix pass added to the class, hold too. The minified output of both files is the same at `3673667a1` and at the target, so no code changed.

What matched: whether what worked before still works, since the range changes comments, documents, records and tests alone. The diff touches no seam, so it owes no break beyond the two of finding 1.

The comment on `input` in `apps/desktop/src/daemon/daemon-panes.ts:329` says "what a client typed". It owes nothing here. The branch does not change it, the change made it no less true than it was, and a reader who takes it narrowly does nothing wrong, since the method writes `message.data` whatever sent it. A work item that next edits the method can write "the input a client sent".

`changelog.md` holds on each path read. `scripts/file-sizes-notice.mjs --grew` named no file, and `case-candidates.mjs --new` printed no line.

## Nits

| What differs | Location |
|---|---|
| "so a Control-S typed just before the close no longer holds the process" is stated without the limits that `changelog.md` gives. What holds in every case: "so a Control-S typed just before the close no longer holds the process, unless the program reads no input until its terminal is full or has set its terminal to ignore the resume" | `agentory/threads/1798039749-a-late-key-reaches-no-other-file/pr.md:5` |
| "in about the time it took before" does not fit the first of the 13 runs, which `trail/phases/phase-1.md` gives as 747 ms against 202 to 536 ms before. What holds: "A paste of 1 MB arrived whole and in order in each of 13 runs. Twelve took 83 to 177 ms and the first 747 ms, against 202 to 536 ms before." | `agentory/threads/1798039749-a-late-key-reaches-no-other-file/pr.md:7` |
| *Scope* item 3 says that Control-Q is written within the call where the queue is empty. The terminal can be full then, as the comment on `kill` now says: "where the queue is empty and the terminal is not full" | `agentory/threads/1798039749-a-late-key-reaches-no-other-file/frame/design.md` *Scope* |
| S7 says that the pane shows its exit line wherever keys waited at its end. A pane the person closed is gone, and one whose account changes shows none: "a pane that ended by itself shows its last output and its exit line as today, and nothing says that keys were dropped in any pane" | `agentory/threads/1798039749-a-late-key-reaches-no-other-file/frame/design.md` *User scenarios & acceptance* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the lint, the typecheck and the built-app files over the target | `agentory/threads/1798039749-a-late-key-reaches-no-other-file/gaps.md` | the broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/pty.test.ts test/terminal-input.test.ts test/terminal-input-waits.test.ts` in the clone's `apps/desktop`, with the line `this.wait = FIRST_WAIT_MS;` of `TerminalInput.try` removed | 1 failed, 20 passed: "waits longer at each refusal in a row", 10 calls in place of 11. The clone unbroken: 21 passed |
| the same run with `setImmediate(() => this.try())` replaced by `this.try()` | 2 failed, 19 passed: that case and "makes one write in a turn of the event loop", 3 calls in place of 1 |
| `git show <commit>:<file>` through `esbuild --loader=ts --minify`, for `pty.ts` and `terminal-input.ts` at `3673667a1` and at the target | the same output for each file at both commits |
| a script that counts each `from` line of *Rule changes* in its document at `5ef761397`, and each `to` line at the target | each stands once |
