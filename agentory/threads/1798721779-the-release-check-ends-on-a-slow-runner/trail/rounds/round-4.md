# Review round 4: 1798721779-the-release-check-ends-on-a-slow-runner

```aicd
target: 5d43fd4ac, fixes de8dd87b6..5d43fd4ac
```

The round answers the two closes of round 3. The range changes sentences, a comment and the title of one case, and no step, code or assertion.

## Findings

None.

## Confirmations

```aicd
confirms: round-3#1
```
What holds: `routing.md`, *Overlap with the release* and the plan's row all have phase 1 merge into release 0.23.0 before its tag, and phases 2 to 4 after it. The row on the title's prefix names `check.yml`. The design's *Scope* names the move, and *What the sum has to fall to* gives the four shards the same room. Finding 1's search, run again with "tagged" added, prints no sentence of these files that says otherwise.

```aicd
confirms: round-3#2
```
What holds: `docs/testing.md:254`, `docs/testing.ko.md:254` and the comment at `.github/workflows/check.yml:226` state the same dated fact, and it is the one GitHub's job lists give for runs 52954191084 and 52996508655, both of 2026-12-31: `app` ended in 16.8 and 14.1 minutes, and the shards 1, 2 and 4 were each cancelled at 30 in one of the two or in both. The search for the old wording prints nothing any more.

What matched: whether the plan's row is true to the runs now. The three times of the typecheck and what each shard was short of are those round 3 read from the jobs and their logs.

Cases that drive another program: none in `apps/desktop/test/check-workflow.test.ts`: only the title of one case changed

## Nits

| What differs | Location |
|---|---|
| The orchestrator's reading of the owner's words names release 0.24.0 alone, where phase 1 now merges into 0.23.0. The quoted words name 0.23.0 too, so the merge is covered | `agentory/threads/1798721779-the-release-check-ends-on-a-slow-runner/routing.md:17` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether every test file passes at this commit | `apps/desktop/test` | the broad run of the orchestrator, already an open row of `gaps.md` |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/check-workflow.test.ts test/citations.test.ts`, from `apps/desktop` in a clone | 29 cases passed |
