# Review round 1: 1798182933-a-refused-merge-waits-for-the-person

```aicd
target: 9227b79a2 against release/next
```

The round reviews phases 1 and 2. Phases 3 and 4 are not built, and what they give is not owed here. It carries no fact from an earlier round, since this is the first.

## Findings

### 1. A release's merge that GitHub refused is asked again every two minutes, where the frame's decision has every call wait for a new head or new checks, and its row does not say that Owlery asks again

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798182933-a-refused-merge-waits-for-the-person/frame/plan.md:10`, `agentory/threads/1798182933-a-refused-merge-waits-for-the-person/frame/design.md:46`, `apps/desktop/src/daemon/release-merge.ts:105`, `apps/desktop/src/daemon/merge-end.ts:40`
evidence: executed `git grep -n -o -E ".{0,90}(calls again only once|no further call at that head|asked again only once|asks again once|before each later call|second call that Owlery makes).{0,60}" -- agentory/threads/1798182933-a-refused-merge-waits-for-the-person/frame/design.md agentory/threads/1798182933-a-refused-merge-waits-for-the-person/frame/plan.md apps/desktop/src/daemon docs/architecture.md`; read `apps/desktop/src/daemon/release-merge.ts:80`, `apps/desktop/src/daemon/daemon-release-close.ts:91`, `apps/desktop/src/daemon/daemon-release-close.ts:241`, `apps/desktop/test/release-merge.test.ts:203`
```

Why it matters: the frame states one fact two ways, and the target contradicts one of them. `frame/plan.md` *Alternatives considered*, its second row, is `chosen` and reads "A call that left the pull request open waits for the person, and Owlery calls again only once the head or the checks change". `frame/design.md` defines a call as one run of `gh pr merge` for a delegated merge, the release's among them. Its *Scope* puts "a second call that Owlery makes by itself" out, and `frame/grounding.md` *Alternatives dropped* drops it because "a refusal that holds at each try is asked of GitHub at each read". M8 gives a release M2, whose words are "no further call at that head and those checks", and the same row ends "the close reads the pull request before each later call, as today".

The build took the last sentence. `release-merge.ts:80` stops a second call only after a call that ended with 0. After a call that did not end with 0, the close calls `gh pr merge` again at each of its reads, which come every two minutes (`daemon-release-close.ts:91`), and `release-merge.test.ts:203` pins that. The row then keeps "Owlery's merge did not go through:" with `gh`'s line and the missing check, and nothing in it says that Owlery asks again. A refusal that only a person ends, such as a review that is owed, is asked of GitHub 30 times an hour while the daemon lives, each time after the reads of the turn.

The build's ground holds: a release's row has no "Merge" to press, and an approval changes neither the head nor the checks, so under the frame's decision a release would stay stopped until the person merges on GitHub or the daemon starts again. So the round takes the behaviour as it is and the frame as the place to correct, with the row's sentence. A reader that acts on the plan's row writes into the pull request body, the release note or phase 3's `docs/product.md` that every delegated merge GitHub refused waits for a person, which is false of a release. The other way is to hold the release as M2 does, with `MergeCalls` keeping the head and the checks of a call that failed, and to have the row say that the merge on GitHub is the person's.

The command printed twelve lines. Three state the fact for a release wrongly or for both merges: `frame/plan.md:10`, `frame/design.md:40` through M8 at `frame/design.md:46`, and the comment of `asksAt` at `merge-end.ts:40`, which the release's merge calls. The others speak of the watch's merge alone and hold. The search is a sample, since a sentence that states the fact in other words escapes it.

The fix, in four places. `frame/design.md`, the row M8, in place of its *Given / When / Then* cell:

```text
Given the release's merge, then M1, M3, M4 and M7 hold for its pull request and the release's row keeps the hold. Where the call did not end with 0 and the read after says the pull request is open, the hold opens as M2's does and says that Owlery asks again at each read of the release's close, and the close asks again at each such read, after it has read the pull request open, since a release's row holds no "Merge". After M7 the row no longer says GitHub reads the pull request as merged, and the close asks no second merge at that head and those checks.
```

`frame/plan.md` *Alternatives considered*, the second row, at the end of its *Verdict* cell:

```text
A release's merge is the exception: its close asks again at each of its reads, as before this work, since a release's row holds no "Merge" and an approval changes neither the head nor the checks.
```

`apps/desktop/src/daemon/merge-end.ts`, beside `WATCH_ASKS_AGAIN`, and the comment of `asksAt`:

```ts
/** What the hold of a release's merge that GitHub did not make ends with: the close asks again by itself, since a release's row holds no "Merge". */
export const CLOSE_ASKS_AGAIN = "Owlery asks again at each read of the release's close.";

/** The head and the checks a merge is asked at, as a key: the watch asks a merge that left the pull request open again only once they change, and a release's close asks none again at them after GitHub took one. */
```

`apps/desktop/src/daemon/release-merge.ts:105`, the last argument of `mergeBecame`, which is `null` at the target. The settle's merge takes the same sentence, since the close's read makes it. The cases that pin the sentence follow it: `apps/desktop/test/release-merge.test.ts:207` and the expectation under it, `apps/desktop/test/daemon-release-close.test.ts:391` and `apps/desktop/test/daemon-release-settle.test.ts:656`.

```ts
const became = await mergeBecame(() => viewPullRequest(cli, url), { head, base, required: method.why === null ? (method.required ?? []) : [], failed }, CLOSE_ASKS_AGAIN);
```

```aicd
verdict: fixed 329d17e3c
answer: The behaviour stands, and the round's texts stand in M8, in the second row of *Alternatives considered*, in `CLOSE_ASKS_AGAIN` beside `WATCH_ASKS_AGAIN` and in the comment of `asksAt`; `delegatedMerge` gives the constant to the judgment, so the release's and the settle's rows end with it, and `design.md` *Scope* speaks of a work item's pull request alone. The cases of `release-merge.test.ts`, `daemon-release-close.test.ts` and `daemon-release-settle.test.ts` carry the sentence, and `release-merge.test.ts` was red with the constant taken from the call. The evidence command ran again at a70ef91a8: each place it still prints is of the watch's merge (`design.md` M2, both editions' `from:` and `to:` text and its row on `pull-request-watch.ts`, `daemon-pull-request.ts`, `pull-request-watch.ts`, `WATCH_ASKS_AGAIN`, `docs/architecture.md`), or carries the release's exception beside it (`plan.md`). `phase-1.md` line 8 says that the release's sentence does not say when Owlery asks again, which was so at that phase and is not now.
```

### 2. A press of "Merge" that GitHub refuses takes the hold and `personHold` off the pull request until the watch's next read, which sets them again

```aicd
severity: should
kind: frame gap
location: `apps/desktop/src/daemon/daemon-merge-pull-request.ts:206`, `apps/desktop/src/daemon/daemon-merge-pull-request.ts:327`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_merge_end.test.ts`, the case "press", from `apps/desktop`
```

Why it matters: the hold of M2 tells the person that "Merge" in the work item's view asks at once. The press stores its own read of the pull request before it asks the merge, through `afterRead`, which drops `held` and, since this work, `personHold` (`daemon-merge-pull-request.ts:206`, `:327`). Where GitHub then refuses the press, nothing puts them back. The probe showed it: the pull request held the sentence and `personHold` `call`, the press answered "GitHub did not merge pull request #1", the stored pull request then held neither, and the watch's next read stored both again. That read comes up to five minutes later.

The base dropped `held` the same way, so phases 1 and 2 change nothing a person sees. Phases 3 and 4 stand on the field. H2 has the line wait while the pull request holds `personHold`, and M12 raises a notification for a `personHold` "that the lists before did not hold". So the person who presses "Merge" as the hold says, and is refused again, sees the line leave "Needs you" for "Cleared" and then gets a second notification for the same refusal. M16 speaks of a press that merges or finds the pull request merged, and H1 says a read that stores sets the field again or leaves it out. Neither says what a refused press leaves.

```text
The choice the frame leaves open: what the pull request holds of `held` and `personHold` after a press of "Merge" that GitHub refused, between the press and the watch's next read. Either the press keeps both where its merge did not go through, or it stores them again with what its own call's end says, or the watch reads the pull request at once after such a press. Phase 3's line (H2) and phase 4's notification (M12) read the field through that gap, and the choice decides whether a refused press raises a second notification.
```

```aicd
verdict: fixed 329d17e3c
answer: As the judgment of 2026-12-25 decides, a press whose own read finds the pull request open at the head the store holds leaves `held`, `changesHold`, `releaseHold` and `personHold` as they stood, until the watch's next read; a press that merges, or whose read finds it merged, closed or at another head, drops them. M16, H1, the press's comment and that of `PullRequest.personHold` say so. `watch-merge-end.test.ts` holds every list through a refused press, and the drop at another head. Red under four mutants of `daemon-merge-pull-request.ts`: the hold always dropped, never dropped, kept at another head, and kept without the state read. Three older cases of `watch-merge.test.ts` and `daemon-merge-pull-request.test.ts` waited on the drop and were rewritten in a70ef91a8; what each says of the merged pull request stands.
```

### 3. No case fails where the watch stops telling the bring-up that a merge's end is not read, so a work item can be brought up to a tip that merge may still move

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/src/daemon/daemon-pull-request.ts:745`, `apps/desktop/test/daemon-bring-up.test.ts`
evidence: executed `agentic mutate src/daemon/daemon-pull-request.ts --timeout 0 --replace 'owing.why, waits)).held' 'owing.why, null)).held' --tests "node scripts/test-in-electron.mjs --bail 1 test/watch-merge-end.test.ts test/daemon-bring-up.test.ts test/base-turn-reads.test.ts"`, from `apps/desktop`
```

Why it matters: *Scope* item 3 promises that Owlery "brings no other work item up to" a base while no read has said what became of a call. Two things hold it. `onUnread` gives the base's turn to the work item whose merge is not read, where nobody holds it, and M6's case of `daemon-bring-up.test.ts` holds that path: the other work item says it waits for the one ahead. The second is the sentence `waits` that the watch passes to `onTip` at `daemon-pull-request.ts:745`, for each state in which the first does not stop the bring-up: the merge not read is a release's or its settle's, which takes no turn of the bring-up, or the work item that is behind holds the turn itself, so `onUnread` leaves it there (`daemon-bring-up.ts:231`).

With `waits` replaced by `null` at that call, every case of the three files passed. `base-turn-reads.test.ts` gives `onTip` the sentence by hand, so it holds the bring-up's side and not the watch's. In those states the daemon would then start the chain that merges the base into a branch while the base's tip may still move, and the pull request would not say why it waits.

The case belongs in `apps/desktop/test/daemon-bring-up.test.ts`, on the world of M6's case there. The round names no helper of that world it did not run, so the case is given in sentences: the second work item holds the base's turn and lacks a commit of the base that git can merge, when the read after the first's merge fails. The watch's next read of the second then starts no chain, its branch's head stays where it was, and its pull request's hold ends with the sentence of `merge-turns.ts#unreadSays` that names the first work item. Once a read of the first answers, the second is brought up.

```aicd
verdict: fixed a70ef91a8
answer: A case of `daemon-bring-up.test.ts` has the second work item hold the base's turn and lack the first's merge while no read answers for the first: its head stays, its hold ends with `unreadSays` naming the first, and it is brought up once a read answered. The round's mutant, `owing.why, waits` to `owing.why, null`, was red against it, in a file that passed whole without the mutant. The case came in 329d17e3c and failed there on its own order of flags; a70ef91a8 puts that right.
```

### 4. No case fails where the close stops noting that a read of the release's pull request answered, so the row can go on saying that Owlery does not know after a read said the pull request is open

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/src/daemon/daemon-release-close.ts:477`, `apps/desktop/test/daemon-release-close.test.ts`
evidence: executed `agentic mutate src/daemon/daemon-release-close.ts --timeout 0 --replace '    this.calls.answered(stored.url);\n' '' --tests "node scripts/test-in-electron.mjs --bail 1 test/daemon-release-close.test.ts"`, from `apps/desktop`, the pair's line end typed as a line end
```

Why it matters: M4, which M8 gives a release, has the hold say that Owlery does not know only until a read of the pull request answers. `followClose` notes that answer at `daemon-release-close.ts:477`, and the close's `read` keeps the sentence of the unread call in place of a later failure's own while none is noted (`daemon-release-close.ts:295`). With line 477 removed, every case of `daemon-release-close.test.ts` passed. The case for M4 there holds the sentence through reads that fail and ends at a read that finds the pull request merged, and no case reads the row after a read that answered "open".

Without the line, a release whose pull request was read open, and whose close then fails at a later step such as the fetch or the list of its pull requests, keeps "Owlery does not know whether GitHub merged the pull request, since its read after the merge failed", which is then false, and hides the failure that holds the close.

The case belongs in `apps/desktop/test/daemon-release-close.test.ts`, beside the case of M4 and M8, in sentences since the round ran no helper of that world for it: after the row says that Owlery does not know, the stand-in answers the pull request open and fails a later call of the same read of the close. The row then says that Owlery could not read the close, with that call's words, and no longer the sentence of the unread merge.

```aicd
verdict: fixed 329d17e3c
answer: A case of `daemon-release-close.test.ts` has a read find the release's pull request open while the list of the pull requests into its branch fails in that same read: the row then says that Owlery could not read the close, with that call's words. The round's mutant, `this.calls.answered(stored.url)` taken out, was red against it. The stand-in gained `fail-list`, and marks a lost read before it refuses a merge.
```

## Confirmations

What matched: the change does what the issue's second and third parts ask. `apps/desktop/src/daemon/merge-end.ts:56` names each required check that the read lists no passed, skipped or neutral run of at the call's head, and `:67` says that GitHub took a call that ended with 0 and holds the pull request open. Both callers take it, the watch at `apps/desktop/src/daemon/daemon-pull-request.ts:756` and the release's merge at `apps/desktop/src/daemon/release-merge.ts:105`. The checks' names in the hold are the names `gh pr view` lists (`apps/desktop/src/daemon/pull-request-checks.ts:63`), which is what a rule's `context` holds.

What matched: no second call is asked before a read has answered. The watch's read of a pull request asks GitHub for it first and reaches the merge only where that read answered (`daemon-pull-request.ts:519`, `:532`), and `askBefore` at `:775` judges the earlier call before `mergeTurn` compares the head and the checks. The release's close reads the pull request before `merge` (`apps/desktop/src/daemon/daemon-release-close.ts:476`), and its reads run one after the other. The press reads the pull request and refuses where that read fails (`daemon-merge-pull-request.ts:198`). No pane and no other module calls `github.ts#mergePullRequest`: `git grep -n 'mergePullRequest(\|askMerge(\|delegatedMerge(' -- apps/desktop/src` printed the watch, the press, the close and the settle alone.

What matched: each hold on a base has an end. The hold of `merge-turns.ts` ends at any read of that pull request that answers, the waiting merge's own among them (`merge-turns.ts:80`), and for a work item once the store shows it archived, gone, or its pull request merged or closed (`pull-request-watch.ts:218`). A release's hold ends at an answering read alone, and its sentence says so. The turn of the bring-up ends as every turn does, where the store shows the holder's pull request no longer open or the work item archived (`daemon-bring-up.ts:250`), and at the first read that answers.

What matched: what worked before still works. The watch still stores a merged pull request from the read after the call, a merge that left the pull request open is still asked again only at a new head or new checks, and the press's refusal still answers under the button. The settle's sentence of a pull request open after a call that ended with 0 is now M7's.

What matched: the tests protect the change. The build's mutation claims hold the judgment, the store's field, the release's merge, the hold of `merge-turns.ts`, the bring-up's turn and five seams of the watch. The round broke the seams no claim held, and `## Probes` gives each: findings 3 and 4 are the breaks of a seam that no case failed on. One guard of the watch's method is held by no case, the line that forgets the earlier ask once the read after a call finds the pull request merged or closed (`daemon-pull-request.ts:758`). It is read again only where a closed pull request is opened again, and the round opens no finding for it.

What matched: both editions of `docs/architecture.md` say one thing, and the two items of `## Rule changes` for them stand word for word. The items for `docs/product.md` and `docs/design.md` are phases 3 and 4's.

What matched: `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed one line, `paired`, for `apps/desktop/test/repositories.test.ts:367` and `:379`. Both cases stand: the first holds that the store keeps `releaseHold` and the second that it keeps `personHold` and drops a value it does not know, and a break of either field's line fails its own case alone.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` still holds one subject, the daemon's keeping of a work item's pull request: its stage, the watch's read and the merge that read makes. The judgments stand in modules of their own, and this work moved the merge's reads of GitHub out to `merge-reads.ts`.

One subject: `apps/desktop/test/chain-pull-request.test.ts` still holds one subject, the chain's pull request stage and the watch's merge after it, and the change rewrites one case's stand-in and its sentence.

One subject: `apps/desktop/test/repositories.test.ts` still holds one subject, what the store reads and writes of a repository's work items, and its new case holds one more field of a stored pull request.

## Nits

| What differs | Location |
|---|---|
| M5 ends the wait once "the store no longer holds that open pull request for a work item that is not archived". The build ends it where the work item is gone or archived, or stores that pull request merged or closed, and holds on where the work item stores no pull request or another one, which `apps/desktop/test/pull-request-watch.test.ts:212` pins. No act of the daemon takes an open pull request out of a work item's store, so no person meets the difference. | `agentory/threads/1798182933-a-refused-merge-waits-for-the-person/frame/design.md`:43 |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the change does what the issue's first part and its comment ask: the line that waits for a person, with a notification | `agentory/threads/1798182933-a-refused-merge-waits-for-the-person/frame/plan.md` *Phases*, phases 3 and 4 | the round that reviews phases 3 and 4 |
| Whether GitHub can finish a merge after the read after has said the pull request is open, as after a call stopped at its limit. The hold on the base ends at that read, so another delegated merge may then land on a tip the first is about to move | `agentory/threads/1798182933-a-refused-merge-waits-for-the-person/frame/grounding.md` F12 | the owner's use, as F12 gives it |
| Whether `personHold` `call` should stand where the read after shows another head than the call named. H1 gives it there, the next read of the watch judges the new head and drops it, and phases 3 and 4 would make the line wait and notify for up to five minutes meanwhile | `apps/desktop/src/daemon/merge-end.ts:68` | the orchestrator, before phase 3 |
| The whole suite, the repository-wide lint and the typecheck. `gaps.md` labels them not verified and names the broad run, and the label is honest: the phase records name the files that ran | `agentory/threads/1798182933-a-refused-merge-waits-for-the-person/gaps.md` | the orchestrator |
| `changelog.md` does not stand at the target, while two phases remain to be built | `agentory/threads/1798182933-a-refused-merge-waits-for-the-person/` | the crafter of the phase that ends the build |

## Probes

Each command ran from `apps/desktop` of the round's clone of the target.

| Command | Result |
|---|---|
| `agentic mutate src/daemon/daemon-pull-request.ts --timeout 0 --replace 'if (ask?.unread === undefined) return ask;' 'if (ask?.unread === undefined \|\| ask.asked !== "") return ask;' --replace 'owing.why, waits)).held' 'owing.why, null)).held' --replace '        this.mergeAsks.delete(item.id);\n' '' --tests "node scripts/test-in-electron.mjs --bail 1 test/watch-merge-end.test.ts test/daemon-bring-up.test.ts test/base-turn-reads.test.ts"`, the third pair's line end typed as a line end | `agentic mutate: 3 mutants, 1 red, 2 SURVIVED, 0 with no verdict`. The first, the judgment of an earlier call at the first read that answers, was red. The second, the sentence the watch passes to the bring-up, survived, which is finding 3. The third, the earlier ask forgotten at a merged or closed read, survived. |
| `agentic mutate src/daemon/daemon-merge-pull-request.ts --timeout 0 --replace 'personHold: _person, mergeState: __' 'mergeState: __' --tests "node scripts/test-in-electron.mjs --bail 1 test/watch-merge-end.test.ts"` | `red`: the case of M2, M3 and M16 failed at `test/watch-merge-end.test.ts:71`, where the pull request a press merged still held `personHold` `call`. |
| `agentic mutate src/daemon/daemon-release-close.ts --timeout 0 --replace '    this.calls.answered(stored.url);\n' '' --tests "node scripts/test-in-electron.mjs --bail 1 test/daemon-release-close.test.ts"`, the pair's line end typed as a line end | `SURVIVED`: no case failed, which is finding 4. |
| `agentic mutate src/daemon/repositories.ts --timeout 0 --replace '  personHold: true,\n' '' --tests "node scripts/test-in-electron.mjs --bail 1 test/repositories.test.ts"`, the pair's line end typed as a line end | `SURVIVED`: no case failed. The type `unknown-fields.ts#Known` asks for each field of a pull request, so the file does not compile without the line, and the typecheck holds it. |
| `node scripts/test-in-electron.mjs test/test_tmp_merge_end.test.ts`, the case "restart" | A probe, not a proof. A daemon closed while the call of the first work item's merge had not ended. The next daemon started while the stand-in for `gh` answered no read of the first pull request and answered for the second and for the base's tip. It called `pr merge` for the second pull request and stored it merged, and the first stood open with `failure` "gh pr view exited with code 1: HTTP 502" and no hold. So after a daemon's end another delegated merge goes ahead of one whose end nobody read. In one daemon M5's case holds it. |
| `node scripts/test-in-electron.mjs test/test_tmp_merge_end.test.ts`, the case "press" | The pull request held M2's sentence and `personHold` `call`. The press answered `error` "GitHub did not merge pull request #1: gh pr merge exited with code 1: GraphQL: Required status check "check" is expected." The stored pull request then held neither `held` nor `personHold`, and after a `readLists` it held both again. |
