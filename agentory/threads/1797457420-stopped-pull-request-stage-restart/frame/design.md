# Design: a pull request stage that stopped can be started again from the work item's view (#1374)

## Grounding

The tree as read at `f61859ae9`. The release's other work items were read on 2026-12-17 from their branches, as `frame/plan.md` *Overlap with the release* states.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, the paragraph that opens **The daemon runs a work item's review rounds and fix passes one stage at a time** | It names the presses that start the daemon's chain and says that a chain a failure stopped goes on from its records at its next start. The new press is a start of that kind, so the paragraph gains its sentences and its check line gains the press's case file (`## Rule changes`). |
| `docs/architecture.md` *Overall layout* | A new subject stands in a module of its own (*Scope* items 1 and 4), and a file under `apps/desktop/src` and `apps/desktop/test` passes 1,000 lines only where `scripts/file-sizes.mjs` lists it (G9). |
| `docs/product.md` *The inspection*, the paragraph that opens **A person opens a work item's pull request from its view only at a cleared head, or on a hotfix branch.** | It says where the view offers "Open pull request". Where the new control stands, that control yields to it (*Scope* item 6), so the sentence changes in both editions. |
| `docs/design.md` *Components and their states*, the rows "The control that opens a pull request" and "The merge button of a view's pull request" | The new control is a part of the view's pull request section, so it takes a row of its own, and the row of the control that opens a pull request says that it does not stand with it. The merge button's row holds as it stands, because the merge button stands beside the new control (*Scope*, out item 3). |
| `docs/design.md` *A pull request that changes the window carries its screenshots* | A pull request that adds a view to the screenshot run adds it to the list in both editions, and the scene's paragraph names each invented work item and counts them (*Scope* item 8). |
| `docs/testing.md` *The runs of a work item* | Each phase runs the files `node apps/desktop/scripts/tests-reading.mjs` lists for its paths, the built-app files where it changed what the app is built from, the typecheck, and each changed file of the layers `process`, `daemon`, `pty` and `app` once slowed (`frame/plan.md` *Phases*). |
| `CLAUDE.md` *Framing and research*, the rule that opens **Each framer's spawn prompt asks it to name, before it frames a fix of a symptom, what produces that symptom** | G1 and G2 name what produces the stop and what keeps it. The frame changes what keeps it, which stands in the repository. |

**G1. What refused the stage in #72's run stands outside the repository** (read). `agentory/threads/1797364915-lapsed-inspection-fix-and-new-one-as-one/gaps.md` at `2b29dc1ed`, which the release branch holds, says the pull request stage stopped "when the run's own `gh` wrapper refused the daemon's `gh pr edit` of the body; the push had reached GitHub". The wrapper was the run's. In general such a refusal comes from GitHub, the network or the person's login. None of them is code this repository runs, so no change here takes the refusal away.

**G2. What keeps a stopped pull request stage stopped stands in the repository: no press of a person reaches it** (read, and executed for the callers). `apps/desktop/src/shared/new-inspection.ts` refuses the way back to a cleared inspection where the inspection is cleared at the head, saying there is nothing to inspect again. `apps/desktop/src/shared/pull-request-offer.ts` gives the control that opens a pull request nothing where the stored pull request is open or merged. `apps/desktop/src/daemon/chain-restart.ts` starts again only a chain that is `parked`, or `rested` at the end of its route, and a chain the daemon's end cut. `git grep -n "\.startChain(" -- apps/desktop/src` at `f61859ae9` prints the daemon's root and `apps/desktop/src/daemon/daemon-line-comments.ts` alone. So the only presses that start a chain are the way back and the send of line comments, and neither is offered for this state.

**G3. A start of a chain that stopped at its failed pull request stage, at a cleared head, runs that stage alone and rests at the end of its route** (read, with the run read by command). The case of `apps/desktop/test/chain-pull-request.test.ts` that opens "stops the chain where gh fails at the list and at the create" fails the stage, starts the chain again through the daemon's own start, and expects the stages `pull-request failed` then `pull-request finished`, with no round, no gate and no inspection. `gh pr view 1381 --json statusCheckRollup` (executed) prints `unit (1)`, `unit (2)`, `unit (3)`, `app` and `check` as `SUCCESS` at `7fef3ed91`, the head of the pull request whose merge is the release branch's base. So the daemon's run already does what the press asks, and the work adds the person's way to it.

**G4. A failed stage leaves the stored pull request as it was, and the chain `stopped` with that stage as its newest, `failed`** (read). `apps/desktop/src/daemon/daemon-pull-request.ts` stores the pull request only after the send and the read both succeeded, and throws a stop with the stage's failure otherwise. `apps/desktop/src/shared/protocol-chain.ts` states the states of a chain and of a stage that the window receives.

**G5. Where the push reached GitHub and only the body's edit failed, the watch already retries the body. Where the push did not reach GitHub, nothing retries anything** (read). `apps/desktop/src/daemon/pull-request-watch.ts` rewrites an open pull request's body where GitHub's head is a commit the daemon did not store as pushed and the daemon's last read of the branch found that head cleared, at most once in each rest wait after a failure. A push that failed leaves GitHub's head at the commit the daemon stored, so the watch has nothing to rewrite, and a stored pull request that is none or closed is not watched at all. The work keeps the watch as it is (*Scope*, out item 4).

**G6. The chain already has a run for one stage alone, which rests where the records owe another step** (read). `apps/desktop/src/daemon/chain-turn.ts` rests a run for the judgment of the route alone `rested`, with a sentence of `apps/desktop/src/daemon/chain/says.ts`, at any step but the route. S5 takes the same shape for the pull request stage.

**G7. A daemon of an earlier build answers a request it does not know with an `error` whose `unknown` is true** (read). `apps/desktop/src/daemon/daemon-handlers.ts` sends it for any request type it does not dispatch.

**G8. A person's merge press merges only at the branch's head as GitHub holds it** (read). `apps/desktop/src/daemon/daemon-merge-pull-request.ts` calls `gh pr merge` with `--match-head-commit` at the branch's head. So where the stage stopped before its push reached GitHub, GitHub refuses that merge.

**G9. The files the work grows, against the bound of `scripts/file-sizes.mjs`** (executed: `wc -l` at `f61859ae9`). The guide is 800 lines and the limit 1,000, and `apps/desktop/test/file-sizes.test.ts` holds the limit. `apps/desktop/src/daemon/daemon-chain-run.ts` stands at 917, `apps/desktop/src/renderer/renderer.ts` at 898, `apps/desktop/src/daemon/daemon-pull-request.ts` at 805, `apps/desktop/test/chain-pull-request.test.ts` at 836, `apps/desktop/src/daemon/daemon-chain-start.ts` at 603 and `apps/desktop/src/renderer/column.ts` at 477. The work adds a mode to the first, a dispatch to the second and units to the last two, each far under the room left, and the press's cases stand in a new file (*Scope* item 7).

**G10. The policy root has no index** (executed: `ls docs`). `docs/README.md` does not stand, so each `file:` of `## Rule changes` is the document that states the rule, with its `.ko.md` edition, as the frame of #1378 at `2b29dc1ed` wrote its operations (read).

**G11. The suite's stand-in for `gh` refuses a subcommand as a case arranges it** (read). `apps/desktop/test/chain-pull-request.test.ts` has the stand-in answer `list` and `create` with an exit code and an error, and then answer again, so a case can refuse `gh pr edit` once and let the next call through.

**G12. The diff changes what the built app is built from and what the window draws** (read). `Check inputs` in `agentory/config.json` selects `apps/desktop/src/` for `test:app`, and `apps/desktop/src/renderer/`, `apps/desktop/src/shared/` and the screenshot files for `screenshots`. So the built-app files and the screenshot run belong to the phases that change those paths.

**G13. A start of any chain that stopped elsewhere is #927's** (executed: `gh issue view 927`). That issue, in milestone 8, asks the policy to say which heads offer a way to an inspection and whether a stopped chain restarts. This work starts the pull request stage alone, which runs no inspection.

## Scope

In:

1. **The offer, `apps/desktop/src/shared/pull-request-retry.ts`, a new module.** It decides from a work item's values alone, as the window receives them, whether the work item offers its pull request stage again (H2). The daemon judges a press by it, and the window draws by it.
2. **The press's request (H1), and its answer by the daemon's chain start in `apps/desktop/src/daemon/daemon-chain-start.ts`** (`frame/plan.md` *Alternatives considered*). The daemon judges the press at its turn by the offer of item 1, starts the chain on the person's word, and refuses as S4 says.
3. **The run for the pull request stage alone (S5, S6)**, in the chain's run (`apps/desktop/src/daemon/chain-turn.ts`, `apps/desktop/src/daemon/daemon-chain-run.ts`), with the sentence of its rest in `apps/desktop/src/daemon/chain/says.ts`.
4. **The window's control, in two new modules**: `apps/desktop/src/renderer/pull-request-retry.ts` for its drawing, its press and the daemon's answer, and `apps/desktop/src/renderer/view/pull-request-retry.ts` for its words (S1, S2, S4, S9). It is placed and drawn as the row `## Rule changes` adds to `docs/design.md` states.
5. **The comments and docstrings that state what the work changes**, which `git grep -n "reaches the same start\|starts only a chain the work item offers\|at any start"` at `f61859ae9` printed: the comment of `apps/desktop/src/daemon/daemon.ts` that names the press which reaches the chain's start, the comment of `apps/desktop/test/chain-run.ts` that says the way back starts only a chain the work item offers, and the comment of `apps/desktop/src/daemon/daemon-chain-start.ts` that says a chain a failure stopped runs again at any start. With them, the description of a chain's `rested` state in `apps/desktop/src/shared/protocol-chain.ts`, which names the run for the judgment alone, and the comment of the new member `startPullRequestStage` and the module list at the head of `apps/desktop/src/shared/protocol.ts`. `frame/plan.md` leaves each further place by a row.
6. **The yield of the control that opens a pull request**: `apps/desktop/src/shared/pull-request-offer.ts` gives nothing where the offer of item 1 stands (S10). So the window draws no "Open pull request" there, and the daemon refuses that press there too, and `apps/desktop/src/daemon/pull-request-press.ts#pressPlan` gives "work item N offers no pull request" as the refusal where no pull request or a closed one is stored, as S10 states.
7. **The press's cases in the daemon layer, in `apps/desktop/test/daemon-pull-request-retry.test.ts`, a new file**, which the check line of the architecture paragraph names (`## Rule changes`). Done when 2's case stands there.
8. **The screenshot run's scene gains a work item whose pull request stage stopped with no pull request stored**, and its view is added to the run's list (S11, `## Rule changes`).
9. **The operations of `## Rule changes`**, each written by the phase that `frame/plan.md` *Phases* names.

Out:

1. **The refusal itself** (G1): it stands outside the repository, and the work answers its effect.
2. **A start of a chain that stopped at any other stage** (G13): #927 holds it.
3. **The merge button while the stage stopped**: it stands as it does today, beside the new control, and GitHub refuses a merge at a head it does not hold (G8). Whether it should stand there is a follow-up draft (*What the daemon could do beyond the issue*).
4. **The watch's rewrite of a body** (G5): it stays as it is. Where it rewrote the body before a press, the press's run finds no stage owed and rests (S6).
5. **#1373's false refusal of `records`**: another issue of the release, which meets no file of this work (`frame/plan.md` *Overlap with the release*).

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1. A body edit refused once | Given a work item whose routing sends it to a pull request, whose pull request is open, and whose chain stopped where its pull request stage's `gh pr edit` failed at a cleared head. When the person presses "Retry pull request" in its view, then the chain is stored `running`, the daemon answers the press with `done`, and the pull request stage alone runs: it pushes the head, lists the branch's open pull request, edits its body and reads it. The chain rests `rested` at the end of its route with the stage's sentence that the pull request carries the cleared commit. Its stages end with the failed stage and then a finished one, and the stored pull request is pushed at the head. No role session starts. | Done when 2's case in `apps/desktop/test/daemon-pull-request-retry.test.ts`, with the stand-in for `gh` refusing `edit` once (G11); the press in the built app; the run on the real path of `frame/plan.md` *Phases* row 2 |
| S2. A push or a create refused once | Given the same, where the stage failed at its push, whatever pull request the work item stores, or at `gh pr create`, so the work item stores no pull request or a closed one. When the person presses "Retry pull request", then the stage pushes the head, and opens the pull request or edits the open one's body as at its first run, and the chain rests with that stage's sentence. | cases of `apps/desktop/test/daemon-pull-request-retry.test.ts` |
| S3. Where no retry is offered | The work item offers no retry, and the view draws no control, where it is archived, has no branch, the daemon holds no reading of its branch, its inspection at the head is not cleared or is none, its chain is not `stopped`, its newest stage is not a pull request stage or did not fail, or its pull request merged. A chain cut by the daemon's end stays the daemon's own to start again, as it is today. | the cases of the offer of *Scope* item 1 |
| S4. A press refused | The daemon refuses the press with a sentence, starts nothing and writes nothing, where the work item is unknown, archived, being deleted or lost its folder, where the offer does not stand at the press's turn, as for a second press after a first that started the chain, and where the chain's start refuses with its own sentence, as while a session of the work item works or the worktree holds an uncommitted change. The window shows the sentence under the button until the next press. | cases of `apps/desktop/test/daemon-pull-request-retry.test.ts`, and of the window's words |
| S5. The stage alone, where the records moved | Given a press the daemon took, where the records owe another step at the run's first read, as where a commit after the press lapsed the inspection. Then the run starts no stage, no role session and no gate, and the chain rests `rested`, not at the end of its route, with a sentence that says the records owe another step than the pull request stage. The way back to an inspection is then the one the work item offers. | a case of the run's act in the chain's run |
| S6. The stage already carried | Given a press the daemon took, where the pull request already carries the head, as after the watch rewrote its body (G5). Then the run calls no `gh` and rests at the end of its route with the sentence of the open pull request, as the stage does today. | a case of `apps/desktop/test/daemon-pull-request-retry.test.ts` |
| S7. A refusal that holds | Given a press whose stage fails again. Then the chain stops again with the stage's failure, the stored pull request is as it was, and the control stands again. | a case of `apps/desktop/test/daemon-pull-request-retry.test.ts` |
| S8. The daemon ends during the retried stage | The next daemon reads the chain as cut and starts it again from its records, as for any stage the daemon's end cut, and at a cleared head that run is the pull request stage. | the cases of a cut chain, which stand as they are |
| S9. Builds of different ages | A window of this build that presses against a daemon of an earlier build is answered with an `error` whose `unknown` is true (G7), and shows a refusal under the button. A window of an earlier build against this daemon draws no control, and its "Open pull request" press is refused where the retry is offered (S10). | a case of the window's answer to `unknown` |
| S10. One control per act | Where the retry is offered, the view's pull request section draws no "Open pull request", and the daemon refuses that press with its sentence that the work item offers no pull request. Where the pull request is open, the merge button stands as it does today, after the new control. | the cases of the offer of `apps/desktop/src/shared/pull-request-offer.ts`; the press in the built app |
| S11. The screenshots | The screenshot run's scene holds a work item whose pull request stage stopped with no pull request stored, and its view shows the control in place of "Open pull request". | `apps/desktop/test/screenshots.test.ts` and the screenshot run |

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | The window's request `{ type: "startPullRequestStage"; requestId: number; workItemId: number }`, a member of the client messages of `apps/desktop/src/shared/protocol.ts`. The daemon answers it with `{ type: "done"; requestId }` once the chain is stored `running`, before the `inbox` that carries it, and with `{ type: "error"; requestId; message }` at each refusal of S4, with nothing started and nothing written. A daemon of an earlier build answers with the `error` of G7. | phase 2's window control; the daemon of any later build |
| H2 | The offer of `apps/desktop/src/shared/pull-request-retry.ts`, read from a `WorkItem`'s values alone. It offers the retry, naming the cleared commit (`inspection.commit`), where all of these hold: `archivedAt` is null; `branch` is not null; `inspection` is present and its `state` is `cleared`; `chain` is not null and its `state` is `stopped`; the newest member of `chain.stages` has the `kind` `pull-request` and the `state` `failed`; and `pullRequest` is null or its `state` is not `merged`. Otherwise it offers nothing, with a sentence the daemon refuses a press with and the window shows as it is. | phase 1's press; phase 2's control and the yield of *Scope* item 6; phase 3's scene |

## Rule changes

- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: The press is refused with the start's own sentence where the chain cannot start, and where none of those holds.
  to: The press is refused with the start's own sentence where the chain cannot start, and where none of those holds. A chain that stopped where its pull request stage failed, at a head whose inspection is cleared and whose pull request has not merged, offers a press of "Retry pull request" in the work item's view, which starts the daemon's chain for that stage alone: the stage pushes the head again, and opens the pull request or rewrites its body. Where the records owe another step at the run's first read, as where a commit after the press lapsed the inspection, the run starts no stage, and the chain rests with a sentence that says so. That press is refused with the start's own sentence where the chain cannot start, and where the chain no longer stands stopped at that stage.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 체인이 시작할 수 없으면 시작이 내는 문장 그대로, 그 어느 것도 아니면 그렇다는 문장으로 누름을 거절합니다.
  to: 체인이 시작할 수 없으면 시작이 내는 문장 그대로, 그 어느 것도 아니면 그렇다는 문장으로 누름을 거절합니다. PR 단계가 실패한 곳에서 멈춘 체인은, head의 검수가 합격이고 PR이 머지되지 않았으면, 작업 화면에 "Retry pull request" 누름을 내놓습니다. 누르면 데몬이 그 단계만 돌리는 체인을 시작하고, 그 단계는 head를 다시 푸시한 뒤 PR을 열거나 그 본문을 다시 씁니다. 실행이 처음 읽을 때 기록이 다른 단계를 요구하면, 이를테면 누른 뒤의 커밋이 검수를 실효시켰으면, 실행은 어떤 단계도 시작하지 않고 체인은 그렇다고 말하는 문장과 함께 쉽니다. 이 누름도 체인이 시작할 수 없으면 시작이 내는 문장 그대로 거절하고, 체인이 더는 그 단계에서 멈춰 있지 않으면 그렇다는 문장으로 거절합니다.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: check: apps/desktop/test/chain.test.ts apps/desktop/test/chain-start.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/daemon-new-inspection.test.ts apps/desktop/test/chain-start-refusal.test.ts apps/desktop/test/chain-restart.test.ts apps/desktop/test/chain-turn.test.ts
  to: check: apps/desktop/test/chain.test.ts apps/desktop/test/chain-start.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/daemon-new-inspection.test.ts apps/desktop/test/chain-start-refusal.test.ts apps/desktop/test/chain-restart.test.ts apps/desktop/test/chain-turn.test.ts apps/desktop/test/daemon-pull-request-retry.test.ts
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: check: apps/desktop/test/chain.test.ts apps/desktop/test/chain-start.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/daemon-new-inspection.test.ts apps/desktop/test/chain-start-refusal.test.ts apps/desktop/test/chain-restart.test.ts apps/desktop/test/chain-turn.test.ts
  to: check: apps/desktop/test/chain.test.ts apps/desktop/test/chain-start.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/daemon-new-inspection.test.ts apps/desktop/test/chain-start-refusal.test.ts apps/desktop/test/chain-restart.test.ts apps/desktop/test/chain-turn.test.ts apps/desktop/test/daemon-pull-request-retry.test.ts
- change
  file: docs/product.md
  section: The inspection
  from: The view's pull request section offers "Open pull request" where the work item has a branch and no open or merged pull request.
  to: The view's pull request section offers "Open pull request" where the work item has a branch and no open or merged pull request, unless its chain stopped where its pull request stage failed at a cleared head: the section then offers "Retry pull request" in its place, which runs that stage of the chain again ([docs/architecture.md *Code runs the order, the orchestrator judges*](architecture.md#code-runs-the-order-the-orchestrator-judges)).
- change
  file: docs/product.ko.md
  section: 검수
  from: 작업에 브랜치가 있고 열려 있거나 머지된 PR이 없으면, 작업 화면의 PR 자리가 "Open pull request"를 내놓습니다.
  to: 작업에 브랜치가 있고 열려 있거나 머지된 PR이 없으면, 작업 화면의 PR 자리가 "Open pull request"를 내놓습니다. 다만 합격한 head에서 체인이 PR 단계가 실패한 곳에서 멈췄으면, 그 자리는 대신 "Retry pull request"를 내놓고, 이 누름은 체인의 그 단계를 다시 돌립니다([docs/architecture.ko.md *순서는 코드가, 판단은 orchestrator가*](architecture.ko.md#순서는-코드가-판단은-orchestrator가)).
- add
  file: docs/design.md
  section: Components and their states
  to: | The control that retries a stopped pull request stage | In a view's pull request section, under the inspection's place, after the pull request's rows where one is stored, and before the places of the control that opens a pull request and of the merge button. It stands where the work item's chain stopped where its pull request stage failed, the inspection is cleared at the branch's head and the pull request has not merged. It holds one sentence in `--ink` at `--size-second`, wrapped, that says the pull request stage stopped, with the stage's failure, and that a press runs that stage again at the cleared commit, which it names, then the main button "Retry pull request" at the line's end. The control that opens a pull request does not stand with it. The daemon's refusal of a press stands under the button in `--state-failed` until the next press. Once the chain runs, the control is gone. | The main button's. | The main button's. | — | The ring. | While a press is under way, the button reads "Retrying…" and takes no press. |
- add
  file: docs/design.ko.md
  section: 부분과 그 상태
  to: | 멈춘 PR 단계를 다시 돌리는 조작 | 작업 화면의 풀 리퀘스트 구역에서 검수 자리 아래, 저장된 PR이 있으면 그 줄들 다음, 풀 리퀘스트를 여는 조작과 머지 단추의 자리 앞에 섭니다. 작업의 체인이 PR 단계가 실패한 곳에서 멈췄고, 브랜치 head에서 검수가 합격이고, PR이 머지되지 않았을 때 섭니다. `--ink`와 `--size-second`로 줄바꿈되는 한 문장이 PR 단계가 멈췄다고 그 단계의 실패와 함께 말하고, 누르면 합격한 커밋에서 그 단계를 다시 돌린다고 그 커밋을 들어 말합니다. 그 뒤 줄 끝에 주 단추 "Retry pull request"가 섭니다. 풀 리퀘스트를 여는 조작은 이 조작과 함께 서지 않습니다. 데몬이 누름을 거절한 문장은 다음 누름까지 단추 아래 `--state-failed`로 섭니다. 체인이 돌기 시작하면 조작은 사라집니다. | 주 단추와 같습니다. | 주 단추와 같습니다. | — | 고리입니다. | 누름이 진행 중인 동안 단추는 "Retrying…"이라고 쓰고 눌리지 않습니다. |
- change
  file: docs/design.md
  section: Components and their states
  from: In a view's pull request section, under the inspection's place, where the work item has a branch and no open or merged pull request and the daemon has read its head:
  to: In a view's pull request section, under the inspection's place, where the work item has a branch and no open or merged pull request, the daemon has read its head and no control that retries a stopped pull request stage stands:
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: 작업에 브랜치가 있고, 열렸거나 병합된 풀 리퀘스트가 없고, 데몬이 그 머리를 읽었을 때,
  to: 작업에 브랜치가 있고, 열렸거나 병합된 풀 리퀘스트가 없고, 데몬이 그 머리를 읽었고, 멈춘 PR 단계를 다시 돌리는 조작이 서지 않을 때,
- change
  file: docs/design.md
  section: A pull request that changes the window carries its screenshots
  from: the view of a work item cleared with no pull request, which offers "Open pull request", and the view of a work item on a hotfix branch whose base names no hotfix prefix,
  to: the view of a work item cleared with no pull request, which offers "Open pull request", the view of a work item whose pull request stage stopped with no pull request stored, which offers "Retry pull request" in its place, and the view of a work item on a hotfix branch whose base names no hotfix prefix,
- change
  file: docs/design.ko.md
  section: 창을 바꾸는 PR은 스크린샷을 싣습니다
  from: PR 없이 검수에 합격해 "Open pull request"를 내놓는 작업의 화면,
  to: PR 없이 검수에 합격해 "Open pull request"를 내놓는 작업의 화면, 저장된 PR 없이 PR 단계가 멈춰 그 자리에 "Retry pull request"를 내놓는 작업의 화면,
- change
  file: docs/design.md
  section: A pull request that changes the window carries its screenshots
  from: The app opens on a temporary repository with twenty-two invented work items:
  to: The app opens on a temporary repository with twenty-four invented work items:
- change
  file: docs/design.ko.md
  section: 창을 바꾸는 PR은 스크린샷을 싣습니다
  from: 앱은 지어낸 작업 스물두 개가 있는 임시 저장소에서 열립니다.
  to: 앱은 지어낸 작업 스물네 개가 있는 임시 저장소에서 열립니다.
- change
  file: docs/design.md
  section: A pull request that changes the window carries its screenshots
  from: one holds a cleared inspection at its head and no pull request,
  to: one holds a cleared inspection at its head and no pull request, one holds a cleared inspection at its head, no pull request, and a chain that stopped where its pull request stage failed, so its view offers "Retry pull request" where "Open pull request" would stand, one holds one commit and its routing and is stored with a chain that rests on its account's usage limit after its first stage, so its view offers "Start now",
- change
  file: docs/design.ko.md
  section: 창을 바꾸는 PR은 스크린샷을 싣습니다
  from: 하나는 머리에 통과한 검수가 있고 풀 리퀘스트는 없고,
  to: 하나는 머리에 통과한 검수가 있고 풀 리퀘스트는 없고, 하나는 머리에 통과한 검수가 있고 풀 리퀘스트는 없으며 PR 단계가 실패한 곳에서 멈춘 체인으로 저장되어 있어 화면이 "Open pull request" 자리에 "Retry pull request"를 내놓고, 하나는 커밋 하나와 라우팅을 담고 첫 단계 뒤에 계정의 사용 한도에 걸려 쉬는 체인으로 저장되어 있어 화면이 "Start now"를 내놓고,

## Removes

- nothing
  why: The work adds an offer, a request, a mode of the chain's run, a control and a scene's work item, and takes nothing out of the tree. The control that opens a pull request keeps every case it has today, and yields only in the one state the new offer covers (S10).

## What the daemon could do beyond the issue

The daemon sees every work item's chain and every call of the person's `gh` it makes, so it can see more than one stage's stop.

- **Taken here, inside the issue's scope:** the control that opens a pull request yields to the retry (*Scope* item 6). So the view offers one way to send the cleared head, and that way leaves the chain's line and notification in step.
- **A refusal that holds for every work item.** Where the person's login has expired or `gh` is missing, each pull request stage stops on its own, and each stop raises its own notification. The daemon could read that the same refusal stopped several work items and say it once, as a fact of the machine. This is outside the issue, and its draft stands in the follow-ups.
- **The merge button while the stage stopped.** The view offers "Merge" at a cleared head even where the pull request on GitHub does not carry what the stage was to send. GitHub refuses such a merge where the head differs (G8), but not where only the body is stale. Its draft stands in the follow-ups.
- **A retry by the daemon on its own** was weighed and dropped (`frame/plan.md` *Alternatives considered*): a push leaves the machine, and nothing in the repository's policy has the daemon retry a stopped stage without a person's word.

Framed 2026-12-17 by framer, before the build.
