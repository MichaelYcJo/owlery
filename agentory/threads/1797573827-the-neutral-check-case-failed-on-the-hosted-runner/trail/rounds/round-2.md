# Review round 2: 1797573827-the-neutral-check-case-failed-on-the-hosted-runner

```iadd
target: b30ca9b65, fixes 62f627ccd..b30ca9b65
```

This round verifies the fixes of round 1. Its range holds the orchestrator's correction of the frame (`8e5f5c1bc`), a merge of the base (`774fe039e`), the fix pass (`6600b450c`) and the close of round 1 (`b30ca9b65`). The merge's resolution changes no line: `git show 774fe039e` prints no combined diff. The merge brought in #1518's change to the `gh` stand-in's lock and traps in `apps/desktop/test/chain-run.ts`. The round reviewed none of that change. It read that a call still writes its count under the lock before it takes its answer and sleeps, so a call is counted as it starts, which the S1 case's count stands on. Every run below ran at the merged tree.

Facts carried from round 1 and not established again: where the daemon answers a `readLists` (`daemon-clients.ts#answerReadLists`, `#readOutside`) and where the watch's turn runs (`daemon-pull-request.ts#scheduleWatch`). Both were opened again at the target for the count line's timing. Also carried: the build's claim that removing the wait after the press makes the S1 case fail at its `aria-busy` line. That line is unchanged at `pull-request-comments-view.test.ts:335`, and this round did not run that break again.

## Findings

No finding. The round leaves nothing open. The orchestrator's runs on the real path come next, then its broad run, in the order of `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket*, and then the inspector's spawn.

## Confirmations

```iadd
confirms: round-1#1
```
What holds: `apps/desktop/test/question-screen.test.ts:160` presses the refresh through `pressRefresh`, and its wait for the screen drawn again stays after the press. Executed: `git grep -n "refresh-lists" -- apps/desktop/test` at the target leaves these raw presses: `daemon-restart.test.ts:298` and `:313`, which press a daemon of another build; `notification-click.test.ts:276`, whose fact is the button's forms while it works; and the S1 case's own press at `pull-request-comments-view.test.ts:327`, which presses into a request held open on purpose. All of them fit the exception of the rule at `docs/testing.md:114`. The changelog's first item names the file. The orchestrator's correction row in `frame/plan.md` *Judgments of the run* opens with the correction row's words. This round broke the seam the fix adds: with the module's mouse press emptied, the case failed at `question-screen.test.ts:161`, the wait for the screen drawn again (`## Probes`). The file's two later cases failed after it because the first case left the shared app mid-way. The slowed run at the target passed the file's 3 cases.

```iadd
confirms: round-1#2
```
What holds: after `pressRefresh` returns, the S1 case asserts the stand-in's `view` count at `pull-request-comments-view.test.ts:336`. It then waits for the view's result through `checksSay` at `:338`, and no longer reads it once. The fix replaced a one-shot read of the result. That read detected two things: a dropped press, which left the view on the earlier answer, and a late answer, which also failed it. The count line keeps the first, and the wait drops the second. Executed: round 1's first mutant, with the wait before the press removed from `refresh-press.ts`, turned the case red at `:336` with "expected 22 to be greater than or equal to 24" (`## Probes`). The press was dropped, and only the two reads of the earlier request had started. Claimed in the close: the dropped-press break was not shown, and "the phase record's first mutant covers it". That mutant ran at the earlier code, where the case failed on the view's one read. This round's run shows the dropped press red at the new count line. The fix pass ran no slowed run of the files it changed. This round ran `pull-request-comments-view.test.ts` and `question-screen.test.ts` slowed at the target, and both passed (8 of 8 and 3 of 3).

Read for when the case acts (`skills/code-review/when-a-case-acts.md`): the count line still rests on the daemon's 5 s cap (`listsWaitMs`), but on a much smaller part than the read it replaced. It holds where the request's turn has started both `gh` calls before the daemon's `done`. `readOutside` makes both pull requests due and starts the watch's turn at once, unless a turn is under way (`daemon-pull-request.ts:359-361`). `pressRefresh` presses only after the earlier request ended. So a turn can still be running only where the earlier request ended at its own 5 s cap. The count then misses only where that earlier turn, whose reads sleep 2 s, runs more than 5 s past the press. The case stands on that bound. It stood on the reads ending and the answer's `inbox` arriving inside 5 s before the fix. This round judges that bound no defect of the class.

```iadd
confirms: round-1#3
```
What holds: `checksSay`'s failure ends with `missedPress`, called through `app.evaluate` (`pull-request-comments-view.test.ts:80`), as `BuiltApp#until` ends its own (`built-app.ts:622`). The class is each wait of the diff that replaced `BuiltApp#until`'s failure with a failure of its own, and `checksSay` is the only one. `pressRefresh`'s two waits and the S1 case's wait for the button at work go through `BuiltApp#until`. The stand-in count wait at `:330` follows no click. Executed: a probe set the neutral check's case's last press mark to missed and changed its wait to a text the view never shows. The failure read: "the window never showed the view's result counting the neutral check; #pull-request-checks held "Checks passed, 1 neutral"; the last click aimed at #repositories button[data-work-item="1"] and no pointerdown of its press reached the page". The file was then restored from HEAD.

What matched: the fix diff does what the issue asks, read. The issue's first *Done when* item, a failure that prints what `#pull-request-checks` held, still holds through `checksSay`, and its failure now also names a missed press. The fixes keep the cause fixed where it stands: each press of the class goes through the module.

What matched: what worked before still works, executed. The slowed run at the target passed the two files the fix pass changed. `question-screen.test.ts`'s press now waits for the button at rest before it presses and for its own request's end after, and the case's later reads stand on the same screen.

What matched: the tests protect the fix diff, executed. The seams the diff touches are the S1 case's call into the module's waits, `question-screen.test.ts`'s call into the module's mouse press, and `checksSay`'s call into `missedPress`. Each was broken or driven once, and each failed or printed as `## Probes` shows.

One subject: `apps/desktop/test/screenshots-views.ts` still holds the scenes each screenshot view shows and leaves. The fix range does not change it, and the branch grew it by one import line, to 906 lines.

Case candidate `paired`, `pull-request-comments-view.test.ts:294` with `:306`: both stand. The skipped check's case holds "Skipped" and "Checks passed, 1 skipped" (#1375). The neutral check's case holds "Neutral" and "Checks passed, 1 neutral" (#1383). Each fails where its own conclusion's word or count breaks, and the other does not. The fix range changes neither case.

Case candidate `unasserted`, `pull-request-comments-view.test.ts:187`: the case stands. It asserts through `app.until` waits at `:200` and `:204`, which fail where the comment's place or the marked lines in sight do not come. The fix range does not change it.

## Nits

| What differs | Location |
|---|---|
| G10 still ends "Each holds as it stands." right after the sentence that sends `question-screen.test.ts`'s press through the module, so the closing sentence reads as covering that press too | `agentory/threads/1797573827-the-neutral-check-case-failed-on-the-hosted-runner/frame/design.md:24` |
| *Scope* *In* names no item for `question-screen.test.ts`'s press through the module, which only the correction row and G10 state | `agentory/threads/1797573827-the-neutral-check-case-failed-on-the-hosted-runner/frame/design.md` *Scope* |
| *Technical context* lists the files whose presses the work routes through the module and leaves out `question-screen.test.ts` | `agentory/threads/1797573827-the-neutral-check-case-failed-on-the-hosted-runner/frame/plan.md` *Technical context* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| S2 and the issue's second *Done when* item on the real path: the neutral check's case does not fail in the hosted `app` job under the runner's load | `gaps.md` `## Not verified`, both rows | the orchestrator, at the release's pull request into `main` |
| The broad gate, labelled `unverified`: the suite, the repository-wide lint and the typecheck at the audited commit | the whole branch | the orchestrator's broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.3`, at `<root>` | Exit 0. It named `apps/desktop/test/screenshots-views.ts`: 906 lines, past the guide of 800, and 905 at the merge base. |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.3`, at `<root>` | Exit 0. Two lines: `paired` `:294` with `:306`, and `unasserted` `:187`, both of `apps/desktop/test/pull-request-comments-view.test.ts`. |
| Break, round 1's first mutant: `agentic mutate test/refresh-press.ts` with the line `await app.until(AT_REST, "the refresh button at rest, no earlier refresh under way, before the case's press");` replaced by nothing, `--tests "sh -c 'OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/pull-request-comments-view.test.ts'"`, in `apps/desktop` | Red, 1 failed and 7 passed. The S1 case failed at `pull-request-comments-view.test.ts:336` with "expected 22 to be greater than or equal to 24". The file was restored by the command. |
| Break: `agentic mutate test/refresh-press.ts` with `if (by === "mouse") await app.click("#refresh-lists");` replaced by `if (by === "mouse") void 0;`, `--tests "sh -c 'OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/question-screen.test.ts'"`, in `apps/desktop` | Red, 3 failed. The first case failed at `question-screen.test.ts:161` with "the window never showed the screen drawn again by the lists the refresh brought". The two later cases failed after it, on the state the first left. The file was restored by the command. |
| Probe: the neutral check's case edited through the `Edit` tool to set `window.__builtAppPress.reached` and `.arrived` to false after its press of the line, and to wait for "Checks passed, 9 neutral". Then `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/pull-request-comments-view.test.ts` in `apps/desktop`, and the file restored from HEAD | Exit 1, 1 failed and 7 passed. The failure read "the window never showed the view's result counting the neutral check; #pull-request-checks held "Checks passed, 1 neutral"; the last click aimed at #repositories button[data-work-item="1"] and no pointerdown of its press reached the page". |
| `OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/pull-request-comments-view.test.ts test/question-screen.test.ts`, in `apps/desktop` | Exit 0, 11 of 11 passed. The S1 case took 3529 ms. |
| `git grep -n "refresh-lists" -- apps/desktop/test`, at `<root>` | Raw presses left at `daemon-restart.test.ts:298`, `:313`, `notification-click.test.ts:276` and `pull-request-comments-view.test.ts:327`. |
