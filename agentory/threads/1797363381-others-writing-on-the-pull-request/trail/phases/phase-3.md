# Phase 3: 1797363381-others-writing-on-the-pull-request

## What this phase found

**The frame holds for phase 3, as its correction rows correct it.** The row on #918 orders the merges and changes nothing this phase builds. The row on `docs/product.md` *Foundation* gives this phase the operations on the paragraph that opens "A work item's line takes one state by one rule", which it wrote in both editions (below). Phase 1's record handed this phase the text and GitHub's diff hunk that the daemon keeps of each event (`PullRequestCommentsSubject.textOf`), and phase 2's record handed it the place of "Hand to the crafter", beside "Set aside" in `apps/desktop/src/renderer/pull-request-comments.ts`. Judged against `frame/plan.md` *Judgments of the run* and the records of phases 1 and 2.

### The rule changes written

The operations of `frame/design.md` `## Rule changes` that the plan's row 3 gives this phase stand in the policy root as their `to` states them: the second `change` on *Code runs the order, the orchestrator judges* in `docs/architecture.md` and `docs/architecture.ko.md`, the `add` on *File explorer and editor* in `docs/product.md` and `docs/product.ko.md`, after the item on line comments, the four `change` operations on `docs/iadd.md` and `docs/iadd.ko.md`, and the two `add` operations on *Components and their states* in `docs/design.md` and `docs/design.ko.md`, as the table's last row.

The correction row's operations on `docs/product.md` *Foundation* were written as follows, for the orchestrator to add to the frame. The paragraph's `check:` line already names `apps/desktop/test/line-state.test.ts`, which holds the row's cases from phase 2, so neither operation changes it.

- change
  file: docs/product.md
  section: Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call
  from: and its pull request has not merged; it is in progress while its pull request's checks run, and waits where one failed;
  to: and its pull request has not merged; it waits where its open pull request holds a person's writing that asks something, which the person has neither handed to the crafter nor set aside; it is in progress while its pull request's checks run, and waits where one failed;
- change
  file: docs/product.ko.md
  section: 바탕: 작업함, Owl Chain, 검수 시트, 그리고 불러 쓰는 터미널
  from: PR이 머지되지 않았으면 효력을 잃음입니다("Inspection lapsed"). PR의 검사가 도는 동안은 진행 중이고,
  to: PR이 머지되지 않았으면 효력을 잃음입니다("Inspection lapsed"). 열린 PR에 사람이 무언가를 묻는 글을 썼고 사람이 그것을 crafter에게 넘기지도 치워 두지도 않았으면 기다립니다. PR의 검사가 도는 동안은 진행 중이고,

### Gaps of the frame filled

- **The hand's judgment of the picked events and the mark of each handed stand in `apps/desktop/src/daemon/comment-events.ts`, as `handPicked` and `handedIn`, beside the set aside.** *Scope* item 10 has the hand answered "through the send's path and its refusals (`apps/desktop/src/daemon/comment-send.ts`)". The send's refusals are still `comment-send.ts#sendRefused`, which the hand calls as the send does. The refusals of C9 that read the events, an empty pick, an event the pull request no longer holds, one handed already, one with no words and one whose text the daemon keeps none of, judge the stored pull request's events, as the set aside's refusals do, so they stand in the module that judges those events. No module was added. The proofer of the round reads this. Judged against `docs/architecture.md` *Overall layout*, the rule that opens **Each subject of the code stands in a module of its own**.
- **A hand also refuses a comment on the diff whose path a `location:` line cannot name.** C9 does not list it. A path with white space, a colon, a `#` or a backtick, or one that opens with `/`, cannot stand in H4's `location:` line, and the writer of the record throws on it. The hand refuses it with a sentence and writes nothing, as the add of a line comment refuses such a path (`daemon-line-comments.ts#unlocatableSays`). The person can still set the comment aside. The proofer of the round reads this.
- **The record's reader tells a handed comment's section from one of the person's own by the line `The words on the pull request:` outside the section's fenced blocks.** H4 has the reader read a handed section with its place and refuse a person's own comment whose `location:` names no line, and names no mark that tells the two apart. The line is the one H4 puts above a handed comment's words, and a line inside a fence is the words' own text, so a person's comment whose words hold that line still reads as the person's. `comment-batch.ts#BatchCommentRead` gains `handed`, and its `first` and `last` are null where the `location:` names no line. The proofer of the round and #72 read this.
- **A handed comment's words and hunk are written with each line end as `\n`.** GitHub gives a text's line ends as a carriage return and a line feed, and the record of the person's own words refuses a carriage return. The writer takes each such pair as one line end, as `daemon-line-comments.ts#wordsOf` keeps a person's words.
- **A handed comment on lines also says where GitHub reads it as outdated.** H4's sentence names the side, the lines and the commit. Where the thread is outdated, the lines and the commit are the original ones (H1), so the sentence adds ", which GitHub reads as outdated" for the crafter, who otherwise reads the lines at the head.
- **The commit of a hand carries the send's subject, `chore: record the person's line comments, batch <N>`.** H5 has the hand take the send's numbering, records and commit. `chain/record-names.ts#isRecordSubject` reads that subject as Owlery's own commit of a record, which a build reads (`build-stages.ts#phaseCommits`), so a subject of its own would need a second pattern there. The proofer of the round reads this.
- **The prompt of the pass names a handed comment's place as its `location:` names it, puts a line under the place that says another login wrote it on the pull request and the person handed it, and says that the pass writes nothing on GitHub.** *Scope* item 10 asks the prompt to name each handed comment as written by its author and handed by the person. The line that names the author stands in the section's text, which the prompt quotes. The sentence on GitHub follows the roadmap's row 5 and the product's item "We do not build a review bot that runs after a PR opens" (*Grounding*).
- **`apps/desktop/src/renderer/renderer.ts` routes a `lineCommentsSent` that is not the Changes tab's to the comments part.** H5 answers a hand with `lineCommentsSent`, which the table of handlers gave the tab alone. The entry now tries the tab and then the part. The sentence under the part's buttons is the tab's (`view/line-comments.ts#sentSays`), as the row of *Components and their states* asks, and its style stands in `apps/desktop/src/renderer/index.html` beside the part's others.

### Choices taken from `left to the build` rows of `frame/plan.md` *Alternatives considered*

- **A19.** A handed comment on lines quotes no earlier comment of its thread: each comment of a thread is an event of its own (H1), which the person picks or leaves, and GitHub's diff hunk stands under it. A batch whose comments are all handed is headed `# Comments from the pull request, batch <N>: <work item>`, and a batch of the person's own comments keeps `# Line comments, batch <N>: <work item>`. No program reads the heading.
- **A21.** The opening comments and docstrings rewritten for what this phase changes are those of `apps/desktop/src/daemon/comment-batch.ts`, `apps/desktop/src/daemon/comment-events.ts`, `apps/desktop/src/daemon/comment-stages.ts`, `apps/desktop/src/daemon/daemon-line-comments.ts`, `apps/desktop/src/daemon/chain/comments-prompt.ts`, `apps/desktop/src/renderer/pull-request-comments.ts`, `chain/record-names.ts#COMMENTS_FOLDER`, `chain/record-names.ts#commentsSubject` and `record-blocks.ts#COMMENT_BATCH_BLOCK`. The search was `git grep -n "person's line comments\|batch of line comments\|batch of the person"` over `apps/desktop/src` and `docs`. The other sentences it printed call the batch a batch of line comments, as `## Rule changes` itself calls a hand "a batch of the work item's line comments", or name the pass and the step owed, which a hand does not change, and stay.

### Departures, and what a later reader needs

- **The view `pull-request-comments` of the screenshot run is scrolled to the end of the comments part, and no longer to its start.** The part holds four rows, the bot's label and the buttons, more than the view's pull request section shows at once, and the plan's row 3 has the view draw the hand's button. `apps/desktop/test/screenshots-comments.ts` now scrolls `.comments-acts` into sight, so the shot holds the last rows, the bot's group and "Hand to the crafter" beside "Set aside". The first row, lee's request for changes, stands above the fold. The proofer of the round reads this.
- **The hand sends the lists through the branch's read alone.** A `broadcastInbox` after the mark of the handed events held nothing a run could show, since `readBranchNow` sends every client the lists once its read ends, and it was taken out (`6d101d407`).
- **For #72:** a batch's comment handed from the pull request reads with `handed` true, and a review's or a conversation comment's `path` is `.` with `first` and `last` null (`comment-batch.ts#BatchCommentRead`). An event's `taken` is the batch's number once the hand's commit stands.

### Cases seen red

Each new unit was shown red with `agentic mutate`, each call in `apps/desktop`, `<scratch>` being the phase's scratch directory. Each command is quoted with its first `--replace` pair and the count of the pairs after it, which the sentence before it names in words; the last line is the one the call printed.

The record of a handed comment, `apps/desktop/src/daemon/comment-batch.ts`, broken at the fence-aware tell of a handed section, the refusal of a person's comment with no line, the heading, the place of a review, of a file and of one line, each check of the handed writer, the outdated note, the hunk, the line ends, the author's line in each of its arms, a section's null lines, the hunk's last line end, and the writer's branch for a handed comment:

```
agentic mutate src/daemon/comment-batch.ts --replace 'const handed = unfenced(body).includes(HANDED_WORDS_LINE);' 'const handed = body.includes(HANDED_WORDS_LINE);' (21 more pairs) --tests "node scripts/test-in-electron.mjs test/comment-batch.test.ts --bail=1" --out <scratch>/out-batch
agentic mutate: 22 mutants, 21 red, 1 SURVIVED, 0 with no verdict (17.0s)
```

The one that survived wrote GitHub's line ends as they came, which the reader reads alike. It was seen red once the case "writes comments handed from the pull request" held that the record holds no carriage return:

```
agentic mutate src/daemon/comment-batch.ts --replace 'const lineEnds = (text: string): string => text.replace(/\r\n?/gu, "\n");' 'const lineEnds = (text: string): string => text;' --tests "node scripts/test-in-electron.mjs test/comment-batch.test.ts --bail=1" --out <scratch>/out-batch2
red: the cases failed against the mutation (exit 1) (1.4s)
```

The hand's pick and mark, `apps/desktop/src/daemon/comment-events.ts`, broken at each refusal of `handPicked`, the events it takes, the hunk it carries, and `handedIn`'s mark:

```
agentic mutate src/daemon/comment-events.ts --replace 'if (events.length === 0) return NOTHING_PICKED;' '' (10 more pairs) --tests "node scripts/test-in-electron.mjs test/comment-events.test.ts --bail=1" --out <scratch>/out-events
agentic mutate: 11 mutants, 11 red, 0 SURVIVED, 0 with no verdict (9.5s)
```

The pass's prompt, `apps/desktop/src/daemon/chain/comments-prompt.ts`, broken at the batch's handed and own comments, the line under a handed comment's place, the sentence on GitHub, and the place of `.` and of a path alone:

```
agentic mutate src/daemon/chain/comments-prompt.ts --replace 'const handed = given.comments.some((comment) => comment.handed);' 'const handed = false;' (5 more pairs) --tests "node scripts/test-in-electron.mjs test/chain-prompts.test.ts --bail=1" --out <scratch>/out-prompt
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (7.0s)
```

The hand in the daemon, `apps/desktop/src/daemon/daemon-line-comments.ts`, broken at the pick's refusal, the send's refusals, the mark of the handed events, the lists' broadcast, the pane's answer, the comments written, and, as seams the split of the send touches, the read of what runs in the worktree's turn, the removal of a record whose commit failed, the release of the sent comments and the chain's start:

```
agentic mutate src/daemon/daemon-line-comments.ts --replace 'if (typeof picked === "string") throw new Error(picked);' 'if (typeof picked === "string") throw new Error("refused");' (9 more pairs) --timeout 900 --tests "node scripts/test-in-electron.mjs test/daemon-line-comments.test.ts --bail=1" --out <scratch>/out-dlc
agentic mutate: 10 mutants, 9 red, 1 SURVIVED, 0 with no verdict (1030.9s)
```

The one that survived was the lists' broadcast after the mark, which `readBranchNow` repeats, and it was taken out of the code (above). The comments part's drawing, `apps/desktop/src/renderer/pull-request-comments.ts`, broken at the hand's request, the sentence of the hand, the buttons' state and the routing of a hand's refusal, under the built-app file:

```
agentic mutate src/renderer/pull-request-comments.ts --replace 'send({ type: "handPullRequestComments", requestId: handing, workItemId, events });' '' (3 more pairs) --timeout 900 --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/pull-request-comments-view.test.ts -t \"makes the line wait\" --bail=1" --out <scratch>/out-app-prc
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (114.9s)
```

### Seams the change touches, broken

The seams that wire the hand in: the entry of `apps/desktop/src/daemon/daemon-handlers.ts`, the text the root hands the line comments (`daemon.ts#Daemon`'s `commentText`), the read of the text in `daemon-pull-request.ts#PullRequestSubject.commentText`, and the routing of `lineCommentsSent` in `apps/desktop/src/renderer/renderer.ts`. Each break failed a case of `apps/desktop/test/daemon-line-comments.test.ts`, "writes the picked comments as one batch of their own", or of `apps/desktop/test/pull-request-comments-view.test.ts`, "makes the line wait naming who wrote":

```
agentic mutate src/daemon/daemon-handlers.ts --replace 'handPullRequestComments: (socket, message) => lineComments.handPullRequestComments(socket, message),' 'handPullRequestComments: () => undefined,' --timeout 900 --tests "node scripts/test-in-electron.mjs test/daemon-line-comments.test.ts -t \"hand of what others\" --bail=1" --out <scratch>/out-handlers
red: the cases failed against the mutation (exit 1) (446.5s)
```

```
agentic mutate src/daemon/daemon.ts --replace 'commentText: (id, event) => this.pullRequest.commentText(id, event)' 'commentText: () => null' --timeout 900 --tests "node scripts/test-in-electron.mjs test/daemon-line-comments.test.ts -t \"hand of what others\" --bail=1" --out <scratch>/out-root
red: the cases failed against the mutation (exit 1) (38.9s)
```

```
agentic mutate src/daemon/daemon-pull-request.ts --replace '    return this.comments.textOf(workItemId, event);' '    return null;' --timeout 900 --tests "node scripts/test-in-electron.mjs test/daemon-line-comments.test.ts -t \"hand of what others\" --bail=1" --out <scratch>/out-dpr
red: the cases failed against the mutation (exit 1) (8.0s)
```

```
agentic mutate src/renderer/renderer.ts --replace 'if (!takeLineCommentsSent(message)) takePullRequestCommentsHanded(message);' 'takeLineCommentsSent(message);' --timeout 900 --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/pull-request-comments-view.test.ts -t \"makes the line wait\" --bail=1" --out <scratch>/out-app-ren
red: the cases failed against the mutation (exit 1) (40.3s)
```

### The suites

Each run below was taken at `81113ae82`, in `apps/desktop` unless the line says otherwise, and the screenshot run at the commit the Status cell names. Each is `executed` for what its cases hold against the stand-ins for `gh` and the fake adapter, and none is a run on the real path, which `gaps.md` gives to the orchestrator.

- `node scripts/test-in-electron.mjs` over the 264 files of the layers `logic`, `process`, `daemon` and `pty` that `node apps/desktop/scripts/tests-reading.mjs $(git diff --name-only c9b7b72e7 HEAD)` printed, from the repository's top: `Test Files  1 failed | 261 passed | 2 skipped (264)`, `Tests  1 failed | 3237 passed | 5 skipped (3243)`. The case that failed is `test/daemon-merge-pull-request.test.ts`'s "refuses, with the daemon's sentence and no gh, a work item with no branch (scenario 8)", where a `pr view` of the watch stood among the calls the case counts. It failed the same way in phase 2's run (`trail/phases/phase-2.md`). The file alone then passed, `Tests  14 passed (14)`. The phase changed neither the file nor the watch. That the read of the watch lands between the case's count and its press under load is a reading, not a run at the base, and it is a follow-up in the hand-back.
- `OWLERY_BACKGROUND=1 pnpm run test:app`, every file of the layer `app`, which holds the 55 the listing printed: `Test Files  48 passed | 7 skipped (55)`, `Tests  355 passed | 13 skipped (368)`. `test/screenshots.test.ts` is among the files skipped, since it runs only under the screenshot run.
- `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/daemon-line-comments.test.ts`: `Tests  15 passed (15)`. `OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/pull-request-comments-view.test.ts`: `Tests  2 passed (2)`. These are the files of the layers `process`, `daemon`, `pty` and `app` the phase changed outside the screenshot run.
- `OWLERY_TEST_ALONE=1 OWLERY_SCREENSHOT_DIR=<scratch> pnpm --filter @owlery/desktop run screenshots`, from the repository's top, at the tree of `d65b39531`: `Tests  1 passed (1)`, 160 files. The view `pull-request-comments` is the one view this phase changes, and its two shots, which now hold "Hand to the crafter" beside "Set aside", replace the ones under the work item's `screenshots/`. An earlier run at `81113ae82`, before the view scrolled to the part's end, also passed and drew the buttons below the fold.
- `pnpm run typecheck`: exit 0.
- `node scripts/file-sizes-notice.mjs --grew origin/release/v0.9.0`, from the repository's top, names `apps/desktop/src/renderer/index.html` (1,908 lines) and `apps/desktop/src/renderer/renderer.ts` (888) among the files this phase grew past the guide of 800; the round's proofer judges them.
- `agentory/config.json` holds no `Fast checks` key, so no fast check ran.
