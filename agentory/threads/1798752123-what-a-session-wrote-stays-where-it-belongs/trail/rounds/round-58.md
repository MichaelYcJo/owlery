# Review round 58: 1798752123-what-a-session-wrote-stays-where-it-belongs

```aicd
target: a6020e5a7 against 5aa08ea11
```

The round reads phase 10, for #2088. The three texts take a marked finding's title, places and own grounds out, in a body that is opened and in one that is rewritten, and every other finding keeps its words. Five findings stand: one `must`, where a decision that names the finding still prints what it says of it, and four `should`.

## Findings

### 1. A decision's `decided:` and `heavy:` lines tell of a withheld finding they name, and its grounds do where they spell the name with a capital

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/withheld-findings.ts:49`, `apps/desktop/src/daemon/withheld-findings.ts:120`, `apps/desktop/src/daemon/github.ts:663`, `apps/desktop/src/daemon/github.ts:664`, `apps/desktop/src/daemon/settle.ts:619`, `apps/desktop/test/withheld-findings.test.ts`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_withheld.test.ts` in `apps/desktop`, case A (*Probes*, first row)
```

Why it matters: #2088 asks that the body names such a finding "in words that do not say what it exposes or how", and `docs/architecture.md:671` now says that the three texts "give no word" of it. The orchestrator's ruling on a stage's question is a decision whose `decided:`, `heavy:` and `grounds:` are its own words (`apps/desktop/src/daemon/chain/judgments.ts:385`). Case A put a finding off as `exposes` and recorded two such decisions after it:

- One whose `decided:` and `heavy:` name `round-2#1` and say how the token is read. Both lines stood whole in *Read before merging*, and the first also in *Decided without asking* and in the release's list. Its grounds, which do not repeat the name, stood whole too: `groundsTold` takes `decided` and looks for a name in the grounds alone.
- One whose grounds open "Round-2#1 is the same route, by ...". They stood whole, because the name is looked for in lower case alone, and a sentence opens with a capital.

The rule the build gave itself for the grounds of such a decision, that they give way where they name the finding, covers the other two lines for the same reason. The role's text forbids the words in the grounds and says nothing of the two lines. `gaps.md` *Not done* and the changelog name the two lines as not read, which does not meet the issue, and each can be read by the finding's name at no new cost.

The fix below was tried in a clone: case A then prints neither text, and `withheld-findings.test.ts` and `settle.test.ts` pass. It keeps the lines Owlery writes itself, which name findings and say nothing of them. It leaves what names no finding, and the person's own message on a reversal. It owes a case for each of the three lines and for the capital. With it change `apps/desktop/role-bundle/agents/orchestrator.md:534` ("your grounds name neither", to "your `grounds:`, `decided:` and `heavy:` lines name neither"), the third item of `gaps.md` *Not done*, phase 10, and `changelog.md:77`.

```diff
--- a/apps/desktop/src/daemon/github.ts
+++ b/apps/desktop/src/daemon/github.ts
@@ -65 +65 @@ import { withheldAt } from "./inspection-sheet-records";
-import { type Withheld, groundsTold } from "./withheld-findings";
+import { type Withheld, decisionTold } from "./withheld-findings";
@@ -663,2 +663,2 @@ export async function bodyRecords(worktree: string, head: string, directory: str
-    decisions: (record?.decisions ?? []).map(({ decided, grounds, state }) => ({ decided, grounds: groundsTold({ decided, grounds }, withheld), state: state.is })),
-    heavy: (record?.decisions ?? []).flatMap(({ id, decided, heavy, grounds, state }) => (state.is === "decided" && heavy !== null ? [{ id, decided, heavy, grounds: groundsTold({ decided, grounds }, withheld) }] : [])),
+    decisions: (record?.decisions ?? []).map((decision) => { const { decided, grounds } = decisionTold(decision, withheld); return { decided, grounds, state: decision.state.is }; }),
+    heavy: (record?.decisions ?? []).flatMap((decision) => { const { decided, grounds, heavy } = decisionTold(decision, withheld); return decision.state.is === "decided" && heavy !== null ? [{ id: decision.id, decided, heavy, grounds }] : []; }),
--- a/apps/desktop/src/daemon/settle.ts
+++ b/apps/desktop/src/daemon/settle.ts
@@ -65 +65 @@ import { readRoundRecord } from "./round-record";
-import { type RoundFindings, type Withheld, findingsWithheld, groundsTold } from "./withheld-findings";
+import { type RoundFindings, type Withheld, decisionTold, findingsWithheld } from "./withheld-findings";
@@ -619 +619,2 @@ export function listMarkdown(reading: SettleReading): string {
-      lines.push(`- Decision ${decision.id}, \`${decision.kind}\`: ${literal(decision.decided)}`, `  - Grounds: ${literal(groundsTold(decision, item.withheld))}`);
+      const { decided, grounds } = decisionTold(decision, item.withheld);
+      lines.push(`- Decision ${decision.id}, \`${decision.kind}\`: ${literal(decided)}`, `  - Grounds: ${literal(grounds)}`);
--- a/apps/desktop/src/daemon/withheld-findings.ts
+++ b/apps/desktop/src/daemon/withheld-findings.ts
@@ -49 +49 @@ const GROUNDS_TELL = "these grounds tell of a finding that is put off to the per
-const NAME = /round-[1-9][0-9]*#[1-9][0-9]*/gu;
+const NAME = /round-[1-9][0-9]*#[1-9][0-9]*/giu;
@@ -54 +54 @@ const nameOf = (round: number, finding: number): string => `round-${String(round
-const namesIn = (text: string): string[] => [...text.matchAll(NAME)].map(([name]) => name);
+const namesIn = (text: string): string[] => [...text.matchAll(NAME)].map(([name]) => name.toLowerCase());
@@ -132,0 +133,19 @@ export function groundsTold({ decided, grounds }: Pick<DecisionBlock, "decided"
+/** The two lines Owlery itself writes of a judgment's findings, which name them and say nothing more of them (`chain/settlement.ts#settlementDecided`, `#settlementHeavy`, `chain/should-weighing.ts#weighingDecided`). */
+const OWN_LINES = [
+  /^Round [1-9][0-9]*'s open (?:`should` )?findings are (?:settled|weighed): (?:(?:, | and )?round-[1-9][0-9]*#[1-9][0-9]* (?:fix|reject|defer|follow-up))+\.$/u,
+  /^Findings? (?:(?:, | and )?round-[1-9][0-9]*#[1-9][0-9]*)+ stands? open in the merged code unless the person acts on (?:it|them): neither the code nor a policy settles (?:it|them)\.$/u,
+];
+
+/**
+ * A decision as a public text gives it: its grounds by `groundsTold`, and
+ * where its `decided:` or its `heavy:` line, in a role's own words, names a
+ * withheld finding, one sentence in the place of each of the three, since
+ * nothing says where the words on the finding end.
+ */
+export function decisionTold({ id, decided, grounds, heavy }: Pick<DecisionBlock, "id" | "decided" | "grounds" | "heavy">, withheld: Withheld): Pick<DecisionBlock, "decided" | "grounds" | "heavy"> {
+  const tells = [decided, heavy ?? ""].some((line) => !OWN_LINES.some((own) => own.test(line)) && namesIn(line).some((name) => withheld.has(name)));
+  if (!tells) return { decided, grounds: groundsTold({ decided, grounds }, withheld), heavy };
+  const says = `Decision ${String(id)} tells of a finding that is put off to the person, who reads it in Owlery.`;
+  return { decided: says, grounds: says, heavy: heavy === null ? null : says };
+}
+
```

```aicd
verdict: fixed 2abc4b0b6
answer: A decision in a role's words gives way whole where its `decided:`, its `heavy:` or its `grounds:` names a withheld finding, in either case of the name's first letter (`withheld-findings.ts#decisionTold`). The round's snippet was not taken as it stands, for three reasons. It kept the `decided:` line where the grounds alone name the finding, and that line says what was decided of the same thing, so all three lines go together. It put its sentences in the place of the words before `clearedBody` asks whether the person read the decision, which is asked by those words, so a decision the person had read would have stood as unread; `bodyRecords` now asks with the record's own words. And it left a step that holds no finding, whose three lines stand in the body too and now give way the same way (`#stepTold`). The sentences Owlery writes of a settlement, a weighing and the rounds' convergence stay, and cases hold their shapes against the functions that write them. What names the finding nowhere still stands, as `gaps.md` says. Each new branch was broken in a mutation run, 21 in `withheld-findings.ts`, 6 in `github.ts` and 1 in `settle.ts`, and every one was red. Cases that drive another program: `apps/desktop/test/pull-request.test.ts`: the new reads stand on git having ended, shown reached by the awaited `bodyRecords` and `clearedBody`; `apps/desktop/test/settle.test.ts`: the new read stands on the command having ended, shown reached by the awaited `run`; none in `apps/desktop/test/withheld-findings.test.ts`, `apps/desktop/test/pull-request-sections.test.ts`, `apps/desktop/test/role-bundle-findings.test.ts`: functions over texts; `apps/desktop/test/put-off-findings.ts`: the word `export` left one function
location: `apps/desktop/src/daemon/pull-request-send.ts`, `apps/desktop/test/pull-request.test.ts`, `apps/desktop/test/settle.test.ts`, `apps/desktop/role-bundle/agents/orchestrator.md`, `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/gaps.md`, `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/changelog.md`
```

### 2. The step for a finding that `exposes` something has the person publish it as an issue, and no word warns them

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/chain/settlement.ts:433`, `apps/desktop/test/chain-settlement.test.ts:431`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_withheld.test.ts` in `apps/desktop`, case C (*Probes*, third row)
```

Why it matters: the step reads "For the finding, file an issue in the repository from its section of ..., with the finding's heading as its title: round-2#1, "### 1. The token stands in the address bar". Then mark this step taken." In a public repository, such as this one, that is the harm of #2088 by another door: an issue leads a reader to the open hole, and here Owlery asks for it, with the title to use. `changelog.md:79` tells the person the contrary, to report it "where only the people who fix it can read it", and the person who takes the step reads the step and not the release note. Owlery knows the word at that line, since it prints it at the end of the step's own grounds.

It belongs to this work: the phase promises that a pull request no longer leads to the hole, and the finding it takes out of the pull request goes to this step next. The step stays the person's, and Owlery posts nothing by itself, so this is no `must`.

The sentence stands first in `how:`, because a long list of headings is cut at the end of the line. A step an earlier build left without it is still found, by its `does:` line below the decision (`apps/desktop/src/daemon/judgment-left.ts#stepLeft`). `chain-settlement.test.ts` and `judgment-left.test.ts` pass with the fix in a clone. It owes a case with `exposes` and one that shows the step unchanged without it.

The step for a finding met outside the work item (`apps/desktop/src/daemon/chain/met-findings.ts:112`) asks for the same with the same word, and was so before this work. The fix pass can give it the same sentence, or hand it on. The draft of "Carry to an issue…" needs none: the person reads and edits the whole text before they send it, which the dialog is for, and the prompts now keep the hole out of the grounds it holds.

```diff
--- a/apps/desktop/src/daemon/chain/settlement.ts
+++ b/apps/desktop/src/daemon/chain/settlement.ts
@@ -426,0 +427,3 @@ export function putOffSteps(round: number, settled: readonly Omit<Settled, "grou
+  const exposing = filed.filter(({ costs }) => costs === "exposes");
+  const it = exposing.length === 1 ? "it" : "them";
+  const warns = exposing.length === 0 ? "" : `Nobody has fixed what ${names(exposing)} ${exposing.length === 1 ? "exposes" : "expose"}, and an issue of a public repository is read by everyone. There, file no issue for ${it}: report ${it} where only the people who fix ${it} can read the report. `;
@@ -433 +436 @@ export function putOffSteps(round: number, settled: readonly Omit<Settled, "grou
-            how: `For ${each(filed)}, file an issue in the repository from its section of \`${record}\` on the branch \`${branch}\`, which the issue names, and which stands on the base once the pull request merged, with the finding's heading as its title: ${headings(filed)}. Then mark this step taken.`,
+            how: `${warns}For ${each(filed)}, file an issue in the repository from its section of \`${record}\` on the branch \`${branch}\`, which the issue names, and which stands on the base once the pull request merged, with the finding's heading as its title: ${headings(filed)}. Then mark this step taken.`,
```

```aicd
verdict: fixed 2abc4b0b6
answer: One function makes one sentence for both steps that file an issue, `exposes-cost.ts#publicWarning`: where the repository is public, file no issue for the finding while nobody has fixed what it exposes, and report it where only the people who fix it can read the report. It opens the `how:` line of the step for findings a round put off, which then goes on "Otherwise, for each finding, file an issue", and that of the step for a finding met outside the work item, also where that block does not read and its cost says `exposes`. Without that cost both steps are as they were. A step an earlier build left carries no warning, which the changelog says. Five breaks over `exposes-cost.ts` and `settlement.ts` and two over `met-findings.ts` were each red. Cases that drive another program: none in `apps/desktop/test/chain-settlement.test.ts`, `apps/desktop/test/met-findings.test.ts`: functions over texts
location: `apps/desktop/src/daemon/chain/exposes-cost.ts`, `apps/desktop/src/daemon/chain/met-findings.ts`, `apps/desktop/test/met-findings.test.ts`, `docs/architecture.md`, `docs/architecture.ko.md`
```

### 3. A cost of another word reads as `exposes` where the grounds stand below it and hold the word

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/chain/put-off-costs.ts:58`, `apps/desktop/test/put-off-costs.test.ts:78`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_withheld.test.ts` in `apps/desktop`, case B (*Probes*, second row)
```

Why it matters: `exposed` searches every line of the block from the `costs:` line on. The reader takes the lines of such a block in any order. So `costs: convenience` above `grounds: The menu exposes no shortcut.` gives the cost `exposes`, and the same two lines in the other order give `convenience`. The person then gets a step to file an issue for a convenience, which says that it `exposes` something, and the pull request withholds the title, the place and the grounds of a finding that tells of nothing. The build chose to read the lines below for a cost that runs on to a second line, and the search can end at the next key and still do so. `put-off-costs.test.ts` passes with the fix in a clone.

```diff
--- a/apps/desktop/src/daemon/chain/put-off-costs.ts
+++ b/apps/desktop/src/daemon/chain/put-off-costs.ts
@@ -58 +58,2 @@ function exposed(answer: string): string[] {
-    return from !== -1 && under.slice(from).some((line) => EXPOSES.test(line)) ? [stripped(opens)] : [];
+    const next = under.findIndex((line, at) => at > from && /^\s*(?:settles|grounds):/u.test(line));
+    return from !== -1 && under.slice(from, next === -1 ? undefined : next).some((line) => EXPOSES.test(line)) ? [stripped(opens)] : [];
```

```aicd
verdict: fixed 2abc4b0b6
answer: A cost runs from its `costs:` line to the next line that opens with a key of the block (`exposes-cost.ts#costSaysExposes`), so the word in grounds below a cost of another word marks nothing. The round's snippet ended the search at the first key for good, and so would have missed a second `costs:` line below the grounds, which the code before it read; the fix reads each `costs:` line of the block. Three breaks were each red. Cases that drive another program: none in `apps/desktop/test/put-off-costs.test.ts`: functions over texts
location: `apps/desktop/src/daemon/chain/exposes-cost.ts`
```

### 4. Four texts say that a finding's words come back once a later round finds it fixed, and no round of the chain does that

```aicd
severity: should
kind: promise not shown
location: `docs/architecture.md:671`, `docs/architecture.ko.md:671`, `apps/desktop/role-bundle/agents/orchestrator.md:530`, `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/changelog.md:70`, `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/frame/design.md:85`
evidence: executed `git grep -n -i "until a later round finds it fixed\|a later round found fixed\|later review round found the finding fixed\|뒤의 회차가 고쳐졌다고 본" -- docs apps/desktop agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs`, which printed the first four places, and case C of the probe; read `apps/desktop/role-bundle/agents/proofer.md:153`, `apps/desktop/role-bundle/skills/code-review/SKILL.md:317`, `apps/desktop/src/daemon/withheld-findings.ts:78`
```

Why it matters: `findingsWithheld` gives the words back where a later finding `reopens:` the withheld one and is closed `fixed`. A proofer writes `reopens:` for a finding the round before closed `fixed` or `rejected`, and the definition says of a deferred one: "stands deferred: say where, and do not write it up again". A round that names the finding on a `confirms:` line changes nothing (case C). The way a finding put off does get fixed is the person's: they reverse the decision, and the fix pass carries that out. The finding's close still reads `deferred`, and `findingsWithheld` is given no decision's state. So the pull request goes on saying "This finding is put off to the person" of a hole that its own commits closed, and a person who decides about the merge looks for an open hole. S33's *Given*, "a later pass fixed", is that case. Its tests write a `reopens:` record by hand that the roles do not write.

To withhold too long is the safe side, and the record does not say which finding the reversal's commit fixed, as `gaps.md` has it. So the texts are what to correct. The search is one of words, so a statement in other words can stand outside its list. Where the orchestrator would rather have the words come back after a reversal, that is a change of the frame.

```text
docs/architecture.md:671, for "So does one that a later round found fixed.":
Its words come back where a later finding reopens it and is closed `fixed`. A fix made on the person's reversal of the decision does not bring them back, since the record does not say which finding that fix closed: the decision then reads `applied` beside it.

docs/architecture.ko.md:671, for "뒤의 회차가 고쳐졌다고 본 지적도 제 내용을 되찾습니다.":
뒤의 지적이 그 지적을 다시 열고 `fixed`로 닫히면 제 내용을 되찾습니다. 사람이 결정을 뒤집어서 고친 것은 내용을 되돌리지 않습니다. 그 수정이 어느 지적을 닫았는지 기록이 말하지 않기 때문이며, 그때 결정은 `applied`로 읽힙니다.

apps/desktop/role-bundle/agents/orchestrator.md:530, for "until a later round finds it fixed":
until a later finding that reopens it is closed `fixed`

changelog.md:70, for "Once a later review round found the finding fixed, the texts above give its words again.":
If you reverse the decision and the finding is fixed that way, the texts above still say that it is put off, and the decision beside it says that your reversal was applied.

frame/design.md:85, the *Given* of S33:
Given a finding once put off as `exposes` that a later finding reopened, closed `fixed`
```

```aicd
verdict: fixed cd67c179c
answer: The texts are corrected, and the behaviour is changed as far as the record carries it, in `2abc4b0b6` and `cd67c179c`. Where the decision a finding is closed to stands `applied`, the body, the list and the ledger say "The person reversed the decision that put this finding off, and a fix pass carried the reversal out. The person reads the finding in Owlery.", and no longer that it is put off. Its words stay out: `applied` says that the tree holds what the person asked for, which can be something other than a fix or a fix of one finding of several, so giving them back could post an open hole. A case holds each state of a decision, and the breaks of it were red. What giving the words back would take stands in `gaps.md`. The command of the `evidence:` line prints no place now but this round's own record, where the finding quotes the texts. `trail/phases/phase-10.md` quotes the sentence for a finding joined to a withheld one as it was at its commit; it now reads "This finding tells of one that the person reads in Owlery.", since the first can be one that is put off no longer. Cases that drive another program: as under finding 1
location: `docs/architecture.md`, `docs/architecture.ko.md`, `apps/desktop/src/daemon/withheld-findings.ts`, `apps/desktop/role-bundle/agents/orchestrator.md`, `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/changelog.md`, `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/frame/design.md`, `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/gaps.md`
```

### 5. The release note sends the person to one of the two lists an open pull request keeps, and says that every misspelling of `exposes` counts

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/changelog.md:71`, `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/changelog.md:78`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_withheld.test.ts` in `apps/desktop`, cases B and D (*Probes*, second and fourth rows)
```

Why it matters: line 78 says that Owlery does not rewrite "Decided without asking", and "Edit that list yourself". *Read before merging* is not rewritten either, and it stands at the top of the body. A `must` put off by an earlier build holds its grounds there (case D). A person who follows the line leaves the hole at the top of the pull request. `gaps.md` names both lists.

Line 71 says that `exposes` keeps a finding out "also where the orchestrator misspells it". `exopses` reads as no cost, and the finding stands with its words (case B). What counts is a spelling that keeps `expos`, as `docs/architecture.md:671` has it.

```text
changelog.md:78, for "It does not rewrite the list "Decided without asking" below them" and "Edit that list yourself":
It does not rewrite "Read before merging" above them or the list "Decided without asking" below them
Edit both yourself

changelog.md:71, for "also where the orchestrator misspells it or a later decision says another word":
also in another form, such as `Exposed`, and where a later decision says another word. A misspelling that breaks the word's root, `expos`, does not count
```

```aicd
verdict: fixed 2abc4b0b6
answer: The note names both lists an open pull request keeps, "Read before merging" and "Decided without asking", and says that the person edits both. It says that another form of `exposes` counts, such as `Exposed`, and that a misspelling that breaks the root `expos` does not.
```

## Confirmations

What matched, the change does what the issue asks, in these cases: a `should` put off by a weighing, by a settlement and by Owlery itself; a `must` put off by `defer`, whose cost the prompt now asks; a body opened, one rewritten by the watch, and the file the chain command's `body` writes; an end of the grounds that does not read; a decision that `decisions.md` does not hold; a finding whose block the reader refuses, and a second finding of one number, which are never read as fixed; grounds that open a part twice or out of order. Headings reach no withheld line, so Markdown or the grounds' separator in one changes nothing. Finding 1 is the case that does not hold.

What matched, no other text of Owlery's on GitHub carries the words: the drawing of the work's path counts problems and prints no title (`path-section.ts#stepText`, `path-words.ts`), the title and the subjects of the records' commits name no finding, the body lists no step that holds a finding, a cleared verdict's block has no line for words, the daemon's settle posts `posts` and no step's words, and `chain_check.py` prints a heading for a refusal alone, which a deferred finding is not.

What matched, what worked before still works: with no `exposes` the three texts are as they were, and the window's sheet is composed from the records as they stand. A cost under `defer` refuses no answer and changes no step.

What matched, the withheld line says enough to find the finding: it has the round by the heading above it, the number, the severity and the decision's id, and the window's sheet lists by the same round and number. A withheld part of the grounds has `round-<N>#<n>`.

What matched, the tests protect the change: the build's breaks cover each place the texts are composed at, and the three breaks of the settlement this round ran are each red. Finding 1's lines have no case.

The choices the build made by itself, each judged:

- The ledger as a third text holds: `docs/architecture.md` says it is written to be published.
- The cost under `defer` holds, and the issue needs it: a `must` nobody settles had no mark.
- A missing, misspelt or changed mark holds: it errs to withholding where a word was said, but for finding 3.
- The same hole under another number, and the rule on what is fixed, hold as rules. What the texts say of the second is finding 4.
- Grounds outside the finding's own part give way, which is right and stops one step short (finding 1).
- The second sentence, "This finding tells of one that is put off", holds: H6's words would be false there.

The one line of `case-candidates.mjs --new origin/release/next`, `unreached export apps/desktop/test/put-off-findings.ts:28 putOffTexts`: the function stands, since `commitPutOff` in the same file makes both texts with it. Nothing imports it, so the word `export` can go with the fix pass.

One subject: `apps/desktop/src/daemon/chain-command-stages.ts` still holds the stages of the chain command alone, and the phase wrapped one call there.

One subject: `apps/desktop/src/daemon/github.ts` still holds the pull request and its body, and the decision on what is withheld went to a module of its own.

One subject: `apps/desktop/test/settle.test.ts` still holds the cases of the settle's reading and its command, and the new one is on the list it prints.

Cases that drive another program:

- `apps/desktop/test/pull-request-send-head.test.ts` "gives gh a body that names a finding put off as `exposes`": the read of the opened body at line 190 stands on `gh pr create` having ended, shown reached by the awaited `on.send()` at line 189; each read of a rewritten body stands on `gh pr edit` having ended, shown reached by the awaited `followCleared` at line 186; the reads of git stand on no other program
- `apps/desktop/test/chain-command-route.test.ts` "gives no word in the file `body` writes": the read of the file at line 237 stands on the command having ended, shown reached by the awaited `on.said` on that line
- `apps/desktop/test/daemon-ledger-export.test.ts` "gives no word of a finding put off as `exposes`": the reads of the document stand on the daemon's answer, shown reached by the awaited `c.asked` at line 151
- `apps/desktop/test/settle.test.ts` "gives no word of a finding put off as `exposes`": each read stands on the command having ended, shown reached by the awaited `run` at lines 483 and 487; "leaves out of a decision's grounds what each finding put off costs": the same, at line 473
- none in `apps/desktop/test/withheld-findings.test.ts`, `apps/desktop/test/put-off-costs.test.ts`, `apps/desktop/test/should-weighing.test.ts`, `apps/desktop/test/chain-settlement.test.ts`, `apps/desktop/test/pull-request-sections.test.ts`, `apps/desktop/test/role-bundle-findings.test.ts`, `apps/desktop/test/role-bundle-texts.test.ts`: functions over texts; `apps/desktop/test/pull-request.test.ts`: an awaited read of records by git; `apps/desktop/test/put-off-findings.ts`: commits of records by git

## Nits

| What differs | Location |
|---|---|
| *Scope* 11, S30 and the row of `## Rule changes` name the body and the list of a release's decisions. The build and both editions of the policy have the ledger a person copies out too | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/frame/design.md` *Scope* |
| The row of R5 on `chain/put-off-costs.ts` reads `stands`, and the phase rewrote the sentence, since a body no longer holds a withheld finding's grounds | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/frame/design.md` *R5 what a body leaves out of a finding put off* |
| H6 gives one sentence for a withheld finding. The build writes a second for a finding joined to a withheld one, and one for grounds that give way whole | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/frame/design.md` *Data & interfaces* |
| The body's first part still tells of phase 3 and #2086. It is due to be rewritten for this branch before the pull request opens | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/pr.md:3` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the lint and the typecheck at this tree, an open row. The snippets of findings 1 to 3 ran and were not typechecked | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/gaps.md` *Not verified*, row 13 | the orchestrator, by the broad run |
| How often a real orchestrator says `exposes` of a hole and keeps the hole out of its grounds. The change stands without that run: the texts are right wherever the word is said, a missed word leaves a body as it was before, and the changelog tells the person to read what is shown as deferred | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/gaps.md` *Not verified*, row 14 | the orchestrator, before the preflight |

## Probes

The probe is one file, `apps/desktop/test/test_tmp_withheld.test.ts`, in a clone at the target. It commits a round and its `decisions.md` through Owlery's own writers, puts `round-2#1` off as `exposes`, and prints what `clearedBody`, `pullRequestBody` and `listMarkdown` give.

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_withheld.test.ts`, case A: two rulings that name the finding, one in `decided:` and `heavy:`, one as `Round-2#1` in its grounds | the finding's own line and its part of the weighing's grounds are withheld. The `decided:` line, the `heavy:` line, the first ruling's grounds and the second's stand whole in the body, and all but the `heavy:` line in the release's list |
| the same run, case B: what a block's cost reads as | `costs: convenience` above grounds with "exposes" gives `exposes`, below them `convenience`; `exopses` gives no cost; `not exposed, loses` gives `exposes`; a settlement's `costs: loses` above such grounds gives `loses` |
| the same run, case C: a later round with `confirms: round-2#1`, and the step of a finding that `exposes` something | the finding stays withheld; the step asks for an issue with the heading as its title and holds no warning |
| the same run, case D: `withSections` over a body whose *Read before merging* holds the grounds of an earlier build's settlement | the grounds stand there after the rewrite |
| the same run, case E: a fixed finding whose `recurs:` names the withheld one | the earlier one stays withheld, and the fixed one keeps its words |
| the probe and `withheld-findings.test.ts`, then `put-off-costs.test.ts` with `settle.test.ts`, then `chain-settlement.test.ts` with `judgment-left.test.ts`, in a second clone with the fixes of findings 1 to 3 | exit 0 each; case A prints none of the words, and case B gives `convenience` in both orders |
| `agentic mutate src/daemon/chain/settlement.ts`, 3 pairs: the cost of a `defer` not read from the answer, not read back from the grounds, and not asked in the prompt, over `test/chain-settlement.test.ts` | 3 red: "takes what a finding it defers costs" twice, and "gives the round, every round record" |
