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

- change
  file: docs/architecture.ko.md
  section: 전체 구성
  from: node-pty의 이후 소스가 닫는 방식과 같습니다.
  to: node-pty의 이후 소스가 닫는 방식과 같습니다. 다음 규칙이 말하는 spawn helper의 `/dev/tty` 열기는 그 소스에서 온 것이 아니라 이 저장소가 더한 것입니다.
- add
  file: docs/architecture.ko.md
  section: 전체 구성
  to: check: apps/desktop/test/pty.test.ts

    - **칸의 프로세스가 출력한 것은 프로세스가 아무리 빨리 끝나고 데몬이 아무리 늦게 읽어도 칸에 닿습니다. 그때까지 프로세스가 자기 터미널을 쥐고 있기 때문입니다.** macOS는 터미널의 마지막 close에서 읽는 쪽을 0.6초 기다린 뒤 아무도 읽지 않은 것을 버립니다. 데몬은 칸을 시작하자마자 터미널 반대쪽의 자기 사본을 닫는데, 그때 명령이 이미 끝나 있으면 그 close가 마지막이었습니다. 데몬은 그 0.6초 동안 close 안에 서 있어서 읽을 수 없었고, 출력은 사라졌습니다. 그래서 패치의 spawn helper가 명령이 되기 전에 `/dev/tty`를 열었다 닫습니다. 그러면 macOS는 칸의 세션을 터미널을 쓰는 쪽으로 세고, 프로세스의 종료는 출력이 읽힐 때까지 기다립니다. 이 열기가 실패해도 명령은 시작되며, 그때는 출력을 잃을 수 있습니다. 사람이 Control-S로 멈춘 터미널은 읽는 쪽에 아무것도 주지 않으므로, kill은 Control-Q도 써서 출력을 다시 흐르게 하고, 닫은 칸의 프로세스는 hangup을 무시하지 않는 한 끝납니다. kill 직전에 누른 키는 kill보다 늦게 닿을 수 있어서, 그때 누른 Control-S는 출력을 다시 멈추고 프로세스를 붙들어 둘 수 있습니다(이슈 #1876). 칸의 프로그램은 Control-Q가 아무것도 다시 흐르게 하지 못하도록 터미널을 설정할 수 있습니다. 예를 들어 `ixany`를 끈 채 `ixon`을 끄거나, 시작 문자를 다른 것으로 바꾸거나, 터미널이 더 받지 못할 때까지 입력을 읽지 않는 경우입니다. 그러면 읽을 출력이 남은 프로세스는 다른 무엇이 출력을 다시 흐르게 하거나 데몬이 끝날 때까지 기다립니다. 출력이 멈춘 채 명령이 스스로 끝났는데 아직 읽히지 않은 출력이 남아 있으면, 키를 눌러 출력이 다시 흐를 때까지 칸이 열려 있습니다. 칸의 프로세스가 끝난 뒤에 백그라운드 프로세스가 출력한 것은 이 규칙이 다루지 않습니다.
- change
  file: docs/architecture.md
  section: Overall layout
  from: The repository patches that version (`patches/`) the way node-pty's later source closes them.
  to: The repository patches that version (`patches/`) the way node-pty's later source closes them. The patch's open of `/dev/tty` in the spawn helper, which the next rule states, is this repository's own and not from that source.
- add
  file: docs/architecture.md
  section: Overall layout
  to: check: apps/desktop/test/pty.test.ts

    - **What a pane's process printed reaches the pane however soon the process ends and however late the daemon reads, since the process holds its terminal until then.** At a terminal's last close macOS waits 0.6 s for a reader and then discards what nobody has read. The daemon closes its copy of the terminal's other end right after a start, and where the command had ended by then, that close was the last one. The daemon stood in it for the 0.6 s, so it could not read, and the output was gone. So the patch's spawn helper opens and closes `/dev/tty` before it becomes the command. macOS then counts the pane's session as a user of the terminal, and the process's exit waits until its output is read. Where that open fails, the command starts all the same, and its output can be lost. A terminal a person stopped with Control-S gives a reader nothing, so a kill also writes Control-Q, which resumes the output, and the process of a closed pane ends where it takes the hangup. A key typed just before a kill can land after it, so a Control-S typed then can stop the output again and hold the process (issue #1876). A program can set its terminal so that Control-Q resumes nothing: with `ixany` off, for example, by turning `ixon` off, by naming another start character, or by leaving its input unread until the terminal takes no more. A process with output left to read then waits until something else resumes the output or the daemon ends. A command that ends by itself while its output is stopped, with some of it still unread, leaves the pane open until a key resumes the output. Output that a background process prints after the pane's own process has ended is outside this rule.

## Removes

- nothing
  why: the change adds to the patch and to the kill, and every case and rule that stands still holds.

Framed 2026-12-23 by framer, before the build.
