# Review round 2: 1795925893-a-work-items-route-changes-from-the-view

```iadd
target: 200dbe90, fixes 815f1bc1..200dbe90
```

This round verifies round 1's three findings at `200dbe90` and reviews the fix pass's diff, `815f1bc1..200dbe90`: `64135ba3`, `0060b61c`, `a5a27bbb`, `d1305f9e` and the orchestrator's fold, `200dbe90`. The range holds no merge of the base. The code it changes is `chain.ts#chainOf`, `daemon.ts#changeRoute`, `#commitRouteChange`, `#routeCommitted`, `#resumeChain` and `#runChain`'s `rest`, and `protocol.ts#Chain.atEnd` with the `changeRoute` comment. The scope is the orchestrator's of 2026-11-30: the three findings, the fix diff, `Chain.atEnd`'s life, the two refusals of two directories, the drop on a merged pull request, the window the fix pass's `gaps.md` names, and the frame's folded sentences.

Carried from round 1, not searched again: the shape of round 1's two probes (`## Probes` of `round-1.md`), that `workItemDirectory` answers null for two directories (`decision-record.ts:379-383`), that `whyNoChain` reads no merged pull request, and the waits of `routeCommitted`. Each was opened again at the target before a claim here stands on it. Every verdict below is this round's.

The records were read whole at the target: `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md`, `pr.md`, `trail/phases/` and `trail/rounds/round-1.md`. No `pr.<lang>.md` stands, since `Commit and pull request language` is English.

## Findings

### 1. A merge the watch stores while the change's commit runs still lets the commit land, and the restart runs the inspector on the merged work

```iadd
severity: should
location: `apps/desktop/src/daemon/daemon.ts:4787-4789`, `apps/desktop/src/daemon/daemon.ts:4113-4116`, `apps/desktop/src/daemon/daemon.ts:4154-4160`, `apps/desktop/src/shared/protocol.ts:1162`, `agentory/threads/1795925893-a-work-items-route-changes-from-the-view/frame/design.md:58`, `agentory/threads/1795925893-a-work-items-route-changes-from-the-view/frame/design.md:63`, `agentory/threads/1795925893-a-work-items-route-changes-from-the-view/changelog.md:10`, `agentory/threads/1795925893-a-work-items-route-changes-from-the-view/gaps.md:23`, `apps/desktop/test/chain-pull-request.test.ts`
evidence: executed `sh heavy.sh node scripts/test-in-electron.mjs test/test_tmp_round2.test.ts`, case W (see Probes); executed `git grep -n -F 'merged' 200dbe90 -- agentory/threads/1795925893-a-work-items-route-changes-from-the-view/frame/design.md agentory/threads/1795925893-a-work-items-route-changes-from-the-view/changelog.md agentory/threads/1795925893-a-work-items-route-changes-from-the-view/gaps.md apps/desktop/src/shared/protocol.ts`; read `apps/desktop/src/daemon/daemon.ts:4146-4220`, `apps/desktop/src/daemon/daemon.ts:4787-4800`
reopens: round-1#3
```

Why it matters: round 1's finding 3 does not hold in the window the fix pass's own `gaps.md` row names. `routeCommitted` reads the merge once, at its top (`daemon.ts:4155`). The try then waits on git: `whyNoCommit`, then `commitPaths` with the repository's hooks (`daemon.ts:4194`). A merge the watch stores during that wait does not stop the commit. After the commit, `commitRouteChange` queues `resumeChain(id, "rested")`, and `resumeChain` reads only the state and `atEnd` (`daemon.ts:4789`). `whyNoChain` reads no merged pull request either. So a chain that rested at "Pull request #1 is open." starts again on the merged work.

The probe shows it. Case W rested a chain at "Pull request #1 is open." with `atEnd` set, held the change's commit with a `pre-commit` hook that waits on a file, and had the stand-in `gh` answer `MERGED`. Once the store read `merged`, the case let the hook go. The branch then held two new commits, `chore: record the person's change of the work item's route` and `chore: record the inspector's verdict`. The inspector's session ran once, and the chain rested with "The inspector cleared 0d70c99, with no review round." This is the cost round 1 named: one inspector run and commits on a branch whose pull request merged. The window lasts as long as the repository's `pre-commit` hooks run, so it opens wherever a repository runs a hook manager on commit.

The fix pass's account claims: "A second read of the pull request just before the commit would narrow the window and not close it" (`gaps.md:23`). That holds for the commit. It does not weigh the restart, which runs in a later turn of the daemon's queue (`this.changing`). The watch has stored the merge before that turn in every case where it stored it during the commit's wait, as case W did. So a read of the merge in `resumeChain` closes the costly half: no inspector runs on merged work. The commit of `routing.md` on the merged branch stays, and nothing pushes it.

Three statements claim more than HEAD does. *Scope* item 4 says "Where the work item's pull request merged, it commits nothing and drops the change" (`frame/design.md:58`). The `changeRoute` comment says "Where the work item's pull request merged before the commit, the daemon commits nothing and drops the change" (`protocol.ts:1162`). The `routeCommitted` docstring says it "commits nothing, drops the change and starts no chain" (`daemon.ts:4113-4116`). The search on `merged` above lists these, the restart paragraph (`frame/design.md:63`), `changelog.md:10` and `gaps.md:23`. A search on one word is a sample, and its other lines name other facts: the *Grounding* line 5, row 4, row 32, the keep row, *The window's words*, and the `protocol.ts` lines about the base.

```ts
// apps/desktop/src/daemon/daemon.ts, resumeChain: a rested chain whose pull request merged rests on.
const resting = this.store.workItem(workItemId)?.item;
// A pull request that merged leaves no step of the route to run, which a merge the watch stored while the change's commit ran meets (`routeCommitted`).
if (resting?.chain?.state !== from || (from === "rested" && (resting.chain.atEnd !== true || resting.pullRequest?.state === "merged"))) return;
```

```text
frame/design.md:58, the sentence on the merge, becomes: Where the daemon read the work item's pull request as merged before the try, it commits nothing and drops the change; a merge the watch stores while the try's commit runs leaves that commit standing, and no chain starts on it.
frame/design.md:63, the restart paragraph, gains after "as for a refused resume.": A chain of a work item whose pull request merged is not started: no step of its route is left to run.
protocol.ts:1162 becomes: ... Where the daemon read the work item's pull request as merged before the try, it commits nothing and drops the change. After a commit made outside the chain's run, a chain of the work item that rests `rested` at the end of its route (`Chain.atEnd`) starts again, unless its pull request merged, and a chain that rests anywhere else rests on.
daemon.ts:4113-4116, the routeCommitted docstring: "Where the work item's pull request merged" becomes "Where the work item's pull request merged before the try"; resumeChain's docstring gains: "A `rested` one whose pull request merged is left as it is."
changelog.md:10: "and is dropped where the pull request has merged" becomes "and is dropped where the pull request has merged before its commit's turn, and no chain starts on a merged pull request".
gaps.md:23: the paragraph says the restart reads the merge, so a commit made in the window starts no chain, and the window it leaves is the commit of routing.md alone on the merged branch.
```

A case in `chain-pull-request.test.ts`, beside finding 3's case, holds the commit with a `pre-commit` hook that waits on a file, as `daemon-word.test.ts:288` does. It stores the merge, lets the hook go, and reads that the chain equals the rest it had and that no inspector started.

```iadd
verdict: fixed 79f3d114
answer: Taken as the record proposes. `resumeChain` leaves a `rested` chain resting where the work item's pull request merged. The docstrings of `commitRouteChange`, `routeCommitted` and `resumeChain`, the `changeRoute` comment and `changelog.md:8` and `:10` now say that a merge read before the try drops the change, and that one read while its commit runs leaves the commit standing and starts no chain. The `gaps.md` paragraph names what is left: the commit of `routing.md` on the merged branch. The new case of `chain-pull-request.test.ts`, "(#393 round 2, finding 1)", is built on probe W. It was red against the unfixed code: the branch gained "chore: record the inspector's verdict", the chain said "The inspector cleared 3bd7f2a, with no review round." and an inspector started. It passes at the fix, and `agentic mutate` turned it red again once the merged arm was removed. The frame's sentences at `frame/design.md:58` and `:63` are the orchestrator's to fold, and this pass left them. Run again at HEAD, the evidence search prints `changelog.md:8` and `:10`, `gaps.md:24` and `protocol.ts:1162`, each of which now says when the merge was read. It prints `frame/design.md:58` and `:63`, which wait for the fold. It also prints `frame/design.md:5`, `:49`, `:57`, `:88`, `:99`, `:127` and `:189` and `protocol.ts:401`, `:442`, `:444`, `:446` and `:636`, which state other facts: merged works, the flow of an open pull request, the refusal at the message, a merge read before the try, and the pull request's states.
```

### 2. The fold left statements of the restart and of the two-directory refusal that HEAD contradicts

```iadd
severity: should
location: `agentory/threads/1795925893-a-work-items-route-changes-from-the-view/frame/plan.md:30`, `agentory/threads/1795925893-a-work-items-route-changes-from-the-view/frame/questions.md:14`, `agentory/threads/1795925893-a-work-items-route-changes-from-the-view/frame/design.md:189`, `agentory/threads/1795925893-a-work-items-route-changes-from-the-view/frame/design.md:115`, `agentory/threads/1795925893-a-work-items-route-changes-from-the-view/frame/design.md:127`
evidence: executed `git grep -n -F 'rested' 200dbe90 -- agentory/threads/1795925893-a-work-items-route-changes-from-the-view/frame agentory/threads/1795925893-a-work-items-route-changes-from-the-view/changelog.md agentory/threads/1795925893-a-work-items-route-changes-from-the-view/pr.md agentory/threads/1795925893-a-work-items-route-changes-from-the-view/gaps.md`, `git grep -n -F 'Two directories' 200dbe90 -- agentory/threads/1795925893-a-work-items-route-changes-from-the-view/frame`; read `agentory/threads/1795925893-a-work-items-route-changes-from-the-view/frame/design.md:57`, `:70`, `:189`
```

Why it matters: the fold narrowed the restart in `frame/design.md` and left two other statements of the unbounded restart standing. `frame/plan.md:30`, *Alternatives considered* row 12, concludes "A `rested` chain starts again". `frame/questions.md:14` answers "a `rested` one does". `apps/desktop/src/daemon/daemon.ts:4789` restarts only a chain with `atEnd`, and probes A and B show a rested chain left resting. The fix pass's answer to round 1's finding 1 named both lines to the orchestrator for the fold. The fold's row in *Judgments of the run* names *Scope* item 4 and the two `## Rule changes` sentences alone, so both were left. The inspector reads these files whole, and a correction beside a false conclusion leaves both for the reader to choose between. The search on `rested` printed these two lines and lines that already say "at the end of its route" or name other rests (`frame/design.md:49`, `:63`, `:64`, `:107`, `:252`; `frame/plan.md:35`, `:42`, `:53`). A search on one word is a sample.

*Scope* item 3 says `changeRoute` refuses "with the sentences of *The window's words*", and lists two directories that name the branch (`frame/design.md:57`). The row *Refusals of `changeRoute`* (`frame/design.md:189`) holds no sentence for it, and the search on `Two directories` over `frame/` prints nothing. The code's sentence, which a person reads in the dialog, then has no statement in the frame. *Scope* item 11 says the cases hold each arm "as *User scenarios & acceptance* lists". No row lists the try that fails on a second directory or the drop on a merged pull request, though each has a case.

```text
frame/plan.md:30, the verdict cell: Rejected. A chain `rested` at the end of its route, at `reviewed` or `cleared`, starts again; one that rests before the build, after a frame or while another work item of its request holds it rests on, and a stopped one does not start, since starting a chain stopped at the ceiling would pass the stop the person answers, and one stopped by a failure would fail again.
frame/questions.md:14: - Whether a resting chain starts again after the change: one that rests at the end of its route does; one that rests before the end, a stopped one and a parked one do not. `plan.md` *Alternatives considered* row 12.
frame/design.md:189, after the sentence of the direct route: · "Two directories of the worktree's records name the branch <branch>: <a> and <b>. Owlery cannot tell which is the work item's, so it does not change its route."
frame/design.md:115, row 20, gains: Given a second directory that names the branch, committed after the change was stored, then at the commit's turn nothing is written, `routeOwed` reads `retry` with "two directories of the worktree's records name the branch <branch>", and every file stands as it stood.
frame/design.md:127, row 32, gains: Given a change stored while a session works and a pull request that merges before the session stops, then nothing is committed, the change is dropped and no chain starts.
```

```iadd
verdict: fixed 82d25417
answer: The orchestrator's fold made the record's five edits: `frame/plan.md:30` and `frame/questions.md:14` now limit the restart to a chain at the end of its route, `frame/design.md:189` holds the sentence for two directories, and rows 20 and 32 hold the failed try and the drop. Run again at HEAD, the search on `rested` prints `frame/design.md:49`, `:63`, `:64`, `:107` and `:252` and `frame/plan.md:30`, `:35`, `:42` and `:53`. `plan.md:30` is the folded verdict. Each other line says "at the end of its route" or names another rest, as the finding read them. `questions.md:14` no longer holds the word. The search on `Two directories` prints `frame/design.md:189`, the refusal's sentence.
```

## Confirmations

```iadd
confirms: round-1#1
```
What holds: a route change restarts only a chain that rested at the end of its route. `runChain`'s `rest` sets `atEnd` at the two end rests alone (`daemon.ts:5088-5089`), and `resumeChain` returns where a `rested` chain holds none (`daemon.ts:4789`). Round 1's probe, run again at the target as cases A and B, left the chain `rested` with "The orchestrator judged the route: the inspection alone. The chain goes on once the work is built." Neither case stopped the chain or started a role, and each committed the change (executed). The new case of `chain.test.ts` and the store's read case were red with `apps/desktop/src` at `815f1bc1` and green at the target, each on the line of its guard (executed). The records part of the close is finding 2 of this round.

```iadd
confirms: round-1#2
```
What holds: two directories that name the branch are refused at the message, after the refusal of the direct route, in the order *Scope* item 3 gives (`daemon.ts:4037-4040`). Round 1's probe C, run again at the target, was refused with "Two directories of the worktree's records name the branch owlery/cleared-work: … Owlery cannot tell which is the work item's, so it does not change its route.", and `git status` read nothing before and after (executed). At the commit's turn, `routeCommitted` fails the try before any declaration where `workItemDirectory` is null and any directory names the branch (`daemon.ts:4201`). Past that check no directory named the branch before the declaration, so the cleanup removes only what the declaration made (read). The cases of `daemon-word.test.ts` and `daemon-work-items.test.ts` were red at `815f1bc1`, the first with ` D` on both `routing.md` and the second with `done`, and green at the target (executed). The missing sentence of *The window's words* is finding 2 of this round.

What matched: `Chain.atEnd`'s life. A start of any run stores a fresh chain with no `atEnd` (`beginChain`, `daemon.ts:4737`). `resumeChain(parked)`, `startChain` and `judgeRoute` all go through it, so a chain that rested at the end and then runs again loses the field. It holds the field again only where that run rests at `reviewed` or `cleared` once more (read). The stage writes during a run spread the stored chain, which holds none (read). A refused restart writes `stopped` over the spread chain and keeps `atEnd`, as the field's docstring says (`protocol.ts:727`). `resumeChain` reads it only on a `rested` chain, and only `rest` makes a chain `rested`, after a fresh start, so a kept `atEnd` on a stopped chain is never read (read). Across a restart of the daemon, `chainOf` keeps `atEnd: true` and reads any other value as none (`chain.ts:2171`), which the store's read case pins (executed). A chain an earlier build stored holds no `atEnd`, so it is not restarted, even where it rested at `reviewed`. That fails closed: reading an absent field as the end would restart a chain resting before the build, which is round 1's finding 1. The frame's restart paragraph does not name that case, and the field's docstring does (`protocol.ts:727`), so the round opens no finding for it.

What matched: a chain that rested at the end and whose branch then moves on outside the daemon, as a pane's later commit moves it, keeps `atEnd`, and a route change restarts it from the step the records then owe. A committed head then runs that step. A change no commit holds stops the chain with `notRestartedSays`, a sentence that names the file. The frame bounds the restart by the daemon's rest and not by the records' step (`frame/design.md:63`), so HEAD does what the frame says. A pane between two of its own stages when the route changes is the case where both run on one worktree. That is a person's act on a work item whose daemon chain had ended, and this round judges it no defect of the fix.

What matched: the drop at the commit's turn. `routeCommitted` drops a change of a work item whose stored pull request merged before it reads the waits, clears `routeTries` and `routeHeld`, clears the change with its own time (`routeWritten`), and returns false, so `commitRouteChange` starts no chain (`daemon.ts:4154-4160`, read). Finding 3's case of `chain-pull-request.test.ts` was red at `815f1bc1`, where the head moved and the chain rested with "The inspector cleared eef145a, with no review round.", and green at the target (executed). Finding 1 of this round is the window that drop leaves.

What matched: the frame's folded sentences other than those findings 1 and 2 name. *Scope* item 3's list and order are `changeRoute`'s (`daemon.ts:4031-4040`). *Scope* item 4's waits and its failed try on two directories are `routeCommitted`'s. The restart paragraph's bound and its three rests that rest on are `runChain`'s rests at `daemon.ts:5069-5091`, which probes A and B hold for the first. The `docs/architecture.md` add and its Korean edition (`frame/design.md:252`, `:257`) say the same in both languages (read).

The new cases were read against their groups. The case of `chain.test.ts` is the one case of a rest before the end of the route. The case of `daemon-word.test.ts` is the one failed try on a second directory. The case of `chain-pull-request.test.ts` is the one change that meets a merge while it waits. The two cases that gained lines, the store's read and the refusals of `daemon-work-items.test.ts`, gained an arm their groups did not hold (read).

## Not judged

| What | Location | Who answers |
|---|---|---|
| The broad gate over the target: the whole unit suite, the built-app suite and the typecheck, which no command of this round or the fix pass ran over `Chain.atEnd` and its readers. The suite stands `unverified` | `scripts/gate.mjs` | the orchestrator, at the broad gate |
| Round 1's row on a pane's stage or a session that starts working between `routeCommitted`'s check and `commitPaths`. It is outside the fix diff, and not probed | `apps/desktop/src/daemon/daemon.ts:4164-4194` | the inspector |
| Round 1's row on whether each case phase 1 to 3 added covers something its group does not, outside the cases the fix pass added | `apps/desktop/test/daemon-word.test.ts`, `apps/desktop/test/chain-pull-request.test.ts`, `apps/desktop/test/daemon-work-items.test.ts`, `apps/desktop/test/work-item-menu.test.ts` | the inspector |

## Probes

| Command | Result |
|---|---|
| `sh heavy.sh node scripts/test-in-electron.mjs test/test_tmp_round2.test.ts`, from `apps/desktop` of a `git clone --no-local` of the branch at `200dbe90` | 4 cases passed, each printing what it read. A, round 1's: a chain rested with "The orchestrator judged the route: the inspection alone. The chain goes on once the work is built.", with no `atEnd`, a build file no commit holds, then a change to "Whole Owl Chain": the change committed, the chain still `rested` with the same sentence and the one stage `route 0`, and `?? feature.txt` stood. B, round 1's: the same rest and one commit of the build: the change committed, the chain still `rested`, and no role started. C, round 1's: two committed directories that name the branch: `changeRoute` refused with the sentence of two directories, and `git status` read nothing before and after. W: a chain rested at "Pull request #1 is open." with `atEnd: true`, a `pre-commit` hook that waits on a file, the change sent, the stand-in `gh` answering `MERGED` until the store read `merged`, then the hook let go: the branch gained `chore: record the person's change of the work item's route` and `chore: record the inspector's verdict`, the inspector started once, and the chain rested with "The inspector cleared 0d70c99, with no review round." |
| `sh heavy.sh node scripts/test-in-electron.mjs test/chain.test.ts test/daemon-word.test.ts test/daemon-work-items.test.ts test/chain-pull-request.test.ts -t "round 1, finding\|reads a chain that rests as it was stored"`, the same clone with `apps/desktop/src` checked out at `815f1bc1` | 5 failed, 401 skipped. Finding 1's case: `stopped` with "The chain did not start again after the change of its route. The worktree holds a change no commit holds, at feature.txt. …". The store's read case: no `atEnd`. Finding 2's try: ` D` on both directories' `routing.md`. Finding 2's refusal: `done`. Finding 3's case: the head moved, and the chain rested with "The inspector cleared eef145a, with no review round." |
| The same command with `apps/desktop/src` at `200dbe90` | 5 passed, 401 skipped |
