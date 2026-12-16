# Review round 3: 1797363381-others-writing-on-the-pull-request

```iadd
target: 3043846c6, fixes fd33e9360..3043846c6
```

This is a verifying round over a merge of the base. Its range `fd33e9360..3043846c6` holds four commits: `3feaa04a8`, which records round 2 and the plan's fourth correction row; `5c31e8a8b`, which merges `origin/release/v0.9.0` at `3ed0c3483` (#918, #1331, #1332, #1339, #1343); `585765caf`, which repairs #918's stand-in for `gh` in `watch-merge.test.ts`; and `3043846c6`, which records the merge. `git rev-parse origin/release/v0.9.0` and `git merge-base HEAD origin/release/v0.9.0` both printed `3ed0c3483` after `git fetch origin`. As `skills/code-review/merge-round.md` states, this round reviewed the merge's resolution (`git show 5c31e8a8b`, six files) and the branch's own commits since round 2 (`git log --no-merges -p fd33e9360..HEAD ^origin/release/v0.9.0`). It held this work's diff and its records against the merged tree. Round 2 closed no finding, so this round owes no `confirms:`, `regression:` or `reopens:` line.

Stage 1 read issue #71 through `gh issue view 71`, `routing.md` and the record of round 2. It then read the resolution of each conflicted file against both works' code, and the code the resolution calls: `PullRequestSubject.scheduleWatch`, `.readPullRequest`, `.adopt` and `.runPullRequest`; `github.ts#viewPullRequestUpdated`; `pull-request-checks.ts#readCheckEvents`; `pull-request-find.ts#lookedFor`; `daemon-open-pull-request.ts#OpenPullRequestSubject.press`; `pull-request-offer.ts#pullRequestOffer`; `comment-events.ts#commentsCarried` and `#commentsAfter`; `daemon-pull-request-comments.ts#PullRequestCommentsSubject.read` and `#commentsDue`; and `view/notifications.ts`. Stage 2 then read the correction rows of `frame/plan.md` *Judgments of the run*, then `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md` and `trail/phases/base-merge.md` whole. It read `trail/phases/phase-1.md` and the rounds where a coordinate led there. In this record, `<clone>` is a `git clone --no-local` of the branch's worktree in this round's scratch directory, at `3043846c6`, with its own install (`pnpm install --frozen-lockfile --offline`). `<root>` is the worktree's top.

Carried from earlier rounds, not established again: `chain-run.ts`'s stand-in leaves the comments reads out of `calls()`, and resolving a review thread on GitHub may not move `updatedAt` (`## Not judged`). The writers of a stored pull request were listed again at this target (`## Probes`). Every verdict below was reached at `3043846c6`.

The defect the merge's crafter named and left (`trail/phases/base-merge.md`, the paragraph after #918's stores) is this work's, and it is finding 1. `adopt` is a unit of this work's diff: phase 1 added its comments read and the comment at `daemon-pull-request.ts:662`. The comment events are H1, this work's field. The same loss stands in the open press (`daemon-open-pull-request.ts:179`), which the crafter's read did not reach. Phase 1 claimed that "A pull request the look found, or one a person's press opened, is another address than any the work item held" (`trail/phases/phase-1.md:12`). The look adopts where the work item stores a closed pull request (`pull-request-find.ts:39`), and the press offers there (`pull-request-offer.ts:36`). So either can store the very address the work item held closed, once the person reopens it on GitHub.

The screenshot run the merge owes (`gaps.md`, its last row of `## Not verified`). The work item commits the shots of one view, `pull-request-comments`, in its two themes: `night-watch-dark-pull-request-comments.png` and `night-watch-light-pull-request-comments.png`. The merge's diff touches these paths that the `screenshots` entry of `Check inputs` selects: `src/renderer/index.html`, `src/renderer/machine.ts`, `src/renderer/view/machine.ts`, `src/shared/protocol-github.ts`, `src/shared/protocol-machine.ts`, `src/shared/protocol.ts`, `src/main/update-source.ts`, `src/main/update-trust.ts`, `test/screenshots-app.ts` and `test/screenshots-views.ts`, each under `apps/desktop`. By reading, none of them reaches what that view draws:

- The rules in `index.html`, the two `machine.ts` files, `protocol-machine.ts`, the scene's left ready worktree in `screenshots-app.ts` and the wait in `screenshots-views.ts` change the Machine dialog alone.
- The two `src/main/` files change the update views.
- The diff of `protocol-github.ts` and `protocol.ts` changes docstrings alone.
- #918's daemon code falls outside the entry but feeds the scene, and it leaves the finished work item's pull request as before. The sample `gh` gives it two check runs of different names, so `readCheckEvents` makes no call and `newestRuns` drops no run. #918 did not change `owesMerge`.

So the merge should leave both committed shots as they are. Only the run shows it, and the run stays owed to the orchestrator (`## Not judged`).

`node scripts/file-sizes-notice.mjs --grew origin/release/v0.9.0`, run from `<root>`, named four files. Against the new base, each file's growth is this work's alone (`git diff --stat origin/release/v0.9.0 HEAD`). The range changed none of them by this work's lines: it changed `index.html`, `chain-pull-request.test.ts` and `screenshots-views.ts` only by the base's own lines, which the merge brought. Each is judged under `## Confirmations`.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.9.0`, run from `<root>`, printed the lines below, each judged. `NO_WRITING` no longer stands among them, since `watch-merge.test.ts` now imports it.

- `paired titles 15/20`, `check-failures.test.ts:75` with `comment-events.test.ts:109`: the case stands. It holds `isCommentEvent` and `commentEventOf`, the store's reader of a comment event. Its pair holds the reader of a failed check, another unit.
- `paired titles equal`, `check-failures.test.ts:57` with `comment-events.test.ts:44`: the case stands. It holds `withComments`, and its pair holds `withFailures`, a function over another field.
- `unasserted`, `pull-request-comments-view.test.ts:171`: the case stands. Its last `app.until` waits for the long file's lines 250 and 251 to be marked and in sight, and throws where they never are.
- `unreached export`, `chain-run.ts:152` `GhKind` and `chain-run.ts:155` `isCommentsRead`: each stands. `chain-run.ts` uses each itself, so no case is dead, and only the `export` keyword is more than the file needs.
- `unreached export`, `screenshots.ts:12` `VIEWS`: it stands. `screenshots.ts` reads it, and this work only adds the view `pull-request-comments` to it.

`chain_check.py --baseline origin/release/v0.9.0 --root <root> --worktree` printed two notices at the frame. At `frame/design.md:134`: "this `to` repeats a passage of `docs/product.md`: 4 of its runs of 15 words stand there, one of them "a review, a comment on a line or a file of the diff, and a"". At `frame/design.md:143`: "this `to` repeats a passage of `docs/architecture.md`: 4 of its runs of 15 words stand there, one of them "a review, a comment on a line or a file of the diff, and a"". Round 2 weighed both as no finding because neither passage stood in the documents yet. That ground no longer holds: both operations are written (`docs/architecture.md:429`, `docs/product.md:154`). This round weighs them again and finds no finding. Executed: for each `to`, every run of 15 words that stands in the other document was listed. The four runs of each are all inside one phrase, "a review, a comment on a line or a file of the diff, and a comment of the", the list of the three kinds of writing that is each sentence's subject. No run of either `to` holds a rule the other document keeps. The run also printed the round's own open items, the gate record and the inspection, which come after the rounds.

## Findings

### 1. A pull request the person reopens on GitHub loses its comment events' set aside and hand when the look adopts it, or when the open press stores it

```iadd
severity: should
kind: handover mismatch
location: `apps/desktop/src/daemon/daemon-pull-request.ts:660`, `apps/desktop/src/daemon/daemon-pull-request.ts:662`, `apps/desktop/src/daemon/daemon-pull-request.ts:625-626`, `apps/desktop/src/daemon/daemon-open-pull-request.ts:179`, `apps/desktop/src/daemon/daemon-open-pull-request.ts:141`, `apps/desktop/test/daemon-pull-request.test.ts`, `apps/desktop/test/daemon-open-pull-request.test.ts`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_adopt_reopened.test.ts` in `<clone>/apps/desktop`, and `git grep -n -E "setWorkItem\(" HEAD -- apps/desktop/src/daemon`; read `apps/desktop/src/daemon/pull-request-find.ts:39`, `apps/desktop/src/shared/pull-request-offer.ts:36`, `apps/desktop/src/daemon/comment-events.ts:37`, `apps/desktop/src/daemon/comment-events.ts:48-50`, `apps/desktop/src/daemon/daemon-pull-request.ts:278`, `apps/desktop/src/renderer/view/notifications.ts:93-94`, `apps/desktop/src/daemon/comment-events.ts:100`
```

Why it matters: H1 defines `since` as the daemon's clock at the first comments read that listed the event. It defines `taken` as `set aside`, or as the number of the batch the event was handed in. Two stores of this work break both for a pull request the person closed and reopened on GitHub:

- **`PullRequestSubject.adopt` drops the events.** A work item that stores a closed pull request is looked for (`pull-request-find.ts:39`). After a reopen, the look lists that pull request open at its own address. `adopt` stores it with no `comments` (`daemon-pull-request.ts:660`). The comments read it owes then finds no stored event to keep a `since` or a `taken` from (`comment-events.ts:37`). Every event comes back open, with the read's clock as its `since`.
- **The open press drops them too.** "Open pull request" is offered where the stored pull request is closed (`pull-request-offer.ts:36`). Where the person reopened it first, `sendHead` finds it at the same address. The press then stores it with no `comments` (`daemon-open-pull-request.ts:179`).

The effects follow from the rules. A review the person set aside makes the line wait again (H6). A handed comment reads open, so C9's refusal of "an event already handed" (`comment-events.ts:100`) lets it go into a second batch, and the crafter's pass runs on it again. The lists the adoption sends hold no event, so the next lists raise C5's notification again for writing the person had already read (`view/notifications.ts:93-94`).

The executed probe stored lee's request for changes, set aside, on a closed pull request at `PULL_REQUEST_URL`. A stand-in for `gh` listed that pull request open again. The look adopted it with no events (`"adopted":"none"`). After the comments read, the review read `"taken":null` with `"since":7`, the read's clock.

The stage already carries the events of the same address (`daemon-pull-request.ts:278`, `comment-events.ts#commentsCarried`). The press of "Merge" and the watch's read carry those the store holds. Every store of a pull request was listed with `git grep -n -E "setWorkItem\("`, and these two are the only ones that write a pull request read anew without the carry. The comment at `daemon-pull-request.ts:649` says the same "another than any the work item stored" of the failed checks. It is #70's and stood before this work, so the fix leaves it. Because the domain is the stores, the list is whole. The rest of the phrase's statements were found with `git grep -n -F "another than any the work item" HEAD -- apps docs`, which printed `:649` and `:662`. `trail/phases/phase-1.md:12` states the same fact in other words, and no later step acts on it.

```ts
// apps/desktop/src/daemon/daemon-pull-request.ts, PullRequestSubject.adopt.
// The docstring's lines 625-626 read, in place of their sentence:
   * failed at that head, in place of a closed one the work item stored,
   * whose texts it removes (`settleFailures`), with the comment events of
   * that closed one where the look found it again at its address, as one the
   * person reopened on GitHub (`comment-events.ts#commentsCarried`), and owes
   * the comments read of it where `commentsDue` owes one.

// After the check that the work item is still looked for (line 656), and before the store at line 660:
    // A closed pull request the person reopened on GitHub is listed at its own address and is the same pull request, so its comment events stand with their `since` and their `taken`, as the stage carries them: the person's set aside and hand stand.
    found = { ...found, ...commentsCarried(current.pullRequest, found.url) };

// Line 662, in place of its comment:
    // A pull request found owes its comments read as at a first read where its address is not the one the last comments read read, and otherwise where its `updatedAt` moved (`daemon-pull-request-comments.ts#commentsDue`).

// apps/desktop/src/daemon/daemon-open-pull-request.ts, between the imports of "./branch-since-base" and "./commit-reads":
import { commentsCarried } from "./comment-events";

// The docstring of press, line 141: "It stores the pull request with the work item," reads
// "It stores the pull request with the work item, with the comment events of the one it stored where both have one address,"

// Line 179:
    // Where the work item stores a closed pull request the person reopened on GitHub, `sendHead` finds it at its address, and its comment events stand with the person's set aside and hand (`comment-events.ts#commentsCarried`).
    const pullRequest: PullRequest = { ...sent.viewed, pushed: head, readAt: now(), failure: null, ...commentsCarried(this.store.workItem(item.id)?.item.pullRequest, sent.viewed.url) };
```

The cases belong beside the stores they hold. In `apps/desktop/test/daemon-pull-request.test.ts`, beside the look's case at `:186`, `watched({}, { pullRequest: <the closed one, with lee's review set aside> }, null, before)` pushes the branch and lists the pull request open at `PULL_REQUEST_URL`. The case then asserts that lee's review reads `taken` `set aside` with its stored `since` after the comments read. The probe in `## Probes` is its shape. A second case in `apps/desktop/test/daemon-open-pull-request.test.ts` does the same through the press, with `pr list` listing the reopened pull request. Each is shown red by taking out its carry. Neither fix touches an OS boundary.

```iadd
verdict: fixed df83f4303
answer: Both stores now carry the comment events of the stored pull request where it has the found one's address, through `comment-events.ts#commentsCarried`, as the stage does: `PullRequestSubject.adopt` sets `found` from the carry before its store, and the open press adds the carry to the pull request it stores. The paste-ready fix was read against H1, C11 and `commentsDue` and applied, with three changes in wording. Its comment at `:662` said "the one the last comments read read", and `6e3843153` writes it as "where this daemon made no comments read of the work item, or made its last one of another address". The docstring of `daemon-pull-request-comments.ts#commentsDue` said that `last` holds another address "as after the look found one for the work item or a press opened one", which is the same wrong fact, so it now says a reopened pull request keeps its address and owes a read by the rules that follow. The changelog's "Set aside" item now says that what the person set aside or handed stays so across a close and a reopen on GitHub. The cases are `daemon-pull-request.test.ts` "keeps the comment events of the closed pull request ... where the look finds that pull request open again at its address" and `daemon-open-pull-request.test.ts` "... where the press finds that pull request open again at its address". Before the fix, each failed on its assertion of `[kind, id, since, taken]`, where lee's review read `since` at the read's clock (7 and `NOW`) and `taken` null. `agentic mutate` that took out each carry was red on the same line. Two mutants survived the cases of both files: each passed the stored pull request's address to `commentsCarried` in place of the found one, which carries the events of a closed pull request at another address. `caf369334` adds a case for each, "keeps none of the comment events of the closed pull request the work item stored where the look finds another pull request open for its branch" and "... where the press opens another pull request for its branch". `agentic mutate` turned each mutant red on its `not.toHaveProperty("comments")` line. The class is the stores of a pull request, listed again at HEAD with `git grep -n -E "setWorkItem\(" HEAD -- apps/desktop/src/daemon`. Of the stores that write a pull request read anew, the stage at `daemon-pull-request.ts:280`, the look's adoption at `:665` and the press at `daemon-open-pull-request.ts:183` now carry. The watch's read at `:464`, `:769`, the comments reads at `daemon-pull-request-comments.ts:201` and `:231`, the hand at `daemon-line-comments.ts:314` and the merge press at `daemon-merge-pull-request.ts:257` write from the stored pull request. `git grep -n -F "another than any the work item" HEAD -- apps docs` now prints only `daemon-pull-request.ts:652`, #70's comment on the failed checks, which the finding leaves and this pass leaves. `trail/phases/phase-1.md:12` says that a pull request the look found or a press opened "is another address than any the work item held". That was false at its own commit, and the record stays as it reads. HEAD holds that both can store the address the work item held closed, and that both carry its events. Runs: in `apps/desktop`, `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs` over the 172 files `node apps/desktop/scripts/tests-reading.mjs` prints for the changed paths printed `Test Files  165 passed | 7 skipped (172)`, `Tests  1521 passed | 13 skipped (1534)`. `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/daemon-pull-request.test.ts test/daemon-open-pull-request.test.ts` printed `Tests  44 passed (44)`. `pnpm run typecheck` exited 0 at `caf369334` and at `6e3843153`.
location: `apps/desktop/src/daemon/daemon-pull-request-comments.ts`, `agentory/threads/1797363381-others-writing-on-the-pull-request/changelog.md`
```

## Confirmations

What matched: after the merge, the change still does what issue #71 asks, apart from finding 1. `github.ts#viewPullRequestUpdated` reads `updatedAt` and also reads the checks as #918 does (`checksOf(rollup, events)`). `scheduleWatch` starts the comments reads the turn owes after the merge turns' reads end. The policy paragraph holds both works' text: `git diff --word-diff=porcelain origin/release/v0.9.0 HEAD` of `docs/architecture.md` and of `docs/architecture.ko.md` printed this work's two additions alone. Owlery still writes nothing on the pull request: the resolution adds no call of `gh`, and #918's `readCheckEvents` is a read whose query holds no `reviewThreads`, so neither stand-in takes it for the comments read. Executed and read at those units.

What matched: what worked before still works, #918's behaviour among it. Each read's merge turn ends in the read's `finally`, before the turn calls `readOutputs` and `comments.readOwed`. So a comments read holds no turn of a base, and a merge waits on no comments read. `adopt` passes #918's `undefined` turn to `mergeRead` as the base does. The chain's stand-in keys #918's `rules`, `runs` and `compare` in the `api` line, and this work's comments read on the line after it. `calls()` still leaves out the drafts read and the comments read, and its refusal names #918's reads. `585765caf` has `watch-merge.test.ts`'s own stand-in answer the comments read with `NO_WRITING` before it notes a call, and changes no assertion. Read at `chain-run.ts:229-281`, `chain-run.ts:296-302`, `daemon-pull-request.ts:355-380` and `watch-merge.test.ts:118-127`.

What matched: the tests protect the seams the range touches. The seams are `viewPullRequestUpdated`'s `updatedAt` and its `checksOf(rollup, events)`, the turn's call of `comments.readOwed` and its merge turns, the chain stand-in's comments key and `compare` key, and `watch-merge.test.ts`'s comments line. `trail/phases/base-merge.md` claims a break of each, with the cases that failed. This round read each `--replace` against its seam and each `--tests` command against the modules on both sides, and reading settles each claim. The comments line of `watch-merge.test.ts` was seen red at `5c31e8a8b`, before the line, in case A1 at `:190`. This round broke none again.

What matched: each subject the frame placed in a module of its own stays there after the merge. The resolution moved no logic of the comments reads, the comment events or their texts out of `daemon-pull-request-comments.ts`, `comment-events.ts` or `comment-texts.ts`. `daemon.ts` holds 995 lines, the base's count, since this work's wiring stays line-neutral. Read at `git show 5c31e8a8b` and `git diff --stat origin/release/v0.9.0 HEAD`.

One subject: `apps/desktop/src/renderer/index.html` holds one subject, the page's markup and its styles. This work adds the comments part's container and its styles beside the pull request section's others.

One subject: `apps/desktop/src/renderer/renderer.ts` holds one subject, the window's entry that routes each message of the daemon to the part that asked. This work adds the comments part's entries in its table of handlers and their imports.

One subject: `apps/desktop/test/chain-pull-request.test.ts` holds one subject, the cases of the chain's pull request stage. This work adds one case of that stage, the carry of the comment events across a later head.

One subject: `apps/desktop/test/screenshots-views.ts` holds one subject, the screenshot run's table of views. This work adds the one view `pull-request-comments`, whose body stands in `apps/desktop/test/screenshots-comments.ts`.

## Nits

| What differs | Location |
|---|---|
| The row of #918 in *Overlap with the release* says the two works' operations "quote different sentences of the paragraph, so the settle applies both in either order", and that this work "resolves the two files there". At the target, #918's operation on `docs/architecture.md` quotes "to read the repository's default branch and merge method,", which this work's first operation's `from` also holds, and the Korean pair overlaps the same way. The merge resolved six files. The settle's dry run names such a pair on a `same text:` line and keeps what each `to` adds, as the merge already did, so no reader acts wrongly. | `agentory/threads/1797363381-others-writing-on-the-pull-request/frame/plan.md:76` |
| The row on the screenshot run after the merge names `apps/desktop/src/renderer/index.html` and `apps/desktop/src/shared/` as the paths the `screenshots` entry selects. The merge also touches `apps/desktop/src/renderer/machine.ts`, `apps/desktop/src/renderer/view/machine.ts`, `apps/desktop/src/main/update-source.ts`, `apps/desktop/src/main/update-trust.ts`, `apps/desktop/test/screenshots-app.ts` and `apps/desktop/test/screenshots-views.ts`. The orchestrator takes the run either way. | `agentory/threads/1797363381-others-writing-on-the-pull-request/gaps.md:11` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether resolving a review thread on GitHub moves the pull request's `updatedAt`, carried from round 1 unchanged. | `apps/desktop/src/daemon/daemon-pull-request-comments.ts#commentsDue`, `agentory/threads/1797363381-others-writing-on-the-pull-request/frame/design.md` G4 | the orchestrator, in the run on the real path that phase 2's *Verified by* cell names |
| Whether the two committed shots of the view `pull-request-comments` stand unchanged after the merge. This round read that none of the merge's selected paths reaches that view, and ran no screenshot run. | `agentory/threads/1797363381-others-writing-on-the-pull-request/screenshots/`, `gaps.md` `## Not verified` | the orchestrator, in the screenshot run the `gaps.md` row names |
| The suite, the repository-wide lint and the typecheck at the target, `unverified` by this round under contract rule 2. | the broad gate | the orchestrator, in its broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_adopt_reopened.test.ts`, in `<clone>/apps/desktop`. A daemon on a temporary repository whose work item stores a closed pull request at `PULL_REQUEST_URL`, holding lee's request for changes set aside. Its branch is pushed to a bare remote, and the stand-in for `gh` lists that pull request open, views it open with a new `updatedAt`, and answers the comments read with the same review. | `Tests  1 failed (1)`. It printed `{"adopted":"none","afterRead":[{"taken":null,"since":7}]}`, and its one assertion failed with "expected null to be 'set aside'" (finding 1). |
| `git grep -n -E "setWorkItem\(" HEAD -- apps/desktop/src/daemon`, its lines that store `pullRequest`, in the worktree | Nine stores. `daemon-pull-request.ts:660` (`adopt`) and `daemon-open-pull-request.ts:179` (the press) write a pull request read anew with no carry of the comment events. `daemon-pull-request.ts:280` carries them through `commentsCarried`. The others write from the stored pull request (finding 1). |
| `git grep -n -F "another than any the work item" HEAD -- apps docs`, in the worktree | `daemon-pull-request.ts:649` (#70's, on the failed checks) and `daemon-pull-request.ts:662` (finding 1) |
| `git diff --word-diff=porcelain origin/release/v0.9.0 HEAD -- docs/architecture.md`, and the same of `docs/architecture.ko.md` | Each printed two added runs: the read of what other logins wrote among the calls of `gh`, and the sentences on the comment events |
| For `frame/design.md:134` and `:143`, every run of 15 words of the `to` that stands in `docs/product.md` and `docs/architecture.md`, with case and runs of white space folded, by a `python3` script run in the worktree | Four runs for each, all inside "a review, a comment on a line or a file of the diff, and a comment of the" |
