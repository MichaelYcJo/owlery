# Review round 4: 1797778103-a-merge-git-cannot-finish-goes-to-the-crafter

```aicd
target: c9997d317, fixes 4bcdf4701..c9997d317
```

This is a verifying round. It read round 3's record first, then issue #920, issue #1738 and `routing.md`. It then read the range `4bcdf4701..c9997d317` and the code that range speaks of, and reached each answer of stage 1 before it opened the frame and the other records. The range holds three commits and no merge of the base. `e267a98a0` records round 3. `159061216` rewrites the sentence on a usage limit in `docs/architecture.md:543`, in `docs/architecture.ko.md:543` and in the two `to`s of `frame/design.md` *Rule changes*, rewrites one line of the docstring of `daemon-chain-run.ts#ChainRunSubject.runChain`, and adds a correction row to `frame/plan.md`. `c9997d317` adds the row of the pull request's prefix. The range changes no line of code that runs.

From earlier rounds the round carried coordinates only: where the pass's units stand (`daemon-merge-pass.ts#runMergePass`, `daemon-bring-up.ts#BringUpSubject.onTip`, `daemon-chain-start.ts#ChainStartSubject.startResting`, `daemon-chain-stage.ts#ChainStageSubject.runStage`), and round 1's judgments of the two review commands. It re-derived every verdict below by reading the code at the target.

Round 3's finding 1 stands closed `deferred #1738`. Issue #1738 is open, in `backlog: later`, and holds the hand-over again after a usage rest, the pull request's sentence during the rest, its case and the rewrite of the rule then. This round does not write that finding up again. Finding 1 below is about the docstrings that `159061216` rewrote or left, and not about that behaviour.

No probe edited a file. No file of the worktree was edited but this record.

## Findings

### 1. Two docstrings still say the merge pass rests where a usage limit ended it with no reset time, where the code stops the chain

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-chain-run.ts:277-278`, `apps/desktop/src/daemon/daemon-merge-pass.ts:89-91`
evidence: read `apps/desktop/src/daemon/daemon-chain-run.ts:276-278`, `:302-308`, `:448-449`, `apps/desktop/src/daemon/daemon-chain-stage.ts:308-312`, `apps/desktop/src/daemon/daemon-merge-pass.ts:86-91`, `:133-135`, `docs/architecture.md:177`, `:543`; executed `git grep -n -e "held or ended the pass" -e "or ended at, rests" -e "holds, or ended at" -e "rests it where the usage limit" -e "until the limit resets" HEAD -- apps docs`
recurs: round-3#1
```

Why it matters: the function this finding shares with round 3's finding 1 is `runMergePass`, whose docstring at `daemon-merge-pass.ts:89-91` is one of the two places. The other place is the docstring of `runChain`. `159061216` says it rewrote that docstring "so they say what the code does". At the target it reads (`daemon-chain-run.ts:277-278`): "a pass that made no merge stops the chain, or rests it until the limit resets where a usage limit held or ended the pass." The code does not do that in every case. Where a session ends at the usage limit and the agent named no reset time, `runStage` throws a `StageStopped` (`daemon-chain-stage.ts:310`). `runMergePass` passes it on as a `StageStopped` with the judgment after it (`daemon-merge-pass.ts:135`), and the chain stops. Only a `UsageHeld` rests the chain (`daemon-chain-run.ts:449`). The rewritten sentence of `docs/architecture.md:543` and its Korean edition says this correctly: "or stops where the limit names no reset". `docs/architecture.md:177` says the same of any stage. So the docstring and the document `159061216` rewrote side by side now disagree. Round 3 named exactly this: the sentence was "too broad where it says the chain rests in place of the stop". The docstring at `daemon-merge-pass.ts:89-91` was not in the range. It says "a stage the usage limit holds, or ended at, rests the chain on that hold as any stage does". It is wrong in the same case, because a session that ended with no reset time leaves no hold to rest on. Round 3 listed it among the statements that a fix of the sentence owed.

The reader is whoever next edits the end of the merge pass. That is the crafter of #1738, whose fix is to make the bring-up forget its attempt where the pass ends on a usage hold. Read as written, both docstrings say that a limit with no reset time rests too. That reader could wire the retry to every end at the limit, and not only to the `UsageHeld` that rests the chain.

The `git grep` above prints the statements of the rest that stand in the code and the documents. `docs/architecture.md:543` and `daemon-chain-stage.ts:308` state both the rest and the stop. The test header `daemon-merge-pass.test.ts:12` speaks only of a hold, and a hold always has a reset time (`docs/architecture.md:177`, "A value with no reset time holds nothing"), so it holds. That leaves the two docstrings in `location:`. The grep is a sample of spellings (contract rules 12 and 19). A statement in other words escapes it. The round read `changelog.md:6` ("rests or stops") and the `limit` node of `user-flow.md:48` for that reason, and both hold.

```ts
// apps/desktop/src/daemon/daemon-chain-run.ts, lines 277-278 of runChain's docstring
   * verifying round, and a pass that made no merge stops the chain, or rests
   * it until the limit resets where a usage limit held the pass, or ended it
   * and named a reset time. Before each step, while a session of the

// apps/desktop/src/daemon/daemon-merge-pass.ts, lines 89-91 of runMergePass's docstring
 * carries the judgment's sentence after its own; a stage the usage limit
 * holds, or ended at with a reset time, rests the chain on that hold as any
 * stage does, and one that ended at the limit with no reset time stops it,
 * each after the same judgment. Where the prompt could not be written, a merge still
```

```aicd
verdict: deferred #1738
answer: The fourth finding of the chain round-1#3 to round-4#1; the fix passes take open `must` findings alone from round 3 (`CLAUDE.md` *Review*). The two docstrings are added to #1738, whose fix rewrites the same rest and stop.
```

## Confirmations

Round 3's finding 1 was closed `deferred #1738`, so this round owes it no `confirms:`, `regression:` or `reopens:` line. The close's `answer:` claims that the sentence `503b86c1f` added at `docs/architecture.md:543`, and its Korean edition, now say what the code does. That claim holds, as the first line below shows. The claim reaches no further than those two sentences, and finding 1 is about the two docstrings beyond them.

What matched: the rewritten sentence of `docs/architecture.md:543` states what the code does at the target, in each of its three parts. (1) "The chain rests until the limit resets in place of the stop": a hold before the session, or a session that ended at the limit with a reset time, throws a `UsageHeld`. `runMergePass` takes the merge back and throws it again (`daemon-merge-pass.ts:133`), and `runChain` rests on `usage` until `resumesAt` (`daemon-chain-run.ts:448-449`). (2) "Or stops where the limit names no reset": `daemon-chain-stage.ts:310` and `daemon-merge-pass.ts:135`, as finding 1 reads them. A hold before the session always has a reset time, because a value with none holds nothing (`docs/architecture.md:177`). (3) "The merge is tried again as after any pass that made no merge": the bring-up records its attempt for the head and the commit of the base (`daemon-bring-up.ts:134-141`). It forgets the attempt only at a person's start (`:181-182`, through `daemon-chain-start.ts:278` where `byPerson`). The map is in memory alone (`:64`), so a restart forgets it. The resume at the reset (`daemon-chain-start.ts#startResting`, `:403`) begins the chain with `byPerson` false and no base. That is the retry `docs/architecture.md:540` gives for a merge that did not go through: once the head or the base's commit moves, at a person's start, or after the daemon starts again. The sentence after it in `:543` says the pull request carries the conflict sentence until then, which is what round 3's probe showed during the rest.

What matched: both editions say the same. The Korean sentence of `docs/architecture.ko.md:543` names the rest until the limit resets, the stop where no reset time is named, and the retry at the same time as after another pass that made no merge. The two `to`s of `frame/design.md` *Rule changes* (`:106`, `:121`) equal the two documents' lines 543 character for character. The round compared them with a script (*Probes*).

What matched: what worked before still works. The range's only edit under `apps/` is one line of a docstring in `daemon-chain-run.ts`. Its other edits are the two documents, the frame's `to`s and rows, and round 3's record.

What matched: the range touches no seam a break could fail on and adds no case, so it owes no break and no new case.

The rows the range adds to `frame/plan.md` *Judgments of the run* hold at the target. The correction row opens with the correction row's words. It corrects the two `to`s, and its statement matches the code as the first line above reads it, "so not at the same head and commit of the base" included. It names #1738 as the home of the hand-over again. `frame/design.md` A7 needs no correction for this. It says that the chain "rests as it does after any stage that ends at a usage limit", and that at the next read at the same head and commit "no chain starts". Both hold in the code at the target. That answers the row of `## Not judged` that round 3 left on A7. The prefix row's `feat:` fits a change that gives the daemon a new act, a merge it hands to the crafter, where before it left the merge to the person.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` still holds the order of a chain's run. The range rewrites one line of `runChain`'s docstring and adds no line, so the file stands at 939 lines, as at round 3's target.

`node scripts/file-sizes-notice.mjs --grew origin/release/next` also names `record-blocks.ts` at 822 lines, as at round 3's target. The range does not change that file, so round 1's `One subject:` line on it still holds.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` prints the same three lines as at round 3's target, and the range changes none of the files they name. Round 1's judgments still hold. `gated role-session-merge.test.ts:53` is H3's run, which only `role:run:merge` starts. The `paired` cases of `gate-failure-record.test.ts:72` and `merge-record.test.ts:75` call different units. `unreached export merge-pass-world.ts:26 TITLES` is a constant that its own file reads.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the typecheck and the documents' leg at the target, which reads the two edited documents. This round ran none of them | `gaps.md` `## Not verified`, the first row | the orchestrator's broad run |

## Probes

| Command | Result |
|---|---|
| `git grep -n -e "held or ended the pass" -e "or ended at, rests" -e "holds, or ended at" -e "rests it where the usage limit" -e "until the limit resets" HEAD -- apps docs`, at `<root>` | printed `daemon-chain-run.ts:278`, `daemon-chain-stage.ts:308`, `daemon-merge-pass.ts:90`, `daemon-merge-pass.test.ts:12` and `docs/architecture.md:543` |
| `git grep -n -F` at HEAD on the sentence's earlier wordings ("rests in each of those cases", "rests it where a usage limit held or ended the pass", "그 모든 경우에") and the new ones, over the tree outside `agentory/`, at `<root>` | printed only `docs/architecture.md:543`, the new wording. No test or other file still holds the earlier wording |
| A `python3` script at `<root>` that compares each `to` of `frame/design.md` opening "**Where git cannot merge" and "**git이 base를" with line 543 of `docs/architecture.md` and of `docs/architecture.ko.md` | both equal: `:106` to the English line, `:121` to the Korean line |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next`, at `<root>`, with `origin/release/next` at `f6f08a16b` | named `apps/desktop/src/daemon/daemon-chain-run.ts` at 939 lines (930 at the merge base) and `apps/desktop/src/daemon/record-blocks.ts` at 822 (771) |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next`, at `<root>` | printed `gated` at `role-session-merge.test.ts:53`, `paired` of `gate-failure-record.test.ts:72` and `merge-record.test.ts:75`, and `unreached export merge-pass-world.ts:26 TITLES` |
