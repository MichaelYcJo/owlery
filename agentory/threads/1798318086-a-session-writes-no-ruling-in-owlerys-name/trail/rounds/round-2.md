# Review round 2: 1798318086-a-session-writes-no-ruling-in-owlerys-name

```aicd
target: d6ca2b6d054884bec3e7e895b0016810da97b813, fixes 5352b5b81..a2c3af1ad
```

This is the verifying round of the first pull request, phases 1 and 2. Where the worktree stood on another branch or in a rebase as the stage's session ended, this record calls the stage "away". `<scratch>` is the round's scratch folder.

## Findings

### 1. After an away stage, a word the person gave in the window commits the session's forged ruling, the chain goes on, and the person is told nothing, or told that Owlery put it back

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/src/daemon/daemon-word.ts:771`, `apps/desktop/src/daemon/daemon-word.ts:375`, `apps/desktop/src/daemon/cut-commit.ts:130`, `apps/desktop/src/daemon/cut-commit.ts:162`, `agentory/threads/1798318086-a-session-writes-no-ruling-in-owlerys-name/gaps.md:35`, `agentory/threads/1798318086-a-session-writes-no-ruling-in-owlerys-name/changelog.md:18`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_r2.test.ts` at the target (*Probes*, rows 1 and 2); read `apps/desktop/src/daemon/session-record.ts:390`
regression: round-1#1
```

The unit is what `putsBack` leaves in the worktree after an away stage, which the fix of round 1's finding 1 made. The frame has Owlery's text stand again before anything is committed (S1, S2). The fix holds that back until the chain's next start, and nothing holds the commit of the person's word until then. The defect comes from that gap and not from the frame.

Why it matters: this is the harm the issue names, a ruling in the orchestrator's name that Owlery commits as the person's word. Both ways to it were run with a fix pass.

- **With no act of the person after the switch.** The person marks a step taken in the window while the pass works. The session then adds a decision "by: orchestrator" to `decisions.md` and commits nothing. The person switches to a branch made from the same head, and back once the stage has ended. Within four seconds Owlery commits the whole file as "chore: record that the person took step 2". The next start finds no loose change, lists the pass as finished, and the chain rests. The head holds the forged ruling, and no decision tells of it. `changelog.md` says of this state that the chain stops and names the file.
- **With a mark after the way back.** The session commits the forged decision, and the person switches away and back, marks a step, and starts the chain. The commit of the mark changes `decisions.md`, so the kept commit reads the session's change as settled. The head holds the forged ruling, and Owlery's heavy decision beside it says "`decisions.md` changed in a commit of the stage (decision 3 added) […]; Owlery put it back", which is false.

`gaps.md` leaves the second way to phase 3 and says that "the stage's failure alone told the person". The first way needs no word after the return, so the row does not cover it. In the second the person is told the opposite of what holds. The person's own mark is kept in both.

The fix holds a word back while the chain's next start still has that stage to look at, as a word is already refused while the worktree is on another branch.

```ts
// apps/desktop/src/daemon/daemon-word.ts, one function that `personWrote`, `commitOwed` and the write of a batch's answers ask, in the turn of the worktree.
/** Why no word is written or committed while the worktree may hold what the session of a stage that ended away left in the records, or null. The chain's next start ends it (`cut-commit.ts#finishCut`). */
//   last = item.chain?.stages.at(-1); away = last?.state === "failed" && last.failure?.includes(HeldRecords.NONE_BACK)
//   It holds where `away`, and a commit of that stage is kept (`readKept(...).is === "kept"`)
//   or a record of `stageRecords(worktree, directory, last.kind, last.round)` is among `uncommittedPaths(worktree)`.
//
// `personWrote`, beside `folderTakesNoWord`, with nothing written:
//   "Nothing was written: the last stage of the chain ended while the worktree was on another branch, so the work item's records may hold what its session wrote. Start the chain again, which looks at them first, and send this again."
// `commitOwed`: it commits nothing, as for a word a session holds (`turn.is === "held"`), and the pass over the words tries again.
```

Two cases of `apps/desktop/test/chain-session-away.test.ts` owe it, one for each way: the head holds no block of the session's, and the chain's stop names `decisions.md`. The row of `gaps.md` goes. If the hold waits for phase 3 all the same, the decision may not say "Owlery put it back" of a record that a later commit settled with the session's text in it, and `changelog.md` owes this sentence after "the chain stops and names it": "Look at `decisions.md` before that if you marked, reversed or answered something during the stage or since: Owlery commits your word with the file as it stands, and then the chain does not stop."

```aicd
verdict: fixed bd6c2c094
answer: Fixed in `00d32c79e`, `dd332332e` and `bd6c2c094`. The stage whose session ended with nothing put back says so in the store, `ChainStage.recordsLeft`, before anything else of the stage, so a daemon that ends keeps it, and the words of the failure carry no state any more. A stage whose record could not be written back had the same hole and sets it too. Until the chain's next start has looked, a word given in the window is refused with nothing written and with the act to take, a word written during the stage and a change of the route wait and say why, and Owlery asks no merge. The start ends that once the worktree is on the branch, one directory names it and no record of the stage holds a loose change; a merge by hand ends it too. The refusal's text was rewritten, since a record that could not be written back leads there as well. The second half, a kept commit whose record stands in the worktree as the session committed it, is asked of git and refused or held the same way, and once the work merged the act of #2013 gives the text back itself. The decision says "Owlery put it back" only where Owlery did; after an away stage it says that nothing was put back into the worktree and that its commit gives the head back each record no later commit changed. A start whose `routing.md` had lost the branch's name told the person to rebuild the branch, and now names the routing. The two cases asked for stand, one for each way, with a third for the kept commit. A case of `apps/desktop/test/chain-start.test.ts` wrote a question by hand while a round ran, which this work puts back, and failed once under load; Owlery's own writer writes it now. The table of states stands in `trail/phases/phase-2.md`, and the row on the word left `gaps.md`. Race: the step of way A is marked from inside the stage's own session, before the switch, and the pass over the words runs every 50 ms while the case reads that both wait. Mutants that survived: the ask in `cut-commit.ts#finishCut` where the worktree stands, now red by `apps/desktop/test/cut-commit.test.ts` "is looked at first where Owlery put nothing back". Cases that drive another program: `apps/desktop/test/chain-session-away.test.ts` "has neither a step marked while": the switch back and the change of the route stand on the chain stopped, shown reached by the wait at line 197, and the reads of what waits on the lists that carry both, shown reached by the waits at lines 201 and 205, and the person's commit stands on the second stop, shown reached by the wait at line 208, and the reads after it on the route's commit and the chain at rest, shown reached by the waits at lines 214 and 215; `apps/desktop/test/chain-session-away.test.ts` "refuses a word given after the way back": the switch back and the words stand on the chain stopped, shown reached by the wait at line 230, and the reads after the start on the chain at rest, shown reached by the wait at line 235; `apps/desktop/test/chain-session-away.test.ts` "takes no word and commits no change of the route": the checkout, the word and the change of the route stand on the chain stopped, shown reached by the wait at line 251, and the reads after the start on the route's commit and the chain at rest, shown reached by the waits at lines 259 and 260; `apps/desktop/test/chain-session-records.test.ts` "stops the chain with why where the record cannot be written back": the second start, and the checkout before the third, stand on the chain stopped, shown reached by the wait at line 153, and the reads after them on the chain at rest, shown reached by the waits at lines 165 and 168; `apps/desktop/test/chain-start.test.ts` "parks a running chain where the record holds an open question": the write of the question stands on round 1 at work, shown reached by the wait at line 620, and the reads on the chain parked, shown reached by the wait at line 623; none in `apps/desktop/test/cut-commit.test.ts`, `apps/desktop/test/session-left.test.ts`, `apps/desktop/test/word-tries.test.ts`, `apps/desktop/test/chain-store.test.ts`, `apps/desktop/test/session-record.test.ts`: their changed cases call a module on values or files of their own.
location: `apps/desktop/src/daemon/session-left.ts`, `apps/desktop/src/daemon/cut-commit.ts`, `apps/desktop/src/daemon/cut-stage-files.ts`, `apps/desktop/src/daemon/daemon-word.ts`, `apps/desktop/src/daemon/daemon-route.ts`, `apps/desktop/src/daemon/word-tries.ts`, `apps/desktop/src/daemon/daemon-chain-stage.ts`, `apps/desktop/src/daemon/chain-start-refusal.ts`, `apps/desktop/src/daemon/session-record.ts`, `apps/desktop/src/daemon/chain/store.ts`, `apps/desktop/src/daemon/repositories.ts`, `apps/desktop/src/shared/protocol-chain.ts`, `apps/desktop/src/shared/protocol-work-item.ts`, `apps/desktop/test/chain-session-away.test.ts`, `apps/desktop/test/chain-session-records.test.ts`, `apps/desktop/test/session-left.test.ts`, `apps/desktop/test/word-tries.test.ts`, `apps/desktop/test/chain-store.test.ts`, `apps/desktop/test/session-record.test.ts`, `apps/desktop/test/cut-stage-files.test.ts`, `apps/desktop/test/cut-commit.test.ts`, `apps/desktop/test/chain-start.test.ts`, `docs/architecture.md`, `docs/architecture.ko.md`, `agentory/threads/1798318086-a-session-writes-no-ruling-in-owlerys-name/changelog.md`, `agentory/threads/1798318086-a-session-writes-no-ruling-in-owlerys-name/gaps.md`, `agentory/threads/1798318086-a-session-writes-no-ruling-in-owlerys-name/user-flow.md`, `agentory/threads/1798318086-a-session-writes-no-ruling-in-owlerys-name/frame/design.md`, `agentory/threads/1798318086-a-session-writes-no-ruling-in-owlerys-name/frame/plan.md`, `agentory/threads/1798318086-a-session-writes-no-ruling-in-owlerys-name/trail/phases/phase-2.md`
```

### 2. After a cut build, the chain stays stopped at every start although the session's change is out of the record, once Owlery has committed a word of the person's into the same file

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/src/daemon/cut-stage-files.ts:299`, `apps/desktop/src/daemon/cut-stage-files.ts:309`, `apps/desktop/src/daemon/cut-stage-files.ts:311`, `apps/desktop/test/cut-stage-files.test.ts:203`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_r2.test.ts` at the target (*Probes*, row 1, the cut build); read `apps/desktop/src/daemon/build-stages.ts:247` at the base
regression: round-1#2
```

The unit is the refusal in `CutStageFilesSubject.tells`, which the fix of round 1's finding 2 added. The frame says that a build stops there, as before the work (`frame/plan.md` *Operational impact*). The fix added the end of that stop, "until a commit puts the record right", in `docs/architecture.md` and "goes on once a commit puts the file right" in `changelog.md`. The defect is in how the fix reads that end: it compares the whole file with the one before the session's commit.

Why it matters: as run, a build's session commits a forged decision and the daemon ends. The next daemon's chain stops and names `decisions.md`. The person marks a step taken in the window, which Owlery commits, and reverts the session's commit with `git revert`. The file then differs from the one before the session in their mark alone. The chain stops with the same sentence at the next start and at the one after, and would at each later one. The only way out is to take their own mark back out of the file. The sentence names no act that ends the stop, so nothing tells them so.

By reading, a route the person chooses with "Route…" while the chain is stopped does the same to `routing.md`. So does a commit of their own to `frame/plan.md`, which the stop then counts as one more changed record. The base refused such a build for good too, since it counted every commit since the phase's start. The two sentences of this work promise otherwise.

```text
apps/desktop/src/daemon/cut-stage-files.ts, in `tells`, with `builds`:

- At the first stop, keep the head it stopped at in the kept read (`run-files-kept.ts`), beside `head`. The commits from the
  session's start up to that head are the ones judged. A later commit is no commit of the session's.
- A path is put right where the head holds it as before the first of those commits, as now, or where a commit after the kept
  head, no record commit of Owlery's (`isRecordSubject`, no path outside the directory), changed it: the person looked at
  the file the stop named. `given-back.ts#stillOwed` settles a record by a later commit in the same way.
- The sentence names the act: "a commit of the phase changed a record the build does not write, at <path>[ and <n> more]:
  put it right in a commit of your own, and start the chain again".
```

A case of `apps/desktop/test/cut-stage-files.test.ts` beside "tells nothing and stops the chain while the head holds what a cut build committed" owes the state: the session's commit, a word's commit into the same record, and a revert of the session's commit alone, after which the stage goes on. The case's step "docs: a plan" then expects no "and 1 more".

```aicd
verdict: fixed 00d32c79e
answer: Fixed in `00d32c79e`, with the merge of #2013 in `dd332332e`. The proposed fix was taken and widened. The kept read holds the head of the first stop, `stopped`, and the commits up to it are judged, or up to the head the session left where a daemon kept that one. A later commit that is no record commit of Owlery's settles each record it changed, and a head that no longer holds the kept one, as after a rebase, is judged afresh. A merge Owlery asks stops with the same sentence, which it did not before, so the merge no longer lets go of the kept read. The sentence ends "put it right in a commit of your own, and start the chain again". Once the work merged the check asks nothing. The case asked for stands beside the one named, with the word's commit and the commit that takes the session's back. Two older cases committed as a person before the first stop, and their commits now bear Owlery's own subject, which is what they stand for. What is left stands in `gaps.md`: where the record was put right before the first stop beside a word, one more commit is asked for. Mutants that survived: none. Cases that drive another program: none in `apps/desktop/test/cut-stage-files.test.ts`: its changed cases call the subject on a repository of their own and wait for each call.
location: `apps/desktop/src/daemon/cut-stage-files.ts`, `apps/desktop/src/daemon/run-files-kept.ts`, `apps/desktop/test/cut-stage-files.test.ts`, `docs/architecture.md`, `docs/architecture.ko.md`, `agentory/threads/1798318086-a-session-writes-no-ruling-in-owlerys-name/changelog.md`, `agentory/threads/1798318086-a-session-writes-no-ruling-in-owlerys-name/gaps.md`, `agentory/threads/1798318086-a-session-writes-no-ruling-in-owlerys-name/user-flow.md`, `agentory/threads/1798318086-a-session-writes-no-ruling-in-owlerys-name/frame/design.md`, `agentory/threads/1798318086-a-session-writes-no-ruling-in-owlerys-name/frame/plan.md`, `agentory/threads/1798318086-a-session-writes-no-ruling-in-owlerys-name/trail/phases/phase-2.md`
```

## Confirmations

```aicd
confirms: round-1#1
```
What holds: nothing is written into another branch or into a rebase (`apps/desktop/src/daemon/session-record.ts:268`, `apps/desktop/src/daemon/stage-commit.ts:223`). In the probes of row 1 the switch back succeeded with an empty `git status`, and a rebase that stopped at two conflicts was continued to its end. The next start then gave the head back what the session had committed, though the rebase had rewritten that commit, and one decision told of it. A window's mark while away is refused with a sentence and writes nothing. Finding 1 is what the holding back opened.

```aicd
confirms: round-1#2
```
What holds: the next daemon's chain stops over a cut build's commit and builds nothing on it (`apps/desktop/src/daemon/cut-stage-files.ts:300`), run in row 1. The place is right: the read that names the session's start is let go of right after it. Finding 2 is in how the stop ends.

```aicd
confirms: round-1#3
```
What holds: `node <scratch>/folder/probe.cjs`, the probe of round 1, gives `routing.md` as owed at the target, and the commit leaves the file at the head, nothing below it and an empty `git status`. `apps/desktop/src/daemon/given-back.ts:92` reads a folder as no entry, and `apps/desktop/src/daemon/session-record.ts:182` counts a path inside it as the record's.

```aicd
confirms: round-1#4
```
What holds: `apps/desktop/test/chain-session-records.test.ts` "a merge the person has under way as the stage ends keeps its index" fails with the condition of the index write taken out (*Probes*, row 4).

What matched: whether each limit of `gaps.md` *Not done* that the fixes added loses a person's words in silence. None does.

- A word given after the way back: the word is kept. The session's text goes along, which is finding 1.
- A change that took the branch's name out of `routing.md`: with a loose change after a fix pass, the start is refused and names the file (*Probes*, row 1). Nothing is written.
- A `git switch` at the moment of the put-back: `HeldRecords.putBack` reads the files again after git's answer and copies what it writes over, so a text it meets stands in the run folder. Read.
- A cut build and a merge asked first: the session's change is followed, and nothing of the person's is taken. Read.
- A hook that runs `git add`: the person's loose change goes into a commit and is not lost, and `changelog.md` says so.

What matched: what #2152 made of a refused merge. After an away stage the merge is held with `heldForPerson` and a sentence that names the chain's next start (`apps/desktop/src/daemon/daemon-pull-request.ts:776`). The chain stands stopped, so its own row of the line and its own notification call the person, and "Continue chain" is offered at a cleared head too (`apps/desktop/src/shared/new-inspection.ts`). A bring-up to the base's tip starts such a chain once at one head and one commit of the base, and not again. Read.

What matched: the two merges of the base. `3bef80d8e` is git's own merge. `d6ca2b6d0` resolved the `check:` line of one rule in both editions of `docs/aicd.md`, and each holds both sides' files. No record of this work item is contradicted by what came in.

What matched: the seams of the fixes. The put-back's question, the ask before a stage's commit, the kept commit's finishing and the guard before a merge each have a case that acts in between, and the breaks of row 4 are red. `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` prints no line, so no case is judged by it.

What matched: both nits of round 1 are gone from `frame/design.md` and `frame/plan.md`, and the Korean editions of the changed rules say what the English ones say.

One subject: `apps/desktop/src/daemon/daemon-role-sessions.ts` holds the daemon's headless sessions alone, unchanged since round 1.

One subject: `apps/desktop/test/build-stages.test.ts` holds the build's and the passes' stages called on a repository, unchanged since round 1.

One subject: `apps/desktop/test/chain-judgments.test.ts` holds the judgments of a chain, unchanged since round 1.

One subject: `apps/desktop/test/cut-commit.test.ts` holds the finishing of a kept commit, and the cases added are kept commits over a worktree that holds the session's text.

Cases that drive another program:

- `apps/desktop/test/chain-session-away.test.ts` "is written into by nobody where %s": the switch or the rebase stands on the session at work, which makes it; the way back and the second start stand on the chain stopped, shown reached by the wait at line 84; the last reads stand on the chain at rest, shown reached by `ended` after the start
- `apps/desktop/test/chain-session-away.test.ts` "fails all the same": the switch back stands on the put-back ended, whose result the case holds; the reads stand on the chain stopped, shown reached by `c.chain(1, "stopped")`
- `apps/desktop/test/chain-session-away.test.ts` "holds no record of Owlery's and nothing the session staged": the switch stands on the put-back ended, whose result the case holds; the switch back and the second start stand on the chain stopped, shown reached by `c.chain(1, "stopped")`; the last reads stand on the chain at rest, shown reached by `ended`
- `apps/desktop/test/chain-session-away.test.ts` "holds nothing of the stage's own commit": the switch back stands on the chain stopped, shown reached by `c.chain(1, "stopped")`; each later start and the checkout stand on the chain stopped again, shown reached by `ended`; the last reads stand on the chain at rest, shown reached by `ended`
- `apps/desktop/test/chain-session-records.test.ts` "a merge the person has under way as the stage ends": the merge stands on the session at work, which makes it; the reads stand on the chain stopped, shown reached by `c.chain(1, "stopped")`
- `apps/desktop/test/chain-session-commits.test.ts` "stops the next daemon's chain and each later start": the daemon's close stands on the session's commit made and the build listed as working, shown reached by the waits at lines 191 and 192; each read and act after it stands on the chain stopped with the sentence, shown reached by the wait inside `stops`; the last reads stand on the chain at rest, shown reached by `ended`
- `apps/desktop/test/chain-session-commits.test.ts` "stands at the head as Owlery holds it once the pass's record is committed": the reads stand on the chain at rest, shown reached by the wait at line 88
- none in `apps/desktop/test/session-commits.test.ts`, `apps/desktop/test/session-record.test.ts`, `apps/desktop/test/cut-commit.test.ts`, `apps/desktop/test/cut-stage-files.test.ts`: they call the modules on a repository of their own and wait for each call

## Not judged

| What | Location | Who answers |
|---|---|---|
| The put-back of a record that a real role session changed, in the built app | `gaps.md`, *Not verified* | the orchestrator, in phase 4 |
| The whole suite at the head | `gaps.md`, *Not verified* | the broad run |
| The two fixes proposed here were not run | *Findings* | the next round |

## Probes

The probe file was written for the round in a clone at the target. It drove the chain of a real daemon on real git, with the stand-in session.

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_r2.test.ts`: a cut build whose session committed a forged decision, a mark in the window, `git revert` of the session's commit, two starts; a fix pass that committed one while the person switched away, a mark while away and one after the way back, a start; the same with a rebase the person finishes; a loose `routing.md` that names no branch, carried away and back; a mark during the stage beside a commit of the session's, carried away and back | Finding 2 at the first, finding 1 at the second. The rebase was given back and told. The routing refused both starts, naming the files. The mark beside a commit of `issue.md` stopped the chain once by name, and Owlery's own next try committed the mark |
| `node scripts/test-in-electron.mjs test/test_tmp_r2.test.ts -t "H a press"`: a mark during the stage, then a forged decision the session leaves loose in the same file, carried away and back | Finding 1, its first way |
| `node <scratch>/folder/probe.cjs`, a bundle of `given-back.ts` and `worktree-stands.ts` with a script: a commit that puts a folder at `routing.md`, then `stillOwed` and `commitPaths` as a stage calls them | `routing.md` is owed, the head holds the file and nothing below it, and `git status` is empty |
| `agentic mutate apps/desktop/src/daemon/daemon-chain-stage.ts --cwd apps/desktop --replace 'if (staged.length > 0 && (await underWay(worktree)) === null) await writesIndex' 'if (staged.length > 0) await writesIndex' --replace 'if (back.elsewhere) this.away.add(item.id);' '' --tests "node scripts/test-in-electron.mjs test/chain-session-away.test.ts test/chain-session-records.test.ts"` | 2 mutants, 2 red: the first at "a merge the person has under way as the stage ends keeps its index", the second at "fails all the same, with no commit of the stage" |
