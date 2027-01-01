# Review round 15: 1798642573-the-window-draws-the-path-of-each-work-item

```aicd
target: 23f01a796e3d80a3a578ef6adb3c6b5661bffbea against origin/release/next
```

The round reads phase 3 as it stands on phases 1 and 2 since they merged as #2246: the merge `777077a48`, the commits after it, and the whole difference to the base. The merge is right and takes nothing back. Two findings are open, both `should`: a drawing can put a merged part before reviews that are older than it, and the release note says two things of a group that the drawing does not hold.

## Findings

### 1. A part that merged is drawn before the reviews it came after, where the next part's branch was cut early

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/shared/path-short.ts:114`, `apps/desktop/src/shared/path-short.ts:125`, `apps/desktop/src/shared/path-short.ts:164`, `apps/desktop/test/path-short.test.ts`, `agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/frame/design.md:45`
evidence: executed `node test_tmp_entry.cjs <root> one <head> <directory> release/next`, the section composed by the target's code, for the heads `23f01a796`, `fe7fd03ed` and `f27e62847`
```

Why it matters: the drawing puts "Earlier part" after the plan and draws an arrow from it to the first step on the branch. Where the branch was cut from that part before the part was done, the branch itself holds the part's first reviews, and only the later ones stand in the group. The arrows then say the reverse of what happened:

| Head | What the drawing says |
|---|---|
| `23f01a796`, this work item | Plan, then the merged reviews 9 to 14 with the cleared inspection, then reviews 1 to 8 |
| `fe7fd03ed` | the merged reviews 3 and 4, then reviews 1 and 2, then 5 to 8 |
| `f27e62847`, a cleared head whose pull request #2251 is open | the merged reviews 1, 2, 3 and 20, then reviews 5 to 8, then 21 |

A body Owlery composes can hold it. The daemon writes the section at any cleared head, one a person pushed or a pull request it found open among them (`apps/desktop/src/daemon/pull-request-follow.ts#PullRequestFollow.follow`), and the third head above is cleared. `docs/architecture.md` *Records are committed to the repository* says that the steps stand "in the order the work took", and `changelog.md` says "each step in order". The issue asks for "edges for the order". The window's strip has the same order since #2246, without an arrow's claim that is read as loudly. No earlier round met a branch of this kind.

The numbers of the reviews say where the part belongs: after the last review on the branch that is older than the part's last one, and its fixes. With the change below the three heads read: reviews 1 to 8, then the part; reviews 1 and 2, the part, phase 2, reviews 5 to 8; reviews 5 to 8, the part, review 21. In the third, reviews 1 to 3 of the part are older than 5 to 8 and stand inside the group, which is where the part merged. Every other path stays as it is, since `older` is 0 there. The 160 cases of the five files of the path pass with it, and the new case fails without it.

```diff
--- a/apps/desktop/src/shared/path-short.ts
+++ b/apps/desktop/src/shared/path-short.ts
@@
-/** The steps of the path up to the plan with the questions it left, where the part that merged before stands after, and those that follow. A question of the frame's table that stands on the branch was asked after that part merged. */
-function atPlan({ steps }: WorkPath): { upTo: PathStep[]; after: PathStep[] } {
+/**
+ * The steps of the path that stand before the part that merged before, and those that follow: those up to the plan with the questions it left, where a question of the frame's table that stands on the branch was asked after that part merged. Where the branch was cut from that part before it was done, it holds reviews with a lower number than the part's last, and the part stands after the last of them and its fixes: `inside` is then the first step after it, or null where none is, and undefined otherwise.
+ */
+function atPart({ steps, earlier }: WorkPath): { upTo: PathStep[]; after: PathStep[]; inside?: PathStep | null } {
+  const last = Math.max(0, ...earlier.flatMap((step) => (step.kind === "review" ? [step.number] : [])));
+  const older = steps.findLastIndex((step) => (step.kind === "review" || (step.kind === "fixes" && step.answers === "review")) && step.number < last) + 1;
+  if (older > 0) return { upTo: steps.slice(0, older), after: steps.slice(older), inside: steps[older] ?? null };
   let at = steps.findIndex(({ kind }) => kind === "plan") + 1;
@@
-  const { upTo, after } = atPlan(path);
+  const { upTo, after } = atPart(path);
@@
   let planned = 0;
+  // Where the part that merged stands among the nodes, or null where it follows the plan.
+  const { inside } = atPart(path);
+  let part: number | null = null;
   for (const [at, step] of known.entries()) {
+    if (step === inside) {
+      nodes.push(...betweenNodes(between));
+      between = [];
+      part = nodes.length;
+    }
     if (!keeps(step, at)) {
@@
   nodes.push(...betweenNodes(between));
+  if (inside === null) part = nodes.length;
   const [first, after] = [nodes.slice(0, planned), nodes.slice(planned)];
@@
-  return [...first, ...groups[0], ...(over === 0 ? [] : [earlierSteps(oldest)]), ...after.slice(over), ...groups[1]];
+  const older = over === 0 ? [] : [earlierSteps(oldest)];
+  if (part === null) return [...first, ...groups[0], ...older, ...after.slice(over), ...groups[1]];
+  const cut = Math.max(over, part - planned);
+  return [...first, ...older, ...after.slice(over, cut), ...groups[0], ...after.slice(cut), ...groups[1]];
--- a/apps/desktop/test/path-short.test.ts
+++ b/apps/desktop/test/path-short.test.ts
@@ in "every step", before "reads a run whose failures the base has too"
+  it("puts the part that merged after the reviews that are older than its last, with their fixes, where the branch was cut before that part was done, in the short form too", () => {
+    const own = [plan(3), phase(1), review(1, 2), fixesStep(1, 2), review(2), phase(3), review(5, 1), fixesStep(5, 1)];
+    const given = path(own, { earlier: [review(3), review(4), inspection("cleared")] });
+    expect(drawn(everyNode(given))).toEqual(["Plan: 3 phases", "Phase 1", "Review 1: 2 problems", "Fixes: 2 fixed", "Review 2: no problem", "▣ Earlier part: merged", "Phase 3", "Review 5: 1 problem", "Fixes: 1 fixed"]);
+    expect(drawn(everyNode(path(own.slice(0, 5), { earlier: [review(3)] })))).toEqual(["Plan: 3 phases", "Phase 1", "Review 1: 2 problems", "Fixes: 2 fixed", "Review 2: no problem", "▣ Earlier part: merged"]);
+    const long = path([...own, ...[6, 7, 8, 9, 10, 11, 12].map((number) => review(number))], { earlier: [review(3), review(4)] });
+    expect(drawn(shortNodes(long)).slice(0, 6)).toEqual(["Plan: 3 phases", "Phase 1", "▣ Reviews 1–2: 2 problems", "▣ Earlier part: merged", "Phase 3", "▣ Reviews 5–6: 1 problem"]);
+    const wide = path([...own.slice(0, 5), ...Array.from({ length: 9 }, (_, at) => [phase(at + 1), inspection("withheld")]).flat()], { earlier: [review(3)] });
+    expect(drawn(shortNodes(wide)).slice(0, 3)).toEqual(["Plan: 3 phases", expect.stringMatching(/^▣ Earlier steps/u), "▣ Earlier part: merged"]);
+    expect(new Set(held(shortNodes(wide))).size).toBe(held(everyNode(wide)).length);
+  });
```

The sentence of `frame/design.md` *The order of the steps* goes with it: "Those steps form one group, "Earlier part", after the plan. Where the branch holds reviews with a lower number than the group's last, as where it was cut before that part was done, the group stands after the last of them and its fixes." The change moves the group in the window's strip too, which is the same reading. Putting the finding off is open as well, since each review keeps its number in the drawing and the group says "merged".

```aicd
verdict: fixed a44017ab0
answer: The part that merged stands after the last review on the branch with a lower number than the part's last, in every step and in the short form, so in the window's strip and in the body. The round's change was written anew, since reading it found four states it drew wrong. Fixes of an older review that were made after a newer one carried the part behind that newer review; they stay behind the part now. The changed plan and the stage's questions that stand after the last older review came behind the part, and stand before it now. A part cut at its last review holds no review but the fixes of one, and was drawn after the plan; it stands after that review now. Past 14 nodes one "Earlier steps" took steps from both sides of the part and stood before it; the nodes before the part now give way first, to one, and then the oldest after it, to another. The summary line of the body names the last inspection in the drawing's order. Two parts that merged stand in one group, which the later of them places. A part merged from a later state than the cut is the finding's own state, and where the branch holds everything the merged state held, git finds each step on the branch and no group stands. A part with neither a review nor fixes of one stays after the plan, since no number says which reviews it came after; `frame/design.md` *The order of the steps* says so. Read over the clone's branches that hold a work item's records, 130 paths with each base as the branch last took it, the change moves the part in those of the branches of #724, #2173, #2198 and #2223 that were cut early, and no other line of the output differs. What the replaced lines of `atPlan` decided stays, each held by a case that stood: after the plan and the questions it left, a question of the frame's table behind the part, before the first step where the work has no plan, and 14 nodes at most with each step held once. The five cases "where the branch was cut from a part before that part was done" and "leads from the older reviews of the branch" are new, and each goes red with the change taken out. Of 25 breaks two first survived, the bound of the fixes' number and the steps of a kind this build does not know; `8165204fe` holds a case line for each, and both are red. `trail/phases/phase-1.md` says that a question of the frame's table on the branch is drawn after "Earlier part"; HEAD does so where the part stands after the plan. Cases that drive another program: none in `apps/desktop/test/path-short.test.ts` and `apps/desktop/test/path-section.test.ts`
location: `apps/desktop/src/shared/path-short.ts`, `apps/desktop/src/daemon/path-section.ts`, `apps/desktop/src/shared/protocol-path.ts`, `apps/desktop/test/path-short.test.ts`, `apps/desktop/test/path-section.test.ts`, `agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/frame/design.md`, `docs/architecture.md`, `docs/architecture.ko.md`
```

### 2. The release note says that a group says "only" how many questions have no answer, and that the text holds a line for each step

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/changelog.md:9`, `docs/architecture.md:476`, `docs/architecture.ko.md:476`, `apps/desktop/src/daemon/path-section.ts:7`
evidence: executed `git grep -n -i -E "says only how many|one for each step|one step to a line|a step is one line|한 줄에 한 단계" -- docs apps/desktop/src agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/changelog.md`; read `apps/desktop/src/shared/path-short.ts:65`, `apps/desktop/src/daemon/path-section.ts:81`
```

Why it matters: the settle builds the release's note from this bullet, and `docs/roadmap.md` *Releases and the tracker* asks that a sentence with "only" or "each" holds on every path it covers.

- "A group says only how many of its questions have no answer" is false. The note of a group also counts the runs of the tests that failed, the problems of its reviews or its steps: "Reviews 1–44: 44 problems, 1 question with no answer, 1 run failed", as the case of `path-section.test.ts` has it. The second bullet of the same file says so of the window.
- "You read the same steps as lines of text, one for each step" is false of a group, which is one line for all its steps: past 60 steps, and for a part that merged at any length.

The command prints the four places. `docs/architecture` says the same in both editions, and so does the head of the module. A statement in other words would escape the command.

```text
changelog.md, for "Past 60 steps, … have no answer.":
Past 60 steps, older ones stand together in groups, as in the window. A group says how many of its questions have no answer and how many of its runs of the tests failed.

changelog.md, for the last sentence:
Where GitHub shows no drawing, as in a mail, you read the same steps as lines of text, one for each step or group.

docs/architecture.md:476, for "one step to a line in the path's order":
one step or group to a line in the path's order

docs/architecture.ko.md:476, for "소스는 경로의 순서대로 한 줄에 한 단계씩입니다.":
소스는 경로의 순서대로 한 줄에 한 단계나 한 묶음씩입니다.

apps/desktop/src/daemon/path-section.ts:7, for "So a step is one line of it":
So a step, or a group of steps, is one line of it
```

```aicd
verdict: fixed a44017ab0
answer: The four places say what the round's text has: a group counts its questions with no answer and its failed runs of the tests, and the source holds one line for each step or group. The fragment's sentence on the drawing also said "each step in order", which a part that merged does not keep between its kinds, so it says now that the steps of such a part stand in one group. Run again after the fix, the command prints the fragment and `docs/architecture.ko.md`, whose lines now read "one for each step or group" and "한 줄에 한 단계나 한 묶음씩". The branch the confirmations ask of `user-flow.md`, the pull request as a place where a person meets the path, is in `7b0b96bf9`, with the two states in which the description goes without it.
location: `agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/user-flow.md`
```

## Confirmations

Round 14 left no finding, and round 8, the last on phase 3, closed none as fixed, so no close is confirmed here.

**The merge.** What matched: git's own join of `169e699ce` and `a0b87d113` over `0a4c110c8` conflicts in `frame/design.md`, `frame/plan.md` and both editions of `docs/architecture`, and in no file of code. Against that join the merge changes `path-section.ts`, `path-short.ts` and `path-section.test.ts` for the note of a group, the head comments of `path-words.ts`, `path-short.ts` and `protocol-path.ts`, which name the body's drawing again, and the records. The head holds the whole base: its merge base with `origin/release/next` is that branch's tip, and the 30 files of the difference are phase 3's. Every line the difference takes out was read, and each is replaced by phase 3's own. In `docs/architecture` both sides stand whole in both editions, which say one thing.

**The note of a group.** What matched: `noteOf` counts for the body as for the window and puts other words behind one count. Each of the five places that make a group hands on its own words (`own`), and a node of one step has none and is not asked. The window's note is the same text as before.

**The notes, kinds and steps of rounds 9 to 14 in a body.**

| What they brought | In a body |
|---|---|
| Ignored files that changed, or stages not read | "Tests: passed". The sentence on them stands in the whole line, which a body has not. That is H2's ruling, and no word is false |
| A run that failed in lines the gate left, a rerun, words in no form, a run that failed as the base does | "failed", "passed on a rerun", "passed, with notes", "no new failure", each true by itself |
| Failed runs and open questions in a group | counted, as the fix of this merge has them |
| Questions alone between two kept steps | a node each, cut at 80 characters |

**Whose verdict the summary names.** What matched, over the 147 heads of this clone's branches that hold a work item's records, read against `release/next`:

| The inspection at the head, as the daemon reads it | Heads | The summary |
|---|---|---|
| cleared, no merged part with a verdict | 104 | names the branch's own verdict in 84, and no inspection in 20 |
| cleared, a merged part with a verdict too | 6 | names the branch's own verdict in each |
| lapsed, and the only verdict is a merged part's | 18 | "inspection cleared", of the merged part |
| lapsed or none otherwise | 19 | true in each |

The third row is what the probe of the build saw. Neither the daemon's chain nor a person's press nor the rewrite of an open body writes at such a head. Each asks `inspection-state.ts#inspectionAt`, or the chain's own step, for `cleared`, which needs the newest verdict's commit on the branch and nothing but closing records after it. That verdict is then the last of the path, since the branch's own steps stand after the merged part. The press under a hotfix branch writes no such section. So no body the daemon writes says it. The pane's `body` asks for no cleared head (`github.ts#bodyRecords` takes the newest verdict there is), and the skill it is run by has it run at `cleared` alone (`apps/desktop/role-bundle/skills/inspection/SKILL.md` *The loop*). Run earlier, its inspection section carries the older verdict too, with its commit.

The 20 heads without an inspection in the summary belong to works whose records a settle has since taken off the base. Read against the commit each had forked from, all 20 say "inspection cleared".

**A group named by a whole question.** It is no new finding. Round 13 put the same cut off to #2006 for the window, and the body has the same cause: `reviewsNode` hands on the last step's question and answer, and `nodeText` cuts neither. S15 to S17 hold: the text stays one quoted label with each sign an entity, and the drawing stays under GitHub's limits or is left out, since `drawing` counts the source it made. What a person meets is one tall node. It takes a path past 60 steps, and there a stretch between two kept steps with no phase and no review in it that ends with a question. None of the 147 sections has one, and the longest is 1,774 characters. Where #2006's line is taken up, the body wants `shortened(node.keyword, ASKS_DRAWN)` and the same of `own` at 40 in `nodeText`.

**The changelog.** What matched: the other sentences of phase 3's bullet against `withPathBelow`, `withSections`, `summarySays`, `stepText` and `clearedBody`. The two that do not hold are finding 2.

**`user-flow.md`.** The frame's *User flow* names the view, the step's record and the board, and phase 3 changes none of them. The file answers "Where do you look at a work item?" with the lists and the view alone, and with this part a person also meets the path in the pull request. Since the file is copied into this part's body, one branch is owed before the inspector: from `where`, "its pull request on GitHub", to "The description holds one line on the phases, the reviews, the problems and the last inspection. You open it and see the steps as a drawing", and from there "Where GitHub shows no drawing, as in a mail, you read the steps as text".

What matched: whether the change does what the issue asks, in *Done when* 2, answered for a body Owlery opens, one it rewrites with the section in place, without it and with no path to draw, one past the limit, and the pane's `body`. *Done when* 1 is met by #2246 but for the order of finding 1.

What matched: whether what worked before still works, by the words taken out of the difference and by the strip's cases, which pass.

What matched: whether the tests protect the change. The build's seven breaks of the note of a group were read and name the replaced text. Two seams were broken again since the base came in, and each turned its case red: `clearedBody` with no path, and the pane's `body` with none. No test protects the order of finding 1.

`case-candidates.mjs --new origin/release/next` prints one line: `path-section.test.ts:135` with four cases of `paths.test.ts` and `protocol.test.ts`. The case stands, as round 6 judged it: they share the form of three `expect(…).toBe(…)` over functions that share nothing.

One subject: `apps/desktop/src/daemon/github.ts` composes and replaces the body's sections and calls `gh`, as before, and the path's logic stands in `path-section.ts`. It has 995 lines of 1,000.

One subject: `apps/desktop/src/daemon/chain-command-stages.ts` holds the stages of the pane's command, and gains three lines for the call.

Cases that drive another program:

- `apps/desktop/test/chain-pull-request.test.ts` "writes the back of the inspection below the inspection section": the read of the body and of the path stands on the chain's end, shown reached by `c.chain(a.id, "rested")`, and `c.asked` waits for the answer to its own request
- `apps/desktop/test/chain-pull-request.test.ts` "updates the open pull request of a branch cleared again": the read of both stands on the chain's end after the edited body, shown reached by `again(c, a.id, "rested")`
- `apps/desktop/test/shot-links-stage.test.ts` "opens the pull request with a body that links each screenshot": the read of the rewritten body stands on the chain's end, shown reached by `c.chain(a.id, "rested")`
- `apps/desktop/test/shot-links.test.ts` "writes the section of the screenshots' links after the two others, and the path's section last": the read of the file stands on the command's end, shown reached by `on.said(["body"])`
- none in `apps/desktop/test/path-section.test.ts` and `apps/desktop/test/pull-request-sections.test.ts`: calls and texts in the case's own process; `apps/desktop/test/work-path-reads.test.ts`, `apps/desktop/test/pull-request-send-head.test.ts` and `apps/desktop/test/pull-request.test.ts`: gits and a stand-in for `gh` the case starts and waits for

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite at the target | `apps/desktop` | the broad run |
| Whether the strip looks as it did: the difference touches `apps/desktop/src/shared/`, which `Check inputs` names for the screenshot run, and by reading it changes no word the strip draws | `agentory/config.json` | the orchestrator |

## Probes

`<root>` is the worktree of the branch. The probes are bundles of the target's modules in the round's scratch.

| Command | Result |
|---|---|
| `git merge-tree --write-tree --merge-base=0a4c110c8 169e699ce a0b87d113`, and its tree against `777077a48` | four files conflict, none of code; 12 files differ, as said above |
| `node test_tmp_entry.cjs <root> all`, the section of each head of the clone's branches that holds a work item's records | 147 sections, 0 lines outside the grammar of nodes and edges, one path past 60 steps, no group named by a question, three paths with the order of finding 1 |
| `node test_tmp_entry.cjs <root> one <head> <directory> release/next` for the three, at the target and with the change of finding 1 | as finding 1 says |
| `node test_tmp_cleared.cjs <root>`, each of the heads asked for its inspection with `workItemInspection` beside its summary | the table under *Whose verdict the summary names* |
| `node test_tmp_silent.cjs <root>`, the 20 heads read against their merge base | "inspection cleared" 20 times |
| `node scripts/test-in-electron.mjs test/path-short.test.ts test/path-section.test.ts test/view-path.test.ts test/work-path.test.ts test/work-path-reads.test.ts`, with the change of finding 1 and its case; `tsc --noEmit` with it | 160 passed; no error printed |
| `node scripts/test-in-electron.mjs test/path-short.test.ts -t "puts the part that merged"`, the case at the target's code | 1 failed, at the first comparison |
| `agentic mutate apps/desktop/src/daemon/pull-request-send.ts`, `clearedBody` with `path: null`, over `test/chain-pull-request.test.ts -t "writes the back of the inspection"` | red, in that case |
| `agentic mutate apps/desktop/src/daemon/chain-command-stages.ts`, `body` writing its sections with no path, over `test/shot-links.test.ts -t "writes the section of the screenshots"` | red, in that case |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next`, `node scripts/file-sizes-notice.mjs --grew origin/release/next` | exit 0, judged above |
| `node scripts/documents-check.mjs` | exit 0 |
