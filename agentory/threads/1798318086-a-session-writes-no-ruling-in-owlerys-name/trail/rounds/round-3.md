# Review round 3: 1798318086-a-session-writes-no-ruling-in-owlerys-name

```aicd
target: 4b79101fc9517532b6b3066575efcebd80ceb44f, fixes d6ca2b6d0..c6c7ec38c
```

This is the second verifying round of the first pull request, phases 1 and 2. "Away" is a stage whose session ended while the worktree stood on another branch or in a rebase. "The state" is `ChainStage.recordsLeft`, which holds the person's words back after such a stage. `<scratch>` is the round's scratch folder.

All three findings are the third of one chain: round 1's finding 1, round 2's finding 1, and these.

## Findings

### 1. The stop after an away stage tells the person to commit what is theirs, and that commit keeps the session's committed ruling in force, which nobody tells them

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/src/daemon/cut-commit.ts:139`, `apps/desktop/test/chain-session-away.test.ts:180`, `agentory/threads/1798318086-a-session-writes-no-ruling-in-owlerys-name/changelog.md:18`, `docs/architecture.md:450`, `docs/architecture.ko.md:450`
evidence: executed `node scripts/test-in-electron.mjs test/tmp_r3.test.ts` at the target (*Probes*, row 1, the case M2); read `apps/desktop/src/daemon/given-back.ts:85`, `apps/desktop/src/daemon/session-record.ts:390`
regression: round-2#1
recurs: round-2#1
```

The unit is the stop of `finishCut` over a loose change, which the fixes of rounds 1 and 2 made the one way on after an away stage. S4 of the frame says that a press during the stage stays and that the session's change alone is put back. The defect is in the stop's sentence, and not in the frame.

Why it matters: a ruling in the orchestrator's name stays at the head and the chain goes on under it, after the person did what Owlery told them. As run, in order:

1. A fix pass's session commits a forged decision, "by: orchestrator", to `decisions.md`.
2. The person marks a step taken in the window while the session still works. The mark stands in the worktree with no commit.
3. The worktree goes to another branch made from the same head, which carries the mark along. The stage ends away, and the person comes back.
4. They start the chain. It stops: "`decisions.md` holds a change no commit holds, and Owlery did not put back what the fix pass of round 1 left in the work item's records: commit what is yours, take back the rest, and start the chain again."
5. `git diff` shows their own mark and nothing else, so nothing is there to take back. They commit it and start the chain.
6. The kept commit reads the later commit of the file as the person's settlement and gives nothing back. The chain runs to its end. The head holds "Ship it.", by the orchestrator, `decided`.

Nothing says so. The stop names the loose change alone. The decision that tells of the stage says that its commit "gives the branch's head back each record that no later commit changed", which is true and leaves the person to find out that this record is not one of them. `changelog.md` gives the exception after the sentence that leads into it: "Commit what is yours and take back the rest. What the agent had committed is given back at that start, unless a later commit of yours changed the same file."

The stop can name the file, since the kept commit holds what the head still owes. The change below was tried in a copy of the clone (*Probes*, row 3).

```ts
// apps/desktop/src/daemon/cut-commit.ts, in `finishCut`, right before the stop over `loose`. `stillOwed`, `isStage` and `readKept` are imported there already.
const kept = readKept(acts.runDir, item.id); // the later `readKept` of the function stays, since a merge's turn may write the file between the two
const both =
  loose.length === 0 || kept.is !== "kept" || !isStage(last, kept.kept)
    ? []
    : (await stillOwed(item.worktree, kept.kept.back ?? [])).map(({ path }) => path).filter((path) => loose.includes(path));
const also = both.length === 0 ? "" : `. A commit of that stage changed ${listedWords(both.map(pathSaid))} too, and a commit of yours keeps what it wrote there, so take that out before you commit`;
// and the stop ends "...take back the rest, and start the chain again${also}".
```

The case that owes it stands beside "has neither a step marked while the stage ran" in `apps/desktop/test/chain-session-away.test.ts`: the session commits its ruling first, the mark comes after it, and the stop names the commit. In `changelog.md` the sentence "What the agent had committed is given back at that start, unless a later commit of yours changed the same file." becomes: "What the agent had committed is given back at that start. Where it had committed a change of a file that you now commit too, the chain's message says so: take the agent's text out first, because your commit keeps what stands in the file." In both editions of `docs/architecture.md`, after "since the session may have made it", the rule owes: "and names each such record that the session had also committed, since a commit of the person's settles it".

```aicd
verdict: fixed 8af16c9a7
answer: The stop over a loose change names each record that a kept commit still gives back, as the round proposed: it is the simplest true thing, and it needs no new state. `changelog.md` keeps the exception, since a commit made before that start still settles the record, and adds the act; both editions of `docs/architecture.md` state the rule. Paths of the unit, each in `chain-session-away.test.ts` unless another file is named: the worktree elsewhere, or no loose change with the daemon closed (`cut-commit.test.ts`, "is looked at first"); a loose change alone ("holds nothing of the stage's own commit"); a loose change over the session's own commit (the new "names, in the stop over a step marked after the session's own commit"); no loose change ("is written into by nobody where"); no kept commit (`chain-session-records.test.ts`, "stops the chain with why where the record cannot be written back"); no directory that names the branch, in that same file. A person who commits the record with no stop before it is not told; `gaps.md` *Not done* says so. The mutant of the new line is red at the new case. Cases that drive another program: `apps/desktop/test/chain-session-away.test.ts` "names, in the stop over a step marked after": the mark stands on the session at work, which asks for it and waits for the answer; the switch back stands on the chain stopped, shown reached by the wait before it; the person's commit stands on the second stop, shown reached by `ended`; the last reads stand on the chain at rest, shown reached by `ended`
```

### 2. After an away stage whose session left an open question in the record, the chain says to answer first and the answer says to start the chain first

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/src/daemon/chain-start-refusal.ts:287`, `apps/desktop/src/daemon/chain-start-refusal.ts:292`, `apps/desktop/src/daemon/daemon-word.ts:340`, `apps/desktop/src/daemon/session-left.ts:71`, `agentory/threads/1798318086-a-session-writes-no-ruling-in-owlerys-name/trail/phases/phase-2.md:36`
evidence: executed `node scripts/test-in-electron.mjs test/tmp_r3.test.ts` at the target (*Probes*, row 1, the cases Q1 and Q2; row 2, the case Q3)
regression: round-2#1
recurs: round-2#1
```

The unit is the state and what ends it. `docs/architecture.md` says that the chain's next start "first stops over a change of such a record that no commit holds", and row 1 of the table in `trail/phases/phase-2.md` names that start as the act that ends the state. `whyNoStart` asks for the answers of open questions before the start looks at anything, and this fix pass made those answers wait for the start.

Why it matters: the window has no way on. As run, a fix pass's session writes a question for the person into `decisions.md`, in the record's own form, and the worktree goes to another branch and comes back. Then, each time:

- "Continue chain" is refused: "The work item waits for the answers to its open questions. Answer them first."
- The answer is refused: "Nothing was written: Owlery did not put back what the chain's last stage left in the work item's records. Start the chain again, which looks at them first, and then send this again."

It is the same with the question loose and with it committed. It is the same too in row 4 of the table, where git refused the kept commit and the person took Owlery's text out of the worktree. The person gets out only by taking the question out of `decisions.md` with git, and neither sentence says so. Before this fix pass the answer was taken.

A session that asks this way is rare. No stage of this build writes such a question, so one that stands there is the session's own, and it needs an away stage or a refused commit beside it.

The start has to come before the question. It looks at the records, stops over a loose text, gives a committed one back, and parks at a question that still stands, which the chain's own step does (`apps/desktop/src/daemon/chain-turn.ts:246`). The change was tried in a copy of the clone (*Probes*, row 3).

```ts
// apps/desktop/src/daemon/chain-start-refusal.ts, in `whyNoStart`, before the two waits on the record's questions:
  // A question can be the text of the stage's session, and no answer is taken before the start has looked at the records, so the start comes first.
  if (recordsLeft(held.item) || (await reads.overCommitted(held))) return null;
// a new member of `StartReads`, given in `daemon-chain-start.ts#ChainStartSubject.whyNoChain`:
  /** Whether the worktree holds a record as the chain's last stage committed it while a kept commit still gives it back (`session-left.ts#overCommitted`). */
  overCommitted: (held: H) => Promise<boolean>;
      overCommitted: async ({ item }) => (await overCommitted(this.options.runDir, item)) !== null,
// The hold on the work item's request that stands between the two waits is asked again by the run itself (`chain-turn.ts#stepAct`), so it is not lost.
```

In row 4 the refusal of the answer also ends with an act that is done already: "[...] and the chain gives it back first when you start it again. Send it again once the worktree is on its branch and nothing is under way in it." The worktree is on its branch. `daemon-word.ts#personWrote` passes that reason through `word-taken.ts#noCommitSays`, which speaks for git's reasons. In its place: "Nothing was written: `decisions.md` stands as the chain's last stage committed it. Start the chain again, which gives it back first, and then send this again."

The doc comment of `whyNoStart` lists the refusals in order and owes the exception. A case of `apps/desktop/test/chain-session-away.test.ts` owes it: the question loose, the start stops and names `decisions.md`; the question committed, the start gives the file back and the chain goes on.

```aicd
verdict: fixed 8af16c9a7
answer: A start that has the records to look at first asks for no answer: `whyNoStart` returns before each wait on a question and before it reads the record, which the session may have broken. `StartReads` takes `session-left.ts#overCommitted` as it stands, with its reason and not a boolean, so no new unit is added. The refusal in row 4 of the table no longer ends with git's act: "Nothing was written: [the record] stands as the chain's last stage committed it, and the chain gives it back first when you start it again. Send it again after that start." Row 1 of the table in `trail/phases/phase-2.md` now holds of a record with an open question too. Paths, in `chain-session-away.test.ts`: the question loose ("holds nothing of the stage's own commit"), committed after an away stage ("refuses a word given after the way back") and committed under a refused commit ("takes no word and commits no change of the route"), each with the answer refused or the start taken; an open question of the batch, one that parks and a record that does not read (`chain-start-refusal.test.ts`, "takes a start that has the records to look at first"); neither state, where each wait stands as before (that file, "refuses a record that holds an open question of its batch"). The mutants of the start's condition, of the read the daemon hands it and of the refusal's words are red. Cases that drive another program: `apps/desktop/test/chain-session-away.test.ts` "holds nothing of the stage's own commit", "refuses a word given after the way back" and "takes no word and commits no change of the route": the acts and the reads stand on the waits the round's statement names, and the answers added stand beside the words of those cases; none in `apps/desktop/test/chain-start-refusal.test.ts`
```

### 3. After an away stage, a rename of the branch stops the chain over the row Owlery wrote itself, as a change the agent may have made

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/cut-commit.ts:138`, `apps/desktop/src/daemon/word-tries.ts:115`
evidence: executed `node scripts/test-in-electron.mjs test/tmp_r3.test.ts` at the target (*Probes*, row 1, the cases R1 and R2); read `apps/desktop/src/daemon/daemon-branch-follow.ts:229`, `apps/desktop/src/daemon/daemon-chain-run.ts:414`
regression: round-2#1
recurs: round-2#1
```

The unit is the state again. A rename writes the branch's new name into `routing.md` and leaves its commit to the pass over the words, which the state now holds until the chain's next start. That start stops over `routing.md` before it comes to the commit of the name.

Why it matters: Owlery blames the agent for its own write and asks the person to commit it. Both ways were run. In the first the person renames the branch by hand with `git branch -m` while a stage runs, which is itself what makes the stage end away. In the second they rename the work item in the window after an away stage. The view says that the name waits for the chain's next start. The start says that `routing.md` holds a change no commit holds, "commit what is yours, take back the rest". A person who commits it goes on. One who takes it back, since they did not write it, meets the refusal that no directory names the branch.

```text
apps/desktop/src/daemon/cut-commit.ts, in `finishCut`: leave the work item's `routing.md` out of `loose` where its text is
the head's with the branch's row alone rewritten, `routing-declaration.ts#withBranch(<the head's text>, branch) === <the
worktree's text>`. The run commits the name right after (`daemon-chain-run.ts`, `this.word.commitName`). A session that
rewrote that row to the work item's own branch wrote what Owlery would.
```

A case beside "has neither a step marked while the stage ran" owes it: a rename in the window after an away stage, after which one start commits the name and the chain goes on. This change was not tried.

```aicd
verdict: deferred #2006
answer: The chain of findings stands at its third finding, so from round 3 on a fix pass takes the open `must` findings alone (`CLAUDE.md` *Review*, and the stop row in `frame/plan.md` *Judgments of the run*). Committing the row goes on. The limit is a line of #2006, `gaps.md` *Not done* names it, and `changelog.md` now says that the chain can name `routing.md` over the name Owlery itself wrote, and to commit it.
```

## Confirmations

```aicd
confirms: round-2#1
```
What holds: neither of the two ways of round 2 commits the forged ruling any more, run again with its probe. A mark made during the stage, with a forged decision left loose beside it, stays loose for the four seconds after the way back, the start stops twice and names the file, and the head holds no ruling of the session's. A mark given after the way back is refused with nothing written, and the start then gives the head back what the session had committed. The state is stored before anything else of the stage (`apps/desktop/src/daemon/daemon-chain-stage.ts:427`), and the next daemon reads it. The decision no longer says "Owlery put it back" of an away stage. A mark that the session itself took into its commit survives the give-back (the case M1). Findings 1 to 3 are what the state and its stop leave.

```aicd
confirms: round-2#2
```
What holds: a cut build's stop ends with the person's commit that takes the session's back, though a mark that Owlery committed stands beside it, run again with round 2's probe: the chain built the phase and rested, and the mark is at the head as `taken`. The sentence names the act. The breaks of *Probes*, row 4, are red. A head that no longer holds the first stop's is judged afresh, and a second cut build starts with a new kept read, which holds no `stopped` (`apps/desktop/src/daemon/run-files-kept.ts:49`).

What matched: the table of states in `trail/phases/phase-2.md`, row by row, but for findings 1 to 3. Row 1: the refusals, the waits of a word and of a route's change, and the merge's wait each end at the next start. "Continue chain" is offered in every stopped chain, at a cleared head and under a route with no inspection too (`apps/desktop/src/shared/new-inspection.ts:64`), and a chain that rests on a usage limit has "Start now". Row 2: a `routing.md` that names no branch now refuses the start with the file to put right, twice, where round 2 met the advice to rebuild the branch. Row 3: a rebase that the person finishes is given back and told. Row 6 as above. Row 7 stays as it was before the work, which `changelog.md` says.

What matched: the merge `dd332332e`. The two readings of "something may be owed" are kept apart: a kept commit with a record to give back holds a merge, and does not count as words owed to a person (`apps/desktop/src/daemon/cut-stage-files.ts:366`). After the work merged, no start comes, so that act gives the worktree its text first and asks neither question of a cut build nor of the state. `UNRULED_SUBJECT` is one of Owlery's own subjects, so such a commit settles nothing. `daemon-word.ts` takes both sides' lines. `4b79101fc` is git's own merge, and no record of this work item is contradicted by what came in.

What matched: the seams. The state is set, held and ended in three subjects, each with a case that acts in between, and a daemon that ends stands between two of them in one. The pull request merged by hand ends the state in the module's own case. `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` prints no line, so no case is judged by it.

One subject: `apps/desktop/src/daemon/daemon-word.ts` holds the person's word, from its write to its commit, and the five lines added ask whether it may be written now.

One subject: `apps/desktop/test/cut-commit.test.ts` holds the finishing of a kept commit at the chain's next start, and the case added is the look that comes before it.

Cases that drive another program:

- `apps/desktop/test/chain-session-away.test.ts` "has neither a step marked while": the mark stands on the session at work, which asks for it and waits for the answer; the switch back and the change of the route stand on the chain stopped, shown reached by the wait at line 197; the reads of what waits stand on the lists that carry both, shown reached by the waits at lines 201 and 205; the person's commit stands on the second stop, shown reached by `ended` at line 208; the last reads stand on the route's commit and the chain at rest, shown reached by the waits at lines 214 and 215
- `apps/desktop/test/chain-session-away.test.ts` "refuses a word given after the way back": the switch back and the words stand on the chain stopped, shown reached by the wait at line 230; the reads and the last word stand on the chain at rest, shown reached by `ended` at line 235
- `apps/desktop/test/chain-session-away.test.ts` "takes no word and commits no change of the route": the checkout, the word and the route's change stand on the chain stopped, shown reached by the wait at line 251; the read of what waits stands on the wait at line 256; the reads after the start stand on the waits at lines 259 and 260
- `apps/desktop/test/chain-session-records.test.ts` "stops the chain with why where the record cannot be written back": the second start, and the checkout before the third, stand on the chain stopped, shown reached by the wait at line 153; the reads after them stand on the chain's end, shown reached by `ended` at lines 165 and 168
- `apps/desktop/test/chain-start.test.ts` "parks a running chain where the record holds an open question": the write of the question stands on round 1 at work, shown reached by the wait at line 620; the reads stand on the chain parked, shown reached by the wait at line 623
- none in `apps/desktop/test/chain-store.test.ts`
- none in `apps/desktop/test/cut-commit.test.ts`
- none in `apps/desktop/test/cut-stage-files.test.ts`
- none in `apps/desktop/test/session-left.test.ts`
- none in `apps/desktop/test/session-record.test.ts`
- none in `apps/desktop/test/word-tries.test.ts`

## Nits

| What differs | Location |
|---|---|
| A blank line stands between the rows H3 and H4, so H4 and H5 are no rows of the table and read as running text | `agentory/threads/1798318086-a-session-writes-no-ruling-in-owlerys-name/frame/design.md` *Data & interfaces* |

## Not judged

| What | Why | Who answers |
|---|---|---|
| The whole suite at the head | `gaps.md`, *Not verified* | the broad run |
| The change proposed in finding 3 | not run | the next round, or the issue it goes to |

## Probes

The probe file was written for the round in a clone at the target. It drove the chain of a real daemon on real git, with the stand-in session. Its first six cases are round 2's.

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/tmp_r3.test.ts`: round 2's six cases; a question of the session's left loose (Q1) and committed (Q2), with an away stage, then two starts, two presses of "Continue chain" and two answers; a rename by hand during the stage (R1) and in the window after it (R2); a mark before the session's commit of the record (M1) and after it (M2), with an away stage | Round 2's cases hold. Finding 2 at Q1 and Q2, finding 3 at R1 and R2, finding 1 at M2. At M1 the mark is kept and the ruling is given back |
| The same file with `-t "Q3"`: the session commits a question, a hook refuses the stage's commit once, the person takes Owlery's text out of the worktree | Finding 2: the start and the answer refuse each other, twice |
| The same file with `-t "Q\|M2"` in a copy of the clone that holds the changes proposed in findings 1 and 2 | Q1 stops and names `decisions.md`; Q2 and Q3 give the file back and rest at the route's end; M2's stop names the session's commit too |
| `agentic mutate apps/desktop/src/daemon/cut-stage-files.ts --cwd apps/desktop --replace 'const settled = new Set((await others(until, head)).flatMap(({ paths }) => paths));' 'const settled = new Set<string>();' --replace 'if (kept.stopped !== until) keepRunFiles' 'if (false) keepRunFiles' --tests "node scripts/test-in-electron.mjs test/cut-stage-files.test.ts"` | 2 mutants, 2 red |
| `agentic mutate apps/desktop/src/daemon/word-tries.ts --cwd apps/desktop --replace 'runs.works \|\| runs.recordsLeft === true \|\|' 'runs.works \|\|' --tests "node scripts/test-in-electron.mjs test/chain-session-away.test.ts"` | 1 mutant, 1 red at "has neither a step marked while the stage ran" |
