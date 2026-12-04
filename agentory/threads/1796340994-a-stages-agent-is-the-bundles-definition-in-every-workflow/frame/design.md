# Design: a stage's agent is the role bundle's definition in every workflow (#756)

## Grounding

The tree as read at `df44fd17`, and #347's frame as committed at `c5a586a0` on its branch, which this work stands on.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/iadd.md` *A workflow as data* | Each stage kind's grant of tools stays code, and no workflow file states or widens one. So a person's definition never reaches a launch as a set of tools, and the tools a stage agent names are written from the grant's code (H4). `## Rule changes` adds that no agent definition states or widens a grant either. |
| `docs/iadd.md` *What holds for every workflow* | Invariant 3: in a pane a role is a subagent whose definition names its tools. So a pane's stage that runs a person's definition starts a definition of the bundle that names the grant's tools (H4, H5). |
| `docs/iadd.md` *What no code reads yet* | #347's `## Rule changes` rewrites it to say a stage's agent is the bundle's definition in every workflow, and names this work's part as not built. `## Rule changes` takes both out. |
| `docs/architecture.md` *What each session loads* | The shape of both launches: `--agent` with the bundle's definition and the rules file in a role session, and `owlery:<role>` and the rules file in a pane. `## Rule changes` adds the stage agent beside them. |
| `docs/architecture.md` *Role sessions run detached from the user's environment* | A role session loads no setting and no agent of the repository. So a person's definition reaches it only as Owlery reads it, at the commit #347's H4 names, and never through Claude Code's own reading of `.claude/agents/`. |
| `docs/architecture.md` *Overall layout* | Each new subject stands in a module of its own (*Scope* items 1 and 3), and a file under `apps/desktop/src` stands around 800 lines and never passes 1,000. |
| `docs/testing.md` *The runs of a work item* | The commands of each phase's *Verified by* cell in `frame/plan.md`. |

Facts the scope, the decisions and the order stand on:

- **read**, #347's frame at `c5a586a0`, `agentory/threads/1796339493-a-person-cannot-run-a-workflow-of-their-own/frame/design.md` *Scope* item 10 and *Data & interfaces* H2, H4, H5 and H8, with its `frame/plan.md` *Alternatives considered*, the rows on the split and on a stage's `agent`: #347 holds a stage's `agent` to the bundle's definition whose `name:` line is the stage's role, and refuses any other value at `stages.<kind>.agent`. A path that opens with `./` names a file of `agentory/workflows/<name>/`, read at the head commit of its H4 and held to the bound of `apps/desktop/src/daemon/repository-file.ts`. A refusal names the file and the key and stops the stage before any session starts. The prompts of a round and of the inspection name each path under the workflow's folder that the branch's own commits changed. This work stands on all four.
- **read**, `apps/desktop/src/daemon/adapters/claude.ts`, the arguments of a role launch: `--setting-sources ""`, `--tools` with the pair's grant as `apps/desktop/src/daemon/adapters/claude-roles.ts` turns it into Claude Code's names, `--plugin-dir` with the bundle, `--agent` with the bundle's agent as `owlery:<name>`, and `--append-system-prompt-file` with the stage's rules file. The adapter fails a launch whose session does not list the agent it launched.
- **executed**, a probe under the framer's scratch directory, run with no login: Claude Code 2.1.335 started with `-p`, `--setting-sources ""`, `--plugin-dir` of a plugin named `owlery` whose `agents/` holds one definition with `tools: Read, Glob, Grep, Bash`, and `--agent owlery:stage-round`, with an invalid API key and the API's address set to a closed loopback port, so no request was answered. The first line of its output listed `owlery:stage-round` among the session's agents. Its tools were `Read`, `Glob`, `Grep` and `Bash` under `--tools Read,Glob,Grep,Bash`, and the same four under `--tools Read,Glob,Grep,Bash,Edit,Write`. So a role session launched with `--agent` holds the tools that both `--tools` and the definition's `tools:` line name, and a definition whose line names the grant's tools leaves the grant as `--tools` gives it (H4).
- **read**, `apps/desktop/src/daemon/hooks.ts` and `apps/desktop/src/daemon/main.ts`: a Claude Code pane on the Owl Chain starts `claude` with `--plugin-dir` naming the bundle the build put beside the daemon's script, so the pane's session holds the bundle's agents as they stood when it started. `apps/desktop/build.mjs` copies `apps/desktop/role-bundle/` whole to that place and then writes each stage's model into the built copy of its definition. So a definition the pane can start for any commit's workflow stands in the built bundle before the pane starts, and the build is where it is written (H4).
- **read**, `apps/desktop/src/daemon/chain-command-stages.ts` and `apps/desktop/role-bundle/skills/inspection/SKILL.md` *A role is a subagent of the bundle*: `owed` prints the agent's name and the paths of the rules file and of the prompt, and the pane's session starts a subagent of that type, tells it to read the rules file and then the prompt, and gives it nothing else. The head of a pane's rules file says the subagent holds those of the tools its definition names that the session offers, and the session's tools where its definition names none.
- **read**, `apps/desktop/test/role-bundle.test.ts`: the case that pins each bundle definition's `tools:` line to the grant's tools holds for the framer, the proofer, the inspector and the orchestrator, and the crafter's definition names no tools, so a pane's crafter holds the session's tools. This work changes none of those definitions (*Scope* item 11).
- **read**, `apps/desktop/src/daemon/daemon-role-sessions.ts` and `apps/desktop/src/shared/protocol-ledger.ts`: a role session's ledger entry names the definition and the documents its stage gave the launch, in `given`. #347's acceptance row 1 names a document of the workflow's own by its path from the repository's top, and H5 names a person's definition the same way.
- **read**, `apps/desktop/src/daemon/chain/judgments.ts` and `apps/desktop/src/daemon/chain/prompts.ts`: the form each stage answers in, the round record, the close blocks, the `iadd` blocks of a judgment and the inspection's section, is stated by the stage's prompt and documents, which the daemon and the chain command write. A person's definition replaces none of them (acceptance row 10).
- **read**, #545's frame at `4926d805` on its branch, *Data & interfaces* H1 and scenario S3: every file under the bundle's `agents/`, `skills/`, `docs/` and `templates/` in the tree has an entry of `apps/desktop/role-bundle/taken.json`. The stage agents stand in the built bundle alone (H4), so this work adds no entry.
- **executed**, `claude --help` of Claude Code 2.1.335: `--agents` takes a JSON object of custom agents, or with `--print` the path of a file that holds one. `frame/plan.md` *Alternatives considered* weighs it.
- **executed**, `git grep -n -E "owlery:<role>|bundle's agent|bundle agent's name|the name of the bundle's agent|agent of the stage's role|definition of the stage's role" df44fd17 -- apps docs README.md README.ko.md pr-check CLAUDE.md`: the search is a sample by wording. It prints `apps/desktop/role-bundle/README.md` *The two launches* twice, which *Scope* item 6 names; `docs/architecture.md` and `docs/architecture.ko.md` *What each session loads*, the table's pane row and the paragraph on a launch whose session does not list its agent, which `## Rule changes` changes; the same section's paragraph on a pane that carries the Owl Chain, whose `owlery:<role>` is a dated probe's account and holds; `docs/architecture.md` *Code runs the order, the orchestrator judges* and `apps/desktop/role-bundle/skills/inspection/SKILL.md` *A role is a subagent of the bundle*, with the case of `apps/desktop/test/role-bundle.test.ts` that pins the second, and the comment of `apps/desktop/src/daemon/chain-command-stages.ts`, which say `owed` names the bundle's agent and hold, since a stage agent is one; and `apps/desktop/src/daemon/workflow.ts`, `apps/desktop/test/workflow.test.ts`, `apps/desktop/test/pane-session.test.ts` and `apps/desktop/test/role-bundle-app.test.ts`, which speak of the bundle's role definitions and hold. The places #347's build writes are not in this tree, and `frame/plan.md` leaves them.
- **executed**, `wc -l` at `df44fd17`: `apps/desktop/src/daemon/adapters/claude.ts` 711, `apps/desktop/src/daemon/daemon-role-sessions.ts` 614, `apps/desktop/src/daemon/chain-command-stages.ts` 505, `apps/desktop/src/daemon/workflow.ts` 267, `apps/desktop/src/daemon/adapters/claude-roles.ts` 140, `apps/desktop/build.mjs` 84. #347's build grows several of them first. The case `apps/desktop/test/file-sizes.test.ts` fails a file past 1,000 lines, and `node scripts/file-sizes-notice.mjs --grew <base>` names a file past 800 that the change grew.
- **executed**, `git log` and `git ls-tree -r --name-only <branch> -- agentory/threads` on 2026-12-04, for the branches of the release's other work items as this repository's refs held them after `git fetch origin`: #545's frame stood at `4926d805`, #418, #419 and #420's at `eb70d15f`, #699 and #487's at `1dfc69e2`, #347's at `c5a586a0`, and, at a later read that day, #700, #508 and #542's at `d3860d1f`. The branches of #348 and of #349 held their `routing.md` alone, at `74a9c4ab` and `1cd06fed`. `frame/plan.md` *Overlap with the release* is written from those frames, read with `git show`, and from the issues of the others.

## Scope

In:

1. **An agent definition of a person's own, and its refusals**, is a new subject and stands in `apps/desktop/src/daemon/agent-definition.ts`: the form of H2 read from a definition's text, and each refusal of acceptance row 5 that the text gives.
2. **A stage's `agent` that names a definition of the workflow's own** (H1), read where #347 reads a repository's workflow and the documents of its folder, in `apps/desktop/src/daemon/workflow-repository.ts`, with the refusals of H3. The bundle's role definitions stay what a stage names without `./`, as #347 holds them.
3. **The stage agents** are a new subject and stand in `apps/desktop/src/daemon/adapters/claude-stage-agents.ts`: one definition per pair of `apps/desktop/src/shared/protocol-roles.ts`, written by the build into the built bundle as H4 states. `apps/desktop/build.mjs` calls it after the step that writes the models.
4. **A pane's stage under a person's definition** (H5, acceptance rows 1, 2 and 9): the chain command's `owed` names the stage agent of the stage's pair and writes the rules file with the definition in it. What a stage turns into in Claude Code's names, the agent's name and the rules file, stays the subject of `apps/desktop/src/daemon/adapters/claude-roles.ts`.
5. **A role session under a person's definition** (H5, acceptance rows 3 and 4): the Claude adapter launches the stage agent with the grant's tools and the rules file, and the ledger entry names the definition by its path from the repository's top.
6. **The texts outside the policy root that state what changes**: `apps/desktop/role-bundle/README.md`, its opening paragraph, which says what the build writes into the built bundle, and *The two launches*, which says which agent each launch starts; and the case of `apps/desktop/test/role-bundle-app.test.ts` that holds the built bundle to the tree's bytes but for the models, which gains the stage agents.

Out:

7. **A person's own inspector module and the stage it names** are #348's. This work writes a stage agent for the inspection's pair too (item 3), and the form of H2, so #348's module may name a definition of its own by the same rule.
8. **A definition that narrows its stage's tools.** A `tools` key is refused whether it names more or fewer tools than the grant: a stage kind's grant is code, and a narrower grant would be one a file states (`frame/plan.md` *Alternatives considered*).
9. **A definition outside the workflow's folder**, such as one under the repository's `.claude/agents/`. #347 names a workflow's own files by a `./` path in one folder, which is what a shared workflow copies (#351).
10. **Other skeletons and their pairs** are #349's. Item 3 writes a stage agent for each pair the protocol holds, so a pair #349 adds gets one with no change here.
11. **The bundle's own definitions.** The crafter's definition names no tools, so a pane's crafter of the Owl Chain holds the session's tools as before. *What the daemon could do beyond the issue* names giving it the grant's.
12. **A provider other than `claude`** is #709's. **The window** changes nothing: no form names a definition, and the ledger's `given` reaches the window as the path H5 names.

## What the daemon could do beyond the issue

The daemon reads every work item's commits, every stage's ledger entry and every round record and verdict on the machine. Each line says whether the candidate is cheap and inside the issue's scope. None is in *Scope*.

- **Say on the stage's line, in the window and on the inspection sheet, that a stage ran a person's definition, and which.** The ledger entry names it (H5), so the sheet could print the path beside the model. Cheap once #418, #419 and #420's work merges, which changes the same sheet; outside the issue.
- **Compare the rounds and the cost of a person's definition with the bundle's.** The ledger holds each stage's cost and the rounds of each work item, so the daemon could show, for a definition, the mean rounds to a cleared inspection beside the Owl Chain's. Not cheap: a view, and a record of outcomes, which #420's record begins. Outside the issue.
- **Refuse a definition before a commit.** A subcommand of the chain command could read a definition in the working tree and print its refusal, as #347's frame names for a workflow file. Cheap once that subcommand exists; outside the issue.
- **Give the Owl Chain's crafter the grant's tools in a pane.** The stage agent of `crafter at fix-pass` names the grant's tools, and the bundle's crafter definition names none, so the Owl Chain's crafter in a pane holds every tool the person's session offers. Cheap: the definition's `tools:` line and the case that pins it. Outside the issue, since it changes what the Owl Chain's crafter can do in a pane.
- **Mark a work item in the window when its branch changed a definition that judges it.** #347's H8 names such a path in the prompts of a round and of the inspection. The daemon could also show it on the work item, since a session of the branch rewrote its own reviewer. Cheap; outside the issue.

## User scenarios & acceptance *(mandatory)*

In each row "a person's definition" is a file H1 and H2 hold, "the work item's commit" is the commit #347's H4 names, and "refused" has the ends H3 names. A row is cited by the number that opens its first cell.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| 1. A person's agent in a pane | Given a repository whose workflow file names `./agents/reviewer.md` as the `round` stage's `agent`, and whose commit holds that file with `name: proofer` and a body, when the chain command's `owed` hands a round, then it prints as `agent` the stage agent of `proofer at round`, and the rules file it writes holds the head, which names the definition by its path from the repository's top, then the definition's body whole without its frontmatter, then the core, the agent contract and the stage's documents in #347's order. The model is the one the order of precedence gives. The same holds at `route` for the `judgment` stage and at `fix-pass` for the `fix-pass` stage. | A case of the chain command, and the run on the real path of phase 1 |
| 2. The grant in a pane | The built bundle holds a stage agent for each pair of the protocol, whose `tools:` line is the pair's grant's tools as the role launch names them: `Read, Glob, Grep, Bash` for the proofer, the inspector and the orchestrator, and those with `Edit, Write` for the framer and the crafter. It names no model. Whatever a person's definition holds, the subagent a pane starts for its stage is of that stage agent. A pane's session on the Owl Chain lists the stage agents beside the role definitions. | A case of the stage agents' text, the built-app case of the bundle, and the run on the real path of phase 1. That a pane's subagent holds those tools and no other is `frame/questions.md` Q1 |
| 3. A person's agent in the daemon's chain | Given the same repository, when the daemon's chain runs a work item through the fake adapter, then each stage whose `agent` is a person's definition is launched with `--agent` naming the stage agent of its pair, `--tools` naming the pair's grant, the model by name, and a rules file as row 1 states. The stage's ledger entry names the definition by its path from the repository's top. Two work items of one repository whose commits hold different definitions run at once, each from its own. | A case of the daemon's chain through the fake adapter, and a case of the Claude adapter's launch arguments |
| 4. The grant in a role session | The launch's `--tools` and its `--agent` are the ones row 3 names whatever the definition's text holds, so a definition that held a `tools` key would still be launched with the grant's tools alone. The adapter fails a launch whose session does not list the stage agent it launched, as it fails one for a role's definition. | A case of the launch arguments built from a stage whose definition text holds a `tools` key, past the loader; and the adapter's case of a session that lists no agent |
| 5. A definition that does not hold to the form is refused | Refused, naming the definition and the key: a frontmatter key `tools`; a `name` other than the stage's role; a definition with no frontmatter, or with no `name`; any key other than `name` and `description`, such as `model`, `disallowedTools`, `permissionMode`, `mcpServers`, `hooks` or `skills`; a frontmatter whose closing line is missing; a frontmatter line that opens with no white space and is not a key and a colon. Refused, naming the workflow file and `stages.<kind>.agent`: an `agent` that opens with `./` and is an absolute path, holds a `..` part, names what the workflow's folder holds as no plain file at the commit, or names a file larger than the bound #347 holds a document to. | A case for each, which the issue's last *Done when* line asks |
| 6. A refused definition stops the work item, and nothing takes its place | Where any stage's definition is refused, every stage of the work item is refused as #347's H5 refuses a workflow file, in the daemon's chain and in the chain command, and no stage runs on the bundle's definition in its place. A work item of the same repository whose workflow names no such definition runs. | A case of the daemon's chain and a case of the chain command |
| 7. The bundle's definitions run as before | A stage whose `agent` names the bundle's definition, under the Owl Chain or a repository's workflow, is launched and handed as before this work: `owlery:<role>`, with the rules file's head naming the bundle's definition. The built bundle's role definitions differ from the tree's by the models alone. | The existing suites of both launches, and the built-app case of the bundle |
| 8. A stage agent is no stage's agent | A workflow file whose stage names a stage agent's path in the bundle as its `agent` is refused at `stages.<kind>.agent`, since its `name:` line names no role. | A case of the loader over a bundle that holds the stage agents |
| 9. A change between stages | A commit that changes a person's definition is followed from the next stage launched or handed, and a stage already running keeps the text it was launched with. Where the branch's own commits changed it, the prompts of a round and of the inspection name its path, as #347's H8 names any path under the workflow's folder. | A case of two stages around such a commit, and a case of the round's prompt in the chain command |
| 10. What a stage answers does not change | Under a person's definition a stage is asked by the same prompt and documents, answers in the same form, and an answer that does not read is refused as under the bundle's definition. | Read: no form is written by a definition. The existing suites of the chain hold the refusals |
| 11. An earlier build | A daemon or a chain command of a build that holds #347's work and not this one refuses a `./` path at `stages.<kind>.agent`, naming the file and the key, so a work item whose workflow names a person's definition runs no stage there. A build before #347's work runs the Owl Chain. | Read: the earlier builds' code is not this tree's |

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | A stage's `agent` in a repository's workflow file (#347's H2) is either the path in the role bundle of the definition whose `name:` line is the stage's role, as #347 holds it, or a path that opens with `./`, read in the folder `agentory/workflows/<name>/` as the work item's commit holds it. A `./` path holds to the rules #347's H2 gives a `./` document: no absolute path, no `..` part, a plain file at the commit, and no larger than the bound of `apps/desktop/src/daemon/repository-file.ts`. The Owl Chain's file names the bundle's definitions alone. | Phases 1 and 2; a person who writes the file; the frames of #348 and #351 |
| H2 | A person's definition is a text file that opens with a frontmatter: a first line `---` and the next line that is `---`. Inside it, a line that opens with no white space is a key, made of letters, digits, `-` and `_`, then a colon and its value; a line that opens with a space or a tab continues the value of the key above; an empty line is passed over. The keys are `name`, which is required and holds the stage's role as #347's H2 gives it for the stage (`framer`, `crafter`, `proofer`, `crafter` and `orchestrator` for `frame`, `build`, `round`, `fix-pass` and `judgment`), and `description`, which is optional and reaches no launch. No other key stands. The body is the text after the frontmatter, and it is the stage's prompt. A body with no text is not refused. | Phases 1 and 2; a person who writes a definition; the frames of #348 and #351 |
| H3 | A refusal of a definition names it by its path from the repository's top and the key, `name` where the key is missing, and names the workflow file by its path and the key `stages.<kind>.agent` that named the definition. A refused definition refuses the workflow, with the ends of #347's H5: in the daemon's chain the stage stops before any session starts, with the sentence; in the chain command the subcommand ends refused with the sentence and writes nothing. | Phases 1 and 2; a person who reads the sentence |
| H4 | The stage agents: the build writes into the built bundle's `agents/` one definition for each pair of `ROLE_STAGES` in `apps/desktop/src/shared/protocol-roles.ts`, and the tree's `apps/desktop/role-bundle/` holds none. Each one's `name:` line names no role. Its `tools:` line is the pair's grant's tools, as the role launch's `--tools` names them. It names no model. Its body states no rule of a role, and says that the session's definition is the one its rules file carries after the head. | Phase 2's launch; a pane's session, through the `agent` `owed` prints; the frames of #348 and #349, whose pairs get one |
| H5 | A launch of a stage whose `agent` is a person's definition starts the stage agent of the stage's pair: in a role session with `--agent owlery:<stage agent>`, `--tools` with the pair's grant and `--model` with the stage's model; in a pane as the `agent` `owed` prints, beside the model it prints. Its rules file holds the head, which names the definition by its path from the repository's top, then the definition's body whole without its frontmatter, then the core, the agent contract and the stage's documents. A role session's ledger entry names that path in `given.agent`. | Phase 2; a pane's session, through `skills/inspection/SKILL.md` *A role is a subagent of the bundle*; the window and the inspection sheet, which read the ledger; the frame of #418, #419 and #420 |
| H6 | The cases that hold each rule of `## Rule changes` stand in the test files its `check:` line names. These are new with this work, each beside the module of a new subject: `apps/desktop/test/agent-definition.test.ts` and `apps/desktop/test/claude-stage-agents.test.ts`. | Each phase's build; the settle; the pull request check, which refuses a `check:` line that names no file |

## Rule changes

- change
  file: docs/iadd.md
  section: A workflow as data
  from: Each stage kind's grant of tools stays code, and no workflow file states or widens one.
  to: Each stage kind's grant of tools stays code, and no workflow file and no agent definition states or widens one.
- change
  file: docs/iadd.ko.md
  section: 데이터로서의 워크플로
  from: 단계 종류마다의 도구 허용 범위는 코드에 남고, 어떤 워크플로 파일도 그것을 적거나 넓히지 않습니다.
  to: 단계 종류마다의 도구 허용 범위는 코드에 남고, 어떤 워크플로 파일도 에이전트 정의도 그것을 적거나 넓히지 않습니다.
- change
  file: docs/iadd.md
  section: A workflow as data
  from: A stage's `agent` is the role bundle's definition of the stage's role, so a pane's subagent holds the tools that definition names, as under the Owl Chain.
  to: A stage's `agent` is the role bundle's definition of the stage's role, or, by a path that opens with `./`, an agent definition of the workflow's own folder, as the next paragraph states.
- change
  file: docs/iadd.ko.md
  section: 데이터로서의 워크플로
  from: 단계의 `agent`는 역할 묶음에 있는 그 단계 역할의 정의입니다. 그래서 창의 서브에이전트는 Owl Chain에서와 같이 그 정의가 밝힌 도구를 갖습니다.
  to: 단계의 `agent`는 역할 묶음에 있는 그 단계 역할의 정의이거나, `./`로 시작하는 경로로 밝힌 워크플로 자체 폴더의 에이전트 정의입니다. 뒤의 것은 다음 문단이 다룹니다.
- add
  file: docs/iadd.md
  section: A workflow as data
  to: **A stage's agent definition of a workflow's own changes the stage's prompt and nothing else: it names its role, and states no tool, no model and no other setting.** It is a file of the workflow's folder, read as the work item's commit holds it. Its frontmatter holds `name`, which is the stage's role, may hold `description`, and holds no other key, so a definition that states tools, a model or a permission is refused, naming the file and the key, and so is one whose `name` is not the stage's role. Its body is the stage's prompt. A launch of the stage starts the role bundle's stage agent of the stage's pair, a definition Owlery's build writes for each pair, whose tools are the pair's grant as Owlery's code gives it and whose text says that the session's definition is the one its rules file carries. The rules file holds the definition's body after its head, before the core, the agent contract and the stage's documents. So a stage under a definition of the workflow's own holds the grant's tools and no other, in a role session of the daemon and in a pane's subagent alike, whatever the definition says. A definition that is refused refuses its workflow, as a key of the file that is refused does.
    check: apps/desktop/test/agent-definition.test.ts apps/desktop/test/workflow-repository.test.ts apps/desktop/test/claude-stage-agents.test.ts apps/desktop/test/claude-roles.test.ts apps/desktop/test/claude-role-launch.test.ts apps/desktop/test/chain-command-stages.test.ts apps/desktop/test/chain-workflow.test.ts
- add
  file: docs/iadd.ko.md
  section: 데이터로서의 워크플로
  to: **워크플로 자체의 단계 에이전트 정의는 그 단계의 프롬프트만 바꿉니다. 정의는 자기 역할을 밝히고, 도구도 모델도 다른 설정도 적지 않습니다.** 정의는 워크플로 폴더에 있는 파일이고, 작업의 커밋이 담은 그대로 읽습니다. 머리말에는 단계의 역할인 `name`이 있고, `description`이 있을 수 있으며, 다른 키는 없습니다. 그래서 도구나 모델이나 권한을 적은 정의는 그 파일과 키를 밝혀 거절하고, `name`이 단계의 역할이 아닌 정의도 거절합니다. 정의의 본문이 그 단계의 프롬프트입니다. 그 단계를 띄울 때는 역할 묶음에서 그 단계 짝의 단계 에이전트를 띄웁니다. 단계 에이전트는 Owlery의 빌드가 짝마다 쓰는 정의이고, 그 도구는 Owlery의 코드가 주는 그 짝의 허용 범위이며, 그 글은 세션의 정의가 규칙 파일에 실린 것이라고 말합니다. 규칙 파일에는 머리말 다음, core와 agent contract와 단계의 문서 앞에 정의의 본문이 들어갑니다. 그래서 워크플로 자체의 정의로 도는 단계는 데몬의 역할 세션에서도 창의 서브에이전트에서도, 정의가 무엇을 말하든 그 허용 범위의 도구만 갖습니다. 거절된 정의는 파일의 키가 거절될 때와 같이 그 워크플로를 거절합니다.
    check: apps/desktop/test/agent-definition.test.ts apps/desktop/test/workflow-repository.test.ts apps/desktop/test/claude-stage-agents.test.ts apps/desktop/test/claude-roles.test.ts apps/desktop/test/claude-role-launch.test.ts apps/desktop/test/chain-command-stages.test.ts apps/desktop/test/chain-workflow.test.ts
- change
  file: docs/iadd.md
  section: What no code reads yet
  from: A stage's agent is the role bundle's definition of its role in every workflow. A stage's agent definition of a person's own, a person's own inspector module,
  to: A person's own inspector module,
- change
  file: docs/iadd.ko.md
  section: 아직 어떤 코드도 읽지 않는 것
  from: 단계의 에이전트는 어느 워크플로에서나 역할 묶음에 있는 그 역할의 정의입니다. 사람이 직접 쓴 단계의 에이전트 정의, 사람이 만든 검수자 모듈,
  to: 사람이 만든 검수자 모듈,
- change
  file: docs/architecture.md
  section: What each session loads
  from: The session starts a role as a subagent of the bundle, `owlery:<role>`
  to: The session starts a role as a subagent of the bundle, `owlery:<role>`, or as the bundle's stage agent of the role's pair where the stage names an agent definition of the workflow's own
- change
  file: docs/architecture.ko.md
  section: 세션마다 싣는 것
  from: 세션은 역할을 묶음의 서브에이전트 `owlery:<role>`로 띄웁니다
  to: 세션은 역할을 묶음의 서브에이전트 `owlery:<role>`로 띄우고, 단계가 워크플로 자체의 에이전트 정의를 밝혔으면 그 역할 짝의 묶음 단계 에이전트로 띄웁니다
- change
  file: docs/architecture.md
  section: What each session loads
  from: The adapter fails the launch and stops the CLI where that line does not list the role's agent, `owlery:<role>`,
  to: The adapter fails the launch and stops the CLI where that line does not list the agent it launched, `owlery:<role>` or the stage agent of the pair,
- change
  file: docs/architecture.ko.md
  section: 세션마다 싣는 것
  from: 그 줄에 역할의 에이전트 `owlery:<role>`가 없으면
  to: 그 줄에 띄운 에이전트, 곧 `owlery:<role>`나 그 짝의 단계 에이전트가 없으면
- add
  file: docs/architecture.md
  section: What each session loads
  to: **A stage whose agent is a definition of the workflow's own is launched as the bundle's stage agent of its pair, and the definition reaches the session in its rules file.** The build writes the stage agents into the built bundle, one for each pair of a role and a stage, and the tree's bundle holds none. A stage agent's `tools:` line is its pair's grant as the role launch's `--tools` names it, and it names no model, so a stage's launch always names the model. Claude Code 2.1.335, launched with `--agent` and `--tools`, gave the session the tools both name (probed 2026-12-04 with no login), so a role session keeps the grant. A pane's subagent of the stage agent holds those of the tools its definition names that the pane's session offers. The rules file's head names the definition by its path from the repository's top, and the definition's body follows the head whole, without its frontmatter, before the core. A role session's ledger entry names the same path. Neither launch starts a definition of the repository as an agent of its own, so no frontmatter a person wrote reaches Claude Code.
    check: apps/desktop/test/claude-stage-agents.test.ts apps/desktop/test/claude-roles.test.ts apps/desktop/test/claude-role-launch.test.ts apps/desktop/test/chain-command-stages.test.ts apps/desktop/test/chain-workflow.test.ts
- add
  file: docs/architecture.ko.md
  section: 세션마다 싣는 것
  to: **에이전트가 워크플로 자체의 정의인 단계는 그 짝의 묶음 단계 에이전트로 띄우고, 정의는 규칙 파일로 세션에 들어갑니다.** 빌드는 역할과 단계의 짝마다 단계 에이전트를 하나씩 빌드한 묶음에 쓰고, 트리의 묶음에는 단계 에이전트가 없습니다. 단계 에이전트의 `tools:` 줄은 역할 실행의 `--tools`가 밝히는 그 짝의 허용 범위이고, 모델은 밝히지 않습니다. 그래서 단계를 띄울 때는 늘 모델을 밝힙니다. Claude Code 2.1.335는 `--agent`와 `--tools`로 띄우면 둘이 함께 밝힌 도구를 세션에 주었습니다(2026-12-04, 로그인 없이 실험). 그래서 역할 세션은 허용 범위를 지킵니다. 창에서 단계 에이전트로 띄운 서브에이전트는 그 정의가 밝힌 도구 가운데 창의 세션이 내놓는 것을 갖습니다. 규칙 파일의 머리말은 정의를 저장소 맨 위에서부터의 경로로 밝히고, 정의의 본문은 머리말 없이 통째로 그 뒤, core 앞에 옵니다. 역할 세션의 원장 항목도 같은 경로를 밝힙니다. 두 실행 모두 저장소의 정의를 그 자체로 에이전트로 띄우지 않으므로, 사람이 쓴 머리말은 Claude Code에 닿지 않습니다.
    check: apps/desktop/test/claude-stage-agents.test.ts apps/desktop/test/claude-roles.test.ts apps/desktop/test/claude-role-launch.test.ts apps/desktop/test/chain-command-stages.test.ts apps/desktop/test/chain-workflow.test.ts

## Removes

- nothing
  why: The work adds a way for a stage to run a definition of the workflow's own and takes nothing out of the tree. The sentences that say a stage's agent is the bundle's definition in every workflow are changed, by `## Rule changes` in the policy root and by *Scope* item 6 outside it, and #347's refusal of a `./` path at `stages.<kind>.agent` becomes the reading of H1.

Framed 2026-12-04 by framer, before the build.
