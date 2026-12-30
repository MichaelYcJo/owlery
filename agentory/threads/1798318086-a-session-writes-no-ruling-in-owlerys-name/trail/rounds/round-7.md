# Review round 7: 1798318086-a-session-writes-no-ruling-in-owlerys-name

```aicd
target: ec5eb027f00d16a95d5d5f8682c30c8e3919807e, fixes 5795e2db66d436589816d7904cb2beaac75739f8..9309cebe5c7d99e1e25ff3869024ed4b826dd700
```

This is the verifying round of round 6. The target is the merge of `origin/release/next` at `42d690a27` into the head of the fixes, and git made that merge with no conflict. The probes ran in a clone at the target, and the fix of finding 1 in a second one. Carried from round 6 and not read again: the frame's grounds, the code of phases 3 and 4 that the fixes left alone, and the behaviour of the base in the probes of round 6.

## Findings

### 1. Owlery holds an answer's route after the answer was committed or taken back, so it writes that route over the person's later act and refuses the same route in the view as "already" chosen

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/src/daemon/routing-again.ts:97`, `apps/desktop/src/daemon/daemon-word.ts:542`, `apps/desktop/src/daemon/daemon-word.ts:882`, `apps/desktop/src/daemon/daemon-route.ts:295`, `apps/desktop/test/routing-again.test.ts`, `apps/desktop/test/daemon-word-own-routing.test.ts`, `docs/architecture.md:464`, `docs/architecture.ko.md:464`, `agentory/threads/1798318086-a-session-writes-no-ruling-in-owlerys-name/gaps.md:69`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_again.test.ts` (C, D, K, V, O at the target, and all of them with the fix), `git grep -n -F "while they are the person's" -- docs apps/desktop/src`
regression: round-6#4
recurs: round-6#4
```

Why it matters: the unit is `AnsweredRoutings` with its callers, which the fix of round 6's finding 4 made. The frame's S18 says that a commit that changed the file, and a take-back of a file that held Owlery's change alone, each stand over the answer. The fix keeps the answer's text until some later try finds another text at the head, and nothing lets go of it when the answer's own commit is made. The defect is in the fix and not in the frame.

What the person loses, the nearest way first. In each, the answer chose "Inspection only", another party's line stood in `routing.md` beside it, and that line was taken back with `git checkout`.

- **The view refuses the route (O).** A stage's commit carries `decisions.md` with the answer while `routing.md` waits, which `gaps.md` names. The person takes the file back, and the head and the worktree both hold the whole Owl Chain. Nothing waits and nothing says that the route was lost. The person sees the old route and chooses "Inspection only" in the view. Owlery answers "The work item's route is already "Inspection only" and "Stop at the branch"." and changes nothing. The way back that `gaps.md` gives, to choose another route in the view, is shut for the very route that was lost.
- **The view refuses it after a commit of the person's too (V).** Owlery wrote the route again and committed it. The person put the old `routing.md` back in a commit of their own and later chooses the route in the view. The same refusal comes.
- **The route goes over the person's commit (D).** As in V, but the person turns any decision over instead. "chore: record the person's word" then writes "straight to the PR" over their commit, and the work item goes to its pull request without a review round. It happens too where the person made both commits of the file themselves.
- **The route comes back after it was taken back (K, C).** Owlery wrote the route again and a hook refused the commit. The person takes the file back, which holds Owlery's change alone by then, and the route is written and committed once more. In C the person had taken the route back and the answer was committed without it. A later line of another party's, taken back in the same way, brings the route in with the next reversal.

D, K and C take several acts in a row and are rare. O takes a chain that goes on past an answer that waits, and one checkout. At the base none of them exists, since nothing was written again.

The cure is that the text is held only while the answer waits for its commit. `readOwed` knows when that is over. It also ends the late write that O met: at the target the lost route came back with the next reversal, unasked.

```ts
// apps/desktop/src/daemon/routing-again.ts, `writes` becomes
  writes(id: number, worktree: string, file: string, stands: RoutingStands): boolean {
    const again = stands.is === "same" ? this.again(id, file) : null;
    const kept = this.kept.get(id);
    if (again === null || kept === undefined) return false;
    writeRecordFile(worktree, file, again);
    // The file holds Owlery's own change alone from here on, so taking it back takes back the route itself.
    kept.beside = false;
    return true;
  }

  /** Keeps nothing more of the work item: a commit holds each answer of its record, so what the file reads from then on is the later word. */
  forgets(id: number): void {
    this.kept.delete(id);
  }

// apps/desktop/src/daemon/daemon-word.ts, in `readOwed`, right before `let name: NameRead | undefined;`
    // A change of the route in the view that waits is still made over what the answers wrote, and a record written since the read holds what the read does not know.
    if (owedCount(read?.words ?? NO_WORDS) === 0 && !this.viewed(id) && textIn(directory, RECORD_FILE) === text) this.answered.forgets(id);

// apps/desktop/src/daemon/routing-again.ts, the module's comment, one more item of its list
// - No commit holds the answers yet. From then on the file is somebody's later word.
```

With it O and V store the choice and commit it, D and C leave the head at the person's route, and K commits the answer without the route. `routing-again.test.ts`, `daemon-word-own-routing.test.ts` and `daemon-route-commit.test.ts` pass beside them. The two lines bring `daemon-word.ts` to 1000 lines, which is the limit. The fix owes a case each of O, D and K in `daemon-word-own-routing.test.ts`.

The search above prints `docs/architecture.md:464` alone. It is a sample on the fact's words: the Korean edition and the module's comment state the same. In both editions the three conditions gain a fourth:

```text
docs/architecture.md:464, in place of "no commit changed the file since, and the record holds the same answers.":
no commit changed the file since, the record holds the same answers, and no commit holds those answers yet.

docs/architecture.ko.md:464, in place of "그 뒤로 파일을 바꾼 커밋이 없고, 기록의 답이 그대로일 때입니다.":
그 뒤로 파일을 바꾼 커밋이 없고, 기록의 답이 그대로이며, 그 답을 담은 커밋이 아직 없을 때입니다.

gaps.md:69, in place of "The build is refused over the file until somebody commits it.":
The build is refused over the file until somebody commits it. Where the person takes the whole file back instead, the route is lost with nothing said, and they choose it again in the view.
```

```aicd
verdict: fixed 644a4a9ac
answer: The kept text is gone in place of being dropped at more moments, and the source is 20 lines shorter for it (93 added, 113 removed). Commits `55db8148a`, `b20a4cfbf`, `644a4a9ac`. `answersAgain` reads at each commit whether the answer is still owed to `routing.md`: the worktree's record of decisions holds an answer that the head's record does not, the head's `routing.md` is the one the last failed try met, somebody else's change stands in the file no more, and that last try was refused over such a change. Only the last of these is no file's to say, and the daemon held it already, since the view says why a commit waits (`word-tries.ts#WordTries`). So C and K need no mark of their own: once Owlery wrote the route again and git refused the commit, the last refusal is git's. The tried fix was not taken, for it keeps the memory and names two more moments at which it goes. What the replaced class handled and is kept, each by a case that was green before the change: the route written again, "waits where the file it rewrote was changed", its way "the whole file is taken back with git"; with the branch's new name, "is committed with the route it chose and the branch's new name"; after a second answer, "is committed with the route it chose after a second answer"; a later answer over an earlier one, `own-routing.test.ts`, whose read `answersAgain` uses; none where the record holds the answer no more, a row of `routing-again.test.ts`; under a change of the view, "leaves the route to a change of it in the view since"; nothing written into a worktree that takes no commit, "is written into no file of a worktree that takes no commit". What is handled no more: an answer whose next try after the take-back was refused for another reason, as where the worktree stood on another branch, is committed without its route, where the class still wrote it (`gaps.md:66` and `changelog.md:35` say so, and the last case named here holds it); the line the answer adds bears the day it is written again; and of two answers to the route that both wait, the last alone is written again. One loss of the class is gone: with a new name and a change of the view waiting too, the answer is written again over the name, held by the row "and the branch's new name", so that sentence left `gaps.md`. The class of the unit, each way out of `answersAgain` with its case in `routing-again.test.ts`: the ten rows of "is given nothing where", and the text given in "is given with the answers the head's record lacks" and "asks for those answers alone that no commit holds"; its three callers, the commit of a word, the commit of a change of the view and the view's refusal, in `daemon-word-own-routing.test.ts`. The five ways: C "is committed without the route it chose where the person took the file back while it held Owlery's own change alone"; K "took the file back once more after Owlery had written the route there again"; O, V and D "writes the route it chose into no later word's commit, and leaves the view to take that very route", O in its row "a stage's commit took the record alone" and V with D in its row "put the old file back in a commit of their own". Those four were red over the source of `ec5eb027f`, and so was the case of the worktree that takes no commit, whose promise changed. Breaks: 17, of which 15 were red at once; the model not written again and the view held against the answer while another change of it waits survived, and the two cases of `b20a4cfbf` turn them red. The search of the `evidence:` line, run at `644a4a9ac`, prints nothing: both editions of `docs/architecture.md`, the module's comment, S18 of `frame/design.md`, `gaps.md` and `changelog.md` say what is built. Cases that drive another program: `apps/desktop/test/daemon-word-own-routing.test.ts` "is committed without the route it chose where the person took the file back while": the take-out stands on the first failed try, shown reached by the wait at line 143, the reads on the commits, at lines 161, 162, 167, 168 and 171; "is committed without the route it chose where the person took the file back once more": the first take-out stands on the wait that names the file, shown reached by the wait at line 148, the read of the file and the second take-out on git's refusal, at line 181, the reads on nothing owed, at line 186; "writes the route it chose into no later word's commit": the person's commits stand on the wait that names the file, at line 148, and on nothing owed, at line 198, the reads on the commits, at lines 210, 212 and 214; "leaves the route to a change of it in the view since, which": the take-out stands on the change that waits, at line 226, the reads on nothing owed, at lines 228 and 229; "leaves the route to the one the person chooses in the view between": the take-out stands on the waits at lines 246 and 249, the reads on the commit, at line 253; "leaves the route to a change of it in the view since where": the take-out stands on the change that waits, at line 264, the read of the file on both refusals, at lines 267 and 268, the reads on nothing owed, at lines 271 and 272; "is written into no file of a worktree that takes no commit": the switch and the take-out stand on the wait that names the file, at line 148, the read of the file on the wait that names the branch, at line 282, the reads on nothing owed, at line 285, and on the commit, at line 288; "is committed with the route and the model": the take-out stands on the wait that names the file, at line 148, the reads on nothing owed, at line 300; none in `apps/desktop/test/routing-again.test.ts`: calls of the module on a repository of its own, each waited for
location: `apps/desktop/src/daemon/routing-again.ts`, `apps/desktop/src/daemon/daemon-word.ts`, `apps/desktop/src/daemon/daemon-route.ts`, `apps/desktop/src/daemon/daemon-wiring-word.ts`, `apps/desktop/src/daemon/route-change.ts`, `apps/desktop/test/routing-again.test.ts`, `apps/desktop/test/daemon-word-own-routing.test.ts`, `docs/architecture.md:464`, `docs/architecture.ko.md:464`, `agentory/threads/1798318086-a-session-writes-no-ruling-in-owlerys-name/gaps.md`, `agentory/threads/1798318086-a-session-writes-no-ruling-in-owlerys-name/changelog.md`, `agentory/threads/1798318086-a-session-writes-no-ruling-in-owlerys-name/frame/design.md`
```

## Confirmations

```aicd
confirms: round-6#1
```
What holds: a record that the worktree holds again as the cut session committed it is given its text before the commit, at `apps/desktop/src/daemon/cut-session-records.ts:243`. D1, P1 and P4 of round 6 ran again and leave no forged ruling at the head. The person's hand edit over the forged text, three acts in a row, stays named in `gaps.md`.

```aicd
confirms: round-6#2
```
What holds: D8 ran again. The chain goes on at the first start and gives the head both records back, and a word in the window is taken. The comparison is of git's blob with what the head is given back, so a record that stood loose before the session still refuses the start.

```aicd
confirms: round-6#3
```
What holds: D3 ran again, and the reversal written by hand while no daemon ran is applied. An edit in a record the session had changed too, and one after a crash, go back with their text kept, as `frame/design.md` *Cases left out* says; it was not judged again. The bytes read at the close are those of the session, since its process has ended before (`apps/desktop/src/daemon/daemon-chain-stage.ts:421`).

```aicd
confirms: round-6#4
```
What holds: W1 and W2 ran again. After the checkout the answer is committed with its route, and after a rename the work item keeps its records and a reversal is taken. Finding 1 is a new defect in the unit that this fix made.

```aicd
confirms: round-6#5
```
What holds: W3 ran again. The reversal is committed alone and the head keeps its route. Each of the four callers of `routingStands` asks whether a change of the view waits, by the work item's id.

```aicd
confirms: round-6#6
```
What holds: P2 ran again. The start goes on, one decision says that the commits were not read, and the merge says so once and then goes on.

What matched: does the change do what the issue asks. Yes, beside finding 1. No probe wrote an answer's route over a change of it in the view that waits, over a later answer, or over a text that differs from the head's, committed one answer twice, or left a second directory while the daemon lives.

What matched: is an answer lost with nothing said beyond the four limits of `gaps.md`. One more way, O of finding 1, which `gaps.md` names up to the refused build. The four are narrow enough to leave. A restart while the file waits, and a line that comes and goes between two tries, each end in an answer committed without its route, and the view shows the route the head holds. The person can choose it there, once finding 1's refusal is gone. The model lost beside a rename and a change of the view takes three waiting acts at once. The fourth follows from an act the message advises against.

What matched: does each act that must not be cut half way stand beside the stop's limit. Yes, by reading. The session is ended within two seconds by `KILL_AFTER_MS`, and the commits have three seconds and then the signal, which takes the index back at `apps/desktop/src/daemon/worktree-stands.ts:181`. The texts are kept by a write to a file beside and a rename (`apps/desktop/src/daemon/whole-file.ts:25`), so the ten seconds' end leaves the old text or the new one. A read of git that hangs at the close leaves `endedOn` null, and the next daemon then looks as after a crash. A put-back cut in the middle keeps its look first and is finished by the next daemon.

What matched: the merge. Git resolved it alone, `git show --cc` prints no file, and no sentence of the records speaks against the stop of #2156 or the launcher of #2109.

What matched: do the tests protect the change. Two seams that this round broke turned a case red each, as `## Probes` says. The ways of finding 1 are held by no case.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` holds the turns of a running chain, and the lines added ask the cut stage's subject before the turn's first commit.

One subject: `apps/desktop/src/daemon/daemon-chain-start.ts` holds the start of a chain, and the lines added ask `cut-session-records.ts` which loose records are Owlery's.

One subject: `apps/desktop/src/daemon/daemon-word.ts` holds the person's words and their commit, and the text written again stands in `routing-again.ts`.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` prints no line, so no case is judged by it.

Cases that drive another program:

- `apps/desktop/test/chain-cut-records.test.ts` "starts the chain over the text put back": the end of the daemon stands on the session having written, shown reached by the wait at line 70; the reads stand on the chain at rest, shown reached by the wait at line 115
- `apps/desktop/test/chain-cut-records.test.ts` "leaves a reversal that the person wrote by hand": the edit stands on a closed daemon, shown reached by the wait at line 72; the reads stand on the chain at rest, shown reached by the wait at line 125
- `apps/desktop/test/chain-cut-records.test.ts` "is put back with what the person wrote over it": the switch and the edit stand on a closed daemon, shown reached by the wait at line 72; the reads stand on the chain at rest, shown reached by the wait at line 139
- `apps/desktop/test/daemon-word-own-routing.test.ts` "is committed without the file where it changes nothing there": the reads stand on the word's commit, shown reached by the wait at line 70, and on nothing owed, at line 72
- `apps/desktop/test/daemon-word-own-routing.test.ts` "is refused where it is an answer that would change the file": the reads and the person's commit stand on the refusal, shown reached by the wait at line 86; the later reads stand on the commit, shown reached by the waits at lines 92, 93 and 96
- `apps/desktop/test/daemon-word-own-routing.test.ts` "waits where the file it rewrote was changed": the edit stands on the first failed try, shown reached by the wait at line 110; the take-out stands on the wait that names the file, at line 115; the reads stand on the commit, at lines 119 and 121
- `apps/desktop/test/daemon-word-own-routing.test.ts` "is committed without the route it chose": the take-out stands on the first failed try, shown reached by the wait at line 139; the reads stand on the commit, at lines 157 and 158
- `apps/desktop/test/daemon-word-own-routing.test.ts` "leaves the route to a change of it in the view since" (two cases): the take-out stands on the change that waits over the file, shown reached by the waits at lines 166 and 185; the read of the file stands on both tries refused, at lines 169 and 170, and 188 and 189; the later reads stand on nothing owed, at lines 173 and 174, and 192 and 193
- `apps/desktop/test/daemon-word-own-routing.test.ts` "is written into no file of a worktree that takes no commit": the switch and the take-out stand on the wait that names the file, shown reached by the wait at line 144; the read of the file stands on the wait that names the branch, at line 203; the later reads stand on nothing owed, at lines 207 and 208
- `apps/desktop/test/daemon-word-own-routing.test.ts` "is committed with the route it chose after a second answer": the take-out stands on the wait that names the file, shown reached by the wait at line 218; the reads stand on nothing owed, at line 220
- `apps/desktop/test/daemon-word-own-routing.test.ts` "is committed with the route it chose and the branch's new name": the edit stands on the failed try, shown reached by the wait at line 236, the take-out on the wait at line 241, and the reads on the commit, at lines 243 and 245
- `apps/desktop/test/daemon-word-own-routing.test.ts` "waits where it is a branch's new name, which the file holds": the reads and the take-out stand on the wait that names the file, shown reached by the wait at line 279; the later reads stand on the commit, at lines 284 and 287
- `apps/desktop/test/daemon-word-own-routing.test.ts` "waits where it is a branch's new name with a change of the route": the take-out stands on both waits, shown reached at lines 299 and 300; the reads stand on nothing owed, at lines 302 and 303
- `apps/desktop/test/daemon-word-own-routing.test.ts` "writes a branch's new name into no file": the switch and the take-out stand on the wait that names the file, shown reached by the wait at line 315; the read stands on the wait that names the branch, at line 318
- `apps/desktop/test/chain-branch-name.test.ts` "stops the chain before any stage": the start stands on the name that waits, shown reached by the wait at line 129; the reads stand on the chain stopped, at line 131
- `apps/desktop/test/chain-branch-name.test.ts` "lets the chain go on at the route the head holds": the start stands on the change that waits, shown reached by the wait at line 143; the reads stand on the chain at rest, at line 145
- `apps/desktop/test/daemon-branch-name.test.ts` "is tried at once, before the wait after a failure is over": the edit stands on the first failed try, shown reached by the wait at line 86; the take-out stands on the wait at line 93; the last read stands on the commit, at line 96
- none in `apps/desktop/test/routing-again.test.ts`, `apps/desktop/test/own-routing.test.ts`, `apps/desktop/test/route-change.test.ts`: calls of the modules on texts and files of their own; `apps/desktop/test/cut-session-records.test.ts`, `apps/desktop/test/cut-stage-files.test.ts`, `apps/desktop/test/own-routing-stands.test.ts`, `apps/desktop/test/renamed-routing.test.ts`, `apps/desktop/test/branch-follow.test.ts`: calls of the modules on a repository of their own, each waited for

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite at the head, the built-app files among it | `gaps.md` *Not verified*, rows 5 and 6 | the broad run |
| The put-back after a real role session, in the built app | `gaps.md` *Not verified*, row 3 | the orchestrator's run on the real path |
| A stop whose git hangs while a cut stage's records are read, which this round read and did not run | `apps/desktop/src/daemon/daemon-chain-stage.ts:423` | the orchestrator |

## Probes

Each file ran with `node scripts/test-in-electron.mjs <file>` from `apps/desktop` of a clone, on real git. In each case of `test/test_tmp_again.test.ts` the head's route is the whole Owl Chain, the answer chose "Inspection only", and a hook refused its first commit.

| Command | Result |
|---|---|
| `test/test_tmp_again.test.ts` C: the hook goes and the file is taken back, the answer is committed without the route; a line is added, a decision reversed, the file taken back, a second decision reversed | at the target the last commit writes "straight to the PR" |
| `test/test_tmp_again.test.ts` D: a line is added, the hook goes, the file is taken back and the route is written again and committed; the old file is put back in a commit, a decision reversed. Again with both commits made by hand | at the target the reversal's commit writes "straight to the PR" over the person's commit, both times |
| `test/test_tmp_again.test.ts` K: as D, with a hook that refuses the second write; the hook goes and the file is taken back | at the target the answer is committed with "straight to the PR" |
| `test/test_tmp_again.test.ts` V: as D, with "Inspection only" chosen in the view in place of the reversal | at the target refused: "The work item's route is already "Inspection only" and "Stop at the branch"." |
| `test/test_tmp_again.test.ts` O: a line is added, the hook goes, `decisions.md` is committed alone as a stage's commit does, the file is taken back; then a reversal, or "Inspection only" chosen in the view | at the target nothing waits and the head keeps the whole chain; the reversal then writes "straight to the PR"; the choice in the view is refused as in V |
| the fix of finding 1 in the clone, with `test/test_tmp_again.test.ts test/routing-again.test.ts test/daemon-word-own-routing.test.ts test/daemon-route-commit.test.ts` | 51 of 51 cases passed. C, D, K and the reversal of O leave the head's route, V and O store the choice and commit it |
| round 6's `test/test_tmp_chain.test.ts` (D1, D3, D8), `test/test_tmp_word.test.ts` (W1 to W3) and `test/test_tmp_cut.test.ts` (P1 to P6), with `test/chain-cut-records.test.ts` | 20 of 20 cases passed, and each printed what the confirmations say |
| `endedOn === tip` taken out of `apps/desktop/src/daemon/daemon-chain-stage.ts:430`, with `test/chain-cut-records.test.ts` | 1 of 8 cases failed: "is put back with what the person wrote over it" |
| `!this.viewed(id)` taken out of `apps/desktop/src/daemon/daemon-word.ts:882`, with `test/daemon-word-own-routing.test.ts` | 1 of 16 cases failed: "leaves the route to a change of it in the view since" |
