# Design: a chain that stopped reads as it is (#2026, #2074)

The tree as read at `d642704981f874f86134c2efac3c9561833373e9`.

## Scope

A chain's state is told otherwise than it stands in three ways. Work that merged still asks for the person because its chain stopped before the merge (#2074). A running chain is stored as stopped, because a second start was refused over it (#2026). A build stops over the person's own word, because Owlery had not committed that word yet (#2026). What produces each stands in `frame/grounding.md` *Facts*, F1, F4 and F7.

In:

1. **Once a work item's pull request merged, neither a stop of its chain nor a wait of its chain or its request gives its line a state** (S1 to S5, H1), in `apps/desktop/src/shared/line-state.ts`.
2. **The window's places and the daemon's presses read the same H1** (S6 to S8): `apps/desktop/src/renderer/view/usage-hold.ts`, `apps/desktop/src/renderer/view/wait.ts`, `apps/desktop/src/renderer/view/facts.ts`, `apps/desktop/src/daemon/daemon-usage-hold.ts` and `apps/desktop/src/daemon/wait-word.ts`.
3. **A chain that stops on merged work asks nobody for anything in a notification** (S9), in `apps/desktop/src/shared/notices.ts`.
4. **A start refused while the work item's chain runs stores nothing** (S10 to S12). One act stores the refusal of every start. What it stores is decided in `apps/desktop/src/daemon/chain-restart.ts`, which decides that today, and the act stands in `apps/desktop/src/daemon/daemon-chain-start.ts`. `apps/desktop/src/daemon/daemon-prerequisites.ts` and `apps/desktop/src/daemon/daemon-usage-hold.ts` store through it too.
5. **The start that brings a branch up to its base stays outside the repository's queue**, and `docs/architecture.md` says why, as the comment of that start does already (`frame/plan.md` *Alternatives considered*, row 6).
6. **The daemon's chain commits the person's word that waits before the session of a build** (S13 to S16), by the commit `apps/desktop/src/daemon/daemon-word.ts` makes of it where no chain runs. `apps/desktop/src/daemon/daemon-chain-run.ts` gains the call and nothing more, since it stands near the limit of a file's lines (`frame/grounding.md` *Facts*, F10).
7. **A build does not refuse the person's word given while it runs, and the commit of its record carries it** (S17 to S19, H2). Whether a change is the word alone is read in `apps/desktop/src/daemon/decision-record-text.ts`, beside the reading of the words a record owes.

Out, with why:

- **"Continue chain", "New inspection", "First inspection" and "Retry pull request" on merged work.** The issue says that the view offers a start that is refused. The rules of these buttons refuse merged work already, in the window and in the daemon alike (F3). The buttons that do stand there are those of item 2.
- **The two other states of a merge made by hand.** They are #2013's (`frame/plan.md` *Overlap with the release*).
- **A commit of the person's word before every stage.** The next stage's commit carries it, and only a build refused it (`frame/grounding.md` *Alternatives dropped*).

### Cases left out

| The issue's words | Case left out | What the tree gives in it once the work is built | Why it is left out | What handling it would take | Decision |
|---|---|---|---|---|---|
| "A word the person gives while a chain starts is committed, and the chain goes on" | The person gives a word while a build's session works, and that session commits the work item's `decisions.md` in a commit of its own | The build stops with "a commit of the phase changed a record the build does not write", and so does each later start of that phase, until a person takes the change out of the branch. The word itself stands committed | Bytes in a session's commit do not tell the person's word from one the session wrote, and #2037 is the work that tells the two apart. The crafter's prompt names no such file once item 6 committed the word, so the session has no reason to add it | The daemon's own account of what it wrote while the session ran, which is H2 and S15 of #2037's frame | deferred 2026-12-27, #2037: telling the person's bytes from the session's is that issue's work, and its comment of this day holds the case |

## User scenarios & acceptance *(mandatory)*

"The person's word" is a decision turned over, an answer or a step marked taken, which Owlery wrote into the work item's `decisions.md`. "Merged work" is a work item whose stored pull request reads merged.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 a chain that stopped before the merge | Given merged work whose chain stands `stopped`, whoever stopped it. Then its line is `finished` by the row `merged`, it stands under "Finished", and the bell does not count it. | a case of the ordered table of `apps/desktop/test/line-state.test.ts`, red without the change; a case of the layer `app` for the group, the bell and the view's foot |
| S2 a chain that waited at the merge | Given merged work whose chain rests on its request, on the usage limit or on the work its build is built after, or whose request is not ready or waits on another work item's question alone. Then its line is `finished` by the row `merged`. | cases of the same table, one for each wait `apps/desktop/src/shared/protocol-chain.ts` names |
| S3 what it left for the person still counts | Given merged work that is parked with an open question, or that holds an open question of its own in a request that is ready. Then its line waits for the person by that question, since the time the question was first read, and never since the chain's stop. Each step left for the person, but a kept finding, counts on the merged line as on any other, "1 step for you", until the person marks it taken. | cases of the same table; cases of `apps/desktop/test/view-line.test.ts`; the case of the layer `app` of S1 |
| S4 what still works | Given merged work whose chain runs, whose pane waits or whose pane works. Then that row gives the line. Once it ends, the line is `finished` by `merged`. | cases of the same table |
| S5 work that did not merge | A stopped or waiting chain of a work item whose pull request is open or closed, or that has none, keeps its row. | the cases of the same table that stand |
| S6 the view says the stop and offers nothing that is refused | Given merged work whose chain stopped. Then the view's foot says the chain's sentence, and the view shows no button that starts, stops or continues a chain. Given merged work whose chain rests on a wait. Then neither the place of the usage limit nor the place of the wait is drawn, and the foot says nothing of a wait. | cases of `apps/desktop/test/view-usage-hold.test.ts` and `apps/desktop/test/view-wait.test.ts`; the case of the layer `app` of S1 |
| S7 a press that arrives on merged work | Given a window that still draws the place, as where the merge was read as the person pressed. When "Start now", "Start" of "Start without…" or "Stop" reaches the daemon. Then it is refused with a sentence that says the pull request merged, nothing is written or committed, and the stored chain stays. | cases of the layers `logic` and `daemon` for each of the three presses |
| S8 an earlier build on one side | A window reads H1 from the pull request and the chain, which an earlier daemon sends too, so it draws neither place for merged work against one. The line keeps the state an earlier daemon sent. An earlier window that still draws a place gets the refusal of S7. | a case of the window's reading with no `state` on the work item; S7 |
| S9 the notifications | Given a chain newly stored `stopped` on merged work. Then no "Needs you" is given. Where the chain ran when the merge was read, one "Finished" is given for the merge and the stop together, whichever of the two the lists carry first. Where the chain had stopped or waited and the line now reads merged, the merge itself gives the one "Finished". A later stop gives nothing. A muted work item gives none, and the daemon tells the same with no window connected. | cases of `apps/desktop/test/notices.test.ts`: both orders of the lists, one list that carries both, and a stop long after the merge |
| S10 a start refused over a running chain | Given a chain that rests at the end of its route, and the start that brings its branch up to the base. When the start of a changed route or of a step taken comes beside it. Then one run stands, the chain is stored `running`, and no list says that it stopped. | a case of the layer `daemon` that calls both starts, red without the change |
| S11 every start that stores its refusal | S10 holds for each start whose refusal is stored, as `frame/grounding.md` *Facts*, F5 lists them, and also where the refusal has another reason and the chain began to run meanwhile. | a case of the one act that stores, and S10's; a case or a read of the source that no refusal is stored by another way |
| S12 a refusal with no run | A start refused while no chain of the work item runs is stored with the state and the sentence `apps/desktop/src/daemon/chain-restart.ts` gives it, unchanged. | the cases of `apps/desktop/test/chain-restart.test.ts` that stand |
| S13 a word during a start | Given a chain whose start still reads git and whose next step is a build. When the person turns a decision over, answers a question or marks a step taken. Then the word is committed alone, under the subject such a word's commit carries, before the build's session starts, and the chain builds, finishes the phase and goes on. | a case of the layer `daemon` for each of the three words, the start held at one of its reads, red without the change |
| S14 a word between two stages, or kept from before | S13 holds for a word given between two stages where a build comes next, and for one that a daemon that ended had not committed. | a case of the layer `daemon` for each |
| S15 what the commit carries | The commit of S13 carries what the commit of a word carries: the routing the answer changed and the row of the framer's question. The crafter's prompt names none of them as a file no commit holds. | the case of the answer, on a work item whose frame asked it |
| S16 a commit git or a hook refuses | Given a commit of S13 that fails. Then the chain goes on and builds, the line marks the word as not committed with git's reason, and the build's commit of its record carries it. Where that commit is refused too, the stage ends as any stage whose record's commit is refused. | a case of the layer `daemon` with a hook that refuses the word's subject alone |
| S17 a word during the build | Given a build whose session works, or has ended with its record not yet committed. When the person gives a word. Then the phase finishes and the commit of its record holds the word. | a case of the layer `daemon` for a reversal and for a step taken, red without the change; an answer in the commit of a build's record is held by S16's case |
| S18 a change that is no word | Given a build and a `decisions.md` that no commit holds, which differs from the head's in anything beside the person's word, such as a decision or a question a session wrote. Then the build is refused with the sentence it has, before its session and after it, but for the commit of S13, which takes the file whole as the commit of a word does. | the cases of `apps/desktop/test/build-stages.test.ts` and `apps/desktop/test/chain-failed-questions.test.ts` that stand, and one that holds a word and a session's decision after the session |
| S19 a build that asks and leaves no record | Given a build that asks a question and leaves no phase record, and a word given while its session worked. Then the commit of the questions holds the word too, and the order owes the ruling next. | a case of the layer `daemon` |

## User flow

The work changes no flow a user follows. A line stands in another group once the work merged, two places are not drawn there, and a press that stopped a chain no longer stops it, so no drawing is owed.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | **What merged work still waits for.** One reading in `apps/desktop/src/shared/work-item-reads.ts`, from the stored pull request and the chain alone: where the pull request reads merged and the chain does not run, the chain's stop and each wait of the chain or of its request ask for nothing. It takes the work item as the lists carry it and as the daemon's store holds it. | the line's rule, the view's two places and its foot, the notifications, and the daemon's judgment of the three presses of S7 |
| H2 | **What a build accepts in `decisions.md`.** A text of the worktree that differs from the head's only in decisions that now read `reversed`, questions that now read `answered` and steps that now read `taken`, with the lines each of these writes, is accepted before a build's session and after it. The frame's `questions.md` is accepted beside such a text where it is the head's with the rows of the answers the text holds and nothing else but their days. Every other record a build does not write is refused as it stands when the build reads the worktree. | #2037's work, which puts a session's change back before this reading, so what is left is the person's |

## What the daemon could do beyond the issue

- **Say on a merged line what did not run**, as "Merged with no inspection", where the person merged by hand after a stop. The daemon holds the verdict of the head and the merged commit already. It costs the words and their cases.
- **Say in the view which commit will carry a word given while a stage runs**, in place of silence until the stage ends. It costs one sentence and its cases.
- **End a chain's wait in the store when the merge is read**, so nothing reads the hold again for merged work. It costs a write at each merge, and nobody sees a difference once H1 stands.

## Rule changes

| Rule | Document |
|---|---|
| Once a work item's pull request merged, its line waits for nothing its chain or its request waited for: a question of its own still holds the line, and a stopped chain no longer does | `docs/product.md`, *Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call*, and `docs/product.ko.md`, *바탕: 작업함, Owl Chain, 검수 시트, 그리고 불러 쓰는 터미널*, in the rule that opens "A work item's line takes one state by one rule" |
| The place of the usage limit and the place of a chain's wait are not drawn once the pull request merged | `docs/design.md`, *Components and their states*, and `docs/design.ko.md`, *부분과 그 상태*, the rows "The hold on the usage limit" and "The wait of a chain" |
| A start refused while the work item's chain runs changes nothing the lists say of it, and the start that brings a branch up to its base keeps out of the repository's order because a step there can take minutes | `docs/architecture.md`, *Overall layout*, and `docs/architecture.ko.md`, *전체 구성*, in the rule that opens "A chain's start takes the worktree's turn" |
| The daemon's chain commits a person's word that waits before the session of a build, and goes on where that commit fails | `docs/architecture.md`, *Records are committed to the repository*, and `docs/architecture.ko.md`, *기록은 저장소에 커밋합니다*, in the rule that opens "The daemon commits a person's word" |
| A build whose worktree holds a person's word that no commit holds commits it with its record, and is refused over any other change of a record it does not write | `docs/architecture.md`, *Code runs the order, the orchestrator judges*, and `docs/architecture.ko.md`, *순서는 코드가, 판단은 orchestrator가*, in the rule that opens "Where the work item's routing names a crafter" |

## Statements of a rewritten fact

### R1 what a stop or a wait of the chain gives the line and the view

*Scope* items 1 to 3 change it.

```
git grep -nE "chain stopped(;|,| before its| at)|a stopped chain|sentence of a chain that stopped|chains that stopped|its chain waits|only other work items' questions|rests on its account's usage limit \(|체인이 멈췄을 때|멈춘 체인의 문장" -- docs/product.md docs/product.ko.md docs/design.md docs/design.ko.md apps/desktop/src/shared apps/desktop/src/renderer apps/desktop/test/line-state.test.ts apps/desktop/test/notices.test.ts
git grep -nE "The hold on the usage limit|The wait of a chain|사용 한도의 붙잡기|체인의 기다림|usageHoldPlace|waitPlace" -- docs/design.md docs/design.ko.md apps/desktop/src apps/desktop/test
```

| Statement | The build |
|---|---|
| `docs/product.md`, *Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call*, "A work item's line takes one state by one rule" | rewritten |
| `docs/product.ko.md`, *바탕: 작업함, Owl Chain, 검수 시트, 그리고 불러 쓰는 터미널*, "작업의 줄은 규칙 하나로 상태 하나를 얻고" | rewritten |
| `docs/product.md` and `docs/product.ko.md`, the same sections, "A work item whose branch took another work item's unmerged commits", and its Korean edition | stands: it gives the order of two rows, and a merge ends that wait there already |
| `docs/design.md`, *Components and their states*, and `docs/design.ko.md`, *부분과 그 상태*, the rows "The hold on the usage limit" and "The wait of a chain" | rewritten |
| `docs/design.md`, *Components and their states*, and `docs/design.ko.md`, *부분과 그 상태*, the row "A line of the inbox" | stands: it gives the order of the second row's texts, and the line's row picks among them |
| `docs/design.ko.md`, *부분과 그 상태*, the row of the inspection's place | rewritten, with its English twin: the chain's sentence stands nowhere at the foot once the pull request merged while the chain rests on one of the two waits |
| `apps/desktop/src/shared/line-state.ts`, the rows 3, 4, 7, 10, 11 and 13 of the rule, "`since` is, for rows 1, 2 and 4", and "where its chain stopped: the earliest of the times" | rewritten |
| `apps/desktop/src/shared/line-state.ts`, "A work item whose chain stopped before its batch names a request", and `apps/desktop/src/shared/batch.ts`, "The request's work items that are not archived" | stands: they say which request a work item is in |
| `apps/desktop/src/shared/notices.ts`, "The notifications for the chains that stopped since the lists" | rewritten |
| `apps/desktop/src/renderer/view/usage-hold.ts`, "The place at a view's foot while the work item's chain rests"; `apps/desktop/src/renderer/view/wait.ts`, the comment of the place; `apps/desktop/src/renderer/view/facts.ts`, the comment of the chain's sentence at the foot | rewritten |
| `apps/desktop/src/shared/protocol.ts`, "Starts a work item's chain that rests on its account's usage limit" | rewritten |
| `apps/desktop/src/renderer/index.html`, the two comments on the hold and the one on the second row's text; `apps/desktop/src/renderer/view/line.ts`, "rests on its account's usage limit" and "goes before the words of a stopped chain"; `apps/desktop/src/renderer/wait.ts`, "Takes the daemon's answer to a press of" | stands: each says what is drawn for a row or a place that is given |
| `apps/desktop/src/shared/new-inspection.ts`, each sentence on a chain that stopped | stands: that rule refuses merged work before it reads the stop |
| `apps/desktop/src/shared/protocol-chain.ts`, "The words that open the sentence of a build that waits"; `apps/desktop/src/daemon/daemon-chain-stage.ts` and `apps/desktop/src/daemon/daemon-parts.ts`, "The hold on the usage limit" | stands: they say what holds a chain, and not what is drawn |
| `apps/desktop/src/renderer/usage-hold.ts` and the imports and calls of the two places in `apps/desktop/src/renderer/view/`, `apps/desktop/test/view-usage-hold.test.ts` and `apps/desktop/test/view-wait.test.ts` | stands: they call the readings, whose names stay |
| `apps/desktop/test/line-state.test.ts`, "parked with a question, over a stopped chain", "a stopped chain, over a waiting pane" and "holds its order where two sources give a state at once" | stands: none of them has a pull request that merged |

### R2 when a person's word is committed while the chain runs

*Scope* item 6 changes it.

```
git grep -nE "next stage's commit|commits no person's word|chain is not running|chain runs, between two|체인이 돌고 있지 않을 때" -- docs apps/desktop/src apps/desktop/test
```

| Statement | The build |
|---|---|
| `docs/architecture.md`, *Records are committed to the repository*, "The daemon commits a person's word" | rewritten |
| `docs/architecture.ko.md`, *기록은 저장소에 커밋합니다*, "데몬은 사람의 말, 곧 결정을 뒤집은 말" | rewritten |
| `apps/desktop/src/daemon/daemon-word.ts`, "A word of the person's that waits too is left to", "top of its next turn (`commitName`), and its next stage's commit carries" and "A running chain is at work in the worktree between two stages too" | rewritten |
| `apps/desktop/src/daemon/word-commit.ts`, "and its next stage's commit carries the record" | rewritten |
| `apps/desktop/src/shared/protocol.ts`, "Reverses a decision made for a work item in place of asking" | rewritten |
| `apps/desktop/test/chain-branch-name.test.ts`, "is committed without a word of the person's that waits beside it" | stands: the next stage there is a round |
| `apps/desktop/test/chain-start.test.ts`, "commits no person's word by itself while the chain runs, between two stages too" and "writes the row of a framer's answer the record owes" | stands: the next stage there is no build |
| `apps/desktop/test/chain-role-signing.test.ts`, "are told in one heavy decision of the first such stage's own commit" | stands: it is of no word of the person's |

### R3 what a refused start stores

*Scope* item 4 changes it.

```
git grep -nE "is stored as .chain-restart|stores the chain as|chain as .chain-restart|chain-restart.ts#restartStopped" -- docs apps/desktop/src
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/daemon-chain-start.ts`, each comment that cites `chain-restart.ts#restartStopped` | rewritten |
| `apps/desktop/src/daemon/daemon-prerequisites.ts`, "stores the chain as"; `apps/desktop/src/daemon/daemon-usage-hold.ts`, "is refused is stored as" and "gives it where nothing holds it any" | rewritten |
| `apps/desktop/src/daemon/request-hold.ts`, "`stopped` (`chain-restart.ts#restartStopped`)" | stands: it says what a refusal is stored as where it is stored |
| `apps/desktop/src/shared/protocol-chain.ts`, the comments of `state` and of `waits`, and `apps/desktop/src/shared/protocol.ts`, "Answers the batch of a request at once" | stands, for the same reason |

### R4 which changes of a record refuse a build

*Scope* item 7 changes it.

```
git grep -nE "record the build does not write|records other stages write|다른 단계가 쓰는 기록" -- docs apps/desktop/src
```

| Statement | The build |
|---|---|
| `docs/architecture.md`, *Code runs the order, the orchestrator judges*, "Where the work item's routing names a crafter" | rewritten |
| `docs/architecture.ko.md`, *순서는 코드가, 판단은 orchestrator가*, "작업의 라우팅이 crafter를 밝히면" | rewritten |
| `apps/desktop/src/daemon/build-stages.ts`, "Why the worktree's changes no commit holds touch a record the build does not write" | rewritten |
| `apps/desktop/src/daemon/build-stages.ts`, "where a commit of the phase changed a record the build does not write", and `apps/desktop/src/daemon/chain/record-names.ts`, "that commit where it changed a record the build does not write" | stands: a commit of the phase is judged as it was |

## Removes

- nothing
  why: the refusals of a start go through one act, and each start that stores one stays. No case of the suite is removed, moved or narrowed, and the work adds no gate, check or mark.

Framed 2026-12-27 by framer, before the build.
