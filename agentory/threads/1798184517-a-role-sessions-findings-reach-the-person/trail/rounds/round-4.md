# Review round 4: 1798184517-a-role-sessions-findings-reach-the-person

```aicd
target: 9cbe96b0e against origin/release/next
```

A finding round over phases 5 and 6, where a finding a review round puts off is sorted by what it costs a person. Phases 1 to 4 and rounds 1 to 3 merged as #2068, and this round carries where their code stands and none of their verdicts. `<clone>` is the round's own clone at the target, `<base>` one at the merge base `3d05d710c`, `<fixed>` one that holds the code pasted below, and `<scratch>` the round's scratch directory. No finding below reopens or follows an earlier one.

## Findings

### 1. A `costs:` line left empty stops the chain, even in the block of a finding to fix

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/record-blocks.ts:544`, `apps/desktop/test/should-weighing.test.ts`
evidence: executed `<scratch>/keep/head.test.ts` in `<clone>`, the cases "takes odd answers" and "with an empty costs line"
```

Why it matters: the block's form in the weighing prompt shows a `costs:` line whose value is asked under `follow-up` alone. An orchestrator that answers `fix` and keeps the line, with nothing after it, gives an answer that is whole for that finding. The reader refuses the block, since `costs:` takes at least one character, so the judgment fails with "`costs:` does not read whole as `costs: <value>`" and the chain stops. Every other way to say no cost files an issue and goes on: no line, another word, no block. `apps/desktop/role-bundle/agents/orchestrator.md:524` tells the orchestrator that its answer is not refused for the cost, and the head of `apps/desktop/src/daemon/chain/put-off-costs.ts` says that an answer with no cost fails no stage. Both are false for the empty line. The person sees a stopped chain over a word that has a safe default, and starts it again to have the round weighed anew.

It holds in all three places the block is read: a weighing, a settlement and the question of the cost alone.

In place of the `costs:` line of `SETTLEMENT_BLOCK`:

```ts
  ["costs:", spec(".*", "at most one", "it is one word, or nothing")],
```

In `apps/desktop/test/should-weighing.test.ts`, below the line that opens `expect(costs(settlementBlock(2, "follow-up")))`:

```ts
    for (const settles of ["follow-up", "fix"]) for (const empty of ["costs:", "costs: "]) expect(costs(settlementBlock(2, settles, "One line.", "loses").replace("costs: loses", empty)), `${settles} ${empty}`).toEqual(["none"]);
```

With both in `<fixed>`, the chain of the probe rests with one step that files both findings, and the files of the settlement, the weighing, the costs, the bundle's texts and the record's blocks pass.

```aicd
verdict: fixed c6fe3d88f
answer: An empty `costs:` line reads as no cost said, under `fix` and under `follow-up`. Written wider than the paste: the block takes any number of `costs:` lines, and `put-off-costs.ts#costOf`, which the finding does not name, reads two as no word, since a second one stopped the chain over a cost as the empty one did. The round's case is taken, with the doubled line beside the empty one, and it is red with the line back at one character or more and with the count back at one. Cases that drive another program: none in `apps/desktop/test/should-weighing.test.ts`: the reading of an answer given as a text
location: `apps/desktop/src/daemon/chain/put-off-costs.ts`
```

### 2. Where Owlery puts the findings off alone, a cost session that fails stops a chain that ended by itself before this work

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-chain-run.ts:794-797`, `apps/desktop/test/chain-judgments.test.ts`
evidence: executed `<scratch>/keep/base.test.ts` in `<base>` and the case "with a session that does not start" of `<scratch>/keep/head.test.ts` in `<clone>`
```

Why it matters: in this one state nothing is left to judge. Owlery has put each finding off, and the session is asked one word for each to sort them. Before this work no session ran there, and the chain ended with one step that files an issue for each finding. Now an agent that does not start stops it: "The judgment after round 1 failed: the agent did not start." The findings are then recorded nowhere but in the round, with no decision, no step and no close, and the way on is a start of the chain that asks the same session again. `changelog.md` and `gaps.md` say that the chain stops, "as it does for every judgment", but the other judgments decide something Owlery cannot decide, and this one has an answer for a cost nobody said: file it.

The code below reads a session that failed by itself as one that said nothing, in this question alone. A session a person, its time limit or its budget stopped still stops the chain, and one that ended at the usage limit still rests it. A block the answer names twice, or one of another finding, still stops it too (`put-off-costs.ts:54`, `:69` and `:70`), which two cases hold and phase 5 chose. If the fix pass takes this finding, reading those as no cost as well is the same change of mind, and the three throws then go.

In `apps/desktop/src/daemon/daemon-chain-stage.ts`, `runStage` takes one more parameter at its end, and two places read it:

```ts
says: string = runningSays(kind, round), mayResume: MayResume | null = null, silent = false): Promise<T> {
```

```ts
    if (limited !== null) failure = limitEndFailure(limited.name, limited.value, endedAt);
    // A session of a `silent` stage that failed by itself is read as one that said nothing. One a person, its time limit or its budget stopped, or that ended at the usage limit, is not.
    const unsaid = silent && failure !== null && limited === null && session.info.stopped === null;
    if (unsaid) failure = null;
```

```ts
        const met = metFindingsOf(unsaid ? "" : session.info.answer, role.role);
```

In `runCosts`, the call ends:

```ts
{ refused, left }), undefined, null, true);
```

With this in `<fixed>`, the chain whose orchestrator does not start rests, with one step that files both findings. The comment of `runStage` and the one of `runCosts` gain a sentence each on it. The case, in `apps/desktop/test/chain-judgments.test.ts` below "puts every `should` off itself":

```ts
  it("files an issue for each `should` it puts off itself where the session asked what they cost does not start, and the chain ends as it does with an answer (#2015 S16, S17)", async () => {
    const adapter = roles({ proofer: finds([1, 2], [1, 2]) });
    const silent: typeof adapter = { ...adapter, start: (options, listener) => (options.role?.role === "orchestrator" ? Promise.reject(new Error("the agent did not start")) : adapter.start(options, listener)) };
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: silent });
    const a = workItems[0]!;
    write(a.worktree, `${DIRECTORY}/routing.md`, routingText(NAME, branchOf(a), TODAY, null, REVIEW_ALONE));
    commitAll(a.worktree, "chore: declare the work item's routing");
    expect(await c.startChain(a.id)).toBe("done");
    await c.chain(a.id, "rested");
    expect(recordAtHead(a.worktree).steps.map(({ does, by, state }) => [does, by, state])).toEqual([["File one follow-up issue for each open `should` of round 1 that goes to one: round-1#1 and round-1#2.", "owlery", "left"]]);
  });
```

The sentence of `changelog.md` that opens "If that session fails" then reads:

```md
If that session fails by itself, Owlery asks you to file an issue for each of them, and the chain goes on. If you stop it, if it reaches its time limit or its budget, or if Owlery cannot read its answer, the chain stops.
```

The last sentence of the row "What the question of the cost alone costs is not measured" in `gaps.md` goes.

```aicd
verdict: fixed c6fe3d88f
answer: A session asked for the costs alone that failed by itself is read as one that said nothing, as the paste has it, so each finding is filed and the chain goes on. By the orchestrator's order the fix goes past the paste: no cost refuses an answer. What the replaced lines of `put-off-costs.ts` handled, and each is dropped by that order: a finding two blocks name has no cost; a block of another finding or of another value is passed over; a block the reader refuses is no cost. `costedAlone`, which refused the second of these, is gone, since `costed` then reads both answers. Beside a settlement, `settlementOf` passes over a refused block that opens as the cost of a finding Owlery put off, and refuses each other one as before. Kept, with the cases that hold them: a stop by a person and the usage limit end the stage as in any judgment ("puts nothing off where" in `chain-judgments.test.ts`, red with either condition taken out; a time limit and a budget stand behind the first condition, `HeadlessInfo.stopped`, with no case of their own here). The round's case is taken and runs a second time over a session that fails after it said a cost (f3234217d), which holds that nothing of its answer is read. The frame's S16, S17 and H5, a row of its judgments, its rule changes, the policy in both languages, the orchestrator's definition, `changelog.md` and `gaps.md` say it (d6376850c, 49644f7ad). `trail/phases/phase-5.md` says that a finding named twice, and in the answer to the cost alone a block of another finding or value, fails the stage; HEAD files the finding. Beside the finding, the costs' own prompt says that a `met:` block may stand beside its blocks, and the step that keeps findings says that a settle can remove their record from the base, and no longer that it stands there. One mutant survived over `chain-judgments.test.ts`, the reading as unsaid given to a session of every stage (`silent` taken out of `daemon-chain-stage.ts`), and "stops its one chain where a round's session fails" of `apps/desktop/test/chain-start-stopped.test.ts` turns it red; no other mutant of the fix survived. Cases that drive another program: `apps/desktop/test/chain-judgments.test.ts` "files an issue for each `should` it puts off itself": the start of the chain stands on the work item `standing` gives, shown reached by the client's first read of it there; the reads of the stages and of the head stand on the chain's end, shown reached by `c.chain(a.id, "rested")`; `apps/desktop/test/chain-judgments.test.ts` "puts nothing off where": the start as above; the stop stands on the daemon's listing of the orchestrator's session, shown reached by `c.message("headless", ...)` for that role, and the session waits on the case's own promise until then; the reads of the stages and of the worktree stand on the chain's end, shown reached by `c.chain(a.id, ...)` for `stopped` or `rested`; none in `apps/desktop/test/put-off-costs.test.ts`, `apps/desktop/test/chain-settlement.test.ts`, `apps/desktop/test/role-bundle-findings.test.ts`, `apps/desktop/test/role-bundle-texts.test.ts`: texts and values that functions give
location: `apps/desktop/src/daemon/daemon-chain-stage.ts`, `apps/desktop/src/daemon/chain/put-off-costs.ts`, `apps/desktop/src/daemon/chain/answers.ts`, `apps/desktop/src/daemon/chain/settlement.ts`, `apps/desktop/role-bundle/agents/orchestrator.md`, `docs/architecture.md`, `docs/architecture.ko.md`, `apps/desktop/test/put-off-costs.test.ts`, `apps/desktop/test/chain-settlement.test.ts`, `apps/desktop/test/role-bundle-findings.test.ts`, `apps/desktop/test/role-bundle-texts.test.ts`
```

### 3. The list a release's pull request and note carry says which finding put off exposes something

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/settle.ts:484`, `apps/desktop/test/settle.test.ts`
evidence: executed `node <clone>/apps/desktop/scripts/settle.mjs --list` over a temporary repository with one weighing
```

Why it matters: the costs stand at the end of a judgment's `grounds:` line, and `github.ts:603-604` takes that end off a pull request's body, since a public body is no place to say that a finding nobody has mended `exposes` something. `docs/roadmap.md` has a second text posted from the same line: `settle --list` prints the decisions of a release, "which the release's pull request and its note carry". `listMarkdown` prints the line whole, so the note of a public release reads "What each finding put off costs a person: round-1#1 `exposes`." That is read by everyone who downloads the release, and it points at the finding by number.

`costsTaken` cannot be imported from `chain/settlement.ts`: the settle's command runs without the daemon's native modules, and that import makes it end with "Failed to load native module: pty.node". So the reading moves to a module of its own, `apps/desktop/src/daemon/chain/costs-told.ts`, with `COSTS_TOLD` exported beside it, and `settlement.ts`, `github.ts` and `chain-settlement.test.ts` import both from there:

```ts
// The end of a judgment's `grounds:` line that says what the findings it put
// off cost, and the reading of it. It imports the record's blocks alone, so
// the settle's command, which runs with none of the daemon's native modules
// (`settle.ts`), can take that end off a text that is posted.
import { COSTS, type Cost } from "../record-blocks";

/** What that end opens with (`settlement.ts#settlementGrounds` writes it). */
export const COSTS_TOLD = " What each finding put off costs a person: ";

/** A `grounds:` line without the end `settlement.ts#costsTold` writes, and the cost of each finding that end names, under the finding's name (`settlement.ts#named`). A line whose end is not whole in that shape has none. A pull request's body (`github.ts#bodyRecords`) and the list of a release's decisions (`settle.ts#listMarkdown`) take the line alone, since both may be public, and that a finding `exposes` something nobody has mended is not for them. */
export function costsTaken(line: string): { line: string; costs: ReadonlyMap<string, Cost> } {
  const at = line.lastIndexOf(COSTS_TOLD);
  const costs = new Map<string, Cost>();
  if (at === -1 || !line.endsWith(".")) return { line, costs };
  for (const item of line.slice(at + COSTS_TOLD.length, -1).split(", ")) {
    const [, name = "", said = ""] = /^(round-[1-9][0-9]*#[1-9][0-9]*) `([a-z]+)`$/u.exec(item) ?? [];
    const word = COSTS.find((cost) => cost === said);
    if (word === undefined) return { line, costs: new Map() };
    costs.set(name, word);
  }
  return { line: line.slice(0, at), costs };
}
```

In `settle.ts`, with `import { costsTaken } from "./chain/costs-told";`:

```ts
`  - Grounds: ${literal(costsTaken(decision.grounds).line)}`);
```

The case, in `settle.test.ts` above "lists the work items added since the ref":

```ts
  it("leaves out of a decision's grounds what each finding put off costs, since a release's pull request and its note carry the list", () => {
    const repo = repository();
    write(repo, "agentory/threads/1-a/routing.md", "# Routing\n");
    write(repo, "agentory/threads/1-a/decisions.md", record(["decision: 1 route", "decided: Round 1's open `should` findings are weighed: round-1#1 follow-up.", "grounds: On round 1's record at blob 0123456789ab: round-1#1: It changes a stored field. What each finding put off costs a person: round-1#1 `exposes`.", "by: orchestrator", "state: decided"]));
    commit(repo, "feat: add 1-a (#3)");
    const got = run(repo, "--list");
    expect(got.out).toContain("It changes a stored field.\n");
    expect(got.out).not.toContain("exposes");
  });
```

The sentence of `changelog.md` that opens "Owlery leaves them out" then reads "Owlery leaves them out of the pull request's body and of a release's list of decisions, where".

```aicd
verdict: fixed c6fe3d88f
answer: As the round gives it: the reading stands in `chain/costs-told.ts`, a module the frame does not name and the orchestrator ordered as the round gives it, and `settle.ts#listMarkdown` takes the costs off each decision's grounds. The code of `costsTaken` moved unchanged; one word of its comment names `costsTold`, which writes that end. The round's case is red with the grounds given whole. The policy, its rows of the frame's rule changes and `changelog.md` name the list beside the body. An issue a person opens to carry a reversed decision still holds the grounds whole, after the person reads the draft, and `gaps.md` says so. Cases that drive another program: none in `apps/desktop/test/settle.test.ts`: the settle's command over a repository, each run awaited; `apps/desktop/test/chain-settlement.test.ts`: values that functions give
location: `apps/desktop/src/daemon/chain/costs-told.ts`, `apps/desktop/src/daemon/chain/settlement.ts`, `apps/desktop/src/daemon/github.ts`, `docs/architecture.md`, `docs/architecture.ko.md`, `apps/desktop/test/chain-settlement.test.ts`
```

### 4. No case fails where the session asked the cost alone loses what it met outside its work

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/src/daemon/daemon-chain-run.ts:796`, `apps/desktop/test/chain-judgments.test.ts`
evidence: executed `agentic mutate` on `daemon-chain-run.ts` in `<clone>`, `left` taken out of the record `runCosts` writes: `chain-judgments.test.ts` and `chain-met-findings.test.ts` pass
```

Why it matters: the issue asks for a case for each role that hands over what it met outside its work. The new session is one more stage that can meet such a defect, and its answer reaches the record by its own line of `runCosts`. The code is right today: in a probe the step stood in the record. With the argument lost, the finding is gone with no word, since the stage finishes and nothing else holds its answer. No case of the two files that run this session through the daemon answers it with a `met:` block.

In the case "puts every `should` off itself", with `metBlock` imported from `./chain-roles`, the orchestrator's answer and the steps:

```ts
    const orchestrator = (prompt: string): string => (givenCosts(prompt) === null ? judges(prompt) : `${metBlock("The orchestrator's finding.", "loses")}\n${settlementBlock(2, "follow-up", "The note is hard to find.", "convenience")}`);
```

```ts
      ["File an issue for a finding outside this work: The orchestrator's finding.", "orchestrator", "left"],
```

The second line stands below the one of the step that keeps. With both in `<fixed>` the case passes, and with `left` taken out it is red.

```aicd
verdict: fixed c6fe3d88f
answer: The round's case is taken as given: the orchestrator's answer holds a `met:` block beside its cost, and the step stands in the record by `orchestrator`. `agentic mutate` on `daemon-chain-run.ts` with `left` taken out of what `runCosts` records is red on that case. Cases that drive another program: `apps/desktop/test/chain-judgments.test.ts` "puts every `should` off itself": the start of the chain stands on the work item `standing` gives, shown reached by the client's first read of it there; the reads of the head, the closes and the status stand on the chain's end, shown reached by `c.chain(a.id, "rested")`
```

## Confirmations

```aicd
confirms: round-3#1
```
What holds: `apps/desktop/src/daemon/chain/met-findings.ts:132-146` ends a finding at its first blank line only where no key stands below that line and a closer is longer than its opener or a fence stays open. The finding's two states are cases of `apps/desktop/test/met-findings.test.ts:140` and `:157`, and the file passes, 45 of 45.

```aicd
confirms: round-3#2
```
What holds: no sentence of `changelog.md`, `gaps.md` or the frame says that a body holds no finding's words. `gaps.md` and the judgment of 2026-12-27 in `frame/plan.md` speak of what a role met outside its work, and `changelog.md:14` says that each defect's title stands in the body.

What matched: a put-off finding is sorted by what it costs. In a chain on a route with no inspection, a finding that `loses` stood in the step that files and a `convenience` in the step that keeps. A finding with no block, with another word, with "convenience (minor)" and with an answer cut off before its block ended went to the step that files. The two steps are parted by finding number (`settlement.ts#putOffSteps`), so two findings of one title stay apart, and each finding put off is in one of the two.

What matched: a judgment taken again. The cases of `apps/desktop/test/chain-judgment-cut.test.ts:255` and `:267` put the record back as the end of the daemon leaves it, and the next run writes the step it owes, asks nothing again and makes one commit. A person's edit that breaks the end of the `grounds:` line leaves no cost, so each finding is filed.

What matched: no judgment loops. `runCosts` stands behind `closingFound`, so a round whose decision stands is asked nothing, and its answer records the decision before the gate is read again. A stopped chain is told to the person as any stopped judgment is, and a delegated merge does not come while the chain has not ended.

What matched: the daemon's reader takes what the bundle asks for. The words of contract rule 25, of the orchestrator's text and of `COSTS` are the same six. The records Owlery writes read in the plugin that runs this repository: the closes are `deferred decision <id>` as before, and the costs stand inside a line whose text no reader of the plugin parses.

What matched: an earlier build. It reads the end of the `grounds:` line as text and the kept step as a step for the person, as `gaps.md` says, and refuses nothing. This build reads an earlier decision with no such end as findings with no cost, finds the step that files them and owes no second one.

What matched: the choices phases 5 and 6 left to the build. The costs at the end of the decision's grounds hold with one source, since the steps are derived from them. The question of the cost alone reuses the settlement's block, so the reader has one form. Its throws on a doubled block are weighed in finding 2.

What matched: the items of `frame/design.md` `## Rule changes` for this part stand in `docs/architecture.md`, `docs/aicd.md` and their Korean editions, and each pair says one thing.

Cases that drive another program:

- `apps/desktop/test/chain-judgments.test.ts` "sorts the `should` findings sent on by": the start of the chain at line 701 stands on the work item the daemon holds, shown reached by `standing`, awaited at line 699; the reads of the record, the closes, the commits and the status at the head stand on the chain's end, shown reached by `c.chain(a.id, "rested")` at line 702
- `apps/desktop/test/chain-judgments.test.ts` "puts every `should` off itself": the start at line 724 stands on the work item the daemon holds, shown reached by `standing` at line 720; the reads of the stages, the prompts, the record, the closes and the status stand on the chain's end, shown reached by `c.chain(a.id, "rested")` at line 725
- `apps/desktop/test/chain-judgments.test.ts` "asks the judgment at a chain's second finding": the start at line 803 stands on the work item the daemon holds, shown reached by `standing` at line 801; the reads of the prompts, the record, the round and the commits stand on the chain's end, shown reached by `rested(c, a.id)` at line 804
- `apps/desktop/test/chain-judgments.test.ts` "asks the orchestrator the cost alone": the start at line 849 stands on the work item the daemon holds, shown reached by `standing` at line 847; the reads of the prompts, the record and the round stand on the chain's end, shown reached by `rested(c, a.id)` at line 850
- `apps/desktop/test/chain-judgment-cut.test.ts` "is committed once where Owlery made it itself": the change of the worktree in `cut` stands on the first daemon having ended, shown reached by `stood.c.chain(a.id, "stopped")` at line 103 and `stood.d.close()` at line 104; the start at line 260 stands on the second daemon being ready, shown reached by `c.message("ready")` at line 116; the reads at the head stand on the chain's end, shown reached by `ended(c, id)` at line 261
- `apps/desktop/test/chain-judgment-cut.test.ts` "is committed once with the step that files": the change of the worktree stands on the first daemon having ended, shown reached by lines 103 and 104; the start at line 280 stands on the second daemon being ready, shown reached by line 116; the reads at the head stand on the chain's end, shown reached by `ended(c, id)` at line 281
- none in `apps/desktop/test/chain-command-stages.test.ts`: the text of a prompt the command prints, which the case awaits; `apps/desktop/test/chain-roles.ts`: the readers of a prompt and the answers of the test's roles; `apps/desktop/test/pull-request.test.ts`: the body's text over a repository whose git calls are awaited; `apps/desktop/test/chain-orchestrator.test.ts`, `apps/desktop/test/chain-prompts.test.ts`, `apps/desktop/test/chain-settlement.test.ts`, `apps/desktop/test/filing-step.test.ts`, `apps/desktop/test/finding-step.test.ts`, `apps/desktop/test/judgment-left.test.ts`, `apps/desktop/test/judgment-records.test.ts`, `apps/desktop/test/put-off-costs.test.ts`, `apps/desktop/test/role-bundle-findings.test.ts`, `apps/desktop/test/role-bundle-review.test.ts`, `apps/desktop/test/role-bundle-texts.test.ts`, `apps/desktop/test/should-weighing.test.ts`: texts and values read in the test's own process

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` The added lines run one more question of a round beside the weighing and the settlement that ask it, and the file holds the run of a chain's judgments.

One subject: `apps/desktop/src/daemon/github.ts` The one added line is the import of the reading that takes the costs off a body, and the file composes that body.

One subject: `apps/desktop/src/daemon/record-blocks.ts` The one added line is a key of a block the file already defines, beside the other kinds and their reader.

One subject: `apps/desktop/test/chain-judgments.test.ts` The added cases run the same judgments of a chain through the daemon, in the state each cost leaves.

One subject: `apps/desktop/test/role-bundle-texts.test.ts` The added lines hold sentences of the orchestrator's text beside the others the file holds.

`case-candidates.mjs --new origin/release/next` printed no line, so no case waits for a word here.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite whole and the lint at the target | `gaps.md` row 1 | the broad run |
| Whether an orchestrator of the built bundle answers the weighing prompt with a `costs:` line that sorts a loss and a convenience apart (S20) | `gaps.md` row 3 | the orchestrator, before the preflight |

## Probes

| Command | Result |
|---|---|
| `<scratch>/keep/head.test.ts` in `<clone>`, `node scripts/test-in-electron.mjs`, two open `should` findings on a route with no inspection | an empty `costs:` line and a finding named twice stop the chain with nothing recorded; no block at all rests it with one step that files both |
| the same state with an orchestrator session that does not start, `<scratch>/keep/base.test.ts` in `<base>` and `<scratch>/keep/head.test.ts` in `<clone>` | `at the base:` the chain rests, no orchestrator starts, and one step files both findings, `at the target:` the chain stops with "The judgment after round 1 failed: the agent did not start." and no decision, step or close is recorded |
| the readers alone, in the first probe's file | `costs:` above `grounds:` reads; a block cut off, another word and "convenience (minor)" leave no cost; an empty `costs:` is refused under `follow-up` and `fix` alike |
| `node <clone>/apps/desktop/scripts/settle.mjs --list` and the same of `<fixed>`, over a temporary repository | the target prints the costs with `exposes`; the code of finding 3 prints the grounds without them |
| `node scripts/test-in-electron.mjs` in `<fixed>` over the probe's file, `settle`, `should-weighing`, `chain-settlement`, `put-off-costs`, `role-bundle-texts` and `record-blocks`; over `chain-judgments` and `chain-judgment-cut`; and over `met-findings` | 115 of 115, 55 of 55 and 45 of 45 pass, with the cases of findings 1 to 4 among them |
| `agentic mutate` on `daemon-chain-run.ts` in `<clone>`, with `chain-judgments.test.ts` and `chain-met-findings.test.ts` | three mutants: `left` taken out survives (finding 4); the guard that asks the cost only where Owlery puts a finding off taken out, and the settlement's prompt for a weighing, are red |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` and `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | five files, judged above; no line |
