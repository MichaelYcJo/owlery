# Review round 4: 1797363382-run-near-the-usage-limit

```iadd
target: ff63f175a, fixes d9c71cb3b..dbd571337
```

This verifying round read round 3's record first, then issue #74 through `gh issue view 74` and `routing.md`. It reviewed the diff of fix pass 3 against round 3's record commit `d9c71cb3b`: `9e292f493` and `472eea79d` (the code and its cases), `71f30571a` (the opening comment of `daemon-usage-hold.ts` and the rule in `docs/architecture.md` and `docs/architecture.ko.md`), and `dbd571337` (a row of `gaps.md`). It then read the records commit `ff63f175a`, which holds round 3's close, the frame's two `to:` texts and S6's correction row. The range holds no merge of the base. It reviewed the code the fix diff calls: `chain-restart.ts#restartStopped`, `chain/says.ts#usageNotResumedSays`, `daemon-prerequisites.ts#PrerequisitesSubject.turn`, `prerequisite-hold.ts#notStartedSays` and `pull-request-find.ts#lookedFor`.

Carried from rounds 1 to 3 and not established again: the stage 1 answers for this work's code outside the fix diff, round 1's six breaks, round 3's reading of the merges of the base and of the shots of the views `held` and `machine-hold`, and where each subject of the work lives. Every verdict below on the fix diff is this round's own.

## Findings

### 1. A chain whose pull request merged while a later window still holds it stops with a sentence that says the usage limit no longer held it

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-usage-hold.ts:184`, `apps/desktop/src/daemon/daemon-usage-hold.ts:163`, `apps/desktop/test/daemon-usage-hold.test.ts:156`
evidence: read `apps/desktop/src/daemon/daemon-usage-hold.ts:177`, `apps/desktop/src/daemon/daemon-usage-hold.ts:184`, `apps/desktop/src/daemon/chain-restart.ts:51`, `apps/desktop/src/daemon/chain/says.ts:189`, `apps/desktop/src/daemon/chain/says.ts:191`, `apps/desktop/test/daemon-usage-hold.test.ts:148`; executed `git grep -n "usageNotResumedSays" -- apps/desktop/src apps/desktop/test docs`
regression: round-3#1
recurs: round-3#1
```

Why it matters: the unit is `UsageHoldSubject.turn` in `daemon-usage-hold.ts`, the function round 3's finding 1 named at `:161` of its target. `472eea79d` sends a chain whose work item's pull request merged to the start whatever the read owed, so a read that still holds the chain (`owed` is a new sentence and time, `:177`) now asks `startResting`. The start throws the merged sentence, and the catch stores it through `restartStopped` with `"usage"` (`:184`). That gives `usageNotResumedSays`, whose sentence opens "The chain did not start again once the usage limit no longer held it." Its own comment at `chain/says.ts:189` says it is the sentence of a chain that did not start "once nothing held it". In this path something still holds the chain. The case at `daemon-usage-hold.test.ts:148` shows it: a 7-day window at 95% holds the chain for a day more, and the case expects that opening sentence. So the person reads that the limit let go of the chain while the account still stands at its limit. A person who reads it may start other work under that account expecting room, and that work then rests on the hold.

The frame and the fix, side by side: S6, as the correction row of 2026-12-16 rewrites it, says the chain "stops with the sentence of a merged pull request". The fix pass reached that stop through the stop of a refused start after a released hold. The false opening comes from reusing that stop for a read that did not release the chain.

The statements of the fact: `git grep -n "usageNotResumedSays"` printed `chain-restart.ts:16`, `:44` and `:51` and `chain/says.ts:190`. None of these needs to change, since the sentence stays right for a hold that let go. The comment of `turn` at `daemon-usage-hold.ts:163` says a refused start "leaves the chain `stopped` as `chain-restart.ts#restartStopped` gives it", and the fix below rewrites it. `docs/architecture.md:174` says the read "stops it instead" and names no sentence, so it stays. A search on these words is a sample, since another wording of the same stop would not match.

```ts
// apps/desktop/src/daemon/daemon-usage-hold.ts, in turn(), the catch of the start
      } catch (error) {
        const why = error instanceof Error ? error.message : String(error);
        const chain = this.store.workItem(item.id)?.item.chain;
        // A read that still holds the chain did not release it, so the stop says the refusal alone, the merged pull request's sentence (S6), and not that the limit let it go.
        const stopped = owed === "starts" ? restartStopped(chain, "usage", why, () => this.now()) : chain ? { ...chain, state: "stopped" as const, says: why, since: this.now() } : null;
        if (stopped !== null) this.chainSet(item.id, stopped);
      }

// the comment of turn(), in place of "A start refused leaves the chain `stopped` as `chain-restart.ts#restartStopped` gives it."
//   A start refused leaves the chain `stopped` as `chain-restart.ts#restartStopped`
//   gives it where nothing holds it any more, and with the refusal's sentence
//   alone where a value still holds it.

// apps/desktop/test/daemon-usage-hold.test.ts:156, the expected values
    expect([stopped.says, stopped.resumesAt, stopped.stages, stood.started.flatMap(({ role }) => (role ? [role.role] : []))]).toEqual([MERGED_SAYS, RESETS, [], []]);
```

The fix touches no OS boundary. The case at `:156` turns red against the code at the target, since that code stores the sentence with its opening.

```iadd
verdict: fixed b207c4e7b
answer: Applied the round's paste-ready fix after reading it against S6 as the correction row of 2026-12-16 rewrites it ("the chain stops with the sentence of a merged pull request"): in `UsageHoldSubject.turn`, the catch of the start stores the chain through `chain-restart.ts#restartStopped` with `"usage"` only where the read owed `starts`, and otherwise stores it `stopped` with the refusal's sentence alone, the rest of the chain as it stands, so `resumesAt` stays. The comment of `turn()` now says both. The expected value at `apps/desktop/test/daemon-usage-hold.test.ts:156` is now `[MERGED_SAYS, RESETS, [], []]`. Before the code changed, that case failed at that line against the code at `329bd7136`: `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-usage-hold.test.ts -t "though a read finds another window"` in `apps/desktop` expected the merged sentence and received it with the opening "The chain did not start again once the usage limit no longer held it." `agentic mutate` on `daemon-usage-hold.ts` turned both mutants red, and none survived: the condition reading `true` turned this case red, and the condition reading `false` turned red "stops it with why once nothing holds it and its start is refused" and "refuses \"Start now\" and stops the chain once nothing holds it". The fix adds a branch and replaces no mechanism. The same commit adds the merged refusal to the errors of "Start now" in the comment at `apps/desktop/src/shared/protocol.ts:138`, as the round's confirmation asked. The evidence's `git grep -n "usageNotResumedSays" -- apps/desktop/src apps/desktop/test docs`, run again at `29ac0d0f0`, prints `chain-restart.ts:16`, `:44` and `:51` and `chain/says.ts:190`. Each stands, because the sentence stays right for a hold that let go. The sentence of `trail/phases/phase-2.md` lines 17 and 24 on the turn's refusal held at its phase's commit, which had no merged path, so it stays. The runs at `36338859d`, all in `apps/desktop`: the 175 files `node apps/desktop/scripts/tests-reading.mjs` printed for the changed paths, under `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs`, gave 168 passed and 7 skipped by their own gates; `pnpm run typecheck` exited 0, and `node scripts/documents-check.mjs` at the repository's top exited 0.
location: `apps/desktop/src/daemon/daemon-usage-hold.ts`, `apps/desktop/test/daemon-usage-hold.test.ts`, `apps/desktop/src/shared/protocol.ts`
```

### 2. The merged refusal that fix pass 3 put in `startResting` also stops a chain resting on the prerequisites hold, which no rule states and no case holds

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-chain-start.ts:336`, `apps/desktop/src/daemon/daemon-prerequisites.ts:216`, `apps/desktop/test/daemon-prerequisites.test.ts`, `docs/architecture.md:495`, `docs/architecture.ko.md:495`
evidence: executed `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-prerequisites.test.ts test/prerequisite-hold.test.ts` in `apps/desktop` of the round's clone, with the guard at `daemon-chain-start.ts:336` made false: 22 passed, none failed; read `apps/desktop/src/daemon/daemon-prerequisites.ts:213`, `apps/desktop/src/daemon/daemon-prerequisites.ts:216`, `apps/desktop/src/daemon/prerequisite-hold.ts:128`, `apps/desktop/src/daemon/pull-request-find.ts:38`, `apps/desktop/src/daemon/pull-request-watch.ts:61`, `docs/architecture.md:495`
regression: round-3#1
```

Why it matters: the unit is `ChainStartSubject.startResting` in `daemon-chain-start.ts`. `9e292f493` added to it the refusal of a work item whose pull request merged. The prerequisites hold's turn asks the same start (`daemon-prerequisites.ts:213`), so a chain that rests before its build, waiting on the work it is built after, now stops where its own pull request merged. Before the fix it started the build. The state can be reached. While the chain rests, the daemon looks for a pull request of the work item's pushed branch (`pull-request-find.ts#lookedFor`) and then follows it (`pull-request-watch.ts#watches`), so a pull request a person opened and merged from the branch is stored `merged`. The person then reads "The chain did not start after the work it is built after merged. The work item's pull request #<n> merged, so no step of its route is left to run." (`prerequisite-hold.ts:128`).

The guard's reach is right in what it does. It matches `chain-restart.ts#restartsFrom` and `route-change.ts:118`, which leave no step to run after a merge. What it lacks is the rule and the case. `docs/architecture.md:495` says that once the last of the prerequisites merged the daemon "starts the build with no person's act", and names no exception. The round broke the guard, and no case of `daemon-prerequisites.test.ts` or `prerequisite-hold.test.ts` failed, so nothing holds this stop. Contract rule 14 asks that a fix that changes what a person sees documents it and pins it in the same commit.

The frame and the fix, side by side: S6 and the correction row of 2026-12-16 place the merged stop at the usage hold's read and at "Start now". The fix put the guard in the start that both holds ask, so it reached a hold the frame does not name. The fix pass's `answer:` says so, and says no case stores it.

The statements of the fact: `git grep -n -F "starts the build with no person's act" -- docs` prints `docs/architecture.md:495`; the Korean edition says it at `docs/architecture.ko.md:495`, "사람이 아무것도 하지 않아도 구현을 시작합니다". The comment of `PrerequisitesSubject.turn` says a refused start stops the chain with `notStartedSays`, which stays right. The search is a sample. A fix that narrows the guard to the usage hold instead must leave `restartsFrom`'s reading to the prerequisites hold and say why, since that turn would then start the build of merged work.

```md
<!-- docs/architecture.md:495, after "and starts the build with no person's act, a local base's at the next read of the hold." -->
Where the work item's own pull request merged while its chain rested, that read stops the chain instead, since a merged pull request leaves no step of its route to run.

<!-- docs/architecture.ko.md:495, after "로컬 base는 붙잡음을 다음에 읽을 때 시작합니다." -->
체인이 쉬는 동안 작업 자신의 풀 리퀘스트가 머지되었으면, 그 읽기는 구현을 시작하는 대신 체인을 멈춥니다. 머지된 풀 리퀘스트에는 경로에서 돌 단계가 남지 않기 때문입니다.
```

The case belongs in `apps/desktop/test/daemon-prerequisites.test.ts`, beside "stops a chain whose hold passed at the daemon's start and whose start is refused". It stores the waiting work item's own pull request as `merged` in the run folder's `repositories.json` before the daemon's start at which its hold passes, as `daemon-usage-hold.test.ts#mergedMeanwhile` stores one, and expects the chain `stopped` with `notStartedSays` of the merged sentence and no build session. With the guard made false, as the round's break made it, the case turns red. The fix touches no OS boundary.

```iadd
verdict: fixed 36338859d
answer: The guard stays as fix pass 3 built it, and this pass adds the rule and the case. `docs/architecture.md:495` gains, after "a local base's at the next read of the hold.", the sentence "Where the work item's own pull request merged while its chain rested, that read stops the chain instead, since a merged pull request leaves no step of its route to run." `docs/architecture.ko.md:495` gains its Korean twin after "로컬 base는 붙잡음을 다음에 읽을 때 시작합니다.". The twin is written in the pass's own words, because that paragraph calls a pull request "PR" and the round's text said "풀 리퀘스트". `apps/desktop/test/daemon-prerequisites.test.ts` gains the case "stops a chain whose hold passed at the daemon's start and whose own pull request merged while it rested", beside "stops a chain whose hold passed at the daemon's start and whose start is refused". While no daemon runs, a commit frees the second work item from the first, and the run folder's `repositories.json` stores the second's own pull request #2 as `merged`. The case expects the chain `stopped` with `notStartedSays` of the merged sentence, its stages `["frame"]`, and one crafter's session in all, the first's. It was shown red with only the guard made false: `agentic mutate` on `apps/desktop/src/daemon/daemon-chain-start.ts`, replacing `if (merged?.state === "merged") throw` with `if (false && merged?.state === "merged") throw`, failed the case at its wait for `stopped`, after the chain ran its build to the inspection's end. `changelog.md` now says that a build waiting for the work it is built after stops the same way. The evidence's `git grep -n -F "starts the build with no person's act" -- docs`, run again at `29ac0d0f0`, prints `docs/architecture.md:495`, which now holds the stop. The runs are those finding 1's close names, at `36338859d`.
location: `apps/desktop/test/daemon-prerequisites.test.ts`, `docs/architecture.md`, `docs/architecture.ko.md`, `agentory/threads/1797363382-run-near-the-usage-limit/changelog.md`
```

## Confirmations

```iadd
confirms: round-3#1
```
What holds: a chain that rests on the usage hold and whose pull request merged no longer starts. At the read where nothing holds it, the turn asks `startResting` (`apps/desktop/src/daemon/daemon-usage-hold.ts:182`), which throws the merged sentence before `beginChain` (`apps/desktop/src/daemon/daemon-chain-start.ts:336`), and the turn stores it `stopped`. A press of "Start now" asks the same start, takes the work item out of `pastHold` again and answers `error` with the sentence, writing nothing (`daemon-usage-hold.ts:211` to `:218`). The case "refuses \"Start now\" and stops the chain once nothing holds it" holds both, and the fix pass's `agentic red` and `agentic mutate` claims, read in the fix pass's run output, show each red. The rule stands in `docs/architecture.md:174` and `docs/architecture.ko.md:174`, and in the frame's two `to:` texts. The fix adds a guard and replaces no mechanism. The defect is no race, since the turn reads the pull request and starts the chain in one step of the queue of changes, and the watch reads no pull request of a running chain. Round 3's finding carries no `recurs:` line, so no list of paths was owed. Read, with the class read from the two callers of `startResting` (`git grep -n "startResting" -- apps/desktop/src`). Findings 1 and 2 stand in units this fix made, and name it.

What matched: the change still does what issue #74 asks. A held chain starts by itself after the reset and on the person's word where its pull request is open or absent, since the condition `472eea79d` added at `apps/desktop/src/daemon/daemon-usage-hold.ts:177` and the guard at `daemon-chain-start.ts:336` read `undefined` for a work item that stores no pull request and take the paths they took before. A run that a merged pull request leaves with nothing to do is stopped, with the person told why. Read.

What matched: what worked before still works. Outside a merged pull request, the fix diff changes no path, as the line above reads. Executed: the case "starts each such chain where nothing holds it any more" four times slowed alone, and `daemon-usage-hold.test.ts` three times slowed whole, in the round's clone at the target; all passed.

What matched: the seams the fix diff touches are the hold's turn, the press and the prerequisites hold's turn, each into `startResting`. The fix pass's claim of a break of each catch, each turned red, was read in its run output and was not run again: each replaced text is the seam, and the case files run the real daemon on both sides. The guard's own reach into the prerequisites hold holds no case, which finding 2 names.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` grew by 12 lines on `UsageHeld` and the end of the run "Start now" began, both acts of the chain's run, and the fix range does not touch it.

One subject: `apps/desktop/src/daemon/daemon.ts` grew by 5 lines of the root's wiring of the hold's turn, its one subject of building each subject, and stands at 1,000 lines, its limit; the fix range does not touch it.

One subject: `apps/desktop/src/renderer/index.html` grew by the hold's place, its style and its dialog, and stays the window's page of markup and style that `EXCEPTIONS` of `scripts/file-sizes.mjs` names; the fix range does not touch it.

One subject: `apps/desktop/test/screenshots-views.ts` grew by 7 lines that scroll sidebar rows into sight and the list to its top, steps of the views it already draws; the fix range does not touch it.

The lines `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.9.0` printed, each judged. They are the six lines of round 3. The two cases the fix pass added to `daemon-usage-hold.test.ts` print none:

- `paired bodies apps/desktop/test/machine.test.ts:271` and `:291`: the case at 291 stands. It pins `usageHold` kept in `limits.json` under its own key and read back, and the case at 271 pins `heavyCommands`, each a member of the generic store's list of caps.
- `paired titles apps/desktop/test/machine.test.ts:271` and `:281`: both cases stood before this work, which changed only their expected objects.
- `paired titles apps/desktop/test/accounts.test.ts:189` and `apps/desktop/test/machine.test.ts:312`: two stores, the accounts and the caps; this work changed only the expected object of 312.
- `paired titles apps/desktop/test/line-comments.test.ts:170` and `apps/desktop/test/machine.test.ts:312`: two stores, the comments and the caps.
- `paired titles apps/desktop/test/machine.test.ts:312` and `:357`: the caps' store and the measures' store, a pair that stood before this work.
- `unreached export apps/desktop/test/screenshots.ts:12 VIEWS`: it stands, since `screenshots.ts` reads `VIEWS` itself to name each shot.

The two new cases of `daemon-usage-hold.test.ts` were read against their group, the cases of the turn and of "Start now": each holds the merged refusal, which no earlier case of the file holds. The comment of `protocol.ts:138` lists the refusals of a press of "Start now" as a chain that does not rest on the hold and a start "refused as any start is (`whyNoChain`)", and does not name the merged refusal. A client shows every `error` the same way, so no reader acts on it wrongly, and the round opens no finding for it.

## Nits

| What differs | Location |
|---|---|
| The row on the slowed case gives its answer to "the broad gate and `check` on the hosted runner". For a pull request into a release branch, `check` runs no suite (`docs/testing.md` line 202), so of the two, only the broad gate runs the case before the release's pull request into `main`. | `agentory/threads/1797363382-run-near-the-usage-limit/gaps.md` *Not verified* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether Claude Code hands over a limit value of status `rejected` before it ends a turn the usage limit stopped. | `agentory/threads/1797363382-run-near-the-usage-limit/frame/questions.md` Q1 | the owner |
| The runs on the real path of the issue's second and third *Done when* items. | `agentory/threads/1797363382-run-near-the-usage-limit/frame/questions.md` Q2 | a person, as Q2 names |
| The slowed failure fix pass 3 recorded is not fix pass 3's: the case stores no pull request, so both changed conditions take the paths they took before. The case and the turn it drives are this work's, from phase 2 (`0f7152ae4`). The round ran the case seven times slowed and it passed each time. The fix pass's failing output shows the second work item at the end of its route and cuts off the head of the value it read, where the first work item stood, so the first chain's state at the timeout was not read. Whether the case fails again, and why, is not judged. | `apps/desktop/test/daemon-usage-hold.test.ts:204` | the orchestrator, by the broad gate; a failure there is this work's |
| The request's turn starts a chain resting on its request's hold without reading whether its pull request merged. It is the base's code, outside this work, carried from round 3. | `apps/desktop/src/daemon/request-hold.ts` (`startsAtTurn`), `apps/desktop/src/daemon/daemon-chain-start.ts` (`startRequest`) | the orchestrator, to file as an issue |
| Whether the root's wiring is moved out before the next item that adds a subject, since `apps/desktop/src/daemon/daemon.ts` stands at its limit; carried from round 3. | `apps/desktop/src/daemon/daemon.ts` | the orchestrator, to file as an issue or leave to #1098's build |
| The suite is `unverified` at `ff63f175a`: the round ran its probes and no broad gate. | `agentory/threads/1797363382-run-near-the-usage-limit/gaps.md` *Not verified* | the orchestrator, by the broad gate |

Findings 1 and 2 stay open. What comes due is their fix pass, then a round over that fix. After that come the orchestrator's runs on the real path and its broad run, in the order `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives them, and then the inspector's spawn.

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.9.0` at the repository's top | exit 0; it named `daemon-chain-run.ts` (917, 905 at the merge base), `daemon.ts` (1000, 995), `renderer/index.html` (1912, 1885) and `test/screenshots-views.ts` (866, 859) |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.9.0` at the repository's top | exit 0; the six lines judged above |
| `OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-usage-hold.test.ts -t "starts each such chain"` in `apps/desktop` of `<clone>`, the round's clone at `ff63f175a`, four times | each exit 0; the case passed in 6.9 s to 7.8 s |
| `OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-usage-hold.test.ts` in `apps/desktop` of `<clone>`, three times | each exit 0; 12 passed, in 50.9 s to 54.7 s |
| The guard at `apps/desktop/src/daemon/daemon-chain-start.ts:336` made false through an edit in `<clone>`, then `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-prerequisites.test.ts test/prerequisite-hold.test.ts` in `apps/desktop`, and the edit restored | exit 0; 22 passed, none failed |
| `git grep -n "usageNotResumedSays" -- apps/desktop/src apps/desktop/test docs` | `chain-restart.ts:16`, `:44`, `:51` and `chain/says.ts:190` |
