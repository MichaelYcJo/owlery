# Review round 2: 1796341440-the-frame-and-build-texts-have-taken-no-agenticseal-change

```iadd
target: da8d4e4f, fixes c02d056d..da8d4e4f
```

This is the verifying round of round 1's fix pass. The round read the diff `c02d056d..da8d4e4f` in the branch's worktree, checked out clean at `da8d4e4f`. The range holds five commits: round 1's record (`e3928fb7`), the framer's fold (`99ca5e50`), the orchestrator's judgment row (`82d299eb`), the fix pass (`1de8a674`) and the close blocks (`da8d4e4f`). It holds no merge of the base. The round read `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md` and `changelog.md` whole at the target, then the phase records, `trail/phases/merge-1.md` and `trail/rounds/round-1.md`. The work item declares no `agentory/parity.json`.

What the round carried from round 1 and did not establish again: where the route rule stands (`agents/orchestrator.md`, from **The route is judged by who decides that the work is done** to *Where you cannot tell*); that `routePrompt` tells the agent when the merge is delegated (`chain/judgments.ts:217`, opened again only to check that coordinate); and the subject of `apps/desktop/test/chain-command-stages.test.ts`. Every verdict below was reached at this target. The round reviewed no code outside the fix diff.

The round read the account of the fix as a claim. The close of finding 2 claims that the delegated paragraph's new sentence and the typo clause give one route for a typo. Found: the typo clause holds one reading, but the new sentence also reaches a change whose done the person's eye decides, which the sentence before it sends to `direct` (finding 1).

## Findings

### 1. Under a delegated merge, the new sentence sends to the inspection alone a change the sentence before it sends to `direct`

```iadd
severity: should
kind: acted-on record
location: `apps/desktop/role-bundle/agents/orchestrator.md:282-288`, `apps/desktop/test/role-bundle.test.ts:668`, `agentory/threads/1796341440-the-frame-and-build-texts-have-taken-no-agenticseal-change/frame/design.md:70`, `agentory/threads/1796341440-the-frame-and-build-texts-have-taken-no-agenticseal-change/frame/design.md:103`, `agentory/threads/1796341440-the-frame-and-build-texts-have-taken-no-agenticseal-change/frame/plan.md:41`, `agentory/threads/1796341440-the-frame-and-build-texts-have-taken-no-agenticseal-change/changelog.md:10`
evidence: read `apps/desktop/role-bundle/agents/orchestrator.md:218-224`, `apps/desktop/role-bundle/agents/orchestrator.md:269-288`, `apps/desktop/src/daemon/chain/judgments.ts:217`, `agentory/threads/1796341440-the-frame-and-build-texts-have-taken-no-agenticseal-change/frame/design.md:70`, `agentory/threads/1796341440-the-frame-and-build-texts-have-taken-no-agenticseal-change/frame/plan.md:41`; executed `git diff --word-diff=plain c02d056d da8d4e4f -- apps/`, `git grep -n -i -e "inspection alone there" -e "such a change takes the inspection alone" -e "typo-like change takes" -e "takes the inspection alone, and .direct. stays" -e "has such a change take the inspection alone" -e "inspection alone for one under" -- apps docs agentory/threads/1796341440-the-frame-and-build-texts-have-taken-no-agenticseal-change/frame agentory/threads/1796341440-the-frame-and-build-texts-have-taken-no-agenticseal-change/gaps.md agentory/threads/1796341440-the-frame-and-build-texts-have-taken-no-agenticseal-change/changelog.md`
regression: round-1#2
recurs: round-1#2
```

Why it matters: an orchestrator agent judging the route of a delegated merge gets two answers for one kind of change. Take a change whose done the person's eye decides and that touches no source and no text an agent or a check reads, such as a new picture in a page people read. The agent can send it to `direct`, where the person's look ends it as the base's rule did, or to the inspection alone. The two routes differ in what runs and in whether Owlery merges without the person's look.

The grounds. The unit is the paragraph of `agents/orchestrator.md` that opens "Where the person delegated the merge to Owlery" (`orchestrator.md:282-288`), and its pin in the case of `role-bundle.test.ts` whose title opens "holds the orchestrator's definition for its five judgments" (`role-bundle.test.ts:634`, pins at 667 and 668). The frame says, in *Scope* item 10 and the plan's `chosen` row at `plan.md:41`, that under a delegated merge `direct` stays only where the person's eye decides that the work is done, "as the rule held before this work". The fix pass `1de8a674` wrote that, and then added a sentence that sends every change touching no source and no text an agent or a check reads to the inspection alone, with no exception for a change the eye decides. The defect came from the frame: *Scope* item 10 holds both statements in the same unscoped form, and the build copied them.

The paragraph now reads: "So under a delegated merge, choose a route with no inspection only where the person's eye decides that the work is done, which is `direct`. A change that touches no source and no text an agent or a check reads, such as a typo, takes the inspection alone there". The first ground names "how a page looks, how a text a person reads lands, its tone, a picture or a colour" as work whose done the person's eye decides (`orchestrator.md:220-224`). A change of that kind often touches no source and no text an agent reads. For that change the first sentence allows `direct`, and the second sentence says the change takes the inspection alone. Neither sentence says which one wins. At the base, and in the frame's words "as the rule held before this work", such a change took `direct`.

A second reading gap sits in the same sentence. *Scope* item 10 also says "The conditions of the rule's third ground, how large and how well specified the work is, do not decide that route". The orchestrator's text does not say so. The third ground lists the inspection alone's conditions, among them "A test holds the changed behaviour", which no typo has. An agent can read the delegated sentence as the route, or read the third ground and fall back to *Where you cannot tell*.

The close of round 1's finding 2 holds for a typo: the typo clause of the `direct` paragraph now names a merge that is not delegated (`orchestrator.md:269-271`), and a typo under a delegated merge no longer takes `direct`. So this round confirms that close below, and this finding is the fix's new sentence.

Statements of the fact, from the `git grep` above at the target: `orchestrator.md:287`, `role-bundle.test.ts:668`, `design.md:70` (*Scope* item 10), `design.md:103` (S10), `plan.md:41` (the `chosen` row), `plan.md:84` (the orchestrator's judgment row), `gaps.md:9` and `changelog.md:10`. The search is a sample: it finds the wordings the round knew, and a statement in other words escapes it. `plan.md:84` and `gaps.md:9` speak of "a typo-like change" and "a typo", whose done no eye decides, so they read true and the fix owes them nothing. The others state the unscoped class. The frame's sentences are the fold's to rewrite. The orchestrator's text, its pin and the changelog line are the fix pass's.

```text
apps/desktop/role-bundle/agents/orchestrator.md, the paragraph opening
"Where the person delegated the merge to Owlery", whole:

Where the person delegated the merge to Owlery, they said they will not
look before it lands, and a route with no inspection holds the merge for
their look. So under a delegated merge, choose a route with no inspection
only where the person's eye decides that the work is done, which is
`direct`. Where the person's eye does not decide it, a change that
touches no source and no text an agent or a check reads, such as a typo,
takes the inspection alone there, whatever the third ground's conditions:
it is the smallest route that holds the inspection.

apps/desktop/test/role-bundle.test.ts:668, the pin:

      "Where the person's eye does not decide it, a change that touches no source and no text an agent or a check reads, such as a typo, takes the inspection alone there, whatever the third ground's conditions: it is the smallest route that holds the inspection.",

changelog.md:10, the clause after the semicolon:

under a delegated merge `direct` stays where the person's eye decides
that the work is done, and such a change whose done the eye does not
decide takes the inspection alone.

For the fold, the same scope in design.md:70 (Scope item 10, the
sentence "and a change that touches no source and no text an agent or a
check reads takes the inspection alone"), design.md:103 (S10, "it has
such a change take the inspection alone") and plan.md:41 (the first
cell of the chosen row): each names the change "where the person's eye
does not decide that the work is done".
```

```iadd
verdict: fixed 9da03b2c
location: `apps/desktop/role-bundle/agents/orchestrator.md`, `apps/desktop/test/role-bundle.test.ts`, `agentory/threads/1796341440-the-frame-and-build-texts-have-taken-no-agenticseal-change/changelog.md`, `agentory/threads/1796341440-the-frame-and-build-texts-have-taken-no-agenticseal-change/gaps.md`
answer: First pass, `67e51ef5`: Took the round's sentence as written ("Where the person's eye does not decide it, ... whatever the third ground's conditions: it is the smallest route that holds the inspection."), after reading it against *Scope* item 10 and S10 as folded in `6af564dd` and the paragraph before it; it is not a mechanism replacement and adds no unit. Written into the delegated-merge paragraph of `orchestrator.md`, the pin at `role-bundle.test.ts:668` and the clause of `changelog.md:10`. Case seen red: the pin changed first, `test-in-electron.mjs test/role-bundle.test.ts` exit 1, the one failing assertion being the new sentence against the old text. Statements of the fact, by `git grep -n -i` for "typo", "no source and no text", "smallest route", "delegated merge", "inspection alone there", "such a change takes the inspection alone" over apps, docs and the work item's frame, gaps, changelog and phases: `gaps.md:9` said "takes the inspection alone for one under a delegated merge", unscoped, and now adds "whose done the person's eye does not decide"; `design.md:70`, `design.md:103` and `plan.md:41` were folded by the orchestrator in `6af564dd` and already carry the scope; `plan.md:84` and `plan.md:85` are judgment rows that speak of a typo-like change; `phase-3.md:5` and `:11` state their commit and stay. The same grep again after the fix commit prints no unscoped statement. The search is a sample by words; the sentences that state a route for a change touching no source were read in `orchestrator.md:269-288`, the daemon's `routePrompt` (`chain/judgments.ts`) names a delegated merge and states no such route. Narrow set: `tests-reading.mjs` over `orchestrator.md` and `role-bundle.test.ts` named 50 files; they ran under `heavy.sh` in `apps/desktop`, exit 0, all passed. No mutation run: the fix adds no behaviour, only definition text. Read of the range from the round's target: the one fix commit `67e51ef5` and the records it changes were read whole against HEAD; no sentence of a phase record is made false by it. Not done: the unverified real-login row of `gaps.md` stands as it did. Second pass, `9da03b2c`, after the inspection at `fa4ff5fa` withheld on this close: Reopened by the inspection at `fa4ff5fa`, which found that the first close's search printed `role-bundle.test.ts:665`, the comment over the pins of the case, saying the inspection alone takes such a change "where it is" delegated, with no exception for a change whose done the person's eye decides. That held: I read the line and `orchestrator.md:282-289`, and the comment was the unscoped statement. The first close's "prints no unscoped statement" did not hold, and this block replaces it. Fix `9da03b2c` rewrites the comment in place to the scope of the orchestrator's paragraph: under a delegated merge `direct` stays only where the person's eye decides that the work is done, and the inspection alone takes such a change whose done the eye does not decide. It is a comment, so no case was seen red for it; the pins it heads are unchanged. Statements of the fact, by each word of it, `git grep -n -i -e "typo" -e "no source and no text" -e "smallest route" -e "inspection alone there" -e "such a change takes the inspection alone" -e "inspection alone where it is" -e "touches no source" -- apps docs <the work item's frame, gaps.md, changelog.md, trail/phases>` after the fix, as it printed: `changelog.md:10`, `frame/design.md:25`, `:70`, `:103`, `frame/plan.md:41`, `:84`, `:85`, `gaps.md:9`, two lines of `trail/phases/phase-3.md`, `orchestrator.md:271`, `:287`, `:288`, `:289`, `role-bundle.test.ts:665`, `:666`, `:668`, `screenshots-scene.ts:93`, `:307`. Read each: `changelog.md:10`, `design.md:70`, `:103`, `plan.md:41`, `:85`, `gaps.md:9`, `orchestrator.md:271`, `:287-289`, `role-bundle.test.ts:665-668` carry the scope; `design.md:25` is about what #1704 asked and states no route for this change; `screenshots-scene.ts` holds a sample title of a typo, no rule; `phase-3.md` states its commit and stands. One statement stays unscoped and is not mine to write: `plan.md:84`, the orchestrator's dated judgment row of round 1, says "a typo-like change takes the inspection alone" after the sentence that `direct` stays only where the eye decides; `plan.md:85` corrects it in a later row, and the file is the frame, so the orchestrator folds the row if it wants one reading. A grep by words is a sample; the sentences that state a route for such a change were read in `orchestrator.md:269-289` and in the pins `role-bundle.test.ts:665-668`. `agentic mutate` did not run: the fix changes a comment, which no mutant reaches. Narrow set: `node apps/desktop/scripts/tests-reading.mjs apps/desktop/test/role-bundle.test.ts` named `citations.test.ts`, `file-sizes.test.ts` and `role-bundle.test.ts`; `OWLERY_BACKGROUND=1 sh heavy.sh node scripts/test-in-electron.mjs test/citations.test.ts test/file-sizes.test.ts test/role-bundle.test.ts` in `apps/desktop` exited 0, 3 files and 50 cases passed. Read of the range after `7e5d9c16`: `git diff --stat 7e5d9c16..HEAD` names one file, `role-bundle.test.ts`, one line; `git log --oneline 7e5d9c16..HEAD` lists `9da03b2c` only. No phase record sentence is made false by it. Not done: the unverified real-login row of `gaps.md` stands as it did.
```

## Confirmations

```iadd
confirms: round-1#1
```
What holds: neither `change` operation on *What each session loads* carries a `check:` line in its `to:` any more (`design.md:193-202`). Executed: the round wrote round 1's probe again from its `## Probes` row and ran it once, `python3 -I test_tmp_rule_changes.py pr-check <the design>` in the round's scratch directory. Exit 0, the reader took no error, and the `to` of the English and the Korean operation each ends with its sentence and no `check:` line. Executed: round 1's `git grep -n -F "    check: apps/desktop/test/workflow.test.ts"` over the work item's directory prints only lines of `trail/rounds/round-1.md`, which quote the finding. *Scope* item 14 now says the operation leaves the paragraph's own `check:` line as it stands, and that line already names `claude-roles.test.ts` (read). The class is the `change` operations that add a `check:` line to a sentence. Round 1 listed it by reading the whole section, and the probe's output above shows no third such operation.

```iadd
confirms: round-1#2
```
What holds: under a delegated merge a typo no longer takes `direct`. Read: the `direct` paragraph's typo clause holds only "where the person has not delegated the merge to Owlery" (`orchestrator.md:269-271`). The delegated paragraph again allows a route with no inspection only where the person's eye decides that the work is done (`orchestrator.md:284-286`), as the base's rule did. The frame's fold (`design.md:70`, `design.md:103`), the plan's two rows (`plan.md:41-42`) and the orchestrator's judgment row (`plan.md:84`) state the same choice. `gaps.md:9` and `changelog.md:10` and `changelog.md:20` changed with it. The `gaps.md` row was reworded in place, and no row left the memo (read in the range's diff). The pin was claimed seen red. Read: the pinned sentence "or, where the person has not delegated the merge to Owlery," is absent from `orchestrator.md` at `c02d056d` (`git show c02d056d:...` piped through `grep -c` prints 0), so the case fails on the old text. The new sentence the fix added is finding 1, located in the same unit.

```iadd
confirms: round-1#3
```
What holds: step 2 of *Order of work* now reads "the root's index where it holds one, and otherwise `ls` of the root and of each group folder in it;" (`framing.md:27-31`), as round 1's snippet gave it. The pin at `role-bundle-frame.test.ts:166` holds that sentence. Executed: `git grep -n -F "holds no index" -- . ':!agentory/threads'` prints only `apps/desktop/test/import-closure.test.ts:100`, which is about module resolution in TypeScript. Executed: `git grep -n -i -w index -- apps/desktop/role-bundle` prints only the new line of `framing.md`, so no other text of the bundle tells a framer its root holds no index. The claim that the pin was seen red was read: the sentence is absent from `framing.md` at `c02d056d` (`grep -c` prints 0).

What matched: the orchestrator's judgment row `82d299eb` (`plan.md:84`) and the plan's `chosen` and `rejected` rows (`plan.md:41-42`) say the same thing as *Scope* item 10 and S10. Their grounds cite `docs/architecture.md` *Code runs the order, the orchestrator judges*, the paragraph opening **Where the person leaves the route to the orchestrator**, which says Owlery merges no head the inspection did not clear (`docs/architecture.md:357`, read).

What matched: the route prompt names a delegated merge to the agent (`chain/judgments.ts:217`, read), so the agent can tell which paragraph applies. The inspection alone is offered under every skeleton, since the rule says a workflow with no review round is offered the inspection alone and `direct` (`orchestrator.md:202-205`, read). So "takes the inspection alone there" never names a route the prompt leaves out.

One subject: `apps/desktop/test/chain-command-stages.test.ts` holds the chain command's cases for each stage it runs, and the fix diff does not touch it, so the file still holds one subject at 925 lines.

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether a framer, a crafter and the orchestrator act as the changed texts say on a real `claude` login (S1, S5, S6's crafter part, S7, S8, S9 and S10) | `frame/questions.md` Q1, `gaps.md` `## Not verified` | the owner, as Q1 and the three rows name |
| The broad gate (the full suite, the lint and the typecheck) at the head the inspection reads | `agentory/config.json` `Broad gate` | the orchestrator; the suite is unverified here, as contract rule 2 leaves it |
| Round 1's open question, which the fold and the judgment row of `82d299eb` did not answer: whether the account of the read of the range, which `agents/crafter.md` has quote each command, belongs in the phase record at a build | `apps/desktop/role-bundle/agents/crafter.md:323-327` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.4.0` | exit 0; it names `apps/desktop/test/chain-command-stages.test.ts`, 925 lines, past the guide of 800, 923 at the merge base `fa734b66` |
| `node apps/desktop/scripts/tests-reading.mjs <the four paths the fix diff changes under apps>` | exit 0; 50 test files |
| `OWLERY_BACKGROUND=1 sh <scratchpad>/heavy.sh node scripts/test-in-electron.mjs <the 50 files>` in `apps/desktop` | exit 0; 49 files passed and 1 skipped whole (`screenshots.test.ts`, its variable unset); 665 cases passed and 1 skipped |
| `python3 -I test_tmp_rule_changes.py pr-check <the design>`, run once in the round's scratch directory | exit 0; no error from the reader, and neither `change` operation on *What each session loads* ends its `to` with a `check:` line |
