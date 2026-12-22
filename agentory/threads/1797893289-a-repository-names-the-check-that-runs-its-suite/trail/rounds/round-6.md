# Review round 6: 1797893289-a-repository-names-the-check-that-runs-its-suite

```aicd
target: c49049e81, fixes 28f197f6e..c49049e81
```

This is the verifying round after round 5. The range holds no merge of the base. `28f197f6e` itself changes the frame, the memo and two shots, and its text was read with the range. Round 5's judgments of the five grown files are carried, since the range grew none of them.

## Findings

### 1. The chain inspects a work item again and again, with no end, where the branch already holds the key that a merge of the base brings

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/chain/standing.ts:384`, `apps/desktop/test/chain-test-runner.test.ts:194`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_round6.test.ts`, a probe whose steps the grounds give; read `apps/desktop/src/daemon/daemon-chain-run.ts:341`, `apps/desktop/src/daemon/chain/standing.ts:348`, `apps/desktop/src/daemon/commit-reads.ts:445`
regression: round-5#1
```

Why it matters: the daemon starts one inspector session after another, each clears, and nothing stops the run or lets the work merge. The probe took these steps:

1. The branch changes `.github/workflows/check.yml` and sets `Test runner` to `suite`. The base names no check, the broad gate runs, and the inspection is cleared.
2. The base sets the same key, and git merges the base into the branch. The merge brings no path, since the branch held that content already.
3. The step is an inspection of the commit already cleared. A `cleared` verdict on it leaves the same step. Four verdicts in a row gave runs 2, 3, 4 and 5, all on that one commit.

Under a name, the inspection is owed on the newest commit that brings a path (`newestCommitOutside`), and this merge brings none. So the new verdict names a commit from before the merge. That commit still shares with the base the commit that names no check, and the inspection lapses at once. The loop of `daemon-chain-run.ts:341` reads the step again after each cleared verdict, and the ceilings it holds count rounds and `undecided` verdicts alone. A pane's chain prints the same step each time.

A branch meets this where it was cut from another work item's branch that set the key, and that work was squashed into the base. It also contradicts row 27a of `frame/design.md`, which owes the inspection "at the new head, once".

The fix below owes the inspection on the head where the commit it would name stands before that merge. With it, the case below, the other cases of `chain-test-runner.test.ts` and the 158 cases of five files that read the standing pass.

```diff
diff --git a/apps/desktop/src/daemon/chain/standing.ts b/apps/desktop/src/daemon/chain/standing.ts
index 945932ee..5098d867 100644
--- a/apps/desktop/src/daemon/chain/standing.ts
+++ b/apps/desktop/src/daemon/chain/standing.ts
@@ -381,7 +381,12 @@ export async function standingOf(worktree: string, directory: string, head: stri
     // Read at the commits the two last shared with the base, and never at the base's tip: a name the branch has not merged would lapse each new inspection of the same head again, and one the branch merged stands at both commits once the merged head is inspected.
     const [stood, stands] = await Promise.all([clearedCommit, head].map((commit) => sharedCommit(worktree, commit, against)));
     const check = stands === stood || stands == null ? null : namedCheck(await testRunnerAt(worktree, [stands]));
-    if (check !== null && check !== namedCheck(await testRunnerAt(worktree, [stood ?? null]))) sinceCleared.push(...(await runnerChanges(worktree, config, head, against)).workflows.map((path) => ({ path, on: "runner" as const, check })));
+    if (check !== null && check !== namedCheck(await testRunnerAt(worktree, [stood ?? null]))) {
+      const { workflows } = await runnerChanges(worktree, config, head, against);
+      sinceCleared.push(...workflows.map((path) => ({ path, on: "runner" as const, check })));
+      // A merge that brought no path the branch did not hold already, as one of the branch's own key, is no commit `inspected` finds, and an inspection of a commit before that merge would lapse again at once.
+      if (workflows.length > 0 && inspected !== null && (await sharedCommit(worktree, inspected, against)) !== stands) inspected = head;
+    }
   }
   return {
     rounds,
diff --git a/apps/desktop/test/chain-test-runner.test.ts b/apps/desktop/test/chain-test-runner.test.ts
index c11fef2e..33a56ebc 100644
--- a/apps/desktop/test/chain-test-runner.test.ts
+++ b/apps/desktop/test/chain-test-runner.test.ts
@@ -191,6 +191,21 @@ describe("the order where the base names the check that runs the suite (#1795)",
     }
   });
 
+  it("owes the inspection again once where the branch already holds the key a merge of the base brings, so the merge brings no path (acceptance row 27a)", async () => {
+    const { repo, main } = await builtWork.copy(cleanups);
+    write(repo, WORKFLOW, "name: check\n");
+    setRunner(repo, "suite");
+    const at = commitInspection(repo, { workItem: NAME, branch: BRANCH, base: main });
+    onMain(repo, () => setRunner(repo, "suite"));
+    mergeMain(repo);
+    const merged = head(repo);
+    expect(stepOwed(await read(repo))).toEqual({ is: "inspection", round: 1, commit: merged, run: 2, owed: [] });
+    expect(await inspectionOf(repo)).toMatchObject({ state: "lapsed", commit: at });
+    commitVerdict(repo, { workItem: NAME, at: merged });
+    expect(stepOwed(await read(repo))).toEqual({ is: "cleared", round: 1, at: merged });
+    expect(await inspectionOf(repo)).toEqual({ state: "cleared", commit: merged, why: null });
+  });
+
   it("keeps the inspection where a merge brings the name and the branch changes no workflow and no action of its own, and owes the broad gate and no inspection where a merge takes the name away or the base's tip names none any more (acceptance rows 26, 27 and 27a)", async () => {
     const other = await clearedWith(".github/dependabot.yml");
     onMain(other.repo, () => {
```

```aicd
verdict: fixed f4ea4ecfe
answer: Fixed where the commit is chosen, and not by the round's change, which moved it only while the newest verdict reads `cleared`: after a `withheld` one it would have named the commit before the merge again. The commit the inspection is owed on is now never before a merge on the branch's own line, whatever that merge brought (`newestCommitOutside`). Only commits of closing records follow it, so an inspection that clears it holds at the head. The same loop stood, with no change of a name, at a merge whose resolution cannot be read and at one that left the base's file out, on a route with no review round; the first of them under no name too, where `03b1a01cb` changes the case of `pr-check-gate.test.ts` that expected the gate's commit. One case states the property over nine kinds of merge, each with a `withheld` run between, and one hands the prompt of a new and of a resumed session the merge as its target. The nit in `changelog.md` is corrected in both of its sentences.
location: `apps/desktop/src/daemon/commit-reads.ts`, `apps/desktop/src/daemon/chain/standing.ts`, `apps/desktop/src/daemon/chain/step.ts`, `apps/desktop/test/chain-test-runner.test.ts`, `apps/desktop/test/pr-check-gate.test.ts`, `agentory/threads/1797893289-a-repository-names-the-check-that-runs-its-suite/changelog.md`
```

## Confirmations

```aicd
confirms: round-5#1
```
What holds: `apps/desktop/src/daemon/chain/standing.ts:380` lapses the inspection in round 5's four steps, but for the case of finding 1. The probe saw one new inspection, and none after it, where three merges of the base followed the cleared commit and the second brought the name, and where a later merge brought another name. A route with no review round owes it by the base the work item stores. Where round 1's base is gone, or the stored base has a name the `target:` line does not take, the changed `config.json` lapses the inspection. A branch cut again no longer holds the cleared commit, so its inspection lapses. A pane's chain reads the same standing.

What holds: an open pull request does not merge through Owlery once the lapse comes. `mergeOwed`, the press and the merge offer each ask for a cleared inspection at the head, and the pull request stage is owed at `cleared` alone.

```aicd
confirms: round-5#2
```
What holds: `apps/desktop/role-bundle/agents/inspector.md` has a run after an earlier verdict read the changed workflow paths. The list for a run after `withheld` and the rule for a run after a lapsed inspection both name them. A resumed inspection reads by those two rules, so it reads them too.

```aicd
confirms: round-5#3
```
What holds: `apps/desktop/test/stage-records.test.ts` holds the resumed prompt's check and changed workflow, and `apps/desktop/test/chain-test-runner.test.ts` holds the stored bases of `routeAt` and `refusedAt`. They are round 5's cases, which it saw fail on each break, with one assertion made narrower.

What matched: the four limits of the fix, each judged against the documents.

- GitHub's `inspection` status does not read this lapse. `README.md`, `docs/aicd.md`, `docs/architecture.md`, `docs/product.md`, the bundle's `docs/forms/the-inspection.md` and `changelog.md` say so. It does not have to close here. The named check still has to pass where the ruleset requires it, and Owlery's own merge waits.
- An inspection made under a name of the base's tip that the branch has not merged is owed once more at the merge. `docs/aicd.md` gives the comparison this follows from. It costs one inspection and lets nothing through.
- A rename at the base that the branch has not merged owes nothing. `docs/aicd.md` says that a name the branch has not merged lapses nothing. The branch's inspector was asked about the old name and Owlery then waits for the new one. This leaves a gap only where the branch weakened that second check and merges without taking the base. A lapse there could not be settled, since no inspection of that head changes what it shares with the base. A follow-up issue fits it.
- A name dropped and taken back between the two commits is not noticed. The probe saw the inspection kept. The comparison in `docs/aicd.md` reads the two commits alone, so the text is right. It takes two changes of the key at the base within one work item, and a follow-up issue fits it too.

What matched: the document hunks of the range say what the code does, in both editions, but for the word "once" that finding 1 breaks. No two of them contradict each other. Both nits of round 5 are corrected.

What matched: the one line of `case-candidates.mjs` that names a case of this work is the pair round 5 judged, and it stands.

## Nits

| What differs | Location |
|---|---|
| "An inspection made before a merge of the base brought the name never judged that change for that check" does not hold where the base's tip named the check before the branch merged it, since that prompt named the check already | `agentory/threads/1797893289-a-repository-names-the-check-that-runs-its-suite/changelog.md:9` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the desktop app's whole suite, the repository-wide lint and the typecheck pass at the target. The suite is `unverified` | `agentory/threads/1797893289-a-repository-names-the-check-that-runs-its-suite/gaps.md` | the broad run |
| What the two shots of the view `merge-check` show, since the round did not open them | `agentory/threads/1797893289-a-repository-names-the-check-that-runs-its-suite/gaps.md` | the orchestrator, who took and compared them |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_round6.test.ts` | 3 passed, printing the step and the inspection after each act. The key held by the branch already: an inspection of the same commit four times over. Several merges, a rename merged, a stored base, a base gone, a branch cut again: as *Confirmations* gives them |
| `node scripts/test-in-electron.mjs test/chain-test-runner.test.ts` with finding 1's fix and case | 17 passed |
| the same runner over `test/chain.test.ts`, `test/inspection-state.test.ts`, `test/stage-records.test.ts`, `test/chain-prompts.test.ts` and `test/inspection-apart.test.ts` with the fix | 158 passed |
| `agentic mutate` on `apps/desktop/src/daemon/chain/standing.ts`: no lapse over a name; a lapse whatever the earlier commit names; the base's tip read in place of the head | all three red, `test/chain-test-runner.test.ts` |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | the five files round 5 judged, at the same lengths |
