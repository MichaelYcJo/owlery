# Design: a chain asks where a person can answer (#1978, #1982)

The tree as read at `c81c330f179f13a181eb3ef2b2f0c7459efea620`.

The files #1940 adds or changes were read on its branch on 2026-12-25, where its work stood under its last inspection. The build takes them from the base once that work is on it.

## Scope

"A question of the batch" is a `question:` block of `decisions.md` that holds `asked: batch`. "The kept commit" is the file #1940 keeps of a stage's commit until it stands.

In:

1. **#1982. The stop over a record that the branch's head holds in a text that does not read says to commit the mended record** (M1). The stop over such a text in the worktree alone keeps its sentence (M2). Both stand in `apps/desktop/src/daemon/cut-commit.ts`.
2. **#1978. The daemon's chain reads a work item as handed over from an issue only where it also stands in a request.** A work item in no request is then asked no question of the batch and no model: its route stands as judged, and its frame's rows for a person stay in `frame/questions.md` with their defaults (N1 to N4). The writers are those of `apps/desktop/src/daemon/stages-before-build.ts`: the commit of a judgment of the route, the commit of a judgment an earlier run left, the commit of what a judgment at the head owes, which #1959 already holds to this, and the frame's commit.
3. **#1978. A work item in no request whose record holds an open question of the batch takes a request of its own** (N5 to N7). This answers each record that holds such a question whoever wrote it: a picked branch that carries one, the chain command of a pane, and an earlier build. The decision stands in `apps/desktop/src/daemon/request-hold.ts`, which already decides who takes a request of its own.
4. **#1978. The question screen heads each request by when its last question was asked** (N8): "Asked 12 min ago", and "Asked" where the daemon sent no time. Today the head reads "Handed over", which is untrue of a request the daemon gave a work item by itself, and item 3 gives more of them. The words stand in `apps/desktop/src/renderer/view/questions.ts`, which words the head today.
5. The rules of `## Rule changes`, in both editions, `user-flow.md` for the flow of `## User flow`, and the shot of the question screen.

Out:

- **The chain command of a pane.** Its `route` writes the questions of the batch as today, and item 3 makes them answerable.
- **A question of the batch asked of a work item in no request by the daemon's chain.** `frame/plan.md` *Alternatives considered* says why the chain goes on by the judgment where it writes the question itself.
- **Two heads, one for a hand-over and one for a request the daemon gave.** The window is sent nothing that tells the two apart, and the time the head shows is the time of the last question in both (`frame/grounding.md` F9), so one head is true of both.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| M1 the head's text does not read | Given a kept commit, and a commit of the person's that holds that stage's record in a text its reader refuses, when the chain starts, then it stops with the reader's words and "Mend that record, commit it, and start the chain again", nothing is written and the kept commit stays. Once a commit holds a text that reads, the next start goes on. | a case of `apps/desktop/test/cut-commit.test.ts`, which holds the stop over a record that does not read today |
| M2 the worktree's text does not read | Given a kept commit that was refused, and that record in the worktree, with no commit, in a text its reader refuses, then the chain stops with the reader's words and "Mend that record, and start the chain again". Once the file reads, the next start commits it. | the same file |
| N1 a judgment with no request | Given a work item in no request whose head holds `issue.md`, a routing that leaves the route to the orchestrator and names no framer, and no batch, when the daemon's chain records the judgment of its route, then the commit holds no question of the batch and no `recommends:` line, the judgment's prompt listed no model, and the chain goes on as after a judgment that asked nothing. | `apps/desktop/test/chain-no-request.test.ts` (H1) |
| N2 a judgment left | Given the same work item with a judgment an earlier run wrote into `routing.md` and did not commit, then the chain commits it as it stands and writes no question. | the same file |
| N3 a frame with no request | Given a work item in no request whose head holds `issue.md` and whose routing names a framer, when the frame is committed, then `decisions.md` gains no question of the batch and no `batch: none`, and the chain goes on to the step after the frame. | the same file |
| N4 a judgment at the head | Given a judgment another commit took to the head, of a work item in no request, then no question is written, as #1959 holds it. | `apps/desktop/test/chain-branch-name.test.ts`, the case of #1959 round 1 finding 1, unchanged |
| N5 a record that holds the question | Given a work item in no request, not archived, whose `decisions.md` holds an open question of the batch, when the daemon reads its record, then the work item takes a request of its own, and the first lists that carry the question carry the request. The question screen lists that request, the work item's view offers "Answer the questions", and the daemon takes the request's answers as a hand-over's: it writes and commits them, an answer to the route question rewrites the routing, and a chain that rested `parked` starts again. | `apps/desktop/test/chain-no-request.test.ts`, with the question carried by the branch, with one the chain command's `route` wrote, and at a daemon's start over a stored work item |
| N6 the request is given once | Given two reads of that record, or a read while the work item's chain runs, then the work item holds one request, and no other work item is in it. An archived work item takes none. | `apps/desktop/test/request-hold.test.ts` and the file of N5 |
| N7 a work item in a request | Given a work item made from an issue, then each writer of *Scope* item 2 asks as today. | the cases that hold it today, in `apps/desktop/test/stages-before-build.test.ts`, `apps/desktop/test/chain-orchestrator.test.ts` and `apps/desktop/test/frame-batch.test.ts`, unchanged |
| N8 the head of a request | Given a ready request, a hand-over's or one the daemon gave, then its card on the question screen is headed "Asked 12 min ago" by the time of its last question, and "Asked" where the daemon sent no time. No head reads "Handed over". | `apps/desktop/test/view-questions.test.ts` and `apps/desktop/test/question-screen.test.ts`, which hold the head today, and the shot of the view `questions` |

## User flow

The work changes one flow. The user is a person whose work item stands in no request, as one made on a picked branch, and whose record holds an open question of the batch. Today the work item's view says "Waiting for your answers" and offers no way to answer. After the work the view offers "Answer the questions", the question screen lists the work item's request under a head that says when it was asked, and the answer starts the chain where it rests on the question. The work owes `user-flow.md`.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | **The name of the new test file:** `apps/desktop/test/chain-no-request.test.ts`. | the `check:` lines of `## Rule changes`, and phase 2 |

## Rule changes

- add
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  to: **The daemon's chain writes a question of the batch only for a work item that stands in a request, and an unarchived work item in no request whose record holds an open one takes a request of its own.** A question of the batch is answered through its request alone. So for a work item in no request, such as one made on a picked branch with no issue named, the chain writes none: its route stands as the orchestrator judged it, and the rows its frame wrote for a person stay in `frame/questions.md` with their defaults. A record can hold such a question all the same, as a picked branch can carry one. The daemon then gives the work item a request of its own when it reads the record, so the question screen lists it, and the answer starts a chain that rests on the question.
    check: apps/desktop/test/chain-no-request.test.ts apps/desktop/test/request-hold.test.ts apps/desktop/test/stages-before-build.test.ts
- add
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  to: **데몬의 체인은 요청에 속한 작업에만 묶음의 질문을 쓰고, 보관하지 않은 작업이 요청에 속하지 않았는데 기록에 열린 묶음 질문이 있으면 그 작업에 자기만의 요청을 줍니다.** 묶음의 질문은 요청을 통해서만 답할 수 있습니다. 그래서 이슈를 고르지 않고 이미 있는 브랜치로 만든 작업처럼 요청에 속하지 않은 작업에는 체인이 묶음의 질문을 쓰지 않습니다. 경로는 orchestrator가 판단한 대로 서고, 프레임이 사람에게 남긴 행은 기본값과 함께 `frame/questions.md`에 남습니다. 그래도 고른 브랜치가 그런 질문을 싣고 오는 때처럼 기록에 그런 질문이 있을 수 있습니다. 그러면 데몬은 기록을 읽을 때 그 작업에 자기만의 요청을 주고, 질문 화면이 그 요청을 보여 주며, 답하면 그 질문에서 쉬던 체인이 다시 시작합니다.
    check: apps/desktop/test/chain-no-request.test.ts apps/desktop/test/request-hold.test.ts apps/desktop/test/stages-before-build.test.ts
- change
  file: docs/design.md
  section: Components and their states
  from: headed in the caption by when it was handed over, as "Handed over 12 min ago"
  to: headed in the caption by when its last question was asked, as "Asked 12 min ago"
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: 카드 머리에는 맡긴 때가 캡션으로 "Handed over 12 min ago"처럼 적힙니다.
  to: 카드 머리에는 마지막 질문을 물은 때가 캡션으로 "Asked 12 min ago"처럼 적힙니다.

## Statements of a rewritten fact

### R1 What the stop over a record that does not read tells the person to do

*Scope* item 1 changes the fact for the text the branch's head holds.

```
git grep -n -F "Mend that record" -- docs apps README.md
```

The search printed no line at the commit this file names, since #1940 adds the file. On #1940's branch, read on 2026-12-25, it printed the two statements below, which one sentence of the code words.

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/cut-commit.ts` "Mend that record, and start the chain again", where the record's reader refuses a line | rewritten, for the text the head holds |
| `apps/desktop/src/daemon/cut-commit.ts` "Mend that record, and start the chain again", where the plan's phases do not read | rewritten, for the text the head holds |

### R2 What the daemon's chain reads as a work item handed over from an issue

*Scope* item 2 changes the fact: the head's `issue.md` alone no longer says so.

```
git grep -n -E "handed over from an issue|made from an issue whose routing|in no request|stands in a request|이슈에서 넘겨받은|요청에 속하" -- docs apps/desktop/src apps/desktop/role-bundle README.md
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/stages-before-build.ts` "was handed over from an issue, and the record of decisions the head holds" | rewritten |
| `apps/desktop/src/daemon/stages-before-build.ts` "item was handed over from an issue whose routing names no framer: where the" | rewritten |
| `apps/desktop/src/daemon/stages-before-build.ts` "The questions of the batch a judgment of the route owes, from the judged routing's text" | rewritten |
| `apps/desktop/src/daemon/stages-before-build.ts` "The questions of the batch that ask a judged route, from the judged routing's text" | rewritten |
| `apps/desktop/src/daemon/stages-before-build.ts` "(`routeBatch`), where the work item stands in a request, as `requested`" | stands, since it states this rule for the judgment at the head |
| `apps/desktop/src/daemon/stages-before-build.ts` "directory's `issue.md`, the work item was handed over from an issue, and" | rewritten |
| `apps/desktop/src/daemon/chain-command-stages.ts` "batch in the same commit where the work item was handed over from an issue," | rewritten, since a pane's command reads the head's `issue.md` alone and the daemon's chain the request too |
| `apps/desktop/src/daemon/daemon-chain-start.ts` "or null where it was handed over in no request" | rewritten, since a work item can stand in a request no hand-over made |
| `apps/desktop/role-bundle/agents/orchestrator.md` "it does for a work item handed over from an issue whose batch is still to" | stands, since the prompt says whether it lists the stages |
| `apps/desktop/role-bundle/README.md` "with a model for a stage after the batch where the work item was handed over from an issue" | stands, since it names the hand-over and not how the daemon tells one |
| `docs/aicd.md` *How Owlery runs AICD* "The batch at the outset is asked on the app's question screen, for a work item handed over from an issue" | stands, for the reason of the row before |
| `docs/aicd.md` *The record blocks* "which the orchestrator's judgment writes for a work item handed over from an issue" | stands, for the same reason |
| `docs/aicd.md` *Where a workflow is stored, and how one is shared* "Where the orchestrator judges the route of a work item handed over from an issue" | stands, for the same reason |
| `docs/aicd.ko.md` *기록의 블록* "이슈에서 넘겨받은 작업의 묶음이 쓰이기 전에" | stands, for the same reason |
| `docs/aicd.ko.md` *워크플로를 두는 곳과 나누는 법*, the line the search printed | stands, for the same reason |
| `docs/architecture.md` *Code runs the order, the orchestrator judges* "chosen by the orchestrator in its judgment of a route left to it, for a work item handed over from an issue" | stands, for the same reason |
| `docs/architecture.ko.md` *순서는 코드가, 판단은 orchestrator가* "이슈에서 넘겨받은 작업은 orchestrator가 맡겨진 경로를 판단하면서" | stands, for the same reason |
| `docs/architecture.md` *Code runs the order, the orchestrator judges* "Where another commit takes a judgment of the route to the branch's head", whose paragraph says "for a work item that stands in a request and was made from an issue" | stands, since it states this rule for the judgment at the head |
| `docs/architecture.ko.md` *순서는 코드가, 판단은 orchestrator가* "경로에 대한 판단이 결정 기록에 빚진 것을 쓰기 전에", whose paragraph says "요청에 속하고 이슈로 만든 작업이며" | stands, for the same reason |
| `docs/design.md` *Components and their states* "which the orchestrator's recommendation writes for a work item handed over from an issue" | stands, since it names the hand-over |
| `docs/design.ko.md` *부분과 그 상태*, the line the search printed | stands, for the same reason |

### R3 What heads a request on the question screen

*Scope* item 4 changes the fact.

```
git grep -n -E 'Handed over [0-9]|"Handed over"|Handed over \$\{|when it was handed over|맡긴 때가' -- docs apps README.md
```

| Statement | The build |
|---|---|
| `apps/desktop/src/renderer/view/questions.ts`, the comment "as in "Handed over 12 min ago", or "Handed over" where the daemon sent no time" | rewritten |
| `apps/desktop/src/renderer/view/questions.ts`, the head's two texts, "Handed over" and the one with the age | rewritten |
| `apps/desktop/test/view-questions.test.ts`, the two cases that expect "Handed over 10 min ago", "Handed over 3 min ago" and "Handed over" | rewritten |
| `apps/desktop/test/question-screen.test.ts`, the wait on a head that starts with "Handed over" | rewritten |
| `docs/design.md` *Components and their states* "headed in the caption by when it was handed over" | rewritten |
| `docs/design.ko.md` *부분과 그 상태* "카드 머리에는 맡긴 때가" | rewritten |
| `apps/desktop/src/daemon/chain/routing.ts` "Handed over ${date} by the person", and the cases of `apps/desktop/test/chain-routing.test.ts`, `apps/desktop/test/daemon-creation-issues.test.ts` and `apps/desktop/test/daemon-releases.test.ts` that quote it | stands, since it is the routing's sentence of a hand-over the person made in the window, and no request's head |

## Removes

- nothing
  why: the work rewrites two sentences and one head in place and adds a rule to writers that stay. It adds no gate, check, hook or CI step, so no mechanism goes in return.

## What the daemon could do beyond the issue

- **Say on the work item's line where a chain is parked and no screen lists its question.** The daemon holds every record and every request, so at each rest `parked` it can check that a surface offers the answer. It would cost one read at the rest and a sentence of the line.
- **Say in a request's card why the daemon gave it.** A card of a request the daemon gave by itself could name the branch that carried the question. It would cost a value the daemon sends with the request and a line of the card.

Framed 2026-12-25 by framer, before the build.
