# Review round 2: 1798111402-a-judgments-commit-that-is-cut-or-refused

```aicd
target: 15cc8e8ef, fixes d511b455b..b7a4911d8
```

## Findings

### 1. The new case's one-second wait does not say that it measures time on purpose

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/chain-route-left.test.ts:170`
evidence: read `docs/testing.md:90`, `apps/desktop/test/chain-route-left.test.ts:170`, `apps/desktop/test/waits.ts:82`, and executed `git grep -n -B3 "await within(" -- apps/desktop/test | grep -c "measures time on purpose"`
regression: round-1#3
```

Why it matters: the unit is the S5 case that `0f2983a01` added. The frame asks for a case that holds the turn, the fix wrote it, and the defect came with the fix's own wait.

The wait itself is right by `docs/testing.md` *Waits*: its fact is that no commit comes while the push stands, no state tells of that, and it is taken once. The same paragraph asks that a wait that measures time on purpose says why in a comment that opens with "A wait that measures time on purpose", and this one has no comment. The command counts 0: no `within` call of the suite carries that comment on the lines above it, and `within` is documented as the wait whose running out is a result. So the suite's practice reads the clause as one for bare timers. The clause makes no such exception, and one line settles it here. The other `within` calls are not this work's.

```ts
    // A wait that measures time on purpose: a commit that did not wait for the push's turn would land within it.
    expect(await within(() => (head(worktree) !== routed ? "a commit beside the push" : undefined), { ms: 1_000, poll: 100 })).toBeUndefined();
```

```aicd
verdict: fixed f747b272b
answer: the wait now opens with the comment `docs/testing.md` *Waits* asks for; `apps/desktop/test/chain-route-left.test.ts` passed whole
```

## Confirmations

```aicd
confirms: round-1#1
```
What holds: both editions of `docs/architecture.md`, the changelog, the doc comment of `apps/desktop/src/daemon/route-left.ts:42`, S4 and H1 state the exception. Probe P6 took each value the wider wording names. The route, the grounds, the day, the commit read, a recommended model and the grounds of a line of a model each pass as Owlery's when changed alone. An applied model stands in its line and in the `Models` row, and passes only where both are changed; changed in one of them, the chain stops. H1's words "to one the writer could have written" cover that, and so does the rule where the value is read as both places that hold it. The two `add` items of the frame equal the two editions' paragraphs. The changelog names the route and the grounds, the two values a person would change, says which rows hold the route and what then happens, and a person reads it right.

```aicd
confirms: round-1#3
```
What holds: with `, this.turnOf(held.item)` taken out of the call at `apps/desktop/src/daemon/daemon-chain-run.ts:398`, the new case fails with "a commit beside the push". It opens the window: the push takes the turn after the chain read the left judgment and before its commit asks for the turn.

What matched: finding 2 of round 1 stands deferred to #1959.

What matched: what worked before still works. The fix diff changes no statement of the app's code, only a comment, two test files and texts.

What matched: the tests protect the change. The one seam the fixes touch is the call of finding 3, and its break is shown above.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` the fixes left it as round 1 judged it, the chain's turn and its stages.

One subject: `apps/desktop/src/daemon/daemon-chain-start.ts` the fixes left it as round 1 judged it, how a chain starts and starts again.

One subject: `apps/desktop/test/chain-judgments.test.ts` the fixes left it as round 1 judged it, the chain's judgments.

One subject: `apps/desktop/test/role-bundle-texts.test.ts` the fixes left it as round 1 judged it, the bundle's texts.

The command `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed one line, the pair of `SIGKILL` cases at `apps/desktop/test/chain-judgment-cut.test.ts:210` and `apps/desktop/test/chain-route-left.test.ts:108`. Both stand: one ends a process in the commit of a settlement and the other in the commit of a route, and different code finds each.

## Nits

| What differs | Location |
|---|---|
| The row of #1959 says that the joint case says whether that work writes the lost questions or look step, and *Judgments of the run* says that its second phase writes them | `agentory/threads/1798111402-a-judgments-commit-that-is-cut-or-refused/frame/plan.md` *Overlap with the release* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The branch merged with the release's two new commits, `633a2eb4f` and `82dc3c8a2`; a trial merge found no conflict, and nothing was run on it | the merge of the base | the orchestrator, at that merge |
| The full suite, the repository-wide lint and the typecheck | the finished branch | the orchestrator's broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_values.test.ts` in `apps/desktop` of the clone, P6: a left judgment of `direct` with one recommended and one applied model, each value changed alone | read as a judgment for each value but the applied model changed in its line alone or in the row alone, which read as an edit; changed in both, a judgment |
| `node scripts/test-in-electron.mjs test/chain-route-left.test.ts -t S5` with `, this.turnOf(held.item)` taken out of `apps/desktop/src/daemon/daemon-chain-run.ts:398` | the S5 case failed: "a commit beside the push" |
