# Review round 5: 1797893289-a-repository-names-the-check-that-runs-its-suite

```aicd
target: 858184e203f8ead58837fbf53259f64724b0eabb against origin/release/next
```

This is the first round over the second part, phases 4 and 5, with the merge `858184e20`, whose conflicts were resolved by hand. The base was read at `c0f4dfc14`. Rounds 1 to 4 read phases 1 to 3, which are merged. How the named check's result is read at a head is carried from them. Each other answer below was reached at this target.

## Findings

### 1. A merge of the base that brings the check's name keeps an inspection that was cleared without it, so a check the branch weakened answers for the suite and no party judged it

```aicd
severity: should
kind: frame gap
location: `apps/desktop/src/daemon/chain/step.ts:516`, `apps/desktop/src/daemon/chain/step.ts:526`, `apps/desktop/src/daemon/chain/standing.ts:373`, `apps/desktop/test/chain-test-runner.test.ts:132`, `agentory/threads/1797893289-a-repository-names-the-check-that-runs-its-suite/frame/design.md:80`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_named_after_clear.test.ts`, a probe whose steps the grounds give; read `apps/desktop/src/daemon/chain/step.ts:363`
```

Why it matters: a merge can then reach the base with the suite run on no machine for the merged tree. The probe took these steps:

1. The base names no check. The branch changes `.github/workflows/check.yml`, the broad gate passes on the machine, and the inspection is cleared.
2. The base gains another commit and names `suite`. git merges the base into the branch with no conflict.
3. `stepOwed` answers `cleared` and `workItemInspection` answers `cleared`, while `runnerChanges` gives `.github/workflows/check.yml` as a path the branch changed.
4. With the key taken out of the base again, the same head owes the broad gate.

Step 4 is what every such merge owed before this part. Now `checkOwed` owes no run under a name (`step.ts:363`), and `keeps` reads only what changed since the cleared commit (`step.ts:526`), not which answer of the key that inspection was made under. The inspector's prompt of step 1 named no check, so it asked nobody whether the changed workflow still runs the `Broad gate` command. If it does not, the named check passes without the suite and Owlery merges. The same holds where the base changes the name from one check to another. `frame/design.md` row 27 considers a name that leaves the base, and no row considers one that arrives or changes.

```text
The open choice: what a cleared inspection is worth once the base names a check
that the inspection's prompt did not name.

- Owe the inspection again where the base at the cleared commit gave another
  answer of `Test runner` than the base gives now, and the branch changes a path
  that `runnerChanges` lists. It costs one inspection, only for a branch that
  changes a workflow or an action across that change of the key.
- Owe the broad gate on the machine for that head, as before this part. It costs
  one run, and the inspector still judges no workflow.
- Keep the behaviour, and say in `docs/aicd.md` and `docs/aicd.ko.md`, *The
  inspection and its check*, that a person who names a check first looks at the
  open work items that change a workflow.

Either of the first two needs a case in `apps/desktop/test/chain-test-runner.test.ts`
that takes the four steps above.
```

```aicd
verdict: fixed 31d901d92
answer: Row 27a as the frame now holds it. The daemon reads `Test runner` at the commit the cleared commit last shared with the base and at the one the head last shares with it. Where the second names a check and the first names none or another, each path `runnerChanges` lists lapses the inspection, and the sheet names the merge, the check and the path. After the second inspection both reads give one commit, so nothing more is owed, and a name only the base's tip holds owes nothing. The Korean twins of the documents changed too. The cases came in `31d901d92`, `e4ae7bd65`, `746a2c733` and `285b524e7`, the last for a mutant that read the tip and survived. The pull request check does not read this case, as the documents now say: its status stays cleared, so a merge on GitHub's own page is not held. An inspection made under a name the branch had not merged yet is owed once more when the branch merges it.
location: `apps/desktop/src/daemon/chain/standing.ts`, `apps/desktop/src/daemon/commit-reads.ts`, `apps/desktop/src/daemon/inspection-state.ts`, `apps/desktop/role-bundle/agents/inspector.md`, `apps/desktop/role-bundle/docs/forms/the-inspection.md`, `docs/aicd.md`, `docs/architecture.md`, `docs/product.md`, `README.md`
```

### 2. An inspection after a `withheld` verdict is told to read only the repair, so it can clear a work item without reading the workflow change its own prompt names

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/role-bundle/agents/inspector.md:349`, `apps/desktop/role-bundle/agents/inspector.md:528`, `apps/desktop/role-bundle/agents/inspector.md:561`, `apps/desktop/role-bundle/agents/inspector.md:570`, `apps/desktop/test/role-bundle-test-runner.test.ts:41`
evidence: read `apps/desktop/role-bundle/agents/inspector.md:334`, `apps/desktop/role-bundle/agents/inspector.md:528`, `apps/desktop/role-bundle/agents/inspector.md:561`, `apps/desktop/role-bundle/agents/inspector.md:570`, `apps/desktop/src/daemon/stage-records.ts:207`
```

Why it matters: the daemon does its part. Each prompt under a name, a resumed one included, lists the paths under `.github/workflows/` and `.github/actions/` that the branch changed. The rule at `inspector.md:334` has the inspector read them. The rule for a run after a `withheld` verdict then lists what that run reads, has it stand on the earlier section "for the rest", and does not list those paths. The rule for a lapsed inspection and the rule for a resumed one hand over what changed since the earlier commit in the same way.

Where the base came to name the check between the two runs, the earlier run was never told to read these paths, so its section holds no row for them. An inspector that follows the list clears the work item, and no party judged whether the check still runs the `Broad gate` command. The two rules give one prompt two readings, and only one of them keeps the guard.

After "naming the path." at the end of the rule that opens **A check on GitHub that your prompt names**:

```markdown
A run after an earlier verdict, on a new session or a resumed one, reads those
paths too, whatever it stands on the earlier section for, unless that section
holds a row that judges them for the check your prompt names and no commit
since that run's target changed one of them.
```

In the fourth bullet of the rule **The inspection covers the audited commit, and a later run audits what came after.**, in place of "each finding and each commit your prompt names for step 3, what":

```markdown
each finding and each commit your prompt names for step 3, the changed paths
  that the rule that opens **A check on GitHub that your prompt names** has you read, what
```

In `apps/desktop/test/role-bundle-test-runner.test.ts`, in the case that opens "gives the inspector a ground where the branch's change leaves the named check":

```ts
    expect(named).toContain("A run after an earlier verdict, on a new session or a resumed one, reads those paths too, whatever it stands on the earlier section for,");
    expect(inspector).toContain("the changed paths that the rule that opens **A check on GitHub that your prompt names** has you read,");
```

```aicd
verdict: fixed b5f322dd0
answer: The round's paragraph stands at the end of the rule on the named check, and the list of what a run after `withheld` reads names those paths. The rule on a run after a lapsed inspection names them too, which the round's text left out. A resumed inspection reads by those same rules, so its own rule did not change. The two lists cite the rule by its whole lead in italics, because a case counts the bold leads between two rules.
location: `apps/desktop/role-bundle/agents/inspector.md`, `apps/desktop/test/role-bundle-test-runner.test.ts`, `apps/desktop/test/role-bundle-review.test.ts`
```

### 3. No case fails where a resumed inspection's prompt drops the named check, nor where two readers of the branch's head drop the stored bases

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/src/daemon/stage-records.ts:212`, `apps/desktop/src/daemon/inspection-state.ts:212`, `apps/desktop/src/daemon/inspection-state.ts:235`, `apps/desktop/test/stage-records.test.ts:351`, `apps/desktop/test/chain-test-runner.test.ts:168`
evidence: executed the three breaks that `## Probes` lists as failing no case, and the same three against the cases below, each of which then fails one
```

Why it matters: each is a seam this part or its merge wired.

- The resumed prompt is where #1794's work and this one meet. With `testRunner` and `runnerChanges` taken out of it, 140 cases pass, those of the resume among them. An inspector resumed with that prompt would be told that a run of the broad gate is missing, and would hear nothing of a changed workflow.
- `routeAt` and `refusedAt` read the key at the stored bases where the route takes no review round. Without them, the window reports a refusal over a recorded run of the gate that the chain does not read, and a direct route's head is not given as reviewed. `phase-4.md` says that no case holds the two.

The code is right at all three. These cases pass at the target, and each break fails one of them:

```diff
diff --git a/apps/desktop/test/chain-test-runner.test.ts b/apps/desktop/test/chain-test-runner.test.ts
index 6391f1b3..110eadcb 100644
--- a/apps/desktop/test/chain-test-runner.test.ts
+++ b/apps/desktop/test/chain-test-runner.test.ts
@@ -16,8 +16,9 @@ import { standingOf } from "../src/daemon/chain/standing";
 import { stepOwed } from "../src/daemon/chain/step";
 import { NOTE_RULE_LEAD } from "../src/daemon/chain/prompts";
 import { type RunnerChanges, runnerChanges } from "../src/daemon/test-runner-changes";
-import { workItemInspection } from "../src/daemon/inspection-state";
+import { refusedAt, routeAt, workItemInspection } from "../src/daemon/inspection-state";
 import { TEST_RUNNER_KEY } from "../src/daemon/test-runner";
+import type { Workflow } from "../src/daemon/workflow";
 import { clean, commitGateRun, commitInspection, commitVerdict, gateRecord, givenInspection, givenRound, runSection } from "./chain-roles";
 import { BRANCH, MODULE_M, commandOn, commandWorld, moduleOnMain } from "./chain-command-run";
 import { DIRECTORY as COMMAND_DIRECTORY, cleanups, read as textOf } from "./chain-command-cases";
@@ -166,6 +167,24 @@ describe("the order where the base names the check that runs the suite (#1795)",
     // The commit the work starts from names no check, so a work item that stores it alone owes the run.
     expect(await inspected(null)).toMatchObject({ state: "lapsed", why: `The broad gate is owed after the cleared commit \`${routed.slice(0, 7)}\`.` });
   });
+
+  it("reads the key at the stored bases in what the readers refuse of a head and in the head a direct route reads as reviewed, where no round record names a base", async () => {
+    const { repo, main } = await builtWork.copy(cleanups);
+    onMain(repo, () => setRunner(repo, "suite"));
+    const at = commitInspection(repo, { workItem: NAME, branch: BRANCH, base: main, inspection: false, route: { route: "inspection", destination: "stop", answered: "2026-12-04" } });
+    git(repo, "reset", "--quiet", "--hard", `${at}~1`);
+    write(repo, GATE, gateRecord(NAME, [[head(repo), main]]).replace("\n```\n", "\non-base: `a/x.test.ts`\n```\n"));
+    commitAll(repo, "chore: record the plugin's gate run");
+    // The chain reads no run of the gate under the name `main` holds, and the commit the work starts from names no check.
+    const item = (baseBranch: string | null) => ({ worktree: repo, branch: BRANCH, baseBranch, baseCommit: main });
+    expect(await refusedAt(item("main"), head(repo))).toBeNull();
+    expect(await refusedAt(item(null), head(repo))).toContain("the broad gate's newest run");
+    const routing = `${DIRECTORY}/routing.md`;
+    write(repo, routing, readFileSync(join(repo, routing), "utf8").replace("| Inspection | the inspector |", "| Inspection | none |"));
+    commitAll(repo, "chore: judge the route direct");
+    const reviewed = async (baseBranch: string | null) => (await routeAt(item(baseBranch), head(repo), () => Promise.resolve({ skeleton: "rounds-then-inspection" } as Workflow))).reviewed;
+    expect([await reviewed("main"), await reviewed(null)]).toEqual([head(repo), null]);
+  });
 });
 
 describe("what a branch changed of the check that runs the suite (#1795)", () => {
diff --git a/apps/desktop/test/stage-records.test.ts b/apps/desktop/test/stage-records.test.ts
index 094f65ca..cd0c66bf 100644
--- a/apps/desktop/test/stage-records.test.ts
+++ b/apps/desktop/test/stage-records.test.ts
@@ -19,6 +19,7 @@ import { routingText } from "../src/daemon/chain/routing";
 import { ChainStop } from "../src/daemon/chain/says";
 import { type ChainBase, standingOf } from "../src/daemon/chain/standing";
 import { stepOwed } from "../src/daemon/chain/step";
+import { runnerLine } from "../src/daemon/chain/test-runner-lines";
 import { gateText } from "../src/daemon/inspection-records";
 import { failureRecordText } from "../src/daemon/gate-failure-record";
 import { rejectedNoteSays } from "../src/daemon/gate-stage";
@@ -348,6 +349,25 @@ describe("the part of the branch the inspector is handed (#516)", () => {
     expect(cleared.mayResume?.prompt).toEqual({ ...cleared.prompt, shown: cleared.prompt.shown.replace("\n\n", `\n\n${RESUMED_INSPECTION_LINE}\n`) });
     expect(cleared.prompt.shown).toContain("since the commit run 1 cleared:");
 
+    // Both sessions are told which check answers for the suite, and what the branch changed that it may run from.
+    const named = await gated(
+      (repo) => {
+        git(repo, "checkout", "--quiet", "main");
+        const config = join(repo, "agentory/config.json");
+        writeFileSync(config, `${JSON.stringify({ ...(JSON.parse(readFileSync(config, "utf8")) as object), "Test runner": "suite" }, null, 2)}\n`);
+        commitAll(repo, "chore: name the check");
+        git(repo, "checkout", "--quiet", BRANCH);
+        write(repo, ".github/workflows/check.yml", "jobs: {}\n");
+        commitAll(repo, "ci: change the check");
+      },
+      undefined,
+      repaired("withheld reason: the changelog is missing", { on: "", read: "" }),
+    );
+    for (const { shown } of [named.prompt, named.mayResume!.prompt]) {
+      expect(shown).toContain(runnerLine("suite", "agentory/config.json", `${DIRECTORY}/trail/gate.md`));
+      expect(shown).toContain("- `.github/workflows/check.yml`");
+    }
+
     expect((await gated()).mayResume).toBeNull();
     // A verdict on a commit of another line, which the repository holds and the branch does not.
     const apart = await gated(undefined, undefined, (repo, main) => {
```

```aicd
verdict: fixed 7e2dfde70
answer: The round's two cases, with one assertion made narrower: the changed workflow must stand under the sentence that names the check, because its path also stands in the prompt's list of changed paths. The prompt without the check, the prompt without the changed workflow, `routeAt` without the stored bases and `refusedAt` without them each fail a case. The sentence of `trail/phases/phase-4.md` that no case holds the stored bases these two readers pass on was true at that phase and is no longer true.
```

## Confirmations

What matched: the change does what the issue asks. With a name at the base, `checkOwed` owes no local run (`apps/desktop/src/daemon/chain/step.ts:363`), the inspection is owed at the newest commit that only the closing records follow (`apps/desktop/src/daemon/chain/standing.ts:345`), and the daemon's chain and the pane's command read that one standing. The merge waits for the check in `chain/pull-request.ts#mergeOwed`, in a person's press and in the merge offer.

What matched: the guards on the merge that `## Probes` lists as red hold: each was broken, and a case failed. The guard of the merge offer (`apps/desktop/src/shared/merge-offer.ts:113`), the lapse of an inspection and the daemon's read of the key at the bases alone were read and not broken here. A name that no pull request reports is read as `absent` and holds the merge. A base git cannot read holds the daemon's merge and refuses the press, and the chain runs the gate on the machine. A value that does not read names no check, so the gate runs on the machine. A press reads the key at the branch the pull request merges into as well. The pull request check reads the key at its baseline and not at HEAD.

What matched: a branch cannot change its own key, since `standingOf` reads it at the bases alone. A route with no review round reads the stored bases. After the inspection, a commit that is no closing record lapses it. A merge on GitHub's own page is held by the ruleset alone, and `docs/aicd.md`, `docs/product.md` and the bundle's core each say so.

What matched: a base that names no check keeps what it had. The prompt is the same text with a null name, the gate is owed at the same head, its notes are read, and the bundle's earlier rules stand with a sentence that says which of the two holds.

What matched: the gaps `phase-4.md` and `phase-5.md` fill hold, but for the two findings above. Round 1's base is read before the stored ones. A recorded run of the gate and its notes are read by no step under a name. A branch whose change leaves the named check not running the suite is a ground (b), and none where the issue asks for the change. An issue item only a run can show is answered by the check on the pull request's head.

What matched: the merge `858184e20`. The resolutions in `apps/desktop/src/daemon/chain/prompts.ts`, `apps/desktop/src/daemon/stage-records.ts` and both editions of `docs/architecture.md` keep both sides. The resumed prompt is built from the same `given` as the new one, so it names the check. A base that stops naming a check owes the gate before the resumed inspection. A base that comes to name one after a `withheld` verdict is finding 2, and after a cleared one finding 1.

What matched: each `to:` text of `frame/design.md` `## Rule changes` stands in its document. The English and the Korean text of `docs/aicd.md`, `docs/architecture.md`, `docs/product.md` and `docs/testing.md` say the same where the part changed them.

What matched: both lines of `case-candidates.mjs` stand. The pair of `apps/desktop/test/role-bundle-test-runner.test.ts:41` and `apps/desktop/test/view-update.test.ts:64` shares the form of two assertions, and one holds the inspector's ground while the other holds the address of the releases page. The pair of `apps/desktop/test/inspector-repository.test.ts:85` and `apps/desktop/test/workflow-repository.test.ts:130` holds one behaviour of two readers over two forms, an inspector module and a workflow file.

One subject: `apps/desktop/src/daemon/chain/prompts.ts` holds the text of the prompts the chain's stages start with, and the lines on the named check stand in `test-runner-lines.ts` apart from it.

One subject: `apps/desktop/test/chain-gate.test.ts` holds the broad gate of a work item's chain in the daemon, and the added cases are that gate where the base names a check.

One subject: `apps/desktop/test/chain-prompts.test.ts` holds the text of the stages' prompts, and the added cases read the inspection's.

One subject: `apps/desktop/test/chain.test.ts` holds the step a chain owes from a given standing, and the change adds the standing's new member and one case of the step under a name.

One subject: `apps/desktop/test/pr-check-records.test.ts` holds what the pull request check answers over a work item's records, and the changed case now clears its branch with no gate record under a named check.

## Nits

| What differs | Location |
|---|---|
| *Scope* says that the bundle's `skills/implement/SKILL.md` is not changed, and phase 5 changed it, as `phase-5.md` says | `agentory/threads/1797893289-a-repository-names-the-check-that-runs-its-suite/frame/design.md:32` |
| Row 36 has the prompt say that the named check "may run from" a changed path, and the prompt says that the path may hold the check's steps, as `phase-4.md` says | `agentory/threads/1797893289-a-repository-names-the-check-that-runs-its-suite/frame/design.md:89` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the desktop app's whole suite, the repository-wide lint and the typecheck pass at the target. The suite is `unverified` | `agentory/threads/1797893289-a-repository-names-the-check-that-runs-its-suite/gaps.md` | the broad run |
| Whether the two shots of the view `merge-check` still show what the window draws | `agentory/threads/1797893289-a-repository-names-the-check-that-runs-its-suite/gaps.md:14` | the orchestrator, from its screenshot run |
| Whether a pull request in a repository whose base names a check merges as described on GitHub, since this repository names none | `docs/testing.md` | a person, on the first such repository |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_named_after_clear.test.ts` | 1 passed. It printed `cleared` for the step and the inspection after the merge that brings the name, the changed workflow in `runnerChanges`, and `gate` once the name is gone |
| `agentic mutate` on `apps/desktop/src/daemon/chain/pull-request.ts`: any state but `failed` merges | red, `test/test-runner-merge.test.ts` |
| the same file: an absent check read as passed; the hold on an unreadable base removed | both survived the first run, over three files that hold neither. Both red in `test/pull-request-owed.test.ts` |
| the same file: the hold on an inspection that is not cleared removed | red, `test/chain-pull-request.test.ts` |
| `agentic mutate` on `apps/desktop/src/daemon/daemon-merge-pull-request.ts`: the refusal over an unreadable base removed; the pull request's own base left out | both red, `test/test-runner-press.test.ts` |
| `agentic mutate` on `apps/desktop/src/daemon/test-runner.ts`: an unreadable base read as `local`; the second base's name ignored | both red, `test/test-runner.test.ts` and `test/chain-test-runner.test.ts` |
| `agentic mutate` on `pr-check/skills/code-review/scripts/chain_check.py`: the key read at HEAD; the gate's arm run under a name | both red, `test/pr-check-test-runner.test.ts` |
| `agentic mutate` on `apps/desktop/src/daemon/inspection-state.ts`: `routeAt` given no stored base; `refusedAt` given none | none failed, over `test/chain-test-runner.test.ts`, `test/inspection-state.test.ts` and four files that name the two functions. Both red with finding 3's cases |
| `agentic mutate` on `apps/desktop/src/daemon/stage-records.ts`: the resumed prompt without `testRunner` and `runnerChanges` | none failed, over seven files, one of them skipped whole. Red with finding 3's cases |
| a script that looks for each `to:` text of `## Rule changes` in its document | 96 texts, none missing |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | five files, each judged above |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | two lines, both judged above |
