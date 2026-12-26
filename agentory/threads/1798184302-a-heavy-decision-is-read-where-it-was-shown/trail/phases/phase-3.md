# Phase 3: 1798184302-a-heavy-decision-is-read-where-it-was-shown

## What this phase found

**The frame did not hold on the box.** It had the pull request's body carry a box for each heavy decision, and a tick of it on GitHub be a read. The build stopped before it. A tick is an edit of the body, and GitHub's schema gives of an edit its `editor`, `editedAt` and `diff` and no program (`gh api graphql` with an introspection of `UserContentEdit`, 2026-12-26). An agent in a pane edits bodies with the person's login: `apps/desktop/role-bundle/skills/inspection/SKILL.md` has it hand the body to `gh pr create`. So a tick the person never made would let Owlery merge. The orchestrator ordered the view alone, and the owner is asked (`frame/questions.md` Q2). The frame was folded to it: H4 and S14 to S17 left, and S30 came in.

What the phase built:

- `apps/desktop/src/daemon/daemon-record.ts#RecordSubject.judgeAgain` makes the watch's read of the pull request due at once where what holds its merge on the record ended (S26).
- A new pull request's body says under a heavy decision that the merge waits for its read, and where that read is made (S30). `apps/desktop/src/daemon/pull-request-send.ts#clearedBody` judges it by what the watch holds the merge by: the person's stored choice of the merge, the `Merge` row of `routing.md` at the head, and the read record. Where one of them does not give Owlery the merge, or the decision is read, the item says nothing.
- Both editions of `docs/architecture.md` say what a read is.

Choices, each judged against the orchestrator's order for this phase:

- **The sentence is written to stay true.** Owlery writes *Read before merging* once, when it opens the pull request, and never again. So the sentence opens "While the merge is Owlery's" and names no state that ends. Writing the section again at each read was not taken: it would add an edit on GitHub for each read, and a person's own words in the section would be lost.
- **A person who gives Owlery the merge after the pull request opened finds no such sentence in it.** The line and the view say the hold then.
- **Q2 stays open with the owner.** No file claims an answer.

Gap of the frame filled: `docs/architecture.md` *Agent adapters* says that a client naming the daemon's port and token acts as a window does, and that a role's commands cannot read them. It now adds that a pane's session can, and so could report a decision as read that nobody opened. The two items stand in `## Rule changes`. The proofer reads them.

Of the statements the frame lists of R1 in `docs/architecture.md` and of R2, each is rewritten as its row says, and those marked `stands` still hold.

Each new unit and seam seen red, with `<…>` standing for the statement it names:

```
agentic mutate apps/desktop/src/daemon/daemon-record.ts --replace "<the refused lines in judgeAgain>" "" --replace "<the heavy decisions in judgeAgain>" "" --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/heavy-reads-merge.test.ts"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict
agentic mutate apps/desktop/src/daemon/pull-request-send.ts --replace "<the routing's merge>" "" --replace "<the read>" "" --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/pull-request.test.ts -t 548"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (76.3s)
agentic mutate apps/desktop/src/daemon/github.ts --replace "<waits>" "false" --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/pull-request.test.ts -t 548"
red: the cases failed against the mutation (exit 1) (53.2s)
agentic mutate apps/desktop/src/daemon/daemon-pull-request.ts --replace "<the read record's answer>" "false" --replace "<unreadOf at the stage>" "null" --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/chain-handover.test.ts -t 548"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (144.5s)
agentic mutate apps/desktop/src/daemon/daemon-open-pull-request.ts --replace "<unreadOf at the press>" "null" --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/daemon-open-pull-request.test.ts -t 548"
red: the cases failed against the mutation (exit 1) (42.5s)
agentic mutate apps/desktop/src/daemon/daemon-pull-request.ts --replace "<mergeChosen>" "" --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/daemon-open-pull-request.test.ts -t 548"
red: the cases failed against the mutation (exit 1) (31.4s)
```

The facts the change changed are what makes a heavy decision read, and the form of its item in the body. The search for them over the whole work item:

```
git grep -n -i -E "heavy decisions? (the|that the) (person|look)|look holds (it|every heavy)|look does not hold, and no step|has not seen|본 것에|보지 않은 무거운|heavyUnreadSays|unreadBeforeMerge|UnreadReads" -- apps docs
git grep -n -E "### Heavy decisions|\"  Heavy: |Read before merging" -- apps docs README.md
git grep -n -i "waits for .*heavy\|heavy.*look" -- apps/desktop/role-bundle docs README*
```

It found one sentence that phase 2 had left on the old fact, the comment of `apps/desktop/test/screenshots-scene.ts#BUILDING_HEAVY`, which said the line counts the decision because the look does not hold it. It is rewritten. Every place it leaves standing speaks of one of these:

- `apps/desktop/src/renderer/index.html`, `apps/desktop/src/renderer/list.ts`, `apps/desktop/src/renderer/view/decisions.ts`, `apps/desktop/test/view-decisions.test.ts` and `apps/desktop/test/screenshots.test.ts`: the count of the decisions that are not heavy, which still reads the look.
- `apps/desktop/src/renderer/view/summary.ts`, `apps/desktop/src/renderer/view/work-item.ts`, `apps/desktop/test/decisions-and-questions.test.ts` and `apps/desktop/test/view-questions.test.ts`: the look as the summary and the questions read it.
- `apps/desktop/src/renderer/view/sight.ts`: what a daemon of an earlier build does with the look.
- `apps/desktop/test/gate-line-view.test.ts`, `apps/desktop/test/daemon-creation.test.ts`, `apps/desktop/test/worktree-bases.test.ts`, `apps/desktop/test/pane-memory.test.ts`, `apps/desktop/test/pane-session.test.ts` and `apps/desktop/src/renderer/release-dialog.ts`: other matters that share the words.
- Every other place: the names of the functions and the read record, as they now are.

`apps/desktop/scripts/tests-reading.mjs` prints most of the suite for the paths changed. The files run were those of the layers `logic`, `process`, `daemon` and `pty` that this prints, 166 of them. All passed but one case of `apps/desktop/test/tests-reading.test.ts`, below:

```
git grep -lE 'daemon/(github|pull-request-send|heavy-reads|daemon-pull-request|daemon-open-pull-request|daemon)"|clearedBody|bodyRecords|Read before merging|docs/architecture|chain-run"|HeavyReads' -- 'test/*.test.ts'
pnpm run typecheck
node scripts/test-in-electron.mjs <those files>
OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/pull-request.test.ts test/chain-handover.test.ts test/pull-request-send-head.test.ts test/daemon-open-pull-request.test.ts
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/open-pull-request-view.test.ts test/merge-pull-request-view.test.ts
node scripts/documents-check.mjs
```

The case of `apps/desktop/test/tests-reading.test.ts` that names every built-app file for a window module reached its limit of 60 s in each of three runs, before it compared anything. It starts `apps/desktop/scripts/tests-reading.mjs` more than once, and one start of that script took 50 s on the machine as loaded as it then was. This work changes neither file. The broad run answers for the case (row 1 of `gaps.md`).

The call of `clearedBody` in `apps/desktop/src/daemon/daemon-pull-request.ts` that follows a new head passes the same judgment and writes no *Read before merging*, so no case holds that part of it.
