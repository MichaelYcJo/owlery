# Review round 1: 1795962751-a-pane-with-the-plugin-asks-the-route-once

```iadd
target: 6fcad2a8 against origin/release/v0.3.0
```

This round is a finding round over the whole branch. The code it reviews is what the branch's own commits changed, `git log --ignore-submodules=none --no-merges -p 6fcad2a8 ^origin/release/v0.3.0`, plus the resolution of the merge `6fcad2a8`. `git show --cc 6fcad2a8` printed no hunk, so the merge resolved nothing by hand (executed). The merge brought in #465 (work item `1795946109-a-base-merge-keeps-the-inspection`). This round reviews none of #465's text. It holds this work item against the merged tree. No earlier round exists, so this round carries no fact from one. It re-derived every coordinate it uses.

## Findings

### 1. The chain head says the chain command writes `routing.md` from the route `choose-route` keeps, and on the direct route it writes none

```iadd
severity: should
location: `apps/desktop/src/daemon/pane-chain.ts:59`, `apps/desktop/test/pane-chain.test.ts:35`, `agentory/threads/1795962751-a-pane-with-the-plugin-asks-the-route-once/frame/design.md:29`, `agentory/threads/1795962751-a-pane-with-the-plugin-asks-the-route-once/frame/design.md:59`, `agentory/threads/1795962751-a-pane-with-the-plugin-asks-the-route-once/frame/design.md:90`, `agentory/threads/1795962751-a-pane-with-the-plugin-asks-the-route-once/frame/design.md:95`, `agentory/threads/1795962751-a-pane-with-the-plugin-asks-the-route-once/changelog.md:5`
evidence: executed `node scripts/test-in-electron.mjs test/pane-chain.test.ts test/chain-command.test.ts` in `apps/desktop` of the round's clone at `6fcad2a8` (exit 0, 52 passed, the case at `apps/desktop/test/chain-command.test.ts:796` among them), and `git grep -n -F -e 'writes the work item' -e 'writes its `routing.md` from it' -e 'whose `routing.md` the chain command writes' -e '`routing.md`는 체인 명령이 씁니다' -- .`; read `apps/desktop/src/daemon/chain-command.ts:560`, `apps/desktop/src/daemon/chain-command.ts:592`, `apps/desktop/role-bundle/skills/inspection/SKILL.md:43`, `agentory/threads/1795962751-a-pane-with-the-plugin-asks-the-route-once/frame/design.md:30`
```

Why it matters: the chain head is text a pane's session reads before its first edit, and it acts on that text. The new sentence at `apps/desktop/src/daemon/pane-chain.ts:59` reads "The route `choose-route` prints, or keeps from the person's answer, is the work item's route, and the chain command writes the work item's `routing.md` from it." One of the routes `choose-route` keeps is the direct route. Where the person answers it in a pane, `chooseRoute` prints the route kept with `DIRECT_SAYS` (`apps/desktop/src/daemon/chain-command.ts:560`; the case at `apps/desktop/test/chain-command.test.ts:796` holds it, and it passed in this round's run). `DIRECT_SAYS` says the session makes a change with no IADD records. `start` refuses the direct route with `DIRECT_ROUTE_SAYS`, "This work item's route makes no IADD records, so no chain runs for it." (`apps/desktop/src/daemon/chain-command.ts:592`). So no `routing.md` is written for that route.

That session keeps the chain head in its system prompt. `frame/design.md:30` (*Scope* item 2) says so: `choose-route` "prints it to a session whose system prompt already holds the chain head of item 1". The session then holds two sentences that disagree: the head says a `routing.md` is written from the route, and `DIRECT_SAYS` says no record is made. The bundle tells the session to work by the direct sentence and run nothing more of the file (`apps/desktop/role-bundle/skills/inspection/SKILL.md:43`). So a model will likely follow it. The head's sentence is still false on that route, and a session that trusts it can run `start` to get the `routing.md` written, which `start` refuses.

The `git grep` printed this fact in seven places of this work: the head and its case, *Scope* item 1, *Data & interfaces*, the two `to` texts of `## Rule changes` that the settle writes into `docs/architecture.md` and `docs/architecture.ko.md`, and `changelog.md:5`. It also printed lines of other work items and of other code, which state other facts. A search on these words is a sample: a statement of the same fact in other words escapes it. The fix narrows the clause to the routes that keep records. The fix pass shows the changed case red against the current head before it commits it. `trail/phases/phase-1.md` item 4 quotes the old sentence in a record of what the phase ran, and the fix leaves it as it stands.

```ts
// apps/desktop/src/daemon/pane-chain.ts:59, and the same string at apps/desktop/test/pane-chain.test.ts:35
'Before its first edit of the work a person hands it, this session runs `"$OWLERY_CHAIN" choose-route` and does what the section *The route, before the first edit* of that document says. It asks nothing else at the start: not whether the run stops for a question, which the route decides, not the branch, which is the worktree\'s, and not the base, which `OWLERY_BASE` names. The route `choose-route` prints, or keeps from the person\'s answer, is the work item\'s route, and on every route but the direct one the chain command writes the work item\'s `routing.md` from it. Where other text this session holds, a plugin\'s among them, names a routing step of its own at the start, such as a question of the route or a `routing.md` the session writes, this session takes no such step.',
```

```markdown
<!-- frame/design.md:29, Scope item 1: replace "the chain command writes its `routing.md` from it" with -->
on every route but the direct one, the chain command writes its `routing.md` from it

<!-- frame/design.md:59, Data & interfaces, the quoted paragraph -->
> The route `choose-route` prints, or keeps from the person's answer, is the work item's route, and on every route but the direct one the chain command writes the work item's `routing.md` from it. Where other text this session holds, a plugin's among them, names a routing step of its own at the start, such as a question of the route or a `routing.md` the session writes, this session takes no such step.

<!-- frame/design.md:90, the end of the `to` -->
The route `choose-route` prints, or keeps from the person's answer, is the work item's route, whose `routing.md` the chain command writes on every route but the direct one, and at the start the session takes no routing step that other text it holds names, a plugin's among them.

<!-- frame/design.md:95, the `to`'s second sentence -->
`choose-route`가 보여 주거나 사람의 답에서 간직한 경로가 그 작업의 경로이고, 직접 경로가 아니면 그 작업의 `routing.md`는 체인 명령이 씁니다.

<!-- changelog.md:5, the second sentence -->
On every route but the direct one, the chain command writes the work item's `routing.md` from it, and at the start the session takes no routing step that other text it holds names, a plugin's among them, such as a question of the route or a `routing.md` the session writes.
```

```iadd
verdict: fixed 2cf6edfd
answer: The finding holds: `start` refuses the direct route with `DIRECT_ROUTE_SAYS` (`chain-command.ts:592`), so no `routing.md` is written on it. The head's sentence at `pane-chain.ts:59`, its case at `pane-chain.test.ts:35` and the second sentence of `changelog.md:5` now carry the narrowing, and each matches the folded *Data & interfaces* at `frame/design.md:59` word for word. The four frame places (`frame/design.md:29`, `:59`, `:90` and `:95`) were folded by the framer at `fa55f8c3`. The changed case was shown red before the code: with the case edited and `pane-chain.ts` as it stood at `fa55f8c3`, `node scripts/test-in-electron.mjs test/pane-chain.test.ts` exited 1, with 1 failed and 8 passed, at `pane-chain.test.ts:33`, the `toEqual` of the last three lines. After the code it exited 0 with 9 passed. `agentic mutate src/daemon/pane-chain.ts --replace "and on every route but the direct one the chain command" "and the chain command"` with `-t paneHead` read `red`. At `2cf6edfd`, these ran: `pane-chain.test.ts` with `chain-command.test.ts` in one command (exit 0, 52 passed); `daemon-word.test.ts` alone under the machine's lock (exit 0, 54 passed); and `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/role-bundle.test.ts` alone under the lock (exit 0, 31 passed). That last run's build holds the new clause in `dist/daemon.js`. A scoped `tsc -p` over the two changed files exited 0. `chain-command.test.ts` imports `DIRECT_SAYS` from `pane-chain.ts`, and the phase's *Verified by* cell names no command for it. It ran under the `process` command the cell names for `pane-chain.test.ts`. The evidence's `git grep`, run again at `2cf6edfd`, prints the seven places of this work, each now narrowed. It also prints this round's own lines, and lines of other work items (`1795908399-…/frame/design.md:141`, its `round-3.md:120` and `:129`, `1795920314-…/round-1.md:102`) and of other code (`role-grants.ts:36`, `protocol.ts:1059`). Those state other facts, so they stand. `trail/phases/phase-1.md` item 4 keeps the old sentence as the record of what the phase ran, as the finding says.
```

### 2. The paragraph the settle writes states the AgenticSeal plugin's behaviour in the present, with no release or date, and MichaelYcJo/AgenticSeal#1691 is filed to change that behaviour

```iadd
severity: should
location: `agentory/threads/1795962751-a-pane-with-the-plugin-asks-the-route-once/frame/design.md:99`, `agentory/threads/1795962751-a-pane-with-the-plugin-asks-the-route-once/frame/design.md:104`
evidence: executed `gh issue view 1691 -R MichaelYcJo/AgenticSeal --json state,title` (state `OPEN`) and `git grep -n -F -e 'SessionStart' -e 'asks the route and writes' -e '경로를 묻고' -e 'two texts that each' -e '첫 단계를 저마다' -- agentory/threads/1795962751-a-pane-with-the-plugin-asks-the-route-once/`; read `agentory/threads/1795962751-a-pane-with-the-plugin-asks-the-route-once/frame/design.md:5`, `agentory/threads/1795962751-a-pane-with-the-plugin-asks-the-route-once/frame/design.md:13`, `docs/architecture.md:167`
```

Why it matters: the `add` operations at `frame/design.md:99` and `:104` are the text the release's settle writes into `docs/architecture.md` and `docs/architecture.ko.md` *What each session loads*. Agents read that policy text and act on it. Three of its sentences state what another product does now, as of no release and no date. They say the plugin's `SessionStart` hook "prints its core into every session" whose root opens with its marker, that "The last line it prints tells the session to open the plugin's order", and that "So a pane of a repository on the Owl Chain whose person enables the plugin holds two texts that each name the first step". The same paragraph names MichaelYcJo/AgenticSeal#1691, which is open and asks the plugin to step aside in Owlery's panes. A plugin release that builds it, or that rewords `lib/core.py#START`, makes these sentences false with no commit on Owlery's branch. So no later change searches for them, and no round reads them again. Contract rule 19's third paragraph names this kind of sentence. Such a value stays only where it is stated of a published release or a dated measurement. The frame has that date: `frame/design.md:5` grounds every plugin fact in AgenticSeal 0.42.1 as read on 2026-11-29, and the Grounding row at `:13` is dated by it. The added paragraph drops the date. The policy document already dates claims of this kind, such as "probed 2026-11-24 on Claude Code 2.1.331" (`docs/architecture.md:167`).

The `git grep` printed this fact in the two `add` texts and in three other places. `frame/design.md:13` and `frame/plan.md:9` are frame sections dated by their *Grounding* and *Technical context*, so they state that commit and stay. `changelog.md:3` writes it in the past ("held"). The search is a sample. The fix dates the plugin's behaviour in both editions and leaves the rest of each paragraph as it stands.

```markdown
<!-- frame/design.md:99, replacing the three sentences that follow the bold opening -->
The AgenticSeal plugin's `SessionStart` hook, in its release 0.42.1 as read on 2026-11-29, printed its core into every session whose repository holds an `agentory/` root that opens with its marker, and Owlery's root opens with the same marker. The last line it printed told the session to open the plugin's order before its first edit, and that order asked the route and wrote `routing.md`. So a pane of a repository on the Owl Chain whose person enabled that release held two texts that each named the first step.

<!-- frame/design.md:104, replacing the three sentences that follow the bold opening -->
2026-11-29에 읽은 AgenticSeal 플러그인 릴리스 0.42.1의 `SessionStart` 훅은 자기 표지로 시작하는 `agentory/` 뿌리를 가진 저장소의 모든 세션에 자기 core를 찍었고, Owlery의 뿌리도 같은 표지로 시작합니다. 그 훅이 찍은 마지막 줄은 세션에게 처음 고치기 전에 플러그인의 순서를 열라고 말했고, 그 순서는 경로를 묻고 `routing.md`를 썼습니다. 그래서 사람이 그 릴리스를 켠 채 Owl Chain 저장소의 칸을 열면, 첫 단계를 저마다 정하는 글 두 개가 한 세션에 들어왔습니다.
```

```iadd
verdict: fixed fa55f8c3
location: `agentory/threads/1795962751-a-pane-with-the-plugin-asks-the-route-once/changelog.md:3`
answer: The framer folded both `add` texts at `fa55f8c3` with the paste-ready sentences, and dated *Alternatives considered* row 4 of `frame/plan.md` the same way. This pass also fixed `changelog.md:3`, a path the finding's `location:` does not name, in `2cf6edfd`. Its clause "the plugin's, which asks the route and writes `routing.md`" stated the plugin's behaviour in the present. It now reads "which in its release 0.42.1, as read on 2026-11-29, asked the route and wrote `routing.md`", and "whose person enables" reads "enabled". The evidence's `git grep`, run again at `2cf6edfd`, prints `changelog.md:3`, now dated. It prints `frame/design.md:99` and `:104`, now dated. It prints `frame/design.md:13` and `frame/plan.md:9`, which the finding leaves as frame sections dated by their *Grounding* and *Technical context*. It also prints this round's own lines. `frame/questions.md:13` still says "whose person enables the AgenticSeal plugin", but it is Q1's question about a pane to be measured, not a statement of what the plugin does, so it stands.
```

## Confirmations

What matched: the chain head's last paragraph keeps its two sentences and gains the two of `frame/design.md` *Data & interfaces*, word for word, and the direct head gains the paragraph after `DIRECT_SAYS`, which stays as it was (`apps/desktop/src/daemon/pane-chain.ts:59`, `:74-79`, read against `frame/design.md:59` and `:63`). Read.

What matched: each case compares the whole new text. The `paneHead` case uses `toEqual` on the last three lines, and the `directHead` case uses `toBe` on the whole head (`apps/desktop/test/pane-chain.test.ts:33-37`, `:44-55`). So each fails against the old head, which lacks the new sentences. That is the claim of `trail/phases/phase-1.md` items 3 and 4. Read, not re-run as a mutation. The new sentences hold none of `owed`, `round`, `gate` and `--base`, and the guard at `apps/desktop/test/pane-chain.test.ts:39` passed in this round's run. Executed.

What matched: `trail/phases/phase-1.md` item 1 claims that five test files and two source files import `pane-chain.ts`. At `6fcad2a8`, `git grep -l -e 'pane-chain"' -e "pane-chain'" -- apps scripts pr-check` printed the same seven (executed). Item 6 claims the two `process` files pass with 52 cases. This round's run of the same two files at `6fcad2a8` exited 0 with 52 passed (executed).

What matched: the claims about the plugin that the frame's *Grounding* states hold for AgenticSeal 0.42.1. The `SessionStart` hook runs `hooks/core-start.py` (`hooks/hooks.json`). `lib/core.py#START` sends the session to *Orchestrator: the order inside a ticket* before its first edit. `lib/optin.py#MARKER` is `# What IADD keeps in agentory/`, which `agentory/README.md` of this tree opens with. `hooks/ask-under-automation.py#MARKER` is `No default:`. All of these were read in the plugin's folder.

What matched: each `from` of `## Rule changes` stands once in its edition at `6fcad2a8`, in the merged tree. `grep -c -F` printed 1 for each of the four (executed). No other work item in the tree, and no frame on an open branch, changes those four sentences. The search ran over the merged tree's `frame/design.md` files and over the frames on the open `feat/`, `fix/`, `test/`, `perf/` and `docs/` branches (executed). #397's frame, merged before the cut, and #52's frame each add or change other sentences of the same section. #465's frame, which the merge brought in, changes nothing there.

What matched: `pr.md` quotes *Scope* items 1, 2 and 5 and *Judgments of the run* row 1, and each quote is the text at its coordinate (read). Both language keys of `agentory/config.json` read English, so no `pr.<lang>.md` is owed.

What matched: the plan's *Verified by* cell, as narrowed at `c7d12923`, says that `test/pane-session.test.ts` runs its case only under `OWLERY_PANE_RUN=1`, which `pnpm run pane:run` sets. `apps/desktop/package.json:28` and `apps/desktop/test/pane-session.test.ts:29` and `:42` hold that (read).

Two readings this round weighed and did not open as findings. First, the head's new sentence covers "other text this session holds", which includes the person's own turn. A person who asks at the start for a route outside `choose-route` is then sent through `choose-route`. That is the design's intent, since the stored route and the routing have to agree (`frame/design.md:17`). Second, the docs `to` at `frame/design.md:90` keeps "The head says four things and no rule" and adds a sentence after that list. The added sentence reads as part of the fourth thing, as the docstring at `apps/desktop/src/daemon/pane-chain.ts:41-45` folds it in. So the count is not made false.

Two notes outside the findings. First, `frame/plan.md:41` names the overlap with #129 as #129's question "in the one question you ask before `start`" against "asks nothing else at the start". #129's tip `0eb166a4` still holds that text (`apps/desktop/role-bundle/skills/inspection/SKILL.md:85` on that branch, executed: `git show`). After this work merges, the same question also meets the new sentence that the session takes no routing step another text names at the start, since the bundle is loaded as a plugin. #129's rounds will hold #129 against the merged tree, and the plan's merge order stands either way. Second, the case names at `apps/desktop/test/pane-chain.test.ts:27` and `:44` still cite #220's scenarios 9 and 7, and not this work's rows 1 and 2.

## Not judged

| What | Location | Who answers |
|---|---|---|
| Three of the branch's own commits, `b01496e8`, `c8208698` and `0b6dbb07`, carry no `IADD-Routing` trailer. The plugin's `skills/commit-pr-convention/SKILL.md` asks one of every session's commit at a shared root, and every other commit of the branch carries one (executed: `git log -1 --format=%B` of each, `grep -c '^IADD-Routing:'`). `chain-check` does not judge a commit with none. Rewording them would rewrite every later commit, including this round's target. Whether a repair is owed, or the gap is recorded, is a choice about the branch's history. | the commit messages of `b01496e8`, `c8208698`, `0b6dbb07` | the orchestrator |
| Whether a session in a real pane with the plugin enabled puts only the call `choose-route` printed and writes no `routing.md` before `start`. This is the issue's *Done when* 1. The cases hold the text, not what a model does with two texts. | `frame/questions.md:13` (Q1), `gaps.md:9` | the orchestrator, in the built app |
| `apps/desktop/test/pane-session.test.ts`, which reads the head in a real pane under `pnpm run pane:run` and costs the person's usage. The machine rule of this round's spawn forbids that run. | `gaps.md:8` | the orchestrator |
| The suite, the built-app suite, the broad gate and the whole project's typecheck at `6fcad2a8`, which `gaps.md:7` labels `unverified`. The label is honest: this round ran two `process` files and no broad run (contract rule 2). | `gaps.md:7` | the orchestrator, at the broad gate |
| Whether the orchestrator filed the issues that `frame/design.md` *What the daemon could do beyond the issue* names. #467 stands for the `No default` spelling (executed: `gh issue view 467`). The other three were not searched. | `frame/design.md:69-72` | the orchestrator, and the inspector |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/pane-chain.test.ts test/chain-command.test.ts`, in `apps/desktop` of a `git clone --no-local` of the branch at `6fcad2a8` whose `node_modules` link to the worktree's | exit 0: 2 files and 52 cases passed in 33.5 s |
| `git show --cc 6fcad2a8` | no hunk: the merge resolved nothing by hand |
| `git grep -l -e 'pane-chain"' -e "pane-chain'" -- apps scripts pr-check` at `6fcad2a8` | the five test files and the two source files `trail/phases/phase-1.md` item 1 names |
| `grep -c -F` on each `from` of `## Rule changes`, in `docs/architecture.md` and `docs/architecture.ko.md` at `6fcad2a8` | 1 each |
