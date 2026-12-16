# Review round 4: 1797364917-daemon-closes-a-release

```iadd
target: 33c84093d, fixes 0162ddc0a..33c84093d
```

This verifying round reads the range after round 3's target `0162ddc0a`. The range holds the orchestrator's record of round 3 (`26640de0d`), a merge of the release branch at `a4625dfdb` (`08d14e93e`), the change of one case (`8b8deb1db`), the record of the merge (`f061ac1c5`) and the orchestrator's fold of the frame (`33c84093d`). The base's commit `a4625dfdb` is #1345's pull request #1353, which cut the daemon's root into the record of its parts, `daemon-parts.ts#DaemonParts`, and eight builders `daemon-wiring-*.ts`. So the round reviewed it as `skills/code-review/merge-round.md` states: the branch's own commits, the merge's resolution, and this work held against the merged tree. The text the merge brought in from the base is #1345's, which its own rounds and inspection held, and this round reviewed none of it.

The round opened round 3's record first. Stage 1 then read issue #1107 through `gh issue view`, `routing.md`, the merge's resolution, `8b8deb1db` and the code they call: `daemon.ts#Daemon`, `daemon-parts.ts`, `daemon-wiring-pull-request.ts`, `daemon-wiring-clients.ts`, `daemon-wiring-work-items.ts`, `merge-turns.ts#MergeTurns` and `daemon-clients.ts#ClientsUses`. It read #1345's H1, H2 and H3, its G5, its `## Rule changes` and its *Overlap with the release* row for #1107, at the merged tree. Stage 2 then read the correction rows of `frame/plan.md` *Judgments of the run*, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md`, the phase records with the new `trail/phases/base-merge.md`, and rounds 1 to 3. `agentory/parity.json` is not declared.

Carried and not re-established: phases 1 to 3's records and the seams rounds 1 to 3 broke, since the range changes no file of the close's own besides the one case. Round 3's findings 1 and 2 stand closed `deferred #1352`, and this round does not write them up again. Neither was closed `fixed` or `rejected`, so no `confirms:`, `reopens:` or `regression:` line is owed.

In the commands below, `<clone>` is a `git clone --no-local` of the branch at the target in the round's scratch directory, with the worktree's two `node_modules` folders copied in. `<root>` is the branch's worktree. `<old base>` is `7c697dc82`, the merge base of `26640de0d` with `a4625dfdb`.

## Findings

## Confirmations

What matched: whether the merge changed this work anywhere but the root. Of the files this work changed against `<old base>`, every file outside `apps/desktop/src/daemon/daemon.ts`, `docs/architecture.md` and `docs/architecture.ko.md` holds the same blob at `08d14e93e` as at `26640de0d`. The base's commit changed those three files of this work's, and no test file. The two documents' diffs against the base are this work's diffs against `<old base>` line for line; the base changed *Overall layout* there, and this work's paragraphs stand in *Code runs the order, the orchestrator judges*. Executed: the blob comparison and the two `git diff` runs of `## Probes`.

What matched: whether the placement holds to #1345's H2 and H3 and to its *Overlap with the release* row for #1107. The field is `releaseClose` in `DaemonParts` (`daemon-parts.ts:129-130`), under the name the root gave it at `26640de0d`, as H2 maps a field to the record's name. The construction stands in `daemon-wiring-pull-request.ts:34`, after `pullRequest`'s and before `mergePullRequest`'s, the place it took in the root's order. It hands the same uses, each now read through the record. The close takes `parts.pullRequest.mergeTurns` as a value, so it cannot be built before the watch. H3 builds `releases` in the work items' builder and the watch in the pull request's builder, so the pull request's builder is the first place that holds both. #1345's *Overlap* row for #1107 names that place and the clients' use in `daemon-wiring-clients.ts:36`. The root keeps only its own methods' calls, `listen` (`daemon.ts:267`) and `close` (`daemon.ts:374`), and `DaemonOptions` with its `extends` and its `runDir` doc. That is what the merged *Overall layout* bullet allows a root: "changes the root only where the root's own methods call it". The work's widened comment on the releases' field became the doc of `releaseClose` with the same words, and no behaviour rests on a comment. Read.

What matched: whether the tests protect the seams the merge's resolution touches. The seams are the construction's uses, the clients' use, the start in `listen` and the wait in `close`. Each was broken alone in `<clone>`, and `test/daemon-release-close.test.ts` failed under each break, as the rows of `## Probes` name. The build's record names two of these breaks (`trail/phases/base-merge.md` *Seams broken*), and the round ran all four again, since the build's record held no break of the shared merge turns or of the clients' use. The build calls the clients' use one that the typecheck holds; a stand-in that is the right type but tells nothing passes the typecheck, and the case of A1 at `daemon-release-close.test.ts:295` failed under it. Executed.

What matched: whether the case's reach into the root's `parts` is sound, where #1345's H1 lists no such member. H1 states the surface #1345's cut kept for the cases that stood on the release branch at `3ed0c3483` (its G5). It is the cut's promise to those cases, and no list of what a later case may read. H2 has a line of another branch that read `this.<name>` read the record's `<name>`, and `8b8deb1db` makes the case's cast read `parts.pullRequest.mergeTurns` for `pullRequest.mergeTurns` on the same terms. The case holds that the close takes its turns from the watch's own `MergeTurns`, which only the root's instance can show. A public accessor would widen the root's surface that H1 holds. The reach does not hide a defect. With the close given turns of its own, the case fails (`## Probes`, the first break). A later rename of `parts` makes the cast read `undefined` and throw a `TypeError`, as the build's run at `08d14e93e` showed for the old field, so the case cannot pass silently. The same holds of the five reaches of #1345's G5. Read and executed.

What matched: whether the work still does what the issue asks after the merge. The close's modules, its cases and the window's rows are unchanged by the merge. `## Not judged` carries the one ask round 1 left to the orchestrator, the settle run by the daemon. Read.

One subject: `apps/desktop/src/renderer/index.html` is still the window's markup and style and holds no logic, and `scripts/file-sizes.mjs` names it in its exceptions. No commit of this range changed it: its blob at the target is its blob at `0162ddc0a`. So by `skills/code-review/file-length.md` this verifying round does not weigh it further, and round 3's line on it stands. `node scripts/file-sizes-notice.mjs --grew origin/release/v0.9.0` no longer names `apps/desktop/src/daemon/daemon.ts`, which stands at 512 lines after the cut.

The one line `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.9.0` printed pairs the case at `test/release-close.test.ts:75` with *leaves the work items of the one state chosen, and of no state where that is chosen* (`test/view-lists.test.ts:409`), a `paired` group of 70 tokens. The case stands. The two share only the shape `expect(f(...)).toEqual([...])` over different functions: one reads closing keywords from a description, and the other filters a list of work items. The case at `:75` alone holds a backtick after a backslash, which opens no code span. The range did not change either case.

The suite stands labelled for the orchestrator in the first row of `gaps.md` `## Not verified`, and `trail/phases/base-merge.md` labels each run it took as executed, with the command and the commit. So the label is honest. This round leaves no finding open. What comes due is the orchestrator's runs on the real path and then its broad run, in the order `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives them, and the inspector's spawn after them.

## Nits

| What differs | Location |
|---|---|
| The #74 row of *Overlap with the release* still reads "As #1098: both build a new subject in `apps/desktop/src/daemon/daemon.ts`". The last correction row says the #1098 and #74 rows are rewritten in place, and the #1098 row was rewritten. #1345's H3 builds #74's hold in `daemon-wiring-chain.ts`. Its merge order and grounds are unchanged, so no reader would merge wrongly. | `agentory/threads/1797364917-daemon-closes-a-release/frame/plan.md:73` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Carried from round 1: the issue's first *Done when* line has the daemon run the settle, and the change runs none. Whether the issue is cut, and so whether the pull request's body may close #1107, is the orchestrator's decision. | `agentory/threads/1797364917-daemon-closes-a-release/frame/plan.md:27` | the orchestrator |
| Carried from round 1: whether GitHub reads a closing keyword inside an HTML comment, and the merge into `main`, the tag push and the package run on GitHub. Each leaves the machine. | `agentory/threads/1797364917-daemon-closes-a-release/frame/questions.md` | a person, at `frame/questions.md` Q1 |

## Probes

| Command | Result |
|---|---|
| In `<root>`, for each path `git diff --name-only <old base> 26640de0d` printed, `git rev-parse 26640de0d:<path>` against `git rev-parse 08d14e93e:<path>` | exit 0. Three paths differ: `apps/desktop/src/daemon/daemon.ts`, `docs/architecture.md` and `docs/architecture.ko.md`, the three the base's commit also changed. |
| In `<root>`, `git diff <old base> 26640de0d -- docs/architecture.md docs/architecture.ko.md` against `git diff a4625dfdb 08d14e93e -- docs/architecture.md docs/architecture.ko.md` | The two diffs differ only in their `index` lines. |
| `node scripts/test-in-electron.mjs test/daemon-release-close.test.ts` in `<clone>/apps/desktop`, with the close built in `daemon-wiring-pull-request.ts:34` with `new MergeTurns()` in place of `parts.pullRequest.mergeTurns`, restored after the run | exit 1. 1 of 12 cases failed: *merges into main only in its turn of the merges into main, after a merge that took its turn before it has ended (A16)*. |
| The same command, with `this.parts.releaseClose.start();` removed from `daemon.ts#Daemon.listen`, restored after the run | exit 1. 11 of 12 cases failed, *opens the release's pull request once its work merged and its branch reads settled, … (A1, A5, A6, A7)* among them. |
| The same command, with `this.parts.releaseClose.close()` removed from the `githubAsked` of `daemon.ts#Daemon.close`, restored after the run | exit 1. 1 of 12 cases failed: *ends the call of gh under way at the daemon's close, waits for it, and keeps nothing of the read it cut (A10)*, at `daemon-release-close.test.ts:341`. |
| The same command, with the clients' use `releaseClose: parts.releaseClose` in `daemon-wiring-clients.ts:36` replaced by `releaseClose: { storeChanged: () => undefined }`, restored after the run | exit 1. 1 of 12 cases failed: *reads a release's close once the watch stores the merge of its work item's pull request, with no timed read between (A1)*. |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.9.0` at `<root>`'s top | exit 0, one line: `apps/desktop/src/renderer/index.html: 1915 lines, past the guide of 800, and 1908 at the merge base with origin/release/v0.9.0.` |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.9.0` at `<root>`'s top | exit 0, one line: a `paired` group of 70 tokens, `apps/desktop/test/release-close.test.ts:75` with `apps/desktop/test/view-lists.test.ts:409`. |
