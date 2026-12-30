# Design: a session writes no ruling in Owlery's name (#2037)

The tree as read at `38ea52bb491903a97256ddd47a773f0c213952be`.

## Scope

A work item's records stand in its worktree, where a crafter's session may write and commit. Owlery commits `decisions.md` whole with each stage's record, reads a reversal, an answer or a mark that no commit holds as the person's word, and decides the step a chain owes from the records the branch's head holds, whoever committed them. So a session's block passes for Owlery's ruling, a session's mark for the person's, and a session's commit of a verdict, a gate's run, a closed finding or a route for Owlery's (`frame/grounding.md` *Facts*, F1 to F3). And a commit Owlery makes for the person takes every change of `routing.md`, and one that carries an answer to a framer's question every change of the frame's `questions.md`, whoever made it (F15). The work has Owlery tell three writers apart by what it knows without the file: its own writes, and when a stage's session ran (`frame/plan.md` *Alternatives considered*, row 1).

In:

1. **What a stage's session did to the records that no role writes at that stage is one new subject**, in a module of its own, `apps/desktop/src/daemon/session-record.ts`, which takes a list of records (H2).
2. **Each stage of the daemon's chain that runs a session puts back what the session changed in those records in the worktree, before Owlery reads or commits anything of the stage, and tells the person** (S1, S6, S8 to S11, S13, H1). It holds for every role, whatever its grant.
3. **Owlery's own writes during the stage stay, a person's press in the window among them, and so does what a person writes by hand while no stage's session runs** (S4, S5).
4. **A change the session made in a commit of its own is put back by Owlery's next commit of the stage** (S2 to S4, S14). The session's commit stays on the branch, which is never rewritten. Where Owlery puts nothing back into the worktree, since it stood on another branch or in a rebase as the session ended, or since a record could not be written, the chain's next start looks at the records first (H4), and no word of the person's, no change of the route, no merge Owlery asks, no press that opens the pull request and no rewrite of its body goes over them before that.
5. **The text that was put back is kept where no session reaches, and the decision says where** (S16, H3), so a word the person wrote by hand during a stage is not lost.
6. **A build is refused over a record its own session's commits changed, and a later start of the phase goes on once the head holds the record as Owlery put it back** (S3, S15).
7. **A stage that the daemon's end cut is held to the same rule by the next daemon**, before the chain's next stage and before each merge Owlery asks of GitHub (S7).
8. **The arm of a failed build that writes its questions beside a session's edit goes**, since no session's edit stands there any more (`## Removes`).
9. **The documents state the rule**, in both editions (`## Rule changes`).
10. **A commit Owlery makes for the person takes `routing.md`, and one that carries an answer to a framer's question the frame's `questions.md`, only with the changes Owlery's own writers made there** (S17 to S19). It holds what items 2 to 7 do not reach: a change by a pane's session, by an agent it started, by a person's hand or by another tool, and one a stage's session left before this work was built. Whether the text of `routing.md` is Owlery's own is a new subject, in a module of its own, `apps/desktop/src/daemon/own-routing.ts`. For `questions.md` it is already asked in `apps/desktop/src/daemon/frame-answers.ts`.

Out, with why:

- **A pane.** The issue is of a role session, which its title and its first *Done when* item name. A pane's session runs with the person's own rights and runs the chain command itself, so nothing the command reads is out of that session's reach. The chain command commits the records as the worktree holds them, and the documents say so (S12). What item 10 holds back is held back in a pane's work item too.
- **Refusing the write at the role's bounds.** `frame/grounding.md` *Alternatives dropped* says why it does not answer the issue alone.
- **A reversal that reads as applied where the pass did not carry it out (#2048).** Its cause is `apps/desktop/src/daemon/build-stages.ts#recordFixPass`, which writes `applied` by Owlery's own hand whatever the pass did. No session's edit is in it (`frame/plan.md` *Overlap with the release*).
- **A ruling or a reversal that the frame does not state (#1797).** It is closed, and nothing of this work reads the frame for it.
- **The records a role writes at the stage**: the frame's files at a frame and at a fix pass, `gaps.md`, `changelog.md`, the shots, and a build's own phase record. A round reads what a role wrote there.

### Cases left out

| The issue's words | Case left out | What the tree gives in it once the work is built | Why it is left out | What handling it would take | Decision |
|---|---|---|---|---|---|
| "What the person writes there by hand, such as a reversal, still counts as theirs" | The person edits a record by hand while a stage's session runs in the work item | The edit is put back with whatever else changed. Its text is kept (H3), and the decision of H1 names what was put back and where the text stands. The word counts once the person makes it again, by a press or by hand after the stage. A press in the window during the stage stays (S4) | Bytes written during the session carry no writer, and reading them as the person's is the fault the issue reports | A press on the decision that writes the kept text back as the person's | deferred 2026-12-27, #2006: nothing tells the person's bytes from the session's, the text is kept, and the word counts once the person makes it again |
| "What the person writes there by hand, such as a reversal, still counts as theirs" | The person edits a record by hand after the daemon ended during a stage's session and before the next one looked, in a record that session had changed too, or in any of them where no closing daemon kept which it had changed: after a crash, or where the worktree stood on another commit than the branch | The edit is put back with the session's change (S7). Its text is kept (H3), and the decision's grounds say that the reads do not tell the two apart. The word counts once the person makes it again | The bytes of one record carry no writer, and nothing read them between the session's end and the edit | A read of the records by a process that outlives the daemon, or the kept text shown in the view with a press that writes it back | deferred 2026-12-30, #2006: the text is kept, the decision says so, and an edit in any other record stays |
| "the later stages, the pull request and the check read the block as Owlery's" | The window, or a person, reads a record while the session that edited it still runs | The view shows the worktree's file as the session left it until the stage ends. Owlery commits nothing of it, and no merge is made meanwhile: the watch reads no work item whose chain runs, and a press of "Merge" is refused while it runs (`frame/grounding.md` *Facts*, F8) | The stage's end is the first moment Owlery can tell a session's edit from an edit by hand that is still being typed | The daemon's read of each record gives the text Owlery holds while a session runs | deferred 2026-12-27, #2006: no commit and no merge takes the text meanwhile |
| "whether the session left it in the worktree or committed it" | A session's change of a record that a build of Owlery before this work left, in a commit or in `decisions.md` in the worktree, with nothing put back | A later start of that phase goes on (S15), and the head still holds the text of the commit. A mark or a reversal in the worktree is committed as the person's word. No decision tells of it, but after a stage that was cut (S7). A change of `routing.md` or `questions.md` in the worktree is held back by S17 to S19 | The build that ran the session kept no text to read against, so nothing tells that change from one Owlery or the person made | A read, at a start, of every commit of the branch against the subjects Owlery's commits carry, which a session can write too | deferred 2026-12-27, nothing owed: an earlier version's state alone leads there |
| "A change of `routing.md` … is not committed under their word" | The head holds no `routing.md` of the work item, the worktree holds one that no commit holds, and the person changes the route in the view | The commit of the change takes the whole file, as it does today. A person's word leaves such a file out, as today | The head gives no text to read the file against, and the person's change writes the rows of the route, the destination and the merge over it | A record of what declared the file, kept outside the worktree | deferred 2026-12-28, #2006: the person's press declares the route itself, and no commit held another before |
| A judgment of the route in `routing.md` that no commit holds is Owlery's only where Owlery holds, in the worktree's git directory, that this one waits over the head's routing, and a role session's commands are refused that file | `docs/architecture.md`, in the rule that opens "A crafter's commands are refused each file" and in the one that opens "Where a judgment of the route was written into `routing.md` and not committed", and the same two in `docs/architecture.ko.md` |

## User scenarios & acceptance *(mandatory)*

"A stage" below is a stage of the daemon's chain that runs a role session. "A record" is a file of the list H2 gives for the stage. "The session's change" is a change of a record that came about between the start of the session's process and its end and that Owlery's code did not write.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 an edit of `decisions.md` left in the worktree | Given a stage whose session changes `decisions.md` in the worktree and commits none of it: it adds a decision `by: orchestrator` whose grounds open with a stage's question, marks a step `taken`, writes a decision `reversed`, removes a step or a heavy decision, or changes a line outside every block. When the session ends. Then the file holds the text Owlery holds before Owlery reads the record for the stage or commits. The stage's commit, the commit of a failed stage, or a kept commit made at a later start holds none of the session's change and holds the decision of H1. The question still owes its ruling, the step still stands `left`, and the decision stands as it stood. | a case of the layer `daemon` with the stand-in agent for each edit the row names; cases of the new module's test file for what differs |
| S2 a pass's own commit of `decisions.md` | Given a fix pass, of a round, of a batch of comments, of a failed check or of a merge of the base, whose session commits a change of `decisions.md`. Then the commit of the pass's record holds the file as Owlery holds it, so the branch's head does, and H1 says that a commit of the stage changed the record. The session's commit stays on the branch. | a case of the layer `daemon` with the stand-in agent, read at the head |
| S3 a build's own commit | Given a build whose session commits a change of a record. Then the stage fails with the build's own sentence that a commit of the phase changed a record the build does not write, the commit S4 gives apart, and the commit of the failed stage holds each record as Owlery holds it and H1. | a case of the layer `daemon` with the stand-in agent |
| S4 a press during the stage | Given a stage whose session runs, and the person presses "Reverse", "Mark taken" or an answer in the window meanwhile. Then the record holds that word after the stage, in the stage's commit, and no decision of H1 is written for it. Where the session changed the record as well, the session's change alone is put back. Where a commit of the session's holds the record only as Owlery had written it, the person's word among it, that commit changed nothing: a build is not refused over it, and no decision of H1 is written. | cases of the layer `daemon` with the stand-in agent, one where the session commits `decisions.md` after the press |
| S5 an edit by hand while no session runs | Given a person who writes a reversal or a mark into `decisions.md`, or edits `routing.md`, by hand before a stage's session starts, a session that still waits for the machine having not started, or after it ended. Then no decision of H1 is written and nothing is put back. The word in `decisions.md` is the person's: the daemon commits it as it does today, or the commit of a stage that runs meanwhile carries it. The edit of `routing.md` stays in the file, and the chain follows it once a commit holds it (S17). | a case of the layer `daemon` with the stand-in agent, the edit made before the session's process starts |
| S6 a session that changed nothing | A stage whose session leaves each record as it stood writes no decision of H1 and keeps no text, and its commit is what it would have been. | a case of the layer `daemon` with the stand-in agent |
| S7 a stage the daemon's end cut | Given a daemon that ended while a stage's session ran, and a change of a record since the read before that session. When the next daemon tells what the cut stage left, before the chain's next stage and before a merge Owlery asks. Then it puts the record back, keeps the text and commits H1. A daemon that closed while the worktree stood at the branch's head kept which records the session had changed, so what a person changes or commits by hand in any other record before the next daemon looks stays. In a record the session had changed, and in each of them where no daemon kept that, as after a crash, the reads do not tell the stage from a person who wrote between the two daemons: such an edit is put back, and H1's grounds say so. Where no text of the records was kept, as in a file an earlier build kept, or the kept file does not read, a decision with a `heavy:` line says that Owlery did not read what became of the records, and nothing is put back. Where git holds the commits of that time no more, what differs in the worktree is put back, and such a decision says that what the stage committed was not read. Where the daemon ended after it had put a record back and written its own text, the next daemon puts none of Owlery's text back. An earlier build that starts over this build's kept file tells what it told before the work. | cases of the layer `daemon` and of the layer `logic`, for each case the row names |
| S8 a record that cannot be read after the session | Given a session that leaves a link, a folder or a file over the bound on a repository's file at a record's path. Then Owlery writes its text over what stands there and H1 says so. Where the write is refused, the stage fails with why and commits nothing of the record. | a case of the layer `daemon` with the stand-in agent |
| S9 the record of refused calls | Given a stage whose session changes or removes `trail/refusals.md`, in the worktree or in a commit. Then the file is put back as S1 and S2 give it, and H1 names the file. | a case of the layer `daemon` with the stand-in agent |
| S10 no record before the session | Given a work item's directory that holds no file at a record's path, and a session that writes one. Then none stands after the stage but the one Owlery's own write of the stage makes, and H1 says that the session made the file. A work item with no directory is read for nothing. | a case of the new module's test file and one of the layer `daemon` |
| S11 a build that edits the record and asks | Given a build whose session edits `decisions.md`, asks a question and leaves no phase record. Then the commit of the questions holds the questions and H1 and no part of the edit, and the order owes the ruling next. | the case S7 of `apps/desktop/test/chain-failed-questions.test.ts`, rewritten to this result |
| S12 the documents | `docs/architecture.md` and `docs/aicd.md`, in both editions, state the rules of S1 to S11 and S13 to S19 and what holds in a pane, as `## Rule changes` gives them. | the `check:` line of each rule names the test files of this table; `node scripts/documents-check.mjs` |
| S13 an edit of another record left in the worktree | Given a stage whose session writes `routing.md`, `issue.md`, `inspection.md` or a file of `trail/` in the worktree and commits none of it. Then the file is put back as S1 gives it, none stands where none stood, and H1 names it. | a case of the layer `daemon` with the stand-in agent |
| S14 a pass's own commit of a verdict, a run, a close or a route | Given a fix pass whose session commits one of: a `cleared` verdict in `inspection.md`; a run in `trail/gate.md`; a close block in the record of an earlier round; a `Review` or `Inspection` row of `routing.md` that leaves a stage out; a changed `issue.md`. Then the commit of the pass's record holds each file as Owlery holds it, the step the chain owes next is the one it owed without the session's commit, and H1 names each file. Where `routing.md` held a change before the session that no commit held and that is not Owlery's own, and the session's commit took it along, the commit of the pass's record holds the text the head held before the session, and that change stands in the worktree again as it stood. | a case of the layer `daemon` with the stand-in agent for each of the files, which reads the step owed at the head |
| S15 a later start of a phase | Given a build that failed as S3 gives it, and the commit of the failed stage standing. When the chain starts again. Then the phase's next build starts, and its record is committed where its own session's commits changed no record. Where the commit of the failed stage does not stand, Owlery keeps it, and the start makes it before the build begins. | a case of the layer `daemon` with the stand-in agent; a case of `apps/desktop/test/build-stages.test.ts` for the start and for the record. `at the base:` a build's session commits a change of `routing.md`; the stage fails; the chain starts again. `apps/desktop/test/build-stages.test.ts` holds "A stage that commits one change to the plan and to the routing is refused for it, and so is every later stage of the phase, before its session and at its record" |
| S16 the text that was put back | Given a stage whose session's change was put back from the worktree. Then the text the worktree held of each such record stands as a file under the daemon's run folder, readable by the person alone, and H1 names it as H3 gives. It leaves with the work item, as the copies the daemon keeps do. A change that stood in a commit alone keeps no text: the commit holds it. | a case of the layer `daemon` with the stand-in agent |
| S17 a word beside a change of `routing.md` that is not Owlery's | Given a `routing.md` that differs from the head's in anything but what Owlery's own writers wrote: the branch's new name, a judgment of the route that no commit holds yet, a change of the route in the view, and the route or the models the person's answers in the batch chose. Then a word that changes nothing in that file, a reversal, a mark or another answer, is committed without it, and the file stands as it stood. The chain goes on at the route the head holds, and a build is refused over the file with the sentence that names it, as today. Line ends that git itself turns are no difference, and neither is the day Owlery puts into a line of its own. A text Owlery cannot make again from the head's is read as not its own. A line of a change in the view reads as Owlery's only while the store holds such a change that no commit holds. A judgment of the route reads as Owlery's only where Owlery holds that this one waits to be committed over the head's routing, and one that somebody else wrote in the same form does not. | cases of the module's test file for each writer, for each two of them at once and for a change beside each; cases of the layer `daemon`, one with an edit a pane's session left and one for the start of a build after the word |
| S18 a word or a name that Owlery writes into such a file | Given the file as S17 has it. An answer of the batch that would change `routing.md` is refused before anything of the batch is written, with a sentence that names the file and says to commit the file, or to take out that change alone, and to answer again. A change of the route in the view, a branch's new name, and an answer whose file somebody changed between the answer and its commit each wait as a commit that git refused does: nothing of the file is committed, the view says that it waits over a change Owlery did not write and names the file, and the commit is made once a commit holds that change or it is taken back. Where the whole file is taken back with git, Owlery writes the name there again, and the answer's route and models while they are owed there: a change of the route in the view since, a later answer, a commit that holds the answer or changed the file, and a take-back of a file that held Owlery's change alone each stand over them. The daemon's chain stops at a name that waits so, and goes on at the head's route where a change of the route waits so, as it does each where git refuses the commit. | a case of the layer `daemon` for each of the four; a case that commits the change and one that takes it back, each of which ends the wait; a case for the whole file taken back, and one for each word that stands over an answer's |
| S19 an answer to a framer's question beside another change of `questions.md` | Given a frame's `questions.md` that differs from the head's in more than the rows of the answers the record owes and their days. When a commit carries such an answer, the person's word's, a stage's in either chain or a kept one's. Then the answer's row is written into the file once, the commit leaves the file out, and the row and the other change stay there for whoever commits the file. A build is refused over the file with the sentence that names it. | the cases of `apps/desktop/test/frame-answers.test.ts` that hold a changed file, with this result; a case of the layer `daemon` that reads the commit and the start of the build |

## User flow

The work changes a flow a person follows, so it owes `user-flow.md`. The person is the one whose work item a chain runs. After a stage whose session changed a record, the work item's view shows a heavy decision by Owlery that says what was put back and where the text stands. A merge the person gave to Owlery waits until they have read it. Where the change was their own, made by hand during the stage, they make it again with a press or by hand. A person who answers the batch, changes the route or renames the branch while `routing.md` holds a change that is not Owlery's is told which file waits, and commits that change or takes it back.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | **The decision that tells.** One decision of the kind `local`, `by: owlery`, with a `heavy:` line, for a stage whose session changed a record. Its `decided:` names the stage, each file changed, for `decisions.md` each block the change added, changed or removed by its kind and id and a change outside every block, whether the change stood in the worktree, in a commit of the stage or in both, that Owlery put the file back, and the kept text as H3 names it. It quotes no text of the change. Its `grounds:` say that Owlery read the records before the session and after it, that the reads do not tell the session from a person who wrote by hand meanwhile, and that a person who made the change makes it again. | the person, in the view and in the pull request body; the daemon's hold of a delegated merge, by the `heavy:` line; the inspector; phases 2 and 4, which add to its words |
| H2 | **`apps/desktop/src/daemon/session-record.ts`, and the list it is given.** From the text Owlery holds of each record of a list and the texts the session left, in the worktree and at the head: whether they differ, what differs, the text to put back, and the decision of H1. It runs no session and makes no commit. The list of a stage is, of the work item's directory: `routing.md`, `issue.md`, `decisions.md`, `inspection.md` and each file under `trail/`; at a build, less that phase's own record; and at every stage but a framer's and a fix pass of any kind, whose roles write them, the frame's files that `apps/desktop/src/daemon/build-stages.ts` names as not the build's. | phases 2 and 4 |
| H3 | **The kept text.** The text a put-back took out of the worktree stands under the daemon's run folder, in the folder of that work item's kept copies, and H1 names it by its path from the run folder, never by a path of the person's home. | the person |
| H4 | **What a session left and nothing gave back yet, `apps/desktop/src/daemon/session-left.ts`.** `ChainStage.recordsLeft` of `apps/desktop/src/shared/protocol-chain.ts` is true on a stage whose session ended with nothing put back, and on one the daemon's end cut, which the next daemon marks at its start where the texts Owlery held are kept, and clears once what the session left is put back and told (`apps/desktop/src/daemon/cut-session-records.ts`). A cut stage of which no text is kept, or whose text does not read, is not marked. It is stored before anything else of the stage, and the chain's next start takes it away once the worktree is on the work item's branch, one directory names that branch and no record of H2's list holds a change no commit holds (`cut-commit.ts#finishCut`). A merged pull request ends it too. The module also says whether a record stands in the worktree as the session committed it while a kept commit still gives it back. Until either ends, a word given in the window is refused with what to do, one written before waits, a change of the route waits, and Owlery asks no merge, opens no pull request at a press and rewrites no body of one (`cut-stage-files.ts#CutStageFilesSubject.beforeTaking`). The chain's start asks for no answer to an open question then, since no answer is taken before it (`chain-start-refusal.ts#whyNoStart`). | the daemon's words, changes of the route, merges, the press that opens the pull request and the watch's rewrite of its body; the person, in the refusal and in what the view says of the wait |
| H5 | **None since phase 4.** Phases 1 and 2 kept the head of the first stop over a cut build, `stopped` in the file of `apps/desktop/src/daemon/run-files-kept.ts`. Phase 4 puts such a commit back, so there is no such stop, and the file holds no such field. | nobody |

## What the daemon could do beyond the issue

- **Refuse the write where the role asks for it.** The daemon answers each call of a role's file tools and names the places its commands may not write. It could refuse each record of H2's list there, so an honest session says in its report what it needed and no stage is spent on a put-back.
- **Show the record Owlery holds while a session runs**, so the window never draws a session's block.
- **Offer "This was mine" on the decision of H1**, which writes the kept text back as the person's, in place of a second edit by hand.
- **Say in a pane what a commit carried.** The chain command could print the blocks its commit carried and did not write, and the pane's session would show them to the person.

## Rule changes

| Rule | Document |
|---|---|
| A change of a record that no role writes at a stage, which comes about while that stage's session of the daemon's chain runs and which Owlery did not write, in the worktree or in a commit of the session's, is put back before Owlery reads or commits the stage, its text is kept in the run folder, and a heavy decision by Owlery tells the person. Owlery's own writes during the stage, a person's press among them, stay, and a change by hand while no stage's session runs is the person's | `docs/architecture.md`, *Records are committed to the repository*, and `docs/architecture.ko.md`, *기록은 저장소에 커밋합니다*, a new rule after the one that opens "Owlery's code writes and commits each stage's record" |
| The next daemon holds a stage that the daemon's end cut to that rule before the chain's next stage and before a merge Owlery asks, and says so where it kept no text to read against | the same sections of the same documents, in the new rule |
| In a pane the chain command commits the records as the worktree holds them, and an edit of `decisions.md` that a pane's session made there is read as written by hand | the same sections of the same documents, in the new rule |
| A mark written by hand counts as one made with "Mark taken" where no stage's session ran while it was written | `docs/aicd.md`, *A work item's directory*, and `docs/aicd.ko.md`, *작업의 디렉터리*, in the rule that opens "A step left for the person counts as a closing record" |
| An edit of `routing.md` by hand, or by a pane's session, is followed once a commit holds it, and one a stage's session of the daemon's chain made is put back | `docs/aicd.md`, *A work item's route*, and `docs/aicd.ko.md`, *작업의 경로*, in the rule that opens "A work item's route says which stages"; `docs/product.md`, *Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call*, and its Korean edition, in the rule that opens "The "New work item" form takes" |
| A commit Owlery makes of a person's word, of a branch's new name or of a route changed in the view takes `routing.md` only where Owlery's own writers made every change in it. A word that changes nothing there is committed without the file, an answer that would change it is refused, and any other such commit waits and says why | `docs/architecture.md`, *Records are committed to the repository*, in the rule that opens "The daemon commits a person's word" and in the one that opens "The daemon follows a rename", and *Code runs the order, the orchestrator judges*, in the rule that opens "A route the person changes in the work item's view"; the same rules of `docs/architecture.ko.md` |
| A commit that carries an answer to a framer's question takes the frame's `questions.md` only where the rows of such answers are its one change | `docs/architecture.md`, in the rule that opens "The daemon commits a person's word" and in the one that opens "A framer's question for the person reaches the batch"; the same rules of `docs/architecture.ko.md` |
| A build is refused where a commit of its own session changed a record other stages write, and a commit of an earlier stage of the phase refuses no later one | `docs/architecture.md`, *Code runs the order, the orchestrator judges*, and `docs/architecture.ko.md`, *순서는 코드가, 판단은 orchestrator가*, in the rule that opens "Where the work item's routing names a crafter" |

## Statements of a rewritten fact

### R1 whose word a change of the record's bytes is

The first and the fourth row of `## Rule changes` change it: a change counted as the person's whoever wrote it.

```
git grep -n 'bytes and not authors' -- .
git grep -n '누가 썼는지가 아니라' -- .
git grep -n -i 'written by hand' -- docs apps/desktop/src apps/desktop/role-bundle pr-check
git grep -n 'wrote the words' -- apps/desktop/src
```

| Statement | The build |
|---|---|
| `docs/aicd.md`, *A work item's directory*, "The daemon and the pull request check read bytes and not authors" | rewritten |
| `docs/aicd.ko.md`, *작업의 디렉터리*, "데몬과 PR 검사는 누가 썼는지가 아니라" | rewritten |
| `docs/architecture.md`, *Records are committed to the repository*, "They can answer apart on records that no code of Owlery's wrote, written by hand or by another tool" | stands: it says where the daemon and the check may differ, and both still read the bytes the head holds |
| `docs/product.md`, "Records that no run of Owlery wrote, written by hand or by another tool" | stands, for the same reason |
| `apps/desktop/src/daemon/decision-record-text.ts`, the comment of `wordsAlone`, "a session that wrote one in the same bytes reads as the person here" | stands: the function reads bytes, and after this work a stage's session has left none there by then |
| `pr-check/README.md` and `pr-check/skills/code-review/scripts/chain_check.py`, "written by hand or by another tool" | stands: the check reads the head, which holds Owlery's text once the stage's commit is made |

### R2 what a failed build does with a session's edit of the record

*Scope* item 8 and the first row of `## Removes` change it.

```
git grep -n -E 'a session made|beside that change' -- apps/desktop docs
git grep -n -E '세션이 만든 커밋이나|직접 고쳤을 때도' -- docs
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/daemon-chain-stage.ts`, the comment of `recordFailed`, "Where a build owes no such decision and the worktree's record holds a change no commit holds that is not the person's words alone" | removed, `apps/desktop/src/daemon/daemon-chain-stage.ts#ChainStageSubject.recordFailed` |
| `apps/desktop/test/chain-failed-questions.test.ts`, "are written beside the change a build left in the record of decisions" | removed, `apps/desktop/test/chain-failed-questions.test.ts#S7` |
| `docs/architecture.md`, *Code runs the order, the orchestrator judges*, "This holds for every stage of the daemon's chain that a session answers", and the same sentence of `docs/architecture.ko.md` | stands: the steps still meet a session's edit as the questions do, and both are committed once the edit is put back |
| `docs/architecture.md`, *Records are committed to the repository*, "An answer that reaches HEAD in any other commit, such as one a session made", and the same sentence of `docs/architecture.ko.md` | stands: it says what such a commit leaves of an answer's row |

### R3 whose edit of the route is followed

The fifth row of `## Rule changes` changes it.

```
git grep -n -o -E '[^.]*(any session|a session) on the branch[^.]*\.' -- docs
git grep -n '브랜치의 어느 세션이든' -- docs
git grep -n -o -E '(an edit of .routing\.md. is followed|사람이 .routing\.md.를 직접 고쳐도)[^.]*' -- docs
```

| Statement | The build |
|---|---|
| `docs/aicd.md`, *A work item's route*, "An edit of `routing.md` by hand or by any session on the branch is followed too" | rewritten |
| `docs/aicd.ko.md`, *작업의 경로*, "사람이 손으로, 또는 브랜치의 어느 세션이든" | rewritten |
| `docs/product.md`, *Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call*, "An edit of the file can take the merge away and never grants it, since any session on the branch can write" | stands: a pane's session still writes the file, and no edit grants a merge |
| `docs/product.ko.md`, the same rule, "브랜치의 어느 세션이든" | stands, for the same reason |
| `docs/product.md`, the same rule, "an edit of `routing.md` is followed from the next step owed as well" | rewritten: once a commit holds it |
| `docs/product.ko.md`, the same rule, "사람이 `routing.md`를 직접 고쳐도" | rewritten |

### R4 which commits refuse a build

*Scope* item 6 and the last row of `## Rule changes` change it.

```
git grep -n -E 'refuse the same commits|a commit of the phase changed|commit of the phase or a change|changed one of the records other stages write' -- apps/desktop docs
```

| Statement | The build |
|---|---|
| `docs/architecture.md`, *Code runs the order, the orchestrator judges*, "no commit of the phase other than Owlery's own commits of the records" | rewritten |
| `docs/architecture.ko.md`, *순서는 코드가, 판단은 orchestrator가*, the same sentence of the same rule | rewritten |
| `apps/desktop/src/daemon/build-stages.ts`, the comments of `phaseCommits`, `buildStage` and `recordBuild`, "where a commit of the phase changed a record the build does not write" | rewritten |
| `apps/desktop/src/daemon/build-stages.ts`, the sentence the refusal throws, "a commit of the phase changed a record the build does not write" | stands: the stage's own commits are the phase's |
| `apps/desktop/test/build-stages.test.ts`, "commits nothing where Owlery refuses what a build left", its lines on a stage's own commit | stands |
| `apps/desktop/test/build-stages.test.ts`, the same case, "and so is every later stage of the phase, before its session and at its record" | removed, `apps/desktop/test/build-stages.test.ts#commits nothing where Owlery refuses what a build left` |

### R5 which change of `routing.md` and of `questions.md` a commit made for the person takes

*Scope* item 10 and the two rows of `## Rule changes` it owes change it: such a commit took either file wherever it differed from the head's.

```
git grep -n -E "worktree's differs from (it|HEAD's)|worktree's file differs from HEAD's|file differs from HEAD's|takes the file whole|hold its row answered too|tried again over it|goes back to its row at the commit" -- docs apps/desktop/src/daemon
git grep -n -E "HEAD의 것과 다르면|그와 다르면|파일을 통째로 싣습니다|답한 행도 함께 있습니다|파일을 그대로 두고 다시 시도합니다|커밋에서 그 행으로 돌아갑니다" -- docs
git grep -n -E "an edit of it no commit holds|a person's own edit of its rows|worktree's edit of it|next try writes the change over|changed in another way|says to carry the file|routing as the worktree holds it, an edit|during which the file was edited" -- apps/desktop/src/daemon apps/desktop/test
```

| Statement | The build |
|---|---|
| `docs/architecture.md`, *Records are committed to the repository*, in the rule that opens "The daemon commits a person's word": "with the work item's `routing.md` beside it where HEAD holds a routing and the worktree's differs from it", "and carries that file beside the record where the worktree's differs from HEAD's" and "So, wherever the row can be written" | rewritten |
| `docs/architecture.md`, the same section, "unless Owlery itself still owes a commit of an answer or of a route changed in the view, which takes the file whole" | rewritten |
| `docs/architecture.md`, *Code runs the order, the orchestrator judges*, "Where the file's words were edited otherwise meanwhile, it stands as edited and the change is tried again over it" | rewritten |
| `docs/architecture.md`, the same section, "The person's answer to such a question goes back to its row at the commit that carries the answer" | rewritten |
| `docs/architecture.ko.md`, the same four rules | rewritten |
| `apps/desktop/src/daemon/daemon-word.ts`, the comments of `commitOwed` and `routingOwed` | rewritten |
| `apps/desktop/src/daemon/word-commit.ts`, the comment of `wordSubject`, "after a person's own edit of its rows" | rewritten |
| `apps/desktop/src/daemon/frame-answers.ts`, the comments of `writeFrameAnswers` | rewritten |
| `apps/desktop/src/daemon/route-change.ts`, the comment of `CommitPlan`, "so an edit of it no commit holds stays under the change" | rewritten |
| `apps/desktop/src/daemon/daemon-route.ts`, the comment of `routeCommitted`, "but in a file edited meanwhile, which the next try writes the change over" | rewritten |
| `apps/desktop/src/daemon/build-stages.ts`, `comment-stages.ts` and `gate-failure-stages.ts` of the same folder, "worktree's differs from it or none stands" | stands: each is of a round's, a batch's or a failure's record |
| `apps/desktop/src/daemon/pull-request-watch.ts`, "reworded or changed in another way" | stands: it is of the record of decisions a merge is held against |
| `apps/desktop/test/frame-answers.test.ts`, `apps/desktop/test/route-change.test.ts` and `apps/desktop/test/daemon-route-commit.test.ts`, the cases of the last rows of `## Removes` | removed, those rows |

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The arm of a failed build that owes questions alone and finds the record changed, in more than the person's words, with no commit: it writes the questions beside the change and commits nothing | `apps/desktop/src/daemon/daemon-chain-stage.ts#ChainStageSubject.recordFailed` | The session's change is put back before the stage is read, so a change that stands there with no commit is Owlery's own write of the person's press, which every other stage's commit carries. The questions are committed as a failed stage's are |
| The case that holds that arm | `apps/desktop/test/chain-failed-questions.test.ts#S7` | It held that Owlery commits no edit a session made in the record. S11 holds that behaviour at the same events, with the questions committed |
| The refusal of a build's start, and of its record, over a commit that an earlier stage of the phase made | `apps/desktop/src/daemon/build-stages.ts#phaseCommits` | The refusal kept a route that a build's commit changed from taking effect. The put-back does that now: the head holds Owlery's text once the failed stage's commit stands, and Owlery keeps that commit and makes it at the next start where it does not (S15). A build that the end of the daemon cut has no such commit, and phase 4 has the next daemon give the head back what its session committed (`apps/desktop/src/daemon/cut-session-records.ts`) |
| The lines of the case that hold that refusal for a later stage | `apps/desktop/test/build-stages.test.ts#commits nothing where Owlery refuses what a build left` | They held that a route a build's commit changed skips no round. S14 and S15 hold it: the step owed is read at the head after Owlery's commit |
| The lines of the cases that hold a commit of `questions.md` with a change beside the answer's row | `apps/desktop/test/frame-answers.test.ts`, the cases whose file changed "in another way", that find "each row an earlier try wrote", that take "each row an earlier try wrote for one answer alone" and that take "no row HEAD holds written for an earlier answer" | What each holds of the row, that it is written once and into the row its answer finds, stays in the same case. That the commit takes the file turns into S19 |
| The lines of the cases that hold a commit of `routing.md` with a person's edit under a change of the route | `apps/desktop/test/route-change.test.ts`, "writes the change over the routing as the worktree holds it" and "gives a routing that holds the change already"; `apps/desktop/test/daemon-route-commit.test.ts`, "commits the change at the message where nothing runs" | The rename's `Branch` row under the change, the one line a change writes, and every other file of the worktree left alone stay in the same cases. The edit under the change turns into S18 |

The work adds two mechanisms: the read of the records around a session, which makes the arm and the later refusal above needless, and one read of `routing.md` against the head's text, which takes the place of the comparison that asks only whether the two differ.

Framed 2026-12-28 by framer, before the build.
