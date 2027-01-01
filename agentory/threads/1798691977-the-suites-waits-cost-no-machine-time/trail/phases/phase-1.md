# Phase 1: 1798691977-the-suites-waits-cost-no-machine-time

## What this phase found

**What counts as a step.** `apps/desktop/test/chain-stages.ts#standsAt` is the one statement of a step, and `chain-stages.ts#acrossSteps` the one loop over steps; `chainEnds` and the client's waits both go through it. Two edges follow from that statement. A chain that the lists first show with a stage or at an end counts as one step, which `chainEnds` already did. A chain that has begun no stage, new words of a chain, and a work item that goes are no step.

**A step of any work item's chain in the lists counts for every wait of that client,** as the `chosen` row "The step of any chain in the newest lists counts" states. It cannot turn a wait into a pass, since only the wait's own find ends it with a value. It can put off the failure of a wait whose own chain hangs while another chain of the same client goes on: to 30 s after the last step of the other, or to the case's limit of 60 s. The message then names the other chain's last step, and that of `c.chain` the last step of the waited chain too. A chain that ends between those two times passes where it failed before.

Choices taken from the `left to the build` rows of `frame/plan.md`:

- *How the message names the last step.* Today's words up to what the wait waits for, then "`, after the last step of work item 1's chain, stage 1, ``round``, working`", then the last value read. Where another chain stepped last, "`, and of work item 2's chain, …`" follows. The words stand in what the wait waits for, so the message of a case Vitest ends at its limit holds them too. `chainEnds` keeps its words.
- *Whether the loop polls in one `until` or in one after another.* One after another, so the time that the message of a case ended at its limit gives for the wait counts from the last step.

Gap of the frame: S2 and S3 meet where a chain stood still in the lists before the wait began and takes no step under it. `c.chain` names that chain's last step then, as S2 asks. Every other wait of the client, which names no work item, keeps today's message, as S3 asks, and shows the lists as the last value read. A round reads the result in `apps/desktop/test/chain-run-steps.test.ts`, the case opening "take no step from new words of a chain".

For the builder of phase 2: `acrossSteps` calls `waits.ts#until` anew at each step, so a rest after a read is that function's alone and starts afresh with each step. What the client's waits read is held in memory. The work item's `changelog.md` is not begun, and phase 2 is the last of this pull request.

The cases of `chain-run-steps.test.ts` were seen red against the client and `chainEnds` as they stood. The case opening "holds that bound for the whole wait" passes there, since a named bound held the whole wait before too, and the second block shows it seen red against a named bound that each step counts anew:

```
agentic red --from 992a9490a --timeout 280 --tests "pnpm --filter @owlery/desktop run test test/chain-run-steps.test.ts --reporter=verbose" apps/desktop/test/chain-run.ts apps/desktop/test/chain-stages.ts
agentic red: red (exit 1 with the paths as 992a9490a holds them, exit 0 at HEAD d8f60f58c; 0 of 2 paths did not stand at 992a9490a, and 0 files of HEAD's were taken out; 131.0s)
```

```
agentic mutate apps/desktop/test/chain-run.ts --replace 'if (ms !== undefined) return until' 'if (false) return until' --tests "pnpm --filter @owlery/desktop run test test/chain-run-steps.test.ts -t 'holds that bound'"
red: the cases failed against the mutation (exit 1) (37.9s)
```

The breaks of `chain-stages.ts`, over `acrossSteps`, `standsAt` and `chainEnds`: a step at every read, a start that counts as a step, one bound over the whole wait, no step ever, a wait that ends with no value found, a state of the chain that is no step, a stage's end that is no step, `chainEnds` over no chain, `chainEnds` that ends where `reached` says no, and `chainEnds` that takes another state than its caller names. The first gave no verdict, because a wait that steps at every read never gives the thread back; the block after it breaks the same comparison by counting the chain's words as a step:

```
agentic mutate apps/desktop/test/chain-stages.ts --replace 'at !== (before.get(id) ?? standsAt(null))' 'at !== undefined' --replace '(before.get(id) ?? standsAt(null))' 'before.get(id)' --replace 'what(stepped), { read })' 'what(stepped), { read, ms: Math.max(0, ((globalThis as { b?: number }).b ??= Date.now()) + 30_000 - Date.now()) })' --replace 'return moved.length > 0 ? { stepped: moved } : undefined;' 'return undefined;' --replace 'if (value !== undefined) return { value };' 'return { value: value as T };' --replace 'chain.state === "running" ? at :' 'chain.state !== "parked" ? at :' --replace '${last.state}`;' '`;' --replace 'items: () => [{ id, chain: now() ?? null }]' 'items: () => []' --replace 'chain.state !== "running" && reached(chain) ? chain' 'chain.state !== "running" ? chain' --replace 'if (state !== undefined && chain.state !== state) throw' 'if (false) throw' --tests "pnpm --filter @owlery/desktop run test test/chain-run-steps.test.ts test/chain-run-bounds.test.ts --bail 1"
agentic mutate: 10 mutants, 9 red, 0 SURVIVED, 1 with no verdict (487.9s)
```

```
agentic mutate apps/desktop/test/chain-stages.ts --replace '\`, ${last.state}`;' '\`, ${last.state}${chain?.says ?? ""}`;' --tests "pnpm --filter @owlery/desktop run test test/chain-run-steps.test.ts --bail 1"
red: the cases failed against the mutation (exit 1) (40.6s)
```

The breaks of `chain-run.ts#client`: a named bound counted anew at each step, no bound counted anew, a wait for a chain that does not name that chain's step, a message that leaves out the chain that stepped, and the bound a caller names dropped in `until`, `message`, `chain`, `asked` and `startChain`:

```
agentic mutate apps/desktop/test/chain-run.ts --replace 'if (ms !== undefined) return until' 'if (false) return until' --replace 'if (ms !== undefined) return until' 'if (ms !== undefined || true) return until' --replace '? [] : [of]);' '? [] : []);' --replace '...own(), ...stepped' '...own()' --replace 'waited(find, described(find), ms)' 'waited(find, described(find), undefined)' --replace 'takes`, ms),' 'takes`, undefined),' --replace '        ms,
        id,' '        undefined,
        id,' --replace '`${message.type}\``, ms)' '`${message.type}\``, undefined)' --replace 'chain running`, ms)' 'chain running`, undefined)' --tests "pnpm --filter @owlery/desktop run test test/chain-run-steps.test.ts test/chain-run-bounds.test.ts --bail 1"
agentic mutate: 9 mutants, 9 red, 0 SURVIVED, 0 with no verdict (144.0s)
```

The two waits `chain-stage-refused.test.ts` now takes from the client, each taken out of the case opening "stops the chain once more where the commit a daemon's end cut is refused":

```
agentic mutate apps/desktop/test/chain-stage-refused.test.ts --replace 'await c.until(() => (started().length === 1' 'void (() => (started().length === 1' --replace '    await c.chain(1, "rested");' '' --tests "pnpm --filter @owlery/desktop run test test/chain-stage-refused.test.ts --bail 1 -t 'stops the chain once more'" --timeout 900
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (22.0s)
```

Cases that drive another program:

- `apps/desktop/test/chain-stage-refused.test.ts` "stops the chain once more where the commit a daemon's end cut is refused": the reads at lines 97 and 98 stand on the chain stopped by the refused commit, shown reached by `ended` at line 97; the start at line 100 and the reads at line 103 stand on the round run again and the chain stopped, shown reached by `c.until` at line 102, after the start's lists at line 100; the mending at line 104 stands on the same stop; the reads at lines 107 to 113 stand on the chain at rest, shown reached by `c.chain` at line 106.
- none in `apps/desktop/test/chain-run-steps.test.ts`, `apps/desktop/test/chain-run-bounds.test.ts`: waits of the client over lists that a server in the case's own process sends; none in `apps/desktop/test/chain-run.ts`, `apps/desktop/test/chain-stages.ts`: helpers that wait, each through `waits.ts#until`.
