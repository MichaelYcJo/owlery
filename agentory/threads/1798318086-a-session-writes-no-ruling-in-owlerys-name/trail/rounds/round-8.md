# Review round 8: 1798318086-a-session-writes-no-ruling-in-owlerys-name

```aicd
target: acb70cca323320bacbf0ae44df5bb0c4a0e8deb2, fixes ec5eb027f00d16a95d5d5f8682c30c8e3919807e..acb70cca323320bacbf0ae44df5bb0c4a0e8deb2
```

This is the verifying round of round 7. The range holds the three source commits of the fix and the merge `a20cc506b` of `origin/release/next` at `2c3b17365`, whose own text this round did not review. The probes ran in a clone at the target. "A try" is one attempt of the daemon to commit the person's words. While a session of the work item works, the daemon makes none. Carried from round 7 and not read again: the closes of round 6 and the stop's limit, whose code the fix commits leave alone.

## Findings

### 1. Where the person changes `routing.md` twice between two tries, Owlery still writes the answer's route over the later of the two acts

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/src/daemon/routing-again.ts:60`, `apps/desktop/src/daemon/daemon-word.ts:872`, `apps/desktop/test/routing-again.test.ts`, `agentory/threads/1798318086-a-session-writes-no-ruling-in-owlerys-name/gaps.md:66`, `agentory/threads/1798318086-a-session-writes-no-ruling-in-owlerys-name/changelog.md:35`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_again.test.ts` (N1, N2 at the target, and both with the fix)
reopens: round-7#1
recurs: round-7#1
```

Why it matters: the close of round 7's finding 1 holds in each of its five ways, and leaves its harm standing in one state. `answersAgain` reads what the last try met. What happened to the file since, it reads from the two ends alone, and S18 of `frame/design.md` gives a commit that changed the file, and a take-back of a file that held Owlery's change alone, the last word.

In both ways the answer chose "Inspection only", and the last try waited over another party's line in `routing.md`. The next commit then reads "straight to the PR", so the work item goes to its pull request without the review rounds.

- **N2:** the person commits `routing.md` as it stands, sees the route in it and puts the old file back in a commit. The head's text is the one the try met, so the route goes over the person's commit.
- **N1:** the person takes the other line out, and then takes the file back to be rid of the route. The file held Owlery's change alone by then, and the last refusal still names the other line.

The tries are three seconds apart where nothing runs. So a person comes to it in practice while a session works in the work item, which holds each try until it has ended.

It is no `must`. The route is the one the person's answer still states, no session's word passes for theirs, the head and the view show it, and the view takes another route. `gaps.md:66` names the nearest state already, the whole file taken back while the other line stands.

N2 has a small fix, which this round ran. Both N2 and the cases of the two test files pass with it. A history rewritten since the try falls back to the texts, as now.

```ts
// apps/desktop/src/daemon/routing-again.ts, with `import { git } from "./worktree-git";`, after `if ((await at(tried.head, ROUTING_FILE)) !== stands.head) return null;`
  // The head can hold the same text again after a commit wrote another. A history rewritten since that try holds none of its commits, and the texts alone say it there.
  if ((await git(worktree, ["rev-list", "--ancestry-path", "--max-count=1", `${tried.head}..HEAD`, "--", relative(worktree, join(directory, ROUTING_FILE))])).trim() !== "") return null;
```

It owes a row of "is given nothing where" in `apps/desktop/test/routing-again.test.ts`: two commits, the second with the first text.

N1 has no such fix, since no file says what `routing.md` held between two tries. Its sentences are owed instead, also where N2's fix is put off:

```text
gaps.md:66, before "The messages say to take out the other change alone.":
So does a person who takes that other change out alone and then the whole file back before the next try, as while a session runs, since the last try met the other change.

changelog.md:35, in place of "If the file held nothing but Owlery's own change, taking it back takes back the route your answer chose, and Owlery does not write it again.":
If the file held nothing but Owlery's own change when Owlery last tried to commit it, taking it back takes back the route your answer chose, and Owlery does not write it again. While an agent works in the work item Owlery does not try, so choose another route in the work item's view then.
```

```aicd
verdict: deferred #2006
answer: The third finding of its chain, and no `must`: the route written is the one the person's answer still states, the view shows it and takes another, and it takes two changes of the file by hand while a session works. The line on #2006 holds the tried condition. `gaps.md` and `changelog.md` name both states now.
```

## Confirmations

What matched: the five ways of round 7's finding 1. C, D, K, V and O ran again at the target, D also with both commits made by the person. The head keeps the person's route after each later word, and the view takes "Inspection only" in V and O. Finding 1 is why no `confirms:` line names it.

What matched: a restart. The last refusal is gone with the daemon, so `answersAgain` gives nothing before a try of the new daemon met the other line itself (`apps/desktop/src/daemon/routing-again.ts:58`). So nothing is written over a later act, and the view is held against the file alone. What is lost then is the answer's route, as `gaps.md:66` says.

What matched: an agent's own edit. Where a pane's session takes its line out, or takes the file back, the answer is written again only over a text that reads as the head's or as Owlery's own, and `writesAnswers` refuses where the file changed since it was read. A line the session leaves is waited over.

What matched: the view. Each caller asks for a waiting change of the view itself, and the refusal "is already" comes only while the answer is still owed to the file, whose next try writes it.

What matched: the loss at a refusal for another reason between the take-back and the next try. It is the narrow loss that `gaps.md:66` and `changelog.md:35` state, and no harm of #2037's kind: no session's word passes for the person's or for Owlery's. One comes to it where the worktree takes no commit at that try, as on another branch or in a rebase. A hook's refusal is none of these, since the route stands in the file by then. The head keeps its own route, the view shows it and takes the answer's.

What matched: the merge. Each line that either side changed stands in the result, but for three lines that the resolution joins, the subject's condition in `apps/desktop/src/daemon/cut-stage-files.ts:503` and `keptOf` in `apps/desktop/test/cut-work-item.ts`. The condition holds both sides' questions, the blocks with the reversals and the session's decision.

What matched: both debts in one stage. `CutSessionRecords.keptOf` gives nothing where a commit of the stage is kept, so the two never count twice, and the kept commit's `back` holds what the session committed. The probe kept both with a returned reversal and a forged ruling at the head. Before a merge Owlery refuses and says that the chain gives the record back first. Once the work merged, one commit takes the ruling out, marks the reversal returned with its step, and lets go of both, also after a hook refused it once and the file was checked out.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` holds the turns of a running chain, and the lines added ask the cut stage's subject before the turn's first commit.

One subject: `apps/desktop/src/daemon/daemon-chain-start.ts` holds the start of a chain, and the lines added ask `cut-session-records.ts` which loose records are Owlery's.

One subject: `apps/desktop/src/daemon/daemon-word.ts` holds the person's words and their commit, and what is written again is decided in `routing-again.ts`.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` prints no line, so no case is judged by it.

Cases that drive another program:

- `apps/desktop/test/daemon-word-own-routing.test.ts` "is committed without the route it chose where the person took the file back while it held": the take-out stands on the first failed try, shown reached by the wait at line 143; the reads and the later words stand on the commits and on nothing owed, at lines 161, 162, 167, 168 and 171
- `apps/desktop/test/daemon-word-own-routing.test.ts` "is committed without the route it chose where the person took the file back once more": the first take-out stands on the wait that names the file, shown reached by the wait at line 148; the read of the file and the second take-out stand on git's refusal, at line 181; the reads stand on the commit, at lines 185 and 186
- `apps/desktop/test/daemon-word-own-routing.test.ts` "writes the route it chose into no later word's commit": the person's acts stand on the wait that names the file, shown reached by the wait at line 148, and the second row's commit on nothing owed, at line 198; the reads and the change in the view stand on the commits, at lines 210, 212 and 214
- `apps/desktop/test/daemon-word-own-routing.test.ts` "leaves the route to a change of it in the view since, which is committed": the take-out stands on the change that waits, shown reached by the wait at line 226; the reads stand on nothing owed, at lines 228 and 229
- `apps/desktop/test/daemon-word-own-routing.test.ts` "leaves the route to the one the person chooses in the view between": the take-out stands on the waits at lines 246 and 249; the reads stand on the commit, shown reached by the wait at line 253
- `apps/desktop/test/daemon-word-own-routing.test.ts` "leaves the route to a change of it in the view since where the branch's new name": the take-out stands on the change that waits, shown reached by the wait at line 264; the read of the file stands on both refusals, at lines 267 and 268; the later reads stand on nothing owed, at lines 271 and 272
- `apps/desktop/test/daemon-word-own-routing.test.ts` "is written into no file of a worktree that takes no commit": the switch and the take-out stand on the wait that names the file, shown reached by the wait at line 148; the read of the file stands on the wait that names the branch, at line 282; the reads stand on nothing owed, at line 285, and on the commit, at line 288
- `apps/desktop/test/daemon-word-own-routing.test.ts` "is committed with the route and the model": the take-out stands on the wait that names the file, shown reached by the wait at line 148; the reads stand on nothing owed, at line 300
- `apps/desktop/test/daemon-word-own-routing.test.ts` "is committed with the route it chose after a second answer": the take-out stands on the wait that names the file, shown reached by the wait at line 310; the reads stand on nothing owed, at line 312
- none in `apps/desktop/test/routing-again.test.ts`: calls of the module on a repository of its own, each waited for; `apps/desktop/test/cut-stage-files.test.ts`, `apps/desktop/test/cut-work-item.ts`: calls of the subjects on a repository of their own, each waited for

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite at the head, the built-app files among it | `gaps.md` *Not verified*, rows 5 and 6 | the broad run |
| The put-back after a real role session, in the built app | `gaps.md` *Not verified*, row 3 | the orchestrator's run on the real path |

## Probes

Each file ran with `node scripts/test-in-electron.mjs <file>` from `apps/desktop` of a clone, on real git. In N1 and N2 the daemon's pass comes once a minute, so each try is one that a reversal makes, as the first after a session ended.

| Command | Result |
|---|---|
| `test/test_tmp_again.test.ts` C, D, K, V and O of round 7, at the target | the head keeps the person's route in C, D, K and the reversal of O. V and O store the choice of the view and commit it |
| `test/test_tmp_again.test.ts` N1: a line is added, a reversal meets it, the line is taken out, the file is taken back, a second reversal | the commit of the second reversal writes "straight to the PR" |
| `test/test_tmp_again.test.ts` N2: a line is added, a reversal meets it, `routing.md` is committed alone, the old file is put back in a commit, a second reversal | the commit of the second reversal writes "straight to the PR" over the person's commit |
| the fix of finding 1 in the clone, with `test/test_tmp_again.test.ts test/routing-again.test.ts test/daemon-word-own-routing.test.ts` | 47 of 47 cases passed. N2 leaves the person's route at the head, and N1 stays as it was |
| `test/test_tmp_debts.test.ts`: a kept commit of a cut build with a returned reversal, its step and a forged ruling to give back, the session's texts kept beside it, a hook that refuses once, then a checkout of the record | before a merge: refused twice with "the chain gives it back first when you start it again", and nothing written. Once the work merged: told, then committed with no forged ruling, the reversal returned and its step beside it, the kept commit gone, and nothing owed at the next pass |
