# Design: a command that exits at once keeps its output

The tree as read at `8d525a3ee`.

## Scope

A command's output is lost where the command ends before anything has read it and the last descriptor of its terminal closes. macOS then waits 0.6 s for a reader and discards what is left. The repository's own patch of node-pty reaches that state without any delay in the daemon: it closes the terminal's other end in the daemon right after the start, and where the process has ended by then, that close is the last one. The daemon blocks in it for 0.6 s, so it cannot read, and the output is gone. The runs stand in `frame/grounding.md` *Facts*.

In:

1. **The process holds its terminal until its output is read.** `patches/node-pty@1.1.0.patch` has the library's spawn helper open and close `/dev/tty` once it has taken the terminal, before it becomes the command. From then on macOS counts the session itself as a user of the terminal. The daemon's close is then not the last, and the process waits in its exit until the output is read (S1 to S3). Where that open fails, the helper goes on and starts the command as it does today. `pnpm-lock.yaml` takes the patch's new hash. The patch's comment on the daemon's close of the other end says why that close no longer waits.
2. **A kill resumes a terminal whose output is stopped.** `TerminalSession.kill` in `apps/desktop/src/daemon/pty.ts` also writes the resume character, Control-Q, to the terminal. With item 1 every process waits in its exit for its output to be read, and a terminal a person stopped with Control-S gives no output to a reader. Without this item a pane closed in that state would never end (S4). A program can set its terminal so that Control-Q resumes nothing, with `ixany` off and, for example, `ixon` off, another start character or a full input. The process there waits until something else resumes the output or the daemon ends.
3. **Three cases in `apps/desktop/test/pty.test.ts`**: one for S2, one for S4, and one that kills a session that has ended and finds nothing written into the file that took its descriptor's number. The case of the issue stays as it stands: what it reads is what the change promises.
4. **The rule of `docs/architecture.md`** and its Korean edition (*Rule changes*).

Out:

- **What makes the machine late.** Other processes on the machine delay the daemon between the start and its close. The output is kept however late the daemon is, so no wait, retry or limit changes.
- **Output a pane's background process prints after the pane's own process has ended.** macOS takes the terminal from it at that end, and no issue asks for it.
- **Linux.** Owlery is packaged for macOS alone, and the helper is not used on Linux, whose terminal keeps what was printed for a later read (`frame/grounding.md` *Facts*).
- **A report to node-pty's maintainers.** The orchestrator decides on it, since no agent posts.

## What the daemon could do beyond the issue

- The daemon could say what ended a pane's process, beside the output this work keeps. #1240 and #1843 hold that.
- The daemon could keep a worktree setup's output, whose last lines are the ones this loss takes. #1308 holds that.
- The daemon could time how long its own thread stood without a turn, and name the longest stretch with what ran in it. The close this work repairs froze every pane for 0.6 s, and nothing recorded it. The framer found no open issue that holds it, and it is no part of this scope.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1: a command that ends before its start has returned | Given a loaded machine on which a command prints and ends before the daemon has closed its copy of the terminal, when the pane is read, then it holds what the command printed, and the start did not hold the daemon for the 0.6 s | the loaded count of `frame/plan.md` phase 1. No case can make this order certain, since both steps stand inside one call of the library |
| S2: a daemon that reads late | Given a command that has printed and is ending, when the daemon reads nothing for longer than 0.6 s and then reads, then the whole output arrives, and the exit is reported after it with the command's own code | a new case, whose thread gives the event loop no turn |
| S3: a person's pane whose command fails at once | Given a pane whose login shell does not find its command, when the daemon is late by either way above, then the pane shows the shell's message and then its exit line | the run through a daemon of `frame/plan.md` phase 1 |
| S4: a closed pane whose output a person had stopped | Given a pane whose output is stopped with Control-S and which has more to print, when the pane is closed, archived or given another account, then its process ends as it does for a pane that is not stopped, but for a terminal whose program set it so that Control-Q resumes nothing (*Scope* item 2) | a new case on `TerminalSession.kill`, which each of the three calls |
| S5: a command that ends by itself while its output is stopped | Given the same pane, when its command ends by itself, then the pane stays open until the person presses a key, and then shows the rest and the exit line. Today a pane under zsh loses that rest, and a pane under bash already waits | read in `frame/grounding.md` *Facts*; macOS gives this with S2, and no code of the repository's does |
| S6: a daemon that dies | Given a process that waits in its exit for a reader, when the daemon's process is killed, then the waiting process is gone | read in `frame/grounding.md` *Facts* |
| S7: a pane that has ended | Given panes that ended by themselves or by a kill, when their output has been read, then the daemon holds no pseudo-terminal of theirs | the cases of `apps/desktop/test/pty.test.ts` that list the open terminals, as they stand |
| S8: a daemon of an older build | Given a daemon that runs on from an earlier build, when the app is updated, then its panes lose output as before until that daemon is replaced; no message and no stored file changes | none: the copy of node-pty a daemon runs from is its own build's |

## User flow

The work changes no flow a user follows.

## Data & interfaces

The work has no handover: it has one phase, and it changes no format, field or message that another program or a person reads.

## Rule changes

| Rule | Document |
|---|---|
| Add: what a pane's process printed reaches the pane however soon the process ends and however late the daemon reads, since the process holds its terminal until then. The grounds name the 0.6 s macOS waits at a terminal's last close, the daemon's own close that was the last one, and the resume a kill sends. The rule ends with a check line that names `apps/desktop/test/pty.test.ts` | `docs/architecture.md`, *Overall layout*, after the rule that a pane's ended process leaves no pseudo-terminal open; `docs/architecture.ko.md`, *전체 구성*, at the same place |
| Change: the rule that a pane's ended process leaves no pseudo-terminal open says that the patch follows node-pty's later source for the closes it names, and not for the helper's open of `/dev/tty`, which is this repository's own | the same two documents and headings, in that rule |

## Removes

- nothing
  why: the change adds to the patch and to the kill, and every case and rule that stands still holds.

Framed 2026-12-23 by framer, before the build.
