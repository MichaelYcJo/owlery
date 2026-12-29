# Review round 2: 1798364833-a-reversal-reads-applied-once-it-is

```aicd
target: 03398a0cf2388dbb596d7af9d31d185e04792924 against release/next
```

The round reviews phases 1, 2 and 3 of `agentory/threads/1798364833-a-reversal-reads-applied-once-it-is/frame/plan.md`, the second of the work item's two pull requests, which closes #2048. Phase 4 merged in the first one, and round 1 read it.

## Findings

### 1. A reversal said again after the merge is lost where the merged commit holds the first one unanswered

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/src/daemon/late-reversals.ts:58`, `apps/desktop/src/daemon/carry-place.ts:105`, `apps/desktop/src/renderer/view/decisions.ts:110`, `docs/architecture.md:499`, `docs/architecture.ko.md:499`, `apps/desktop/test/daemon-late-reversals.test.ts`
evidence: executed `node scripts/test-in-electron.mjs test/daemon-late-reversals.test.ts -t "2048"` in `apps/desktop` with the case below added, as `## Probes` gives it
```

Why it matters: S10 of `agentory/threads/1798364833-a-reversal-reads-applied-once-it-is/frame/design.md` promises that a "Reverse" made after the merge on a returned decision "is a reversal after the merge, whose row offers the carry". The step's sentence in the view says the same, and so does `changelog.md`. The offer does not come where the merged commit holds the decision as `reversed`. `apps/desktop/src/daemon/late-reversals.ts:58` compares the decision's number alone, so any reversal of that number in the merged commit counts as this one.

A person comes to it so. They reverse decision 1 with "Sign them with my key.", and the branch is pushed with that reversal, by a press of theirs, by a pane's session, or by a cleared chain on a route with no review. A fix pass then hands the reversal back, and its commit stands on this Mac alone. The person merges the pull request on GitHub. The hold of a merge given to Owlery names both of these acts itself: "Route…", and a merge by hand. The view of the merged work item then shows "Reversed, and not carried out" with "Reverse", and the step says that the decision's row offers a carry once the reversal is said again. The person says it in other words.

What the person loses is those words. The row reads "Reversed" with no sentence and no press, since the view says nothing of an unanswered reversal after the merge. The step reads as taken. "Settle the records…" reads the merged commit, so its row and its issue hold the first words. No surface names the second ones, and a carry asked for all the same is refused with "The commit GitHub merged holds this reversal", which is false of these words.

The build's case of S10 starts from a merged commit that holds the decision as `returned`, so this state is held by no case.

The fix compares the person's words beside the number. The round ran it: the case below fails at the target and passes with the fix. The one case of the file the fix turns red, "asks git three times for a merged work item", gives decisions with no words, and it gets them below. The search for the rule's statements was `git grep -n "merged commit does not hold" -- docs apps/desktop/src`, which is a sample, since a statement in other words escapes it. Beside the rule it prints two rows of `docs/design.md`, the paragraph on a decision's states and comments of the code, which stay true.

```diff
diff --git a/apps/desktop/src/daemon/carry-place.ts b/apps/desktop/src/daemon/carry-place.ts
--- a/apps/desktop/src/daemon/carry-place.ts
+++ b/apps/desktop/src/daemon/carry-place.ts
@@ -45,7 +45,7 @@ export interface CarryPlacesUses {
   /** The repositories and their work items. */
   store: Pick<RepositoryStore, "repository" | "workItem">;
   /** Reads what the merged commit of a work item holds of its record. */
-  lateReversals: Pick<LateReversalsSubject, "atMerge">;
+  lateReversals: Pick<LateReversalsSubject, "atMerge" | "holds">;
   /** Why nothing runs in a work item now, or null where something can (`daemon-work-items.ts#WorkItemsSubject.whyNoRun`). */
   whyNoRun: (workItemId: number) => string | null;
   /** What runs in a work item (`daemon-work-items.ts#WorkItemsSubject.whatRuns`). */
@@ -78,8 +78,8 @@ export class CarryPlaces {
    * pull request does not read merged; nothing runs in it, as where it is
    * archived or its folder is gone; the directory is not its own, where the
    * reason is the branch the worktree stands on where that is another one;
-   * and the merged commit holds the decision `reversed`, since a settle reads
-   * that one. A decision that is late no more, or never was reversed, is
+   * and the merged commit holds the reversal in the words that stand, since a
+   * settle reads that one. A decision that is late no more, or never was reversed, is
    * `decision-carry-checkout.ts`'s to refuse.
    */
   async of({ id, workItemId }: PlaceNamed, { directory, decision }: { directory: string } & CarryOf): Promise<CarryPlace> {
@@ -101,10 +101,10 @@ export class CarryPlaces {
       if (why !== null) throw new Error(sentenceOf(why));
       throw new Error(own === null ? "The work item's worktree holds no directory of its own, so it holds no decision to carry." : `${directory} is not the work item's directory, which is ${own}.`);
     }
-    const { reversed } = await this.uses.lateReversals.atMerge(item, own);
-    if (reversed?.has(decision) === true) throw new Error("The commit GitHub merged holds this reversal, so a settle of the repository's records reads it. Carry the decision from the settle's dialog.");
+    const merged = await this.uses.lateReversals.atMerge(item, own);
+    if (this.uses.lateReversals.holds(merged, item.id, decision)) throw new Error("The commit GitHub merged holds this reversal, so a settle of the repository's records reads it. Carry the decision from the settle's dialog.");
     const holds = (): string | null => handHeldWhy(this.uses.whyNoRun(item.id), () => this.uses.whatRuns(item));
-    return { folder: worktree, worktree: { branch, trailer: `${ROUTING_TRAILER}: ${basename(own)}`, held: holds, merged: reversed === null ? "unknown" : "without" } };
+    return { folder: worktree, worktree: { branch, trailer: `${ROUTING_TRAILER}: ${basename(own)}`, held: holds, merged: merged.reversed === null ? "unknown" : "without" } };
   }
 
   /** After a carry's commit in a work item's worktree: reads the record again, from which the work item's late reversals follow, and sends every client the lists. A carry in the main checkout changes no work item's record. */
diff --git a/apps/desktop/src/daemon/late-reversals.ts b/apps/desktop/src/daemon/late-reversals.ts
--- a/apps/desktop/src/daemon/late-reversals.ts
+++ b/apps/desktop/src/daemon/late-reversals.ts
@@ -28,11 +28,11 @@ import { recordIn } from "./record-in-checkout";
 import { type RecordPlace, placePath } from "./record-source";
 import type { Held } from "./repositories";
 
-/** What the merged commit holds of a work item's record: the commit, the work item's directory from the repository's top, and the ids of the decisions the record there holds `reversed`, none where the commit holds no such record, and null where the clone does not hold the commit. */
+/** What the merged commit holds of a work item's record: the commit, the work item's directory from the repository's top, and the person's words of each decision the record there holds `reversed`, by its id, none where the commit holds no such record, and null where the clone does not hold the commit. */
 export interface MergedReading {
   head: string;
   directory: string;
-  reversed: ReadonlySet<number> | null;
+  reversed: ReadonlyMap<number, string> | null;
 }
 
 /** The state of the daemon the late reversals read. */
@@ -55,7 +55,7 @@ export class LateReversalsSubject {
   of(item: Held["item"]): LateReversals | null {
     const reading = this.readings.get(item.id);
     if (item.pullRequest?.state !== "merged" || reading?.head !== item.pullRequest.head) return null;
-    const decisions = this.reversed(item.id).filter((id) => reading.reversed?.has(id) !== true);
+    const decisions = this.reversed(item.id).filter(({ id, reversal }) => reading.reversed?.get(id) !== reversal).map(({ id }) => id);
     return decisions.length === 0 ? null : { directory: reading.directory, decisions, known: reading.reversed !== null };
   }
 
@@ -103,15 +103,21 @@ export class LateReversalsSubject {
     this.failed.delete(workItemId);
   }
 
-  /** The ids of the decisions that stand `reversed` in the work item's record as last read, in the record's order. */
-  private reversed(workItemId: number): number[] {
-    return (this.uses.recordsRead.get(workItemId)?.decisions ?? []).filter(({ state }) => state === "reversed").map(({ id }) => id);
+  /** Whether the merged commit holds the reversal of that decision in the words the work item's record last read holds. */
+  holds({ reversed }: MergedReading, workItemId: number, decision: number): boolean {
+    const now = this.reversed(workItemId).find(({ id }) => id === decision);
+    return reversed?.has(decision) === true && (now === undefined || now.reversal === reversed.get(decision));
+  }
+
+  /** The decisions that stand `reversed` in the work item's record as last read, in the record's order. */
+  private reversed(workItemId: number): Pick<RecordRead["decisions"][number], "id" | "reversal">[] {
+    return (this.uses.recordsRead.get(workItemId)?.decisions ?? []).filter(({ state }) => state === "reversed");
   }
 }
 
-/** The ids of the decisions the record of that directory holds `reversed` at a commit, or null where the clone does not hold the commit (`MergedReading.reversed`). It throws git's words where git fails. */
-async function reversedAt(folder: string, commit: string, directory: string): Promise<ReadonlySet<number> | null> {
+/** The person's words of each decision the record of that directory holds `reversed` at a commit, by its id, or null where the clone does not hold the commit (`MergedReading.reversed`). It throws git's words where git fails. */
+async function reversedAt(folder: string, commit: string, directory: string): Promise<ReadonlyMap<number, string> | null> {
   if (((await commitsNamed(folder, [commit])).get(commit) ?? null) === null) return null;
   const text = await recordIn(folder, commit, `${directory}/${RECORD_FILE}`);
-  return new Set(text === null ? [] : readDecisionRecord(text).decisions.filter(({ state }) => state.is === "reversed").map(({ id }) => id));
+  return new Map(text === null ? [] : readDecisionRecord(text).decisions.flatMap(({ id, state }): [number, string][] => (state.is === "reversed" ? [[id, state.message]] : [])));
 }
```

```text
apps/desktop/src/daemon/late-reversals.ts, the header, in place of "and that the record at the merged commit does not hold `reversed`":
and that the record at the merged commit does not hold `reversed` in the same words

docs/architecture.md, line 499, after "or before it on a branch that was not pushed again, and the two read the same.":
So does one the merged commit holds in other words, as where a fix pass did not carry the first reversal out, the branch merged without that pass's record, and the person reversed the decision again.

docs/architecture.md, line 499, in place of "A reversal the merged commit holds is the settle's, and the view offers nothing for it.":
A reversal the merged commit holds in the same words is the settle's, and the view offers nothing for it.

docs/architecture.ko.md, line 499, after "둘은 똑같이 읽힙니다.":
머지된 커밋이 다른 말로 담고 있는 뒤집기도 그렇습니다. 수정 단계가 첫 뒤집기를 하지 않았고, 그 단계의 기록 없이 브랜치가 머지된 뒤에 사람이 그 결정을 다시 뒤집은 경우입니다.

docs/architecture.ko.md, line 499, in place of "머지된 커밋에 담긴 뒤집기는 settle의 몫이고, 작업 화면은 아무것도 내놓지 않습니다.":
머지된 커밋에 같은 말로 담긴 뒤집기는 settle의 몫이고, 작업 화면은 아무것도 내놓지 않습니다.
```

```ts
// apps/desktop/test/daemon-late-reversals.test.ts, beside the case of S10:
import { withDecision, withReversal } from "../src/daemon/decision-record-text";

  it("is named late where the merged commit holds the decision's first reversal with no pass's word on it, and its carry goes to an issue with the words said again (#2048 S10)", async () => {
    const s = await kept({}, ({ runDir, worktree }) => {
      writeFileSync(join(worktree, PATH), withReversal(withDecision("", { kind: "default", decided: "Leave the commits unsigned.", grounds: "None asked." }), 1, "Sign them with my key."));
      git(worktree, "commit", "--quiet", "--all", "-m", "chore: record the person's reversal of decision 1");
      const store = storedIn(runDir);
      store.repositories[0]!.workItems[0]!.pullRequest = pullRequest(git(worktree, "rev-parse", "HEAD").trim());
      writeFileSync(storeFile(runDir), JSON.stringify(store));
      writeFileSync(join(worktree, PATH), RETURNED);
      git(worktree, "commit", "--quiet", "--all", "-m", "chore: record the fix pass of round 1");
    });
    expect(late(s.c)).toBeUndefined();
    const before = s.head();
    await reverse(s.c, 1, 1);
    await until(() => (s.head() === before ? undefined : true), "the commit of the reversal and of its step");
    await until(() => (late(s.c) === undefined ? undefined : true), "the lists to name the reversal late");
    expect(late(s.c)).toEqual({ directory: DIRECTORY, decisions: [1], known: true });
    expect((await drafted(s.c, 2)).body).toContain("Not 1.");
    s.c.send(pressing(3, s.head(), { to: { issue: 12 } }));
    expect((await carried(s.c, 3)).unwritten).toBeNull();
  });

// The case "asks git three times for a merged work item", in place of its `decided`:
    const decided = [{ id: 1, state: "reversed", reversal: "Not 1." }, { id: 2, state: "decided" }, { id: 3, state: "reversed", reversal: "Ask first." }];
```

```aicd
verdict: fixed 99fff91fc
answer: The person's words are compared beside the number, by the round's change of the two units. The search for joins by number alone, over each read of the merged or the main checkout's record in `apps/desktop/src` that a decision, a question or a step of the worktree is held to, found a third one: `daemon-carry.ts#keyOf` held the settle's carry and the view's for one, so a view's carry that waited its turn while the settle's opened an issue and made no commit was told to go to that issue, which holds the first words. The key now names the place too. The window's own key named it already. `unruled-questions.ts` joins a stage's question by its number, and no act changes that question's words, so it stands. What the replaced comparison handled, each kept: the same words in the merged commit ("is named late for a branch merged by squash" and "is refused, a draft's ask and a press alike"); a merged commit that holds the decision as made, or as returned (the first of these and "holds the decision's first reversal as not carried out"); a clone that lacks the commit ("is named, with every decision that stands reversed"); a merged commit with no record ("asks git three times"); a carry asked for a decision the worktree holds as returned and the merged commit as reversed, refused as before (the first lines of the new case); and a decision nobody reversed ("where the decision was never reversed"). Dropped: a first reversal in other words counting as this one, which is the defect. Each carry says its words: the settle's row and each draft's title give them, and the view's row holds them above its sentence, which the new case reads from both drafts. The view's sentence under the step promised the offer for any reversal said again, and one in the very words the merged commit holds is the settle's, so the sentence, `docs/design.md`, `changelog.md` and the shots of the merged work item now name other words. The two new cases failed at the round's target, and each break of the comparison, of the refusal and of the key turned a case red. Cases that drive another program: `apps/desktop/test/daemon-late-reversals.test.ts` "is named late where the merged commit holds the decision's first reversal with no pass's word on it": the refusals at line 192 stand on the lists the client was sent, shown reached by `listed` in the start of `kept`; the drafts at line 200 stand on the reversal's commit and on the lists that name it late, shown reached by the waits at lines 195 and 196; the read at line 204 stands on the carry's commit read, shown reached by the wait at line 203; "is carried from the worktree while the first words' carry from the main checkout ended with no commit": the carry sent at line 218 stands on the reversal's commit and the lists, shown reached by the waits at lines 211 and 212, and waits in the turn held at line 217; the settle's carry at line 222 stands on the view's carry queued, shown reached by the draft's answer at line 219; the release at line 225 stands on the settle's carry ended, shown reached by its answer at line 223; "asks git three times for a merged work item": git alone, each call awaited; none in `apps/desktop/test/view-decisions.test.ts`: values and texts
location: `apps/desktop/src/daemon/late-reversals.ts`, `apps/desktop/src/daemon/carry-place.ts`, `apps/desktop/src/daemon/daemon-carry.ts`, `apps/desktop/src/renderer/view/decisions.ts`, `apps/desktop/src/shared/protocol-work-item.ts`, `docs/architecture.md`, `docs/architecture.ko.md`, `docs/design.md`, `docs/design.ko.md`, `apps/desktop/test/daemon-late-reversals.test.ts`, `apps/desktop/test/view-decisions.test.ts`
```

### 2. The pull request's body will say that a later pull request removes the false `applied`, and this is that pull request

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798364833-a-reversal-reads-applied-once-it-is/frame/design.md:178`, `agentory/threads/1798364833-a-reversal-reads-applied-once-it-is/frame/design.md:179`, `agentory/threads/1798364833-a-reversal-reads-applied-once-it-is/frame/design.md:180`, `agentory/threads/1798364833-a-reversal-reads-applied-once-it-is/frame/plan.md:47`
evidence: executed `git grep -n -E "phase 4|later pull request" 03398a0c -- agentory/threads/1798364833-a-reversal-reads-applied-once-it-is/frame/design.md agentory/threads/1798364833-a-reversal-reads-applied-once-it-is/frame/plan.md`
recurs: round-1#2
```

Why it matters: the body copies `## Removes` and *Operational impact*. Round 1 had both speak of the first pull request, and its finding 2 said that the later one turns them back. Nobody has. The body of the pull request that ends #2048 would open its list of removals with "Not in the pull request of phase 4, which leaves this write as it is" and leave the reader to find that the removal stands in the diff before them. It would also name as this change's work the pins of a hold's words and the wait of a merge, both of which merged in #2171. A person who merges or who later looks for the removal reads that it is still to come.

The command prints the first two rows and the plan's sentence, and beside them the rows of the frame that part the work into two pull requests, which hold. The third row of *Removes*, on line 180, was found by reading, since it names neither.

```markdown
Row 1 of Removes, last cell:
*Scope* item 2 writes what the pass said

Row 2 of Removes, last cell:
S1 and S6 hold them with a block in the answer

Row 3 of Removes, last cell:
S13 to S15. The first pull request of the work item, #2171, removed them

Operational impact, in place of its second, third and fourth sentence:
A record can hold the state `returned`, which an earlier build of Owlery refuses, naming its line and holding a merge given to it. The wait of a merge given to Owlery for a reversal of a decision that is not heavy came with the first pull request, #2171.
```

```aicd
verdict: fixed 6ddb05d64
answer: The three rows of Removes and the sentences of Operational impact read as the round wrote them, each held to HEAD: `recordFixPass` writes what the pass said, the pins hold a block, and the wait of a merge came with #2171. `pr.md` opens "Closes #2048.". The evidence's command still prints the line of design.md on what the daemon could do beyond the issue, the row of plan.md on two pull requests and its paragraph above the phases, and the two judgments of 2026-12-29 on the order of the parts and on the first one's title; each names a phase or a dated choice, and none is a part the body copies. The class is what the body copies of the frame, Removes and Operational impact, and each row and sentence of the two was read. The frame also took a row of Rule changes and three rows of the statements for finding 1's rule
location: `agentory/threads/1798364833-a-reversal-reads-applied-once-it-is/frame/design.md`, `agentory/threads/1798364833-a-reversal-reads-applied-once-it-is/frame/plan.md`, `agentory/threads/1798364833-a-reversal-reads-applied-once-it-is/pr.md`
```

### 3. The release note says that a fix pass asked the person a question, and in the daemon's chain the orchestrator answers it

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798364833-a-reversal-reads-applied-once-it-is/changelog.md:5`
evidence: executed `git grep -n "asked you a question" 03398a0c -- agentory/threads/1798364833-a-reversal-reads-applied-once-it-is docs apps/desktop/src`, and read `docs/architecture.md` *Code runs the order, the orchestrator judges*, the rule that opens "A question a stage asks is committed before it is ruled on"
```

Why it matters: the note says that a reversal stays unanswered "where the first pass of a round asked you a question". In Owlery's own chain a stage's question goes to the orchestrator agent, whose ruling the record keeps, and in a pane the session decides it or hands it on. So a person whose reversal still reads "No fix pass has answered this reversal yet." looks for a question that nobody put to them. The command prints that one place.

```markdown
In place of "where the first pass of a round asked you a question":
where the first pass of a round asked a question
```

```aicd
verdict: fixed 6ddb05d64
answer: The round's words stand in the note. The evidence's command prints no place now but this record. The note's sentence on "Reverse" after the merge also says now that the settle offers a reversal the merged commit holds in the same words
location: `agentory/threads/1798364833-a-reversal-reads-applied-once-it-is/changelog.md`
```

## Confirmations

```aicd
confirms: round-1#1
```
What holds: the case of S14 in `apps/desktop/test/reversal-merge.test.ts:53` writes a record of round 1 and waits at line 65 for the inspection to read `cleared` before it reverses. The round read it, and carried round 1's own run of the same text.

```aicd
confirms: round-1#2
```
What holds: the two rows of *Removes* and the sentence of *Operational impact* said which pull request they were about when the first one merged. What they owe this pull request is finding 2.

What matched: whether the change does what the issue asks. Its two *Done when* items hold in the tree. A reversal reads `applied` only by a pass's own block, whose commit the branch has to hold (`apps/desktop/src/daemon/chain/reversal-answers.ts#reversalsAnswered`), and one the pass did not carry out reads `returned` with why, in the record, the row, the step, the settle's plan and the issue a carry drafts. "Reverse", "Mark taken", "Carry to an issue…", "Route…" and "New inspection" lead on in each state the round followed, but for the one of finding 1.

What matched: whether what worked before still works. The orders of acts the round followed in the code are these: a press between a pass's write and its commit, the daemon's end before, between and after the two, a commit git refuses once and twice, and what is then taken back; a person's own commit of the record; two passes on one round, the first of which asks; a pane's pass during which the person reverses another decision; and a delegated merge asked while the commit waits. In each, the person's latest word stands and the step beside a decision is ended by their act alone. `apps/desktop/src/daemon/stage-commit-kept.ts` reads the two earlier forms of a kept commit.

What matched: whether a merge given to Owlery waits as long as it has to and no longer. A step left beside a returned decision holds it, and a mark on that step frees it with no new inspection. A reversal said again lapses the inspection, since the commit changes more than a step's mark.

What matched: whether the tests protect the change, in each state above but the one of finding 1. The breaks the phases report cover each seam of the diff. One break of phase 1 survived with no case to hold it, the callback that reads the record again after a pass wrote it (`apps/desktop/src/daemon/daemon-chain-run.ts`), since other reads of the record give the same lists a moment later.

What matched: the documents. The English and the Korean text of the changed paragraphs of `docs/architecture.md`, `docs/aicd.md` and `docs/design.md` say the same, and each row of *Rule changes* stands in them. The four shots of `screenshots/` show the row, the step, the sentence after the merge and the two presses of the settle's row as `docs/design.md` describes them. The changelog holds but for finding 3, and for its sentence on "Reverse" after the merge, which finding 1's fix makes true.

What matched: the choices of the phases. The names and words phase 1 chose, the third form of the kept commit and the word taken back in a pane from phase 2, and phase 3's sentence for a route with no review each follow the frame, and the frame states them now. The limits of `gaps.md` *Not done* are true of the code, and none loses a person's word.

The command `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed one line, `paired`, on two cases of `apps/desktop/test/cut-commit.test.ts`. Both stand. The case at line 425 has the person's own commit hold the record, so `cut-commit.ts#landed` answers `record` and the finishing compares each file. The case at line 442 has the pass's own commit stand under its own subject for a pass that closed nothing, so `landed` answers `commit` and nothing more is read. Each fails for a break of its own branch alone.

The command `node scripts/file-sizes-notice.mjs --grew origin/release/next` named eleven files. `apps/desktop/src/daemon/chain-command-stages.ts` holds the chain command's stages, and its lines name the reversals a pane's pass got. `apps/desktop/src/daemon/chain/prompts.ts` holds the prompts of the stages, and its lines ask for the new block. `apps/desktop/src/daemon/daemon-chain-run.ts` and `apps/desktop/src/daemon/daemon-word.ts` each changed a call into the new module. `apps/desktop/src/daemon/record-blocks.ts` holds the form of every block, the new one among them. `apps/desktop/src/renderer/index.html` holds the window's rules of style. `apps/desktop/test/build-stages.test.ts`, `apps/desktop/test/chain-prompts.test.ts`, `apps/desktop/test/role-bundle-texts.test.ts`, `apps/desktop/test/settle.test.ts` and `apps/desktop/test/screenshots-app.ts` each hold cases or views of the one unit they are named for. The new subject, what became of a reversal, stands in modules of its own, `apps/desktop/src/daemon/chain/reversal-answers.ts` and `apps/desktop/src/shared/returned-step.ts`.

Cases that drive another program:

- `apps/desktop/test/chain-reversal-answers.test.ts` "stays reversed where the first pass asks": the start of the chain at line 42 stands on the reversal in the daemon's record, shown reached by the answer `done` at line 40; the reads at lines 44 to 59 stand on both passes and the inspection's end, shown reached by the wait for `rested` at line 43
- `apps/desktop/test/chain-stage-cut-worktree.test.ts` "says once that the pass did not carry a reversal out": the start at line 72 stands on the first daemon's end with its commit cut, shown reached by `cutAt` at line 70; the reads at lines 74 to 77 stand on the chain's end, shown reached by `ended` at line 73
- `apps/desktop/test/chain-stage-cut-worktree.test.ts` "gives the reversal to the pass that runs again": the start at line 84 stands on the first daemon's end, shown reached by `cutAt` at line 82; the reads at lines 86 to 90 stand on the chain's end, shown reached by `ended` at line 85
- `apps/desktop/test/chain-judgment-cut.test.ts` "keeps a settlement with the person's reversal": the reads at lines 465 to 468 stand on the chain's second run, shown reached by the wait for `rested` in `refusedAfter`, at line 451
- `apps/desktop/test/chain-judgments.test.ts` "takes in a decision the person reversed": one line of a prompt and the title changed, and its acts and waits stand on the chain's states as before
- `apps/desktop/test/daemon-word.test.ts` "takes a second reversal of a decision whose first one": the reversal sent at line 128 stands on the lists that hold the decision as returned, shown reached by the wait at line 127; the reads at lines 131 to 133 stand on the word's commit, shown reached by the wait at line 130; the read at line 135 stands on the decision listed as reversed, shown reached by the wait at line 134
- `apps/desktop/test/watch-marks.test.ts` "goes on with no new inspection where the step is the one beside": the mark at line 103 stands on the merge held by the step, shown reached by `heldByStep` at line 101; the reads at lines 105 to 107 stand on the merge, shown reached by `merged` at line 104
- `apps/desktop/test/daemon-late-reversals.test.ts` "is named late where the merged commit holds the decision's first reversal": the draft asked at line 169 stands on the reversal's commit and on the lists that name it late, shown reached by the waits at lines 165 and 166; the reads of the lists at lines 173 and 174 stand on the carry's commit read, shown reached by the answer at line 171 and the wait at line 172
- `apps/desktop/test/late-reversal-carry.test.ts` "offers "Reverse" on a decision whose reversal was not carried out": the read at line 300 and the press at line 303 stand on the view with the decision's press and its step, shown reached by the wait at line 298; the typing at line 305 stands on the open dialog, shown reached by the wait at line 304; the read at line 308 stands on the row's carry and the step as taken, shown reached by the wait at line 307
- none in `apps/desktop/test/build-stages.test.ts`, `apps/desktop/test/chain-command-reversals.test.ts`, `apps/desktop/test/chain-command-ruling.test.ts`, `apps/desktop/test/cut-commit.test.ts`, `apps/desktop/test/cut-pass.ts`, `apps/desktop/test/cut-reversals.test.ts`, `apps/desktop/test/cut-stage-files.test.ts`, `apps/desktop/test/decision-carry-checkout.test.ts`, `apps/desktop/test/kept-row-act.test.ts`, `apps/desktop/test/reversal-answers.test.ts`, `apps/desktop/test/settle.test.ts` and `apps/desktop/test/chain-work-item.ts`: git and the units in the case's own process, each call awaited; `apps/desktop/test/chain-build-cut.test.ts`, `apps/desktop/test/chain-stage-cut.test.ts`, `apps/desktop/test/cut-stages.ts`, `apps/desktop/test/daemon-unruled-questions.test.ts`, `apps/desktop/test/loose-records.test.ts`, `apps/desktop/test/pull-request-left.test.ts`, `apps/desktop/test/stage-commit-kept.test.ts`, `apps/desktop/test/unruled-questions.test.ts` and `apps/desktop/test/daemon-record-reads.test.ts`: the form of a kept commit in a value, or the words of one refusal, and no act or wait; `apps/desktop/test/chain-answers.test.ts`, `apps/desktop/test/chain-prompts.test.ts`, `apps/desktop/test/chain-roles.ts`, `apps/desktop/test/decision-carry.test.ts`, `apps/desktop/test/decision-record-text.test.ts`, `apps/desktop/test/last-look.test.ts`, `apps/desktop/test/records-sent.test.ts`, `apps/desktop/test/returned-record.ts`, `apps/desktop/test/role-bundle-review.test.ts`, `apps/desktop/test/role-bundle-texts.test.ts`, `apps/desktop/test/unread-blocks.test.ts`, `apps/desktop/test/view-decisions.test.ts` and `apps/desktop/test/view-lists.test.ts`: values and texts; `apps/desktop/test/screenshots-app.ts`, `apps/desktop/test/screenshots-scene.ts`, `apps/desktop/test/screenshots-settle.ts` and `apps/desktop/test/screenshots-views.ts`: records the run writes before it draws

## Nits

| What differs | Location |
|---|---|
| The body kept from the first pull request still ends "Part of #2048.", and `gaps.md` says that this pull request closes the issue | `agentory/threads/1798364833-a-reversal-reads-applied-once-it-is/pr.md:1` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the lint and the typecheck at the target | rows 1 to 4 of `agentory/threads/1798364833-a-reversal-reads-applied-once-it-is/gaps.md`, whose label `unverified` holds | the broad run |
| Whether a real session in a pane answers with the block and tells the person | row 5 of `agentory/threads/1798364833-a-reversal-reads-applied-once-it-is/gaps.md`, S12 and H4 | the orchestrator, by the run on the real path |
| The drawing `user-flow.md` shows phase 4 alone. *User flow* of the design says that the work owes it for what a person can do where a pass did not carry the reversal out, and it is drawn once no round follows | `agentory/threads/1798364833-a-reversal-reads-applied-once-it-is/user-flow.md` | the orchestrator, before the inspection |
| Whether the orchestrator agent, whose text says that a decision `decisions.md` records "is decided, and you hold to it", reads an `applied` one by its `reversal:`, as the proofer's and the inspector's texts now say of theirs. No run of an agent was made | `apps/desktop/role-bundle/agents/orchestrator.md:78` | the orchestrator |

## Probes

Each ran in the round's clone at the target, through `node scripts/test-in-electron.mjs` in `apps/desktop`.

| Command | Result |
|---|---|
| `test/daemon-late-reversals.test.ts -t "2048"`, with the case of finding 1 added | The added case failed: the lists named no late reversal, and the draft of its carry was refused with "The commit GitHub merged holds this reversal, so a settle of the repository's records reads it. Carry the decision from the settle's dialog." The build's case of S10 passed |
| `test/daemon-late-reversals.test.ts test/daemon-archived-record.test.ts test/daemon-new-inspection.test.ts`, with finding 1's change of the two units | 54 cases passed, the added one among them, and one failed: "asks git three times for a merged work item", whose decisions held no words |
| `test/daemon-late-reversals.test.ts` whole, with that change and with the words given to that case | 17 passed |
| `test/decision-carry.test.ts` and `tsc --noEmit`, over the same change | Passed, exit 0 each |
