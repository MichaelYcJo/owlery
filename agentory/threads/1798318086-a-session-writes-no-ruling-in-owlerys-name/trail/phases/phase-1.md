# Phase 1: 1798318086-a-session-writes-no-ruling-in-owlerys-name

## What this phase found

**The words of H1 (row 10 of `frame/plan.md` *Alternatives considered*).** The decision is `apps/desktop/src/daemon/session-record.ts#recordsDecision`, of the kind `local`, by `owlery`, and heavy. One that names several files reads:

> Review round 1 ended with `decisions.md` changed in the worktree (step 2 changed, decision 3 added and text outside every block), `inspection.md` made in the worktree and `trail/refusals.md` removed in the worktree since Owlery read the worktree before it; no role writes them at that stage; Owlery put them back; what stood there is kept in Owlery's run folder, at `taken-back/7/1/files`, each file at its path from the worktree's top.

Where one file is kept, the sentence gives that file's whole path. The grounds and the heavy line are `RECORDS_GROUNDS` and `RECORDS_HEAVY` of the same file. The grounds say that the reads do not tell the session from a person who wrote by hand meanwhile. It names twenty files, and twenty blocks of a file, and counts the rest, so that a session that wrote thousands leaves a record that still reads. Judged against `docs/architecture.md` *Records are committed to the repository*.

**Owlery's own write meets the held text in the one unit all such writers pass (row 11).** `record-writer.ts#writeRecordFile` tells whoever holds the records of each write. Where the file stood as held, the written text becomes the held one. Otherwise the change the writer gives is made on the held text, so what the session wrote beside a press is no part of it. `decision-record.ts#writeRecord` and `daemon-word.ts#personWrote` give their change. Where the change finds nothing in the held text, as a mark on a step the session forged, the held text stays and the mark goes with that step.

**Row 12 is phase 4's.** This phase holds the texts in memory alone, so a daemon that ends or closes during a session puts nothing back. The hold begins in `HeadlessSession.starts`, called right before the adapter is asked to start the session, and phase 4 can write its file there.

**A kept file keeps its own path (row 13)**, under `taken-back/<work item>/<n>/files/`, in the copies `apps/desktop/src/daemon/taken-back-copies.ts` keeps already, so a delete names them and removes them.

**Further statements of the facts (row 14).** The comments that list what those copies are for are extended in `daemon-work-items.ts`, `worktree-loss.ts`, `taken-back-copies.ts` and `apps/desktop/src/shared/protocol-work-item.ts`. `apps/desktop/src/daemon/chain/pull-request.ts`, "any session on the branch can write the routing", stands: a pane's session still can.

**Departures from the frame.** *Removes* names one case of the arm of a failed build. Two more cases held it and are changed:

- `apps/desktop/test/chain-failed-questions.test.ts`, the case of a fix pass whose session changed the record too, is removed. The three endings of `apps/desktop/test/chain-session-records.test.ts` hold its events, with the change put back.
- `apps/desktop/test/chain-planted-gitlinks.test.ts`, the case of a question asked beside a build's own change, now holds that the question is kept with the decision of H1 and with no part of the change.

Two cases used a session's write of a record as their means, and reach the same state another way: `apps/desktop/test/chain-failed-steps.test.ts` (S5 of #2021) and `apps/desktop/test/chain-judgments.test.ts`, "stops a parked chain".

**Gaps of the frame filled.**

- A record in conflict that a pass on a merge of the base resolves is the pass's own, since the worktree holds git's conflict there and no text of Owlery's. `runStage` takes those paths from `daemon-merge-pass.ts`. Judged against `docs/architecture.md`, the rule on a merge pass.
- A record that Owlery cannot read before the session, such as a link, has no text to put back. It stays, and the decision says so.
- Where a record cannot be put back, the chain stops even over a session the usage limit ended. A reset of the limit would otherwise start the chain over the session's text.
- A put-back that would remove a file through a link in the place of a folder above it is refused, and the stage fails with why.

**What phase 2 meets.** After a session's own commit of a record, the worktree holds Owlery's text and the head the session's. The next commit that takes the record carries Owlery's text; another record stands as a change no commit holds.

**The claims that a case fails with the change taken out.** The changed cases, seen red against the stage before this work:

```
agentic red --from 5a3e11a17 --tests "node scripts/test-in-electron.mjs test/chain-planted-gitlinks.test.ts test/chain-failed-questions.test.ts" --timeout 900 src/daemon/daemon-chain-stage.ts
agentic red: red (exit 1 with the paths as 5a3e11a17 holds them, exit 0 at HEAD f5a4e45ed; 0 of 1 paths did not stand at 5a3e11a17, and 0 files of HEAD's were taken out; 269.6s)
```

Mutations of the units, each `--cwd apps/desktop`, with the pairs left out of the command where they are many:

```
agentic mutate apps/desktop/src/daemon/session-record.ts <12 pairs> --tests "node scripts/test-in-electron.mjs test/session-record.test.ts"
agentic mutate: 12 mutants, 9 red, 3 SURVIVED, 0 with no verdict (30.2s)
```

The three that survived met no case, so cases were added, and each is red now:

```
agentic mutate apps/desktop/src/daemon/session-record.ts --replace 'if (own !== undefined && !("text" in own)) return;' '' --replace 'if (JSON.stringify(now) === JSON.stringify(edits)) break;' 'break;' --replace 'if (!differs) this.release();' '' --tests "node scripts/test-in-electron.mjs test/session-record.test.ts"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (8.1s)
```

```
agentic mutate apps/desktop/src/daemon/decision-record-text.ts --replace 'if (was?.text !== text) blocks.push' 'if (was === undefined) blocks.push' --replace 'outside: blocks.length === 0 || stood.outside !== stands.outside' 'outside: stood.outside !== stands.outside' --tests "node scripts/test-in-electron.mjs test/decision-record-text.test.ts"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (8.4s)
```

```
agentic mutate apps/desktop/src/daemon/decision-record.ts --replace 'after, (stood) => change(stood ?? head(basename(directory))));' 'after);' --tests "node scripts/test-in-electron.mjs test/session-record.test.ts"
red: the cases failed against the mutation (exit 1) (5.1s)
```

```
agentic mutate apps/desktop/src/daemon/record-writer.ts --replace 'if (refused !== null) throw new Error(`Owlery removes' 'if (refused === file) throw new Error(`Owlery removes' --tests "node scripts/test-in-electron.mjs test/session-record.test.ts"
red: the cases failed against the mutation (exit 1) (3.4s)
```

The seams of the stage, where the fourth pair, the commit of a stage whose record was not put back, survived until the case of S8 took `routing.md` too:

```
agentic mutate apps/desktop/src/daemon/daemon-chain-stage.ts --replace 'session.starts = () => records?.hold();' 'records?.hold();' --replace 'const putBack = records?.differ() ?' 'const putBack = records?.differ() && records === null ?' <4 more pairs> --tests "node scripts/test-in-electron.mjs test/chain-session-records.test.ts"
agentic mutate: 6 mutants, 5 red, 1 SURVIVED, 0 with no verdict (341.0s)
```

```
agentic mutate apps/desktop/src/daemon/daemon-chain-stage.ts --replace 'const recorded = unput !== null ?' 'const recorded = unput !== null && 1 > 2 ?' --tests "node scripts/test-in-electron.mjs test/chain-session-records.test.ts"
red: the cases failed against the mutation (exit 1) (90.7s)
```

```
agentic mutate apps/desktop/src/daemon/daemon-merge-pass.ts --replace 'handed.paths,' '[],' --tests "node scripts/test-in-electron.mjs test/daemon-merge-pass.test.ts"
red: the cases failed against the mutation (exit 1) (148.2s)
```

No case holds that `personWrote` gives its change of `routing.md`. An answer that rewrites the routing is an answer to the batch, and the chain runs no stage while its batch is open.

The cases of the daemon hold with the stand-in session 2 s slower, which no case is meant to notice:

```
agentic mutate apps/desktop/test/chain-roles.ts --replace <a wait of 2000 ms before the stand-in's work> --timeout 0 --tests "node scripts/test-in-electron.mjs test/chain-session-records.test.ts test/chain-failed-questions.test.ts"
SURVIVED: the cases passed against the mutation, so nothing they run watches this unit (299.0s)
```

Cases that drive another program:

- `apps/desktop/test/chain-session-records.test.ts` "is put back where %s the session": the stop at line 120 stands on the session at work with its change written, shown reached by the wait at line 118 and by the list at line 119; the session's own end stands on the stop's answer, shown reached by line 120; the reads after it stand on the chain at rest, shown reached by the wait at line 123
- `apps/desktop/test/chain-session-records.test.ts` "stands in no commit that git refused": the second start stands on the chain stopped over the refused commit, shown reached by the wait at line 133; the read stands on the commit made again and the chain at rest, shown reached by the waits at lines 135 and 136
- `apps/desktop/test/chain-session-records.test.ts` "a press in the window during the stage": the press stands on the session running, which makes it from its own work; the reads stand on the chain at rest, shown reached by the wait at line 171
- `apps/desktop/test/chain-session-records.test.ts` "an edit the person made by hand": the cap stands on the agent that holds the place, shown reached by the wait at line 187; the edit stands on round 2 waiting for the machine, shown reached by the wait at line 196; the reads stand on the round's commit and the chain at rest, shown reached by the waits at lines 200 and 201
- `apps/desktop/test/chain-planted-gitlinks.test.ts` "is kept with the decision that tells of a build's change": the removal and the second start stand on the chain stopped, shown reached by `ended`; the reads after it stand on a stage more in the list and the chain at rest, shown reached by the wait on the count of stages and by `ended`
- `apps/desktop/test/chain-failed-questions.test.ts` "stand with the decision that tells of it": the reads stand on the chain at rest, shown reached by `ended`
- `apps/desktop/test/daemon-merge-pass.test.ts` "keeps the pass's resolution of a record of the work item": the reads stand on the chain at rest, shown reached by the wait for it after the start
- none in `apps/desktop/test/session-record.test.ts`, `apps/desktop/test/decision-record-text.test.ts`: they call the modules on files of their own; `apps/desktop/test/chain-failed-steps.test.ts`, `apps/desktop/test/chain-judgments.test.ts`: what the stand-in session writes changed, and the waits stand as they were
