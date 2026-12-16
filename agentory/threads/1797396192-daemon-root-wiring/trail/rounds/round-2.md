# Review round 2: 1797396192-daemon-root-wiring

```iadd
target: a65830fd6, fixes 1ae269a98..a65830fd6
```

This is a verifying round over a merge of the base, so it follows `skills/code-review/merge-round.md`. The range holds three commits. `2de706b6d` records round 1. `dbe83154f` merges `origin/release/v0.9.0` at `7c697dc82`, which holds #71. `a65830fd6` adds a correction row to `frame/plan.md`. `git log --no-merges -p 1ae269a98..a65830fd6 ^origin/release/v0.9.0` prints only the work item's records, so the code this round reviews is the merge's resolution. Round 1 closed no finding, so this round owes no `confirms:`, `regression:` or `reopens:` line.

Facts carried from round 1, not re-established: where each part is built (`frame/design.md` H3 and the eight builders), and round 1's line-by-line reading of the builders against the base's constructor. That reading is carried because `daemon.ts` and `daemon-parts.ts` are unchanged since round 1 (`git diff --quiet 2de706b6d HEAD` on both, exit 0, executed), and the merge changes only the four builder lines below. Every verdict below is this round's own.

`<clone>` below is a `git clone --no-local` of the worktree at `a65830fd6` in the round's scratch directory. The worktree's `node_modules` and `apps/desktop/node_modules` are copied into it, and nothing is installed (the manifests are unchanged since `3ed0c3483`, `git diff --quiet`, exit 0). `<scratch>` is that scratch directory.

## Findings

The round found no defect.

## Confirmations

What matched: #71's change of the root is placed in the builders with the same meaning. `git diff 3ed0c3483 origin/release/v0.9.0 -- apps/desktop/src/daemon/daemon.ts` (executed) holds five hunks and no change of an import or a field. Each hunk is one line in the merge's resolution (`git diff 2de706b6d dbe83154f -- apps/desktop/src/daemon/daemon-wiring-*.ts`, executed). In each line `this.<part>` becomes `parts.<part>` and nothing else changes:
- the work items' `dropKept` reads `parts.pullRequest.dropTexts` (`daemon-wiring-work-items.ts:48`);
- the creation's `dropKept` reads it too (`daemon-wiring-work-items.ts:110`);
- the line comments get `commentText: (id, event) => parts.pullRequest.commentText(id, event)` (`daemon-wiring-changes.ts:14`);
- the pull request gets `broadcast` beside `broadcastInbox` (`daemon-wiring-pull-request.ts:28`);
- the handler table's `pullRequest` gets `readPullRequestComments` and `setAsidePullRequestComments` (`daemon-wiring-clients.ts:12`).

Each new use is an arrow that reads its part when it is called, as the base's arrow read the root's field, so the order of construction does not change what the use reaches. The five lines sit in the builders H3 gives for #71 (`frame/plan.md` *Overlap with the release*, the #71 row).

What matched: the merge changed nothing else. The two runs below printed the same files, except that the base's list holds `daemon.ts` and the merge's list holds the four builders instead (executed):
- `git diff --name-only 3ed0c3483 7c697dc82` (what #71 changed);
- `git diff --name-only 2de706b6d dbe83154f` (what the merge brought to the branch).

For every other file, `git patch-id --stable` of #71's diff equals the patch-id of the merge's diff, so the merge took #71's change of that file whole (executed, one comparison per file). `docs/architecture.md` is among those files. #71's change to it stands outside *Overall layout*, and the `to` of this work's operation still stands there, as it does in `docs/architecture.ko.md` (`grep -c "daemon-wiring-<group>.ts"`, 1 in each, executed). The root stays at 510 lines and holds none of #71's wiring. `daemon.ts` at HEAD is the branch's file, not #71's.

What matched: the merged tree reaches no part through the root's old fields. #71 adds no case that casts the daemon or reaches a member by a bracket: the `as unknown as` lines its test diff adds each cast a value of its own module, not a daemon (executed: `git diff 3ed0c3483 7c697dc82 -- apps/desktop/test` searched for `as unknown as`, `as any` and `d["`). Across `apps/desktop/test` at HEAD, the members reached on a daemon are still the six of H1 (executed: the same search over the tree).

What matched: the tests protect each placed line. No claim of the build covers these lines, since the orchestrator made the merge, so the round broke each of the five uses on its own in `<clone>`, through the `Edit` tool, restored each after its run, and ran the module on the far side of the seam. Each break failed a case (`## Probes`). After the last restore, `git status --porcelain` in `<clone>` printed nothing.

`node scripts/file-sizes-notice.mjs --grew origin/release/v0.9.0`, run from the worktree's top, printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines, so it named no file to judge. `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.9.0` printed nothing and exited 0, because the branch's own diff adds and changes no case. It printed no line to judge.

## Nits

| What differs | Location |
|---|---|
| *Not done* still says *Scope* item 6, #74's hold, waits for "the first merge of the release branch that holds #74", which a correction row assigns to this work. The newest correction row now has #74's own merge of the release branch place the hold, and this work merges first. | `agentory/threads/1797396192-daemon-root-wiring/gaps.md` *Not done* |
| Phase 1's *Delivers* cell still says "this work's next merge of the release branch places #74's hold as H3 states", and it names *Scope* items 1 to 6. The newest correction row corrects *Scope* item 6 and the order of *Overlap with the release*, but it does not name this cell. | `agentory/threads/1797396192-daemon-root-wiring/frame/plan.md` *Phases* |
| Three places still say #71 merges after this work and places its own wiring. No correction row names them, though the newest row says the merge after #71 placed #71's five changes. The places are: the #71 row of *Overlap with the release*, whose *Merges first* cell reads `#1345`; the *Scope* "Out" item that calls #71's wiring "that item's own change"; and the *Read by* cells of H2 and H3, which name #71's build as their reader at its merge. | `agentory/threads/1797396192-daemon-root-wiring/frame/plan.md` *Overlap with the release*; `agentory/threads/1797396192-daemon-root-wiring/frame/design.md` *Scope*, *Data & interfaces* |
| The correction that answered round 1's nit added a fifth file to G5's list, and H1 now reads "five test files". G5 still opens its list with "Four files reach members the class keeps private". The acceptance row *The surface the app and the cases read* and H1's *Read by* cell still say "the four test files of G5" and "the four of G5". | `agentory/threads/1797396192-daemon-root-wiring/frame/design.md` G5, *User scenarios & acceptance*, *Data & interfaces* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the typecheck and the lint over the merged tree, and in particular whether the handler table's object in `daemon-wiring-clients.ts:12` meets the `Subjects` type #71 changed in `daemon-handlers.ts`. The typecheck is part of the broad gate. The orchestrator's broad run is running at HEAD beside this round, and `gaps.md` hands the whole suite to the orchestrator, so the `unverified` label is honest. The round re-ran none of the build's cases except under its breaks. | `apps/desktop` | the orchestrator, by its broad run |
| The issue's third *Done when* item. #71 has merged, so this work now has to merge before both #74 and #1107. | `agentory/threads/1797396192-daemon-root-wiring/frame/plan.md` *Overlap with the release* | the orchestrator, by its merge order |
| #74's hold placed as `usageHold`, which the newest correction row hands to #74's own merge of the release branch. | `apps/desktop/src/daemon/daemon-wiring-chain.ts`, `apps/desktop/src/daemon/daemon-wiring-clients.ts`, `apps/desktop/src/daemon/daemon-parts.ts` | the orchestrator, at #74's merge and its round |

## Probes

| Command | Result |
|---|---|
| In `<clone>/apps/desktop`, with the work items' `dropKept` at `src/daemon/daemon-wiring-work-items.ts:48` replaced by `(workItemId) => void parts.gate.dropGateOutput(workItemId)`: `node scripts/test-in-electron.mjs test/daemon-pull-request-comments.test.ts -t "texts go with the work item"` | Red: 1 failed. The case "keeps each event with its since and its set aside, and its text, across a restart ... and the texts go with the work item (C11)" failed at `test/daemon-pull-request-comments.test.ts:211`, the check that the folder `comment-texts/1` is gone. Restored afterwards. |
| In `<clone>/apps/desktop`, with the pull request's `broadcast` at `src/daemon/daemon-wiring-pull-request.ts:28` replaced by `(message) => void message`: `node scripts/test-in-electron.mjs test/daemon-pull-request-comments.test.ts -t "tells every client to read the texts again"` | Green: 1 passed. That case builds `PullRequestCommentsSubject` directly and does not go through the daemon's wiring, so it does not reach the seam. |
| The same break: `node scripts/test-in-electron.mjs test/daemon-pull-request-comments.test.ts -t "reads the comments again where the view"` | Red: 1 failed, at `test/daemon-pull-request-comments.test.ts:174`. No `pullRequestCommentsChanged` reached the client. Restored afterwards. |
| In `<clone>/apps/desktop`, with the table's `readPullRequestComments` at `src/daemon/daemon-wiring-clients.ts:12` replaced by `(socket, message) => void [socket, message]`: `node scripts/test-in-electron.mjs test/daemon-pull-request-comments.test.ts -t "stores what other logins wrote as events"` | Red: 1 failed. At `test/daemon-pull-request-comments.test.ts:142` it timed out after 30000 ms waiting for `pullRequestComments`. Restored afterwards. |
| In `<clone>/apps/desktop`, with the table's `setAsidePullRequestComments` at `src/daemon/daemon-wiring-clients.ts:12` answering `{ type: "done", requestId: message.requestId }` and setting nothing aside: `node scripts/test-in-electron.mjs test/daemon-pull-request-comments.test.ts -t "keeps each event with its since"` | Red: 1 failed, at `test/daemon-pull-request-comments.test.ts:203`. The stored events lack `taken: "set aside"`. Restored afterwards. |
| In `<clone>/apps/desktop`, with the line comments' `commentText` at `src/daemon/daemon-wiring-changes.ts:14` returning null: `node scripts/test-in-electron.mjs test/daemon-line-comments.test.ts -t "picked comments\|starts the daemon's chain on the batch"` | Red: 2 failed, at `test/daemon-line-comments.test.ts:523` and `:573`. Each got "Owlery keeps no text of the comment ..." where it expected `lineCommentsSent`. Restored afterwards. |
| In `<clone>/apps/desktop`, with the creation's `dropKept` at `src/daemon/daemon-wiring-work-items.ts:110` replaced by `(workItemId) => void parts.gate.dropGateOutput(workItemId)`: `node scripts/test-in-electron.mjs test/daemon-gate.test.ts -t "under an id that is given to a new work item"` | Red: 1 failed, at `test/daemon-gate.test.ts:131`. The folder `check-output/1` was still there. Restored afterwards, and `git status --porcelain` in `<clone>` printed nothing. |
| Per file of `git diff --name-only 2de706b6d dbe83154f`: `git diff 3ed0c3483 7c697dc82 -- <file> \| git patch-id --stable` against `git diff 2de706b6d dbe83154f -- <file> \| git patch-id --stable` | They differ only for the four builders. `daemon.ts` is in #71's list and not in the merge's. |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.9.0`, from the worktree's top | "No file under apps/desktop/src or apps/desktop/test grew past the guide of 800 lines since the merge base with origin/release/v0.9.0.", exit 0. |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.9.0`, from the worktree's top | Nothing printed, exit 0. |
