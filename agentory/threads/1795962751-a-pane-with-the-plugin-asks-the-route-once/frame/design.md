# Design: a pane with the AgenticSeal plugin enabled asks the route once

## Grounding

The tree as read at `8f585231`, the routing commit on `release/v0.3.0` at `76fef6bf`, which holds #220's merge `f8111b09`. The plugin's files are those of AgenticSeal 0.42.1, the newest folder under `~/.claude/plugins/cache/agenticseal/agentic/` on 2026-11-29 (executed: `ls`).

| Policy clause | What it fixes for this work |
|---|---|
| `gh issue view 455 --json title,body,comments` (executed) | The pane of a repository on the Owl Chain with the plugin enabled puts one route question before the first edit, and the route it records is the one the daemon stores. The choice among (a), (b) and (c) is written in `docs/architecture.md` with its grounds. The issue has no comment. |
| `routing.md` of this work item (read) | `Planning` `framer`, `Implementation` `crafter`, `Review` `through the review chain`, `Destination` `open the pull request`, `Automation` `yes`. *Why this way* quotes the owner's words that hand milestone 3 to the orchestrator in agentic mode, and says the options each have a default the tree and the framer can give. |
| #220's `frame/questions.md` Q2, and `frame/design.md` *Done when 5* and *Out* (read, in the tree under `agentory/threads/1795920314-an-owl-chain-pane-asks-the-route/`) | Q2 holds the three options, and the default (a) for #220, which built nothing for the meeting. Its Status reads `open`. *Out* names the plugin's routing question as the second route question that can follow Owlery's. |
| MichaelYcJo/AgenticSeal#1691 (executed: `gh issue view 1691 -R MichaelYcJo/AgenticSeal`) | The plugin's side of this issue is filed, with the same body, and says that option (c) is the plugin's change. Nothing in this work waits on it. |
| The plugin's `hooks/hooks.json`, `hooks/core-start.py`, `lib/core.py#START` and `lib/optin.py#MARKER` (read) | The plugin's `SessionStart` hook prints its core into every session whose repository holds an `agentory/` root that opens with `# What IADD keeps in agentory/`. Its last line, `START`, says that where a request to change code or to work an issue arrives, "this session is the orchestrator and opens `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* before its first edit". That order asks the routing question in its batch and writes `routing.md` (`skills/implement/orchestration.md` *Orchestrator: how the work is routed*). The hook reads no environment variable of Owlery's. |
| `head -1 agentory/README.md` of this tree (executed) | Prints `# What IADD keeps in agentory/`, the plugin's marker, so a repository with Owlery's records root receives the plugin's core and its `START` line. |
| `~/.claude/settings.json` of this machine (executed: `grep -n agentic@agenticseal`) | Line 264 reads `"agentic@agenticseal": true`. A pane on this machine loads the plugin beside the bundle, as `pane-chain.ts#carriedIn`'s docstring says: "Nothing of the person's Claude Code settings is read: a plugin they enable loads beside the bundle." |
| `apps/desktop/src/daemon/pane-chain.ts#paneHead`, `#directHead`, `#DIRECT_SAYS` and `#carriedIn` (read) | The chain head's last paragraph tells the session to run `choose-route` before its first edit and to ask nothing else at the start: not `Automation`, not the branch and not the base. It says nothing of a route question or a `routing.md` that other text of the session leads to. The direct head, which a pane of a work item on the direct route gets in place of the chain, holds the title and `DIRECT_SAYS` alone. Such a pane carries no bundle, and its environment holds none of `OWLERY_CHAIN`, `OWLERY_BASE` and `OWLERY_ROUTE` (`docs/architecture.md` *What each session loads*, the paragraph opening **A Claude Code pane carries the Owl Chain**, read). |
| `apps/desktop/src/daemon/chain-command.ts#chooseRoute`, `#routingStands`, `#routeStanding` and `#start` (read) | `choose-route` prints the route of a `routing.md` that names the branch over `OWLERY_ROUTE` and over the daemon's store. `start` writes the routing from `OWLERY_ROUTE` or the daemon's store. So a `routing.md` that another text leads the session to write before `start` stands over the route the person answered in Owlery, while the daemon's store holds another route: the issue's "the two answers disagree". Where the session writes none, the routing `start` writes holds the stored route, which the case "writes the route the daemon stores from a pane where `OWLERY_ROUTE` names none" of `apps/desktop/test/chain-command.test.ts` holds. |
| The plugin's `hooks/ask-under-automation.py` (executed: the hook run with `cwd` `/Users/yc/Documents/GitHub/owlery`, on `main`, and a question with no marker) | It printed nothing. Where no work item names the checked-out branch, the plugin's hook lets a question through, so it does not refuse the question `choose-route` prints before `start`. |
| `docs/architecture.md` *Where Owlery started* (read) | "Owlery does not load the plugin or depend on its version to run", and "Owlery follows no release of AgenticSeal". A fix that holds only from a plugin release a person may not run does not hold Owlery's pane. |
| `CLAUDE.md` *Framing and research* (read) | "A gap a person reports is filed as an issue, and never answered with a workaround." The person uses both products in one repository: this one is on the Owl Chain (`.github/workflows/owlery-inspection.yml`, executed: `ls`), and its work items are run by the plugin. |
| The plugin's `skills/implement/SKILL.md` *Document layout — two roots, three lifetimes* (read), and the `## Rule changes` of #54 and #129 (executed: `git show origin/<branch>:<frame>/design.md`, tips `8018372a` and `0eb166a4` read on 2026-11-29) | A work item whose subject is the code states its rule changes for the settle, so that items running side by side do not each rewrite one section. This work's subject is the two heads, which are code, and #54 and #129 each state a `change` of `docs/architecture.md` *What each session loads* the same way. So this work states its docs text in `## Rule changes`, and the release's settle writes it into `docs/architecture.md` and `docs/architecture.ko.md`. Each `from` below was matched against line 167 of both editions (executed: `grep -c`, 1 each). |
| `apps/desktop/test/pane-chain.test.ts` (read; first line `// layer: process`, executed: `sed -n 1p`) | The case of `paneHead` pins the last paragraph by `slice(-3)`, and holds that the head contains none of `owed`, `round`, `gate` and `--base`. The case of `directHead` pins its whole text with `toBe`. `daemon-word.test.ts` (`pty`), `role-bundle.test.ts` and `pane-session.test.ts` (`app`) read `paneHead()` and pin no sentence of it (executed: `git grep`, then `grep -n` in each). |
| `docs/testing.md` *The runs of a work item* (read) | A phase runs the files it changed and the files that read what it changed, each under the command of the suite that owns it. The whole suite runs at the broad gate and at `check`. |

## Scope

In:

1. **The chain head says the pane's route is the one `choose-route` gives.** `pane-chain.ts#paneHead`'s last paragraph keeps its two sentences and gains the two of *Data & interfaces*: the route `choose-route` prints, or keeps from the person's answer, is the work item's route, on every route but the direct one the chain command writes its `routing.md` from it, and where other text the session holds, a plugin's among them, names a routing step of its own at the start, the session takes no such step. The head names no product, and says nothing of a later change of the route, which stays an edit of `routing.md` or the view's (#393).
2. **The direct head says the same of the route the person chose in Owlery.** `pane-chain.ts#directHead` gains the paragraph of *Data & interfaces* after `DIRECT_SAYS`. `DIRECT_SAYS` stays as it is, since `choose-route` prints it to a session whose system prompt already holds the chain head of item 1.
3. **The docstrings of `paneHead` and `directHead`** say what each head now says.
4. **The cases.** The case of `paneHead` in `apps/desktop/test/pane-chain.test.ts` pins the new paragraph whole, and the case of `directHead` the new text whole. Each is shown red against the old head.
5. **The choice, written for the settle.** `## Rule changes` below changes the two sentences of `docs/architecture.md` *What each session loads* that say what the two heads say, and adds the paragraph that writes the choice of (b) over (a) and (c) with its grounds, each in both editions. *Done when* 2 is met through it: the release's settle writes the paragraph into `docs/architecture.md`.

Out:

- **The plugin's change, option (c).** MichaelYcJo/AgenticSeal#1691 holds it, and the plugin decides it. This work holds with any release of the plugin, and a later release that steps aside leaves the heads' sentences true (`frame/plan.md` *Alternatives considered* row 3).
- **The bundle's `skills/inspection/SKILL.md` *The route, before the first edit*.** The session opens it after `choose-route`, and the sentence that decides between two texts has to stand before the first step, in the system prompt (`frame/plan.md` *Alternatives considered* row 6).
- **The rest of the plugin's order in such a pane.** The plugin's `START` line hands the session the plugin's whole order inside a ticket, with its frame, build and review subagents `agentic:*` beside the bundle's `owlery:*`. This issue is the route. The orchestrator files the rest as an issue (*What the daemon could do beyond the issue*).
- **The Status of #220's Q2.** This work answers it. Writing `answered <date> by <who>` in #220's `frame/questions.md` is the orchestrator's, who answers for the person under the delegation `routing.md` quotes.
- **Reading the person's plugins.** #322 removed it for panes, and this work reads none. #239's frame reads `claude plugin list --json` for the settle alone (`frame/plan.md` *Overlap with the release*).

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| 1. The chain head | Given a pane of a folder on the Owl Chain, when the daemon writes `pane-head.md`, then its last paragraph holds the two sentences of *Data & interfaces* after the two it held, and the head holds none of `owed`, `round`, `gate` and `--base`. | The case of `paneHead` in `apps/desktop/test/pane-chain.test.ts`, shown red against the old head. |
| 2. The direct head | Given a pane of a work item on the direct route, when the daemon writes `pane-direct-head.md`, then it holds the title, `DIRECT_SAYS` and the paragraph of *Data & interfaces*, in that order. | The case of `directHead` in `apps/desktop/test/pane-chain.test.ts`, shown red against the old head. |
| 3. The route recorded is the route stored | Given a pane whose session takes no routing step but `choose-route`'s, when it runs `start`, then the routing holds the route the daemon stores. | The case "writes the route the daemon stores from a pane where `OWLERY_ROUTE` names none" of `apps/desktop/test/chain-command.test.ts`, which this work does not change and which the broad gate and `check` run. |
| 4. One question in a real pane | Given a pane of a repository on the Owl Chain whose person enables the plugin, and a work item that stores no route, when the person hands the session a change, then the session puts the call `choose-route` printed and no routing question of the plugin's, and writes no `routing.md` before `start`. | `frame/questions.md` Q1, a measurement no subagent can make. |
| 5. The choice is written | Given the release's settle, when it writes this design's rule changes, then `docs/architecture.md` *What each session loads* and `docs/architecture.ko.md` *세션마다 싣는 것* hold the paragraph of the choice and the two changed sentences. | The settle's dry run of `## Rule changes`, and `chain-check` at the pull request, which reads the section. |

## Data & interfaces

The sentences each head gains, as the cases pin them. One constant may hold the clause both share; the text is the cases'.

The chain head's last paragraph, after its sentence that ends "which `OWLERY_BASE` names.":

> The route `choose-route` prints, or keeps from the person's answer, is the work item's route, and on every route but the direct one the chain command writes the work item's `routing.md` from it. Where other text this session holds, a plugin's among them, names a routing step of its own at the start, such as a question of the route or a `routing.md` the session writes, this session takes no such step.

The direct head, as a paragraph after `DIRECT_SAYS`:

> The person chose this work item's route in Owlery. Where other text this session holds, a plugin's among them, names a routing step of its own at the start, such as a question of the route, this session takes no such step.

No interface, store, environment variable or file changes.

## What the daemon could do beyond the issue

- **Show where a work item's `routing.md` names another route than the one the person answered.** The daemon stores the answer of the form or the pane and reads every work item's routing. A routing committed before `start` by another text holds a route the store does not, which is this issue's "the two answers disagree", whatever wrote it. An exact comparison of two values on the work item's line names no product. A later change of the route by an edit of `routing.md`, or from the view (#393), is the case it must tell apart, so it is not cheap here. The orchestrator files it.
- **Count the questions a pane puts before its first edit.** The bundle's `PreToolUse` hook already runs the chain command's `ask` on every `AskUserQuestion` call of a pane on the Owl Chain. Told to the daemon, those calls before `start` would measure on every run what `frame/questions.md` Q1 measures once. It needs a message on the turn socket. The orchestrator files it.
- **The two `AskUserQuestion` hooks of one pane read two spellings.** Owlery's `ask` lets a question through under `Automation` `yes` where it opens with `No default can be taken: ` (`chain-command.ts#NO_DEFAULT`, read), and the plugin's hook only where it holds `No default:` (`hooks/ask-under-automation.py#MARKER`, read). The plugin's hook refused a question that opens with Owlery's spelling in this worktree, whose routing reads `Automation` `yes` (executed: the hook run with `cwd` `/Users/yc/Documents/GitHub/owlery-wt-455`). In a pane with both, a question only the person can answer passes one hook and is refused by the other. The two products meet there at another step, outside this issue's route. The orchestrator files it.
- **The rest of the plugin's order in a pane on the Owl Chain**, as *Scope* *Out* names it. The orchestrator files it.

## Rule changes

- change
  file: docs/architecture.md
  section: What each session loads
  from: A Claude Code pane of a work item on the direct route is launched in such a folder with `--append-system-prompt-file` alone, naming the direct head `pane-direct-head.md` of the run folder, which says that the session makes a change with no IADD records and ends each commit with the trailer `IADD-Routing: no work item`, and its environment gains none of the three.
  to: A Claude Code pane of a work item on the direct route is launched in such a folder with `--append-system-prompt-file` alone, naming the direct head `pane-direct-head.md` of the run folder, which says that the session makes a change with no IADD records, that it ends each commit with the trailer `IADD-Routing: no work item`, and that it takes no routing step another text names at the start, since the person chose the route in Owlery, and its environment gains none of the three.
- change
  file: docs/architecture.ko.md
  section: 세션마다 싣는 것
  from: 그 머리말은 이 세션이 IADD 기록 없이 바꾼다는 것과 커밋마다 트레일러 `IADD-Routing: no work item`으로 끝내라는 것을 말하고, 칸의 환경에는 셋 중 어느 것도 더해지지 않습니다.
  to: 그 머리말은 이 세션이 IADD 기록 없이 바꾼다는 것, 커밋마다 트레일러 `IADD-Routing: no work item`으로 끝내라는 것, 그리고 사람이 경로를 Owlery에서 골랐으므로 처음에 다른 글이 말하는 경로 단계는 밟지 않는다는 것을 말하고, 칸의 환경에는 셋 중 어느 것도 더해지지 않습니다.
- change
  file: docs/architecture.md
  section: What each session loads
  from: The head says four things and no rule: the session carries the Owl Chain, a branch takes its inspection from that chain before its pull request is opened or the work is called done, the bundle's document `skills/inspection/SKILL.md` says how, with the chain command named in `OWLERY_CHAIN`, and before its first edit of the work a person hands it the session runs the chain command's `choose-route` and asks nothing else at the start: not whether the run stops for a question, which the route decides, not the branch, which is the worktree's, and not the base, which `OWLERY_BASE` names.
  to: The head says four things and no rule: the session carries the Owl Chain, a branch takes its inspection from that chain before its pull request is opened or the work is called done, the bundle's document `skills/inspection/SKILL.md` says how, with the chain command named in `OWLERY_CHAIN`, and before its first edit of the work a person hands it the session runs the chain command's `choose-route` and asks nothing else at the start: not whether the run stops for a question, which the route decides, not the branch, which is the worktree's, and not the base, which `OWLERY_BASE` names. The route `choose-route` prints, or keeps from the person's answer, is the work item's route, whose `routing.md` the chain command writes on every route but the direct one, and at the start the session takes no routing step that other text it holds names, a plugin's among them.
- change
  file: docs/architecture.ko.md
  section: 세션마다 싣는 것
  from: 실행이 질문에서 멈추는지는 경로가 정하고, 브랜치는 워크트리의 것이며, base는 `OWLERY_BASE`가 가리키므로 셋 다 묻지 않습니다.
  to: 실행이 질문에서 멈추는지는 경로가 정하고, 브랜치는 워크트리의 것이며, base는 `OWLERY_BASE`가 가리키므로 셋 다 묻지 않습니다. `choose-route`가 보여 주거나 사람의 답에서 간직한 경로가 그 작업의 경로이고, 직접 경로가 아니면 그 작업의 `routing.md`는 체인 명령이 씁니다. 세션이 가진 다른 글이 처음에 경로를 정하는 단계를 말하면, 그것이 플러그인의 글이라도 세션은 그 단계를 밟지 않습니다.
- add
  file: docs/architecture.md
  section: What each session loads
  to: **Where the person's Claude Code also loads a plugin that routes the work, a pane's route is still the one Owlery asks, and Owlery's two heads say so.** The AgenticSeal plugin's `SessionStart` hook, in its release 0.42.1 as read on 2026-11-29, printed its core into every session whose repository holds an `agentory/` root that opens with its marker, and Owlery's root opens with the same marker. The last line it printed told the session to open the plugin's order before its first edit, and that order asked the route and wrote `routing.md`. So a pane of a repository on the Owl Chain whose person enabled that release held two texts that each named the first step. The head of a pane that carries the chain and the direct head each say that the route the person answered in Owlery is the work item's route, and that at the start the session takes no routing step another text names, a plugin's among them. The heads name no product: Owlery reads none of the person's plugins for a pane, and the sentences are true where none loads. Issue #455 chose this over two other ways. The person disabling one of the two products in each repository answers a gap with a workaround, and the person uses both in one repository. The plugin stepping aside where `OWLERY_CHAIN` stands in the environment is the plugin's change, filed as MichaelYcJo/AgenticSeal#1691. It would hold only from the plugin's release that builds it, while Owlery follows no release of the plugin, and the direct route's pane, whose environment holds none of Owlery's three variables, would still meet the plugin's order.
    check: apps/desktop/test/pane-chain.test.ts
- add
  file: docs/architecture.ko.md
  section: 세션마다 싣는 것
  to: **사람의 Claude Code가 일의 경로를 정하는 플러그인을 함께 실어도 칸의 경로는 Owlery가 묻는 경로이고, Owlery의 두 머리말이 그렇게 말합니다.** 2026-11-29에 읽은 AgenticSeal 플러그인 릴리스 0.42.1의 `SessionStart` 훅은 자기 표지로 시작하는 `agentory/` 뿌리를 가진 저장소의 모든 세션에 자기 core를 찍었고, Owlery의 뿌리도 같은 표지로 시작합니다. 그 훅이 찍은 마지막 줄은 세션에게 처음 고치기 전에 플러그인의 순서를 열라고 말했고, 그 순서는 경로를 묻고 `routing.md`를 썼습니다. 그래서 사람이 그 릴리스를 켠 채 Owl Chain 저장소의 칸을 열면, 첫 단계를 저마다 정하는 글 두 개가 한 세션에 들어왔습니다. 체인을 싣는 칸의 머리말과 직접 경로의 머리말은 둘 다, 사람이 Owlery에서 답한 경로가 그 작업의 경로이고 처음에 다른 글이 말하는 경로 단계는 플러그인의 글이라도 밟지 않는다고 말합니다. 머리말은 어느 제품의 이름도 대지 않습니다. Owlery는 칸을 위해 사람의 플러그인을 하나도 읽지 않고, 그 문장은 플러그인이 없는 칸에서도 참이기 때문입니다. 이슈 #455는 다른 두 길 대신 이 길을 골랐습니다. 사람이 저장소마다 두 제품 가운데 하나를 끄는 길은 빈틈을 우회로로 메우는 것이고, 사람은 한 저장소에서 두 제품을 모두 씁니다. 환경에 `OWLERY_CHAIN`이 있으면 플러그인이 비켜서는 길은 플러그인의 변경이며, MichaelYcJo/AgenticSeal#1691로 올라 있습니다. 그 길은 그것을 만든 플러그인 릴리스부터만 맞는데, Owlery는 플러그인의 어떤 릴리스도 따르지 않습니다. 또 직접 경로의 칸은 환경에 Owlery의 세 변수가 하나도 없으므로 그 길로도 플러그인의 순서를 만납니다.
    check: apps/desktop/test/pane-chain.test.ts

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| Nothing | `apps/desktop/src/daemon/pane-chain.ts#paneHead` and `#directHead` | The work adds two sentences to the chain head's paragraph that already says what is asked at the start, and one paragraph to the direct head. No mechanism stood for the meeting before, so none goes in return. The chain head's sentence that asks nothing else at the start stays, since the new sentences extend it. |

Framed 2026-11-29 by framer, before the build.
