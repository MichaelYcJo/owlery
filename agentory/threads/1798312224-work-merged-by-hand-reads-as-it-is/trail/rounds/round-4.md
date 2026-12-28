# Review round 4: 1798312224-work-merged-by-hand-reads-as-it-is

```aicd
target: 88e2ca450777b0b6c7b2c915f009b70343fa95d8 against origin/release/next
```

This is the first round that reads phase 3. Rounds 1 to 3 read phases 1 and 2 on the branch of the first pull request, so their records stand there, and nothing they judged is judged here. `changelog.md` is not under review. `<scratch>` is this round's scratch folder, and each command ran in `apps/desktop` of a clone there at the target.

## Findings

### 1. A question the person marked taken comes back as a step that nothing can end, once the worktree and the branch are removed after the merge

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/src/daemon/unruled-questions.ts:178`, `apps/desktop/src/daemon/cut-stage-files.ts:252`, `apps/desktop/test/daemon-unruled-questions.test.ts:180`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_probe.test.ts -t "P1|P2"`
```

Why it matters: the line reads "1 step for you" again, and the step says that nothing ruled on a question the person has ended. "Mark taken" is refused, since the folder is gone, and with the branch deleted no worktree brings the record back. S19 of `frame/design.md` promises that a daemon started again leaves no second step, "also where the person marked the first taken".

How a person comes to it, as probe P2 ran it: a hook refused a stage's commit, so the daemon keeps it. The person merges by hand, the record gets the blocks and the steps, and the person marks each step taken. They then clean up as after any merge, with `git worktree remove` and `git branch -D`. Until the daemon ends, the steps read taken. After its next start, as at an update of the app, the kept question is a step again, under another id.

Probe P1 gave the same with no restart: the branch merged a base from which a settle had removed the work item's directory. The next read of the lists showed the kept question as a step, and the press answered "Work item 1 has no record of decisions."

The cause is that the daemon goes on keeping the commit after the record holds its blocks. Only a start of the chain removes it, and none comes after a merge. A record that is gone then reads as one that never held the blocks.

The mend lets the kept commit go at the first pass that finds nothing owed on merged work. It was run in the clone: P1 and P2 then gave no step and no decision, and `unruled-questions.test.ts`, `daemon-unruled-questions.test.ts` and `cut-stage-files.test.ts` passed. A kept commit that does not read goes the same way, since `keptOf` covers it. One of an archived work item, or of one that did not merge, stays, because its chain can start again.

```ts
// apps/desktop/src/daemon/unruled-questions.ts, UnruledQuestionsSubject.tell, in place of the line that returns where nothing is owed
      if (!this.owing.has(id) && !this.uses.cutFiles.owes(held.item)) {
        // The record holds the kept commit's blocks and no start of the chain comes to make that commit, so a record that is gone later is not told from it again.
        if (this.uses.cutFiles.keptOf(held.item)) this.uses.cutFiles.dropKept(id);
        return void this.tries.delete(id);
      }
// and in UnruledQuestionsUses
  cutFiles: Pick<CutStageFilesSubject, "owes" | "afterMerge" | "keptOf" | "dropKept" | "withKept" | "withLost">;

// apps/desktop/src/daemon/cut-stage-files.ts, CutStageFilesSubject, with `dropKeptCommit` imported from ./stage-commit-kept
  /** Removes the commit the daemon keeps of a work item, once the work merged and the record holds its blocks. */
  dropKept(workItemId: number): void {
    dropKeptCommit(this.options.runDir, workItemId);
  }

// apps/desktop/test/daemon-unruled-questions.test.ts, a case beside the one of a worktree and a branch that are both gone:
// left("merged"), each step marked taken and committed, one more read of the lists, the worktree and the branch removed, a new daemon: the lists hold no step that is left.
// apps/desktop/test/unruled-questions.test.ts, the stand-in of `cutFiles` in `on` gains dropKept: (id) => cut.dropKept(id).
```

The fix pass also owes the fact in `docs/architecture.md` and `docs/architecture.ko.md`. The rule that opens "The daemon keeps the commit of a finished stage's record" says that the file stands until that commit does. After a merge it then stands until the record holds its blocks.

```aicd
verdict: fixed eb75cff33
answer: Fixed in other words than the paste-ready mend, which let the kept commit go at the first pass that finds nothing owed. The record in the worktree can hold the blocks with no commit of them, where a hook refuses, and a worktree removed by force then took a question nobody had ended with it. A mark made before any daemon read the merge also came back after a restart, since that pass runs on merged work alone. Now two things end what is kept. Each read of a record marks in the kept file each block that stands ended there, a step taken, a question answered or ruled on, a decision that no longer stands `decided`, on merged and on unmerged work, and Owlery tells none of them again; the chain's own finishing reads the file as before and still commits every block. After the merge the file goes once the branch's head holds the blocks, in the act's own turn, or at a later pass, which looks once at each head. No new function was added: the changes stand in `keptOf`, `commitOf`, `tells`, `withBlocks`, `shown` and `tell`, with one optional field of a kept block, `ended`. The cases, in `apps/desktop/test/daemon-unruled-questions.test.ts` over a real daemon and git: marks, then the worktree and the branch removed and a new daemon, with commits made and with a hook that refuses each; marks, then the records' directory removed on the branch, and a new daemon; a stage's own step marked before any daemon read the merge, then both removed and the merge read by the next daemon; and a question nobody ended whose commit was refused, the worktree removed by force, shown again and written once it stands. `apps/desktop/test/cut-stage-files.test.ts` holds when the file goes and what a mark leaves of it, and `apps/desktop/test/unruled-questions.test.ts` the look at each head. Three mutants survived a run and each is red on a case now: the later look at the branch left out, which the daemon cases do not see, by "looks once at each head of the branch" of `apps/desktop/test/unruled-questions.test.ts`; the marks left out of `shown`, by "shows a kept block that a read found ended no more" of `apps/desktop/test/unruled-questions.test.ts`, and the file let go with its blocks uncommitted, by "keeps a stage's commit after the merge until a commit of the branch holds its blocks" of `apps/desktop/test/cut-stage-files.test.ts`. Left as it is: a step nobody ended comes back after a restart where the worktree and the branch are gone and no commit of the merged branch was seen to hold it, and only an archive or a delete of the work item takes it off the line (`gaps.md`). Cases that drive another program: none in `apps/desktop/test/daemon-unruled-questions.test.ts`: the daemon in the case's own process, each request awaited to its answer, each commit or refusal read behind a wait for it, and what no daemon wrote read once it closed; `apps/desktop/test/cut-stage-files.test.ts`: the act called and awaited, over git run to its end; `apps/desktop/test/unruled-questions.test.ts`: functions called with values
location: `apps/desktop/src/daemon/cut-stage-files.ts`, `apps/desktop/src/daemon/stage-commit-kept.ts`, `apps/desktop/src/daemon/unruled-questions.ts`, `docs/architecture.md`, `docs/architecture.ko.md`
```

### 2. A question the person answered at a settle is written into the record as one that nothing ruled on

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/unruled-questions.ts:63`, `apps/desktop/src/daemon/unruled-questions.ts:61`, `apps/desktop/src/renderer/view/decisions.ts:107`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_probe.test.ts -t "P3|P7"`; executed `git grep -n -F 'nothing ruled on it' 88e2ca450 -- apps docs`
```

Why it matters: the daemon commits the sentence "and nothing ruled on it" into the work item's record while the main checkout's record holds the person's answer. The view then sends the person to "Settle the records…", where the question no longer stands. They are asked again what they have answered, and the text gives them no sign that the first answer counts.

How a person comes to it. In probe P3 the answer stood in the main checkout before this daemon read the merge. That is so for a settle made on another machine and pulled, and for a merged work item whose folder was gone at the answer and is restored later. In probe P7 the answer came while a merge was under way in the worktree. The write into the work item's own record was refused, the log said so, and nothing tried it again once the merge had ended. `gaps.md` names the restored folder and a worktree on another branch, as steps that stay. No record names the other machine, and none says that the step then states something false.

The daemon writes the step from the worktree's record alone, so what it can say truly is what that record holds. The mend below says that and tells the person what to do where they did answer. It still leaves the step to be marked. Ending the step from the main checkout's record would do more, but only until the settle removes the directory there, which is soon after the answer. The search prints two more statements, of `kept-row-draft.ts` and its case. They are of a carry made from the main checkout's own record, and they stand. It also prints a comment of `cut-stage-files.ts`, which names the kind of question and stands, and the case at `apps/desktop/test/unruled-questions.test.ts:37`, which changes with the text.

```ts
// apps/desktop/src/daemon/unruled-questions.ts, unruledStep
    ? `No stage decides it any more, since the work has merged.${offered} Where your answer asks for a change, give it an issue or a work item of its own. Where you answered it already, as at a settle, that answer stands.${ends}`
// and its grounds
  grounds: stageRulingGrounds(id, `the ${by} asked it at \`${at.stage} ${String(at.number)}\`, and this record holds no ruling on it. ${grounds}`)
```

```ts
// apps/desktop/src/renderer/view/decisions.ts, the end of UNRULED_AFTER_MERGE_SAYS
"an answer there marks this step taken too, where the worktree still stands on its branch with no merge or rebase under way."
```

```aicd
verdict: fixed eb75cff33
answer: The words of the paste-ready fix were taken, after a look at whether the clone can tell the answer. An answer is a commit of its own in the main checkout (`apps/desktop/src/daemon/kept-row-act.ts`), and the settle's removal of the directory is another. No read the daemon makes today opens the base's copy of a record: it would take one git process for the newest commit of the path and one for the text. It finds the answer only where both commits reached the base apart; a squash of the settle leaves a base in which the answer never stood, and a directory that is gone does not say who removed it or whether the question was answered. So the step says that this record holds no ruling and that an answer already given stands, and the view names a merge or a rebase under way. The step's opening, "Answer a question nothing ruled on", is H2's of `frame/design.md` and was left. `git grep -n -F 'nothing ruled on it' -- apps docs` still prints `apps/desktop/src/daemon/kept-row-draft.ts` and its case, which speak of the main checkout's own record, and a comment of `apps/desktop/src/daemon/cut-stage-files.ts`, which names the kind of question. Cases that drive another program: none in `apps/desktop/test/unruled-questions.test.ts`, `apps/desktop/test/view-decisions.test.ts`: functions called with values
location: `apps/desktop/src/daemon/unruled-questions.ts`, `apps/desktop/src/renderer/view/decisions.ts`, `docs/architecture.md`, `docs/architecture.ko.md`, `docs/design.md`, `docs/design.ko.md`
```

## Confirmations

```aicd
confirms: round-3#1
```
What holds: added by the orchestrator after the first pull request (#2150) was merged in, since this round read a branch that did not hold round 3 yet. The inspection of #2150 confirmed the close at `6c3f631f1`, and round 5 read the mend at its own target, `merged-of-branch.ts:189` and `merged-of-branch.test.ts:360`.

What matched: the change does what the issue's comment asks. A question of a kept commit, and one the record held with no ruling, each becomes one step after a merge, by whoever made it (the first case of `daemon-unruled-questions.test.ts`, and probes P1 to P10). It is shown with nothing written while the work item is archived, with its folder kept or removed, and while its worktree is gone. Finding 1 is where an ended one comes back.

What matched: the ids shown are the ids written. That holds for marks pressed while a slow hook held the write's commit: two marks on two steps of one stage and a second press on one of them gave each step once, and the second press was refused as "Step 5 is taken already" (P6). It holds across an archive that removes the folder, a restart and a restore (P8), and after a refused commit, whose blocks are written once and go with the next word (P10).

What matched: nothing is written over a question with a ruling, a question of a batch or one that parked. `unruledQuestions` reads a stage's block alone, and the orchestrator's decision or step, the person's answer or carry and the taken step each count. An answer at a settle that came while Owlery still held the pull request as open was written as the ruling, and no step followed once the merge was read (P9).

What matched: a worktree in use is left alone. A staged file stayed staged, a loose one stayed loose, and the commit held `decisions.md` alone (P4). With a merge under way or on another branch nothing was written, and the press is refused with the reason (P7, Q2). A running chain, a session at work, a pane's stage and an archive under way each hold the act off (`cut-stage-files.ts#heldBy`, and the build's cases).

What matched: what the window decides by and what the act decides by are one. What is shown, the act and a word each build the text through `withKept` and `withUnruledSteps`, and the act and the word read the record and the kept commit again in the worktree's turn. The line counts what the view lists. An archived work item's preview has no press.

What matched: no existing record reads otherwise by the new order of blocks. Before a merge Owlery asks for, the kept commit's blocks and a decision never come together: the decisions are read only where no kept commit reads. The order matters for the steps alone.

What matched: the tests protect the change. The phase record holds a break for each call the change wires but one, `parts.unruled.drop` in `daemon-wiring-work-items.ts`, which lets go of what is held in memory of a deleted work item, and nothing a person or a program gets changes with it.

What matched: both editions of `docs/architecture.md` and `docs/design.md` say one thing, and the rows of `frame/design.md` *Rule changes* on phase 3 stand in them, but for what the two findings change.

The choices the frame left to the build hold as code: the pass over the commits as what wakes the act, with the wait of an owed word after a failure, and the four texts of the step, but for finding 2.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no case. `node scripts/file-sizes-notice.mjs --grew origin/release/next` named the two files below.

One subject: `apps/desktop/src/daemon/daemon-word.ts` holds the write of a person's word into a work item's record and its commit, and the new lines hand that write the text it goes into.

One subject: `apps/desktop/test/chain-prompts.test.ts` holds the prompts of the stages, and the new line is one more subject of a records' commit that they name.

Cases that drive another program: none in `apps/desktop/test/daemon-unruled-questions.test.ts`: the daemon in the case's own process, each request awaited to its answer, and each commit made after an answer read behind a wait for it or once the daemon closed; `apps/desktop/test/cut-stage-files.test.ts`: the act called and awaited, over git run to its end; `apps/desktop/test/unruled-questions.test.ts`, `apps/desktop/test/view-decisions.test.ts`, `apps/desktop/test/chain-prompts.test.ts`: functions called with values; `apps/desktop/test/record-source.test.ts`: a stand-in given one more field

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the suite passes at the target, which `gaps.md` labels as not run | `agentory/threads/1798312224-work-merged-by-hand-reads-as-it-is/gaps.md` | the orchestrator's broad run |
| Phase 3 over phases 1 and 2: whether the commit made after the merge leaves the count of commits since the merge as it was | `agentory/threads/1798312224-work-merged-by-hand-reads-as-it-is/gaps.md` | the verifying round that reads the merge of the base |

## Probes

Each probe is a case of `test/test_tmp_probe.test.ts` over a real daemon in the case's process, a real git and a work item whose record holds one question with no ruling. "Kept" says that the daemon also keeps a commit with a decision and a second question.

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/unruled-questions.test.ts test/daemon-unruled-questions.test.ts` | 25 passed |
| P1, kept: both steps taken, then the directory of the records removed by a commit | The kept question is a step again, id 4, "1 step for you", and the press is refused |
| P2, kept: both steps taken, then the worktree and the branch removed, and a new daemon | Before the start both read taken and the line counts none. After it the kept question is a step again, "1 step for you", and the press is refused |
| P3: the answer committed in the main checkout before the daemon started | The step was written, with "and nothing ruled on it" |
| P4, kept: a staged file and an untracked one | Both as they stood; the commit holds `decisions.md` alone |
| P5: the step written and not committed, as by a daemon that ended between the two | Shown once; the file stays changed and not committed, and the log says nothing |
| P6, kept: a hook that takes 1 s, and three marks sent while the act's commit was under way | Done, "Step 5 is taken already.", done; each step stands once and nothing is loose |
| P7: `MERGE_HEAD` standing while the settle's answer came, then gone, and a new daemon | The answer was taken in the main checkout; the work item's own step stays left |
| P8, kept: one step taken, archived with the folder removed, a new daemon, restored | The same two steps under the same ids throughout, written once |
| P9: the answer at a settle while the store held the pull request as open, then merged | The answer stands in the work item's own record, and no step |
| P10: a `commit-msg` hook that refuses | The step is shown and stands loose in `decisions.md`; with the hook gone, the mark's commit takes it along |
| P12: the worktree and the branch removed with the step left, and a new daemon | The step stands until the daemon ends, and is gone after the start |
| Q1, kept: the person committed the refused record by hand with one word of the question mended | Two steps for that question, one in the old words |
| Q2: the worktree on another branch | The step is shown, nothing is written, and the press is refused with the reason |
| Q3: archived with the folder kept, then answered at a settle | The step reads taken |
| P1 and P2 with finding 1's mend, beside `test/unruled-questions.test.ts`, `test/daemon-unruled-questions.test.ts` and `test/cut-stage-files.test.ts` | No step and no decision in either state; 64 passed |
