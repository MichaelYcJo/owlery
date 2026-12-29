# Phase 1: 1798312226-a-chains-start-keeps-what-stands

## What this phase found

**What the refusals say** (`left to the build`). `apps/desktop/src/daemon/loose-records.ts#looseRecordSays` writes one sentence for the daemon's start, the chain command and the send of line comments, each with its own ending. It names the first loose record and counts the others. The chain command's ending also says that, where a command of the chain wrote the record and its commit was refused, that command is run again instead. In a pane a commit of the session's own would otherwise answer the refusal, and `frame/design.md` L5 has the same command record the answer.

**The records are told by their names.** `loose-records.ts#writtenWhole` takes `inspection.md`, `trail/gate.md` and the numbered files of `trail/rounds/`, `trail/comments/`, `trail/gate-failures/` and `trail/merges/`, by the readers of `apps/desktop/src/daemon/chain/record-names.ts`. Another file in one of those folders is no record: no stage writes it, so a start loses nothing of it (`frame/design.md` *Scope* item 1).

**Where each party asks.** The daemon's start asks once the head is known and before it reads the base, so a start that is refused reads no more of git. `owed` asks at every step, also at one that hands no prompt, since the step after it writes. `start` asks after its check of files outside the work item's directory. The send asks twice: before the worktree's turn, and again in the turn with nothing between that read and the write. L8 asks that the file stand as it stood, and a file can come to stand there while the send waits for the turn.

**Gap filled: what the exemption of L4 holds.** The frame names a record that Owlery's own stage, settlement or judgment left. `loose-records.ts#ownLeft` reads which that is from what stands:

- a path of the commit the run folder keeps for the chain's newest stage;
- after a gate that did not finish, `trail/gate.md` where its command exited with 0 or the daemon's end cut it, and a failure record the head does not hold where it exited with another code;
- after a fix pass that did not finish, a record of a round, a batch or a failure that the head holds, unless what the run folder keeps does not read;
- the record of a round whose settlement or weighing in the worktree's `decisions.md` closes a finding, made on the round as the head holds it.

The proofer reads the list against the stages that write each record. A stage that later leaves another record loose needs an arm here, or its next start is refused.

**L4's last sentence, as it stands in the tree.** Once a person commits the verdict of a cut inspection whose kept copy does not read, the start goes on. Owlery then writes its decision on the cut stage into `decisions.md`, which is no closing record, so that decision lapses the verdict and the inspection runs again. The new verdict is written after the one that stood, and nothing is lost. The case in `apps/desktop/test/daemon-loose-records.test.ts` holds this. It is what `apps/desktop/src/daemon/cut-commit.ts#finishCut` does with every kept commit that does not read, and this phase leaves it.

**What four standing cases did, and what they meet now.** L4 counts on the cases that stand, and four of them started over a record that no stage of Owlery's had left loose. L2 and L5 refuse such a start, so the cases changed with the behaviour:

- `apps/desktop/test/chain-judgment-cut.test.ts`, "settles no finding of a new round of the same number": a person took the round's commit off and left the file. The start is refused, and goes on once the person removed the file.
- `apps/desktop/test/comment-stages.test.ts`, "writes the batch's record back as committed": a hand-written close stood in the batch before the first start. It now stands there after the pass that failed. The start is refused while what the run folder keeps does not read, and writes the record back once it keeps nothing.
- `apps/desktop/test/chain-command-comments.test.ts`, "is owed with the batch and its open comments", and `apps/desktop/test/chain-command-stages.test.ts`, "records a fix pass's closes from the answer's file": `owed` wrote back a record a pass had edited by hand. It now writes back a record that is gone, or that the index alone holds otherwise, and refuses an edited one.

So in a pane, a subagent that edited the round's or the batch's record itself leaves `owed` refused until the session takes the edit back. `fix-pass` refuses that edit as before. `frame/design.md` L5 refuses `owed` over every loose record and names no exemption for a pane, and this phase follows it.

**H1.** `apps/desktop/src/daemon/inspection-state.ts#verdictAt` reads the head's verdict, and `apps/desktop/src/daemon/daemon-work-items.ts#workItemOf` sends it in `recorded.verdict`. An archived work item's branch is not read again, so its verdict stays the one of its own records.

**What phases 2 and 3 meet.** `StartReads` of `apps/desktop/src/daemon/chain-start-refusal.ts` gained `looseRecord`, asked between the head and `baseReads`, and the order in `apps/desktop/test/chain-start-refusal.test.ts` holds it. `SendReads` of `apps/desktop/src/daemon/comment-send.ts` gained `looseBatch`, asked last.

**R1.** Each statement of the table was rewritten. No other sentence of `docs` or `apps/desktop/src` that the two searches print states the old fact.

**Departure: which test files ran.** `node apps/desktop/scripts/tests-reading.mjs` printed the larger part of the suite for this phase's paths, since every file that loads the daemon reads them. Running each would be the whole suite, which `docs/testing.md` *The runs of a work item* gives to the broad gate. The phase ran the printed files that name a changed unit, start a chain, send comments, run the chain command, write one of the records or count git's processes, and left the others to the broad gate (`gaps.md`). Of the built-app files it ran `apps/desktop/test/adoptions-dialog.test.ts`, `apps/desktop/test/approval-line.test.ts`, `apps/desktop/test/chain-command-real-signals.test.ts`, `apps/desktop/test/decisions-and-questions.test.ts`, `apps/desktop/test/file-edit.test.ts`, `apps/desktop/test/gate-line-view.test.ts`, `apps/desktop/test/held-answers.test.ts`, `apps/desktop/test/inspection-sheet-view.test.ts`, `apps/desktop/test/line-comments-view.test.ts`, `apps/desktop/test/merge-pull-request-way-back-view.test.ts`, `apps/desktop/test/new-inspection-view.test.ts`, `apps/desktop/test/open-pull-request-way-back-view.test.ts`, `apps/desktop/test/pull-request-comments-view.test.ts`, `apps/desktop/test/role-session-run-files.test.ts`, `apps/desktop/test/role-session.test.ts`, `apps/desktop/test/shared-github-dialog.test.ts`, `apps/desktop/test/workflow-edit.test.ts`. The cases of `apps/desktop/test/role-session.test.ts` and `apps/desktop/test/role-session-run-files.test.ts` were skipped there, as their files skip them unless the environment of the run asks for a real role session.

**Seen red.** Against the source before the phase:

```
agentic red --from 792ec2b0a --timeout 0 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/daemon-loose-records.test.ts test/chain-command-loose-records.test.ts test/chain-start-refusal.test.ts test/comment-send.test.ts test/daemon-line-comments.test.ts test/daemon-record-reads.test.ts'" apps/desktop/src/daemon apps/desktop/src/shared/protocol-chain.ts
      Tests  17 failed | 57 passed (74)
```

`apps/desktop/test/loose-records.test.ts` loads the new module, so its cases are shown by breaks of it. Two breaks survived the first run. One was a guard that the settlement's grounds already hold, which is gone. The other was a neighbour directory's record, which now stands in a case:

```
agentic mutate apps/desktop/src/daemon/loose-records.ts <30 pairs> --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/loose-records.test.ts --bail 1'"
agentic mutate: 30 mutants, 28 red, 2 SURVIVED, 0 with no verdict (337.2s)
agentic mutate apps/desktop/src/daemon/loose-records.ts --replace '.filter((path) => inFolder(path, top) && writtenWhole(' '.filter((path) => writtenWhole('
red: the cases failed against the mutation (exit 1) (24.3s)
```

The guard on the archived work item is `agentic mutate apps/desktop/src/daemon/daemon-work-items.ts --replace 'recorded: item.archivedAt === null ? ' 'recorded: true ? '`, whose last run read `red: the cases failed against the mutation (exit 1) (1844.2s)`, most of it a wait for the machine.

Each seam was broken alone, with the refusal or the read taken out, and was red: `chain-command-setup.ts`, `chain-command-stages.ts`, `chain-start-refusal.ts` with both of its breaks, `comment-send.ts`, `daemon-chain-start.ts`, `daemon-line-comments.ts` with the read before the turn and the one in it, `daemon-work-items.ts`, whose archived arm survived until a case of `apps/desktop/test/daemon-record-reads.test.ts` held it, and `daemon-reads.ts`.

Cases that drive another program:

- `apps/desktop/test/daemon-loose-records.test.ts` "refuses a person's press over an uncommitted `withheld` verdict": the read of the offer and of the verdict, at line 52, stands on a pass of the daemon that read the worktree after the verdict was written, shown reached by the lists that carry the frame written after it, at line 51; the press at line 60 stands on the daemon's read of the commit, shown reached by the lists that carry the verdict, at line 58; the read of the two verdicts at line 62 stands on the chain's end, shown reached by the wait for the chain at rest, at line 61
- `apps/desktop/test/daemon-loose-records.test.ts` "refuses the start the daemon makes by itself after a change of the route": the edit of the round record at line 73 stands on the round's commit, shown reached by the wait for the chain at rest, at line 72; the reads at lines 76 to 78 stand on the refused start, shown reached by the wait for the stopped chain, at line 75
- `apps/desktop/test/daemon-loose-records.test.ts` "refuses the start over the verdict of an inspection that was cut": the read of the verdicts at line 90 stands on the chain's end, shown reached by the wait at line 89
- `apps/desktop/test/daemon-line-comments.test.ts` "refuses a send where a file no commit holds stands at the next batch's record": the first send at line 353 stands on the word's commit that holds the worktree's turn, shown reached by the wait for the held git, at line 348; the write at line 360 stands on the second send queued behind that commit, shown reached by the wait for the turn's new end, at line 359; the reads at line 363 stand on the refusal, shown reached by the answer at line 362
- `apps/desktop/test/daemon-record-reads.test.ts` "reads the records of a work item's directory at every pass": the read of the committed verdict stands on the daemon's read of the commit, shown reached by the lists that carry the commit and a verdict, at line 380; the read of the edited records stands on the next pass, shown reached by the lists that carry no frame, at line 392; the read of the second verdict stands on the second commit's read, shown reached by the lists that carry it, at line 396
- `apps/desktop/test/daemon-record-reads.test.ts` "lists an archived work item under `archived`": the read of the verdict stands on the archive, shown reached by the lists that carry the archived work item, at line 250, and on the later daemon's start, shown reached by its `ready`, at line 268
- `apps/desktop/test/daemon-creation-panes.test.ts` "carries only the fields the protocol names": the read of the lists' fields stands on the daemon's read of the case's commit, shown reached by the lists that carry two commits and a verdict, at line 110
- `apps/desktop/test/chain-judgment-cut.test.ts` "settles no finding of a new round of the same number": the reads from line 185 on stand on the chain's end, shown reached by the wait at line 184
- `apps/desktop/test/comment-stages.test.ts` "writes the batch's record back as committed": the write at line 180 stands on the failed pass, shown reached by the wait for the stopped chain, at line 171; the reads after line 186 stand on the chain's end, shown reached by the wait at that line
- none in `apps/desktop/test/loose-records.test.ts`, `apps/desktop/test/chain-command-loose-records.test.ts`, `apps/desktop/test/chain-command-comments.test.ts`, `apps/desktop/test/chain-command-stages.test.ts`: git and the command's own functions, each awaited to its end; `apps/desktop/test/chain-start-refusal.test.ts`, `apps/desktop/test/comment-send.test.ts`: calls of one function
