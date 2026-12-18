# Review round 2: 1797542330-an-answer-in-the-batch-leaves-its-row-open

```iadd
target: aceac2a3d, fixes 0564abaa1..aceac2a3d
```

This is a verifying round. It read round 1's record first. Then it read issue #1034 (no comments), `routing.md`, the fix pass `66d33bf9a..ad68ab95f` with the code it calls, and the orchestrator's correction of the frame in `aceac2a3d`. After that it read the frame (correction row first), `frame/questions.md`, `gaps.md`, `changelog.md` and `trail/phases/phase-1.md`. The base moved after the branch was cut, so the round read the change against the merge base `90c6132ee`.

What this round carried and did not establish again:

- The build's mutation and `seen red` claims in round 1's three close blocks and in `trail/phases/phase-1.md`. The round read them as claims and did not run them again.
- Round 1's coordinates, which it opened at the target.

Round 1's executed evidence was run again: P1, P2 and P4, and the three searches of finding 2.

## Findings

### 1. A person's word now waits behind every act queued in the worktree's turn, including a push from the Changes tab, and the documents say it waits only for a commit

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-word.ts:321`, `apps/desktop/src/daemon/daemon-hand-git.ts:123-127`, `apps/desktop/src/shared/protocol.ts:129`, `docs/architecture.md:392`, `docs/architecture.ko.md:392`, `agentory/threads/1797542330-an-answer-in-the-batch-leaves-its-row-open/frame/plan.md:60`, `agentory/threads/1797542330-an-answer-in-the-batch-leaves-its-row-open/frame/design.md:78`
evidence: read `apps/desktop/src/daemon/daemon-word.ts:297-327`, `apps/desktop/src/daemon/daemon-word.ts:460-477`, `apps/desktop/src/daemon/daemon-word.ts:630-640`, `apps/desktop/src/daemon/daemon-hand-git.ts:123-127`, `apps/desktop/src/daemon/daemon-hand-git.ts:164-181`, `apps/desktop/src/daemon/daemon-wiring-changes.ts:15-17`, `apps/desktop/src/daemon/daemon-wiring-word.ts:45-48`, `apps/desktop/src/daemon/worktree-stands.ts:80`, `apps/desktop/src/renderer/question-screen.ts:80-86`; executed `git grep -n -F "commit the daemon has under way" -- .`, `git grep -n -F "진행 중인 커밋" -- .`
regression: round-1#3
recurs: round-1#3
```

Why it matters: the unit is `WordSubject.personWrote` in `daemon-word.ts`. Round 1's fix (`deaf964aa`) changed it so that the write runs as `this.inWorktree(worktree, write)` (line 321). `inWorktree` queues on `wordCommits` (line 630-631). The Changes tab queues on the same map: `daemon-wiring-changes.ts:17` passes `turns: root.wordCommits` to `HandGitSubject`, and `daemon-wiring-word.ts:48` passes the same map to `WordSubject`. So a word now waits for every act queued in that worktree before it, not only for a commit that stages the record. These acts include:

- the index acts of the Changes tab;
- a commit the person makes in the Changes tab;
- a push from the Changes tab (`daemon-hand-git.ts:123-127`, `pushWorkItem` with its own `COMMIT_LIMIT_MS` of five minutes);
- each earlier word's commit, which `tryWord` queues behind its write (line 477).

A push stages no record, so waiting behind it protects no row. Its only effect is that the person waits. The waits also add up. A word sent behind a push and an earlier word's commit waits for both, each up to its own five-minute limit. Under the old code it waited for neither. The window shows nothing during the wait: "Send answers" stays off until `done` comes (`question-screen.ts:80-86`, and the row of the question screen in `docs/design.md`, "while its answers are on their way").

The frame's correction row and its corrected `chosen` row (`frame/plan.md:18`) say "the person's word written only once a commit the daemon has under way in the worktree has ended". The fix took the worktree's whole turn, and that turn also orders the Changes tab's acts. The extra wait comes from reusing that turn where only an order among the commits that stage the record was needed.

The issue asks that the commit carrying an answer carry its row, and it sets no bound on when `done` answers. So the cost stands with the issue. The documents state a smaller cost than the code has:

- The comment on `reverseDecision` (`protocol.ts:129`) says that `done` "waits for that commit".
- `docs/architecture.md:392` says that a word is written "only once a commit the daemon has under way in the worktree has ended". Its Korean edition says the same.
- Round 1's close of finding 3, and the spawn prompt of this round, bound the wait by "the commit's five-minute bound".
- `frame/plan.md` *Operational impact* (line 60) names no wait, and `agentic pr-body` copies it into the pull request body.
- `frame/design.md` *User flow* (line 78) says the work changes no flow a person follows and that only a file changes.

The owner who merges, and whoever next writes the window's handling of `done`, would act on a bound and a flow that the code does not have.

The fix below states the cost where each of these places states it. The other fix moves the write onto an order that only the commits staging the record take, apart from the Changes tab's acts, and it removes the wait behind a push. The orchestrator chooses between them. `git grep -n -F "commit the daemon has under way" -- .` printed these places:

- `protocol.ts:129` and `docs/architecture.md:392`;
- the frame's `to:` line at `frame/design.md:98`;
- the `chosen` row (`frame/plan.md:18`) and the correction row (`frame/plan.md:67`) of `frame/plan.md`;
- round 1's record.

`git grep -n -F "진행 중인 커밋" -- .` printed `docs/architecture.ko.md:392` and `frame/design.md:115`. `changelog.md:7` states the same fact as "a commit the daemon already has under way", which neither search matches, and the round found it by reading. The searches are a sample, since a sentence in other words escapes them. The snippet covers each place above except round 1's record and the correction row. The new correction row it asks for is the statement that stands after them.

```text
apps/desktop/src/shared/protocol.ts:129, the sentence "Each word of the person's, this one, an answer and
a step marked taken, is written once a commit the daemon has under way in the worktree has ended, so
`done` waits for that commit, which then stages no answer without its row of `frame/questions.md`." becomes:
Each word of the person's, this one, an answer and a step marked taken, is written in the worktree's turn,
after every act queued there before it: a commit the daemon makes, an earlier word's commit, and an index
act, a commit or a push the person pressed in the Changes tab. So `done` waits for each of them, each under
its own limit (`worktree-stands.ts#COMMIT_LIMIT_MS`), and a commit under way stages no answer without its row
of `frame/questions.md`.

docs/architecture.md:392, the sentence "A person's word is written only once a commit the daemon has under
way in the worktree has ended, so neither of the daemon's commits takes in an answer written after it wrote
the rows." becomes:
A person's word is written only in the worktree's turn, after every act queued there before it, a commit or
a push the person pressed in the Changes tab among them, so neither of the daemon's commits takes in an
answer written after it wrote the rows, and the window's answer to the word waits for each of those acts,
each under its own five minutes.

docs/architecture.ko.md:392, the sentence "사람의 말은 그 워크트리에서 데몬이 진행 중인 커밋이 끝난 뒤에야
적으므로, 데몬의 두 커밋 모두 행을 적은 뒤에 적힌 답을 함께 싣지 않습니다." becomes:
사람의 말은 그 워크트리의 차례에서, 그보다 먼저 줄 선 일이 모두 끝난 뒤에야 적습니다. Changes 탭에서 사람이
누른 커밋과 푸시도 그 일에 듭니다. 그래서 데몬의 두 커밋 모두 행을 적은 뒤에 적힌 답을 함께 싣지 않고, 그
말에 대한 창의 답은 그 일들을 하나하나, 저마다 5분 안에서 기다립니다.

changelog.md:7, the sentence "A person's word is written once a commit the daemon already has under way in
the worktree has ended, so that commit cannot take the answer in without its row." gains after it:
A word, a reversal or a step marked taken that the person sends while a commit or a push of the work item
runs is answered once that has ended, each word in a commit of its own.

By a correction row of frame/plan.md *Judgments of the run*, which also rewrites the frame's `to:` lines
(frame/design.md:98 and :115) to the two sentences above:
- frame/plan.md *Operational impact* gains: A person's word answers the window only once every act queued
  before it in the worktree's turn has ended: a commit under way, an earlier word's commit, and a commit or
  a push of the Changes tab, each under its own five minutes. Words sent while a commit runs are each
  committed on their own, where one commit took them before.
- frame/design.md *User flow* reads: The person answers the batch on the same screen with the same choices.
  The window's answer to the person's word comes once every act queued before it in the worktree's turn has
  ended, so it can wait for a commit or a push under way there.
```

```iadd
verdict: fixed 0f7d6d1f9
answer: The orchestrator's way, the order of its own: `WordSubject` keeps a second map, `recordCommits`, the order of the commits that stage the work item's record. `personWrote` writes the word in that order alone (bc5a73e50), behind the worktree's earlier words, and no longer in the worktree's turn. `inWorktree` takes a third argument, `stagesRecord`: with it, the act takes that order inside the worktree's turn, so git still runs one act of the worktree at a time. A try of `tryWord` passes it (bc5a73e50), and so does `ChainStageSubject.turnOf`, so every stage's commit takes it. The Changes tab's index acts, commit, push and save, the chain's start, the commit of a renamed branch's routing, the route's commit, the declaration of a directory and the line comments' commit take the turn without it, so no word waits for them. The chain's merge of the base runs through `turnOf` and takes the order too: bc5a73e50 moved it out, and 0f7d6d1f9 put it back, because no case can hold a word written during that merge without a run of the prerequisite hold, and the texts now name that the merge takes the order. The texts state that cost in `protocol.ts` (the comment on `reverseDecision`), `docs/architecture.md`, `docs/architecture.ko.md`, `changelog.md:7`, the docstrings of `personWrote`, `tryWord` and `inWorktree` and the comment on `turnOf` (bc5a73e50, 0f7d6d1f9, 6ae778c39). The fix replaces the mechanism `personWrote` waited by, and the replaced line, the write queued on `wordCommits`, handled every act queued there. Kept: a word's commit, held by the case of `daemon-word-questions.test.ts` that opens "writes an answer of the batch only once a commit under way in the worktree that stages the record has ended" and by the case of `daemon-word.test.ts` that opens "makes the commits of one worktree one after another". Kept: a stage's commit, held by the new case of `chain-start.test.ts` that opens "writes a person's word sent while a stage's commit is under way only once that commit has ended", which `agentic red --from aceac2a3d` over `daemon-word.ts` and `daemon-chain-stage.ts` ran green before the change and green at 6ae778c39, and which the mutant of `turnOf` turns red. Kept with no case of its own: the chain's merge of the base, which goes through `turnOf`, the path that case holds. Dropped: the acts of the Changes tab, which are the finding's defect. Dropped: the chain's start, which writes no file. Dropped: the routing commits of a rename, of the route and of a declaration, which stage `routing.md` alone, and the line comments' commit, which stages its batch file alone, so none of them stages the record. The new case of `daemon-word-questions.test.ts` that opens "answers the batch while a push of the Changes tab is under way" holds a push of the Changes tab in its `pre-push` hook and asserts `done` comes while the push is held. It was seen red with `agentic red --from 037041cef` over `daemon-word.ts`, `daemon-chain-stage.ts` and `daemon-chain-run.ts`, failing at line 356 on the wait for `done`, and green at 645350dc1. Mutation runs of `agentic mutate`, with `daemon-word-questions.test.ts`, `daemon-word.test.ts` and `chain-start.test.ts`, gave 5 mutants, 5 red, none survived: the write in the worktree's turn (red on the push case), the write in no order (red on the three cases above), a try without the order, `inWorktree` taking no order for `stagesRecord`, and `turnOf` without `true` (red on the stage case at its line 414, the `done` guard). The finding carries `recurs: round-1#3`, so the paths into and out of `personWrote` are each held by a case. Entered from `reverseDecision`, `markStepTaken`, `answerQuestions` and `answerBatch`: the cases of `daemon-word.test.ts` and `daemon-word-questions.test.ts` that open "commits a reversal where no session", "commits a step the person marked taken", "ends the park at an `answerQuestions`" and "writes the answers of every work item of a ready request". Written at once with no commit of the record under way: the same cases. Written after an earlier word of the worktree: "takes the words of one worktree in the order they came". Written after a word's commit under way, after a stage's commit under way, and not after a push of the Changes tab: the three cases above. Refused before the write, for no branch or a worktree off its branch or mid-operation, with the next word not held back: "refuses a reversal and an answer for a work item with no branch yet" and "refuses an `answerBatch` that leaves an open question of the batch out". A word written at the close: "waits at its close for a word whose worktree is still being read". The finding's two searches, run again at 6ae778c39: `git grep -n -F "commit the daemon has under way" -- .` prints `protocol.ts:129`, which is the new sentence that narrows the wait to a commit that stages the record; `frame/design.md:98` and `frame/plan.md:18` and `:67`, the frame's lines, which the orchestrator's correction row rewrites; and the records of rounds 1 and 2, which stand as written. `git grep -n -F "진행 중인 커밋" -- .` prints `frame/design.md:115`, the record of round 2, and `docs/architecture.ko.md:392` at its last sentence alone, which states the daemon's close and no other fact. `frame/plan.md` *Operational impact* and `frame/design.md` *User flow* are the orchestrator's to correct. The narrow set, the 128 files of the layers `logic`, `process`, `daemon` and `pty` that `node apps/desktop/scripts/tests-reading.mjs` lists for the fix's paths, passed, 1330 cases. The two changed files passed again under `OWLERY_TEST_SLOW=1`. `OWLERY_BACKGROUND=1 pnpm run test:app` failed five cases of `test/file-edit.test.ts` alone, on a wait for the window to hide, and the file run again passed its 18 cases: failing in one run of two. The added stage case runs one chain more in `chain-start.test.ts`, which a run reported past the daemon layer's budget of 60 s at 70.9 s with 8 files at once and 46.0 s in another run. The case needs the running daemon, since it holds a stage's commit of the chain and a word sent to the daemon.
location: `apps/desktop/src/daemon/daemon-chain-stage.ts`, `apps/desktop/test/daemon-word-questions.test.ts`, `apps/desktop/test/chain-start.test.ts`, `agentory/threads/1797542330-an-answer-in-the-batch-leaves-its-row-open/changelog.md`
```

### 2. `tryWord`'s `again` and the comment beside its call describe a try under way at a word's write, which the new order rules out

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-word.ts:317-318`, `apps/desktop/src/daemon/daemon-word.ts:452-462`
evidence: read `apps/desktop/src/daemon/daemon-word.ts:297-327`, `apps/desktop/src/daemon/daemon-word.ts:452-477`, `apps/desktop/src/daemon/daemon-word.ts:630-640`; executed `git grep -n "tryWord(" -- apps/desktop/src`
regression: round-1#3
recurs: round-1#3
```

Why it matters: the unit is `WordSubject.personWrote` and the `tryWord` it calls. The frame's corrected `chosen` row orders the word after a commit under way. The fix (`deaf964aa`) put the write inside `inWorktree`, which queues on `wordCommits` (line 631). A try's `attempt` queues on the same map (line 477) and clears `wordRunning` in its `finally` before its promise settles. So while a write runs, no try of that worktree is under way. `wordRunning.has(id)` is then always false, and `again` (line 462) makes no difference at its one caller (line 318; `git grep -n "tryWord("` prints that call and the pass's `tryWord(held)` at line 609).

The code still says otherwise. The comment at line 317 says "A word written while a try is under way has a turn of its own after it". The docstring at lines 452-459 says that a try under way takes the place of another "unless `again`, which a word just written gives, so its own turn comes after the try that did not see it". Both describe the order before the fix. The next agent to edit this queue reads them as the reason a word reaches its commit. Such an agent could take the turn back out of `personWrote` and trust `again` to cover the case it no longer covers. The fix pass owed the removal of what stood on the old order in the same commit (`skills/core/SKILL.md` *The rule a mechanism is kept against*).

```ts
// apps/desktop/src/daemon/daemon-word.ts, in personWrote's `write`:
      this.readRecord(held);
      this.flushTimes();
      // The word is written in the worktree's turn, so no try of the worktree is under way, and a try queued after this turn reads it.
      this.tryWord(held);

// apps/desktop/src/daemon/daemon-word.ts, tryWord:
  /**
   * Has the work item's owed words committed in the worktree's turn, after
   * every commit asked for there before (`commitOwed`). A try that is queued
   * or under way takes the place of another. A word is written in the same
   * turn (`personWrote`), so a try under way ended before its write, and a try
   * queued after its write reads it.
   */
  private tryWord({ item }: Held): void {
    const { id, worktree } = item;
    if (this.wordQueued.has(id) || this.wordRunning.has(id)) return;
```

```iadd
verdict: fixed bc5a73e50
answer: `again` is gone from `tryWord`, and its one caller in `personWrote` calls `tryWord(held)`. Under the new order, a try runs its `attempt`, where `wordRunning` is set and cleared, wholly inside the order of the commits that stage the record, and the write holds that order too. So while a write runs, `wordRunning.has(id)` is false, and `again` changes nothing. The comment beside the call now says that the word is written in that order, so no try is under way and a try that runs after the write reads it. `tryWord`'s docstring now says that a try queued or under way takes the place of another, and that a try queued during the write runs after it. The case that held `again` at the base was the case of `daemon-word.test.ts` that opens "makes the commits of one worktree one after another", in the form before ad68ab95f, where the first try's turn committed two words. Round 1 rewrote that case to the new order, so no case at HEAD holds `again`, and none goes. The finding carries `recurs: round-1#3`, so each path of `tryWord` is held by a case. A try already queued or under way returns: under the new order a write's call meets this only where a try of the pass is queued behind an act of the worktree's turn that takes no order, such as a push of the Changes tab, and no case of the tree holds that path. The pass did not write one: the guard is the base's, this pass did not change it, and the pass's own check (`passWords`, line 625) reads the same two sets before it queues a try. `gaps.md` `## Not done` names it (769b272cd). A try queued and run: "commits a reversal where no session of the work item is working". A try whose turn comes after the close: "ends at its close a commit under way whose `pre-commit` hook never ends". A try whose commit fails and logs: "answers `done` and keeps the record written where the commit fails". The mutants of the order (finding 1's close) cover the turn the try takes. `git grep -n "tryWord(" -- apps/desktop/src`, run again at 6ae778c39, prints the call in `personWrote` (line 323), the definition (476) and the pass's call (626), none with a second argument. `daemon-word.test.ts` passed in the narrow set.
```

### 3. The documents, the changelog and the closing memo say that a pane's chain command can commit a batch answer without its row, but that command records no stage while a question is open

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1797542330-an-answer-in-the-batch-leaves-its-row-open/changelog.md:7`, `agentory/threads/1797542330-an-answer-in-the-batch-leaves-its-row-open/gaps.md:11`, `docs/architecture.md:392`, `docs/architecture.ko.md:392`, `agentory/threads/1797542330-an-answer-in-the-batch-leaves-its-row-open/frame/design.md:98`, `agentory/threads/1797542330-an-answer-in-the-batch-leaves-its-row-open/frame/design.md:115`
evidence: read `apps/desktop/src/daemon/chain-command-stages.ts:107-122`, `apps/desktop/src/daemon/chain-command-stages.ts:142-147`, `apps/desktop/src/daemon/chain-command-stages.ts:405-416`, `apps/desktop/src/daemon/chain-command-comments.ts:28-39`, `apps/desktop/src/daemon/chain/skeletons.ts:66-79`, `apps/desktop/src/daemon/chain/step.ts:450-451`, `apps/desktop/src/daemon/chain/standing.ts:251`, `apps/desktop/src/daemon/chain/standing.ts:347`, `apps/desktop/src/daemon/daemon-chain-start.ts:534-560`, `apps/desktop/src/daemon/chain-start-refusal.ts:144-145`, `apps/desktop/src/shared/protocol.ts:133`; executed `git grep -n -F "pane's chain command" -- docs apps/desktop/src`, `git grep -n -F "칸의 체인 명령이 만드는 단계의 커밋" -- docs`
regression: round-1#2
```

Why it matters: the fix pass (`15459806c`, with round 1's close of finding 3) added a sentence to the docs, the changelog and `gaps.md` `## Not done`. The sentence says that a stage's commit of a pane's chain command runs outside the daemon's order, "so an answer the person gives while it runs can reach HEAD there without its row". The command does run outside that order, but the window it names does not open.

- Before any subcommand writes a record, it reads the step the records owe and refuses where it is another. This holds for `round`, `fix-pass`, `gate`, `inspect`, `route` (`chain-command-stages.ts:142-147`, `owes`) and `comments` (`chain-command-comments.ts:36`).
- It reads that step from the record of decisions in the worktree: `standingHere` calls `standingOf(..., "worktree")` at line 109, which reads the worktree's file at `standing.ts:251`.
- Any question that stands `open` there makes the step `parked` (`standing.ts:347`, `step.ts:451`). `skeletons.ts:69` passes `parked` through under either skeleton.

So while a framer's question of the batch is open in the worktree, every subcommand that commits a stage refuses before it writes. The person can answer only a question that is open there, because the batch refuses "an answer to a question that is no open question of the batch of a work item of the request" (`apps/desktop/src/shared/protocol.ts:133`). The answer therefore cannot be written while such a commit runs, unless the question opened after the subcommand read its step. Only a frame stage writes a framer's question of the batch. The daemon runs that stage, and its chain does not start while a session of the work item works (`daemon-chain-start.ts:538`, `works`, which `chain-start-refusal.ts:145` refuses on). A record a session or a person edits by hand is "any other commit", which the same paragraph already names.

These sentences are acted on. `gaps.md:11` asks the orchestrator "whether it is filed as an issue", and the issue would ask for "an order across two processes" to close a window the chain's park already keeps shut. The changelog tells the person that an answer given while a pane's command runs can reach the branch without its row. A framer who reads the rule in `docs/architecture.md` takes it as a known gap to frame. The same reasoning answers this round's spawn prompt: the window is neither a finding of this work nor a follow-up.

This rests on reading. No probe ran a pane's subcommand against an open question, so a path that writes an open framer question in the worktree while a pane works, which this reading did not find, would reopen it. The two searches printed `docs/architecture.md:392` and `docs/architecture.ko.md:392` among their lines. With the frame's `to:` lines, `changelog.md:7` and `gaps.md:11`, those are the places the snippet covers. The searches are a sample: a sentence that states the window in other words escapes them.

```text
docs/architecture.md:392, the sentence "A stage's commit of a pane's chain command writes the rows the same
way, but it runs in that command's own process, outside the daemon's order, so an answer the person gives
while it runs can reach HEAD there without its row." becomes:
A stage's commit of a pane's chain command writes the rows the same way. It runs in that command's own
process, outside the daemon's order, but the command records no stage while the work item's record in the
worktree holds an open question, so no answer of the batch is written while that commit runs.

docs/architecture.ko.md:392, the sentence "칸의 체인 명령이 만드는 단계의 커밋도 같은 방식으로 행을 적지만, 그
명령의 프로세스에서 데몬의 순서 밖으로 돌기 때문에, 그 커밋이 도는 동안 사람이 한 답은 행 없이 그 커밋에 실려
HEAD에 갈 수 있습니다." becomes:
칸의 체인 명령이 만드는 단계의 커밋도 같은 방식으로 행을 적습니다. 그 커밋은 그 명령의 프로세스에서 데몬의
순서 밖으로 돌지만, 그 명령은 워크트리의 기록에 열린 질문이 있는 동안 어떤 단계도 기록하지 않으므로, 그
커밋이 도는 동안에는 묶음의 답이 적히지 않습니다.

changelog.md:7, the sentence "A stage's commit of a pane's chain command runs outside that order, and an
answer given while it runs can still reach the branch there without its row." becomes:
A stage's commit of a pane's chain command runs outside that order and needs none: the command records no
stage while the work item holds an open question, so no answer of the batch is given while it runs.

gaps.md:11, the paragraph under `## Not done` that opens "The fix pass of round 1 left one instance of
finding 3's class open" is taken out: no instance stands open, for the reason the docs' sentence above gives.

frame/design.md:98 and :115, the `to:` lines, take the two docs sentences above through a correction row of
frame/plan.md *Judgments of the run*, whose statement "a stage's commit of a pane's chain command runs outside
that order, which the documents now name" then also names the park that keeps the window shut.
```

```iadd
verdict: fixed 645350dc1
answer: The sentences that named the window are taken out. In `docs/architecture.md` and `docs/architecture.ko.md` the sentence now ends at "A stage's commit of a pane's chain command writes the rows the same way." and "칸의 체인 명령이 만드는 단계의 커밋도 같은 방식으로 행을 적습니다.", which *Scope* item 3 holds. The clause on the daemon's order and an answer without its row is gone. The sentence of `changelog.md:7` that opened "A stage's commit of a pane's chain command runs outside that order" is gone, and so is the paragraph of `gaps.md` `## Not done` that opened "The fix pass of round 1 left one instance of finding 3's class open". The pass took the orchestrator's word, removing them, over the record's text that adds the park as the reason, so no sentence of the tree states what the chain command reads before it records a stage. The finding's searches, run again at 6ae778c39: `git grep -n -F "pane's chain command" -- docs apps/desktop/src` prints `docs/architecture.md:392`, whose sentence now holds only the kept clause, and the lines of other rules it printed before, at `docs/architecture.md:334` and `:441`, `docs/design.md:488` and seven files of `apps/desktop/src/daemon`. None of those names this window. `git grep -n -F "칸의 체인 명령이 만드는 단계의 커밋" -- docs` prints `docs/architecture.ko.md:392`, the kept clause. The frame's `to:` lines (`frame/design.md:98` and `:115`) still hold the removed clause, and the orchestrator's correction row rewrites them.
```

## Confirmations

```iadd
confirms: round-1#1
```
What holds: a retry finds the rows an earlier try wrote. `framerAnswersWritten` (`apps/desktop/src/daemon/frame-answers.ts:82-140`) first writes each owed answer onto the text HEAD holds. It then looks for the line that write gives, ignoring its day, among the worktree's lines that HEAD lacks, and takes each such line once. `writeFrameAnswers` passes HEAD's text in the branch that reads the worktree's text (line 177). It carries the file where at least one owed answer has its row (line 182). Probes P1 and P2, run again at the target, give the correct results this time (`## Probes`). The close's list of what the replaced lines handled names six kinds of input, and the round read each of the six against its named case in `apps/desktop/test/frame-answers.test.ts`. The round read the mutation run of seven mutants, all red, as a claim. A mutation score shows the unit is tested, not that it is safe.

```iadd
confirms: round-1#2
```
What holds: the docs and the changelog no longer say that every commit carrying an answer carries its row, and the correction row in `aceac2a3d` rewrote the frame's `to:` lines and its `chosen` row. The finding's three searches, run again at the target, each print `trail/rounds/round-1.md` alone. `frame/design.md:98` and `:115` now match `docs/architecture.md:392` and `docs/architecture.ko.md:392` word for word. Finding 3 above is a regression of a sentence this fix added.

```iadd
confirms: round-1#3
```
What holds: no commit Owlery's daemon makes can take in an answer written after it wrote the rows. Every daemon stage commit takes the worktree's turn (`daemon-chain-stage.ts:152-154`, `turnOf`; each `record*` call in `daemon-chain-run.ts` passes `this.turnOf(...)`; `comment-stages.ts:139` and `gate-failure-stages.ts:253` wrap their `commitRecords` in `inTurn`). The commit of a word takes the same turn (`daemon-word.ts:477`), and the write of a word now does too (line 321). The case opening "writes an answer of the batch only once a commit under way in the worktree has ended" opens the window in a word's commit. Its `heldGit` holds the commit at its `git add`, after the commit wrote its rows. The close's `seen red` was read as a claim. The instance the close left open, a pane's chain command, does not open (finding 3). Findings 1 and 2 stand in the unit this fix changed.

What matched: the change does what the issue asks. The round read the write through `writeFrameAnswers` and both commits that call it, with the case of `apps/desktop/test/daemon-word-questions.test.ts` that reads both files at the daemon's commit. The new wait stands with the issue, which sets no bound on when `done` answers. It also stands with `docs/design.md`, whose question screen keeps "Send answers" off "while its answers are on their way". The bound the documents give it does not stand (finding 1).

What matched: what worked before still works, apart from the order of words that round 1's fix changed on purpose. `daemon-word.test.ts` rewrote two cases to that order, and the round read both against the code. The first still holds its subject: a word written, `done`, no commit, the branch unmoved and the log line. The second holds the new order, with one commit for each word. The daemon's close (`apps/desktop/src/daemon/daemon.ts:385-394`) still waits for the person's words and then for every commit. A word queued behind a commit that the close ends is written once that commit is ended. The close then waits for its git as well, and the next daemon finds the word in the tree.

What matched: the seams of the fix diff are the write's entry into the turn (`daemon-word.ts:321`) and HEAD's text passed to `framerAnswersWritten` (`frame-answers.ts:177`). The build's claims cover both, and the round read them as claims. For the first, the `agentic red` run against `b494624da` removes the turn, which is the seam itself, and runs `test/daemon-word-questions.test.ts`, which drives the daemon on both sides. For the second, the mutant "the fifth argument left out" is red on `test/frame-answers.test.ts`. The round ran no break of its own.

What matched: no changed case drives the daemon on a span it assumes. The two waits of 300 ms each assert that something does not happen within a time, and each carries the comment `docs/testing.md` asks for. Every later read waits on a state through `c.message` or `c.until` (`skills/code-review/when-a-case-acts.md`).

`node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.2` named no file, and so did the same run against the merge base. `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.2` printed no line, and so did the same run against the merge base, so no case stands to be judged. The fix diff names no path of a machine and no other product.

On the screenshot run: the fix changed `apps/desktop/src/shared/protocol.ts`, under `apps/desktop/src/shared/`, which the `screenshots` entry of `Check inputs` selects. Phase 1 had changed the same file. `trail/phases/phase-1.md` claimed "no path of the phase is one the `screenshots` entry of `Check inputs` selects". That claim is false, since `protocol.ts` is such a path. Every line the work changes in that file is a comment inside the `ClientMessage` type, which the build erases. The file compiled at `90c6132ee` and at the target gives the same 54 bytes (`## Probes`), so the window draws nothing new. No screenshot run is owed by what the run checks. `CLAUDE.md` reads the rule by path, so whether to take the run anyway is the orchestrator's call, and this round names no finding for it.

## Nits

| What differs | Location |
|---|---|
| G8 concludes that no screenshot run is owed because the entry selects no path under `apps/desktop/src/daemon/` other than `chain/says.ts`. It does not name `apps/desktop/src/shared/protocol.ts`, which *Scope* item 5 edits and the entry selects. The conclusion holds, since the edits are comments inside a type and compile to the same bytes. | `agentory/threads/1797542330-an-answer-in-the-batch-leaves-its-row-open/frame/design.md:32` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the repository-wide lint and the typecheck at the target. The round ran none of them (contract rule 2), and the fix pass's runs are its claims. The suite is `unverified`. | the broad gate | the orchestrator |
| The built-app run at the target. The fix diff changes `apps/desktop/src/`, which the `test:app` entry of `Check inputs` selects, and the round ran no built-app file. | `apps/desktop/src/daemon/daemon-word.ts`, `apps/desktop/src/daemon/frame-answers.ts` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_frame_answers.test.ts` in `apps/desktop`, round 1's P1, P2 and P4 written again from its `## Probes` row on a temporary repository; the file was deleted after the run | `Tests  3 passed (3)`. P1: `{"first":true,"second":true,"statuses":["answered 2026-12-18 by the person: **No**","open"],"lines":[]}`. P2: `{"first":true,"second":true,"statuses":["answered 2026-12-18 by the person: **No**"],"lines":[]}`. P4: `{"after":false,"statuses":["open"],"lines":[]}`, the commit no code of Owlery's made, which the docs now name |
| `apps/desktop/node_modules/.bin/esbuild --loader=ts --format=esm < <scratch>/protocol-<v>.ts`, where `<scratch>` is the round's scratch directory and `<v>` is the file as `git show` gives it at `90c6132ee` and at `aceac2a3d`, then `cmp` of the two outputs | Each exit 0, each output 54 bytes, `cmp` exit 0 |
| `git grep -n -F "whichever commit carries the answer" -- .`, `git grep -n -F "어느 커밋이 답을 싣든" -- .`, `git grep -n -F "Every commit that carries an answer carries its row" -- .` | Each prints `trail/rounds/round-1.md` alone |
| `git grep -n -F "commit the daemon has under way" -- .`, `git grep -n -F "진행 중인 커밋" -- .` | The places finding 1 lists |
| `git grep -n "tryWord(" -- apps/desktop/src` | `daemon-word.ts:318` (`tryWord(held, true)`), `:460` (the definition), `:609` (the pass's `tryWord(held)`) |
| `git grep -n -F "pane's chain command" -- docs apps/desktop/src`, `git grep -n -F "칸의 체인 명령이 만드는 단계의 커밋" -- docs` | Among their lines, `docs/architecture.md:392` and `docs/architecture.ko.md:392`, the two finding 3 covers |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.2`, and the same against `90c6132ee` | No file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.2`, and the same against `90c6132ee` | No line, exit 0 |
