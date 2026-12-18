# Review round 1: 1797542315-a-failed-body-rewrite-is-only-logged

```iadd
target: 0a48b9e5b against origin/release/v0.10.2
```

This round reviewed the branch against its merge base with the release branch, `132afee09`. The release branch has since moved to `32f330137` (#1507, #1508), and `git merge-tree --write-tree HEAD origin/release/v0.10.2` exits 0, so that merge has no conflict. No earlier round exists, so no fact is carried from one.

## Findings

### 1. For a branch pushed under another name, the window says GitHub lists no open pull request of the branch while it shows that pull request open, and the body is never rewritten

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/pull-request-send.ts:161`, `apps/desktop/src/daemon/daemon-pull-request.ts:516`, `apps/desktop/src/daemon/daemon-pull-request.ts:526`, `apps/desktop/src/daemon/pull-request-watch.ts:140`, `apps/desktop/test/daemon-pull-request.test.ts`
evidence: read `apps/desktop/src/daemon/pull-request-find.ts:62-69`, `apps/desktop/src/daemon/pull-request-find.ts:173-183`, `apps/desktop/src/daemon/daemon-pull-request.ts:675-699`, `apps/desktop/src/daemon/daemon-pull-request.ts:516-527`, `apps/desktop/src/daemon/pull-request-send.ts:160-163`, `apps/desktop/src/daemon/github.ts:363-364`, `apps/desktop/test/pull-request-find.test.ts:37`
```

Why it matters: the look finds a work item's pull request under the name the remote holds the branch under. That name is the branch's upstream on its remote, and it may differ from the local name (`pull-request-find.ts:62-69`, the case at `pull-request-find.test.ts:37`). The look then adopts the pull request whose `headRefName` is that name (`pull-request-find.ts:175-182`), with `pushed` `""`, and passes it through `followHead` (`daemon-pull-request.ts:686-687`). `followHead` takes the branch from `rewriteOf`, which is the work item's local name (`daemon-pull-request.ts:516`). `followCleared` lists the open pull requests with `gh pr list --head <that local name>` (`pull-request-send.ts:161`, `github.ts:364`). GitHub lists none under the local name, so `followCleared` answers 0. Before this work the read then gave up in silence. Now it stores, at every read, "GitHub lists no open pull request of the branch, and Owlery rewrites the body only where it lists one" (`pull-request-watch.ts:140`). The view shows that sentence under the very pull request it calls absent, with the state "Open" above it. The committed shot `screenshots/night-watch-light-rewrite-failed.png` shows that pairing for the scene's stand-in. For such a branch the sentence is false. The person can do nothing it points at: no second pull request is open and none is missing. The body is never rewritten, so "Merge" stays refused for good.

The cause predates this work: the rewrite has always listed under the local name. This work makes it visible as a wrong statement. No frame sentence covers the case: G3 lists "GitHub lists no open pull request of the branch" as an outcome and does not foresee a branch whose name on the remote differs.

The fix lists under the name the look reads, in place of the local name:

```text
In `followHead` (apps/desktop/src/daemon/daemon-pull-request.ts), before the call
of `followCleared`, read the name the remote holds the branch under with
`pull-request-find.ts#branchRefs(repository.folder, [branch])` and
`pull-request-find.ts#pushedAs(branch, refs, item.baseBranch)`, and give
`followCleared` that name for its `gh pr list --head`, keeping `branch` for
`branchHead` and `workItemDirectory`, which read the local branch.
Where `pushedAs` gives null, no rewrite is owed at GitHub's head, since the
remote holds no branch of the work item: store no sentence, as for a head git
does not answer as the branch's.
The `listed` sentence of `rewriteFailureSays` then names the branch it listed,
`GitHub lists no open pull request of the branch \`<name>\``, so a person reads
which name was asked.
A case of the adoption in apps/desktop/test/daemon-pull-request.test.ts pushes the
branch as `git push -u origin <local>:<other>`, clears the head, and asserts the
body is sent and no sentence stored.
```

That fix adds a git read and touches a decision outside *Scope*, so the fix pass may judge it larger than one pass. In that case the orchestrator files it as an issue and closes this finding `deferred #<issue>`. Until then the sentence stays false for such a branch.

```iadd
verdict: fixed f8d564ce9
answer: Fixed where it is produced, in `followHead` alone (45088b184, with the cases in 4b9cd7f47, 57da3e37c and f8d564ce9): inside the rewrite's try it reads the name the remote holds the branch under with the look's own `pull-request-find.ts#branchRefs` and `#pushedAs` (given `item.baseBranch`), falls back to the local name where `pushedAs` gives null, gives that name to `followCleared` for `gh pr list --head`, and `rewriteFailureSays` now names it ("GitHub lists 2 open pull requests of the branch `<name>`, ..."); `Unrewritten`'s count variant gained `branch`, and no unit, look change or store field was added, so nothing was deferred. I took `pushedAs` over the pull request's head branch as GitHub gives it because `gh pr view` stores no head branch name (`PullRequest` holds none) and adding one would reach `github.ts#VIEW_FIELDS` and the store's form. Where `pushedAs` gives null I list under the local name, not "no sentence" as the paste-ready fix had it: the pull request is open at a cleared head the branch stands at, and silence there is the symptom #1435 removes, while the sentence that names the branch stays true. What the replaced `--head <local name>` handled: a branch pushed under its own name with its upstream on it, kept and held by `daemon-open-pull-request.test.ts` "has the watch rewrite the body of a pull request the press opened ..." and `chain-pull-request.test.ts` "writes the inspection into the body of the cleared pull request a pane's session opened ..."; a branch git holds no remote name of, as one whose upstream is its base and whose remote-tracking branch is gone, kept by the fallback and held by the new case "lists the branch's open pull requests under its own name where git holds no name of it on a remote ..." in `daemon-open-pull-request.test.ts`, which `agentic red --from 3bdf50c5f` showed passing before the change ("not red"); a branch pushed under another name, dropped, which is this finding's defect. The new case "lists the branch's open pull requests under the name the remote holds the branch under, ..." in `daemon-pull-request.test.ts` pushes `HEAD:refs/heads/cleared-elsewhere` with `-u`, has a fork's pull request of that name listed beside the work item's, asserts the stored sentence names `cleared-elsewhere`, then that the body is sent with no sentence and every `--head` names `cleared-elsewhere`; `agentic red --from 3bdf50c5f` on `daemon-pull-request.ts` showed it red at the sentence's branch line. Mutants of the fix, all red: `followCleared` given `branch` in place of the remote's name (red at the `--head` line of the new adoption case), `rewriteFailureSays` given `branch` in place of the remote's name (red at its sentence line), `pushedAs` given `null` for the base (red in the fallback case, `--head main`), the fallback `?? ""` (red in the fallback case), and in `pull-request-watch.ts` the sentence without the branch's name (red in `pull-request-watch.test.ts`); none survived. The class, listed by `git grep -n '"--head"' -- apps/desktop/src`, which names each call of `gh` by a head branch: `followCleared` (fixed here); `sendHead`'s list and `createPullRequest`, which stand after `pushBranch` pushes `<commit>:refs/heads/<branch>` under the local name and sets the upstream to it, so the local name is the remote's there; `release-close-github.ts:101`, which lists a release branch and no work item's. The sentence in the screenshot scene names the scene's branch (`screenshots-app.ts#unrewrittenBranch`), and the two shots retaken for finding 2 show it. `frame/design.md` S3 and *Scope* do not say that the watch lists under the remote's name or that the sentence names the branch; the orchestrator corrects its row. The changelog fragment's first bullet names the branch and a new bullet says the watch asks under the remote's name.
location: `apps/desktop/test/daemon-open-pull-request.test.ts`, `apps/desktop/test/pull-request-watch.test.ts`, `apps/desktop/test/screenshots-app.ts`, `apps/desktop/test/screenshots-views.ts`, `agentory/threads/1797542315-a-failed-body-rewrite-is-only-logged/changelog.md`
```

### 2. The view says twice, in adjacent sentences about the same seven characters, that the body does not carry the inspection cleared there

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/pull-request-watch.ts:141`, `apps/desktop/test/pull-request-watch.test.ts:141`, `apps/desktop/test/daemon-open-pull-request.test.ts:451`, `apps/desktop/test/repositories.test.ts:371`, `apps/desktop/test/view-line.test.ts:808`, `agentory/threads/1797542315-a-failed-body-rewrite-is-only-logged/screenshots/night-watch-dark-rewrite-failed.png`, `agentory/threads/1797542315-a-failed-body-rewrite-is-only-logged/screenshots/night-watch-light-rewrite-failed.png`
evidence: executed `git grep -n -F "so the body does not carry the inspection cleared there" -- apps docs`; read `apps/desktop/src/shared/merge-offer.ts:32-34`, `apps/desktop/src/shared/merge-offer.ts:89`, `agentory/threads/1797542315-a-failed-body-rewrite-is-only-logged/screenshots/night-watch-light-rewrite-failed.png`
```

Why it matters: the orchestrator asked whether the window says the same fact twice. It does. In the committed shot the new sentence reads "Owlery did not rewrite the pull request's body for its head on GitHub, `d986be1`, so the body does not carry the inspection cleared there: GitHub lists no open pull request …". The line directly under it is #1463's `bodyStaleSays`: "The pull request's head on GitHub, `d986be1`, is not a commit Owlery sent with the pull request's body, so the body does not carry the inspection cleared there and the pull request does not merge." Both stand at every open pull request that is not a draft, whose head is cleared, and whose stage did not stop (`merge-offer.ts:86-90`). That is the common case. The clause "so the body does not carry the inspection cleared there" adds nothing that "did not rewrite the pull request's body for its head on GitHub" has not already said. Where the merge sentence is a draft's or a stopped stage's, the shorter sentence still says the body was not rewritten for that head.

The order of the two sentences is right, and this finding does not dispute it. S6 places the new sentence above the merge button, so the person reads why, then what it holds. The clause is the build's own wording. *Alternatives considered* leaves the words beyond S1 to S3 to the build. S1 asks for the head, that Owlery did not rewrite the body for it, and the reason, and none of these needs the clause.

The search above printed the sentence's statements in `pull-request-watch.ts:141` and in four test files. It also printed `merge-offer.ts:33` and `merge-offer.test.ts:70`, which belong to #1463 and stay. The fix covers each of this work's statements, and the two committed shots, which the screenshot run takes again. The search is a sample under contract rule 19: a statement of the words in another form would escape it.

```ts
// apps/desktop/src/daemon/pull-request-watch.ts, rewriteFailureSays
  return `Owlery did not rewrite the pull request's body for its head on GitHub, \`${head.slice(0, 7)}\`: ${because}.`;
// apps/desktop/test/pull-request-watch.test.ts:141
  const head = "Owlery did not rewrite the pull request's body for its head on GitHub, `ccccccc`:";
// apps/desktop/test/daemon-open-pull-request.test.ts:451
  const unrewritten = (head: string, why: string): string => `Owlery did not rewrite the pull request's body for its head on GitHub, \`${head.slice(0, 7)}\`: ${why}.`;
// apps/desktop/test/repositories.test.ts:371 and apps/desktop/test/view-line.test.ts:808: the same words in each literal
//   "Owlery did not rewrite the pull request's body for its head on GitHub, `<7>`: gh pr edit exited with code 1: HTTP 403."
// The docstring of rewriteFailureSays, which lists what the sentence says, needs no change: it names no consequence.
// Then `pnpm --filter @owlery/desktop run screenshots` takes the two shots of the view `rewrite-failed` again.
```

```iadd
verdict: fixed b8cf53fbc
answer: The clause ", so the body does not carry the inspection cleared there" is gone from `pull-request-watch.ts#rewriteFailureSays` (45088b184), which now reads "Owlery did not rewrite the pull request's body for its head on GitHub, `<7>`: <why>.", and from each statement of it in `test/pull-request-watch.test.ts`, `test/daemon-open-pull-request.test.ts`, `test/repositories.test.ts` and `test/view-line.test.ts`; its docstring named no consequence and stays. A mutant that puts the clause back is red in `pull-request-watch.test.ts`. The two shots of the view `rewrite-failed` were taken again with `OWLERY_SCREENSHOT_DIR=<scratch>/shots OWLERY_SCREENSHOT_THEMES=night-watch pnpm run screenshots` in `apps/desktop` (`Test Files  1 passed (1)`), where `<scratch>` is the pass's scratch folder; b8cf53fbc commits those two alone. I read both: the sentence stands above #1463's `bodyStaleSays` without the clause and names the branch (finding 1). The evidence command, `git grep -n -F "so the body does not carry the inspection cleared there" -- apps docs`, run again after the last fix commit, prints `apps/desktop/src/shared/merge-offer.ts:33` and `apps/desktop/test/merge-offer.test.ts:70`, both #1463's `bodyStaleSays`, which keeps the clause as its own sentence. `trail/phases/phase-1.md:15` and `trail/phases/phase-2.md:22` quote the sentence with the clause as it stood at their commits and stay as they read; HEAD holds it without the clause.
```

## Confirmations

What matched: whether the change does what the issue asks. It does. Each outcome of a rewrite the read owed that does not go now stores a sentence on `PullRequest.rewriteFailure`: a step that throws (`daemon-pull-request.ts:528-532`), a count other than one (`daemon-pull-request.ts:527`), and a missing directory or a resting failed try (`daemon-pull-request.ts:517-519`, `pull-request-watch.ts#unrewrittenSays`). The view draws it under the pull request (`facts.ts:304`, `column.ts:419`, `index.html` `#pull-request-rewrite-failure`). The case *Done when* asks for is "stores why the watch's rewrite did not go where gh pr edit refused it …" in `test/daemon-open-pull-request.test.ts`. It holds the stand-in's refusal of `gh pr edit` and the sentence `pullRequestFacts` gives the view. Read.

What matched: whether what worked before still works. `followCleared`'s answer changed from a boolean to a count, and `followHead` is its one caller (`git grep followCleared`, executed). The pull request stage and the open press store a fresh pull request with no sentence (`daemon-pull-request.ts:284`, `daemon-open-pull-request.ts:181`). The adoption carries the sentence through `storeRead`, which keeps it (`daemon-pull-request.ts:720-726`). No call of `gh` is added, and the rest wait stands as it was (S7). The exception is finding 1. Read.

What matched: whether the tests protect the change. Each seam the diff touches between the daemon's store, the watch's decision, the store's reader and the view's words was broken in turn. Each break failed a case (breaks 1 to 5 under `## Probes`). The line of `column.ts` that draws the sentence, and its rule in `index.html`, are read by no test file outside the screenshot run (`grep -rln "pull-request-failure\|pull-request-rewrite-failure" apps/desktop/test`, executed: `screenshots-views.ts` alone). The view `rewrite-failed` waits on that element's text. Its two shots were taken at `b91f09608`, and only records follow that commit, so they show the code at the target. Read.

What matched: the frame gap the build filled, where git names another head than GitHub's, or none, after `rewriteOf` gave a rewrite (`daemon-pull-request.ts:522-523`). The correction row of `frame/plan.md` *Judgments of the run* rewrote S4. Under it, a head git does not answer as the branch's head at that read owes no rewrite and holds no sentence. A null head is such a head. The build follows the corrected S4, and the place where `followHead` asks git before `rewriteOf` (`daemon-pull-request.ts:509-513`) gives the same answer. No reader breaks on it: the daemon's reading of the branch follows the branch while a window is connected, so the state lasts one read for the person who looks. Read.

What matched: `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.2` printed one line, `unreached export apps/desktop/test/screenshots.ts:12 VIEWS`. It is no case. `VIEWS` is read in its own file, by the type `View` and by `shots` (`screenshots.ts:13`, `screenshots.ts:44`). It was exported at the merge base too. The change only adds the view `rewrite-failed` to it, so no case stands to remove or merge. Executed.

What matched: the new cases against their groups. The three cases of `test/pull-request-watch.test.ts` cover `rewriteFailureSays` and `unrewrittenSays`, which are new. The case of two open pull requests in `test/daemon-open-pull-request.test.ts` asserts the stored sentence. The existing case of a second open pull request asserts that `pushed` is not the cleared head. So the two hold different facts. The cases of `test/repositories.test.ts` and `test/view-line.test.ts` hold the store's reading and the view's open-only reading, which no earlier case holds. Read.

What matched: `## Rule changes`. Each `to:` text of `frame/design.md` stands in its document and section at the target, in both editions (`git diff --word-diff` over the four documents, executed). The `why:` of `## Removes` and the *Phases* cells still hold after the correction row: no existing case of the watch's rewrite changed what it asserts. Executed.

What matched: the suite label. The phase records name each run they took as a run of the phase's listed files. `gaps.md` `## Not verified` names the orchestrator for the run on the real path that the plan's *Verified by* cell gives it. Neither record says the whole suite passed. Read.

What matched: the release brief's items 3 and 4. No record of the work item names a path or a user of the machine (`git grep -i -e "/Users/" -e "/private/tmp" -e "scratchpad"` over the work item's directory, executed: nothing). The committed shots draw the screenshot run's own scene folder, which #1453 addresses. No other product is named. Executed.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` still holds the one subject of a work item's pull request: the stage that sends it, the watch's reads and stores, the adoption and the delegated merge. It grew by the store of the watch's sentence and the docstrings that say so.

One subject: `apps/desktop/src/renderer/index.html` still holds the window's markup and style, and is listed in `EXCEPTIONS` of `scripts/file-sizes.mjs`. It grew by one element and two selectors beside the failed read's.

One subject: `apps/desktop/test/screenshots-views.ts` still holds the screenshot run's views. It grew by the view `rewrite-failed` and by the scroll that the view `resume` now needs.

One subject: `apps/desktop/test/view-line.test.ts` still holds the cases of the words a work item's line and its view give. It grew by the case of the new sentence and the field in two existing comparisons.

## Nits

| What differs | Location |
|---|---|
| The correction row says that since #1463 the adoption "no longer stores through `storeRead`". `adopt` still stores through `storeRead` (`daemon-pull-request.ts:699`), which keeps the sentence its `followHead` gave. The row's conclusion, that the adoption stores the sentence, holds. | `agentory/threads/1797542315-a-failed-body-rewrite-is-only-logged/frame/plan.md` *Judgments of the run* |
| The third bullet presents the rest wait as this work's change ("A rewrite that failed is not tried again at each read"). That wait stood before this work (`follows`, G1). What this work adds is the sentence that stands during the wait. | `agentory/threads/1797542315-a-failed-body-rewrite-is-only-logged/changelog.md:7` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The run on the real path of the plan's *Phases* row 1: a probe pull request whose rewrite does not go shows S3's sentence, and the sentence goes once the second pull request closes. | `gaps.md` `## Not verified` | the orchestrator |
| The broad gate, which this round did not run (contract rule 2). The suite stands `unverified`. | the work item's branch at the round's target | the orchestrator |
| The merge of the release branch's `#1507` and `#1508` into this branch. This round reviewed against the merge base, and `#1508` changes other rows of `docs/design.md` *Components and their states*. | `docs/design.md` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.2`, from the repository's top | Named `daemon-pull-request.ts` (863 lines, 849 at the merge base), `index.html` (1983, 1982), `screenshots-views.ts` (905, 892) and `view-line.test.ts` (914, 908). Exit 0. |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.2`, from the repository's top | Printed `unreached export apps/desktop/test/screenshots.ts:12 VIEWS`. Exit 0. |
| Break 1: `rewriteFailure: _____, ` taken out of the destructuring at `daemon-pull-request.ts:451`, then `node scripts/test-in-electron.mjs test/daemon-open-pull-request.test.ts -t "1435\|how many open pull requests"` in `apps/desktop`, restored after | 2 failed: both new cases, each on its assertion that the sentence goes once the body is sent (lines 491 and 507). |
| Break 2: `{ ...read, rewriteFailure: says }` at `daemon-pull-request.ts:519` replaced with `read`, then the same command, restored after | 1 failed: "stores why the watch's rewrite did not go where gh pr edit refused it …", on the reads within the rest wait (line 475). |
| Break 3: the count's sentence at `daemon-pull-request.ts:527` replaced with `read`, then the same command, restored after | 1 failed: "stores how many open pull requests GitHub lists for the branch …" (line 503). |
| Break 4: the copy of `rewriteFailure` taken out of `pullRequestOf` at `github.ts:788`, then `node scripts/test-in-electron.mjs test/repositories.test.ts -t 1435` in `apps/desktop`, restored after | 1 failed: "keeps why Owlery did not rewrite a pull request's body …" (line 373). |
| Break 5: the open-only guard at `facts.ts:304` replaced with `pullRequest.rewriteFailure ?? ""`, then `node scripts/test-in-electron.mjs test/view-line.test.ts -t "rewrite its body"` in `apps/desktop`, restored after | 1 failed: "says under an open pull request …", at `merged` (line 810). |
| `git status --porcelain` after the last restore | Printed nothing. |
