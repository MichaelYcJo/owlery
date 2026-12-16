# Phase 1: 1797363381-others-writing-on-the-pull-request

## What this phase found

**The frame holds for phase 1, as its correction row corrects it.** The row on #918 orders the merges and changes nothing this phase builds: at the phase's start `git merge-base --is-ancestor origin/release/v0.9.0 HEAD` exited 0, and the release branch's head was `a8777687a`, which holds no commit of #918. The merge of the base after #918, and the resolution of `apps/desktop/src/daemon/daemon-pull-request.ts` and `apps/desktop/src/daemon/pull-request-watch.ts` there, are left to that merge. Judged against `frame/plan.md` *Judgments of the run* and *Overlap with the release*.

### Gaps of the frame filled

- **The renderer's table of handlers gains an entry for `pullRequestComments` in this phase.** `apps/desktop/src/renderer/renderer.ts` types its table over every kind of `ServerMessage`, so the answer of H2 fails the typecheck without an entry. The entry lets the answer go, since no part of the window asks for the texts yet. *Scope* item 7 gives the entry to phase 2. Phase 2's builder reads this and replaces the entry with the comments part's own. Judged against `docs/testing.md` *The runs of a work item*, which has a phase run the typecheck before it hands back.
- **The chain's pull request stage carries the stored comment events into the pull request it stores, where both have one address.** H1 says the events are those of the last comments read that succeeded, and the stage stored a pull request built from `gh pr view` alone, so each push of a later cleared head dropped the events. The next comments read then made them new, with no `taken`, and the line a person had freed by "Set aside" would wait again. The stage now keeps them (`comment-events.ts#commentsCarried`), and tells the comments reads' subject of its store (`PullRequestCommentsSubject.replaced`), so a comments read under way across the stage stores nothing, as C11 states. The case is `apps/desktop/test/chain-pull-request.test.ts`, "carries what other logins wrote on the open pull request". The framer and round 1's proofer read this. Phase 3 reads it too, since a hand sets `taken` to a batch's number, which the stage now keeps.
- **A comments read is owed only after a read of the watch that succeeded and stored.** *Scope* item 4 says a comments read is due at "this daemon's first read of a followed pull request". A read whose `gh pr view` failed stores no pull request and gives no `updatedAt`, so it owes none. With the stand-in `test/daemon-run.ts#NO_GH`, every read fails, so no comments read reaches that stand-in, and it is unchanged.
- **What the daemon holds of a work item's comments reads names the pull request's address.** A pull request the look found, or one a person's press opened, is another address than any the work item held, so `daemon-pull-request-comments.ts#commentsDue` owes a comments read at its first read. The look's store owes one at once (`PullRequestSubject.adopt`), as *Scope* item 4 asks. The press (`daemon-open-pull-request.ts`) is unchanged. A press opens a pull request only where the work item stores none open, so no comments read of the same address can be under way across its store, and C11's "a press replaced" is held by the read's own check that the work item still holds the address it read.
- **The comments read asks for each thread comment's `diffHunk`, and the daemon keeps it beside the text.** H4 has a handed comment on the diff quote GitHub's diff hunk, and phase 3 reads it through the query of *Scope* item 1, which only this phase writes. The run folder's file of an event holds `{ text, hunk }`, and `PullRequestCommentsSubject.textOf` gives both for the hand. Phase 3's builder reads this.

### Choices taken from `left to the build` rows of `frame/plan.md` *Alternatives considered*

- **A15.** The `updatedAt` of the last comments read that succeeded is kept in memory, keyed by the work item with the pull request's address, and does not outlive the daemon. C11 then has a new daemon owe one comments read at its first read.
- **A16.** Each text stands in the run folder at `comment-texts/<work item id>/<kind>-<id>.json`, as `{ text, hunk }`, written whole and readable by the user alone (`comment-texts.ts`).
- **A17.** The comments reads keep a bound of four of their own (`COMMENTS_READS_AT_ONCE`), apart from the failures' reads.
- **A20.** The built query, with `rateLimit { cost }` added in a probe file, cost one point against a public pull request of GitHub's own CLI, number 15223, on 2026-12-16. The probe read only. Its command, run in the phase's scratch directory, and the line it printed:

  ```
  gh api graphql --hostname github.com -f owner=cli -f name=cli -F number=15223 -F query=@<scratch>/test_tmp_query.graphql
  {"cost":1} 1 9 5
  ```

  The second line is the probe's own summary of the answer: the cost, then the counts of conversation comments, reviews and review threads. The same answer, read through the built reader, gave 15 events: a bot's review and comment apart, outdated threads at their original lines, and an approval with no words.
- **A21.** The opening comments rewritten for what the watch now reads are those of `apps/desktop/src/daemon/daemon-pull-request.ts`, `apps/desktop/src/shared/protocol-github.ts` and `apps/desktop/src/daemon/github.ts`, the last of which lists each call of `gh` Owlery makes. The search was `git grep` over `apps/desktop/src` and `docs` for `gh pr view`, `calls \`gh\` for`, `what the watch reads`, `the watch reads` and `VIEW_FIELDS`. The comments of `chain/standing.ts` and `comment-stages.ts` state the batch, which phase 3 changes, and stay.

### Departures, and what the next phases need

- **`calls()` of the chain's stand-in for `gh` leaves the comments read out, and `commentReads()` lists it.** *Scope* item 11 asks that a case which names no answer for the comments read still holds. The cases that assert every call of `gh` a daemon made then hold as before. The comments read is told from the drafts' read by its query (`test/chain-run.ts#isCommentsRead`), answered with `NO_WRITING` unless a case names the answer `comments`, and a mutation stays a call the cases' guard refuses.
- **The chain's stand-in lets its lock go when it is ended.** The close of a daemon now ends a comments read under way, and a call of the stand-in ended while it held the lock would leave every later call of the case waiting for it. In one run beside other sessions' runs, before the change, `test/daemon-pull-request-comments.test.ts`'s case on a restart, now "keeps each event with its since and its set aside, and its text, across a restart", waited 30 s for the new daemon's read, and passed alone. With the change it passed in every later run, the run of 166 files among them. That the lock was the cause is a reading, not a run: the case was not run again under load without the change.
- **The stand-in of the screenshot run, `test/fixtures/sample-gh/gh`, answers the comments read with nothing written**, and `test/screenshots.test.ts` takes that call among the reads it allows. Neither ran in this phase (`gaps.md`).
- **`gh pr view` asks for `updatedAt`, which no store keeps.** `github.ts#viewPullRequestUpdated` gives it beside what `viewPullRequest` gives, and only the watch's read and the look's store take it. The two cases that spell the view's fields out, in `test/chain-pull-request.test.ts` and `test/daemon-open-pull-request.test.ts`, now name it.
- **`PullRequestSubject.dropCheckOutputs` is now `dropTexts`**, which also drops the comments' texts. Its two calls in `apps/desktop/src/daemon/daemon.ts` changed on their own lines, and the root's table of handlers gained the two handlers on its one line, so the file holds 994 lines, as before.
- **The value cases of `commentsDue` stand in `test/daemon-pull-request-comments.test.ts`, of the layer `daemon`**, beside that subject's daemon cases, since *Scope* item 4 names that one file for both.

### Cases seen red

Each new unit was shown red with `agentic mutate`, each call in `apps/desktop`, `<scratch>` being the phase's scratch directory. Each command below is quoted with its first `--replace` pair and the count of the pairs after it, which the sentence before it names in words; the last line is the one the call printed. Where a mutant survived, the case it names was written or sharpened, and the mutant was run again. The read of an answer, `pull-request-comments.ts`, broken at the viewer's own writing, a bot's type, a review's comment with no words, an approval's state, an outdated thread, a comment on a file, a side, a one-line comment, the order by time, GitHub's errors, the number's type, a text of white space, a comment's original commit, a node with no address, a resolved thread and an answer that does not read:

```
agentic mutate src/daemon/pull-request-comments.ts --replace 'if (common.author === login) return;' 'if (false) return;' --replace 'bot: author.__typename === "Bot"' 'bot: false' (14 more pairs) --tests "node scripts/test-in-electron.mjs test/pull-request-comments.test.ts --bail=1" --out <scratch>/mut-prc
agentic mutate: 16 mutants, 14 red, 2 SURVIVED, 0 with no verdict (13.1s)
```

The two that survived, the file comment's lines and the order by time, were seen red once `test/pull-request-comments.test.ts` gave the file comment a line and the events times out of the kinds' order:

```
agentic mutate src/daemon/pull-request-comments.ts --replace 'thread.subjectType === "FILE" || ' '' --replace 'Date.parse(a.event.written) - Date.parse(b.event.written) || ' '' --tests "node scripts/test-in-electron.mjs test/pull-request-comments.test.ts --bail=1" --out <scratch>/mut-prc2
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (2.1s)
```

The events across reads, `comment-events.ts`, broken at a kept `since`, a kept `taken`, the empty list, the carry's address, each refusal of a set aside, the set aside itself, the copy of a place, and each check of the store's reader:

```
agentic mutate src/daemon/comment-events.ts --replace 'since: kept?.since ?? at' 'since: at' (13 more pairs) --tests "node scripts/test-in-electron.mjs test/comment-events.test.ts --bail=1" --out <scratch>/mut-ce
agentic mutate: 14 mutants, 14 red, 0 SURVIVED, 0 with no verdict (11.5s)
```

The texts, `comment-texts.ts`, broken at the write of a text unchanged, the folder's mode, the read of a file Owlery did not write, the removals, the file's name and each arm of the answer:

```
agentic mutate src/daemon/comment-texts.ts --replace 'if (kept !== null && kept.text === text.text && kept.hunk === text.hunk) return true;' '' (10 more pairs) --tests "node scripts/test-in-electron.mjs test/comment-texts.test.ts --bail=1" --out <scratch>/mut-ct
agentic mutate: 11 mutants, 11 red, 0 SURVIVED, 0 with no verdict (8.3s)
```

The comments reads' subject, `daemon-pull-request-comments.ts`, broken at each arm of `commentsDue`, the bound, the checks of a read that stores, the mark a read carries while it runs, a set aside that landed during a read, the texts' keep and removal, the store of events unchanged, the lists a read sends, a set aside's refusal and lists, and the stage's count:

```
agentic mutate src/daemon/daemon-pull-request-comments.ts --replace 'if (last === undefined || last.url !== url) return true;' 'if (last === undefined) return true;' (18 more pairs) --tests "node scripts/test-in-electron.mjs test/daemon-pull-request-comments.test.ts --bail=1" --out <scratch>/mut-dprc
agentic mutate: 19 mutants, 13 red, 4 SURVIVED, 2 with no verdict (1598.8s)
```

Two of that batch gave no verdict, at the bound of 300 s, while another worktree's run held the machine's slots; both are in the run again below. Of the four that survived, the check that the daemon closed before a read stores held nothing a run could show, since the close ends the call first and waits for the read, and it was taken out of the code. The guard against a second read while one runs is in the run again below. The other two, the store of events unchanged and the lists a read sends, took cases: "stores nothing and sends no lists where a comments read gives the events the pull request already holds", and a wait for the lists in "reads the comments again where the view's updatedAt moved". The run again of the remaining mutants:

```
agentic mutate src/daemon/daemon-pull-request-comments.ts --replace 'if (last === undefined || last.url !== url) return true;' 'if (last === undefined) return true;' (4 more pairs) --timeout 900 --tests "node scripts/test-in-electron.mjs test/daemon-pull-request-comments.test.ts --bail=1" --out <scratch>/mut-dprc2
agentic mutate: 5 mutants, 4 red, 1 SURVIVED, 0 with no verdict (273.9s)
```

The one that survived there is the guard against a second read while one runs, which held nothing a run could show, since a read under way carries the mark of a failed read until it ends; it was taken out of the code (`e642e2130`). The mark that holds its place, seen red by the case "reads at most 4 pull requests' comments at once", which now gives the read under way a newer `updatedAt`:

```
agentic mutate src/daemon/daemon-pull-request-comments.ts --replace 'updatedAt: last?.url === owed.url ? last.updatedAt : null, began, failed: true' 'updatedAt: last?.url === owed.url ? last.updatedAt : null, began, failed: false' --timeout 900 --tests "node scripts/test-in-electron.mjs test/daemon-pull-request-comments.test.ts --bail=1" --out <scratch>/mut-dprc3
red: the cases failed against the mutation (exit 1) (51.0s)
```

### Seams the change touches, broken

The watch's seams with the comments reads, in `apps/desktop/src/daemon/daemon-pull-request.ts#PullRequestSubject`: a read of the watch whose call spans a set aside (`readPullRequest`, its comparison and its store), the note of a comments read owed after a read, the start of the reads owed at the turn's end, the close's wait for them (`watching`), and their texts' removal with the work item (`dropTexts`). Each break failed a case of `test/daemon-pull-request-comments.test.ts`: "stores a read of the watch whose call of gh spans a set aside", "stores what other logins wrote as events", "ends at its close a comments read under way", and "keeps each event with its since and its set aside":

```
agentic mutate src/daemon/daemon-pull-request.ts --replace 'JSON.stringify(withComments(withFailures(pullRequest, (pullRequest.failedChecks ?? []).map((event) => ({ ...event, output: "unread" as const }))), []));' 'JSON.stringify(withFailures(pullRequest, (pullRequest.failedChecks ?? []).map((event) => ({ ...event, output: "unread" as const }))));' (5 more pairs) --timeout 900 --tests "node scripts/test-in-electron.mjs test/daemon-pull-request-comments.test.ts --bail=1" --out <scratch>/mut-dpr
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (497.3s)
```

The stage's carry and its note of the store, `daemon-pull-request.ts#PullRequestSubject.runPullRequest`, broken under `test/chain-pull-request.test.ts`'s case "carries what other logins wrote on the open pull request":

```
agentic mutate src/daemon/daemon-pull-request.ts --replace ', ...commentsCarried(this.store.workItem(item.id)?.item.pullRequest, viewed.url) };' ' };' --replace '      this.comments.replaced(item.id);' '' --timeout 900 --tests "node scripts/test-in-electron.mjs test/chain-pull-request.test.ts -t carries --bail=1" --out <scratch>/mut-stage
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (24.7s)
```

The look's comments read, `daemon-pull-request.ts#PullRequestSubject.adopt`, broken under `test/daemon-pull-request.test.ts`'s case "follows a pull request a person opened outside Owlery", which now waits for that read:

```
agentic mutate src/daemon/daemon-pull-request.ts --replace '    this.comments.readStored(item.id, found, item.worktree, updatedAt);' '' --timeout 900 --tests "node scripts/test-in-electron.mjs test/daemon-pull-request.test.ts -t follows --bail=1" --out <scratch>/mut-adopt
red: the cases failed against the mutation (exit 1) (34.0s)
```

The view's `updatedAt`, `github.ts#viewPullRequestUpdated`, and the field it asks `gh pr view` for. The first break failed `test/daemon-pull-request-comments.test.ts`. The second survived there, since the stand-in answers whatever fields it is asked, and failed the case of `test/chain-pull-request.test.ts` that spells the fields out, "pushes the cleared branch to its remote":

```
agentic mutate src/daemon/github.ts --replace 'updatedAt: typeof value.updatedAt === "string" ? value.updatedAt : null' 'updatedAt: null' --replace 'statusCheckRollup,mergeable,mergeStateStatus,updatedAt";' 'statusCheckRollup,mergeable,mergeStateStatus";' --timeout 900 --tests "node scripts/test-in-electron.mjs test/daemon-pull-request-comments.test.ts --bail=1" --out <scratch>/mut-gh
agentic mutate: 2 mutants, 1 red, 1 SURVIVED, 0 with no verdict (54.6s)
```

```
agentic mutate src/daemon/github.ts --replace 'statusCheckRollup,mergeable,mergeStateStatus,updatedAt";' 'statusCheckRollup,mergeable,mergeStateStatus";' --timeout 900 --tests "node scripts/test-in-electron.mjs test/chain-pull-request.test.ts -t pushes.the.cleared.branch --bail=1" --out <scratch>/mut-gh2
red: the cases failed against the mutation (exit 1) (13.2s)
```

The store's reader of a pull request's events, `github.ts#isPullRequest` and `github.ts#pullRequestOf`, broken under `test/comment-events.test.ts`'s case "keeps a stored pull request's events at its load":

```
agentic mutate src/daemon/github.ts --replace '(value.comments === undefined || (Array.isArray(value.comments) && value.comments.every(isCommentEvent)))' 'true' --replace '...(comments === undefined ? {} : { comments: comments.map(commentEventOf) })' '' --tests "node scripts/test-in-electron.mjs test/comment-events.test.ts --bail=1" --out <scratch>/mut-gh3
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (2.2s)
```

### The suites

Each run below was taken at `e642e2130`, the commit the Status cell names, in `apps/desktop` unless the line says otherwise. Each is `executed` for what its cases hold against the stand-in for `gh`, and none is a run on the real path, which `gaps.md` gives to the orchestrator.

- `node scripts/test-in-electron.mjs` over the 166 files of the layers `logic`, `process`, `daemon` and `pty` that `node apps/desktop/scripts/tests-reading.mjs $(git diff --name-only 5729d3ac4 HEAD)` printed: `Test Files  166 passed (166)`, `Tests  1691 passed (1691)`.
- `OWLERY_BACKGROUND=1 pnpm run test:app`, every file of the layer `app`, which holds the 54 that command printed: `Test Files  47 passed | 7 skipped (54)`, `Tests  353 passed | 13 skipped (366)`. `test/screenshots.test.ts` is among the files skipped, since it runs only under the screenshot run (`gaps.md`).
- `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/daemon-pull-request-comments.test.ts test/daemon-pull-request.test.ts test/chain-pull-request.test.ts test/daemon-open-pull-request.test.ts`, the files of the layer `daemon` the phase adds or changes: `Tests  1 failed | 76 passed (77)`. The case that failed is one the phase did not change, `test/chain-pull-request.test.ts`'s "merges nothing from the person's change away from the merge on ... (#393 scenario 32)", at its line 589: the first commit after the hook's removal held the earlier change of the route, not the later one. That case passed in three runs of it alone under `OWLERY_TEST_SLOW=1`, and the whole file passed under `OWLERY_TEST_SLOW=1` once at `5729d3ac4`, in a worktree of that commit (`Tests  24 passed (24)`), and once at `e642e2130` (`Tests  25 passed (25)`). It is failing in one run of five at the head, and passed in the one run at the base. No code of this phase commits a change of the route or tries an owed one, and a comments read that gives nothing written stores nothing, so the reading is that the case's two changes race the owed commit's try under load; that is a reading, not a run. It is a follow-up in the hand-back.
- `pnpm run typecheck`: exit 0.
- `node scripts/file-sizes-notice.mjs --grew origin/release/v0.9.0`, from the repository's top: no file grew past its guide. `apps/desktop/src/daemon/daemon.ts` holds 994 lines.
- `agentory/config.json` holds no `Fast checks` key, so no fast check ran.
