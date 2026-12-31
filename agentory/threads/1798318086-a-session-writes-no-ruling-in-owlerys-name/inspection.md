# Inspection: 1798318086-a-session-writes-no-ruling-in-owlerys-name

## Claims re-run

`<scratch>` is the inspector's scratch directory. Each command ran in `apps/desktop` of a clone there, and each break was made there, over the test files its row names, with `node scripts/test-in-electron.mjs --bail 1`. Each red was read for its failing line. The rows whose command says `793fb97be` ran at that commit, which `e50c1761a` follows with `trail/gate.md` alone. The others ran at `bf6c5fcfa`, but for the rows on `frame-answers.ts` and on the built app, which name their commits.

| Claim | Source | Command | Result |
|---|---|---|---|
| A line of the view counts only while the store holds such a change; the index is read; the batch's line is held against the answer; a judgment of the route counts only where Owlery holds it | `trail/phases/phase-3.md:48`, `trail/rounds/round-6.md` finding 5, the second ground of the block at `e0d752665` | `agentic mutate src/daemon/own-routing.ts`, four breaks, over `test/own-routing.test.ts` and `test/own-routing-stands.test.ts` | holds: four red |
| A judgment left in the worktree is Owlery's only where one is held, over the head's very routing, and says the same | `docs/architecture.md:648` | `agentic mutate src/daemon/route-left.ts`, three breaks, over `test/route-left.test.ts test/own-routing.test.ts` | holds: three red |
| An answer's route is written again only after a refusal over somebody else's change, at the head that try met, and for the answers no commit holds | `trail/rounds/round-7.md` finding 1 | `agentic mutate src/daemon/routing-again.ts`, three breaks, over `test/routing-again.test.ts` | holds: three red |
| `questions.md` goes along only where the answered rows are its one change | `trail/phases/phase-3.md:51` | `agentic mutate src/daemon/frame-answers.ts`, one break, over `test/frame-answers.test.ts`, at `e0d752665`; no commit since changed either file | holds: red |
| A foreign change goes along with no word, and an answer that would change the file is refused | `trail/phases/phase-3.md:54` | `agentic mutate src/daemon/daemon-word.ts`, two breaks, over `test/daemon-word-own-routing.test.ts` | holds: two red |
| The breaks of the next daemon's look: the stage says its records are left, a process that may run holds it, the head is given back, a later commit is looked for, the worktree is given its text again at each look, a commit git dropped is told | `trail/phases/phase-4.md:41` and `:43`, `trail/rounds/round-6.md` findings 1 and 6 | `agentic mutate src/daemon/cut-session-records.ts`, six breaks, over `test/cut-session-records.test.ts` | holds: six red |
| What a person changed after a daemon closed stays in a record the session had left alone, and an edit that no longer stands is not written over | `trail/phases/phase-4.md:48`, `trail/rounds/round-6.md` finding 3 | `agentic mutate src/daemon/session-record.ts`, two breaks, over `test/cut-session-records.test.ts` | holds: two red |
| The seams of the put-back: the closing daemon's last read, the chain's start, the turn before its first commit | `trail/phases/phase-4.md:52` to `:54` | `agentic mutate` on `src/daemon/daemon-chain-stage.ts`, `src/daemon/daemon-chain-start.ts` and `src/daemon/daemon-chain-run.ts`, one break each, over `test/chain-cut-records.test.ts`; the last two again at `793fb97be`, since the repair changed those files | holds: three red |
| The put-back and the word beside a loose `routing.md`, in the built app with a real session | `gaps.md` *Not verified*, row 3 | the run's own `verify.sh`, which reads what the run left, at `1e858b26c` | holds for that commit: eleven checks, exit 0. The code has changed since, by the judgment Owlery holds and by two merges of the base, and no run on the real path was made after them. The run ended no daemon, so a cut stage stands on the cases with a stand-in session |
| After the whole file was taken back, Owlery writes the branch's new name there again, also after a try refused while the worktree stood on another branch | `changelog.md:36`, `gaps.md:68`, `trail/rounds/round-9.md` *Not judged* | the probe `N-other`: a rename over a foreign line, the worktree off its branch, the file taken back, a refused try, the worktree on its branch again | holds: Owlery wrote the name again and committed it, and one directory stands |
| Where the background part restarted since, it writes nothing again; the name goes into the `Branch` row by hand first, and then the route is chosen in the view | `changelog.md:36` | the probes `N-restart` and `H-hand` | holds: after the restart nothing was written. With the name written by hand first, Owlery committed it, and the route after it, in the one directory. Without that step the route's change made a second directory, which the sentence now keeps the person from |
| A judgment of the route written by hand in Owlery's own form goes along with no word of the person's | the second ground of the block at `e0d752665`, `changelog.md:38` | the probe `J`: a route left to the orchestrator, the text of a judgment "Inspection only" written into `routing.md` by hand, then a decision reversed | holds: the commit holds `decisions.md` alone, the head's routing stands as it stood, and the judgment stays loose in the worktree |
| A mark is not pushed once the person changed the route, the case of `apps/desktop/test/watch-marks.test.ts` that failed at `bf6c5fcfa` among them | the ground of the block at `322087b9a`, `trail/rounds/round-9.md` | at `793fb97be`: five copies of the file at once, twice; then three copies at once with 250 ms put before the route's commit in `src/daemon/daemon-route.ts` | holds: each of the 13 copies passed whole. In the earlier inspection four of five copies failed at once, and 100 ms before that commit made the base fail too |
| The send of a mark and the push for a pull request look again right before the push | `trail/rounds/round-9.md`, `changelog.md:43` and `:45` | at `793fb97be`: `agentic mutate src/daemon/pull-request-send.ts`, two breaks, over `test/watch-marks.test.ts test/pull-request-send-head.test.ts` | holds: two red |
| The base is not merged once the person took the merge back, nor while a changed route waits | `changelog.md:44`, `trail/rounds/round-11.md` finding 1 | at `793fb97be`: `agentic mutate src/daemon/daemon-chain-start.ts`, two breaks, over `test/daemon-bring-up.test.ts` | holds: two red |
| A release is not merged once a work item came into it, or the settle was turned on or off | `changelog.md:47` | at `793fb97be`: `agentic mutate src/daemon/daemon-release-close.ts`, two breaks, over `test/daemon-release-close.test.ts` | holds: two red |
| A changed route is not committed under a session that has just begun to work | `changelog.md:46` | at `793fb97be`: `agentic mutate src/daemon/daemon-route.ts`, one break, over `test/daemon-route-commit-panes.test.ts` | holds: red |
| The chain takes no step while a changed route waits: it waits for a session, reads its turn again after a second change, and stops with the reason | `trail/rounds/round-10.md` finding 1, `trail/rounds/round-11.md` finding 1 | at `793fb97be`: `agentic mutate src/daemon/daemon-route.ts`, three breaks of `commitForChain`, over `test/chain-branch-name.test.ts` | holds: three red |
| On an ordinary day the chain does not stop over a changed route, and follows it | `changelog.md:46` | at `793fb97be`, three probes, each a change of the route to one with no pull request: while the chain's own broad gate runs, while its inspector works, and while its proofer works with the daemon ended and started again | holds: each time the change was committed after the stage, the chain ran what the new route owes and rested at its cleared inspection, and no pull request was opened |
| That first run failed in `apps/desktop/test/merged-rounds.test.ts` too, and the second passed | the same lines | the file at the audited commit, once beside others and again alone | passed each time. Of the code those cases run, the chain command and the pull request check, the diff changes comments and the step `route` alone, which no case there owes |
| That first run failed in `apps/desktop/test/held-answers.test.ts` too, and the second passed | the same lines | the file at the audited commit, once | passed. The diff changes nothing the window draws, and the file fails in the gates of other work items too, as in `agentory/threads/1798364833-a-reversal-reads-applied-once-it-is/trail/gate.md` |

No run left a path in the clones that git lists, beside the probes.

## The change against the issue

Both pull requests together. The first one's verdict stands below.

| Item of the issue | Read against | Result |
|---|---|---|
| A block Owlery did not write is not read as Owlery's, left in the worktree or committed, and the person is told | `apps/desktop/src/daemon/session-put-back.ts`, `apps/desktop/src/daemon/daemon-chain-stage.ts` `putsBack`, `apps/desktop/src/daemon/cut-session-records.ts`; `apps/desktop/test/chain-session-records.test.ts`, `chain-session-commits.test.ts`, `chain-cut-records.test.ts` and `cut-session-records.test.ts` of the same folder | holds for each stage of the daemon's chain, one the daemon's end cut among them. Where an earlier build kept no text, a heavy decision says that nothing was read |
| A change of `routing.md` is not committed under the person's word | `apps/desktop/src/daemon/daemon-word.ts` `routingCarried`, `apps/desktop/src/daemon/own-routing.ts` `ownRouting`, `apps/desktop/src/daemon/judgment-waits.ts`; `apps/desktop/test/daemon-word-own-routing.test.ts` | holds, for a judgment of the route in Owlery's own form too: it counts only where Owlery holds that it waits, in a file a stage's session is refused |
| A row of `questions.md` the person did not answer is not committed under their word | `apps/desktop/src/daemon/frame-answers.ts` `writeFrameAnswers`; `apps/desktop/test/frame-answers.test.ts`, `apps/desktop/test/chain-word-during-build.test.ts` | holds |
| What the person writes there by hand still counts as theirs | `apps/desktop/src/daemon/session-record.ts` `closes`; `apps/desktop/test/chain-cut-records.test.ts` (S5, S7) | holds while no stage's session runs, and after a daemon that closed. In a record the cut session had changed too, or after a crash, the edit is put back with its text kept, and the decision says so |
| Left out: an edit by hand while a stage's session runs | `changelog.md`, "Your own edit by hand is put back too" | holds: named, with where the text stands |
| Cases hold a session's edit in the worktree, its own commit and the person's edit | the case files of the first row | holds |
| Owlery committed both files as "chore: record the person's word", with no chain running too | `apps/desktop/src/daemon/daemon-word.ts` `routingCarried` | holds: the word is committed without the file, or refused, or waits |

The four merges of the base since the last block lost no sentence of either side in both editions of `docs/architecture.md`, `docs/aicd.md` and `docs/product.md`. The rows of *Removes* are gone from the tree: `routingOwed`, `Followed.ownChange`, `ReadsBefore.stopped` with its stop, and the lines of the cases. Both editions of `docs/architecture.md`, `docs/aicd.md` and `docs/product.md` say what the code does, and each edition says the same.

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `gaps.md:71`, a session in a pane that writes `owlery-route-judgment.json` itself can still pass a judgment off as Owlery's, and `changelog.md:38`, a judgment "counts only where Owlery's own orchestrator made it" | Both stand: the first needs a session that writes Owlery's own file in git's folder, with a hash. The frame leaves a pane's session out, and it can commit a routing itself |
| `gaps.md` *Not verified*, row 3 | The run stands at `1e858b26c`, before the judgment Owlery holds, the looks right before an act and the later merges of the base |
| `gaps.md` *Not done*, a chain that a session in a pane runs goes on at the old route while the change waits | `changelog.md:46` says it, with what to do. It is #2200 |
| `trail/rounds/round-12.md` finding 1, put off to #2006 | The sentence it names still stands at HEAD for up to one read of the watch after the commit. It asks nothing of the person |

```aicd
target: 74f862f8e80621d7594c04a438a0b3f6c804a3ea against 3b752580095f4190bcd2710c06b4ede1b4223aea
Verdict: cleared
```

```aicd
target: e0d752665eeb11a9253143adfce43c496a749081 against 2c3b17365d8c8d49b79a64664ee09c0bd9c8d23a
Verdict: withheld reason: (1) changelog.md:35 is false for the branch's new name: "It does not where [...] git refused the commit for another reason in between" - Owlery does write the name again and commits it; and "Then choose the route again in the work item's view", followed after a restart, has Owlery make a second directory of records, while the first one still names the old branch (probes N-other and N-restart). (2) The issue's second Done when item, "A change of routing.md [...] is not committed under their word", does not hold for a judgment of the route that somebody else wrote in Owlery's own form: apps/desktop/src/daemon/own-routing.ts `ownRouting` takes it as Owlery's, and "chore: record the person's word" then turned Review into "straight to the PR" (probe J); the issue names no such exception, and changelog.md says none
```

```aicd
target: 322087b9a515d50c31aedbd4e0c2b77568fcbfe7 against 43a972a84528d00a90061172cb003cfad3cba868
Verdict: withheld reason: `apps/desktop/test/watch-marks.test.ts` fails at HEAD and passes at the base, and the diff reaches it. trail/gate.md names it failed in the first run at bf6c5fcfa and passed in the second. Its case "pushes nothing once the person changed the route and left Owlery the merge, whose change of the route waits for its commit" (`:470`, at `:479`) failed in 8 of 9 runs at HEAD and in none of 8 at the base. Owlery sends the mark's commit to the pull request after the person changed the route: `apps/desktop/src/daemon/daemon-pull-request.ts` `mergeRead` reads the head before the change's commit stands, that commit lands while the send asks GitHub, and the send's last look (`inTheWay`, `:708`) then meets no change that waits and judges by the routing it read before. The base has the same gap, and the reads this work put before that commit (`apps/desktop/src/daemon/daemon-route.ts:446`) make a read of the pull request fall into it
```

```aicd
target: e50c1761a2dd0f633f09b860948408388bd22839 against dfcd9af6bb7378e28d501132e3c3f12f75e3445d
Verdict: cleared
```
