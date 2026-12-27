# Review round 5: 1798312221-a-build-does-not-wait-for-an-issue-done-elsewhere

```aicd
target: 204279050, fixes 00b42d0aa..204279050
```

The range holds the close of round 4, `user-flow.md`, the closures of rows 1 and 4 of `gaps.md`, the sentences `4306ea978` mended, and a merge of the base with no conflict (#2106). It changes no line of code but comments, so every judgment below is by reading.

## Findings

### 1. Two of the mended sentences, in three places, still say otherwise than the code

```aicd
severity: should
kind: unforeseen defect
location: `docs/architecture.md:649`, `docs/architecture.ko.md:649`, `apps/desktop/src/daemon/chain/pull-request.ts:149`
evidence: read `apps/desktop/src/daemon/prerequisite-hold.ts` (`unheldSays`, `heldSays`), `apps/desktop/src/daemon/chain/says.ts` (`recordHoldOf`)
regression: round-4
```

Why it matters: the units are the rule on a build's wait and the comment of `mergeOwed`, both of which `4306ea978` rewrote. H1 of the frame says what each hold is, the pass narrowed the two sentences to it, and each kept one case too many.

`docs/architecture.md`, and its Korean edition, now say that for a local base the chain's sentence says that the wait lasts until the branch is brought up. The code says so only where the work merged, or a commit closed the issue, and the local branch does not hold that commit. While a local base's issue has only a pull request that has not merged, the sentence reads "#7 (title) has not merged into `main`" and names no branch to bring up. So a reader of the rule expects words that the ordinary case does not show.

The comment of `mergeOwed` says that `heldForPerson` marks each hold only a person ends but for three. There is a fourth: a record that the branch's head holds otherwise than the worktree shows (`apart`), which `recordHoldOf` gives `personHold: "record"` and no `heldForPerson`.

What it costs a person: nothing on the screen. It is a `should` since the documents and the comments are what the next change is judged against, and the fix is four lines of text, so this pass can take it.

```md
<!-- docs/architecture.md:649, in place of "For a local base the chain's sentence says that the wait lasts until the branch is brought up and that a start of the chain reads it again." -->
Where the base is a local branch that does not hold the merge commit, or the repository's own commit that closes the issue, the chain's sentence says that the wait lasts until that branch is brought up to hold it and that a start of the chain reads it again.

<!-- docs/architecture.ko.md:649, in place of "로컬 base이면 문장은 그 브랜치가 그 커밋을 담을 때까지 기다린다는 것과 체인을 시작하면 다시 읽는다는 것을 말합니다." -->
base가 로컬 브랜치이고 그 머지 커밋이나 이슈를 닫은 이 저장소의 커밋을 담고 있지 않으면, 문장은 그 브랜치가 그 커밋을 담을 때까지 기다린다는 것과 체인을 시작하면 다시 읽는다는 것을 말합니다.
```

```ts
// apps/desktop/src/daemon/chain/pull-request.ts, the comment of mergeOwed:
 * Each hold says who ends it, and `heldForPerson` marks the ones only a
 * person's act ends, but for a request for changes, an unread heavy decision,
 * and a record that does not read or that the branch's head holds otherwise
 * than the worktree shows, which `changes` and `personHold` say; it is
 * what a build that waits for this merge reads
```

```aicd
verdict: fixed 6bf1011786e5e0d0dfbf08ba25bdfc82ae639560
answer: The three texts stand as the round gives them, and so do the three nits.
```

## Confirmations

What matched, and what round 4 had wrong: that record says that while a failed chain stands stopped, the build that waits for its issue reads "Working". It reads "Needs you". `standingOf` gives a work item whose chain stopped the standing `stopped`, `prerequisiteHold` then marks the issue `person`, and row 7 of the rule puts the build's line under "Needs you". The other work item's own line stands there too, by row 4. The round took "waits for the person on its own line" of `docs/product.md:79` to cover a stopped chain and did not read the hold. The sentence of round 4 no longer holds, and nothing else of that round leaned on it.

What matched: the other sentences `4306ea978` mended, each against the code.

- `docs/product.md:79` and `docs/product.ko.md:79`: the reasons an issue is the person's are the standings `archived`, `closed`, `stopped`, `ended` and `unheld`, no work item, and a ring. "Each one" holds, since an issue with one work item of the standing `waiting` is read by that one. "Working" excludes them.
- `changelog.md`: the same reasons, the pull request that counts whether the issue reads open or closed (`issuePageOf` reads no state for it), and the issue closed by hand that holds the build only where no merged pull request says that it closes it.
- H4 of the frame, and the comments of `closeOwed` and `ReleaseClose`: `mergeHold` takes a release only where `holds` is true.
- The comment of `WaitedIssue.workItems`: the ids are those of the standing `waiting`, which leaves out a closed pull request.
- The comment of `holdOf`: `Hold.asks` names the issues that hold the build and the others on their rings.
- The comment of `onTip`: `tried` is not set where the start is refused, so the next read tries it again.

What matched: the statements this work wrote that say when a line reads "Working" or "Needs you", what counts as an issue done, or who ends a hold. They were listed by printing each line the work adds against its base in `docs/product.md`, `docs/architecture.md`, `docs/aicd.md` and `docs/design.md` with their Korean editions, in `changelog.md`, and in the comments under `apps/desktop/src`, and each was read. Beside those above, the ones with a state beside them are the rows 7 and 11 of `lineState`, `withLineStates`, `Chain.waits`, `WaitedIssue.person`, `prerequisiteHold`, `issuePageOf`, `closerOf`, `mergeHold`, `closeMergeOwed`, `startSettle`, `delegatedMerge`, `BringUp`, `followHead`, `mergeRead` and `buildWaitsSays`. Finding 1 and the nits are what differs. The rows of the rule named by number in `came-back.ts`, `notices.ts` and `summary.ts` name the right rows.

What matched: `user-flow.md`, box by box against `wait.ts`, `daemon-prerequisites.ts` and the rule of the line. The dialog opens with each issue ticked, "Start" asks for a reason, a stopped chain stands under "Needs you" and nothing starts it, and the arrow the inspection named now takes a stopped work item and a ring to "Needs you".

What matched: #2106 brings no hold and no step the rule does not know. The step that files put-off findings is by `owlery` and opens as `FILING_STEP_OPENS`, and the step that keeps those that cost a convenience opens as `KEPT_OPENS`, so `isFindingStep` takes both and no delegated merge waits for either. The session asked for the costs runs as a stage `judgment` of a running chain, so the work item's line reads "Working" by row 8 and a build that waits for it too. Where a person, a limit of time or the budget stops that session, the stage ends as any other, and a chain it stops reads as above.

Limits, each read and none a finding:

- `daemon-release-close.ts#hold` begins a release's hold and leaves the mark of the sentence before it. That sentence may name work Owlery merges itself, and until the read ends, some seconds later, `mergeHold` reads its mark. A pull request the watch reads in those seconds keeps the mark until its next read, so a build can stand under "Needs you" for up to five minutes too long.
- A work item whose chain rests on its request in the turn before the daemon starts it again has no wait on its own line, and the build that waits for it reads "Working". H1 names this case and `docs/product.md` does not.

`apps/desktop/scripts/case-candidates.mjs --new origin/release/next` prints the six lines round 4 judged, and they stand.

Cases that drive another program: none in the range's own commits, which change no test file.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts`, `apps/desktop/src/daemon/repositories.ts`, `apps/desktop/src/daemon/daemon-chain-run.ts`, `apps/desktop/src/daemon/github.ts`, `apps/desktop/test/repositories.test.ts` and `apps/desktop/test/view-line.test.ts` hold the lines of this work round 4 read, unchanged.

## Nits

| What differs | Location |
|---|---|
| H1 says that `heldForPerson` stands where "neither `changesHold` nor `personHold` says so". Where a record holds an unread heavy decision and a step left, both stand. In its place: "and neither `changesHold` nor a `personHold` alone says so" | `frame/design.md:60` |
| The box says that Owlery finds the end when it looks again, every five minutes or as a window opens. A merge it stores of a work item here is read at once. In its place: "Owlery finds a merge of its own work item here at once, and the rest when it looks again: every five minutes while its background part runs, and as you open a window" | `user-flow.md`, the box `look` |
| Before the build starts, git may stop the merge of the base in conflict, and the chain then stops under "Needs you". In its place: "The chain starts again by itself and goes on to the build, or stops under #quot;Needs you#quot; where git cannot merge the base into the branch alone" | `user-flow.md`, the box `goes` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite and the repository-wide lint | row 3 of `gaps.md` | the broad run |
| The run on the real path that closed rows 1 and 4: its closure was read, and its script and log were not | `gaps.md` | the inspector |

## Probes

| Command | Result |
|---|---|
| none: the range changes comments and documents alone | |
