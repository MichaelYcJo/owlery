# Review round 59: 1798752123-what-a-session-wrote-stays-where-it-belongs

```aicd
target: 5e4470fc9830e757c47ef629016f096cdd9003a7, fixes 7474ac5574b6b8bbd5770796c59b057f876ee287..5e4470fc9830e757c47ef629016f096cdd9003a7
```

The fixes of round 58 hold for the three texts' own lines, and the same body still prints a withheld decision's words in the drawing of the work's path. Four findings stand: that one, a `must`, and three `should`.

## Findings

### 1. The drawing of the path prints the words of a decision that the same body leaves out, and those of a stage's question that names the withheld finding

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/path-section.ts:192`, `apps/desktop/src/daemon/pull-request-send.ts:109`, `apps/desktop/src/daemon/chain-command-stages.ts:907`, `apps/desktop/src/daemon/work-path.ts:155`, `docs/architecture.md:674`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_withheld.test.ts -t "F:"` in `apps/desktop` (*Probes*, second row)
reopens: round-58#1
```

Why it matters: #2088 asks that the body names such a finding in words that do not say what it exposes or how. Round 58 found the lines of a ruling in the body, and the fix takes them out of "Decided without asking" and "Read before merging". The body's last section draws each question a stage asked, with up to 80 characters of it and up to 40 of its answer, and that answer is the ruling's `decided:` line. `pathSectionAt` reads the records itself and is given no withheld finding.

The probe put `round-2#1` off as `exposes`, had round 2 ask a question that names it, and recorded two rulings. The body said "Decision 3 tells of a finding that the person reads in Owlery." and, in the drawing below it:

```text
· May round-2#num;1 keep LEAKASK=token in the address? (LEAKRULED: ?key= keeps the token.)
· Is the log kept? (LEAKSECOND: ?key= is in the log.)
```

The second question names no finding. Its ruling names one in its `grounds:` alone, so the decision gave way and its first line stood in the drawing. Both writers of a body are reached: the daemon's and the chain command's `body`. Round 58's sentence that the drawing prints no title is right, and it did not look at the questions.

The fix below ran: the probe prints none of the words, and `pull-request-send-head.test.ts`, `chain-command-route.test.ts` and `withheld-findings.test.ts` pass. The typecheck then names two calls of `pathSectionAt` in `test/work-path-reads.test.ts` (lines 373 and 381), which take `{ withheld: new Map() }` as a fourth argument. A case is owed for each of the two questions above.

```diff
apps/desktop/src/daemon/withheld-findings.ts
@@ -37,0 +38 @@ import type { BackFinding, BackRecords } from "../shared/protocol-back-records";
+import type { PathStep, WorkPath } from "../shared/protocol-path";
@@ -148,0 +155,14 @@ export function decisionTold({ id, decided, grounds, heavy }: Pick<DecisionBlock
+/**
+ * The path of the work as a public text draws it: a question whose own words,
+ * answer or default names a withheld finding says none of them, and so does
+ * one whose answer is a line of `gaveWay`, the `decided:` lines of the
+ * decisions that gave way (`decisionTold`).
+ */
+export function pathTold(path: WorkPath, withheld: Withheld, gaveWay: readonly string[]): WorkPath {
+  const told = (step: PathStep): PathStep =>
+    step.kind === "question" && ([step.asks, step.answer ?? "", step.fallback ?? "", ...step.others].some((text) => tells(text, withheld)) || gaveWay.includes(step.answer ?? ""))
+      ? { ...step, asks: "A question about a finding that the person reads in Owlery", answer: step.answer === null ? null : "answered there", fallback: null, others: [] }
+      : step;
+  return { ...path, steps: path.steps.map(told), earlier: path.earlier.map(told), unplaced: path.unplaced.map(told) };
+}
+

apps/desktop/src/daemon/path-section.ts
@@ -23,0 +24,2 @@ import type { RecordPlace } from "./record-source";
+import type { BodyRecords } from "./github";
+import { pathTold } from "./withheld-findings";
@@ -192 +194,2 @@ export async function pathSectionAt(base: Pick<WorkItem, "baseBranch" | "baseCom
-    return pathSection(await readWorkPath({ ...base, branch: null }, place, head));
+    const path = await readWorkPath({ ...base, branch: null }, place, head);
+    return pathSection(path === null ? null : pathTold(path, withheld, gaveWay));

apps/desktop/src/daemon/github.ts
@@ -630,0 +631,2 @@ export interface BodyRecords {
+  /** The `decided:` line, as the record holds it, of each decision whose words the body leaves out, and the `does:` line of each such step, which the drawing of the path leaves out with it (`withheld-findings.ts#pathTold`). */
+  gaveWay?: string[];
@@ -670,0 +673 @@ export async function bodyRecords(worktree: string, head: string, directory: str
+    gaveWay: [...decisions.flatMap(({ decided, told }) => (told.decided === decided ? [] : [decided])), ...(record?.steps ?? []).flatMap((step) => (stepTold(step, withheld).does === step.does ? [] : [step.does]))],

apps/desktop/src/daemon/pull-request-send.ts
@@ -109 +109 @@ export async function clearedBody(worktree: string, directory: string, head: str
-  const records = { ...read, testRunner, path: await pathSectionAt(base, { folder: worktree, directory }, head) };
+  const records = { ...read, testRunner, path: await pathSectionAt(base, { folder: worktree, directory }, head, read) };

apps/desktop/src/daemon/chain-command-stages.ts
@@ -907 +907 @@ async function bodyAtRoute(context: CommandContext, look: RouteLook): Promise<ob
-  const text = withPathBelow(sections, await pathSectionAt({ baseBranch: base.branch, baseCommit: base.commit }, { folder: at.worktree, directory: at.directory }, at.head), BODY_LIMIT);
+  const text = withPathBelow(sections, await pathSectionAt({ baseBranch: base.branch, baseCommit: base.commit }, { folder: at.worktree, directory: at.directory }, at.head, records), BODY_LIMIT);
```

Both editions of `docs/architecture.md:674` then take the drawing in, after the sentence on a decision's or a step's words:

```text
docs/architecture.md:674, after "So is what a decision or a step says in a role's words where one of its lines names such a finding.":
So is, in the drawing of the work's path, a question that names one and the answer a decision left out gives.

docs/architecture.ko.md:674, after "그 결정이나 단계의 말도 뺍니다.":
작업의 경로를 그린 그림에서도, 그런 지적의 이름을 대는 질문과 그렇게 뺀 결정이 준 답을 뺍니다.
```

```aicd
verdict: fixed 8547f71a2
answer: The drawing was a second reader of the same records, so the round's snippet, which mends it there, was not taken. `public-records.ts#PublicRecords` is the one place a public text of a work item takes its records from, and it hands them out told already: the body's every section, the drawing, the chain command's `body` and the copied ledger. `withheld-findings.ts#recordTold` decides over the whole record at once, so a stage's question gives way with its ruling and a returned decision with its step, whichever of the two names the finding. Three texts are told by the same module outside the class, each where its records are read: the list of a release, which runs with no native module, the texts of a release, which know no work item's rounds and drop each part that names any finding, and the body of a settle's pull request likewise. That class of place had four more that posted such words: the note, the settle's body, the settler's account, and the grounds of a release's number. `phase-10.md` *The composers of the texts others can read* lists each composer with the place. `public-records.test.ts` plants a word in every record a role or a person writes of one work item and finds none in any of the texts; both of the round's questions are cases of `withheld-findings.test.ts` and planted in it. `public-text-composers.test.ts` fails where another module of the daemon hands a text out, or one of the named reads a record itself. Held by name and not by the function: the draft of an issue, which the person reads and presses, and the summary of the check `inspection`, which runs in Python on GitHub. An earlier `withheld` verdict whose reason names the finding stopped the body for a while in this pass, since a told line was refused; the block is now found in the record's own text and told after, which `public-records.test.ts` holds. More than 60 breaks over nine units were run; each survivor got a case or lost the code it broke, and each is red now. Cases that drive another program: `apps/desktop/test/public-records.test.ts`: each read stands on git or the chain command having ended, shown reached by the promise the case awaits; `apps/desktop/test/work-path-reads.test.ts`: as before, each read stands on the awaited section; none in `apps/desktop/test/withheld-findings.test.ts`, `apps/desktop/test/public-text-composers.test.ts`, `apps/desktop/test/pull-request-sections.test.ts`: functions over texts
location: `apps/desktop/src/daemon/public-records.ts`, `apps/desktop/src/daemon/withheld-findings.ts`, `apps/desktop/src/daemon/path-section.ts`, `apps/desktop/src/daemon/work-path.ts`, `apps/desktop/src/daemon/work-path-reads.ts`, `apps/desktop/src/daemon/github.ts`, `apps/desktop/src/daemon/daemon-ledger-export.ts`, `apps/desktop/src/daemon/settle.ts`, `apps/desktop/src/daemon/release-note.ts`, `apps/desktop/src/daemon/release-number.ts`, `apps/desktop/src/daemon/release-settle-judgment.ts`, `apps/desktop/test/public-records.test.ts`, `apps/desktop/test/public-text-composers.test.ts`, `apps/desktop/test/put-off-findings.ts`
```

### 2. The patterns miss Owlery's own lines of a fold, so one fold's grounds stand whole and another loses a sentence that tells nothing

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/withheld-findings.ts:73`, `apps/desktop/src/daemon/withheld-findings.ts:144`, `apps/desktop/src/daemon/withheld-findings.ts:167`, `apps/desktop/test/withheld-findings.test.ts`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_withheld.test.ts` in `apps/desktop`, case G (*Probes*, third row)
regression: round-58#1
recurs: round-58#1
```

Why it matters: the unit is `decisionTold`, which the fix of round 58 added, with `groundsTold`, which both findings name. The frame has a withheld finding's words left out and every other word kept. The fix tells Owlery's own sentences apart by two patterns, and `chain/judgments.ts#foldDecided` writes two more that neither matches:

- "Finding 1 of round 2 changes the design, so the framer reframes it." names the finding, and not as `round-2#1`. Where the orchestrator's grounds do not repeat the name, they stand whole in the body and in the release's list. The role's text asks that they name it, and nothing checks that they do. `gaps.md` counts "finding 1 of round 2" among a role's words that are not read, and this line is Owlery's own and always of one shape. A folded finding is withheld where its fix did not hold and a later round puts off the one that reopens it.
- Where the grounds do name it, "Findings 1 and 2 of round 2 change the design, so the framer reframes it." and "Round 2's open findings change no design." give way as a role's words. The reader loses that the plan was changed, and for which other finding.

The other lines hold: a settlement, a weighing, both of convergence and Owlery's own at a chain's third finding keep their sentence, and a question carried to the person gives way whole, which is right, since its words are the inspector's. No role's line was found that Owlery's patterns take, short of one that copies a whole sentence of Owlery's.

```diff
apps/desktop/src/daemon/withheld-findings.ts
@@ -71,0 +73,3 @@ const putsOff = (value: string): boolean => value === "defer" || value === "foll
+/** The `decided:` line Owlery writes of a fold, which names its findings by their numbers alone (`chain/judgments.ts#foldDecided`). */
+const FOLDED = /^Findings? ([1-9][0-9]*(?:(?:, | and )[1-9][0-9]*)*) of round ([1-9][0-9]*) changes? the design, so the framer reframes it\.$/u;
+
@@ -75,0 +80,2 @@ const OWN_DECIDED = [
+  /^Round [1-9][0-9]*'s open findings change no design\.$/u,
+  FOLDED,
@@ -167 +187,3 @@ function groundsTold({ decided, grounds }: Pick<DecisionBlock, "decided" | "grou
-  if (!tells(line, withheld)) return line;
+  const folded = FOLDED.exec(decided);
+  const folds = (folded?.[1]?.match(/[0-9]+/gu) ?? []).some((finding) => withheld.has(nameOf(Number(folded?.[2]), Number(finding))));
+  if (!folds && !tells(line, withheld)) return line;
```

```aicd
verdict: fixed 1730abcea
answer: No pattern copies the shape of Owlery's lines any more. The functions that write them stand in `chain/own-lines.ts`, and `#ownDecided` writes a line again from the numbers it holds and compares the two to the letter, so a sentence that changes there is known without a second edit, and a fold's two are among them. A fold that takes a withheld finding by its number loses its grounds and keeps its sentence. The paths into the unit, now `withheld-findings.ts#recordTold` with its inner `decisionTold` and `groundsTold`, are `public-records.ts`, `settle.ts#readSettle`, `settle.ts#rowsOf` and `work-path.ts#readPathRecords`, held by `public-records.test.ts`. Those out of it, held by `withheld-findings.test.ts`: each of Owlery's lines, kept; a role's line that copies none, gone; grounds whose parts can be told apart, by part; any other grounds, whole; the `heavy:` line, kept where Owlery wrote it; the words of a state, gone. A sentence an earlier build wrote in other words is taken for a role's and gives way. `gaps.md` now says that "finding 1 of round 2" is unread in a role's words alone. Cases that drive another program: none in `apps/desktop/test/withheld-findings.test.ts`: functions over texts
location: `apps/desktop/src/daemon/chain/own-lines.ts`, `apps/desktop/src/daemon/withheld-findings.ts`, `apps/desktop/test/withheld-findings.test.ts`, `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/gaps.md`
```

### 3. Under a heavy decision whose words are left out, the body says that the merge waits while the decision "stands as written here", and it is not written there

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/github.ts:665`, `apps/desktop/src/daemon/github.ts:757`, `apps/desktop/test/pull-request.test.ts:642`
evidence: read `apps/desktop/src/daemon/github.ts:757`, `apps/desktop/src/daemon/github.ts:774`, `apps/desktop/src/renderer/shared.ts:637`, `apps/desktop/src/daemon/chain/says.ts:202`
regression: round-58#1
recurs: round-58#1
```

Why it matters: the unit is `bodyRecords`, which the fix of round 58 changed so that `heavy` holds the told words and `waits` still asks with the record's own. The frame has the person read the finding whole in Owlery. The fix is right that the merge waits, and the sentence under it then sets a condition that reads as not met: "Decision 4 tells of a finding that the person reads in Owlery. [...] While the merge is Owlery's and this decision stands as written here, the merge waits". A person who takes it at its word thinks that the merge does not wait for them.

The body also names the decision by a number that no row of the window shows. For a heavy decision that does not lose them: the view's list puts the heavy ones first and says "Not read yet" on each, so the sentence only has to name the list, as the hold's own sentence does. This one is true with the words and without them:

```text
apps/desktop/src/daemon/github.ts:757, and the same words in apps/desktop/test/pull-request.test.ts:642:
const READ_IN_OWLERY = "While the merge is Owlery's and this decision stands unchanged, the merge waits until you have read it in Owlery, under \"Decided without asking\" in the work item's view. You can still merge by hand.";
```

```aicd
verdict: fixed 1730abcea
answer: The round's sentence, as it stands: the merge waits while the decision "stands unchanged", until the person has read it in Owlery, under "Decided without asking" in the work item's view. The unit is `github.ts#bodyRecords`. The paths into it are `pull-request-send.ts#clearedBody`, held by `pull-request-send-head.test.ts` and `public-records.test.ts`, and `chain-command-stages.ts#bodyAtRoute`, held by `chain-command-route.test.ts`. Those out of it are the heavy decisions with the sentence where the merge waits and without it, held by `pull-request.test.ts`, and the steps, the sections and the sheet, held by `pull-request-sections.test.ts` and `public-records.test.ts`. Whether a decision waits is still asked with the record's own words (`public-records.ts#PublicRecords.decisionsWhere`). Cases that drive another program: `apps/desktop/test/pull-request.test.ts`: the reads stand on git having ended, shown reached by the awaited `bodyRecords` and `clearedBody`
```

### 4. The filing step says "Otherwise, for each finding", so in a public repository nothing says what to do with the findings that expose nothing

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/chain/settlement.ts:437`, `apps/desktop/test/chain-settlement.test.ts:463`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_withheld.test.ts` in `apps/desktop`, case C (*Probes*, fourth row)
regression: round-58#2
recurs: round-58#2
```

Why it matters: the unit is `putOffSteps`, which both findings name. The frame has one step file each finding but a convenience. The fix of round 58 set a sentence for the exposing ones before it and joined the two by "Otherwise". One step holds both kinds: "Where the repository is public, file no issue for round-2#1 [...]. Otherwise, for each finding, file an issue". "Otherwise" answers "where the repository is public", so a person with a public repository reads that the rest is for private ones, files nothing for `round-2#2`, and marks the step taken. That finding is then lost.

```text
apps/desktop/src/daemon/chain/settlement.ts:437, for `${warns}Otherwise, for`:
`${warns}In every other case, for`

apps/desktop/test/chain-settlement.test.ts:463, for "Otherwise, for":
"In every other case, for"
```

The rest of the sentence is right for a private repository, since it opens with the case it speaks of, and it is plain: it says what not to do, why, and where to report the finding.

```aicd
verdict: fixed 1730abcea
answer: The round's words: the sentence after the warning opens "In every other case, for each finding". The unit is `settlement.ts#putOffSteps`. Its path in is the record Owlery writes of a settlement and of a weighing, held by `judgment-records.test.ts`. Its paths out, each held by `chain-settlement.test.ts`, are the step that files issues, with the warning and without it, the step that keeps a convenience, and none of either where no finding of its kind was put off. No other text joins the two with "Otherwise". Cases that drive another program: none in `apps/desktop/test/chain-settlement.test.ts`: functions over texts
```

## Confirmations

```aicd
confirms: round-58#2
```
What holds: both steps that file an issue open with the warning, also where the block does not read (`met-findings.ts:96`), and case C printed both. Finding 4 is on the words after it.

```aicd
confirms: round-58#3
```
What holds: case B again. `costs: convenience` gives `convenience` with the grounds above it and below it, `not exposed, loses` still gives `exposes`, and a second `costs:` line is read (`exposes-cost.ts#costSaysExposes`).

```aicd
confirms: round-58#4
```
What holds: the search of its `evidence:` line prints round 58's own record alone. The texts say what the code does: a close `fixed`, its own or a reopening finding's, gives the words back, and a reversal carried out does not. Withholding there is right, since `applied` does not say which finding was fixed.

```aicd
confirms: round-58#5
```
What holds: `changelog.md` names both lists and says which spellings count, as cases B and D of round 58 had them.

What matched, round 58's probes over the new code: the two rulings of case A now print none of their words in the body or in the release's list, in either case of the name, and case E is as it was.

What matched, what the person reads before a merge: a decision that gives way keeps its place, its weight and its wait. A decision they had read stays read, since `waits` asks with the record's own words; the break of that is red. A step that gives way stands in the view under "Steps for you" with its own words. The numbers in "Decision 4" and "Step 5" are those of `decisions.md` and stand on no row of the window. For a decision that is not heavy this costs nothing, since it asks nothing of the person.

What matched, the claims of the breaks: two were run again, `waits` asked with the told words and `reversed` never given, and each is red.

What matched, the base: `7474ac557` settled nothing by hand. Its remerge shows no difference.

What matched, sentences that leave out a narrow state and mislead nobody: `apps/desktop/role-bundle/agents/orchestrator.md:530` says that each text says the finding is put off "until a round's record says that it is fixed", which is not so once a reversal was carried out. The orchestrator does nothing by it.

`case-candidates.mjs --new origin/release/next` prints no line. `putOffTexts` lost its `export`.

One subject: `apps/desktop/src/daemon/chain-command-stages.ts` still holds the stages of the chain command alone.

One subject: `apps/desktop/src/daemon/github.ts` still holds the pull request and its body, and the new rules stand in `withheld-findings.ts`.

One subject: `apps/desktop/test/settle.test.ts` still holds the cases of the settle's reading and its command.

Cases that drive another program:

- `apps/desktop/test/settle.test.ts` "gives no word of a finding put off as `exposes`": the new read of the list stands on the command having ended, shown reached by the awaited `run` at line 491
- `apps/desktop/test/pull-request.test.ts`: the new reads stand on git having ended, shown reached by the awaited `bodyRecords` at lines 628 and 632 and the awaited `clearedBody` in the case on the merge that waits
- none in `apps/desktop/test/withheld-findings.test.ts`, `apps/desktop/test/put-off-costs.test.ts`, `apps/desktop/test/chain-settlement.test.ts`, `apps/desktop/test/met-findings.test.ts`, `apps/desktop/test/pull-request-sections.test.ts`, `apps/desktop/test/role-bundle-findings.test.ts`: functions over texts; `apps/desktop/test/put-off-findings.ts`: a function lost its `export`

## Nits

None.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the lint and the typecheck at this tree, an open row | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/gaps.md` *Not verified*, row 13 | the orchestrator, by the broad run |
| How often a real orchestrator says `exposes` of a hole and keeps the hole out of its grounds. The change stands without that run, as round 58 says | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/gaps.md` *Not verified*, row 14 | the orchestrator, before the preflight |

## Probes

The probe is round 58's file, `apps/desktop/test/test_tmp_withheld.test.ts`, with two cases more, in a clone at the target.

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_withheld.test.ts`, case A: two rulings that name the finding | exit 0; each gives way whole in the body and in the list |
| the same file with `-t "F:"`: a question of round 2 that names the finding, one that does not, and a ruling on each that names it in its grounds | exit 0; both rulings give way in the lists, and the drawing prints both questions and both rulings' first lines |
| the first run, case G: `decisionTold` over the lines of Owlery's writers | a fold whose grounds do not name the finding keeps them whole; a fold whose grounds do, and a fold of none, lose their sentence; the five other lines are as finding 2 says |
| the same run, cases B, C and E | as the confirmations say; case C printed the step finding 4 quotes |
| the probe with `withheld-findings.test.ts`, then `pull-request-send-head.test.ts` with `chain-command-route.test.ts`, then the probe with `pull-request-send-head.test.ts`, in a second clone with the fixes of findings 1 to 4 | exit 0 each, 20, 44 and 31 passed; none of the probe's words in the body |
| `tsc --noEmit` in that clone | exit 2, for the two calls of `pathSectionAt` in `test/work-path-reads.test.ts` alone |
| `test/pull-request.test.ts` and `test/withheld-findings.test.ts` in a third clone with two breaks: `waits` asked with the told words, and `reversed` never given | exit 1; one case red for each break, 47 passed |
