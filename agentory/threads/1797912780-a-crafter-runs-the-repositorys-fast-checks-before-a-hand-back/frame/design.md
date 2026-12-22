# Design: 1797912780-a-crafter-runs-the-repositorys-fast-checks-before-a-hand-back

The tree as read at `424a56711`.

## Scope

A repository can name, under one key of `agentory/config.json`, the checks that read its whole tree in seconds, and a crafter the daemon starts runs them before it hands back.

1. **The key.** `Fast checks` holds one command line. A repository without it works as before, but for one line of the prompt that says none is named (S2).
2. **The prompt.** Each prompt that ends with the block of heavy runs names the command after that block's other lines: a phase's build, a fix pass, a pass on a batch of line comments and a pass on a failed check (S1, S2, S3). The four share `apps/desktop/src/daemon/chain/prompts.ts#heavyRunsLines`, and the chain command of a pane reads the same block for its fix pass.
3. **What the crafter does with the result** (S4, S5, S6): the rule stands once, in the role bundle's `skills/verify/SKILL.md` *Scope: cheap and often, broad and once*, which a crafter opens at the step that runs the *Phase boundary* set and in a fix pass. The crafter's definition and contract rule 2 point there.
4. **This repository names `node scripts/documents-check.mjs`** (S7).

Out of scope:

- The daemon running the command itself after a crafter's stage: *Alternatives dropped* of `frame/grounding.md`.
- A gate on the run. The broad gate runs the same checks, so nothing a merge stands on reads this run.
- The pass that resolves a merge's conflicts, whose prompt carries no block of heavy runs. A round and the broad gate read its result.
- The setup that proposes values for a repository's keys. It proposes the broad gate alone today, and a repository's fast checks are no script name it could read.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 The command is named | Given `Fast checks` holds a command line at the branch's head, when the daemon starts a crafter's stage of any of the four kinds, then the prompt names the command and says to run it once over the tree before the hand-back | a case over the block's lines, and one over each of the four prompts, or over the one function where the prompt's own case already holds that it ends with it |
| S2 No key | Given no such key, then the prompt says in one line that the repository names none, and asks for no run | a case over the block's lines |
| S3 The key does not read | Given a value that is no text, or white space alone, then the prompt says so in one line, names no command, and the stage starts | a case over the reader of the key, and one over the block's lines |
| S4 A failure of the branch's own | Given the command fails on a path the branch changed outside the work item's directory, then the same crafter repairs it, commits the repair, and runs the command again until it names no such path. A record in that directory that its definition lets it write, it corrects and leaves uncommitted | a case that reads the rule in the bundle's text; whether a session follows it is the run of S8 |
| S5 A failure elsewhere | Given the command fails on another path, as one a merge of the base brought or a record of the work item that the crafter does not write, then the crafter repairs nothing there, and names the path and the check in the hand-back and, in a build, in the phase's record | the same case |
| S6 The command cannot run | Given the sandbox refuses it or its tool is missing, then it is one open row of `gaps.md` under `the broad gate`, as a typecheck that cannot run is | the same case |
| S7 This repository | Given this repository's `agentory/config.json`, then `Fast checks` reads `node scripts/documents-check.mjs`, and the command exits 0 on the tree in under a second | a case that reads the file in the tree with the key's own reader, and a timed run |
| S8 A real crafter | Given a work item of a temporary repository whose fast check fails on what the phase asks for, when the built app's daemon starts the crafter, then the session runs the command, repairs the path and hands back with the command's last exit 0 | a run of the built app that starts an agent, which the orchestrator takes |

## User flow

The work changes no flow a user follows: a person writes one key into a file, and the window shows nothing new.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | `Fast checks` of `agentory/config.json`: one JSON text, a command line run from the worktree's top. It changes no file, ends in seconds, exits 0 where the tree holds to its checks, and names no command of `Heavy commands` and no test suite. It is read at the branch's head, as `Heavy commands` is | the daemon and the chain command, for a crafter's prompt; a person who writes it |

The key's spelling is the one the AgenticSeal plugin reads, so a repository both run in names its checks once.

## Rule changes

- change
  file: docs/aicd.ko.md
  section: 루트와 그 설정
  from: Owlery는 `Commit and pull request language`, `Record language`, `Broad gate`를 쓰고, `Broad gate`, `Heavy commands`(기기에서 차례를 기다리는 명령), `Check inputs`(검사마다 읽는 경로), `Tests reading paths`(주어진 경로를 읽는 테스트 파일을 꼽는 명령), `Workflow`(작업의 routing이 워크플로를 밝히지 않을 때 저장소의 작업이 도는 워크플로의 이름)를 읽습니다.
  to: Owlery는 `Commit and pull request language`, `Record language`, `Broad gate`를 쓰고, `Broad gate`, `Heavy commands`(기기에서 차례를 기다리는 명령), `Check inputs`(검사마다 읽는 경로), `Tests reading paths`(주어진 경로를 읽는 테스트 파일을 꼽는 명령), `Fast checks`(트리 전체를 읽고 몇 초 안에 끝나는 검사의 명령. 사람만 쓰고, 데몬과 체인 명령이 crafter의 프롬프트를 만들 때 브랜치의 head에서 읽습니다. [순서는 코드가, 판단은 orchestrator가](architecture.ko.md#순서는-코드가-판단은-orchestrator가)), `Workflow`(작업의 routing이 워크플로를 밝히지 않을 때 저장소의 작업이 도는 워크플로의 이름)를 읽습니다.
- change
  file: docs/aicd.md
  section: The root and its configuration
  from: Owlery writes `Commit and pull request language`, `Record language` and `Broad gate`, and reads `Broad gate`, `Heavy commands`, the commands that take their turn on the machine, `Check inputs`, the paths each check reads, of which the daemon and the pull request check read the broad gate's and the daemon reads each heavy command's, `Tests reading paths`, the command that lists the test files reading given paths, and `Workflow`, the name of the workflow the repository's work items run where their routing names none ([Where a workflow is stored, and how one is shared](#where-a-workflow-is-stored-and-how-one-is-shared)).
  to: Owlery writes `Commit and pull request language`, `Record language` and `Broad gate`, and reads `Broad gate`, `Heavy commands`, the commands that take their turn on the machine, `Check inputs`, the paths each check reads, of which the daemon and the pull request check read the broad gate's and the daemon reads each heavy command's, `Tests reading paths`, the command that lists the test files reading given paths, `Fast checks`, the command of the checks that read the whole tree and end in seconds, which a person alone writes and the daemon and the chain command read at the branch's head for a crafter's prompt ([Code runs the order, the orchestrator judges](architecture.md#code-runs-the-order-the-orchestrator-judges)), and `Workflow`, the name of the workflow the repository's work items run where their routing names none ([Where a workflow is stored, and how one is shared](#where-a-workflow-is-stored-and-how-one-is-shared)).
- add
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  to: **저장소는 트리 전체를 읽는 빠른 검사를 밝힐 수 있고, crafter는 결과를 넘기기 전에 그 검사를 돌립니다.** 기록 뿌리의 `config.json`에 있는 `Fast checks`에는 워크트리 맨 위에서 돌리는 명령 한 줄을 씁니다. 이 명령은 파일을 바꾸지 않고 몇 초 안에 끝나며, 트리가 검사를 지키면 0으로 끝납니다. `Heavy commands`의 명령이나 테스트 묶음을 부르지 않습니다. 데몬은 이 키를 브랜치의 head에서 읽고, 무거운 실행으로 끝나는 프롬프트는 모두 마지막에 이 명령을 짚습니다. 페이즈를 만드는 단계, 수정 패스, 줄 코멘트 묶음의 패스, 실패한 검사의 패스가 그렇습니다. 키가 없거나 값이 명령 줄이 아니면 프롬프트가 그렇다고 말하고, 단계는 그대로 시작합니다. crafter는 다른 실행을 마친 뒤 이 명령을 트리 전체에 한 번 돌립니다. 작업의 디렉터리 밖에서 브랜치가 바꾼 경로가 실패하면 고쳐 커밋하고 명령을 다시 돌립니다. 작업의 디렉터리에서는 자기가 쓰는 기록만 고치고 커밋하지 않습니다. 그 밖의 경로에서 난 실패는 고치지 않고 이름만 적습니다. 돌릴 수 없는 명령은 마감 메모의 열린 행으로 남깁니다(번들의 `skills/verify/SKILL.md`, *Scope: cheap and often, broad and once*). 이 실행에 걸린 게이트는 없습니다. 같은 검사를 전체 검사가 돌리고, 어느 머지도 이 실행을 읽지 않습니다. 데몬이 이 명령을 직접 돌리지도 않습니다. 키가 효과를 내는지는 저장소 하나를 놓고, 키를 적은 커밋 앞뒤를 견주어 읽습니다. 데몬 원장에서 실패한 `gate` 단계의 항목과, `trail/gate-failures/`의 기록 가운데 실패한 검사가 이 명령에 든 것을 봅니다. 그런 실패가 사라지고 crafter 단계의 비용이 원래의 흔들림 안에 머물면 효과가 있는 것입니다.
    check: apps/desktop/test/chain-prompts.test.ts apps/desktop/test/records-place-config.test.ts apps/desktop/test/build-stages.test.ts apps/desktop/test/role-bundle-texts.test.ts
- add
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  to: **A repository can name its fast whole-tree checks, and a crafter runs them before it hands back.** The key `Fast checks` of the records root's `config.json` holds one command line, run from the worktree's top, that changes no file, ends in seconds, exits 0 where the tree holds to its checks, and names no command of `Heavy commands` and no test suite. The daemon reads it at the branch's head, and each prompt that ends with the heavy runs names it last: a phase's build, a fix pass, a pass on a batch of line comments and a pass on a failed check. The prompt says where the key is absent, and where its value is no command line, and in neither case stops the stage. The crafter runs the command once over the tree after its other runs. It repairs a failure on a path the branch changed outside the work item's directory, commits the repair and runs the command again, corrects a record it writes without committing it, names a failure on any other path without repairing it, and records a command it cannot run as an open row of the closing memo (the bundle's `skills/verify/SKILL.md`, *Scope: cheap and often, broad and once*). Nothing gates on the run: the broad gate runs the same checks, and no merge reads this one. The daemon does not run the command itself. Whether the key acts is read for one repository, before and after the commit that names it, from the entries of the stage `gate` in the daemon's ledger that failed and from the records under `trail/gate-failures/` whose failing check is one the command holds: it acts where such failures stop and the crafter's stages cost no more than before within their spread.
    check: apps/desktop/test/chain-prompts.test.ts apps/desktop/test/records-place-config.test.ts apps/desktop/test/build-stages.test.ts apps/desktop/test/role-bundle-texts.test.ts

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The sentence of contract rule 2 that no agent runs the repository-wide lint, as an absolute | `apps/desktop/role-bundle/skills/agent-contract/SKILL.md` *2 Narrow and often; the broad gate is Owlery's* | the same paragraph, which excepts the command of `Fast checks` |
| "nothing broad" in the row *Handoff to review* | `apps/desktop/role-bundle/skills/verify/SKILL.md` *Scope: cheap and often, broad and once* | the same row, which names the command |
| The sentence of the implement skill that the repository-wide run of lint and format is the broad gate's, as an absolute | `apps/desktop/role-bundle/skills/implement/SKILL.md` *2. Implement test-first, and let each rule name its test* | the same sentence, which excepts the run contract rule 2 excepts |

## The reading that shows the change acted

For one repository, before and after the commit that names the key: the entries of the stage `gate` in the daemon's ledger that failed, and the records under `trail/gate-failures/` whose failing check is one the command holds. The key acts where such failures stop and the crafter's stages cost no more than before within their spread. No figure is claimed ahead of that reading.

## What the daemon could do beyond the issue

- The daemon could read from its ledger which check of a broad gate failed most often within seconds and propose it as the key's value. This is a feature with no reading behind it, for `backlog: ideas`, once a repository has used the key.

Framed 2026-12-22 by the orchestrator, before the build.
