# Review round 1: 1798691977-the-suites-waits-cost-no-machine-time

```aicd
target: ddd713851 against origin/release/next
```

Phases 1 and 2, #2221. Phases 3 and 4 are not in this target.

## Findings

### 1. Four waits still give one bound of 30 s to three to eight stages of a chain, two of them in files that #2221 names

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/test/chain-start.test.ts:257`, `apps/desktop/test/daemon-prerequisites.test.ts:283`, `apps/desktop/test/daemon-prerequisites.test.ts:337`, `apps/desktop/test/chain-merged-by-hand.test.ts:87`, `agentory/threads/1798691977-the-suites-waits-cost-no-machine-time/frame/design.md:10`
evidence: executed the stage count, the slowed run and the run at a bound of 2 s of `## Probes`
```

Why it matters: the second *Done when* item of #2221 asks that the files of its item 2 are mended, or that a reason stands for each that is not. Item 2 names `daemon-prerequisites` and `chain-start` for "waits for something other than a chain's end" that "span three or more stages". Both files still hold such waits, because these call `waits.ts#until` directly and not the client, so nothing counts their bound anew. `chain-merged-by-hand` is not named in the issue and has the same shape. The rule this work rewrites in `docs/testing.md`, "In any other wait on such a course, each stage takes a wait of its own", asks for the same.

What it costs: the case fails once in a loaded gate with every stage at work, the message names no stage ("waiting for the daemon's own request to exit"), and somebody runs it again and reads why. That is the harm the issue reports.

How near they are, each with the stages that began while it waited:

| Wait | Stages begun | Plain, among 12 or 13 files | Slowed, three files at once |
|---|---|---|---|
| `chain-start.test.ts:257` | round, fix pass, round, gate, inspection, pull request | 4.7 s | 20.0 s |
| `daemon-prerequisites.test.ts:283` | build, gate, inspection and pull request, of two chains | 5.0 s | 18.3 s |
| `chain-merged-by-hand.test.ts:87`, two rows | round, gate, inspection, pull request | 2.5 and 3.3 s | 12.5 and 12.7 s |
| `daemon-prerequisites.test.ts:337`, three rows | gate, inspection, pull request | 2.6 to 2.8 s | 7.9 to 9.4 s |

With the bound of a wait set to 2 s in a copy, the seven cases fail at exactly these four waits. The client's waits before them pass over whole chains at the same 2 s.

*Scope* item 2 of `frame/design.md` says that the two waits of `chain-stage-refused.test.ts` "are the only direct waits of the suite with that shape". F4 of `frame/grounding.md` gives the ground: a parse of the direct waits that read a chain. The waits at 257, 337 and 87 read an exit or the calls of `gh`, so that parse passes them by, and it took the one at 283 for a single step. The frame's sentence follows the code, once this is mended.

The class, by the count and not by a search for words: 35 test files that start a chain and wait directly were run, and these four sites are the ones where more than two stages began and no reason stands. `chain-resume.test.ts:76` spans a judgment, a fix pass and the begin of a round; it waits for one round at a time on purpose, as its comment says, and took 2 s at most. The other files that wait directly beside a daemon, those of the built app among them, were not counted, so the list is a sample there.

The fix below passed the seven cases at a bound of 2 s. The daemon's store is read with no git, as `chain-branch-name.test.ts:300` does it.

```diff
--- a/apps/desktop/test/chain-start.test.ts
+++ b/apps/desktop/test/chain-start.test.ts
@@ the imports
 import { GATE_GIVEN, client, heldGit, stageWorld, standing } from "./chain-run";
+import { chainEnds } from "./chain-stages";
@@ "goes on with no client connected"
-    const { c, url, workItems } = await standing(cleanups, ["Cleared work"], {
+    const { c, d, url, workItems } = await standing(cleanups, ["Cleared work"], {
@@
-    // No client is connected, so the daemon's own request to exit says when the chain has rested.
+    // No client is connected, so the case reads the chain's steps from the daemon's store, and the daemon's own request to exit comes once the chain has rested.
+    const { store } = d["parts"];
+    await chainEnds({ workItem: (of) => store.workItem(of)?.item }, a.id, "rested", (chain) => chain.atEnd === true);
     await until(() => (idle === 0 ? undefined : true), "the daemon's own request to exit", { read: () => holds });
--- a/apps/desktop/test/daemon-prerequisites.test.ts
+++ b/apps/desktop/test/daemon-prerequisites.test.ts
@@ after `kinds`
+/** Waits for the chain of a work item that has built to run no more, by the store alone, since no client is connected. */
+const buildsAndRests = (runDir: string, id: number): Promise<Chain> => chainEnds({ workItem: (of) => ({ chain: storedChain(runDir, of) ?? null }) }, id, "rested", (chain) => kinds(chain).includes("build"));
@@ "rests each of two work items built after the first"
-    const built = (id: number): boolean => {
-      const chain = storedChain(runDir, id);
-      return kinds(chain).includes("build") && chain?.state !== "running";
-    };
-    await until(() => (built(second) && built(third) ? true : undefined), "the builds of the second and the third, ended, in the store");
+    await Promise.all([buildsAndRests(runDir, second), buildsAndRests(runDir, third)]);
@@ "keeps a daemon with no client and nothing at work"
-    await until(() => (kinds(storedChain(runDir, second)).includes("build") ? true : undefined), "the build of the second, in the store");
+    await buildsAndRests(runDir, second);
     await until(() => (exits.length > 0 ? true : undefined), "the daemon's own request to exit");
--- a/apps/desktop/test/chain-merged-by-hand.test.ts
+++ b/apps/desktop/test/chain-merged-by-hand.test.ts
@@ "stops the chain at its pull request stage with no gh pr create where a person pushed the branch"
-    await until(() => (kindsOf(gh.calls()).includes("merged") ? true : undefined), "the stage's list of the merged pull requests");
+    await c.until(() => (kindsOf(gh.calls()).includes("merged") ? true : undefined));
```

### 2. No case fails where a wait of the chain client stops naming what it read last

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/chain-stages.ts:105`, `apps/desktop/test/chain-run-steps.test.ts:137`
evidence: executed the breaks of `read` of `## Probes`
```

Why it matters: this work puts a new call between the client and `waits.ts#until`, and that call has to hand on `read`, the lists a wait that runs out prints. With `read` left out of `await until(next, what(stepped), { read, heldMs })`, the cases of `chain-run-steps`, `chain-run-bounds`, `chain-run` and `waits-calls` pass. `chain-run-steps` and `chain-run-bounds` cut each message off before the last value read, and the case of `waits-calls` on that value goes through the client of `daemon-run.ts`, which is another function.

What it costs: a later edit of `acrossSteps` can turn the message of each client wait that names no bound into "the last value read was undefined". Whoever reads a failed gate then has the step and none of the lists, and runs the file again to see them.

The assertion below passes at the target. It fails with `read` left out of `acrossSteps`, and with the `read` of `chainEnds` giving nothing.

```diff
--- a/apps/desktop/test/chain-run-steps.test.ts
+++ b/apps/desktop/test/chain-run-steps.test.ts
@@ "fail once the bound has passed since the last step"
-    expect(awaitedLines([...runningCase()!.awaiting], performance.now())).toContain(`, waiting for work item 1's chain rested, after the last step of work item 1's chain, ${step}, for `);
+    const pending = awaitedLines([...runningCase()!.awaiting], performance.now());
+    expect(pending).toContain(`, waiting for work item 1's chain rested, after the last step of work item 1's chain, ${step}, for `);
+    // Each wait names the lists or the chain it read last, and not the find's own value, which stays undefined until the state comes.
+    expect(pending).not.toContain("the last value read was undefined");
```

## Confirmations

What matched: whether what worked before still works, for the waits of `apps/desktop/test/waits.ts`. The base's module and the target's ran side by side over a read that throws, one that rejects, one that never answers, one that takes longer than the bound with and without a value, a read that holds the thread past the bound, bounds of 0, 1, 5 and -50 ms, an interval over the bound, a wait inside a wait, and a clock that jumps an hour on or back. Each gave the same result in both: no wait passed that had failed, none ended without a last read, and the one that never settles is the read that never answers, as at the base. One result differs, and `docs/testing.md` and `changelog.md` both say it: a state that stands for 100 ms under a read that holds the thread for 60 ms is seen at the base and missed at the target. I read the finds that start a git and wait for the newest commit, a count of commits or a status, 12 files of them, and each state they wait for stays until the case acts again.

What matched: whether the change does what #2221 asks, for its items 1 and 3 and for the client's waits of item 2. No call of `c.chain` names a bound but `apps/desktop/test/chain-run-bounds.test.ts:78`, and the list of every limit and bound that `apps/desktop/scripts/limits.mjs` prints differs from the base's in the changed files alone, with none raised. The waits of the files of item 3 rest by the thread their read holds. Finding 1 is what item 2 still lacks.

What matched: `acrossSteps` in the cases the round broke it in. A step first seen in the read past the bound starts the bound anew, and the wait then runs out 30 s after it. A value and a step in one read give the value. A chain that is taken away and started again counts as a step. A chain of 60 stages, of which the lists keep 50, came to its end with 29 s at each of its 120 steps. A chain that steps for ever ends at the case's limit, and the message names the wait and the newest step.

What matched: whether the tests protect the change. The seams are the client over `acrossSteps`, `acrossSteps` over `until`, and `chain-stage-refused` over the client. The build's breaks hold each of them but `read`, which is finding 2.

What a wait prints when it runs out, up to the last value read:

- `c.chain(1, "rested")`: "timed out after 30000 ms waiting for work item 1's chain rested, after the last step of work item 1's chain, stage 1, `round`, finished".
- `c.until(find)`: "timed out after 30000 ms waiting for" and the find's source, then the same "after the last step of", where a chain stepped under the wait. Where none did, the words of the base.
- `c.message("done", where)`: the message and `where`, then the same.
- `c.until(find, 1_500)`, `c.message("workItemCreated", where, 60_000)` and `c.asked(message, STATE_MS)`: "timed out after 1500 ms", "60000 ms" and "30000 ms", with the words of the base, whatever step a chain took.

What still shows a chain that got slower: a step that takes over 30 s fails its wait, and a case over 60 s fails at its limit. Between the two nothing fails, and what names the slower case is the list `apps/desktop/scripts/slowdowns.mjs` prints after a gate and in the job `slowdowns`, which blocks nothing. The bound of 30 s over a whole chain was no measure of a slow chain either: it tripped at the machine's load. No finding.

One line of `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next`: `unreached export apps/desktop/test/waits.ts:43 Wait`. It is no case but the type of the options of `until` and `within`, exported at the base too and changed by one field. Taking the `export` off would serve nobody, so it stands. `node scripts/file-sizes-notice.mjs --grew origin/release/next` names no file.

Cases that drive another program:

- `apps/desktop/test/chain-stage-refused.test.ts` "stops the chain once more where the commit a daemon's end cut is refused": the reads at lines 97 and 98 stand on the chain stopped by the refused commit, shown reached by `ended` at line 97; the start at line 100 stands on the same stop; the read at line 103 and the mending at line 104 stand on the round run again and the chain stopped once more, shown reached by `c.until` at line 102, which asks for both; the start at line 105 stands on the same stop; the reads at lines 107 to 113 stand on the chain at rest, shown reached by `c.chain` at line 106
- none in `apps/desktop/test/chain-run-steps.test.ts`, `apps/desktop/test/chain-run-bounds.test.ts`: waits of the client over lists that a server in the case's own process sends; none in `apps/desktop/test/waits-calls.test.ts`: the waits in their own process, on clocks the case moves or a read that blocks the thread; none in `apps/desktop/test/chain-run.ts`, `apps/desktop/test/chain-stages.ts`, `apps/desktop/test/waits.ts`: helpers that wait and send no act the diff changes

Both editions of `docs/testing.md` say one thing in the two rules the diff rewrites, and each sentence there and in `changelog.md` holds against the code. The two rows of the frame's `## Rule changes` that belong to #2221 stand in them.

The branch `fix/2173-a-background-process-that-does-not-answer-is-named` merges into this one with no conflict, and the two change no file in common.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the files that wait on a chain, and the five that read git in a wait, pass slowed beside other work, and whether a case comes to its limit of 60 s there (Q2) | `gaps.md`, row 2 | the orchestrator, whose slowed run goes on beside this round |
| Whether a direct wait of a file the stage count did not run spans more than two stages | `apps/desktop/test`, the files outside the 35 of `## Probes` | the fix pass, with the same count over the files it lists |

## Probes

`<scratch>` is the round's scratch directory, and each run took place in a clone there.

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_waits.test.ts`, the base's `waits.ts` beside the target's, over the 21 reads, bounds and clocks of the first `What matched:` line, then the messages of the client's waits, a chain of 60 stages and a chain that steps for ever | The same results but one, a state shorter than the rest; the messages above; the endless chain ended at the case's limit with its newest step named |
| `node scripts/test-in-electron.mjs test/test_tmp_edge.test.ts`, the edges of `acrossSteps` | As the third `What matched:` line says |
| `node scripts/test-in-electron.mjs <files>` in three runs over 35 files, in a copy whose daemon notes each stage it begins and whose `waits.ts` writes down each direct wait under which one began | `Tests  162 passed`, `209 passed`, `148 passed`. More than two stages began under the waits of finding 1 and under `chain-resume.test.ts:76` |
| `OWLERY_TEST_SLOW=1 OWLERY_TEST_AT_ONCE=3,1 node scripts/test-in-electron.mjs test/chain-start.test.ts test/daemon-prerequisites.test.ts test/chain-merged-by-hand.test.ts -t 'goes on with no client connected\|rests each of two work items\|keeps a daemon with no client\|pull request stage with no gh pr create where a person pushed'`, in the same copy | Exit 0, with the times in finding 1 |
| The same cases, not slowed, with `STATE_MS` at 2 s and the case's limit at 60 s | `Tests  7 failed`, each at one of the four waits of finding 1 |
| The same again with the fix of finding 1 | `Tests  7 passed` |
| `node scripts/test-in-electron.mjs test/chain-run-steps.test.ts test/chain-run-bounds.test.ts test/chain-run.test.ts test/waits-calls.test.ts`, with `read` left out of the call of `until` in `acrossSteps` | Exit 0: no case failed |
| `node scripts/test-in-electron.mjs test/chain-run-steps.test.ts -t 'fail once the bound'` with the assertion of finding 2: at the target, with that break, and with the `read` of `chainEnds` giving undefined | 2 passed; 2 failed; 2 failed, each on the new assertion |
| `node apps/desktop/scripts/limits.mjs` at the base and at the target | They differ in the changed files alone, and no bound is raised |
| `git merge-tree --write-tree --name-only HEAD origin/fix/2173-a-background-process-that-does-not-answer-is-named` | Exit 0, no conflict |
