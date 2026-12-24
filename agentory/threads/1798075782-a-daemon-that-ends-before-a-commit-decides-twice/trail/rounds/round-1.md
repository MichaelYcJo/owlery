# Review round 1: 1798075782-a-daemon-that-ends-before-a-commit-decides-twice

```aicd
target: 1a1e3c049 against origin/release/next
```

`<P>` below is a probe file of the round in a clone at the target, which `## Probes` describes. `<cut-run>` is `node scripts/test-in-electron.mjs test/<P>` in `apps/desktop`.

`apps/desktop/src/daemon/chain/step.ts:246` lost an "and" in the edit, so its first sentence does not read: "reads `undecided` no commit of the orchestrator's ruling". With a comma after `undecided` it reads as meant. That alone is no finding.

## Findings

### 1. A settlement a person rewrote by hand to or from `defer` is taken as the daemon's own where another finding is deferred too, and its `heavy:` line then names the wrong findings

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/judgment-left.ts:48-51`, `apps/desktop/src/daemon/judgment-left.ts:72-75`, `apps/desktop/test/judgment-left.test.ts`, `agentory/threads/1798075782-a-daemon-that-ends-before-a-commit-decides-twice/changelog.md:13`
evidence: executed `<cut-run>` with the case "a finding rewritten to defer beside another deferred one" and the case "a rewrite to or from defer beside another deferred finding"
```

Why it matters: `docs/architecture.md` says that a settlement that defers a finding holds one `heavy:` line naming each finding it defers, so *Read before merging* shows each. `wrote` compares only whether a `heavy:` line stands with whether any finding is deferred. In the probe, a cut settlement read `round-1#1 defer, round-1#2 reject`, and a person changed the second to `defer`. The next run asked nobody, closed finding 2 `deferred decision 1`, and committed a `heavy:` line that names finding 1 alone. The pull request would show one deferred finding of two. The other direction is taken as well: with findings 1 and 3 deferred, `round-1#1 defer` rewritten to `reject` is found, and the line still says that finding 1 stands open.

Two sentences state the opposite. The docstring of `closingLeft` says that a sentence rewritten to or from `defer` "is not taken". `changelog.md:13` says "Where you change it to or from `defer` and leave the `heavy:` line as it was, [...] Owlery asks again". `pr.md` says that a rewritten decision "is asked again only where its text can no longer be Owlery's own", which this one is not. The cases of `judgment-left.test.ts` hold one deferred finding only, so none reaches this.

The fix compares the line with the one the daemon writes for those values, cut and joined to one line as the record's writer does it. It keeps each thing the replaced comparison decided: no line where nothing is deferred, and a line where something is. The round ran it in the clone: the cases of `judgment-left.test.ts` and `chain-judgment-cut.test.ts` pass, both rewrites are no longer found, and the lines added to the case below are red without the fix. With it the changelog and `pr.md` hold as they stand. A later build that words the `heavy:` line otherwise asks again for a judgment an earlier build left.

```ts
// apps/desktop/src/daemon/judgment-left.ts
import { settlementHeavy, settlementsOf } from "./chain/settlement";

// in closingLeft: !wrote(block, round, settled) in place of !wrote(block, settled)

// in the docstring of closingLeft, in place of "the `heavy:` line stands where a finding is deferred and only there":
//   the `heavy:` line is the one the daemon writes for those values, none where no finding is deferred

/** Whether the lines beside the decision's sentence are ones the daemon writes with it: its maker, grounds for each finding, and the `heavy:` line that names each deferred one, or none where none is deferred. */
function wrote({ by, heavy }: Pick<DecisionBlock, "by" | "heavy">, round: number, settled: readonly Settled[]): boolean {
  const names = settlementHeavy(round, settled);
  return (by === ORCHESTRATOR.role || by === OWLERY_DECIDES) && settled.every(({ grounds }) => grounds !== "") && heavy === (names === null ? null : oneLine(cutText(names)));
}

// apps/desktop/test/judgment-left.test.ts, in the case on a rewritten sentence
const two = settles("", 2, [SETTLED[0]!, SETTLED[1]!, { finding: 3, settles: "defer", grounds: "Neither." }]);
const all: ClosingOwed = { ...OWED, admits: () => true };
expect(closingLeft(two, all)?.id).toBe(1);
expect(closingLeft(two.replace("round-2#2 reject", "round-2#2 defer"), all)).toBeNull();
expect(closingLeft(two.replace("round-2#1 defer", "round-2#1 reject"), all)).toBeNull();
```

```aicd
verdict: fixed a155d57d3
answer: the `heavy:` line is compared with the one the daemon writes for those values, and a rewrite to or from `defer` is asked again.
```

### 2. After a person takes the round's or the verdict's commit off the branch, the old judgment answers the new round's findings or the inspector's new question, and nobody is asked

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/judgment-left.ts:58-70`, `apps/desktop/src/daemon/chain/inspector-ruling.ts:28`, `agentory/threads/1798075782-a-daemon-that-ends-before-a-commit-decides-twice/changelog.md`
evidence: executed `<cut-run>` with the cases "settlement after a mixed reset that drops round 1's record" and "ruling after a mixed reset that drops the verdict"
```

Why it matters: a settlement and a weighing are matched by the round's number and the findings' numbers, and a ruling by the verdict's place in the inspection. These numbers start again once the commit that held the round's record or the verdict is off the branch. `git reset HEAD~1` does that and leaves `decisions.md` in the worktree.

- Settlement: the probe reset the commit of round 1's record after the cut. The second round 1 found three other defects under the numbers 1, 2 and 3. No session of the orchestrator started. Finding 2, a `must`, was closed `rejected` with the grounds written for the earlier finding 2, and the chain went on to an open pull request.
- Ruling: the probe reset the verdict's commit and removed `inspection.md`. The inspector's new run 1 asked "May the token stand in the log?". The daemon committed the old ruling, "The greeting may.", as its answer and ran the inspection again.

Before this change both were asked again, so this is new. It needs a person's act on the branch, which is why it is no `must`. A settlement that was already committed is matched the same way once a mixed reset takes it and its round off the head, because the search does not ask whether the head holds the block. `frame/plan.md` *Alternatives considered* gives as the reason for the match that "a judgment on other findings is another judgment", and for a match at the head it says of a failure "None is known".

The numbers alone cannot tell the two apart, so the fix needs something the judgment names that a new round or verdict does not share. The commit in the record's own `target:` line does not always do: a round run again at the same head names the same target. The headings do.

```text
Settlement and weighing: the decision has to carry something of the findings it
judged, such as a short hash over the numbers and headings of the findings
settled, and closingFound compares it with the findings of the round's record
at the head. `groundsOf` reads the last finding's grounds up to the line's end,
so the reader has to take the mark off before it splits the grounds, and
settlementGrounds has to leave room for it.

Ruling: H1's opening has to carry something of the question beside the run,
such as a short hash of the question's text, and holdsRuling takes the question
from the verdict it is asked for (`InspectionAt.question` in the run, the
newest verdict's in standingOf).

Cases: the two probes, in chain-judgment-cut.test.ts, each asserting one
session of the orchestrator and the new findings or the new question answered.

Where the orchestrator keeps the match by number, the limit has to be said in
the docstrings of closingLeft and holdsRuling, in the plan's row "None is
known", and in `changelog.md` *What this does not cover*:
- **A round or an inspection you take off the branch leaves its decision in
  `decisions.md`.** Where you reset such a commit and keep the file, Owlery
  takes the old decision for the new round's findings of the same numbers, or
  for the question of the new inspection's run of the same number. Take the
  decision out of the file too.
```

```aicd
verdict: fixed a155d57d3
answer: the grounds of a settlement, a weighing and a ruling open with the blob of the text they were made on, and a search takes only a decision on the text at the head; the filing step is matched by its `how:` line too.
```

### 3. The policy and two comments say that a cut settlement is looked for and committed, and one that leaves every finding to fix is neither

```aicd
severity: should
kind: unforeseen defect
location: `docs/architecture.md:547`, `docs/architecture.ko.md:547`, `apps/desktop/src/daemon/chain/step.ts:238`, `apps/desktop/src/daemon/chain/standing.ts:424`, `agentory/threads/1798075782-a-daemon-that-ends-before-a-commit-decides-twice/frame/design.md:60`, `agentory/threads/1798075782-a-daemon-that-ends-before-a-commit-decides-twice/frame/design.md:65`
evidence: executed `<cut-run>` with the case "a weighing that leaves every finding to fix, cut"; executed `git grep -n -i "kept from the head\|head does not stand\|commits what it finds" -- apps/desktop/src docs agentory/threads/1798075782-a-daemon-that-ends-before-a-commit-decides-twice`
```

Why it matters: the paragraph is a rule an agent changes the chain by. It says that the next run "looks for it in the worktree, and commits what it finds" for every settlement and weighing. `settlementStands` reads a judgment whose every value is `fix` as standing from the worktree, so the chain never comes to the search. In the probe the next run made no commit of the judgment. It went to the fix pass, and "chore: record the fix pass of round 1" was the first commit that held `decisions.md`. `frame/grounding.md` F4 says the same. Nothing is asked twice there, so the behaviour is right and the sentences are not.

The comments of `Standing.settlements` and in `standingOf` say that a settlement whose commit was cut "does not stand", with no exception. The comments on a weighing beside them carry the exception. The search printed the English places above and the weighing's two comments, and the Korean texts were read beside them. It is a sample, since it runs on the words. `pr.md` and `changelog.md` say "Where it finds the decision, it commits it", which holds, since it says nothing of a decision that is not looked for.

```text
docs/architecture.md, and the `to:` of frame/design.md, two sentences:

- the first: **Where a daemon ended after it wrote a settlement, a weighing or
  a ruling on an inspector's question and before it committed it, the chain's
  next run goes on from it in the worktree and does not ask again.**
- after "It writes the step where the record holds none, closes the findings
  to the decision it found, and commits, with what the person wrote on either
  block.": A settlement or a weighing that leaves every finding to fix closes
  none, so it stands as the worktree holds it: the fix pass comes next, and the
  commit of that pass's record carries the decision.

docs/architecture.ko.md, and the `to:` of frame/design.md, the same two:

- **데몬이 정리, 저울질, 검수자의 질문에 대한 판단을 쓰고 커밋하기 전에 끝났으면,
  체인의 다음 실행은 워크트리에 남은 그것에서 이어 가고 다시 묻지 않습니다.**
- 모든 지적을 고치기로 한 정리나 저울질은 닫을 지적이 없어 워크트리에 있는 그대로
  효력이 있습니다. 그래서 바로 수정 단계가 이어지고, 그 단계의 기록을 담는 커밋이
  결정도 함께 싣습니다.

apps/desktop/src/daemon/chain/step.ts, Standing.settlements, the end:
  so a settlement that rejects, defers or sends on a finding and whose commit a
  cut kept from the head does not stand, and is owed: the chain's run then
  looks for it in the record before it asks (`record-judgment.ts#closingFound`).

apps/desktop/src/daemon/chain/standing.ts, the comment above `settlements:`:
  // A settlement whose commit a cut kept from the head does not stand where it
  // rejects, defers or sends a finding to a follow-up issue: the head's record
  // of its round does not close that finding. It is then owed, and the chain's
  // run looks for its decision in the record before it asks
  // (`record-judgment.ts#closingFound`).
```

```aicd
verdict: fixed 211da5fea
answer: both editions, the frame's rule texts and the two comments say that a judgment that leaves every finding to fix stands from the worktree.
```

## Confirmations

What matched: whether the change does what the two issues ask. A cut settlement, weighing or ruling is committed once with one step, and a person's word on it stays. Read in `apps/desktop/src/daemon/record-judgment.ts` and `apps/desktop/src/daemon/daemon-chain-run.ts`, with the cases of `apps/desktop/test/chain-judgment-cut.test.ts` run in the clone.

What matched: whether a commit that fails keeps what was found and takes back what the run wrote. `recordJudgment` keeps the ids found and the ids written in two lists, and only the second reaches `withdrawn`. A person's word written between the search and the commit stays: a block keeps its id, `chainCommit` stages the file in its turn, and the search holds no text it writes back.

What matched: whether a later verdict, a merge of the base or a rewritten `inspection.md` moves the run's number. A verdict is only appended, and a merge adds none, so a later question has a higher number. No versions of the 183 inspections in the clone's history held fewer verdicts than the version before. A person who takes a verdict out is finding 2.

What matched: whether the tests hold the seams. The round broke the two seams no claim of the build holds, and a case failed at each (`## Probes`).

`node scripts/file-sizes-notice.mjs --grew origin/release/next` named no file, and `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line, so neither leaves a line to judge.

## Nits

| What differs | Location |
|---|---|
| "Where its background process ended between the two, as in a crash, the next run asked for the decision again" follows "Owlery writes each decision", and so reads as every kind. `frame/grounding.md` F4 lists kinds that were not asked again, such as the judgment of convergence and the fold. Wording that holds: "the next run made some of these decisions again", as `changelog.md` has it. | `agentory/threads/1798075782-a-daemon-that-ends-before-a-commit-decides-twice/pr.md:1` |
| The text closes both issues, and no record says how each item of their *Done when* is read and which run shows it, as `docs/roadmap.md` asks of the judgment that closes an issue. The runs stand in the cases: S1, S2 and S10 for one decision and one step, S3 for the person's word, and S6 for the ruling. | `agentory/threads/1798075782-a-daemon-that-ends-before-a-commit-decides-twice/frame/plan.md` *Judgments of the run* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The desktop suite whole, with the lint and the typecheck | `gaps.md` `## Not verified` | the broad run: the orchestrator, once the rounds end |
| The search on a `decisions.md` of a real work item: the clone's history holds none, so the round built the decisions from 188 real round records | `apps/desktop/src/daemon/judgment-left.ts` | nobody in this work item: the first release that runs its work through the daemon shows it |

## Probes

`<P>` is `test_tmp_match.test.ts` for the reading of texts and `test_tmp_rewrite.test.ts`, a copy of `chain-judgment-cut.test.ts` with cases added, for the chain. Both stay in the round's scratch directory, and the clone is gone.

| Command | Result |
|---|---|
| `<cut-run>`, reading: a settlement of findings 1 and 3 `defer` and 2 `reject`, rewritten at 2 to `defer`, then at 1 to `reject` | both found, the `heavy:` line unchanged |
| `<cut-run>`, reading: for each of 188 round records of the clone's history that hold findings, a settlement of them with their own prose as grounds, written and searched for | each found, and each whose grounds fit uncut read back equal |
| `<cut-run>`, reading: the count of verdicts over the versions of each of 183 `inspection.md` files | no file's count fell |
| `<cut-run>`, chain: "a finding rewritten to defer beside another deferred one" | no session of the orchestrator; findings 1 and 2 `deferred decision 1`; the `heavy:` line names finding 1 alone |
| `<cut-run>`, chain: "settlement after a mixed reset that drops round 1's record", the second round 1 with other headings | no session of the orchestrator; the new findings closed with the old grounds; the chain rested on an open pull request |
| `<cut-run>`, chain: "ruling after a mixed reset that drops the verdict", the new run 1 with another question | no session of the orchestrator; the old ruling committed; the verdicts read `undecided`, then `cleared` |
| `<cut-run>`, chain: "a weighing that leaves every finding to fix, cut" | no session of the orchestrator and no commit of the judgment; the commit of the fix pass's record carried the decision |
| break: the row of `cut-judgment-daemon.ts` taken out of `scripts/suite-reads.mjs`, then `node scripts/test-in-electron.mjs test/chain-judgment-cut.test.ts test/tests-reading.test.ts` | red: the S10 case |
| break: `defers` handed to `runRuling` as `false` in `apps/desktop/src/daemon/daemon-chain-run.ts`, then `node scripts/test-in-electron.mjs test/chain-inspection.test.ts` | red: the case on the third question carried to the person |
| the fix of finding 1 applied in the clone, then `node scripts/test-in-electron.mjs test/judgment-left.test.ts test/chain-judgment-cut.test.ts` with the reading probe | passed, and neither rewrite was found |
