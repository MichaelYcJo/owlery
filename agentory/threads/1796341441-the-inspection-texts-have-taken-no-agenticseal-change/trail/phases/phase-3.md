# Phase 3: 1796341441-the-inspection-texts-have-taken-no-agenticseal-change

## What this phase found

**The frame held.** S1, S2, H3 (a), the rule change's `to` and the plan's chosen row on each check's newest notes state one reading, and the tree at `aa2fe5fa` agrees with what they stand on. `inspection-records.ts#newestRunOf` picks a check's newest block, null naming the broad gate's. `gate-checks.ts#checksAt` gives the module's checks, `[BROAD_GATE_CHECK]` under the Owl Chain's module and where the module does not read. `workflow.ts#checksForm` refuses a module that leaves the broad gate out, so the list always holds it. `agentory/follow-up.md` does not stand in this tree. Judged against `frame/design.md` facts 20 and 21, S1, S2 and H3 (a).

**What the build did, by the frame's rows.**

- `inspection-records.ts#holdsNotes` now takes the module's checks, each named as a run block's `check` is, null for the broad gate. For each check it reads the text between the block `newestRunOf` picks and the run block just above it in the file, or the record's start where none stands above, with the first-line heading aside as before. It holds where any check's text holds a line that is not blank. A check with no block, and a check the list does not name, wrote nothing.
- `stage-records.ts#inspectionStage` hands it `Standing.checks`, the broad gate's name mapped to null. The docstring says the text is the newest run of a check of the inspector module.
- `chain/prompts.ts#NOTES_ABOVE_LINE` now says the text is what "the newest run of a check of the work item's inspector module wrote above that run's block". It opened with "The broad gate's record", which no longer fits a record of several checks. `NOTE_RULE_LEAD`'s docstring and `inspectionPrompt`'s say the same.
- `agents/inspector.md`, H1's paragraph: the notes read are the text each check of the module wrote at its newest run, a check's block above being whichever check wrote it. A reason a note gave is answered by a later block of the same check, and a block of another check answers nothing. The sentence on the notes' source says "the run's command", since a second check's command leaves notes too.
- `changelog.md` lines 5 and 9 state the per-check reading.

**Sentences fitted, `left to the build` rows.**

- *The wording of the prompt's three lines*: only the notes line changed, as above. No line names a path of the bundle.
- *How the daemon reads the text above a run block*: `holdsNotes` takes the checks as a list of names with null for the broad gate, the form `newestRunOf` and `Run.check` already use, so `inspection-records.ts` imports nothing from `workflow.ts`. The caller maps the names.
- *Where each new case stands*: the unit's case in `inspection-records.test.ts`, the prompt's wording in `chain-prompts.test.ts`, the definition's sentences in `role-bundle-review.test.ts`, and two chain-command cases in `chain-command-inspection-reads.test.ts`, the file phase 2 made for the prompt's reads.

**Cases that pinned the old wording, changed with it.** The absence assertions in `chain-prompts.test.ts` (S2) and `chain-command-inspection-reads.test.ts` (S11) looked for the phrase "text above a run block", which the new line no longer holds, so they would have passed whatever the prompt said. Each now looks for `NOTES_ABOVE_LINE` itself, and the S11 case for `RECORDS_ONLY_LINE` and `UNREAD_LINE` in place of their opening words.

**Seen red, by what.**

- Against the source before the change, the new cases run over `apps/desktop/src/` as `c2ea1eb6` holds it: the new case of `inspection-records.test.ts` failed at its first assertion, a broad gate note below which lint's block stands (`:88`). The new assertion of `chain-prompts.test.ts` failed on the old line's wording (`:400`). The chain-command case of a module of two checks failed at its last line, the prompt missing the notes line (`:82`). Log: `red-src.log`.
- Against the definition before the change, `git show HEAD:` of `inspector.md` put back for one run and the new file restored after it, hash compared: the pin case failed at the first reworded sentence. Log: `red-definition.log`. Each new sentence was then removed alone with `agentic mutate`, seven mutants, seven red (`mutate-definition.log`).
- `holdsNotes`, eight mutants, eight red (`mutate-records.log`): the block above read as the file's second-last (phase 2's reading), `some` as `every`, the newest block read as the file's last, every check read as the broad gate, a check with no block counted as holding notes, the heading skipped below an older block, a blank line counted, and the slice taking the block's opener.
- The wiring in `inspectionStage`, three mutants (`mutate-stage.log`): no checks, names not mapped, and every check mapped to the broad gate. The last survived: no case had a second check write a note. The case "names the paragraph where the second check of the module wrote the note above its own block" was added in `04dfc20c`. It passes against the old reading too, since lint's block was the file's last, so its red is that mutant's: the batch gave three red (`mutate-stage2.log`), and the mutant run alone failed that case at its last line (`:97`, `mutate-stage3-alone.log`).

**Keep files.** The frame holds none, and this phase wrote none.

**The run on the real path.** `dist/chain.js` built from `04dfc20c` into the scratch folder (`node build.mjs <scratch>/dist`) ran as a process in a scratch repository with `real-path.mjs` (`/private/tmp/claude-501/s/427289533326/scratchpad/1796341441-the-inspection-texts-have-taken-no-agenticseal-change/phase-3/real-path.mjs`). The repository's own workflow names module `m`, whose checks are the broad gate, then `lint`, both on the base. The broad gate's command leaves the note at its first run alone. Case 1: after a clean round, the broad gate's block with the note above it, then lint's block below it: `owed` printed the inspection, and its prompt holds the notes line naming H1's paragraph. Case 2: a commit of `feature.txt` owes both checks again, and the broad gate's second run leaves no note, so the note stands above the older broad gate block: the prompt holds no notes line. Both prompts name `lint` by its line. Output: `real-path.out` in the same folder. What an inspector does under the paragraph needs a real `claude` login: `frame/questions.md` Q1, in `gaps.md`.

**A sentence outside this phase's fact that HEAD contradicts.** `apps/desktop/src/shared/protocol-chain.ts:96` says `Recorded.gate` is "The commit the last run block of the gate's record names". Since #768 the reader takes the newest block with no `check:` line (`chain-records.test.ts:34`). It is about the gate's commit, not the notes, and #768's change made it stale, so this phase leaves it for the orchestrator to file or fold.

## The runs' results

- **The listing**, `node apps/desktop/scripts/tests-reading.mjs` over the eight paths of `8dc02e82`, named 116 test files (`files.txt`). They ran in one `OWLERY_BACKGROUND=1 sh heavy.sh node scripts/test-in-electron.mjs <files>` from `apps/desktop`, at `8dc02e82`: 114 files passed and 2 were skipped (`role-session.test.ts` and `screenshots.test.ts`, which run only in their own runs), 1953 cases passed and 7 were skipped. Eight built-app files ran in it, `role-bundle-app.test.ts` and `inspection-sheet-view.test.ts` among them. Log: `set.log`.
- **The files the later commit touches, and the changed test files**: `inspection-records`, `chain-prompts`, `chain-command-inspection-reads`, `role-bundle-review` and `role-bundle`, at `04dfc20c`: 5 files and 127 cases passed. Log: `final.log`.
- **The typecheck**, `pnpm run typecheck` in `apps/desktop`, printed no error at `8dc02e82` and at `04dfc20c`. Logs: `typecheck.log`, `typecheck2.log`.
- **No lint or format run**: the repository configures neither. `npx eslint` finds no configuration, and `npx prettier --check` refuses the base's files as it refuses the changed ones.
- **The whole `pnpm run test:app` run was not taken**: the orchestrator's broad gate runs it, as the handoff says, and `gaps.md` names it. The screenshot run is not owed: no changed path stands in the `screenshots` entry of `Check inputs`.

Each log named here stands in `/private/tmp/claude-501/s/427289533326/scratchpad/1796341441-the-inspection-texts-have-taken-no-agenticseal-change/phase-3/`.
