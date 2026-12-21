# Review round 3: 1797778103-a-merge-git-cannot-finish-goes-to-the-crafter

```aicd
target: 4bcdf4701, fixes bdd90af8d..4bcdf4701
```

This is a verifying round. It read round 2's record first, then issue #920 and `routing.md`. It then read the range `bdd90af8d..4bcdf4701` and the code that range calls, and reached each answer of stage 1 before it opened the frame and the other records. The range holds a merge of the base, `4bcdf4701`, of `origin/release/next` at `f6f08a16b` (#1677's dialog proposal), so the round reviewed as the plugin's `skills/code-review/merge-round.md` states. It read the branch's own commits with `git log --no-merges -p bdd90af8d..4bcdf4701 ^origin/release/next`: `17da30a52`, which closes the `gaps.md` row of H3 on the orchestrator's run at `bdd90af8d`, and `7669f536f`, which records round 2, both after round 2's target; the fix pass's `c334f80cf`, `0c3390d57`, `5fed4e0fd` and `7b8f36528`, its close `a22fd8a2c`, and the orchestrator's `503b86c1f`. It read the merge's resolution with `git show --remerge-diff 4bcdf4701`. It reviewed none of the base's own text, and read this work item's diff and records against the merged tree.

From earlier rounds the round carried coordinates only: where the pass's units stand (`daemon-merge-pass.ts#runMergePass`, `daemon-bring-up.ts#BringUpSubject.onTip`, `daemon-chain-run.ts#ChainRunSubject.runChain`, `daemon-chain-stage.ts#ChainStageSubject.runStage`), round 2's usage case of the merge world, and round 1's judgments of the two review commands. It re-derived every verdict below at the target.

The round's probe ran in a clone of its own at the target, with the worktree's two `node_modules` folders copied in. No file of the worktree was edited but this record.

## Findings

### 1. After a usage hold on the merge pass, the pull request says the merge is the person's, and the chain's resume never hands it over

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-merge-pass.ts:133`, `apps/desktop/src/daemon/daemon-bring-up.ts:134-135`, `apps/desktop/src/daemon/daemon-chain-start.ts:403`, `docs/architecture.md:543`, `docs/architecture.ko.md:543`, `apps/desktop/test/daemon-merge-pass.test.ts`
evidence: read `apps/desktop/src/daemon/daemon-merge-pass.ts:122-135`, `apps/desktop/src/daemon/daemon-bring-up.ts:64`, `:134-141`, `:181-182`, `apps/desktop/src/daemon/daemon-chain-start.ts:266-278`, `:396-404`, `apps/desktop/src/daemon/chain-turn.ts:248`, `apps/desktop/src/daemon/base-bring-up.ts:39-42`, `apps/desktop/src/daemon/daemon-chain-stage.ts:306-313`, `docs/architecture.md:177`, `frame/design.md` A7; executed the probe under `## Probes`; executed `git grep -n -F -e "rests in each of those cases" -e "rests it where a usage limit held or ended the pass" -e "멈추는 대신 사용량 한도에서 끝난" -e "rests as it does after any stage that ends at a usage limit" -e "rests or stops as it does after any other stage" -e "rests the chain on that hold as any stage does" -e "or rests it where the usage limit" -e "the chain rests in each case of H2" 4bcdf4701 -- .`
recurs: round-2#1
```

Why it matters: the function this finding shares with round 2's finding 1 is `runMergePass`. Where the usage hold holds the merge pass's stage before its session, `runMergePass` takes the merge back and rethrows the `UsageHeld` (`daemon-merge-pass.ts:133`), and the chain rests on `usage`. The sentence `503b86c1f` adds to `docs/architecture.md:543` says the chain then "rests ... as it rests after any stage that ends at a usage limit". Any other such stage runs again once the hold's turn starts the chain at the reset (`docs/architecture.md:177`). The merge pass does not:

- The bring-up records its start for this head and this commit of the base once the start returns (`daemon-bring-up.ts:137-141`). Only a person's start forgets it (`:181-182`, called at `daemon-chain-start.ts:278` only where `byPerson`).
- So the watch's read while the chain rests, at the same head and the same commit, starts nothing and gives the pull request `conflictSays` (`daemon-bring-up.ts:134-135`): "Git cannot merge release/x into the branch alone, as it stops in conflict at `feature.txt`, so Owlery merged nothing and the merge of the base is yours." The round's probe shows this sentence on the pull request while the chain rests, with no crafter's prompt given, no merge under way, and the head before the merge.
- The resume at the reset (`daemon-chain-start.ts#startResting`, `:403`) begins the chain with no base to take. `chain-turn.ts:248` gives `takes base` only where the start names one, so the resumed chain hands nothing over. `user-flow.md` draws this path as the code runs it: the `resumed` node leads to `sameRead`, and `sameRead` leads to `yours`.

The crafter never saw the merge, but the person is told that it is theirs. Owlery hands it over again only once the head or the base's commit moves, the daemon restarts, or the person starts the chain. At the end of a release the base no longer moves, so the work item waits for the person. That is the step the issue asks the daemon to take without a person. A usage window is the hold such a run meets: the H3 run at `1d1a41432` rested on the person's weekly window (`gaps.md`, the row of H3). The frame told the build to do this. A7 says that at the next read at the same head and commit "no chain starts, and the pull request carries the sentence of A6" for a pass that ended at a usage limit. A7 also says the chain "rests as it does after any stage that ends at a usage limit", and the two promises cannot both hold. The probe's run shows the first one winning. The hold before the session, which round 2's case holds, is not a pass that made no merge at all: no session ran.

The same sentence at `:543` is also too broad where it says the chain rests in place of the stop. A session that ended at the limit with no reset time throws a `StageStopped` (`daemon-chain-stage.ts:311`), which `runMergePass` turns into a stop with the judgment after it (`daemon-merge-pass.ts:135`), and the chain stops. `docs/architecture.md:177`, `changelog.md:6` and the `limit` node of `user-flow.md` say so; `:543` and its Korean edition do not.

The `git grep` above prints these statements of the rest, and the fix owes each where the behaviour changes. The grep is a sample of spellings (contract rules 12 and 19): `docs/architecture.md:543` and `docs/architecture.ko.md:543`; the docstrings `daemon-merge-pass.ts:89-91` and `daemon-chain-run.ts:277-278`, which the grep's phrase misses because it is split across a line break; the header of `daemon-merge-pass.test.ts:12-13`; `frame/design.md` A7 and the two `to`s of *Rule changes*, with the correction row of `frame/plan.md:89`, which the orchestrator answers with a row; `changelog.md:6`; and the `resumed` and `sameRead` nodes of `user-flow.md:50`, `:100-101`. The comment at `daemon-bring-up.ts:64` says a later read "finds the merge not gone through, since the merge would have moved the head". That is the reasoning the fix narrows.

```text
The choice of how the hand-over resumes is the fix pass's; one way that keeps every other end of the pass:

1. Where the merge pass's stage ends in a `UsageHeld` (`daemon-merge-pass.ts:133`), the bring-up forgets its start
   for that work item, as `BringUpSubject.personStarted` does, so that a start of the hold's turn or of the watch
   after the reset hands the merge over again. Wire it as a use of `runMergePass` (`MergePassUses`), from the
   chain's run to `parts.bringUp` as `daemon-wiring-load.ts:57` wires `personStarted`.
2. While the work item's chain rests on `usage`, `onTip` starts no chain and gives the pull request a sentence
   saying that Owlery merges the base once the usage limit resets, not `conflictSays`. A start while the hold
   still holds would only take the merge back again at each read.
3. A case in `apps/desktop/test/daemon-merge-pass.test.ts`, after round 2's usage case: the chain rests on
   `usage`, `readLists` is sent, and the pull request's `held` is not `conflictSays(BASE, ["feature.txt"])`.
   Then the hold is lifted and the chain is started as the hold's turn starts it (`startResting`), and the
   crafter is given the merge pass's prompt once.
4. `docs/architecture.md:543` and its Korean edition: "Where a usage limit held the pass's session or ended it,
   the chain rests, or stops where the agent named no reset time, as after any stage that ends at a usage limit,
   and once it starts again Owlery hands the merge over again." Update the other statements listed above to
   match, including `user-flow.md`'s `resumed` node, which then leads to `left`.
```

```aicd
verdict: deferred #1738
answer: The third finding of the chain round-1#3, round-2#1, round-3#1; from this round the fix passes take open `must` findings alone (`CLAUDE.md` *Review*), so the retry after a usage rest goes to #1738. The sentence `503b86c1f` added at `docs/architecture.md:543` and its twin now says what the code does: the chain rests until the limit resets, or stops where the limit names no reset, and the merge is tried again as after any pass that made no merge.
```

## Confirmations

```aicd
confirms: round-2#1
```
What holds: `c334f80cf` adds the case at `apps/desktop/test/daemon-merge-pass.test.ts:172-184`. It reads the chain once it stops or rests and asserts `rested`, `usage`, `RESETS` and no stage, with no prompt given to the crafter, no merge under way, the head before the merge and nothing pushed. This is round 2's paste-ready case with its wait widened, so a break fails on the state. Round 2's `recurs:` line required the close to cover the class: each path into and out of `runMergePass`. The round read the answer's list against `daemon-merge-pass.ts:96-136` at the target. There is one entry, the call at `daemon-chain-run.ts:395`. The answer names eight ends, and the round found no others: after `judged`, every throw is rethrown as it came, and that branch covers a ruling that fails and a record's commit that does not land. The three cases of `5fed4e0fd` (`apps/desktop/test/merge-pass-stages.test.ts:264-289`) hold ends 6, 7 and 8. The close claims a mutant that makes a `StageStopped` of every stop turns ends 6 and 8 red. Reading settles that claim: `StageStopped` does not extend `ChainStop` (`chain/says.ts:9-12`), and both cases assert `instanceof ChainStop`. The close names no surviving mutant. This finding's own case, the rest's sequel, is finding 1 above. The close holds for what round 2 found.

What matched: the merge's resolution keeps both sides. The round read it with `git show --remerge-diff 4bcdf4701`. In `apps/desktop/package.json`, `role:run:merge` and the base's `role:run:proposal` and `role:run:proposal-dialog` all stand, and each names a test file that exists at the target. In `docs/architecture.md` and `docs/architecture.ko.md`, the base's new paragraph on the dialog "Open a release" stands after this work's hand-over paragraph. #684's paragraph stands as this branch wrote it ("such a merge", "그런 머지"), equal to the branch's side and differing from the base's only by the words that `bdd90af8d` changed. Apart from the three files it resolved, the base's change touches no file this work's diff touches. Its fixtures (`sample-cli.sh`, `sample-gh/gh`, `sample-pane.sh`) are read by none of this work's test files. `agentic rules --check` at the target reports that every check line holds.

What matched: the range keeps what worked before. Its only edit of `src` is a docstring of `daemon-chain-run.ts`. The rest of its edits are cases, the records and the documents' sentence.

What matched: the range touches no seam a break could fail on. Its new units are cases, which call `runMergePass` with the chain's stage given as a function. The cases' seen-red claims are read as claims above. The `role:run:merge` script that the resolution kept is a person's run that no case reads.

What matched: `user-flow.md` draws what the code does at the target. The round walked each node against the code its comment names. The usage hold before the session, the session ended at the limit, the stop with no reset time, a person's stop, the daemon's end, the judgment's five ends, the record that does not land and the ruling are each drawn as the code runs them. The path after a usage rest is drawn as it runs too, and finding 1 is about that path.

The four cases the range adds are read against their groups. Round 2's paste-ready case holds a fact no other case holds. The three cases of `merge-pass-stages.test.ts` hold ends that no daemon case reaches, under a `describe` of their own. `case-candidates.mjs` prints no line for them.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` still holds the order of a chain's run; the range adds one line to `runChain`'s docstring, which says how the run ends after the merge pass, and the pass itself stays in `daemon-merge-pass.ts`.

`node scripts/file-sizes-notice.mjs --grew origin/release/next` names `record-blocks.ts` at 822 lines, as at round 2's target. The range does not change that file, so round 1's `One subject:` line on it still holds.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` prints the three lines round 1 judged, at the same coordinates as at round 2's target, and the range changes none of the files they name. Round 1's judgments still hold. `gated role-session-merge.test.ts:53` is H3's run, which only `role:run:merge` starts. The `paired` cases of `gate-failure-record.test.ts:72` and `merge-record.test.ts:75` call different units. `unreached export merge-pass-world.ts:26 TITLES` is a constant that its own file reads.

The range does not touch round 2's nit on the correction row of `bdd90af8d` or the docstring of `listingSays` (`daemon-merge-leaves.ts:62-64`), so this round does not judge them again.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the typecheck and the documents' leg at the target. The fix pass labels them unverified, and this round ran none of them | `gaps.md` `## Not verified`, the first row | the orchestrator's broad run |
| Whether A7's last sentence, no chain at the next read at the same head and commit, should stand for a pass the usage limit held or ended (finding 1). Changing it is a decision made after the frame | `frame/design.md` A7 | the orchestrator, by a correction row |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_merge_usage_rest.test.ts --reporter=default`, in `apps/desktop` of a clone at `4bcdf4701`. The probe moves the merge world into conflict (`merge-pass-world.ts#movedIntoConflict`) and writes System default's 5-hour value at 95% to the run folder's `accounts.json`. It starts the daemon, waits for the chain to stop or rest, sends `readLists`, and waits for the pull request's `held` to equal `conflictSays(BASE, ["feature.txt"])` | passed, 1 case. The chain rested on `usage`, and the pull request's `held` read "Git cannot merge release/x into the branch alone, as it stops in conflict at `feature.txt`, so Owlery merged nothing and the merge of the base is yours." The chain still rested, the crafter was given no merge prompt, no merge was under way, and the head was the head before the merge |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next`, at `<root>` | named `apps/desktop/src/daemon/daemon-chain-run.ts` at 939 lines (930 at the merge base) and `apps/desktop/src/daemon/record-blocks.ts` at 822 (771) |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next`, at `<root>` | printed `gated` at `role-session-merge.test.ts:53`, `paired` of `gate-failure-record.test.ts:72` and `merge-record.test.ts:75`, and `unreached export merge-pass-world.ts:26 TITLES` |
| `agentic rules --check`, at `<root>` | exit 0: "all 574 check lines in 15 rule files hold" |
