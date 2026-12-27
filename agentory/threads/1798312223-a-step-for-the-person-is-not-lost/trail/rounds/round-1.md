# Review round 1: 1798312223-a-step-for-the-person-is-not-lost

```aicd
target: d8ca2bc2a against origin/release/next
```

## Findings

### 1. In a pane, a step the person took after a hook refused the call is left for them a second time, and a refusal says that no commit holds a step the branch holds as taken

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/chain-command-left.ts:83`, `apps/desktop/src/daemon/chain-command-left.ts:108`, `apps/desktop/src/daemon/stage-outcome.ts:62`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_pane.test.ts`, probe P1 of `## Probes`
```

Why it matters: a call whose commit a hook refuses leaves its steps in the worktree's `decisions.md`, where the work item's view lists them with "Mark taken" while the session mends the cause. `stageChange` passes a step over only where one stands `left` in the same words (`apps/desktop/src/daemon/stage-outcome.ts:62`). So where the person takes the act and marks it in that time, the same call with the same file writes the step again.

The probe ran it on a fix pass of round 1. After the third call the record held step 1 "Publish the page." as `taken` and step 2 "Publish the page." as `left`, both with the grounds "It leaves the machine.", and the call printed the act under `left`. The session then tells the person to publish a page they have published, and a merge they gave Owlery waits for the second step.

The second call was refused by the hook again while the step stood `taken`, and a fourth call was refused because the records owed round 2. Both said: `No commit holds what the answer leaves for the person: "Publish the page.". The same call with the file records it once the cause is mended.` After the fourth call that is false, since the branch's head holds the step as taken, and the same call can no longer record it. `stepsOwed` reads the head with the same `standsLeft` (`apps/desktop/src/daemon/chain-command-left.ts:108`). The rule on a pane in `docs/architecture.md` and `docs/architecture.ko.md` promises that the sentence names each step that no commit holds.

The daemon's chain has no such window: a commit it keeps finds the step the person marked and leaves it with their word (`apps/desktop/src/daemon/decision-record-text.ts:636`). A step a later run leaves anew after the person took the earlier one is by design, and `apps/desktop/test/chain-command-left.test.ts` holds it for the second pass of a round. Here one answer is recorded once.

The fix takes the steps a refused call wrote out of the worktree's record again, where no commit holds them and each stands as the call wrote it. It leaves the steps of a refused `route` in place, because the next `route` commits the judgment and the step together and reads no file (S15). It also has the refusal count a step the head holds as taken, by the same role and on the same grounds, as held. The probe ran the diff: the eleven cases of `apps/desktop/test/chain-command-left.test.ts` pass with it, and the added case fails without it. `apps/desktop/test/chain-route-left.test.ts` and `apps/desktop/test/chain-command-comments.test.ts` pass with it for the cases the run selected.

What the fix pass owes beside the diff:

- The comments that name the reader the refusal no longer uses: `apps/desktop/src/daemon/stage-outcome.ts:114` says that a refused call names what `stepsOwed` gives, and the comment over `recordingSteps` says the same.
- The records that say a refused call leaves its step in the worktree. After the fix, a second answer that words the act anew leaves one step (probe P3 with the diff), so three sentences no longer hold: the changelog's "The same holds in a pane where a hook refused the commit and the session then hands over another answer in place of the one it had.", the third row of `gaps.md` *Not done*, and the third row of `frame/design.md` *Cases left out*.

A search on the words of the fact, `git grep -n -F 'no commit holds'` over `docs`, `apps/desktop/role-bundle` and `apps/desktop/src`, prints the rule on a pane and `apps/desktop/role-bundle/skills/inspection/SKILL.md:221` among the statements of this fact. Both hold once the fix stands, and neither needs a change. A statement in other words escapes that search.

```diff
diff --git a/apps/desktop/src/daemon/chain-command-left.ts b/apps/desktop/src/daemon/chain-command-left.ts
index 82b03469..bc58d870 100644
--- a/apps/desktop/src/daemon/chain-command-left.ts
+++ b/apps/desktop/src/daemon/chain-command-left.ts
@@ -13,10 +13,11 @@ import type { LeavesStep } from "./chain/answers";
 import { chainStoppedSays, stageName } from "./chain/says";
 import { type CommandContext, Refusal, here } from "./chain-command-here";
 import { fileAt } from "./commit-reads";
-import { RECORD_FILE } from "./decision-record";
-import { oneLine, readDecisionRecord } from "./decision-record-text";
+import { RECORD_FILE, writeRecord } from "./decision-record";
+import { type AddedBlock, addedBlockIn, addedBlocks, oneLine, readDecisionRecord, withoutAddedBlock } from "./decision-record-text";
+import { repositoryFileText } from "./repository-file";
 import type { Place } from "./stage-commit";
-import { stageChange, stepsOwed } from "./stage-outcome";
+import { stageChange } from "./stage-outcome";
 
 /** A role's answer, as a subcommand records it. */
 export interface TakenAnswer {
@@ -53,6 +54,23 @@ async function committedRecord(context: CommandContext): Promise<string> {
   }
 }
 
+/** Whether the text holds the step as this answer leaves it, `left` or marked taken: in its words, by the role and on its grounds, which Owlery's sign may follow (`chain/answer-steps.ts#signedGrounds`). */
+const holds = (text: string, role: string, step: LeavesStep): boolean =>
+  readDecisionRecord(text).steps.some(({ does, how, by, grounds, state }) => does === oneLine(step.does) && how === oneLine(step.how) && (state === "left" || (by === role && grounds.startsWith(oneLine(step.grounds)))));
+
+/** The steps a call wrote into the worktree's record of decisions, and where. */
+interface Written {
+  place: Place;
+  blocks: readonly AddedBlock[];
+}
+
+/** Takes the steps a refused call wrote out of the worktree's record of decisions, where no commit holds them and each stands as the call wrote it. So the view shows no step the person could take before the same call leaves it once more. */
+function takenOut({ place: { worktree, directory }, blocks }: Written, committed: string): void {
+  const loose = blocks.filter((block) => addedBlockIn(committed, block) === null);
+  if (loose.length === 0 || repositoryFileText(join(directory, RECORD_FILE)) === null) return;
+  writeRecord(worktree, directory, (text) => loose.reduce((next, block) => (addedBlockIn(next, block) === "as added" ? withoutAddedBlock(next, block) : next), text));
+}
+
 /**
  * Runs `record`, a subcommand that records the answer of a stage run as
  * `role`, whose file `read` gives, and gives what it prints with the key
@@ -69,6 +87,7 @@ export async function recordingSteps(context: CommandContext, role: string, read
   let answer: AnswerSteps | null = null;
   let passed = false;
   let left: string[] = [];
+  const written: Written[] = [];
   const take = (): TakenAnswer => {
     const { rest, steps, refused } = (answer = answerStepsOf(read(), role));
     return {
@@ -82,6 +101,8 @@ export async function recordingSteps(context: CommandContext, role: string, read
           left: (text, owed) => {
             const changed = change(text, owed);
             left = doneBy(changed, steps);
+            // `route` commits what a refused call of its own left, the step with it, and reads no file then.
+            if (kind !== "route") written.push({ place, blocks: addedBlocks(text, changed) });
             return changed;
           },
         };
@@ -100,12 +121,18 @@ export async function recordingSteps(context: CommandContext, role: string, read
     };
   } catch (error) {
     if (passed) throw error;
+    const committed = await committedRecord(context);
+    try {
+      for (const each of written) takenOut(each, committed);
+    } catch {
+      // A record that cannot be read or written keeps the steps, which the sentence below names.
+    }
     try {
       answer ??= answerStepsOf(read(), role);
     } catch {
       throw error;
     }
-    const uncommitted = answer.steps.length === 0 ? [] : stepsOwed(await committedRecord(context), answer.steps);
+    const uncommitted = answer.steps.filter((step) => !holds(committed, role, step));
     if (uncommitted.length === 0) throw error;
     const message = error instanceof Error ? error.message : String(error);
     throw new Refusal(`${(error instanceof Refusal ? message : chainStoppedSays(message)).trimEnd()}\n${stepsUncommittedSays(uncommitted)}`);
diff --git a/apps/desktop/test/chain-command-left.test.ts b/apps/desktop/test/chain-command-left.test.ts
index 70541f87..587010fd 100644
--- a/apps/desktop/test/chain-command-left.test.ts
+++ b/apps/desktop/test/chain-command-left.test.ts
@@ -15,7 +15,7 @@ import { afterEach, describe, expect, it } from "vitest";
 import { fixPassSubject, ROUTE_SUBJECT } from "../src/daemon/chain/record-names";
 import { batchRecordText } from "../src/daemon/comment-batch";
 import { ANSWER_NOT_USED_SAYS } from "../src/daemon/chain-command-stages";
-import { readDecisionRecord } from "../src/daemon/decision-record-text";
+import { readDecisionRecord, withStepTaken } from "../src/daemon/decision-record-text";
 import { clean, closesBlock, commitFix, givenInspection, givenRound, leavesBlock, metBlock, proofs, roundRecord, runSection } from "./chain-roles";
 import { TODAY, commitAll, head, refuseOnce, status, write } from "./chain-work-item";
 import { type Owed, commandOn, commandWorld } from "./chain-command-run";
@@ -148,6 +148,20 @@ describe("the steps a role's answer leaves in a pane (#2022)", () => {
     expect((await on.run(call)).err).toBe("The records owe review round 2, and `fix-pass` records a fix pass. Ask `owed` for the step.\n");
   });
 
+  it("stand in no record after a refused call, so the person is shown none before the same call leaves it once, and a refused call names none that a commit holds and the person marked taken (S14)", async () => {
+    const on = await commandOn(cleanups, { world: greetWork });
+    await toPass(on, [1]);
+    const call = ["fix-pass", on.answer("pass.md", `${closesBlock(1, `fixed ${commitFix(on.repo)}`)}\n${ACT}`), "--by", "agent-crafter"];
+    refuseOnce(on.repo, fixPassSubject(1));
+    expect((await on.run(call)).err.endsWith(uncommitted(PUBLISH))).toBe(true);
+    expect(readDecisionRecord(read(join(on.repo, DECISIONS))).steps).toEqual([]);
+    expect(await on.said(call)).toMatchObject({ open: [], left: [PUBLISH] });
+    write(on.repo, DECISIONS, withStepTaken(read(join(on.repo, DECISIONS)), 1));
+    commitAll(on.repo, "chore: mark a step taken");
+    expect((await on.run(call)).err).toBe("The records owe review round 2, and `fix-pass` records a fix pass. Ask `owed` for the step.\n");
+    expect(stepsAt(on)).toEqual([{ ...stepsBy("crafter")[0], state: "taken" }]);
+  });
+
   it("are named by a call refused before it records the stage: one that lacks an option, one that records another step than the records owe, and one over a round record that does not read (S14)", async () => {
     const on = await commandOn(cleanups, { world: greetWork });
     await started(on);
```

```aicd
verdict: fixed 6cdeb7fdf
answer: Three commits, 822b39c58, 6883a4a5c and 6cdeb7fdf. A refused call takes the steps it wrote out of the worktree's record again, and a refusal names no step its answer left that the head holds as taken. The round's diff was read and rewritten in four points. (1) It counted every step the head holds as taken on the same grounds as held, so a second pass of a round that leaves the act anew by design would have lost its name at a refusal. The match now holds only where the call was refused before the records owed its stage. (2) It took steps out where the head cannot be read, and so could take a committed one. Nothing goes then. (3) It left a record of the head line alone where the call had made the file, and blank lines where it had not, and the next commit would have carried either, which beside a verdict makes the inspection lapse. The record goes back to what stood, and a file the call made goes. (4) Its helpers stand inside `recordingSteps`, since the frame names no such unit. What the replaced read of a refusal decided, and what holds each: a step the head holds `left` is not named, "are named by a call whose commit a hook refused"; one it lacks is named, the same case; a head that cannot be read gives an empty record and names each step, held by no case and unchanged; a step the head holds as taken was named, which the fix drops for the answer's own alone, "stand in no record after a refused call". The new cases and the widened case of S12 were seen red with `apps/desktop/src/daemon` as a616d3eaf holds it. Mutants: 14 over the changed lines, 13 red; one survived the first run, the match without the act and the way, and the case "stand in no record after a refused call" was widened and reads red on each of the two alone. What stays open: a step the person marks taken while the hook of the refused commit still runs, in `gaps.md` *Not done*. The third row of `frame/design.md` *Cases left out* no longer holds and is the orchestrator's to take out. Run again, `git grep -n -F 'no commit holds'` over `docs`, `apps/desktop/role-bundle` and `apps/desktop/src` prints of this fact the rule on a pane, the pane's text and the comments of `apps/desktop/src/daemon/chain-command-left.ts`, which hold; its other lines are of other facts. Cases that drive another program: none in `apps/desktop/test/chain-command-left.test.ts`, the command in the case's own process, with git and its hooks in a repository of the case, each act awaited before the next
location: `apps/desktop/src/daemon/chain-command-left.ts`, `apps/desktop/src/daemon/stage-outcome.ts`, `apps/desktop/test/chain-command-left.test.ts`, `agentory/threads/1798312223-a-step-for-the-person-is-not-lost/changelog.md`, `agentory/threads/1798312223-a-step-for-the-person-is-not-lost/gaps.md`
```

## Confirmations

What matched: whether the change does what the issues ask, answered in each way a stage of the daemon's chain ends and in each subcommand of a pane. By a run: a build, a frame, a round and an inspection that failed on what they left, a judgment after a round and a ruling during a build whose commit a hook refused once, a step in the words of one that stands, and `route`, `round` and `fix-pass` refused and called again (`## Probes`). By reading: a commit the daemon's end cut, a take-back, a merge pass, a stage that ended at a usage limit, a batch of line comments and an inspection in a pane (`apps/desktop/src/daemon/daemon-chain-stage.ts:396`, `apps/desktop/src/daemon/cut-commit.ts`, `apps/desktop/src/daemon/chain-command-comments.ts:34`, `apps/desktop/src/daemon/chain-command-stages.ts:736`). Finding 1 is the one case in which the answer is no.

What matched: whether what worked before still works, answered in the commit of a failed stage's steps. In each probe it held `decisions.md` alone, a loose file and the drafts of a frame stayed outside it, and the next start ran the stage that was owed. Where the refused commit was a judgment's or a ruling's, the steps' commit also carried the decision the stage had written into that same file. The next start then closed the findings of the settlement in the round's record with no second session, and built the phase the ruling was for. A text that opens with a heading, a fence, a comment or a `state:` line stays one line of its field.

What matched: whether the tests protect the change. The breaks of the build's claims cover the reader, the sign, the take-back, the kept kinds and the five subcommands, and the round broke the two roles they leave out, `route`'s and `round`'s, which both read red. A third break, of what a failed stage's steps are read against (`apps/desktop/src/daemon/daemon-chain-stage.ts:490`), leaves the cases of `apps/desktop/test/chain-failed-steps.test.ts` green. It changes nothing a person gets: a step the head holds adds no line, and `commitPaths` makes no commit where no path differs. No case holds finding 1.

Cases that drive another program:

- `apps/desktop/test/chain-failed-steps.test.ts` "stand in one commit of the record alone before": the reads at lines 78 and 79 stand on the stage listed as failed, shown reached by `c.chain(1, "stopped")` at line 77
- `apps/desktop/test/chain-failed-steps.test.ts` "get no second step where the next run leaves the act": the removal at line 87 and the start at line 88 stand on the chain stopped, shown reached at line 86; the read at line 91 stands on the second run's end, shown reached by the wait for a further stage at line 89 and `ended(c)` at line 90
- `apps/desktop/test/chain-failed-steps.test.ts` "stand written in the worktree's record where a hook refuses their commit": the reads at line 100 stand on the stage listed as failed, shown reached at line 99
- `apps/desktop/test/chain-failed-steps.test.ts` "are committed once by the next daemon": the close at line 112 stands on git held in the commit, shown reached by the wait for the hook at line 111; the reads at line 114 stand on git's end, shown reached by `hook.over()` at line 113; the reads at line 118 stand on the second daemon's chain, shown stopped by the wait at line 117
- `apps/desktop/test/chain-failed-steps.test.ts` "are said to stand in no record": the reads at lines 128 and 134 stand on each stage listed as failed, shown reached at lines 127 and 133
- `apps/desktop/test/chain-failed-steps.test.ts` "stand in its commit where Owlery refuses a": the reads at line 145 stand on the stage listed as failed, shown reached at line 144
- `apps/desktop/test/chain-failed-steps.test.ts` "say so where a fix pass left a finding open": the reads at line 156 and the start at line 157 stand on the chain stopped, shown reached at line 153; the read at line 160 stands on the second run's end, shown reached at lines 158 and 159
- `apps/desktop/test/chain-failed-steps.test.ts` "say so where a build asked and left no phase record": the read at line 170 stands on the chain ended, shown reached by `ended(c)` at line 169
- `apps/desktop/test/chain-merge-cut.test.ts` "is taken back at a second refusal": the read at line 102 stands on the chain ended, shown reached by `ended(c)` at line 99
- `apps/desktop/test/chain-merge-cut.test.ts` "is taken back, and leaves its question and its step in the record": the read of the take-back's commit stands on that commit and on the chain no longer running, both shown reached by the wait at line 118
- `apps/desktop/test/chain-stage-refused.test.ts` "stops the chain once more where the commit a daemon's end cut is refused": the read of the two commits at line 116 stands on the chain rested, shown reached by the wait at line 112
- `apps/desktop/test/chain-failed-questions.test.ts` "stand in the worktree's record where a hook refuses their commit": the read of the log at line 137 stands on the stage listed as failed, shown reached at line 134
- none in `apps/desktop/test/chain-command-left.test.ts`, `apps/desktop/test/chain-command-stages.test.ts`, `apps/desktop/test/chain-command-comments.test.ts`, `apps/desktop/test/added-sentences.test.ts`, `apps/desktop/test/chain-route-left.test.ts` and `apps/desktop/test/cut-commit.test.ts`: the command or the function in the case's own process, with git in a repository of the case, each act awaited before the next
- none in `apps/desktop/test/answer-steps.test.ts`, `apps/desktop/test/stage-outcome.test.ts`, `apps/desktop/test/chain-answers.test.ts`, `apps/desktop/test/chain-prompts.test.ts`, `apps/desktop/test/finding-step.test.ts` and `apps/desktop/test/met-findings.test.ts`: functions called with values
- none in `apps/desktop/test/role-bundle-findings.test.ts`, `apps/desktop/test/role-bundle-frame.test.ts`, `apps/desktop/test/role-bundle-review.test.ts` and `apps/desktop/test/role-bundle-texts.test.ts`: files of the tree read

One subject: `apps/desktop/src/daemon/chain-command-stages.ts` holds the subcommands that hand and record a stage in a pane, and what this change adds there is the call into `apps/desktop/src/daemon/chain-command-left.ts`, where the steps' own logic stands.

One subject: `apps/desktop/test/chain-prompts.test.ts` holds what a stage's prompt says, and this change adds one line to a list of the subjects a prompt names.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` prints no line for the work's cases at the target.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the orchestrator's exception in issue #2021 covers a `leaves:` block whose fence never closes at the end of a failed stage's answer. The exception names a list, a quote and a fold, and the frame's deferred row and `gaps.md` name the unclosed fence too. The probe found that it is recorded nowhere and that no sentence says so, as for a stage that finished | `frame/design.md` *Cases left out*, first row | the orchestrator, by one word added to the exception, since #2059 names the case |
| That the built app keeps a failed pass's step, on the real path | `gaps.md` *Not verified*, row 1 | the orchestrator, before the preflight |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_pane.test.ts`, P1: a hook refuses a fix pass's commit, the person marks its step taken, the hook refuses the call once more, the call runs again, and then once more | a step in the worktree after the first refusal; after the call that records, step 1 `taken` and step 2 `left` in the same words; the call after it refused with "No commit holds" for a step the head holds |
| the same, P2: a `leaves:` block in a list, in a quote and in a fold; one whose fence does not close with text after it; one inside the round's record | no step and no word for the first three; the last two refused, the unclosed one with "that step stands in no record", the other with the step named |
| the same, P3 and P5: another answer after a refused call; `route` refused and called again with the same file | two steps, neither signed; one step in the judgment's commit, with an empty `left` |
| the same, P4 and P7: steps whose texts are a heading, a fence, a comment, a `state:` line and a fold's tag, signed; a call over a loose edit of `decisions.md` | eight steps read back, each `left` in its own text, with no decision or question beside them; the step committed with the record |
| the same, P6: an inspection whose answer holds an `asks:` block | refused by name of the line, with both steps named; the hook of the probe was not reached |
| `node scripts/test-in-electron.mjs test/test_tmp_daemon.test.ts`, D1 and D10: a settlement after round 1 and a ruling during a build, each commit refused once by a hook, with a step in the answer | the step signed in a commit of `decisions.md` alone, which also holds the stage's decision; the next start runs no second orchestrator, closes the three findings in the round's record or builds the phase, and leaves one step |
| the same, D2, D4, D5 and D8: an inspection, a frame, a build and a round that fail with a step | a commit of `decisions.md` alone before the stop; the frame's drafts, the phase record and the loose file stay outside it; the next start runs the stage again, finishes, and leaves one step. The first run of D5 failed in the probe's own second build, which had nothing to commit, and passed once the probe gave it a file |
| the same, D9: a session that ends with an error after a whole block; a failed pass with a block in a list and one whose fence never closes | no step and no word in each of the three |
| `agentic mutate apps/desktop/src/daemon/chain-command-stages.ts --timeout 3600 --replace 'recordingSteps(context, ROLE_OF.route.role' 'recordingSteps(context, ROLE_OF.round.role' --replace 'recordingSteps(context, ROLE_OF.round.role' 'recordingSteps(context, ROLE_OF.route.role' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/chain-command-left.test.ts --bail 1'"` | 2 mutants, 2 red |
| `agentic mutate apps/desktop/src/daemon/daemon-chain-stage.ts --timeout 3600 --replace 'const steps = stepsOwed(committed ?? "", left.steps);' 'const steps = [...left.steps];' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/chain-failed-steps.test.ts --bail 1'"` | SURVIVED, with no difference a person gets, as *Confirmations* says |
| the diff of finding 1 in the clone, then `node scripts/test-in-electron.mjs test/chain-command-left.test.ts` | 11 cases pass; with `apps/desktop/src/daemon/chain-command-left.ts` put back, the added case fails, over a step where it expects none |
| the same diff, then the probe's P1, P3, P5 and P7 with `test/chain-command-left.test.ts`, `test/chain-route-left.test.ts` and `test/chain-command-comments.test.ts` | P1 finds no step to mark after the refusal, which ends the probe there; P3 leaves one step; the other cases the run selected pass |
