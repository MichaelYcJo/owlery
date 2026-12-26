# Review round 3: 1798200998-what-a-cut-stage-left-is-told

```aicd
target: 481223512522dadf3ff518cad961ac4d778c8517, fixes e9ea6c353..481223512
```

The round was taken by a proofer that had seen no earlier one, so it read the whole change against `origin/release/next` at `e48f91638` and not the range alone. The range holds the merge `f96a0a00c`.

## Findings

### 1. Where a stage is cut a second time and leaves the same files the same way, nobody is told, and a merge goes out over them

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/cut-stage-files.ts:117`, `apps/desktop/src/daemon/run-files-kept.ts:43`, `apps/desktop/src/daemon/daemon-chain-stage.ts:341`, `apps/desktop/test/chain-cut-files.test.ts`, `apps/desktop/test/cut-stage-files.test.ts`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_again.test.ts` and `test/test_tmp_twice.test.ts`; read `apps/desktop/src/daemon/stage-outcome.ts:69`
regression: round-2
```

Why it matters: `untold` counts a decision as told where the record holds one in the same words, whenever it was written. The words name the stage, the path and "made" or "changed", and nothing of the run. A stage that runs again bears the same name, so its second leaving reads as the first one.

The daemon probe did what a person would do. A fix pass wrote `.vscode/tasks.json` and was cut, and the next daemon told it. The person deleted the file. The pass ran again, wrote the file with other content and was cut again. The daemon after that wrote no decision, made no commit and removed the kept read, with the file standing in the worktree: one decision, one commit.

The module probe pressed "Merge" at that point, after the person had also reversed the first decision. `beforeMerge` gave null, so the merge goes on. The issue's second *Done when* item says that no merge goes out while such names stand untold. A `.env` file takes the same way. A stage that ends without a cut appends its decision each time (`stage-outcome.ts#stageChange`), so only the cut one is silent.

The comparison itself came with phase 1. The fix pass of round 2 widened it in `0701130fc`, which its commit names as telling a file once: with `ended`, a decision that an earlier, uncut run of the stage wrote in its own words silences a later cut run too, which the second module probe showed. The frame's T11 asks for once over two askers and over a daemon that ends half way, which are one leaving. The `chosen` row of `frame/plan.md` "writes no decision the record already holds in the same words" is what reads two leavings as one, so that row, and H1 for the new field, take the fix's words from the orchestrator.

The fix keeps, with the read before the session, the ids of the decisions the record held then, and counts none of those as told. What the replaced comparison handles stays: two askers at once, an end between the write and the commit, an end between the commit and the removal of the read, and the words of the stage's own end. The decision on unsigned commits still comes once for the work item, by its words. A kept file of an earlier build names no ids and is read as today. A kept read that does not read twice over the same stage still tells once, since nothing says what stood.

With the fix, `tsc --noEmit` exits 0 and the 80 cases of `chain-cut-files`, `cut-stage-files`, `cut-files-merge`, `run-files` and `chain-run-files-live` pass. The new daemon case and the new line on `untold` fail without it.

```diff
diff --git a/apps/desktop/src/daemon/cut-stage-files.ts b/apps/desktop/src/daemon/cut-stage-files.ts
index 9ef2aef2..7b00b185 100644
--- a/apps/desktop/src/daemon/cut-stage-files.ts
+++ b/apps/desktop/src/daemon/cut-stage-files.ts
@@ -39,7 +39,7 @@ import type { Held, RepositoryStore } from "./repositories";
 import { repositoryFileText } from "./repository-file";
 import { RUN_HEAVY, editsSaid, runFilesAfter } from "./run-files";
 import { type KeptReads, dropRunFiles, keptRunFiles } from "./run-files-kept";
-import { unsignedDecision } from "./role-signing";
+import { UNSIGNED_DECIDED, unsignedDecision } from "./role-signing";
 import { commitRecords, firstWords } from "./stage-commit";
 import { type KeptCommit, readKept, writeKept } from "./stage-commit-kept";
 import { FAILED_STAGE_SUBJECT, type LocalDecision } from "./stage-outcome";
@@ -113,10 +113,10 @@ export function cutDecisions(kept: KeptReads, said: CutSaid, reads: CutReads, di
   return owed;
 }
 
-/** The decisions of `owed` that the text of a record of decisions does not hold in the same words, nor in those at their place in `ended`: a daemon that ended between the write and the removal of the kept read left them there, in the words of a stage that ended where the stage's own end wrote them. */
-export function untold(text: string, owed: readonly LocalDecision[], ended: readonly LocalDecision[] = []): LocalDecision[] {
+/** The decisions of `owed` that the text of a record of decisions does not hold in the same words, nor in those at their place in `ended`: a daemon that ended between the write and the removal of the kept read left them there, in the words of a stage that ended where the stage's own end wrote them. A decision whose id `stood` names stood before the stage's session and tells of an earlier run of it, so it does not count, but for the one on unsigned commits, which comes once for the work item. */
+export function untold(text: string, owed: readonly LocalDecision[], ended: readonly LocalDecision[] = [], stood: readonly number[] = []): LocalDecision[] {
   const { decisions } = readDecisionRecord(text);
-  const holds = (each: LocalDecision | undefined): boolean => each !== undefined && decisions.some(({ kind, by, decided }) => kind === each.kind && by === each.by && decided === oneLine(each.decided));
+  const holds = (each: LocalDecision | undefined): boolean => each !== undefined && decisions.some(({ id, kind, by, decided }) => (each.decided === UNSIGNED_DECIDED || !stood.includes(id)) && kind === each.kind && by === each.by && decided === oneLine(each.decided));
   return owed.filter((each, at) => !holds(each) && !holds(ended[at]));
 }
 
@@ -237,12 +237,14 @@ export class CutStageFilesSubject {
     const owed = commit === null ? cutDecisions(kept, said, reads) : [];
     // The same in the words of the stage's own end, which stand where that end wrote them and the daemon ended before their commit.
     const ended = commit !== null || said.stage === null ? [] : cutDecisions(kept, said, reads, stageDiffers(said.stage));
+    // A decision the record held before the session tells of an earlier run of the stage, though its words are the same.
+    const earlier = kept.is === "read" ? kept.stood : undefined;
     // The kept commit's blocks, with the ids the record gives them.
     let blocks = commit?.blocks ?? [];
     const record = join(directory, RECORD_FILE);
     const written = (): boolean => {
       const text = repositoryFileText(record) ?? "";
-      return untold(text, owed, ended).length === 0 && unrecorded(text, blocks).length === 0;
+      return untold(text, owed, ended, earlier).length === 0 && unrecorded(text, blocks).length === 0;
     };
     // Blocks the worktree's record holds were told where the stage ended, since the kept read goes with their write, and their commit stays the kept one's. Where the kept read still stands the daemon ended meanwhile, so they are committed here.
     let told: Told = { is: "nothing" };
@@ -250,7 +252,7 @@ export class CutStageFilesSubject {
       try {
         // A record that holds them already, as after a daemon that ended before it let go of the kept read, is written no second time, and the commit then holds what no commit does.
         const [stood, before] = [written(), await worktreeHead(worktree)];
-        await commitRecords({ worktree, branch, directory, bounds: this.uses.commitBounds(), left: (text) => this.withBlocks(workItemId, commit, untold(text, owed, ended).reduce(withDecision, text), (named) => (blocks = named)) }, [record], FAILED_STAGE_SUBJECT);
+        await commitRecords({ worktree, branch, directory, bounds: this.uses.commitBounds(), left: (text) => this.withBlocks(workItemId, commit, untold(text, owed, ended, earlier).reduce(withDecision, text), (named) => (blocks = named)) }, [record], FAILED_STAGE_SUBJECT);
         if (!stood || (await worktreeHead(worktree)) !== before) told = { is: "told", refused: null };
       } catch (error) {
         if (this.uses.isClosed()) return closed;
diff --git a/apps/desktop/src/daemon/daemon-chain-stage.ts b/apps/desktop/src/daemon/daemon-chain-stage.ts
index c8a109e9..c26cf6ad 100644
--- a/apps/desktop/src/daemon/daemon-chain-stage.ts
+++ b/apps/desktop/src/daemon/daemon-chain-stage.ts
@@ -54,7 +54,7 @@ import { dropsStood, endsStage, keepsStood, plantedNow, standsBefore } from "./p
 import { runFilesAfter, runFilesBefore, runFilesDecision, runFilesOfCall, withRunFiles } from "./run-files";
 import { dropRunFiles, keepRunFiles } from "./run-files-kept";
 import { type LocalDecision, SESSION_FAILED, afterFailure, envDecision, failedStageCommit, questionsOwed, sessionFailure, stageChange, stageEnded, stageRank } from "./stage-outcome";
-import { type NewStageQuestion, addedBlockIn, addedBlocks } from "./decision-record-text";
+import { type NewStageQuestion, addedBlockIn, addedBlocks, readDecisionRecord } from "./decision-record-text";
 import { writeRecordFile } from "./record-writer";
 import { repositoryFileText } from "./repository-file";
 import { whyNoCommit } from "./worktree-stands";
@@ -104,6 +104,15 @@ export interface ChainStageUses {
   machine: Pick<MachineSubject, "usageHold">;
 }
 
+/** The ids of the decisions the file of a record holds, and none where it holds none or cannot be read. */
+function decisionIds(record: string): number[] {
+  try {
+    return readDecisionRecord(repositoryFileText(record) ?? "").decisions.map(({ id }) => id);
+  } catch {
+    return [];
+  }
+}
+
 export class ChainStageSubject {
   /** The work items a person's "Start now" lets past the hold on the usage limit, each with why (`usage-hold.ts#PastHold`): no stage of the run the press starts reads the hold (`daemon-usage-hold.ts#UsageHoldSubject.startPastHold`), nor one of the run after it where `usage-hold.ts#pastHoldAfter` keeps the press for it at the run's end (`daemon-chain-run.ts#ChainRunSubject.runChain`). It stands in memory alone. */
   readonly pastHold = new Map<number, PastHold>();
@@ -290,6 +299,7 @@ export class ChainStageSubject {
     const runOf = { id: workItemId, createdAt: held.item.createdAt, worktree: held.item.worktree };
     // It may edit a file that another program runs too, so those are read the same way. What an earlier stage that the daemon's end cut left was told before this one (`cut-stage-files.ts`).
     const runBefore = grantOf(role).writes === "nowhere" ? null : await runFilesBefore(worktree);
+    const recordStood = directory === null ? undefined : decisionIds(join(directory, RECORD_FILE));
     // What stands inside the worktree as a repository before the session is the person's or the setup's, and the read after the session is held against it.
     const stood = grantOf(role).writes === "nowhere" ? null : await standsBefore(worktree);
     // The hold on the usage limit of the account the session would run under is read before the stage is listed and its session begins, so a held stage lists nothing and starts nothing. The launch reads the budgets after it (`beginHeadless`), so a work item at its budget that is held rests, and stops on its budget at the launch after the reset.
@@ -338,7 +348,7 @@ export class ChainStageSubject {
     working = { kind, round, state: "working", failure: null, startedAt: session.info.startedAt, endedAt: null, headlessId: session.info.id, refusals: 0, gate: null };
     this.chainStart.chainSet(workItemId, { ...before, says, stages: withNewestStage(before.stages, working) });
     // The adapter starts after this turn, so the reads are kept before anything of the session writes.
-    if (runBefore !== null) keepRunFiles(this.options.runDir, runOf, { files: "unread" in runBefore ? null : runBefore, env: envBefore });
+    if (runBefore !== null) keepRunFiles(this.options.runDir, runOf, { files: "unread" in runBefore ? null : runBefore, env: envBefore, stood: recordStood });
     // A daemon that closed keeps the reads: what it leaves of the stage may be written nowhere, and the next daemon tells it from them.
     const readsNamed = (): void => {
       if (!this.closed) dropRunFiles(this.options.runDir, workItemId);
@@ -358,7 +368,7 @@ export class ChainStageSubject {
     // The stage's process is ended before the next stage starts, and before the daemon reads or commits what the stage left.
     await (await session.started)?.stop();
     // A commit made from here on is no agent's, so a daemon that ends before it wrote down what the stage left keeps the head it left (`cut-stage-files.ts`).
-    if (runBefore !== null) keepRunFiles(this.options.runDir, runOf, { files: "unread" in runBefore ? null : runBefore, env: envBefore }, await worktreeHead(worktree).catch(() => null));
+    if (runBefore !== null) keepRunFiles(this.options.runDir, runOf, { files: "unread" in runBefore ? null : runBefore, env: envBefore, stood: recordStood }, await worktreeHead(worktree).catch(() => null));
     if (this.closed) throw new ChainStop("the daemon closed");
     // The first act in the worktree, before any git that could enter a repository the session planted there. A daemon that closed leaves the record, and the next one's start of the chain reads against it.
     const planted = stood === null ? null : await plantedNow(worktree);
diff --git a/apps/desktop/src/daemon/run-files-kept.ts b/apps/desktop/src/daemon/run-files-kept.ts
index 9e83cf7b..6f2e43c5 100644
--- a/apps/desktop/src/daemon/run-files-kept.ts
+++ b/apps/desktop/src/daemon/run-files-kept.ts
@@ -37,16 +37,18 @@ const fileOf = (runDir: string, workItemId: number): string => join(runDir, RUN_
 export interface ReadsBefore {
   files: RunFiles | null;
   env: EnvAround | null;
+  /** The ids of the decisions the work item's record held before the session, none where the file names none: one of them tells nothing of what this session left. */
+  stood?: readonly number[];
 }
 
 /** Keeps the reads before a stage's session, with the head the session left once it has ended (`ended`), in place of any before them, readable by the user alone. Where both failed, where the run folder refuses the file, which the log then says, or where the daemon was given none, nothing is kept. */
-export function keepRunFiles(runDir: string | undefined, { id, createdAt, worktree }: ReadOf, { files, env }: ReadsBefore, ended: string | null = null): void {
+export function keepRunFiles(runDir: string | undefined, { id, createdAt, worktree }: ReadOf, { files, env, stood }: ReadsBefore, ended: string | null = null): void {
   if (runDir === undefined || (files === null && env === null)) return;
   try {
     const file = fileOf(runDir, id);
     mkdirSync(dirname(file), { recursive: true, mode: 0o700 });
     const ran = files === null ? {} : { names: files.names, head: files.head, merging: files.merging, files: [...files.files], staged: [...files.staged] };
-    writeWholeFile(file, JSON.stringify({ form: FORM, createdAt, worktree, ...ran, ...(env === null ? {} : { env: { head: env.head, hashes: [...env.hashes] } }), ...(ended === null ? {} : { ended }) }));
+    writeWholeFile(file, JSON.stringify({ form: FORM, createdAt, worktree, ...ran, ...(env === null ? {} : { env: { head: env.head, hashes: [...env.hashes] } }), ...(stood === undefined || stood.length === 0 ? {} : { stood }), ...(ended === null ? {} : { ended }) }));
   } catch (error) {
     console.error(`the files of ${worktree} that another program runs and its .env files were read and not kept, so an end of the daemon during the stage leaves what differs in them unnamed: ${error instanceof Error ? error.message : String(error)}`);
   }
@@ -77,8 +79,8 @@ export function keptRunFiles(runDir: string | undefined, { id, createdAt, worktr
   if (value.form !== FORM || value.createdAt !== createdAt || value.worktree !== worktree) return { is: "unread" };
   const files = filesOf(value);
   const env = envOf(value.env);
-  const { ended = null } = value;
-  return files === undefined || !(ended === null || isText(ended)) || env === undefined || (files === null && env === null) ? { is: "unread" } : { is: "read", files, env, ended };
+  const { ended = null, stood } = value;
+  return files === undefined || !(stood === undefined || (Array.isArray(stood) && stood.every((id): id is number => Number.isSafeInteger(id)))) || !(ended === null || isText(ended)) || env === undefined || (files === null && env === null) ? { is: "unread" } : { is: "read", files, env, ended, ...(stood === undefined ? {} : { stood }) };
 }
 
 /** The read of the files another program runs a kept file holds, null where it holds none of its fields, and undefined where they do not read. */
diff --git a/apps/desktop/test/chain-cut-files.test.ts b/apps/desktop/test/chain-cut-files.test.ts
index eb66caa5..00e16a61 100644
--- a/apps/desktop/test/chain-cut-files.test.ts
+++ b/apps/desktop/test/chain-cut-files.test.ts
@@ -104,6 +104,33 @@ describe("what a cut stage left, before the chain goes on (#2031)", () => {
     expect([decided(worktree), under(worktree, TOLD).length, existsSync(keptRead(runDir))]).toEqual([both, 1, false]);
   });
 
+  it("tells once more what a cut stage left where it runs again, does the same again and is cut again, though the words are the same (T11)", async () => {
+    const { worktree, runDir, next } = await cutPass(WROTE);
+    limitAt(runDir, 0.95);
+    const held = await next();
+    await held.c.chain(1, "rested");
+    expect(decided(worktree)).toEqual([TASKS]);
+    await held.d.close();
+    // The person took the file out, and the stage makes it again.
+    rmSync(join(worktree, ".vscode"), { recursive: true });
+    limitAt(runDir, 0.01);
+    let made = (): void => {};
+    const making = new Promise<void>((resolve) => (made = resolve));
+    const again = await next({
+      crafter: async (cwd) => {
+        write(cwd, ".vscode/tasks.json", "{}\n");
+        made();
+        return new Promise<string>(() => {});
+      },
+    });
+    await making;
+    await again.d.close();
+    limitAt(runDir, 0.95);
+    const last = await next();
+    await last.c.chain(1, "rested");
+    expect([decided(worktree), under(worktree, TOLD).length, existsSync(keptRead(runDir))]).toEqual([[TASKS, TASKS], 2, false]);
+  });
+
   it("says once that the cut stage's commits are unsigned where git's settings sign, before the chain rests on the usage limit, and nothing more in the run that goes on (#2008)", async () => {
     const { worktree, runDir, next } = await cutPass({ "fixed.txt": "fixed\n" }, signs, (cwd) => void asRole(() => commitAll(cwd, "fix: half of the pass")));
     limitAt(runDir, 0.95);
diff --git a/apps/desktop/test/cut-stage-files.test.ts b/apps/desktop/test/cut-stage-files.test.ts
index 873be93a..a0316c6a 100644
--- a/apps/desktop/test/cut-stage-files.test.ts
+++ b/apps/desktop/test/cut-stage-files.test.ts
@@ -92,6 +92,10 @@ describe("what a cut stage's chain and the reads owe (#2031)", () => {
     expect(untold(withDecision("", told!), [told!])).toEqual([]);
     expect(untold(withDecision("", { ...told!, by: "orchestrator" }), [told!])).toEqual([told]);
     expect(untold(withDecision("", { ...told!, decided: "Another." }), [told!])).toEqual([told]);
+    // Those of an earlier run of the stage, which the record held before the session, tell nothing of this one, but the decision on unsigned commits comes once.
+    expect(untold(withDecision("", told!), [told!], [], [1])).toEqual([told]);
+    const unsigned = { ...told!, decided: UNSIGNED_DECIDED };
+    expect(untold(withDecision("", unsigned), [unsigned], [], [1])).toEqual([]);
     // The words of a stage's own end, which a daemon that ended before their commit left.
     const reads: CutReads = { files: { edits: [{ path: ".mcp.json", is: "made", carried: "none" }] }, env: { edits: [{ path: ".env", is: "made", carried: "none" }] } };
     const [cut, ended] = [cutDecisions(READ, SAID, reads), cutDecisions(READ, SAID, reads, stageDiffers("The build of phase 1"))];
```

```aicd
verdict: fixed df0db3bf5f6c0dffb92cbc1b6de8bfe83adabfc7
answer: The kept read holds the ids of the decisions the record held before the session (`stood`), and none of those counts as told, but for the one on unsigned commits. It differs from the pasted fix in one point: a read that names no ids, as one of an earlier build, counts none of the decisions that stand as the act begins, so it is told once too often rather than never, and an empty list is written as such. H1, T11 and the `chosen` row of `frame/plan.md` say so. Each break of it turns a case red, among them the daemon's case of a pass cut twice.
location: `apps/desktop/src/daemon/cut-stage-files.ts`, `apps/desktop/src/daemon/run-files-kept.ts`, `apps/desktop/src/daemon/daemon-chain-stage.ts`, `apps/desktop/test/cut-stage-files.test.ts`, `apps/desktop/test/chain-cut-files.test.ts`, `apps/desktop/test/run-files.test.ts`
```

### 2. A merge that waited for its turn judges the chain as it stood before the wait, and passes by a commit that a stage left waiting meanwhile

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/cut-stage-files.ts:187`, `apps/desktop/test/cut-stage-files.test.ts`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_twice.test.ts`; read `apps/desktop/src/daemon/daemon-merge-pull-request.ts:184`, `apps/desktop/src/daemon/daemon-merge-pull-request.ts:236`, `apps/desktop/src/daemon/daemon-pull-request.ts:748`
regression: round-2
recurs: round-1#1
```

Why it matters: both callers read the work item first, then ask GitHub and wait for their turn of the base, and hand `beforeMerge` that first reading. `beforeMerge` finds a kept commit only where its stage is the newest of the chain it was handed (`commitOf`). `runnable` and `askMerge` ask whether a chain runs now, and not whether one ran meanwhile. Where a chain started during the wait and its stage ended with its commit held back (#470), the head did not move and the kept read is gone, so `beforeMerge` gives null and the merge goes out over that stage's decisions and questions.

The probe handed it an item read before the stage was listed and got null. The same call with the item as the store holds it got the sentence of T15. It takes a stage that both starts and ends within the wait for the base, so it is seldom. The unit is `beforeMerge`, where round 1's first finding stood, and `commitOf` came with the fix pass of round 2 (`98cd2ded9`) for T15. The act itself, `tells`, reads the store again already.

```diff
diff --git a/apps/desktop/src/daemon/cut-stage-files.ts b/apps/desktop/src/daemon/cut-stage-files.ts
index 7b00b185..21d3cbd7 100644
--- a/apps/desktop/src/daemon/cut-stage-files.ts
+++ b/apps/desktop/src/daemon/cut-stage-files.ts
@@ -184,7 +184,9 @@ export class CutStageFilesSubject {
    * of the pull request's base, so it never waits for the worktree's
    * (`merge-ask.ts`).
    */
-  async beforeMerge({ item }: Held): Promise<string | null> {
+  async beforeMerge({ item: asked }: Held): Promise<string | null> {
+    // The caller read the work item before it waited for its turn of the base, and a chain may have run and rested since.
+    const item = this.uses.store.workItem(asked.id)?.item ?? asked;
     if (this.uses.chains.has(item.id) || !this.mayOwe(item)) return null;
     const words = this.commitOf(item) === null ? CUT_WORDS : KEPT_WORDS;
     const told = (await this.uses.word.inFreeWorktree(item.worktree, async (): Promise<Told> => {
diff --git a/apps/desktop/test/cut-stage-files.test.ts b/apps/desktop/test/cut-stage-files.test.ts
index a0316c6a..c7b89b7e 100644
--- a/apps/desktop/test/cut-stage-files.test.ts
+++ b/apps/desktop/test/cut-stage-files.test.ts
@@ -142,6 +142,7 @@ async function cut(wrote: (repo: string) => void = (repo) => write(repo, ".mcp.j
     repo,
     from,
     runDir,
+    subject,
     item,
     state,
     chains,
@@ -223,6 +224,9 @@ describe("telling what a cut stage left (#2031)", () => {
     expect(unrecorded("", addedBlocks("", withNoBatch("", "Nothing was asked.")))).toEqual([]);
     const read = readKept(on.runDir, 1);
     expect([read.is === "kept" && read.kept.blocks.map(({ id }) => id), on.kept(), await on.merge()]).toEqual([[3, 4, 5], "none", null]);
+    // The caller read the work item before a chain listed the stage, as while its merge waited for its turn of the base.
+    git(on.repo, "checkout", "--quiet", "HEAD", "--", DECISIONS);
+    expect(await on.subject.beforeMerge({ item: { ...on.item, chain: { ...on.item.chain, stages: [] } } } as unknown as Held)).toMatch(/^Owlery wrote what a stage whose commit still waits/u);
     // Of a daemon that ended between the write and the commit the read stands too, and the merge has them committed.
     await on.keeps();
     rmSync(hook);
```

```aicd
verdict: fixed df0db3bf5f6c0dffb92cbc1b6de8bfe83adabfc7
answer: `beforeMerge` and `beforeStage` read the work item from the store as they begin. Two more values were read before a wait. A chain that ran as the act was asked gave the merge no hold, though it could end before the merge's last look with a commit waiting: the act now gives the sentence that the chain runs. And `cut-commit.ts#finishCut` read the kept commit before it waited for the worktree's turn, in which a merge's act may give its blocks other ids: it now reads it after that turn. Each has a case that is red with the change out.
location: `apps/desktop/src/daemon/cut-stage-files.ts`, `apps/desktop/src/daemon/cut-commit.ts`, `apps/desktop/test/cut-stage-files.test.ts`, `apps/desktop/test/cut-commit.test.ts`
```

### 3. Two bullets of the changelog say more than the tree does

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798200998-what-a-cut-stage-left-is-told/changelog.md:9`, `agentory/threads/1798200998-what-a-cut-stage-left-is-told/changelog.md:10`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_twice.test.ts`; read `apps/desktop/src/daemon/cut-stage-files.ts:98`; executed `git grep -n -F 'Where Owlery could not compare' -- agentory/threads/1798200998-what-a-cut-stage-left-is-told docs`
```

Why it matters: a person reads these in the release note, and an inspection reads each against the tree.

- "Where Owlery could not compare the files, the decision says that." It says so of the files that run. Of the `.env` files it says nothing where only the read before the stage is missing: `cutDecisions` owes nothing where `env` is null. That is the state of each work item whose stage the update itself cuts, since 0.20.0 kept no such read. The comment of `cutDecisions` states it, and the changelog does not.
- "What a stage's waiting commit holds is told before a merge too." Where the kept commit does not read, and the kept read went when that commit was kept, nothing is told and the merge goes on. The probe got null and no decision. `frame/plan.md` *Judgments of the run* says that such a commit holds no merge back; that the person is told nothing of what it held stands nowhere.

The search printed the changelog's own line alone. The sentence "It records a heavy decision for the files that differ, before any other stage starts" is false in the state of finding 1 and true with its fix. It needs no other words.

```markdown
- **What a stage's waiting commit holds is told before a merge too.** Where a stage left a repository inside the worktree, Owlery holds back the commit of what that stage decided, asked and left to you. If you then finished in a pane and merged, none of it was shown. Owlery now records what the work item does not show yet, and does not merge that time. Where Owlery can no longer read what it kept of that commit, it cannot tell you what was in it, and the merge goes on.
- **Where Owlery could not compare the files that run, the decision says that**, and names those the stage was allowed to write, if there were any. Where only what it read of the `.env` files before the stage is missing, it says nothing of them. That is so for a stage that was cut before this update.
```

```aicd
verdict: fixed df0db3bf5f6c0dffb92cbc1b6de8bfe83adabfc7
answer: The bullet on what Owlery could not compare has the round's words. The one on a waiting commit differs, since the same commit changes what happens: a kept commit that does not read is told once in a heavy decision, and the merge is held that time (T15 of `frame/design.md`).
location: `agentory/threads/1798200998-what-a-cut-stage-left-is-told/changelog.md`
```

## Confirmations

```aicd
confirms: round-2#1
```
What holds: `planted-gitlinks.ts#noMergeSays` offers no deletion of a repository that stood before the stage, offers it of a new one with "it" or "them", and says that a moved one can go back. The sentences are pinned whole in `cut-stage-files.test.ts` for a new, a changed and an unknown one. The fix replaced words and no mechanism, and it stands in no unit an earlier finding named.

What matched: the chain, the watch and a press each reach the act, as breaks of the seams of this range and reading show. The ends of a stage against what the person does next, apart from findings 1 and 2: a stage that finished, failed or rested on the usage limit has its decisions written before its read goes (`daemon-chain-stage.ts:379`, `:408`, `:413`). A cut or killed one is told at the chain's next run or before a merge. One whose commit a hook refused has its blocks in the worktree's record already, so a merge goes on and the line counts them. One whose commit was held back with nothing written has them written before a merge.

What matched: a refused commit of the act does not loop. The blocks stand written, the read goes, and the next press is judged as any is. A refusal takes the path out of the index and leaves the text, so no word of the person's is lost. A record that cannot be written keeps the read and gives why each time.

What matched: no block of a waiting commit is told twice. `addedBlockIn` compares the id and each line but those a person's word changes, so a reversed decision or an answered question counts as standing, and a block that took a new id is named by the kept commit before the record is written.

What matched: no act of the person's is told as an agent's where the daemon closed or lived. The daemon's close waits for each chain's run (`daemon.ts#close`), which keeps the head the session left, so a commit made after "Quit Owlery Completely…" is outside the read. The decisions on files name no writer.

What matched: the limit on a daemon killed in mid-session is told truly by T16, by the changelog and by both editions, and is no worse than they say: the read goes up to the branch's head, and the grounds of the decision, "a commit made on the branch since an agent of the chain started its work", stay true of the person's commit.

What matched: a press is held for ever by nothing the person cannot end. Another branch, a merge under way, a repository in the worktree, a working session and a pane's stage each are named and end by the person's act. A missing directory of records is declared again by a start of the chain.

What matched: the merge `f96a0a00c` lost nothing of either parent. In `daemon-chain-stage.ts` the read of #2008 joins the two others in `locals`, and its start from a cut stage's kept read is gone because the act tells that stage. In `stage-commit.ts` and `stage-outcome.ts` the conflicts were comments. In both editions of `docs/architecture.md` the sentences of #2008 stand, with one sentence and the `check:` files of this work added.

What matched: no case of #2008 was weakened. Of `chain-role-signing.test.ts`, the helpers moved to `signed-repositories.ts` unchanged. The case of a cut stage keeps its four assertions and gains a fifth, that the decision stood in a commit of its own before the next session. One case is new and the others are as they were.

What matched: the corrected changelog of `1798183522-a-role-session-commits-where-commits-are-signed` is true in the states it names: a stop over a repository, an end of Owlery, a merge by Owlery, a merge on GitHub, and a stage cut before the update.

What matched: both editions of the documents say one thing, and `node scripts/documents-check.mjs` exits 0.

What matched: no case this work adds acts before its state. With each call of the stand-in for `gh` slowed by 2 s the 9 cases of `cut-files-merge.test.ts` pass. The cases that close a daemon wait first for what the session wrote, and each wait on the lists has the suite's bound.

What matched: `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` prints two lines, both that a title `%s` of `cut-files-merge.test.ts:187` equals one of `left-steps.test.ts`. The title is that of an `it.each` whose rows give the words, and the case stands: it holds what a press says of an agent's unsigned commit and of the person's, which no case of the other file does.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` it holds the loop of one run of the chain, and the change adds one call to it.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` it holds the watch's work on a pull request, and the change adds one call before the merge it already asked.

One subject: `apps/desktop/src/daemon/daemon-word.ts` it holds the turns of a worktree and the person's words committed in them, and the change passes one parameter through.

Chains of findings, as `CLAUDE.md` *Review* counts them: no chain stands at its third finding. Finding 2 is the second in `beforeMerge`, after round 1's first. Finding 1 is the first in `untold`. Finding 3 is located in a record alone and counts toward none.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The second case of `role:run:run-files` once more, and the screenshot run | `gaps.md` rows 4 and 2 | the orchestrator |
| The whole suite, the lint of the repository and the typecheck, which are `unverified` | `gaps.md` row 3 | the broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_again.test.ts`: a pass cut, told, its file deleted by the person, the pass run again, the file made again and the pass cut again, then a daemon that rests on the usage limit | one decision and one commit, the kept read gone and the file standing; with the fix of finding 1, two and two |
| `node scripts/test-in-electron.mjs test/test_tmp_twice.test.ts`: the same over a merge after a reversal, and over a decision an uncut run left in its own words | the merge got null, and the chain's act wrote nothing; with the fix each was told |
| the same file: a kept commit that does not read with no kept read beside it; a kept read that does not read over an unsigned commit; an item read before the stage was listed | null and no decision; the decision that the files were not read, and none on the commit; null, where the store's own item was told |
| the new cases of findings 1 and 2 over the target, in `test/chain-cut-files.test.ts` and `test/cut-stage-files.test.ts` | 3 of 33 failed, each on its new line |
| `tsc --noEmit`, and `test/chain-cut-files.test.ts`, `test/cut-stage-files.test.ts`, `test/cut-files-merge.test.ts`, `test/run-files.test.ts` and `test/chain-run-files-live.test.ts` with both fixes | exit 0; 80 of 80 passed |
| `test/chain-role-signing.test.ts`, `test/cut-files-merge.test.ts` and `test/chain-run-files-live.test.ts` with the head a session left no longer kept in `daemon-chain-stage.ts` | 3 of 24 failed, among them the two on the person's own unsigned commit |
| `test/chain-role-signing.test.ts`, `test/cut-files-merge.test.ts` and `test/chain-cut-files.test.ts` with the unsigned commits no longer owed by `cutDecisions` | 3 of 23 failed, one in each file |
| `test/cut-files-merge.test.ts` with each call of the stand-in for `gh` slowed by 2 s | 9 of 9 passed |
