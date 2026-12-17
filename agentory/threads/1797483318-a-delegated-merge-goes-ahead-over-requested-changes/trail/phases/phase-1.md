# Phase 1: 1797483318-a-delegated-merge-goes-ahead-over-requested-changes

## What this phase found

**The frame holds, and the build kept every `chosen` row and handover as stated.** It was judged against `frame/design.md` *Grounding* at `59a1f079e` and against the tree at the phase's start, `bbb650566`. G1, G2, G3, G5, G7 and G9 read as the frame states them, and G8 as the next paragraph says. The plan's *Judgments of the run* holds no correction row.

**One frame statement the tree contradicts in part, named here as no statement to fold.** G8 says the release's merge reads apart and "does not decide through `apps/desktop/src/daemon/chain/pull-request.ts`". That holds for `mergeOwed`. But `apps/desktop/src/daemon/release-close.ts#closeMergeOwed` takes the type `MergeReads` from that module. So the build left `MergeReads` with its three reads, which the release's close still takes, and added `WatchMergeReads`, `MergeReads` with `reviews`, which `mergeOwed` alone takes. The release's close reads no review, as *Scope* "Out" states. Judged against `frame/design.md` *Scope* "Out", the first item.

**The names and types phase 2 imports** (the `left to the build` row on the two modules' exports, read by phase 2):

- `apps/desktop/src/shared/changes-requested.ts` exports `ReviewRead`, `changesRequested`, `NO_LOGIN` and `authorsSaid`. `ReviewRead` is `{ author: string | null; review: string | null; written: string; id: number }`, the fields of a stored `CommentEvent`. So phase 2 can pass the stored `comments` of a pull request to `changesRequested` as they stand. A comment on the diff or in the conversation holds `review: null` and counts as none, which a case of `apps/desktop/test/changes-requested.test.ts` holds. `changesRequested` gives `(string | null)[]`, oldest request first. `authorsSaid` gives the phrase `docs/design.md`'s rule change spells: "dana", "dana and lee", "dana, lee and kim", with `NO_LOGIN`, "a deleted account", for null.
- `apps/desktop/src/daemon/merge-reviews.ts` exports `REVIEWS_PAGE`, `REVIEWS_QUERY`, `reviewsArgs`, `MergeReviews`, `ReviewsPage`, `mergeReviewsOf`, `changesHeldSays` and `readMergeReviews`.
- H1 is `PullRequest.changesHold?: (string | null)[]`. `apps/desktop/src/daemon/github.ts#pullRequestOf` keeps it only where it names an author, and `isPullRequest` refuses a store whose `changesHold` is no list of logins and nulls. `mergeOwed`'s `false` answer carries it as `changes` only on the reviews hold.

**The query and its pages** (the `left to the build` row, read by no other program). The query is named `MergeReviews`, and it reads `reviews(first: 100, after: $cursor)` with `pageInfo { hasNextPage endCursor }` and each review's `databaseId`, `state`, `submittedAt` and `author { login }`. It takes one `gh api graphql` call for each page, oldest first, passing `-f cursor=` from the second page on. The query's name is what the stand-ins key it by, since no other query of Owlery holds it. A page that says another follows with no cursor, and a cursor GitHub gives a second time, hold the merge as an answer that does not read, so a broken answer cannot loop. A review that approves or requests changes and holds no whole id or no time holds the merge the same way, since the rule cannot place it. A review in any other state is left out whatever it holds.

**The words of the hold's sentence** (the `left to the build` row, pinned by `apps/desktop/test/merge-reviews.test.ts`): "Owlery holds the merge while the changes dana requested stand: it merges once dana approves or the request is dismissed on GitHub, and "Merge" in the work item's view merges over it." Several logins read "...once each of them approves or their request is dismissed on GitHub, ... merges over them.", and one author with no login reads "...once the request is dismissed on GitHub". A read that failed reads "Owlery could not read the reviews of the pull request, so it does not merge it: <why>.", in the form of the other reads of a merge. The words of the line's second row are phase 2's.

**The stand-ins of `gh` taught the reviews read** (the `left to the build` row, read by the proofer). The method: every stand-in that answers a delegated merge answers the reads a merge takes, so a search of `apps/desktop/test` for `rules/branches` and `/compare/` lists each one. It listed `base-tip.test.ts`, `chain-pull-request.test.ts`, `chain-run.ts`, `daemon-merge-pull-request.test.ts`, `daemon-release-close.test.ts`, `gh-stand-in.test.ts`, `merge-method.test.ts` and `watch-merge.test.ts`. The two stand-ins that run a delegated merge are `chain-run.ts#ghStandIn` and `watch-merge.test.ts#mergeGh`, the two of *Scope* item 4, and both were taught. `ghStandIn` keys the read as the kind `reviews` of `GH_CALLS` and lists it among `calls`, as the other reads a merge takes. The others are no stand-in of a delegated merge: the press and the release's close read no review, and the rest call a read function directly. `apps/desktop/test/fixtures/sample-gh/gh` answers no rules read either, and no work item of the screenshot scene delegates its merge (a search of `apps/desktop/test/screenshots*.ts` and `batch-closes.ts` for `destination: "merge"` and `Merge | Owlery` found none), so no shot changes.

**The test files of the new cases** (the `left to the build` row): the rule's cases stand in `apps/desktop/test/changes-requested.test.ts` and the read's in `apps/desktop/test/merge-reviews.test.ts`, both of the layer `logic`. The hold's order and its arms stand in `apps/desktop/test/pull-request-owed.test.ts`. The hold and release through the watch, and the press that drops H1, stand in `apps/desktop/test/watch-merge.test.ts`. H1's store stands in `apps/desktop/test/repositories.test.ts`.

**`docs/iadd.md` and `docs/iadd.ko.md` now state words phase 2 builds.** The phase wrote the three operations of `## Rule changes` on each, as *Phases* row 1 gives them. Two sentences they add say that the work item's line names who requested the changes and that the view names them beside the button. Phase 2 builds both, in the same pull request.

**Mutation claims.** Each command ran in `<root>/apps/desktop` at `2418230b1`, and `<scratch>` stands for the phase's scratch directory. Every new case belongs to a unit the phase adds, a seam it touches or a stand-in it teaches, so each is shown able to fail by one of these breaks.

The rule's breaks: the skip of a review that counts as none, the key of a review with no login, the tie by GitHub's id, a later opinion taking the place of an earlier one, the order of the authors, the name of an author with no login, and the phrase's join. They ran under the cases of `apps/desktop/test/changes-requested.test.ts`:

```
agentic mutate src/shared/changes-requested.ts --replace 'if (!OPINIONS.has(review.review)) continue;' 'if (review.review === null) continue;' --replace 'const key = review.author ?? review.id;' 'const key = review.author ?? "none";' --replace 'return by > 0 || (!(by < 0) && a.id > b.id);' 'return by > 0;' --replace 'if (kept === undefined || later(review, kept)) standing.set(key, review);' 'if (kept === undefined) standing.set(key, review);' --replace 'requests.sort((a, b) => (later(a, b) ? 1 : later(b, a) ? -1 : 0));' '' --replace 'const names = authors.map((author) => author ?? NO_LOGIN);' 'const names = authors.map((author) => author ?? "");' --replace 'return names.length < 2 ? last :' 'return names.length < 3 ? names.join(" and ") :' --tests "node scripts/test-in-electron.mjs test/changes-requested.test.ts" --out <scratch>/mut-changes
agentic mutate: 7 mutants, 6 red, 1 SURVIVED, 0 with no verdict (7.5s)
```

The survivor, mutant 7, gives the same phrase as the code for one name and for two, and a comma join for three, so it broke nothing. Two breaks of the phrase that change what it says took its place:

```
agentic mutate src/shared/changes-requested.ts --replace 'return names.length < 2 ? last :' 'return names.length < 2 ? "" :' --replace '`${names.slice(0, -1).join(", ")} and ${last}`' 'names.join(", ")' --tests "node scripts/test-in-electron.mjs test/changes-requested.test.ts" --out <scratch>/mut-changes-2
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (3.0s)
```

The reviews read's breaks, under the cases of `apps/desktop/test/merge-reviews.test.ts`: the refusal of a next page with no cursor, the note of each cursor asked, the loop over the pages, the hold where a request stands, the refusal of a counted review with no id or time, an approval read as counting, the cursor's argument, the pronoun of several authors, GitHub's errors, an answer that holds no reviews, the author's login, and the hold of a failed call and of an unread page:

```
agentic mutate src/daemon/merge-reviews.ts --replace 'if (info.hasNextPage && typeof info.endCursor !== "string") return' 'if (false) return' --replace 'if (cursor !== null) asked.add(cursor);' '' --replace '} while (cursor !== null);' '} while (false);' --replace 'return changes.length === 0 ? { holds: false, why: null } :' 'return changes.length < 2 ? { holds: false, why: null } :' --replace 'if (typeof node.databaseId !== "number" || !Number.isSafeInteger(node.databaseId) || typeof node.submittedAt !== "string") return' 'if (false) return' --replace '{ APPROVED: "approved", CHANGES_REQUESTED: "changes-requested" }' '{ APPROVED: "commented", CHANGES_REQUESTED: "changes-requested" }' --replace '...(cursor === null ? [] : ["-f", `cursor=${cursor}`]),' '' --replace '${authors.length > 1 ? "them" : "it"}' 'it' --replace 'if (isRecord(value) && Array.isArray(value.errors) && value.errors.length > 0) {' 'if (false) {' --replace 'return { unread: "gh api graphql printed no reviews of a pull request Owlery reads" };' 'return { reviews: [], next: null };' --replace 'const author = isRecord(node.author) && typeof node.author.login === "string" ? node.author.login : null;' 'const author = null;' --replace 'return unreadHold(error instanceof Error ? error.message : String(error));' 'return { holds: false, why: null };' --replace 'if ("unread" in page) return unreadHold(page.unread);' 'if ("unread" in page) return { holds: false, why: null };' --tests "node scripts/test-in-electron.mjs test/merge-reviews.test.ts" --out <scratch>/mut-reviews
agentic mutate: 13 mutants, 13 red, 0 SURVIVED, 0 with no verdict (43.2s)
```

The hold in `apps/desktop/src/daemon/chain/pull-request.ts#mergeOwed`, its removal, its loss of the authors and an empty list of authors carried, under the cases of `apps/desktop/test/pull-request-owed.test.ts`:

```
agentic mutate src/daemon/chain/pull-request.ts --replace '  if (reads.reviews.holds) return reads.reviews.changes.length > 0 ? { owed: false, why: reads.reviews.why, changes: reads.reviews.changes } : held(reads.reviews.why);
' '' --replace '{ owed: false, why: reads.reviews.why, changes: reads.reviews.changes } : held(reads.reviews.why)' 'held(reads.reviews.why) : held(reads.reviews.why)' --replace 'reads.reviews.changes.length > 0 ? { owed: false' 'reads.reviews.changes.length >= 0 ? { owed: false' --tests "node scripts/test-in-electron.mjs test/pull-request-owed.test.ts" --out <scratch>/mut-owed
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (4.1s)
```

The order of the holds (S11), the reviews' hold moved after the method's, under the same cases:

```
agentic mutate src/daemon/chain/pull-request.ts --replace "$L
$M" "$M
$L" --tests "node scripts/test-in-electron.mjs test/pull-request-owed.test.ts" --out <scratch>/mut-owed-2
red: the cases failed against the mutation (exit 1) (2.1s)
```

`$L` was the line of the reviews' hold above, and `$M` the line `  if (reads.method.method === null) return held(reads.method.why);`. The failing line is the case's `expect(mergeOwed(given({ reads: { reviews, method, tip, runs } })))`, which received the method's sentence.

The seams of the watch in `apps/desktop/src/daemon/daemon-pull-request.ts#PullRequestSubject`: the store of H1 with the hold, the drop of H1 at each read, and the call of `merge-reviews.ts#readMergeReviews` in `mergeReads`. They ran under the cases of `apps/desktop/test/watch-merge.test.ts`:

```
agentic mutate src/daemon/daemon-pull-request.ts --replace ', ...(owing.changes === undefined ? {} : { changesHold: owing.changes })' '' --replace 'const { held: _, changesHold: ____, mergeState: ___, ...kept } = before;' 'const { held: _, mergeState: ___, ...kept } = before;' --replace 'readMergeReviews(ask, viewed.url, viewed.number)' 'Promise.resolve({ holds: false, why: null } as const)' --tests "node scripts/test-in-electron.mjs test/watch-merge.test.ts" --timeout 600 --out <scratch>/mut-watch
agentic mutate: 3 mutants, 2 red, 0 SURVIVED, 1 with no verdict (1025.5s)
```

The mutant with no verdict, the drop of H1, spent its 600 s waiting for the machine's slots, which other worktrees' whole runs held, as its output names. It ran again alone, with a longer bound, under the case it breaks:

```
agentic mutate src/daemon/daemon-pull-request.ts --replace 'const { held: _, changesHold: ____, mergeState: ___, ...kept } = before;' 'const { held: _, mergeState: ___, ...kept } = before;' --tests "node scripts/test-in-electron.mjs test/watch-merge.test.ts -t 'holds the merge while a review requests changes'" --timeout 2400 --out <scratch>/mut-watch-2
red: the cases failed against the mutation (exit 1) (1777.3s)
```

Its failing line is the case "holds the merge while a review requests changes"'s assertion that neither the hold's authors nor the second work item's stand after the release, which received `[ undefined, [ 'dana' ], [ 'dana' ] ]`.

The press's drop of H1 in `apps/desktop/src/daemon/daemon-merge-pull-request.ts`, under the case "merges at a person's press of Merge over a request for changes" of `apps/desktop/test/watch-merge.test.ts`. Its failing line received `[ undefined, [ 'dana' ] ]`.

```
agentic mutate src/daemon/daemon-merge-pull-request.ts --replace 'const { held: _, changesHold: _changes, mergeState: __, ...kept } = stored;' 'const { held: _, mergeState: __, ...kept } = stored;' --tests "node scripts/test-in-electron.mjs test/watch-merge.test.ts -t 'merges at a person'" --timeout 2400 --out <scratch>/mut-press
red: the cases failed against the mutation (exit 1) (117.8s)
```

H1's store in `apps/desktop/src/daemon/github.ts`, its copy, its check and its drop where it names no author, under the cases of `apps/desktop/test/repositories.test.ts`:

```
agentic mutate src/daemon/github.ts --replace '...(changesHold === undefined || changesHold.length === 0 ? {} : { changesHold: [...changesHold] }), ' '' --replace '    (value.changesHold === undefined || (Array.isArray(value.changesHold) && value.changesHold.every((author) => author === null || typeof author === "string"))) &&
' '' --replace 'changesHold === undefined || changesHold.length === 0 ? {}' 'changesHold === undefined ? {}' --tests "node scripts/test-in-electron.mjs test/repositories.test.ts" --out <scratch>/mut-store
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (6.6s)
```

The stand-in of `apps/desktop/test/chain-run.ts`, its key of the reviews read, its answer and `callKind`'s kind, under the cases of `apps/desktop/test/gh-stand-in.test.ts`:

```
agentic mutate test/chain-run.ts --replace ' *"query MergeReviews("*) k=reviews ;;' '' --replace "      \`elif [ \"\$k\" = reviews ]; then echo '\${NO_REVIEWS}'\`,
" '' --replace 'if (group === "api" && call === "graphql") return isReviewsRead(args) ? "reviews" : null;' 'if (group === "api" && call === "graphql") return null;' --tests "node scripts/test-in-electron.mjs test/gh-stand-in.test.ts" --timeout 1500 --out <scratch>/mut-standin
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (150.2s)
```

The `github.ts` batch and the first `daemon-pull-request.ts` batch started at once. The `github.ts` batch ended 6.6 s in, while the other's baseline ran 21.8 s, so that baseline may have loaded `github.ts` with a mutant written. Each mutant of the other batch ran after the restore.

**The run on the real path of the first *Done when* item**, as *Verified by* gives it. On 2026-12-17 a probe in `<scratch>` bundled `apps/desktop/src/daemon/merge-reviews.ts` at `2418230b1` with the repository's esbuild. It then called `readMergeReviews` through the person's `gh` 2.92.0 on the public pull requests `gh search prs --review changes_requested --limit 100` listed, read-only, until it met one of each kind the cell names. The command was `node test_tmp_reviews.mjs`, run in `<scratch>`, and it exited 0. The records name neither pull request, since their repositories and logins belong to other products.

- On the first pull request it met where one login's two requests for changes were followed by two reviews that only comment, the read gave `holds: true` with `changes` naming that login alone, in one page.
- On the first pull request it met where one login's four reviews all read `DISMISSED`, the read gave `holds: true` with `changes` naming only another login, whose own request stood. The dismissed login was not named.

Neither pull request held more than one page of reviews, so the read over several pages (S9) stands on the cases of `apps/desktop/test/merge-reviews.test.ts` alone. The hold and its release on a pull request of the person's own need a second login, which `gaps.md` holds for a person, as `frame/questions.md` Q2 does.

**The phase's runs, at `2418230b1`.** The set is the 264 test files `node apps/desktop/scripts/tests-reading.mjs` printed for the 18 paths of `git diff --name-only bbb650566 2418230b1`, read from the working tree before the commit, which held the same paths. The set holds the tree-wide `apps/desktop/test/file-sizes.test.ts` and `apps/desktop/test/citations.test.ts`. It holds files of every layer, the 59 of `app` among them, and `node scripts/test-in-electron.mjs` runs them all, since the suite's whole command `--all` runs every project. In `<root>/apps/desktop`, with `<scratch>/set.txt` the listing's lines less their `apps/desktop/` prefix:

```
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs $(cat <scratch>/set.txt)
Test Files  257 passed | 7 skipped (264)
```

The skipped files are the runs a variable turns on, such as `screenshots.test.ts`, `role-session.test.ts` and `launch.test.ts`. The slowed run of the changed files of the layers `daemon` and `process`:

```
OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/watch-merge.test.ts test/chain-pull-request.test.ts test/gh-stand-in.test.ts
Test Files  3 passed (3)
```

`pnpm run typecheck` in `<root>/apps/desktop` exited 0 at the same tree, before the commit. `agentory/config.json` declares no `Fast checks` key, so no such run was owed. The screenshot run is phase 2's in *Verified by*. Phase 1 changes no view, and the scene delegates no merge, so no shot can show its change.

**The run of a file of the layer `process` slowed.** `apps/desktop/test/gh-stand-in.test.ts` is of the layer `process`, and *Verified by* names a slowed run of the layer `daemon` alone. `docs/testing.md` *The runs of a work item* asks a phase that changes a case of the layers `process`, `daemon`, `pty` and `app` to run its file slowed, and the policy outranks the plan, so the phase ran it slowed too.
