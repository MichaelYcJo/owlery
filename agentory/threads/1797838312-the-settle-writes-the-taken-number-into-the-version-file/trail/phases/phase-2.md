# Phase 2: 1797838312-the-settle-writes-the-taken-number-into-the-version-file

## What this phase found

**The units phase 3 reads.** All stand in `apps/desktop/src/daemon/`.

- `daemon-release-settle.ts#startSettle` reads the version itself, once the release's work has merged: `version-files-git.ts#versionAt(folder, tip, release.version)`, right after `release-settle-judgment-git.ts#readJudgmentTip` and before `judgmentRead`. `release.version` there is the release as the store holds it after the number's step, so it is the number. This phase changed no line of `daemon-release-close.ts`, which #1699 changes beside this work. Phase 3's close reads the version at the tip and at the release pull request's head for its own decision. Where phase 3 hands its read at the tip to `startSettle` through `SettleFacts`, the settle's own read can go, which saves one read of git at each read of the close.
- `release-settle.ts#settleRead` and `release-settle-judgment.ts#judgmentRead` take `version: VersionOwed` beside their facts. `versionSettles(version)` says whether a `VersionOwed` asks for the settle: `moves` and `refused` do, `none` and `holds` do not. `movesOf(version)` gives the moves of a `moves` answer and none otherwise.
- `settleStep` takes `version`, what the version files owe at the tip. `settleSays.stopped(says, branch)` is the sentence of a stopped settle, `says` being the `refused` answer's sentence. Phase 3's close sentence for the same refusal can quote `says` the same way.
- `settleSubject(number, { removes, moves })` gives the settle commit's subject. `settleBody` takes `moves` as a fourth argument, none by default. `settleMoves` and `settleLists` give the body's lines, and `release-settle-judgment.ts#judgedBody` takes `moves` too.
- `release-settle-github.ts#SettleChanges` is `{ removes, moves }`. `settleTree(reach, tip, removes, moves)` writes each moved text at its path and mode. `settleCommit` takes the subject. `readSettleHead` and `pushSettle` take `moves`, and `pushSettle` takes `subject` as well. `JudgmentShape.changesAt(commit)` replaces `removesAt`, and gives null where the version files refuse at that commit.

**Choices taken from `left to the build` rows of `frame/plan.md` *Alternatives considered*.**

- The order of the settle's sentences where two holds meet. A pull request open into the branch other than the tip's own settle comes first, as at `0f12e4ff3`. The settle then does nothing, so the close's sentence names each open pull request, and one of them may be the person's mend of the version. A refusal comes next. It stops the settle with `settleSays.stopped` before the step reads an open pull request of the tip's settle, which only a build before #1698 could have opened at a tip that refuses, and before a settler's judgment. Then the steps go on as at `0f12e4ff3`. Grounds: H4 fixes only that a stop comes before a settler's session, and Owlery's merge reads a head against the tree H4 gives at the tip, and a refusal gives no such tree. Judged against `frame/design.md` H4 and the row.
- The places outside the policy root that state what the phase changes. The phase rewrote the docstrings of `release-settle.ts` (its header, `settleRead`, `settleStep`, `settleBody`), of `release-settle-github.ts` (its header, `settleTree`, `settleCommit`, `JudgmentShape`, `settleOf`, `readSettleHead`, `pushSettle`), of `daemon-release-settle.ts` (its header, `startSettle`, `JudgedFacts`, `shapeOf`, `bodyOf`, `judgeSettle`, `mergeSettle`) and of `release-settle-judgment.ts` (`judgmentOwed`, `judgedBody`), and the headers of the five test files. Three places it left, which `gaps.md` *Not done* names: `apps/desktop/src/renderer/view/settings.ts#SETTLES_SAYS`, its row in `docs/design.md`, and the sentence of `docs/architecture.md` and its Korean twin that the settle is the removal alone where no judgment is owed.

**Decisions the frame did not state, each with no reader the frame names breaking on it.**

- Where the removal removes no directory and keeps a directory the close waits for, the settle keeps the sentence `settleSays.keeps`, whether or not a move is owed. The close waits for those directories after any settle, and that sentence says the settle starts none. S1 gives a tip that holds no such directory. Judged against H4 and A7 of #239's frame, which the sentence states.
- The body names the moved files under `## Files whose version it moves`, before the directories. Each line reads `` - `<path>`: from `<version>` to `<number>` ``. The paragraph says that the one commit writes the release's number into each file below, and with no removal that it removes no work record. A settle that moves nothing keeps the body of `0f12e4ff3` (S5).
- The subject is `chore: settle the released work records and move the version to <number>` where the commit removes and moves, `chore: move the version to <number>` where it moves alone, and `SETTLE_SUBJECT` where it moves nothing (H4).
- While the version files refuse at the tip, each read still finds the settle's pull request of the tip through `gh pr list`. The step needs it to tell the tip's own open settle from another pull request open into the branch.

**Gaps of the frame, filled** (read by the framer and the round):

- A branch of the settle's name whose commit stands on a judgment's commit at which the version files refuse reads as another commit (`settleSays.other`), since no settle's tree stands on that commit. H4 has the settle stop at such a commit, and names no read of a branch there. The same holds at a tip that refuses: a commit on it that changes nothing is no settle of it.
- The moved text goes into git's objects through `git hash-object -w --no-filters`. A clone whose git converts line ends, as `core.autocrlf` asks, would otherwise write a blob that is not H2's text. H2 says a word file keeps its line end and names no conversion. A case of `release-settle-github.test.ts` holds it.
- `settleTree` puts each moved text at the path with `git update-index --cacheinfo <mode> <hash> <path>` and no `--add`. `version-files-git.ts#fileAt` reads a move only for a path the commit holds as a file, so the path stands in the index.

**This phase departs from no `chosen` row and no handover of `frame/design.md` *Data & interfaces*.** H4 is built as stated, *Scope* item 3 reads the version at the tip and at a settler's judgment's commit, and the operations of *Rule changes* on the paragraph of the settle, on the sentence of the number at a close and on `docs/roadmap.md` *Releases and the tracker* stand in `docs/architecture.md`, `docs/architecture.ko.md`, `docs/roadmap.md` and `docs/roadmap.ko.md`. `frame/plan.md` *Technical context* holds at HEAD for the files phase 2 read.

**Census of the tests that read the phase's paths.** `node apps/desktop/scripts/tests-reading.mjs` over the four changed modules printed 218 files: 147 of the layers `logic`, `process`, `daemon` and `pty`, and 71 of the layer `app`. The list is that long because `daemon-release-close.ts` imports `startSettle`, so each file whose imports reach the daemon's close reaches `daemon-release-settle.ts`. Over the four documents it printed `tests-reading.test.ts`, `usage-forecast.test.ts` and `usage-hold.test.ts`. The phase ran those 150 files in one command and the 71 under `test:app`. `test:app` skipped 12 of the 71 whole, and `gaps.md` holds their row. The *Verified by* cell of phase 2 names no command of the suite `app`, which owns the 71: the missing command is `OWLERY_BACKGROUND=1 pnpm run test:app` in `apps/desktop`, as `docs/testing.md` *The runs of a work item* gives it for a phase that changed what the built app is built from.

**Runs** (each in `apps/desktop` unless it says otherwise; the code at `b2f1e3c16`, and the case `c671ed54c` adds run by its own file at that commit):

```
node scripts/test-in-electron.mjs test/release-settle.test.ts test/release-settle-judgment.test.ts test/release-settle-github.test.ts test/daemon-release-settle.test.ts test/daemon-release-settle-judgment.test.ts
      Tests  95 passed (95)
node scripts/test-in-electron.mjs <the 150 files of the census above, in one list, daemon-release-close.test.ts among them>
      Tests  1 failed | 1648 passed (1649)
node scripts/test-in-electron.mjs test/daemon-bring-up.test.ts
      Tests  22 passed (22)
OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/release-settle-github.test.ts test/daemon-release-settle.test.ts test/daemon-release-settle-judgment.test.ts
      Tests  47 passed (47)
OWLERY_BACKGROUND=1 pnpm run test:app
      Tests  439 passed | 18 skipped (457)
pnpm run typecheck
> tsc --noEmit
node scripts/documents-check.mjs     (at the top)
The documents' leg passed: 8 documents, each with its Korean twin.
```

The one failure of the run of 150 files was `daemon-bring-up.test.ts`'s case "stops the chain where the broad gate fails at the merged head, pushes nothing, leaves the pull request at the head it had, and frees the turn for the other (A8)". It timed out after 30000 ms waiting for the second work item's pull request to read `held`. That file starts no settle. It passed in the file's run alone, the third line above, so it failed in one run of two. The `test:app` run ended `Test Files  59 passed | 12 skipped (71)`.

The promise of S1 and S6, that the settle's commit moves the version from the marker to the number and that Owlery's merge of a settle reads the move, ran as the cases of `daemon-release-settle.test.ts` under the describe "the settle that moves the version (#1698's `frame/design.md` H4)", on a bare remote with git itself and the stand-in for `gh`. The last of them tags `v0.8.0` on a tree whose `VERSION` reads `0.8.0`. Their run against GitHub is Q1's of `frame/questions.md`.

**Mutation claims.** `agentic mutate` broke these units of `release-settle.ts`: the version arm of `settleRead`, each side of `versionSettles`, `movesOf`, the refusal of `settleStep`, its keeps sentence and its nothing for no move where the removal removes none, both arms of `settleSubject`, both paragraphs of `settleBody`, the blank line of `settleLists`, the empty answer of `settleMoves` and the order of its line. It broke the seam `release-settle-judgment.ts#judgmentRead` to `settleRead` and the moves of `judgedBody`. It broke these of `release-settle-github.ts`: the loop over the moves in `settleTree`, `--no-filters`, the mode of a move, the null of `settleTreeAt`, the moves of `readSettleHead`, the condition that pushes a judgment's commit alone, the moves of `pushSettle`'s own shape and its subject. It broke these seams of `daemon-release-settle.ts`: the call of `versionAt` at the tip, the version handed to `judgmentRead`, the version handed to `settleStep`, the moves handed to `pushSettle`, its subject, the moves handed to `mergeSettle`, the version of `shapeOf` at the tip, the stop at a judgment's commit, the moves of `bodyOf` for the tip and for a judgment's commit, the moves handed to `pushSettle` on a judgment's commit, and the call of `versionAt` in `settleAt`. The one survivor of the first call on `release-settle-github.ts` was the null of `settleTreeAt`. The case of a judgment's commit that refuses held the rest of `settleTreeAt`, and a changed tree reads as another commit either way. So `c671ed54c` adds to that case a commit on a refusing tip that changes nothing, and the mutant is red against it.

```
agentic mutate src/daemon/release-settle.ts [14 --replace pairs] --tests "node scripts/test-in-electron.mjs test/release-settle.test.ts test/release-settle-judgment.test.ts --bail 1" --out <scratch>/mutants-rs
agentic mutate: 14 mutants, 14 red, 0 SURVIVED, 0 with no verdict (52.8s)
agentic mutate src/daemon/release-settle-judgment.ts [2 --replace pairs] --tests "node scripts/test-in-electron.mjs test/release-settle-judgment.test.ts --bail 1" --out <scratch>/mutants-rsj
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (5.8s)
agentic mutate src/daemon/release-settle-github.ts [8 --replace pairs] --tests "node scripts/test-in-electron.mjs test/release-settle-github.test.ts --bail 1" --out <scratch>/mutants-rsg
agentic mutate: 8 mutants, 7 red, 1 SURVIVED, 0 with no verdict (103.2s)
agentic mutate src/daemon/release-settle-github.ts --replace 'return changes === null ? null : settleTree(reach, commit, changes.removes, changes.moves);' 'return settleTree(reach, commit, changes?.removes ?? [], changes?.moves ?? []);' --tests "node scripts/test-in-electron.mjs test/release-settle-github.test.ts --bail 1" --out <scratch>/mutants-rsg2
red: the cases failed against the mutation (exit 1) (14.5s)
agentic mutate src/daemon/daemon-release-settle.ts [12 --replace pairs] --tests "node scripts/test-in-electron.mjs test/daemon-release-settle.test.ts test/daemon-release-settle-judgment.test.ts --bail 1 -t 1698" --out <scratch>/mutants-drs
agentic mutate: 12 mutants, 12 red, 0 SURVIVED, 0 with no verdict (197.2s)
```

`<scratch>` is the crafter's scratch directory, outside the repository.

**No `seen red` claim.** Each new case pins a line the phase adds to a unit that stood before. A mutant that takes that line out, which puts back the code before the change at that line, is what showed each case red, in the claims above.

**Not available in this run**: the `Fast checks` key is absent from `agentory/config.json`, so no such command ran.
