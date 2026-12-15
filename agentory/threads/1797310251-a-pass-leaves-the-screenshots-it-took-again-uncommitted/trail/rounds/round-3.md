# Review round 3: 1797310251-a-pass-leaves-the-screenshots-it-took-again-uncommitted

```iadd
target: 332f01f55, fixes da5fdb347..332f01f55
```

This is a verifying round over the commits after round 2's record, `da5fdb347..332f01f55`, against `origin/release/v0.8.0` at `0423514ee`. It read round 2's record first, then issue #1281 through `gh issue view 1281` and `routing.md`. The range holds `46a1aefa6`, a merge of the base, so the round reviewed as `skills/code-review/merge-round.md` states. `git show 46a1aefa6` prints no resolution: the merge had no conflict. The branch's own commits in the range are `1cff5c50e` and `332f01f55`. Outside the work item's directory they change two files: the *Job* of `apps/desktop/role-bundle/agents/crafter.md` and one new case in `apps/desktop/test/role-bundle-review.test.ts`. No file under `apps/desktop/src` changed. `agentory/parity.json` is not declared.

Stage 2 then read, at the target, `frame/plan.md` *Judgments of the run* first, then `frame/design.md`, `frame/plan.md`, `gaps.md`, `changelog.md`, `pr.md`, `trail/gate.md` and rounds 1 and 2. The work item has no `frame/questions.md` and no phase record. *Judgments of the run* holds no correction row at the target: `332f01f55` rewrote the one it held as a plain judgment. That row does not say that a frame sentence no longer holds.

Nothing was carried from round 2 as a verdict. Two coordinates were listed again at the target rather than carried: the calls of `commitRecords(` (`git grep -n "commitRecords(" 332f01f55 -- apps/desktop/src`), of which the three in `build-stages.ts`, `comment-stages.ts` and `gate-failure-stages.ts` give `corrected: true`. The merge brought in no new caller that gives it.

## Findings

## Confirmations

```iadd
confirms: round-2#1
```
What holds: round-2#1's close `fixed 1cff5c50e` holds. *Job* now names as the crafter's write the shot of each view the work item's change touches. The crafter copies it from the run's folder into the work item's `screenshots/`, over the committed file only where one stands, and copies in no other view (`crafter.md:35-41`, read). The limit to views whose shot the work item already commits is gone, so a first shot is the crafter's write in a build and in a pass. Each kind of stage commits it. A pass commits it through `passWrites`, which takes every file under `screenshots/` (`stage-commit.ts:83`, read). A build's recorder commits every loose path of the directory (`build-stages.ts:304`, `:319-320`, read). The search for the removed wording, `git grep -n -F -e "yours to replace" -e "draws again a view" HEAD -- apps docs scripts`, printed nothing (executed). The finding held no `recurs:` line, and the fix replaced no mechanism and answered no race, so the close owed no list an `answer:` would carry.

```iadd
confirms: round-2#2
```
What holds: round-2#2's close `fixed 1cff5c50e` holds. The case "tells the crafter that the shot of each view the work item's change touches is its write ... (S2 of #1281)" at `role-bundle-review.test.ts:414-425` holds the four sentences round 2 named. The round ran the case once against each sentence taken out alone, in its own clone (`## Probes`). Each of the four runs failed only this case, and each failed on the `toContain` of the sentence taken out, at line 424. Round 2's `evidence: executed` run was run again: the eight files that read the definition, with `crafter.md` restored from `d4d4e1a75`, now fail this one case (1 failed, 111 passed).

What matched: whether the change still does what the issue asks. Neither the fix commits nor the merge change `stage-commit.ts`, the three pass recorders or the prompts' pass sentences. `git diff --stat d4d4e1a75 0423514ee` names none of them (executed). The merge's only change to a file this work item changes is to `framePrompt` in `chain/prompts.ts`, beside `fixPassPrompt`, and to its own case in `chain-prompts.test.ts` (read). So the merged tree leaves the pass commit and its cases as round 2 read them.

What matched: whether what worked before still works. The fix diff rewrites one sentence of *Job* and adds one case. No other case pinned the old sentence (the search above, executed). The case file's 28 other cases passed in each break run, where only the break's sentence differed from the target (executed, `## Probes`).

What matched: whether the fix diff touches a seam owed a break. It splits no module and removes, moves or narrows no case. It changes a definition's prose and adds a case that reads it, so no break is owed (read). The four sentence breaks in `## Probes` answer whether the new case can fail. They are not breaks of a seam.

`node scripts/file-sizes-notice.mjs --grew origin/release/v0.8.0` printed one line: "No file under apps/desktop/src or apps/desktop/test grew past the guide of 800 lines since the merge base with origin/release/v0.8.0." No file is owed a line. `role-bundle-review.test.ts` holds 581 lines.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.8.0` printed nothing and exited 0, so no case is owed a line. The new case was read against its group by hand. No other case of `role-bundle-review.test.ts` or of the bundle's other files reads these sentences of `crafter.md`. The prompts' cases in `chain-prompts.test.ts` and `gate-failure-pass.test.ts` read the prompts' own sentences. So the case covers something its group does not.

The chain round-1#1, round-2#1 gets no third finding: this round opens none.

## Nits

| What differs | Location |
|---|---|
| S2's *Verifiable how* cell gives *Job* to "the review". At the target a case in `apps/desktop/test/role-bundle-review.test.ts` holds *Job*, step 9 and the failure rule. Phase 1's *Verified by* cell runs "the files of S1 and S2", and through that row it names no such file. | `agentory/threads/1797310251-a-pass-leaves-the-screenshots-it-took-again-uncommitted/frame/design.md:25`, `agentory/threads/1797310251-a-pass-leaves-the-screenshots-it-took-again-uncommitted/frame/plan.md:20` |
| The `### Process changes` row says *Job* names "the copy of a retaken shot". Since `1cff5c50e`, *Job* names the shot of each view the change touches, a first shot among them. Round-2#1's `answer:` says this row already stated that reading and left it unchanged. | `agentory/threads/1797310251-a-pass-leaves-the-screenshots-it-took-again-uncommitted/changelog.md:11` |
| The `Planning` bullet cites "`frame/plan.md`, the correction row". `332f01f55` rewrote that row as a plain judgment, so *Judgments of the run* holds no correction row at the target. | `agentory/threads/1797310251-a-pass-leaves-the-screenshots-it-took-again-uncommitted/routing.md:20` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The broad gate at the target, which takes the merge of the base: the whole suite, the lint and the typecheck. The suite is `unverified` (contract rule 2), and the closing memo's open row gives it to the orchestrator, which is an honest label. The only gate record, at `2439c94fb`, predates both fix passes and the merge. This round ran narrow files only, and no typecheck. | `agentory/threads/1797310251-a-pass-leaves-the-screenshots-it-took-again-uncommitted/gaps.md:12`, `agentory/threads/1797310251-a-pass-leaves-the-screenshots-it-took-again-uncommitted/trail/gate.md` | the orchestrator, at the broad run |

The round leaves nothing open. Next come the orchestrator's runs on the real path and then its broad run, in the order `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives them. The inspector is spawned after them.

## Probes

`<clone>` is this round's clone of the worktree at `332f01f55`, made with `git clone --no-local` in the round's scratch directory. The repository's two `node_modules` directories were copied into it as contract rule 22 states, because the manifests did not change between `da5fdb347` and the target. Each break was an edit through the `Edit` tool, restored before the next, and `git -C <clone> status --porcelain` printed nothing at the end.

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/role-bundle-review.test.ts` in `<clone>/apps/desktop`, with the *Job* sentence "The shots of the work item's `screenshots/` folder are yours to write ... and copy in no other view." taken out of `crafter.md` | exit 1: 1 failed, 28 passed. The S2 of #1281 case failed at `role-bundle-review.test.ts:424` on that sentence's `toContain` |
| The same run, with "In a fix pass, a pass on a failed check or a batch of line comments, Owlery commits them with the pass's record." taken out | exit 1: 1 failed, 28 passed. The same case failed at `:424` on that sentence |
| The same run, with step 9's "and each shot of its `screenshots/` folder you took again," taken out (`crafter.md:146-147`) | exit 1: 1 failed, 28 passed. The same case failed at `:424` on the step 9 fragment |
| The same run, with the failure rule's "and each shot of its `screenshots/` folder you took again," taken out (`crafter.md:289`) | exit 1: 1 failed, 28 passed. The same case failed at `:424` on the failure rule's sentence |
| Round-2#2's run again: `node scripts/test-in-electron.mjs test/role-bundle-review.test.ts test/role-bundle-frame.test.ts test/role-bundle-shared-skills.test.ts test/role-bundle-texts.test.ts test/role-bundle.test.ts test/role-bundle-taken.test.ts test/claude-roles.test.ts test/citations.test.ts` in `<clone>/apps/desktop`, with `crafter.md` written from `git show d4d4e1a75:apps/desktop/role-bundle/agents/crafter.md`, then restored with `git -C <clone> checkout` | exit 1: 8 files, 1 failed and 111 passed. The failure is the S2 of #1281 case, on the *Job* sentence |
| `git -C <root> grep -n -F -e "yours to replace" -e "draws again a view" HEAD -- apps docs scripts` | printed nothing |
| `git -C <root> grep -n "commitRecords(" 332f01f55 -- apps/desktop/src` | 13 calls and the definition. `corrected: true` stands only at `build-stages.ts:514`, `comment-stages.ts:136` and `gate-failure-stages.ts:255` |
| `git -C <root> diff --stat d4d4e1a75 0423514ee -- apps/desktop/src/daemon/stage-commit.ts apps/desktop/src/daemon/build-stages.ts apps/desktop/src/daemon/comment-stages.ts apps/desktop/src/daemon/gate-failure-stages.ts apps/desktop/src/daemon/chain/comments-prompt.ts apps/desktop/role-bundle docs` | printed nothing |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.8.0` in `<root>` | exit 0; one line, quoted under `## Confirmations` |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.8.0` in `<root>` | exit 0; printed nothing |
