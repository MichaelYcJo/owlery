# Inspection: 1798318086-a-session-writes-no-ruling-in-owlerys-name

## Claims re-run

`<scratch>` is the inspector's scratch directory. Each command ran at the audited commit in `apps/desktop` of a clone there, and each break was made there, over the test files its row names, with `node scripts/test-in-electron.mjs --bail 1`. Each red was read for its failing line. The probes stand in `<scratch>/c1/apps/desktop/test`.

| Claim | Source | Command | Result |
|---|---|---|---|
| A line of the view counts only while the store holds such a change; the index is read; the batch's line is held against the answer | `trail/phases/phase-3.md:48`, `trail/rounds/round-6.md` finding 5 | `agentic mutate src/daemon/own-routing.ts`, three breaks, over `test/own-routing.test.ts test/own-routing-stands.test.ts` | holds: three red |
| An answer's route is written again only after a refusal over somebody else's change, at the head that try met, and for the answers no commit holds | `trail/rounds/round-7.md` finding 1 | `agentic mutate src/daemon/routing-again.ts`, three breaks, over `test/routing-again.test.ts` | holds: three red |
| `questions.md` goes along only where the answered rows are its one change | `trail/phases/phase-3.md:51` | `agentic mutate src/daemon/frame-answers.ts`, one break, over `test/frame-answers.test.ts` | holds: red |
| A foreign change goes along with no word, and an answer that would change the file is refused | `trail/phases/phase-3.md:54` | `agentic mutate src/daemon/daemon-word.ts`, two breaks, over `test/daemon-word-own-routing.test.ts` | holds: two red |
| The breaks of the next daemon's look: the stage says its records are left, a process that may run holds it, the head is given back, a later commit is looked for, the worktree is given its text again at each look, a commit git dropped is told | `trail/phases/phase-4.md:41` and `:43`, `trail/rounds/round-6.md` findings 1 and 6 | `agentic mutate src/daemon/cut-session-records.ts`, six breaks, over `test/cut-session-records.test.ts` | holds: six red |
| What a person changed after a daemon closed stays in a record the session had left alone, and an edit that no longer stands is not written over | `trail/phases/phase-4.md:48`, `trail/rounds/round-6.md` finding 3 | `agentic mutate src/daemon/session-record.ts`, two breaks, over `test/cut-session-records.test.ts` | holds: two red |
| The seams of the put-back: the closing daemon's last read, the chain's start, the turn before its first commit | `trail/phases/phase-4.md:52` to `:54` | `agentic mutate` on `src/daemon/daemon-chain-stage.ts`, `src/daemon/daemon-chain-start.ts` and `src/daemon/daemon-chain-run.ts`, one break each, over `test/chain-cut-records.test.ts` | holds: three red |
| The put-back and the word beside a loose `routing.md`, in the built app with a real session | `gaps.md` *Not verified*, row 3 | the run's own `verify.sh`, which reads what the run left, at `1e858b26c`, whose code is the audited commit's | holds: eleven checks, exit 0. The run ended no daemon, so a cut stage stands on the cases with a stand-in session |
| After the whole file was taken back, Owlery writes the branch's new name there again, but not "where git refused the commit for another reason in between" | `changelog.md:35` | the probe `N-other`: a rename over a foreign line, the worktree off its branch, the file taken back, a refused try, the worktree on its branch again | does not hold: Owlery wrote the name again and committed it |
| Where the background part restarted since, "choose the route again in the work item's view" | `changelog.md:35` | the probe `N-restart`: a rename over a foreign line, the daemon closed, the file taken back, the next daemon, then the route changed in the view | does not hold for the branch's name: Owlery made a second directory under `agentory/threads/`, which holds that route alone, and the first one names the old branch still. The probe `H-hand` writes the name into the `Branch` row by hand first: Owlery then commits it, and the route after it goes into the one directory |
| A judgment of the route written by hand in Owlery's own form goes along with the person's next word | `trail/rounds/round-6.md` finding 5, by reading | the probe `J`: a route left to the orchestrator, the text of a judgment "Inspection only" written into `routing.md` by hand, then a decision reversed | holds: the commit "chore: record the person's word" turns `Review` into "straight to the PR" |

No run left a path in the clones that git lists, beside the probes.

## The change against the issue

Both pull requests together. The first one's verdict stands below.

| Item of the issue | Read against | Result |
|---|---|---|
| A block Owlery did not write is not read as Owlery's, left in the worktree or committed, and the person is told | `apps/desktop/src/daemon/session-put-back.ts`, `apps/desktop/src/daemon/daemon-chain-stage.ts` `putsBack`, `apps/desktop/src/daemon/cut-session-records.ts`; `apps/desktop/test/chain-session-records.test.ts`, `chain-session-commits.test.ts`, `chain-cut-records.test.ts` and `cut-session-records.test.ts` of the same folder | holds for each stage of the daemon's chain, one the daemon's end cut among them. Where an earlier build kept no text, a heavy decision says that nothing was read |
| A change of `routing.md` is not committed under the person's word | `apps/desktop/src/daemon/daemon-word.ts` `routingCarried`, `apps/desktop/src/daemon/own-routing.ts` `ownRouting`; `apps/desktop/test/daemon-word-own-routing.test.ts` | does not hold for a judgment of the route in Owlery's own form: `ownRouting` takes it "whoever wrote them", and the probe `J` had the review route go into the person's word. Holds for every other change read |
| A row of `questions.md` the person did not answer is not committed under their word | `apps/desktop/src/daemon/frame-answers.ts` `writeFrameAnswers`; `apps/desktop/test/frame-answers.test.ts`, `apps/desktop/test/chain-word-during-build.test.ts` | holds |
| What the person writes there by hand still counts as theirs | `apps/desktop/src/daemon/session-record.ts` `closes`; `apps/desktop/test/chain-cut-records.test.ts` (S5, S7) | holds while no stage's session runs, and after a daemon that closed. In a record the cut session had changed too, or after a crash, the edit is put back with its text kept, and the decision says so |
| Left out: an edit by hand while a stage's session runs | `changelog.md`, "Your own edit by hand is put back too" | holds: named, with where the text stands |
| Cases hold a session's edit in the worktree, its own commit and the person's edit | the case files of the first row | holds |
| Owlery committed both files as "chore: record the person's word", with no chain running too | `apps/desktop/src/daemon/daemon-word.ts` `routingCarried` | holds, but for the judgment above: the word is committed without the file, or refused, or waits |

The rows of *Removes* are gone from the tree: `routingOwed`, `Followed.ownChange`, `ReadsBefore.stopped` with its stop, and the lines of the cases. Both editions of `docs/architecture.md`, `docs/aicd.md` and `docs/product.md` say what the code does, and each edition says the same.

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `user-flow.md:86`, a build whose agent committed the change leads to "The build failed and the chain stopped", also where the daemon's end cut the build | After a cut build the chain puts the records back and builds the phase in the same start (`apps/desktop/src/daemon/daemon-chain-run.ts` `beforeCommits`) |
| `user-flow.md:35` and `:93`, where git no longer holds the commits, Owlery "did not read what became of the records" | It puts back what differs in the worktree, and says that it did not read what was committed (`apps/desktop/src/daemon/cut-session-records.ts` `left`) |

```aicd
target: 74f862f8e80621d7594c04a438a0b3f6c804a3ea against 3b752580095f4190bcd2710c06b4ede1b4223aea
Verdict: cleared
```

```aicd
target: e0d752665eeb11a9253143adfce43c496a749081 against 2c3b17365d8c8d49b79a64664ee09c0bd9c8d23a
Verdict: withheld reason: (1) changelog.md:35 is false for the branch's new name: "It does not where [...] git refused the commit for another reason in between" - Owlery does write the name again and commits it; and "Then choose the route again in the work item's view", followed after a restart, has Owlery make a second directory of records, while the first one still names the old branch (probes N-other and N-restart). (2) The issue's second Done when item, "A change of routing.md [...] is not committed under their word", does not hold for a judgment of the route that somebody else wrote in Owlery's own form: apps/desktop/src/daemon/own-routing.ts `ownRouting` takes it as Owlery's, and "chore: record the person's word" then turned Review into "straight to the PR" (probe J); the issue names no such exception, and changelog.md says none
```
