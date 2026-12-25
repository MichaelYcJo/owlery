# Design: a role session writes no file another program runs (#469)

The tree as read at `fefd26a747f5a1c7ea6badad95fa4b8de10e85e9`.

## Scope

The issue leaves a choice: refuse each such file, or name each such write before anything runs it. This work names it, twice. The daemon answers each call of a file tool that writes, so it names the file on the work item's line before it answers the call, which is before the file stands. At the stage's end it reads the tree, writes what the stage did as a heavy decision in the stage's commit, and so also names what no call showed: a command's write, a rename and a write through a link. `frame/plan.md` *Alternatives considered* holds the choice with its grounds.

Where the line stands. A file is of the class where a program runs what the file names without a person having asked for the repository's code to run. H1 lists the names. A package script, a test, a file of a hooks folder and a command that `agentory/config.json` names are on the other side: they run because somebody runs the repository's command, the daemon's commit and its broad gate among them, and they are the work that a round reads.

In:

1. The class of H1, the judgment of whether a path or a call's path is of it, the read of a worktree's files of the class and the sentences of the decision, as a subject of its own in `apps/desktop/src/daemon/run-files.ts` (rows N1 to N9, L2).
2. The decision at the stage's end. Each stage of the daemon's chain whose grant writes a file is read before its session and after it, and its edits become the decision of H2 in the stage's commit, or in the commit of its own that a failed stage's `.env` decision takes (rows M1 to M7).
3. The name at the call. Before the daemon allows a file tool's write of a path of the class, the working stage holds the path (H4), the daemon sends it, and the work item's line shows it (rows L1 to L6).
4. The read before a stage's session outlives the daemon, so a stage that the daemon's end cut is still read against what stood before its first session, and is named from its start (rows M8, L7).
5. The rule in `docs/architecture.md` *Agent adapters* and its Korean edition, and the line's part in `docs/design.md` *Components and their states* and its Korean edition (`## Rule changes`), with a case that reads both editions of the first for each name of H1 (row D1).

Out:

- **A refusal of these files**, to a file tool or to a command. The grant's refusal of a `.git` and a `.gitattributes` part stays as it is.
- **A name for a command's write before the stage ends.** The daemon reads no command's text, so it learns of that write from the tree. The issue is about a session's file tools. By the sentence the executable of Claude Code 2.1.341 holds (`frame/grounding.md` F3), its sandbox refuses a command the parts `.mcp.json`, `.vscode`, `.idea`, `.claude/commands`, `.claude/agents` and shell rc files. So what a command can still write unseen until the stage's end is `.worktreesetup`, each file under `.claude` outside those two folders, its `settings.json` among them, and whichever spelling of a refused name that sandbox does not hold, which was not run.
- **What runs because somebody runs the repository's command.** `docs/architecture.md` *Agent adapters* already says that the daemon's commit runs the repository's hooks and the broad gate runs the repository's command, each outside the sandbox, on files a crafter wrote. Issue #314 asked for that statement and was closed on it. The inspection's prompt already names a check's command that the branch changed (`docs/aicd.md` *The inspection and its check*).
- **A file under an ignored path that the broad gate later runs**, which the issue's first comment adds. It runs because the gate runs the repository's command, so it stands with the item above, and no list of names finds it: a command writes such paths as its work, as an install does.
- **A text an agent reads as rules**, such as `CLAUDE.md`. It starts no program, and a round reads it in the diff.
- **The folders `.cursor` and `.zed` and the file `.envrc`.** That a program runs a command from them when a folder is opened was not read, so H1 does not hold them.
- **A stage a pane's session runs, and a person's own session in a pane.** The person's own Claude Code answers each write there by the person's settings (`apps/desktop/src/daemon/adapters/claude-roles.ts`).
- **A settler's session.** It runs outside a chain's stage, in a worktree the daemon made for the settle, and the daemon commits only the paths the settle's rule names.
- **A stage whose grant writes no file**: a proofer's, an inspector's and the orchestrator's. They hold no tool that writes, and the launch refuses their commands the worktree.

## User scenarios & acceptance *(mandatory)*

"Marked" means that the commit of the stage's record carries the decision of H2 and that it names the path. "Named on the line" means that the working stage holds the path as H4 states and the line shows the part of row L5. Each path is from the worktree's top.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| L1 a file tool's call | Given a build whose crafter calls a file tool to write `.vscode/tasks.json`. Then the path is named on the line before the daemon answers the call, and the daemon allows the write. | a daemon case that reads the work item sent before the call's answer, red without the name; the run on the real path |
| L2 the readings of a call's path | Given a call whose path is relative, holds white space around it, another letter case, or a folder that is a link. Then it is named where a reading of the path that the grant's rule reads holds a part of H1, by the text and by where it lands. A call the daemon refuses names nothing. | cases of the module; a daemon case for the refused call |
| L3 the stage ends | Given a stage that named a path on the line. When the stage ends. Then the ended stage holds no path, and the line's part is gone. What remains is the decision of H2, where the reads show an edit. | a daemon case |
| L4 the file is put back | Given a stage whose file tool wrote a file of the class and whose later call, or command, gave it the bytes it had before the stage. Then the path is named on the line until the stage ends, and the stage's commit carries no decision for it. | a daemon case |
| L5 what the line shows | Given a work item whose working stage holds a path. Then its line's second row holds, after the count of the decisions, the words "Wrote a file that runs", and to a pointer and a screen reader they name each path. A window of an earlier build drops the field and shows no such part, and a stage an earlier build stored holds none. | a case of the line's view; the screenshot of the line |
| L6 what a call does not show | Given a write a command made, a rename, a write through a link that stood under a name of H1, or a write Claude Code made with no request to the daemon. Then it is not named on the line while the stage runs, and it is marked at the stage's end (N2, N6, N7). | the rows it cites |
| L7 a daemon that ends meanwhile, on the line | Given a stage that named a path on the line, and a daemon that ended while its session ran. Then the next daemon sends the stage with the path. When the stage runs again, each path that differs from the kept read of M8 is named on the line from the stage's start. | a daemon case that closes the daemon during the session |
| N1 a file tool's write | Given a build whose crafter writes `.vscode/tasks.json` with a file tool. Then the file is marked as made. | a daemon case, and the run on the real path |
| N2 a command's write | Given a build whose command writes `.claude/settings.json`. Then the file is marked as made, where the sandbox let the command write it. | a daemon case, and the run on the real path |
| N3 a nested folder | Given a stage that writes `packages/x/.claude/settings.json`. Then it is marked by that path. | a case of the module |
| N4 another letter case | Given a stage that writes `.VSCODE/tasks.json`, or a name of H1 with a default-ignorable code point in it. Then it is marked. | a case of the module, red without the fold |
| N5 a link the stage makes | Given a stage that makes a link named `.mcp.json`. Then the link is marked as made. | a case of the module |
| N6 a write through a link | Given a link that stood before the stage under a name of H1, to a file or a folder inside the worktree. When the stage changes the bytes the link leads to. Then the path under the name of H1 is marked as changed. | a case of the module, red where the link's text alone is read |
| N7 a rename | Given a stage that moves a file to `.vscode/tasks.json`, or moves a folder named `.vscode` away. Then the path is marked as made, or each file of the folder as removed. | a case of the module |
| N8 an ignored file | Given a `.gitignore` that names `.vscode/`. When a stage writes `.vscode/tasks.json`. Then it is marked, and the decision says that git ignores it and no commit carries it. A file below a folder that git ignores whole under another name, such as `node_modules/pkg/.vscode/tasks.json`, and a file inside a submodule are not read. | a case of the module |
| N9 a file the stage left alone | Given a worktree that held files of the class before the stage, the person's own or a copy the setup made, and the empty folder `.claude/.cc-writes/` that a sandboxed session's Claude Code leaves. When the stage edits none of them. Then the stage's commit carries no such decision. | a case of the module, a daemon case, and the run on the real path |
| M1 changed and removed | Given a file of the class the worktree held. When the stage changes it, or removes it. Then it is marked as changed, or as removed. | a case of the module |
| M2 a commit alone | Given a path of the class whose worktree file kept its bytes, and that the head's tree holds otherwise after the stage than before it. Then it is marked as committed. A commit that a later commit of the stage took back marks nothing, and nor does a file that a merge under way before the stage brought from its other side. | a case of the module |
| M3 a stage that fails | Given a stage that edits a file of the class and fails. Then the decision stands in a commit of its own, as the `.env` decision of a failed stage does. | a daemon case |
| M4 both marks | Given a stage that writes `.vscode/.env`. Then the `.env` decision and the decision of H2 each name it, in a block of its own. | a daemon case |
| M5 a read that fails | Given a worktree whose files of the class git cannot list, before the session or after it. Then the session still runs, and the stage's commit carries a heavy decision of H2 that says the files were not read, with git's words. | a case of the unit that decides, and a daemon case |
| M6 a person's write meanwhile | Given a person's pane that writes a file of the class in the worktree while the stage runs. Then it is marked. The two reads cannot tell the writers apart, so the decision says what became of the file since the read before the stage, and its grounds say that the reads name no writer. A file the person or another program wrote before the read before the stage, or after the one after it, is not marked. | a daemon case for the writes outside the two reads; a case of the module for the grounds |
| M7 what the person sees after the stage | Given a marked stage. Then the decision the daemon sends with the work item holds a `heavy:` line, so the line, the pull request's *Read before merging* and the delegated merge take it as they take each heavy decision (`docs/architecture.md` *Code runs the order, the orchestrator judges*). A window or a daemon of an earlier build reads the block as any decision of the kind `local`. | a daemon case that reads the work item sent |
| M8 a daemon that ends meanwhile | Given a stage whose session wrote a file of the class, and a daemon that ended, or closed, before the read after the session. When the next daemon runs a stage of that work item whose grant writes. Then the file is marked by that stage. Where the kept read is absent or does not read, the stage is read from a new read before its session. | a daemon case that closes the daemon during the session |
| D1 the rule is written | Given the tree after the build. Then `docs/architecture.md` *Agent adapters* and its Korean edition state the choice with its grounds, and each holds each name of H1. | a case that reads both documents in the tree; `node scripts/documents-check.mjs` |

## User flow

The work changes no flow a user follows. The person reads the line's new part where they read the line's other parts, and meets the decision where they meet each heavy decision today: on the work item's line, in its view under "Decided without asking", and at the top of the pull request.

## What the daemon could do beyond the issue

- **Name each file of the class that the branch changed in the prompt of a round and of the inspection**, as the inspection's prompt names a check's command the branch changed. The reviewer then judges what the file would run, and not only that it changed.
- **Ask before Owlery itself opens a pane, an editor or a terminal in a worktree whose working stage holds a path of H4, or whose heavy decision of H2 the person's look does not hold.**
- **Give the `.env` mark the kept read of *Scope* item 4.** A stage that the daemon's end cut loses its `.env` mark today, because the read before the session stands in memory alone and a daemon that closes skips the read after it (`apps/desktop/src/daemon/daemon-chain-stage.ts`).
- **Read a pane's stage the same way.** The chain command knows where a pane's stage starts and ends, and takes no read around it.
- **Name a stage's edit of `CLAUDE.md` to the next stage.** A role session reads the repository's `CLAUDE.md` as rules (`docs/architecture.md` *What each session loads*), so a crafter's edit of it reaches the proofer and the inspector of the same work item.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | The class. A path is of it where one of its parts, read as the grant reads a `.git` part (Unicode's default-ignorable code points dropped, then upper case, then lower case), is one of: `.claude`, `.mcp.json`, `.vscode`, `.idea`, `.worktreesetup`, `.bashrc`, `.bash_profile`, `.bash_login`, `.profile`, `.zshrc`, `.zprofile`, `.zshenv`, `.zlogin`. The part may be a folder, a file or a link. | phases 2 to 4; the person, in the two editions of `docs/architecture.md`; the case of D1 |
| H2 | The decision. One block of `decisions.md` of the kind `local`, by `owlery`, apart from the `.env` decision's block. Its `decided:` names the stage as the `.env` decision names it, then each path in the order of the paths with what became of it since Owlery read the worktree before the stage (made, changed, removed, committed), and where the paths stand (the commits made since then change them, git ignores them, or neither, and nothing of a path git cannot say it of). It says of no path who wrote it, and its `grounds:` says that the reads do not say it. It holds one `heavy:` line and one `grounds:` line. For M5 its `decided:` says that the files were not read and quotes git's words. | the daemon's reader of `decisions.md`; the window's view and line; the pull request stage; the person |
| H3 | The `check:` line of the rule of `docs/architecture.md` names `apps/desktop/test/run-files.test.ts` and `apps/desktop/test/chain-run-files.test.ts`. The first holds the module's cases and the case of D1, so `scripts/suite-reads.mjs` names it among the readers of both editions. The second holds the daemon cases. | `node scripts/documents-check.mjs`; the listing of the test files that read given paths |
| H4 | The field `runFiles` of `apps/desktop/src/shared/protocol-chain.ts#ChainStage`, optional: the paths of the class, from the worktree's top, that the stage's session was allowed to write with a file tool, each once, in the order of the calls, and those L7 names at the stage's start. Set while the stage works, before the answer to the call that adds a path; kept in the stored chain where the daemon ended while the stage worked; absent at every other time, on a stage that named none and in a stage an earlier build stored. A reader takes an absent field as no path. | the window's line (phase 3); a window and a daemon of an earlier build, which drop it; phase 4 |

## Rule changes

- add
  file: docs/architecture.md
  section: Agent adapters
  to: **A stage may edit a file that another program runs without being asked to run the repository's code, and the daemon names each such edit: a file tool's write on the work item's line before the write is made, and every edit as a heavy decision when the stage ends. It refuses none.** Such a file is one whose path holds a part named `.claude` or `.mcp.json`, from which Claude Code takes settings, hooks and servers when it starts in the folder; `.vscode` or `.idea`; `.worktreesetup`, which Owlery runs from the main checkout when it makes a worktree; or `.bashrc`, `.bash_profile`, `.bash_login`, `.profile`, `.zshrc`, `.zprofile`, `.zshenv` or `.zlogin`, which a shell runs where the folder is its home. The part is read as a `.git` part is. Claude Code's own sandbox refuses a command the names `.mcp.json`, `.vscode` and `.idea`, two folders of `.claude` and shell rc files, and its file tools none of them (read in the executable of 2.1.341 on 2026-12-25). A refusal was weighed and not taken. An issue may ask for a change of such a file, and a refusal would stop that work until a person wrote the file by hand. A refusal also holds one way of writing: the daemon's rule answers a file tool's call and reads no command, so a command, a rename or a link would pass it. The daemon answers each call of a file tool that writes, so before it allows one whose path is such a file, it names the path on the stage the chain runs, and the work item's line shows it until the stage ends. A command's write is named only when the stage ends, since the daemon reads no command. Before the session of a chain's stage whose grant writes a file, and after it, the daemon reads each such file of the worktree, tracked, untracked or ignored, by its bytes and through a link. A file made, changed or removed between the two reads, and one whose text in the branch's tree the commits made between them change, is named in a decision of the kind `local` that holds a `heavy:` line, in the stage's commit. The reads do not say who wrote a file, so one that the person or another program writes meanwhile is named too, and the decision names no writer. The work item's line and the top of its pull request show it, and a delegated merge waits for the person's look ([Code runs the order, the orchestrator judges](#code-runs-the-order-the-orchestrator-judges)). The read before a session is kept in the run folder until the read after it, so a stage that the daemon's end cut is still read against what stood before it. A package script, a test and a file of a hooks folder are not named: they run because somebody runs the repository's command, and they are the work a round reads.
    check: apps/desktop/test/run-files.test.ts apps/desktop/test/chain-run-files.test.ts
- add
  file: docs/architecture.ko.md
  section: 에이전트 어댑터
  to: **단계는 저장소의 코드를 돌리라는 말 없이도 다른 프로그램이 실행하는 파일을 고칠 수 있고, 데몬은 그렇게 고친 것을 하나하나 밝힙니다. 파일 도구가 쓰는 것은 쓰기 전에 작업의 줄에 밝히고, 고친 것 전부는 단계가 끝날 때 무거운 결정으로 적습니다. 거절하는 것은 없습니다.** 그런 파일은 경로의 한 부분이 다음 가운데 하나인 파일입니다. Claude Code가 그 폴더에서 시작할 때 설정과 훅과 서버를 읽어 가는 `.claude`와 `.mcp.json`, 그리고 `.vscode`와 `.idea`, Owlery가 워크트리를 만들 때 메인 체크아웃에서 읽어 돌리는 `.worktreesetup`, 그 폴더가 셸의 홈일 때 셸이 돌리는 `.bashrc`, `.bash_profile`, `.bash_login`, `.profile`, `.zshrc`, `.zprofile`, `.zshenv`, `.zlogin`입니다. 그 부분은 `.git` 부분을 읽는 방식으로 읽습니다. Claude Code의 샌드박스는 명령이 `.mcp.json`, `.vscode`, `.idea`, `.claude`의 두 폴더, 셸 rc 파일을 쓰는 것을 거절하지만, 파일 도구에는 그 어느 것도 거절하지 않습니다(2026-12-25에 2.1.341의 실행 파일에서 읽음). 거절하는 안도 견주어 보았지만 택하지 않았습니다. 이슈가 그런 파일을 고쳐 달라고 할 수 있는데, 거절하면 사람이 그 파일을 손으로 쓸 때까지 그 작업이 멈춥니다. 거절은 쓰는 길 하나만 막기도 합니다. 데몬의 규칙은 파일 도구의 호출에 답할 뿐 명령을 읽지 않으므로, 명령이나 이름 바꾸기나 링크는 거절을 지나갑니다. 데몬은 파일 도구가 쓰려는 호출마다 답하므로, 경로가 그런 파일인 호출을 허락하기 전에 체인이 돌리는 단계에 그 경로를 밝히고, 작업의 줄은 단계가 끝날 때까지 그것을 보여 줍니다. 명령이 쓴 것은 단계가 끝날 때에야 밝힙니다. 데몬이 명령을 읽지 않기 때문입니다. 체인의 단계 가운데 파일을 쓰도록 허락받은 단계의 세션 앞과 뒤에, 데몬은 워크트리에 있는 그런 파일을 git이 추적하든 추적하지 않든 무시하든 모두, 바이트로, 링크를 따라가며 읽습니다. 두 번의 읽기 사이에 생기거나 바뀌거나 없어진 파일과 그 사이의 커밋이 브랜치의 트리에서 바꾼 파일은, 그 단계의 커밋에 `heavy:` 줄이 있는 `local` 종류의 결정으로 적힙니다. 읽기만으로는 누가 썼는지 알 수 없으므로, 그 사이에 사람이나 다른 프로그램이 쓴 파일도 적히며, 결정은 누가 썼다고 말하지 않습니다. 작업의 줄과 PR 맨 위가 그것을 보여 주고, 맡긴 머지는 사람이 그것을 볼 때까지 기다립니다([순서는 코드가, 판단은 orchestrator가](#순서는-코드가-판단은-orchestrator가)). 세션 앞에서 읽은 것은 세션 뒤에 읽을 때까지 실행 폴더에 두므로, 데몬이 끝나면서 끊긴 단계도 그 단계 전에 있던 것과 견주어 읽습니다. 패키지 스크립트, 테스트, 훅 폴더의 파일은 밝히지 않습니다. 이것들은 누군가 저장소의 명령을 돌려서 실행되고, 리뷰 회차가 읽는 작업이기 때문입니다.
    check: apps/desktop/test/run-files.test.ts apps/desktop/test/chain-run-files.test.ts
- change
  file: docs/design.md
  section: Components and their states
  from: the count of the decisions made without asking, the setup's words, the words of a spend expected past a budget, the badge of the commits since the person last looked and the inspection's place, and a part with no words takes no room.
  to: the count of the decisions made without asking, the words of a file that another program runs, the setup's words, the words of a spend expected past a budget, the badge of the commits since the person last looked and the inspection's place, and a part with no words takes no room. Where the stage a chain runs, or the one the daemon's end cut, was allowed to write, with a file tool, a file that another program runs, those words read "Wrote a file that runs" in `--ink-muted`, and to a pointer and a screen reader they name each path.
- change
  file: docs/design.md
  section: Components and their states
  from: The count of the decisions, the setup's words, the words of a spend expected past a budget and the badge are set in the line's own face,
  to: The count of the decisions, the words of a file that another program runs, the setup's words, the words of a spend expected past a budget and the badge are set in the line's own face,
- change
  file: docs/design.md
  section: Components and their states
  from: The words of a spend expected past a budget give way first, before the count of the decisions, and their full words stay to a pointer and a screen reader.
  to: The words of a spend expected past a budget give way first, before the count of the decisions, and those of a file that another program runs last, once the count is cut to its first number. The full words of both stay to a pointer and a screen reader.
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: 묻지 않고 내린 결정의 수, 작업 트리 준비(Setup)의 문구, 예산을 넘을 것으로 예상되는 지출의 문구, 사람이 마지막으로 본 뒤의 커밋 수를 담은 배지, 검수의 자리가 이 순서로 놓이고, 문구가 없는 부분은 자리를 차지하지 않습니다.
  to: 묻지 않고 내린 결정의 수, 다른 프로그램이 실행하는 파일의 문구, 작업 트리 준비(Setup)의 문구, 예산을 넘을 것으로 예상되는 지출의 문구, 사람이 마지막으로 본 뒤의 커밋 수를 담은 배지, 검수의 자리가 이 순서로 놓이고, 문구가 없는 부분은 자리를 차지하지 않습니다. 체인이 돌리는 단계나 데몬이 끝나면서 끊긴 단계가 다른 프로그램이 실행하는 파일을 파일 도구로 쓰도록 허락받았으면, 그 문구는 `--ink-muted`로 "Wrote a file that runs"라고 쓰고, 포인터와 화면 낭독기에는 경로를 하나하나 밝힙니다.
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: 결정의 수, 작업 트리 준비의 문구, 예산을 넘을 것으로 예상되는 지출의 문구, 배지는 줄의 글꼴인
  to: 결정의 수, 다른 프로그램이 실행하는 파일의 문구, 작업 트리 준비의 문구, 예산을 넘을 것으로 예상되는 지출의 문구, 배지는 줄의 글꼴인
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: 예산을 넘을 것으로 예상되는 지출의 문구는 결정의 수보다 먼저 물러나고, 그 온전한 문구는 포인터와 화면 낭독기에 남습니다.
  to: 예산을 넘을 것으로 예상되는 지출의 문구는 결정의 수보다 먼저 물러나고, 다른 프로그램이 실행하는 파일의 문구는 결정의 수가 첫 수만 남기고 잘린 뒤에야 물러납니다. 두 문구는 온전한 채로 포인터와 화면 낭독기에 남습니다.

## Statements of a rewritten fact

### R1 What a stage's commit carries as a decision of the kind `local`

*Scope* item 2 gives a stage a second decision of that kind, beside the one an edit of a `.env` file owes.

```
git grep -n -e 'kind `local`' -- docs apps/desktop/src apps/desktop/test apps/desktop/role-bundle scripts
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/chain/says.ts`, "The `heavy:` line of a decision of the kind `local`, which marks an edit of a `.env` file" | stands: it speaks of the `.env` decision's line alone |
| `apps/desktop/src/daemon/chain/says.ts`, "What the daemon records of a stage's edits of the `.env` files" | stands: it speaks of the `.env` decision's sentence alone |
| `apps/desktop/src/daemon/daemon-chain-stage.ts`, "Who a decision or a step Owlery writes on its own reading names" | stands: the new decision is also from Owlery's read of the worktree |
| `apps/desktop/src/daemon/daemon-chain-stage.ts`, "role, and, for a role whose grant writes, a decision of the kind `local`" | rewritten |
| `apps/desktop/src/daemon/stage-outcome.ts`, "waits for the machine with, the decision of the kind `local` an edit of a" | rewritten where the build places the new decision's unit in that module, and stands otherwise |
| `apps/desktop/src/daemon/stage-outcome.ts`, "The grounds of a decision of the kind `local` that marks an edit of a `.env` file" | stands: it speaks of the `.env` decision's grounds alone |
| `apps/desktop/src/daemon/stage-outcome.ts`, "A decision of the kind `local`, as a stage's edit of a `.env` file owes it" | rewritten |
| `apps/desktop/src/daemon/stage-outcome.ts`, "The decision of the kind `local` a stage owes, from the `.env` files of its" | stands: it speaks of the `.env` decision alone |
| `apps/desktop/src/daemon/stage-outcome.ts`, "decision of the kind `local` where it owes one; none where it owes" | rewritten |
| `apps/desktop/src/renderer/view/decisions.ts`, "A decision of the kind `local` that holds no `heavy:` line marks no change of the machine" | stands: the new decision holds a `heavy:` line and is a change on the machine |
| `apps/desktop/test/chain-handover.test.ts`, "marks an edit of an ignored `.env` file a build made as a heavy decision" | stands: the case writes no file of the class, and row M4 holds the stage that owes both |
| `apps/desktop/test/stage-outcome.test.ts`, "with, the decision of the kind `local` an edit of a `.env` file owes, with" | rewritten where the build places the new decision's unit in the module that file holds, and stands otherwise |
| `apps/desktop/test/stage-outcome.test.ts`, "owes a decision of the kind `local` by the one given, heavy, naming each ignored `.env` file" | stands: it holds the `.env` decision alone |

### R2 What the second row of a work item's line holds

The two `change` items of `## Rule changes` for `docs/design.md` and its Korean edition add a part to the row.

```
git grep -n -e 'the setup.s words, the words of a spend' -e '작업 트리 준비(Setup)의 문구, 예산을' -e 'then the setup.s words while it runs' -- docs apps/desktop/src apps/desktop/test
```

| Statement | The build |
|---|---|
| `docs/design.md` *Components and their states*, "Its second row holds, in this order, the line's text" | rewritten |
| `docs/design.ko.md` *부분과 그 상태*, "두 번째 행에는 줄의 글, 묻지 않고 내린 결정의 수" | rewritten |
| `apps/desktop/src/renderer/index.html`, "A line is two rows: the state's icon, the title and the state's age" | rewritten |
| `apps/desktop/src/renderer/list.ts`, "After the text, how many heavy decisions the person has not seen" | rewritten |

## Removes

- nothing
  why: the work adds a module, a second decision of a stage, a field of a working stage, a part of the line and a rule's paragraph, and takes no unit, case or rule out of the tree.

Framed 2026-12-25 by framer, before the build.
