# Design: a late key reaches no other file

The tree as read at `44a276fbf`.

## Scope

A pane's keys go to node-pty's `write`, which hands the terminal's bare descriptor number to Node's thread pool. The write runs whenever a thread of the pool is free. By then the daemon may have closed the terminal and opened a file of its own under the same number, so the key lands in that file. A kill's Control-Q is written within the call since #1861, so a key handed to the pool before it can land after it.

In:

1. **The daemon writes a pane's keys itself, from a queue of its own, on the thread that closes the terminal.** The queue is a new module, `apps/desktop/src/daemon/terminal-input.ts`, one queue for each terminal. A key goes to the terminal within the call that hands it over where nothing waits before it and the terminal takes it. Otherwise it waits in the queue, in the order it came (S1, S3, S4). Before each write the queue reads whether the terminal's descriptor is still open, and where it is closed the queue drops what it holds and writes nothing (S1, S2). No key passes through the thread pool.
2. **A full terminal is tried again after a wait, and not at each turn of the event loop** (S4, S5). Each try makes at most one write, and the next stands at a later turn, so a paste the terminal takes in parts leaves the daemon's thread its turns (S6). A terminal that gathers whole lines can take one long line in a single write, which holds the thread about as long as node-pty's write of it did (`trail/rounds/round-1.md` *Probes*).
3. **A kill's Control-Q goes through the same queue**, after its signal, in `apps/desktop/src/daemon/pty.ts`. It is written within the call where the queue is empty and the terminal is not full, as today, and after every key that still waits where it is not (S3). `TerminalSession.write` and `TerminalSession.kill` use the queue alone, and neither calls node-pty's `write`. The comment on `kill` states the new order.
4. **Cases in `apps/desktop/test/pty.test.ts`** for S1 to S5, and in `apps/desktop/test/terminal-input.test.ts` for a write that fails for another reason than a full terminal, which needs no terminal. The two facts of the wait, that it starts again at the shortest once the terminal took keys and that each try makes one write, stand in `apps/desktop/test/terminal-input-waits.test.ts` under fake timers. The cases that stand in the first stay.
5. **The rules of `docs/architecture.md`** and its Korean edition (*Rule changes*).

Out:

- **A key typed into a pane that has ended.** It writes nothing today, since node-pty's `write` does nothing once the terminal has closed (`frame/grounding.md` *Facts*). S2 keeps it so.
- **A resize of a terminal that has closed.** It uses the same number, but the daemon refuses it once the exit is reported, and no turn of the event loop stood between the close and the exit in 200 ends (`frame/grounding.md` *Facts*).
- **A change of node-pty or of its patch.** The daemon stops calling the write that does this, so the library needs no change.
- **A terminal whose input is full and whose process is ending with its output stopped.** Control-Q cannot enter it, today or after this work. `docs/architecture.md` *Overall layout* states that limit already.

## What the daemon could do beyond the issue

- The daemon could say when its own thread stood still, which a write that held it would show. #1874 holds that.
- The daemon could say why a pane's process ended, beside the keys it dropped. #1240 holds that.
- The queue knows how many bytes a pane's program has not taken and for how long, so a pane could say that its program reads no input. The framer's search of the open issues found none that holds it. It adds a capability, so it is no part of this scope.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1: a key typed just as a pane ends | Given a daemon whose thread pool is busy, when a key is written to a pane, the pane's process ends, and a file takes the number its descriptor had, then no byte of the key is in that file once the pool is free again | a new case that holds the pool from before the key until a file has the number, and reads every file it opened after the pool is released. This is the second *Done when* item |
| S2: keys that still wait when the pane ends | Given a pane whose terminal takes no more input and keys that wait, when its process ends and a file takes the number, then the file stays empty however long the case then waits for a next try. A key written after that end changes no file either | a new case |
| S3: a key and a kill in one turn | Given a program that reads its keys raw and takes no hangup, when Control-S is written and the pane is killed in the same turn with the pool held, then the program reads Control-S and then Control-Q. Where keys still wait for a full terminal at the kill, the program reads every one of them and then Control-Q | two new cases, the first with the pool held. This is the first *Done when* item |
| S4: a paste longer than the terminal takes at once | Given a program that starts to read late, when a person pastes more than the terminal holds, then the program reads the whole paste, in order and once, and a key typed after the paste arrives after it | a new case |
| S5: a program that reads nothing | Given a pane whose terminal is full and whose program never reads, when keys wait, then the daemon uses little of a processor's time while they wait. Today it uses a whole core | a new case that reads this process's own processor time over a stretch of waiting and finds it under a tenth of the stretch, since a try at each turn of the event loop spends about two fifths |
| S6: a long paste and the other panes | Given a program that reads as fast as it can, when a person pastes 1 MB, then the paste is read about as fast as today and the event loop keeps its turns | the probe's count of `frame/plan.md` phase 1, against `frame/grounding.md` *Facts*. No case holds a time |
| S7: what a person sees of dropped keys | Given keys that waited when the pane ended, then a pane that ended by itself shows its last output and its exit line as today, and nothing says that keys were dropped in any pane. The terminal never took them, so they were not echoed. The daemon's log gets no line for them either | S2's case for the drop. The exit line stands as the cases of `apps/desktop/test/daemon-panes-sessions.test.ts` read it |
| S8: a pane whose kill did not end it | Given a pane whose process ignores the hangup, as a change of its account can meet, when the person goes on typing, then the keys arrive after the kill's Control-Q, and none typed before the kill is lost while the terminal is open | S3's second case |
| S9: a daemon of an older build | Given a daemon that runs on from an earlier build, when the app is updated, then its panes write keys as before until that daemon is replaced. No message and no stored file changes | none: a daemon runs its own build's code |

## User flow

The work changes no flow a user follows.

## Data & interfaces

The work has no handover: it has one phase, and it changes no format, field or message that another program or a person reads.

## Rule changes

- change
  file: docs/architecture.ko.md
  section: 전체 구성
  from: kill 직전에 누른 키는 kill보다 늦게 닿을 수 있어서, 그때 누른 Control-S는 출력을 다시 멈추고 프로세스를 붙들어 둘 수 있습니다(이슈 #1876). 칸의 프로그램은 Control-Q가 아무것도 다시 흐르게 하지 못하도록 터미널을 설정할 수 있습니다. 예를 들어 `ixany`를 끈 채 `ixon`을 끄거나, 시작 문자를 다른 것으로 바꾸거나, 터미널이 더 받지 못할 때까지 입력을 읽지 않는 경우입니다. 그러면 읽을 출력이 남은 프로세스는 다른 무엇이 출력을 다시 흐르게 하거나 데몬이 끝날 때까지 기다립니다.
  to: kill보다 먼저 누른 키는 그 Control-Q보다 늦게 닿지 않습니다. 사람이 칸에 입력한 것을 다루는 규칙이 말하는 대기열을 둘 다 거치기 때문입니다. 칸의 프로그램은 Control-Q가 아무것도 다시 흐르게 하지 못하도록 터미널을 설정할 수 있습니다. 예를 들어 `ixany`를 끈 채 `ixon`을 끄거나, 시작 문자를 다른 것으로 바꾸거나, 터미널이 더 받지 못할 때까지 입력을 읽지 않는 경우입니다. 마지막 경우에 Control-Q는 데몬에서 기다리고, 터미널이 입력을 다시 받게 되면 그때 출력을 다시 흐르게 할 수 있습니다. 이런 경우들에서 읽을 출력이 남은 프로세스는 늦게 닿은 그 Control-Q나 다른 무엇이 출력을 다시 흐르게 하거나 데몬이 끝날 때까지 기다립니다.
- add
  file: docs/architecture.ko.md
  section: 전체 구성
  to: - **사람이 칸에 입력한 것은 입력한 순서대로 그 칸의 터미널에 닿거나, 아무 데도 닿지 않습니다.** 데몬은 터미널마다 대기열을 하나 두고 키를 직접 씁니다. 터미널을 닫는 것과 같은 스레드에서 쓰고, 쓸 때마다 먼저 터미널이 아직 열려 있는지 읽습니다. 프로그램의 물음에 창의 터미널이 답해 창이 보내는 것도 같은 대기열을 거칩니다. node-pty의 쓰기는 디스크립터 번호를 Node의 스레드 풀에 넘깁니다. 그 쓰기는 터미널이 닫힌 뒤에 실행될 수 있었고, 그때 그 번호는 데몬이 저장한 기록 같은 다른 파일의 것일 수 있었습니다. 기록은 바이트 하나만 잘못 들어가도 읽을 수 없게 될 수 있습니다(이슈 #1876). kill의 Control-Q도 같은 대기열을 거쳐, 아직 기다리는 키 다음에 나갑니다. 프로그램이 입력을 읽지 않아 터미널이 더 받지 못하면 키는 데몬에서 기다립니다. 데몬은 이벤트 루프가 돌 때마다가 아니라 잠시 쉰 뒤에 다시 씁니다. 돌 때마다 다시 쓰던 node-pty는 많으면 코어 하나를 다 썼기 때문입니다. 터미널이 닫힐 때까지 기다리던 키는 버립니다. 키를 버렸다는 말은 끝난 칸의 종료 줄을 포함해 어디에도 없습니다. 터미널이 그 키를 받은 적이 없어 화면에 되비친 적도 없기 때문입니다.
    check: apps/desktop/test/pty.test.ts
- change
  file: docs/architecture.md
  section: Overall layout
  from: A key typed just before a kill can land after it, so a Control-S typed then can stop the output again and hold the process (issue #1876). A program can set its terminal so that Control-Q resumes nothing: with `ixany` off, for example, by turning `ixon` off, by naming another start character, or by leaving its input unread until the terminal takes no more. A process with output left to read then waits until something else resumes the output or the daemon ends.
  to: A key typed before the kill never lands after that Control-Q, since both go through one queue, as the rule on what a person types into a pane states. A program can set its terminal so that Control-Q resumes nothing: with `ixany` off, for example, by turning `ixon` off, by naming another start character, or by leaving its input unread until the terminal takes no more. In the last case the Control-Q waits in the daemon, and can resume the output once the terminal takes input again. A process with output left to read then waits until the output is resumed, by that late Control-Q or by something else, or the daemon ends.
- add
  file: docs/architecture.md
  section: Overall layout
  to: - **What a person types into a pane reaches that pane's terminal in the order it was typed, or reaches nowhere.** The daemon writes the keys itself, from a queue for each terminal, on the thread that also closes the terminal, and reads before each write that the terminal is still open. What the window sends as its terminal's answer to a program's question goes through the same queue. node-pty's own write hands the descriptor's number to Node's thread pool. It could run after the terminal had closed, when the number was another file's, such as a stored record of the daemon, which one stray byte can make unreadable (issue #1876). A kill's Control-Q goes through the same queue, after the keys that still wait. Where a program leaves its input unread until the terminal takes no more, the keys wait in the daemon, which tries again after a pause and not at each turn, since node-pty's tries at each turn took up to a whole core. Keys that still wait when the terminal closes are dropped. Nothing says that keys were dropped, the exit line of an ended pane included, because the terminal never took them and never echoed them.
    check: apps/desktop/test/pty.test.ts

## Removes

- nothing
  why: the write of a key and of a kill's Control-Q moves into the new module, and no unit, case or message leaves the tree. The sentence that names this issue as a limit is a row of *Rule changes*.

Framed 2026-12-24 by framer, before the build.
