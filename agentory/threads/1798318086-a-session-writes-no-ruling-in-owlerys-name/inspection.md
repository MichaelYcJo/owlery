# Inspection: 1798318086-a-session-writes-no-ruling-in-owlerys-name

## Claims re-run

`<scratch>` is the inspector's scratch directory. Each command ran in `apps/desktop` of a clone of its own there, and each break was made there. The rows ran at `71c3d6078` or at `2e49eeefa`, each at a commit where the files it breaks and runs stand as at the audited commit. Each break ran over the one test file its row names, with `node scripts/test-in-electron.mjs --bail 1`. `trail/phases/phase-2.md` gives most of its breaks as a count, so the breaks of those rows are the inspector's own, of the same units over the same test files. The probes stand in `<scratch>/probe1.test.ts` and `<scratch>/probe4.test.ts`, and what they gave at `2e49eeefa` in `<scratch>/probe5.txt`.

| Claim | Source | Command | Result |
|---|---|---|---|
| The breaks of the read around a session: a record it could not read, the copy taken again, the release where nothing differs, the frame's files at a fix pass, a build's own phase record | `trail/phases/phase-1.md:45` and `:52` | `agentic mutate src/daemon/session-record.ts`, five breaks, over `test/session-record.test.ts` | holds: five red |
| The breaks of what is said to differ in `decisions.md` | `trail/phases/phase-1.md:57` | the claim's two breaks of `src/daemon/decision-record-text.ts` over `test/decision-record-text.test.ts` | holds: two red |
| The breaks of what a commit is given back: a record a later commit settled, a folder in a record's place, a moved record | `trail/phases/phase-2.md:82` and `:119` | `agentic mutate src/daemon/given-back.ts`, three breaks, over `test/session-commits.test.ts` | holds: three red. For the moved record, `--no-renames` turned into `-M` is red. Only taken out it survives, and changes nothing, since `git diff-tree` looks for no rename by itself |
| The breaks of which records a session's commits changed: Owlery's own write, a draft beside a merge, the refused calls, a loose change before the session | `trail/phases/phase-2.md:87` and `:124` | `agentic mutate src/daemon/session-commits.ts`, four breaks, over `test/session-commits.test.ts` | holds: four red |
| The breaks of the commit that names entries: no path given, the index it begins from | `trail/phases/phase-2.md:92` and `:129` | `agentic mutate src/daemon/worktree-stands.ts`, two breaks, over `test/session-commits.test.ts` | holds: two red |
| A kept commit keeps what it gives back, and one that does not read is not taken | `trail/phases/phase-2.md:97` | `agentic mutate src/daemon/stage-commit-kept.ts`, two breaks, over `test/stage-commit-kept.test.ts` | holds: two red |
| The breaks of the start's refusal: either half of the condition that comes before an open question | `trail/rounds/round-4.md:65` | `agentic mutate src/daemon/chain-start-refusal.ts`, two breaks, over `test/chain-start-refusal.test.ts` | holds: two red |
| A word and a change of the route wait after a stage with nothing put back | `trail/rounds/round-3.md:189` | `agentic mutate src/daemon/word-tries.ts`, two breaks, over `test/word-tries.test.ts` | holds: two red |
| A merge by hand ends that wait | `docs/architecture.md:452` | `agentic mutate src/daemon/session-left.ts`, one break, over `test/session-left.test.ts` | holds: red |
| A build's own commit of a record refuses the build, and the phase starts after the plan's commit | `trail/phases/phase-2.md:112` and `:149` | `agentic mutate src/daemon/build-stages.ts`, two breaks, over `test/build-stages.test.ts` | holds: two red |
| The breaks of what waits before a chain's stage and a merge: a commit that settled a cut build, the first stop's head, the two waiting states, a kept commit that gives back alone, a merge by hand | `trail/phases/phase-2.md:107`, `:139` and `:144`, and `trail/rounds/round-3.md:188` | `agentic mutate src/daemon/cut-stage-files.ts`, six breaks, over `test/cut-stage-files.test.ts` | holds: six red |
| The breaks of the kept commit's finish: the stop over a loose change, the give-back where the person committed the rest, a record the session committed | `trail/phases/phase-2.md:102` and `:134` | `agentic mutate src/daemon/cut-commit.ts`, four breaks, over `test/cut-commit.test.ts` | holds: three red. The fourth, the daemon's own copy of the record not read again after the worktree got Owlery's text, survives. No claim, no scenario of the frame and no sentence of `changelog.md` promises that read |
| The seams of the stage, for a change in the worktree: the read right before the session's process, the stage that commits nothing where a record was not put back, a usage limit beside it | `trail/phases/phase-1.md:74` and `:79` | `agentic mutate src/daemon/daemon-chain-stage.ts`, three breaks, over `test/chain-session-records.test.ts` | holds: three red |
| The seams of the stage, for a session's commit: the give-back told, kept where the stage ran into a limit, and made where the stage's own commit was neither made nor kept | `trail/phases/phase-2.md:156` and `:161` | `agentic mutate src/daemon/daemon-chain-stage.ts`, three breaks, over `test/chain-session-commits.test.ts` | holds: three red |
| The seams of the stage, for a worktree that left the branch: nothing committed, and the state stored | `trail/rounds/round-2.md:162` | `agentic mutate src/daemon/daemon-chain-stage.ts`, two breaks, over `test/chain-session-away.test.ts` | holds: two red |
| The stop over a loose change names what the session committed too | `trail/rounds/round-3.md:54` | `agentic mutate src/daemon/cut-commit.ts`, one break, over `test/chain-session-away.test.ts` | holds: red |
| A word is refused, and a route's change waits, in the two waiting states | `trail/rounds/round-2.md:48` | `agentic mutate` on `src/daemon/daemon-word.ts`, two breaks, and on `src/daemon/daemon-route.ts`, one, over `test/chain-session-away.test.ts` | holds: three red |
| The breaks of a pass on a merge of the base: the paths in conflict and the person's drafts | `trail/phases/phase-1.md:84` and `trail/phases/phase-2.md:166` | the claims' two breaks of `src/daemon/daemon-merge-pass.ts` over `test/daemon-merge-pass.test.ts` | holds: two red |
| After the background part's end the chain goes on by itself, but it stops at each start, and names the file, where one of three cases holds, and "can go on over other changes" | `changelog.md:25` to `:30` | the probes `A`, `E` and `F`: the daemon closes while a stage's agent works, the agent having written one of the files and committed nothing, and the next daemon starts | holds. A build stops at each start over a decision in `decisions.md`. The chain does not start again over an `inspection.md`, a `trail/gate.md`, a new `trail/rounds/round-2.md` or a new `trail/comments/batch-1.md`. It goes on over a mark on a step, `routing.md`, `issue.md` and a file of `trail/` that Owlery writes none of |
| While Owlery's commit waits, or nothing was put back, the press "Open the pull request" sends nothing | `trail/phases/phase-2.md:35`, `trail/rounds/round-5.md`, `changelog.md:16` and `:19` | the probe `C`: a fix pass's agent commits a round's record, a gate's record, a `cleared` verdict and a step marked `taken`. Then a hook refuses Owlery's commit, or the worktree left the branch. Then the person presses twice and starts the chain | holds. No press pushed or opened anything. With the commit refused, the first press makes it and says so, and the second finds no inspection at the head. After a worktree that left the branch, both say to start the chain. The start reviews, inspects and opens the pull request itself |
| The breaks of the repair: the press asks nothing of what a stage left, the press goes on past the reason, the rewrite of the body goes on past it | `trail/phases/phase-2.md:194` and `:197` | `agentic mutate` on `src/daemon/daemon-open-pull-request.ts`, two breaks, and on `src/daemon/daemon-pull-request.ts`, one, over `test/pull-request-left.test.ts` | holds: three red |

No run left a path in the clones that git lists.

## The change against the issue

This is the first of two pull requests and closes no issue. The cut is a row of 2026-12-28 in `frame/plan.md` *Judgments of the run*, and `changelog.md` *What the second part of this work brings* names what is left.

| Item of the issue | Read against | Result |
|---|---|---|
| A block Owlery did not write is not read as Owlery's, where the session left it in the worktree | `apps/desktop/src/daemon/session-record.ts`, `apps/desktop/src/daemon/daemon-chain-stage.ts` `runStage`; `apps/desktop/test/chain-session-records.test.ts` | holds at the end of every stage whose session ended, also for a mark, a reversal and a removal. A stage the daemon's end cut is left to the second pull request |
| The same, where the session committed it | `apps/desktop/src/daemon/session-commits.ts`, `apps/desktop/src/daemon/given-back.ts`, `apps/desktop/src/daemon/cut-stage-files.ts` `beforeTaking`; `apps/desktop/test/chain-session-commits.test.ts`, `apps/desktop/test/pull-request-left.test.ts` | holds once Owlery's commit stands. Before that a merge, a press that opens the pull request, the rewrite of its body, a word and a start of the chain each wait for it or make it first |
| The person is told that the session changed the record | `apps/desktop/src/daemon/session-record.ts`, `apps/desktop/src/daemon/session-commits.ts` | holds: a heavy decision by Owlery, which holds a merge until it is read |
| A build's session that commits `decisions.md` stops the phase for good | `apps/desktop/src/daemon/build-stages.ts` `phaseCommits`; `apps/desktop/test/chain-session-commits.test.ts` (S3, S15) | holds: the build fails once, and the next start builds the phase |
| A mark a session forges in `decisions.md` during a build | `apps/desktop/src/daemon/daemon-chain-stage.ts` | holds where the session ended. After a cut build the mark is committed as the person's word, which `changelog.md` leaves to the second part |
| The index left unreadable, and the daemon's kept commit that takes the session's edit along | `apps/desktop/test/chain-planted-gitlinks.test.ts` | holds: the kept commit holds the decision and no part of the edit |
| A change of `routing.md`, or of a row of `questions.md` the person did not answer, is not committed under their word | `changelog.md` *What the second part of this work brings* | left to the second pull request |
| What the person writes by hand still counts as theirs | `apps/desktop/test/chain-session-records.test.ts` (S5) | holds where no stage's session runs |
| Left out: an edit by hand while a stage's session runs is put back, its text kept | `changelog.md`, "Your own edit by hand is put back too" | holds: named, with where the text stands |
| Cases hold a session's edit in the worktree, its own commit and the person's edit | `apps/desktop/test/chain-session-records.test.ts`, `chain-session-commits.test.ts` and `chain-session-away.test.ts` of the same folder | holds |

The rows of *Removes* that phases 1 and 2 owe are gone from the tree: the arm that wrote a build's questions beside a session's edit, its case, the refusal over an earlier stage's commit and its lines. The last two rows are phase 3's.

Row 3 of `gaps.md` may stay open for this pull request. It is a run of the built app with a real agent, which `frame/plan.md` gives to phase 4. What the first part promises stands without it: the read before and after a session, the put-back and the commit are Owlery's own code around the session's process, and the cases run that code with a stand-in process that edits the files and commits them.

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `trail/phases/phase-2.md:61`, a stage that the daemon's end cut: the next start stops over "an `inspection.md` or a `trail/gate.md` with no commit" | It stops over another record that Owlery writes whole too, such as a new round's, as `changelog.md:28` says |

```aicd
target: 74f862f8e80621d7594c04a438a0b3f6c804a3ea against 3b752580095f4190bcd2710c06b4ede1b4223aea
Verdict: cleared
```
