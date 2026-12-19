# Design: each gate runs with a temporary folder of its own (#604)

## Grounding

The tree as read at `8cf2f2bcc`.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *Code runs the order, the orchestrator judges* | Its paragraph on the gate's run states that Owlery gives the command `OWLERY_GATE_NOTES`, a file made for that run outside the worktree. This work changes that sentence (*Rule changes*), so the folder of H1 is a rule and not only code. |
| `docs/architecture.md` *Overall layout* | A subject of the code stands in a module of its own, and no file under `apps/desktop/src` or `apps/desktop/test` passes 1,000 lines. This places the run's folder in a module of its own (*Scope* item 1). |
| `docs/testing.md` *The runs of a work item* | Names the suites a phase runs: the typecheck and the launcher's narrow run of the test files that read the change. *Phases* cites it. |
| `CLAUDE.md` *Framing and research* | Asks for *What the daemon could do beyond the issue*, and asks that what produces a symptom is named before its fix is framed. The row on what produces the symptom below answers it. |

**Who runs a gate.** read: `apps/desktop/src/daemon/daemon-gate.ts` runs each check of a work item's inspector module, the broad gate among them, for the daemon's chain. `apps/desktop/src/daemon/chain-command-stages.ts` runs the same checks for the chain command's `gate` in a pane. Both start the command through `apps/desktop/src/daemon/gate.ts`, as `/bin/sh -c` leading a process group of its own, in the worktree. Both make a notes folder for each run with `gate.ts`, named `owlery-gate-notes-` plus the characters `mkdtemp` adds, under the system's temporary folder, and remove it once the run ends. The plugin's `agentic gate` runs `node scripts/gate.mjs` in a session's own environment, and no code of this repository starts it. The plugin's code was not read.

**What produces the symptom.** read: the symptom is that a process a gate's run left can be told from other processes only by its script's name. What produces it is that the command inherits the `TMPDIR` of the daemon or of the pane. `gate.ts` builds the command's environment from a pane's environment, and `apps/desktop/src/daemon/pty.ts` copies every variable of it except the ones a pane alone inherits, `TMPDIR` among the copied. So every program a gate runs makes its files in the person's one temporary folder, among every other program's. The issue asks to change exactly that, so the frame changes it as the issue asks. What makes a process outlive its run is each case's own code, which #1603 fixed for one case. This issue does not ask to change that, and #602 and #447 hold it.

**The programs a gate runs read `TMPDIR`.** executed: `grep -rln "tmpdir()" apps/desktop/test | wc -l` printed 131: so many test files make their folders through Node's temporary folder. read: `apps/desktop/scripts/test-in-electron.mjs` makes each run's own folder under that folder and hands vitest the environment it was given, with `TMPDIR` kept. `apps/desktop/vitest.config.mts` adds only `OWLERY_TEST_LAYER` to each project's environment. `scripts/gate-course.mjs` makes its folder of failures under that folder. executed: with `pnpm` 10.33.0, a package script run as `TMPDIR=<scratch>/probe-tmp pnpm run --silent t`, whose script prints Node's `os.tmpdir()`, printed `<scratch>/probe-tmp`, so `pnpm` keeps the variable for the script it runs. Here `<scratch>` is this framer's scratch folder.

**A run under a `TMPDIR` of its own already passes for two layers.** read: `docs/testing.md` *The runs of a work item* has a role session run the test files of the layers `logic` and `process` with `TMPDIR` set to its scratch folder.

**macOS's limit on a socket's path.** executed: a probe served a Unix socket from Node 22.14.0 and reached it with `/usr/bin/nc -U -w 1 <path>` by full paths of 103, 104, 105 and 110 bytes. `nc` reached the 103-byte path and failed at each of 104 bytes and more. Node 22.14.0 bound and reached paths of up to 130 bytes. This limit stands outside the repository, in macOS's `nc`, and it bounds where the folder may stand. executed: `node -e` printed these byte lengths on the owner's Mac:

- The real path of the person's temporary folder, `/private/var/folders/<two characters>/<28 characters>/T`, is 56 bytes.
- The case *ignores a payload that is not JSON rather than crashing* of `apps/desktop/test/hooks.test.ts` reaches its socket through `nc` by the socket's full path. That path is 87 bytes there today.
- The same path is 106 bytes under `<that folder>/owlery-gate-XXXXXX`, past `nc`'s limit.
- It is 62 bytes under `/private/tmp/owlery-gate-XXXXXX`.

Other cases reach a socket by its full path from Electron's Node, as `apps/desktop/test/machine-dialog.test.ts` does with `turns.sock`. Electron's Node was not probed, and the Node probe above is the nearest measure.

**What a leftover's arguments hold.** read: `gh issue view 1603` (read 2026-12-19) names the ten leftovers of release 0.11.0 as `owlery-work-items-*/hanging-filter.sh`. That is a script in a folder a case made under its temporary folder, so the process's arguments name that folder. Under H1 they would name the run's folder. executed: in this framer's session, `ps -E -ww -o command= -p <pid>` and `ps eww -p <pid>`, for a `sleep` started with `TMPDIR` set, printed `sleep 30` and no environment. This session may run in a sandbox, so the run does not settle whether the daemon can read another process's environment. H3 hands the later parts the arguments, which the issue names, and not the environment.

**The citations of the notes folder's code.** executed: `git grep -n -e 'gate\.ts#gateNotes' -e 'gate\.ts#GATE_NOTES_VARIABLE' 8cf2f2bcc -- . ':(exclude)agentory/threads/'`, run from the repository's top, printed seven lines. One stands in each of `apps/desktop/src/daemon/chain-command-stages.ts`, `daemon-gate.ts`, `gate-failure-stages.ts`, `inspection-records.ts` and `stage-records.ts`, and two in `scripts/gate-record.mjs`. Each is a comment that *Scope* item 6 re-points. The search found these present lines, so it can fail.

**The bound on a file's size.** read: `scripts/file-sizes.mjs` sets the guide at 800 lines and the limit at 1,000. executed: `wc -l` gave 239 lines for `apps/desktop/src/daemon/gate.ts`, 537 for `daemon-gate.ts` and 631 for `chain-command-stages.ts`. It gave 727 for `apps/desktop/test/chain-gate.test.ts` and 918 for `apps/desktop/test/chain-command-stages.test.ts`, which stands past the guide.

**The repository's gate keeps no cache in its temporary folder.** read: the tools of the `Broad gate` command are `scripts/gate-course.mjs`, `tsc --noEmit` and `apps/desktop/scripts/test-in-electron.mjs`. Both scripts make a new folder for each run under the temporary folder, and `tsc --noEmit` writes no file. So no run of this repository's gate reads what an earlier run left there.

## Scope

In:

1. A new module, `apps/desktop/src/daemon/gate-folder.ts`, answers for the folder of one run of a check's command. It makes the folder H1 states, names its notes file and its temporary folder to the command, reads the notes, and removes the folder. It replaces the notes folder `gate.ts` makes today, and `gate.ts` keeps the start of the command's process.
2. The daemon's chain (`apps/desktop/src/daemon/daemon-gate.ts`) and the chain command's `gate` in a pane (`apps/desktop/src/daemon/chain-command-stages.ts`) make that folder for each run of a check. The second run for load is such a run. Each hands the command the two variables of H1 (S1, S2, S4, S6).
3. The run's folder is removed once the run has ended, however it ended, as H2 states. The removal runs off the daemon's event loop (S3).
4. A folder that cannot be made fails the stage before the command starts, as a notes folder that cannot be made does today (S5).
5. The sentence of `docs/architecture.md` and of its Korean edition that *Rule changes* names.
6. The seven comments that the search in *Grounding* listed now cite the new module.

Out:

- Listing, naming or ending the processes a run left. That is #602, and #447 for every stage.
- Naming the load that such leftovers make when the daemon holds or reruns a gate for load. That is #603.
- Removing a run's folder that a killed daemon or a killed chain command left, and the `owlery-gate-notes-*` folders that older builds left in the person's temporary folder. That is #615 (S8).
- The plugin's `agentic gate`, which runs `node scripts/gate.mjs` in a session, and every run of the suite outside a gate, such as a crafter's narrow run or `agentic mutate`. Owlery's code starts none of them, so no folder of Owlery's is theirs. The ten leftovers of release 0.11.0 came from cut-short runs of that kind. *What the daemon could do beyond the issue* item 1 holds them.
- The command of `Tests reading paths`, which `gate.ts` also starts. It is a listing bounded at two minutes and no check, so it keeps the person's temporary folder.
- A check's command that sets `TMPDIR` itself. Its programs follow the value it sets.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 The daemon's gate | Given a work item whose broad gate's command is a Node program, and the program prints `os.tmpdir()` and `OWLERY_GATE_NOTES` and leaves a detached child running a script it wrote under `os.tmpdir()`. When the daemon's chain runs the gate, then `os.tmpdir()` in the program is the `tmp` folder of a run's folder H1 states. The notes file is `notes.md` of that same folder. The child's arguments, as `ps -o command= -p <pid>` prints them, name the run's folder. Once the stage has ended, the run's folder no longer stands | A case of `apps/desktop/test/chain-gate.test.ts`, which stops the child by its recorded pid |
| S2 A pane's chain command | The same holds where the chain command's `gate` runs the check in a pane | A case that runs the chain command's `gate` subcommand in the case's own process, as `apps/desktop/test/chain-command-stages.test.ts` does |
| S3 Every end removes the folder | A run that passes, one whose command exits with another code, one a person stops, and one ended at the gate's time limit: after each, the run's folder stands no more. A file the command's programs left in `TMPDIR` is gone with it. A run ended by the daemon's close starts the same removal once its command has ended | Cases of the daemon's chain and of the chain command, one for each end their files already drive |
| S4 Runs at once and runs again | Two work items' gates that run at once, and the second run for load of one gate, each get a folder of their own. Neither run's `TMPDIR` names a folder of another | A case of the daemon's chain whose command records `$TMPDIR` for each run |
| S5 No folder | Where the run's folder cannot be made, the stage fails with a sentence that says the run's folder was not made and why, and no command starts | A case that gives the folder's maker a parent that is a file |
| S6 A path is no longer | `TMPDIR` of a run is `/private/tmp/owlery-gate-` followed by the six characters `mkdtemp` adds and `/tmp`, 36 bytes. A path under it is 20 bytes shorter than under the person's temporary folder on macOS, so a socket a case reaches by its full path through `nc` stays within macOS's limit wherever it did before | The pattern the S1 case asserts; this repository's suite passing under a daemon's gate |
| S7 A command of an older form | A check's command that writes into `OWLERY_GATE_NOTES` as before is read as before, and nothing reads the variable's path for its shape | The existing cases of `OWLERY_GATE_NOTES` in `apps/desktop/test/chain-gate.test.ts` and `apps/desktop/test/chain-command-stages.test.ts` |
| S8 A killed runner | Where the daemon or the chain command is killed during a run, or the daemon's process exits after its close before a removal has ended, the run's folder, or what the removal had not reached, stays under `/private/tmp` with the name H1 states. This work removes no such folder, and #615 does | read: #615 holds it; no case of this work |
| S9 A cache in the temporary folder | A tool of a check's command that keeps a cache in its temporary folder finds none at each run, since each run's `TMPDIR` starts empty. This repository's gate keeps none there (*Grounding*) | read |

## User flow

The work changes no flow a user follows.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | **The run's folder and the command's variables.** For each run of a check's command, Owlery makes one folder with `mkdtemp` under `/tmp`, readable by the person alone (mode `0700`). Its real path, which Owlery hands on, is `/private/tmp/owlery-gate-` followed by the characters `mkdtemp` adds on macOS. A reader matches the prefix `/private/tmp/owlery-gate-` or `/tmp/owlery-gate-`, and never the count of the characters after it. The folder holds an empty folder `tmp`, mode `0700`, and no file `notes.md` when the command starts. The command runs with `OWLERY_GATE_NOTES` set to `<folder>/notes.md` and `TMPDIR` set to `<folder>/tmp`, both real paths and with no slash at the end. `TMP` and `TEMP` stay as the environment had them. The command's working folder stays the worktree | Each check's command and every program it starts, through `os.tmpdir()` and `$TMPDIR`; `scripts/gate-record.mjs`, which reads `OWLERY_GATE_NOTES`; #602, #603 and #615; a person who reads the machine's processes |
| H2 | **The folder's life.** The folder is made before the command starts, and it stands for the whole run. Once the command's process has ended and the notes were read, the run removes the folder with everything in it, whatever ended the run: a pass, a failure, a stop, the time limit or the daemon's close. A removal that fails is logged, and the stage's result stands as it was. A process the run left keeps the folder's path in its arguments after the removal. A folder, or a part of it, stays only where the process that made it, the daemon or the chain command, ended before its removal did | #602, which lists a run's leftovers once its command has ended, by the folder in their arguments; #615, which removes what a killed process left |
| H3 | **Who knows the folder.** For a run of the daemon's chain, the daemon holds the run's folder from its making to its removal. A chain command's run in a pane holds its own folder, and the daemon is told nothing of it: the ask for a turn on the machine carries no folder. A run's folder is told apart from another program's by the prefix of H1 alone | #603, which tells the leftovers of earlier gates from the processes of gates that run now; #602 |

## What the daemon could do beyond the issue

1. **Every run of the suite in a folder of its own.** The ten leftovers of release 0.11.0 came from cut-short runs of the launcher outside a gate, such as `agentic mutate` stopping its baseline. A run of `apps/desktop/scripts/test-in-electron.mjs` could set `TMPDIR` to a folder of its own beside its suite's git home, under the same prefix grammar with its own word in it. The run that left a process would then be named, whoever started it. #1303's comment of 2026-12-19 asks for this, and no part of #1303 holds it. It falls outside this issue, which asks for gates.
2. **Every heavy command a session runs through the runner.** The daemon gives the turn to each command a session runs through `OWLERY_RUN`, such as `test`, `test:app` and `screenshots`. The runner could hand each such command a folder of its own as the gate's run has. The daemon could then name what each heavy command left, and not only what a gate left.
3. **What a run left in its folder.** Before H2's removal, the daemon could count the files and the bytes the cases left in the run's `TMPDIR` and name the test folders that hold the most. A case that does not remove its folder would then be named at the run that showed it. #602 does the same for processes, so this could join #602.

## Rule changes

- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: Owlery gives the command the variable `OWLERY_GATE_NOTES`, naming a file made for that run outside the worktree, and the text a passing run wrote there stands above the run block, so a gate that passed over a case it ran again names the case where the inspector reads it.
  to: Owlery makes a folder for each run of the command, outside the worktree, under `/tmp` as `owlery-gate-` followed by characters the system picks, readable by the person alone. It gives the command the variable `OWLERY_GATE_NOTES`, naming the file `notes.md` of that folder, and the text a passing run wrote there stands above the run block, so a gate that passed over a case it ran again names the case where the inspector reads it. It also gives the command `TMPDIR`, naming the folder `tmp` of that folder by its real path. So what the command's programs make in their temporary folder stands under the run's folder, and a process the run left is found by that folder in its arguments, not by its script's name. Once the run has ended, however it ended, Owlery removes the folder with all it holds. A folder stays only where the process that made it ended before the removal did.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: Owlery는 명령에 변수 `OWLERY_GATE_NOTES`를 주고, 이 변수는 그 실행을 위해 워크트리 밖에 만든 파일을 가리킵니다. 통과한 실행이 그 파일에 쓴 글은 실행 블록 위에 놓이므로, 실패한 케이스를 다시 돌려 넘어간 전체 검사는 검수자가 읽는 곳에 그 케이스를 밝힙니다.
  to: Owlery는 명령을 돌릴 때마다 워크트리 밖 `/tmp` 아래에 그 실행의 폴더를 하나 만듭니다. 이름은 `owlery-gate-` 뒤에 시스템이 고른 글자가 붙고, 그 사람만 읽을 수 있습니다. Owlery는 명령에 변수 `OWLERY_GATE_NOTES`를 주고, 이 변수는 그 폴더의 파일 `notes.md`를 가리킵니다. 통과한 실행이 그 파일에 쓴 글은 실행 블록 위에 놓이므로, 실패한 케이스를 다시 돌려 넘어간 전체 검사는 검수자가 읽는 곳에 그 케이스를 밝힙니다. Owlery는 명령에 `TMPDIR`도 주고, 이 변수는 그 폴더 안의 폴더 `tmp`를 실제 경로로 가리킵니다. 그래서 명령이 돌리는 프로그램이 임시 폴더에 만드는 것은 모두 실행의 폴더 아래에 놓이고, 실행이 남긴 프로세스는 스크립트 이름이 아니라 인자에 든 그 폴더로 찾습니다. 실행이 어떻게 끝나든 끝나면 Owlery는 그 폴더를 안에 든 것과 함께 지웁니다. 폴더를 만든 프로세스가 지우기를 마치기 전에 끝났을 때만 폴더가 남습니다.

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The notes folder of a run, made under the person's temporary folder as `owlery-gate-notes-` | `apps/desktop/src/daemon/gate.ts#gateNotes` | `apps/desktop/src/daemon/gate-folder.ts`, whose run folder holds the notes file (H1) |
| The shape of that notes folder | `apps/desktop/src/daemon/gate.ts#GateNotes` | `apps/desktop/src/daemon/gate-folder.ts` |
| The name of the notes variable | `apps/desktop/src/daemon/gate.ts#GATE_NOTES_VARIABLE` | `apps/desktop/src/daemon/gate-folder.ts`, beside the name of `TMPDIR` it hands the command |

Framed 2026-12-19 by framer, before the build.
