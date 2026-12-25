# Inspection: 1798182933-a-refused-merge-waits-for-the-person

Each mutant ran from `apps/desktop` in a clone of its own at the audited commit, with `agentic mutate <file> --timeout 0 --replace <the pairs named> --tests "node scripts/test-in-electron.mjs --bail 1 <the test files named>"`, which first ran the cases against the file as it is, and they passed. The clone read clean before and after.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The cases of the judgment notice each rule of it: a truncated list of checks, a moved head, `personHold`, merged whatever the call said, a check counted from one app | `trail/phases/phase-1.md`, *The cases, `seen red`* | `agentic mutate src/daemon/merge-end.ts`, those five taken out in turn, over `test/merge-end.test.ts` | holds: 5 mutants, 5 red |
| The required checks are read from the rules, and none stand where no method does | the same section | `agentic mutate src/daemon/merge-method.ts`, `found.method === null \|\| required.length === 0` to `required.length === 0`, over `test/merge-method.test.ts` | holds: red |
| The watch stores what the read after the call says, drops `personHold` at the next read, holds the other merges into the base, and names the required checks | `trail/phases/phase-1.md` and `trail/phases/phase-2.md`, the batches over `daemon-pull-request.ts` | `agentic mutate src/daemon/daemon-pull-request.ts`, those four taken out in turn, over `test/watch-merge-end.test.ts` | holds: 4 mutants, 4 red |
| A merge whose end no read has said keeps the base's turn, and the hold on a base git cannot merge alone carries `personHold` | `trail/phases/phase-2.md` and `trail/phases/phase-3.md`, the batches over `daemon-pull-request.ts` | `agentic mutate src/daemon/daemon-pull-request.ts`, the call of `onUnread` and the field of the bring-up's answer taken out in turn, over `test/daemon-bring-up.test.ts` | holds: 2 mutants, 2 red |
| The bring-up's unit gives `personHold` `base`, and an unanswered read of an unread merge passes no holder over | `trail/phases/phase-3.md` and `trail/phases/phase-2.md` | `agentic mutate src/daemon/base-bring-up.ts`, `, personHold: "base"` taken out and the condition on `before.unread` broken, over `test/base-bring-up.test.ts` | holds: 2 mutants, 2 red |
| `mergeTurn` passes the field on, and an archived work item ends the wait on the base | `trail/phases/phase-1.md` and `trail/phases/phase-2.md` | `agentic mutate src/daemon/pull-request-watch.ts`, the field and the test of `archivedAt` taken out in turn, over `test/pull-request-watch.test.ts` | holds: 2 mutants, 2 red |
| A press GitHub refuses keeps the hold, and one that merges or finds another head drops it | `trail/rounds/round-1.md` finding 2 | `agentic mutate src/daemon/daemon-merge-pull-request.ts`, `return holdStands ? rest : withoutHeld(rest);` to each of its two arms alone, over `test/watch-merge-end.test.ts` | holds: 2 mutants, 2 red |
| A failed read of whether the chain hands the merge over leaves no merge to the person | `trail/rounds/round-3.md`, *Probes* | `agentic mutate src/daemon/daemon-merge-pass.ts`, `if (error instanceof StageStopped) return false;` to `return false;`, over `test/daemon-bring-up.test.ts` | holds: red, on the line where git cannot read the head |
| A release's merge waits for another merge into the base whose end is not read, and its row keeps the unread sentence | `trail/phases/phase-2.md` and `trail/phases/phase-1.md` | `agentic mutate src/daemon/release-merge.ts`, the return on `unread` disabled, over `test/release-merge.test.ts`; `agentic mutate src/daemon/daemon-release-close.ts`, `unread ?? closeSays` to `closeSays`, over `test/daemon-release-close.test.ts` | holds: red in both |
| The line waits, in the row `merge`, and says the words | `trail/phases/phase-3.md` and `trail/phases/phase-4.md` | `agentic mutate src/shared/line-state.ts`, its line of `personHold` taken out, over `test/line-state.test.ts`; `agentic mutate src/renderer/view/line.ts`, the return of the words taken out, over `test/view-line-state.test.ts` | holds: red in both |
| One notification for each refusal: what was told, a muted work item, the one in front, another head, a refusal the first lists held | `trail/phases/phase-4.md` and `trail/rounds/round-2.md` finding 1 | `agentic mutate src/shared/merge-left.ts`, those five taken out in turn, over `test/merge-left.test.ts` and `test/view-line-state.test.ts` | holds: 5 mutants, 5 red |
| The built app raises that notification from its lists, once | `trail/phases/phase-4.md`, the seam in the built app | `agentic mutate src/renderer/renderer.ts`, the call taken out, and its map replaced with a new one, over `test/merge-left-view.test.ts` | holds: 2 mutants, 2 red. The case waits for a state of the window or of the stand-in before each act and each read |
| `mergeRefusedSays`, its case and `settleSays.unmerged` are gone | `frame/design.md` *Removes*, `trail/phases/phase-1.md` | `git grep -n -E "mergeRefusedSays\|settleSays.unmerged\|unmerged:" -- apps docs scripts` | holds: the only lines printed are of another `unmerged` in `apps/desktop/test/daemon-merge-pass.test.ts` |

## The change against the issue

The issue holds no *Done when* list. Its three items and the item its first comment adds are read here.

| Item of the issue | Read against | Result |
|---|---|---|
| A merge GitHub refused becomes a line that waits for a person, with a notification | `apps/desktop/src/daemon/merge-end.ts#openAfter`, `apps/desktop/src/shared/line-state.ts` row 15, `apps/desktop/src/shared/merge-left.ts`, `apps/desktop/src/renderer/renderer.ts#takeLists`, and the shots in `screenshots/` | holds, for a work item's merge. A release's own merge has no line, and its row in the dialog says the refusal with no notification |
| Where every condition Owlery read passed and GitHub still refuses, the sentence names which required check GitHub did not count | `apps/desktop/src/daemon/merge-method.ts#rulesRequire`, `apps/desktop/src/daemon/merge-end.ts#requiredSays` | holds, for the checks the base's rules require as GitHub's read of the rules gives them |
| Where the merge call ends 0 and the pull request is still open, as under a merge queue, Owlery says so | `apps/desktop/src/daemon/merge-end.ts#openAfter`, `apps/desktop/src/daemon/release-merge.ts#delegatedMerge` | holds: the view and the release's row say that GitHub took the merge and holds the pull request open |
| The first comment: a delegated merge that stops on a conflict with its base waits for a person alone, so it raises one notification | `apps/desktop/src/daemon/base-bring-up.ts#conflictHold`, `apps/desktop/src/daemon/daemon-bring-up.ts#onTip`, `apps/desktop/src/shared/merge-left.ts` | holds, where no pass of the crafter makes that merge |

`changelog.md`, the sentences the diff adds to `docs/` in both editions and `user-flow.md` were read against HEAD, and none is contradicted. The rows of `routing.md` fit the diff. `frame/questions.md` Q1, who takes the run in which GitHub itself refuses, stands open with its default, the owner's use: it decides no item above, and the cases hold the work with a stand-in for `gh`.

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `trail/phases/phase-1.md`, "the release's sentence does not say when Owlery asks again" | `apps/desktop/src/daemon/merge-end.ts#CLOSE_ASKS_AGAIN` ends that sentence with "Owlery asks again at each read of the release's close.", which the fix of round 1's finding 1 added |

```aicd
target: 95e81a810b67cba74052d3dd2d9314c489a49263 against 0c593efe8ced5d7a67667a27a0c2cf0e7bdab8ec
Verdict: cleared
```
