# Review round 2: 1798903942-the-number-of-agents-counts-all-their-memory

```aicd
target: 3a173c972, fixes 6d123c64c..3a173c972
```

## Findings

### 1. The changelog says the number is too high for minutes after the update, where it lasts until an agent has grown large

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798903942-the-number-of-agents-counts-all-their-memory/changelog.md:7`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_update.test.ts` in `apps/desktop` of a clone at 3a173c972, the probe of the first row of *Probes*; read `apps/desktop/measurements/agent-memory.md:69`, `agentory/threads/1798903942-the-number-of-agents-counts-all-their-memory/gaps.md:24`
regression: round-1#1
```

Why it matters: the title of the third bullet reads "the number can be too high for the first minutes after the update". The number falls at the reading that finds an agent over 1,024 MB on the Mac of the probe, and not before. With three small agents read it stays at 8, however many minutes pass. A minute is the time between two readings and not the time an agent takes to grow. `agent-memory.md` gives a Claude Code process 52 MB seconds after its start and says its growth was not measured, and the large one it names had been up for 31 hours. So a person of such a Mac reads that the matter is over after a few minutes, sets no number, and can have more sessions started than the Mac holds for as long as the agents need to grow. `gaps.md` states it rightly.

The unit is the bullet the fix of round 1 added. The judgment in `frame/plan.md` leaves the harm until an agent is read anew and has the changelog tell the person, and the fix wrote a shorter span into the title. The bullet's other sentences hold.

```markdown
  - **If your agents take a lot more than 679 MB each, the number can be too high after the update until one of them has grown that large again.** An agent starts small, so how long this lasts depends on how fast yours grow. Owlery reads them once a minute, and the number falls at the first reading that finds a large one. Until then it can start more sessions than it did before, and it ends none of them when the number falls. If you set the number yourself under "Agents at once", it stays at what you set.
```

```aicd
verdict: fixed b86279540
answer: The changelog's bullet is the record's own replacement text, and the judgment row of the nit says the same span.
location: `agentory/threads/1798903942-the-number-of-agents-counts-all-their-memory/changelog.md`, `agentory/threads/1798903942-the-number-of-agents-counts-all-their-memory/frame/plan.md`
```

## Confirmations

```aicd
confirms: round-1#1
```
What holds: the first measure above 679 MB sets the number, with fewer than five agents read. On the finding's Mac the proposal went from 8 to 5 at the first reading of 1,500 MB with three agents measured, and of eight sessions five ran and three waited, as at the base. What is left, from the update until an agent is that large, may stand: it meets a Mac whose agents pass both bounds `gaps.md` names, one update brings it, it ends by itself, and a number the person sets avoids it. Its one fault is how the changelog words its length, finding 1. The case "proposes by the first large agent it reads after an update that left five old measures out" holds the fix.

What matched, the other side of the new rule: a peak of 3,000 MB read first among fewer than five agents gives 2 on that Mac, and the number returns to 8 once twenty later agents have been read. That end is the same as under the rule before, by which the peak counted from the fifth agent on and left with the twentieth after it. So the new rule brings the low number forward by at most four agents and holds it no longer. No running session is ended, the dialog names the measure and how many agents it stands on, and a person can set the number. A reading that is too low for a peak is the safe side.

What matched, the dialog's sentence: each form was read against the code, for none measured, one to four with none above 679 MB, one above it, several with one above it, five and more, and the least it can be. Each says where its number comes from, and "compressed memory included" stands only beside a measured one. Three mutants of it were red. The dialog takes 862 points in 862 at 1440 by 900 in the harness's form and in each of the three longest measured forms, so the sentence stays at two lines. `apps/desktop/test/machine-dialog.test.ts` is again the file the base holds.

What matched, the documents and the changelog: both editions of `docs/architecture.md` state the new rule and say one thing. Each other sentence of the changelog holds.

What matched, an older daemon under this window and an older window on this daemon: the first sends no measure above 679 MB before five, so its sentence reads as it did. The second says "not measured on this Mac yet" beside the measured number until the window is the new one too.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` prints the one pair of round 1 and no new line; that pair stands on the grounds given there. The new cases each hold a fact no other does: the measure above 679 MB before five, the finding's file read by the store, and no words on compressed memory beside 679 MB.

Cases that drive another program: none in `apps/desktop/test/machine.test.ts`: units and a store in the case's own process; `apps/desktop/test/machine-dialog.test.ts`: the cases and the helper `inShortWindow` put back to what the base holds, where the read of the scroll stands on the open dialog, shown reached by the `until` in `open`

## Nits

| What differs | Location |
|---|---|
| "An agent that is known to take more than 679 MB says so after its first minute" gives the same short span as finding 1; the number waits for the agent's growth | `agentory/threads/1798903942-the-number-of-agents-counts-all-their-memory/frame/plan.md`, *Judgments of the run*, the row on what the proposal takes until five agents are measured |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The views `machine` and `machine-hold` of the screenshot run. Their daemon has measured no agent, so their sentence reads as at the base, and no shot of them shows the new words | `gaps.md` `## Not verified`, row 1 | the orchestrator |
| The whole suite, the repository-wide lint and the typecheck, `unverified` | `gaps.md` `## Not verified`, row 2 | the orchestrator, in the broad run |

## Probes

`<clone>` is a clone at 3a173c972, outside the repository, and `<out>` a folder beside it.

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_update.test.ts` in `apps/desktop` of `<clone>`: the file and the Mac of round 1's probe, three sessions read at 200 MB, then one of them at 1,500, then five more sessions asked for, then that one back at 300 | proposes 8 with three small agents read, 5 at the reading of 1,500 MB, then five sessions working and three queued, and 5 still once the peak was given back |
| the same file, its second case: `AgentMemoryStore` given one agent of 3,000 MB and then twenty of 300 | proposes 2 after each of the first nineteen, and 8 after the twentieth |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_dialog.test.ts` in `<clone>`: the dialog's height at 1440 by 900 | 862 points in 862, with the harness's sentence and with each of three measured ones put in its place |
| `agentic mutate apps/desktop/src/shared/machine.ts --replace " && isMeasured(agents) ?" " ?" --replace "perAgentBytes > AGENT_BYTES_UNMEASURED" "perAgentBytes >= AGENT_BYTES_UNMEASURED" --replace "measured === 1 ? \"the only" "measured === 0 ? \"the only" --tests "pnpm --filter @owlery/desktop run test --bail 1 test/machine.test.ts" --out "<out>/m-shared"` in `<clone>` | 3 red: "says nothing of it beside the 679 MB", "is the smaller of the performance cores and half of the memory" and "takes the highest measure before five agents are measured" |
