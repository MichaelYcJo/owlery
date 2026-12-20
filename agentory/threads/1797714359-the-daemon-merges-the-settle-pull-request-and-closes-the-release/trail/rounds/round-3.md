# Review round 3: 1797714359-the-daemon-merges-the-settle-pull-request-and-closes-the-release

```aicd
target: 318e661d2, fixes 6f85675ff..318e661d2
```

This round is the verifying round that the merge of the base `93c322b9e` owes. That merge took #1640 (pull request #1663), which makes the check post its verdict as the commit status `inspection`, and makes the daemon read that status. Round 2 closed no finding, so no `confirms:` line is owed. The code this round reviews is the branch's own commits of the range, which `git log --no-merges 6f85675ff..HEAD ^origin/release/v0.13.0` lists (`7978123d4`, `77c7e6eb0` and `318e661d2`, all records), and the merge's resolution, which `git show 93c322b9e` prints. The round holds this work's diff, and the records a later step acts on, against the tree as merged. Every verdict below was reached at `318e661d2`.

The round read issue #1107 with `gh issue view 1107`, then `routing.md`, then round 2's record, then the merge's resolution and the code of #1640 that this work's merges call, before it opened any other record of the work item. It carried from rounds 1 and 2 the coordinates of H1 to H3 and of the two merge paths (`release-merge.ts`, `daemon-release-settle.ts#mergeSettle`, `daemon-release-close.ts#merge`). It re-derived every verdict on the units that #1640's reading reaches.

## Findings

### 1. Where Owlery cannot read the description of the status `inspection`, the settle's merge tells the person that GitHub lists no passing `inspection`

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/release-settle.ts:164`, `apps/desktop/src/daemon/release-settle.ts:130-152`, `apps/desktop/test/release-settle.test.ts:101-109`
evidence: executed `git grep -n -F "pullRequest.inspected" -- apps/desktop/src`; executed `git grep -n -F "judged the work" -- apps/desktop/src apps/desktop/test docs`; read `apps/desktop/src/daemon/release-close.ts:223-225`, `apps/desktop/src/daemon/chain/pull-request.ts:155-158`, `apps/desktop/src/daemon/github.ts:473-487`, `apps/desktop/src/shared/protocol-github.ts:16-32`, `docs/architecture.md:462`
recurs: round-1#1
```

Why it matters: the unit is `settleMergeOwed`, which this work added. Round 1's finding 1 also stood in this function. #1640 changed how a view reads the head (`github.ts:473-487`). Where the rollup lists the commit status `inspection` in the state `SUCCESS`, the view reads that status's description with one more call. Where that call fails or lists no such status, the view gives `inspected: false` while `inspectionCheck.state` reads `passed`. #1640 gave this state a sentence of its own in the two other judges of a merge. `git grep -n -F "pullRequest.inspected"` lists three judges: `chain/pull-request.ts:155`, `release-close.ts:223` and `release-settle.ts:164`. The first two answer "Owlery could not read from GitHub whether the check inspection on the head of … judged the work, so it does not merge it until a later read does." The settle's judge at `release-settle.ts:164` does not. It answers "GitHub lists no check inspection that concluded SUCCESS on the head of the settle's pull request #…". That is false in this state, since GitHub lists the status `inspection` as `success` there. `docs/architecture.md:462`, as the merge left it, says that the work item's row then says "Passed", and that Owlery's merge and the close of a release hold until a later read gives the description. So the release's row names a hold that does not stand. A person who opens the pull request on GitHub finds `inspection` green. The merge itself holds, which is right: the defect is the sentence alone. `git grep -n -F "judged the work"` printed the two other judges and their cases (`pull-request-owed.test.ts:176`, `release-close.test.ts:169`), and nothing for the settle. So no case holds the settle's sentence for this state.

The fix covers the judge, its docstring and its case. Each other statement the search printed already holds the fact. `user-flow.md:36` (node `viewSays`) names the view's holds in its own words. It is a record no later step acts on, so the fix does not owe it, though the node can gain the new hold.

```ts
// apps/desktop/src/daemon/release-settle.ts, in place of line 164
  if (pullRequest.checks !== "passed" || !pullRequest.inspected) {
    // A status `inspection` that reads `success` and whose description the view could not read, as `release-close.ts#closeMergeOwed` holds it (#1640).
    if (pullRequest.inspectionCheck?.state === "passed") return held(`Owlery could not read from GitHub whether the check ${INSPECTION_CHECK} on the head of ${named} judged the work, so it does not merge it until a later read does.`);
    return held(`GitHub lists no check ${INSPECTION_CHECK} that concluded SUCCESS on the head of ${named}, so Owlery does not merge it.`);
  }

// apps/desktop/src/daemon/release-settle.ts, the docstring of settleMergeOwed, after "the check `INSPECTION_CHECK` concluded `SUCCESS` among them,"
 * a head whose `INSPECTION_CHECK` reads `passed` and that is still not
 * inspected, as where `github.ts#viewPullRequestUpdated` could not read a
 * status's description, holding with the sentence that Owlery could not read
 * whether the check judged the work,

// apps/desktop/test/release-settle.test.ts, after line 108
    expect(held({ inspected: false, inspectionCheck: { state: "passed", link: null } }, false)).toEqual({ owed: false, says: "Owlery could not read from GitHub whether the check inspection on the head of the settle's pull request #91 judged the work, so it does not merge it until a later read does." });
    expect(held({ inspected: false, inspectionCheck: { state: "failed", link: null } }, false)).toEqual({ owed: false, says: uninspected });
```

```aicd
verdict: fixed 807ed23a4
answer: The finding holds, and the paste-ready fix was read against `settleMergeOwed`'s inputs and applied in `51f2ee895`: the branch where `inspectionCheck` reads `passed` and the head is not inspected now holds with the sentence `release-close.ts#closeMergeOwed` and `chain/pull-request.ts#mergeOwed` give it, the docstring names that hold (wrapped in `807ed23a4`), and the two lines of the paste-ready case stand in the case "holds, with the sentence of the first that does not hold" of `release-settle.test.ts`; the one-line code comment of the paste-ready fix was left out, since the docstring states the same hold. The case was seen red against the code before this pass with `agentic red --from 73e8a80f8 --tests "env OWLERY_BACKGROUND=1 pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs test/release-settle.test.ts" apps/desktop/src/daemon/release-settle.ts`, which printed `agentic red: red (exit 1 with the paths as 73e8a80f8 holds them, exit 0 at HEAD 51f2ee895 ...)`, its failing line the new `could not read from GitHub` expectation. Mutation claim, over the new branch of `release-settle.ts#settleMergeOwed`, under `test/release-settle.test.ts`: `inspectionCheck?.state === "passed"` replaced by `inspectionCheck !== undefined`, by `false` and by `true` gave 3 mutants, 3 red, 0 SURVIVED. Seam break, `daemon-release-settle.ts#mergeSettle` handing `settleMergeOwed` the view with `inspectionCheck` taken out (`pullRequest: { ...viewed, inspectionCheck: undefined }`), under `test/daemon-release-settle.test.ts` and `test/release-settle.test.ts`: it SURVIVED at `51f2ee895`, since every daemon case gave its `gh` stand-in `inspection` as a check run, so `e313bcce8` gave the stand-in a commit status `inspection` of the state `SUCCESS` whose statuses read exits 97, where `undescribed-<number>` stands, and added that step to the case "asks no merge while a check runs at the head and while Owlery could not read whether the check inspection judged the work"; the same break then went red at line 528, where the release's row read "GitHub lists no check inspection that concluded SUCCESS on the head of the settle's pull request #91", and the step was also seen red against `73e8a80f8` with `agentic red` over `apps/desktop/src/daemon/release-settle.ts` under `test/daemon-release-settle.test.ts`, failing at the same line. The class of the unit, by the `recurs:` line, read from `settleMergeOwed`'s code at HEAD: entered with `reads` null or given, it ends held where the view reads merged or closed (case "holds with no read of GitHub where the view reads the settle's pull request merged or closed"), held for the base, the draft, a check that runs, a failed check, a passed `inspection` whose description was not read, any other head not inspected or not passed (`inspected` false, `checks` `none`, `inspectionCheck` failed), and a head that is no settle's commit (case "holds, with the sentence of the first that does not hold"), answers `read` with `reads` null and owes the merge with the reads' method (case "asks for the reads of GitHub only once every other condition holds"), and holds for a request for changes, a reviews read that failed, no method, the base's tip and the runs (case "holds for a request for changes before the method"); a neutral `inspection` is told apart by no branch of the unit, as by none of `closeMergeOwed`, and the settle's pull request reaches it in no state, since a draft holds before it and the settle's branch is no hotfix branch. The finding's evidence run again after the last fix commit: `git grep -n -F "pullRequest.inspected" -- apps/desktop/src` prints the three judges, `chain/pull-request.ts:155`, `release-close.ts:223` and `release-settle.ts:168`, each of which now holds the unread description with its own sentence; `git grep -n -F "judged the work" -- apps/desktop/src apps/desktop/test docs` prints those judges, their cases and the settle's new docstring, case and daemon case, and nothing in `docs`, whose statement of the hold at `docs/architecture.md:462` names no sentence and stands. `changelog.md:6` now says that the release's row names this hold, since it changes what a person reads, and node `viewSays` of `user-flow.md` names it, its decision node `viewHolds` saying that the check's result is read as one that judged the work. The narrow set at `807ed23a4`, `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/release-settle.test.ts test/daemon-release-settle.test.ts` from `apps/desktop`, executed: 2 files, 37 tests passed. The typecheck and the rest of the suite are the orchestrator's broad run, unverified here.
location: `apps/desktop/src/daemon/release-settle.ts:168-171`, `apps/desktop/test/release-settle.test.ts:110-111`, `apps/desktop/test/daemon-release-settle.test.ts:75-78`, `apps/desktop/test/daemon-release-settle.test.ts:146-147`, `apps/desktop/test/daemon-release-settle.test.ts:518-531`, `agentory/threads/1797714359-the-daemon-merges-the-settle-pull-request-and-closes-the-release/changelog.md:6`, `agentory/threads/1797714359-the-daemon-merges-the-settle-pull-request-and-closes-the-release/user-flow.md:35-36`
```

### 2. The count of a read's requests on `RELEASE_CLOSE_EVERY_MS` and in the changelog misses the status read that #1640 adds to each view

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-release-close.ts:47`, `agentory/threads/1797714359-the-daemon-merges-the-settle-pull-request-and-closes-the-release/changelog.md:10`
evidence: executed `git grep -n "under 300\|nine at a read" -- apps docs`; read `apps/desktop/src/daemon/github.ts:473-480`, `apps/desktop/src/daemon/daemon-release-settle.ts:113-118`, `agentory/threads/1797714359-the-daemon-merges-the-settle-pull-request-and-closes-the-release/trail/phases/phase-2.md:26`
```

Why it matters: *Scope* item 6 has this comment count a read's requests against the person's 5,000 requests an hour (G13). A later reader, such as a framer who sets the close's interval, sets numbers from it. Phase 2 counted nine requests at a read in which the settle's merge reaches its turn, 270 an hour, and the comment says "under 300". The settle's view is one of those nine (`daemon-release-settle.ts:113`). Since #1640, that view asks GitHub once more for the head's commit statuses wherever the rollup lists `inspection` as `SUCCESS` (`github.ts:473-480`). That holds on every read that reaches the turn, since the turn is reached only where the head reads inspected. So the read asks ten, which is 300 an hour at a read every two minutes, and "under 300" no longer holds. The view of the release's pull request takes the same extra call on its own reads. The changelog copies the bound into the release's notes.

```ts
// apps/desktop/src/daemon/daemon-release-close.ts:47, the sentences from "While the settle's pull request" to the end of the comment
While the settle's pull request of a release is open and Owlery holds the release's merge, a read asks two more, the settle's pull request found and read, and one more where GitHub lists the commit status `inspection` as `success` at its head, whose description the view reads (`github.ts#viewPullRequestUpdated`, #1640). Where the settle's merge is owed on every other condition, it asks the five reads of its merge's turn too, its reviews on one page (#1107's H3). So a closing release whose settle's merge waits on a read of the turn asks about ten at a read. A release read every two minutes then asks under 350 of the person's 5,000 requests an hour (`frame/design.md` G13 of #1107, G10 of #1436). */
```

```text
changelog.md:10, the end of the bullet's last sentence, in place of "under 300 of the person's 5,000 requests an hour at a read every two minutes.":
under 350 of the person's 5,000 requests an hour at a read every two minutes.
```

```aicd
verdict: fixed 585df68a6
answer: The finding holds, and the count was taken again from the code at HEAD rather than from the paste-ready fix, whose "about ten" left out the status read of the release's pull request's view. A closing release whose settle's merge waits on a read of the turn asks: the release's pull request's view (`daemon-release-close.ts#followClose`), its read of the head's commit statuses where GitHub lists `inspection` as `success` there (`github.ts#viewPullRequestUpdated`, which a pull request that declares no work item gets as `Not judged: no work item is declared`), one page of the pull requests into the branch (`openClose`), the settle's pull request found (`startSettle`), its view and its statuses read (`mergeSettle`, always where the turn is reached, since the turn needs the head inspected), and the five reads of the turn (`release-merge.ts#delegatedMerge`): eleven, 330 an hour at a read every two minutes. The comment on `RELEASE_CLOSE_EVERY_MS` now says so in `505ecd3c8`, with the closing release's base count moved from about six to about seven for the same status read and "under 350"; `changelog.md:10` says "under 350" there and, in `585df68a6`, names the statuses read among what a read asks. The finding's evidence run again after the last fix commit: `git grep -n "under 300\|nine at a read" -- apps docs` prints only `apps/desktop/test/derive-limits.test.ts:230` and `:235`, whose "under 30000 ms" is another fact and stands. Two phase records state the old counts and stay as they read, being true of their own commits: `trail/phases/phase-2.md:26` (nine at a read, 270 an hour, "under 300"), written before the merge of #1640 into the branch, and `trail/phases/phase-1.md:28` (about six, "under 250"); HEAD holds eleven and "under 350". `frame/design.md` G13 states no number and stands. No test reads the comment, so no case was written; the narrow set is finding 1's.
```

## Confirmations

What matched: the change does what the issue asks at the merged tree. The settle's merge and the close's merge read the head inspected the way #1640 reads it. Both judge the pull request from `viewPullRequest` (`daemon-release-settle.ts:113`, `daemon-release-close.ts:281`), whose `inspected` and `inspectionCheck` now come from the status `inspection` where one stands, and from the newest check run otherwise (`pull-request-checks.ts#inspectionCheckIn`). Both merge with `--match-head-commit` at the head that view read (`release-merge.ts`). The close's judge is the base's `closeMergeOwed`, which this work does not change, and the close passes the view whole, `inspectionCheck` among it (`daemon-release-close.ts:337`). The settle's judge reads the same two fields, with finding 1's sentence excepted. Read.

What matched: what worked before still works. A pull request that declares no work item, as the settle's and the release's do, gets the status `inspection` as `success` with the description "Not judged: no work item is declared" (`chain_check.py:3279`, `:3392`, and `STATES` at `:3316`). That title is not among `NEUTRAL_TITLES` (`pull-request-checks.ts`), so the view reads it passed and inspected, and the merge goes on as H3 gives it. Had #1640 counted that title as neutral, neither merge of the close would ever go. Executed `grep -n "NOT_JUDGED_TITLE\|NEUTRAL" pr-check/skills/code-review/scripts/chain_check.py`, and read `pull-request-checks.ts`.

What matched: the merge's resolution keeps both sides of item 7 in `docs/aicd.md` and `docs/aicd.ko.md`. A word diff of item 7 between the branch before the merge (`7978123d4`) and the target prints exactly the words #1640 changed between `c496169b6` and `a316e7ff3`: the status `inspection` titled as a neutral result, and the reading of the check by its commit status. This work's sentences on the settle's merge stand unchanged beside them. Executed `git diff --no-index --word-diff=plain` over item 7 at the four commits, in the round's scratch folder.

What matched: the range touches no seam of this work's code. Its own commits change records alone, and the merge's resolution changes `docs/aicd.md` and `docs/aicd.ko.md` alone. The seam that the merged tree adds into this work's path, `settleMergeOwed`'s read of `inspected`, is held by phase 2's mutant that took the read of the check `inspection` out (`trail/phases/phase-2.md:65`), read as a claim. Read.

What matched: the nodes and conditions of `user-flow.md` (`77c7e6eb0`) match the code at the target. The order `others`, `found`, `who` is `settleStep`'s (`release-settle.ts:120-127`). The order `state`, `fetch`, `viewHolds`, `head` is `mergeSettle`'s, since `readSettleHead` fetches before `settleMergeOwed` judges, and a fetch that throws gives the close's sentence of a failed read. `turnReads` names the holds in `settleMergeOwed`'s order: reviews, method, tip, runs. `baseAgain`, `mergeCall`, `after` and the release's part match `release-merge.ts` and `closeSays`. Node `viewSays` lacks finding 1's hold, and node `read` is a nit below. Read.

What matched: the row of 2026-12-20 that gives the title the prefix `feat:` holds. The work gives Owlery an act it did not take: the merge of a settle's pull request. The issue's title takes `feat:` too. The row does not say a frame sentence no longer holds, so it owes no correction row's words. Read `frame/plan.md:80` and `gh issue view 1107`.

`node scripts/file-sizes-notice.mjs --grew origin/release/v0.13.0` printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines, so no file is judged for its subject.

One line for each line that `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.13.0` printed. The lines are round 2's, since the range adds and changes no case:

- `paired bodies 12 tokens` at `view-settings.test.ts:87` and four others. Each case pins its own constant with one `toBe`, so the shared shape holds no shared fact. The case stands.
- `paired bodies 28 tokens` at `view-settings.test.ts:66` and seven cases of other files. Each pins its own function's text with `toBe`. The case stands.
- `paired bodies 52 tokens`, `release-close.test.ts:154` and `release-settle.test.ts:91`. They hold `closeMergeOwed` and `settleMergeOwed`, two functions whose conditions differ by the settle's head and the view's state. The case stands.
- `paired titles 18/24`, `release-close.test.ts:159` and `release-settle.test.ts:101`. They hold the holds of the same two separate functions. Since #1640, the close's case also holds the sentence of a description Owlery could not read, and the settle's lacks it, which finding 1 names. The case stands, and the fix adds that line to it.
- `paired titles 19/27`, `release-close.test.ts:154` and `release-settle.test.ts:91`. This is the pair of the third line, and it stands for the same reason.

The daemon cases of the settle and of the close give `inspection` to their `gh` stand-ins as a check run, the form of an earlier release's check, which `inspectionCheckIn` still reads (`daemon-release-settle.test.ts`, `daemon-release-close.test.ts`; `grep -c StatusContext` printed 0 for each). #1640's own cases in `pull-request.test.ts` hold the status form of the view that both merges call, so this is no gap of this work.

## Nits

| What differs | Location |
|---|---|
| Node `read` says the close is read "at a timed read". The settle's rule of `docs/architecture.md` also has the daemon read the close at its start and after it records a work item of the release merged. | `agentory/threads/1797714359-the-daemon-merges-the-settle-pull-request-and-closes-the-release/user-flow.md:11` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Owlery's merge of a settle's pull request and of a release's pull request on GitHub (A1, A13), which no party of the run can take, now with the check's verdict posted as a commit status. | `agentory/threads/1797714359-the-daemon-merges-the-settle-pull-request-and-closes-the-release/gaps.md` | a person, as `frame/questions.md` Q1 gives it |
| The suite as a whole with the typecheck, at the merged tree. The round ran no test file, so the label stays `unverified`. | `agentory/threads/1797714359-the-daemon-merges-the-settle-pull-request-and-closes-the-release/gaps.md` | the orchestrator, by the broad run |

## Probes

| Command | Result |
|---|---|
| none | The round ran no probe and no break. Reading settled both findings, and the range touches no seam of this work's code. |
