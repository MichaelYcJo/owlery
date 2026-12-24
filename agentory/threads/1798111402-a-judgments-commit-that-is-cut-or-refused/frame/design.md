# Design: a judgment whose commit is cut or refused stands, with what a person wrote on it

The tree as read at `84223f7218b81c6ed1642d82905d4782f04383a3`.

Words used below. A judgment is **left** where Owlery wrote it into the worktree and no commit holds it, because the daemon ended before the commit or because git or a hook refused the commit. The **routing** is the work item's `routing.md`, and the **record** its `decisions.md`. The **head** is the commit the worktree stands on. The **batch** is the set of questions a work item asks before its build. A **word** is a person's reversal of a decision, answer to a question, or mark on a step.

## Scope

In:

1. **A left judgment of the route is committed at the next start, and is not asked again** (#1941). Before the chain asks the orchestrator, it looks whether the routing in the worktree is exactly the text Owlery writes from the head's routing and one judgment (H1). If it is, the chain commits it as it stands and starts no session.
2. **Any other uncommitted change of the routing is a person's.** It is neither overwritten nor committed, and the chain stops with today's sentence before it asks the orchestrator, so no session is paid for an answer that would be refused (#1941). The look at the routing after the answer stays as today.
3. **What the cut kept out of the record is written with that commit**: the questions of the batch, or the step that asks the person to look at a change that takes no review.
4. **A chain that the daemon's end cut while its work item's questions are open rests `parked`, and not `stopped`.** So the answers start it, as they start every parked chain. Decided in `apps/desktop/src/daemon/chain-restart.ts`.
5. **A failed commit of a judgment takes nothing out of the record** (#1942). The blocks stay with the person's words, and the next run goes on from them, as it does after a cut.
6. **Where the code stands.** The reading of a left judgment of the route is a new subject and gets `apps/desktop/src/daemon/route-left.ts`. It takes texts and gives values, and reads no file, runs no git and writes nothing. The commit stays beside the writer of the judgment, in `apps/desktop/src/daemon/stages-before-build.ts`.
7. **In a pane, the command `owed` names a left judgment in place of a new prompt, and `route` commits it with no answer file** (H3). Over a person's uncommitted change of the routing, `owed` refuses with the sentence of item 2 and hands out no prompt. The row `route` of `apps/desktop/role-bundle/skills/inspection/SKILL.md` *The loop* tells the session both.
8. **Both editions of the architecture document**, by `## Rule changes`, and the statements of `## Statements of a rewritten fact`.

Out, with why:

- **A stage's own record cut before its commit.** It is #1940, another item of the release.
- **A branch's new name that waits in the routing.** It is #1959. `frame/plan.md` *Overlap with the release* says what the two owe each other.
- **What a failed commit of a person's change of the route takes back.** It is #1936, in the item of #1959.
- **Two decisions for one question that a branch already holds.** Nothing says which one the person means, and the person can reverse either.
- **A git that the killed daemon left running its hook when the next daemon starts.** It holds the worktree's index, so the commit of a left judgment is refused, the chain stops with git's reason, and the start after it commits the judgment. A left settlement has the same end today. #1940 adds a wait for such a git, and `frame/plan.md` *Overlap with the release* says how it reaches this commit.
- **A new try of the refused commit by the daemon itself.** The chain stops and a person starts it, as with every refused commit of a stage.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 a cut judgment of the route | Given a daemon that ended after it wrote a judged route and before the commit, when the next daemon starts, then the chain goes on with no hand of a person. The head holds the judgment once, under the subject every judgment of the route has. No session of the orchestrator starts. Its day, commit read, grounds and model lines are those the first daemon wrote | a chain case with a second daemon on the first one's run folder, for a branch that holds a build and for one that holds none |
| S2 a process killed in the commit | Given S1 with the first daemon's process ended by `SIGKILL` while a git hook holds the commit, and that hook ended before the next daemon starts, then S1 holds | a chain case on a real process |
| S3 a refused commit | Given a hook that refuses the commit, then the chain stops with git's reason. Once the hook is gone, a person's start commits the left judgment and starts no session of the orchestrator | a chain case |
| S4 a person's edit | Given an uncommitted routing that differs from H1 in any byte, among them a left judgment that a person then took out or edited past the values H1 reads back from the file, when the chain owes the judgment of the route, then no session of the orchestrator starts, the file stands as the person left it, no commit holds it, and the chain stops with today's sentence. Once the person commits the edit or takes it back, the next start goes on | the module's cases; a chain case that counts the sessions, for an edit alone and for a left judgment with an edited row; the case of `apps/desktop/test/stages-before-build.test.ts` on such an edit, unchanged |
| S5 an edit meanwhile | Given a left judgment that a person edits while its commit waits for the worktree's turn, or an edit made while the orchestrator judges, then nothing is committed or overwritten, and the chain stops as in S4 | a case that holds the turn; for the second, today's case |
| S6 questions left with it | Given a work item made from an issue, with no framer, whose judgment and questions were written and not committed, when the next daemon starts, then the chain rests `parked` and its work item stays in its request. When the person answers, one commit holds the judgment, the questions and the answers, and the chain starts with no press | a daemon case; a probe showed the chain left `stopped` after the answers (`frame/grounding.md` F4) |
| S7 a cut between the two files | Given a daemon that ended after it wrote the routing and before it wrote the record, then the commit of S1 also holds what the record owed: the questions of the batch, after which the chain parks, or the step to look at the change | cases beside the writer, for the questions and for the step |
| S8 a left judgment in a pane | Given a hook that refused the command `route` in a pane, when the session runs `owed`, then it names the left judgment and writes no prompt, and `route` with no file commits that judgment. `route` with a file commits the left judgment too, and says that the file was not used | cases of the chain command, in a file with room for them |
| S14 a person's edit in a pane | Given S4's routing in a pane, when the session runs `owed`, then the command refuses with S4's sentence and writes no prompt | a case of the chain command |
| S9 a judgment read before the build | Given a left judgment made with nothing built, on a branch that holds a build at the next start, then the judgment is committed, and the order then owes the judgment on the built diff where it does today | a case beside the writer |
| S10 a word on a judgment whose commit fails | Given a judgment whose commit waits its turn, when a person marks its step taken or reverses its decision, and a hook then refuses the commit, then the record holds the blocks and the word. The next run commits both, asks nothing again and adds no second block | a chain case for a weighing with the step and one for a settlement with the reversal; a probe showed the word lost (F3) |
| S11 a refused commit with no word | Given any judgment whose commit a hook refused, then its blocks stay in the record, and the next start asks that judgment again only where the round's record or the inspection it judged has changed at the head | the changed cases of `apps/desktop/test/chain-judgments.test.ts` and `apps/desktop/test/chain-judgment-cut.test.ts` |
| S12 a step that could not be written | Given a settlement whose decision was written and whose step was not, then the decision is taken out again before any commit, as today | today's cases |
| S13 an earlier build | Given a routing or a record that an earlier build left uncommitted, then S1 and S11 hold for it, since neither the block of the route nor any block of the record changes its form | a module's case on the text of today's writer |

## User flow

The work changes no flow a user follows: a chain that stopped and waited for a hand goes on, and a word that was lost stays.

## Data & interfaces

No message of the daemon, stored field or line of a record is added. The answer of a pane's command gains the field `left` (H3).

| # | Handover | Read by |
|---|---|---|
| H1 | **When the uncommitted routing is Owlery's.** Its `route` block holds a judgment by `orchestrator`, and the whole text equals, byte for byte, what the writer of a judgment gives from the head's routing and what the block says: the route its `Review` and `Inspection` rows name, the day, the commit read, the grounds, and the `recommends:` and `applies:` lines with the `Models` row they give. Every other text that differs from the head's is a person's. The route, the day, the commit read, the grounds and the models are read back from the uncommitted text itself, so a person's edit of such a value alone, to one the writer could have written, is taken for Owlery's and is committed with the person's value: the block does not name the route, and nothing else says what the judgment held | phase 2, and the item of #1959 |
| H2 | **The names of the new test files:** `apps/desktop/test/route-left.test.ts` for the module, and `apps/desktop/test/chain-route-left.test.ts` for the chain's cases | the `check:` lines of `## Rule changes` |
| H3 | **What the pane's commands print over a left judgment.** `owed` prints one JSON object: `step` `route` and `built` as today, `left`, the route of the left judgment as `route` prints a route, and `says`, a sentence that tells the session to start no subagent and to run `route` with no file. It holds none of `agent`, `model`, `from`, `rules` and `prompt`. Over no left judgment it prints today's fields and no `left`. `route` takes its file as optional. Where a judgment is left it commits it and prints today's fields, with the left judgment's route in `route`, and given a file, `says` opens with a sentence that the file was not used. Where none is left, `route` with no file refuses as today | the session that carries the chain in a pane, by the row `route` of `apps/desktop/role-bundle/skills/inspection/SKILL.md` *The loop* |
| H4 | **The look step written in S7**: a step as today's judgment writes it, by `orchestrator` with the judgment's grounds. The orchestrator's words for how to look stand nowhere after the cut, so the step says to read the branch's change against its base | the person |

## Rule changes

- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: Where the commit of a settlement, a weighing or such a ruling fails, the run takes the decision and the step it wrote out of `decisions.md` and leaves the ones it found.
  to: Where the commit of a judgment fails, its decision and its step stay in `decisions.md` with what the person wrote on them meanwhile, and the next run goes on from them as it does after such an end of the daemon.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 정리, 저울질, 검수자의 질문에 대한 판단의 커밋이 실패하면 그 실행은 자신이 쓴 결정과 단계를 `decisions.md`에서 빼고, 찾은 것은 그대로 둡니다.
  to: 판단의 커밋이 실패하면 그 결정과 단계는 그사이 사람이 남긴 말과 함께 `decisions.md`에 그대로 남고, 다음 실행은 데몬이 그렇게 끝났을 때처럼 거기서 이어 갑니다.
- add
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  to: **Where a judgment of the route was written into `routing.md` and not committed, the chain's next run commits it as it stands and does not ask again.** A daemon that ends before the commit, or a hook that refuses it, leaves the judgment in the worktree. The chain takes the file as its own only where its whole text is what Owlery writes from the `routing.md` of the branch's head and the judgment in its `route` block. Any other uncommitted change of the file is a person's, so the chain neither writes over it nor commits it, and stops with a sentence that names the file before it starts a session for the judgment. The chain reads a judgment's values back from the file itself: its route from the `Review` and `Inspection` rows, since the `route` block does not name it, and the others from the block. So it cannot tell an edit of such a value alone, as of those two rows to another route the orchestrator judges, or of the grounds, from its own text, and commits the file as it stands, with the person's value. The same commit gains the questions of the batch, or the step to look at the change, where the judgment owed one and the end came before it was written. A chain that the daemon's end cut while its work item's questions are open rests `parked`, so the person's answers start it. In a pane, `owed` names such a judgment in place of a new prompt, `route` commits it with no answer file, and over a person's change `owed` refuses.
    check: apps/desktop/test/route-left.test.ts apps/desktop/test/chain-route-left.test.ts apps/desktop/test/stages-before-build.test.ts apps/desktop/test/chain-restart.test.ts apps/desktop/test/role-bundle-texts.test.ts
- add
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  to: **경로에 대한 판단이 `routing.md`에 쓰이고 커밋되지 않았으면, 체인의 다음 실행은 그것을 있는 그대로 커밋하고 다시 묻지 않습니다.** 커밋하기 전에 끝난 데몬이나 커밋을 거절한 훅은 판단을 워크트리에 남깁니다. 체인은 파일의 글 전체가, 브랜치의 head에 있는 `routing.md`와 `route` 블록에 든 판단으로 Owlery가 쓰는 글과 같을 때만 그 파일을 자신이 쓴 것으로 봅니다. 커밋되지 않은 그 밖의 변경은 사람의 것이므로, 체인은 그 위에 쓰지도 그것을 커밋하지도 않고, 판단을 맡길 세션을 시작하기 전에 파일을 이름 대는 문장과 함께 멈춥니다. 체인은 판단의 값을 그 파일에서 도로 읽습니다. `route` 블록은 경로를 적지 않으므로 경로는 `Review`와 `Inspection` 행에서, 나머지 값은 블록에서 읽습니다. 그래서 사람이 남은 판단에서 그런 값만 고쳤으면, 곧 그 두 행을 orchestrator가 고를 수 있는 다른 경로로 고쳤거나 근거를 고쳤으면, 체인은 그것을 자신이 쓴 글과 가리지 못하고 사람이 쓴 값 그대로 커밋합니다. 판단이 묶음의 질문이나 변경을 살펴보라는 단계를 빚졌는데 그것을 쓰기 전에 데몬이 끝났으면, 같은 커밋이 그것도 담습니다. 작업의 질문이 열려 있는 동안 데몬이 끝나 끊긴 체인은 `parked`로 쉬므로, 사람의 답이 그 체인을 시작합니다. 칸에서는 `owed`가 새 프롬프트 대신 이런 판단이 남아 있다고 말하고, `route`가 답 파일 없이 그것을 커밋하며, 사람의 변경 위에서는 `owed`가 거절합니다.
    check: apps/desktop/test/route-left.test.ts apps/desktop/test/chain-route-left.test.ts apps/desktop/test/stages-before-build.test.ts apps/desktop/test/chain-restart.test.ts apps/desktop/test/role-bundle-texts.test.ts

## Statements of a rewritten fact

### R1 what a failed commit of a judgment takes back

*Scope* item 5 changes it.

```
git grep -nE "takesBack\b|failed commit (takes|leaves)|whose commit then failed|commit that fails takes|no failure takes it back|writes alone are taken back|and whether a commit that fails|a decision whose commit failed|taken out of the record|decision out of the record again|where (their|its|that|the) commit fail(s|ed),? (and|so|since)|taken back where the commit fails|is taken back where the judgment|Where the commit of a settlement|검수자의 질문에 대한 판단의 커밋이" -- apps docs scripts
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/daemon-chain-run.ts`, the head comment, "its commit and what a failed commit takes back" | rewritten |
| `apps/desktop/src/daemon/daemon-chain-run.ts`, on Owlery's decision that the rounds do not converge, "that fails takes the decision out of the record again" | rewritten |
| `apps/desktop/src/daemon/daemon-chain-run.ts`, on a ruling, "writes alone are taken back where the commit fails" | rewritten |
| `apps/desktop/src/daemon/daemon-record.ts`, "which a stage wrote and whose commit then failed" | rewritten: only a judgment's step that was not written takes its decision back |
| `apps/desktop/src/daemon/judgment-records.ts`, the head comment and each sentence on the field that says whether a failed commit takes back, for the convergence, Owlery's own decision, the settlement, the weighing, the fold and the ruling | rewritten |
| `apps/desktop/src/daemon/record-judgment.ts`, the head comment, "and no failure takes it back" | rewritten |
| `apps/desktop/src/daemon/record-judgment.ts`, "write this call made is taken back where the judgment says so", and "commit, and a commit that fails takes out of it the decision and the step" | rewritten |
| `apps/desktop/test/chain-judgments.test.ts`, the head comment, "its commit and what a failed commit takes back in" | rewritten |
| `apps/desktop/test/judgment-records.test.ts`, the head comment, "the commit that carries it and what a failed commit takes back", and the titles on what a failed commit takes back | rewritten |
| the cases of `apps/desktop/test/chain-judgments.test.ts` that hold the take-back | removed, by their rows of `## Removes` |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, "Where the commit of a settlement, a weighing or such a ruling fails" | rewritten |
| `docs/architecture.ko.md` *순서는 코드가, 판단은 orchestrator가*, "정리, 저울질, 검수자의 질문에 대한 판단의 커밋이 실패하면" | rewritten |
| `apps/desktop/test/daemon-adoptions.test.ts`, `apps/desktop/test/daemon-route-commit.test.ts` and `apps/desktop/test/view-decisions.test.ts`, one line each | stands: the first two hold commits of other records, and the third holds what the window says of a person's word whose commit failed |

### R2 what the chain does over a routing that differs from the head's

*Scope* items 1, 2 and 7 change it.

```
git grep -nE "holds a change no commit holds, so the orchestrator|worktree's routing differs|an edit no commit holds yet is neither|is refused, with the routing as the person left it" -- apps docs
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/stages-before-build.ts`, "worktree's routing differs from the head's" | rewritten |
| `apps/desktop/src/daemon/stages-before-build.ts`, "The person steps in by an edit of the routing" | stands: it is on a person's edit, which is still refused |
| `apps/desktop/src/daemon/stages-before-build.ts`, the two throws of "holds a change no commit holds, so the orchestrator's judgment is not written over it" | stands: S4 and S5 keep the sentence |
| `apps/desktop/test/stages-before-build.test.ts`, "is refused, with the routing as the person left it", with its two expectations | stands: it holds S4 |

### R3 how a cut chain rests where its start is refused

*Scope* item 4 changes it.

```
git grep -nE "chain stored where a start again is refused|chain stored where its start again is refused|as .chain-restart.ts#restartStopped|chain-restart.ts#restartStopped. gives it|keeps its request: the daemon's end cut it|request through .chainSet. where that start is refused" -- apps docs
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/chain-restart.ts`, the head comment and "The chain stored where its start again is refused: `stopped`" | rewritten |
| `apps/desktop/src/daemon/daemon-chain-start.ts`, on the start of a cut chain, "`chain-restart.ts#restartStopped` gives it, and a later start runs it" | rewritten |
| `apps/desktop/src/daemon/daemon-chain-start.ts`, "keeps its request: the daemon's end cut it", and "request through `chainSet` where that start is refused" | rewritten: a chain that rests `parked` keeps its request |
| `apps/desktop/src/daemon/daemon-chain-start.ts`, on the start after the answers, "is `stopped` as `chain-restart.ts#restartStopped` gives it" | stands: that start is of another kind |
| `apps/desktop/src/daemon/daemon-usage-hold.ts`, "`chain-restart.ts#restartStopped` gives it where nothing holds it any" | stands, for the same reason |
| `apps/desktop/test/chain-restart.test.ts`, "the chain stored where a start again is refused" | stands: it gains a case for `parked` |

### R4 what the pane's `owed` and `route` do at the judgment of the route

*Scope* item 7 changes it.

```
git grep -nE 'route <answer-file>|run `route |and its judgment is owed on the branch|Commits the orchestrator.s judgment of a route left to it|The judgment of the route, a round, a fix pass and an inspection have their prompt|For `route`, `round`, `fix-pass`, `comments` and `inspection`, `owed` prints|takes the file that holds the role.s answer' -- apps docs
```

| Statement | The build |
|---|---|
| `apps/desktop/role-bundle/skills/inspection/SKILL.md` *The loop*, "The person left the work item's route to the orchestrator" | rewritten |
| `apps/desktop/role-bundle/skills/inspection/SKILL.md` *A role is a subagent of the bundle*, "For `route`, `round`, `fix-pass`, `comments` and `inspection`, `owed` prints these values" | rewritten: but where `route` names a left judgment |
| `apps/desktop/src/daemon/chain-command-here.ts`, "route <answer-file>" | rewritten: the file is optional |
| `apps/desktop/src/daemon/chain-command-stages.ts`, "What `owed` prints, and the stage it hands", and "Commits the orchestrator's judgment of a route left to it" | rewritten |
| `apps/desktop/src/daemon/chain-command-stages.ts`, "takes the file that holds the role's answer" | stands: `route` refuses so where no judgment is left |
| `apps/desktop/src/daemon/chain/says.ts` and `apps/desktop/test/inspection-state.test.ts`, "The route was left to the orchestrator, and its judgment is owed" | stands: it says why an inspection does not stand at the head, whatever the worktree holds |
| `apps/desktop/test/chain-command-comments.test.ts` and `apps/desktop/test/chain-command-stages.test.ts`, "takes the file that holds the role's answer" | stands: they hold it for other commands |
| `apps/desktop/test/role-bundle-texts.test.ts`, the three expectations on the row `route` and on what `owed` prints | rewritten where the text they quote is |

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| the field that says a failed commit takes the judgment's writes back | `apps/desktop/src/daemon/judgment-records.ts#JudgmentRecord.takesBack` | no judgment takes them back; the next run finds them (S11) |
| the take-back on a failed commit | `apps/desktop/src/daemon/record-judgment.ts#recordJudgment`, its act on the commit's failure alone | S10 and S11. The take-back of a decision whose step was not written stays (S12) |
| the expectations of that field | `apps/desktop/test/judgment-records.test.ts` | the chain's cases of S10 and S11 |
| the expectation that a settlement, and a ruling on an inspector's question, is taken out and asked again after a failed commit | `apps/desktop/test/chain-judgments.test.ts`, the two cases under "a decision whose commit failed" | the same cases, which then hold S11: one decision at the head, and no second session |
| the expectation that a weighing is taken out and weighed again after a failed commit | `apps/desktop/test/chain-judgments.test.ts`, the last part of the case of S7 on a refused answer | S11 |
| the expectation that Owlery's decision that the rounds do not converge is taken out and written again | `apps/desktop/test/chain-judgments.test.ts`, the last part of the case of scenario 13 | S11, with one such decision at the head |
| the expectation that a refused commit takes the filing step back beside a decision that was found | `apps/desktop/test/chain-judgment-cut.test.ts`, the case on S4 and S8 of #1807 | S11: both blocks stay |
| the count of no blocks after a refused commit | `apps/desktop/test/chain-judgment-cut.test.ts`, its helper that makes a cut | the helper reads that the blocks stay |

## What the daemon could do beyond the issue

- **A sentence in the work item's view that a judgment waits for its commit**, as the view says of a person's word. The daemon knows it from the two files, and it costs one read at the lists and a line of the view. Not taken: the chain's own sentence already names git's reason.
- **A new try of a judgment's refused commit by the daemon**, as it makes for a person's word. It costs a wait and a count of tries for the chain. Not taken: a hook that refused once seldom lets the same commit through, and the stop tells the person why.

Framed 2026-12-24 by framer, before the build.
