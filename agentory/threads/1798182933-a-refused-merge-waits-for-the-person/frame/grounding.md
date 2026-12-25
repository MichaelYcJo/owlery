# Grounding: a delegated merge that did not merge waits for the person (#1641)

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `docs/product.md` *Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call*, the rule that opens "A work item's line takes one state by one rule" | The line's wait is a row of that one rule, which the daemon runs, and the window adds words alone (*Scope* items 4 and 5). It also says a heavy decision and a step left for the person change no state, which keeps those holds out |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, the rule that opens "After a cleared inspection the daemon pushes the commit" | It holds the sentence the work rewrites: a merge that did not go through is asked again only once the head or the checks change. The work keeps that, and the decision against a second call by itself stands on it |
| `docs/architecture.md` *Overall layout*, the rule that opens "Owlery asks GitHub to merge a work item's pull request only in the turn of the work item's worktree" | The read after a call stands outside the worktree's turn and inside the base's, so the turn of the worktree is held no longer than today |
| `docs/aicd.md` *What holds for every workflow* 7 | Owlery merges only a head that holds the tip of the base as GitHub holds it. M5 stands on it: a merge into a base whose tip may be about to move is not asked |
| `docs/architecture.md` *Overall layout*, the rule that opens "No file under `apps/desktop/src`" | F10, and the row of `frame/plan.md` that leaves the cut of `daemon-pull-request.ts` |
| `docs/design.md` *A pull request that changes the window carries its screenshots* | *Scope* item 6 |
| `docs/roadmap.md` *Releases and the tracker*, the rule that opens "An issue that only test 6 or 7 would take" | Which parts of *What the daemon could do beyond the issue* may become issues |

## Facts

Each fact was read in the tree at the commit `frame/design.md` names, but where it carries a label.

F1. **Every way a delegated merge of a work item ends without a merge, and what the person is told today.** Read in `apps/desktop/src/daemon/daemon-pull-request.ts`, `apps/desktop/src/daemon/merge-ask.ts`, `apps/desktop/src/daemon/chain/pull-request.ts`, `apps/desktop/src/daemon/base-bring-up.ts`, `apps/desktop/src/shared/line-state.ts` and `apps/desktop/src/renderer/view/notifications.ts`. The view shows `PullRequest.held` under the pull request in each row that has a sentence.

| How it ends | The sentence today | The line today | The notification today | After this work |
|---|---|---|---|---|
| Stopped before the call: a condition Owlery reads holds the merge | the condition's sentence | "Needs you" for a request for changes and a failed check, "Working" while checks run, "Cleared" with the release's name while a release closes, and "Cleared" for every other condition | the failed check's alone | the same, but for a conflict with the base that is the person's, which waits (M9) |
| Nothing asked in the turn: something is under way in the worktree, the chain runs, a change of the route waits, or the head moved | none | unchanged | none | the same: the next read judges again |
| Not asked in the turn: the base moved or was not read, or a release began to close | that read's sentence | unchanged, or "Cleared" with the release's name | none | the same |
| The call did not end with 0: `gh` refused, GitHub refused, the call passed its limit of 60 seconds, a signal ended it, or it did not start | "Owlery's merge did not go through:" and `gh`'s first line, or the limit's, the signal's or the start's | "Cleared" | none | the read after decides: M1, M2 with M3, or M4 |
| The call ended with 0 and the pull request is still open, or the read after failed | none | "Cleared" | none | M7, or M4 |

These faults follow from the table. No read follows a call that did not end with 0, so the sentence says the merge did not go through whether or not GitHub made it, until the watch's next read, which is due 30 seconds later while checks run or the head is not the commit Owlery sent, and 5 minutes later otherwise. A merge asked at a head and its checks is not asked again in that daemon's life, so a call that ended with 0 over an open pull request leaves no sentence and no later call. And a holder of its base's turn whose checks passed frees the turn at that read whatever became of its call.

F2. **The issue says the line reads `finished`. It reads `cleared`.** A delegated merge is asked only at a cleared head, and `lineState` gives `cleared` there before the row of an open pull request whose checks passed. "Cleared" stands in the group after "Working", so the fault the issue names is the same: nothing says the work waits for the person.

F3. **What produces each symptom.** The refusal is GitHub's, by the rules of a base, or `gh`'s, from the pull request's `mergeStateStatus` (F5): it stands outside the repository, and no run of the repository's adds to it. The missing cause has two producers. `gh` prints no check's name (F5), which stands outside. Owlery keeps `gh`'s first line alone, in `apps/desktop/src/daemon/pull-request-watch.ts`, which the issue asks to change. The line that does not wait is produced by `lineState`, which has a row for a request for changes and for a release that closes and none for another hold, and the issue asks to change it. So the frame changes what the issue asks, and no narrowing row is owed.

F4. **A release's merge takes the same call.** `apps/desktop/src/daemon/release-merge.ts` calls the same `gh pr merge`, makes its sentence with the watch's function, and reads the pull request again only where the call ended with 0. Where that read says the pull request is open, `apps/desktop/src/daemon/daemon-release-close.ts` keeps the sentence that GitHub reads it as merged and gave no merge commit. The close reads the release every 2 minutes, reads the pull request first, and calls again where it is open.

F5. **What `gh pr merge` does, from its source.** `executed`: `gh api "repos/cli/cli/contents/pkg/cmd/pr/merge/merge.go?ref=v2.100.0" -H "Accept: application/vnd.github.raw"`, the version `gh --version` printed on the machine of the read. It reads the pull request first. Where the pull request is already in a merge queue it prints that it is already queued and ends with 0. Where the base requires a merge queue it turns the call into one that adds the pull request to the queue, prints that it will be added, and ends with 0, with the pull request open. Where no queue is required and `mergeStateStatus` reads `BLOCKED`, `BEHIND` or `DIRTY` it asks GitHub nothing, prints "is not mergeable:" with one of three reasons, none of which names a check, and ends with a code other than 0. Otherwise it asks GitHub with the head `--match-head-commit` names, and prints GitHub's error where GitHub refuses. A pull request that reads merged ends the command with 0.

F6. **An end other than 0 does not say GitHub did not merge.** `apps/desktop/src/daemon/github.ts` gives one error for a code other than 0, for a call stopped at its limit and for a signal, and `gh` ends with a code other than 0 for an error of the network as for a refusal. The words `gh` prints are no fact a judgment may stand on, so only a read of the pull request says what became of the call.

F7. **The rules of a base name its required checks, in the answer Owlery already reads.** `executed`: `gh api "repos/{owner}/{repo}/rules/branches/release%2Fnext"` in this repository printed a rule of the type `required_status_checks` whose `required_status_checks` holds `{"context": "inspection"}`, beside the rule of the type `pull_request` that `apps/desktop/src/daemon/merge-method.ts` reads for the methods. GitHub's REST reference for that call says a required check holds `context` and an optional `integration_id`, the app the check must come from, and that the answer holds the active rules of rulesets; it does not say that it holds a classic branch protection. `executed`: `gh api "repos/{owner}/{repo}/branches/release%2Fnext" --jq .protection` printed a classic protection with no required check, so this repository shows none to read.

F8. **What satisfies a required check.** GitHub's documentation, *About protected branches*: "Required status checks must have a `successful`, `skipped`, or `neutral` status", and where an app is chosen as a check's source, "If the status is set by any other person or integration, merging won't be allowed."

F9. **No field of `gh pr view --json` says a pull request is in a merge queue**, and the bases of this repository hold no rule of the type `merge_queue`. `executed`: `gh pr view 2003 --json nosuchfield`, which lists the fields, and the two calls of F7 for `release/next` and `main`. So M7 cannot be shown on GitHub from this repository, which is Q1.

F10. **`apps/desktop/src/daemon/daemon-pull-request.ts` holds 970 lines**, against the limit of 1,000 that `scripts/file-sizes.mjs` sets for a file under `apps/desktop/src`, with a guide of 800. `executed`: `wc -l apps/desktop/src/daemon/daemon-pull-request.ts`.

F11. **Structural assumptions of the plan.**

- Both delegated merges reach `gh pr merge` through one function of `apps/desktop/src/daemon/github.ts`, the watch's through `apps/desktop/src/daemon/merge-ask.ts`, which a person's press takes too.
- The watch's merge holds the turn of the pull request's base from before its reads of GitHub until after the call, in `apps/desktop/src/daemon/daemon-pull-request.ts`, and reads the pull request again after that turn has ended.
- A read of the watch sets `held`, `changesHold` and `releaseHold` again at each read and drops what the read does not give, and `apps/desktop/src/daemon/github.ts` lists the fields a stored pull request keeps.
- The daemon runs `lineState` and sends its value, and `LineState`'s comment in `apps/desktop/src/shared/protocol-work-item.ts` says a client reads a row's name it does not know as a row it has no words for.
- The rows of `lineState` are cited by number in `apps/desktop/src/shared/line-state.ts`, `apps/desktop/src/renderer/view/summary.ts`, `apps/desktop/src/renderer/view/notifications.ts` and `apps/desktop/src/renderer/view/came-back.ts`.
- The view offers "Merge" at a cleared head whatever the routing's `Merge` row says, in `apps/desktop/src/shared/merge-offer.ts`, so the person has a way on in the window.
- Each notification of a work item is raised by the window's page, from the lists before and the lists now, in `apps/desktop/src/renderer/view/notifications.ts`.
- The screenshot run answers the daemon's reads of GitHub with a stand-in for `gh`, `apps/desktop/test/fixtures/sample-gh/gh`.

F12. **How long a read after a call that passed its limit can be trusted.** A call stopped at 60 seconds may have reached GitHub. The frame takes a read after it that says "open" as GitHub's answer. `unverified`: whether GitHub can finish such a merge after that read; GitHub's documentation gives no bound, and the owner's use answers it. `--match-head-commit` and the read before each later call keep a late merge from being made twice.

## Alternatives dropped

| Approach | Failure scenario | Why dropped |
|---|---|---|
| Owlery calls again by itself after a call left the pull request open | A refusal that holds at each try is asked of GitHub at each read, and nothing but `gh`'s words tells a passing fault from a refusal (F6) | The tree already asks again only once the head or the checks change, and the person has "Merge" in the view |
| Read what became of the call from how `gh` ended and what it printed | A call stopped at its limit, or cut by the network, may have merged, and the hold then says it did not (F1) | F6 |
| Hold the merge before the call where the rules name a required check that the reads show missing | GitHub counts for the person's login what Owlery cannot read, as a right to bypass a rule, so Owlery would hold a merge GitHub makes | The call costs one run of `gh`, and GitHub's answer is the fact |
| Let the other merges into the base go on while a call's result is not known | The call may still merge, the base's tip moves, and a second pull request merges at a head that does not hold it, against `docs/aicd.md` *What holds for every workflow* 7 | The wait ends at the next read that answers |
| A row of its own in `lineState` after row 15 | Each later row takes a new number, and the files F11 names cite rows by number | Row 15 already holds a delegated merge held for a person's act |
| One value for `personHold`, with one sentence on the line | The line of a conflict would say GitHub refused, or the line of a refusal would say nothing of GitHub | Two values cost one word each |
| Make every hold that only a person ends wait in this work | Each hold is a judgment of whose act ends it, argued one by one, and the unit grows past what the issue names | *What the daemon could do beyond the issue* names them |
| Keep the judgment in `pull-request-watch.ts`, beside the sentence it replaces | That file decides what the watch does with what it read, and the release's merge imports the sentence from it across subjects | A new subject takes a module of its own |
| Leave the release's merge as it is | Its row says a pull request reads as merged where it is open (F4), and its sentence would differ from the watch's for one call | Both take one function |
