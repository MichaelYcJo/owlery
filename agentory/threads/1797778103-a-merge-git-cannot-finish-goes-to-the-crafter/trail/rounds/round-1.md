# Review round 1: 1797778103-a-merge-git-cannot-finish-goes-to-the-crafter

```aicd
target: 1d1a41432 against origin/release/next
```

The round read `origin/release/next...1d1a41432`, the base at `981dbb11e`. It read issue #920 and its comment first, with `routing.md`, then the diff and the code it calls. It read the merge `1d1a41432` twice: as part of the branch's diff, and by its own resolution, which `git show --remerge-diff 1d1a41432` prints (`skills/code-review/merge-round.md`). It reached each answer of stage 1 before it opened the frame and the records. This is the work item's first round, so it carries no fact from an earlier round. Every verdict below was reached at the target.

The breaks the round ran itself ran in a clone of its own at the target, with the worktree's dependency folders copied in. The orchestrator's run of H3 builds the app from the worktree beside this round, so no file of the worktree was edited.

## Findings

### 1. On a route that hands the conflict to the crafter, the pull request still says the merge is left "by hand"

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-bring-up.ts:142`, `apps/desktop/src/daemon/daemon-bring-up.ts:134`, `apps/desktop/src/daemon/daemon-merge-leaves.ts:69-70`
evidence: read `apps/desktop/src/daemon/daemon-bring-up.ts:126-142`, `apps/desktop/src/daemon/daemon-merge-leaves.ts:53-71`, `apps/desktop/src/daemon/merge-leaves.ts:80`, `docs/architecture.md:546`, merged in from the base at `981dbb11e` (#1705); executed `git grep -n -e "merges\? \(of the base \)\?by hand" -e "leave.* by hand" -e "a merge by hand" 1d1a41432 -- apps/desktop/src apps/desktop/test docs/architecture.md` and `git grep -n -F "손으로 하는 머지" 1d1a41432 -- docs`
```

Why it matters: the merge brought in the listing's sentence of #684 (`daemon-merge-leaves.ts#listingSays`). The resolution in `onTip` appends that sentence to the pull request's `held` sentence in every case that read the base's commit, and the hand-over is one of those cases (`daemon-bring-up.ts:142`). After a pass that made no merge, the same thing happens at `daemon-bring-up.ts:134`. The sentence reads "The order of merges into `<base>` that leaves the fewest merges of the base by hand is …, which leaves 1 merge by hand: `<title>` at `<path>`." `merge-leaves.ts:80` counts as "by hand" every candidate whose head git cannot merge the base into. Under this work, on a route that takes review rounds, the daemon hands that merge to the crafter. So the window tells the person the merge is theirs at the moment Owlery starts a crafter on it. A person who acts on the sentence resolves the merge by hand while the crafter's pass resolves the same merge in the worktree.

The merged tree contradicts this work item's unit, so the finding stands at the resolution in `daemon-bring-up.ts` (`skills/code-review/merge-round.md`). The repair is in the merged-in sentence: the count it gives is still right, since each such merge costs a pass, a round, a gate and an inspection, and only its words "by hand" are wrong. The words "git cannot make alone", which the head of #684's rule in `docs/architecture.md` already uses, hold on both routes.

The search above printed these statements of the fact. The fix owes each of them, and the search is a sample of spellings (contract rules 12 and 19):
- the sentence a person reads, `apps/desktop/src/daemon/daemon-merge-leaves.ts:69-70`, and its docstring at `:56-59`;
- the comments `apps/desktop/src/daemon/daemon-bring-up.ts:20` and `apps/desktop/src/daemon/merge-leaves.ts:5`, `:28`, `:35`, `:80`;
- the cases that pin the sentence or name it in a title, `apps/desktop/test/daemon-merge-leaves.test.ts:7`, `:42`, `:51`, `:209`, `:216`, `:255`, and `apps/desktop/test/merge-leaves.test.ts:4`, `:72`, `:78`, `:123`;
- the rule's body in `docs/architecture.md:546` ("leaves each of them a merge by hand", "how many of them it leaves a merge by hand") and its Korean edition, `docs/architecture.ko.md:546` ("손으로 하는 머지"). This work item's frame names no operation on that rule, so the orchestrator adds one to `## Rule changes` of `frame/design.md` by a correction row before the fix pass edits the two documents.

The snippet covers the sentence. The fix pass owes the other places in the list.

```ts
// apps/desktop/src/daemon/daemon-merge-leaves.ts, in listingSays
const made = listing.madeOrderLeaves > listing.leaves ? ` Merged in the order they were made, they would leave ${count(listing.madeOrderLeaves)} git cannot make alone.` : "";
return `The order of merges into ${base} that leaves the fewest merges of the base git cannot make alone is ${listing.order.map(({ title }) => title).join(", ")}, which leaves ${count(listing.leaves)} git cannot make alone: ${byHand}.${made}`;
```

```aicd
verdict: fixed a9a8738a0
answer: The listing's sentence (`daemon-merge-leaves.ts#listingSays`) now reads "The order of merges into <base> that leaves the fewest merges of the base git cannot make alone is …, which leaves 1 merge git cannot make alone: …", with "Merged in the order they were made, they would leave 2 merges git cannot make alone." after it, and its docstring says that it names no owner of such a merge, since the bring-up hands it to the crafter on a route with review rounds and leaves it to the person otherwise. The same commit rewrote every place the finding's list names: the comments `daemon-bring-up.ts:20` and `merge-leaves.ts:5`, `:28`, `:35`, `:80`, the cases and titles `daemon-merge-leaves.test.ts:7`, `:42`, `:51`, `:209`, `:216`, `:255` and `merge-leaves.test.ts:4`, `:72`, `:78`, `:123`, the two phrases of `docs/architecture.md:546`, which now say "such a merge" after the rule's head that names a merge git cannot make alone, and the two "손으로 하는 머지" of `docs/architecture.ko.md:546`, which now say "그런 머지"; `b3ea7ae4d`, `327b851af` and `f9aa2528e` reflow those comments only. The frame names no operation on that rule, which the orchestrator's correction row adds. The finding's two searches, run again at `f9aa2528e`, print no statement of the listing: the first prints `inspection-state.test.ts:172` (records written by hand) and `docs/architecture.md:160` and `:531` (a person's own act), none of which is the listing's fact, and the second prints nothing. The type `ByHand` and the field `byHand` of `merge-leaves.ts` keep their names, since a new name is a unit no frame holds and no person reads them; their docstrings say what they hold. The records of #684's own work item (`changelog.md` and its frame) say "by hand" of #684 as it merged and are not this work item's to edit; this work item's `changelog.md` gains the bullet of the change. Red: `agentic red src/daemon/daemon-merge-leaves.ts --from f9d2058ef` over `test/daemon-merge-leaves.test.ts` failed the four cases that pin the sentence, each on it, and passed at HEAD.
location: `apps/desktop/src/daemon/merge-leaves.ts`, `apps/desktop/test/daemon-merge-leaves.test.ts`, `apps/desktop/test/merge-leaves.test.ts`, `docs/architecture.md:546`, `docs/architecture.ko.md:546`, `agentory/threads/1797778103-a-merge-git-cannot-finish-goes-to-the-crafter/changelog.md`
```

### 2. The chain run's own read of whether it hands the merge over is held by no case

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/src/daemon/daemon-chain-run.ts:392`, `apps/desktop/test/daemon-merge-pass.test.ts`
evidence: read `apps/desktop/src/daemon/daemon-chain-run.ts:391-394`, `apps/desktop/src/daemon/daemon-bring-up.ts:121`, `apps/desktop/src/daemon/daemon-wiring-pull-request.ts:25-28`, `apps/desktop/src/daemon/chain-turn.ts:248`, `apps/desktop/src/daemon/chain/failed-gate.ts:37-39`, `trail/phases/phase-2.md` (the mutant `const hands = act.hands;` survived `test/daemon-merge-pass.test.ts`)
```

Why it matters: H2 says the chain hands a merge over only where "the route at the head takes review rounds" and the skeleton holds a fix pass, and A6 says nothing is merged on a route that hands no merge over. Two reads make that decision. The bring-up reads it at the pull request's head, and the chain's run reads it again at the worktree's head before it leaves the merge under way (`daemon-chain-run.ts:392`). The second read is the one that decides what `mergeBase` does. Where a commit between the watch's read and the chain's turn takes the review rounds off the route, or gives the workflow a skeleton with no fix pass, only that read keeps the chain from running a fix pass and owing a verifying round on a route with no rounds. The build's own mutation run shows that deleting the read fails no case (`trail/phases/phase-2.md`). The build named the gap. A case is still owed, by the *Regression test* row of `skills/code-review/SKILL.md` *Probes and regression tests*.

The case needs a setup no helper of the tree gives yet, so it is described in sentences. In `apps/desktop/test/daemon-merge-pass.test.ts`, start from `conflicting(...)` as the case of A7 does. Before `w.start()`, commit in the worktree a change of `routing.md` whose `Review` row no longer takes rounds, under the subject of the person's change of the route (`chain/record-names.ts#ROUTE_CHANGE_SUBJECT`). Leave the stand-in for `gh` answering for the old head `w.at`. The bring-up then reads at `w.at`, hands the merge over and starts the chain, and the chain reads at the new head. Assert that the chain stops with `conflictSays(STORED_BASE, ["feature.txt"])`, that no merge stands under way, that the crafter was handed no prompt `merge-pass-world.ts#mergesPrompt` matches, and that nothing was pushed. The case rests on one precondition: the step the chain reads at the new head is still `cleared`. Where it is not, the fix pass says so in its answer, and the orchestrator judges whether the second read can be reached at all and should then go.

```aicd
verdict: rejected
answer: The finding's precondition fails, as the round said it might, and no case can reach the second read with a decision other than the first's. The fix pass wrote the case the finding describes and ran it once: the route's change committed after the head the stand-in for `gh` answers left the watch holding the pull request with "The pull request's head a2ccc82 is not the branch's head 5739aed, so Owlery does not merge it.", and lapsed the inspection ("routing.md changed after the cleared commit"), so no chain started and the wait for a stop timed out; with the stand-in answering the new head instead, the lapsed inspection owes no merge, so nothing reaches the bring-up either. What holds instead: `chain-turn.ts#stepAct` gives `hands: true` only at the step `cleared`, which `chain/step.ts#keeps` gives only where every path after the cleared commit is a closing record; the bring-up reads `routing.md` and the workflow at the pull request's head, which the watch merges only where it is the branch's head (`daemon-merge-pass.ts#handsMergeAt`); so both reads read the `routing.md` and the workflow files of the cleared commit, and the mutant `const hands = act.hands;` is equivalent for every input a commit gives. The one input no commit holds is the Owl Chain's workflow, which `workflow-choice.ts#workItemWorkflow` loads from the bundle's folder, and only an update of the app's bundle between the two reads could make them differ; no case of the suite swaps a bundle there. The line stays at `daemon-chain-run.ts:392` as phase 2 built it, and whether it should go is the orchestrator's to judge, as the finding gives it. The probe's case was removed before the fix commits, and no case was added.
```

### 3. The orchestrator's ruling on the questions a merge pass asks is held by no case

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-merge-pass.ts:121`, `apps/desktop/test/daemon-merge-pass.test.ts`
evidence: read `apps/desktop/src/daemon/daemon-merge-pass.ts:96-121`, `apps/desktop/src/daemon/merge-pass-stages.ts:259-271`, `apps/desktop/src/daemon/daemon-chain-run.ts:394`; executed `grep -n "asks:" apps/desktop/test/daemon-merge-pass.test.ts apps/desktop/test/merge-pass-stages.test.ts`, which prints no answer of a merge pass that asks
```

Why it matters: a merge pass's answer can ask the orchestrator a question beside its account, for example which side's behaviour a path keeps where the two records disagree. `recordMerge` reads the questions (`chain/answers.ts#asksOf`), and `runMergePass` hands them to `uses.ruling` under the pass's round. This is new behaviour of the diff. The call's round, its kind `fix-pass` and what the ruling records all reach the chain for the first time here. `trail/phases/phase-2.md` names the ruling among the units no case holds. Without the call, or with a wrong round, a crafter's question about a merge is dropped and the chain goes on to the round as if none was asked. The answer that asks is one form the merge pass's prompt invites, so the gap is the *Regression test* row's `should`.

The case belongs in `apps/desktop/test/daemon-merge-pass.test.ts`. Its crafter resolves the merge as `resolves(cwd)` does and hands back `ACCOUNT` followed by one block `asks:` with its `grounds:`. Assert that a stage `ruling` of round 1 runs after the stage `fix-pass` of round 1 and before the round of round 2, and that the record of decisions committed after it holds the ruling on that question. Where the suite's fake orchestrator needs an answer of its own for the ruling, the case gives one as the existing cases of a ruling after a fix pass do.

```aicd
verdict: fixed 1db449727
answer: The case "has the orchestrator rule on a question the merge pass's answer asks beside its account, under round 1 after the pass and before the verifying round, and commits the ruling (H2)" of `daemon-merge-pass.test.ts` has the crafter resolve the merge as `resolves(cwd)` does and hand back `ACCOUNT` with one `asks:` block, and the suite's own orchestrator (`chain-roles.ts#judges`) answers it, so the case gives no ruling of its own. It asserts the stages `fix-pass 1`, `ruling 1`, `round 2`, `gate 2`, `inspection 2`, `pull-request 2`, all finished, and that the record of decisions at the head holds the ruling `answered`, "The frame answers question 1.", by the orchestrator. Red: `agentic mutate src/daemon/daemon-merge-pass.ts` with two mutants, the call removed and the call under `round + 1`, each red on the case's line of stages (`ruling 1 finished` missing, then `ruling 2 finished` in its place); none survived.
```

### 4. The take-back of a handed merge at the next start stands in `take-base.ts`, where the frame placed it in the hand-over's own module

```aicd
severity: should
kind: decision changed
location: `apps/desktop/src/daemon/take-base.ts:123-162`, `apps/desktop/src/daemon/daemon-chain-start.ts:41`, `apps/desktop/src/daemon/daemon-merge-pass.ts`
evidence: read `frame/design.md` *Scope* item 4, `frame/plan.md` *Alternatives considered* rows 15 and 16, `apps/desktop/src/daemon/take-base.ts:1-20`, `apps/desktop/src/daemon/take-base.ts:75-77`, `apps/desktop/src/daemon/take-base.ts:123-162`, `apps/desktop/src/daemon/daemon-chain-start.ts:256-298`
```

Why it matters: *Scope* item 4 places the hand-over in `daemon-merge-pass.ts`, a module of its own, and lists A8, the take-back of a merge a daemon's end left under way, among what that module does. It gives `take-base.ts` one unit: "the merge that leaves a conflict under way". Row 15, the `chosen` row, names that unit alone for `take-base.ts`. The diff also put `handedUnderWay`, the reading of git's merge message that tells Owlery's handed merge from a person's, and `takeBackHanded`, the take-back, into `take-base.ts`. That logic is A8's, and by `agents/proofer.md` *A round reads where the diff put each subject the frame placed* it stays a finding whatever behaviour it changes. The call from `daemon-chain-start.ts` is wiring, and it stays there.

Row 16 warns against two files that must keep one message. The move below keeps one source of the message: `take-base.ts` keeps writing it and exports the form of its first paragraph, and the hand-over's module reads it through that export. Where the orchestrator judges the reading of the message to belong with the merge that writes it, a correction row of `frame/plan.md` *Judgments of the run* that adds it to row 15 closes this finding in place of the move.

```ts
// apps/desktop/src/daemon/take-base.ts: export the message's first paragraph, and remove handedUnderWay, takeBackHanded
// and the imports only they used (readFileSync, resolve), with the header's words "and the take-back of a merge so
// left that a daemon's end cut (`takeBackHanded`)".
export function takenSubject(base: string, branch: string): string {
  return `Merge branch '${base}' into ${branch}`;
}

// apps/desktop/src/daemon/daemon-merge-pass.ts: the two functions move here with their bodies and docstrings
// unchanged, and the header names A8's take-back among what the module does.
import { readFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { takenSubject, type TakenBase } from "./take-base";
// export async function handedUnderWay(worktree, branch, base, trailers) { ...as at take-base.ts:132-148... }
// export async function takeBackHanded(worktree, branch, base, trailers) { ...as at take-base.ts:157-162... }

// apps/desktop/src/daemon/daemon-chain-start.ts:41
import type { TakenBase } from "./take-base";
import { takeBackHanded } from "./daemon-merge-pass";
```

The case of `apps/desktop/test/take-base.test.ts` that opens "leaves a merge that stops in conflict under way where it is asked to" imports the two functions from `../src/daemon/daemon-merge-pass` after the move. The docstrings of `daemon-chain-start.ts:256-263` and of `isClosed` at `daemon-merge-pass.ts:62-63` cite `take-base.ts#takeBackHanded`, and they cite the new place. No module cycle is made: `daemon-merge-pass.ts` already imports `take-base.ts` for its type, and `take-base.ts` imports no module of the hand-over.

```aicd
verdict: rejected
answer: The orchestrator decided the finding in the correction row of `frame/plan.md` *Judgments of the run* committed at `f9d2058ef`, which corrects `frame/design.md` *Scope* item 4 and row 15 of *Alternatives considered*: `take-base.ts` holds `handedUnderWay` and `takeBackHanded` beside the merge that leaves a conflict under way, since both read the merge message that file writes, and `daemon-merge-pass.ts` calls them. The diff places them as the corrected frame does, so nothing moves and no code changed.
```

## Confirmations

What matched: the change does what the issue asks for the merge #683 makes, a cleared work item's merge held on the base's tip. A conflict starts the work item's crafter with both sides' records named, and a verifying round reads the merge with the text `git show --remerge-diff` prints for it. Read at `apps/desktop/src/daemon/daemon-bring-up.ts:121-142`, `apps/desktop/src/daemon/daemon-chain-run.ts:391-396`, `apps/desktop/src/daemon/merge-pass-stages.ts:88-147` (the prompt, with `merge-sides.ts#mergeSides`), `apps/desktop/src/daemon/build-stages.ts:382` and `apps/desktop/test/daemon-merge-pass.test.ts:86-128`, which asserts the prompt, the parents of the merge commit, the record and the round's prompt. The issue's words "a merge of the base" also cover the merge before a build, which still takes a conflict back. That narrowing is `frame/questions.md` Q1 at its default, a judgment row of `frame/plan.md` *Judgments of the run* records it, and #1691 holds the rest. This round does not count it as a gap of the change.

What matched: the merge never rewrites a pushed commit. The crafter concludes the merge with `git commit --no-edit`, `afterMergePass` stops and changes nothing where the head no longer holds the head before the merge (`merge-pass-stages.ts:216`), and nothing is pushed before the pull request stage. Read at `apps/desktop/src/daemon/merge-pass-stages.ts:209-242` and `apps/desktop/test/daemon-merge-pass.test.ts:102`, which asserts that the remote holds no ref for the branch while the pass runs.

What matched: what worked before still works on the routes that hand no merge over. On a route with no review round a conflict still merges nothing, starts no chain and carries the conflict's sentence (`apps/desktop/test/daemon-bring-up.test.ts`, the case that opens "fetches the base, names the base and each path in conflict"). A merge git can make is unchanged (`base-bring-up.ts:157-164`). The merge before a build keeps its take-back, since `chain-turn.ts:258` gives it `hands: false`. The resolution of `1d1a41432` keeps both sides' behaviour in `onTip`: #684's listing follows the pull request's sentence in each case that read the base's commit, and #920's conflict sentence after a pass that made no merge (`daemon-bring-up.ts:134`). The round broke that join in its clone, and `test/daemon-merge-leaves.test.ts` failed on it (`## Probes`). The listing's wording is finding 1.

What matched: the tests protect the change at the seams the diff touches, with two exceptions, findings 2 and 3. The round listed the seams from the diff: the wiring of the bring-up's ask, the bring-up's start on a conflict, the act's `hands`, the chain run's call of `mergeBase` and of the pass, the start's take-back, the round prompt's line of merge records, and the merge's resolution in `onTip`. Phase 2's record holds a break of each seam but the resolution, read as claims, and the round ran the break of the resolution itself.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` still holds the order of a chain's run; the diff adds the call of the pass and the read that chooses `leaves`, and the pass itself stands in `daemon-merge-pass.ts`.

One subject: `apps/desktop/src/daemon/record-blocks.ts` still holds the grammar of the records' `aicd` blocks; the diff adds the kinds of the merge record and of the pass's answer, beside the kind of each other record.

The lines of `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next`, run at the target:

- `gated apps/desktop/test/role-session-merge.test.ts:51` stands. The group is H3's run with real sessions, which `pnpm run role:run:merge` starts by setting `OWLERY_ROLE_RUN=merge`. It costs the person's usage, so the suite runs it under no other value, as the other files of `role:run` do.
- `paired gate-failure-record.test.ts:72` and `merge-record.test.ts:75` stand as two cases. They call different units, `failureFile` and `failureNumber` against `mergeFile`, `mergeNumber` and `mergePassSubject`, so a break of one unit fails one case alone.
- `unreached export merge-pass-world.ts:26 TITLES` holds no dead case. The world reads the constant in its own file, at `merge-pass-world.ts:46` and `:101`, and only its `export` has no importer.

Two guards of the diff that fail closed hold no case, and the round opens no finding on them: the `.catch(() => false)` of the bring-up's ask at `apps/desktop/src/daemon/daemon-bring-up.ts:121`, and the condition `merged.ended === null` of `mergeBase`'s `"leaves"` at `apps/desktop/src/daemon/take-base.ts:117`. Each sends the merge to the take-back of a merge not handed over, as `trail/phases/phase-2.md` names. Commit `a4d506875` also took the space after the colon off the script `role:run:proposal` in `apps/desktop/package.json:35`, which changes no behaviour.

## Nits

| What differs | Location |
|---|---|
| The row of #684 names #920 to merge first, and #684 merged into the base first, at `981dbb11e`; the merge of the base kept both texts as the row's grounds ask, and finding 1 is what the meeting left | `frame/plan.md` *Overlap with the release* |
| A6 says the pull request carries "the sentence it carries at the commit of `## Grounding`"; since the merge of the base that sentence is followed by #684's listing where the listing says one | `frame/design.md` *User scenarios & acceptance* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| A11 and both of the issue's *Done when* items with real sessions: the run of H3, which runs beside this round and which this round did not start | `gaps.md` `## Not verified`, the row of H3 | the orchestrator |
| The whole suite, the typecheck and the documents' leg at the target. The phases label them unverified and name the broad run, and this round ran none of them | `gaps.md` `## Not verified`, the first row | the orchestrator's broad run |

## Probes

| Command | Result |
|---|---|
| `agentic mutate src/daemon/daemon-bring-up.ts --replace 'held: listed(test?.merges === false ? conflictSays(base, test.paths) : tipSays) });' 'held: test?.merges === false ? conflictSays(base, test.paths) : listed(tipSays) });' --timeout 0 --tests "node scripts/test-in-electron.mjs test/daemon-merge-leaves.test.ts --bail=1"`, in `apps/desktop` of a clone at `1d1a41432` | red: the case "adds it after the sentence the bring-up gives in each case that read the base's commit, a conflict whose merge the chain hands to the crafter among them (#920), …(A10)" failed; the file was restored and the clone's status was empty |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next`, at `<root>` | named `apps/desktop/src/daemon/daemon-chain-run.ts` at 938 lines (930 at the merge base) and `apps/desktop/src/daemon/record-blocks.ts` at 822 (771) |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next`, at `<root>` | printed the three lines judged under `## Confirmations` |
