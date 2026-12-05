# Phase 2: 1796490241-after-a-hand-commit-or-a-line-comment-the-only-way-back-is-the-whole-chain

## What this phase found

**The frame held, with one gap in H3 that the build filled.** Before the build, H3, G6, G12, *Scope* item 6 and acceptance rows 11, 14 and 15 were read against the tree at `3cf7f0ba`.

The gap is in acceptance row 11. It asks for "the sum of what the stages that started at that commit or later cost, by the ledger". The sheet is composed in `apps/desktop/src/shared/inspection-sheet.ts`, which reads no git, from the records and the ledger's entries. Each entry names the commit its stage started at (`LedgerEntry.head`), and the commits after a lapse are often several. H3 gives the composer the lapsing commit alone, so the composer cannot tell which entries started at that commit or later.

**Gaps of the frame, and what the build took.**

- **The commits of a way back.** Each entry of `BackRecords.earlier` carries one more field than H3 names: `wayBack: string[]`. It holds the commits on the head's own line from `lapsedBy.commit` on, the oldest first, up to the one before the next later lapse on that line, or to the head where none follows. The composer sums the chain's entries whose `head` is among them. Where no later lapse bounds the list, "or later" would count every stage of the next way back twice, once under each earlier inspection, so the build bounded it. The list is empty where `lapsedBy` is null. The judgment was made against acceptance row 11 and `docs/architecture.md` *State lives in three places*: the records and the ledger stay the sources, and nothing is stored. The fold reads it as a departure from H3.
- **A refused line.** H3 does not say what an `inspection.md` gives where its reader refuses a line. The read gives no earlier inspection there, as it gives no record there (`inspection-sheet-records.ts#recordOf`). Judged against `docs/product.md` *The inspection*, which shows a record only where the reader refuses none.
- **The words.** Acceptance rows 11 and 15 give no words. The composer gives these:
  - "Run 1 cleared `3f2a9c1`"
  - "Lapsed by `e91b0d4`" with the subject after it
  - "Made outside the chain" where the commit carries neither trailer
  - one of three sentences on the cost:
    - "The stages from `e91b0d4` on cost $0.56 converted."
    - "The stages from `e91b0d4` on reported no cost."
    - "The stages from `e91b0d4` on ran outside Owlery's daemon, and Owlery read no cost of them."

  The third is said where no entry of the chain names a commit of the way back, a line written before entries named their commit among them (row 14). An earlier inspection that nothing lapsed shows its run alone. Judged against `docs/design.md` *The voice of the window's words* and the row the frame adds to *Components and their states*. The proofer reads the words.
- **Who counts.** The sum counts entries of the chain alone (`chain` not null), as the chain's own sum does. A session asked outside the chain enters no way back's sum.
- **The pull request's body.** `Back.earlier` is composed for the window, and the body does not write it (*Scope* item 14).
- **A work item with no directory of its own.** `inspection-sheet-records.ts#noBackRecords` sends no `earlier`, which a client reads as none (H3).

**The scene of the shots (*Scope* item 9).** The scene gains one work item, "Resize the avatars on upload", standing before the scene's last one, so the last still names the setup the restore dialog says.

- Its records hold a cleared run 1, a commit by hand of `resize.ts` with no trailer, round 2, the gate's run and a cleared run 2.
- The ledger holds the way back's round, gate and inspection, each at the commit it started at.
- It clears again before the summary's look, so the summary still reads "1 cleared, 1 inspection lapsed".
- The view "cleared-again", after "commits" in `apps/desktop/test/screenshots.ts#VIEWS`, opens it to its sheet.

Every other view's shot now holds one more line of the sidebar. No shot of another view is committed by this work item.

**Departures from the frame.**

- Acceptance rows 11 and 15 name `inspection-sheet-records.test.ts`, `inspection-sheet.test.ts` and `inspection-sheet-view.test.ts`, and the cases stand there. One more case stands in `apps/desktop/test/daemon-reads-records.test.ts`: the earlier inspections through the daemon's socket, with the lapsing commit's subject cut at 2,000 characters. `daemon-reads.ts#backRecordsOf` cuts every string it sends, and this phase added a string to what it sends.
- The row that `frame/design.md` `## Rule changes` adds to `docs/design.md` *Components and their states* sets "the run and its cleared commit in `--font-fact`". The build sets the run's words in `--font-fact`. Its commit stands between backticks, so it is drawn as code in the fixed-width face (`--font-mono`), as every commit on the sheet is drawn (`#back code` in `apps/desktop/src/renderer/index.html`). The view's case holds that face. Judged against `docs/design.md` *Components and their states*, the row of the inspection sheet, whose code stands in the fixed-width face. The settle reads the row's words against this.
- `apps/desktop/src/renderer/shared.ts` stands at 797 lines, under the guide of 800 of `scripts/file-sizes.mjs`.

**Seen red.** Each new case was run with its unit missing, and failed:

- **`test/inspection-sheet-records.test.ts`**, the two cases of the earlier inspections, went red before the read: `earlier` came back `undefined`. Then 13 of 13 passed.
- **`test/inspection-sheet.test.ts`**, the case of the earlier inspections' parts, was written before the composition, then run with the composition taken out (the file at HEAD put back for the run): `expected undefined to deeply equal [ … ]`. Then 20 of 20 passed.
- **`test/daemon-reads-records.test.ts`**, the earlier inspections through the socket, went red before the cut: 1 failed. Then 14 of 14 passed.
- **`test/inspection-sheet-view.test.ts`**, the earlier inspection on the sheet, went red before the drawing: "the window never showed the earlier inspection on the sheet". Then 6 of 6 passed.

**Mutation runs.** These ran after commit `b73cf06c`, each through `agentic mutate`, with `git hash-object` of the file the same before and after each run:

- **`src/daemon/inspection-sheet-records.ts#earlierOf`**, over `test/inspection-sheet-records.test.ts`: 9 mutants, 9 red.
  - Broken one at a time: the newest block's exclusion, the cleared word, the refused line, the head's hold of the cleared commit, the bound at the next lapse, the earlier trailer's key, the way back's start, the line's order and the empty way back.
- **`src/shared/inspection-sheet.ts#earlierPart`**, over `test/inspection-sheet.test.ts`: 6 mutants, 6 red.
  - Broken one at a time: the way back's filter, the sentence of stages outside the daemon, the words of a commit made outside the chain, the entries of the chain alone, the sentence of no cost reported and the first entry.
- **`src/daemon/commit-reads.ts#carriesTrailer`**, over `test/inspection-sheet-records.test.ts`: 2 mutants, 1 red, 1 SURVIVED.
  - The survivor read the trailers of the lapsing commit's parent: in the case, each lapsing commit's parent carried the same trailers as the commit itself.
  - The case now commits a closing record with the trailer before the commit by hand. Against it the mutant was red.
- **`src/daemon/daemon-reads.ts#backRecordsOf`**, over the socket case of `test/daemon-reads-records.test.ts`: 2 mutants, 2 red. They broke the subject's cut and the field's carry.
- **`src/renderer/shared.ts#earlierList`** and the form of `src/renderer/index.html`, over `test/inspection-sheet-view.test.ts`: 5 mutants, 5 red. They broke the list's guard, the words of a commit made outside the chain, the list's place above the record, the cost's sentence and the muted ink of those words.

The pin of the trailer read is in commit `f2716f0f`.

**The phase's set** (`frame/plan.md` *Verified by* of phase 2):

- **The typecheck.** `pnpm run typecheck` in `apps/desktop` exited 0 at `f2716f0f`'s tree.
- **The files that read the phase's paths.** `node apps/desktop/scripts/tests-reading.mjs <the phase's paths>`, the code's and the cases', named 199 files.
  - The 164 that are not of the `app` layer ran through `node scripts/test-in-electron.mjs <files>` at `f2716f0f`: 162 files passed and 2 skipped, 2,773 cases passed and 5 skipped.
  - The other 35 are built-app files. The *Verified by* cell of phase 2 names no command for them. They ran under `OWLERY_BACKGROUND=1 pnpm run test:app`, the command the cell leaves out: 31 files passed, 3 skipped, 1 failed. The failure was `test/screenshot-command.test.ts`, which pins every view's file and the count of the shots. The view "cleared-again" adds two files to each theme, so the count is now 318. Commit `1a036634` names them, and the file then passed 8 of 8.
- **The screenshots.** `pnpm --filter @owlery/desktop run screenshots` passed, written to the scratch folder. The view's two shots, `night-watch-dark-cleared-again.png` and `night-watch-light-cleared-again.png`, are committed under `screenshots/`. Each shows "Run 1 cleared", "Lapsed by" with the subject and "Made outside the chain", and the sum "$0.56 converted", above the record of run 2. The run ran every view, since the command takes no view.
