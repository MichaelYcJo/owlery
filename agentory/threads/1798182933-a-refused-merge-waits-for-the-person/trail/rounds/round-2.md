# Review round 2: 1798182933-a-refused-merge-waits-for-the-person

```aicd
target: 8da2e7a29 against release/next
```

The round answers the four closes of round 1, reviews the three fix commits (`b4a682d47`, `329d17e3c`, `a70ef91a8`), and reviews phases 3 and 4 as a finding round, since no round has read them. The range holds a merge of the base, `0fe9bb3e4`. Its resolution changed no line by hand, so the round reviews the branch's own commits and holds them against the merged tree. From round 1 it carries where the watch's merge, the release's merge and the judgment of a call's end stand, and the names of the helpers of `apps/desktop/test/watch-merge-cases.ts`. It carries no verdict.

## Findings

### 1. A refusal at a new head raises no notification where the lists just before still held the first refusal

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/shared/merge-left.ts:53`, `apps/desktop/src/shared/merge-left.ts:30`, `apps/desktop/test/merge-left.test.ts:29`, `agentory/threads/1798182933-a-refused-merge-waits-for-the-person/frame/design.md:50`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_round2.test.ts`, the case "head", from `apps/desktop`; executed `git grep -n -o -E ".{0,60}(did not hold with the same|later read of the same|later read with the same value|with another value).{0,60}" -- apps/desktop/src/shared/merge-left.ts apps/desktop/test/merge-left.test.ts agentory/threads/1798182933-a-refused-merge-waits-for-the-person`
```

Why it matters: `mergeLeftNotifications` names a refusal by the pull request, its head, the value of `personHold` and, for `call`, the hold's sentence, and its comment says that a refusal at another head is another refusal. That holds only where a list between the two dropped the hold. Line 53 also counts a refusal as known where the lists before held the same value of `personHold`, whatever their head. The probe gave two lists in a row, the first with `call` at one head and the second with `call` at another head, once in the same words and once in other words. Each time the second list raised nothing.

Two lists in a row hold the two refusals where one read of the watch finds the new head cleared, its checks passed, and GitHub's answer a refusal again. The watch reads a pull request that waits for the person once each five minutes. So this is the path of a head that a pane's session or the person pushed, on a repository whose checks end inside that wait or that lists none. The daemon's own chain does not take this path: its pull request stage stores the pull request anew, without the hold, before the watch reads it. The person who changed the branch and left is then told nothing of the second refusal. The line stays under "Needs you" throughout, so the lists do show it.

M12 of `frame/design.md` reads "A later read with the same value raises none", so the build followed the frame, and the frame did not foresee a head that moves between two reads. The search printed four places: the frame's M12 twice, the comment of the function, and the case and its comment in `apps/desktop/test/merge-left.test.ts`. It is a sample, since a statement in other words escapes it. The fix keeps the case of a hold whose sentence moved at one head, which line 29 of the test file pins.

`apps/desktop/src/shared/merge-left.ts`, line 53, and in the comment above the function "did not hold with the same `personHold`" becomes "did not hold with the same `personHold` at the same head":

```ts
    const known = told.get(workItem.id) === refusal || (stood !== null && was?.personHold === pullRequest?.personHold && was?.head === pullRequest?.head);
```

`apps/desktop/test/merge-left.test.ts`, in the first case, after the line on the same hold with another sentence:

```ts
    // The same hold at another head is another refusal, though no list between the two dropped the hold.
    expect(run(OPEN, CALL, on({ personHold: "call", held: REFUSED, head: "9".repeat(40) }))).toEqual([[CALL_SAYS], [CALL_SAYS]]);
```

`frame/design.md`, M12, in place of its *Given / When / Then* cell:

```text
Given lists in which a work item's pull request carries a `personHold` that the lists before did not hold for it, or held with another value or at another head, then the window raises one notification, titled with the work item's title, that says the line's words. A later read with the same value at the same head raises none. Neither does a refusal the window told before, which a read between took off the pull request and a later read set again: the pull request, its head, the value and, for `call`, the hold's sentence name the refusal. A muted work item, the work item in front of a focused window and the first lists a window finds raise none
```

```aicd
verdict: fixed 8dc4de132c436e4f6e4e3163e3677ac5ba74709a
answer: a refusal is known to the lists before only at the same head, in the record's text, and the sentence in the first case of `apps/desktop/test/merge-left.test.ts` tells the second refusal at another head with no list between. `agentic mutate` over `merge-left.ts` turned 13 of 13 mutants red, the dropped comparison of the heads and the dropped comparison of the values among them. The frame's M12 takes the record's text in 5b603d094ee042b772e516fa98f2e4f09b35d7b3, which also corrects *Scope* item 5 and the last cells of M11 and M12. The search of `evidence:` still prints M12 and the comment of `mergeLeftNotifications`, which now name the head, the round's own record, and two lines of the first case of `merge-left.test.ts`, its name and its comment on a hold with another sentence, which speak of one head and stand.
location: `apps/desktop/src/shared/merge-left.ts:54`, `apps/desktop/test/merge-left.test.ts`, `agentory/threads/1798182933-a-refused-merge-waits-for-the-person/frame/design.md`
```

### 2. The plan's row on #1266 names a file that holds no part of the new notification, and says that #1266 carries the kind with the others

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798182933-a-refused-merge-waits-for-the-person/frame/plan.md:37`
evidence: executed `git grep -n "mergeLeftNotifications\|mergesLeftTold" -- apps/desktop/src`; read `agentory/threads/1798182933-a-refused-merge-waits-for-the-person/frame/plan.md:37`, `apps/desktop/src/renderer/renderer.ts:412`, `apps/desktop/src/renderer/shared.ts:76`
```

Why it matters: the row of *Overlap with the release* for #1266 says this work "adds a kind to those the window's page raises (`apps/desktop/src/renderer/view/notifications.ts`)", and its grounds read "#1266 reads the kinds that stand when it builds, so it carries this one with the others". At the target the kind stands in a module of its own, `apps/desktop/src/shared/merge-left.ts`. `apps/desktop/src/renderer/renderer.ts:412` calls it beside the other kinds, and `apps/desktop/src/renderer/shared.ts:76` keeps the map of the refusals told, which the comparison needs across lists. The search printed those places and the module itself, and `notifications.ts` holds only a comment that points there.

The row's reader is the party that merges the base into the work item that merges second. Acting on the row, it looks for the kind among those of `notifications.ts`, finds none, and takes the kind as carried. A merge of the two then leaves the kind outside the comparison the other work built: a refusal with no window connected is told by nobody, and where the conflict in `renderer.ts` is resolved to the other side, a refusal with a window connected is told by nobody either. The built-app case `apps/desktop/test/merge-left-view.test.ts` fails on the second and holds nothing of the first.

`frame/plan.md` *Overlap with the release*, the row of #1266, in place of its second and fourth cells:

```text
The notifications of a work item: this work adds a kind to those the window's page raises, in a module of its own, `apps/desktop/src/shared/merge-left.ts`. `apps/desktop/src/renderer/renderer.ts` calls `mergeLeftNotifications` beside the other kinds and keeps the map of the refusals told (`held.mergesLeftTold`) across the lists. #1266 carries the page's kinds to a person with no window connected

This work adds nothing for the case with no window. The item that merges second takes the kind into what the other built. Where that is #1266, it adds `mergeLeftNotifications` to the kinds its comparison of two lists holds, has each caller of that comparison keep the map of the refusals told across the lists, as it keeps the ends of ways back told, and removes the renderer's own call, so one refusal is told once by one party. Where #1266 merges first, this work adds its kind to what #1266 built
```

```aicd
verdict: fixed 5b603d094ee042b772e516fa98f2e4f09b35d7b3
answer: the row of #1266 in *Overlap with the release* holds the record's texts in its second and fourth cells: it names the module, the renderer's call and the map of the refusals told, and what the item that merges second takes over. `git grep -n "mergeLeftNotifications\|mergesLeftTold" -- apps/desktop/src` prints the import and the one call in `renderer/renderer.ts`, the map in `renderer/shared.ts` and the function in `shared/merge-left.ts`, as the row says, so each stands.
```

## Confirmations

```aicd
confirms: round-1#1
```
What holds: the release's merge still asks again at each read of the close, and the row now says so. `apps/desktop/src/daemon/release-merge.ts:105` gives `CLOSE_ASKS_AGAIN` to the judgment, and `apps/desktop/test/release-merge.test.ts:207` and `:211`, `apps/desktop/test/daemon-release-close.test.ts:393` and `apps/desktop/test/daemon-release-settle.test.ts:656` pin the sentence. The finding's search ran again at the target. Each line it printed speaks of the watch's merge, or carries the release's exception beside it (`frame/plan.md:10`). M8 of `frame/design.md` holds the round's text.

```aicd
confirms: round-1#2
```
What holds: a press that GitHub refuses leaves `held` and `personHold` in the store. The probe's case "press" read the store right after the press answered `error`: it held the hold's sentence and `personHold` `call`, as before the press. `apps/desktop/src/daemon/daemon-merge-pull-request.ts:210` keeps the four fields where the press's own read finds the pull request open at the stored head and drops them otherwise. The paths out of the press each hold a case: one GitHub refuses and one that merges (`apps/desktop/test/watch-merge-end.test.ts:54`), one whose read finds another head (`:81`), and one that asks while the watch stores a hold (`apps/desktop/test/watch-merge.test.ts:211`, `:355`). M16 and H1 of the frame say the same.

```aicd
confirms: round-1#3
```
What holds: the finding's mutant is red. The line it names changed shape in phase 3, so the pair replaced `viewed.base, owing.why, waits);` with `viewed.base, owing.why, null);` at `apps/desktop/src/daemon/daemon-pull-request.ts:734`. The case at `apps/desktop/test/daemon-bring-up.test.ts:599` failed against it.

```aicd
confirms: round-1#4
```
What holds: the finding's mutant is red. With `this.calls.answered(stored.url)` removed at `apps/desktop/src/daemon/daemon-release-close.ts:477`, the case at `apps/desktop/test/daemon-release-close.test.ts:412` failed.

What matched: the change does what the issue's first part and its comment ask, which round 1 left to this round. An open pull request that carries `personHold` gives the line `waiting` with the row `merge` (`apps/desktop/src/shared/line-state.ts:184`), the line says which of the two it is (`apps/desktop/src/shared/merge-left.ts:11`), the window raises one notification with the same words (`apps/desktop/src/renderer/renderer.ts:412`), and a conflict with the base that no pass of the crafter resolves carries `personHold` `base` (`apps/desktop/src/daemon/base-bring-up.ts:57`, `apps/desktop/src/daemon/daemon-bring-up.ts:169`). Finding 1 is the one path on which the notification does not come.

What matched: the line says "Needs you" only where the read left the merge to the person. A merge that went through though the call failed is stored merged, and the row asks for an open pull request. A head that moved carries no `personHold` (`apps/desktop/src/daemon/merge-end.ts:74`). A check that runs again, a release that holds the merge and a delegation taken back each drop the field at the next read that stores (`apps/desktop/src/daemon/daemon-pull-request.ts:516`, `:698`, `:718`). A daemon started anew keeps the field from the store until its first read, which asks the merge once more and sets the field again where GitHub refuses again.

What matched: neither of the two states the build names tells the person something false. After one read of the repository's facts fails, the line says "Cleared" until the next read, which is what it says of every hold that is not the person's, and the view then says that the read failed. After a delegation is taken back, the line says "GitHub did not merge the pull request" until the next read, which is still so, and "Merge" stands in the view.

What matched: nothing merges without a cleared inspection, or twice, on a path the change touches. `git grep -n personHold -- apps/desktop/src` printed the store, the reads that set the field, `lineState` and `merge-left.ts`, and no line that decides a merge. The fix diff and phases 3 and 4 change no line of `chain/pull-request.ts#mergeOwed`, of `pull-request-watch.ts#mergeTurn` or of the call of `askMerge`. The press that keeps the hold still reads the pull request and the inspection before it asks.

What matched: what worked before still works. `b4a682d47` moves the reads of a failed check's output to `apps/desktop/src/daemon/daemon-check-output.ts` with each body unchanged but for the names it reaches the daemon by. A request for changes and a person's writing still give the line before `merge`, and a release's hold after it (`apps/desktop/test/line-state.test.ts:107`).

What matched: the words agree with each other and with the code. The line and the notification say one of "GitHub did not merge the pull request" and "The merge of the base is yours". The view shows the hold under the pull request. The items of `## Rule changes` stand word for word in `docs/product.md`, `docs/design.md`, `docs/architecture.md` and their Korean editions, and each Korean item says what its English one says. The four shots the work item commits show the line under "Needs you" and the hold over "Merge". The statements of R2 are rewritten as its table says.

What matched: the tests protect the change. The build's mutation claims hold the line's row, the conflict's hold, the store, the bring-up's answer, the seam from the bring-up to the stored pull request, the notification's rules, the line's words and the seam from the window's lists to the notification. The round broke three seams of the move that no claim held. Two are red. The third survived: nothing fails where the daemon's close no longer waits for a read of an output under way. The move left that line as it stood at the base, where `apps/desktop/test/daemon-pull-request.test.ts:712` already held only that the close ends the read, so it is no finding of this work, and `## Probes` gives each.

What matched: the screenshot files that now scroll a sidebar line into sight press the same work items as before. Each changed press in `apps/desktop/test/screenshots-views.ts`, `screenshots-check.ts`, `screenshots-comments.ts`, `screenshots-held.ts` and `screenshots-way-back.ts` names the id it named, through `apps/desktop/test/screenshots-app.ts#openLine`, and each view still waits for the words it waited for. The stand-in's rules now require `unit` for every branch, and required checks reach only the hold's sentence after a refusal (`apps/desktop/src/daemon/merge-method.ts:123`), so no other work item of the scene reads otherwise.

What matched: the case of the built app waits for each state before its next act. `apps/desktop/test/merge-left-view.test.ts` holds the first read until the window is connected, waits for the line's words before it reads the notifications, and waits for the daemon's read and for the refresh button to be free before each further press.

What matched: `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed two lines. `paired`, `apps/desktop/test/daemon-merge-pull-request.test.ts:181` and `apps/desktop/test/watch-merge.test.ts:348`: both stand, since the first holds every field of a pull request merged from a hotfix branch after a hold the watch stored, and the second holds that a release's hold goes with it. `unreached`, the export `VIEWS` of `apps/desktop/test/screenshots.ts:13`: it stands, since it is the list the run's shots are made from, and `apps/desktop/test/screenshot-command.test.ts:311` counts them.

One subject: `apps/desktop/src/renderer/renderer.ts` still holds one subject, the window's page, which takes the daemon's messages and calls each view's module. The change adds one import and one call.

One subject: `apps/desktop/test/chain-pull-request.test.ts` still holds one subject, the chain's pull request stage and the watch's merge after it. Phases 3 and 4 do not change it.

One subject: `apps/desktop/test/repositories.test.ts` still holds one subject, what the store reads and writes of a repository's work items. Phase 3 has its case of `personHold` take both values.

## Nits

| What differs | Location |
|---|---|
| *Scope* item 5 names `apps/desktop/src/renderer/view/notifications.ts` for the notification. The build put it, with the line's words, in `apps/desktop/src/shared/merge-left.ts`, as `trail/phases/phase-4.md` says. | `agentory/threads/1798182933-a-refused-merge-waits-for-the-person/frame/design.md`:20 |
| M11 names cases of `apps/desktop/test/view-line.test.ts`. The cases of the line's words stand in `apps/desktop/test/view-line-state.test.ts`. | `agentory/threads/1798182933-a-refused-merge-waits-for-the-person/frame/design.md`:49 |
| M12 names cases of `apps/desktop/test/view-notifications.test.ts`. The cases stand in `apps/desktop/test/merge-left.test.ts`. | `agentory/threads/1798182933-a-refused-merge-waits-for-the-person/frame/design.md`:50 |

## Not judged

| What | Location | Who answers |
|---|---|---|
| What GitHub itself answers to a merge it refuses, and to one a merge queue takes | `agentory/threads/1798182933-a-refused-merge-waits-for-the-person/frame/questions.md` Q1 | the owner's use, as Q1 gives it |
| The whole suite, the repository-wide lint and the typecheck. `gaps.md` labels them not verified and names the broad run, and the label is honest: the phase records name the files that ran | `agentory/threads/1798182933-a-refused-merge-waits-for-the-person/gaps.md` | the orchestrator |
| Whether each shot of the screenshot run but the four committed draws what it drew before. The round read the presses and ran no screenshot run | `apps/desktop/test/screenshots-app.ts` | the orchestrator's screenshot run |

## Probes

Each command ran from `apps/desktop` of the round's clone of the target.

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_round2.test.ts`, the case "head" | A probe, not a proof. Lists with no hold, then `personHold` `call` at one head, then `call` at another head: the second list raised "GitHub did not merge the pull request" and the third raised nothing, with the hold's sentence the same and with it another. This is finding 1. |
| `node scripts/test-in-electron.mjs test/test_tmp_round2.test.ts`, the case "press" | Round 1's probe written again. The pull request held the sentence of M2 and `personHold` `call`. The press answered `error`. The store then held the same sentence and `call`, and the stand-in had taken two calls of `pr merge`, the watch's and the press's. |
| `agentic mutate src/daemon/daemon-release-close.ts --timeout 0 --replace '    this.calls.answered(stored.url);\n' '' --tests "node scripts/test-in-electron.mjs --bail 1 test/daemon-release-close.test.ts"`, the pair's line end typed as a line end | `red`: the case "says no more that Owlery does not know once a read finds the pull request open" failed. |
| `agentic mutate src/daemon/daemon-pull-request.ts --timeout 0 --replace 'viewed.base, owing.why, waits);' 'viewed.base, owing.why, null);' --tests "node scripts/test-in-electron.mjs --bail 1 test/watch-merge-end.test.ts test/daemon-bring-up.test.ts test/base-turn-reads.test.ts"` | `red`: the case "starts no second bring-up of the work item that holds the base's turn itself" of `test/daemon-bring-up.test.ts` failed. |
| `agentic mutate src/daemon/daemon-pull-request.ts --timeout 0 --replace '        this.outputs.readOutputs();\n' '' --replace '...this.outputs.reading, ' '' --replace '    this.outputs.drop(workItemId);\n' '' --tests "node scripts/test-in-electron.mjs --bail 1 test/daemon-pull-request.test.ts test/chain-pull-request.test.ts"`, each pair's line end typed as a line end | Three mutants of the seams `b4a682d47` made. The first and the third are `red`. The second, the close's wait for the reads of outputs under way, `SURVIVED`. A probe over the two files that drive the watch, not a proof that no file holds it. |
