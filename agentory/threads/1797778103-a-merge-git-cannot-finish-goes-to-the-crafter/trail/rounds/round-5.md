# Review round 5: 1797778103-a-merge-git-cannot-finish-goes-to-the-crafter

```aicd
target: 181e02719, fixes c9997d317..181e02719
```

This is a verifying round after a merge of the base. It read round 4's record first, then issue #920, issue #825, issue #1697 and `routing.md`. It reviewed the range `c9997d317..181e02719` as the plugin's `skills/code-review/merge-round.md` scopes it, and reached each answer of stage 1 before it opened the frame and the other records. The branch's own commits in the range, which `git log --no-merges -p c9997d317..181e02719 ^origin/release/next` prints, touch the work item's records alone: `ec69b4335` records round 4, `42304c1ce` the broad gate, `b6fa42b33` the withheld inspection and a reworded row of `gaps.md`, and `181e02719` the owner's answer to Q1 with its row in `frame/plan.md` *Judgments of the run*. The merge `8a7f229de` brings `origin/release/next` at `2aa6a1669`, which holds #825 (PR #1740). Its resolution, which `git show --remerge-diff 8a7f229de` prints, touches three paths: `apps/desktop/src/daemon/build-stages.ts#roundStage`, `apps/desktop/src/daemon/chain/prompts.ts#roundPrompt` and the imports of `apps/desktop/test/round-commits.test.ts`. The round did not review #825's own text, and it held this work against the tree as merged.

From earlier rounds the round carried coordinates only: where the pass's units stand (`merge-pass-stages.ts#mergePrompt`, `daemon-merge-pass.ts#runMergePass`, `chain/standing.ts#mergeRecordsSince`), and round 4's account of what its range changed. Round 4's one finding stands closed `deferred #1738`, so this round owes it no `confirms:`, `regression:` or `reopens:` line and does not write it up again. Every verdict below was re-derived at the target.

The probes ran in a clone of the worktree made with `git clone --no-local` in the round's scratch directory, with copies of the worktree's `node_modules` and `apps/desktop/node_modules`, through the repository's launcher. `git -C <clone> status --porcelain` printed only the two probe files after the breaks were restored. No file of the worktree was edited but this record.

## Findings

### 1. The round after a crafter's merge is told to judge each dropped run against the merge commit's message, which the merge pass has the crafter leave as git wrote it

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/merge-pass-stages.ts:104`, `apps/desktop/src/daemon/merge-pass-stages.ts:111`, `apps/desktop/role-bundle/agents/crafter.md:310-318`, `apps/desktop/src/daemon/chain/prompts.ts:125-126`, `apps/desktop/src/daemon/chain/merge-drops-lines.ts:28-29`, `docs/aicd.md:159`, `docs/aicd.ko.md:159`, `apps/desktop/test/round-commits.test.ts`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_round5.test.ts` in `<clone>/apps/desktop` (*Probes*); executed `git grep -n -F -e "merge commit's message" -e "the message does not say" -e "resolver's account" -e "with that merge's message" HEAD -- apps docs ':(exclude)agentory'`; read `apps/desktop/src/daemon/chain/merge-drops-lines.ts:28-29`, `:44-48`, `apps/desktop/src/daemon/build-stages.ts:391`, `:400-408`, `docs/aicd.md:156`, `:159`, `frame/design.md:49`, `:87`, `frame/plan.md:33`, `:72`
```

Why it matters: the merge put two lines of the round's prompt side by side that send the proofer to two places for one account. This work's merge pass tells the crafter to conclude the merge with `git -C <worktree> commit --no-edit`, "which keeps git's message with the routing trailer in it" (`merge-pass-stages.ts:104`; `crafter.md:310-311` says it "keeps git's message and its routing trailer"). The crafter's account of each path goes to the merge record's `how:` line (`:111`). #825 now names, in the next round's prompt, each run of lines a merge dropped, under that merge's message, and opens the lines with `DROPS_OPEN` (`merge-drops-lines.ts:28-29`): "Where each run went is the resolver's to say, in the merge commit's message quoted above its runs. Judge each run against that message and the head: a run the head holds nowhere, and that the message does not say was dropped on purpose, is a finding." `docs/aicd.md:159` states the same rule. `roundStage` reads every merge after the last target for its drops (`build-stages.ts:391`, `:400-408`), so it reads the crafter's merge too.

The round's probe made that merge on real git: a conflict on one line, resolved to the branch's line, so the base's inserted line was dropped, concluded with `git commit --no-edit`, with a merge record whose `how:` line says why. The verifying round's prompt then held both lines. The record's line says "its account block is the crafter's" and asks the proofer to read it against the resolution. Then `DROPS_OPEN` named the dropped run under a message that reads only "Merge branch 'main' into work", `# Conflicts:` and the path. That message can never say where a run went, because the crafter is told to keep it as git wrote it. Read by its letter, the rule makes every run a crafter dropped on purpose a finding, whatever the record's `how:` says. That costs a fix pass for nothing, or a proofer that reads the two lines as two rules and passes over the drop rule. Neither prompt line says which account holds for a merge the crafter resolved.

The frame foresaw that #825 would build after this work and add the dropped hunk's account to the merge record. H1's readers include "#825's work, which adds to the account" (`frame/design.md:87`). *Out, and why* item 4 says #825 "stands on this work's pass and record" (`:49`). Row 7 of *Alternatives considered* gives "#825 has a place for the resolver's account of a dropped hunk" as a reason (`frame/plan.md:33`), and *Overlap with the release* has #920 merge first (`:72`). #825 merged first and put the account in the merge commit's message. So no work item now owes the meeting, and it falls to this work, which is the later of the two. #1697's *Done when* has #920's stage tell the crafter to run `drops` and to write its account in the merge's message. Once that stands, `DROPS_OPEN` holds as written. The release that ships this pull request before #1697 ships the two lines as they are now. The orchestrator may weigh a `deferred #1697` close against the fix below.

The `git grep` above prints the statements of the rule that the account stands in the message. `merge-drops-lines.ts:27` and `:29` are the constant and its comment. `merge-drops-lines.test.ts:42` pins the constant's words. `docs/aicd.md:159` is the rule, and `docs/aicd.ko.md:159` is its Korean edition, which the search on the English words does not print. `role-bundle/skills/inspection/SKILL.md:133`, with its pin at `role-bundle-texts.test.ts:486`, is the pane's session, which writes the message itself and stays. The search is a sample of spellings (contract rules 12 and 19), so a statement in other words escapes it. `docs/aicd.md:156` says "the next round's prompt names what their merge dropped" of a role session, and it holds. The fix below covers the constant, its pin, the merge pass's `how:` line and the crafter's definition. `docs/aicd.md:159` and `docs/aicd.ko.md:159` are policy text that #825's frame wrote, and the operations on them go to this frame's `## Rule changes` by a correction row. The fix pass owes them too.

```ts
// apps/desktop/src/daemon/chain/merge-drops-lines.ts, DROPS_OPEN
export const DROPS_OPEN =
  "Merges among these commits dropped lines that the side they merged inserted. Each run below is a run of consecutive lines the merged commit inserted since the commit the two sides last shared that the merge's result does not hold, numbered in the merged commit's file, with each commit of the merged side that added one of its lines. Where each run went is the resolver's to say: in the merge commit's message quoted above its runs, or, for a merge the work item's crafter resolved, in the `how:` lines of its merge record named above, since that merge keeps the message git wrote. Judge each run against that account and the head: a run the head holds nowhere, and that the account does not say was dropped on purpose, is a finding.";

// apps/desktop/src/daemon/merge-pass-stages.ts:111, the `how:` line of the account's form
    "how: <what of each side the resolution keeps at that path, and where each line of the base's side it does not keep went, or why it was dropped, on one line>",

// apps/desktop/test/round-commits.test.ts, in "the runs of lines a merge dropped, in a round's prompt (#825)"
  it("names the merge record as the account of a run a merge the crafter concluded with `--no-edit` dropped (#920's A4, #825's A8)", async () => {
    // A conflict on one line, resolved to the branch's side, so the base's line is dropped.
    // Commit with `--no-edit`, as `mergePrompt` asks, then commit `trail/merges/merge-1.md`.
    // Expect the shown prompt to hold DROPS_OPEN, the record's MERGES_LINE, and the record's path.
  });
```

The case is described in comments because its repository needs a conflict, which the file's `history` helper does not make. The round's probe `test_tmp_round5.test.ts` makes one in the clone and can be the case's start. `merge-drops-lines.test.ts:42` changes with the constant. `crafter.md:315` gains the same clause as the `how:` line, and the case of `role-bundle-texts.test.ts` that pins the crafter's paragraph changes with it. `docs/aicd.md:159` takes this sentence after "quotes the merge commit's message, where the resolver's account stands": "For a merge the work item's crafter resolved, whose commit keeps the message git wrote, the account stands in the `how:` lines of its merge record, which the same prompt names." `docs/aicd.ko.md:159` takes the same sentence in Korean.

```aicd
verdict: deferred #1697
answer: A `should` after the chain round-3 to round-4 reached its third finding; the fix passes take open `must` findings alone from round 3 (`CLAUDE.md` *Review*). The crafter's account of a merge it resolved, in the merge commit's message where `DROPS_OPEN` reads it, is added to #1697, whose role sessions of the daemon's chain write that account in the merge's message before they commit.
```

## Confirmations

What matched: the change does what the issue asks as the owner narrowed it on 2026-12-21. The first *Done when* item now covers the merge of a cleared work item that waits for the base's tip, and the merge before a build goes to #1691 (`gh issue view 920`, *The cut*). The range changes no code of the pass, and the merged tree still has the pass hand that merge over: `merge-pass-stages.ts#mergeStage` and `daemon-merge-pass.ts#runMergePass`, read at the target. The merged tree also gives a verifying round after the crafter's merge both lines: the record's line from `mergeRecordsSince`, and the runs the merge dropped from `droppedBy`, as the probe showed. That the two lines disagree is finding 1.

What matched: the merge's resolution keeps both sides, as its message says. `git show --remerge-diff 8a7f229de` shows `roundPrompt` taking `dropped` and `merged`, its comment holding #825's paragraph and then this work's, `roundStage` keeping #825's `fork`, `read` and `droppedBy` and passing `merged: await mergeRecordsSince(...)`, and the test file importing `MERGES_LINE`, `MERGES_READ` and `DROPS_OPEN`. #825's own reading named no run that the merge dropped of what its base side inserted (`mergeDrops` on `8a7f229de`, *Probes*).

What matched: what worked before still works at the seams the resolution touches. The round broke each argument the resolution joined in `roundStage` in the clone. Without `merged:`, the case of A4 in `round-commits.test.ts` failed. Without `dropped:`, #825's case of A8 to A10 in the same file failed (*Probes*).

What matched: the tests protect the two sides the merge joined, each through its own case of `round-commits.test.ts`, as the two breaks show. No case holds the two lines together for one merge the crafter made. That gap belongs to finding 1, and its fix adds the case.

What matched: the records the range adds hold at the target. The row of `frame/plan.md` *Judgments of the run* on Q1 opens with no correction row's words, and it says the frame keeps its statements, so it corrects nothing and owes no such opening. It quotes the owner's words, which issue #920's section *The cut* quotes too. `frame/questions.md` Q1 reads answered by the owner with the default. The reworded row of `gaps.md` `## Not verified` (`b6fa42b33`) is closed in place. It says of the 13 test files the gate skipped whole only that what they reach stayed unrun, which answers the second reason of the withheld inspection. No row of `gaps.md` left the file.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` still holds the order of a chain's run. The range changed it only through the merge, which brought #825's three lines of `runRound`'s docstring and no unit, so it stands at 940 lines against 931 at the merge base.

`node scripts/file-sizes-notice.mjs --grew origin/release/next` also names `apps/desktop/src/daemon/record-blocks.ts` at 822 lines, 771 at the merge base. The range does not change that file, so round 1's `One subject:` line on it still holds, and this round weighs no notice of it.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` prints the same three lines as at round 4's target. The range changes none of the files they name, and the round read each line again at the target. `gated role-session-merge.test.ts:53` stands: it is H3's run, which only `role:run:merge` starts, by `describe.skipIf(!MERGE_RUN)` at `:53` and `OWLERY_ROLE_RUN === "merge"` at `:48`. `paired` of `gate-failure-record.test.ts:72` and `merge-record.test.ts:75` stands: the first calls `failureFile` and `failureNumber`, and the second calls `mergeFile`, `mergePassSubject` and `mergeNumber`, so the two hold different units. `unreached export merge-pass-world.ts:26 TITLES` stands: its own file reads it at `:46` and `:101`.

## Nits

| What differs | Location |
|---|---|
| The row of #825 says #920 merges first and that "#825's build reads and adds to this work's pass, record and prompt". #825 merged first (`2aa6a1669`), and its build added nothing to this work's pass or record. The behaviour this leaves is finding 1 | `frame/plan.md` *Overlap with the release* |
| H1 names "#825's work, which adds to the account" among the merge record's readers, *Out, and why* item 4 says #825 "stands on this work's pass and record", and row 7 of *Alternatives considered* says "#825 has a place for the resolver's account of a dropped hunk". #825 reads the merge commit's message, and neither the merge record nor H1's account | `frame/design.md` *Data & interfaces*, `frame/design.md` *Out, and why*, `frame/plan.md` *Alternatives considered* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the typecheck and the documents' leg at the merged tree. No broad run has read the tree since the merge of `2aa6a1669`, and this round ran none of them | `trail/gate.md`, whose run is at `ec69b4335`, before the merge | the orchestrator's broad run |
| Whether H3's run with real sessions (`pnpm --filter @owlery/desktop run role:run:merge`) is taken again at the merged tree. The merge changed the round's prompt that the run's proofer reads, and the run at `bdd90af8d` came before it | `gaps.md` `## Not verified`, the closed row of A11 | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_round5.test.ts`, in `<clone>/apps/desktop`. The probe makes a conflict on one line, resolves it to the branch's line, concludes with `git commit --no-edit`, commits `trail/merges/merge-1.md`, and prints the prompt `roundStage` writes for the verifying round | 1 passed. The merge's message read "Merge branch 'main' into work", `# Conflicts:` and the path. The prompt held the line of the merges the crafter resolved naming `merge-1.md`, then `DROPS_OPEN`, then the run `shared.txt`, line 4, "four, on the base", under that message |
| `node scripts/test-in-electron.mjs test/test_tmp_round5_drops.test.ts`, in `<clone>/apps/desktop`, calling `mergeDrops` on `8a7f229de` in a second clone in the round's scratch directory, since the suite's reach guard refuses a case that reads the repository it runs in | 1 passed: `merged` `2aa6a1669`, no run, no path not read, `why` null |
| A break of `build-stages.ts:391` in the clone with the `Edit` tool: `merged: await mergeRecordsSince(...)` removed, then `node scripts/test-in-electron.mjs test/round-commits.test.ts`; restored after | exit 1, 1 failed and 9 passed. The case that failed opens "names each merge record the head holds and the last round's target does not" (#920's A4) |
| A break of `build-stages.ts:391` in the clone with the `Edit` tool: `dropped: await droppedBy(worktree, read)` removed, then the same command; restored after | exit 1, 1 failed and 9 passed. The case that failed opens "names under the merge each run it dropped and quotes its message" (#825's A8, A9, A10) |
| `git grep -n -F -e "merge commit's message" -e "the message does not say" -e "resolver's account" -e "with that merge's message" HEAD -- apps docs ':(exclude)agentory'`, at `<root>` | printed `role-bundle/skills/inspection/SKILL.md:133`, `chain/merge-drops-lines.ts:27` and `:29`, `merge-drops-lines.test.ts:42`, `role-bundle-texts.test.ts:481` and `:486`, `docs/aicd.md:156` and `:159` |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next`, at `<root>`, with `origin/release/next` at `2aa6a1669` | named `apps/desktop/src/daemon/daemon-chain-run.ts` at 940 lines (931 at the merge base) and `apps/desktop/src/daemon/record-blocks.ts` at 822 (771) |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next`, at `<root>` | printed `gated` at `role-session-merge.test.ts:53`, `paired` of `gate-failure-record.test.ts:72` and `merge-record.test.ts:75`, and `unreached export merge-pass-world.ts:26 TITLES` |
