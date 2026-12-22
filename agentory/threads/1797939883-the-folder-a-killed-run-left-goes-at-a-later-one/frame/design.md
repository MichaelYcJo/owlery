# Design: 1797939883-the-folder-a-killed-run-left-goes-at-a-later-one

The tree as read at `1865d6a60`. What stands on #1760 was read on its branch on 2026-12-22.

## Scope

The launcher of the desktop suite (`apps/desktop/scripts/test-in-electron.mjs`) and the runner of heavy commands (`run` of the chain command) each make a folder for a run and remove it at the run's end. One ended by `SIGKILL` runs no code, so its folder stays and nothing removes it later. The work has a later run, or the daemon's start, remove such a folder where nothing is left to doubt, and name each one it removed.

There are two removals, one for each maker, and both follow the one rule of H1 to H3:

- **The runner's folder** is the product's. The daemon's start and each run of a check or of a heavy command remove it. This is what a user of Owlery gains, on any repository.
- **The launcher's folder** is this repository's own. The launcher removes it, and the product does not know its name. A person who works on this repository gains it, with Owlery or without it.

In scope:

1. **The launcher's folder names its maker** (H1). `apps/desktop/scripts/suite-folder.mjs` puts the launcher's process id into the name, wherever the folder is made.
2. **A run's folder says whether its command was started** (H2): the launcher's folder of vitest, and the runner's folder (`apps/desktop/src/daemon/gate-folder.ts`, `apps/desktop/src/daemon/chain-command-own-ends.ts`) of the heavy command.
3. **The removal of the launcher's folders that earlier runs left** is a new subject, in a module of its own, `apps/desktop/scripts/suite-folders-left.mjs`, with its cases in `apps/desktop/test/suite-folders-left.test.ts`. The launcher begins it once it has made its own folder under `/tmp` (S1, S9, S10). `PATH_READERS` of `scripts/suite-reads.mjs` names the module's readers.
4. **The removal of the runner's folders** joins the one that stands, in `apps/desktop/src/daemon/gate-folders-left.ts`. The daemon's start, the daemon's chain and a pane's `gate` begin it today, and the runner begins it too once it has made its own folder (S2).
5. **Which folder either removal takes** is H3 (S3 to S8). For a check's run's folder it narrows today's removal by the whole name and by the folder's owner.
6. **The documents** say so, as `## Rule changes` states.
7. **Comments and cases that state the old behaviour** follow: the header of `apps/desktop/src/daemon/gate-folder.ts` and of `gate-folders-left.ts` beside it, the docstrings on the removal in `chain-command-here.ts`, `chain-command-own-ends.ts`, `chain-command-stages.ts`, `daemon.ts` and `daemon-gate.ts` of the same folder, the headers of the launcher and of `suite-folder.mjs`, and the cases that match the launcher's folder's name in `suite-folder.test.ts`, `suite-folder-runs.test.ts` and `suite-environment-reads.test.ts` of `apps/desktop/test/`.

Out of scope:

- **A folder made before this change.** It stays. A launcher's older folder holds no id, so nothing tells its maker. A runner's older folder holds an id and no word on its command (H2), so nothing tells whether that command still runs. This machine held 20 such folders of the launcher under `/tmp`, 37 MB together, and none of the runner (`frame/grounding.md` *Facts*). A person may remove them by hand.
- **The folders of cases directly in the person's temporary folder**, such as `owlery-work-items-`, 1,047 entries and 31 MB on this machine. They were made before each run had a folder of its own, but for one of a gate that was running. They hold no maker, and what a case makes now stands inside its run's folder.
- **A launcher's folder made inside a folder it was handed.** It goes with that folder: a check's run's, a heavy command's or a role session's. One a person or a session named in `TMPDIR` is theirs, and no removal looks into it.
- **A check's run's folder whose command still runs after its maker was killed.** It goes at the next removal, as today. The daemon ends the group of a gate its own end cut, and what a pane's gate left is for *What the daemon could do beyond the issue*.
- **Ending a process.** The work ends none. #1760's work item ends what an ended run left.
- **The bound that kills a waiting run.** The senders of the `SIGKILL` stand outside the repository (`frame/grounding.md` *Facts*).

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1. The launcher's folder goes | Given a launcher handed the person's shared temporary folder and ended by `SIGKILL`, and its vitest ended, when another launcher so handed runs, then the first one's folder is gone, with all it holds, once the second has exited. One line on the error output names the folder and the id of its maker. | a case that kills a real launcher and runs the next, on the folder being gone; the line is a case of the module over a place of its own, since any other launcher on the machine may take the folder first |
| S2. The runner's folder goes | Given such a folder of a runner ended by `SIGKILL`, whose command has ended, when the daemon starts, or a check's or a heavy command's run makes its folder in the same place, then the folder goes, and one line names it and its maker: in the daemon's log, or on the error output of the chain command. | cases of the three makers and of the daemon's start |
| S3. A maker that runs | Given a folder whose maker's id a process holds, whichever process that is, the removing process among them, then the folder stays and nothing is said. | cases of both modules |
| S4. A command that goes on | Given a maker ended by `SIGKILL` whose vitest or heavy command still runs, then the folder stays, and that command goes on with its files. A removal after the command's end takes it. | cases of both modules with a real process |
| S5. A run killed before its command | Given a launcher or a runner ended by `SIGKILL` while it waits for the machine, then the next removal takes the folder. | a case of each module |
| S6. No word on the maker or the command | Given a folder of an older build, one whose name differs from H1 in any character, as one a person renamed to keep it, or one whose file of H2 is absent, empty or holds anything else, then it stays and nothing is said. | cases of both modules |
| S7. A link, a file and another user's folder | Given an entry named by H1 that is a link, a file or a folder of another user, then it stays with what it leads to, and nothing is said. A link inside a folder that goes is removed itself, and what it leads to stays. | cases of both modules, but for another user's folder, whose owner a case hands in |
| S8. A check's run's folder | Given a folder `owlery-gate-` whose maker has ended, then it goes as today with no file of H2, unless it is another user's or its name differs from H1. | the cases that stand, and one for each narrowing |
| S9. Two at once, and one cut | Given two removals over one place, then one takes each folder and the other says nothing of it. Given a removal ended while it removes, or a launcher that a signal ends meanwhile, then a later removal takes what it left. The same holds of a maker ended by `SIGKILL` inside its own removal at its run's end. | cases of both modules |
| S10. A failure | Given a place that cannot be read or a folder that cannot be removed, then one line names it and why, the folder has its name back, and the run's exit code is its command's. A later removal tries again. The same holds of a folder whose maker's own removal failed at the run's end, once the maker has ended. | cases of both modules, and one of each maker's own removal |
| S11. The run beside it | Given a removal under way, then neither the launcher nor the runner waits for it before it asks for the machine or starts its command. The launcher waits for it before it exits at vitest's end. | a case of the launcher; a read of the runner |

A person's editor, `tail` or shell inside a folder that goes loses it, as it does today when a run ends and removes its folder. A leftover process does too. #1760's work item measured scripts of the suite that wait only while their folder stands, so the removal ends those.

## User flow

The work changes no flow a user follows. It adds a line to the daemon's log or to a command's error output.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | The name of a run's folder: the prefix `owlery-suite-`, `owlery-heavy-` or `owlery-gate-`, the maker's process id in decimal digits with no leading zero, a hyphen, and six characters of `A` to `Z`, `a` to `z` and `0` to `9`. A removal, the maker's own at its run's end among them, first renames a folder to the prefix, its own process id, `-removing-` and what followed the prefix before, so such a name can hold several ids. The first is that of the process that last began to remove the folder, which stands for the maker in H3, and a line that names a removed folder calls it so. The whole name matches one of the two forms, or it is no run's folder to a removal. | Phase 2, a later run of either maker, and #1760's reading of a maker, which reads the second and third prefix more loosely and is not changed |
| H2 | The file `command` directly in the folder of the launcher and of the runner, beside `tmp`: `none` and a newline from the folder's making; empty from directly before the start of vitest or of the heavy command's shell; that process's id in decimal digits and a newline from directly after it; and `none` again where the maker's own removal at the run's end failed and the folder still stands, written before the folder has its first name back, so a kill between the two leaves a folder a later removal takes. A removal by a later run that failed writes `none` too where the file went before the rest of the folder, since the folder had been judged and would otherwise stay for good. A write that fails fails no run. **Not running** is read from `none`, or from an id no process holds. Every other content, an absent file and one that cannot be read say nothing of the command. | Phase 2, and a later run of either maker |
| H3 | What a removal takes from the place, `/tmp` where no case names another: an entry directly in it that is a folder and no link, that the user of the removing process owns, whose name is of H1, and whose maker no process holds (a signal 0 answers `ESRCH`). A folder `owlery-suite-` or `owlery-heavy-` in the first form of H1 goes only where H2 reads as not running. One in the second form was judged by the removal that renamed it, so it needs no file. In any other case, any other answer of the system among them, the entry stays. | Phase 2 |

## What the daemon could do beyond the issue

- **Keep a pane's gate's folder while its command still runs.** H2 in a check's run's folder would do it. No issue holds it, and #1773 changes the same code, so it is better filed than added here.
- **Say that a bounded run was killed while it waited for the machine.** `agentic mutate` and `agentic red` count the launcher's wait for its slots into their bound, so a probe beside a whole run of the suite is killed with nothing learnt. One such probe spent its 300 s on 2026-12-22 on the wait alone. Owlery's chain could start such a bound once the command holds its turn. No issue was found that holds it.
- **Show what stands in `/tmp` by run, with its size, in the Machine dialog.** #1766 holds the list of leftover processes there, and the folders would fit beside it.

## Rule changes

- change
  file: docs/testing.md
  section: The runs of a work item
  from: as `owlery-suite-` followed by characters the system picks, readable by the person alone
  to: as `owlery-suite-`, the id of the launcher's process, a hyphen and characters the system picks, readable by the person alone
- change
  file: docs/testing.ko.md
  section: 작업 하나가 거치는 실행
  from: `owlery-suite-` 뒤에 시스템이 고른 글자가 붙는 실행의 폴더를
  to: `owlery-suite-` 뒤에 실행기의 프로세스 id, 하이픈, 시스템이 고른 글자가 차례로 붙는 실행의 폴더를
- change
  file: docs/testing.md
  section: The runs of a work item
  from: , and a folder stays where the launcher was killed, or where its removal failed, which the launcher says in one line that names the folder.
  to: , and a folder stays where the launcher was killed, or where its removal failed, which the launcher says in one line that names the folder. The next launcher that makes its folder under `/tmp` removes each folder there that an ended launcher left, and names each in one line. It takes only a folder of the person's own whose name holds the id of a launcher that no longer runs and whose file `command` says that vitest was never started or has ended. Every other folder stays, such as a link, one a person renamed, and one made before 2026-12-22, whose name holds no id. A folder inside one the launcher was handed goes with that one.
- change
  file: docs/testing.ko.md
  section: 작업 하나가 거치는 실행
  from: , 실행기가 강제로 끝났거나, 지우기가 실패해 실행기가 그 폴더를 이름 붙인 한 줄을 쓴 때에 폴더가 남습니다.
  to: , 실행기가 강제로 끝났거나, 지우기가 실패해 실행기가 그 폴더를 이름 붙인 한 줄을 쓴 때에 폴더가 남습니다. `/tmp` 아래에 자기 폴더를 만드는 다음 실행기가, 이미 끝난 실행기가 거기에 남긴 폴더를 지우고 하나마다 한 줄로 밝힙니다. 그 사람의 폴더이고, 이름에 든 id의 실행기가 더는 돌지 않으며, 파일 `command`가 vitest가 시작하지 않았거나 끝났다고 말하는 폴더만 지웁니다. 그 밖의 폴더는 남깁니다. 링크, 사람이 이름을 바꾼 폴더, 이름에 id가 없는 2026-12-22 이전의 폴더가 그렇습니다. 실행기가 받은 폴더 안에 만든 폴더는 그 폴더와 함께 사라집니다.
- change
  file: docs/testing.md
  section: The runs of a work item
  from: check: apps/desktop/test/suite-folder.test.ts
  to: check: apps/desktop/test/suite-folder.test.ts apps/desktop/test/suite-folders-left.test.ts apps/desktop/test/suite-folder-runs.test.ts
- change
  file: docs/testing.ko.md
  section: 작업 하나가 거치는 실행
  from: check: apps/desktop/test/suite-folder.test.ts
  to: check: apps/desktop/test/suite-folder.test.ts apps/desktop/test/suite-folders-left.test.ts apps/desktop/test/suite-folder-runs.test.ts
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: Each of those removes every such folder whose maker no longer runs, and leaves a folder whose maker runs and each folder whose name names no maker.
  to: Each of those removes every such folder of the person's own whose maker no longer runs, and leaves a folder whose maker runs, each folder whose name names no maker or was changed, another user's folder and a link.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 그 둘은 각각 만든 프로세스가 더는 돌지 않는 그런 폴더를 모두 지우고, 만든 프로세스가 도는 폴더와 이름에 만든 프로세스가 없는 폴더는 남겨 둡니다.
  to: 그 둘은 각각 만든 프로세스가 더는 돌지 않는 그 사람의 그런 폴더를 모두 지우고, 만든 프로세스가 도는 폴더, 이름에 만든 프로세스가 없거나 이름이 바뀐 폴더, 다른 사용자의 폴더, 링크는 남겨 둡니다.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: A folder stays where the runner was killed, or where its removal failed, which the runner says in one line that names the folder.
  to: A folder stays where the runner was killed, or where its removal failed, which the runner says in one line that names the folder. The daemon's start, and each making of a run's folder for a check or a heavy command, removes the folder an ended runner left, as it removes a check's run's folder, and names it in one line. It does so only where the folder's file `command`, which the runner writes, says that the command was never started or has ended. A command goes on when its runner is killed, and it would lose its temporary files with the folder, so in any doubt the folder stays.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 실행기가 강제로 끝났거나, 지우기가 실패해 실행기가 그 폴더를 이름 붙인 한 줄을 쓴 때에 폴더가 남습니다. 폴더를 만들 수 없으면
  to: 실행기가 강제로 끝났거나, 지우기가 실패해 실행기가 그 폴더를 이름 붙인 한 줄을 쓴 때에 폴더가 남습니다. 데몬이 시작할 때와 검사나 무거운 명령의 실행이 폴더를 만들 때마다, 이미 끝난 실행기가 남긴 폴더를 검사의 실행 폴더처럼 지우고 한 줄로 밝힙니다. 실행기가 폴더에 쓰는 파일 `command`가 명령이 시작하지 않았거나 끝났다고 말할 때만 지웁니다. 실행기가 강제로 끝나도 명령은 계속 돌고, 폴더가 사라지면 임시 파일을 잃기 때문에, 조금이라도 의심스러우면 폴더를 남깁니다. 폴더를 만들 수 없으면
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: apps/desktop/test/heavy-run-command.test.ts apps/desktop/test/chain-gate.test.ts
  to: apps/desktop/test/heavy-run-command.test.ts apps/desktop/test/gate-folders-left.test.ts apps/desktop/test/chain-gate.test.ts
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: apps/desktop/test/heavy-run-command.test.ts apps/desktop/test/chain-gate.test.ts
  to: apps/desktop/test/heavy-run-command.test.ts apps/desktop/test/gate-folders-left.test.ts apps/desktop/test/chain-gate.test.ts

## Removes

- nothing
  why: the work adds a removal of folders and narrows one that stands. The sentences it takes back are the `from` texts of `## Rule changes` and the comments of *Scope* item 7. The case that leaves an ended runner's folder stays, since that folder holds no file of H2.

Framed 2026-12-22 by framer, before the build.
