# Design: the daemon reruns only what a change touched

## Grounding

The tree as read at `efd66f9f`, this work item's routing commit on `76fef6bf` of `release/v0.3.0`. The release's other branches were read with `git show origin/<branch>:<path>` and `git diff origin/release/v0.3.0...origin/<branch>` after `git fetch --all --prune` on 2026-11-29, at the commits `frame/plan.md` *Overlap with the release* names. None of them was checked out.

| Policy clause | What it fixes for this work |
|---|---|
| G1. `routing.md` answers `Planning` framer, `Implementation` crafter, `Review` through the review chain, `Destination` open the pull request, `Automation` yes (read) | The frame is drawn before the build, a crafter builds each phase, and every question this frame leaves carries a default the build takes. |
| G2. Issue #456, its title, body and *Done when*, with no comment (executed: `gh issue view 456 --json title,body,comments`) | Three asks: the order judges from the diff since a heavy check's last run whether its input changed (the broad gate at code changes, the screenshot run at the paths that draw the window, a test file at what it reads); a role session's prompt names only the runs owed; a repository names a check's input in its `agentory/config.json`, beside `Heavy commands`. |
| G3. `CLAUDE.md`, the bullet opening **A heavy check runs where its input changed** (read) | The owner's rule, set on 2026-11-29: the broad gate "runs once at the head the inspection reads and again only where code changed after it". So the inspection reads the head, and the gate's run may stand at an earlier commit. This answers what the inspection names once the gate is judged by its input (*Scope* item 4). |
| G4. `docs/architecture.md` *Code runs the order, the orchestrator judges*, the paragraph opening **After the rounds settle, the daemon runs the repository's broad gate** (read) | Today an inspection names the gate's commit alone, and "a commit after the gate's commit that changes more than the closing records owes the gate again". This work changes both sentences through `## Rule changes`. |
| G5. `apps/desktop/src/daemon/chain.ts#gateHolds` and `#stepOwed` (read) | The gate holds where a run stands and no path but a closing record (`trail/gate.md`, `inspection.md`, `trail/refusals.md`) differs between the gate's commit and the head. The inspection is owed on the gate's commit, and `cleared` names it. The docstring says that a decision's commit and an answer's commit after the gate's commit each owe the gate again. |
| G6. `pr-check/skills/code-review/scripts/chain_check.py#broad_gate` and `#follows` (read) | The pull request check's gate arm already accepts a newest run behind HEAD where every commit of the branch's own after it touches only the work item's directory. So the daemon and the check read two rules for one fact today: the daemon the closing records, the check the work item's directory. |
| G7. `docs/iadd.md` *What holds for every workflow* item 5, *What is the Owl Chain's alone* and *The root and its configuration*, and `docs/product.md` *What an inspection guarantees and what it doesn't* (read) | Invariant 5 says the declared checks pass "at the inspected commit", and the guarantee says the broad gate passed "on the inspected commit". Both come to read "at a commit whose tree, at the gate's input, is the inspected commit's", through `## Rule changes`. The configuration paragraph lists the keys Owlery reads, and gains the new one. |
| G8. `docs/iadd.md` *The three states, as Owlery reads them* (read) | An inspection is cleared at a head only where nothing but the closing records differs between its commit and that head. So an inspection on the gate's commit can never clear a head that a later commit outside the closing records reached, and the inspection names that later commit (*Scope* item 4). |
| G9. `apps/desktop/role-bundle/skills/core/SKILL.md`, the row *No inspection without the broad run at HEAD*; `apps/desktop/role-bundle/agents/inspector.md`, the paragraphs **Owlery holds that the gate passed on the audited commit** and **The inspection covers the audited commit, and a later run audits what came after**; `apps/desktop/role-bundle/docs/forms/the-inspection.md`, the paragraph **The verdict decides what the chain does next** (read) | The role bundle states the old rule to the inspector in those places. The build rewrites them in the commit that changes the order (contract rule 19). |
| G10. `apps/desktop/src/daemon/records-place.ts#heavyCommandsIn` (read) | `Heavy commands` is an object of command lines, and an entry whose value is no text names nothing. A value of another type would drop the command, so the input cannot ride inside that key (`frame/plan.md` Alternatives row A3). |
| G11. `docs/testing.md` *The runs of a work item* and *A document the suite reads*, `scripts/gate.mjs`, `scripts/suite-reads.mjs` and `scripts/documents-check.mjs` (read); the test files that open a file of the repository itself, found by `grep -rln 'ownFile\|own-repository' apps/desktop/test` (executed, a sample: `themes.test.ts`, `records-place.test.ts`, `repository-gate.test.ts`, `paths.test.ts` and `own-repository.ts`, none of which opens a path under `agentory/threads/`) | Owlery's broad gate runs the documents' leg, which reads `README.md` and `docs/`, and the suite, which reads code and the documents `SUITE_READS` names. So Owlery's gate reads everything but the work items' records, and its declaration excludes `agentory/threads/` alone (*Scope* item 8, `frame/questions.md` Q3). How the gate command splits its own legs stays `gate.mjs`'s. |
| G12. git's pathspecs, probed on git 2.54.0 on the owner's Mac in this worktree (executed: `git diff --name-only 0805e8de 76fef6bf -- ':(exclude)agentory/threads/'` printed 130 paths, each outside `agentory/threads/`, where the same diff with no pathspec printed 436; `-- ':(glob)apps/desktop/src/renderer/**'` printed renderer files; `git diff --quiet 76fef6bf 76fef6bf -- ':(exclude)agentory/threads/'` exited 0) | A list of exclusions alone selects the whole tree but them, and a glob selects below a folder. So git itself can be the one reader of the declaration in both languages (Alternatives row A2). The runner's git was not probed (`frame/questions.md` Q1). |
| G13. `skills/implement/orchestration.md` *An issue's parts may be routed as separate work items*, under the plugin root (read) | The issue's screenshot and test-file arms and its prompt ask are weighed as a work item of their own in `frame/plan.md` *Whether the issue's parts are phases or work items*. |
| G14. vitest 4.1.12 as installed in the main checkout `/Users/yc/Documents/GitHub/owlery`, `apps/desktop/node_modules/vitest/dist/chunks/cac.DzDtg8hz.js` lines 2262 and 2267 (read) | vitest offers `related [...filters]`, which runs the tests related to given files, and `list [...filters]` with `--filesOnly`. Whether the related files can be listed without running them is unread, and belongs to the part that leaves (*Scope*, *Out, and why*). |
| G15. Issue #454's frame and build, `origin/fix/454-a-base-merge-keeps-the-inspection` at `8e65f75a` (read, 2026-11-29) | #454 rewrites `gateHolds` with `Standing.droppedSinceGate`, keeps a cleared inspection across a merge of the base (`Standing.sinceCleared`), adds the merged-tree gate arm `chain_check.py#since_run`, and has `gate.mjs` read the change since the work item's newest run. This work builds on that code once it merges (`frame/plan.md` *Overlap with the release*). |

## Scope

### In

1. **A repository names the broad gate's input in `Check inputs` of its records root's `config.json`, and one reader in each language reads it.** `records-place.ts` gains `gateInputOf(configText, directory)`, which returns the list of pathspecs and, where the key does not read, the reason it did not. `pr-check/lib/config.py` gains `gate_input`, which reads the same value the same way. *Data & interfaces* gives the value and what each reader does with it.
2. **git selects the paths.** `worktrees.ts#pathsBetween` takes pathspecs, which it passes to `git diff` after `--` as the key holds them. `chain_check.py` passes the same pathspecs to its own git calls. Neither reader matches a path against a pattern itself.
3. **The daemon's gate holds where no path of its input changed since its newest run.** `chain.ts#standingOf` reads `Standing.sinceGate` as the paths of the gate's input that differ between the gate's commit and the head, and #454's `droppedSinceGate` the same way. `gateHolds` and its docstring say so, and the docstring's sentence that a decision's commit and an answer's commit owe the gate again goes.
4. **The inspection is owed on the newest commit that only the closing records follow.** `Standing` gains `inspected`: the gate's commit where nothing but the closing records differs between it and the head, and otherwise the newest commit on the head's first-parent line after the gate's commit that changes a path that is no closing record, or the head where that line holds none. `stepOwed` owes `{ is: "inspection", commit }` on it and rests `cleared` at it, and #454's test of a kept inspection compares the cleared commit with it in place of the gate's commit. The module's header comment and `stepOwed`'s docstring are rewritten in place.
5. **The inspector's prompt names the gate's run where it stands at an earlier commit.** `chain.ts#inspectionPrompt` gains a line under the gate record's line where the gate's commit is not the target: the gate's newest run, its commit, and that no path of the gate's input differs between that commit and the target.
6. **The pull request check's gate arm reads the same input.** `chain_check.py#broad_gate` refuses a newest run behind HEAD only where a commit of the branch's own after it, or #454's merged-tree comparison (`#since_run`), names a path of the gate's input. Its refusal sentence names the path and `Check inputs` of `agentory/config.json`. The module docstring's *broad gate* line is rewritten.
7. **The role bundle says what the order now does.** The core row, the two paragraphs of `agents/inspector.md` and the paragraph of `docs/forms/the-inspection.md` that G9 names are rewritten in place, in the commit of *Scope* items 3 to 6. `apps/desktop/test/role-bundle.test.ts` pins the new sentences where it pins the old ones.
8. **Owlery declares its own gate's input.** `agentory/config.json` gains `"Check inputs": { "Broad gate": [":(exclude)agentory/threads/"] }` (G11). The `CLAUDE.md` bullet of G3 names that key as what "code changed" means for the broad gate.
9. **The cases**, in the files `frame/plan.md` phase 1 names, each shown red as contract rule 15 asks.
10. **`changelog.md`** names the change under `### Changed`.

### Out, and why

- **The screenshot run's arm, the test file's arm, and a role session's prompt that names the runs a change owes.** These are the issue's second *Done when* and two arms of its first. They leave as an issue of their own (`frame/plan.md` *Whether the issue's parts are phases or work items*). This work gives them the key they extend (*Data & interfaces*).
- **How Owlery's gate command splits its documents' leg from its suite.** That is `scripts/gate.mjs` and `scripts/suite-reads.mjs`, which #454's Scope item 8 changes. The daemon runs the command whole.
- **The AgenticSeal plugin's gate and its copy of the check.** They are the plugin's, as #454 left them (#454's *Out of scope*, AgenticSeal#1689).
- **Moving the version pin of `owlery-inspection.yml`.** It moves with the version (`frame/plan.md` *Operational impact*).
- **The rows of `apps/desktop/role-bundle/skills/verify/SKILL.md` *Scope: cheap and often, broad and once***, which tell a crafter what to run after a merge. They belong to the part that leaves.

## What the daemon could do beyond the issue

- **Propose a repository's `Check inputs` when it is connected**, as `records-place.ts#proposedBroadGate` proposes the gate command: from the paths its CI workflows filter on and from the folders its gate command reads. A person reads and changes the proposal. An issue to file.
- **Name a declaration that missed an input.** The daemon already reads a pull request's checks. Where `check` fails at a head whose change since the gate's newest run lies outside the declared input, the declaration missed something the suite reads, and the work item's line can say so. An issue to file.
- **Count what the judgment spared.** The ledger holds each gate run with its time. Per repository and release, the daemon can show the runs no input change owed and the minutes they would have taken: the record the owner needs to keep or drop this mechanism (`skills/core/SKILL.md` *The rule a mechanism is kept against*). An issue to file.
- **Keep each heavy command's run per work item with the commit it ran at.** `heavy-runs.ts` already keeps a line for each run through the runner. With the head and whether the tree was clean, a later stage's prompt can say when the screenshot run or the built-app files last ran. This is the base of the part that leaves, and belongs in its issue.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1. A record after the gate | Given a work item whose gate passed at G and whose inspection withheld or asked; when a commit changes `decisions.md` alone; then the daemon owes no gate, owes the inspection on that commit, and `cleared` names it once the verdict clears it | A case of `stepOwed` in `apps/desktop/test/chain.test.ts` that takes the place of the case *Removes* names, and a chain end to end in `apps/desktop/test/chain-gate.test.ts` in which that commit owes the inspection and no run of the gate; both red against the code at the frame's commit |
| S2. Code after the gate | Given S1's G; when a commit changes a path of the gate's input; then the daemon owes the gate on the head | The same `chain.test.ts` case, with the path in the input |
| S3. A narrow declaration | Given a repository whose key reads `["src/"]`, and a commit after G that changes `README.md` alone, which a verifying round read; then the daemon owes no gate and owes the inspection on that commit, and the check, at the head after the verdict, passes its gate arm and its inspection arm | An agreement case in `apps/desktop/test/pr-check.test.ts` that pins both readers' answers and the check's sentence |
| S4. The declaration changes | Given any declaration; when a commit after G changes the records root's `config.json`; then the gate is owed, in the daemon and in the check | The agreement case of S3 |
| S5. No declaration | Given a repository with no `Check inputs`; when a commit after G changes a file of the work item's directory that is no closing record; then neither reader owes the gate, and a commit outside that directory owes it in both | The agreement case of S3, and the case of S1 without the key |
| S6. A declaration that does not read | Given a key whose `Broad gate` value is no non-empty list of non-empty text, or a pathspec git refuses; then both readers take S5's input and say which value they did not read | Cases of `gateInputOf` in `apps/desktop/test/records-place.test.ts` and of the check in `pr-check.test.ts` |
| S7. The closing records stay outside | Given a declaration that names `agentory/`; when the gate's record is committed after its run; then the gate holds | A case of `stepOwed` in `chain.test.ts` |
| S8. The inspector is told | Given S1's head; when the inspection's prompt is written; then it names the gate's newest run at G and says that no path of its input differs between G and the target | A case of `inspectionPrompt` in `chain.test.ts` |
| S9. A pane follows the same order | Given S1's head in a pane; when the chain command's `owed` runs; then it prints the inspection on that commit and no gate | A case in `apps/desktop/test/chain-command.test.ts` |
| S10. The bundle's words | Given phase 1's build; when `role-bundle.test.ts` runs; then it finds the rewritten sentences of *Scope* item 7 | `apps/desktop/test/role-bundle.test.ts` |

## Data & interfaces

The key, as Owlery's own `agentory/config.json` holds it after phase 2:

```json
"Check inputs": {
  "Broad gate": [":(exclude)agentory/threads/"]
}
```

- **The value is an object.** Each key names a check: `Broad gate`, or a name `Heavy commands` holds. Each value is a list of git pathspecs, written from the repository's top as `git diff` takes them after `--`. This work reads the `Broad gate` entry alone. An entry for a heavy command is the grammar the part that leaves reads, and no reader of this work judges it.
- **The gate's input at a commit** is the paths those pathspecs select, as that commit's own `config.json` holds them: read through `git show <commit>:<root>/config.json` in the daemon, and from the checked-out tree in the check. Two rules hold whatever the list says. The records root's `config.json` is always input, since it holds the gate's command and this declaration. The closing records are never input, since the gate's own record would otherwise owe the gate again.
- **Where the key is absent**, the input is every path outside the work item's directory: the rule the check's gate arm reads today (G6). Where the key or its `Broad gate` value does not read as a non-empty list of non-empty text, or git refuses a pathspec of it, each reader takes that same input and names the value it did not read. Where git refuses that input too, as a git that takes no list of exclusions alone would (`frame/questions.md` Q1), the check reads the change with no pathspec and leaves the work item's directory out by its path, as its gate arm read it before `Check inputs`, and the daemon's chain stops with git's words. A declaration that does not read then costs a run and never skips one, on any git.
- **`Standing`**: `sinceGate` holds the paths of the gate's input that differ between the gate's commit and the head; `inspected` is *Scope* item 4's commit, and null where `gateCommit` is null. `Step` keeps its shape: `inspection.commit` and `cleared.at` take `inspected` in place of the gate's commit.

## Rule changes

- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: **After the rounds settle, the daemon runs the repository's broad gate on the branch's head commit and asks an inspector for a verdict on that commit, and an inspection names no commit but the one the gate passed on.**
  to: **After the rounds settle, the daemon runs the repository's broad gate on the branch's head commit where no run of it holds there, and asks an inspector for a verdict on the newest commit that only the closing records follow, at which the gate's newest run holds.**
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: A commit after the gate's commit that changes more than the closing records owes the gate again, and a commit of the branch's own that changes a path outside the work item's records owes a round first. The commits of the base that a merge brings owe no round, since the base's own rounds read them.
  to: A commit after the gate's commit owes the gate again only where it changes a path of the gate's input, and a commit that changes more than the closing records owes the inspection again. A commit of the branch's own that changes a path outside the work item's records owes a round first. The commits of the base that a merge brings owe no round, since the base's own rounds read them.
- add
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  to: **A repository names its broad gate's input in `Check inputs` of the records root's `config.json`, and the daemon and the pull request check each ask git which paths it selects.** The value maps a check's name to a list of git pathspecs, and Owlery reads the entry of `Broad gate`. A run of the gate holds at a later commit where no path of its input differs between the two. The records root's `config.json` is always input, since it holds the gate's command and this declaration, and the closing records never are. Where the key is absent, where its value does not read, or where git refuses a pathspec of it, the input is every path outside the work item's directory, so a declaration that does not read costs a run and never skips one. Both readers hand the pathspecs to git, so the daemon and the check match a path alike wherever their gits take the list.
    check: apps/desktop/test/chain.test.ts apps/desktop/test/chain-gate.test.ts apps/desktop/test/pr-check.test.ts apps/desktop/test/records-place.test.ts
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: **리뷰 회차가 끝나면 데몬은 브랜치의 head 커밋에서 저장소의 전체 검사를 돌리고 그 커밋에 대한 판정을 검수자에게 묻습니다. 검수는 전체 검사가 통과한 그 커밋 말고는 어떤 커밋도 가리키지 않습니다.**
  to: **리뷰 회차가 끝나면 데몬은 브랜치의 head 커밋에서 전체 검사의 실행이 성립하지 않을 때만 저장소의 전체 검사를 돌리고, 마감 기록만 뒤따르는 가장 새 커밋, 곧 전체 검사의 가장 새 실행이 성립하는 커밋에 대한 판정을 검수자에게 묻습니다.**
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 전체 검사가 통과한 커밋 뒤에 마감 기록 말고 다른 것을 바꾼 커밋이 오면 전체 검사를 다시 돌려야 하고, 브랜치 자신의 커밋이 작업의 기록 밖을 바꿨으면 그 앞에 회차가 먼저 와야 합니다. 머지가 들여온 베이스의 커밋은 베이스 자신의 회차가 읽었으므로 회차를 빚지지 않습니다.
  to: 전체 검사가 통과한 커밋 뒤의 커밋은 전체 검사의 입력에 드는 경로를 바꿀 때만 전체 검사를 다시 빚지고, 마감 기록 말고 다른 것을 바꾼 커밋은 검수를 다시 빚집니다. 브랜치 자신의 커밋이 작업의 기록 밖을 바꿨으면 그 앞에 회차가 먼저 와야 합니다. 머지가 들여온 베이스의 커밋은 베이스 자신의 회차가 읽었으므로 회차를 빚지지 않습니다.
- add
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  to: **저장소는 전체 검사의 입력을 기록 뿌리의 `config.json`에 있는 `Check inputs`에 밝히고, 데몬과 PR 검사는 저마다 그것이 고르는 경로를 git에 묻습니다.** 값은 검사의 이름마다 git pathspec의 목록을 두고, Owlery는 `Broad gate`의 항목을 읽습니다. 전체 검사의 실행은 그 입력의 어떤 경로도 두 커밋 사이에서 다르지 않을 때 뒤의 커밋에서도 성립합니다. 기록 뿌리의 `config.json`은 전체 검사의 명령과 이 선언을 담으므로 언제나 입력이고, 마감 기록은 결코 입력이 아닙니다. 키가 없거나, 값이 읽히지 않거나, git이 그 pathspec을 거절하면 입력은 작업의 디렉터리 밖의 모든 경로입니다. 그래서 읽히지 않는 선언은 실행을 한 번 더 들게 할 뿐 건너뛰게 하지 않습니다. 두 읽는 쪽이 모두 pathspec을 git에 넘기므로, 두 쪽의 git이 그 목록을 받는 한 데몬과 검사는 경로를 같게 맞춰 봅니다.
    check: apps/desktop/test/chain.test.ts apps/desktop/test/chain-gate.test.ts apps/desktop/test/pr-check.test.ts apps/desktop/test/records-place.test.ts
- change
  file: docs/iadd.md
  section: The root and its configuration
  from: Owlery writes `Commit and pull request language`, `Record language` and `Broad gate`, and reads `Broad gate` and `Heavy commands`, the commands that take their turn on the machine.
  to: Owlery writes `Commit and pull request language`, `Record language` and `Broad gate`, and reads `Broad gate`, `Heavy commands`, the commands that take their turn on the machine, and `Check inputs`, the paths each check reads, of which the daemon and the pull request check read the broad gate's.
- change
  file: docs/iadd.ko.md
  section: 루트와 그 설정
  from: Owlery는 `Commit and pull request language`, `Record language`, `Broad gate`를 쓰고, `Broad gate`와 `Heavy commands`(기기에서 차례를 기다리는 명령)를 읽습니다.
  to: Owlery는 `Commit and pull request language`, `Record language`, `Broad gate`를 쓰고, `Broad gate`, `Heavy commands`(기기에서 차례를 기다리는 명령), `Check inputs`(검사마다 읽는 경로)를 읽습니다. `Check inputs` 가운데 데몬과 PR 검사가 읽는 것은 전체 검사의 항목입니다.
- change
  file: docs/iadd.md
  section: What holds for every workflow
  from: **The declared checks pass at the inspected commit.** The Owl Chain's inspector module names the repository's `Broad gate` command as its one check. Owlery's code runs it, and each passed run stands in `trail/gate.md` at the inspected commit.
  to: **The declared checks hold at the inspected commit.** The Owl Chain's inspector module names the repository's `Broad gate` command as its one check. Owlery's code runs it, and each passed run stands in `trail/gate.md`. A run holds at the inspected commit where it ran there, or where it ran at an earlier commit and no path of the gate's input, as `Check inputs` of `config.json` names it, differs between the two.
- change
  file: docs/iadd.ko.md
  section: 모든 워크플로에 성립하는 것
  from: **선언한 검사는 검수한 커밋에서 통과한다.** Owl Chain의 검수자 모듈은 저장소의 `Broad gate` 명령을 유일한 검사로 밝힙니다. Owlery의 코드가 그것을 돌리고, 통과한 실행은 하나하나 검수한 커밋의 `trail/gate.md`에 있습니다.
  to: **선언한 검사는 검수한 커밋에서 성립한다.** Owl Chain의 검수자 모듈은 저장소의 `Broad gate` 명령을 유일한 검사로 밝힙니다. Owlery의 코드가 그것을 돌리고, 통과한 실행은 하나하나 `trail/gate.md`에 있습니다. 실행은 검수한 커밋에서 돌았거나, 그보다 앞선 커밋에서 돌았고 `config.json`의 `Check inputs`가 밝히는 전체 검사의 입력 가운데 두 커밋 사이에서 다른 경로가 없을 때 검수한 커밋에서 성립합니다.
- change
  file: docs/iadd.md
  section: What is the Owl Chain's alone
  from: So what an inspection of the Owl Chain guarantees, that the broad gate passed on the inspected commit, is stated of the Owl Chain
  to: So what an inspection of the Owl Chain guarantees, that the broad gate passed on a commit whose tree, at the gate's input, is the inspected commit's, is stated of the Owl Chain
- change
  file: docs/iadd.ko.md
  section: Owl Chain에만 있는 것
  from: 그래서 Owl Chain의 검수가 보증하는 것, 곧 검수한 커밋에서 전체 검사가 통과했다는 것은 Owl Chain에 대해 하는 말입니다
  to: 그래서 Owl Chain의 검수가 보증하는 것, 곧 전체 검사의 입력에서 검수한 커밋과 트리가 같은 커밋에서 전체 검사가 통과했다는 것은 Owl Chain에 대해 하는 말입니다
- change
  file: docs/product.md
  section: What an inspection guarantees and what it doesn't
  from: that the broad gate passed on the inspected commit, and that an inspector that built none of the work checked the tree against the issue.
  to: that the broad gate passed on a commit whose tree, at the paths the repository names as the gate's input, is the inspected commit's, and that an inspector that built none of the work checked the tree against the issue.
- change
  file: docs/product.ko.md
  section: 검수가 보장하는 것과 보장하지 않는 것
  from: 검수한 커밋에서 전체 검사가 통과했다는 것, 그리고 작업을 하나도 만들지 않은 검수자가 이슈와 트리를 대조했다는 것.
  to: 저장소가 전체 검사의 입력으로 밝힌 경로에서 검수한 커밋과 트리가 같은 커밋에서 전체 검사가 통과했다는 것, 그리고 작업을 하나도 만들지 않은 검수자가 이슈와 트리를 대조했다는 것.
- change
  file: docs/iadd.md
  section: How Owlery runs IADD
  from: | A merge of the base after the inspected commit | it keeps or lapses the inspection as [The three states, as Owlery reads them](#the-three-states-as-owlery-reads-them) says, and owes the broad gate at the merged head |
  to: | A merge of the base after the inspected commit | it keeps or lapses the inspection as [The three states, as Owlery reads them](#the-three-states-as-owlery-reads-them) says, and owes the broad gate at the merged head where the merge changed a path of the gate's input |
- change
  file: docs/iadd.ko.md
  section: Owlery가 IADD를 돌리는 방식
  from: | 검수한 커밋 뒤의 base 머지 | [Owlery가 읽는 세 상태](#owlery가-읽는-세-상태)가 말하는 대로 검수를 그대로 두거나 효력을 잃게 하고, 머지한 head에서 전체 검사를 빚집니다 |
  to: | 검수한 커밋 뒤의 base 머지 | [Owlery가 읽는 세 상태](#owlery가-읽는-세-상태)가 말하는 대로 검수를 그대로 두거나 효력을 잃게 하고, 머지가 전체 검사의 입력에 드는 경로를 바꿨으면 머지한 head에서 전체 검사를 빚집니다 |
- change
  file: docs/architecture.md
  section: Records are committed to the repository
  from: The check's broad gate arm compares the newest run's tree with HEAD's, as the daemon's gate does, so an inspection kept across a merge stands on a tree the broad gate passed.
  to: The check's broad gate arm compares the newest run's tree with HEAD's at the gate's input, as the daemon's gate does, so an inspection kept across a merge stands on a tree that, at that input, the broad gate passed.
- change
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  from: 검사의 전체 검사 부분은 데몬의 전체 검사 단계와 마찬가지로 가장 새 실행의 트리와 HEAD의 트리를 비교하므로, 머지를 지나 선 검수는 전체 검사가 통과한 트리 위에 섭니다.
  to: 검사의 전체 검사 부분은 데몬의 전체 검사 단계와 마찬가지로 전체 검사의 입력에서 가장 새 실행의 트리와 HEAD의 트리를 비교하므로, 머지를 지나 선 검수는 그 입력에서 전체 검사가 통과한 트리 위에 섭니다.
- change
  file: docs/architecture.md
  section: Records are committed to the repository
  from: The inspected commit is the commit of the newest run of `trail/gate.md`, and the round records at that commit are its rounds.
  to: The inspected commit is the newest commit that only the closing records follow, at which the newest run of `trail/gate.md` holds, and the round records at that commit are its rounds.
- change
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  from: 검수한 커밋은 `trail/gate.md`의 가장 새 실행이 가리키는 커밋이고, 그 커밋에 있는 회차 기록이 그 검수의 회차입니다.
  to: 검수한 커밋은 마감 기록만 뒤따르는 가장 새 커밋, 곧 `trail/gate.md`의 가장 새 실행이 성립하는 커밋이고, 그 커밋에 있는 회차 기록이 그 검수의 회차입니다.
- change
  file: docs/product.md
  section: The inspection belongs to the product and looks the same everywhere
  from: | Inspection record | Which commit was judged against which base, whether the broad gate passed on that commit, the number of review rounds and the verdict. Also who judged it (which model, which rules version) | The product. It stays as a file in the user's repository |
  to: | Inspection record | Which commit was judged against which base, the commit the broad gate passed on and whether its run holds at the judged commit, the number of review rounds and the verdict. Also who judged it (which model, which rules version) | The product. It stays as a file in the user's repository |
- change
  file: docs/product.ko.md
  section: 검수는 제품의 것이고, 어디서든 같은 모양으로 나옵니다
  from: | 검수 기록 | 어느 커밋을 어느 기준에 대해 판정했는지, 전체 검사가 그 커밋에서 통과했는지, 리뷰 회차 수, 판정. 그리고 누가(어느 모델, 어느 규칙 버전) 판정했는지 | 제품. 사용자의 저장소에 파일로 남음 |
  to: | 검수 기록 | 어느 커밋을 어느 기준에 대해 판정했는지, 전체 검사가 통과한 커밋과 그 실행이 판정한 커밋에서 성립하는지, 리뷰 회차 수, 판정. 그리고 누가(어느 모델, 어느 규칙 버전) 판정했는지 | 제품. 사용자의 저장소에 파일로 남음 |
- change
  file: docs/product.md
  section: The inspection
  from: A merge of the base keeps it or lapses it as [The three states, as Owlery reads them](iadd.md#the-three-states-as-owlery-reads-them) says, and owes the broad gate at the merged head.
  to: A merge of the base keeps it or lapses it as [The three states, as Owlery reads them](iadd.md#the-three-states-as-owlery-reads-them) says, and owes the broad gate as the row of a merge in [How Owlery runs IADD](iadd.md#how-owlery-runs-iadd) says.
- change
  file: docs/product.ko.md
  section: 검수
  from: 베이스를 머지한 커밋은 [Owlery가 읽는 세 상태](iadd.ko.md#owlery가-읽는-세-상태)가 말하는 대로 검수를 그대로 두거나 효력을 잃게 하고, 머지한 head에서 전체 검사를 빚집니다.
  to: 베이스를 머지한 커밋은 [Owlery가 읽는 세 상태](iadd.ko.md#owlery가-읽는-세-상태)가 말하는 대로 검수를 그대로 두거나 효력을 잃게 하고, [Owlery가 IADD를 돌리는 방식](iadd.ko.md#owlery가-iadd를-돌리는-방식)의 머지 행이 말하는 대로 전체 검사를 빚집니다.
- change
  file: docs/product.md
  section: Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call
  from: Wherever the work happens, a commit that lands after the inspection lapses it, but for a merge of the base that brings only the base's own content, which keeps it and owes the broad gate at the merge.
  to: Wherever the work happens, a commit that lands after the inspection lapses it, but for a merge of the base that brings only the base's own content, which keeps it and owes the broad gate as [How Owlery runs IADD](iadd.md#how-owlery-runs-iadd) says.
- change
  file: docs/product.ko.md
  section: 바탕: 작업함, Owl Chain, 검수 시트, 그리고 불러 쓰는 터미널
  from: 베이스의 내용만 들여오는 베이스 머지는 예외로, 검수를 그대로 두고 머지한 커밋에서 전체 검사를 빚집니다.
  to: 베이스의 내용만 들여오는 베이스 머지는 예외로, 검수를 그대로 두고 [Owlery가 IADD를 돌리는 방식](iadd.ko.md#owlery가-iadd를-돌리는-방식)이 말하는 대로 전체 검사를 빚집니다.

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The daemon's own rule that only a closing record leaves the gate holding | `apps/desktop/src/daemon/chain.ts#gateHolds`, with its docstring's sentence that a merge, a decision's commit and an answer's commit after the gate's commit each owe the gate again | The gate's input of *Data & interfaces*, one rule that both readers ask git for |
| The check's gate arm's own exclusion of the work item's directory | `pr-check/skills/code-review/scripts/chain_check.py#follows` where `#broad_gate` calls it, and #454's `#since_run` | The same input. Its default for an absent key is that exclusion, so a repository that declares nothing reads as today |
| The inspection's tie to the gate's commit | `apps/desktop/src/daemon/chain.ts#stepOwed`, the arms `inspection` and `cleared`, and the comment of `Step` on `at`, as #454 left it naming the gate's commit | `Standing.inspected` (*Scope* item 4) |
| The case that pins a gate owed by a record | `apps/desktop/test/chain.test.ts`, the case "is the gate before any inspection: an inspection that stands is not read where the gate does not hold at the head, so a decision committed after a cleared commit owes the gate again" | S1's case, which owes the inspection and no gate |
| The expectation that a routing's commit owes the gate | `apps/desktop/test/chain-inspection.test.ts`, the comment "The routing's commit owes the gate and the inspection again, and no round." and the commit the case reads after it as the cleared one | The inspection alone, which the case reads in its place |
| The bundle's sentences of the old rule | `apps/desktop/role-bundle/agents/inspector.md` *Owlery holds that the gate passed on the audited commit* ("names a commit that differs from the branch's head in the closing records alone") and *The inspection covers the audited commit, and a later run audits what came after* ("owes the gate and a new run"); `apps/desktop/role-bundle/skills/core/SKILL.md`, the row *No inspection without the broad run at HEAD* ("passed at HEAD"); `apps/desktop/role-bundle/docs/forms/the-inspection.md` *The verdict decides what the chain does next* ("The broad gate and the inspector then run on the new head") | The rewritten sentences of *Scope* item 7 |

This work adds a mechanism, a key of `config.json` and its reader in two languages. What it takes out in return is the second rule the daemon kept beside the check's for one fact (G6), and the gate runs that no change of the gate's input owed: after a decision, an answer, a ruling or a routing commit in the work item's directory, and, where a repository declares a narrower input, after a change of its documents.

Framed 2026-11-29 by framer, before the build.
