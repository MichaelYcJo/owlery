# Review round 4: 1797695879-the-settle-starts-when-a-release-s-work-has-merged

```aicd
target: e7ef296a2, fixes 2a1fe9c90..e7ef296a2
```

This round reads the answer to the withheld inspection of `558862aa1`. The answer is the fix range `2a1fe9c90..e7ef296a2`: `0ff7157ab` and `b7daf332b`, which change the cases of `apps/desktop/test/menu-dialogs.test.ts` that open the repository settings, and `e7ef296a2`, which draws `user-flow.md` again. The round read round 3's record first. Then it read issue #239 with its comments, `routing.md`, `inspection.md` for its two reasons, and the fix range with the code it calls. It opened the frame and the other records after that, at `e7ef296a2`. It worked in a `git clone --no-local` of the branch at `e7ef296a2` in its scratch directory, written `<clone>` below. The worktree's two `node_modules` directories were copied into the clone, since no manifest changed in the range and no file in them names the worktree's path.

Round 3 closed no finding, so this round owes no `confirms:`, `reopens:` or `regression:` line. Carried from round 2 as a fact and not established again: where the removal removes nothing, `kept` names every directory the close waits for (`settle.ts#readSettledAt`, `settle-removal.ts#readRemoval`). The `keeps` node of the drawing stands on it. The red and green runs the answer took in its scratch directory are claims of no phase record or close block, so the round ran its own breaks of the seam the fix range touches (`## Probes`).

The dialog growing when its plan arrives predates #239 and stands filed as #1645. This round judges the cases' change and not the dialog.

## Findings

No finding. The fix range holds at the seam the round broke, and the drawing holds HEAD's code on each path the inspection named.

## Confirmations

What matched: the change does what the issue asks for its part. The case of the issue's first *Done when* item ("settles a repository's releases from its settings … (A1 of #239)") now presses Save only after the settings' plan is drawn. So it reads what the daemon stored, and not which of the window and the case ran ahead. The new helper `openSettings` (`menu-dialogs.test.ts:125-129`) waits until `settings-ready-says` holds text. Where keeping a worktree ready is off, `readyRow` gives that row no sentence until a plan is answered (`ready-worktree.ts:52`). `takeSettingsPlan` then draws the row's sentence in the same synchronous call as the bases and the merges hint (`repository-dialogs.ts:112-123`). So the text appears only once the whole plan is drawn. The helper's comment says that the plan leaves the merges hint as it stood, and that holds: the repository `second` is made by `temporaryRepository` (`menus-app.ts:173`) with no remote (`repositories.ts:109-121` under `apps/desktop/test/`), so `basesOf` gives `defaultBranch: null` (`worktrees.ts:177-178`). `mergesHint(null)` is the text the dialog opened with (`repository-dialogs.ts:99`). Read, and executed by probe P2.

What matched: what worked before still works. The fix range changes no code of the app. Every opening of the settings in the file takes the helper: the name and base case (`:194`, `:205`), the ready worktree case (`:218`, `:224`, `:230`, `:238`, `:245`) and the settle case (`:262`, `:268`). Where keeping is on, the helper returns at once, since `readyRow` gives the worktree's state from the opening (`ready-worktree.ts:53-66`). The plan's sentence adds nothing there while the plan's command equals the stored one (`:64-65`), and the case stores the command the plan read. Probe P1 held each plan until the first press on Save, or 3 s, and all 18 cases passed, those openings with keeping on among them.

What matched: the tests protect the change. With the plan drawn late and the helper's wait removed (probe P2), the settle case failed as the broad gate's run of `558862aa1` failed. Its press arrived on Save, its release landed on the row beside it, and no click reached Save. With the wait in place (P1) it passed. The changed cases drive the built app, a window they do not own, so the round read them as `skills/code-review/when-a-case-acts.md` asks. Each press of Save after an opening with keeping off now stands on the drawn plan, and each wait goes through `app.until` at the harness's bound. The settle case reads `repositories.json` after the dialog closes, and the daemon writes the store before it answers `done` (`daemon-repositories.ts:159-162`). So that read stands on the daemon's answer and not on the clock.

What matched: `user-flow.md` now holds HEAD's code for each part the inspection named. With the setting off, the close's own read and the read before Owlery's merge go to `work` (`user-flow.md:36`), which follows `closeOwed` in its order (`release-close.ts:62-72`). No work item left is `nothing` (`:64`), work not merged is `workleft` (`:65-66`), an open pull request into the branch is `opensays` (`:67`), and a directory the settle removes is `byhand` (`:68-71`). A settled tip goes to `goes` (`:72`). In the close's own read, `goes` opens or takes the release's pull request and moves the release to `closing` (`daemon-release-close.ts:256-258`). Before Owlery's merge it returns the release to `merge` (`:256`, `:333`). With the setting off and before the person's merge, `followClose` keeps `closeSays.personMerges` alone (`daemon-release-close.ts:288-290`), and the drawing goes to `person` (`user-flow.md:37`). With the setting on, `owed` no and `others` yes also go to `person` before the person's merge (`:40`, `:43`). That holds because `openClose` returns the release before `closeOwed` where `personMerges` is set (`daemon-release-close.ts:250`), and `settleStep` does nothing where another pull request is open into the branch (`release-settle.ts:112`). The `person` sentence matches `closeSays.personMerges` (`release-close.ts:234`) and names no open pull request into the branch. That is the inspection's second reason. The `keeps` node gives both forms of `settleSays.keeps` (`release-settle.ts:135-140`). The drawing also agrees with A16 as corrected twice (`frame/design.md:101`). Read.

One subject: `apps/desktop/test/menu-dialogs.test.ts` grew from 832 to 841 lines in the fix range by the helper and its comment, and it still holds the built-app cases of the dialogs the menus open, the helper serving three of them.

One subject: `apps/desktop/src/daemon/github.ts` is not changed by the fix range. It stays the reach of the pull request stage to the person's git and `gh`.

One subject: `apps/desktop/src/renderer/index.html` is not changed by the fix range. It stays the window's one page of markup, on the list of exceptions of `scripts/file-sizes.mjs`.

Case candidate `view-settings.test.ts:87`, paired by its body with four cases of other files: the fix range does not touch it. It pins `SETTLES_SAYS`, a sentence a person reads, and each other case pins another constant in the shared shape `expect(<constant>).toBe("<text>")`, so it stands.

Case candidate `release-settle-github.test.ts:181`, paired by its title with `release-close-github.test.ts:138`: the fix range does not touch it. Each case pins the call of its own finder, one into the release's branch and one into the default branch, so it stands.

Case candidate `release-settle-github.test.ts:173`, paired by its title with `release-close-github.test.ts:123`: the fix range does not touch it. `settlePullRequestOf` takes a pull request closed without a merge and `releasePullRequestOf` takes none, so it stands.

## Nits

| What differs | Location |
|---|---|
| The `read` node says that each read fetches the tip of the release's branch and lists the pull requests into it. With the setting off, the read before the person's merge does neither: `followClose` views the release's pull request and keeps the person's merge sentence without calling `openClose` (`daemon-release-close.ts:283-290`). The `person` node already says that sentence names no open pull request into the branch, so no reader acts wrongly on it. | `agentory/threads/1797695879-the-settle-starts-when-a-release-s-work-has-merged/user-flow.md:7` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the repository-wide lint and the typecheck at `e7ef296a2`: unverified, since the broad gate is not a round's job. Nothing stays open from this round, so the orchestrator's broad run at HEAD comes due, then the inspector's spawn | the work item's branch | the orchestrator's broad run |
| The settle's push and its `gh pr create` against GitHub. Every run reached a bare remote and a stand-in for `gh` | `agentory/threads/1797695879-the-settle-starts-when-a-release-s-work-has-merged/gaps.md` `## Not verified` | a person, by Q1 |
| Whether the owner takes a setting with no target branch for the issue's first *Done when* item, which names one | `agentory/threads/1797695879-the-settle-starts-when-a-release-s-work-has-merged/frame/questions.md` Q2 | a person |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.12.0` at `<root>` | named `apps/desktop/src/daemon/github.ts` (816), `apps/desktop/src/renderer/index.html` (2029) and `apps/desktop/test/menu-dialogs.test.ts` (841, 811 at the merge base). The fix range changed only the last |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.12.0` at `<root>` | printed three `paired` lines: `view-settings.test.ts:87` by its body, `release-settle-github.test.ts:181` and `:173` by their titles. No line names a case the fix range changes |
| Break P1: `takeSettingsPlan` in `<clone>/apps/desktop/src/renderer/repository-dialogs.ts` holds each plan and draws it at the first `pointerdown` on `#settings-submit`, or after 3 s; `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/menu-dialogs.test.ts` in `<clone>/apps/desktop` | 18 passed of 18 |
| Break P2: P1, with the line `await app.until(... "settings-ready-says" ... !== "" ...)` taken out of `openSettings` in `<clone>/apps/desktop/test/menu-dialogs.test.ts`; the same command | 1 failed of 18: the case "settles a repository's releases from its settings … (A1 of #239)", at its first wait for the dialog closed (HEAD's `:266`): "its press arrived on it, its release landed on div.row.end saying "Cancel Save", and no click reached it". Both edits were restored after the run |
