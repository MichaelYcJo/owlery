# Review round 11: 1798318086-a-session-writes-no-ruling-in-owlerys-name

```aicd
target: b4e78822bda8279383e75a82a5e49ef67ee6ecd4, fixes 5a01319399f184b9d33c05fb982794f3b19a9df0..b4e78822bda8279383e75a82a5e49ef67ee6ecd4
```

This is the verifying round after the fix pass of round 10. Reviewed as code: `50896959e`, with the code it calls. The text that the merge of `origin/release/next`, `b4e78822b`, brought in was not reviewed. The orchestrator asked for one look at the whole class "the chain goes on while the person's change of the route waits", so finding 1 is about the class and not about one more moment. The probes ran in a clone at the target. Carried and not read again: the closes of rounds 6 to 9, whose code the range leaves alone.

Two `must` findings stand. The close of round 10's finding 1 holds for the working agent it names. The limit that `gaps.md:90` names has the same harm, and one change in one place closes it with the rest of the class. Beside it, four older cases of the suite fail at the target since `8066a6517`. Round 10 read that commit and missed them.

## Findings

### 1. The chain goes on at the old route in every other case where the changed one stays uncommitted, and opens a pull request the person chose not to open

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-chain-run.ts:415`, `docs/architecture.md:618`, `docs/architecture.ko.md:618`, `apps/desktop/test/chain-branch-name.test.ts:132`, `agentory/threads/1798318086-a-session-writes-no-ruling-in-owlerys-name/frame/design.md:63`, `agentory/threads/1798318086-a-session-writes-no-ruling-in-owlerys-name/frame/design.md:64`, `agentory/threads/1798318086-a-session-writes-no-ruling-in-owlerys-name/gaps.md:90`
evidence: executed `node scripts/test-in-electron.mjs` over `test/test_tmp_route_class.test.ts`, `test/test_tmp_route_pane.test.ts` and `test/test_tmp_route_second.test.ts`, each case at the target and with the change below (*Probes*)
recurs: round-10#1
```

The method shared with round 10's finding 1 is `ChainRunSubject.runChain`.

Why it matters: `docs/architecture.md:618` opens "A route the person changes in the work item's view is committed before the next step owed is read". `runChain` asks for that commit and then goes on, except where a session works. In each probe below the person had changed the route to "leave it on the branch" at a cleared head, and then started the chain.

| Why the change waits | At the target | With the change below |
|---|---|---|
| Git refuses its commit, as where a signer refuses or another git holds the index | `pr create`, "Pull request #1 is open." | "The chain stopped: your change of the work item's route was not committed: error: the signer refuses." No call of `gh` |
| `routing.md` holds a change Owlery did not write | the same | the chain stops and names the file |
| A broad gate of the worktree stands with no agent at work | the same | the chain stops and says that the gate runs or waits for its turn |
| A pane's stage stands while its session waits for the person | the same | the chain stops and says that a pane runs a stage |
| The person changes the route again while git commits the first change, before a round that the second one leaves out | the round runs, and the second change is committed after it | the second change is committed before any stage, and no round runs |

What the person sees at the target: before the start, the view says "Your change of the route was not committed: …. Owlery tries again." While the chain runs, that sentence gives way to "a stage of the work item's chain is running", and then a pull request is open on GitHub. The chain never says that it went on at the old route. A pull request can be closed again, but others have been told of it by then.

A `must` of this work and no limit, for three reasons:

- The harm is the one round 10 made a `must`, and here no moment has to be met. The refusal and the edited file last until somebody acts, so each start of the chain does it.
- The second row is new with this work. Before `85fd632b7` the change was committed over the edited file. That commit wrote the sentence "the chain goes on at the route HEAD holds", which contradicts the rule's opening. The issue does not ask for it.
- The branch's new name stops the chain in the first two of these cases (`daemon-word.ts#WordSubject.commitName`), two lines further down in `runChain`.

This closes the class, because the chain asks one question after the commit: does a change still wait? Every way in which `routeCommitted` can leave the change ends there. The turn opens again where a session works, where a later change was stored meanwhile, and where the top of the turn ends the run (the daemon closes, the work item merged, or nothing runs in it any more). In every other case the chain stops with the reason. Two moments stay outside, and both are limits. A change stored after the turn has read the head is taken at the next turn, as at every running stage. One made while the pull request stage runs is `gaps.md:89`.

The chain does not start by itself once the change is committed after such a stop. The person starts it again, as after a name that was not committed.

The lines go into `daemon-route.ts`, which grows from 569 lines to 587. `daemon-chain-run.ts` stays at 995: three lines take the place of three.

```ts
// apps/desktop/src/daemon/daemon-route.ts, above the comment of `routeCommitted`
  /**
   * Commits the person's change of the route for the work item's chain, at the
   * top of its turn (`daemon-chain-run.ts#ChainRunSubject.runChain`), and
   * answers whether the chain goes on, as where no change waits any more,
   * reads its turn again, or stops, with the sentence, so no step is read at
   * the route the head holds while the person's change waits. The turn is read again where a session began to
   * work, where a later change was stored while this one was committed, and
   * where the top of the turn ends the run: the work item merged or runs nothing any more.
   */
  async commitForChain(held: Held): Promise<{ is: "goes on" | "turns" } | { is: "stops"; says: string }> {
    const committed = await this.commitRouteChange(held, true);
    const item = this.store.workItem(held.item.id)?.item;
    if (item === undefined || item.routeChange === null) return { is: "goes on" };
    if (committed || this.closed || this.works(item.id) || this.whyNoRun(item.id) !== null || item.pullRequest?.state === "merged") return { is: "turns" };
    const waits = routeOwed(item, () => ({ chain: false, works: false, paneStage: this.paneStageOf(item), recordsLeft: recordsLeft(item) }));
    return { is: "stops", says: `your change of the work item's route was not committed: ${waits?.why ?? "Owlery could not read the worktree"}` };
  }

// apps/desktop/src/daemon/daemon-chain-run.ts, line 100
  route: Pick<RouteSubject, "commitForChain" | "routeModelsOf">;

// apps/desktop/src/daemon/daemon-chain-run.ts, in place of lines 415 to 417
        const routed = await this.route.commitForChain(opened.held);
        if (routed.is === "stops") throw new ChainStop(routed.says);
        if (routed.is === "turns") continue;

// apps/desktop/src/daemon/daemon-chain-run.ts, the comment at lines 247 and 248, from "(`daemon-route.ts" on
   * the work item's view that no commit holds yet (`daemon-route.ts#RouteSubject.commitForChain`), waits for a session that began to work meanwhile, and stops where that change stays uncommitted,

// apps/desktop/test/chain-branch-name.test.ts, in place of the case at line 132
  it("stops the chain before any stage where it is a change of the route that waits instead, over a change Owlery did not write, naming the file, with nothing of either committed (#2037 S18)", async () => {
    const { c, id, repo, worktree, started } = await declared();
    onOwlChain(repo);
    const edited = `${atHead(worktree, ROUTING)}\nA pane's session wrote this.\n`;
    write(worktree, ROUTING, edited);
    const why = `${ROUTING} holds a change Owlery did not write: commit the file, or take out that change alone, since the file can also hold what Owlery wrote there for you`;
    const waits = (): Promise<true> => c.until(() => (c.workItem(id)?.routeOwed?.waits === "retry" && c.workItem(id)?.routeOwed?.why === why ? true : undefined));
    expect(await c.asked({ type: "changeRoute", requestId: 71, workItemId: id, route: { route: "inspection", destination: "pull-request" }, grounds: "One heading changes." })).toEqual({ type: "done", requestId: 71 });
    await waits();
    expect(await c.startChain(id)).toBe("done");
    expect(await c.chain(id, "stopped")).toMatchObject({ says: `The chain stopped: your change of the work item's route was not committed: ${why}.`, stages: [] });
    expect([started, subjects(worktree), readFileSync(join(worktree, ROUTING), "utf8")]).toEqual([[], ["feat: greet", DECLARED], edited]);
    await waits();
  });

  it("stops the chain at a cleared head where git refuses the commit of a change to leave the branch unmerged, or a broad gate of the worktree holds it, and opens no pull request; the next start commits it (#2037)", async () => {
    const stood = await standing(cleanups, ["Cleared work"], { world: clearedWork, roleAdapter: roles({ proofer: clean }), wordPassMs: 60_000 });
    const { c, d, gh, made } = stood;
    const { id, worktree } = stood.workItems[0]!;
    onOwlChain(made.repo);
    const cleared = head(worktree);
    const stops = async (why: string): Promise<void> => {
      expect(await c.startChain(id)).toBe("done");
      const says = `The chain stopped: your change of the work item's route was not committed: ${why}.`;
      await c.until(() => (c.workItem(id)?.chain?.state === "stopped" && c.workItem(id)?.chain?.says === says ? true : undefined));
      expect([head(worktree), gh.calls()]).toEqual([cleared, []]);
    };
    const gone = refusing(made.repo);
    expect(await c.asked({ type: "changeRoute", requestId: 71, workItemId: id, route: { route: "whole", destination: "stop" }, grounds: "Keep the branch." })).toEqual({ type: "done", requestId: 71 });
    await c.until(() => (c.workItem(id)?.routeOwed?.waits === "retry" ? true : undefined));
    await stops(SIGNER_REFUSES);
    gone();
    const gate = await d.turnGiver().ask({ folder: worktree, name: "the broad gate", place: "gate", alone: true }).turn;
    await stops("the worktree's broad gate is running or waits for its turn");
    gate?.end();
    expect(await c.startChain(id)).toBe("done");
    await c.chain(id, "rested");
    expect([subjects(worktree).includes(ROUTE_CHANGE_SUBJECT), gh.calls()]).toEqual([true, []]);
  });

  it("commits a second change of the route the person made while the chain committed the first, before any stage, so no round of the first one's route runs (#2037)", async () => {
    // The clock runs, since the store tells two changes apart by their time.
    const { c, id, made, repo, worktree } = await declared({ wordPassMs: 60_000, now: Date.now });
    onOwlChain(repo);
    const gone = refusing(repo);
    const change = (requestId: number, route: string, grounds: string) => c.asked({ type: "changeRoute", requestId, workItemId: id, route: { route, destination: "stop" }, grounds } as Parameters<typeof c.asked>[0]);
    expect(await change(71, "whole", "Keep the branch.")).toEqual({ type: "done", requestId: 71 });
    await c.until(() => (c.workItem(id)?.routeOwed?.waits === "retry" ? true : undefined));
    gone();
    const held = heldGit(cleanups, made.base, `case "$*" in *commit*"${ROUTE_CHANGE_SUBJECT}"*) true ;; *) false ;; esac`);
    expect(await c.startChain(id)).toBe("done");
    await c.until(() => (held.waiting() ? true : undefined));
    expect(await change(72, "inspection", "One heading changes.")).toEqual({ type: "done", requestId: 72 });
    held.release();
    await c.chain(id, "rested");
    expect(subjects(worktree)).toEqual(["feat: greet", DECLARED, ROUTE_CHANGE_SUBJECT, ROUTE_CHANGE_SUBJECT, ...TO_THE_VERDICT.slice(1)]);
  });
```

The texts that change with it:

- `docs/architecture.md:618`, in place of "the change of the route waits, the work item's view names the file, and the chain goes on at the route HEAD holds": "the change of the route waits and the work item's view names the file. The daemon's chain takes no step while the change waits: it waits for a session that works, and stops with the reason where git refuses the commit, where the file holds such a change, or where a pane's stage or a gate of the worktree stands."
- `docs/architecture.ko.md:618`, in place of "경로의 바뀜이 기다리고, 작업 화면이 그 파일을 말하며, 체인은 HEAD에 있는 경로대로 나아갑니다": "경로의 바뀜이 기다리고, 작업 화면이 그 파일을 말합니다. 바뀜이 기다리는 동안 데몬의 체인은 다음 단계로 나아가지 않습니다. 일하는 세션이 있으면 그것이 끝나기를 기다리고, git이 커밋을 거절하거나 파일에 그런 바뀜이 있거나 칸의 단계나 워크트리의 전체 검사가 서 있으면 까닭을 말하고 멈춥니다."
- `frame/design.md:63`, S17, "The chain goes on at the route the head holds": "The chain goes on at the route the head holds where no change of the route in the view waits".
- `frame/design.md:64`, S18, its last sentence: "The daemon's chain stops at a name and at a change of the route that waits so, as it does each where git refuses the commit."
- `gaps.md:90`: the bullet goes.
- `changelog.md`, after the sentence that ends "until then": "Where Owlery cannot commit your change, as where git refuses it, the chain stops and says why, and opens no pull request."

```aicd
verdict: fixed 3d2a724e6
answer: The round's shape: `commitForChain` asks after the commit whether a change still waits, and the turn opens again or the chain stops with the reason. Three things differ from the paste-ready text. The sentence of the stop also tells the person to start the chain again. The start for the merge of the base is refused while a change waits (`daemon-chain-start.ts#ChainStartSubject.beginChain`), since a chain stopped there would stay stopped once the change was committed. A change to the direct route taken in the chain's turn stops the chain, which had declared a directory and run the whole route. The paths out of `commitForChain`: no change waits, held by `chain-route-change.test.ts`; the direct route, held by "stops the chain where the person changed the route to the direct one"; a later change, held by "commits a second change of the route"; a session at work, held by "holds a change of the route for a session"; a refusal of git and a gate, held by "stops the chain at a cleared head"; a file somebody else changed, held by "stops the chain before any stage where it is a change of the route that waits instead". A run that ends, an archived or a merged work item, a pane's stage and records a stage left have no case that asks for them here: the first three open the turn again and end at its top, and the last two take the path of the gate, read and not run. The texts the finding names are changed. `gaps.md` *Not done* holds the chain in a pane, which still goes on at the old route. Cases that drive another program: `apps/desktop/test/chain-branch-name.test.ts` "stops the chain before any stage where it is a change of the route that waits instead": the start stands on the refused try, shown reached by the wait in `waits`, and the reads on the stopped chain; "stops the chain at a cleared head": each start stands on the wait for `routeOwed` or on the chain's sentence before it, and the reads on that sentence or on the chain at rest; "commits a second change of the route": the second change stands on the held commit of the first, shown reached by the wait on `held.waiting`, and the read on the chain at rest; "stops the chain where the person changed the route to the direct one": the change stands on the turn that asks for the commit, shown reached by the wait on `asked`, and the reads on the stopped chain; `apps/desktop/test/daemon-bring-up.test.ts` "starts no chain for the merge of the base while a change of the route waits": the change stands on the held test of the merge, the release on the refused try, and the reads on the answer to `readLists`
```

### 2. Four cases of the suite fail since the bring-up of the base refuses a work item whose merge the person keeps

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-chain-start.ts:393`, `apps/desktop/test/chain-start-beside.test.ts:104`, `apps/desktop/test/chain-start-beside.test.ts:137`, `apps/desktop/test/chain-start-beside.test.ts:155`, `apps/desktop/test/daemon-wait-stop.test.ts:81`
evidence: executed `node scripts/test-in-electron.mjs` over `test/test_tmp_orig_chain_start_beside.test.ts` and `test/test_tmp_orig_daemon_wait_stop.test.ts`, copies of the two files as the target holds them; then the two files with the change below
regression: round-9
```

The unit is the refusal in `ChainStartSubject.beginChain` that the fix pass after round 9 made with `8066a6517`. The frame says nothing of the bring-up's start. The fix added that a start for the merge of the base is refused where the person does not give Owlery the merge. The defect comes from the fix, which left older cases that ask for that start in work items without that choice.

Why it matters: the broad gate fails at this head, and so does the check on the pull request. The four cases hold what two starts of one chain do to each other (#2026) and that a stop is refused behind such a start (#1248). They fail before they reach it, with "You took the merge of the pull request back, so Owlery merges nothing into the branch for it."

The product is right, since the watch asks for this start only where the person chose the merge. So the cases give the merge first. With these lines all of them pass.

```diff
diff --git a/apps/desktop/test/chain-start-beside.test.ts b/apps/desktop/test/chain-start-beside.test.ts
--- a/apps/desktop/test/chain-start-beside.test.ts
+++ b/apps/desktop/test/chain-start-beside.test.ts
@@ -58,6 +58,13 @@ function crossing(d: Daemon, worktree: string) {
   return { refused };
 }
 
+/** Gives Owlery the merge of the first work item, as a choice of the person's whose commit stands, since the bring-up starts for no other work item. */
+const givesMerge = (d: Daemon): void => {
+  const { store } = d["parts"];
+  const at = store.setRoute(1, { route: "whole", destination: "merge" }, "Merge it once it is green.")?.item.routeChange?.at;
+  if (at !== undefined) store.routeWritten(1, at);
+};
+
 const RUNS_SAYS = "The chain of work item 1 is already running.";
 
 /**
@@ -75,6 +82,9 @@ async function restedAtEnd() {
   const roleAdapter = roles({ proofer: clean }, { work: (_cwd: string, _prompt: string, given?: { role: string }) => (armed && given?.role === "inspector" ? ((inspects = true), held) : undefined) });
   const stood = await delegated(cleanups, { world: mergedWork, roleAdapter });
   onOwlChain(stood.made.repo);
+  // The view takes the merge into `release/x`, which is no default branch of the clone.
+  git(stood.made.repo, "update-ref", "refs/remotes/origin/main", "main");
+  git(stood.made.repo, "symbolic-ref", "refs/remotes/origin/HEAD", "refs/remotes/origin/main");
   const { d, url } = await stood.start();
   const c = await client({ url, d }, cleanups);
   await c.message("ready");
@@ -104,7 +114,7 @@ describe("a start of a chain that the bring-up of its branch to the base runs al
   it("is refused after a change of the route, stores nothing over the chain, which no list says stopped, and the daemon that ends meanwhile leaves a chain the next one goes on with (S10)", async () => {
     const { c, d, runDir, start, beside, listed, inspects, release } = await restedAtEnd();
     const from = c.messages.length;
-    await beside("the person's change of the work item's route", { type: "changeRoute", route: { route: "inspection", destination: "pull-request" }, grounds: "The change is small." });
+    await beside("the person's change of the work item's route", { type: "changeRoute", route: { route: "inspection", destination: "merge" }, grounds: "The change is small." });
     expect([storedChain(runDir)?.state, d["chains"].size]).toEqual(["running", 1]);
     await until(() => (inspects() ? true : undefined), "the inspector of the one run");
     await c.until(() => (listed(from).at(-1) === "running" ? true : undefined));
@@ -138,6 +148,7 @@ describe("a start of a chain that the bring-up of its branch to the base runs al
     const { c, d, runDir, url, workItems } = await standing(cleanups, ["Cleared work"], { world: settledWork });
     const other = await client(url, cleanups);
     await other.message("ready");
+    givesMerge(d);
     const { store, chainStart } = d["parts"];
     let ends = (): void => {};
     Object.assign(chainStart, { runChain: () => new Promise<void>((resolve) => (ends = () => (d["chains"].delete(1), resolve()))) });
@@ -157,6 +168,7 @@ describe("a start of a chain that the bring-up of its branch to the base runs al
     const { worktree } = workItems[0]!;
     write(worktree, `${DIRECTORY}/decisions.md`, withNoBatch("", "The person chose the route in the form, and the route runs no design stage."));
     commitAll(worktree, "chore: record a batch with no question");
+    givesMerge(d);
     const { store, chainStart, usageHold, prerequisites } = d["parts"];
     // The run of each start is the case's: it ends once the case has read what stands beside it.
     let ends = (): void => {};
diff --git a/apps/desktop/test/daemon-wait-stop.test.ts b/apps/desktop/test/daemon-wait-stop.test.ts
--- a/apps/desktop/test/daemon-wait-stop.test.ts
+++ b/apps/desktop/test/daemon-wait-stop.test.ts
@@ -81,6 +81,10 @@ describe("a person's stop of a chain that waits for the work its build is built
   it("is judged behind a start the watch makes for the merge of the base, outside the queue of changes, so the chain that started runs on and the stop is refused (S11)", async () => {
     const { c, made, worktree, stop, word, daemon } = await waiting(cleanups);
     const at = head(worktree);
+    // The bring-up starts for no work item whose merge the person keeps.
+    const { store } = daemon["parts"];
+    const given = store.setRoute(1, { route: "whole", destination: "merge" }, "Merge it once it is green.")?.item.routeChange?.at;
+    if (given !== undefined) store.routeWritten(1, given);
     // The start's read of the paths no commit holds, one of its checks.
     const starting = heldGit(cleanups, made.base, `case "$*" in "--no-optional-locks status "*" -z --untracked-files=all") true;; *) false;; esac`);
     const bringsUp = daemon["parts"].chainStart.startBringUp(1, { name: "main", commit: git(made.repo, "rev-parse", "main").trim() });
```

```aicd
verdict: fixed 02380b9c5
answer: The diff of the record as it stands. A search for `startBringUp`, `beginChain` and `delegatedMerge` over the test files finds no other case that asks for such a start or merge without the choice: `daemon-bring-up.test.ts` and its neighbours take their work items from `bring-up-world.ts` and `merge-pass-world.ts`, which store the merge as given, and `release-merge.test.ts` hands `stands` to each call. Cases that drive another program: `apps/desktop/test/chain-start-beside.test.ts` "is refused after a change of the route", whose change alone names another destination, and none in the other changed cases, which store the choice before anything runs
```

## Confirmations

```aicd
confirms: round-10#1
```
What holds: a change of the route that a session holds back makes the turn open again, and `turnOpens` waits there for that session. It cannot spin: the check after the commit and the wait at the top of the turn read the same function, `works`, so the next turn either waits or finds that the session has ended and tries the commit again, with git awaited. It does not wait for good: the wait is asked again at each broadcast of the lists, at a session's end and at the daemon's close, and lasts as long as an agent works, as for the branch's new name. Meanwhile the chain says what it waits for. Read, and the case at `chain-branch-name.test.ts:199` ran green with the change of finding 1 too.

What matched: the harm of the limit at `gaps.md:90` before this work. Its sentence "This stood before this work" is true for git's refusal, for a pane's stage and for a gate. The bullet leaves out the edited file, which is new with this work.

What matched: the changelog's lines. "The base is not merged into the branch where you took the merge back before Owlery began to merge it" and the line on an amended commit each say what the code does, the push of the Changes tab among it. "Owlery commits it once the agent has stopped, and starts no further step of the work item until then" holds for the daemon's chain. In a chain that a pane's session runs, that session takes the steps and not Owlery.

What matched: the merge `b4e78822b`. Git shows no text in it that neither side holds. Each sentence of both editions of `docs/architecture.md`, `docs/aicd.md` and `docs/product.md`, and of `docs/testing.md` and `docs/roadmap.md`, stands as often as the two sides and their base give it.

What matched: the case-candidates line `paired titles 20/28` of `chain-branch-name.test.ts:180` with `chain-branch-name.test.ts:199`. Both cases stand. One holds the branch's new name, which `commitName` commits, and the other the change of the route, which another commit before it holds. The second failed before `50896959e`, where the first passed.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` holds the turns of a running chain, and the line added is one of the turn's order. Finding 1 moves its judgment to `daemon-route.ts`.

One subject: `apps/desktop/src/daemon/daemon-chain-start.ts` holds the start of a chain, and the range adds nothing to it.

One subject: `apps/desktop/test/daemon-bring-up.test.ts` holds the bring-up of a branch to its base, and the range adds nothing to it.

One subject: `apps/desktop/test/daemon-release-close.test.ts` holds the close of a release, and the range adds nothing to it.

Cases that drive another program:

- `apps/desktop/test/chain-branch-name.test.ts` "holds a change of the route for a session that began to work": the chain's start stands on the failed first commit, shown reached by the wait for `routeOwed`; the session's start on the held read of the head's routing, shown reached by the wait for it; the first reads on the chain's sentence that it waits; the last ones on the chain at rest

## Nits

None.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite at the head. The last broad gate ran at `bf6c5fcfa`, before `8066a6517` | `trail/gate.md` | the broad run |

## Probes

Each file ran with `node scripts/test-in-electron.mjs <files>` from `apps/desktop` of a clone, on real git and with a stand-in for `gh`. The change of finding 1 stood in the clone behind a switch that each case set.

| Command | Result |
|---|---|
| `test/test_tmp_route_class.test.ts`: a cleared head, a change to "leave it on the branch", and the chain's start, once with a signer that refuses, once with a foreign line in `routing.md`, once with a broad gate that holds its turn | `pr create` runs in all three; with the change the chain stops in all three with the reason, and no call of `gh` runs |
| the same file, the signer signs again and the chain is started again | the change is committed and no pull request is opened |
| `test/test_tmp_route_pane.test.ts`: the same with a pane's review stage whose session waits for a permission | `pr create` runs; with the change the chain stops |
| `test/test_tmp_route_second.test.ts`: a second change stored while the commit of the first is held in the chain's turn | round 1 runs and the second change is committed after it; with the change both are committed first and no round runs |
| `test/test_tmp_orig_chain_start_beside.test.ts` and `test/test_tmp_orig_daemon_wait_stop.test.ts`, the target's files | three cases of the first and one of the second fail |
| `test/chain-start-beside.test.ts` and `test/daemon-wait-stop.test.ts` with the change of finding 2 | pass |
| `test/chain-branch-name.test.ts` with the cases of finding 1, and `test/test_tmp_branch_name_asis.test.ts`, the same file without the change to the source | all pass with the change; without it the three cases of finding 1 fail |
| With the change of finding 1: `chain`, `chain-routing`, `chain-route-change`, `chain-pull-request`, `chain-pull-request-merge`, `chain-pane`, `chain-session-away`, `chain-merged-meanwhile`, `chain-turn`, `daemon-loose-records`, `daemon-new-inspection`, `daemon-route-commit`, `daemon-route-commit-panes`, `daemon-word-panes`, `daemon-bring-up`, `daemon-stay-persons`, `daemon-release-settle` and `watch-merge-waits` | pass |
