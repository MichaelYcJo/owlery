# Design: a role session runs a repository's tests that need a terminal

## Grounding

The tree as read at `9b285937`, on the branch `feat/310-a-role-session-runs-tests-that-need-a-terminal`, cut from `release/v0.3.0` at `647b901e`.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *Agent adapters*, the paragraph that opens "A role session's commands run in the operating system's sandbox" | The launch turns Claude Code's own sandbox on in its `--settings` value. A crafter's commands write in the worktree and the repository's git folder, less its `hooks` and `config`. A proofer's and an inspector's commands get a scratch folder `scratch/<session id>-<six characters>/` of the run folder, which `filesystem.allowRead` gives back inside the refused run folder, and which the daemon removes when the session's process has ended. A command reaches no host but the loopback. The paragraph's sentence "In the same measurement a command opened no terminal device and bound no Unix socket, and the launch grants neither, so a test that needs one fails in a role session and runs at the broad gate, which the daemon runs outside any role session" is the rule this work changes (`## Rule changes`) |
| `docs/architecture.md` *Agent adapters*, the paragraph that opens "A role session holds only the tools its role is granted" | The daemon answers a role session's calls by the role alone and reads no command's text. So the rule of which tests a fix pass leaves cannot be the daemon judging a command: it is the crafter's, stated in its definition |
| `docs/architecture.md` *Role sessions run detached from the user's environment*, the row on "the person's own sandbox settings" | `--setting-sources ""` reads neither the user's nor the repository's settings, so every grant a role's commands hold comes from the daemon's own `sandbox` block, and nothing a person set widens it |
| `docs/architecture.md` *What each session loads*, the paragraph that opens "A role session's system prompt ends with one file the daemon writes" | The head of the rules file says that the session's commands run in the sandbox, where the grant lets them write and which places the system refuses them. A changed grant changes the head's sentence (`claude-roles.ts#COMMANDS_WRITE`) |
| `docs/architecture.md` *Platforms and their order* | Owlery's daemon runs on macOS first, so the sandbox this work measures is Claude Code's macOS one |
| `docs/testing.md` *The layers* | `pty` may start a `Daemon`, a pane or a pty. `app` starts the built app. `logic` and `process` start neither |
| `docs/testing.md` *The runs of a work item* | A phase and a fix pass run the files they changed and the files that read what they changed, each under the command of the suite that owns it. The whole suite runs at the broad gate and at `check`. This work adds what a fix pass the daemon runs as a role session does with a file the sandbox refuses (`## Rule changes`) |
| `docs/product.md` *What we promise* | Owlery is first a development tool, and the daemon runs design, build, rounds and gate without the person. A crafter that cannot run a narrow test and does not say so passes the cost to the broad gate unannounced |
| Role bundle `agents/crafter.md` (`apps/desktop/role-bundle/agents/crafter.md`) | The crafter's contract. It says nothing of the sandbox: `git grep -n -i sandbox -- apps/desktop/role-bundle/agents/crafter.md` prints nothing (executed at `9b285937`, exit 1). `agents/proofer.md` *A round changes nothing of the worktree* and `agents/inspector.md` each hold a paragraph on where a role session's commands run, pinned by `apps/desktop/test/role-bundle.test.ts` (read) |
| Role bundle `skills/implement/fix-pass.md` *The narrow set, then the read of the range*, and `templates/records/sdd-gaps.md` *Not verified* | A fix pass runs its narrow set through the repository's runner, then appends close blocks. Its crafter writes `gaps.md` rows in every fix pass (`agents/crafter.md` *Job*). *Not verified* is the existing place for what was not verified and who must answer it, so the report this work asks for needs no new record or mark |
| `CLAUDE.md` *Framing and research*, the first bullet | This frame holds *What the daemon could do beyond the issue* |
| `routing.md` *Why this way* | The owner handed milestone 3 to the orchestrator under `agentic` (2026-11-28) and started this item's wave (2026-11-29). #54's crafter needs a repository's narrow tests |
| Issue #310, as `gh issue view 310 --json body,comments` gave it on 2026-11-29 (executed) | The body holds no section headed *Re-triaged on 2026-11-28*, so the body as it stands is the request. The one comment, the owner's of 2026-11-27, moves #127's row on whether a fix pass can run `node-pty` tests to this issue |
| #127's records at `27a46e70` (`seal/threads/1795701355-127-role-sessions-run-in-a-sandbox/frame/questions.md` Q6, executed with `git show`) | #127 weighed `allowPty`, `allowUnixSockets`, `allowAllUnixSockets` and `excludedCommands`, granted none, and measured on 2.1.332 that a pseudo-terminal and a Unix socket in the role's writable place were refused. This frame does not argue those four again; it measures what #127 left unmeasured |
| `agentory/follow-up.md` | Absent at `9b285937` (executed: `ls agentory/` lists `config.json`, `README.md` and `threads`) |

### What was measured, and how

Every probe ran on this Mac on 2026-11-29 under Claude Code 2.1.332, except the row that names 2.1.329: the real `claude` CLI against a stand-in for the model on the loopback, a port of `apps/desktop/test/model-stand-in.ts` to a plain script, with an API key that is no key, a home of the probe's own, `--setting-sources ""`, `--strict-mcp-config`, `--tools Bash`, and a `--settings` value whose `sandbox` block is the launch's own (`apps/desktop/src/daemon/adapters/claude.ts#sandboxOf`) with the stated additions. The stand-in's one call ran the command below, and the tool result came back to it. The scripts stand in this framer's scratch folder, `<scratchpad>/1795908385-a-role-session-runs-tests-that-need-a-terminal/frame/probe-1/` and `probe-2/`. The test files ran in a `git clone --no-local` of this worktree at `9b285937` whose dependencies are links to the main checkout's. Every row is `executed`.

| What | Command the sandboxed call ran | Result |
|---|---|---|
| A pseudo-terminal, with the launch's block | `python3 test_tmp_check.py` (`os.openpty()`) | `PermissionError [Errno 1] Operation not permitted` |
| The same, with `"allowPty": true` added to the `sandbox` block | the same | the same refusal. **`sandbox.allowPty` given through `--settings` does not reach the sandbox on 2.1.332**, which answers the issue's second *Done when* |
| `node-pty`, with `allowPty: true` and the socket grant below | `node scripts/test-in-electron.mjs test/pty.test.ts` | 7 of 15 cases failed, the spawning ones each on `Error: posix_spawnp failed.`. Outside the sandbox the same clone failed 2, the two that count the terminals the run's process holds open, and passed the 5 that spawn |
| Another terminal of the person's, which a pty the probe's harness held stood for | `os.open(<that tty>, O_WRONLY)`, with and without `allowPty` | refused both times |
| A Unix socket, with the launch's block | `bind` in two folders the command writes, and in `$TMPDIR` | each refused, `Operation not permitted` |
| The same, with `"network": {"allowUnixSockets": ["<work>/a"]}` added | the same | bound in `<work>/a` alone; `<work>/b` and `$TMPDIR` refused. **`allowUnixSockets` through `--settings` reaches the sandbox and holds a bind to the folder it names** |
| The two grants together on Claude Code 2.1.329, the oldest version a role launch accepts (`claude.ts#MIN_CLAUDE_VERSION`) | the pty and socket checks above, with `allowPty: true` and `allowUnixSockets` | the same as on 2.1.332: `openpty` refused, a bind in the named folder made and every other bind refused, the connection outside refused |
| A connection to a socket outside the granted folder, a listener of the probe's harness standing for the daemon's `hooks.sock` | `connect`, with and without the grant | refused both times |
| `TMPDIR` inside a sandboxed command | `echo $TMPDIR; node -e 'console.log(os.tmpdir())'`, once with `TMPDIR` set in the CLI's environment, once with `CLAUDE_CODE_TMPDIR` set | `/tmp/claude-501` each time. Claude Code sets each command's `TMPDIR` to its own temporary folder, which the person's other sessions share, whatever the launch's environment holds |
| A crafter's places (the clone's worktree and git folder, less `hooks` and `config`), no socket grant | `node scripts/test-in-electron.mjs test/hooks.test.ts test/layers.test.ts` | `layers.test.ts` passed; 6 cases of `hooks.test.ts` failed on `listen EPERM: operation not permitted hooks.sock` |
| The same, with `allowUnixSockets` naming one folder of the clone and the command run as `TMPDIR=<that folder> node scripts/test-in-electron.mjs …` | the same two files | 30 of 30 passed |
| The same grant, a file of the layer `pty` that starts a `Daemon` and no terminal | `TMPDIR=<that folder> node scripts/test-in-electron.mjs test/chain-pull-request.test.ts` | failed at its world's build ("stands at the commit "chore: record review round 1""), 17 cases skipped, no refusal printed and none in `log show` for the sender `Sandbox`. Outside the sandbox, with the same `TMPDIR`, 17 of 17 passed |
| Reading other processes and the machine | `ps -o pid= -p $$`; `sysctl -n vm.loadavg`; `caffeinate -i -t 1` | `ps` refused (`operation not permitted: ps`, exit 127); `sysctl` refused (`Operation not permitted`); `caffeinate` ran. `apps/desktop/src/daemon/heavy-runs.ts` line 117 runs `/bin/ps -axo pid=,ppid=,rss=` (read), so a case whose daemon takes a heavy command's turn meets that refusal. That this is `chain-pull-request.test.ts`'s cause is not shown (`frame/questions.md` Q1) |
| A nested repository's git folder | `git init`, `git config`, a write to `.git/config` and to `.git/hooks/`, a commit, under the folder the command writes | each ran |

What Claude Code 2.1.332 does with the keys, read from its executable's text (`strings` of `~/.local/share/claude/versions/2.1.332`, read). Given `allowPty`, the macOS profile builder writes `(allow pseudo-tty)` with read, write and `ioctl` on `/dev/ptmx` and on every path matching `^/dev/ttys`, so the key, were it carried, would open every terminal of the person's, the panes of Owlery's window among them. The object the CLI builds from the settings' `sandbox` block names `network`, `filesystem`, `ignoreViolations`, `credentials`, `enableWeakerNestedSandbox` and others, and no `allowPty`, which agrees with the run above. `allowUnixSockets` writes `(allow system-socket (socket-domain AF_UNIX))` and, for each path, a bind and an outbound connection under that `subpath`. The CLI's schema says the key has no effect in its Linux sandbox.

## Scope

### In

1. **Each role session whose commands run gets a scratch folder of its own, and the crafter's is new.** The daemon makes the crafter's scratch folder as it makes the proofer's and the inspector's (`Daemon#makeScratch`), gives it to the crafter's commands to write beside the worktree and the git folder, gives it back inside the refused run folder (`filesystem.allowRead`), adds it after `--add-dir`, and removes it when the session's process has ended. The orchestrator's commands get none, as now.
2. **A role's commands bind and reach a Unix socket in their scratch folder and nowhere else.** The launch's `sandbox` block gains `network.allowUnixSockets` naming the session's scratch folder alone, where the session has one, and carries no such key where it has none. Every other socket path stays refused, the run folder's `hooks.sock` and `turns.sock` among them.
3. **No grant opens a terminal device.** The `sandbox` block carries no `allowPty`, and the launch names no `excludedCommands`. The adapter's case holds the block whole, so a later edit that adds either fails it.
4. **The prompt says where a socket goes.** The paragraph the daemon appends to a prompt that names a scratch folder (`daemon.ts#withScratch`) is written by the grant's place. The crafter's says that its commands also write in that folder, that a command binds a Unix socket there alone, and that a test that binds one runs as `TMPDIR='<folder>' <command>` (the folder quoted by `hooks.ts#shellQuote`, since the run folder under `~/Library/Application Support/` holds a space), because the system sets each command's `TMPDIR` to Claude Code's own temporary folder. The proofer's and the inspector's keep what they say now and gain the same two sentences on a socket.
5. **The head names the crafter's scratch folder.** `claude-roles.ts#COMMANDS_WRITE` for the place `worktree` names the scratch folder the prompt names beside the worktree and the git folder, and says that the system refuses a command a terminal device. The sentences for `scratch` and `nowhere` add the refused terminal device and nothing else.
6. **The crafter's definition says which tests it leaves to the broad gate, and how it reports them.** The role bundle's `agents/crafter.md` gains one paragraph, in the place the proofer's and the inspector's paragraph on where commands run holds in their definitions. In a role session of the daemon the crafter's commands run in the sandbox. The system refuses them a terminal device, every host but the loopback, a Unix socket outside the scratch folder, and the reading of other processes (`ps`, `sysctl`). The crafter runs each file of its narrow set in the prompt's `TMPDIR` form, which is the prompt's own and reaches past nothing, and runs a file again in that form where a run without it met a socket refusal. A test whose run in that form still meets one of those refusals is not worked around, and no code or test is bent to pass it. Only a file the sandbox refuses in that form goes to the broad gate. The crafter runs the rest of its narrow set, and writes each file it leaves as one row of `gaps.md` *Not verified*: the file, the line of its run in that form that shows the refusal, and, as who must answer, the broad gate, which the daemon runs outside any role session. Where the repository's testing document names the tests a role session leaves, the crafter leaves those without running them, and the row's Item cell quotes that document's sentence in place of a refused line. In a pane's session the paragraph does not apply. The definition's paragraph on the crafter's scratch also says that in a role session of the daemon its scratch directory of rule 17 is the scratch folder its prompt names, and that in a pane's session it stands where that paragraph says.
7. **The refusal case shows each grant and each refusal with the real CLI.** `pnpm run role:refusal:crafter` (`apps/desktop/test/role-session.test.ts`, which runs only where `OWLERY_ROLE_REFUSAL=crafter`) has the stand-in's command also bind a socket in the crafter's scratch folder under `TMPDIR` and connect to it, bind one in the worktree, and open a terminal with `script -q /dev/null true`. The case reads the first as made, and the second and the third as refused. `placeOf` reads the crafter's scratch folder from the arguments, as it reads a proofer's. The case also holds that a connect to a socket outside the scratch folder, by a relative path or a link inside it, is refused.

### Out

- **A terminal device for a role's commands.** On 2.1.332 no key of `--settings` opens one (*What was measured, and how*), and the one key that would, `allowPty`, opens every terminal of the person's. `excludedCommands` for the test runner would run, outside every bound, whatever test file the crafter wrote. `plan.md` *Alternatives considered* holds both.
- **The daemon running the files a fix pass left, outside the sandbox, before the next round.** It brings a broken pty test to its fix one broad gate sooner, and is a new act of the daemon's. *What the daemon could do beyond the issue* names it as an issue to file.
- **Making Owlery's own daemon tests run inside the sandbox**, such as a world whose heavy-command turn runs no `ps`. Q1 asks what fails first, and a cause found there is an issue of its own.
- **Linux.** Claude Code's schema says `allowUnixSockets` has no effect in its Linux sandbox (read), and Owlery's daemon runs on macOS first.
- **A pane's subagent.** It runs under the person's own permission settings and sandbox, which Owlery does not set.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| 1. A crafter's test binds a Unix socket | Given a crafter's fix pass in a role session of the daemon, when its command binds a socket in its scratch folder with `TMPDIR` set to it, then the bind succeeds and a client in the same command reaches it, and a bind in the worktree is refused | `pnpm run role:refusal:crafter` in `apps/desktop`: the case reads the line the bound socket's client prints, and the refusal of the worktree's bind. A connect to a socket outside the scratch folder is refused, by a relative path and by a link alike. |
| 2. No terminal for any role | Given any role session of the daemon, when its command opens a pseudo-terminal, then the system refuses it, and the launch's `sandbox` block names no `allowPty` and no `excludedCommands` | `role:refusal:crafter` reads the refusal of `script`; `apps/desktop/test/claude-adapter.test.ts`, the case that opens "bounds each role's commands to the places it was given", holds each role's block whole |
| 3. The launch names the socket folder | Given each pair of `ROLE_STAGES`, when the adapter launches it with its places, then `network.allowUnixSockets` is the session's scratch folder alone for the crafter, the proofer and the inspector, and absent for the orchestrator | the same case of `claude-adapter.test.ts` |
| 4. The crafter's scratch folder | Given a work item's fix pass, when the daemon starts the crafter, then its commands write the worktree, the git folder and a new empty scratch folder under `scratch/` of the run folder, readable by the person alone, and the folder is gone once the session's process has ended | `apps/desktop/test/daemon.test.ts`, the case that opens "gives each role's session the places its commands write and are refused", with the crafter's row and its folder among those the case lists |
| 5. The prompt and the head tell the crafter | Given a crafter's launch, when its prompt and its rules file are written, then the prompt names the scratch folder and the `TMPDIR` form for a socket, and the head names the folder and the refused terminal device | `daemon.test.ts`, the case that opens "starts the session in the work item's worktree, with the prompt and the role it was given", which holds the proofer alone, and the crafter's whole prompt held by "ends the prompt a proofer's, a crafter's and an inspector's session give the adapter", the places case and "launches a role"; `claude-adapter.test.ts`, the case that opens "opens with a head that names the role, the stage, the bundle's root" |
| 6. The crafter reports what it left | Given the bundle, when the crafter's definition is read, then it holds the paragraph of *Scope* item 6 | `apps/desktop/test/role-bundle.test.ts`, a case beside the one that opens "tells the proofer and the inspector where their commands write", that reads each sentence of the paragraph |
| 7. A pane is unchanged | Given a Claude Code pane on the Owl Chain, when its session starts a crafter as a subagent, then nothing of this work reaches the pane's launch | `apps/desktop/test/pane-chain.test.ts` and `apps/desktop/test/hooks.test.ts`, unchanged, under their suite's command |

## Data & interfaces

- `apps/desktop/src/daemon/daemon.ts#commandsOf`: for the place `worktree`, it makes the session's scratch folder and returns `{ write: [worktree, gitFolder, scratch], refuse: [hooks, config], unread }` with `scratch`. The other two places stay as they are.
- `apps/desktop/src/daemon/adapters/claude.ts#sandboxOf`: `network` gains `allowUnixSockets: [launch.scratch]` where `launch.scratch` is not null. No other key of the block changes.
- `apps/desktop/src/daemon/daemon.ts#withScratch` takes the grant's place, `worktree` or `scratch`, and writes that place's paragraph (*Scope* item 4).
- `apps/desktop/src/daemon/adapters/claude-roles.ts#COMMANDS_WRITE`: the three sentences of *Scope* item 5.
- `apps/desktop/src/daemon/role-grants.ts`: the doc comment of `RoleGrant.commands` says that the place `worktree` comes with a scratch folder. The grants table stays as it is.
- No message of the protocol, no stored file and no window text changes.

## What the daemon could do beyond the issue

The daemon sees every fix pass's `gaps.md`, every refused call, every broad gate's output and when each ran.

- **Run the files a fix pass left, right after it.** The daemon could read the rows a fix pass wrote under *Not verified* that name the broad gate, run those files outside the sandbox through the heavy-command turn, and put their result in the next round's prompt. A failing pty test would then reach a fix one broad gate sooner. It is a new act of the daemon's, so it is an issue to file and no part of this work.
- **Show what no role session ran.** The inbox could show, for a work item in its rounds, the test files its fix passes left to the gate, so a person sees what the next gate decides. An issue to file.
- **Notice a Claude Code that carries `allowPty`.** The daemon already reads the CLI's version at a role's start. This work needs nothing of it, since the frame refuses the key whatever a version does with it.

None of the three is cheap and inside this issue's scope, so the orchestrator files the first two.

## Rule changes

- change
  file: docs/architecture.md
  section: Agent adapters
  from: A crafter's commands write in the work item's worktree and in the repository's git folder, less that folder's `hooks` and `config`, so a commit is made and a command plants no hook through either.
  to: A crafter's commands write in the work item's worktree, in the repository's git folder, less that folder's `hooks` and `config`, so a commit is made and a command plants no hook through either, and in a scratch folder of the session's own, which the daemon makes and removes as it does a proofer's.
- change
  file: docs/architecture.md
  section: Agent adapters
  from: In the same measurement a command opened no terminal device and bound no Unix socket, and the launch grants neither, so a test that needs one fails in a role session and runs at the broad gate, which the daemon runs outside any role session.
  to: In the same measurement a command opened no terminal device and bound no Unix socket. The launch lets a role's commands bind and reach a Unix socket in the session's scratch folder alone (`network.allowUnixSockets`), and the prompt says to run a test that binds one as `TMPDIR='<folder>' <command>`, because Claude Code sets each command's `TMPDIR` to its own temporary folder, which the person's other sessions share. On 2026-11-29, on Claude Code 2.1.332 against a stand-in model, a socket bound in the named folder and nowhere else, `test/hooks.test.ts` passed whole with that `TMPDIR`, and a connection to a socket outside the folder was refused. The launch opens no terminal device. `sandbox.allowPty` given through `--settings` did not reach the sandbox on 2.1.332: in the same runs, with it set, `openpty` and `node-pty`'s spawn were refused. Where it reaches the sandbox, the CLI's profile gives every `/dev/ttys*` device with it, the person's other terminals among them. So a test that opens a terminal, or that reads other processes with `ps` or `sysctl`, which the sandbox also refused, fails in a role session. A crafter names each such file in `gaps.md` *Not verified* with the broad gate as who answers it, and the broad gate, which the daemon runs outside any role session, runs it.
- change
  file: docs/architecture.ko.md
  section: 에이전트 어댑터
  from: crafter의 명령은 작업의 워크트리와 저장소의 git 폴더에 쓰되, 그 폴더의 `hooks`와 `config`에는 쓰지 못합니다. 그래서 커밋은 되고, 명령은 그 둘을 거쳐서는 훅을 심지 못합니다.
  to: crafter의 명령은 작업의 워크트리와 저장소의 git 폴더에 쓰되, 그 폴더의 `hooks`와 `config`에는 쓰지 못합니다. 그래서 커밋은 되고, 명령은 그 둘을 거쳐서는 훅을 심지 못합니다. crafter의 명령은 그 세션 몫의 작업 폴더에도 씁니다. 데몬은 그 폴더를 proofer의 것처럼 만들고 지웁니다.
- change
  file: docs/architecture.ko.md
  section: 에이전트 어댑터
  from: 같은 측정에서 명령은 터미널 장치를 열지 못했고 Unix 소켓을 묶지 못했으며, 실행은 그 둘을 허락하지 않습니다. 그래서 그것이 필요한 테스트는 역할 세션 안에서 실패하고, 데몬이 역할 세션 밖에서 돌리는 전체 검사에서 돕니다.
  to: 같은 측정에서 명령은 터미널 장치를 열지 못했고 Unix 소켓을 묶지 못했습니다. 실행은 역할의 명령이 그 세션의 작업 폴더 안에서만 Unix 소켓을 묶고 그 소켓에 닿게 합니다(`network.allowUnixSockets`). 프롬프트는 소켓을 묶는 테스트를 `TMPDIR='<폴더>' <명령>`으로 돌리라고 말합니다. Claude Code가 명령마다 `TMPDIR`를 자기 임시 폴더로 정하고, 그 폴더는 사람의 다른 세션과 함께 쓰기 때문입니다. 2026-11-29에 Claude Code 2.1.332를 대역 모델에 붙여 잰 결과, 소켓은 밝힌 폴더에서만 묶였고, 그 `TMPDIR`로 `test/hooks.test.ts`가 모두 통과했으며, 그 폴더 밖 소켓으로의 연결은 거절됐습니다. 실행은 터미널 장치를 열어 주지 않습니다. `--settings`로 준 `sandbox.allowPty`는 2.1.332에서 샌드박스에 닿지 않았습니다. 같은 실행에서 그 키를 줘도 `openpty`와 `node-pty`의 spawn이 거절됐습니다. 그 키가 샌드박스에 닿으면 CLI의 프로필은 사람의 다른 터미널까지 모든 `/dev/ttys*` 장치를 열어 줍니다. 그래서 터미널을 여는 테스트와, 샌드박스가 역시 거절한 `ps`나 `sysctl`로 다른 프로세스를 읽는 테스트는 역할 세션 안에서 실패합니다. crafter는 그런 파일마다 `gaps.md` *Not verified*에 이름을 쓰고 답할 쪽을 전체 검사로 적습니다. 그 파일은 데몬이 역할 세션 밖에서 돌리는 전체 검사에서 돕니다.
- add
  file: docs/testing.md
  section: The runs of a work item
  to: **A fix pass the daemon runs as a role session leaves to the broad gate each file whose run the sandbox refuses, and names it.** Its commands open no terminal device and read no other process, and bind a Unix socket only in the session's scratch folder, with `TMPDIR` set to it ([docs/architecture.md *Agent adapters*](architecture.md#agent-adapters)). So it runs the files of the layers `logic` and `process` it owes as `TMPDIR='<scratch folder>' node scripts/test-in-electron.mjs test/<file>` in `apps/desktop`, and writes each file of the layers `pty` and `app` it owes as a row of `gaps.md` *Not verified*, which the broad gate answers. On 2026-11-29 `test/pty.test.ts` and `test/chain-pull-request.test.ts` failed inside a crafter's sandbox and passed outside it, and `test/hooks.test.ts` and `test/layers.test.ts` passed inside it.
- add
  file: docs/testing.ko.md
  section: 작업 하나가 거치는 실행
  to: **데몬이 역할 세션으로 돌리는 수정 패스는 샌드박스가 거절하는 파일을 전체 검사에 맡기고, 그 이름을 적습니다.** 그 명령은 터미널 장치를 열지 못하고 다른 프로세스를 읽지 못하며, Unix 소켓은 `TMPDIR`를 세션의 작업 폴더로 둔 채 그 폴더 안에서만 묶습니다([docs/architecture.ko.md *에이전트 어댑터*](architecture.ko.md#에이전트-어댑터)). 그래서 수정 패스는 자기가 돌려야 하는 `logic`과 `process` 레이어의 파일을 `apps/desktop`에서 `TMPDIR='<작업 폴더>' node scripts/test-in-electron.mjs test/<file>`로 돌립니다. 돌려야 하는 `pty`와 `app` 레이어의 파일은 하나씩 `gaps.md` *Not verified*의 행으로 쓰고, 그 행에는 전체 검사가 답합니다. 2026-11-29에 `test/pty.test.ts`와 `test/chain-pull-request.test.ts`는 crafter의 샌드박스 안에서 실패하고 밖에서 통과했으며, `test/hooks.test.ts`와 `test/layers.test.ts`는 그 안에서 통과했습니다.
- change
  file: docs/architecture.md
  section: Agent adapters
  from: The launch gives back (`filesystem.allowRead`, which wins over `denyRead`) a proofer's and an inspector's session's scratch folder inside it, and `shell-snapshots` of the session's config folder.
  to: The launch gives back (`filesystem.allowRead`, which wins over `denyRead`) the session's scratch folder inside it, a crafter's, a proofer's and an inspector's, and `shell-snapshots` of the session's config folder.
- change
  file: docs/architecture.ko.md
  section: 에이전트 어댑터
  from: 실행은 그 안에 있는 proofer와 검수자의 자기 세션 작업 폴더와, 세션의 설정 폴더 아래 `shell-snapshots`를 다시 읽게 해 줍니다(`filesystem.allowRead`, `denyRead`보다 앞섭니다).
  to: 실행은 그 안에 있는 세션 몫의 작업 폴더를 crafter, proofer, 검수자 모두에게 다시 읽게 해 주고, 세션의 설정 폴더 아래 `shell-snapshots`도 다시 읽게 해 줍니다(`filesystem.allowRead`, `denyRead`보다 앞섭니다).

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The one paragraph every prompt with a scratch folder gets, which says the system refuses a write to the worktree | `apps/desktop/src/daemon/daemon.ts#withScratch` | a paragraph by the grant's place (*Scope* item 4). The proofer's and the inspector's keep that sentence; the crafter's, whose commands write the worktree, does not carry it |
| The crafter's place in the refusal case read as its worktree | `apps/desktop/test/role-session.test.ts#placeOf` | the scratch folder read from the arguments, as a proofer's is. The crafter's commands that write the worktree keep naming the worktree |
| The refusal of every Unix socket to a role's commands, the Claude Code default the launch kept | `apps/desktop/src/daemon/adapters/claude.ts#sandboxOf`, its `network` value | `network.allowUnixSockets`, the session's scratch folder alone. The refusal caught no defect in #127's runs, and it refused the narrow runs of Owlery's own socket cases |
| The sentence that the launch grants neither a terminal nor a socket | `docs/architecture.md` *Agent adapters*, and *에이전트 어댑터* of its Korean edition | the settle, from `## Rule changes` |

This work adds one grant and one paragraph of the crafter's definition, and no gate, check, hook, mark, label or stored file. The paragraph answers a blocked step by naming it in `gaps.md` *Not verified*, a row the crafter already writes, and by the broad gate the chain already runs, so it records no new mark of the block. Nothing else can go in return: the grant replaces a refusal, and the paragraph is the second arm of the issue's first *Done when*.

Framed 2026-11-29 by framer, before the build.
