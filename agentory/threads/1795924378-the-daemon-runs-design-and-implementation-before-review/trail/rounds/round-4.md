# Review round 4: 1795924378-the-daemon-runs-design-and-implementation-before-review

```iadd
target: b03d2031, fixes b97024ca..b03d2031
```

This is the verifying round after the fix pass over round 3. Its target is the fix pass's diff, `b97024ca..b03d2031`, read in a clone made for the round at `b03d2031`. The code changed in one commit, `4244d960`: `Daemon#sessionsIdle` takes a `held` callback, `Daemon#runChain` passes the choice of the chain's line as that callback, and `test/chain-handover.test.ts` gains a window in the case at `:547` and two cases, at `:579` and `:611`. `2cf23ad9` adds two rows to `gaps.md` *Not verified*, and `b03d2031` closes round 3's finding. The range holds no merge of the base.

The owner directed a narrow scope. The round answers round 3's finding at the target, runs round 3's probes (c1) and (c2) again, and shows the fix's cases red with the fix reverted. It reviews the fix's code for a defect it brings, above all a loop or a repeated write from the line being chosen at each ask, and whether the wait still ends in each way it ended before. It judges whether a wait held only by something the close does not end ends at the close without the close arm of the wait. It reviews nothing else, and raises nothing on the wording of a record no later step acts on.

Round 3's coordinates were carried, not searched again: `Daemon#sessionsIdle` (`daemon.ts:5076`), the wait in `#runChain` (`:5374`), `#chainSet` (`:5268`), `#broadcastInbox` (`:6375`) and `chain.ts#paneWorksSays`. Probes (c1) and (c2) were written again from round 3's probe file. Every verdict below was reached again at the target. Of the work item's records, the round read the diff of `gaps.md` over the range, *Scope* item 6 of `frame/design.md`, and round 3's record. The owner's scope left out the whole read of the other records, which `## Not judged` names.

## Findings

### 1. No case holds the close's own end of the chain's wait, and a wait that a headless session alone holds outlives the close without it

```iadd
severity: should
location: `apps/desktop/test/chain-handover.test.ts:611`, `apps/desktop/src/daemon/daemon.ts:5079`, `apps/desktop/src/daemon/daemon.ts:5087`
evidence: executed `sh heavy.sh node scripts/test-in-electron.mjs test/test_tmp_round4.test.ts test/chain-handover.test.ts -t "probe \(d\)|ends the wait when the daemon closes"` in the clone's `apps/desktop`, once with `daemon.ts:5087` removed and once with `!this.closed` removed from `daemon.ts:5079`; executed the paste-ready case below at the target and under each removal; read `apps/desktop/src/daemon/daemon.ts:1194-1239`, `:3295-3317`, `:3325-3330`, `:4732-4734`, `apps/desktop/src/daemon/adapters/fake.ts:121-127`
```

Why it matters: a wait that a headless session of the work item alone holds ends at the daemon's close only through the close arm of `sessionsIdle`, and no case holds that arm. The fix pass reported that the mutants removing `closes.then(ask)` and `!this.closed` survive. Its answer says the case at `chain-handover.test.ts:611` holds the close's end through the pane's exit, and not through the arm. This round finds that account true, and finds that the arm is the only path that ends such a wait.

`works` counts a headless session of the work item that works (`daemon.ts:4733`), and *Scope* item 6 names `Daemon#works`. A person's role session, started through `startRoleSession`, is such a session. The close does not change a headless session's state. It enters the session in the ledger and stops its run (`daemon.ts:1211-1216`), and `enter` sets no state (`:3325-3330`). A headless session's change goes through `headlessChanged`, which does not call `broadcastInbox` (`:3295-3317`), so nothing else asks the wait. The close then waits for every chain's run (`:1239`).

Probe (d) started such a role session and held it working while the chain waited with the pane's line. At the target the close ended in 1 ms. With `daemon.ts:5087` removed, the close had not ended after 10 s, and with `!this.closed` removed from `:5079` it had not either. The case at `:611` passed under both removals. Without `!this.closed`, the close's ask also calls the `held` callback the fix added, after the close. The release ships the arm in place, so the code is right at the target. The gap is that the fix changed `ask`, and the suite stays green where an edit of `ask` takes the arm out. A daemon whose close never ends is what that edit would ship.

The arm was made by a build phase, and the fix pass's close holds, so this finding takes no `regression:` line.

The case below goes after the case at `:611`, in the group "a pane that works holds the next stage". Executed: green at the target; red under each removal, at the bound's rejection, "the close did not end the wait".

```ts
  it("ends at the daemon's close a wait that a headless session of the work item alone holds, which the close leaves working", async () => {
    let release = (): void => {};
    const held = new Promise<void>((resolve) => (release = resolve));
    const holds = "Hold the worktree.";
    // The role session's work never ends and the fake's stop leaves it working, so no change of a session asks the wait at the close: only the close's own ask ends it.
    const crafter = (cwd: string, prompt: string): void | Promise<void> => (prompt.includes(holds) ? new Promise<void>(() => {}) : builds(cwd, prompt));
    const { adapter, started } = noted(handed({ frame: () => ({ held }), crafter }));
    const { c, d, hand, runDir } = await handing(adapter);
    const id = await hand("inspection");
    await c.until(() => (started.length === 1 ? true : undefined));
    await d.startRoleSession(id, holds, { role: "crafter", stage: "build" });
    release();
    await c.until(() => (c.workItem(id)?.chain?.says === paneWorksSays() ? true : undefined));
    let bound: NodeJS.Timeout | undefined;
    await Promise.race([d.close(), new Promise<never>((_, reject) => (bound = setTimeout(() => reject(new Error("the close did not end the wait")), 5_000)))]);
    clearTimeout(bound);
    const stored = (JSON.parse(readFileSync(join(runDir, "repositories.json"), "utf8")) as { repositories: { workItems: { id: number; chain: Chain | null }[] }[] }).repositories.flatMap(({ workItems }) => workItems).find((item) => item.id === id)?.chain;
    expect([stored?.state, stored?.says, stored && kinds(stored), started.map(({ role }) => role?.role)]).toEqual(["running", paneWorksSays(), ["frame"], ["framer", "crafter"]]);
  });
```

Precondition: the role session's prompt holds the text it was given, since `withScratch` adds the scratch folder's lines to it and does not replace it. `builds` is already imported in the file. A close that hangs under a removal also holds the file's `afterEach` past its hook timeout, which the run reports as a second error.

## Confirmations

```iadd
confirms: round-3#1
```
What holds: the chain's line follows whichever of a session and the setup still holds the chain. `runChain` passes the choice of the line to `sessionsIdle` as `held` (`daemon.ts:5374-5379`), and `ask` calls it at each ask that finds the wait held, the first ask among them (`:5079-5081`). Executed, probe (c1) at the target: with both holding, the line read `paneWorksSays()`; after the session's Stop with the setup `running`, it read `paneWorksSays(command)`. Probe (c2): with the setup alone holding, then a session working, the line read `paneWorksSays()`; after the setup `succeeded` with the session working, it still read `paneWorksSays()`. Executed, with `daemon.ts` reverted to `b97024ca`: the case at `chain-handover.test.ts:547` failed at `:572` and the case at `:579` at `:600`. With the wait at `:600` taken out, the case at `:579` failed at the assertion that stands at `:605` in the commit. At the target the group's five cases pass.

What matched, the fix against a loop of writes. Read: `held` writes only where the sentence changed. Its `chainSet` ends in `broadcastInbox` (`daemon.ts:5276`), which asks every wait again (`:6380`); the second ask of this wait finds the sentence equal and writes nothing. `RepositoryStore#setWorkItem` assigns the fields before it writes the file (`repositories.ts:547-548`), so a write that throws still leaves the sentence equal, and the second ask ends the recursion there too. Each other wait's `held` reads its own work item, so two waits do not write each other's lines. Executed: probes (c1) and (c2) counted the inbox messages of a quiet second in each steady wait, 0 each time. The sentences the line took across every inbox message changed once per change of holder.

What matched, the ways the wait ends. Read: the fix adds `held()` to the held branch of `ask` alone, and leaves its resolve, its place in `idleWaits` and the close arm as they stood. Executed: the group's cases for a session's end (`:501`), the setup's end (`:525`), both (`:547`), and the close with a pane (`:611`) pass at the target. Probe (d) ended the close in 1 ms with a headless session holding. Probe (e) ended a headless session that alone held the wait; the chain went on, its build running 2835 ms after the session's end. `## Not judged` names what asked it.

What matched, the fix pass's other claims. Executed: the case at `:611` passed with `daemon.ts:5087` removed and with `!this.closed` removed, as the fix pass's answer says. Executed: `node apps/desktop/scripts/tests-reading.mjs apps/desktop/src/daemon/daemon.ts apps/desktop/test/chain-handover.test.ts` listed 26 test files besides this round's probe file, the count of the first row `2cf23ad9` adds to `gaps.md`. Read: the diff of `gaps.md` over the range adds two rows to *Not verified* and takes no line out. Read: the `agentic mutate` run the answer reports, with 0 surviving over the new lines, was not run again; a mutation score licenses *tested*, never *safe*.

What matched, the new cases against their group. Read: the case at `:579` holds the order no other case of the group holds, the setup first and then a session. The case at `:547` holds the other order in its new window. The case at `:611` holds the close's end where a pane holds the wait. *Scope* item 6 states each of them.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The broad gate, the typecheck and the whole suite; the suite stands `unverified` (contract rule 2), with the 26 test files of `gaps.md`'s row of the fix pass of round 3 | `node scripts/gate.mjs` | the orchestrator's broad run |
| The whole read at the target of `routing.md`, `frame/plan.md`, `frame/questions.md`, `changelog.md`, `pr.md` and the sections of `frame/design.md` but *Scope* item 6, which the proofer's definition asks of every round; the owner's scope in the spawn prompt left it out, and the round followed that narrowing (contract rule 3) | `agentory/threads/1795924378-the-daemon-runs-design-and-implementation-before-review/` | the orchestrator, or the inspector's read |
| What asks a wait after a headless session's end: `headlessChanged` does not call `broadcastInbox` (`daemon.ts:3295-3317`), so the end of a role session that alone holds the wait asks it at the next broadcast of another change, 2835 ms later in probe (e). Whether such a broadcast always comes was not established. The docstring of `sessionsIdle` (`:5075`) says each change of a session's state ends in `broadcastInbox`. This predates the fix pass and stands outside its diff | `Daemon#headlessChanged`, `Daemon#sessionsIdle` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `sh heavy.sh node scripts/test-in-electron.mjs test/test_tmp_round4.test.ts` in the clone's `apps/desktop`, probes (c1) and (c2) | (c1): both holding, the line read `paneWorksSays()`; after the session's Stop with the setup `running`, `paneWorksSays(command)`; 0 inbox messages in a quiet second of each steady wait. (c2): both holding, `paneWorksSays()`; after the setup `succeeded` with the session working, `paneWorksSays()`; 0 inbox messages in a quiet second. Each chain ended `rested` with frame, build, gate and inspection |
| the same file, `-t "probe \(d\)\|probe \(e\)"` | (d): with a role session of the work item held working and the chain waiting, `d.close()` ended in 1 ms. (e): the role session finished, and the chain's line turned to "The build of phase 1 is running." 2835 ms later |
| `daemon.ts:5087` removed, then `-t "probe \(d\)\|ends the wait when the daemon closes"` over the probe file and `test/chain-handover.test.ts` | exit 1: probe (d)'s close had not ended after 10 s; the case at `chain-handover.test.ts:611` passed |
| `!this.closed` removed from `daemon.ts:5079`, the same run | exit 1: probe (d)'s close had not ended after 10 s; the case at `:611` passed |
| `daemon.ts` reverted to `b97024ca`, then `test/chain-handover.test.ts -t "a pane that works holds the next stage"` | exit 1: failed at `:572` and `:600`; the cases at `:501`, `:525` and `:611` passed |
| the same revert, with the wait at `:600` replaced by a 600 ms sleep, `-t "says the session's sentence once a session starts working"` | exit 1: failed at the assertion standing at `:605` in the commit |
| the target, `test/chain-handover.test.ts -t "a pane that works holds the next stage"` | exit 0: 5 cases passed |
| finding 1's case added after `:611`, at the target and then under each of the two removals above | exit 0 at the target; exit 1 under each removal, at "the close did not end the wait" |
