# Review round 1: 1797542324-a-check-failed-again-keeps-the-earlier-run

```iadd
target: bd6a0d33b against origin/release/v0.10.2
```

The round read issue #1441 through the GitHub API, since `gh issue view 1441 --comments` printed nothing and exited 0 here. It then read `routing.md`, the diff `origin/release/v0.10.2...bd6a0d33b` and the code that diff calls: `pull-request-checks.ts#newestRuns` and `#readCheckEvents`, `check-output.ts#readCheckOutput` and `KeptOutputs`, the read of an output in `daemon-pull-request.ts`, the hand's path through `comment-batch.ts`, `daemon-line-comments.ts` and `daemon-chain-run.ts`, and the window's `facts.ts` and `check-output.ts`. It reached its stage 1 answers before it opened the frame, `gaps.md`, `changelog.md` and the phase record. It worked in the work item's worktree, which the spawn prompt named. It wrote one probe file, ran it once at HEAD and once with `check-failures.ts` put back from the base by the scratch-index round trip of contract rule 22, and then deleted it. It made two breaks through the `Edit` tool. Their run waited behind another worktree's whole suite for the machine's slots, and the round then found both breaks among the phase record's mutation claims, so it stopped the run before any case ran and restored both lines. `git status --porcelain` printed nothing after the restore and the deletion. This is the first round, so no fact is carried from an earlier one. The round carried one fact from the frame: `frame/design.md` G1, the framer's read of `gh`, says the rollup lists only the newest attempt of a job that is run again.

## Findings

### 1. A failed read of the workflow runs' events turns one standing failure into two new failures, each with a notification, and drops its hand

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/check-failures.ts:63`, `apps/desktop/test/check-failures.test.ts:81`, `agentory/threads/1797542324-a-check-failed-again-keeps-the-earlier-run/frame/design.md:42`, `agentory/threads/1797542324-a-check-failed-again-keeps-the-earlier-run/frame/design.md:68`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_1441_flip.test.ts` in `apps/desktop`, at HEAD and with `apps/desktop/src/daemon/check-failures.ts` put back from `origin/release/v0.10.2`; `gh pr view 1459 --json statusCheckRollup`; `gh api repos/<owner>/<name>/actions/runs/<id>` for the two runs of the workflow `check` that rollup lists; `git grep -n -F "at another address" -- apps/desktop/src apps/desktop/test docs agentory/threads/1797542324-a-check-failed-again-keeps-the-earlier-run/frame`
```

Why it matters: the places are the loop of `failuresAfter` that keeps a stored event, the case of S7, *Scope* item 1's last sentence and the row of S7. `pull-request-checks.ts#readCheckEvents` reads the events of a head's workflow runs whenever two check runs of the rollup share a name. Where that one `gh api graphql` call fails, it gives no events, and `newestRuns` then keeps every run of each check. So a read whose events call failed lists the earlier run of a check beside the later one, and GitHub lists the earlier run first. Two runs of one workflow for the same event at one head do happen in this repository. Pull request #1459 lists two runs of the workflow `check` at head `9063bad3c`, both for the event `pull_request`, created at 14:36:17Z and 14:36:43Z, with the earlier one listed first. `failuresAfter` makes the event from the first failed check of a name and keeps the stored event only where its address is that first one's. The frame asked for this in *Scope* item 1 ("the event stays the first of them, as now, and H1 compares that one with the stored event") and in the row of S7, and the case at `check-failures.test.ts:81` pins it. But the frame did not weigh a check whose first-listed run changes from one read to the next. The probe ran three reads at one head where both runs of `build` failed. The first read had the events, the second had none and the third had them again. At HEAD each read made a new event: `since` went 1, 2, 3, the link went from the later run to the earlier and back, the `taken: 3` of a hand was gone after the second read, and the output went back to `unread`. With the base's `check-failures.ts`, the same three reads kept one event with `since` 1 and `taken: 3`. So one failed call of `gh`, which the watch makes at every read of such a head, now makes the window raise "Check failed: build" twice. `notifications.ts#newFailures` tells events apart by `since`. It also removes the kept text, since `settleFailures` keeps only `kept` outputs, and spends a new read of the output on each flip. It clears the person's hand too: the row offers its check box again, and a pass of that batch reads the failure as `gone` while the earlier run holds the row. Before this change, a run that failed again could not make a new event, but a failed events read could not either. The issue's ask needs neither behaviour. A stored event can stand while any of the read's failed listings of its name is its run, and a later run then becomes a new event at the first read that has the events.

The search `git grep -n -F "at another address"` found, besides the code's comments, `docs/architecture.md:444` and the frame's lines 42, 62, 99 and 110. A search on words is a sample (contract rules 12 and 19). The fix covers the loop, the docstring of `failuresAfter` above it, which says "a second check of a name already listed failed is the same event", and the case of S7. The orchestrator owes a correction row for *Scope* item 1's last sentence and the row of S7. The fix pass owes the sentence of `docs/architecture.md` *Code runs the order, the orchestrator judges* that this phase wrote, and its edition in `docs/architecture.ko.md`. Each should read "at another address and not at its own", so that a read listing the check failed at both addresses does not clear the event.

```ts
  for (const check of read.list) {
    if (check.state !== "failed" || events.some((event) => event.name === check.name)) continue;
    // Where the read lists the check failed more than once, as where the events of the head's workflow runs could not be read (`pull-request-checks.ts#newestRuns`), the stored event stands while any of those listings is its run.
    const listed = read.list.filter((each) => each.state === "failed" && each.name === check.name);
    const kept = stored?.find((event) => listed.some((each) => sameEvent(event, { name: each.name, head: read.head, link: each.link })));
    events.push(kept ?? { name: check.name, link: check.link, head: read.head, since: reads.at, output: "unread" });
  }
```

```ts
  it("keeps the stored event where the read lists the check failed twice and one of the two is its address, and makes the first listed a new event where neither is (#1441 S7)", () => {
    const stored = [event("build", { link: "https://two" })];
    expect(failuresAfter({ head: HEAD, list: [failed("build", "https://one"), failed("build", "https://two")] }, stored, reads()).events).toEqual(stored);
    expect(failuresAfter({ head: HEAD, list: [failed("build", "https://two"), failed("build", "https://one")] }, stored, reads()).events).toEqual(stored);
    expect(failuresAfter({ head: HEAD, list: [failed("build", "https://one"), failed("build", "https://three")] }, stored, reads()).events).toEqual([{ name: "build", link: "https://one", head: HEAD, since: 9, output: "unread" }]);
  });
```

## Confirmations

What matched: the change does what the issue asks where a run again gives a new address. `check-failures.ts#sameEvent` compares the name, the head and the link, `failuresAfter` makes a new `unread` event with the read's time for a check that failed at another address, and `settleFailures` removes the earlier text at the store that replaces it. A later run's read is keyed by `eventKey` and so starts beside a read of the earlier run's output. Read at `check-failures.ts:19-63` and `daemon-pull-request.ts:699-760`, and held by the cases at `daemon-pull-request.test.ts:486` and `:511`. The issue's first *Done when* item is answered by the framer's executed read in `frame/design.md` G1, which this round carried and did not run again.

What matched: a read of the earlier run's output that ends after the later event was stored writes nothing, even with both reads under way at once under one file name. `readOutput` checks `withOutput` against the stored event, address included, and then writes the file in the same synchronous step, with no `await` between them. Read at `daemon-pull-request.ts:783-798` and `check-output.ts:174-192`.

What matched: the batch record's address reaches the pass. `comment-batch.ts` writes each handed check's `link` and reads it back as `address`, and `daemon-chain-run.ts:410` passes the record's check to `PullRequestSubject.handedFailure`, which looks the event up with that address as its `link`. Read at `comment-batch.ts:137-151` and `daemon-pull-request.ts:806-809`.

What matched: the window shows nothing of the earlier failure under the later one's row. `facts.ts#checkRowOutput` and `renderer/check-output.ts` already hold a read text by the event's `since`. Read at `renderer/view/facts.ts:261-268`.

What matched: the tests protect the seams the diff touches. The round listed the seams from the diff: the batch record's address to `PullRequestSubject.handedFailure`, the store's removal of the earlier text in `settleFailures`, and the keys of the tries, the outputs owed and the reads under way. The phase record's `agentic mutate` lines break each of them on the replaced text itself and run the files on both sides, `daemon-line-comments.test.ts` and `daemon-pull-request.test.ts`, so the round read those breaks as claims and did not run them again. The type change in `comment-stages.ts` and `chain/comments-prompt.ts` passes along an object that already held `address`, and changes no behaviour.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` the file is the watch of a followed pull request, its reads, its store and the reads of its outputs, and the 2 lines this change adds belong to that store's handling of failed-check events.

One subject: `apps/desktop/test/daemon-pull-request.test.ts` the file holds the cases of that same watch, and the 79 added lines are three cases of its store of failed-check events.

The lines of `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.2`:

- `paired titles 22/22`, `check-failures.test.ts:154` against `comment-events.test.ts:103`: the case stands. The two titles are the same words, but one case holds `checksHandedIn` of failed-check events and the other `handedIn` of comment events, two functions with two identities, so they do not hold one fact.
- `unasserted`, `daemon-pull-request.test.ts:540`: the case stands. Its last `until` is its assertion. With the default rest wait of five minutes, a try that was not forgotten holds the new event's read past the wait's bound of 30 s, and the case fails. The phase record shows it red against the break that keeps the tries.

The case of S6 at `view-line-state.test.ts:137` sits in a case whose title speaks of the person's writing. The failed-check notification's group is the case at `view-line.test.ts:844`, which holds its sibling fact ("The same check failed at a new head is a new event"). The case covers what that group does not, an event told apart by `since`, so it takes no finding.

The case at `daemon-pull-request.test.ts:511` asserts that nothing is kept after a `pause(300, …)`. On a loaded machine the released read may still be under way when the pause ends, and the case then passes without reaching the guard. It cannot fail falsely, `docs/testing.md` *Waits* allows a wait whose fact is that something does not happen within a time, and the case gives that wait's reason in its comment, so it takes no finding.

## Nits

| What differs | Location |
|---|---|
| The *Verified by* cell of phase 1 names `test/view-notifications.test.ts` among the files the phase runs, and the row of S6 names it as the file of its case. The case stands in `test/view-line-state.test.ts`, and the group of the window's failed-check notification stands in `test/view-line.test.ts`. | `agentory/threads/1797542324-a-check-failed-again-keeps-the-earlier-run/frame/plan.md` *Phases*, and `frame/design.md:67` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The run on the real path of the issue's second *Done when* item: a job run again with `gh run rerun --job <id>` at one head, failing inside one wait of the watch, with one notification and the second attempt's text under "Show output". | `gaps.md` `## Not verified`, `frame/plan.md` *Phases* row 1 | the orchestrator |
| The suite, the lint and the typecheck over the whole tree. The phase's runs are labelled for the broad gate, which no round runs. The suite stays `unverified`. | the broad gate of `agentory/config.json` | the orchestrator |
| How often a `gh api graphql` read of a head's check suites fails for the watch. Finding 1 needs one such failure at a head where one check failed in two runs of a workflow. The round did not measure how often either happens. | `apps/desktop/src/daemon/pull-request-checks.ts#readCheckEvents` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_1441_flip.test.ts` in `apps/desktop`, at HEAD. The probe judged three reads with `checksOf` and `failuresAfter` at one head where `build` failed in two runs: the events read worked, then gave nothing, then worked again, and the stored event carried `taken: 3` and output `kept`. | Failed. The three reads gave three events with `since` 1, 2 and 3. The second event held the earlier run's link, output `unread` and no `taken`. |
| The same command with `apps/desktop/src/daemon/check-failures.ts` put back from `origin/release/v0.10.2` through the scratch index of contract rule 22, then restored from HEAD | Passed. The three reads kept one event with `since` 1 and `taken: 3`. |
| Breaks of `daemon-pull-request.ts` (`link: check.address` to `link: null`, and `standing.filter((event) => event.output === "kept")` to `standing`), run as `node scripts/test-in-electron.mjs test/daemon-line-comments.test.ts test/daemon-pull-request.test.ts -t "W1, W3\|#1441"` | Stopped while it waited for the machine's slots, before any case ran. The phase record's mutation claims hold both breaks. Both lines were restored. |
