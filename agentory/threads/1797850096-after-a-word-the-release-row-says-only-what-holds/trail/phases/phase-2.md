# Phase 2: 1797850096-after-a-word-the-release-row-says-only-what-holds

## What this phase found

**No statement of the frame failed against HEAD, and the frame left no design choice open.** The code of phase 1 and of #1699 read as `frame/design.md` G1 and G2 state it (`apps/desktop/src/daemon/release-number.ts#wordParagraph` and `apps/desktop/src/renderer/view/release.ts#numberSays` wrote the daemon's sentence as it stood).

**Choices taken from the `left to the build` rows of `frame/plan.md` *Alternatives considered*:**

- The text of A1's mark. The row writes "Before your word this held: <the daemon's sentence>" and the body "Before the person's word this held: <the daemon's sentence>", after a word of a number other than the planned one and where the daemon's sentence stands. After a word of the planned number itself, and with no word, the sentence stands as it stood. Grounds: the sentence says the release keeps its planned number, which stops holding after a word of another number, and a marked sentence is still the daemon's own text that the store keeps as written. Judged against `frame/design.md` A1.
- The text of A2's sentence, in the body (`WORD_SAYS.beforeAnswer`): "The person gave the number before the orchestrator answered, so the release takes none of the orchestrator's numbers." The row's own: "the number you gave before the orchestrator answered, so the release takes none of the orchestrator's numbers." Both are the one reading the store allows, since it tells a word before the step from one that stopped a judgment by no key (G2).
- The text of A3's hint, `WORD_HINTS.beforeStep`: "Owlery takes the number you give here at the release's close, in place of any number the orchestrator proposes." It is the `to` of the fourth pair of operations, which `docs/design.md` and `docs/design.ko.md` hold.
- `WORD_SAYS` keeps its place in `release-number.ts` with two keys, `beforeAnswer` and `heldBefore`, in place of `beforeStep`. The row's mark is a constant of `view/release.ts`, since the window imports nothing of the daemon.

**What F1 found about the entry of release 0.15.0.** The store hands the window an entry whose `grounds` is a text with `proposed` read as the release's `version`, so its row says "the number the orchestrator proposed on these grounds", and offers no field. F1's third release is written in release 0.15.0's form in `releases.json`, and its case asserts that row and that no field or press stands.

**The five operations of `frame/design.md` *Rule changes* of this phase** (the first, third and fourth pairs; the second pair is phase 1's) are applied by their `from` and `to` in `docs/architecture.md`, `docs/architecture.ko.md`, `docs/design.md` and `docs/design.ko.md`, each `from` found once. D1 reads the paragraph of `docs/architecture.md`: it cites the row of `docs/design.md` and lists none of what the row names.

**Where the case of A1 on the daemon stands.** The case in `apps/desktop/test/daemon-release-number.test.ts` seeds three entries that a word left, each of a release whose merge Owlery has, so the close runs at once to the release's pull request, and reads the body the stand-in for `gh` was handed. It does not send the word through the daemon: the daemon's word is held by phase 1's and #1699's cases, and a person's merge would hold the release's pull request behind the settle's merge, which the stand-in's world does not take in one case.

**Seen red.** `agentic red` over the two source files of this phase, against the commit before the build:

```
agentic red --from 980b6a8a6 --tests "pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs test/release-dialog-word.test.ts test/daemon-release-number.test.ts test/release-number.test.ts test/view-release.test.ts" apps/desktop/src/renderer/view/release.ts apps/desktop/src/daemon/release-number.ts
agentic red: red (exit 1 with the paths as 980b6a8a6 holds them, exit 0 at HEAD 3a452c7fe; 0 of 2 paths did not stand at 980b6a8a6, and 0 files of HEAD's were taken out; 125.3s)
```

Five cases failed there: the body's case of a word in `test/release-number.test.ts`, the row's two cases in `test/view-release.test.ts` (the sentence and the field's hint), the case of A1 and A2 in `test/daemon-release-number.test.ts`, and F1's case in `test/release-dialog-word.test.ts`.

**Mutation claims.** The breaks of `apps/desktop/src/daemon/release-number.ts` (the planned-number branch that drops the mark, the branch of A2, the mark's words, A2's words), run over `test/release-number.test.ts`:

```
agentic mutate apps/desktop/src/daemon/release-number.ts --replace 'taken.planned === version ? taken.says : `${WORD_SAYS.heldBefore} ${taken.says}`' 'taken.says' --replace 'if (taken.says === null) return `${first} ${WORD_SAYS.beforeAnswer}`;' '' --replace 'Before the person'"'"'s word this held:' 'Before:' --replace 'so the release takes none of the orchestrator'"'"'s numbers.",' 'so Owlery asked none.",' --tests "node scripts/test-in-electron.mjs test/release-number.test.ts --bail=1" --cwd apps/desktop
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (5.2s)
```

The breaks of `apps/desktop/src/renderer/view/release.ts` (the mark's condition three ways, A2's words, the hint, the mark's words), run over `test/view-release.test.ts`: the first run printed `6 mutants, 5 red, 1 SURVIVED`. The survivor dropped `taken.word !== null &&` from the mark's condition, which no case read, since a stored sentence with no word always has the planned number. The case that reads it was added (an assertion of the unmarked sentence before a word, on a release that takes another number), and the break run again:

```
agentic mutate apps/desktop/src/renderer/view/release.ts --replace 'taken.says !== null && taken.word !== null && taken.planned !== version ?' 'taken.says !== null && taken.planned !== version ?' --tests "node scripts/test-in-electron.mjs test/view-release.test.ts --bail=1" --cwd apps/desktop
```

The call's last lines are the reporter's, and its verdict line was not read. The run's failure was read: the case of R1 failed, with the received text "The release takes 0.8.1, planned as 0.8.0. Before your word this held: ..." where the case expects it unmarked. The seam of the body reaching GitHub is held by the case of A1 on the daemon, which `agentic red` showed failing against the old code.

**Runs.** From `apps/desktop`, `pnpm run typecheck` printed `tsc --noEmit` with exit 0. The set of the plan's cell, one command over the 225 files that `node apps/desktop/scripts/tests-reading.mjs <the paths changed since 980b6a8a6>` printed:

```
node scripts/test-in-electron.mjs <the 225 files>
Test Files  1 failed | 212 passed | 12 skipped (225)
Tests  1 failed | 2155 passed | 18 skipped (2174)
```

The one failure was F1's own new case, which waited for a close sentence a release with a missing branch never says. F1 was corrected, and the file run again under the slow bound:

```
OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/release-dialog-word.test.ts
Tests  2 passed (2)
```

The case of A1 on the daemon, run alone before the set: `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/daemon-release-number.test.ts -t "issue #1777's A1, A2"` printed `Tests  1 passed | 27 skipped (28)`. At the repository's top:

```
node scripts/documents-check.mjs
The documents' leg passed: 8 documents, each with its Korean twin.
```

**The screenshot run** (V1): `OWLERY_SCREENSHOT_DIR=<scratch>/shots pnpm run screenshots` ended `Tests  1 passed (1)`. The six shots of the views `release`, `release-number` and `release-number-kept`, dark and light, are committed under `screenshots/`. Read, each against what the view should draw: `release` shows the open 0.2.1's row with the field and the new hint "Owlery takes the number you give here at the release's close, in place of any number the orchestrator proposes."; `release-number` shows the open 0.4.1's row with the proposal and its grounds as code, its field, "Take this number" and the hint of the wait; `release-number-kept` shows the open 0.3.2's row with the daemon's sentence, no field, and the open 0.2.1's row with the new hint under its field. No shot draws a word, so A1 and A2 stand in the cases alone (G9). Both appearances read the same.

**The place of what this phase changed.** The docstrings of `numberSays`, `wordParagraph` and `WORD_HINTS` state the new reading; the header comment of `release-dialog-word.test.ts` names the two added releases. A search of `src/` for the old sentences' words (`asked the orchestrator for none`, `asks the orchestrator for none`) prints none. `test/file-sizes.test.ts` passed in the set.
