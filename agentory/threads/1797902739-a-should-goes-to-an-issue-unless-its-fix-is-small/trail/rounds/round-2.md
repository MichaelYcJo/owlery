# Review round 2: 1797902739-a-should-goes-to-an-issue-unless-its-fix-is-small

```aicd
target: 9d4b998d9, fixes 02abcccd3..9d4b998d9
```

## Findings

### 1. The inspector is told to withhold where a finding weighed `fix` was then sent to a follow-up issue

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/role-bundle/agents/inspector.md:116`, `apps/desktop/test/role-bundle-review.test.ts`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_round2.test.ts`, a probe in a copy of the tree; read `apps/desktop/role-bundle/agents/inspector.md:109`, `apps/desktop/role-bundle/agents/inspector.md:285`, `apps/desktop/role-bundle/agents/orchestrator.md:484`
```

Why it matters: the two works meet here without a conflict. Step 3 of the inspector's definition, as #1793 wrote it, reads each decision that stands `decided` against the diff, and makes "a decision of `decisions.md` the tree does not do" a `withheld` reason of ground (a). This work adds a decision that the chain can overtake. After a weighing gives a finding `fix`, a `no` on convergence lets the settlement send the same finding to a follow-up issue (`orchestrator.md:484-486`). No fix is then made, and the weighing's decision goes on standing `decided`.

The probe ran that course through a daemon. At the end the record held, both `decided`, "Round 2's open `should` findings are weighed: round-2#2 fix." and "Round 2's open findings are settled: round-2#1 fix and round-2#2 follow-up." An inspector that follows step 3 to the letter finds the first one not done and withholds. That costs an inspection, and nothing in the tree is there to fix. The rule at `inspector.md:285-296` speaks of the finding sent on, as a ground for `undecided`, and not of the earlier decision. An inspector may see that the later decision overtakes it, but the text does not say so. No run of a real inspector was taken on this.

A finding given `fix` that the fix pass then closes `rejected` has the same shape, from a weighing and from a settlement. The sentence below covers it too.

In `apps/desktop/role-bundle/agents/inspector.md`, step 3, the sentence goes between the two that stand there:

```text
   (a), naming the item and the coordinate you read it at. A decision that
   weighs or settles the findings of a round is read by the close of each
   finding it names: one that gives a finding `fix` is no reason for that
   finding where a later decision settles it, or where its close reads
   `rejected`. An item that the
   person's answer took out of the work is none, and its row names the answer:
```

In `apps/desktop/test/role-bundle-review.test.ts`, the case on what the inspector reads against the issue takes this line, before the line that opens "An item that the person's answer took out of the work is none":

```ts
      "A decision that weighs or settles the findings of a round is read by the close of each finding it names: one that gives a finding `fix` is no reason for that finding where a later decision settles it, or where its close reads `rejected`.",
```

```aicd
verdict: fixed 14872fcc9
answer: the sentence stands in step 3 as the finding gives it, and the case on what the inspector reads against the issue holds it: with the sentence taken out, that case failed on it. `changelog.md` says the same of a finding answered `fix`. A finding given `fix` that the pass closes `deferred <home>` with no later decision is not named in the sentence, so step 3 reads its decision as before.
location: `apps/desktop/role-bundle/agents/inspector.md:117`, `apps/desktop/test/role-bundle-review.test.ts:314`, `agentory/threads/1797902739-a-should-goes-to-an-issue-unless-its-fix-is-small/changelog.md:5`
```

## Confirmations

```aicd
confirms: round-1#1
```
What holds: the case stands at `apps/desktop/test/chain-judgments.test.ts:702`, before the case on the refused answer. On the merged tree it passes, and with `inspects: true` in the call of `weighingPrompt` it fails on the sentence of the route.

```aicd
confirms: round-1#2
```
What holds: the comments of `apps/desktop/src/shared/protocol-chain.ts` and `apps/desktop/src/daemon/record-closes.ts` name the weighing. The four further places the fix changed say what the code does: a `follow-up` finding closes to the decision that settled or weighed it, the weighing stands in `should-weighing.ts`, a ruling is stored apart from a `judgment`, and `judgment-records.test.ts` holds the weighing's record.

What matched: both nits of round 1 are corrected. `gaps.md` *Not done* names issue #1807, which is open and describes that window, and `trail/phases/phase-3.md` says which weighing is made again.

What matched: the first merge's resolution keeps both sides of the inspector's paragraph on the gate, #1793's "give no reason on a run that is missing or older" and this work's "Nor do you run a case again to learn whether it passes". Commit 49776d2ab changes the lines' margin and no word.

What matched: the second merge's resolution holds. Both imports stand in `apps/desktop/src/daemon/daemon-chain-run.ts`. The paragraph of `docs/architecture.md` that opens "The daemon runs a work item's review rounds", and its Korean twin, differ from the base's in two sentences alone, which are the two edits the branch had made before the merge.

What matched: those two sentences, which no round had been pointed at, say what the code does in both editions. The fix pass takes what the weighing leaves open, and convergence is asked only where a finding other than a `should` is still open (`apps/desktop/src/daemon/chain/step.ts`, `gateBefore`). The four items added to `## Rule changes` match: each `from` stands in the base's document and each `to` in the branch's, as for every other item of the section.

What matched: a resumed round reads what the weighing changed. In the probe, round 2 went on from round 1's session, and its prompt named `round-1.md` and `decisions.md`, listed both among the changed paths and carried their diff. The record at its target held the close `deferred decision 1`. The proofer's rule on a resumed round has it read that record as committed and each record the range changed.

What matched: the weighing touches nothing the resume decides on. The resume reads the newest entry of the earlier round, the entries that name that conversation, and entries of the kind `round` that were cut (`apps/desktop/src/daemon/session-resume.ts`, `resumeOf`). A weighing is stored as a `judgment` under a session of its own, and is no reframe. Two rounds resumed across weighings in the probe, and no orchestrator session did. A weighing takes time in which the provider's cache can lapse, and the round then starts on a new session.

What matched: #1793's ground on a step that stands `left` and this work's sentence on the filing step agree. The ground asks whether the step's `does:` or `how:` names something the audited commit contradicts, and the sentence says that the step holds no delegated merge.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` still holds the chain's run alone: the resume's decision came in as a call into `session-resume.ts`.

One subject: `apps/desktop/test/chain-judgments.test.ts` still holds the chain where its rounds and fix passes are judged, and the case added since round 1 is on the weighing's prompt there.

The other files the sizes command names are those of round 1, and the branch's own commits since then change none of them. The case candidates' command printed no line.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the whole suite with its built-app files, the lint and the typecheck pass on the merged tree | `gaps.md` *Not verified* | the broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_round2.test.ts`, a chain whose round 1 leaves a `must` and two `should`, and whose round 2 is weighed and then answered `no` | rounds 2 and 3 resumed round 1's conversation, no other stage resumed one, and the chain ended with its pull request open. The first tries failed on the probe's own import of `git`, and were run again |
| `node scripts/test-in-electron.mjs` over `chain-judgments`, `chain-resume`, `session-resume`, `role-bundle-review`, `role-bundle-texts`, `role-bundle-opens`, `chain`, `should-weighing`, `chain-prompts`, `chain-standing`, `chain-settlement`, `judgment-records`, `chain-pull-request`, `pull-request-watch` and `filing-step` | exit 0, 359 cases passed on the merged tree |
| `node scripts/test-in-electron.mjs test/chain-judgments.test.ts -t "every fix owes a round"`, with `inspects: true` in the call of `weighingPrompt` | exit 1, failed on the sentence of the route |
| `node scripts/test-in-electron.mjs` over `role-bundle-review`, `role-bundle-opens` and `role-bundle-texts`, with finding 1's two texts in the copy | exit 0, 76 cases passed |
| `git show --remerge-diff` of 059ca58e7 and 9d4b998d9 | the resolutions the confirmations describe |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | the seven files round 1 names |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | exit 0 and no line |
