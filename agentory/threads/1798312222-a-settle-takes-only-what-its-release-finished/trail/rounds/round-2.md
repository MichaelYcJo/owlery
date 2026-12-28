# Review round 2: 1798312222-a-settle-takes-only-what-its-release-finished

```aicd
target: 3eb88c54d, fixes 3aefd6845..3eb88c54d
```

`<clone>` below is the round's own clone at the target, and `<scratch>` is the round's scratch directory. The range holds the merge `3eb88c54d` of the base, whose own text this round reviews only where it meets this work item. Each break below was made in the clone and taken back.

## Findings

This round opens no finding.

## Confirmations

```aicd
confirms: round-1#1
```
What holds: `apps/desktop/src/daemon/daemon-release-close.ts:409` lists the release tags of the clone and of the remote and fetches those whose name the clone lacks, before the first read of the settle at line 421. Round 1's probe of the daemon now hands the settler `3-c` alone in both states, and the clone holds `v0.7.0` afterwards. With the fetch taken out, the case at `apps/desktop/test/daemon-release-settle-judgment.test.ts:208` is red on the tag that stands on the remote alone; with the filter on the names taken out, it is red on the tag that stands on another commit. `openClose` also runs before each merge of a closing release and each time a release waits for the person's merge, so the later reads fetch too.

```aicd
confirms: round-1#2
```
What holds: `apps/desktop/src/daemon/plan-parts.ts:39` closes a phase at a commit's id, `deferred` or an opening `done`. Round 1's probe P1 now keeps the directories whose open phase reads `in progress`, `-`, an HTML comment or a non-breaking space. The case of `apps/desktop/test/plan-parts.test.ts` is red with any filled cell read as closed, and red with a part named only beside a closed phase.

The date may stay a limit. `in progress since 20261227` closes its phase, and `in progress since 2026-12-27` leaves it open. The 458 texts of `frame/plan.md` in this repository's history hold 830 filled Status cells, and none of them holds a date in eight digits; the one date there is written with hyphens. The plan's form allows an empty cell, a commit or `deferred #<issue>` alone (`apps/desktop/role-bundle/skills/implement/SKILL.md:384`), and the directory a settle removes stands in git. The remedy that asks for a letter in the id is worse: three of those 830 cells name their commit in digits alone and without backticks, `498555455`, `733126431` and `97920139`, and each of those finished phases would then keep its directory at every settle. Where the orchestrator wants the date closed all the same, `(?!20\d\d(?:0[1-9]|1[0-2])(?:0[1-9]|[12]\d|3[01])\b)` before `[0-9a-f]{7,64}` leaves out a date alone and changes none of the 830.

```aicd
confirms: round-1#3
```
What holds: `apps/desktop/src/daemon/chain/standing.ts:378` gives `partHead`, and `earlierRound` and `earlierUndecided` read at it, so all three callers do. Round 1's probe gives the ceiling 10 and a fix pass at round 6 with the branch standing and with it deleted. The case of `apps/desktop/test/merged-rounds.test.ts` that opens "counts the part's own rounds and" is red with `partHead` as `baseHead` alone. The daemon and the window pass the stored branch before the stored commit (`daemon-chain-run.ts:429`, `inspection-state.ts:246`), so the branch that holds the earlier part is asked first.

```aicd
confirms: round-1#4
```
What holds: `apps/desktop/src/daemon/settle.ts:225` takes a tree for one that shipped the directory whole only where it holds the commit's own plan. Round 1's probe P2b is now waited for and judged by the release that finishes the added phase. With the guard taken out, the case of `apps/desktop/test/release-settle-judgment-git.test.ts` that opens "judges a work item that shipped whole and kept" is red; with the settle command's call alone blind to the plan, the case of `apps/desktop/test/settle.test.ts` that opens "keeps, and then waits for and lists" is red. At `origin/release/next` and at the tips of five earlier releases the reader judges no directory again that an earlier release shipped whole, so the guard brings none of them back.

```aicd
confirms: round-1#5
```
What holds: the sentence at `apps/desktop/src/daemon/settle.ts:649` names no release as the one the branch goes on from. Probe P4b prints it on a branch cut from `v0.1.0` after `v0.2.0`, and each half of it is true there.

What matched: the merge. `apps/desktop/src/daemon/chain-command-stages.ts#fixPass` holds this branch's bounds inside the base's `recordingSteps`, with the refusal at the ceiling where the base has it, after the owed step is read and before the answer is taken for the record. With the merged line replaced by the ceiling of rounds alone, the case of `apps/desktop/test/merged-rounds.test.ts` that opens "stops a later part's fix passes" is red. The item `the person` of the closing memo's openings in `apps/desktop/role-bundle/skills/implement/SKILL.md` holds the base's text, and `before the inspection` still says "a row of no other kind of this list", which holds with `a later part` in it. Nothing the base brought compares a round with a ceiling, builds a `Standing` without `partHead`, counts the memo's openings or reads the word of a Status cell.

What matched: the frame's sentences written anew in `c24f0c86c`, H1, H2, H4, H5, S9, S10, S13, S14, S22, both rows of *Cases left out* and the plan's row on H2, each say what the code at the target does. S7's "whose plan closes one phase and leaves another open" and H3's "names its commit or `deferred #<issue>`" stay true: the first is one case of H2, and the second is what a person writes. The deferral to #2055 has its home there, since the first *Done when* item of that issue has each reader read the base branch where it stands.

What matched: the role bundle's three sentences on how a plan names a part, in `agents/inspector.md`, `skills/code-review/SKILL.md` and `skills/implement/SKILL.md`, speak of an empty Status cell and not of a cell such as `in progress`. They were weighed as a finding and are none. The form the same bundle gives allows no such cell, and a party that follows the sentence asks for one more row of the memo, which keeps the directory too.

`node apps/desktop/scripts/case-candidates.mjs --new` against the base printed no line for a case of this work item, so no candidate waits for a word.

One subject: `apps/desktop/src/daemon/chain-command-stages.ts` the chain command's calls for the stages of a work item, to which the change adds the part's bounds where a call compares a round with the ceiling.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` the loop over the steps a work item's records owe and the stages it runs, with the part's bounds at the two places that compared a round with the ceiling.

One subject: `apps/desktop/test/build-stages.test.ts` the functions of `src/daemon/build-stages.ts` called with no daemon.

One subject: `apps/desktop/test/chain-judgments.test.ts` the daemon's chain where its rounds and fix passes are judged.

One subject: `apps/desktop/test/role-bundle-review.test.ts` what the role bundle tells the parties that review the work.

Cases that drive another program:

- `apps/desktop/test/daemon-release-settle-judgment.test.ts` "hands the settler the work of the release alone", in each of its three states: the reads of the settler's starts, of its prompt and of the clone's tag stand on the daemon having judged and opened the settle's pull request, shown reached by the wait for that pull request's sentence at line 222
- `apps/desktop/test/daemon-release-settle.test.ts` "says git's words, keeps the hold and starts no settle": the return of git's answers stands on the close having met the refusal, shown reached by the wait at line 515; the reads of the holds and of the calls stand on a later read of the close, shown reached by the wait at line 518
- none in `apps/desktop/test/merged-rounds.test.ts`: the chain command, each run awaited to its exit; `apps/desktop/test/settle.test.ts`, `apps/desktop/test/release-settle-judgment-git.test.ts`, `apps/desktop/test/gate-failure-stages.test.ts`, `apps/desktop/test/pr-check-records.test.ts`: functions called on repositories git made, each awaited; `apps/desktop/test/plan-parts.test.ts`, `apps/desktop/test/build-stages.test.ts`, `apps/desktop/test/chain.test.ts`, `apps/desktop/test/chain-failed-gate.test.ts`, `apps/desktop/test/chain-settlement.test.ts`, `apps/desktop/test/chain-skeletons.test.ts`, `apps/desktop/test/stages-before-build.test.ts`: functions of the daemon, and in all but the first the change is one member of a literal

## Nits

| What differs | Location |
|---|---|
| The limit on seven digits says less than the code does. The same pattern takes a work item's directory (`in progress in 1798312222-a-settle`), a session's id (`de46b940-3576-…`) and the number of a run on GitHub, and the settle of that release removes the directory where nothing else keeps it, beside judging it | `gaps.md` *Not done*, the entry on a `Status` cell |
| "Read in the code, not run" of a tag `v1` beside the clone's `v1/x`. This round ran it: git ends with exit 1, brings the other tags all the same, and the fetch passes once `v1/x` is gone | `gaps.md` *Not done*, the last entry |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the suite passes at the merged tree, in the files this round did not run | rows 1 to 5 of `gaps.md` | the broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_base_gone.test.ts test/test_tmp_no_local_tag.test.ts test/merged-rounds.test.ts` in `<clone>/apps/desktop`, the first two being round 1's probes | 15 passed. With the base branch gone and standing alike: earlier rounds 4, ceiling 10, a fix pass at round 6, `cleared` at round 7. With the tag in the clone and on the remote alone alike: `3-c` handed |
| `node <scratch>/test_tmp_cases.cjs`, round 1's P1 to P6 over the readers of the target and of round 1's base | P1's four off-form cells kept; P2b waited for and judged; P3, a clone read without its tag, unchanged, since the close alone fetches; P4 to P6 as in round 1 |
| `node <scratch>/test_tmp_real.cjs`, the readers over this repository at `origin/release/next`, the target and six earlier commits | `since` `v0.21.0`; no directory an earlier release shipped whole judged again; `1798184517` kept for its phases 5 and 6 |
| `node <scratch>/test_tmp_cells.cjs`, what each of 16 Status texts does, and the pattern over every `frame/plan.md` of the history | closes: a date in eight digits, a directory's name, a session's id, a run's number, `not deferred`; open: a date with hyphens. 830 filled cells, three of them a commit in digits alone |
| `git fetch` of `v1` and `v2.0.0` as the close calls it, in a clone that holds `v1/x` | exit 1, `v2.0.0` brought, `v1` not; exit 0 once `v1/x` is gone |
| `node scripts/test-in-electron.mjs` on `merged-rounds`, `release-settle-judgment-git`, `plan-parts` and `daemon-release-settle-judgment`, with four breaks: `fixPass` with the ceiling of rounds alone, no guard on the plan, a part named only beside a closed phase, no fetch of the tags | 7 failed, 42 passed: each break red in a case of its own file |
| the same on `merged-rounds`, `settle`, `plan-parts` and `daemon-release-settle-judgment`, with four others: `partHead` as `baseHead`, the settle command's call blind to the plan, any filled cell closing, every remote tag fetched | 4 failed, 73 passed: one case red for each break |
| the same on `merged-rounds`, `chain-settlement` and `release-settle-judgment-git`, with `partHead` read at the stored bases first and the call of `readCommit` blind to the plan; then on `build-stages`, with `fixPassStage` asking no earlier round | 5 failed, 46 passed, each break red in a case of its own file; then 1 failed, 23 passed, the case on a later part's fix pass where only the part before it was settled |
