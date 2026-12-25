# Design: parallel work does not fill the disk

The tree as read at `fefd26a74`.

Words used below. A **scratch folder** is the folder `scratch/<session id>-<six characters>/` of the daemon's run folder, which a role session's commands write in. A **left** scratch folder is one that no session of the running daemon was given. A process **names** a scratch folder where its command line holds the folder's name, whatever path stands before it. The **number** is how many whole gigabytes (decimal) the daemon keeps free on the worktrees' disk, 10 until a person sets another. The **hold** is the daemon starting no headless session while less than the number is free. A **headless session** is a session the daemon starts with no terminal: a chain's stage, the ruling on a stage's questions (#1969) among them, or a session begun for a repository and no work item, as a judgment for a release is.

## Scope

What Owlery itself writes and leaves comes first, and the hold second.

1. **A role session's clone copies no git objects** (C1, C2). The role bundle has a session clone the repository into its scratch folder, and each clone copies all of the repository's objects. The two texts that give the command, `apps/desktop/role-bundle/agents/framer.md` and `apps/desktop/role-bundle/skills/agent-contract/SKILL.md`, and the sentence of the prompt that names the scratch folder, in `apps/desktop/src/daemon/daemon-role-sessions.ts`, give `git clone --shared` in its place. A proofer and an inspector read the command in that sentence and in the contract.
2. **The daemon removes left scratch folders** (L1 to L7). Today a daemon that is killed or crashes leaves the scratch folder of each session that ran, and nothing removes it. The subject, the making of a scratch folder, its removal and the look for left ones, stands in the new module `apps/desktop/src/daemon/scratch-folders.ts`. The making and the removal move there from `apps/desktop/src/daemon/daemon-role-sessions.ts`. The daemon looks only where every daemon that ran on its run folder before it has ended: it holds the run folder's lock, and the process `daemon.json` named at its start has ended, since a build before the lock took none (`apps/desktop/src/daemon/run-folder-hold.ts#earlierEnded`). It takes only a folder that is the person's own and that nobody else may read, as each one it makes is.
3. **A person sees and sets the number** (N1 to N4, H1), in a row "Disk kept free" of the Machine dialog. Each reader of today's fixed 10 GB takes it: the proposal of the cap on worktrees, the warning of the "New work item" form and the hold of a ready worktree.
4. **The hold** (D1 to D11, H2, H3). The judgment, whether the disk holds a session back and when the disk is read again, is the new module `apps/desktop/src/daemon/disk-hold.ts`. The queue of the cap on agents, in `apps/desktop/src/daemon/daemon-role-sessions.ts`, asks it before each start. The window says what a held work item and a held session of a release wait for and how the person goes on, in one sentence (`apps/desktop/src/shared/machine.ts#diskHoldSays`).

Out, with why:

- **A hold on a heavy command.** Facts F7 and F8 of `frame/grounding.md` show that a suite's run and an install write little beside a session's clones. A held gate would also stop work that is one step from done, and a command a person's pane asked for.
- **A hold on a creation.** `docs/architecture.md` *Memory design* decides that a creation warns and refuses nothing, and that stays.
- **A list of what holds the disk in the Machine dialog.** It frees nothing by itself, and a full read of each worktree takes `du` over each of them. With items 1 and 2 the run folder no longer holds what the list would have shown.
- **The end of a session that runs when the disk falls.** It would lose paid work. A session under way can still take space after its start, so the hold makes a full disk less likely and does not rule it out.
- **What a pane's agent writes in Claude Code's own temporary folder.** It is what filled the owner's machine most (F1), Owlery neither makes nor owns those folders, and a session that still runs may read them. *What the daemon could do beyond the issue* names what is possible.
- **The offer to archive merged work items at low disk** (#899). The owner closed that issue.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| C1 a small clone | Given a framer's, a proofer's or an inspector's session in Claude Code's sandbox, when its command clones the worktree as the texts say, then the clone stands at the worktree's head, takes a commit of its own, and its git folder holds no copy of the repository's objects | the runs `role:refusal`, `role:refusal:inspector` and `role:refusal:framer`, whose command clones that way |
| C2 the texts agree | Given the role bundle and the prompt's sentence, then each that gives a clone's command gives `git clone --shared` | the cases that read the two texts, and the case that reads the prompt |
| L1 a daemon that died | Given a scratch folder an earlier daemon left, of this build or an older one, and no process that names it, when a daemon starts on that run folder, then the folder goes, and the start waits for none of it | a daemon case |
| L2 a session that outlived its daemon | Given L1 where the command line of a living process names the folder, then the folder and its files stay. Once no process names it, a later look removes it: the daemon looks at its start, after each headless session's end, and at each read of the disk while the hold stands | a daemon case with a process of its own |
| L3 the processes cannot be read | Given L1 where the read of the processes fails, then no folder is removed, the daemon's log says so once for that look, and a later look tries again | a case of the module |
| L4 a session at work | Given a look while this daemon's sessions run or start, then no scratch folder of theirs is touched | a case of the module |
| L5 what is no scratch folder | Given an entry of `scratch/` that is a file, a link, a folder under a name of another form, or a folder others may read, then it stays and nothing behind a link is touched. Given a `scratch/` that is itself a link, then nothing it leads to is touched | a case of the module |
| L7 a daemon that may still run | Given a left scratch folder and an earlier daemon of the run folder that has not ended for certain, then no folder is removed, and a later look asks again | cases of the module and of the run folder's hold |
| L6 a removal that failed or was cut | Given that a removal failed, that of a session's own folder at its end among them, or that the daemon ended during one, then a later look removes what still stands, and one folder that cannot be removed keeps no other from going | a case of the module |
| N1 the row | Given a daemon of this build, when a person opens the Machine dialog, then the row "Disk kept free" shows the number, and its sentence says that the default is 10 GB, that a stage waits while less is free, that space macOS can clear by itself does not count as free, and that 0 holds nothing back | a case of the view, and the built-app case of the dialog |
| N2 its readers | Given a number the person set, then the worktrees' proposal, the form's warning and the ready worktree's hold count with it and name it in place of 10 GB | cases of each reader |
| N3 what is taken | Given a whole number from 0, then it is kept in `limits.json`, outlives the daemon, and "Use the default" returns it to 10. Any other value is refused with a sentence, by the dialog and by the daemon, and nothing of that Save is kept | cases of the caps' store and of `setCaps` |
| N4 builds that differ | Given a window of this build and a daemon of an older one, then no row is drawn and every sentence says 10 GB as today. Given an older window, then the daemon keeps to the number and that window draws what it drew | a case of the view, and one of the protocol |
| D1 a stage waits | Given less free than the number, when a chain's next stage or a judgment for a release asks for a session, then the session is listed as waiting, no process starts, and what already runs goes on. Exactly the number free holds nothing | a daemon case with a reader of its own |
| D2 what a held work item shows | Given D1, then the work item's line says "Waiting for disk space" in the group of work in progress. The sentence at its view's foot says how much is free, that this leaves out what macOS can clear by itself, how much is kept free, and the two ways on: to free space, or to lower "Disk kept free" in the Machine dialog. That dialog lists the waiting sessions under "Waiting for disk space" | cases of the view, and a built-app case |
| D11 what a held release shows | Given D1 and the session is a release's, then the sentence that says it works is the foot's sentence of D2 in its place, with "the session" for "the stage": under "Propose the number and the order" for the ask, and in the release's row of the dialog "Open a release" for the session that judges its number or its settle. No other release and no other repository says it | cases of the view and of the daemon, and built-app cases of the ask and of the row |
| D3 it ends by itself | Given D1, when enough space is free again, then the sessions start within a minute, with no press and with no window open, in the queue's order and as many as the cap on agents allows | a daemon case |
| D4 the person ends it | Given D1, when the person lowers the number to what is free or less, 0 among them, then the sessions start at once | a daemon case, and the built-app case of D2 |
| D5 the person stops it | Given D1, then "Stop", an archive and a delete take the session out of the queue as they do today | the cases that hold it for the cap, one of them under the hold |
| D6 the disk and the cap | Given the cap on agents reached and the disk under the number, then the words are those of the disk, and the session starts only when neither holds it | a daemon case and a case of the view |
| D10 the disk and the usage limit | Given a chain that rests on its account's usage limit, then no session is asked for and the words are the limit's, whatever is free. Once that hold ends, by its reset or by "Start now", the stage's session waits for the disk as D1 says, with the disk's words. "Start now" ends no hold of the disk, which the person ends as D4 says | a daemon case |
| D7 a disk that cannot be read | Given a daemon that reads no disk, or whose read fails, then nothing is held by it, and a session it held starts at the read that fails | a case of the module, and a daemon case |
| D8 what a person opens | Given D1, then a pane opens, a work item is created with its warning, and a heavy command takes its turn, each as with a free disk | a daemon case for the pane and the creation |
| D9 a daemon that ends meanwhile | Given D1, when the daemon stops or dies and starts again, then the chain goes on as any chain a stop cut, and is held again while the disk is still low. Where a ruling waited, the question stands in the record, and the ruling is asked for again with no further round | a daemon case |

## User flow

The work changes a flow of the person who handed an issue over: a chain can wait for disk space, and the person can free space, lower the number or stop it. The work owes `user-flow.md`.

## What the daemon could do beyond the issue

None of these is in the work. Each names its cost and which condition of `docs/roadmap.md` *Releases and the tracker* it meets for an issue of its own.

- **Name the temporary folders Claude Code keeps for sessions that ended, with their sizes, and offer to remove them.** Met: on 2026-12-25 one session's folder held 78.9 GB on the owner's machine. Cost: a read of a large tree, and a safe way to tell that no session still needs a folder, which Claude Code does not document.
- **Count a worktree's size by what it alone takes.** `du` counts blocks that pnpm shares through APFS, so a worktree of 574 MB takes 33 MB more (F6), and the cap on worktrees proposes too few. Condition: the code shows it, since the form tells the person something false about the room. Cost: a read of each file's private size, which no program of macOS prints, so native code.
- **Notify the person when only they can end the hold**, as when nothing of Owlery's runs and the disk stays low. Condition: none yet. Cost: small, a rule of the line's state and one notification.
- **Offer to archive merged work items at low disk.** #899 holds it, closed by the owner. Condition: none new.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | **The number.** The caps gain the member `diskKeptFree`: a whole number of decimal gigabytes from 0, no upper bound, default 10. It is a key of `limits.json`, an optional field of `setCaps` (null returns it to the default), and the optional field `diskKeptFree: { proposed: number; set: number \| null }` of the `machine` message, absent from a daemon of an older build. `keepFreeBytes`, in the plan's disk and in the worktrees' part of `machine`, carries the number in force, in bytes. The cap's label is "Disk kept free" | phase 3; the window; `limits.json` at the next start |
| H2 | **The hold.** The field `diskKeptFree` of H1 gains `holds: boolean`: true while at least one headless session waits and the last read of the disk found less free than the number. While it is true, every session of `machine.agents.queue` waits for the disk, whatever the cap on agents. The daemon sends `machine` again whenever `holds` changes. A window reads an absent field as false | the window |
| H3 | **What a session of no work item was begun for.** `HeadlessInfo` gains the optional `begunFor: { repositoryId: number; releaseId: number \| null }`, with the release whose number or settle the session judges, or null for the proposal a person asks. A session of a work item, and a daemon of an older build, send none, and the window then says what it said before | the window |

## Rule changes

- change
  file: docs/architecture.md
  section: Agent adapters
  from: The prompt names the folder, the session's file tools read it, and the daemon removes it when the session's process has exited.
  to: The prompt names the folder, the session's file tools read it, and the daemon removes it when the session's process has exited. A folder an earlier daemon left goes too, once the command line of no process names it. A session clones the repository there with `git clone --shared`, which copies none of its objects, since each session's clones would otherwise hold the repository's whole history again.
- change
  file: docs/architecture.md
  section: Memory design
  from: They are how many agents and how many worktrees run at once, how many panes a work item's view shows at once, and how many heavy commands run at once.
  to: They are how many agents and how many worktrees run at once, how many panes a work item's view shows at once, how many heavy commands run at once, and how much of the worktrees' disk is kept free.
- change
  file: docs/architecture.md
  section: Memory design
  from: plus the free disk less 10 GB, divided by the largest worktree measured there
  to: plus the free disk less what is kept free, divided by the largest worktree measured there
- change
  file: docs/architecture.md
  section: Memory design
  from: or the free disk would fall under the 10 GB kept free, because
  to: or the free disk would fall under what is kept free, because
- change
  file: docs/architecture.md
  section: Memory design
  from: The work item's line says that it waits for the machine and its place in the queue, and a stage's time counts from its start.
  to: The work item's line says what the session waits for, and a stage's time counts from its start.
- change
  file: docs/architecture.md
  section: Memory design
  from: The form states the free disk, the 10 GB kept free and that need.
  to: The form states the free disk, what is kept free and that need.
- add
  file: docs/architecture.md
  section: Memory design
  to: **A headless session starts only while the worktrees' disk has the space free that is kept free, and the person sets how much that is.** The daemon keeps 10 GB free until the person sets another whole number of gigabytes under "Disk kept free" in the Machine dialog, and 0 holds nothing back. Space that macOS can clear by itself does not count as free, because the daemon's read of the disk leaves it out. While less is free, a session waits in the queue, its work item's line says that it waits for disk space, as the dialog "Open a release" says of a release's session, and the daemon reads the disk again until the session can start. The person frees space or lowers the number, and the work goes on with no other press. What already runs goes on, and the hold keeps back no pane, no creation and no heavy command. It is on sessions because their clones are what Owlery's own work writes most.
    check: apps/desktop/test/disk-hold.test.ts apps/desktop/test/view-machine.test.ts
- change
  file: docs/architecture.ko.md
  section: 에이전트 어댑터
  from: 프롬프트가 그 폴더를 밝히고, 세션의 파일 도구가 그 폴더를 읽으며, 세션의 프로세스가 끝나면 데몬이 그 폴더를 지웁니다.
  to: 프롬프트가 그 폴더를 밝히고, 세션의 파일 도구가 그 폴더를 읽으며, 세션의 프로세스가 끝나면 데몬이 그 폴더를 지웁니다. 앞선 데몬이 남긴 폴더도 어느 프로세스의 명령줄도 그 폴더를 대지 않으면 지웁니다. 세션은 그 폴더에 `git clone --shared`로 저장소를 복제하고, 이 명령은 저장소의 객체를 복사하지 않습니다. 그러지 않으면 세션의 복제본마다 저장소의 기록 전체가 한 벌씩 더 쌓이기 때문입니다.
- change
  file: docs/architecture.ko.md
  section: 메모리 설계
  from: 동시에 도는 에이전트 수와 worktree 수, 작업 하나의 화면이 한 번에 보이는 칸 수, 그리고 동시에 도는 무거운 명령의 수가 그 상한입니다.
  to: 동시에 도는 에이전트 수와 worktree 수, 작업 하나의 화면이 한 번에 보이는 칸 수, 동시에 도는 무거운 명령의 수, 그리고 worktree의 디스크에 남겨 두는 공간이 그 상한입니다.
- change
  file: docs/architecture.ko.md
  section: 메모리 설계
  from: 남은 디스크에서 10 GB를 뺀 값을
  to: 남은 디스크에서 남겨 둘 공간을 뺀 값을
- change
  file: docs/architecture.ko.md
  section: 메모리 설계
  from: 남은 디스크가 남겨 둘 10 GB 밑으로 내려가게 되면
  to: 남은 디스크가 남겨 둘 공간 밑으로 내려가게 되면
- change
  file: docs/architecture.ko.md
  section: 메모리 설계
  from: 작업의 줄은 컴퓨터를 기다린다는 것과 대기열에서의 순서를 말하고, 단계의 시간은 시작한 때부터 셉니다.
  to: 작업의 줄은 세션이 무엇을 기다리는지 말하고, 단계의 시간은 시작한 때부터 셉니다.
- change
  file: docs/architecture.ko.md
  section: 메모리 설계
  from: 만드는 창은 남은 디스크, 남겨 두는 10 GB, 그리고 그 크기를 말합니다.
  to: 만드는 창은 남은 디스크, 남겨 두는 공간, 그리고 그 크기를 말합니다.
- add
  file: docs/architecture.ko.md
  section: 메모리 설계
  to: **headless 세션은 worktree의 디스크에 남겨 두기로 한 공간이 비어 있을 때만 시작하고, 얼마를 남겨 둘지는 사람이 정합니다.** 데몬은 10 GB를 남겨 두고, 사람은 Machine 대화 상자의 "Disk kept free"에서 그 값을 다른 정수 GB로 바꿉니다. 0이면 아무것도 붙들지 않습니다. macOS가 스스로 비울 수 있는 공간은 비어 있는 것으로 치지 않습니다. 데몬이 읽는 디스크 값에 그 공간이 들어 있지 않기 때문입니다. 비어 있는 공간이 그보다 적으면 세션은 대기열에서 기다리고, 작업의 줄은 디스크 공간을 기다린다고 말하고, 릴리스의 세션이면 대화 상자 "Open a release"가 그렇게 말하며, 데몬은 세션이 시작할 수 있을 때까지 디스크를 다시 읽습니다. 사람이 공간을 비우거나 그 값을 낮추면 더 누를 것 없이 일이 이어집니다. 이미 도는 것은 계속 돌고, 칸과 작업 만들기와 무거운 명령은 이것이 붙들지 않습니다. 세션을 붙드는 것은 Owlery가 하는 일 가운데 세션의 복제본이 디스크에 가장 많이 쓰기 때문입니다.
    check: apps/desktop/test/disk-hold.test.ts apps/desktop/test/view-machine.test.ts
- change
  file: docs/design.md
  section: Components and their states
  from: with how to take that work, "Waiting for the machine", the sentence of a chain
  to: with how to take that work, "Waiting for the machine", "Waiting for disk space", the sentence of a chain
- change
  file: docs/design.md
  section: Components and their states
  from: "Heavy commands at once" and "Hold runs at usage", a whole percent whose sentence says that a chain's next stage waits while a window of its account has used that share: the cap's name
  to: "Heavy commands at once", "Disk kept free", in whole gigabytes, and "Hold runs at usage", a whole percent whose sentence says that a chain's next stage waits while a window of its account has used that share: the cap's name
- change
  file: docs/design.md
  section: Components and their states
  from: the agents' row ends with the caption "Waiting for the machine", and under it
  to: the agents' row ends with the caption "Waiting for the machine", or "Waiting for disk space" where the disk holds them, and under it
- change
  file: docs/design.md
  section: Components and their states
  from: with the free disk, the 10 GB kept free and what a worktree of the repository takes
  to: with the free disk, what is kept free and what a worktree of the repository takes
- change
  file: docs/design.md
  section: Components and their states
  from: While the dialog asks, the button reads "Withdraw the ask" and the sentence says that Owlery is asking the orchestrator.
  to: While the dialog asks, the button reads "Withdraw the ask" and the sentence says that Owlery is asking the orchestrator, or, while the disk holds the ask's session back, that it waits for disk space, with what is free, what is kept free and the two ways on. The row of a release says the same in the place of its close's sentence while the disk holds back the session that judges its number or its settle.
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: "Waiting for the machine", 계정의 사용 한도가
  to: "Waiting for the machine", "Waiting for disk space", 계정의 사용 한도가
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: "Heavy commands at once", "Hold runs at usage"의 행이고("Hold runs at usage"는
  to: "Heavy commands at once", "Disk kept free", "Hold runs at usage"의 행이고("Disk kept free"는 정수 GB로 적고, "Hold runs at usage"는
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: 에이전트 행의 끝에 캡션 "Waiting for the machine"이 놓이고
  to: 에이전트 행의 끝에 캡션 "Waiting for the machine"이, 디스크가 붙들고 있으면 "Waiting for disk space"가 놓이고
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: 남은 디스크, 비워 두는 10 GB, 이 저장소의 작업 트리가
  to: 남은 디스크, 비워 두는 공간, 이 저장소의 작업 트리가
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: 대화 상자가 묻는 동안 단추는 "Withdraw the ask"로 읽히고, 문장은 Owlery가 orchestrator에 묻고 있다고 말합니다.
  to: 대화 상자가 묻는 동안 단추는 "Withdraw the ask"로 읽히고, 문장은 Owlery가 orchestrator에 묻고 있다고 말합니다. 디스크가 그 세션을 붙들고 있는 동안에는 문장이 디스크 공간을 기다린다는 것과 비어 있는 공간, 남겨 두는 공간, 이어 가는 두 가지 길을 말합니다. 릴리스의 번호나 settle을 판단하는 세션을 디스크가 붙들고 있으면, 그 릴리스의 행도 닫는 일의 문장 자리에서 같은 것을 말합니다.

## Statements of a rewritten fact

### R1 The command a role session clones with

*Scope* item 1.

```
git grep -n -F -e '--no-local' -- . ':(exclude)agentory/threads'
```

| Statement | The build |
|---|---|
| `apps/desktop/role-bundle/agents/framer.md`, "in your scratch folder with `git clone --no-local`" | rewritten |
| `apps/desktop/role-bundle/skills/agent-contract/SKILL.md`, *22*'s third way, "or a `git clone --no-local` of the worktree" | rewritten |
| `apps/desktop/test/role-bundle-frame.test.ts`, "A probe that runs the repository's code runs from a clone" | rewritten |
| `apps/desktop/test/role-bundle-shared-skills.test.ts`, "for (const said of" | rewritten |
| `apps/desktop/test/role-session-cases.ts`, "return `git clone -q --no-local" | rewritten |
| `apps/desktop/test/role-session.test.ts`, "Owlery's repository at the run's commit, made with", and its call of git | stands: it makes the case's own repository, which must hold its objects itself |
| `apps/desktop/test/merged-parts.ts` and `apps/desktop/test/release-close-github.test.ts`, each its call of git | stands: a case's own remote, no session's clone |
| `apps/desktop/measurements/daemon-git.md`, `apps/desktop/measurements/ready-worktree.md` and `apps/desktop/measurements/suite-times.md`, each its method's row | stands: it says how a dated measurement was taken |

### R2 What becomes of a scratch folder an earlier daemon left

*Scope* item 2.

```
git grep -n -i -E "session that outlived|earlier daemon may still write|earlier daemon's (session|is left)|an earlier one left may still|앞선 데몬의 세션" -- . ':(exclude)agentory/threads'
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/daemon-role-sessions.ts`, "each daemon process and a folder an earlier one left may still be" | rewritten, with the unit that moves to the new module |
| `apps/desktop/test/daemon-role-sessions.test.ts`, "An earlier daemon's session 1, whose ids counted from 1" | rewritten |
| `apps/desktop/test/daemon-role-sessions.test.ts`, "A scratch folder for each session that writes in one" | rewritten |
| `docs/architecture.md`, *Agent adapters*, "The id alone does not name the scratch folder" | stands: a session of an earlier daemon can still write its folder, and L2 keeps it |
| `docs/architecture.ko.md`, *에이전트 어댑터*, "세션 id만으로 작업 폴더의 이름을 짓지 않는 것은" | stands, as the English edition does |

### R3 The disk kept free is 10 GB

*Scope* item 3, H1.

```
git grep -n -E 'KEEP_FREE_BYTES|10 GB' -- . ':(exclude)agentory/threads'
```

| Statement | The build |
|---|---|
| `apps/desktop/src/shared/machine.ts`, the constant, the worktrees' proposal, its count of more worktrees and its sentence | rewritten: the constant is the default, and the rest take the number |
| `apps/desktop/src/daemon/daemon-machine.ts`, the import, the plan's disk and the worktrees' part of the machine | rewritten |
| `README.md`, *A work item's worktree: its setup and its ports*, "Owlery keeps none where it would pass that cap" | rewritten |
| `README.ko.md`, the same section, "그 상한을 넘게 되거나 디스크에 남는 공간이" | rewritten |
| `docs/architecture.md`, *Memory design*, "The daemon reads the machine at its start", and "Creating a work item warns" | rewritten |
| `docs/architecture.ko.md`, *메모리 설계*, "데몬은 시작할 때 컴퓨터를 읽고", and "작업을 만들 때 디스크가" | rewritten |
| `docs/design.md`, *Components and their states*, "The warning of the "New work item" form" | rewritten |
| `docs/design.ko.md`, *부분과 그 상태*, ""New work item" 양식의 경고" | rewritten |
| `apps/desktop/measurements/ready-worktree.md`, "The volume held about 30.4 GiB free" | stands: a dated measurement |
| the cases of `apps/desktop/test/daemon-machine-queue.test.ts`, `apps/desktop/test/daemon-machine.test.ts`, `apps/desktop/test/machine-dialog.test.ts`, `apps/desktop/test/machine.test.ts`, `apps/desktop/test/ready-worktree-decisions.test.ts`, `apps/desktop/test/ready-worktree.test.ts` and `apps/desktop/test/view-form.test.ts` that the search prints | stands: each holds the default, or a disk the case itself gives |

### R4 A headless session waits for a place under the cap on agents alone

*Scope* item 4.

```
git grep -n -i -E 'place under the cap|wait for a place|waits for the cap on agents|over the cap on agents|상한을 넘는 headless' -- . ':(exclude)agentory/threads'
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/agent-queue.ts`, "The queue of the headless sessions that wait for a place" | rewritten |
| `apps/desktop/src/daemon/daemon-machine.ts`, the comments of `queueNow` and `drainQueue` in what the machine is given | rewritten |
| `apps/desktop/src/daemon/daemon-parts.ts`, "The role sessions: a headless session's start" | rewritten |
| `apps/desktop/src/daemon/daemon-role-sessions.ts`, the file's head, and the comments of a queued session, of the queue and of what starts it | rewritten |
| `apps/desktop/src/renderer/view/machine.ts`, "of it waits: a session of it that waits for the cap on agents" | rewritten |
| `apps/desktop/src/shared/protocol-sessions.ts`, "What a headless session is doing" | rewritten |
| `docs/architecture.md`, *Memory design*, "A headless session over the cap on agents waits in a queue" | rewritten, in its sentence on the work item's line. The rest stands, since the cap holds as it did and the new rule stands beside it |
| `docs/architecture.ko.md`, *메모리 설계*, "에이전트 상한을 넘는 headless 세션은" | rewritten, as the English edition is |
| `docs/architecture.md`, *Code runs the order, the orchestrator judges*, "A work item's build waits until" | stands: a chain held by another work item gives its place up as before |
| `apps/desktop/src/renderer/view/ready-worktree.ts`, "Owlery sets up one worktree of this repository ahead" | stands: it is the cap on worktrees |
| `apps/desktop/test/chain-handover-pane.test.ts`, `apps/desktop/test/chain-handover.test.ts`, `apps/desktop/test/daemon-machine-queue.test.ts` and `apps/desktop/test/screenshots-release.ts`, each its case or its words | stands: each is a case of the cap, with the disk free |

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| the making and the removal of a scratch folder | `apps/desktop/src/daemon/daemon-role-sessions.ts#makeScratch`, `apps/desktop/src/daemon/daemon-role-sessions.ts#dropScratch` | `apps/desktop/src/daemon/scratch-folders.ts` |
| the expectation that an earlier daemon's scratch folder stays | `apps/desktop/test/daemon-role-sessions.test.ts`, the case "gives each role's session the places its commands write and are refused" | L1 in its place; L2 holds that the folder of a session still at work stays |

Framed 2026-12-25 by framer, before the build.
