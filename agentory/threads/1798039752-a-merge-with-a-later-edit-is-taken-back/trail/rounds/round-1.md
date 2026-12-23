# Review round 1: 1798039752-a-merge-with-a-later-edit-is-taken-back

```aicd
target: e2c7fd1b4 against origin/release/next
```

The base's tip has moved past the merge base `5ef761397` by two commits. The round read the branch against the merge base.

In this record, `<probe>` is the command `node scripts/test-in-electron.mjs test/test_tmp_takeback.test.ts`, run in `apps/desktop` of the round's clone. `## Probes` says what each of its cases P1 to P8 does.

## Findings

### 1. A text saved after the copy is made is dropped without a copy, also where git alone would have refused and kept it

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/merge-take-back.ts:240`, `apps/desktop/src/daemon/merge-take-back.ts:266`, `agentory/threads/1798039752-a-merge-with-a-later-edit-is-taken-back/frame/design.md:25`
evidence: executed `<probe>`, case P1
```

Why it matters: `takeMergeBack` reads what was written, makes the copy, and then calls `aborted`. Nothing reads the files again between the copy and the act that drops them. P1 saved a file as soon as the copy stood, in four states. In each of them the merge was taken back, `failed` was null, and the saved text stood neither in the copy nor in the worktree.

Two of the four are a save of `m.txt`, a file git merged by itself. There `git merge --abort` alone refuses, so before this change the text stayed. Now `aborted` answers the refusal with `git add` of every standing path and a second abort, and that drops the save.

*Scope* Out 5 of `frame/design.md` leaves this case out because "git checks each file again at the first try". The ground does not hold. The first try refuses, and the repair after it stages the new text and drops it. For a path in conflict git checks nothing at the first try. The session has ended by then, but the person's editor and a process the session left running have not. The rule in `docs/architecture.md:586` promises the copy first with no such exception.

The window is the time from the read of a file to the abort, so it grows with what is copied.

```text
In takeMergeBack, where foundIn gives any path in `stands`:

1. Stage what stands first, with the `git add` that `aborted` runs today,
   and only then run `git merge --abort`. A file saved after the staging
   differs from its index entry, so git refuses the abort over it.
2. Between the staging and the abort, run foundIn again. Where it names a
   text the copy does not hold, by path and bytes, make a further copy of it
   before the abort, or give the failure with the first copy kept.
3. Where the abort then refuses, go back to step 1 a bounded number of times,
   and after that give the failure with the copy named.

The staged texts must be read before step 1, as foundIn does now, since the
staging writes over them. The mechanism replaced handles: a refusal over an
edited file, a merge with nothing to stage, a lock on the index, and a copy
that is removed where nothing was lost. Each is kept: `stands` empty goes
straight to the abort, a lock fails the staging with nothing changed, and
stillHolds decides on the copy as now.

Precondition: a filter or `core.autocrlf` can make the staged bytes differ
from the file, so step 2 compares the file with the copy, not the index.

Owed with it: a case that saves a file once the copy stands, for a path in
conflict and for a file git merged by itself; and Out 5 of frame/design.md,
which states the ground that does not hold.
```

```aicd
verdict: fixed f15d30d9b
answer: `takeMergeBack` now reads the text, copies what no copy holds and reads again, stages what stands and each path in conflict where nothing stands, reads once more, and only then runs `git merge --abort`; it tries five times, and after that the merge stays under way and the sentence says why. The paste-ready fix was taken in its order but reworded: it staged only the paths where something stands, so a save at a deleted path in conflict was not refused over, and it left the paths in conflict marked as resolved after a failure, which `inConflictAgain` now undoes. The replaced `aborted` handled five things, each kept, with its case in `apps/desktop/test/merge-take-back.test.ts`: a refusal over an edited file, by `takes back a merge git refuses to over $state`; a merge with nothing to stage or nothing written, by `makes no copy where only what git wrote stands` and `takes a merge with nothing written back for a daemon with no run folder`; a lock on the index, by `leaves the merge under way with git's words where another git holds the index's lock`; a copy removed where nothing was lost, by the same case; and a failure git keeps giving, by `keeps the copy and names it after git's words where git cannot change a file`. One thing is dropped: a take-back that git would do at once is no longer done without a staging before it. The race's cases: a save during the copy, `keeps a save of $state made while the first text was copied` and `keeps a text another git staged, and the edit after it`, held in the window by a stand-in for `keepCopy` that writes once the copy stands; a text staged after the take-back's staging, held by git's hook `post-index-change`; a save after the last read, `has git refuse over a save of $state made after the last read`, held by a git first on the PATH that writes before it runs the abort; and two cases of a writer that never stops. These cases were not run against the code before the fix, since it returns `copy` and not `copies` and each would fail on that; each was seen red on a break of the line it holds, 15 of 15 breaks of `merge-take-back.ts`. What the window still is: a text written after a read and before the git command that follows it, where git does not check it, which is a text another git stages then, a file git ignores that is made then where none stood, and a file saved between git's own check of it and git's write to it. The rule and the changelog claim no more. *Scope* Out 5 and A6 of the frame are the orchestrator's to fold.
location: `apps/desktop/src/daemon/merge-take-back.ts`, `apps/desktop/src/daemon/taken-back-copies.ts`, `apps/desktop/test/merge-take-back.test.ts`, `docs/architecture.md`, `docs/architecture.ko.md`, `agentory/threads/1798039752-a-merge-with-a-later-edit-is-taken-back/changelog.md`
```

### 2. A delete removes copies the person was told are kept, and its dialog names none of them

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-work-items.ts:478`, `apps/desktop/src/daemon/worktree-loss.ts:106`, `docs/product.md:242`
evidence: read `docs/product.md:242`, `apps/desktop/src/daemon/daemon-work-items.ts:478`, `apps/desktop/src/daemon/worktree-loss.ts:106`, `apps/desktop/src/shared/protocol-work-item.ts:91`
```

Why it matters: `docs/product.md` says that Owlery deletes nothing of a person's work without that person's word. For the nearest case, the files an archive kept in the run folder, it says that the delete's dialog names each of them. A copy is such a store. The sentence that made it says Owlery "keeps for the person a copy", and after the take-back it can be the only place the text stands. `deleteOne` removes it, and `readLoss` neither names it nor asks for the force, so a work item with a clean worktree deletes it at one confirmation. The list in `docs/product.md` of what a delete removes does not hold the copies either.

`changelog.md` states the gap, and `trail/phases/phase-2.md` hands it to the orchestrator because naming the copies "needs a field of the protocol". It does not: `readLoss` already joins an archive's kept paths into the loss's lists by kind, and the copies can join the same way.

```text
1. taken-back-copies.ts gives each file a work item's copies hold, by its
   path under the run folder, such as `taken-back/7/1/files/c.txt`.
2. WorkItemsSubject reads that list where it reads `storedWorkOf(id)`, at both
   reads of deleteOne and in its own readLoss, and hands it to
   worktree-loss.ts#readLoss.
3. readLoss joins the paths into `untracked` and puts them into the stamp.
   losesWork then asks for the force, and a copy made after the person read
   the loss changes the stamp and refuses the delete.
4. Where git reads nothing in the repository's folder the lists stay empty,
   since the copies stay too.
5. docs/product.md, both editions, after the sentence on what an archive kept:
   "The copies Owlery kept of what was written in a merge it took back go with
   the delete too, and its dialog names each."
6. changelog.md: the last sentence loses "and the dialog does not name them".
```

The other way is a delete that leaves the copies where they stand. Then A11, `docs/architecture.md:586` in both editions, `changelog.md` and `dropCopies` change instead.

```aicd
verdict: fixed f15d30d9b
answer: Fixed by the first way, as the orchestrator decided: `keptTexts` lists each text of a work item's whole copies by its path from the run folder, both reads of `deleteOne` and the read for the dialog hand the list to `readLoss`, which joins it to `untracked` and to the stamp, so the delete asks for the force and a copy made after the person read the loss refuses it. `docs/product.md` says so in both editions, also in its sentence on what is lost only by force. The case A11 of `daemon-merge-pass-left.test.ts` holds the names, the refusal with no force and the refusal of an old stamp, red on the code before the fix. One break survived, the guard that has `keptTexts` follow no link in the place of the work item's folder, since the folder the link named held nothing shaped as a copy; the case `lists each text of the work item's whole copies` now puts one there (`0a76c4012`) and is red on that break. The sentence of `trail/phases/phase-2.md` that opens `The dialog of a delete does not name the copies it removes` is false of HEAD, where the dialog names each text.
location: `apps/desktop/src/daemon/taken-back-copies.ts`, `apps/desktop/src/daemon/daemon-wiring-work-items.ts`, `apps/desktop/src/shared/protocol-work-item.ts`, `docs/product.ko.md`, `apps/desktop/test/daemon-merge-pass-left.test.ts`, `apps/desktop/test/worktree-loss.test.ts`, `apps/desktop/test/merge-take-back.test.ts`, `agentory/threads/1798039752-a-merge-with-a-later-edit-is-taken-back/changelog.md`
```

### 3. In a sparse checkout the repair cannot stage a path outside the checkout, so the merge stays and the sentence names no file

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/merge-take-back.ts:240`
evidence: executed `<probe>`, case P2, at the target and with `--sparse` added to the `git add`
```

Why it matters: git writes a path in conflict into the worktree also where the sparse checkout leaves it out. With such a path staged and edited again, the first abort refuses and `git add` exits with 1. The merge stays under way, and the sentence reads `could not take it back: The following paths and/or pathspecs matched paths that exist`. That is the first line of git's advice, cut in the middle, and it names no file. The issue asks for one of two results, a merge taken back or words that name the files, and this state gets neither. No text is lost.

With `--sparse` in the command, the same case took the merge back, left a clean worktree, and held both texts in the copy.

```ts
// In merge-take-back.ts#aborted. `--sparse` lets git stage a path the sparse checkout leaves out, and changes nothing elsewhere.
await gitBytes(worktree, ["--literal-pathspecs", "-c", "core.safecrlf=false", "-c", "advice.addEmbeddedRepo=false", "add", "--all", "--force", "--sparse", "--pathspec-from-file=-", "--pathspec-file-nul"], stands.map((path) => `${path}\0`).join(""));
```

A state for it belongs in the list `REFUSED` of `apps/desktop/test/merge-take-back.test.ts`.

```aicd
verdict: fixed f15d30d9b
answer: The staging passes `--sparse`, but only where `core.sparseCheckout` is true: git knows the option from 2.34, and Owlery runs with git from 2.31, where the paste-ready line would fail every staging. The state `a path in conflict outside the sparse checkout, edited after it was staged` stands in `REFUSED` and is red with the option taken out. With a git of 2.31 to 2.33 and a sparse checkout, the staging fails as before and the merge stays with git's words; no run on such a git was taken.
location: `apps/desktop/test/merge-take-back.test.ts`
```

### 4. A merge Owlery did not begin is taken back at the end of a pass, and the sentence hides the merge that was made

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/merge-pass-stages.ts:235`, `apps/desktop/src/daemon/daemon-merge-pass.ts:151`, `docs/architecture.md:586`, `docs/architecture.ko.md:586`, `agentory/threads/1798039752-a-merge-with-a-later-edit-is-taken-back/changelog.md:14`
evidence: executed `<probe>`, case P3; executed `git grep -n -F "is never taken back" -- apps/desktop/src docs`
```

Why it matters: `afterMergePass` takes back whatever merge stands under way, without asking whether it is the one that was handed over. In P3 the handed merge was committed, and then another branch was merged and stopped in conflict. The second merge was taken back. The judgment said that the handed merge "was still under way, and Owlery took it back", while its merge commit stood at the head. A person who starts a merge in the worktree during the pass meets the same.

The code did this before the change too. The change adds the sentences that deny it: "A merge a person started is never taken back" in both editions of the rule, and "Owlery never undoes a merge you started" in `changelog.md`. *Scope* Out 1 of `frame/design.md` says the same. At a chain's start the sentence holds, since `handedUnderWay` reads the merge's message there. The docstring in `apps/desktop/src/daemon/take-base.ts:165` speaks of that start alone and stands.

The search is on the sentence's own words, so it is a sample.

```text
A merge under way at the end of a pass is Owlery's where MERGE_HEAD names
`merge.base.commit` and nothing else. Read it with
`git rev-parse --verify --quiet MERGE_HEAD` beside `underWay`, and where it
names another commit:

- afterMergePass takes nothing back. Where the branch holds the merge commit
  that case 3 looks for, the sentence says that it stands and that another
  merge is under way, left as it is. Where it holds none, the sentence says
  that a merge Owlery did not begin is under way, left as it is.
- runMergePass asks the same before the take-back where no prompt was written.

Precondition: MERGE_HEAD holds one line for each merged commit, so an octopus
merge is not Owlery's.

Owed with it: P3 as a case of merge-pass-stages.test.ts, and the docstring of
afterMergePass, whose cases 2 and 3 change.
```

```aicd
verdict: fixed f15d30d9b
answer: `mergesNow` reads every commit of `MERGE_HEAD`, and the merge is the one handed over only where that is the base's commit and no other. The paste-ready `git rev-parse --verify MERGE_HEAD` gives the first commit alone, so a merge of several commits that begins with the base's would have passed; the file is read instead. Any other merge is left as it is, the judgment `another merge` names what it merges and says whether the branch holds the merge that was handed over, and a pass whose prompt was not written asks the same before it takes anything back. The two cases are red on the code before the fix and on 5 of 5 breaks. The evidence command prints one place at HEAD, `apps/desktop/src/daemon/take-base.ts:165`, which speaks of a start of the chain, where the merge is known by its message, so it stands. *Scope* Out 1 of the frame is the orchestrator's to fold.
location: `apps/desktop/test/merge-pass-stages.test.ts`
```

### 5. The next pass is handed the copy's folder in the ordinary stop, though the code says no agent is

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/chain/step.ts:565`, `apps/desktop/src/daemon/chain/taken-back.ts:23`, `apps/desktop/test/chain.test.ts:676`
evidence: executed `<probe>`, case P4; read `apps/desktop/src/daemon/daemon-merge-pass.ts:138`, `apps/desktop/src/daemon/daemon-chain-stage.ts:307`
```

Why it matters: the docstring of `failedPass` says it gives the failure "without the clause that names a copy of what was written in a merge, since the copy stands where no agent's command reads". `failureAlone` cuts only at `; Owlery took back its merge of` and `; Owlery could not take back its merge of`, the forms written after a stage was stored. Where the session ended well and made no merge, which is A1, the stage's failure is the judgment's own sentence: `... and Owlery took it back and keeps for the person a copy of what was written in it, at ..., in ...`. P4 gives `failedPass` that sentence, and it comes back whole. So the next merge pass is told to read why the last one stopped, with a path in the run folder that its commands are refused.

The case in `chain.test.ts` holds the appended form alone, so nothing shows the other.

```text
Cut the clause of `copySays` as well, wherever it stands, for the reader that
hands the failure to an agent. The clause ends at the copy's folder between
backticks, and what follows it, such as "; the crafter's answer gives as its
reason: ...", stays, since the next pass needs it.

- Keep the words that open the clause (" and keeps for the person a copy of
  what was written in it, at ") in one constant of taken-back-copies.ts, which
  copySays writes and the cut reads.
- The folder is the last backticked text of the clause. A path in it can hold
  a backtick, so match up to "/taken-back/<id>/<n>`" and not up to the first
  backtick.
- cutStage and whyNoStart compare with DAEMON_ENDED, which only the appended
  form follows, so they stay on failureAlone as it is.
- Add A1's sentence, with a reason after it, to the case in chain.test.ts, and
  read the second prompt in A1's daemon case.
```

```aicd
verdict: fixed f15d30d9b
answer: `failedPass` now takes `failureForAgent`, which cuts the appended clause and then, by `withoutCopies`, the clause `copySays` writes wherever it stands, with what follows it kept. The words that open the clause stand once, and the cut ends at `/taken-back/<id>/<n>` with its backtick, so a path that holds a backtick does not end it, and it takes further copies too. `cutStage` and `whyNoStart` stay on `failureAlone`. `chain.test.ts` holds A1's sentence with a reason after it, and A1's daemon case reads the second prompt; both are red on the code before the fix.
location: `apps/desktop/src/daemon/taken-back-copies.ts`, `apps/desktop/test/taken-back.test.ts`, `apps/desktop/test/daemon-merge-pass-left.test.ts`
```

### 6. No case holds the second removal of the copies, which is needed

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-work-items.ts:480`, `apps/desktop/test/daemon-merge-pass-left.test.ts`
evidence: executed `<probe>`, case P6; read `apps/desktop/src/daemon/daemon-work-items.ts:465`, `apps/desktop/src/daemon/daemon-merge-pass.ts:147`
```

Why it matters: the line is needed. `deleteOne` ends the session, and the chain's run then judges the branch while the work item still stands in the store, so `uses.left()` is false and a take-back can begin beside the delete. P6 ran `dropCopies` once while a copy was being made and once just before one was. Both times a whole copy, 40 staged texts, stood in the folder afterwards. With the work item gone nothing would remove it. `trail/phases/phase-2.md` records that the break of this line survived, because no case reaches the moment. The case "leaves no copy of a work item deleted while its pass runs" passes without the line.

```text
Add a case in which the take-back outlasts the delete's first removal. The
staged texts are read from the index and written from memory, so they reach
the copy also after the worktree is gone:

- The pass stages some files and deletes them from the disk, so the copy holds
  staged texts alone.
- A stand-in for git holds the take-back's `cat-file blob` until the case has
  seen the delete answered, and then lets it go on. It waits on a file the
  case writes, and not on a time.
- The case then closes the daemon and reads that `taken-back/<id>` is gone.

See it fail with the line `void this.chains.get(id)?.then(...)` taken out.
```

```aicd
verdict: fixed f15d30d9b
answer: The case `leaves no copy of a work item deleted while a merge of its pass is taken back, also one made once the delete was answered` holds the take-back in the window with a git first on the PATH, which waits after it read the staged text until the case has seen the delete answered, and holds the delete's `worktree remove` until that text was read. The case reads that the copy was made after the delete, from the log that names it, and that it is gone. With the line `void this.chains.get(id)?.then(...)` taken out it is red, waiting for that removal; with the code before the fix it is green, since that line stood. The sentence of `trail/phases/phase-2.md` that says no case reaches that moment is false of HEAD.
location: `apps/desktop/test/daemon-merge-pass-left.test.ts`
```

### 7. Two statements of the new rule do not hold in every case, and a comment lost a comma

```aicd
severity: should
kind: unforeseen defect
location: `docs/architecture.md:586`, `docs/architecture.ko.md:586`, `apps/desktop/src/daemon/daemon-repositories.ts:197`, `agentory/threads/1798039752-a-merge-with-a-later-edit-is-taken-back/frame/design.md:76`, `agentory/threads/1798039752-a-merge-with-a-later-edit-is-taken-back/frame/design.md:86`
evidence: executed `git grep -n -F "nobody staged stays" -- docs agentory/threads/1798039752-a-merge-with-a-later-edit-is-taken-back`; read `apps/desktop/src/daemon/merge-take-back.ts:185`, `apps/desktop/test/merge-take-back.test.ts:109`, `apps/desktop/src/daemon/daemon-repositories.ts:197`
```

Why it matters: a session reads the rule as what the daemon does.

- "A file the merge did not touch and nobody staged stays in the worktree." A file in a folder that took the place of one of the merge's files does not stay. The merge never touched `m.txt/deep/x.log` and nobody staged it, and the case "a file git merged by itself replaced by a folder" holds that it goes, with a copy.
- "each file that the take-back would change and that differs from what git's merge wrote and from the branch's head". Where git's record of its merge is missing or was written anew, as after a `git stash apply`, each standing file that differs from the head is copied, also one git wrote. The person then reads names of files nobody edited.
- `daemon-repositories.ts` now reads "each worktree's folder, each branch the store of each archive that removed a work item's folder and the copies ...". The comma after "each branch" went, so the sentence says that a store is a branch.

`frame/design.md` *Rule changes* quotes the rule in both languages, so its two `add` items change with the documents. The search is on the sentence's own words, so it is a sample.

```text
docs/architecture.md:
  A file the merge did not touch and nobody staged stays in the worktree,
  unless it stands in a folder that took the place of one of the merge's
  files: then it goes with that folder, and the copy holds it.

  (after "... with each staged text the disk no longer holds.")
  Where git keeps no record of what its merge wrote, or another act of git
  wrote that record anew, each file of the merge that differs from the
  branch's head is copied, also one nobody wrote in.

docs/architecture.ko.md:
  머지가 건드리지 않았고 스테이지되지 않은 파일은 worktree에 그대로 남습니다.
  머지의 파일이 있던 자리에 들어선 폴더 안의 파일은 예외여서, 그 폴더와 함께
  없어지고 사본에 남습니다.

  git에 자기 머지가 쓴 것의 기록이 없거나 git의 다른 동작이 그 기록을 새로
  썼으면, 브랜치의 head와 다른 머지의 파일을 아무도 고치지 않은 것까지 모두
  복사합니다.

apps/desktop/src/daemon/daemon-repositories.ts:197:
  each worktree's folder, each branch, the store of each archive that removed
  a work item's folder, and the copies of what was written in a merge that was
  taken back stay.
```

```aicd
verdict: fixed f15d30d9b
answer: Both statements of the rule are reworded in both editions, close to the paste-ready text, and `daemon-repositories.ts` has its comma. The clause on a staged text now says that the file on disk does not hold it, and the comments and the changelog that stated the same facts in other words were read and reworded with it. The evidence command prints one place outside this record, `docs/architecture.md:589`, which now carries the exception, and the quotation in `frame/design.md:86`, which the orchestrator folds with the Korean one. The rule's sentence on five tries was corrected once more in `7212ee3e6`, since a staging that keeps failing also ends them.
location: `agentory/threads/1798039752-a-merge-with-a-later-edit-is-taken-back/changelog.md`, `apps/desktop/src/daemon/merge-take-back.ts`, `apps/desktop/src/daemon/daemon-merge-pass.ts`
```

## Confirmations

What matched: the change does what the issue asks. A merge with a file edited after its staging is taken back with both texts kept, and the start goes on. Read at `apps/desktop/src/daemon/merge-take-back.ts:266`, and held by the first state of `REFUSED` in `apps/desktop/test/merge-take-back.test.ts`. Findings 1 and 3 name the states where it does not hold.

What matched: a stage's failure with the clause appended is read as before the clause by each reader that decides something from it. The round listed the readers itself with a search for `.failure` and for a destructured `failure` over `apps/desktop/src`. `apps/desktop/src/daemon/chain-restart.ts:62` and `apps/desktop/src/daemon/chain-start-refusal.ts:170` compare a pass's failure, and both cut the clause. `apps/desktop/src/renderer/view/pull-request-retry.ts:43` and `apps/desktop/src/renderer/view/facts.ts:468` show the failure of a pull request's stage and of a gate's stage, which take no clause. `apps/desktop/src/daemon/chain/step.ts:568` hands it to an agent, and finding 5 is about it.

What matched: the tests protect the seams the diff touches, but for the one in finding 6. The round read the build's breaks of the seams in `trail/phases/phase-1.md` and `trail/phases/phase-2.md` as claims, each with the test file on the side that calls it, and ran none of them again.

What matched: copies go only with the deleted work item, and never through a link. `folderStands` reads both folders with no link followed, at `apps/desktop/src/daemon/taken-back-copies.ts:57`, and `rmSync` removes a link inside a copy as a link. `setCopiesAside` moves a folder by a rename and removes nothing.

What matched: a take-back that stops half way loses no text the copy was made of. The round read this and ran no half-way stop of its own beyond P2 and P5, where a failed `git add` left the merge and the texts standing. After a staging whose abort then fails, the paths in conflict stand as resolved in the index with their marks in the file, the merge stays under way, and `stillHolds` keeps the copy where a staged text was written over.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` it holds the run of a work item's chain, and the change adds only the folder of copies and two uses it hands to the merge pass.

One subject: `apps/desktop/test/chain.test.ts` it holds the cases of the chain's order from its records, and the change adds one expectation to the case on `failedPass`.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` exited 0 and printed no line, so there is no candidate to judge.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether a merge a real crafter makes is still taken as made, with no copy kept (`role:run:merge`) | `gaps.md` *Not verified* | the orchestrator, before the preflight |
| The whole suite, the lint and the typecheck, which the round did not run | the target | the orchestrator's broad run |
| A disk that tells two cases of a name apart. The round's disk reads them as one | `apps/desktop/src/daemon/merge-take-back.ts:185` | the orchestrator, from a run of `apps/desktop/test/merge-take-back.test.ts` on such a disk |

## Probes

| Command | Result |
|---|---|
| `<probe>`, P1: a save of `c.txt`, in conflict, or of `m.txt`, merged by git, as soon as the copy's folder stands, each with a resolution staged and edited, and with one only written | in all four the merge was taken back, `failed` was null, and the saved text stood neither in the copy nor in the worktree |
| `<probe>`, P2: a sparse checkout with the path in conflict outside it, staged and edited again | at the target the merge stayed under way and the sentence named no file; with `--sparse` in the `git add` the merge was taken back, the worktree was clean and the copy held both texts |
| `<probe>`, P3: the handed merge committed, then another branch merged into a conflict, then `afterMergePass` | judged `under way`; the other merge was taken back with a copy, and the head still held the handed merge's commit |
| `<probe>`, P4: `failedPass` on the sentence of A1's stop | the sentence came back whole, with the copy's folder |
| `<probe>`, P5: a repository of its own in the place of a file git merged | with a commit in it, the merge was taken back and the copy held its files; with none, git refused with `'m.txt/' does not have a commit checked out`, and the merge and the files stood |
| `<probe>`, P6: `dropCopies` while a copy of 40 staged texts is made, at three moments | once the work item's folder stood, the copy failed and nothing was left; once the part of it stood, and just before the take-back, a whole copy was left |
| `<probe>`, P7: a file on the branch and a folder on the base at one path, with `p~HEAD`, the base's file and a new file in the folder all edited | the merge was taken back, the worktree was clean, and the copy held the three texts |
| `<probe>`, P8: a submodule the base moved, edited inside, with `submodule.recurse` set | git refused with `submodule 'sub' has dirty index`; the merge and the edits stood |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | named the two files the `One subject:` lines answer |
| `python3 -B pr-check/skills/code-review/scripts/chain_check.py --baseline origin/release/next --root "$PWD"` | exit 0 before this record stood; it named the rounds, the gate record and the inspection as not there yet |
