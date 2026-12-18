# Review round 1: 1797573827-the-neutral-check-case-failed-on-the-hosted-runner

```iadd
target: 62f627ccd against origin/release/v0.10.3
```

This is the work item's first round, so no fact is carried from an earlier round. The base moved by #1493's merge after the branch was cut, and the branch has not merged it. This round reviewed the branch against its merge base `d0c815568`. It read #1493's change to `apps/desktop/test/chain-run.ts`, which changes the stand-in's lock and traps and not the rule that a call takes the answer standing when the count names it. The case of *Scope* item 5 stands on that rule. The merge itself is a later round's.

## Findings

### 1. The rule the diff adds to `docs/testing.md` says every built-app press of the refresh goes through the module, and the press of `question-screen.test.ts` does not

```iadd
severity: should
kind: acted-on record
location: `apps/desktop/test/question-screen.test.ts:159`, `docs/testing.md:114`, `docs/testing.ko.md:114`, `agentory/threads/1797573827-the-neutral-check-case-failed-on-the-hosted-runner/frame/design.md:44`, `agentory/threads/1797573827-the-neutral-check-case-failed-on-the-hosted-runner/frame/design.md:24`, `agentory/threads/1797573827-the-neutral-check-case-failed-on-the-hosted-runner/changelog.md`
evidence: executed `git grep -n "refresh-lists" -- apps/desktop/test` and `git grep -n -F "question-screen" -- agentory/threads/1797573827-the-neutral-check-case-failed-on-the-hosted-runner docs apps/desktop/test`; read `apps/desktop/test/question-screen.test.ts:155-163`, `docs/testing.md:114`, `frame/plan.md` *Alternatives considered* row 1
```

Why it matters: the rule at `docs/testing.md:114` opens "A built-app case presses the sidebar's refresh button through `apps/desktop/test/refresh-press.ts`". It allows one exception: "A case whose fact is the press as it stands, such as the button's forms while it works or a press that a daemon of another build does not answer, presses the button itself". The `chosen` row of `frame/plan.md` *Alternatives considered* states the same scope: "used by every built-app press of the button whose fact is not the press as it stands".

The search lists the raw presses of `#refresh-lists` left at the target. `daemon-restart.test.ts:298` and `:313` press a daemon of another build, and `notification-click.test.ts:276` records the button's forms while it works. Both fit the exception. `question-screen.test.ts:159` fits neither. The fact of its case is that lists arriving while a person answers draw the screen again and keep what was chosen and typed. The press only brings the lists.

The frame's *Scope* Out bullet (`frame/design.md:44`) and G10 (`:24`) leave that press as it stands because it is "the file's one press". The build followed that bullet. No earlier request can be under way at that press, so the press is safe today. The problem is the rule. From the merge on, the policy document states a rule that the tree breaks, and it names no "one press of its file" exception.

A later agent that reads the rule will do one of two wrong things. It will flag `question-screen.test.ts` as a breach. Or it will take the rule as unenforced and add a raw press after an earlier one, which is the drop this issue fixed. The Korean edition at `docs/testing.ko.md:114` carries the same sentence. The changelog's list of files that go through the module leaves `question-screen.test.ts` out.

The search is a sample under contract rules 12 and 19: a statement of the same scope in other words escapes it. The fix below moves the press. Then the rule, its Korean edition and the `chosen` row stand as written. The orchestrator corrects *Scope* Out and G10 by a correction row, and the changelog's first bullet names the file. The other way is to keep the press and add "or a file's one press, which no earlier request can meet" to the exception. That way changes both editions of the rule and the two `to:` lines of `frame/design.md` *Rule changes*.

```ts
// apps/desktop/test/question-screen.test.ts, beside the other imports of ./ helpers
import { pressRefresh } from "./refresh-press";

// apps/desktop/test/question-screen.test.ts:159, in place of the raw click
    await pressRefresh(app);
```

```text
frame/plan.md *Judgments of the run*, a correction row the orchestrator writes:
*Scope* Out's bullet on the presses that hold, and G10's "Each holds as it stands", no longer cover
question-screen.test.ts: its press goes through apps/desktop/test/refresh-press.ts, since its case's
fact is the lists the press brings and not the press.
changelog.md, first bullet: add `apps/desktop/test/question-screen.test.ts` to the files whose presses go through it.
```

```iadd
verdict: fixed 6600b450c
answer: question-screen.test.ts now presses through pressRefresh (import added); the changelog's first item names the file. The press's old wait on the screen drawn anew stays after it. docs/testing.md, docs/testing.ko.md and the chosen row stand as written. Run: question-screen.test.ts passed with the two other changed files (17 cases). The other raw presses left are the three the rule's exception covers.
```

### 2. The case of *Scope* item 5 reads the view once with no wait, and that read holds only where the daemon's reads end inside its own 5 s cap

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/pull-request-comments-view.test.ts:333`, `apps/desktop/test/pull-request-comments-view.test.ts:335`
evidence: read `apps/desktop/src/daemon/daemon-clients.ts:269-288` (`answerReadLists`), `apps/desktop/src/daemon/daemon-pull-request.ts:359-389` (`scheduleWatch`), `apps/desktop/src/daemon/daemon-pull-request.ts:457-464`, `apps/desktop/src/daemon/github.ts:65`, `trail/phases/phase-1.md` *Choices taken*, bullet 2
```

Why it matters: after `pressRefresh` returns, line 335 reads `#pull-request-checks` once and expects "Checks passed". The comment at line 333 gives the reason: "the request's lists reach the window before its answer, so the view already counts GitHub's later answer". That holds only where the daemon's `done` follows the reads of the pull requests.

`answerReadLists` (`daemon-clients.ts:269-288`) sends the `inbox` and the `done` once git is read and `Promise.race([pullRequests, waited])` settles. `waited` is `listsWaitMs`, which the built app does not set, so it is 5 s. The case's next read stands on the daemon reaching a state inside that 5 s cap. The harness itself would wait 30 s. This is the second form of `skills/code-review/when-a-case-acts.md`: a deadline shorter than the harness's own bound. On a run where the watch's turn takes past 5 s, the `done` comes first, the view still counts "1 skipped", and the case fails for the daemon's speed. The press itself held. The hosted runner under the suite's load is where this issue's case failed.

The phase record says why the case does not wait. A version that waited let the mutant with the first wait removed pass in 32 s. The watch's next read of that pull request came inside the 30 s bound, and `PR_POLL_MS` is 30 s (`github.ts:65`). So the wait alone cannot replace the one read.

The stand-in's count can. A call is counted as it starts, before it answers (`chain-run.ts`, the comment on `GhAnswer`). The new request's turn starts both `view` calls at once, long before any 5 s cap. Under the mutant the press is dropped, and no `view` call follows the first two until the watch's timed read. So a count read at once after the press holds the dropped press with no dependence on the cap. A wait on the view's result can then follow it. Line 334 still holds the second mutant, the wait after the press removed.

```ts
    await pressRefresh(app);
    // The press returned with its own request ended. That request's turn started a read of each pull request, and each call is counted as it starts, so both calls stand by now; a press dropped into the earlier request started none.
    expect(await app.evaluate(`document.getElementById("refresh-lists").hasAttribute("aria-busy")`)).toBe(false);
    expect(views()).toBeGreaterThanOrEqual(before + 4);
    // The daemon answers a request once its reads have ended or 5 s have passed (`listsWaitMs`), so the view's result is awaited and not read once.
    await checksSay("Checks passed", "the view counting GitHub's later answer");
```

```iadd
verdict: fixed 6600b450c
answer: after pressRefresh the case asserts aria-busy is off and the stand-in's view count is at least before + 4, then awaits checksSay("Checks passed") in place of one read. Seen red with the count line alone moved to before + 5: the case failed with "expected 24 to be greater than or equal to 25", the file's other 7 cases passed. A second mutant that replaced the press by a raw click was not run valid (my mutant misused the pause helper), so the dropped-press break is not shown by this pass; the phase record's first mutant covers it.
```

### 3. `checksSay` replaces `BuiltApp#until`'s failure, and so drops the missed press that the old message named

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/pull-request-comments-view.test.ts:76-80`
evidence: read `apps/desktop/test/built-app.ts:619-623`, `apps/desktop/test/built-app-presses.ts:307`, `frame/design.md` G1
```

Why it matters: before the diff, the skipped and the neutral checks' cases waited through `BuiltApp#until`. Its failure appends `missedPress(this.read)` (`built-app.ts:622`), which says where the last click landed when it missed its element. G1 used that part of the hosted failure, "The message named no missed press", to rule out a missed click on the work item's line as the cause.

`checksSay` calls `waits.ts#until` with a `fails` of its own, and its message names only the held text. A failure of the same cases now cannot tell a missed click on `LINE`, which leaves another view in front, from a view that did not update. That is the question this issue had to answer. `missedPress` is exported from `built-app-presses.ts:307` and takes any page evaluate, so the helper can keep it without touching `built-app.ts`. That file stays at 790 lines. The second part of the old message, a page loaded anew, comes from a private method of `BuiltApp`. The fix does not reach it, and `BuiltApp#evaluate` already names a page loaded anew where a read fails.

```ts
import { missedPress } from "./built-app-presses";

  /** Waits until the view's result of the checks says `text`, and where it never does, names in its failure the text the result held at the last read and, as `BuiltApp#until` does, where the last click landed where it missed (issue #1516). */
  const checksSay = (text: string, what: string): Promise<void> => {
    const held = (): Promise<string | null> => app.evaluate(`document.getElementById("pull-request-checks")?.textContent ?? null`);
    return until(async () => ((await held()) === text ? true : undefined), what, { poll: PAGE_POLL_MS, fails: async () => `the window never showed ${what}; #pull-request-checks held ${JSON.stringify(await held())}${await missedPress(<T,>(expression: string) => app.evaluate<T>(expression))}` }).then(() => undefined);
  };
```

```iadd
verdict: fixed 6600b450c
answer: checksSay's failure now ends with missedPress through app.evaluate, as BuiltApp#until does, and its doc line says so. Typecheck passes. No case drives a missed click into this message, so the appended text is read, not executed. The page-loaded-anew part stays out, as the record says.
```

## Confirmations

What matched: the change does what the issue asks, read. The first *Done when* item asks for a failure message that prints the text of `#pull-request-checks`, or a run that reproduces the failure. `checksSay` prints the text (`pull-request-comments-view.test.ts:76-80`). The first mutant in the phase record fails at `expected 'Checks passed, 1 skipped' to be 'Checks passed'`, which is the dropped press with the view holding the earlier answer. The second item's cause is fixed where it stands: the presses of the class now wait for the earlier request before they press. G9's search, run again at the target, lists the presses left outside the module, and finding 1 names the one the rule does not cover. The hosted part of the second item is a row of `## Not judged`.

What matched: what worked before still works, read and executed. The diff changes no file of `apps/desktop/src`. `refresher` drops a press while a request is under way and sets `aria-busy` from the press to the `done`, the `error` or its own 15 s end (`src/renderer/refresh.ts:56-86`, `src/renderer/sidebar.ts:94-100`). The module reads that mark. `pressElement` returns only after the page has handled the release (`built-app-presses.ts:262-283`), so the mark stands when the module's second wait starts, wherever the press sent a request. `refreshBehind` in `draft-releases-view.test.ts` now also waits for the answer. That wait is harmless there, since the drafts' reads send their own `inbox` and no answer waits for them (`daemon-clients.ts` `readOutside`). The two breaks below left the file's other cases passing.

What matched: the tests protect the change, executed. The seam the diff touches is each file's call into the module, which moves the wait out of `draft-releases-view.test.ts#refresh`. Taking that call out failed two cases of the file. Taking out the module's page click, which the build's mutation run did not reach, failed the dialog's case. The build's two mutants of the waits before and after the press are read as claims, and their failing lines match what the code does. The screenshot helpers' calls were not broken, and `## Not judged` names them.

One subject: `apps/desktop/test/screenshots-views.ts` still holds the scenes each screenshot view shows and leaves, and the diff grew it by one import line, from 905 to 906 lines.

Case candidate `paired`, `pull-request-comments-view.test.ts:293` with `:305`: both stand. The skipped check's case holds "Skipped" and "Checks passed, 1 skipped" (#1375), and the neutral check's case holds "Neutral" and "Checks passed, 1 neutral" (#1383). Each fails where its own conclusion's word or count breaks, and the other does not. The diff only changed their press and their wait.

Case candidate `unasserted`, `pull-request-comments-view.test.ts:186`: the case stands. It asserts through `app.until` waits, at `:199` and `:203`, which fail where the comment's place or the marked lines in sight do not come. The diff only moved its press to the module.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| S2 and the issue's second *Done when* item on the real path: the neutral check's case does not fail in the hosted `app` job under the runner's load | `gaps.md` `## Not verified`, both rows | the orchestrator, at the release's pull request into `main` |
| The broad gate, labelled `unverified`: the suite, the repository-wide lint and the typecheck at the audited commit | the whole branch | the orchestrator's broad run |
| A break of the screenshot helpers' calls into the module, which only the screenshot run (176 shots) reaches. Read: the wait after each call stands on a state that only the refresh's read brings, such as the conflict sentence at `screenshots-views.ts:672`, so the break should fail there | `apps/desktop/test/screenshots-check.ts:59`, `:74`, `apps/desktop/test/screenshots-comments.ts:61`, `:74`, `apps/desktop/test/screenshots-views.ts:671`, `:888` | the orchestrator, where it wants the break run |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.3`, at `<root>` | Exit 0. It named `apps/desktop/test/screenshots-views.ts`: 906 lines, past the guide of 800, and 905 at the merge base. |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.3`, at `<root>` | Exit 0. Two lines: `paired` `:293` with `:305`, and `unasserted` `:186`, both of `apps/desktop/test/pull-request-comments-view.test.ts`. |
| Break: `draft-releases-view.test.ts#refresh` with its call of `pressRefresh` taken out, through the `Edit` tool. Then `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/draft-releases-view.test.ts` in `apps/desktop`, and the file restored from HEAD | Exit 1, 2 failed and 4 passed. The case of the published draft failed with "the window never showed the group without the published draft", and the case of the failed tag with "the window never showed the group with the failed tag's row". |
| Break: the `"page"` branch of `pressRefresh` in `apps/desktop/test/refresh-press.ts` made to click nothing, through the `Edit` tool. Then the same command, and the file restored from HEAD | Exit 1, 1 failed and 5 passed. The dialog's case (#1261) failed with "the window never showed the inbox's sentence of the failed read". |
| `git grep -n "refresh-lists" -- apps/desktop/test`, at `<root>` | Raw presses left at `daemon-restart.test.ts:298`, `:313`, `notification-click.test.ts:276`, `question-screen.test.ts:159` and the S1 case's own press at `pull-request-comments-view.test.ts:326`. That last press stands under a request held open by construction, which is its fact. |
