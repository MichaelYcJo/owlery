# Review round 9: 1798318086-a-session-writes-no-ruling-in-owlerys-name

```aicd
target: a818884a902eaf48b56f5129855734696878cf48, fixes acb70cca323320bacbf0ae44df5bb0c4a0e8deb2..a818884a902eaf48b56f5129855734696878cf48
```

This is the verifying round after the inspection that `05b15a03f` records, which withheld on two grounds, and after two merges of `origin/release/next`, `1773d85c8` and `f671119a8`. Reviewed as code: the branch's own commits of the range and the lines the two resolutions wrote. The text the merges brought in was not reviewed. The probes ran in a clone at the target. "The memory" is the file `owlery-route-judgment.json`, by which Owlery knows its own judgment of the route. Carried and not read again: the closes of rounds 6 to 8, whose code the range leaves alone but for `daemon-word.ts`.

No `must` stands. Both grounds of the inspection are met at the target.

## Findings

### 1. No case holds that Owlery remembers its judgment before it writes it, so a change of that order passes the suite

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/test/stages-before-build.test.ts:471`
evidence: executed `node scripts/test-in-electron.mjs test/route-left.test.ts test/own-routing.test.ts test/stages-before-build.test.ts test/chain-route-left.test.ts test/daemon-word-own-routing.test.ts` with the two writes of `apps/desktop/src/daemon/stages-before-build.ts:417` exchanged, and `test/stages-before-build.test.ts` with the case below, with and without that exchange
```

Why it matters: `docs/architecture.md:648` says that the memory "is written right before the judgment", and the title of the case at line 471 says "from before the routing is written". The case reads the memory only once both writes are done. With the two writes exchanged, every case of the five files about it passes. A memory that cannot be written, or a daemon that ends between the two writes, would then leave a judgment in `routing.md` that Owlery made and does not know. The chain would stop over it at each start until the person commits or takes back the file.

The code at the target has the right order. Probe P put a folder at the memory's place: the chain stopped with the reason, `routing.md` stood as before, and the next start made the judgment once the folder was gone. So only the case is owed. It passes at the target and fails with the exchange.

```ts
// apps/desktop/test/stages-before-build.test.ts, in the case at line 471, before the comment "A judgment whose first commit stands leaves nothing held"
      // Where Owlery cannot hold it, the routing stands as it stood, so no run finds a judgment there that is nobody's.
      const cannot = routed();
      const [at, before] = [await judgmentWaitsFile(cannot.repo), readFileSync(join(cannot.repo, ROUTING), "utf8")];
      write(at, "held", "x");
      await expect(recordRouteJudgment(cannot.place, await cannot.read(), OWL_CHAIN_SKELETON, SMALL, NOW)).rejects.toThrow(/owlery-route-judgment\.json/u);
      expect([readFileSync(join(cannot.repo, ROUTING), "utf8"), status(cannot.repo)]).toEqual([before, []]);

```

```aicd
verdict: deferred #2006
answer: The code writes the two in the right order, and the case alone is owed. The chain of findings that ends at round-8#1 stops the fixes, so a `should` is put off (`frame/plan.md` *Judgments of the run*). A line of #2006 holds the case, which this record gives ready to paste and shown red.
```

## Confirmations

What matched: the inspection's second ground, its probe J written anew. The route was left to the orchestrator, the text of a judgment "Inspection only" was written into `routing.md` by hand, and a decision was reversed. The commit held `decisions.md` alone, and the head held no judgment. The chain then stopped, named the file and asked no orchestrator. Once the file was taken back, the next start asked the orchestrator and committed its judgment.

What matched: what a session can forge. Beside the memory of a real judgment, the same text with another day, commit read, grounds, line of a model, destination, planning or a note reads as somebody else's, in the chain's read and in the word's. So does a judgment over a head that was judged before, where the memory names another judgment or the older head (`apps/desktop/src/daemon/route-left.ts:55`). What a session in a pane can still do, by writing the memory itself, and the replay after another commit took the judgment, stand in `gaps.md:69` and `gaps.md:70`.

What matched: a memory that is missing, cut, of another form or not a file. It holds nothing, and the judgment in the file reads as somebody else's (`apps/desktop/src/daemon/judgment-waits.ts:41`). With the memory gone and the daemon started again, a reversal was committed alone and the chain stopped and named the file. Once the person committed the file, the chain went on to its end and asked no orchestrator. So neither a stranger's change passes nor does the work item stay stuck.

What matched: an end of the daemon at each point of `recordRouteJudgment`. After the memory alone, the routing equals the head's and the next judgment writes the memory anew. After the routing, the memory says the judgment is Owlery's, and the next run commits it with what `decisions.md` still owes. After the commit, the head's routing is another text than the one the memory names, so the memory counts for nothing. The first point was read alone, and probe R left a memory behind a commit that had taken the judgment.

What matched: `ownRouting` beside Owlery's other writes. Over a waiting judgment, a branch renamed by hand was committed with the judgment, and the chain went on. A change of the route in the view was committed over it, with no `route` block left.

What matched: the inspection's first ground, `changelog.md:36`, sentence by sentence. After a take-back, the name, the route and the model were written again and committed. With the daemon restarted after the take-back, none came again; the name written into the `Branch` row by hand was committed with the answers, and the route chosen in the view after it was committed too. With the restart before the take-back, all three came again. The one sentence that reads wider than the code is a nit below.

What matched: the split into `owed-reads.ts`. The failed tries are forgotten after the `await` of `OwedReads.read`, with no act of the daemon's timers between: only a continuation that is ready already runs there. In that moment `owes` is false, so the lists show nothing owed and the pass tries nothing. A second read that ends in it and finds a word owed can lose its earlier failure, and the next pass then tries at once and not after a minute. It tells and commits nothing wrong.

What matched: the merges. Each sentence of both editions of `docs/architecture.md`, `docs/aicd.md` and `docs/product.md` stands at each merge as often as the two sides and their base give it, so nothing of either side is lost or doubled. The rules on hooks and on the memory agree. In the source, the resolutions wrote lines of their own only in the comments of `daemon-chain-start.ts` and `route-left.ts`, which hold both sides.

What matched: the cases moved to the signing program. In `cut-session-records.test.ts` and `cut-stage-files.test.ts` each case asserts what it asserted under the hook. The count of decisions is the one change: with signing on, Owlery also tells of the session's unsigned commit, so the case counts the others apart and the whole beside them. The refusal comes later than a `pre-commit` hook's, once git wrote the tree, and no case reads what lies between.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` prints no line, so no case is judged by it.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` holds the turns of a running chain, and the lines added ask the cut stage's subject before the turn's first commit.

One subject: `apps/desktop/src/daemon/daemon-chain-start.ts` holds the start of a chain, and the lines added have `cut-session-records.ts` put back what a cut stage's session did.

Cases that drive another program:

- `apps/desktop/test/chain-route-left.test.ts` "stops the chain before a session of the orchestrator starts, and is neither committed": the reads stand on the chain's stop, shown reached by the wait at line 144
- `apps/desktop/test/chain-route-left.test.ts` "stops the chain of the next daemon where it stands in place": the end of the first daemon and the write of the file stand on the chain's stop, shown reached by the wait at line 152; the reads and the second write on the next chain's stop, at line 159; the last reads on the chain's rest, at line 164
- `apps/desktop/test/chain-route-left.test.ts` "is somebody else's where the orchestrator did not make it": the reads stand on the end of each call of the command, shown reached by the wait at line 286
- `apps/desktop/test/daemon-word-own-routing.test.ts` "is committed without the file where it changes nothing there": the reads stand on the commit and on nothing owed, shown reached by the waits after the reversal, at lines 77 and 79
- `apps/desktop/test/daemon-word-own-routing.test.ts` "is refused where it is an answer that would change a file that holds a judgment": the reads stand on the refusal, shown reached by the wait at line 94
- `apps/desktop/test/daemon-word-own-routing.test.ts` "waits where the file it rewrote was changed": the edit stands on git's refusal, shown reached by the wait at line 131; the take-out on the wait that names the file, at line 136; the reads on the commit, at line 140
- `apps/desktop/test/daemon-word-own-routing.test.ts` the cases on `answeredBeside`, from line 172 to line 330: the edit stands on git's refusal, shown reached by the wait at line 159, and each take-out on the wait that names the file, at line 164, 242, 262 or 326; the later reads stand on nothing owed or on the commit, each waited for on the line before it; where git signs again before a take-out, at lines 195 and 281, the read of the file stands on the new refusal, at lines 197 and 284
- `apps/desktop/test/daemon-word-own-routing.test.ts` "is committed with the route it chose and the branch's new name": the edit stands on git's refusal, shown reached by the wait at line 343; the take-back on the wait that names the file, at line 348; the reads on the commit, at line 350
- `apps/desktop/test/daemon-word-own-routing.test.ts` "waits where it is a change of the route in the view over a judgment": the reads stand on the wait that names the file, shown reached by the wait at line 365
- `apps/desktop/test/watch-merge-waits.test.ts` "calls the person to the routing once a change": the rename stands on the first line of the merge, shown reached by the wait at line 314; the edit on git's refusal, at line 321; the take-out on the line that names the file, at line 325; the last reads on nothing owed, at line 328
- `apps/desktop/test/reversal-merge.test.ts` "waits for the inspection the commit lapsed, and for nothing of the person's": the edit and the reversal stand on the cleared inspection, shown reached by the wait at line 68; the read of git on the lapsed one, at line 72; the last reads on the merge's line, at line 74, and `wordOwed` is null all through, since nothing runs and no try failed
- `apps/desktop/test/cut-stage-files.test.ts` "holds back a word the person writes while the act before a merge commits": the read of the order stands on the signing program at work, shown reached by the wait at line 536; the last read on the end of the merge, at line 542
- none in `apps/desktop/test/cut-session-records.test.ts`, the other cases of `apps/desktop/test/cut-stage-files.test.ts`, `apps/desktop/test/stages-before-build.test.ts`, `apps/desktop/test/routing-again.test.ts`: calls of the units on a repository of their own, each waited for; `apps/desktop/test/route-left.test.ts`, `apps/desktop/test/own-routing.test.ts`, `apps/desktop/test/role-grants.test.ts`, `apps/desktop/test/role-bundle-texts.test.ts`: texts and values alone; `apps/desktop/test/chain-branch-name.test.ts`, `apps/desktop/test/chain-session-commits.test.ts`, `apps/desktop/test/chain-word-during-build.test.ts`, `apps/desktop/test/cut-files-merge.test.ts`, `apps/desktop/test/daemon-branch-name.test.ts`, `apps/desktop/test/daemon-route-commit.test.ts`: the merge joined the lines of both sides and wrote none of its own

## Nits

| What differs | Location |
|---|---|
| "It does not write the route and the models again where git refused the commit for another reason in between" is wider than the code. Where git refused a commit after the take-back, as over a locked index, Owlery had written both again by then, and the commit held them. They stay lost where the try did not come to write, as while the worktree stood on another branch. Text: "It does not write the route and the models again where it could not try in between, as while the worktree stood on another branch: choose the route again in the work item's view then." The view says "is already" where the route stands, so nobody does something wrong by it | `changelog.md:36` |
| No row names the two rules the memory changed: the one that opens "A crafter's commands are refused each file" and the one that opens "Where a judgment of the route was written into `routing.md` and not committed". Row: "A judgment of the route in `routing.md` that no commit holds is Owlery's only where Owlery holds, in the worktree's git directory, that this one waits over the head's routing, and a role session's commands are refused that file", with these two rules of `docs/architecture.md` and `docs/architecture.ko.md` | `frame/design.md` *Rule changes* |
| The section does not say what an update does to a judgment an earlier build left without a commit, which `gaps.md:68` does. Entry: "A judgment of the route that an earlier build wrote and could not commit reads as somebody else's change: the chain stops and names `routing.md`, and the person commits it or takes it back" | `frame/plan.md` *Operational impact* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| That the branch's new name is written again after a try refused while the worktree stood on another branch, which `gaps.md:66` says. Read in `apps/desktop/src/daemon/owed-reads.ts` and `daemon-word.ts#commitOwed`, where the name stays owed through that try, and not run | `gaps.md:66`, `changelog.md:36` | the inspector, whose probe `N-other` ran that way |
| The whole suite at the head, the built-app files among it | `gaps.md` *Not verified*, rows 1 and 2, closed at a commit before the merges | the broad run |

## Probes

Two more runs were stopped while they waited for the machine and gave nothing: `test/reversal-merge.test.ts` with a later read, whose question the reading answered, and the take-back with the worktree off its branch at the next try.

Each file ran with `node scripts/test-in-electron.mjs <file>` from `apps/desktop` of a clone, on real git, with the signing program of `test/signing-program.ts` where git had to refuse.

| Command | Result |
|---|---|
| `test/test_tmp_judged.test.ts` J: a judgment written by hand, a reversal, the chain, a take-back, the chain | the reversal's commit holds `decisions.md` alone; the chain stops and names the file with no orchestrator asked; after the take-back it is asked once and its judgment committed |
| `test/test_tmp_judged.test.ts` P: a folder at the memory's place, the chain, the folder removed, the chain | stopped with `EISDIR` and the file's name, nothing written; then the judgment is committed and the memory gone |
| `test/test_tmp_judged.test.ts` Q: git refuses the judgment's commit, the daemon ends, the memory is removed, the next daemon meets a reversal, the chain, a commit of the file by hand, the chain | the reversal is committed alone; the chain stops and names the file; after the commit it runs to its end with no orchestrator asked |
| `test/test_tmp_judged.test.ts` R: git refuses the judgment's commit, the branch is renamed by hand, the chain | one commit holds the new name and the judgment, the memory stays and counts for nothing, and the chain runs to its end |
| `test/test_tmp_judged.test.ts` V: git refuses the judgment's commit, the route is changed in the view | the change is committed over it, with no `route` block |
| `test/test_tmp_judged.test.ts` U: one field changed beside the held judgment, for each of eight fields, and a head judged before | somebody else's each time, but for the branch's name, which is Owlery's in the word's read |
| `test/test_tmp_back.test.ts` N0, N-other, N-restart, N-before: an answer with a route and a model, a rename, another line, a take-back; with a locked index, with a restart after it and with one before it | written again and committed, but after the restart that followed the take-back; there the name by hand and the view's route were each committed |
| the five files of finding 1, with the two writes exchanged and `judgmentSays` cut to the route, the grounds and the commit read | 120 of 121 cases pass; `test/route-left.test.ts` fails on the cut, and nothing fails on the exchange |
| `test/stages-before-build.test.ts` with the case of finding 1 | 31 of 31 pass; with the two writes exchanged, that case fails |
