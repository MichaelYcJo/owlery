# Review round 1: 1797457410-skipped-check-stored-as-passed

```iadd
target: 047f41e76 against origin/release/v0.10.0
```

This is the first round, so no fact is carried from an earlier one. Every verdict below was reached at `047f41e76`. Stage 1 read issue #1375 through `gh issue view 1375`, the diff against `origin/release/v0.10.0` and the code it calls, before any record of the work item other than `routing.md`.

## Findings

### 1. The line and the view say "Checks skipped" for a pull request whose checks passed, where 50 or more of its checks were skipped

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/renderer/view/line.ts:66-75`, `apps/desktop/src/renderer/view/line.ts:89`, `apps/desktop/src/renderer/view/facts.ts:283`, `apps/desktop/src/daemon/pull-request-checks.ts:99`, `apps/desktop/test/view-line.test.ts:734`
evidence: executed `esbuild <scratch>/test_tmp_kept_list.ts --bundle --platform=node --format=cjs` then `node <scratch>/probe.cjs` (row 1 of `## Probes`); executed `git grep -n -F -e "Checks skipped" -e "count of them is whole" -e "where none passed" -- apps docs agentory/threads/1797457410-skipped-check-stored-as-passed`; read `apps/desktop/src/daemon/pull-request-checks.ts:100-117`
```

Why it matters: `checksOf` keeps at most 50 checks (`CHECKS_KEPT`), and it lists the skipped ones before the passed ones (`pull-request-checks.ts:100`). `checksPassedSays` decides "Checks skipped" from the kept list alone (`line.ts:74`: `skipped === list.length`). Where GitHub skipped 50 or more checks of a pull request and passed others, every kept check is skipped. The line's second row and the view's result then both say "Checks skipped", which tells the person that nothing ran, while checks did run and pass. The probe read 50 skipped and 1 passed as `checks=passed kept=50 listCount=51 says="Checks skipped"`, and 60 skipped and 10 passed the same way. The comment at `pull-request-checks.ts:99` claims the order makes "the line's count of them … whole". That holds only while 50 or fewer are skipped.

The build does what `frame/design.md:79` (S6) states: "Where no kept check passed, both say 'Checks skipped'". The row of `frame/plan.md` *Alternatives considered* that opens "The kept checks are listed failed, pending, skipped, then passed" weighed only the count past 50, and not this sentence. So the fix needs a correction row on S6 as well as the code change. The case is rare, since it takes 50 skipped jobs on one pull request, but the words are wrong whenever it happens. No case holds a cut list, so nothing would fail if the words changed.

The search above found these statements of the rule: `line.ts:66-69` and `line.ts:74`, `facts.ts:208` and `facts.ts:283`, `pull-request-checks.ts:99`, `view-line.test.ts:734-740`, `frame/design.md:79` and `changelog.md:6`. It searches for words, so it is a sample: a statement of the rule written in other words would escape it. The snippet below covers the code and its case. The correction row of S6 and the changelog bullet are left to the orchestrator and the fix pass.

```ts
// apps/desktop/src/renderer/view/line.ts
/**
 * What a result `passed` says of the kept checks, `listCount` being how many
 * GitHub listed: "Checks passed" where none is skipped, "Checks passed, 2
 * skipped" where some are and one passed, "Checks skipped" where every check
 * GitHub listed was kept and skipped, and "50 or more checks skipped" where
 * every kept check is skipped but the daemon kept fewer than GitHub listed,
 * since the checks it left out may have passed.
 */
export function checksPassedSays(list: readonly PullRequestCheck[], listCount: number): string {
  const skipped = list.filter((check) => check.state === "skipped").length;
  if (skipped === 0) return "Checks passed";
  if (skipped < list.length) return `Checks passed, ${String(skipped)} skipped`;
  return list.length === listCount ? "Checks skipped" : `${String(skipped)} or more checks skipped`;
}
// line.ts:89
  return pullRequest.checks === "passed" ? checksPassedSays(pullRequest.list, pullRequest.listCount) : "Pull request open";
// facts.ts:283
  const checks = { none: "No checks", pending: "Checks running", passed: checksPassedSays(pullRequest.list, pullRequest.listCount), failed: `${counted(failed, "check", "checks")} failed` }[pullRequest.checks];
// pull-request-checks.ts:99
/** The order the kept checks are listed in: the failed ones first, so the first the line names is among the kept, then the pending ones, then the skipped ones, so the line's count of them is whole wherever 50 or fewer are skipped. */
// view-line.test.ts, in the case at :734: a list cut at 50 with every kept check skipped
    const cut = with_({ checks: "passed", list: Array.from({ length: 50 }, (_, index) => skipped(`skipped-${String(index)}`)), listCount: 51 });
    expect([cut].map(said)).toEqual(["50 or more checks skipped"]);
    expect(pullRequestFacts(cut)?.checks).toBe("50 or more checks skipped");
```

Another fix has the daemon store the count of skipped checks across the whole rollup on the pull request. That gives an exact count, but it changes H2 and the store's shape. Choosing between the two is the orchestrator's call.

```iadd
verdict: fixed 7e03c7af2
answer: `checksPassedSays` takes `listCount` (`line.ts`, called from `line.ts#pullRequestSays` and `facts.ts#pullRequestFacts`) and says "N or more checks skipped" where every kept check is skipped and the daemon kept fewer than GitHub listed, the first fix of the finding, with H2 and the store unchanged. S6 of `frame/design.md` is rewritten in place and a correction row in `frame/plan.md` *Judgments of the run* states it. The comment of `LISTED_FIRST`, the docstring of `checksPassedSays`, the type comment of `PullRequestFacts.checks` and the bullet of `changelog.md` say the same. Seen red: the new lines of the `logic` case in `test/view-line.test.ts` failed against the old words with "expected 'Checks skipped' to be '50 or more checks skipped'". `agentic mutate` on `line.ts` (the equality with `listCount` made true, the `<` made `<=`, the call passing the kept count, the words made "Checks skipped") gave 4 red, and on `facts.ts` (the call passing the kept count) 1 red, 0 SURVIVED. Kept items of the replaced words: no skipped check, some skipped, and every one skipped with the whole list kept, each held by the cases that passed before the change. A sample, not a class: other statements of "where none passed" were searched by `git grep -i "none passed|no kept check passed|where no.*passed"`, which printed only the test titles, the changelog and the design, all now corrected.
```

### 2. The window still says Owlery merges "once every check has passed", but the merge now goes ahead with checks the view shows as "Skipped"

```iadd
severity: should
kind: frame gap
location: `apps/desktop/src/renderer/view/route.ts:48`, `apps/desktop/src/shared/protocol-release.ts:249-251`, `apps/desktop/src/daemon/chain/pull-request.ts:85-87`
evidence: executed `git grep -n -E "every check (of its pull request )?has passed|every check GitHub lists passed" -- apps/desktop/src`; read `apps/desktop/src/shared/protocol-release.ts:256-265`, `docs/architecture.md:498`, `docs/iadd.md:244`
```

Why it matters: the hint under the destination choice says "Owlery merges the pull request into … once its inspection is cleared at its head and every check has passed" (`route.ts:48`). The release dialog's answer says "… once every check of its pull request has passed, Owlery's inspection among them" (`protocol-release.ts:250`). Before this change those words matched the view, which drew a skipped job as "Passed". After it, the view draws "Skipped" on a row, and Owlery still merges, as S3 requires. A person who reads the hint and then sees "unit: Skipped" will expect the merge to wait, and it will not. The change wrote "has passed or was skipped" into `docs/iadd.md:244` and `docs/architecture.md:498` for the same fact, so only the window's own sentences still state the old one. The docstring of `mergeOwed` (`chain/pull-request.ts:85-87`, "every newest run of every check GitHub lists passed") states it too, for the next person who edits the code.

This is a gap in the frame, not in the build. *Scope*, Out takes the two sentences said while a check runs (`chain/pull-request.ts:133`, `release-close.ts:207`) out of the work, and G4's search did not print these three. The frame neither decides them nor leaves them to the build. Two readers break on them: the person who reads the hint, and the open releases. `releaseMergeWords` is not wording alone. `releaseMergeOf` (`protocol-release.ts:265`) reads a stored answer as Owlery's only where its words equal the current label, and `docs/architecture.md:498` reads any other answer as the person's and asks again. So a change of that label takes the merge away from Owlery for every release that is open when the build lands, until the person answers again.

```text
The choice the frame leaves open:
- route.ts:48, the destination hint: keep "every check has passed", or say "every check has passed or was skipped", as docs/iadd.md item 7 now says. Its cases are view-route.test.ts:47 and :50, and work-item-form.test.ts:754.
- protocol-release.ts:250, the release's merge answer: change it, and accept that each open release asks again who merges (docs/architecture.md:498), or keep it and state in the frame why it stays. Its cases are view-release.test.ts:96 and :113.
- chain/pull-request.ts:85-87, mergeOwed's docstring: name the skipped checks with the passed ones, as checksOf's docstring does.
```

```iadd
verdict: fixed 7e03c7af2
answer: Done for two of the three. The destination hint of `route.ts` now says "every check has passed or was skipped", with its three cases (`view-route.test.ts` twice, `work-item-form.test.ts`) changed to the same words, and the docstring of `mergeOwed` in `chain/pull-request.ts` says "passed or was skipped". `releaseMergeWords` is left: `releaseMergeOf` reads a stored answer as Owlery's only where its words equal the current label, so any new label makes every release open at the landing ask again who merges (`docs/architecture.md` *State lives in three places*), and keeping the old words readable needs a second name, a constant the frame does not name, which waits for the framer's fold. A row of `gaps.md` `## Not done` names it. The two sentences said while a check runs stand as `frame/design.md` *Scope*, Out says. `test/view-route.test.ts` ran green. `test/work-item-form.test.ts`, an app-layer file whose one string changed, waited for the launcher's slots and did not run, so its case is unverified and the orchestrator's broad run answers it.
```

### 3. Phase 2's row of `frame/plan.md` *Phases* has lost its Status cell, so `agentic path` stops reading the table

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1797457410-skipped-check-stored-as-passed/frame/plan.md:37`
evidence: executed `agentic path agentory/threads/1797457410-skipped-check-stored-as-passed` at the worktree's top; executed `git show 6bedc03bb -- agentory/threads/1797457410-skipped-check-stored-as-passed/frame/plan.md`
```

Why it matters: phase 2's row has four cells where the header has five. The phase's closing commit `6bedc03bb` wrote ` be742fea2 |` over the end of the *Verified by* cell and its empty Status cell `| |`. The correction `047f41e76` rewrote the cell and kept that shape. `agentic path` refuses the row: "has a `Phase | Stands on | Delivers | Verified by | Status` table that stops at `| 2 | nothing | …`, which is not a 5-cell row … every row below it would go unread". It then draws the step "phases not read". `agentic pr-body` composes the body's path from the same reader. So the pull request body, the inspector and the settle would read phase 2 as having no closing commit.

```text
frame/plan.md:37, the end of the row:
… so the `logic` case of `test/view-line.test.ts` holds the line's words. | be742fea2 |
```

```iadd
verdict: fixed 7e03c7af2
answer: Phase 2's row of `frame/plan.md` *Phases* now ends `... holds the line's words. | be742fea2 |`, five cells. `agentic path agentory/threads/1797457410-skipped-check-stored-as-passed` at the worktree's top, run after the fix, draws phase 1 and phase 2 as steps, with the judgment, the frame change, round 1 and fix 1 after them, and no "phases not read".
```

## Confirmations

What matched: the change does what issue #1375 asks. `checkOf` reads a completed `CheckRun` concluded `SKIPPED` as `skipped` (`apps/desktop/src/daemon/pull-request-checks.ts:37`). The store's reader takes the state (`apps/desktop/src/daemon/github.ts:753`). The view draws such a row as "Skipped" (`apps/desktop/src/renderer/view/facts.ts:222`). The case of `apps/desktop/test/pull-request-checks.test.ts:16-23` reads checks with a skipped job. All of this was read.

What matched: what worked before still works. The pull request's result keeps its four values, and a skipped check counts with the passed ones (`pull-request-checks.ts:115`). So `mergeOwed` (`chain/pull-request.ts:133-136`), the release's close (`release-close.ts:207-210`), the line's state (`shared/line-state.ts:95-96`) and the failed-check events (`check-failures.ts:52-53`, which take `failed` alone) read what they read before. `inspectedIn` reads the raw rollup and still refuses a `SKIPPED` inspection. A store an earlier build wrote holds no `skipped` and is read as written. A daemon of an earlier build keeps a store this build wrote aside and loses nothing, which is the rule of `docs/architecture.md:325` for a file a later build wrote. All of this was read.

What matched: the tests protect the change. Each seam the diff touches has a break that phase 2 claims went red: `checkOf` and the order in `checksOf`, `isCheck`, `CHECK_SAYS`, the calls to `checksPassedSays` from `facts.ts` and `line.ts`, and the result read by `mergeOwed`. In each `agentic mutate` command the replaced text is the seam, and the tests command runs the modules on both sides of it, so this round ran no break again. Read in `trail/phases/phase-2.md`.

What matched: the open row of `gaps.md` asks whether the `logic` case of `apps/desktop/test/view-line.test.ts` stands for the line's words. It does. Its `said` calls `test/view-fixtures.ts#secondRow`, which calls the window's own `lineText` (`view-fixtures.ts:97-99`). The words of the second row are a decision made from values, which `docs/testing.md:26` puts in the `logic` layer. The diff does not touch the wiring from `lineText` to the window, and phase 2's break of the call in `pullRequestSays` went red in this file. The `app` case holds the path from the daemon to the view. That was read.

One subject: `apps/desktop/test/view-line.test.ts` holds the words the window gives a work item in its line and in its view, read from the `renderer/view` modules at the `logic` layer, and the 17 lines the change adds stand in its group "a work item's pull request" beside the cases of the same words.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.0` printed no line, so no case of the change is a candidate to judge. Each case the change adds or changes was read against its group. The result case (`pull-request-checks.test.ts:38-43`) and the order case (`:70-78`) cover a skipped check, which the old cases of the result and of the limit do not. The case in `pull-request-owed.test.ts:61-64` fails where `mergeOwed` holds a skipped check, as phase 2's break showed, and no earlier case of that file lists one. The cases in `repositories.test.ts:278-283` read a stored `skipped` and refuse an unknown state. The `app` case of `pull-request-comments-view.test.ts:286-296` is the run on the real path that `frame/plan.md` phase 2 (b) names.

## Nits

| What differs | Location |
|---|---|
| The first row of *Judgments of the run* is the template's empty row `\| \| \| \| \|`, which `agentic path` draws as a judgment step with no words. | `agentory/threads/1797457410-skipped-check-stored-as-passed/frame/plan.md:63` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| A window of an earlier build attached to a daemon of this build gets a check whose state is `skipped`. The earlier `CHECK_SAYS` has no entry for it, and its `pullRequestFacts` reads `.mark` of `undefined`. S9 and S10 cover the earlier daemon and the later window, but not this pairing. Whether an app of an earlier build can attach to a later daemon that is running something, which `docs/architecture.md:88` allows, is a question of support and not of code. | `apps/desktop/src/renderer/view/facts.ts:222` | the orchestrator |
| `agentic pr-body --records` refused at this target because `frame/plan.md` *Judgments of the run* has no row opening `Which prefix the pull request's title takes:`. The orchestrator writes that row before the inspector is spawned. This round judged nothing of it. | `agentory/threads/1797457410-skipped-check-stored-as-passed/frame/plan.md:61-64` | the orchestrator |
| The broad suite, the repository-wide lint and the typecheck were not run by this round (contract rule 2). The phase records claim no broad run. | `agentory/threads/1797457410-skipped-check-stored-as-passed/trail/phases/phase-2.md` | the orchestrator, at its broad run |

## Probes

| Command | Result |
|---|---|
| `<root>/apps/desktop/node_modules/.bin/esbuild <scratch>/test_tmp_kept_list.ts --bundle --platform=node --format=cjs --external:electron --alias:node-pty=<scratch>/empty.cjs --outfile=<scratch>/probe.cjs`, then `node <scratch>/probe.cjs`. `<scratch>` is this round's scratch directory. The probe calls `checksOf` and `checksPassedSays` at `047f41e76`. | 50 skipped and 1 passed: `checks=passed kept=50 listCount=51 says="Checks skipped"`. 60 skipped and 10 passed: the same words with `listCount=70`. 49 skipped and 1 passed: `"Checks passed, 49 skipped"`. 70 skipped and none passed: `"Checks skipped"`. |
| `agentic path agentory/threads/1797457410-skipped-check-stored-as-passed`, at the worktree's top | Exit 0. It refused phase 2's row of *Phases* as not a 5-cell row, and drew "phases not read" (finding 3). |
| `agentic pr-body --records agentory/threads/1797457410-skipped-check-stored-as-passed`, at the worktree's top | Exit 1 at the missing title-prefix row (row 2 of `## Not judged`). |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.0`, at the worktree's top | Exit 0. It named `apps/desktop/test/view-line.test.ts` at 875 lines, past the guide of 800, and at 858 at the merge base. |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.0`, at the worktree's top | Exit 0, no line. |
