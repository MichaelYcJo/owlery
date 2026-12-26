# Design: a person starts work that waits (#1248)

The tree as read at `4a369364f2e7513a3476e58190aec08801206fec`, and held again before the build against `d9f7a6af7`, which holds the base with the work of issues #927, #1266, #1641, #1987 and #2004 in it (`frame/plan.md` *Judgments of the run*, 2026-12-26).

## Scope

A chain's rest on a wait is the state `rested` with the mark `Chain.waits`. This work acts on two of those rests: the rest on the work a build is built after (`waits: "prerequisites"`), which the issue names, and the rest on the request's hold (`waits: "request"`), which the issue's comment adds.

In:

1. **The list of what a build waits for.** The daemon sends, with a chain that rests on the work its build is built after, each issue that holds the build and what the wait says of it (H1), and the work item's view lists them (S1). The list is part of what the hold's judgment says, so it stands with that judgment in `apps/desktop/src/daemon/prerequisite-hold.ts`.
2. **The start without.** From the view, a person takes one or several of the listed issues out of the plan's `build-after:` block, with grounds (H2). The daemon writes the block and the record of the person's word (H3) in one commit in the worktree's turn, and then has the wait read again. That read alone starts the chain (S2 to S9). This is a new subject, the person's word on a wait. What it decides from values stands in `apps/desktop/src/daemon/wait-word.ts`, and the subject of the daemon that reads, writes, commits and answers stands in `apps/desktop/src/daemon/daemon-wait-word.ts`.
3. **The stop.** From the view, a person stops a chain that rests on either of the two waits (H4, S10, S11). It stands in the modules of item 2.
4. **The window.** A place at the foot of the work item's view shows the wait, the list of item 1, the dialog of item 2 and the button of item 3 (S1, S2, S10, S12). `apps/desktop/src/renderer/view/wait.ts` holds what the place and the dialog show and draws nothing, and `apps/desktop/src/renderer/wait.ts` draws them and sends the person's word.
5. **The screenshot.** The screenshot run's scene stores one more work item, whose chain rests on the work its build is built after, and the run takes the view `build-waits` (S13). The view stands in `apps/desktop/test/screenshots-wait.ts`, and that path joins the `screenshots` entry of `Check inputs` in `agentory/config.json`, so a merge that touches the file owes the run.
6. **The cases.** The `check:` lines of `## Rule changes` name `apps/desktop/test/wait-word.test.ts`, `apps/desktop/test/daemon-wait-word.test.ts` and `apps/desktop/test/daemon-wait-stop.test.ts`. The window's decisions are held in `apps/desktop/test/view-wait.test.ts`, and the run on the real path in the built-app file `apps/desktop/test/wait-app.test.ts`.

Out, each with why:

- **A start past the request's hold.** That wait ends with the person's answers on the question screen or with the frames of the request's other work items, and neither the issue nor its comment asks for a start past it. It is a part of *What the daemon could do beyond the issue*.
- **The rest on the account's usage limit** (`waits: "usage"`). Its place already offers "Start now", and its wait ends at a time its sentence names. This work changes neither.
- **The way on from a chain that stopped**, the one item 3 stops among them. "Continue chain" is that way (`apps/desktop/src/shared/new-inspection.ts#inspectionOffer`, issue #927): it is offered on a chain that stopped, a person's stop among them, and not on one that waits. A press of it on a chain a person stopped reads the wait again, and the chain rests on it again where it still holds.
- **A chain that is `parked`.** It waits for an answer only the person gives, and the question screen takes it.
- **The waits of a chain that runs**: for a session or a setup command of its work item, for a place under the cap on agents, for free disk space, and for a heavy command's turn. Each ends where its cause is changed, and none is a rest of the chain.
- **The waits of a merge**: for checks, for the base's tip, for a release, for a review. They are a pull request's, and the chain has ended by then.
- **A chain in a pane.** It reads no `build-after:` block, so it never rests on that wait.
- **The line of the inbox.** What the line of a waiting work item says is a part of *What the daemon could do beyond the issue*.

## User scenarios & acceptance *(mandatory)*

"The wait" in this table is the rest on the work a build is built after, unless a row says otherwise. "Nothing is written" means that no file of the worktree changes, no commit is made and the store keeps the chain as it was.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 The view lists what the build waits for | Given a chain that rests on the wait, the view shows a place at its foot with the chain's sentence, without what it says of each issue, and, under it, each issue of the block that holds the build, in the block's order, with what the wait says of that issue. An issue that stands on a ring of plans is listed as any other. An issue that has merged into the base is not listed. | `apps/desktop/test/view-wait.test.ts`, `apps/desktop/test/prerequisite-hold.test.ts`, and the run of `apps/desktop/test/wait-app.test.ts` |
| S2 A person takes one issue out | Given the place of S1 with two issues, when the person takes one out with grounds, then the block at the branch's head names the other alone, one commit holds `frame/plan.md` and `routing.md` of the work item's directory and no other path, and the chain rests on the wait with the sentence and the list of the issue that is left. | `apps/desktop/test/daemon-wait-word.test.ts`, and the run of `apps/desktop/test/wait-app.test.ts` |
| S3 A person takes every listed issue out | When the person takes out each issue the place lists, then no issue of the block holds the build, and the chain starts once. A block left with no issue reads `build-after: none`. An issue of the block that had merged stays in it. | `apps/desktop/test/wait-word.test.ts`, `apps/desktop/test/daemon-wait-word.test.ts` |
| S4 The record says what the person did | After S2 or S3, `routing.md` holds under *Why this way* one new line that names each issue taken out, the day and the person's grounds, as H3 gives it. The inspector's definition has it read `routing.md` whole. | `apps/desktop/test/wait-word.test.ts`; a case that reads `apps/desktop/role-bundle/agents/inspector.md` in the tree |
| S5 A word the daemon refuses | The daemon answers with a sentence that says why, and nothing is written, where: the grounds are empty; the word names no issue, or an issue the block at the branch's head does not name; the chain does not rest on the wait, as where it runs, stopped, or its work item is archived; nothing can run in the work item, as where its folder is gone; a session of the work item works, or a pane's stage or a gate of its worktree stands; the worktree cannot take a commit; `frame/plan.md` or `routing.md` holds a change no commit holds; or `routing.md` cannot take the line. | `apps/desktop/test/wait-word.test.ts`, `apps/desktop/test/daemon-wait-word.test.ts` |
| S6 The commit fails | Where git refuses the commit, both files stand as they stood before the word, the daemon answers with git's reason, and no chain starts. Where white space alone changed in a file while the commit ran, that goes back too. Where a hook or a person wrote other words in it, or it cannot be written back, the file stays as it stands, and the answer names it with the word's change in it, which the person takes out. | `apps/desktop/test/daemon-wait-word.test.ts` |
| S7 The wait ended meanwhile | Given the dialog open, when the last issue merges and the daemon starts the chain before the person presses, then the press is refused as S5 gives it for a chain that runs, and the chain has started once. Where the merge comes after the commit, the chain starts once too. | `apps/desktop/test/daemon-wait-word.test.ts` |
| S8 The daemon ends after the commit | Where the daemon ends after the commit and before the wait is read again, the next daemon reads the wait at its start and starts the chain where nothing holds the build. | `apps/desktop/test/daemon-wait-word.test.ts` |
| S9 The start after the word is refused | Where nothing holds the build after the word and the chain's start is refused, as for a change outside the work item's directory that no commit holds, the chain stops with a sentence that gives the refusal and does not say that other work merged. | `apps/desktop/test/daemon-wait-word.test.ts` |
| S10 A person stops a chain that waits | Given a chain that rests on the wait or on its request's hold, when the person presses "Stop", then the chain reads `stopped` with a sentence that says a person stopped it, the day, and what it waited for. The end of the wait then starts nothing: neither the merge of the work it was built after, nor its request's answers, nor the frames of its request's other work items. The press writes no file and makes no commit. | `apps/desktop/test/wait-word.test.ts`, `apps/desktop/test/daemon-wait-stop.test.ts` |
| S11 A stop the daemon refuses, and what a stop leaves alone | The daemon refuses a stop of a chain that rests on neither wait, with a sentence and no change. A stop of one work item of a request leaves the request's other work items to start at the request's turn as they did. | `apps/desktop/test/daemon-wait-stop.test.ts` |
| S12 A daemon of an earlier build | Against a daemon that sends no list (H1), the view draws no place and shows the chain's sentence at its foot as it does at the commit this file names. | `apps/desktop/test/view-wait.test.ts` |
| S13 The screenshot | The screenshot run's view `build-waits` shows the place of S1 with two issues and the dialog of S2 open over it. | `pnpm --filter @owlery/desktop run screenshots`, whose shots the work item commits under `screenshots/` |

## User flow

The user is a person who handed work to Owlery and opens the view of a work item whose chain waits. The work adds two flows there: starting the build without work it waits for, and stopping a chain that waits. The work owes `user-flow.md`.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | `Chain.waitsFor`, an optional member of the chain every client is sent (`apps/desktop/src/shared/protocol-chain.ts`): a list of `{ issue: number; says: string }`, in the order of the plan's block, one entry for each issue of the block that holds the build. `says` is what the wait says of that issue alone, with no full stop. It is set with `waits: "prerequisites"` and absent from every other chain. The daemon writes it wherever it writes that rest's sentence, and the store keeps it with the chain, so a daemon that starts again sends it before its first read of the wait. A daemon of an earlier build sends none and drops it at its load. | Phase 3, the window; each other client of the daemon |
| H2 | The client's message `{ type: "startBuildWithout"; requestId: number; workItemId: number; issues: number[]; grounds: string }`. The daemon answers `done` once the commit of H3 is made and the read of the wait is asked for, and `error` with a sentence where it refuses (S5) or the commit fails (S6). It starts no chain itself. | Phase 3, the window |
| H3 | The record of the word, one commit made in the worktree's turn, which holds `frame/plan.md` and `routing.md` of the work item's directory and no other path, with the trailer `AICD-Routing:` that names the directory, as the commit of a route's change carries it. In `frame/plan.md` the block's one line holds the issues left, in their order, or `build-after: none`. In `routing.md` one line is added under *Why this way* through the writer that adds the line of a route's change, in that line's form: `Changed <YYYY-MM-DD> by the person, in the work item's view: <what>. Grounds: <grounds>`, where `<what>` says that the build starts without waiting for each issue taken out, each written `#<N>`. | The inspector, which reads `routing.md` whole; the pull request check, which reads the trailer; a person who reads the branch |
| H4 | The client's message `{ type: "stopWaiting"; requestId: number; workItemId: number }`. Where the chain rests with `waits` `prerequisites` or `request` the daemon stores it `stopped`, with no `waits` and no `waitsFor`, with the sentence S10 gives and with `stoppedByPerson: true`, and answers `done`. A run that stored the rest and has not ended yet is waited for first. `Chain.stoppedByPerson` is an optional member that stands on a chain a person stopped alone, and the window raises no notice for such a chain. A daemon of an earlier build drops it at its load. Otherwise it answers `error` with a sentence and changes nothing. | Phase 3, the window |

## Rule changes

- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: A person frees a work item from a prerequisite by a commit that changes the block.
  to: A person frees a work item from a prerequisite in its view, as the rule that opens "A person starts a build that waits for other work" states, or by a commit that changes the block.
- add
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  to: **A person starts a build that waits for other work from the work item's view, and the daemon writes that word into the record.** While a chain rests on the work its build is built after, the view lists each issue the build waits for, with what the wait says of it. The person takes one or several of them out of the plan's `build-after:` block there and gives grounds, and the daemon refuses a word with none. The daemon writes the block again and adds one line to `routing.md` under *Why this way*, which names the issues taken out, the day and the grounds, and commits those two files alone in the worktree's turn. An inspector reads `routing.md`, so it reads that a person started the build without that work. The daemon writes nothing where the chain no longer rests on that wait or something runs in the worktree. The press starts no chain. The daemon reads the wait again after the commit, and that read starts the chain once nothing holds the build, so a wait that ended meanwhile starts the chain once.
    check: apps/desktop/test/wait-word.test.ts apps/desktop/test/daemon-wait-word.test.ts
- add
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  to: **A person stops a chain that rests on its request's hold or on the work its build is built after, and the end of that wait then starts nothing.** The press stores the chain `stopped`, with a sentence that says a person stopped it, the day and what it waited for. It writes no record, since it changes nothing a build or an inspection reads.
    check: apps/desktop/test/wait-word.test.ts apps/desktop/test/daemon-wait-stop.test.ts
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: at a write of the store that changes what it reads, once a run that rested a chain on the hold has ended,
  to: at a write of the store that changes what it reads, at the read of a new head on the branch of a work item whose chain rests on the hold, once a run that rested a chain on the hold has ended,
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: and while a pane of the work item runs a stage of its own chain. A work item that is archived,
  to: and while a pane of the work item runs a stage of its own chain. Where the chain stopped and its request's hold alone keeps it from starting, the press rests the chain on that hold instead, whose end starts it. A work item that is archived,
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: Where the file was edited otherwise meanwhile, it stands as edited and the change is tried again over it.
  to: Where the file's words were edited otherwise meanwhile, it stands as edited and the change is tried again over it. An edit of its white space alone goes back with the change.
- change
  file: docs/aicd.md
  section: The record blocks
  from: The daemon alone reads it: at the frame's commit, which refuses a block that does not read, a second block and the work item's own issue, and at each step `build` of its chain.
  to: The daemon alone reads it: at the frame's commit, which refuses a block that does not read, a second block and the work item's own issue, and at each step `build` of its chain. It writes the block's line again where a person takes an issue out of it in the work item's view.
- change
  file: docs/design.md
  section: Components and their states
  from: and the sentence of the daemon's chain in `--ink` where such a chain stands.
  to: and the sentence of the daemon's chain in `--ink` where such a chain stands and neither the hold on the usage limit nor the wait of a chain says it in a place of its own.
- change
  file: docs/design.md
  section: Components and their states
  from: Where the chain no longer rests on the limit, the place is not drawn. | — | — | — | The ring, on each button. | "Start now" in the dialog, while its request is on its way. |
  to: Where the chain no longer rests on the limit, the place is not drawn. | — | — | — | The ring, on each button. | "Start now" in the dialog, while its request is on its way. |
    | The wait of a chain | At a view's foot, above the lines of the daemon's chain, while the work item's chain rests on its request's hold or on the work its build is built after: the chain's sentence in `--ink` at `--size-second`, wrapped, then a button "Stop" under it at the right. Where the build waits for other work, each issue it waits for stands under the sentence on a row of its own, with what the wait says of it, in `--ink-muted`, the sentence does not repeat what those rows say, and a button "Start without…" stands before "Stop". The words scroll where they are taller than ten lines, and the buttons stay. A press of "Start without…" opens a dialog headed "Start the build without this work?". It lists the same issues, each with a checkbox that stands checked, then the field "Why", which has the keyboard, with "Owlery writes this into routing.md with the change." under it in `--ink-muted`. While the dialog stands open its list follows the wait: an issue the build no longer waits for goes, and a sentence under the list names it, an issue that joined stands unchecked, and where the chain waits no more the sentence says so and "Start" stays off. The checks and the words of "Why" stay as the person left them. "Start" is the dialog's main button and "Cancel" its other. The daemon's refusal stands in its words above the buttons, and the dialog stays open. A press of "Stop" opens no dialog, and its refusal stands in the place in the daemon's words. Where the chain rests on neither wait, the place holds the refusal of a press just made and nothing else, and is not drawn otherwise. Where the place goes while one of its buttons has the keyboard, the keyboard goes to the right column. | — | — | — | The ring, on each button and each checkbox. | "Stop", while its request is on its way. "Start" in the dialog, while no issue is checked, while "Why" is empty, while the chain waits no more and while its request is on its way. |
- add
  file: docs/design.md
  section: A pull request that changes the window carries its screenshots
  to: **The scene holds a work item whose build waits for other work, and the run captures its view.** The run stores one more work item with a chain that rests on the work its build is built after, and commits in its worktree a plan whose `build-after:` block names two invented issues that no work item of the scene holds. The view `build-waits` opens that work item's view and presses "Start without…", so the shot shows the place with the two issues and the dialog over it. The leave closes the dialog with "Cancel".
    check: apps/desktop/test/screenshots.test.ts
- change
  file: docs/design.md
  section: A pull request that changes the window carries its screenshots
  from: The app opens on a temporary repository with twenty-eight invented work items
  to: The app opens on a temporary repository with twenty-nine invented work items
- change
  file: docs/design.md
  section: A pull request that changes the window carries its screenshots
  from: so its view offers "Start now", one stands on a branch
  to: so its view offers "Start now", one holds its routing and a frame whose plan names two invented issues no work item holds and is stored with a chain that rests on the work its build is built after, so its view offers "Start without…", one stands on a branch
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 사람은 블록을 바꾸는 커밋으로 작업을 선행 작업에서 풀어 줍니다.
  to: 사람은 작업의 화면에서, 또는 블록을 바꾸는 커밋으로 작업을 선행 작업에서 풀어 줍니다. 화면에서 푸는 방법은 "사람은 다른 작업을 기다리는 구현을"로 시작하는 규칙이 정합니다.
- add
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  to: **사람은 다른 작업을 기다리는 구현을 작업의 화면에서 시작하고, 데몬은 그 말을 기록에 적습니다.** 체인이 구현보다 먼저 머지되어야 하는 작업을 기다리며 쉬는 동안, 화면은 구현이 기다리는 이슈마다 그 기다림이 그 이슈에 대해 하는 말을 함께 나열합니다. 사람은 거기서 그 가운데 하나나 여럿을 plan의 `build-after:` 블록에서 빼고 근거를 적습니다. 근거가 없는 말은 데몬이 거절합니다. 데몬은 블록을 다시 쓰고, `routing.md`의 *Why this way* 아래에 뺀 이슈와 날짜와 근거를 적은 한 줄을 더한 뒤, 그 두 파일만 worktree의 차례에 커밋합니다. inspector는 `routing.md`를 읽으므로, 사람이 그 작업 없이 구현을 시작했다는 것을 읽습니다. 체인이 더는 그 기다림에 쉬고 있지 않거나 worktree에서 무언가 돌고 있으면 데몬은 아무것도 쓰지 않습니다. 누르는 것만으로는 체인이 시작하지 않습니다. 데몬은 커밋 뒤에 기다림을 다시 읽고, 구현을 붙드는 것이 없으면 그 읽기가 체인을 시작합니다. 그래서 그사이에 끝난 기다림도 체인을 한 번만 시작합니다.
    check: apps/desktop/test/wait-word.test.ts apps/desktop/test/daemon-wait-word.test.ts
- add
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  to: **사람은 요청의 붙잡기에, 또는 구현보다 먼저 머지되어야 하는 작업에 쉬고 있는 체인을 멈출 수 있고, 그 뒤에는 그 기다림이 끝나도 아무것도 시작하지 않습니다.** 누르면 데몬은 체인을 `stopped`로 저장하고, 사람이 멈췄다는 것과 날짜와 무엇을 기다리고 있었는지를 문장에 적습니다. 구현이나 검수가 읽는 것은 바뀌지 않으므로 기록은 쓰지 않습니다.
    check: apps/desktop/test/wait-word.test.ts apps/desktop/test/daemon-wait-stop.test.ts
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 붙잡음이 읽는 것을 바꾸는 저장소의 쓰기, 체인을
  to: 붙잡음이 읽는 것을 바꾸는 저장소의 쓰기, 체인이 붙잡음에 쉬는 작업의 브랜치에서 새 head를 읽었을 때, 체인을
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 작업의 칸이 제 체인의 단계를 돌리는 동안에도 거절합니다.
  to: 작업의 칸이 제 체인의 단계를 돌리는 동안에도 거절합니다. 멈춘 체인이 시작하지 못하는 까닭이 요청의 붙잡기뿐이면, 누름은 거절되지 않고 체인을 그 붙잡기에 쉬게 하며, 붙잡기가 끝나면 체인이 시작합니다.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 그 사이에 다른 편집이 있었으면 파일을 그대로 두고 다시 시도합니다.
  to: 그 사이에 파일의 낱말이 달리 편집되었으면 파일을 그대로 두고 다시 시도합니다. 공백만 바뀐 편집은 그 바뀜과 함께 되돌아갑니다.
- change
  file: docs/aicd.ko.md
  section: 기록의 블록
  from: 설계의 커밋에서 읽어서, 읽히지 않는 블록과 두 번째 블록과 작업 자신의 이슈를 거부하고, 체인의 `build` 단계마다 읽습니다.
  to: 설계의 커밋에서 읽어서, 읽히지 않는 블록과 두 번째 블록과 작업 자신의 이슈를 거부하고, 체인의 `build` 단계마다 읽습니다. 사람이 작업의 화면에서 이슈를 블록에서 빼면 데몬이 블록의 그 줄을 다시 씁니다.
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: 데몬의 체인이 있는 작업에서는 그 체인의 문장이 `--ink`로 옵니다.
  to: 데몬의 체인이 있는 작업에서는 그 체인의 문장이 `--ink`로 옵니다. 사용 한도의 붙잡기나 체인의 기다림이 제자리에서 그 문장을 말하는 동안에는 여기에 오지 않습니다.
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: 체인이 더는 한도에 붙잡혀 있지 않으면 이 자리는 그리지 않습니다. | — | — | — | 단추마다 고리. | 대화 상자의 "Start now"는 요청이 가는 동안. |
  to: 체인이 더는 한도에 붙잡혀 있지 않으면 이 자리는 그리지 않습니다. | — | — | — | 단추마다 고리. | 대화 상자의 "Start now"는 요청이 가는 동안. |
    | 체인의 기다림 | 작업의 체인이 요청의 붙잡기에, 또는 구현보다 먼저 머지되어야 하는 작업에 쉬는 동안, 화면 아래에서 데몬의 체인의 줄들 위에 놓입니다. 체인의 문장이 `--ink`와 `--size-second`로 줄을 바꿔 가며 놓이고, 그 아래 오른쪽에 "Stop" 단추가 놓입니다. 구현이 다른 작업을 기다릴 때에는 기다리는 이슈마다 문장 아래에 한 줄씩, 그 기다림이 그 이슈에 대해 하는 말과 함께 `--ink-muted`로 놓이고, 문장은 그 줄들이 하는 말을 되풀이하지 않으며, "Stop" 앞에 "Start without…" 단추가 놓입니다. 말이 열 줄보다 길면 말만 스크롤되고 단추는 제자리에 있습니다. "Start without…"을 누르면 "Start the build without this work?"라는 머리의 대화 상자가 열립니다. 대화 상자는 같은 이슈들을 체크된 체크 상자와 함께 나열하고, 그 아래에 키보드가 놓이는 "Why" 입력란과 `--ink-muted`의 "Owlery writes this into routing.md with the change."를 둡니다. 대화 상자가 열려 있는 동안 목록은 기다림을 따라갑니다. 구현이 더는 기다리지 않는 이슈는 빠지고 목록 아래의 문장이 그 이슈를 말하며, 새로 들어온 이슈는 체크되지 않은 채로 놓이고, 체인이 더는 기다리지 않으면 문장이 그렇다고 말하고 "Start"는 꺼져 있습니다. 체크와 "Why"에 쓴 말은 사람이 둔 그대로 남습니다. "Start"가 대화 상자의 주 단추이고 "Cancel"이 다른 단추입니다. 데몬의 거절은 데몬의 말 그대로 단추들 위에 놓이고, 대화 상자는 열린 채로 남습니다. "Stop"을 누르면 대화 상자가 열리지 않고, 거절은 데몬의 말 그대로 이 자리에 놓입니다. 체인이 두 기다림 어느 쪽에도 쉬고 있지 않으면 이 자리에는 방금 누른 것의 거절만 놓이고, 거절이 없으면 자리를 그리지 않습니다. 단추에 키보드가 있을 때 자리가 사라지면 키보드는 오른쪽 열로 갑니다. | — | — | — | 단추와 체크 상자마다 고리. | "Stop"은 요청이 가는 동안. 대화 상자의 "Start"는 체크된 이슈가 없는 동안, "Why"가 빈 동안, 체인이 더는 기다리지 않는 동안, 요청이 가는 동안. |
- add
  file: docs/design.ko.md
  section: 창을 바꾸는 PR은 스크린샷을 싣습니다
  to: **장면에는 구현이 다른 작업을 기다리는 작업이 있고, 실행은 그 화면을 찍습니다.** 실행은 체인이 구현보다 먼저 머지되어야 하는 작업에 쉬는 작업을 하나 더 저장하고, 그 worktree에 `build-after:` 블록이 장면의 어느 작업에도 없는 지어낸 이슈 둘을 적은 plan을 커밋합니다. 화면 `build-waits`는 그 작업의 화면을 열고 "Start without…"을 누르므로, 스크린샷은 이슈 둘이 놓인 자리와 그 위의 대화 상자를 보여 줍니다. 떠날 때에는 "Cancel"로 대화 상자를 닫습니다.
    check: apps/desktop/test/screenshots.test.ts
- change
  file: docs/design.ko.md
  section: 창을 바꾸는 PR은 스크린샷을 싣습니다
  from: 앱은 지어낸 작업 스물여덟 개가 있는 임시 저장소에서 열립니다.
  to: 앱은 지어낸 작업 스물아홉 개가 있는 임시 저장소에서 열립니다.
- change
  file: docs/design.ko.md
  section: 창을 바꾸는 PR은 스크린샷을 싣습니다
  from: 있어 화면이 "Start now"를 내놓고, 하나는
  to: 있어 화면이 "Start now"를 내놓고, 하나는 라우팅과, 어느 작업에도 없는 지어낸 이슈 둘을 plan에 적은 설계를 담고 구현보다 먼저 머지되어야 하는 작업에 쉬는 체인으로 저장되어 있어 화면이 "Start without…"을 내놓고, 하나는

## Statements of a rewritten fact

### R1 Who writes the plan's `build-after:` block after the frame, and how a person frees a work item from it

*Scope* item 2 and H3.

```
git grep -n -e 'frees a work item' -e 'changes the block' -e 'changes that block' -e 'The daemon alone reads it: at the frame' -e 'which the framer writes' -e '블록을 바꾸는 커밋' -e '데몬만 읽습니다. 설계' -- . ':(exclude)agentory/threads'
```

| Statement | The build |
|---|---|
| `docs/architecture.md`, *Code runs the order, the orchestrator judges*, "A person frees a work item from a prerequisite by a commit" | rewritten |
| `docs/architecture.ko.md`, *순서는 코드가, 판단은 orchestrator가*, "사람은 블록을 바꾸는 커밋으로" | rewritten |
| `docs/aicd.md`, *The record blocks*, "The daemon alone reads it: at the frame's commit" | rewritten |
| `docs/aicd.ko.md`, *기록의 블록*, "이 블록은 데몬만 읽습니다. 설계의 커밋에서 읽어서" | rewritten |
| `apps/desktop/src/daemon/prerequisites-record.ts`, "which the framer writes. It says" | rewritten |
| `apps/desktop/src/daemon/plan-record.ts`, "`frame/plan.md`, which the framer writes" | stands: it says who writes the plan's phases, which this work leaves to the framer |

### R2 How many work items the screenshot run's scene holds

*Scope* item 5.

```
git grep -n -i -e 'twenty-eight' -e '스물여덟' -e '28 invented' -e '28개' -- . ':(exclude)agentory/threads'
```

| Statement | The build |
|---|---|
| `docs/design.md`, *A pull request that changes the window carries its screenshots*, "The app opens on a temporary repository with twenty-eight" | rewritten |
| `docs/design.ko.md`, *창을 바꾸는 PR은 스크린샷을 싣습니다*, "앱은 지어낸 작업 스물여덟 개가 있는" | rewritten |
| `apps/desktop/test/screenshots.test.ts`, "repository with twenty-eight work items, one in each state" | rewritten |
| `apps/desktop/test/screenshots.test.ts`, "which the stand-in for the CLI fails at once. Once the twenty-eight" | rewritten |

## Removes

- nothing
  why: the work takes no unit, no case and no sentence out of the tree; each sentence it changes is a row of `## Rule changes` or of `## Statements of a rewritten fact`

## What the daemon could do beyond the issue

- **The inbox's line of a work item whose build waits says that it waits, and for whom.** At the commit this file names, the rule of a line's state has no row for a chain that rests on the work its build is built after, so such a line reads as one asleep. The hold already tells a wait that ends by itself from one that does not: a prerequisite whose chain stopped, whose pull request closed, that was archived, that the daemon holds no work item for, or that stands on a ring. The line could work in the first case and wait for the person in the second, and a notice (`apps/desktop/src/shared/notices.ts`, issue #1266) could follow the second where no window is open.
- **A start past the request's hold.** A work item that holds its batch and no open question could leave its request on the person's word and start while the request's other work items frame. The store already gives a work item a request of its own where its chain stops before its batch.
- **The hold reads an issue that another session or machine runs.** For an issue the daemon holds no work item for, the daemon could ask GitHub whether a merged pull request into the base closes it, and let the build start by itself.

Framed 2026-12-25 by framer, before the build.
