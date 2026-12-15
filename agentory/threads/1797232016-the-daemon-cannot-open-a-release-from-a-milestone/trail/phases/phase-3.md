# Phase 3: 1797232016-the-daemon-cannot-open-a-release-from-a-milestone

## What this phase found

### What phase 4 reads

- **The window can tell a release's work items by `ofRelease`.** `apps/desktop/src/shared/protocol-release.ts#ofRelease(baseBranch, branch)` is H2's reading of a work item's base branch. Phase 4 can use it where the dialog lists a release's work items. A list kept with the release would be row 3b, which the frame rejects.
- **No message changed.** H3 stands as phase 2 left it, and phase 4 builds to it as `trail/phases/phase-2.md` gives it.

### How each work item learns its release, and the grounds

- **H5: the release reaches the routing through `HandOverGiven`.** `apps/desktop/src/daemon/daemon-creation.ts#HandOverGiven` gains `release: Release | null`. It is null for a hand-over from the form.
  - The chain of calls: `daemon-releases.ts`'s hand-over step gives the release as it stands in the store. `handIssuesOver` passes it to `recordPicked`, which writes `release-opening.ts#routingSays(release, issue)` through `stages-before-build.ts#recordIssue` into `chain/routing.ts#routingText`.
  - The grounds:
    - H5 names the `routing.md` "the hand-over commits", and the hand-over is given the release at that moment.
    - Reading the release from the base branch (H2) at that point would give the creation a reach into the release's store that it has for nothing else. The creation would also find the release only by a base that a creation from the form can name too.
  - Judged against `frame/design.md` H5 and `frame/plan.md` *Alternatives considered* row 7a: the hand-over's way in decides nothing of a release, and the sentences come from `release-opening.ts`.
- **H6: the frame stage reads the release from H1 and H2 when it builds the prompt, as H6 states.**
  - `daemon-chain-run.ts#ChainRunSubject.runFrame` reads `daemon-releases.ts#ReleasesSubject.releaseOf(repository.id, item.baseBranch)`.
  - `stages-before-build.ts#frameStage` reads the number of the issue in the head's `issue.md`. Where that number is the release's `versionMove`, it gives `chain/prompts.ts#framePrompt` the line `- The version: <release-opening.ts#versionMoveSays>`, after the issue's line.
  - Because H2 reads the base branch, a work item a person makes from the release branch for the version's issue gets the line too. Its routing, written by the form, holds no sentence of H5.
  - Judged against H2 and H6.
- **The routing's sentences (H5).** *Why this way* ends with `routingSays`, in this order:
  - the release's version and branch;
  - that the person opened the release on its day in the dialog "Open a release" of Owlery's window;
  - the answer on the merge of each work item, with its words and its day;
  - the answer on who merges the release and tags it, with its words and its day;
  - in the routing of the version's issue alone, `versionMoveSays`.
  - The rows of the table are the hand-over's, unchanged. Under a route left to the orchestrator, the sentences stand before the `route` block.

### Gaps of the frame, filled

- **The routing of a release's hand-over names the dialog in place of the form.** It does so in the sentence "Handed over <day> by the person, in the dialog "Open a release" of Owlery's window." and in the line under the table, "Answered <day> by the person, in the dialog ...". H5 adds sentences and leaves the hand-over's own sentence, which named the "New work item" form. For a release's work item that sentence would be false. Readers: the framer's and crafter's sessions, and the inspector.
- **The answer on the release's merge "grants this work item nothing".** The routing's sentence quoting that answer ends with these words. H1 says the answer grants nothing by itself (A6), and a session that reads "Owlery merges it and tags it" in its routing could take it for a grant. Readers: the same parties.

### Lines that left `apps/desktop/src/daemon/daemon.ts`

`frame/plan.md` *Alternatives considered* row 12 leaves this to the build.

- **Moved out.** The nine arrows in the root that handed `ChainRunSubject` the acts of `ChainStageSubject` became one line, `chainStage: this.chainStage`.
  - The acts are `runStage`, `launchReads`, `skeletonAt`, `inspectorUnchanged`, `inspectorAccepted`, `chainCommit`, `placeOf`, `turnOf` and `listing`.
  - `daemon-chain-run.ts#ChainRunUses` now takes `chainStage: Pick<ChainStageSubject, ...>` of those nine acts. Its constructor binds each act to the stage subject, so the run's calls stay as they were.
  - The stage subject is built before the run, so no arrow is needed to reach it late.
- **Added.** `releases: this.releases`.
- **Count.** The file stood at 998 lines and stands at 991.

### Departures

- **The cases were written after the code.** As in phase 2, the code came first. The mutation runs below show that each case fails where the code it reads is changed. Judged against `skills/implement/SKILL.md` *2. Implement test-first, and let each rule name its test*.
- **The daemon cases' repository now commits `agentory/config.json` with a `Broad gate`.** In `apps/desktop/test/daemon-releases.test.ts`, without it the chain of each work item a release hands over stopped before its frame stage, so no case could read the frame stage's prompt (A5). The file's other cases now run each handed-over chain to the fake framer as well.

### Cases added or changed

- `apps/desktop/test/release-opening.test.ts`: `ofRelease`, `routingSays` and `versionMoveSays`.
- `apps/desktop/test/chain-routing.test.ts`: a release's routing under each route.
- `apps/desktop/test/chain-prompts.test.ts`: the frame prompt's line of the version's move.
- `apps/desktop/test/daemon-releases.test.ts`:
  - A5: the committed `routing.md` of each work item a release hands over, and the frame stage's prompt of each;
  - the case of `ReleasesSubject.releaseOf`.

### Mutation

Each run below was taken in `apps/desktop` at `1a15d0abe`, unless it names another commit.

- `agentic mutate src/shared/protocol-release.ts ... (2 mutations) --tests "node scripts/test-in-electron.mjs test/release-opening.test.ts"`: `agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (2.4s)`.
- `agentic mutate src/daemon/release-opening.ts ... (4 mutations) --tests "node scripts/test-in-electron.mjs test/release-opening.test.ts"`: `agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (3.8s)`.
- `agentic mutate src/daemon/chain/routing.ts ... (3 mutations) --tests "node scripts/test-in-electron.mjs test/chain-routing.test.ts"`: `agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (3.5s)`.
- `agentic mutate src/daemon/chain/prompts.ts ... (2 mutations) --tests "node scripts/test-in-electron.mjs test/chain-prompts.test.ts"`: `agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (3.2s)`.
- `agentic mutate src/daemon/stages-before-build.ts ... (2 mutations) --tests "node scripts/test-in-electron.mjs test/daemon-releases.test.ts -t A5"`: `agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (7.8s)`.
- `agentic mutate src/daemon/daemon-creation.ts ... (2 mutations) --tests "node scripts/test-in-electron.mjs test/daemon-releases.test.ts -t A5"`: `agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (6.0s)`.
- `agentic mutate src/daemon/daemon-chain-run.ts --replace 'item.title, this.releases.releaseOf(repository.id, item.baseBranch));' 'item.title, null);' --tests "node scripts/test-in-electron.mjs test/daemon-releases.test.ts -t A5"`: `red: the cases failed against the mutation (exit 1) (4.7s)`.
- `agentic mutate src/daemon/daemon-releases.ts ... (3 mutations) --tests "node scripts/test-in-electron.mjs test/daemon-releases.test.ts -t A5"`: `agentic mutate: 3 mutants, 1 red, 2 SURVIVED, 0 with no verdict (10.2s)`.
  - The two survivors each dropped one check of `releaseOf`: the base branch, and the repository. A5 opens one release in one repository, so it cannot tell them apart.
  - `4d1e4eea3` added the case of `releaseOf`. The rerun at that commit, `agentic mutate src/daemon/daemon-releases.ts ... (the same 2 mutations) --tests "node scripts/test-in-electron.mjs test/daemon-releases.test.ts -t belongs"`, printed `agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (4.5s)`.
- No mutation run read the chain run's change to the stage subject's acts. It moves code and adds no behaviour. The existing cases of the chain read it, in the boundary run below.

### Runs

- `pnpm run typecheck` in `apps/desktop`, at `4d1e4eea3`: exit 0.
- At the code `1a15d0abe` commits, in `apps/desktop`:
  - `node scripts/test-in-electron.mjs test/chain-routing.test.ts test/daemon-releases.test.ts` passed the 11 cases `daemon-releases.test.ts` held then. It failed one case of `chain-routing.test.ts`, whose own expectation was wrong.
  - Once that case was rewritten, `node scripts/test-in-electron.mjs test/chain-routing.test.ts` printed `Tests  26 passed (26)`.
- At `4d1e4eea3`, `node scripts/test-in-electron.mjs test/daemon-releases.test.ts -t "belongs to"` printed `Tests  1 passed | 11 skipped (12)`.
- **The phase boundary.** The set was 223 test files: `node apps/desktop/scripts/tests-reading.mjs` over the paths `git diff --name-only 3235201bd 4d1e4eea3` names. The command was `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs <the 223 files>` in `apps/desktop`.
  - At `4d1e4eea3` it printed `Test Files  165 failed | 51 passed | 7 skipped (223)`. The machine's git refused every call until the Xcode license was agreed: the log names the refusal 1,075 times, and `git --version` exited 69 with the same words. That run says nothing of the code.
  - Once the license was agreed, at `1547c58b3`, whose code is `4d1e4eea3`'s, it printed `Test Files  216 passed | 7 skipped (223)` and `Tests  2570 passed | 13 skipped (2583)`, exit 0. The seven skipped files are the ones phase 2's run skipped, each outside a run that measures or that the person types.
- `node apps/desktop/scripts/case-candidates.mjs --new 3235201bd`, from the worktree's top at `1547c58b3`: exit 0. It printed no line, so no case of this phase is a candidate to judge.
- `node scripts/file-sizes-notice.mjs --grew 3235201bd`, from the worktree's top at `1547c58b3`: "No file under apps/desktop/src or apps/desktop/test grew past the guide of 800 lines since the merge base with 3235201bd."
