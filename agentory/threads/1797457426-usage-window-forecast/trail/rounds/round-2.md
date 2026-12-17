# Review round 2: 1797457426-usage-window-forecast

```iadd
target: 63e610417, fixes ca742977b..018e6515e
```

This is a verifying round. It carried round 1's coordinates and no verdict: the one finding's `location:` lines, the claim of its close block, and the fix diff. Every verdict below was reached at `63e610417`, and the code it reviews is the diff of `018e6515e`: one CSS line, one case, two sentences of `docs/design.md` and `docs/design.ko.md`, the changelog's first bullet and the two retaken shots. The base was not merged.

## Findings

None. Round 1's one finding is answered under `## Confirmations`.

## Confirmations

```iadd
confirms: round-1#1
```

What holds: the close. `apps/desktop/src/renderer/index.html:1025` now gives `.window-name` the style `flex: none; max-width: 100%` with the ellipsis kept, so the name takes its own width, and `.window-says` at line 1026 (`flex: 1 1 auto; min-width: 0`) wraps beside it. The close's list of what the replaced style handled holds. A name longer than the row is still cut by `max-width: 100%` with the ellipsis, and window names are the daemon's fixed words, so no case holding one is owed. No other rule of `.window-name` or `.window-says` changed, and `apps/desktop/src/renderer/usage.ts:69-80` is unchanged. The case at `apps/desktop/test/usage-panel.test.ts:183` was shown red by this round: the old style restored by one `Edit`, `usage-panel.test.ts` failed at that line with `expected [ '5-hour limit' ] to deeply equal []`, and the file was restored afterwards (`## Probes`). The retaken shots were opened: in the dark shot and in the light shot, which the fix pass opened only in the dark one, "5-hour limit" stands whole beside three lines of words and "Weekly limit" is whole in the row under it. The light shot shows the same layout as the dark one, with no other row changed.

What matched: the sentence the fix added to the row "The usage panel" of `docs/design.md:524`, "which stays whole at its own width while the words beside it wrap", states what `index.html:1025` draws, and the Korean edition at `docs/design.ko.md:524` carries the same sentence. The sentence stays in the row's list of parts, before the time until the reset. The changelog's first bullet now says the words stand beside the name, which settles round 1's nit. Read.

What matched: the statements the close names as contradicted at `63e610417`, phase 2's "the row stays one line" (`trail/phases/phase-2.md:7`) and phase 3's two lines on the cut name and the shared width (`trail/phases/phase-3.md:11`), stand in phase records, which are history. `git grep -n -i "one line\|shares its width\|sharing its width"` over the work item's frame, `gaps.md`, `docs/design.md` and `docs/architecture.md` prints no sentence of a record a later step acts on that says the name shares its width or that the row is one line; the hits of `frame/design.md` lines 30 and 56 are the frame's reading of the tree before this work, and the meter's one line. A search on those words is a sample (contract rule 12). Executed.

What matched: whether the fix keeps what worked before. The change touches the name's flex and width in `#usage-panel .usage-window` only, so the rows of an account with no forecast keep the layout the shots show for "Weekly limit" and for the "Home" account's "5-hour limit". Read, and in both shots.

What matched: the fix diff touches no seam beyond the renderer's style and a case of the built app, and no unit it adds holds logic. The one break this round ran is the case's own guard, in `## Probes`.

What matched: `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.0` named no file past the guide of 800 lines, so no file needs a one-subject line. `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.0` printed no line. Executed at the worktree's top. The case the fix adds covers what no other case of the group does, a name drawn cut, because the group's other reads take `textContent`, which is whole whatever the CSS draws.

What matched: the new case sends the built app no press or read that goes ahead of the app's state. It reads the page after the case's earlier assertion of the panel's blocks, in the same step. Read against `skills/code-review/when-a-case-acts.md`.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite as a whole is `unverified` at the target. The round ran one file, to break the case's guard. | the work item's broad run | the orchestrator, by its broad run |
| The merge of the release branch after #1101, carried from round 1: this round's prompt asked for no merge of the base. | `agentory/threads/1797457426-usage-window-forecast/frame/plan.md` *Judgments of the run* | the orchestrator |
| Whether Claude Code keeps one window's reset time the same from value to value within a period, carried from round 1. | `apps/desktop/src/daemon/usage-history.ts:37` | the orchestrator, by phase 1's run on the real path that `gaps.md` `## Not verified` names |

## Probes

The command ran in `apps/desktop` of the worktree, under the stripped environment the release's proofer instructions give. The break was one edit through the `Edit` tool, restored with `git checkout -- apps/desktop/src/renderer/index.html`, and `git status --porcelain` printed nothing after it.

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/usage-panel.test.ts`, with `.window-name`'s style at `index.html:1025` put back to `flex: 0 1 auto; min-width: 0` | 3 failed, 3 passed. The case opening "lists in its panel the account in front first" failed at line 183 of the case with `expected [ '5-hour limit' ] to deeply equal []`, the guard the fix names. The other two failures, the cases opening "opens at a press on an account" and "draws the open panel again at a `headless` message", fail on the shared app state after the first failure and not on a cut name, so their lines are not read as this guard's; the target's own run of the file is the builder's and the broad run's. |
