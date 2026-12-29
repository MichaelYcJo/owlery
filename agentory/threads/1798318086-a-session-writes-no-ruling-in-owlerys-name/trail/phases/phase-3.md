# Phase 3: 1798318086-a-session-writes-no-ruling-in-owlerys-name

## What this phase found

**How Owlery tells its own text of `routing.md`.** `apps/desktop/src/daemon/own-routing.ts#ownRouting` runs Owlery's own writers over the head's text and compares the result with the worktree's byte for byte. The writers are the ones that write the branch's name, a change of the route in the view, the batch's route, the judgment of the route and the models. The day and the grounds of a change come from the line it left in the file, and the answers from the record of decisions. Judged against S17 and `frame/plan.md` *Alternatives considered* row 15.

**Which reader takes which text.** One read, `own-routing.ts#routingStands`, answers for every commit Owlery makes of the file.

| What asks | What it decides by | What the step after it decides by |
|---|---|---|
| The answer of the batch, before it writes | the file, the index and the head at the press, and whether the answer moves the route or a model there (`answersMove`) | `daemon-word.ts#routingCarried` reads all of them again at the commit. A change made between the two makes the commit wait |
| The commit of a word or of a name | the same read in the worktree's turn | git takes the file as it stands at `git commit`, a moment later. Nothing holds the file between the two (`gaps.md` *Not done*) |
| The commit of a route changed in the view | the same read, then `route-change.ts#commitPlan` with the text it read | `commitPlan` waits where the file's text is no longer the one git was asked about |
| A rename made outside Owlery | the same read, in the turn that writes the name | the commit of the name reads it again and waits by itself |

A read of the head that fails throws, so the commit waits as one that failed and the answer is refused with git's words. A merge of the base changes neither side of the comparison unless the base changes this work item's file. The base's name is read nowhere here. After a daemon that ended half way, the next one reads the same files, and the reason a change of the route waits is in the store (`RouteChange.refused`, which #2016 built).

**Departures from the frame.**

- `renamed-routing.ts` let a rename made outside Owlery pass over any loose change while Owlery owed a commit there (`Followed.ownChange`), which the frame does not name. That took a person's change along with the name. The exemption is removed, since the new read tells the two apart. Judged against S18.
- S19's comparison and S17's read the text with the line ends git commits it with (`given-back.ts#textAsCommitted`), and the row is written back with the file's own ends. The frame gives that for `routing.md` alone. Without it a framer's answer in a checkout with `core.autocrlf` would leave `questions.md` out of every commit.

**Gaps of the frame filled.**

- A foreign change that stands in the index alone counts as somebody else's, since the commit of the file writes over it. A file taken out of the index counts too. The index of `questions.md` is not read, as before.
- The line that says how long a word waits is not one of Owlery's own writes in S17's list. That word commits the file at once and refuses a loose one, so a loose line of it is read as somebody's.
- An answer whose model is left out of the row reads as Owlery's only while the record owes that answer, or where the text before named another model. Otherwise a person who deletes an answered model by hand would have it committed as Owlery's.
- A change that waits is tried again as soon as the file's text changes, for a word too (`daemon-word.ts#owedTexts`). Taking the change back would otherwise wait for the next retry.
- A change of the route given in the view over a foreign change is taken and stored, and waits. It is not refused, as S18 has it for that act.

**Choices from `left to the build`.** Row 19: a wait says "`<path>` holds a change Owlery did not write: commit that change or take it back", where the view shows git's reason today. A refused answer says "Nothing was written: your answer changes `<path>`, which holds a change Owlery did not write. Commit that change or take it back, and answer again." Row 14: the searches of R5 and R3 print nothing the frame does not list. Beside them, the comments of `daemon-route.ts`, `route-change.ts`, `word-commit.ts` and `renamed-routing.ts` said that an edit stays under Owlery's change or goes with it, and are rewritten.

**What the frame names that has moved.** Its coordinates in R3 and R5 still print. The change that #2016 made to `routeOwed` holds what S18 asks of a restart, and nothing was added for it.

**What phase 4 needs.**

- `routingStands` and `ownRouting` need only the worktree and the directory, or the two texts. The read of a cut stage can use them where it kept no text of `routing.md` to read against.
- The rule that opens "The daemon commits a person's word" in both editions of `docs/architecture.md` now names three more test files in its `check:` line, and phase 4 edits another rule of that section.
- `changelog.md` says of this phase: an answer over a foreign change of `routing.md` is refused, a route or a name waits and the view names the file, a word that changes nothing there no longer takes it along, and `questions.md` goes along only where the answered rows are its one change. The limits are in `gaps.md` *Not done*.
- The base has moved by #2167, which changes no file this phase changes.

**The runs.** The 125 test files outside the layer `app` that read the change, that count git's processes or that check the documents, with `session-left.test.ts` and `pull-request-left.test.ts`, ran at `85fd632b7`. One case failed there: `daemon-branch-name.test.ts`, "is tried at once, before the wait after a failure is over". It wrote a person's line into the routing and had the commit take it, which S18 ends. It is rewritten to hold the wait and then the commit, and its file passed. No source file changed after that run but for the wrap of one comment. The built-app files are left to the broad gate.

The new cases seen red, each with `agentic mutate <file> --timeout 0 --cwd apps/desktop --replace <pair> --tests "node scripts/test-in-electron.mjs <test files>"`, the pair described:

| File | Break | Test files | Result |
|---|---|---|---|
| `apps/desktop/src/daemon/own-routing.ts` | a model left out is always Owlery's; the batch's line is taken without the answer; the judgment is read with the row's models alone; the index is not read; a head that cannot be read counts as none; the head's record is not read; the line ends are the file's; the route the answer moves is not looked at; the models are compared as a whole | `test/own-routing.test.ts`, `test/own-routing-stands.test.ts` | red, all nine |
| `apps/desktop/src/daemon/own-routing.ts` | a line the head holds counts for every line like it | `test/own-routing.test.ts` | survived first. Red with a case of a route chosen again the same day |
| `apps/desktop/src/daemon/route-change.ts` | a foreign change is written over; a text that changed after the read is written over | `test/route-change.test.ts` | red, both |
| `apps/desktop/src/daemon/frame-answers.ts` | the file goes along with another change; the line ends are the file's; the row is written with git's ends | `test/frame-answers.test.ts` | red, all three |
| `apps/desktop/src/daemon/frame-answers.ts` | the file goes along with another change | `test/chain-word-during-build.test.ts` | red in the case of S19 |
| `apps/desktop/src/daemon/renamed-routing.ts` | the rename passes over a foreign change | `test/renamed-routing.test.ts`, `test/branch-follow.test.ts` | red |
| `apps/desktop/src/daemon/daemon-word.ts` | a foreign change goes along; the answer is written over it; an answer that moves the routing is committed without it | `test/daemon-word-own-routing.test.ts` | red, all three |
| `apps/desktop/src/daemon/daemon-word.ts` | a foreign change goes along | `test/chain-word-during-build.test.ts` | red in the case of S17 |
| `apps/desktop/src/daemon/daemon-word.ts` | the pass alone reads the routing's text for a name only | `test/daemon-word-own-routing.test.ts` | survived: the pass then tries at every turn, and the cases see the commit all the same |
| `apps/desktop/src/daemon/daemon-word.ts` | `owedTexts` holds the routing's text for a name only | `test/daemon-word-own-routing.test.ts` | red |
| `apps/desktop/src/daemon/daemon-route.ts` | the commit of a route asks nothing of the file | `test/daemon-word-own-routing.test.ts`, `test/chain-branch-name.test.ts` | red, both files |

The daemon's cases hold with each read of the routing 2 s slower, which no case is meant to notice:

```
agentic mutate apps/desktop/src/daemon/own-routing.ts --timeout 0 --cwd apps/desktop --replace <a wait of 2000 ms before the read of the file> --tests "node scripts/test-in-electron.mjs test/daemon-word-own-routing.test.ts test/daemon-branch-name.test.ts test/chain-branch-name.test.ts test/chain-word-during-build.test.ts -t '2037|S1[789]|refused'"
SURVIVED: the cases passed against the mutation, so nothing they run watches this unit (150.0s)
```

Cases that drive another program:

- `apps/desktop/test/daemon-word-own-routing.test.ts` "is committed without the file where it changes nothing there": the reads stand on the word's commit and on the lists that owe nothing, shown reached by the waits at lines 61 and 63
- `apps/desktop/test/daemon-word-own-routing.test.ts` "is refused where it is an answer that would change the file": the reads and the person's commit stand on the refusal, shown reached by the wait at line 77; the reads after it stand on the commit of the second answer, shown reached by the waits at lines 83, 84 and 87
- `apps/desktop/test/daemon-word-own-routing.test.ts` "waits where the file it rewrote was changed between the answer and its commit": the removal of the hook and the edit stand on the first failed try, shown reached by the wait at line 101; the take-back stands on the wait that names the file, shown reached by the wait at line 106; the reads after it stand on the commit, shown reached by the waits at lines 110 and 112
- `apps/desktop/test/daemon-word-own-routing.test.ts` "waits where it is a change of the route in the view": the reads and the person's commit stand on the wait that names the file, shown reached by the wait at line 125; the reads after it stand on the commit and the lists, shown reached by the waits at lines 131 and 135
- `apps/desktop/test/daemon-word-own-routing.test.ts` "waits where it is a branch's new name": the reads and the take-back stand on the wait that names the file, shown reached by the wait at line 146; the reads after it stand on the commit and the lists, shown reached by the waits at lines 151 and 154
- `apps/desktop/test/daemon-branch-name.test.ts` "is tried at once, before the wait after a failure is over": the edit stands on the first failed try, shown reached by the wait at line 86; the take-back stands on the wait that names the file, shown reached by the wait at line 93; the last read stands on the commit, shown reached by the wait after it
- `apps/desktop/test/chain-branch-name.test.ts` "stops the chain before any stage where the routing holds a change Owlery did not write": the start stands on the name that waits, shown reached by the wait at line 129; the reads stand on the chain stopped, shown reached by the wait at line 131
- `apps/desktop/test/chain-branch-name.test.ts` "lets the chain go on at the route the head holds": the start stands on the change that waits, shown reached by the wait at line 143; the reads stand on the chain at rest, shown reached by the wait at line 145
- `apps/desktop/test/chain-word-during-build.test.ts` "is refused over the `routing.md` the word's commit left out" and "is refused over the frame's `questions.md`": the word is given while the start is held, shown reached by the wait at line 106; the reads stand on the chain stopped, shown reached by the wait at line 218
- none in `apps/desktop/test/own-routing.test.ts`, `apps/desktop/test/route-change.test.ts`: they call the modules on texts of their own; `apps/desktop/test/own-routing-stands.test.ts`, `apps/desktop/test/frame-answers.test.ts`, `apps/desktop/test/renamed-routing.test.ts`, `apps/desktop/test/branch-follow.test.ts`: their changed cases call the modules on a repository of their own and wait for each call; `apps/desktop/test/daemon-route-commit.test.ts`: its changed case lost a line of its setup and waits as before
