# Phase 2: 1796341441-the-inspection-texts-have-taken-no-agenticseal-change

## What this phase found

**The frame held, with one disagreement between its parts that the build settled by H3.** The phase opened every coordinate it built on: `stage-records.ts#inspectionStage`, `chain/prompts.ts#inspectionPrompt`, `chain/standing.ts#recordsOnlyFixes`, `commit-reads.ts`, `inspection-records.ts`, the inspector's definition as phase 1 left it, and the test files of H4. `agentory/follow-up.md` does not stand in this tree. The disagreement: S4 says the prompt names a commit that "closes no finding", and H3 c, the rule change and the definition's paragraph ("Read each that no `fixed` close names") name every commit after the last round record's target that changes a path outside the work item's directory, merges of the base aside. The build took H3 c, so the prompt also names the code fix a `fixed` close names, and the definition has the inspector read the others. Judged against `frame/design.md` *Data & interfaces* H3 and *Rule changes*, two statements against one; the S4 fixture satisfies either. Who reads it: the proofer or inspector, who may find the S4 sentence to correct.

**What the build did, by the frame's rows.**

- `inspection-records.ts#holdsNotes` reads whether the gate record holds, above its newest run block, a line that is no blank line, no line of a run block and not the heading `# Broad gate:` on its first line. H3 a, S2.
- `commit-reads.ts#commitsOutside` lists the branch's own commits after a commit that change a path outside the work item's directory, oldest first, merges and the commits the base holds left out, read as `pathsOfCommits` reads the branch's commits (`--full-history`). H3 c, S4.
- `stage-records.ts#inspectionStage` gathers the three facts at the step's head and commit, and `#roundsUnread` builds the last round record's part from `Standing.recordsOnly` and `commitsOutside`. Both launches share it (design fact 4), so the daemon's chain and the chain command give one prompt.
- `chain/prompts.ts#inspectionPrompt` takes `notes` and `lastRound`, and names `NOTE_RULE_LEAD`, the bold lead of H1's paragraph, in its line. Each of the three lines stands only where its list holds a member, and a record that holds none gives the prompt it gave before (S11).
- `docs/iadd.md` and `docs/iadd.ko.md` are not edited. Scope item 8 is the design's `## Rule changes`, which `docs/forms/the-rule-changes.md` has the release's settle write into the policy root. The check line of that rule names `chain-prompts.test.ts`, which holds the prompt's cases (H4).

**Sentences fitted, `left to the build` rows.**

- *How the daemon reads the text above a run block*: a text is above a run block where it stands before the newest block's end and outside every block, other than the first-line heading. A line below the newest block is none. Owlery writes nothing there, so the choice holds no case a writer makes.
- *The wording of the prompt's three lines*: each opens with a constant (`NOTES_ABOVE_LINE`, `RECORDS_ONLY_LINE`, `UNREAD_LINE`) and the two last end with the last round record's target commit. No line names a path of the bundle.
- *Where each new case stands*: the prompt's cases in `chain-prompts.test.ts` (H4), the two reads' cases in `inspection-records.test.ts` and `commit-reads.test.ts`, and the chain command's cases in a new file, `chain-command-inspection-reads.test.ts`, since `chain-command-stages.test.ts` already stands past its time budget. The definition's lead stays pinned in `role-bundle-review.test.ts`, which now compares it with `NOTE_RULE_LEAD` and not with a copy of the sentence, so the prompt and the definition cannot name different leads.

**The count of a small pass is read from one file.** The first draft of the chain-command case added a second file outside the records to the fix pass, and the order owed round 2: `docs/iadd.md` *The inspection and its check* has the commits outside the records change one file or none. The case's commits change `feature.txt` alone.

**Seen red, by what.** Each new case was read against a break of the line it pins, with `agentic mutate`, after the commit (logs under *The runs' results*).

- `holdsNotes`: five mutants, five red: the return for a record with no run block, the heading exception, the slice to the newest block, the blank-line test and the block range test.
- `commitsOutside`: four mutants of the first batch gave three red and one that survived, the removal of `--full-history`. A case was added for a side line whose merge took the other parent's tree, and the same mutant then went red (`mutate-commits2.log`). The other three: `--no-merges`, `--reverse`, the folder's exclusion.
- `inspectionPrompt`: four mutants, four red: the note's condition, each of the two list conditions and the lead's absence.
- `inspectionStage`: five mutants, four red (the records-only test inverted, the base's commit not left out, the notes read as none, the unread list emptied) and one survived, the replacement of the inspected commit by the head as the range's end. It is equivalent: the inspected commit is the newest commit that changes more than the closing records (`standing.ts`, `inspected`), so each commit between it and the head changes the records alone, and `commitsOutside` leaves such a commit out.

**Keep files.** The frame holds none, and this phase wrote none.

**The runs on the real path.** S2 to S4: the chain command built from this tree, `dist/chain.js` in the scratch folder, ran as a process in a scratch repository with `real-path.mjs` (`/private/tmp/claude-501/s/427289533326/scratchpad/1796341441-the-inspection-texts-have-taken-no-agenticseal-change/phase-2/real-path.mjs`). The repository's gate command leaves a note, round 1 holds a finding located in the work item's records and one in the code, the fix pass commits the records fix and the code fix and closes each, then a commit changes `feature.txt`, a commit changes the records alone, and the base's merge follows. `owed` printed the inspection and its prompt named the paragraph by its lead, `round-1#1` with the round record's target, and the code fix and the later commit as the commits no round read, and the records commit, the base's commit and its merge none. `round-1#2` stood among the findings owed a confirmation, as before. The output is `real-path.out` in the same folder. What an inspector does under the lines needs a real `claude` login: `frame/questions.md` Q1, in `gaps.md`.

## The runs' results

- **The listing**, `node apps/desktop/scripts/tests-reading.mjs` over the four source files and five test files of the phase, named 159 test files (`files.txt`). They ran in one `OWLERY_BACKGROUND=1 sh heavy.sh node scripts/test-in-electron.mjs <files>` from `apps/desktop`, at the build commit before the added case of `commit-reads.test.ts`: 154 files passed and 5 were skipped, 2535 cases passed and 16 were skipped. The built-app files the listing holds ran in it. Log: `set.log`.
- **The files the later commits touch**: `commit-reads`, `chain-prompts`, `chain-command-inspection-reads`, `inspection-records` and `role-bundle-review`, 5 files and 116 cases passed at `0b7194c0` less its comment-only change. Log: `final.log`.
- **The typecheck**, `pnpm run typecheck` in `apps/desktop`, printed no error at `0b7194c0`. Log: `typecheck.log`.
- **The whole `pnpm run test:app` run was not taken**: the orchestrator's broad gate runs it, as the handoff says. The screenshot run is not owed: no path the phase changed stands in the `screenshots` entry of `Check inputs`, and the work item commits no shot.
- **`agentic mutate`**: `mutate-records.log`, `mutate-commits.log`, `mutate-commits2.log`, `mutate-stage.log` and `mutate-prompts.log`, each in the scratch folder. `mutate-prompts.log` first held a refusal for a pair that matched no text, and the second batch is its result.
