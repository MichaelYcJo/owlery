# Review round 21: 1798642573-the-window-draws-the-path-of-each-work-item

```aicd
target: 3fbcbf7cda639fed690e516785c1f479a0abd85d against origin/release/next
```

The round reads phases 4 and 5 whole, with the base merged at `56dfadcb9`, and reads hardest what came after round 20's target: the merge `a4b672ea9`, and `b2e1b150c`, `7a236c1fd`, `f82c1c21f`, `a0a074067` and `8b26bb401`. Carried from rounds 19 and 20 are where the subsystems stand, the pictures, and the 21 holds of a merge. Three findings are open, each a `must`. The first is the second jump, of the kind `8b26bb401` mended for an answer. The second is a state the frame left out of "each rerun of a check". The third is one sentence of `docs/design.md` in each edition.

## Findings

### 1. What the person points at under the path moves as a list of work items changes what happens now, and an unread heavy decision is pushed out of sight

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/renderer/path-strip.ts:342`, `apps/desktop/src/renderer/column-place.ts:1`, `docs/design.md:514`, `docs/design.ko.md:514`, `apps/desktop/test/path-strip.test.ts`
evidence: executed `node scripts/test-in-electron.mjs test/path-strip.test.ts -t "keeps what the person points at under the strip where it stood"` in the round's clone with the case below added: red at the target, the part under the pointer at 520.7 px where it stood at 492.7 px; and the probe `test_tmp_hold.test.ts` of *Probes*
recurs: round-4#1
```

Why it matters: the shared unit is `show` of `pathStrip`. An answer to `readPath` draws the strip through `holding`, which keeps the column in place. A list of work items draws it through `show`, which calls `draw()` with nothing held. Until this part the strip drew nothing that came from a list, so this was no matter. Since phase 5 the strip ends in what happens now, and that comes from the list alone: a stage that begins or ends, a wait, the pull request, its checks, a rerun, a lapsed inspection.

In the built app, with the pointer on a part under the strip, that part moved 28 px as a stage began, 56 px as a pull request with its checks and a rerun came, and 28 px in the inbox's preview as a pull request came. With the live end taken out of `view/path.ts` it moved 0 px in each, so this part brings the movement. It happens at each border of a stage that changes how many rows the strip takes, while the person does nothing.

What a person loses:

- They aim at "I did this", "Reverse" or "Open file" under the strip, and the press lands on the control beside it or on nothing. A press already under way is held (`draws.ts`), and one about to begin is not.
- An unread heavy decision that stood whole in sight is pushed below the column's end, by 24 px in the probe, and opening the view again does not bring it back. `docs/design.md:514` promises the contrary: "An unread heavy decision that stood whole in sight stays in sight", and where that cannot be, "the next opening of the view brings the decision into sight". At the base the decision stayed in sight through the same lists.

It is this part's to mend, since this part made the lists change the strip's height. The approval line above the strip grew by a sentence at the base already, as for a lapsed inspection (37 px in a view), and that share stays as it was.

With the fix the part under the pointer moves 0 px in each of those states but the base's own sentence, the decision stays whole in sight, and the 20 cases of `test/path-strip.test.ts`, the one below among them, are green. `holding` measures the column once at each list that is drawn. The comment at the head of `column-place.ts` and the two sentences of `docs/design.md` name an answer alone, and change with it. A search for "makes it longer", "heavy decision that stood whole" and the Korean words over `docs`, `apps` and the work item's records found no other statement but one in round 11's record, which stays.

```diff
--- a/apps/desktop/src/renderer/path-strip.ts
+++ b/apps/desktop/src/renderer/path-strip.ts
@@ -339,8 +339,10 @@
         columnOpened();
       }
       ask();
-      if (another) opening = asked !== null;
-      draw();
+      // A list that changes what happens now makes the strip longer or shorter too, as an answer does.
+      if (another) {
+        opening = asked !== null;
+        draw();
+      } else holding(element, opening, draw);
     },
     drop() {
--- a/apps/desktop/src/renderer/column-place.ts
+++ b/apps/desktop/src/renderer/column-place.ts
@@ -1,6 +1,7 @@
 // The place of what a person reads, or is about to press, in a column that
 // scrolls, over a change of one part of it that comes on its own: the strip
 // of a work item's path (./path-strip), which the daemon's answer brings in
-// late or makes longer. The engine holds the first line in sight, so where
+// late, and which an answer or a list of work items makes longer or shorter.
+// The engine holds the first line in sight, so where
 // that stands above the part, everything under the part moves, a button the
--- a/docs/design.md
+++ b/docs/design.md
-Where the strip comes in after the rest, or an answer makes it longer, the column scrolls
+Where the strip comes in after the rest, or an answer or a change of what happens now makes it longer or shorter, the column scrolls
--- a/docs/design.ko.md
+++ b/docs/design.ko.md
-길이 나머지보다 늦게 들어오거나 답이 와서 길어지면, 세로 칸은
+길이 나머지보다 늦게 들어오거나, 답이 오거나 지금 일어나는 일이 바뀌어 길이가 달라지면, 세로 칸은
--- a/apps/desktop/test/path-strip.test.ts
+++ b/apps/desktop/test/path-strip.test.ts
@@ -292,6 +292,44 @@ describe("the path of a work item under its approval line, in the built app", ()
     expect(await value(`document.querySelectorAll("${NODES}").length`)).toBe(16);
   });
 
+  it("keeps what the person points at under the strip where it stood, and an unread heavy decision whole in sight, as a list makes what happens now longer", async () => {
+    /** Hands the page the lists it has with a chain at work in the work item, whose node takes a row of its own. */
+    const atWork = async ({ id }: { id: number }, kind: string): Promise<void> => {
+      const chain = { state: "running", says: "The chain runs.", since: 1, stages: [{ kind, round: 1, state: "working", failure: null, startedAt: 1, endedAt: null, headlessId: 1, refusals: 0, gate: null }] };
+      await value(`window.__late.hand(JSON.stringify(((lists) => ({ ...lists, workItems: lists.workItems.map((each) => (each.id === ${String(id)} ? { ...each, chain: ${JSON.stringify(chain)} } : each)) }))(JSON.parse(window.__late.lists))))`);
+      await app.until(`document.querySelector("${NODES}.working") !== null`, "the stage at work");
+      await value(FRAMES_PAST);
+    };
+    const height = `document.querySelector("${STRIP}").getBoundingClientRect().height`;
+    // Behind another window nothing is read.
+    await inFront(false);
+    try {
+      await openView(SHORT);
+      await app.until(`document.querySelectorAll("${NODES}").length >= 3`, "the steps");
+      await app.cdp("Emulation.setDeviceMetricsOverride", { width: 1440, height: 760, deviceScaleFactor: 0, mobile: false });
+      const under = `document.querySelector("#view-detail > .approval").nextElementSibling.getBoundingClientRect()`;
+      await app.rawInput("Input.dispatchMouseEvent", { type: "mouseMoved", ...(await value<{ x: number; y: number }>(`(({ x, y }) => ({ x: x + 12, y: y + 8 }))(${under})`)) });
+      await value(FRAMES_PAST);
+      const [stood, short] = [await value<number>(`${under}.top`), await value<number>(height)];
+      await atWork(SHORT, "build");
+      expect([await value(`${under}.top`), (await value<number>(height)) > short]).toEqual([stood, true]);
+
+      await openView(HEAVY);
+      await app.until(`document.querySelectorAll("${NODES}").length === 2`, "the steps of the work with the decision");
+      await app.rawInput("Input.dispatchMouseEvent", { type: "mouseMoved", x: 1, y: 1 });
+      const [column, last] = [`document.getElementById("view-scroll")`, `document.querySelector("#view-detail [data-heavy] .heavy").getBoundingClientRect().bottom`];
+      const over = await value<number>(`(() => { ${column}.scrollTop = 0; return ${column}.getBoundingClientRect().bottom - ${last} - 4; })()`);
+      await app.cdp("Emulation.setDeviceMetricsOverride", { width: 1440, height: Math.round((await value<number>("innerHeight")) - over), deviceScaleFactor: 0, mobile: false });
+      await value(FRAMES_PAST);
+      await atWork(HEAVY, "build");
+      expect(await value(`${last} <= ${column}.getBoundingClientRect().bottom`)).toBe(true);
+    } finally {
+      await value(`window.__late.hand(window.__late.lists)`);
+      await app.cdp("Emulation.clearDeviceMetricsOverride", {});
+      await inFront(true);
+    }
+  });
+
   it("shows no word that the whole line of a step lies over, so a heavy decision under it is not read, and a press there reaches nothing under it (S13)", async () => {
     await inFront(false);
     try {
```

```aicd
verdict: fixed 0b912b079
answer: `show` draws the strip and the approval line over it as one change, and a list makes that change with the column held, as an answer does; the approval line's own sentence, which the round left as the base's, is held with it, since it stands in the same section and the same column. Both editions of row 514 and the head of `column-place.ts` say so. Each path into `show`: the strip stands nowhere in the place, drawn with it ("draws each step of a short path"); another work item over the one before, its path asked for or kept, nothing held ("leaves the column where it stood as one work item after the other is opened"); the same work item by a list, in a view and in a preview, held ("stays with what the person reads under it"); the same by a list while the opening's answer is awaited, where only what the person points at or has the keyboard on is held ("leaves the column where it stood as one work item after the other is opened"); a kept path whose work item names no head, asked for again ("draws the path of an archived work item in its preview"); parts with no approval line, which hold no strip (`apps/desktop/test/approval-line.test.ts`). The unread decision is held by "leaves a heavy decision nobody read whole in sight". Each way out is one of those draws. The other callers of `draw` and why each stands: the daemon's answer is held since `8b26bb401`; a person's press on a group or on "Show every step" is their own act; `drop` leaves the view. Broken, each red: the hold taken out, the approval line taken out of the held change, drawn after it, another work item held too, the opening untold, the count after an answer not drawn, and each test of where the strip stands. One of them, another work item held too, survived the first two runs and is turned red by the kept paths added to "leaves the column where it stood" (815125c52). The commands of `evidence:` print no statement that an answer alone moves the column but in the records of rounds 11 and 21. Cases that drive another program: `apps/desktop/test/path-strip.test.ts` "stays with what the person reads under it" and "leaves a heavy decision nobody read": each place is read with the steps drawn and no read under way, shown reached by `quiet`, and again once the last step says the stage, shown reached by the `until` of `stageIs`; `apps/desktop/test/path-strip.test.ts` "leaves the column where it stood": the list comes while the answer to `readPath` is kept back, shown reached by `answerKept`
location: `apps/desktop/src/renderer/path-strip.ts`, `apps/desktop/src/renderer/column-place.ts`, `apps/desktop/src/renderer/list.ts`, `apps/desktop/src/renderer/work-item-view.ts`, `docs/design.md`, `docs/design.ko.md`, `apps/desktop/test/path-strip.test.ts`
```

### 2. A check that ran again and failed again shows no count, so the path hides the rerun where the person looks for it

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/run-checks.ts:127`, `docs/architecture.md:699`, `docs/architecture.ko.md:699`, `agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/changelog.md`, `agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/frame/design.md`, `apps/desktop/test/run-checks.test.ts`, `apps/desktop/test/watch-workflow-attempts.test.ts`
evidence: executed `node scripts/test-in-electron.mjs test/watch-workflow-attempts.test.ts` in the round's clone with the case below added: red at the target, the stored pull request and the one the window gets hold no `attempts` where GitHub says attempt 3 of a check that failed
```

Why it matters: #1005 asks that the pull request and its checks stand on the line "with each rerun of a check". S21 says less: "while one runs or has failed, no runs are read and the node may be missing". No words of the issue and no answer of the owner leave the case out. `trail/phases/phase-4.md` handed it on as a state S21 did not name, `trail/phases/phase-5.md` says "S21 says so now", and *Cases left out* has no row for it. Its row on reruns even says that "the count says that a check failed and ran again, which is what a person asks".

A person comes to it so: a check fails, someone runs it again, it fails again. The path says "Checks: 1 failed" and nothing else, for as long as it stays failed. So a first failure and a third one look the same, and the person presses "rerun" on a check that already failed three times. The count comes only once the check passed, when nobody asks any more.

The fix has the daemon ask for the runs of a head where a listed check failed and none runs. It costs one more call of GitHub at each read of such a pull request. The watch reads at rest then, once in 5 minutes (`github.ts#PR_REST_POLL_MS`), and after a person's act. It does not change how the checks are judged. While a check runs the count can still be missing. That ends by itself as the run ends, so the round asks nothing there.

With this change the daemon's case is green, and so are the other cases of `test/watch-workflow-attempts.test.ts` and all of `test/daemon-stay-calls.test.ts` and `test/watch-run-checks.test.ts`. Four cases of `test/run-checks.test.ts` turn red, because they hold #2128's choice to ask for nothing there: the one named A16, the two on a run that failed by the last answer, and "stands with the pull request wherever GitHub gave the runs". The fix pass owes their new counts and the docstrings of `RunChecks` and `among`, which the snippet leaves.

```diff
--- a/apps/desktop/src/daemon/run-checks.ts
+++ b/apps/desktop/src/daemon/run-checks.ts
@@ -125,8 +125,9 @@
     if (!owed(read)) {
-      // A run that failed by the last answer may have passed since, run again, which no list of checks says.
-      if (read.state === "open" && this.last?.head !== read.head && this.kept.at(this.workItemId, read.head)?.some(({ state }) => state === "failed") === true) await this.asked(read.head);
+      // A run that failed by the last answer may have passed since, run again, which no list of checks says. Where a listed check failed and none runs, the runs say how often GitHub ran it.
+      const rests = read.checks === "failed" && !read.list.some(({ state }) => state === "pending");
+      if (read.state === "open" && this.last?.head !== read.head && (rests || this.kept.at(this.workItemId, read.head)?.some(({ state }) => state === "failed") === true)) await this.asked(read.head);
--- a/docs/architecture.md
+++ b/docs/architecture.md
-While the pull request is open the daemon asks for nothing for the count's sake, and takes it from the runs it reads for the checks, so a count can be missing while GitHub's list holds a check that runs or failed.
+While the pull request is open the daemon takes the count from the runs it reads for the checks. Where a check GitHub lists failed and none runs, it asks for the runs for the count's sake, so a count can be missing only while a check runs or where GitHub gave no runs.
--- a/docs/architecture.ko.md
+++ b/docs/architecture.ko.md
-PR이 열려 있는 동안 데몬은 횟수 때문에 따로 묻지 않고 검사를 말하려고 읽는 실행에서 가져옵니다. 그래서 GitHub의 목록에 도는 검사나 실패한 검사가 있는 동안에는 횟수가 없을 수 있습니다.
+PR이 열려 있는 동안 데몬은 검사를 말하려고 읽는 실행에서 횟수를 가져옵니다. GitHub의 목록에 실패한 검사가 있고 도는 검사가 없으면 횟수 때문에 실행을 묻습니다. 그래서 횟수가 없을 수 있는 것은 검사가 도는 동안이나 GitHub이 실행을 주지 않은 때뿐입니다.
--- a/agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/changelog.md
+++ b/agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/changelog.md
-While a check runs or has failed, that number can be missing.
+While a check runs, that number can be missing.
--- a/apps/desktop/test/watch-workflow-attempts.test.ts
+++ b/apps/desktop/test/watch-workflow-attempts.test.ts
@@ -94,6 +94,12 @@ describe("a pull request whose workflow GitHub ran again (H6 of #724)", () => {
     expect(s.stored()?.attempts).toEqual([{ head: s.at, workflow: "check", count: 4 }]);
   });
 
+  it("is stored and sent with GitHub's count where the check failed again on its last run", async () => {
+    const s = await followed(unit("FAILURE"), 3);
+    expect(s.stored()?.checks).toBe("failed");
+    expect([s.stored()?.attempts, s.c.workItem(1)?.pullRequest?.attempts]).toEqual([[{ head: s.at, workflow: "check", count: 3 }], [{ head: s.at, workflow: "check", count: 3 }]]);
+  });
+
   it.each([
     ["gives the runs", true],
     ["fails", false],
```

```aicd
verdict: fixed 9d52a0d11
answer: The daemon asks for the runs of the head where a check GitHub lists failed and none runs, once a read, and the count stands beside the failed check. #2128 left the call out because no word about the checks needs it; the answer changes no such word, and only makes what is kept of the runs truer. Four cases of `run-checks.test.ts` have their new counts: the one named A16 now stands on a check that failed beside one that runs, and the two on a run that failed by the last answer and the one on where the count stands use a check that runs. The rate stands in `apps/desktop/measurements/daemon-stay.md`. Two mutants survived the first run, each a part of the condition that no read of a pull request makes different: `checks === "failed"`, which an open pull request past `owed` with no check that runs always is, and a second test of `open`; 0562e88d4 takes both out. The others are red: the new condition taken out, its test of a check that runs, the one call a read, and the test of `open`. `trail/phases/phase-5.md` says "No count of reruns shows while a listed check runs or has failed" and "S21 says so now", and `trail/phases/phase-4.md` and `frame/grounding.md` say the same of the calls: at HEAD a count is missing while a check runs alone. `user-flow.md` says nothing of it. Cases that drive another program: `apps/desktop/test/watch-workflow-attempts.test.ts` "is stored and sent with GitHub's count": the stored pull request stands on the watch's first read, shown reached by `followed`, and the sent one by the `until` of the client; none in `apps/desktop/test/run-checks.test.ts`: calls in the case's own process
location: `apps/desktop/src/daemon/run-checks.ts`, `apps/desktop/measurements/daemon-stay.md`, `docs/architecture.md`, `docs/architecture.ko.md`, `agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/changelog.md`, `agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/frame/design.md`, `agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/frame/plan.md`, `apps/desktop/test/run-checks.test.ts`, `apps/desktop/test/watch-workflow-attempts.test.ts`
```

### 3. The policy on the approval line says "Built" of an archived work item whose place says how many phases are built

```aicd
severity: must
kind: unforeseen defect
location: `docs/design.md:513`, `docs/design.ko.md:513`
evidence: executed `git grep -n -F 'has not read since it started' -- docs apps/desktop/src`, and the probe `test_tmp_unread.test.ts` of *Probes*, in which the crafter's place of an archived work item says "1 of 2 phases" once its path is known, and "Built" before
```

Why it matters: this part wrote into the row that a built phase starts the place and that "the note is then how many phases are built". Further on, the row still says: "A work item whose branch Owlery has not read since it started, as an archived one, says "Built" where a round, a run of the broad gate, a verdict or a merged pull request is known". The preview of an archived work item reads its path, so there the place counts phases (`view/approval-line.ts`, `buildReached`, which returns on the phases first). The two sentences disagree, and the code follows the new one. The policy outranks the code, so the next builder who holds the place to its row takes the count out of the archived preview. The search printed this row alone as a statement of the fact.

```diff
--- a/docs/design.md
+++ b/docs/design.md
-A work item whose branch Owlery has not read since it started, as an archived one, says "Built" where
+Where no phase of a plan reads built either, a work item whose branch Owlery has not read since it started, as an archived one, says "Built" where
--- a/docs/design.ko.md
+++ b/docs/design.ko.md
-보관한 작업처럼 Owlery가 시작한 뒤로 브랜치를 읽지 않은 작업은 리뷰 회차나
+보관한 작업처럼 Owlery가 시작한 뒤로 브랜치를 읽지 않은 작업은, 계획의 단계 가운데 구현했다고 읽히는 것도 없으면, 리뷰 회차나
```

```aicd
verdict: fixed 4397665d8
answer: The sentence on a work item whose branch was not read opens with "Where no phase of a plan reads built", in both editions, so the count comes first as `buildReached` has it. No case is added: the code stays, and "counts in the crafter's place the phases of the plan that are built" of `apps/desktop/test/view-approval-line.test.ts` holds it, for a work item whose branch was not read too. The command of `evidence:` prints that row, which now says it, and the comment of `inspection` in `protocol-work-item.ts`, which speaks of the inspection and not of the build
```

## Confirmations

```aicd
confirms: round-18#1
```
What holds: `docs/architecture.ko.md:398` says "그 리뷰와 그 리뷰의 수정 사이에 더 새 리뷰가 없으면 그 수정 뒤에 섭니다.", so the place after the fixes is tied to there being no newer review between, and the usual branch, which has none, is covered. The merge of the base left the sentence whole.

**The merge of the base.** What matched: the base's rules on what stays under the pointer, the path kept for a work item, and the double press hold at each place an answer changes. `columnOpened` stands at the opening alone, the card's own guard takes the second press, and the approval line is drawn inside the change the column holds (`column-place.ts#stays`, `told`). Each step still ends in what happens now, drawn from the newest list. The one way past the rules is finding 1.

**The silence of `b2e1b150c`.** What matched: beside a part that merged, this part's own review and fixes that nothing read are named, and so are fixes that only a cleared inspection of the older part stands beside. Three breaks of the changed lines each turned `test/work-path.test.ts` red. The path is silent where fixes are unread in two narrow states, both of an old record written again. In one, a round of the merged part put a problem off, this branch closed that problem in the same record, and the merged part holds a later review. In the other, one record holds a problem fixed in the merged part and another fixed here, and that part was cleared. A close block that reads `deferred` stays so in the order of work here, so nobody comes to either by it. Before the commit the path named fixes that had been read, which every branch cut early could show.

**"Phase 2 of 3" and the count of a run.** What matched:

| State | What the place or the node says | Is it false |
|---|---|---|
| The plan changed while a phase is built, or after a reframe | The plan at the newest head read. Until the answer for a new head comes, under a second, the older head's | No |
| A phase built twice | It counts once | No |
| A phase put off | It is not counted, while the step says "Plan 4 phases" | No, `docs/design.md` says so |
| Numbers that do not run from 1 on | "Phase 7" alone | No |
| A phase built in a pane | "Phase 6", with no "of 8" | No, the rule gives the count to the daemon's chain |
| A part merged and the next not opened | "5 of 8 phases", with the mark of a finished place | No, `docs/design.md` says the merge ends "not finished". The mark says less than the count |
| A check run again by a new run | No count | No, the words name one run |
| A check running again | No count, where there was one | No, it is left out |
| A check that failed again | No count | Finding 2 |

**The path, the approval line, the work item's line and the sheet at one moment.** What matched: the path and the approval line take the phase at work, the wait and the pull request from one list, and the phases from one answer, which draws both in one turn. The line in the list takes its words from the same functions (`shared/pull-request-words.ts`, `shared/line-state.ts`). I found no moment at which one says what another denies. The plan's count beside the place's, where a phase was put off, is the one place where two numbers differ, and it is documented.

**The sentences this part adds.** What matched: the changelog, both editions of `docs/architecture.md`, `docs/design.md` and `docs/product.md`, `user-flow.md` and the comments were read against the code for the direct route, a turn that ended before its next call, a pane and a work item of several parts. Findings 1 and 3 name the sentences somebody would act wrongly on. The comment over `QUESTION_DRAWN` and `TITLE_DRAWN` in `apps/desktop/src/shared/path-live.ts` names a cut "of another sentence" that no constant makes, and nobody acts on it.

**The lines of `case-candidates.mjs --new origin/release/next`.** Nine lines, and each case stands:

- `paired titles 27/36`, `daemon-open-pull-request.test.ts:398` and `daemon-pull-request.test.ts:231`: the first is a person's press and the second the daemon's own look, which now also holds the count of an earlier head.
- `paired titles equal`, `work-path.test.ts:416` with `chain-start-refusal.test.ts:132`: the title is `%s`, and each row gives its own name.
- `paired titles equal`, `work-path.test.ts:416` with `cut-files-merge.test.ts:210`: the same.
- `paired titles equal`, `work-path.test.ts:416` with `git-programs.test.ts:800`: the same.
- `paired titles equal`, `work-path.test.ts:416` with `left-steps.test.ts:180`: the same.
- `paired titles equal`, `work-path.test.ts:416` with `left-steps.test.ts:285`: the same.
- `paired titles equal`, `work-path.test.ts:416` with `stay.test.ts:20`: the same.
- `paired titles equal`, `work-path.test.ts:397` with `work-path.test.ts:416`: two tables of one file, one on the order of the steps and one on fixes nobody read.
- `unreached export VIEWS`, `screenshots.ts:13`: the list stood at the base, and this part adds one view to it.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts`, 1 line longer, holds the watch of a pull request, and the count is one more field it carries on.

One subject: `apps/desktop/src/daemon/repositories.ts`, 1 line longer, holds the store, and the line is the field's entry in its table.

One subject: `apps/desktop/test/path-strip.test.ts` holds the strip's cases in the built app, one more now. Finding 1 adds another, with which `node scripts/file-sizes.mjs` still passes.

One subject: `apps/desktop/test/screenshots-app.ts`, 1 line longer, holds the scene of the pictures, which gains a question.

Cases that drive another program:

- `apps/desktop/test/path-strip.test.ts` "holds the place of the approval line": the column's place is read before the kept answer is handed over, and again once the phases are counted, shown reached by `answerKept` and the `until` for the note.
- `apps/desktop/test/path-strip.test.ts` "keeps its steps as they were" and "says why no record is read": each read stands on a path kept back, shown reached by `keptBack`.
- `apps/desktop/test/path-strip-now.test.ts` "names the stage at work until it ends in its step": each read stands on a session the stand-in holds, shown reached by `askedOf` and `endsIn`.
- `apps/desktop/test/path-strip-now.test.ts` "asks the person's question until another window answers it": the answer stands on the drawn question.
- `apps/desktop/test/path-strip-now.test.ts` "names the work a build waits for": the press stands on the drawn wait, and the end of the daemon on the phase at work.
- `apps/desktop/test/watch-workflow-attempts.test.ts`, each case: the count of the calls stands on the watch at rest, shown reached by `rests`, and the count of the runs on the stored read before it.
- `apps/desktop/test/daemon-merge-pull-request.test.ts` "stores how often GitHub ran a workflow again": the answers change while the call that merges is held, shown reached by the `until` for it.
- `apps/desktop/test/daemon-pull-request.test.ts` "keeps the comment events of the closed pull request": the count is read with the two events stored, shown reached by its `until`.
- `apps/desktop/test/screenshots-path.ts` `path-waits`: the shot stands on the nodes drawn.
- none in `apps/desktop/test/path-live.test.ts`, `apps/desktop/test/view-path.test.ts`, `apps/desktop/test/view-approval-line.test.ts`, `apps/desktop/test/workflow-attempts.test.ts`, `apps/desktop/test/run-checks.test.ts`, `apps/desktop/test/head-runs.test.ts` and `apps/desktop/test/work-path.test.ts`: calls in the case's own process; `apps/desktop/test/work-path-reads.test.ts`: git over a repository of the case's own, which each call waits for; `apps/desktop/test/archived-pull-request.test.ts`, `apps/desktop/test/chain-merged-by-hand.test.ts`, `apps/desktop/test/chain-merged-meanwhile.test.ts` and `apps/desktop/test/chain-run.ts`: the stand-in for `gh`, which each case waits for through the read it calls; `apps/desktop/test/role-stand-in.ts`: the answers it keeps back; `apps/desktop/test/path-scene.ts`, `apps/desktop/test/screenshots-app.ts`, `apps/desktop/test/screenshots-scene.ts`, `apps/desktop/test/screenshots.ts`, `apps/desktop/test/screenshots.test.ts` and `apps/desktop/test/screenshot-command.test.ts`: the scene's records and the names of the views.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, which the build hands over as `unverified`, and the built-app files this round did not run | `agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/gaps.md` | the orchestrator's broad run |
| The pictures, which the base's merge can have changed | `agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/screenshots/` | the orchestrator, which runs the screenshot run |
| Whether a question stands in the path, and whether the phases are counted on the approval line, as the two defaults have it | `agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/frame/questions.md` | the owner, in Q1 and Q2 |
| A phase whose cell in the plan is no whole number, such as "2a": it is not counted, so the place can read finished while it is open, and the strip then says that a record did not read whole. Read in `path-plan.ts` and `plan-parts.ts` and not run, and no plan in this repository's history holds one | `apps/desktop/src/daemon/path-plan.ts` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_hold.test.ts` at the target: the page is handed the daemon's lists with a stage at work, a pull request with checks and a rerun, or a lapsed inspection, with the column at 0, 20 and 60 px and the pointer on a part under the strip, on the approval line or on the strip, in a view and in a preview | The part under the strip moved 28, 56 and 65 px in a view, 37 px of the last being the base's own sentence, and 28 px in a preview. With the pointer on the approval line nothing moved. An unread heavy decision, whole in sight, stood 24 px past the column's end, and so it did after the view was opened again |
| The same at the base's behaviour, with the path's live end taken out of `view/path.ts` | 0 px but for the lapsed inspection's sentence, and the decision stayed whole |
| The same with the fix of finding 1 | 0 px but for that sentence, and the decision stayed whole, after the next opening too |
| `node scripts/test-in-electron.mjs test/path-strip.test.ts test/path-strip-now.test.ts` with the fix of finding 1 | 22 passed |
| `node scripts/test-in-electron.mjs test/path-strip.test.ts` with the fix and the case of finding 1, and the case alone at the target | 20 passed, and at the target 1 failed on its first assertion |
| `node scripts/test-in-electron.mjs test/watch-workflow-attempts.test.ts` with the case of finding 2, at the target | 1 failed, 3 passed: no `attempts` stored or sent |
| `node scripts/test-in-electron.mjs test/watch-workflow-attempts.test.ts test/daemon-stay-calls.test.ts` with the case and the fix of finding 2 | 11 passed |
| `node scripts/test-in-electron.mjs test/path-strip.test.ts test/run-checks.test.ts test/watch-workflow-attempts.test.ts test/daemon-stay-calls.test.ts test/watch-run-checks.test.ts` with both fixes | 60 passed, 4 failed, all in `test/run-checks.test.ts`, the cases finding 2 names |
| `node scripts/test-in-electron.mjs test/test_tmp_unread.test.ts` at the target: the newest unread fixes beside a merged part in four states, and the crafter's place of an archived work item | Silent in the two states named under *Confirmations*, named in the other two. "1 of 2 phases" with a known path, "Built" with none |
| `node scripts/test-in-electron.mjs test/work-path.test.ts` under three breaks of `unverifiedOf`: the merged part's hold left out, the rule on a higher review left out, and each placed read taken as a later one | red each time: 3, 1 and 4 failed |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | nine lines, judged under *Confirmations* |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next`, and `node scripts/file-sizes.mjs` with the case of finding 1 | four files, named under *Confirmations*; and exit 0 |
| `npx --no-install tsc --noEmit -p .` in `apps/desktop` with the fix and the case of finding 1 | exit 0 |
| `node scripts/documents-check.mjs` at the target | exit 0 |
