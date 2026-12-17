# Review round 2: 1797457429-failed-package-run-tag

```iadd
target: 266dd7f79, fixes 4715d3133..266dd7f79
```

This is a verifying round. Its target is the fix diff `eb159f92a`, with the round-1 close record `266dd7f79`. Carried from round 1, not re-established: where the failed tags' group is drawn (`apps/desktop/src/renderer/view/drafts.ts`, `apps/desktop/src/renderer/list.ts`) and that the code's keys move through the states' groups alone. Every verdict below was re-derived at `266dd7f79`.

## Findings

No finding of this round: the fix diff added no unit to review as code beyond the case round 1's finding 2 asked for.

## Confirmations

```iadd
confirms: round-1#1
```

Finding 1 closes. `apps/desktop/test/view-drafts.test.ts` no longer holds the case "stands with the failed tags only where no state is chosen and nothing is typed in the search"; `git diff 4715d3133 eb159f92a` shows the case removed whole and nothing else changed in the file. The case at `:52` stays and holds the guard `if (query !== "" || filter !== "all") return null;` of `apps/desktop/src/renderer/view/drafts.ts`. `case-candidates.mjs --new origin/release/v0.10.0` prints no pair for `view-drafts.test.ts` now.

```iadd
confirms: round-1#2
```

Finding 2 closes. The failed-tag case of `apps/desktop/test/draft-releases-view.test.ts` now presses J from the selected line through every line and once more, and reads that the selected line is the last of `#inbox-lines button.line[data-work-item]` and that no `.failed-tag` or `.draft` row is selected. The press goes through the key path the code reads, `apps/desktop/src/renderer/view/lists.ts:261-262`, as the case at `apps/desktop/test/notification-click.test.ts:177-185` does.

Whether the case can fail where a real change lets the keys reach a failed-tag row: it can, by reading the case against `apps/desktop/src/renderer/list.ts:223-224`, `move` and `select`. The rows stand after the lines, so the only direction a reach could come from is J from the last line, which the case presses. Any change that gives a failed row a place in `displayed` or `displayedGroups` moves the selection to a key that no `data-work-item` line holds: the line selected is then none, so the case's `toBe(lines.at(-1))` fails with `undefined`, or a `.failed-tag.selected` stands and the last assertion fails. The author's stand-in mutant (`[...displayedGroups.flat(), -1]`) is not the real change, but it takes the same path: a key past the last line. This is read, `evidence: read`; the author's red run is a claim the round did not re-run, since a run of the case in the built app is the orchestrator's broad run. K is not pressed. A reach by K would need a row before the first line, which the group's place after the lines excludes, so that gap holds nothing.
What matched: the fix diff touches two test files and the round record only; no source file changed, so the claims of round 1 about the code stand.

File lengths: `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.0` names the same two files as round 1, `apps/desktop/src/daemon/daemon-pull-request.ts` (806 lines) and `apps/desktop/src/renderer/index.html` (1970 lines). The fix diff changes neither, and round 1's judgments of one subject stand.

Case stands: the J and K press added to `apps/desktop/test/draft-releases-view.test.ts` is inside the case of the failed row and holds F5, which no other case holds (`grep -rn "KeyJ"` names no case with a failed tag's row).

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The broad gate and the built-app run of the new presses; the author's red run of the case against the stand-in was not re-run. | `apps/desktop/test/draft-releases-view.test.ts` | the orchestrator, by its broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.0` at `<root>` | exit 0, two files, as above |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.0` at `<root>`, filtered to `view-drafts` and `draft-releases-view` | no line |
