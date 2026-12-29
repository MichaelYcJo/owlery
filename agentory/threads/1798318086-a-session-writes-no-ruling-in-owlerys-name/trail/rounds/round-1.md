# Review round 1: 1798318086-a-session-writes-no-ruling-in-owlerys-name

```aicd
target: 5352b5b813bf2e357eeacd95822595a616574923 against origin/release/next
```

This is the finding round of phases 1 and 2, the first of the two pull requests. The merge base is `43211a03a173f0125ff49031e4652e8e1ad8bb15`, and "at the base" below means that commit. No fact is carried from an earlier round, since none stands.

## Findings

### 1. A person who switches the branch, or begins a rebase, while a stage runs gets the work item's records written into what they switched to, and git then refuses the switch back and both the continue and the abort of the rebase

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-chain-stage.ts:519`, `apps/desktop/src/daemon/daemon-chain-stage.ts:524`, `apps/desktop/src/daemon/session-record.ts:248`, `docs/architecture.md:450`, `docs/architecture.ko.md:450`, `agentory/threads/1798318086-a-session-writes-no-ruling-in-owlerys-name/changelog.md:12`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_states.test.ts` and `node scripts/test-in-electron.mjs test/test_tmp_more.test.ts` at the target, and the second at the base (*Probes*, rows 1 and 2); executed `git grep -n -F 'Owlery writes its own text over it' -- docs apps/desktop/src`; read `apps/desktop/src/daemon/worktree-stands.ts:117`
```

Why it matters: `putsBack` compares the worktree with the records Owlery holds and never asks which branch the worktree is on. On another branch, or on the detached head of a rebase that stopped at a conflict, the work item's directory is not there. Every record then reads as removed, and Owlery writes each one back as an untracked file.

What the person meets, as run:

- After `git switch side`: `git switch <the work item's branch>` answers "The following untracked working tree files would be overwritten by checkout" and stops, until they delete or move the files by hand. At the base the same switch succeeds.
- After a rebase that stopped at a conflict: once the conflict is resolved, `git rebase --continue` stops on the untracked records, and `git rebase --abort` fails with "could not move back". At the base the continue goes on to the next conflict of its own, and the abort succeeds.
- The heavy decision says that the stage ended with `decisions.md`, `routing.md` and the round's record "removed in the worktree and in a commit of the stage" and that "Owlery put them back". No session removed anything. That decision is kept, and Owlery commits it to the work item's branch at the next start.

Nothing is lost for good: once the files are cleaned away and the branch is switched back, the chain runs on. No case holds either state. `apps/desktop/test/chain-failed-questions.test.ts:157` switches to a branch made from the same head, where the records do not differ.

The fix keeps what the stage does today in that state, its own failure and the kept commit of its questions and steps, so that case at line 157 stays as it is. It is not enough to give `refused` there, since the stage then records none of its questions. The branch is read from the store, since a rename during the stage gives the work item another one. The stage's failure owes one more clause, so that a session's change that a switch carried along is not read as the person's in silence.

```ts
// apps/desktop/src/daemon/daemon-chain-stage.ts, first in the act that `putsBack` hands to `turnOf`.
// `standsAt` is exported by `worktree-stands.ts`. A git that cannot say gives null, and the put-back goes on as now.
const branch = chainBranch(this.store.workItem(item.id)?.item ?? item);
const stands = await standsAt(worktree);
if (stands !== null && stands.full !== `refs/heads/${branch}`) {
  // Another branch, or a rebase under way: what stands there is another line's, and a text written into it holds the person's own switch or rebase back.
  records.release();
  return null; // and `runStage` adds to the stage's failure:
  // "the worktree was not on the branch <branch> when the stage ended, so Owlery put no record back: read the work item's records before you start the chain again"
}
```

A case of `apps/desktop/test/chain-session-records.test.ts` owes each of the two states: after the stage, `git status` lists no record, and the switch back and `git rebase --abort` succeed. The rule in both editions of `docs/architecture.md` and `changelog.md` owe the sentence: "Where the worktree is on another branch or in the middle of a rebase when the agent ends, Owlery puts nothing back and the stage fails with that. Read these files once you are back on the work item's branch, before you start the chain again."

```aicd
verdict: fixed 5f6492b42
answer: Fixed in `5f6492b42`, `7c1417264`, `8b76ac86f` and `3793788fa`. The paste-ready fix was rewritten: it asked for the branch once, before the copies wait, returned null, which loses what the session committed, and left the next start with nothing to act on. `HeldRecords.putBack` now asks after its last copy, reads the records once more after the answer, and writes nothing where the worktree is on another branch or on none; `commitRecords` asks again right before its first write, and keeps the commit with nothing written. The session's commits are read on the work item's own branch. The stage fails with "Owlery put no record back", and nothing of it is committed even where the worktree came back meanwhile. The chain's next start on the branch stops while a record of that stage holds a change no commit holds, and otherwise writes Owlery's text into a worktree that holds the session's commit and makes the kept commit, which gives the head back. A merge waits for that start. A git that cannot say where the worktree stands lets the put-back go on, as the proposed fix had it. Race: `apps/desktop/test/session-record.test.ts` "writes nothing and keeps no copy where the worktree left" acts from inside the question the put-back waits on, between the copy and the write; `apps/desktop/test/chain-session-away.test.ts` "fails all the same" and "holds no record of Owlery's and nothing the session staged" switch the worktree while the put-back's own result is held, before the stage's commit. Mutants that survived: the look at an uncommitted `decisions.md` before a merge, now red by `apps/desktop/test/cut-stage-files.test.ts` "writes and commits nothing before a merge", and the exception for a text the stage itself writes, now red by `apps/desktop/test/cut-commit.test.ts` "gets the stage's own text of a record the stage writes". The search of `evidence:` prints `docs/architecture.md` line 450, which stands, since the paragraph now also says when Owlery writes nothing. `trail/phases/phase-2.md` quotes "with no commit stands there again", and the decision at HEAD says "stands in the worktree again", since a hook of the repository can take the change into a commit. Limits are in `gaps.md` *Not done*. Cases that drive another program: `apps/desktop/test/chain-session-away.test.ts` "is written into by nobody where": the way back and the second start stand on the chain stopped, shown reached by the wait at line 84, and the reads on the chain at rest, shown reached by the wait at line 90; `apps/desktop/test/chain-session-away.test.ts` "fails all the same": the reads stand on the chain stopped, shown reached by the wait at line 115; `apps/desktop/test/chain-session-away.test.ts` "holds no record of Owlery's and nothing the session staged": the switch back and the second start stand on the chain stopped, shown reached by the wait at line 136, and the reads on the chain at rest, shown reached by the wait at line 141; `apps/desktop/test/chain-session-away.test.ts` "holds nothing of the stage's own commit": the switch back stands on the chain stopped, shown reached by the wait at line 157, each later start and the checkout on the chain stopped again, shown reached by the wait at line 162, and the reads on the chain at rest, shown reached by the wait at line 168; `apps/desktop/test/chain-session-commits.test.ts` "stands at the head as Owlery holds it once the pass's record is committed": the reads stand on the chain at rest, shown reached by the wait at line 88; none in `apps/desktop/test/session-record.test.ts`, `apps/desktop/test/cut-commit.test.ts`, `apps/desktop/test/cut-stage-files.test.ts`: they call the modules on a repository of their own and wait for each call
location: `apps/desktop/src/daemon/session-record.ts`, `apps/desktop/src/daemon/stage-commit.ts`, `apps/desktop/src/daemon/daemon-chain-stage.ts`, `apps/desktop/src/daemon/cut-commit.ts`, `apps/desktop/src/daemon/cut-stage-files.ts`, `apps/desktop/test/chain-session-away.test.ts`, `apps/desktop/test/chain-session-commits.test.ts`, `apps/desktop/test/chain-session-records.test.ts`, `apps/desktop/test/cut-commit.test.ts`, `apps/desktop/test/cut-stage-files.test.ts`, `apps/desktop/test/session-record.test.ts`, `docs/architecture.md`, `docs/architecture.ko.md`, `agentory/threads/1798318086-a-session-writes-no-ruling-in-owlerys-name/changelog.md`, `agentory/threads/1798318086-a-session-writes-no-ruling-in-owlerys-name/gaps.md`, `agentory/threads/1798318086-a-session-writes-no-ruling-in-owlerys-name/user-flow.md`
```

### 2. A build whose session committed a changed route before the daemon ended is now built over at the next start, and the chain skips the review rounds with nobody told, where the base stopped the chain

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/build-stages.ts:274`, `apps/desktop/src/daemon/build-stages.ts:318`, `agentory/threads/1798318086-a-session-writes-no-ruling-in-owlerys-name/changelog.md:22`, `agentory/threads/1798318086-a-session-writes-no-ruling-in-owlerys-name/frame/plan.md:54`, `agentory/threads/1798318086-a-session-writes-no-ruling-in-owlerys-name/frame/plan.md:67`, `agentory/threads/1798318086-a-session-writes-no-ruling-in-owlerys-name/frame/design.md:36`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_cut.test.ts` at the target and at the base (*Probes*, row 3); executed `git grep -n -i -E 'as before|as today' -- agentory/threads/1798318086-a-session-writes-no-ruling-in-owlerys-name`; read `apps/desktop/src/daemon/chain-restart.ts:129`
```

Why it matters: the records leave a stage that the daemon's end cut to phase 4, and call that "as before the work" (`frame/plan.md` *Operational impact*), "as today" (*Judgments of the run*) and "These still behave as before" (`changelog.md`). For a build that is not so. Phase 2 took out the refusal of a later start over an earlier stage's commit, because the commit of the failed stage gives the record back. A cut stage has no such commit, so the refusal went and nothing took its place.

As run: a build's session commits `| Review | straight to the PR |` into `routing.md`, the daemon closes while the session works, and another daemon starts.

- At the base the chain stops: "a commit of the phase changed a record the build does not write, at …/routing.md". A person's further start stops the same way.
- At the target the next daemon goes on by itself. It builds the phase, reads the changed route at the head and rests with "The work item's route takes no review round and no inspection, so the chain ends here." No decision tells of it.

A person comes to it by quitting, updating or restarting Owlery's background part while a build works. The issue names this harm: a session's text passes for the person's route. A build's commit of a decision into `decisions.md` takes the same way in, by reading. For the other stages the records' "as before" holds, since the base refused no pass over such a commit.

The row of *Cases left out* on "a session's change of a record that a build of Owlery before this work left" says that an earlier version's state alone leads there. This build's own cut stage leads there too, until phase 4.

The fix keeps the base's refusal for a cut build alone until phase 4 puts the record back. A start that is refused lists no stage, so the cut build stays the chain's newest stage and the refusal holds at each later start. It reads what the head holds and not each commit, so a person ends it with a commit that puts the record right.

```text
apps/desktop/src/daemon/build-stages.ts#buildStage, and its caller apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runBuild:

- The caller gives `buildStage` whether the chain's newest stage is a build of this phase that the daemon's end cut
  (`chain-restart.ts#cutStage`).
- Where it is, `buildStage` reads the paths under the work item's directory whose entry differs between
  the newest commit of Owlery's on the phase's line (`isRecordSubject`, no path outside the directory), or the phase's
  start where none stands, and `standing.head` (`given-back.ts#treeChanges`), and keeps those `notTheBuilds` names.
- Where one is left, it throws, before the prompt is written and with no session started, the sentence the base threw:
  "a commit of the phase changed a record the build does not write, at <path>[ and <n> more]".
- A case of the layer `daemon` holds it: the session commits a changed `routing.md`, the daemon closes, the next one's
  chain stops with that sentence, and goes on once a commit puts the file back.

With the refusal back, "as before the work", "as today" and "These still behave as before" hold as they stand.
`changelog.md` owes one correction whatever the code does. Its bullet says "Read them before you start the chain again",
and the chain goes on by itself once Owlery's background part is back. In its place:

- **If Owlery's background part ends while an agent works, nothing is put back.** What the agent had changed in these files stands as it left it, and the chain goes on by itself once the background part is back. A build stops there where the agent had committed such a change. After any other stage, read these files, and make right what the agent changed.
```

```aicd
verdict: fixed 649d7fb0b
answer: Fixed in `649d7fb0b`, with the words in `3793788fa` and `260f47592`. The refusal is back for a cut build with the base's sentence, and it stands in `cut-stage-files.ts`, before the chain tells what the cut stage left, and not in `buildStage` as proposed: the telling comes first and lets go of the read that names the head the session started on, so `buildStage` could no longer tell the session's commits from a person's earlier ones. The read stays while the chain is stopped, so each later start stops the same way until a commit puts the record right. A commit of Owlery's among them, or a later commit of another path, does not end it. A merge asked before the chain started again lets go of that read, and the build is then built over; `gaps.md` *Not done* says so. The changelog's bullet says that the chain goes on by itself and that such a build stops. The search of `evidence:` prints: `changelog.md` line 12, on edits made while no agent works, which is so; line 21, whose list now names the build that stops; line 26, on a pane, which this work does not change; `frame/design.md` lines 37 and 61, on phase 3's subject; `frame/plan.md` line 54, which now names the build that stops, and line 66, which holds with the refusal back. No mutant survived. Cases that drive another program: `apps/desktop/test/chain-session-commits.test.ts` "stops the next daemon's chain and each later start": the daemon's close stands on the session's commit made and the build listed as working, shown reached by the waits at lines 191 and 192, the first reads on the next daemon's chain stopped with the sentence, shown reached by the wait at line 196, the commit that puts the route right on the chain stopped again, shown reached by the wait at line 201, and the last reads on the chain at rest, shown reached by the wait at line 205; none in `apps/desktop/test/cut-stage-files.test.ts`: it calls the module on a repository of its own and waits for each call
location: `apps/desktop/src/daemon/cut-stage-files.ts`, `apps/desktop/src/daemon/build-stages.ts`, `apps/desktop/test/cut-stage-files.test.ts`, `apps/desktop/test/chain-session-commits.test.ts`, `agentory/threads/1798318086-a-session-writes-no-ruling-in-owlerys-name/changelog.md`, `agentory/threads/1798318086-a-session-writes-no-ruling-in-owlerys-name/frame/plan.md`, `agentory/threads/1798318086-a-session-writes-no-ruling-in-owlerys-name/frame/design.md`, `agentory/threads/1798318086-a-session-writes-no-ruling-in-owlerys-name/gaps.md`
```

### 3. A record that a session replaced with a folder in a commit is not given back at the head, the decision says that it was, and the chain runs on by a route nobody chose

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/src/daemon/given-back.ts:77`, `apps/desktop/src/daemon/given-back.ts:83`, `apps/desktop/test/session-commits.test.ts:198`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_more.test.ts` at the target and at the base (*Probes*, row 4); executed `node <scratch>/folder/probe.cjs` at the target and with the fix (*Probes*, row 6); read `apps/desktop/src/daemon/session-commits.ts:70`; read `apps/desktop/src/daemon/worktree-stands.ts:180`
```

Why it matters: S2 and S14 promise that the commit of the pass's record holds each record as Owlery holds it, and S8 names a folder at a record's path. `treeChanges` reads such a commit as the record removed, so the entry the session left is null. `stillOwed` then asks `git ls-tree HEAD -- <path>`, which prints the folder as an entry of the type `tree`. That is not null, so the change reads as settled by a later commit and is dropped.

As run, with a fix pass whose session commits a folder `routing.md/` holding `x.md`, in a work item whose route is the review alone:

- The head keeps `routing.md/x.md` and holds no `routing.md`. The worktree shows ` D routing.md/x.md` and `?? routing.md`.
- The heavy decision says "Owlery put it back".
- The chain goes on past the end of the person's route. It ran the broad gate and an inspection, which cleared the work, though the routing says `Inspection | none`. At the base the chain stopped, saying that the directory's routing names another branch.

A link in the place of `decisions.md`, a link in the place of `trail/`, an amended commit and a commit merged in from another branch are each given back (*Probes*, row 1).

```ts
// apps/desktop/src/daemon/given-back.ts, `stillOwed`: the map of the head's entries.
printed.split("\0").filter((line) => line !== "").flatMap((line): [string, TreeEntry][] => {
  const [entry = "", path = ""] = [line.slice(0, line.indexOf("\t")), line.slice(line.indexOf("\t") + 1)];
  const [mode = "", type = "", blob = ""] = entry.split(" ");
  // A folder in a record's place is no entry of the record, as `treeChanges` reads it: the head holds none there.
  return type === "tree" ? [] : [[path, { mode, blob }]];
}),
```

A case of `apps/desktop/test/session-commits.test.ts` beside "is owed no more once a later commit changed the record again" owes the state: a session's commit puts a folder at `routing.md`, `stillOwed` still gives the record, and `commitPaths` leaves the file at the head and nothing below that path.

```aicd
verdict: fixed 18f0140ee
answer: Fixed in `18f0140ee`, and held further in `3fd90a703`. `stillOwed` reads a folder in a record's place as no entry, as proposed, and `HeldRecords.isRecord` now counts a path inside such a folder as that record's, so a folder where no record stood is told and given back too. The entries of git's tree are a file, a link, a repository and a folder, and each is held at the record's own path, where no record stood, or in place of a folder above it, in the cases of `apps/desktop/test/session-commits.test.ts` "leaves %s, which the next commit gives back whole". One mutant survived, the folder's exception in `stillOwed`: git names the folder only where the record is asked without the paths inside it, as once a later commit settled those. The same cases now ask each record alone and turn it red. Cases that drive another program: none in `apps/desktop/test/session-commits.test.ts`: it calls the modules on a repository of its own and waits for each call
location: `apps/desktop/src/daemon/given-back.ts`, `apps/desktop/src/daemon/session-record.ts`, `apps/desktop/test/session-commits.test.ts`
```

### 4. No case fails when Owlery resets the index of a merge the person has under way

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-chain-stage.ts:532`, `apps/desktop/test/chain-session-records.test.ts:177`
evidence: executed the `agentic mutate` run on `apps/desktop/src/daemon/daemon-chain-stage.ts` (*Probes*, row 8), where the break survived; executed `node scripts/test-in-electron.mjs test/test_tmp_states.test.ts` at the target (*Probes*, row 1)
```

Why it matters: the comment on `putsBack` says that a staged change of a record leaves the index "but for one while a merge is under way, whose index is the merge's". The code does so today. With the condition taken out, `chain-session-commits.test.ts`, `chain-session-records.test.ts` and `daemon-merge-pass.test.ts` still pass. A later edit that loses the condition would take a person's staged resolution of `decisions.md` out of their merge, and no case would say so.

```ts
// apps/desktop/test/chain-session-records.test.ts, a case beside "an edit the person made by hand":
// during the fix pass, `git merge --no-commit --no-ff side` brings one more line into `decisions.md`.
// Once the chain has stopped, the worktree's record holds Owlery's text, and the index still holds the merge's:
expect(git(worktree, "show", `:${DECISIONS}`)).toContain("A line of the other branch.");
```

```aicd
verdict: fixed 5f6492b42
answer: The case "a merge the person has under way as the stage ends keeps its index" of `apps/desktop/test/chain-session-records.test.ts` holds that the worktree's record is Owlery's text while the index and `MERGE_HEAD` stay the merge's. With the condition of the index write in `daemon-chain-stage.ts` taken out, the run of `agentic mutate` is red. No mutant survived. Cases that drive another program: `apps/desktop/test/chain-session-records.test.ts` "a merge the person has under way": the reads stand on the chain stopped, shown reached by the wait at line 177
location: `apps/desktop/test/chain-session-records.test.ts`
```

## Confirmations

What matched: whether the change does what the issue asks, but for findings 1 to 3. An edit of a record left in the worktree, a commit of one, an amended commit, one merged in from another branch, a link in a record's place, and a commit a person made by hand during the stage are put back or given back, and told once: run (*Probes*, rows 1 and 2) and read in `apps/desktop/src/daemon/session-record.ts:248` and `apps/desktop/src/daemon/session-commits.ts:55`. A press in the window during the stage stays, whichever side of the session's commit it falls: read at `apps/desktop/src/daemon/session-record.ts:197` and in the cases of S4.

What matched: whether what worked before still works, but for findings 1 to 3. `commitPaths` runs the same two git commands where it gives nothing back (`apps/desktop/src/daemon/worktree-stands.ts:186`), and a merge a person has under way keeps its index and can be committed (*Probes*, row 1).

What matched: whether the tests protect the change. The seams the diff touches are the commit's parameter `back` from a stage to `commitPaths` and to the kept commit, the start of the hold, the read of the index, the merge pass's paths and the write of a record. Row 7 of *Probes* breaks the first of these, and each break fails the cases. Row 8 breaks the read of the index, and finding 4 is what it showed. The others are read against the cases that name them, with no break of the round.

What matched: the changelog, but for finding 2 and the sentence finding 1 owes. The title and each other sentence hold for the two phases alone. The folder `run` is `apps/desktop/src/main/main.ts:73`, the twenty names are `apps/desktop/src/daemon/session-record.ts:297`, and the three limits under *What the second part of this work brings* are those of `gaps.md`.

What matched: `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` prints no line, so no case is judged by it.

One subject: `apps/desktop/src/daemon/daemon-role-sessions.ts` holds the daemon's headless sessions alone, and the four lines added are one hook of a session's start.

One subject: `apps/desktop/test/build-stages.test.ts` holds the build's and the passes' stages called on a repository, and the lines added state which commits of a phase refuse it now.

One subject: `apps/desktop/test/chain-judgments.test.ts` holds the judgments of a chain, and one line was added.

One subject: `apps/desktop/test/cut-commit.test.ts` holds the finishing of a kept commit, and the cases added are kept commits that give a record back.

Cases that drive another program:

- `apps/desktop/test/chain-session-commits.test.ts` "stands at the head as Owlery holds it once the pass's record is committed": the reads stand on the chain at rest, shown reached by the wait at line 88
- `apps/desktop/test/chain-session-commits.test.ts` "holds the close that stood where it is the record of an earlier round": the reads stand on the chain at rest, shown reached by the wait at line 120
- `apps/desktop/test/chain-session-commits.test.ts` "changes nothing where the commit holds the record as Owlery had written it": each press stands on the session at work, which makes it, and the commit between them on the first press's answer, shown reached at line 130; the reads stand on the chain at rest, shown reached by the wait at line 139
- `apps/desktop/test/chain-session-commits.test.ts` "is given back by the commit of the failed stage where git refused the pass's own commit": the reads stand on the chain stopped, shown reached by the wait at line 148
- `apps/desktop/test/chain-session-commits.test.ts` "is given back by the commit of the failed stage where %s": the reads and the press stand on the chain at rest over the limit, shown reached by the wait at line 162; the later reads stand on the second pass's commit and the chain at rest, shown reached by the waits at lines 166 and 167
- `apps/desktop/test/chain-session-commits.test.ts` "fails the stage with the sentence that names it": the reads, the revert and the second start stand on the chain stopped, shown reached by the wait at line 188; the later reads stand on the chain at rest, shown reached by the start's own wait for the running chain at line 195 and the wait at line 196
- `apps/desktop/test/chain-session-commits.test.ts` "is refused over nothing where the commit holds the record": the press stands on the session at work, which makes it; the reads stand on the chain at rest, shown reached by the wait at line 213
- `apps/desktop/test/chain-session-records.test.ts` "is put back before the commit of the stage": the reads stand on the chain at rest, shown reached by the wait at line 88
- `apps/desktop/test/chain-session-records.test.ts` "is put back where %s the session": the stop stands on the session's change written, shown reached by the wait at line 118; the session's end stands on the stop's answer, shown reached at line 120; the reads stand on the chain at rest, shown reached by the wait at line 123
- `apps/desktop/test/chain-session-records.test.ts` "stands in no commit that git refused": the second start stands on the chain stopped, shown reached by the wait at line 133; the reads stand on the commit made again and the chain at rest, shown reached by the waits at lines 135 and 136
- `apps/desktop/test/chain-session-records.test.ts` "stops the chain with why where the record cannot be written back": the reads stand on the chain stopped, shown reached by the wait at line 149
- `apps/desktop/test/chain-session-records.test.ts` "a press in the window during the stage": the press stands on the session at work, which makes it; the reads stand on the chain at rest, shown reached by the wait at line 171
- `apps/desktop/test/chain-session-records.test.ts` "an edit the person made by hand": the cap stands on the agent that holds the place, shown reached by the wait at line 187; the edit stands on round 2 waiting for the machine, shown reached by the wait at line 196; the reads stand on that round's commit and the chain at rest, shown reached by the waits at lines 200 and 201
- `apps/desktop/test/chain-planted-gitlinks.test.ts` "is kept with the decision that tells of a build's change": the removal and the second start stand on the chain stopped, shown reached by `ended` after the first start; the reads stand on one stage more and the chain at rest, shown reached by the wait on the count of stages and by `ended` after it
- `apps/desktop/test/chain-failed-questions.test.ts` "stand in the worktree's record where a hook refuses their commit": the removal and the second start stand on the chain stopped, shown reached by `c.chain(1, "stopped")`; the person's commit and the third start stand on the refusal, shown reached by the wait on its sentence; the reads stand on the chain at rest, shown reached by `next`
- `apps/desktop/test/chain-failed-questions.test.ts` "stand with the decision that tells of it": the reads stand on the chain at rest, shown reached by `ended`
- `apps/desktop/test/chain-failed-steps.test.ts` "are said to stand in no record": the reads stand on the chain stopped, shown reached by `c.chain(1, "stopped")`
- `apps/desktop/test/chain-judgments.test.ts` "stops a parked chain that cannot go on": each answer and start stands on the chain parked or stopped, shown reached by `c.chain` with that state
- `apps/desktop/test/daemon-merge-pass.test.ts` "keeps the pass's resolution of a record": the reads stand on the chain at rest, shown reached by `c.chain(w.a.id, "rested")`
- `apps/desktop/test/daemon-merge-pass.test.ts` "gives the head back what the pass's own commit took": the reads stand on the commit of the pass's record and the chain no longer running, shown reached by the two waits after the start
- none in `apps/desktop/test/session-commits.test.ts`, `apps/desktop/test/build-stages.test.ts`, `apps/desktop/test/cut-commit.test.ts`, `apps/desktop/test/cut-stage-files.test.ts`: they call the modules on a repository of their own and wait for each call; `apps/desktop/test/session-record.test.ts`, `apps/desktop/test/stage-commit-kept.test.ts`, `apps/desktop/test/decision-record-text.test.ts`: they call the modules on texts and files of their own

## Nits

| What differs | Location |
|---|---|
| S15 and the row of *Removes* on the refusal of a build's start say that a start is refused over the loose record until the commit of the failed stage stands. The build keeps that commit and makes it at the next start, as `trail/phases/phase-2.md` and `docs/architecture.md` say | `agentory/threads/1798318086-a-session-writes-no-ruling-in-owlerys-name/frame/design.md` *User scenarios & acceptance* and *Removes* |
| The table opens with an empty row | `agentory/threads/1798318086-a-session-writes-no-ruling-in-owlerys-name/frame/plan.md` *Judgments of the run* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The put-back of a record that a real role session changed, in the built app | `gaps.md`, row 3 | the orchestrator, in phase 4 |
| The whole suite at the head | `gaps.md`, rows 1 and 2 | the broad run |
| The view of a record while the session that changed it still runs, the second row of *Cases left out*: read alone, and it gives what the row says | `frame/design.md` *Cases left out* | the owner's sorting under #2006 |

## Probes

Each probe file was written for the round in a clone and drove a chain of a real daemon on real git, with the stand-in session. `test_tmp_more.test.ts` and `test_tmp_cut.test.ts` ran unchanged at the base too.

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_states.test.ts`: during a fix pass, a switch to a branch of `main`; a `git merge --no-commit` that brings a line into `decisions.md`; a second directory that names the branch, committed; the directory moved, committed; links and a folder in the place of records, committed; `trail/` as a link, committed; an amended commit; a commit merged in from another branch; a `core.hooksPath` hook that writes into Markdown files | Finding 1 at the switch and finding 3 at the folder. The merge under way kept its index, the person's `git commit` of it went through, and the text put aside stood where the decision says. A second directory and a moved one stop the chain at its next turn with the sentence that names both, as at the base by reading. The links, the amended and the merged commit were given back. The hook stopped the chain at round 1 by its own comment in the record, which says nothing of this work |
| `node scripts/test-in-electron.mjs test/test_tmp_more.test.ts`: the switch, then the switch back and a start; a rebase that stops at a conflict, then `--continue` and `--abort`; a commit by hand of `decisions.md`; a formatter as the repository's hook beside a loose change of `routing.md` | `at the base:` the switch back, the start, the continue and the abort each succeed, and nothing untracked stands. `at the target:` finding 1; after a `git clean` of the records the switch and the start succeed. The commit by hand was given back once and its text kept. The formatter's own `git add` took the loose change of `routing.md` into Owlery's commit |
| `node scripts/test-in-electron.mjs test/test_tmp_cut.test.ts`: a build's session commits a changed `routing.md`, the daemon closes, another starts | `at the base:` the chain stops with the sentence of the refusal, at the restart and at a further start. `at the target:` finding 2 |
| `node scripts/test-in-electron.mjs test/test_tmp_more.test.ts`: a folder `routing.md/` committed by a fix pass, then a start | `at the base:` the chain stops, saying that the directory's routing names another branch. `at the target:` finding 3 |
| `node scripts/test-in-electron.mjs test/test_tmp_more.test.ts -t "switches\|rebases\|folder"` in a clone of the target with the fix of finding 1, but for its added clause in the failure, and the fix of finding 3 | After the switch and after the rebase nothing untracked stands. The switch back and the start succeed, `git rebase --continue` goes on to the rebase's next conflict of its own, and `git rebase --abort` succeeds. With the folder, the chain rests after round 2 as the route says, with no gate and no inspection |
| `node <scratch>/folder/probe.cjs`, a bundle of `given-back.ts` and `worktree-stands.ts` with a script, where `<scratch>` is the round's scratch folder: a commit that puts a folder at `routing.md`, then `stillOwed` and `commitPaths` as a stage calls them | `at the target:` nothing is owed, and the head keeps `routing.md/x.md`. With the fix of finding 3: `routing.md` is owed, the head holds the file and nothing below it, and `git status` is empty |
| `agentic mutate apps/desktop/src/daemon/stage-commit.ts --cwd apps/desktop --replace 'subject, trailers, bounds, back);' 'subject, trailers, bounds);' --replace 'stops: stage.stops ?? null, back }));' 'stops: stage.stops ?? null, back: [] }));' --tests "node scripts/test-in-electron.mjs test/chain-session-commits.test.ts"` | 2 mutants, 2 red |
| `agentic mutate apps/desktop/src/daemon/daemon-chain-stage.ts --cwd apps/desktop --replace 'if (changed.length > 0 && (await underWay(worktree)) === null) await writesIndex' 'if (changed.length > 0) await writesIndex' --tests "node scripts/test-in-electron.mjs test/chain-session-commits.test.ts test/chain-session-records.test.ts test/daemon-merge-pass.test.ts"` | 1 mutant, survived: 27 cases pass against it |
