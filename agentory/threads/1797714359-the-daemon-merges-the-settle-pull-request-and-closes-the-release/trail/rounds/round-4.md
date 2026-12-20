# Review round 4: 1797714359-the-daemon-merges-the-settle-pull-request-and-closes-the-release

```aicd
target: 3d5517939, fixes 318e661d2..3d5517939
```

This round is a verifying round. It answers the two findings that round 3 closed. The fix diff is `51f2ee895`..`807ed23a4`, and `3d5517939` adds the close blocks to round 3's record. The range holds no merge of the base. The round read issue #1107 with `gh issue view 1107`, then `routing.md`, then round 3's record, then the fix diff and the code it calls, before it opened any other record of the work item. It carried from round 3 these coordinates: the three judges of a merge that read `inspected` (`chain/pull-request.ts#mergeOwed`, `release-close.ts#closeMergeOwed`, `release-settle.ts#settleMergeOwed`), and the requests that a read of the close asks. It re-derived every verdict at `3d5517939`.

## Findings

None.

## Confirmations

```aicd
confirms: round-3#1
```
What holds: `settleMergeOwed` (`apps/desktop/src/daemon/release-settle.ts:168-171`) now gives the unread sentence where `inspectionCheck` reads `passed` and the head is not inspected. It gives the sentence of no passing `inspection` otherwise. The branch matches `release-close.ts:223-225` and `chain/pull-request.ts:155-158` word for word, except the name of the pull request. In `github.ts#viewPullRequestUpdated` (`github.ts:473-490`), `inspected` is `described && inspectedIn(rollup)`, and `inspectedIn` is `inspectionCheckIn(rollup)?.state === "passed"`. So the new branch is reached exactly where the description was not read. The fix holds both cases. The unit case `release-settle.test.ts:110` holds the new sentence, and `:111` holds a failed `inspectionCheck` on the old sentence. The daemon case at `daemon-release-settle.test.ts:518-531` reaches the hold through the view. Its stand-in lists a commit status `inspection` of the state `SUCCESS` where `undescribed-91` stands (`:146`). The statuses read, `repos/owner/project/commits/<sha>/status`, falls to the stand-in's `*) exit 97` (`:154`), so the view reads the head not inspected and the verdict passed. The fix pass says it broke the seam, `mergeSettle` handing the view on without `inspectionCheck`, and that the daemon case then went red. The round read this as a claim. `mergeSettle` (`daemon-release-settle.ts:116-126`) passes `viewed` whole as `pullRequest`, so that replacement is the seam, and the claim's tests run both sides of it. The docstring (`release-settle.ts:139-149`) words the hold as an aside, "a head whose ... holding with the sentence ...". This is the same form as the docstring's earlier aside "a neutral or a skipped one letting the merge go", so "where all of those hold" does not count it as a condition of the merge. The class the `recurs:` line owed is listed in the close's `answer:`, and each path it names matches the unit's branches. A `neutral` verdict takes no sentence of its own here, and neither does it in `closeMergeOwed`. A draft holds before that check, and the settle's branch is no hotfix branch, so the settle's pull request does not reach that state. Read.

```aicd
confirms: round-3#2
```
What holds: the round counted the requests again from the code at `3d5517939`. A read of a closing release whose settle's merge waits on a read of the turn takes these requests. `followClose` takes the view of the release's pull request and its statuses read (`daemon-release-close.ts:281`, `github.ts:476-484`). The statuses read is taken because a pull request that declares no work item gets the status `inspection` as `success`. `merge` then calls `openClose`, which takes one page of `readPullRequestsInto` (`daemon-release-close.ts:233`). `startSettle` takes `findSettlePullRequest` (`daemon-release-settle.ts:75`). `mergeSettle` takes the view and its statuses read (`:117`), and `delegatedMerge` takes the five reads of the turn. That makes eleven requests, 330 an hour at a read every two minutes, which is under 350. `fetchTip` and `readSettleHead` call git and no API of GitHub. `readCheckEvents` asks GitHub nothing unless two check runs share a name (`pull-request-checks.ts:221-224`), and `readUnplaced` asks nothing unless a job was cancelled for want of a runner. So the comment's word "about" covers both. The base count of "about seven" for a closing release's own merge also holds. It is the view, its statuses read, the page of pull requests and the four reads of the turn, before the pages of reviews and the base read again. The comment's words at `daemon-release-close.ts:47` say both counts. `changelog.md:10` says "under 350" and names the statuses read. The finding's evidence was run again, `git grep -n "under 300\|nine at a read" -- apps docs agentory/threads/1797714359-the-daemon-merges-the-settle-pull-request-and-closes-the-release`. Before this record was written, it printed only `derive-limits.test.ts:230` and `:235`, whose "under 30000 ms" is another fact, `phase-2.md:26`, which is true of its own commit, and round 3's record. Executed and read.

What matched: `user-flow.md` nodes `read` and `viewSays` match the code at the target. The comment on node `read` names `daemon-release-close.ts#start`, `#storeChanged`, `#arm` and `#openClose`, which stand at `:107`, `:118`, `:154` and `:231`. Each of the first three queues a read of the close: at the daemon's start, at a change in the set of the release's merged work items, and at the timer. That takes in round 3's nit. Node `viewSays` names the unread hold in the order `settleMergeOwed` gives it, after the failed check and before no inspection that passed. Node `viewHolds` adds "in a result Owlery read as one that judged the work", which is `inspected`. Read.

What matched: the issue's ask still holds at the fix diff. Where the person gave Owlery the release's merge, the daemon merges the settle's pull request, and the fix only changes the sentence of one hold. What worked before still works. The fix leaves every other branch of `settleMergeOwed` and its order as they stood, and the rows of `release-settle.test.ts:101-115` before the new two are unchanged. The daemon case's other steps run as before once `undescribed-91` is dropped. Read.

What matched: the fix pass asked whether three commits titled `docs:` matter, and they do not. Those commits change code comments: `505ecd3c8` changes the comment on `RELEASE_CLOSE_EVERY_MS`, `807ed23a4` wraps `settleMergeOwed`'s docstring, and `585df68a6` names the hold in `changelog.md` and wraps that docstring. None of the three changes an executable line, so `docs:` names what they change. The title of `585df68a6` names the changelog alone, but that is history and no reader acts on it. The work item's pull request merges into the release branch by squash (`docs/roadmap.md:139`), under the title whose prefix `frame/plan.md:80` sets as `feat:`. So the branch's own commit titles do not reach the release branch, the release notes or the version. No workflow and no script of the repository reads a commit's title. A search of `.github`, `scripts` and `apps/desktop/scripts` for a commit-title pattern or `commitlint` printed nothing. The chain check reads each close's `fixed <commit>` by the paths it touches, and both closes name a commit that touches a path of their `location:`. A pushed commit is never amended (`CLAUDE.md`), so no rewrite is owed either. Executed and read.

What matched: the fix diff's seams are `mergeSettle`'s hand-over of the view to `settleMergeOwed` and the daemon case's stand-in for the statuses read. The fix pass's break of the first is read as a claim above. The second is the case's own input, and the round read it. The round ran no break. Read.

`node scripts/file-sizes-notice.mjs --grew origin/release/v0.13.0` printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines, so no file is judged for its subject.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.13.0` printed the same five lines as in round 3. The round gives one line for each:

- `paired bodies 12 tokens` at `view-settings.test.ts:87` and four others. Each case pins its own constant with one `toBe`, so the cases share a shape and no fact. The case stands.
- `paired bodies 28 tokens` at `view-settings.test.ts:66` and seven cases of other files. Each case pins its own function's text with `toBe`. The case stands.
- `paired bodies 52 tokens`, `release-close.test.ts:154` and `release-settle.test.ts:91`. They hold `closeMergeOwed` and `settleMergeOwed`, two functions whose conditions differ by the settle's head and the view's state. The case stands.
- `paired titles 18/24`, `release-close.test.ts:159` and `release-settle.test.ts:101`. They hold the holds of two separate functions. Each case now holds the unread sentence of its own function, so the pair matches as the two judges do. The case stands.
- `paired titles 19/27`, `release-close.test.ts:154` and `release-settle.test.ts:91`. This is the pair of the third line, and it stands for the same reason.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Owlery's merge of a settle's pull request and of a release's pull request on GitHub (A1, A13), which no party of the run can take, with the check's verdict posted as a commit status. | `agentory/threads/1797714359-the-daemon-merges-the-settle-pull-request-and-closes-the-release/gaps.md` | a person, as `frame/questions.md` Q1 gives it |
| The suite as a whole with the typecheck, at the target. The round ran no test file, so the label stays `unverified`. | `agentory/threads/1797714359-the-daemon-merges-the-settle-pull-request-and-closes-the-release/gaps.md` | the orchestrator, by the broad run now under way |

## Probes

| Command | Result |
|---|---|
| none | The round ran no probe and no break. Reading settled both closes, and the fix pass's break of the one seam was read as a claim. |
