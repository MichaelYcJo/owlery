# Review round 1: 1797573806-a-check-of-one-address-keeps-the-earlier-event

```iadd
target: 3739da6ef against origin/release/v0.10.3
```

Stage 1 read issue #1475, the diff of `origin/release/v0.10.3...3739da6ef` and the code it calls: `check-output.ts#readCheckOutput`, `KeptOutputs`, `daemon-pull-request.ts#settleFailures`, `readOutputs` and `readOutput`, `daemon-line-comments.ts#handPullRequestComments`, `check-failures.ts#checksPicked`, `pull-request-watch.ts#mergeTurn`, and the window's `notifications.ts` and `facts.ts#checkRowOutput`. Stage 2 read the frame, `gaps.md`, `changelog.md` and `trail/phases/phase-1.md` after that. This is the first round, so no earlier round's coordinates were carried. The round carried three facts from the frame without running them again: `frame/design.md` G1 (what `gh` prints as a status context's `startedAt`), G2 (checks whose address stays the same stand on GitHub) and G3 (which run a read of a failure's text reads).

## Findings

### 1. The pass's prompt tells the crafter a handed check no longer reads failed at its head when a later run of it failed there

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/chain/comments-prompt.ts:52`, `apps/desktop/test/chain-prompts.test.ts:423`, `agentory/threads/1797573806-a-check-of-one-address-keeps-the-earlier-event/changelog.md:8`
evidence: executed `git grep -n -F "no longer reads failed"` at 3739da6ef; read `apps/desktop/src/daemon/check-output.ts:259-262`, `apps/desktop/src/daemon/check-failures.ts:69-80`, `apps/desktop/src/daemon/chain/comments-prompt.ts:46-54`
```

Why it matters: after this change, `check-output.ts#handedFailure` (`check-output.ts:260-262`) answers `gone` whenever the event the batch marked is no longer stored. The case this work adds is the main way that happens: a later run of the check at the same address failed, and `check-failures.ts#failuresAfter` (`check-failures.ts:78`) replaced the handed event with a new failed one. For `gone`, `failureSays` (`comments-prompt.ts:52`) gives the crafter "The check no longer reads failed at that head, as after it passed or ran again". In that case the sentence is false, because the check does read failed at that head: its later run failed. The crafter acts on this prompt. Told the check no longer fails, it can close the finding `rejected` with nothing fixed, although the check still fails.

Before this change, the same-address case reached the crafter as the later run's text, which at least showed it the current failure. #1441's other-address rerun already reached the same sentence, so the defect covers both kinds of rerun. `frame/design.md` S6 asks for this wording ("says that the check no longer reads failed at that head, as after it ran again"). This finding stands whatever S6 says, so the fix needs a correction row on S6 as well. `HandedFailure`'s docstring (`check-output.ts:256`) already names the right cases, including "ran again and failed again", so the type is right and only the prompt's sentence is wrong.

The search printed four places. The fix below covers the code at `comments-prompt.ts:52`, the case that pins it at `chain-prompts.test.ts:423`, and `changelog.md:8`, which repeats the claim. The other two places are records no later step acts on: `frame/design.md:68` (S6), which the orchestrator corrects with a correction row, and the phase record's account at `trail/phases/phase-1.md:62`. A search on the sentence's words is a sample (contract rules 12 and 19), since it misses a statement in other words. `docs/architecture.md` says "Where that event no longer stands, as after the check passed or ran again, the prompt says so". That sentence speaks of the event and not of the check, so it stays true.

```ts
// apps/desktop/src/daemon/chain/comments-prompt.ts:52
  if (failure === "gone") return `The failed run the batch handed no longer stands at that head: the check passed since, or ran again, and a later run may have failed again, so Owlery holds no text of the run handed: ${readAt}.`;

// apps/desktop/test/chain-prompts.test.ts:423, the line of the expected `gone` sentence
      `The failed run the batch handed no longer stands at that head: the check passed since, or ran again, and a later run may have failed again, so Owlery holds no text of the run handed: read it at the check's address, ${LINK}.`,
```

```markdown
<!-- agentory/threads/1797573806-a-check-of-one-address-keeps-the-earlier-event/changelog.md:8, its third sentence -->
Where a later run has replaced it, the pass's prompt says the run the batch handed no longer stands at that head and that a later run may have failed again, and the later run's text goes to the batch that hands the later run.
```

```iadd
verdict: fixed f706ee761
answer: `failureSays` of `apps/desktop/src/daemon/chain/comments-prompt.ts` now gives, for `gone`, "The failed run the batch handed no longer stands at that head: the check passed since, or ran again, and a later run may have failed again, so Owlery holds no text of the run handed: <read at>.", the round's sentence word for word. The case of `apps/desktop/test/chain-prompts.test.ts` (#72 W3, #1475 S6) expects it; shown red at the old sentence by editing the expected line first and running `node scripts/test-in-electron.mjs test/chain-prompts.test.ts` in `apps/desktop` before the source change: 1 failed, 39 passed, the failing line the expected `gone` sentence against the received old one. `changelog.md` line 8 states the new sentence. The class is the one `gone` sentence, which `HandedFailure` gives for every way the event no longer stands (passed, ran again, ran again and failed again at either address, head moved), and the new sentence is true of each. After the fix commit, `git grep -n -i -F "no longer reads failed"` prints these places, none left in code or tests: `frame/plan.md:63` (the orchestrator's correction row of S6, which quotes the old sentence as what it corrects, stands), `trail/phases/phase-1.md:62` (the phase record states what the phase found at its commit, where the prompt said "The check no longer reads failed at that head"; HEAD holds the new sentence, and that sentence stays as it reads), and `trail/rounds/round-1.md` (the finding itself). `frame/design.md` S6 already reads as corrected. `docs/architecture.md` and its Korean file speak of the event, not the check, so they stand; a `git grep -n -i "no longer reads\|reads failed at that head"` over `docs` and `apps` found no other statement. That search is a sample on words; the part it did not reach is a statement in other words, which the proofer's next read covers.
```

## Confirmations

What matched: the change does what the issue asks (read). Its second *Done when* item holds as a case. A status posted failed again at the same head and address, with another `startedAt`, is a new event at the unit level (`apps/desktop/test/check-failures.test.ts`, the #1475 S1, S2, S3 case) and through the daemon with the stand-in for `gh` (`apps/desktop/test/daemon-pull-request.test.ts`, the #1475 S1 case). In the code, `pull-request-checks.ts#checkOf` gives both a `CheckRun` and a `StatusContext` its `startedAt` (`pull-request-checks.ts:42-46`), and `check-failures.ts#sameEvent` (`check-failures.ts:23-25`) now requires the start to match where both sides hold one. The first *Done when* item rests on `frame/design.md` G1, a carried read (see `## Not judged`).

What matched: what worked before still works (read). A rerun at another address, as GitHub's Actions gives, still makes a new event, because `link` stays in `sameEvent`. An event an earlier build stored, which holds no start, matches any start, keeps its `since`, output and hand, and takes the listing's start (`check-failures.ts:76-79`). At `d0c815568`, the store's reader `github.ts#isCheck` and `check-failures.ts#isFailedCheck` accept an unknown key, and `pullRequestOf` and `failedCheckOf` drop it, so an earlier build reads this build's store. The window tells and notifies events by `since` (`renderer/view/notifications.ts:92`, `facts.ts:267`), and a new event takes the read's time. `pull-request-watch.ts#mergeTurn` now sees a rerun at the same address as a change of the checks, as it already did for a rerun at a new address. When a later run replaces an event while that event's output read is in progress, `withOutput` returns null and `readOutput` keeps no text (`daemon-pull-request.ts:833-834`).

What matched: the tests protect the change (executed). Three breaks of the seams the diff touches each failed a case, as `## Probes` records: the batch's number passed on by the chain's call of `handedFailure` (`daemon-chain-run.ts:410`), the batch the prompt asks with (`comments-prompt.ts:133`), and a status context's start in `checkOf` (`pull-request-checks.ts:46`). The build's mutation runs in `trail/phases/phase-1.md` cover the units the diff adds and the second seam into `daemon-pull-request.ts#PullRequestSubject.handedFailure`. The round read those runs as claims, and the commands and units they name match the diff.

One subject: `apps/desktop/test/daemon-pull-request.test.ts` holds the cases of the daemon's watch of a work item's pull request (`src/daemon/daemon-pull-request.ts`), and both of its groups, the watch and the watch's rewrite of a found pull request's body, are that watch; the two cases this work adds are the watch's judgment of failed-check events.

The one line `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.3` printed is `paired`, for `apps/desktop/test/check-failures.test.ts:205` against `apps/desktop/test/comment-events.test.ts:103`. Both cases stand. They share a title but test two functions: the first tests `check-failures.ts#checksHandedIn` on failed-check events, and this work adds the same-address, other-start assertions to it; the second tests `comment-events.ts#handedIn` on comment events. A break of either function fails only its own case.

The frame's handovers and fixed decisions hold at the target, read word for word: H1, H2, and the `chosen` rows of *Alternatives considered*. Each operation of `## Rule changes` has its `to` written once in its section, in `docs/design.md`, `docs/design.ko.md`, `docs/architecture.md` and `docs/architecture.ko.md`. The case `## Removes` names is gone, and the case of S6 replaces it in `apps/desktop/test/check-output.test.ts`. The `## Not verified` row of `gaps.md` names the orchestrator for the run on the real path that the plan's *Verified by* cell gives it. The suite is labelled honestly. The phase record names the narrow runs it took and leaves the broad run to the orchestrator. No round is open apart from finding 1. After its fix, the orchestrator's runs on the real path and its broad run come due, then the inspector.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether `gh` prints a status context's `startedAt` as the time of its newest post. The round carried `frame/design.md` G1 and did not run it again: the four pull requests of this repository it read (#1515, #1514, #1513, #1472) carry no `StatusContext` entry. | `apps/desktop/src/daemon/pull-request-checks.ts:46`, `frame/design.md` G1 | The orchestrator, in its run on the real path that `frame/plan.md` *Phases* row 1 and the `gaps.md` `## Not verified` row name |
| The whole suite, the repository-wide lint and the typecheck at the target, which no agent runs (contract rule 2). | the branch at 3739da6ef | The orchestrator, in its broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.3`, from `<root>` | Exit 0. It named one file: `apps/desktop/test/daemon-pull-request.test.ts: 920 lines, past the guide of 800, and 860 at the merge base with origin/release/v0.10.3.` |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.3`, from `<root>` | Exit 0. It printed one `paired` line, for `check-failures.test.ts:205` against `comment-events.test.ts:103`. |
| `gh pr view <N> --json statusCheckRollup` for each of the pull requests 1515, 1514, 1513 and 1472 as `<N>`, keeping the `StatusContext` entries | Each printed an empty list. |
| Break of `daemon-chain-run.ts:410`: `handedFailure(held.item.id, check, batch)` made `batch + 1` through the `Edit` tool, then `node scripts/test-in-electron.mjs test/daemon-line-comments.test.ts test/chain-prompts.test.ts` in `<root>/apps/desktop`, then restored | Exit 1, with 1 failed and 56 passed. The failed case was `daemon-line-comments.test.ts` "starts the daemon's chain on a batch of a failed check ... (#72 W1, W3)". |
| Break of `comments-prompt.ts:133`: `given.failureOf(check, given.batch)` made `given.batch + 1`, the same command, then restored | Exit 1, with 2 failed and 55 passed: the `chain-prompts.test.ts` case "(#72 W3, #1475 S6)" and the same `daemon-line-comments.test.ts` case. |
| Break of `pull-request-checks.ts:46`: `...startOf(entry)` taken out of the `StatusContext` branch of `checkOf`, then `node scripts/test-in-electron.mjs test/pull-request-checks.test.ts test/daemon-pull-request.test.ts` in `<root>/apps/desktop`, then restored | Exit 1, with 2 failed and 61 passed: the `pull-request-checks.test.ts` case "(#1475 S2)" and the `daemon-pull-request.test.ts` case "makes a commit status posted failed again ... (#1475 S1)". `git status --porcelain` printed nothing after the restores. |
