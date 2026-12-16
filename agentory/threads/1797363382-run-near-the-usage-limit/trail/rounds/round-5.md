# Review round 5: 1797363382-run-near-the-usage-limit

```iadd
target: 22a3c9c71, fixes 329bd7136..29ac0d0f0
```

This verifying round read round 4's record first, then issue #74 through `gh issue view 74` and `routing.md`. It reviewed the diff of fix pass 4 against round 4's record commit `329bd7136`: `b207c4e7b` (the catch of `UsageHoldSubject.turn`, its comment, the expected value of one case, and the comment of `startPastHold` in `protocol.ts`), `36338859d` (the sentence in `docs/architecture.md` and `docs/architecture.ko.md`, a case of `daemon-prerequisites.test.ts`, and `changelog.md`), and `29ac0d0f0` (a row of `gaps.md`). It then read the records commit `22a3c9c71`, which holds round 4's close, two `change` operations of `## Rule changes` and a correction row. The range holds no merge of the base. It reviewed the code the fix diff calls: `daemon-chain-start.ts#ChainStartSubject.startResting`, `daemon-work-items.ts#WorkItemsSubject.whyNoRun`, `work-item-start.ts#whyNothingStarts`, `chain-restart.ts#restartStopped` and `chain/says.ts#usageNotResumedSays`.

Carried from rounds 1 to 4 and not established again: the stage 1 answers for this work's code outside the fix diff, round 1's six breaks, round 3's reading of the merges of the base and of the shots of the views `held` and `machine-hold`, and where each subject of the work lives. Every verdict below on the fix diff is this round's own.

## Findings

### 1. A chain whose pull request merged and whose folder is gone, while a later window still holds it, stops with a raw clause as its sentence

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-usage-hold.ts:189`, `apps/desktop/src/daemon/daemon-usage-hold.ts:188`, `apps/desktop/src/daemon/chain/says.ts:190`, `apps/desktop/test/daemon-usage-hold.test.ts`
evidence: executed `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_round5.test.ts` in `apps/desktop` of the round's clone at `22a3c9c71`; read `apps/desktop/src/daemon/daemon-chain-start.ts:331`, `apps/desktop/src/daemon/work-item-start.ts:42`, `apps/desktop/src/daemon/work-item-start.ts:45`, `apps/desktop/src/daemon/chain-restart.ts:51`, `apps/desktop/src/daemon/chain/says.ts:191`; executed `git grep -n -E "says: (why|error|message|reason)[,} ]" -- apps/desktop/src`
regression: round-4#1
recurs: round-4#1
```

Why it matters: the unit is `UsageHoldSubject.turn` in `daemon-usage-hold.ts`, the function round 4's finding 1 and round 3's finding 1 named. This is the third finding in it. For a read that still holds the chain, `b207c4e7b` stores the chain `stopped` with `says: why`, the refusal exactly as `startResting` threw it (`:189`). Before the fix, the same catch went through `chain-restart.ts#restartStopped`, whose sentence function, `chain/says.ts#usageNotResumedSays`, capitalizes the refusal and ends it with one full stop (`says.ts:191`). The merged refusal is already a sentence, so the case at `daemon-usage-hold.test.ts:156` passes. But `startResting` reads `whyNoRun` before the merged guard (`daemon-chain-start.ts:331`), and each refusal of `work-item-start.ts#whyNothingStarts` is a lowercase clause with no full stop (`:42` to `:45`). The branch is reached only where the pull request merged, and a person who merged a work item's pull request often removes its worktree. The round's probe did that. It held a chain on the usage hold, stored its pull request merged, removed its worktree and refreshed the values with a weekly window that still held it. The chain was stored `stopped` with the sentence "the folder of work item 1 is gone: `<tmp>`/worktrees/project/held-work", where `<tmp>` is the probe's temporary folder. A search on `says:` followed by `why`, `error`, `message` or `reason` finds no other place that stores a refusal as a chain's sentence unchanged (`## Probes`). The search is a sample, since another name of the variable escapes it. The inline comment at `:188` also says the stop says "the merged pull request's sentence (S6)", and in this path it does not.

The frame and the fix, side by side: S6, as the correction row of 2026-12-16 rewrites it, says the chain "stops with the sentence of a merged pull request". Round 4's fix took out `restartStopped` for this branch to drop its opening clause. That replaced the way the stop's sentence is made, and the close's `answer:` says the fix "adds a branch and replaces no mechanism". It did not list what the replaced call handled, which was the opening and the sentence form of any refusal, so the form was lost with the opening. The close also did not list the paths into the catch, which round 4's `recurs:` line owed: the refusals of `whyNothingStarts` (no work item, archived, being deleted, folder gone) and the merged refusal.

The statements of the fact: the comment at `:188` and the docblock of `turn` at `:165` ("with the refusal's sentence alone"). The docblock stays right once the refusal is made a sentence. The search is a sample, since the same fact may be stated in other words. The chain's sentence keeps the absolute path the refusal names, as `usageNotResumedSays` keeps it, and this fix does not change that.

```ts
// apps/desktop/src/daemon/chain/says.ts, after usageNotResumedSays
/** The sentence of a chain that rested on its account's usage limit and stopped at a read that still held it, where its start was refused (`daemon-usage-hold.ts#UsageHoldSubject`): what refused the start, as a sentence of its own. */
export function usageStoppedSays(why: string): string {
  return `${why.replace(/^[a-z]/u, (letter) => letter.toUpperCase()).replace(/\.*$/u, "")}.`;
}

// apps/desktop/src/daemon/daemon-usage-hold.ts, in turn(), the catch of the start (import usageStoppedSays from "./chain/says")
        // A read that still holds the chain did not release it, so the stop says the refusal alone as a sentence of its own, the merged pull request's where the work item's folder stands (S6), and not that the limit let it go.
        const stopped = owed === "starts" ? restartStopped(chain, "usage", why, () => this.now()) : chain ? { ...chain, state: "stopped" as const, says: usageStoppedSays(why), since: this.now() } : null;
```

The case belongs in `apps/desktop/test/daemon-usage-hold.test.ts`, beside "stops the chain where its pull request merged while it rested, though a read finds another window that holds it past the first". It does what that case does, and removes the work item's worktree with `rmSync(worktree, { recursive: true, force: true })` after `mergedMeanwhile` and before the refresh. It expects `stopped.says` to be `` `The folder of work item ${String(id)} is gone: ${worktree}.` ``. Against the code at the target it fails, receiving the clause the probe printed. The fix touches no OS boundary: the removal is the case's own, of a folder under the system's temporary folder that the case's world made.

```iadd
verdict: deferred #1347
answer: The third finding of the chain in `UsageHoldSubject.turn` (round-3#1, round-4#1, round-5#1). By CLAUDE.md *Review*, from a chain's third finding the fix passes take the open `must` findings alone, so this `should` is filed as #1347 with the round's fix and case, and the work merges with it open.
location: `apps/desktop/src/daemon/daemon-usage-hold.ts`
```

## Confirmations

```iadd
confirms: round-4#1
```
What holds: a chain whose pull request merged while a later window still holds it no longer stops with "The chain did not start again once the usage limit no longer held it." In the catch of `turn`, a read that owed `starts` still goes through `restartStopped` with `"usage"`, and any other read stores the refusal without that opening (`apps/desktop/src/daemon/daemon-usage-hold.ts:189`). The case at `apps/desktop/test/daemon-usage-hold.test.ts:156` expects `MERGED_SAYS` and `RESETS`. The fix pass's `agentic red` and `agentic mutate` claims were read in its close and were not run again: each replaced text is the condition `owed === "starts"`, and the case file runs the real daemon on both sides. Finding 1 stands in the branch this fix made, and names it.

```iadd
confirms: round-4#2
```
What holds: the stop of a chain that rests on the prerequisites hold and whose own pull request merged now stands in the rule and in a case. `docs/architecture.md` and `docs/architecture.ko.md` add, at the paragraph of *Code runs the order, the orchestrator judges* on a build that waits, the sentence that the read stops the chain instead. The two `change` operations of `frame/design.md` `## Rule changes` match both: each `from:` stands once in the base's edition, and each `to:` stands in the target's. The case "stops a chain whose hold passed at the daemon's start and whose own pull request merged while it rested" in `apps/desktop/test/daemon-prerequisites.test.ts` expects the chain `stopped` with `notStartedSays` of the merged sentence, its stages `["frame"]`, and one crafter's session. The fix pass's claim that it turned red with the guard at `apps/desktop/src/daemon/daemon-chain-start.ts:336` made false was read and not run again, since the replaced text is the guard that round 4's break replaced. Read.

What matched: the change still does what issue #74 asks. Fix pass 4 changes only the sentence a chain whose pull request merged is stopped with, and a held chain whose pull request is open or absent takes the paths it took before. Read at `apps/desktop/src/daemon/daemon-usage-hold.ts:179` and `:189`.

What matched: what worked before still works. Outside a merged pull request the catch's new branch is not reached, since the condition at `daemon-usage-hold.ts:179` writes the chain again and continues before the start. The prerequisites hold's code is not changed by the range. Read.

What matched: the seams the fix diff touches are the catch of the hold's turn into the store, and the prerequisites hold's turn into `startResting`, which the range changes only by a case. The fix pass's break of each was read as a claim, as the confirmations above say. Finding 1 names the path through the catch that no case holds.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` grew by 12 lines on `UsageHeld` and the end of the run "Start now" began, both acts of the chain's run, and the fix range does not touch it.

One subject: `apps/desktop/src/daemon/daemon.ts` grew by 5 lines of the root's wiring of the hold's turn, its one subject of building each subject, and stands at 1,000 lines, its limit; the fix range does not touch it.

One subject: `apps/desktop/src/renderer/index.html` grew by the hold's place, its style and its dialog, and stays the window's page of markup and style that `EXCEPTIONS` of `scripts/file-sizes.mjs` names; the fix range does not touch it.

One subject: `apps/desktop/test/screenshots-views.ts` grew by 7 lines that scroll sidebar rows into sight and the list to its top, steps of the views it already draws; the fix range does not touch it.

The lines `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.9.0` printed, each judged. They are the six lines of rounds 3 and 4, and the case the fix pass added to `daemon-prerequisites.test.ts` prints none:

- `paired bodies apps/desktop/test/machine.test.ts:271` and `:291`: the case at 291 stands. It pins `usageHold` kept in `limits.json` under its own key and read back, and the case at 271 pins `heavyCommands`, each a member of the generic store's list of caps.
- `paired titles apps/desktop/test/machine.test.ts:271` and `:281`: both cases stood before this work, which changed only their expected objects.
- `paired titles apps/desktop/test/accounts.test.ts:189` and `apps/desktop/test/machine.test.ts:312`: two stores, the accounts and the caps; this work changed only the expected object of 312.
- `paired titles apps/desktop/test/line-comments.test.ts:170` and `apps/desktop/test/machine.test.ts:312`: two stores, the comments and the caps.
- `paired titles apps/desktop/test/machine.test.ts:312` and `:357`: the caps' store and the measures' store, a pair that stood before this work.
- `unreached export apps/desktop/test/screenshots.ts:12 VIEWS`: it stands, since `screenshots.ts` reads `VIEWS` itself to name each shot.

The new case of `daemon-prerequisites.test.ts` was read against its group, the cases of a chain whose hold passed at the daemon's start: its neighbour holds a start refused by the records (`whyNoChain`), and it holds the merged guard, which no other case of the file holds.

## Nits

| What differs | Location |
|---|---|
| *Scope* item 5 says the hold's turn "stores a refused start as `apps/desktop/src/daemon/chain-restart.ts` (`restartStopped`) stores one". Since fix pass 4, a start refused at a read that still holds the chain is stored with the refusal's sentence alone, as S6 states, and not through `restartStopped`. | `agentory/threads/1797363382-run-near-the-usage-limit/frame/design.md` *Scope* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether Claude Code hands over a limit value of status `rejected` before it ends a turn the usage limit stopped. | `agentory/threads/1797363382-run-near-the-usage-limit/frame/questions.md` Q1 | the owner |
| The runs on the real path of the issue's second and third *Done when* items. | `agentory/threads/1797363382-run-near-the-usage-limit/frame/questions.md` Q2 | a person, as Q2 names |
| Whether the case that opens "starts each such chain where nothing holds it any more" fails again slowed, and why; carried from round 4. The round did not run it. | `apps/desktop/test/daemon-usage-hold.test.ts` | the orchestrator, by the broad gate; a failure there is this work's |
| The request's turn starts a chain resting on its request's hold without reading whether its pull request merged. It is the base's code, outside this work, carried from round 3. | `apps/desktop/src/daemon/request-hold.ts` (`startsAtTurn`), `apps/desktop/src/daemon/daemon-chain-start.ts` (`startRequest`) | the orchestrator, to file as an issue |
| Whether the root's wiring is moved out before the next item that adds a subject, since `apps/desktop/src/daemon/daemon.ts` stands at its limit; carried from round 3. | `apps/desktop/src/daemon/daemon.ts` | the orchestrator, to file as an issue or leave to #1098's build |
| The suite is `unverified` at `22a3c9c71`: the round ran its probe and no broad gate. | `agentory/threads/1797363382-run-near-the-usage-limit/gaps.md` *Not verified* | the orchestrator, by the broad gate |

Finding 1 stays open. It is the third finding of the chain in `UsageHoldSubject.turn` (round 3's finding 1, round 4's finding 1, this one), and it is a `should`. By the rule of `CLAUDE.md` *Review* on a chain's third finding, the orchestrator files it as an issue and closes it `deferred #<issue>`, or fixes it where it judges otherwise. Then come the orchestrator's runs on the real path and its broad run, in the order `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives them, and then the inspector's spawn.

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.9.0` at the repository's top | exit 0; it named `daemon-chain-run.ts` (917, 905 at the merge base), `daemon.ts` (1000, 995), `renderer/index.html` (1912, 1885) and `test/screenshots-views.ts` (866, 859) |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.9.0` at the repository's top | exit 0; the six lines judged above |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_round5.test.ts` in `apps/desktop` of `<clone>`, the round's clone at `22a3c9c71`. The probe holds one chain on the usage hold, stores its pull request #7 merged while no daemon runs, removes its worktree, and refreshes the values with a 5-hour and a weekly window at 95% | the case failed at its own placeholder assertion, as written; the chain was stored `stopped` with the sentence "the folder of work item 1 is gone: `<tmp>`/worktrees/project/held-work", `<tmp>` being the system's temporary folder of the probe's world |
| `git grep -n -E "says: (why\|error\|message\|reason)[,} ]" -- apps/desktop/src` at `22a3c9c71` | three lines: `daemon-usage-hold.ts:189`, the branch of finding 1; `chain-turn.ts:140`, a turn's `stops` value, which `daemon-chain-run.ts:336` throws as a `ChainStop` and `daemon-chain-run.ts:431` stores through `chainStoppedSays`; and `inspection-records.ts:131`, which is no chain's sentence. Only `:189` stores a refusal as a chain's sentence unchanged |
