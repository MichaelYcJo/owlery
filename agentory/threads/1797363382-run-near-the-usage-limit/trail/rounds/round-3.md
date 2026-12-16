# Review round 3: 1797363382-run-near-the-usage-limit

```iadd
target: 11abc3e7b, fixes 86bd0db64..36aa48518
```

This verifying round reviewed what changed since round 2's record commit `86bd0db64`, against issue #74 read through `gh issue view 74`. The range holds two merges of the release branch, so the round read it as `skills/code-review/merge-round.md` asks. It read the resolution of `e69941e15` and of `630569528` through `git show --cc`. It read the branch's own commits through `git log --ignore-submodules=none --no-merges -p 71b65d3ce..HEAD ^origin/release/v0.9.0`: `f2d263156` (the root `apps/desktop/src/daemon/daemon.ts`), `36aa48518` (`apps/desktop/test/screenshots-held.ts` and the six shots of the view `machine-hold`), and the records commits `0e5480538` and `11abc3e7b`. `origin/release/v0.9.0` stood at `3ed0c3483` after `git fetch`, which is the merge base of HEAD, so the branch holds the whole base.

The base brought #1331, #1332, #1339, #1343 and #1337 (#918). That text was held at those items' own pull requests, and the round reviewed none of it. It held this work's units and its records against the merged tree. The files both this work and the base changed are the list `comm -12` printed over the two `git diff --name-only` lists from the old merge base `a8777687a`: `daemon-machine.ts`, `daemon.ts`, `index.html`, `renderer/view/machine.ts`, `protocol-machine.ts`, `protocol.ts`, three test files of the Machine dialog, `screenshots-app.ts`, `screenshots-views.ts`, `scripts/suite-reads.mjs`, and `docs/architecture`, `docs/design` and `docs/product` in both editions. Git merged every one of them but three without a conflict. The round read the merged `daemon-machine.ts`, `protocol-machine.ts` and `renderer/view/machine.ts`: #1332's `leftWorktrees` and `Machine.worktrees.left` stand beside this work's `usageHold` and touch no line of it.

Carried from rounds 1 and 2 and not established again: the stage 1 answers for this work's code outside the range, round 1's six breaks, and the reading of the shots of the view `held`, which no commit of the range retook. The answers below on #918's merge path and on the hold's turn are this round's own, from the merged tree.

## Findings

### 1. A chain that rests on the usage limit starts again at the reset after its pull request merged, though a merged pull request leaves no step of its route to run

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-usage-hold.ts:115`, `apps/desktop/src/daemon/daemon-usage-hold.ts:161`, `apps/desktop/src/daemon/daemon-usage-hold.ts:197`, `apps/desktop/src/daemon/daemon-usage-hold.ts:216`, `apps/desktop/test/daemon-usage-hold.test.ts`, `docs/architecture.md:174`, `docs/architecture.ko.md:174`
evidence: read `apps/desktop/src/daemon/daemon-usage-hold.ts:216`, `apps/desktop/src/daemon/daemon-usage-hold.ts:175`, `apps/desktop/src/daemon/daemon-chain-start.ts:328`, `apps/desktop/src/daemon/pull-request-watch.ts:61`, `apps/desktop/src/daemon/daemon-merge-pull-request.ts:219`, `apps/desktop/src/daemon/chain-restart.ts:32`, `apps/desktop/src/daemon/route-change.ts:118`; executed `git grep -n "merged" -- apps/desktop/src/daemon/daemon-usage-hold.ts apps/desktop/src/daemon/chain-start-refusal.ts` (no line reads a pull request's state), `git grep -n -F "starts the chain once nothing holds it" -- docs agentory/threads/1797363382-run-near-the-usage-limit apps/desktop/src`
```

Why it matters: a chain rests on the usage hold for hours, and for days where a weekly window holds it. A chain that rests does not run, so the watch keeps reading its work item's pull request (`pull-request-watch.ts:61`, `watches`), and a person's press of "Merge" is not refused by it (`daemon-merge-pull-request.ts:219` refuses only a chain that runs). So a person who sees the chain held can merge the pull request: on a hotfix branch through Owlery's press, which needs no cleared inspection, or on GitHub. The watch then stores the pull request `merged`. At the reset the hold's turn reads only `restsOnHold` (`daemon-usage-hold.ts:216`), which reads the archive, the state and `waits`, and calls `startResting` (`:175`). `startResting` (`daemon-chain-start.ts:328`) and the refusals of `chain-start-refusal.ts#whyNoStart` read no pull request's state. The chain then runs its next stage on work that already merged. The stage spends a session of an account that has just reset, and its commits land on a branch whose pull request has merged, where no step reads them. A person's press of "Start now" does the same through `startPastHold` (`:197`).

The tree already says what a merged pull request leaves. `chain-restart.ts:32` (`restartsFrom`) starts no rested chain again whose pull request merged, "since a merged pull request leaves no step of the route to run", and `route-change.ts:118` refuses a route change with the same words. The hold's turn is a second way back into a resting chain, and it skips that guard. The frame's S6 says the chain "starts and goes on from its records" where nothing holds, and names no merged pull request, so the plan did not foresee this. No probe ran: the turn's code settles that it starts the chain, and the round did not run the stage after the start.

The `location:` names the four places of the turn and the press, the test file the case belongs in, and the rule's sentence in both editions. This is a unit phase 2 built, so the finding carries no `regression:` or `reopens:` line. No earlier finding stood in these functions.

The class, listed from what produces the defect, a turn of the daemon that starts a resting chain by itself: `chain-restart.ts#restartsFrom` reads the merge; `daemon-prerequisites.ts` rests a chain before a build, where no pull request stands; the request's turn (`request-hold.ts#startsAtTurn`, `daemon-chain-start.ts#startRequest`) reads no merge either. That last one is the base's code and outside this work, so it is a row of `## Not judged`. The fix below covers this work's turn and press.

The statements of the fact the fix reaches: `git grep -n -F "starts the chain once nothing holds it"` printed `docs/architecture.md:174` and the frame's `to:` at `frame/design.md:123`; the Korean sentence "아무것도 붙잡지 않게 되면 체인을 시작합니다" stands at `docs/architecture.ko.md:174` and `frame/design.md:128`. A search on these words is a sample, so the fix pass also reads `frame/design.md` S6 and the opening comment of `daemon-usage-hold.ts`, which state the same start in other words. The frame's sentences are the orchestrator's to correct by a correction row.

```ts
// apps/desktop/src/daemon/daemon-usage-hold.ts

/** The sentence of a chain whose pull request merged while it rested on the hold, in the words `route-change.ts` refuses a route change with. */
export function mergedSays(number: number): string {
  return `The work item's pull request #${String(number)} merged, so no step of its route is left to run.`;
}

// in changed(): a merge stored while the chain rests owes a turn too.
if (resting.some((held) => held.item.pullRequest?.state === "merged" || (held.item.chain !== null && heldAgain(held.item.chain, this.chainStage.usageHoldOf(held)) !== null))) this.turnSoon();

// in turn(), after the `continue` on a chain that no longer rests:
// A pull request that merged while the chain rested leaves no step of its route to run (`chain-restart.ts#restartsFrom`).
const merged = held.item.pullRequest;
if (merged?.state === "merged") {
  const stopped = restartStopped(resting, "usage", mergedSays(merged.number), () => this.now());
  if (stopped !== null) this.chainSet(item.id, stopped);
  continue;
}

// in startPastHold(), after the refusal with NOT_HELD_SAYS:
if (item.pullRequest?.state === "merged") throw new Error(mergedSays(item.pullRequest.number));
```

The case in `apps/desktop/test/daemon-usage-hold.test.ts` stores a held chain whose work item's pull request reads `merged`, sets the share above the value with `setCaps`, and expects the chain `stopped` with `usageNotResumedSays(mergedSays(n))` and no session started. A press of "Start now" on such a chain is answered `error` with `mergedSays(n)`. The sentence in `docs/architecture.md` *Reading usage limits* gains, after "and starts the chain once nothing holds it", the clause ", or stops it where its pull request merged meanwhile, since a merged pull request leaves no step of its route to run", with the same clause in `docs/architecture.ko.md` 사용량 읽기, and the frame's two `to:` texts follow by the orchestrator's correction row. The fix touches no OS boundary.

```iadd
verdict: fixed 71f30571a
answer: The fix pass read the paste-ready fix against S6 as the correction row of `frame/plan.md` *Judgments of the run* dated 2026-12-16 rewrites it, and against `chain-restart.ts#restartsFrom` and `route-change.ts#changeTaken`, and wrote it in its own form. It adds no `mergedSays`: that name stands nowhere in the frame, and the fix needs no new unit, so the guard is a branch of `daemon-chain-start.ts#ChainStartSubject.startResting`, the one start both the hold's turn and "Start now" ask, which now throws `The work item's pull request #<n> merged, so no step of its route is left to run.`, the words `route-change.ts:118` refuses with; the turn stores that refusal through `restartStopped` as `usageNotResumedSays`, and the press answers it as `error` with nothing written (`9e292f493`). It adds no read of the merge to `changed()`: S6 stops the chain at the read of its hold, so a merge stored alone starts no turn, and the chain keeps its held sentence until a read that owes it anything, at its reset at the latest. In `turn()`, a chain whose pull request merged is not written again where a later window still holds it: its start is asked, which refuses it, so the read at the reset stops it as S6 says whatever still holds it (`472eea79d`); the opening comment of `daemon-usage-hold.ts` says so (`71f30571a`). The fix adds a guard and replaces no mechanism, and the finding carries no `recurs:` line. The guard in `startResting` also stands before the start that `daemon-prerequisites.ts` asks, where the round found no pull request stands; a chain resting there whose own pull request merged would now stop with `notStartedSays` and that sentence, by the same rule, and no case stores that. Two cases of `apps/desktop/test/daemon-usage-hold.test.ts` hold the fix: "refuses \"Start now\" and stops the chain once nothing holds it", seen red with `agentic red --from 9e292f493^` against `daemon-chain-start.ts`, its failing line the press answered `done` where `error` with the merged sentence was expected; and "stops the chain where its pull request merged while it rested, though a read finds another window", seen red with `agentic red --from 9e292f493` against `daemon-usage-hold.ts`, its failing line the wait for `stopped` that timed out with the chain rested again until the weekly reset. `agentic mutate` turned red every mutant and none survived: in `startResting`, the guard reading `"open"` and the sentence cut to "merged."; in `turn()`, the `merged` condition taken out and reading `"closed"`. Each seam the change touches was broken and turned red: the turn's catch storing `restartStopped` with no why (`daemon-usage-hold.test.ts`), the press's catch answering `done` (`daemon-usage-hold.test.ts`), and the prerequisites' catch storing `notStartedSays` with no why (`daemon-prerequisites.test.ts`, "stops a chain whose hold passed at the daemon's start and whose start is refused"). `docs/architecture.md:174` and `docs/architecture.ko.md:174` gain, after the sentence on the run "Start now" starts, the sentence that a pull request merged while the chain rested has a read of the hold that would start the chain or rest it again stop it instead, and "Start now" refused, since a merged pull request leaves no step of its route to run; `changelog.md` says the same. The evidence's `git grep -n -F "starts the chain once nothing holds it" -- docs agentory/threads/1797363382-run-near-the-usage-limit apps/desktop/src`, run again at `71f30571a`, prints `docs/architecture.md:174`, which the new sentence now follows; lines of `trail/rounds/round-3.md`, which is this finding; and `frame/design.md:123`, whose `to:` the orchestrator rewrites from the fix pass's hand-back, as `frame/design.md:128` for the Korean words "아무것도 붙잡지 않게 되면 체인을 시작합니다". Its `git grep -n "merged" -- apps/desktop/src/daemon/daemon-usage-hold.ts apps/desktop/src/daemon/chain-start-refusal.ts` now prints `daemon-usage-hold.ts:11`, `:161`, `:176` and `:177`, the turn's read of the merge and its comments, and the four lines of `chain-start-refusal.ts` on `whyTookUnmerged`. The runs at `71f30571a`: the 176 files `node apps/desktop/scripts/tests-reading.mjs` printed for the changed paths, under `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs` in `apps/desktop`, 169 passed and 7 skipped by their own gates; `pnpm run typecheck`, exit 0; `node scripts/documents-check.mjs`, exit 0; and `daemon-usage-hold.test.ts` slowed three times, of which the first failed the case "starts each such chain where nothing holds it any more" alone and the next two passed, which `gaps.md` *Not verified* gives to the orchestrator.
location: `apps/desktop/src/daemon/daemon-chain-start.ts`, `agentory/threads/1797363382-run-near-the-usage-limit/changelog.md`, `agentory/threads/1797363382-run-near-the-usage-limit/gaps.md`
```

## Confirmations

Round 2 closed no finding, so no `confirms:` line is owed.

What matched: after the two merges the change still does what issue #74 asks. The read before each stage stands in `runStage` (`apps/desktop/src/daemon/daemon-chain-stage.ts:224`), and the hold's turn is built and handed to the handler table (`apps/desktop/src/daemon/daemon.ts:703`, `:705`). Each `to:` of the frame's `## Rule changes` stands in its document in the merged tree. Executed: a script over `frame/design.md` *Rule changes* that looks up each `to:` text in its `file:` printed `HOLDS` for all sixteen operations.

What matched: the merges' resolutions keep what worked before. `apps/desktop/test/screenshots-app.ts` keeps #1332's ready worktree that git refuses to remove, with its line of `READY_FILE`, and this work's held work item, `HELD_ID` on `HANDED_ID`, at the end of the repository's work items. The Machine dialog's row of `docs/design.md` and `docs/design.ko.md` keeps #1332's sentence on "Ready worktrees not removed" and this work's "Hold runs at usage". Read through `git show --cc e69941e15`. The second merge has no resolution of its own: `git show --cc 630569528` prints no hunk under `apps`, `docs` or `scripts`.

What matched: #918's merge path and the usage hold do not meet in a merge the watch makes. A chain rests on the hold only before a stage that runs a session: `runStage` reads it (`daemon-chain-stage.ts:224`), and the pull request stage runs outside `runStage` (`apps/desktop/src/daemon/daemon-pull-request.ts:256`). The watch merges only where the inspection is cleared at the branch's head and the pull request's head is that head (`apps/desktop/src/daemon/chain/pull-request.ts:131`, `:132`). At a head whose cleared inspection the head keeps, the step is `cleared` (`apps/desktop/src/daemon/chain/step.ts:494`), which owes the pull request stage and no session. So no chain rests on the hold while the watch owes its merge. A merge that a person makes while the chain rests is finding 1. The merge turns #918 adds (`merge-turns.ts`) and the hold's turn queue on different things, the base's merges and the daemon's queue of changes, and neither waits on the other. Read.

What matched: the seams the fix diff touches are held. `f2d263156` hands the hold's subject to the handler table as a value of the constructor in place of a field (`daemon.ts:703`, `:705`). The build's claim in `trail/phases/base-merge.md` is that `agentic mutate` with the handler table's `usageHold` replaced by a stub failed `test/daemon-usage-hold.test.ts`. The round read that claim and did not run the break again: the replaced text is the seam, and the case runs the real daemon on both sides of it. Nothing read the field after the table was built, and the subject stays reachable through the listeners its constructor registers (`daemon-usage-hold.ts:90` to `:92`), so dropping the field changes no behaviour. `36aa48518` changes only the screenshot run's wait, which is no seam of the app. Read.

What matched: the six shots of `machine-hold` hold to `docs/design.md` *Components and their states*. Each of `desk-light`, `desk-dark`, `night-watch-light`, `night-watch-dark`, `register-light` and `register-dark` shows the Machine dialog scrolled until "Hold runs at usage" is the last row: its field at 40, "Use the default" pressable since 40 is not the default, and the sentence "The default is 90%. A chain's next stage that runs a session waits while a window of its account's usage limit has used this share, until the window resets." The rows above it stand in the row's order, "Worktrees" ending with "Ready worktrees not removed" and its one row, then "Panes side by side", "Scrollback lines" and "Heavy commands at once" with "Running and waiting" and "What ran". The six differ only in theme and appearance. Read.

One subject: `apps/desktop/src/daemon/daemon.ts` grew by 5 net lines in this work, the import of `UsageHoldSubject`, the comment and construction of the hold's turn, and the uses `accounts` and `machine` of `ChainStageSubject`, all wiring of the root that builds each subject, which stays its one subject. It stands at 1,000 lines, `LIMIT` of `scripts/file-sizes.mjs`, with no line of room. For later work this means the next item that adds a subject to the daemon fails `apps/desktop/test/file-sizes.test.ts` at its merge of the base until it moves wiring out of the root. The branch of #1098, `origin/feat/1098-stage-and-work-item-budget`, adds 4 net lines to the root (994 at `a8777687a`, 998 at its tip, by `git show ... | wc -l`), so its merge of the base after this work would put the root at 1,004. This work's `frame/plan.md` *Overlap with the release* gives that count to the item that merges second, and the `frame/plan.md` of #1098 *Alternatives considered* row 12 leaves which wiring moves out to its build, so the reader is told. Each subject costs the root an import, a field with its comment and a construction, so every later subject meets the limit the same way. Whether the root's wiring is cut before that is a row of `## Not judged`.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` grew by 12 lines on `UsageHeld` and the end of the run "Start now" began, both acts of the chain's run, its one subject; the range does not touch it.

One subject: `apps/desktop/src/renderer/index.html` grew by the hold's place, its style and its dialog, and stays the window's page of markup and style, which `EXCEPTIONS` of `scripts/file-sizes.mjs` names; the range does not touch it.

One subject: `apps/desktop/test/screenshots-views.ts` grew by 7 lines that scroll sidebar rows into sight and the list to its top, steps of the views it already draws, while this work's views stand in `apps/desktop/test/screenshots-held.ts`; the range does not touch it.

The lines `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.9.0` printed, each judged. They are the six lines round 2 printed, and the range adds and changes no case:

- `paired bodies apps/desktop/test/machine.test.ts:271` and `:291`: the case at 291 stands. It pins that `usageHold` is kept in `limits.json` under its own key and read back, and the case at 271 pins `heavyCommands`. `LimitsStore` is generic over `CAPS`, so each case holds its own member of that list.
- `paired titles apps/desktop/test/machine.test.ts:271` and `:281`: both cases stood before this work, which changed only their expected objects, so the pair is not new.
- `paired titles apps/desktop/test/accounts.test.ts:189` and `apps/desktop/test/machine.test.ts:312`: two stores, the accounts and the caps; this work changed only the expected object of 312.
- `paired titles apps/desktop/test/line-comments.test.ts:170` and `apps/desktop/test/machine.test.ts:312`: two stores, the comments and the caps, and one expected object changed.
- `paired titles apps/desktop/test/machine.test.ts:312` and `:357`: the caps' store and the measures' store, a pair that stood before this work.
- `unreached export apps/desktop/test/screenshots.ts:12 VIEWS`: it stands. `screenshots.ts` reads `VIEWS` itself to name each shot, and this work added the views `held` and `machine-hold` to it.

## Nits

| What differs | Location |
|---|---|
| The *Verified by* cells of phases 2 and 3 give the run on the real path of the issue's second and third *Done when* items to the orchestrator, "on the built app of the branch". Commit `11abc3e7b` gives that run to a person through `frame/questions.md` Q2 and the `gaps.md` row now names "a person", with the work merging while the row is open, and no correction row of *Judgments of the run* says so. | `agentory/threads/1797363382-run-near-the-usage-limit/frame/plan.md` *Phases* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether Claude Code hands over a limit value of status `rejected` before it ends a turn the usage limit stopped, and whether such a turn ends by itself at all. | `agentory/threads/1797363382-run-near-the-usage-limit/frame/questions.md` Q1 | the owner |
| The runs on the real path of the issue's second and third *Done when* items: a held chain that starts at its reset, and one started by "Start now", each running a real stage. | `agentory/threads/1797363382-run-near-the-usage-limit/frame/questions.md` Q2 | a person, as Q2 names |
| The request's turn starts a chain resting on its request's hold without reading whether its pull request merged, as finding 1 shows for the usage hold. It is the base's code, outside this work. | `apps/desktop/src/daemon/request-hold.ts` (`startsAtTurn`), `apps/desktop/src/daemon/daemon-chain-start.ts` (`startRequest`) | the orchestrator, to file as an issue |
| Whether the root's wiring is moved out before the next item that adds a subject, since `apps/desktop/src/daemon/daemon.ts` stands at the limit and each subject costs it at least three lines. | `apps/desktop/src/daemon/daemon.ts` | the orchestrator, to file as an issue or leave to #1098's build |
| The suite is `unverified` at `11abc3e7b`: the round ran no case and no broad gate. `trail/phases/base-merge.md` says the screenshot case did not run whole on the merged scene, and that `test/daemon-panes-alive.test.ts` failed in one run of two at the first merge. | `agentory/threads/1797363382-run-near-the-usage-limit/gaps.md` *Not verified* | the orchestrator, by the broad gate and the screenshot run |

Finding 1 stays open. What comes due is its fix pass, then a round over that fix, and then the orchestrator's runs on the real path and its broad run, in the order `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives them, and the inspector's spawn after them.

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.9.0` at the repository's top | exit 0; it named `daemon-chain-run.ts` (917, 905 at the merge base), `daemon.ts` (1000, 995), `renderer/index.html` (1912, 1885) and `test/screenshots-views.ts` (866, 859) |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.9.0` at the repository's top | exit 0; six lines, the five pairs and the one export judged above |
| `python3 -I <scratch>/to_check.py <root>`, `<scratch>` being this round's scratch folder, a script that looks up each `to:` of `frame/design.md` *Rule changes* in its `file:` | sixteen lines, each `HOLDS` |
| `comm -12` over `git diff --name-only a8777687a 86bd0db64` and `git diff --name-only a8777687a origin/release/v0.9.0`, records left out | the eighteen files listed in the opening, which the round read where they are code |
| `git show origin/feat/1098-stage-and-work-item-budget:apps/desktop/src/daemon/daemon.ts` counted with `wc -l`, and `git diff a8777687a origin/feat/1098-stage-and-work-item-budget -- apps/desktop/src/daemon/daemon.ts` | 998 lines; the diff adds 10 lines and removes 6 |
| `git grep -n "merged" -- apps/desktop/src/daemon/daemon-usage-hold.ts apps/desktop/src/daemon/chain-start-refusal.ts` | no line of `daemon-usage-hold.ts`; four lines of `chain-start-refusal.ts`, each on `whyTookUnmerged` and none on a pull request's state |
