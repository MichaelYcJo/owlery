# Review round 2: 1798075782-a-daemon-that-ends-before-a-commit-decides-twice

```aicd
target: a0c899e87, fixes 1a1e3c049..a0c899e87
```

`<cut-run>` below is `node scripts/test-in-electron.mjs test/test_tmp_two.test.ts -t PROBE` in `apps/desktop` of a clone at the target. `## Probes` describes the file.

## Findings

### 1. After a rename of the branch, the next run writes a second filing step beside the one the cut left, and asks the person to file the same issue again

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/judgment-left.ts:84-88`, `apps/desktop/src/daemon/judgment-records.ts:124`, `apps/desktop/test/judgment-left.test.ts`, `agentory/threads/1798075782-a-daemon-that-ends-before-a-commit-decides-twice/frame/plan.md:9`
evidence: executed `<cut-run>`, the case "the branch renamed from the window between the cut and the next run"
regression: round-1#2
```

Why it matters: the unit is `stepLeft`, which fix pass 1 changed. *Scope* item 2 of the frame has the step written "where the record holds none for those findings". The fix added the `how:` line to the match, and that line names the branch, so the defect came with the fix.

In the probe, a weighing was cut and the person had marked its step taken. The person then renamed the work item with its branch from the window and started the chain. The decision was found by its blob. The step was not found, because its `how:` names `owlery/cleared-work` and the branch is now `owlery/second-name`. The head then held one decision and two steps with the same `does:` line, the first `taken` and the second `left`. That is what #1807 reports, and the person's word on the first step no longer counts. `pr.md` ("Where the filing step is missing, it writes the step"), `changelog.md:5` ("only where the record holds none for the same findings") and the comments at `apps/desktop/src/daemon/judgment-records.ts:107` and `apps/desktop/src/daemon/record-judgment.ts:107` say otherwise. The plan's row accepts this as its failure scenario. Before the fix pass the `does:` line alone matched, so the rename did no harm.

The `how:` line is needed only where the decision is not the one found. Where the decision is found by its blob, a step below it with the same `does:` line is its own, since the daemon writes the step after the decision and an id only grows. The fix keeps the match by both lines, and so the case of round 1's finding 2, and adds that one. The round ran it in the clone: the cases of `judgment-left.test.ts`, `judgment-records.test.ts` and `chain-judgment-cut.test.ts` pass, and the probe holds one step, `taken`. With it the four sentences above hold for a decision that was found.

A heading a person corrected and committed changes the blob, so the decision itself is asked again and takes a step of its own beside the first. That is a judgment on another text, as H1 states, and no finding.

```ts
// apps/desktop/src/daemon/judgment-left.ts, at the end of the docstring of stepLeft, in place of its last sentence:
//   The second names the branch too, so a step written before the branch was renamed is found only where `decision` is given, the id of the judgment's decision the record holds: a step below it with the first line is that decision's own.
export function stepLeft(text: string | null, step: { does: string; how: string }, decision: number | null = null): number | null {
  const [does, how] = [step.does, step.how].map((line) => oneLine(cutText(line.trim())));
  return (text === null ? [] : readDecisionRecord(text).steps).filter((each) => each.by === OWLERY_DECIDES && each.does === does && (each.how === how || (decision !== null && each.id > decision))).at(-1)?.id ?? null;
}

// apps/desktop/src/daemon/judgment-records.ts, closingRecord
const foundStep = followUp === null ? null : stepLeft(left?.text ?? null, followUp, foundDecision);

// apps/desktop/test/judgment-left.test.ts, in the case on another round's step
// Written before the branch was renamed, it is the step of the decision found above it, and of no decision below it.
const renamed = { ...step(2), how: step(2).how.replace("`branch`", "`renamed`") };
expect([stepLeft(text, renamed), stepLeft(text, renamed, 1), stepLeft(text, renamed, 3)]).toEqual([null, 2, null]);

// frame/plan.md:9, the match, and its failure scenario:
//   ... whose `does:` and `how:` are the ones Owlery would write for the same round, findings and headings, or, where the decision was found, whose `does:` is and which stands below that decision, taken or left
//   A build that words the step otherwise gets a second one, and so does a branch renamed in the window where the decision is asked again.
```

```aicd
verdict: fixed 1097a0481
answer: where the decision was found and no step matches both lines, the first step below it with the same `does:` line is its own.
```

### 2. The policy does not say that a decision of only fixes is told by its round's number alone, and says that one an earlier build left is asked again

```aicd
severity: should
kind: unforeseen defect
location: `docs/architecture.md:547`, `docs/architecture.ko.md:547`, `agentory/threads/1798075782-a-daemon-that-ends-before-a-commit-decides-twice/frame/design.md:60`, `agentory/threads/1798075782-a-daemon-that-ends-before-a-commit-decides-twice/frame/design.md:65`
evidence: executed `<cut-run>`, the case "a weighing of only fixes after a reset, the new round with another finding more"; read `apps/desktop/src/daemon/chain/settlement.ts` `settlementStands`; executed `git grep -n "no blob in its grounds\|blob 없이" -- docs agentory/threads/1798075782-a-daemon-that-ends-before-a-commit-decides-twice/frame`
regression: round-1#3
```

Why it matters: the unit is the paragraph fix pass 1 rewrote. The frame's row on a match the head holds keeps the limit that a judgment of only fixes is told by its round's number. The fix wrote that limit into the plan, `changelog.md` and `pr.md` and left it out of the policy, which an agent changes the chain by.

- The paragraph gives the reason for the blob, that "the number of a round or of a run starts again once a person takes its commit off the branch", and then says that a judgment of only fixes "stands as the worktree holds it". It does not say that such a one gets none of that protection. In the probe, a weighing `round-1#1 fix` was cut and round 1's commit reset. The new round 1 had findings 1 and 2, and the old weighing stood for it: nobody weighed either.
- "A judgment it does not find is asked as at a first start, one that an earlier build left with no blob in its grounds among them" is false for a judgment of only fixes. The chain does not look for it, and it stands with or without a blob. `changelog.md:13` and `pr.md` carry that exception.

The limit itself is as before this work, and keeping it is the frame's choice. The search printed the four places above, and it is a sample, since it runs on the words.

```text
docs/architecture.md, and the `to:` of frame/design.md:

- after "... and the commit of that pass's record carries the decision.":
  The chain does not compare its blob, so it is told by its round's number
  alone, and a person who takes such a round off the branch takes the decision
  out of `decisions.md` too.
- in place of "A judgment it does not find is asked as at a first start":
  A judgment it looks for and does not find is asked as at a first start

docs/architecture.ko.md, and the `to:` of frame/design.md:

- after "그 단계의 기록을 담는 커밋이 결정도 함께 싣습니다.":
  체인은 이런 결정의 blob을 견주지 않고 회차 번호만으로 알아봅니다. 그래서 그런
  회차를 브랜치에서 빼는 사람은 `decisions.md`에서 결정도 뺍니다.
- in place of "찾지 못한 판단은 처음 시작할 때처럼 묻고":
  찾아보았으나 찾지 못한 판단은 처음 시작할 때처럼 묻고
```

```aicd
verdict: fixed f190f2fe1
answer: both editions say that a judgment of only fixes is told by its round's number alone, and which judgment is asked again; the frame's rule texts follow.
```

## Confirmations

```aicd
confirms: round-1#1
```
What holds: `wrote` compares the `heavy:` line with the one `settlementHeavy` gives for those values. Round 1's reading probe, run again, finds neither rewrite, and a case in each of `judgment-left.test.ts` and `chain-judgment-cut.test.ts` holds it.

```aicd
confirms: round-1#2
```
What holds: a settlement, a weighing and a ruling are taken only where the grounds name the blob the head holds. Round 1's two resets stand as cases in `chain-judgment-cut.test.ts`, each with the new findings or the new question asked. What the added `how:` match broke is finding 1.

```aicd
confirms: round-1#3
```
What holds: both editions, both `to:` texts and the two comments say that a judgment of only fixes stands from the worktree, and a case holds the behaviour. What the new words leave out is finding 2.

What matched: whether the text at the head can change between the ask and the next run with no person's act. The judgment's own commit, a fix pass and a new verdict are what write the round's record or `inspection.md`, and none runs while the judgment is owed. A person's word commits `decisions.md` alone, a merge of the base brings no file of this work item, and an edit not committed does not change the head.

What matched: whether two different judgments can name one text. A round and a run that come back with the same bytes ask the same thing, a weighing and a settlement of one record have different sentences, and a value the settlement no longer offers is refused.

What matched: whether each reader of the grounds takes the opening. `groundsOf` takes it off for its own round alone, and `settlementGrounds` keeps its room where the line is cut, so each finding keeps its name. No other code reads a settlement's or a ruling's grounds apart. A person's own text that looks like the opening counts only at the start of the line, with the blob the head holds, in a decision by `orchestrator` or `owlery`.

What matched: whether the tests hold the seams of the fix. Each of the four places that read the blob was broken, and a case failed at each (`## Probes`).

One subject: `apps/desktop/test/chain-judgments.test.ts` holds a chain whose rounds and fix passes are judged, and the lines it gained only name the new opening in assertions that stood there.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line.

## Nits

| What differs | Location |
|---|---|
| H1 opens with the ruling's old words, "`On the inspector's question of run <N>: `", and only later says that the blob stands there too. The build writes `On the inspector's question of run <N>, inspection.md at blob <id>: `, and `On round <N>'s record at blob <id>: ` for the other two. | `agentory/threads/1798075782-a-daemon-that-ends-before-a-commit-decides-twice/frame/design.md:51` |
| "A settlement or a weighing without the opening, which an earlier build left, is asked again" is not so where it leaves every finding to fix. | `agentory/threads/1798075782-a-daemon-that-ends-before-a-commit-decides-twice/frame/design.md:51` |
| The row on the match of a settlement still says "with a `heavy:` line where a finding is deferred and only there", and names no blob. The build asks for the exact line and the blob. | `agentory/threads/1798075782-a-daemon-that-ends-before-a-commit-decides-twice/frame/plan.md:8` |
| "The grounds of a settlement open the same way" and "except a settlement that leaves every finding to fix" leave out the weighing, which is the second of the three kinds the text lists. Wording that holds: "The grounds of a decision on a round's findings open the same way", and "except one that leaves every finding to fix". | `agentory/threads/1798075782-a-daemon-that-ends-before-a-commit-decides-twice/pr.md:5` |
| "wrote and did not commit" leaves out a decision of an earlier version that another commit, such as a person's word, carried to the branch. It is made again too, against "Nothing is asked again where another commit took the decision along". Wording that holds: "wrote and did not commit in the commit Owlery makes for it". | `agentory/threads/1798075782-a-daemon-that-ends-before-a-commit-decides-twice/changelog.md:13` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The desktop suite whole, with the lint and the typecheck | `gaps.md` `## Not verified` | the broad run: the orchestrator, once the rounds end |

## Probes

`test_tmp_two.test.ts` is a copy of `chain-judgment-cut.test.ts` with two cases added, and `test_tmp_match.test.ts` is round 1's reading probe with the blob and the filing step added. Both stay in the round's scratch directory, and the clone is gone.

| Command | Result |
|---|---|
| `<cut-run>`: "the branch renamed from the window between the cut and the next run" | no session of the orchestrator; one decision; step 2 `taken` and step 3 `left`, with one `does:` line and two branches in `how:` |
| `<cut-run>`: "a weighing of only fixes after a reset, the new round with another finding more" | no session of the orchestrator; the old weighing of finding 1 stood for a round with findings 1 and 2 |
| `node scripts/test-in-electron.mjs test/test_tmp_match.test.ts` | neither rewrite of round 1's finding 1 found; for each of 191 real round records, a settlement with the opening read back whole and its filing step found |
| break: a constant for the blob in `record-judgment.ts` `recordSettlement`, then in `closingFound`, each with `node scripts/test-in-electron.mjs test/chain-judgment-cut.test.ts --bail=1` | red each time: the case of S1 and S2 |
| break: a constant for the blob in `daemon-chain-run.ts` `runInspection`, with the same command | red: the case of S7 |
| break: a constant for the blob in `chain/standing.ts`, with `node scripts/test-in-electron.mjs test/chain-standing.test.ts --bail=1` | red: the case of S7 there |
| the fix of finding 1 in the clone, then `node scripts/test-in-electron.mjs test/judgment-left.test.ts test/judgment-records.test.ts test/chain-judgment-cut.test.ts`, and the rename probe | passed; the probe held one step, `taken` |
