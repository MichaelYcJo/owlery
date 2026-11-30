# Review round 1: 1795925893-a-work-items-route-changes-from-the-view

```iadd
target: 815f1bc1 against release/v0.3.0
```

The range is `origin/release/v0.3.0...815f1bc1`, the release at `2ad4a585`, which the branch took in the merge `df0654df`. That merge resolved no conflict under `apps/` (`git show --cc df0654df -- apps` prints no hunk), so the code this round reviews is the branch's own commits. No earlier round stands, so no fact is carried; every coordinate below was opened at the target. The scope is the orchestrator's of 2026-11-30: the frame's promises, the defects the plan did not foresee, the window, and the records a later step acts on.

## Findings

### 1. A route change starts a chain that rested waiting for the person's build, and runs the whole chain on a half-built branch or stops it

```iadd
severity: must
location: `apps/desktop/src/daemon/daemon.ts:4097`, `apps/desktop/src/daemon/daemon.ts:4071`, `apps/desktop/src/daemon/daemon.ts:4751-4776`, `apps/desktop/src/daemon/daemon.ts:5007-5011`, `apps/desktop/src/shared/protocol.ts:1160`, `agentory/threads/1795925893-a-work-items-route-changes-from-the-view/frame/design.md:63`, `agentory/threads/1795925893-a-work-items-route-changes-from-the-view/frame/design.md:252`, `agentory/threads/1795925893-a-work-items-route-changes-from-the-view/frame/design.md:257`, `apps/desktop/test/chain.test.ts`
evidence: executed `sh heavy.sh node scripts/test-in-electron.mjs test/test_tmp_restart.test.ts` in the round's clone (see Probes); read `apps/desktop/src/daemon/daemon.ts:4097`, `apps/desktop/src/daemon/daemon.ts:4764-4776`, `apps/desktop/src/daemon/daemon.ts:5040-5067`, `apps/desktop/src/daemon/chain.ts:1610-1611`
```

Why it matters: the commit of a route change restarts every daemon chain stored `rested`. That state also holds a chain that rests waiting for the person: after the orchestrator judged the route on a branch with nothing built (`daemon.ts:5051`, "The chain goes on once the work is built."), after a frame (`daemon.ts:5067`, `chain.ts#framedSays`, "build it in a Claude Code pane of the work item, and start the chain once the build is committed"), and while another work item of its request holds it (`daemon.ts:5059`). No code of the tree starts a daemon chain once the build is committed: `git grep -n "startChain("` finds only its definition, so in the product such a chain stays `rested` while the person builds and runs the Owl Chain in a pane. `commitRouteChange` (`daemon.ts:4097`) then queues `resumeChain(id, "rested")`, and `resumeChain` (`daemon.ts:4766`) checks the state alone.

The probe shows both outcomes. A chain rested with "The orchestrator judged the route: the inspection alone. The chain goes on once the work is built." met a change to "Whole Owl Chain":

- With a build file no commit holds, the chain was `stopped`: "The chain did not start again after the change of its route. The worktree holds a change no commit holds, at feature.txt. A round reads a committed tree: commit the change or remove it first." A work item that only waited on the person now reads as stopped.
- With one commit of the build and the pane idle, the daemon ran the proofer, a crafter's fix pass, the proofer again and the inspector, and opened pull request #1. The fix pass wrote code into the person's worktree while the person was still building there.

The frame names the purpose: "so a route that adds stages runs them, and so does an inspection the change's commit owes again after a cleared one" (`frame/design.md:63`), and `changelog.md` says "A chain resting at the end of its route starts again after the commit." The code and the frame's own sentence say "rests `rested`" with no bound, so the fix belongs in both. Scenario 12's case and the cases of row 13 build only chains that rested at `reviewed`, stopped or parked, so no case meets a rest that waits for the build.

The phase 2 record claims "these cases hold that the restart takes a rested chain alone". That claim holds, and it is the defect: it takes every rested chain.

The fix stores, with the rest, whether the chain rested at the end of its route, and restarts only such a chain. The stored chain carries no step today, so the field is new: `Chain` in `apps/desktop/src/shared/protocol.ts` and the store's reading of a chain (`chain.ts#chainRead`, `WrittenChain`) owe it too, read as false where absent.

```ts
// apps/desktop/src/daemon/daemon.ts, runChain: a rest at the end of the route says so.
const rest = (state: Chain["state"], says: string, atEnd = false): void => {
  const chain = this.store.workItem(workItemId)?.item.chain;
  if (chain) this.chainSet(workItemId, { ...chain, state, says, atEnd, since: (this.options.now ?? Date.now)() }); // NAME NOT IN TREE: Chain.atEnd
};
// ...
if (step.is === "cleared") return rest("rested", (await this.runPullRequest(held, directory, standing, step, base)) ?? clearedSays(step.round, step.at), true);
if (step.is === "reviewed") return rest("rested", reviewedSays(step.round), true);

// apps/desktop/src/daemon/daemon.ts, commitRouteChange: only a chain that rested at the end of its route starts again.
if (!inChain && this.store.workItem(id)?.item.chain?.atEnd === true) this.changing = this.changing.then(() => this.resumeChain(id, "rested"));
```

The same commit rewrites each statement of the unbounded restart. Three searches at the target list them (executed). ``git grep -n -F 'rests `rested`' -- agentory/threads/1795925893-a-work-items-route-changes-from-the-view apps/desktop/src`` prints `frame/design.md:63`, the `commitRouteChange` docstring (`daemon.ts:4071`) and the `changeRoute` comment (`protocol.ts:1160`); its other lines, `chain.ts:2125` and `daemon.ts:4966` and `:4984`, describe other rests and stay. `git grep -n -F 'that rests' -- apps/desktop/src/shared/protocol.ts agentory/threads/1795925893-a-work-items-route-changes-from-the-view/frame/design.md` prints the `docs/architecture.md` add of *Rule changes* (`frame/design.md:252`) and `protocol.ts:1160` again; its line `frame/design.md:16` is a *Grounding* quote of the policy and stays. `git grep -n -F '쉬고 있는 데몬의 체인' -- agentory/threads/1795925893-a-work-items-route-changes-from-the-view` prints the Korean twin (`frame/design.md:257`). These searches are a sample made from wordings: the `resumeChain` docstring (`daemon.ts:4751-4762`) states the restart in other words and is owed too.

```text
frame/design.md:63 — After a commit made outside `runChain`, where the work item's daemon chain rests `rested` at the end of its route, at the step `reviewed` or `cleared`, the daemon starts it again from the records, ... A chain that rests waiting for the person's build, for its request or after the judgment of the route alone is not started: the change is no sign that the build is committed.
frame/design.md:252 — A daemon's chain that rested at the end of its route is started again after the commit, ...
frame/design.md:257 — 경로의 끝에서 쉬고 있던 데몬의 체인은 커밋 뒤에 다시 시작하므로, ...
protocol.ts:1160 — After a commit made outside the chain's run, a chain of the work item that rested `rested` at the end of its route starts again.
```

A case in `apps/desktop/test/chain.test.ts`, beside row 13's, holds a chain rested with `routeJudgedSays(..., false, false)` that meets a change and is neither started nor stopped, in the two worlds of the probe.

```iadd
verdict: fixed 64135ba3
location: `apps/desktop/src/daemon/chain.ts`, `apps/desktop/test/chain-gate.test.ts`, `apps/desktop/test/chain-pull-request.test.ts`
answer: Taken as the record proposes. `Chain` gains `atEnd?: true` (`protocol.ts`), which `runChain` sets at its two rests at the end of the route, `reviewed` and `cleared`, and which the store's read keeps where it is true (`chain.ts#chainOf`). `resumeChain(id, "rested")` returns where the chain holds no `atEnd`, so a chain that rests before the build, after a frame or while its request holds it rests on. The docstrings of `commitRouteChange`, `resumeChain` and `runChain`, the field's own and the `changeRoute` comment in `protocol.ts` say so. The new case of `chain.test.ts` (round 1, finding 1) runs the probe's two worlds; against the code at 815f1bc1 it was red in each, run once per world: the build in no commit ended `stopped` with the probe's sentence, and the build in a first commit ran round 1, a fix pass and the gate. The case of the store's read holds `atEnd` across a restart. The cases that pin a rest at `reviewed` or `cleared` whole, in `chain.test.ts`, `chain-gate.test.ts` and `chain-pull-request.test.ts`, now hold `atEnd: true`. `agentic mutate` over `resumeChain`'s guard, each end rest's flag and `chainOf`'s copy gave 5 mutants, all red. The round's three searches, run again at d1305f9e, print `frame/design.md:63`, `:252` and `:257`, frame lines this pass does not write; the hand-back gives the orchestrator their text for its fold, with `frame/design.md:49`, `frame/plan.md` *Alternatives considered* row 12 and `frame/questions.md:14`, which state the same restart. They also print the rewritten `daemon.ts:4075` and `protocol.ts:1162`, `chain.ts:2125`, `daemon.ts:4989` and `:5008`, which describe other rests, `frame/design.md:16`, a quote of the policy, and this record's own lines. `chain-gate.test.ts`, `chain-inspection.test.ts` and `last-look.test.ts`, which read what this fix changed, stand in no *Verified by* cell, and ran under the unit suite's command `node scripts/test-in-electron.mjs`.
```

### 2. A route change where two directories name the branch deletes a committed routing.md from the worktree

```iadd
severity: must
location: `apps/desktop/src/daemon/daemon.ts:4181-4191`, `apps/desktop/src/daemon/daemon.ts:4035-4037`, `agentory/threads/1795925893-a-work-items-route-changes-from-the-view/frame/design.md:57`, `apps/desktop/test/daemon-word.test.ts`, `apps/desktop/test/daemon-work-items.test.ts`
evidence: executed `sh heavy.sh node scripts/test-in-electron.mjs test/test_tmp_two_directories.test.ts` in the round's clone (see Probes); read `apps/desktop/src/daemon/decision-record.ts:379-383`, `apps/desktop/src/daemon/stage-records.ts:282`, `apps/desktop/src/daemon/daemon.ts:4181-4191`
```

Why it matters: `workItemDirectory` answers null both where no directory names the branch and where two do (`decision-record.ts:379-383`). `routeCommitted` reads that null as "no directory" and declares one (`daemon.ts:4183`). `declaredDirectory` then throws "two directories of the worktree's records name the branch" before it writes anything (`stage-records.ts:282`). The catch meant for the directory the declaration made removes `routing.md` from every directory that names the branch (`daemon.ts:4186-4189`), and so from directories whose `routing.md` a commit holds.

The probe committed two directories that name the branch and sent a change to "Inspection only". `changeRoute` answered `done`, since at the message the null takes the arm of no directory and the writer never reads either routing (`daemon.ts:4037`, `:4052`). After the try, `git status --porcelain` read ` D agentory/threads/1795000000-an-earlier-work-on-the-branch/routing.md` and ` M agentory/threads/1795388700-cleared-work/routing.md`, no commit was made, and `routeOwed` read `retry` with "two directories of the worktree's records name the branch owlery/cleared-work".

The worktree then holds a change of committed records that the person did not make. A crafter's `git add -A` would commit the deletion, and the daemon's `whyNoChain` refuses every start for it. The state is one the daemon already names: `whyNoChain` refuses it in its own words (`daemon.ts:4832`), and a branch name used again before the settle removed the earlier directory produces it. The frame's *Grounding* row of `declaredBranch` (`frame/design.md:28`) and *Scope* item 3 (`frame/design.md:57`) sort only a routing that declares no route, which names no branch, so the frame never sorted this state.

```ts
// apps/desktop/src/daemon/daemon.ts, changeRoute, after the refusal of the direct route
const named = workItemDirectories(item.worktree, item.branch);
if (named.length > 1) throw new Error(`Two directories of the worktree's records name the branch ${item.branch}: ${named.map((each) => relative(item.worktree, each)).join(" and ")}. Owlery cannot tell which is the work item's, so it does not change its route.`);

// apps/desktop/src/daemon/daemon.ts, routeCommitted, the arm of no directory
} else if (directory === null && choice !== null) {
  // Two directories that name the branch are no missing directory, and nothing of theirs is the declaration's to take back.
  const standing = workItemDirectories(worktree, branch);
  if (standing.length > 0) return failed(`two directories of the worktree's records name the branch ${branch}`);
  try {
    await declaredDirectory(worktree, branch, (this.options.now ?? Date.now)(), undefined, null, this.commitBounds(), { ...choice, answered: dayOf(change.at), in: "view" }, new Map(), change.grounds);
  } catch (error) {
    // The directory the declaration made holds its routing alone, which no commit holds.
    for (const made of workItemDirectories(worktree, branch)) {
      if (standing.includes(made)) continue;
      rmSync(join(made, ROUTING_FILE), { force: true });
      if (readdirSync(made).length === 0) rmdirSync(made);
    }
    throw error;
  }
}
```

The refusal at the message is one more of `frame/design.md` *Scope* item 3, of *The window's words* and of the `changeRoute` comment in `protocol.ts`. Each owes the sentence, and a new row of *User scenarios* owes a case: the refusal in `daemon-work-items.test.ts`, and in `daemon-word.test.ts` a second directory written after the change was stored, after which the worktree's `git status` is the same as before the try.

```iadd
verdict: fixed 64135ba3
location: `apps/desktop/src/shared/protocol.ts`, `agentory/threads/1795925893-a-work-items-route-changes-from-the-view/changelog.md`
answer: `changeRoute` refuses where two or more directories name the branch, after the refusal of the direct route, with "Two directories of the worktree's records name the branch <branch>: <a> and <b>. Owlery cannot tell which is the work item's, so it does not change its route." `routeCommitted` fails its try with "two directories of the worktree's records name the branch <branch>" before any declaration. Since no directory named the branch before a declaration, its cleanup removes only what that declaration made. The proposed `standing.includes` skip is left out: past the check it is always empty, and a guard no case can break holds nothing. The docstrings of `changeRoute` and `routeCommitted`, the `changeRoute` comment in `protocol.ts` and `changelog.md` say so. The refusal joins the refusals case of `daemon-work-items.test.ts`, and the try is a new case of `daemon-word.test.ts`. Against the code at 815f1bc1 the refusal answered `done`, and the try left ` D` on both directories' `routing.md`. `agentic mutate` broke each check, and both cases went red on those lines. The frame lines this finding owes, *Scope* items 3 and 4, *The window's words* and a row of *User scenarios*, are the orchestrator's to fold; the hand-back gives their text.
```

### 3. A change stored before its pull request merged is committed after the merge, and the restart runs the inspection again on merged work

```iadd
severity: should
location: `apps/desktop/src/daemon/daemon.ts:4133-4148`, `apps/desktop/src/daemon/daemon.ts:4097`, `agentory/threads/1795925893-a-work-items-route-changes-from-the-view/frame/design.md:58`, `apps/desktop/test/chain-pull-request.test.ts`
evidence: executed `grep -n 'state === "merged"' apps/desktop/src/daemon/daemon.ts`, which prints `:4034` alone; read `apps/desktop/src/daemon/daemon.ts:4133-4148`, `apps/desktop/src/daemon/daemon.ts:4764-4776`, `apps/desktop/src/daemon/chain.ts:250-254`
```

Why it matters: `changeRoute` refuses a work item whose pull request merged, "so no step of its route is left to run" (`daemon.ts:4034`). That is the only read of a merged pull request on the route's path. A change stored while a session works keeps waiting while the watch merges the pull request. That happens whenever the stored route still grants the merge, for example a change from "Whole Owl Chain" to "Inspection only" that keeps "Merge into <base>". Once the session stops, `routeCommitted` commits `routing.md` on the merged branch, and `commitRouteChange` restarts the chain that rested at "Pull request #N is open."

`routing.md` is no closing record, so the restarted chain owes the inspection again and runs the inspector on work that has merged. `pullRequestOwed` then opens nothing for a merged pull request (`chain.ts:250-254`). The cost is one inspector run and one commit on a branch whose pull request merged. The window shows that chain running and resting again over a merged work item. This is a reading, not a probe: no world of the suite stores a merged pull request while a change waits.

```ts
// apps/desktop/src/daemon/daemon.ts, routeCommitted, after `const { item } = held;`
// A pull request that merged leaves no step of the route to run, as `changeRoute` refuses at the message: the change is dropped uncommitted, and no chain starts.
if (item.pullRequest?.state === "merged") {
  this.routeTries.delete(id);
  this.routeHeld.delete(id);
  this.store.routeWritten(id, change.at);
  return false;
}
```

`frame/design.md` *Scope* item 4 (`:58`) and the `routeCommitted` docstring gain the sentence. A case in `chain-pull-request.test.ts`, whose world makes a merged pull request, stores a change while a session works, merges, ends the session, and reads that no commit and no stage follow.

```iadd
verdict: fixed 64135ba3
location: `apps/desktop/src/shared/protocol.ts`, `agentory/threads/1795925893-a-work-items-route-changes-from-the-view/changelog.md`, `agentory/threads/1795925893-a-work-items-route-changes-from-the-view/gaps.md`
answer: Taken as the record proposes: `routeCommitted` drops a change of a work item whose pull request merged, commits nothing, and so starts no chain. Its docstring, the `changeRoute` comment in `protocol.ts` and `changelog.md` say so. The case in `chain-pull-request.test.ts` (round 1, finding 3) holds the change with a working pane's session, merges, stops the session, and reads the head, the worktree, the chain and the store's `routeChange`. Its first form held the change with a hook. Under a loaded run, a try that had read the pull request open committed once the hook was gone, so a5a27bbb holds the change with a session, whose try returns before any wait. `gaps.md` `## Not done` names that window. `agentic mutate` with the guard broken and with the drop removed made both mutants red. `grep -n 'state === "merged"' apps/desktop/src/daemon/daemon.ts`, run again at d1305f9e, prints `:4036`, the refusal at the message, and `:4155`, this fix.
```

## Confirmations

What matched: *Scope* items 1 and 2, the writer's view arm and the store's change. `test/decision-record.test.ts`, `test/repositories.test.ts` and `test/view.test.ts` passed in the round's clone: 3 files, 969 cases (executed). Rows 1 and 2's cases are among them. The phase 1 record names a mutant of each unit red; those runs were not repeated here.

What matched: *Scope* item 5 and *User scenarios* row 4, the merge. `mergeOwed` reads `chosen` from the stored route, needs the routing at the head to answer `Merge` `Owlery`, and needs an inspection cleared at the pull request's head (`apps/desktop/src/daemon/chain.ts:311-324`, read), and `CLOSING_RECORDS` holds `trail/gate.md`, `inspection.md` and the refusals alone (`chain.ts:101`, read). `routing.md` is not among `CLOSING_RECORDS`, so a change's commit after a cleared inspection leaves the merge held until an inspection clears the head it made. A change away from the merge withdraws it at the message: `setRoute` writes the store before any commit (`apps/desktop/src/daemon/repositories.ts:488-496`, read). No path found by this round lets a merge through without an inspection cleared at its head.

What matched: *Scope* item 3, the refusals and their order (`apps/desktop/src/daemon/daemon.ts:4023-4060`, read). The order is the frame's, and each refusal precedes `setRoute`. Finding 2 adds one the frame did not sort.

What matched: *Scope* item 4, the waits and the write-back. `routeCommitted` holds the change while a session works, a pane's stage or a gate stands, or, outside the chain's turn, the chain runs (`daemon.ts:4145`, read). It writes `routing.md` back where `commitPaths` throws (`daemon.ts:4176-4180`, read). `commitPaths` reads a commit a close or a timeout ended as made where the index matches the head (`apps/desktop/src/daemon/worktrees.ts:1415-1419`, read), so a commit that landed is not written back. A chain's start waits for the worktree's queue the commit runs in (`beginChain`, `daemon.ts:4710-4711`, read), so no daemon chain starts between the check and the commit.

What matched: a stored change across a restart. `setRoute` and `routeWritten` write the store whole and at once (`repositories.ts:629-632`, read), and a store an earlier build wrote reads `routeChange: null` (`UNSET` and `isRouteChange`, read). One leftover is narrow: a crash between git's commit and `routeWritten` leaves the change stored, and the next daemon commits a second `Changed` line, since `withWhyLine` appends without reading what stands (`apps/desktop/src/daemon/decision-record.ts:783-801`, read). Only a process killed in that interval produces it, so the round opens no finding for it.

What matched: *Scope* item 10, the batch's refusal (`daemon.ts:3981-3983`, read), and the view's refusal while the batch asks (`daemon.ts:4039`, read).

What matched: the window. In `screenshots/desk-light-route.png` the dialog is headed "Route Trim the log's timestamps" over the view of "Fix the login redirect". Its fields stand on "Review only" and "Stop at the branch", the route of the work item it names, while the view behind shows the whole Owl Chain. The renderer names the work item the menu was opened on (`apps/desktop/src/renderer/renderer.ts:956-961`, read), as the delete dialog does (`renderer.ts:1409`). A person can tell which work item the dialog changes, in the shot and in the app: the heading names it, and the route it opens on is that work item's. Two work items with one title are told apart by nothing in the heading. The delete dialog shares that limit, and *Components and their states* fixes the form for both, so this round opens no finding for it. This round opened the shots `desk-light-route.png` and `desk-light-menu.png`; the other ten are listed in *Not judged*.

What matched: the records a later step acts on. `routing.md`'s rows are the review chain, `open the pull request` and the branch, and its *Why this way* quotes the owner's words with their dates. `pr.md` quotes *Scope* items 2, 4, 5, 6, 7 and 10 as they stand in `frame/design.md`, and `changelog.md` states the behaviour except for the restart, whose wording, "at the end of its route", is what finding 1's fix makes true. Each `from` of *Rule changes* stands at the target in `docs/iadd.md`, `docs/iadd.ko.md`, `docs/product.md` and `docs/product.ko.md` (executed, `git grep -n -F` on each `from`). No other unsettled frame rewrites those sentences (executed, `git grep -n -F` on each over `agentory/threads/*/frame/design.md`).

What matched: the rows of `gaps.md` that name the proofer as their answerer. The lists another event sends during the read of the branch after the route's commit can show the old head's route for that one read. No step and no merge reads `WorkItem.route`, and the next lists carry the new route, so that read needs no hold of its own. The surviving mutant of `waiting(ROUTE)` in `showRouteDialog` lets "Change" be pressed again while the daemon has not answered. The second `changeRoute` is then refused as a change that changes nothing, or stores the same choice with the later grounds, so a case of a held daemon is not worth its cost there. The row of #54's second half is the orchestrator's to place, as its spawn said, and this round did not judge it.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The broad gate over the target: the whole unit suite, the built-app suite and the typecheck. The suite stands `unverified` | `scripts/gate.mjs` | the orchestrator, at the broad gate |
| A pane's `stage` line or a session that starts working between `routeCommitted`'s check and `commitPaths` (`daemon.ts:4145-4175`), a window as long as the commit's hooks; not probed | `apps/desktop/src/daemon/daemon.ts:4145-4175` | the next round, after the fix pass |
| Whether each new case covers something its group does not; this round read the new cases of `chain.test.ts` and row 33's case of `daemon-word.test.ts` only | `apps/desktop/test/daemon-word.test.ts`, `apps/desktop/test/chain-pull-request.test.ts`, `apps/desktop/test/daemon-work-items.test.ts`, `apps/desktop/test/work-item-menu.test.ts` | the next round |
| The route and menu shots of the themes and appearances this round did not open | `agentory/threads/1795925893-a-work-items-route-changes-from-the-view/screenshots/` | the inspector |

## Probes

| Command | Result |
|---|---|
| `sh heavy.sh node scripts/test-in-electron.mjs test/test_tmp_restart.test.ts`, from `apps/desktop` of a `git clone --no-local` of the branch at `815f1bc1` | 2 cases passed, each printing what the chain became. A: a chain rested with "The orchestrator judged the route: the inspection alone. The chain goes on once the work is built.", a build file no commit holds, then a change to "Whole Owl Chain": `stopped`, "The chain did not start again after the change of its route. The worktree holds a change no commit holds, at feature.txt. ...". B: the same rest, one commit of the build, then the same change: the daemon ran the proofer, the crafter, the proofer and the inspector, with stages `round 1`, `fix-pass 1`, `round 2`, `gate 2`, `inspection 2` and `pull-request 2`, and rested with "Pull request #1 is open." |
| `sh heavy.sh node scripts/test-in-electron.mjs test/test_tmp_two_directories.test.ts`, the same clone | 1 case passed and printed: `changeRoute` answered `done`; `git status --porcelain` before the change printed nothing, and after it printed ` D agentory/threads/1795000000-an-earlier-work-on-the-branch/routing.md` and ` M agentory/threads/1795388700-cleared-work/routing.md`; the newest commit was still the fixture's; `routeOwed` was `retry`, "two directories of the worktree's records name the branch owlery/cleared-work" |
| `sh heavy.sh node scripts/test-in-electron.mjs test/decision-record.test.ts test/repositories.test.ts test/view.test.ts`, the same clone | 3 files passed, 969 cases |
