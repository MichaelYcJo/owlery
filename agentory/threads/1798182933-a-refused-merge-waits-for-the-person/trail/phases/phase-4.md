# Phase 4: 1798182933-a-refused-merge-waits-for-the-person

## What this phase found

**What a refusal is, so that it is told once.** M12 compares two lists, and `trail/phases/phase-3.md` names the reads that drop `personHold` and set it again. By the two lists alone, each of them would tell the person of one refusal twice.

- The window therefore keeps the last refusal it found for each work item (`apps/desktop/src/shared/merge-left.ts#mergeLeftNotifications`, its `told`), as it keeps the end of a way back (`wayBacksTold`). A refusal is the pull request, its head and the value of `personHold`, and for `call` also the sentence. So a second refusal in the same words at one head is told once, as the judgment of `frame/plan.md` *Judgments of the run* on a press says, and a refusal for another reason is told after a read that dropped the first.
- The refusal of a muted work item and of the one in front is kept too, so neither is told later at an unmute or once the view closes.
- What is told stands in the page alone. A page that loads again starts with the lists it finds, which raise none, as M12 has it for the first lists.

**Departures from the frame.**

- *Scope* item 5 names `apps/desktop/src/renderer/view/notifications.ts` for the notification, and M12 names `test/view-notifications.test.ts` for its cases. Both stand in files of their own, `apps/desktop/src/shared/merge-left.ts` and `apps/desktop/test/merge-left.test.ts`. #1266 moves the comparison of two lists to the shared folder so that the daemon can run it, and a module of its own there merges beside that move without touching it. The words of the line stand in the same module, since the notification says them. M11's cases of the words stand in `apps/desktop/test/view-line-state.test.ts`, which holds the other rows' words.
- A `personHold` of a value this build has no words for, which only a daemon of a later build sends, raises no notification, and its line says what its pane says, as `apps/desktop/src/renderer/view/line.ts#lineText` has it for a row this build has no words for.

**The choice left to the build, the name of the view.** There are two: `merge-left` is the work item's view with the hold under its pull request over "Merge", and `merge-left-line` is the inbox with that work item's line picked under "Needs you". Night watch's dark and light shots of both stand in `screenshots/`.

**What the scene took.**

- The scene's stand-in for `gh` reads the rules on `main` as requiring the check `unit`, so the shot shows the name of a missing check (M3). The paragraph of `docs/design.md` and its Korean edition on the finished work item said that those rules hold nothing, and is rewritten with it. The sentence of `docs/design.md` that no call of the stand-in merges stays true, since the one call of `gh pr merge` is refused.
- One more work item in the scene pushed a line that a later view presses under the status line, and the run failed there twice. Every line of the sidebar a view presses is now scrolled into sight first, by one function (`apps/desktop/test/screenshots-app.ts#openLine`), in place of the views that did so by themselves.

**The cases, `seen red`.** Each unit was changed with `agentic mutate` from `apps/desktop`, after the commit. A first run left two of the module's eleven mutants standing, the refusal the first lists hold and the hold whose sentence moved, and a case for each was added before this one.

The words and the notification, `seen red` for each of its rules:

```
agentic mutate src/shared/merge-left.ts --timeout 0 \
 --replace 'pullRequest?.state === "open" ? pullRequest.personHold : undefined' 'pullRequest?.personHold' \
 --replace 'hold !== undefined && Object.hasOwn(SAYS, hold) ? SAYS[hold] : null' 'hold !== undefined ? SAYS[hold] : null' \
 --replace 'JSON.stringify([url, head, personHold,' 'JSON.stringify([url, personHold,' \
 --replace 'personHold === "call" ? (held ?? null) : null' 'null' \
 --replace 'personHold === "call" ? (held ?? null) : null' 'held ?? null' \
 --replace 'if (stood !== null) told.set(workItem.id, stood);' '' \
 --replace 'told.get(workItem.id) === refusal || ' '' \
 --replace ' || (stood !== null && was?.personHold === pullRequest?.personHold)' '' \
 --replace '    told.set(workItem.id, refusal);
' '' \
 --replace 'known || workItem.muted || ' 'known || ' \
 --replace ' || workItem.id === inFront' '' \
 --tests "node scripts/test-in-electron.mjs --bail 1 test/merge-left.test.ts test/view-line-state.test.ts"
agentic mutate: 11 mutants, 11 red, 0 SURVIVED, 0 with no verdict (14.9s)
```

The line's words, `seen red`:

```
agentic mutate src/renderer/view/line.ts --timeout 0 --replace '  if (left !== null) return { says: "pull-request", text: left };' '' --tests "node scripts/test-in-electron.mjs --bail 1 test/view-line-state.test.ts"
red: the cases failed against the mutation (exit 1) (2.3s)
```

The seam from the window's lists to the notification, in the built app, `seen red`:

```
agentic mutate src/renderer/renderer.ts --timeout 0 --replace ', ...mergeLeftNotifications(heldBefore, held.workItems, looking, held.mergesLeftTold)' '' --replace 'looking, held.mergesLeftTold)' 'looking, new Map())' --tests "node scripts/test-in-electron.mjs --bail 1 test/merge-left-view.test.ts"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (22.6s)
```

**The search of the last phase.** The facts the work item changed are those of `frame/design.md` `## Statements of a rewritten fact`, whose searches the frame gives, and the four this phase changed: how many work items the scene holds, that no call of the scene's run asks for a merge, that its rules on `main` hold nothing, and which notifications the window raises.

```
git grep -n -i -E "did not go through|mergeRefusedSays" -- apps docs scripts
git grep -n -i -E "where the merge went through|went through or not" -- apps docs
git grep -n -E '"changes" \| "checks"|`waiting`, `changes`' -- apps
git grep -n -E "requests changes, and names who|변경 요청 때문에 Owlery가" -- docs
git grep -n "noMergeCommit" -- apps
git grep -n -i -E 'twenty-seven|스물일곱' -- . ':!agentory/threads'
git grep -n -i -E "holds a merge|hold a merge|nothing that holds the merge|gh pr merge" -- apps/desktop/test/screenshots* apps/desktop/test/fixtures docs/design.md
git grep -n -i 'one notification\|notifications for\|notification' -- docs/product.md docs/product.ko.md docs/design.md docs/architecture.md
```

The places left standing that the frame's tables do not name:

- `apps/desktop/test/merge-end.test.ts`, `apps/desktop/test/watch-merge-end.test.ts`, `apps/desktop/test/repositories.test.ts`, `apps/desktop/test/merge-left.test.ts`, `apps/desktop/test/merge-left-view.test.ts` and `apps/desktop/test/screenshots-merge-left.ts` hold the hold as this work writes it.
- `apps/desktop/test/fixtures/sample-gh/gh` and `docs/design.md`, "nothing that holds the merge": each now speaks of the runs at the head and the comparison with `main`, which hold none.
- `apps/desktop/test/screenshots.test.ts`, "holds the merge" with the one call of `gh pr merge`: it speaks of the finished work item's merge and of the refused one, as the run makes them.
- `docs/product.md`, `docs/product.ko.md`, `docs/design.md` and `docs/architecture.md` on notifications: each sentence speaks of its own event, a draft, a failed check, a lapse or a way back, and none lists every kind.

**The runs.** The set holds the files `node apps/desktop/scripts/tests-reading.mjs` prints for the phase's paths, all of the layers `logic`, `process` and `daemon`, and of the layer `app` those that draw the inbox's lines, a pull request or a notification, with the three files of the watch's merge that share its cases' module. The other built-app files it prints read the app's bundle alone and are the broad gate's. After that run the built-app case gained the read that finds the check running again, and its file ran again alone.

```
node scripts/test-in-electron.mjs test/approval-line.test.ts test/citations.test.ts test/daemon-open-pull-request.test.ts test/daemon-release-number.test.ts test/daemon-release-settle-judgment.test.ts test/decisions-and-questions.test.ts test/draft-releases-view.test.ts test/expected-spend-line.test.ts test/failing-cases-view.test.ts test/file-sizes.test.ts test/inspection-apart.test.ts test/inspection-sheet-view.test.ts test/keyboard-place.test.ts test/late-reversal-carry.test.ts test/line-state.test.ts test/machine-dialog.test.ts test/merge-ask.test.ts test/merge-left-view.test.ts test/merge-left.test.ts test/merge-offer.test.ts test/merge-pull-request-view.test.ts test/merge-pull-request-way-back-view.test.ts test/merge-pull-request.test.ts test/new-inspection-view.test.ts test/new-inspection.test.ts test/notification-click.test.ts test/open-pull-request-view.test.ts test/open-pull-request-way-back-view.test.ts test/pane-tabs.test.ts test/publish-draft-view.test.ts test/pull-request-comments-view.test.ts test/pull-request-offer.test.ts test/pull-request-press.test.ts test/pull-request-retry.test.ts test/question-screen.test.ts test/records-place-config.test.ts test/role-bundle-shared-skills.test.ts test/screenshot-command.test.ts test/test-runner.test.ts test/tests-reading.test.ts test/theme-controls.test.ts test/themes.test.ts test/usage-hold-view.test.ts test/version-files.test.ts test/view-accounts.test.ts test/view-approval-line.test.ts test/view-check-output.test.ts test/view-connection.test.ts test/view-decisions.test.ts test/view-diff.test.ts test/view-drafts.test.ts test/view-facts.test.ts test/view-failing-cases.test.ts test/view-form.test.ts test/view-inspection.test.ts test/view-issue-field.test.ts test/view-line-state.test.ts test/view-line.test.ts test/view-lists.test.ts test/view-machine.test.ts test/view-menus.test.ts test/view-merge-pull-request.test.ts test/view-new-inspection.test.ts test/view-notifications.test.ts test/view-open-pull-request.test.ts test/view-pane.test.ts test/view-publish-draft.test.ts test/view-pull-request-comments.test.ts test/view-pull-request-retry.test.ts test/view-questions.test.ts test/view-records.test.ts test/view-removal.test.ts test/view-settings.test.ts test/view-settle.test.ts test/view-stage.test.ts test/view-summary.test.ts test/view-usage-hold.test.ts test/view-usage.test.ts test/view-words.test.ts test/view-work-item.test.ts test/watch-merge-end.test.ts test/watch-merge.test.ts test/work-item-form.test.ts
      Tests  1397 passed (1397)
node scripts/test-in-electron.mjs test/merge-left-view.test.ts
      Tests  1 passed (1)
```

The screenshot run wrote its 208 shots at its third start, the first two failing as said above:

```
pnpm --filter @owlery/desktop run screenshots
      Tests  3 passed (3)
```
