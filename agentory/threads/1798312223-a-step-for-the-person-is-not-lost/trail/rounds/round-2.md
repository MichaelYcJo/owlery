# Review round 2: 1798312223-a-step-for-the-person-is-not-lost

```aicd
target: 9872a0e62, fixes d8ca2bc2a..9872a0e62
```

## Findings

### 1. In a pane, a refused call takes a step out of the record though it could not read whether the branch holds that step, and no case holds what it does where the head cannot be read

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/chain-command-left.ts:52`, `apps/desktop/src/daemon/chain-command-left.ts:135`, `apps/desktop/test/chain-command-left.test.ts`
evidence: executed `agentic mutate` on `apps/desktop/src/daemon/chain-command-left.ts`, mutant 1, and the added case of the diff below at the target, both rows of `## Probes`
regression: round-1#1
recurs: round-1#1
```

Why it matters: the unit is `recordingSteps`, with `committedRecord`, which it reads the head's record through, and round 1's finding 1 stood in `recordingSteps` too. The frame's S14 has a refused call name each step that no commit holds. The fix added the take-out, and its comment promises that "Nothing goes where the head cannot be read". Two things about that promise do not hold, and both came with the fix.

The first is the read. `committedRecord` reads the record with `fileAt`, which gives null for any git that failed as well as for a file the commit does not hold (`apps/desktop/src/daemon/commit-reads.ts:782`). So where the head reads and its record does not, the call takes the record for empty. A step that a commit made meanwhile holds then goes out of the worktree's `decisions.md`, the view no longer lists it, and the next commit of that file would take it off the branch. The step is not lost with no word, since the refusal names it. `fileReadAt`, beside `fileAt`, is the reader for "a caller a failed read must stop".

The second is the test. With the failed read of the head turned into an empty record, the twelve cases of the file stay green, so nothing keeps the step in place where the worktree left its branch while the hook ran. The code does keep it there (probe R3). The close says of that state that it is held by no case.

It takes a commit of the record during the refused commit, and then a git that fails, to reach the first half. So this is a small defect with a small fix, and nothing here reopens finding 1 of round 1.

The added case opens both states with a hook. It passes with the diff, fails at the target over its second half, and failed under mutant 1 over its first.

```diff
diff --git a/apps/desktop/src/daemon/chain-command-left.ts b/apps/desktop/src/daemon/chain-command-left.ts
index 765899f1..a2daf791 100644
--- a/apps/desktop/src/daemon/chain-command-left.ts
+++ b/apps/desktop/src/daemon/chain-command-left.ts
@@ -14,7 +14,7 @@ import { type AnswerSteps, answerStepsOf } from "./chain/answer-steps";
 import type { LeavesStep } from "./chain/answers";
 import { chainStoppedSays, stageName } from "./chain/says";
 import { type CommandContext, Refusal, here } from "./chain-command-here";
-import { fileAt } from "./commit-reads";
+import { fileReadAt } from "./commit-reads";
 import { RECORD_FILE, writeRecord } from "./decision-record";
 import { addedBlockIn, addedBlocks, oneLine, readDecisionRecord, withoutAddedBlock } from "./decision-record-text";
 import { repositoryFileText } from "./repository-file";
@@ -46,10 +46,10 @@ const doneBy = (text: string, steps: readonly LeavesStep[]): string[] =>
 /** What a refused call says of the steps no commit holds. */
 export const stepsUncommittedSays = (steps: readonly LeavesStep[]): string => `No commit holds what the answer leaves for the person: ${steps.map(({ does }) => `"${oneLine(does)}"`).join(", ")}. The same call with the file records ${steps.length === 1 ? "it" : "them"} once the cause is mended.`;
 
-/** The text of the record of decisions the worktree's head holds, empty where it holds none. It throws where the worktree or its head cannot be read. */
+/** The text of the record of decisions the worktree's head holds, empty where it holds none. It throws where the worktree, its head or the record there cannot be read. */
 async function committedRecord(context: CommandContext): Promise<string> {
   const { worktree, head, directory } = await here(context);
-  return directory === null ? "" : ((await fileAt(worktree, head, relative(worktree, join(directory, RECORD_FILE)).split("\\").join("/"))) ?? "");
+  return directory === null ? "" : ((await fileReadAt(worktree, head, relative(worktree, join(directory, RECORD_FILE)).split("\\").join("/"))) ?? "");
 }
 
 /**
diff --git a/apps/desktop/test/chain-command-left.test.ts b/apps/desktop/test/chain-command-left.test.ts
index 1f95e4b5..3a0b30ea 100644
--- a/apps/desktop/test/chain-command-left.test.ts
+++ b/apps/desktop/test/chain-command-left.test.ts
@@ -191,6 +191,26 @@ describe("the steps a role's answer leaves in a pane (#2022)", () => {
     expect([stepsAt(on), status(on.repo)]).toEqual([stepsBy("crafter"), []]);
   });
 
+  it("stay in the worktree's record after a refused call where the head, or the record it holds, cannot be read, and are named (S14)", async () => {
+    const on = await commandOn(cleanups, { world: greetWork });
+    await toPass(on, [1]);
+    const call = ["fix-pass", on.answer("pass.md", `${closesBlock(1, `fixed ${commitFix(on.repo)}`)}\n${ACT}`), "--by", "agent-crafter"];
+    const steps = (): string[] => readDecisionRecord(read(join(on.repo, DECISIONS))).steps.map(({ does }) => does);
+    const file = join(on.repo, ".git/HEAD");
+    const names = read(file);
+    refuseOnce(on.repo, fixPassSubject(1), `git rev-parse HEAD > "${file}.new"; mv "${file}.new" "${file}"`);
+    expect((await on.run(call)).err.endsWith(`.\n${uncommitted(PUBLISH)}`)).toBe(true);
+    expect(steps()).toEqual([PUBLISH]);
+    writeFileSync(file, names);
+    // The hook commits the record of decisions alone, and git can then not read the text that commit holds.
+    const index = `GIT_INDEX_FILE="${join(on.folder, "index")}"`;
+    const record = join(on.repo, DECISIONS);
+    rmSync(record);
+    refuseOnce(on.repo, fixPassSubject(1), `${index} git read-tree HEAD; ${index} git add "${record}"; git update-ref HEAD "$(git commit-tree "$(${index} git write-tree)" -p HEAD -m "chore: record a word")"; id="$(git hash-object "${record}")"; rm -f "${join(on.repo, ".git/objects")}/$(echo "$id" | cut -c1-2)/$(echo "$id" | cut -c3-)"`);
+    expect((await on.run(call)).err.endsWith(`.\n${uncommitted(PUBLISH)}`)).toBe(true);
+    expect(steps()).toEqual([PUBLISH]);
+  });
+
   it("are named by a call refused before it records the stage: one that lacks an option, one that records another step than the records owe, and one over a round record that does not read (S14)", async () => {
     const on = await commandOn(cleanups, { world: greetWork });
     await started(on);
```

```aicd
verdict: fixed a86cc3c89
answer: The round's diff was read and taken as it stands: `committedRecord` reads the record with `fileReadAt`, so a read that fails takes no step out, and one case holds both a head and a record that cannot be read. The new case is red with `apps/desktop/src/daemon` as 9872a0e62 holds it, and the mutant that read a failed head as an empty record, which survived the round, is red on it. What the replaced read decided: a record the head holds and one it does not hold read as before, held by "stand in no record after a refused call" and "are named by a call whose commit a hook refused"; a failed read taken for an empty record is dropped, which is the defect. The paths of `recordingSteps`, each with its case, in `apps/desktop/test/chain-command-left.test.ts` where no other file is named. A call that records: with steps, the five cases of the subcommands; with none, "left: []" in `apps/desktop/test/chain-command-stages.test.ts`; with the file passed over, "are of the file alone". A refused call: the file passed over, "are of the file alone"; no file to read, `apps/desktop/test/chain-route-left.test.ts`; refused before the records owe the stage, "are named by a call refused before it records the stage", and with the step taken at the head, "stand in no record after a refused call"; a `leaves:` block that does not read, "are recorded by no call"; the commit refused over a record the call made, "stand in no record after a refused call", over one that stood, "say that the pass did not finish", and for `route`, "are of the file alone"; a step committed or marked taken meanwhile, "stay in the worktree's record after a refused call where a commit made meanwhile holds them"; a read that fails, the new case, over the one catch that a failed write of the record ends in too, for which no case of its own stands. The nit on `gaps.md` *Not done* is taken with the limits of the probes R4 and R6. Cases that drive another program: none in `apps/desktop/test/chain-command-left.test.ts`, the command in the case's own process, with git and its hooks in a repository of the case, each act awaited before the next
location: `apps/desktop/src/daemon/chain-command-left.ts`, `apps/desktop/test/chain-command-left.test.ts`, `agentory/threads/1798312223-a-step-for-the-person-is-not-lost/gaps.md`
```

## Confirmations

```aicd
confirms: round-1#1
```
What holds: a refused call takes the steps it wrote out of the worktree's record again (`apps/desktop/src/daemon/chain-command-left.ts:105`), so the view shows none to take before the same call leaves it once. The probe of round 1 ran again on a fix pass: no `decisions.md` after the refusal, one step after the same call, and no "No commit holds" in a further call once the person had taken it. The departures from round 1's diff hold on their grounds. The replaced comparison is not a mechanism taken out: `stepsOwed` still decides, and the fix adds a guard behind it. The mutant that survived the pass's first run is held by a case now, as the close says.

What matched: whether the change does what the issues ask, answered for each subcommand a hook refuses. `round`, `fix-pass`, `comments` and `inspect` leave no step in the worktree after the refusal and one of each after the same call, and a refused `route` keeps its step for the next `route`. The verdict recorded after such a refusal stands at the head, and `owed` hands no second inspection.

What matched: whether `decisions.md` goes back to exactly what stood, answered by its bytes over a committed record, a loose edit, a record with no last newline and one that ends in blank lines, each the same as before the call. A record the call made is removed. Where the pass also took in a reversal, the record keeps the reversal written `applied`, byte for byte as a refused call that leaves no step does, so the steps alone go. A step a commit made meanwhile holds stays, and so does one the person marked taken meanwhile (`apps/desktop/test/chain-command-left.test.ts:177`).

What matched: whether what the merge of the base brought in contradicts the work. The merge resolved nothing by hand, and none of the files it brought is one the work changes or reads for a step.

What matched: whether the tests protect the fix. The breaks of the route's exception, of the removal of a record the call made and of the text put back each read red. Finding 1 names the one that does not.

Cases that drive another program: none in `apps/desktop/test/chain-command-left.test.ts`, the command in the case's own process, with git and its hooks in a repository of the case, each act awaited before the next

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` prints no line, so none of the cases the fix pass added is a candidate.

## Nits

| What differs | Location |
|---|---|
| "The step stands in the view for the length of the hook alone" leaves out two states in which it stands longer: the call was ended while the hook ran, and the head could not be read after the refusal. The mark does not stay in the worktree alone either, since the daemon commits a word of the person's once it can. In its place: "The step stands in the view while the hook runs, and until the next call where the call was ended meanwhile or the head could not be read after it." | `agentory/threads/1798312223-a-step-for-the-person-is-not-lost/gaps.md` *Not done* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the exception in issue #2021 covers a `leaves:` block whose fence never closes, carried from round 1 | `frame/design.md` *Cases left out*, first row | the orchestrator |
| That the built app keeps a failed pass's step, on the real path | `gaps.md` *Not verified*, row 1 | the orchestrator, before the preflight |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_pane2.test.ts`, R1: round 1's probe P1 again | no record of decisions and a clean tree after the refusal; step 1 `left` after the same call; the further call names no step, and the record holds one step, `taken` |
| the same, R2: the text of `decisions.md` before a refused fix pass and after it, for the five texts *Confirmations* names, with a pass that leaves two steps and one that leaves none | the same bytes as before the call in the first four; with a reversal, the same bytes as after the pass that leaves none |
| the same, R3: a hook that detaches HEAD and refuses | the step stays in the worktree and is named; on the branch again, the same call leaves it once |
| the same, R4: the files put back as they stood while the hook ran, as a call ended then leaves them, and the step marked taken | the same call is refused over the round record, which the ended call left with its closes, and names the step |
| the same, R5: `round`, `inspect` and `comments`, each refused once by a hook and called again | after each refusal the record as before, or none; after the call each step once; `owed` prints `cleared` after the inspection |
| the same, R6: a pass that left a finding open, its step taken, then the same call again, and a second pass with the same act called without `--by` | the same call names the step though the head holds it as taken; the call without `--by` does not name the second pass's step; the second pass, called whole, leaves it |
| `agentic mutate apps/desktop/src/daemon/chain-command-left.ts --timeout 3600 --replace 'committed = await committedRecord(context);' 'committed = await committedRecord(context).catch(() => "");' --replace 'if (back && made) rmSync(file);' 'if (back) rmSync(file);' --replace '() => (back ? text : without)' '() => without' --replace 'if (kind === "route") return changed;' '' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/chain-command-left.test.ts --bail 1'"` | mutant 1 SURVIVED, mutants 2 to 4 red |
| the diff of finding 1 in the clone, then `node scripts/test-in-electron.mjs test/chain-command-left.test.ts` | 13 cases pass; the added case fails under mutant 1 at its first half, and at the target at its second, each over a record the call had removed |
