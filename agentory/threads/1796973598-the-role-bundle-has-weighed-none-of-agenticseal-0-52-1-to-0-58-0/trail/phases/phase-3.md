# Phase 3: 1796973598-the-role-bundle-has-weighed-none-of-agenticseal-0-52-1-to-0-58-0

## What this phase found

### Choices taken from rows left to the build

These are for the proofer, from the three `left to the build` rows of `frame/plan.md` *Alternatives considered*.

- **Where each new sentence stands.**
  - `agents/proofer.md`: steps 3 to 5 of *Order of work* are rewritten in place. Step 3 reads the issue and `routing.md`. Step 4 reviews the target and opens `skills/code-review/when-a-case-acts.md`. Step 5 reads the records, with the text the old step 3 held. The old steps 5 and 6 are now 6 and 7. In the rule opening **A round reads the records a later step acts on**, the sentence on a field a check reads opens the paragraph after the list, and the nit closes the sentence on a contradicted record. The rule opening **A verifying round answers the closed findings** takes two sentences: the round before is read first, and the seams and the nits of the fix diff.
  - `skills/code-review/SKILL.md`: *Two stages, in order* opens with one paragraph, and its two stages are rewritten in place. The seams' paragraph follows the probe paragraph of *Probes and regression tests*. The nit is a bullet of *The record*, after the bullet on `## Confirmations`.
  - `templates/records/sdd-round.md`: `## Nits` stands between the `What matched:` line and `## Not judged`.
  - `docs/forms/the-round-record.md`: `## Nits` is named in the first paragraph's list of sections and in the paragraph opening **A finding's `verdict:` decides it, and severity is for people.**
- **Words that are not AgenticSeal's.** Each stays inside what its *Scope* item states.
  - Where the work item's directory holds no `issue.md`, stage 1 reads what was asked from `routing.md` and the frame, as *Scope* item 10 states. AgenticSeal writes a row of `## Not judged` there instead.
  - The seams' paragraph has the round read which case would fail where each seam broke, and break none by a run. Grounds: *Scope* item 10 and `frame/design.md` *Grounding* fact 6.
  - A nit holds no round open "and no party owes it a correction". AgenticSeal has the orchestrator correct it. Grounds: the `chosen` row on nits of `frame/plan.md` *Alternatives considered*.
  - Stage 1 keeps "the `docs/` policies", the words the bundle used before. AgenticSeal's parts on a migration's original, on `Pact` and on the `One subject:` line are left out, since the bundle holds none of them.
  - `b10296913`'s clause that the SDD set's word is grounds only where the issue asks for the behaviour or leaves it open is not taken. *Scope* item 10 does not state it, and the definition's sentence on deliberate behaviour does not contradict the new order.
- **How a text cites another.** Citations of another file name the section by its lead or its heading. Inside `agents/proofer.md`, step 4 and the rule on the records name step 5 of *Order of work* by its number, as the definition's own text already named its steps. A later change that renumbers the steps changes both sentences in the same file.
- **Where the cases stand.** S10, the text half of S11, and S12 are three new cases at the end of `apps/desktop/test/role-bundle-review.test.ts`, at 533 lines. S11's reader half is a case of `apps/desktop/test/round-record.test.ts`, beside the case on a verifying round's record, whose record it reads.

```
node scripts/file-sizes-notice.mjs --grew be30def3
No file under apps/desktop/src or apps/desktop/test grew past the guide of 800 lines since the merge base with be30def3.
```

### Gaps of the frame filled, and departures

- **The other statements of the dropped list item.** *Scope* item 11 drops the proofer's list item of a field a check reads. Three other sentences stated the same fact: the review skill's *What a round does not review*, the `kind:` bullet's "a sentence or a field of a record", and the form's sentence that "a line of any record that a check reads and would refuse" is `should`. Each is rewritten to say the check refuses such a field and a round does not read a record for it. Grounds: contract rule 19. Reader: the proofer.
- **A drifted copy in the form.** The form said every sentence that restates another record's fact and has drifted is a finding. *Scope* items 10 and 11 make a difference in the records alone a nit, unless its reader would act wrongly. The sentence now says so. Reader: the proofer.
- **A verifying round reads the round before first.** *Scope* item 10 orders a round's reads and says nothing of a verifying round, whose job is the answers to the closed findings. The build took `b10296913`'s order: the record of the round before is read at step 3. The skill's *Earlier rounds* says the same. Reader: the proofer.
- **The sentences that stated the old order.** `must` was "a compliance violation", and the stage named compliance is gone. It is now "a policy clause or a promise the change breaks", `b10296913`'s words. A reference root is opened at stage 2, a work item with no frame is read at stage 2, and the axes' paragraph names the reference each stage holds. Grounds: contract rule 19. Reader: the proofer.
- **A claim that holds takes no line.** The proofer's rule opening **The implementer's account is a claim.** had the record say each claim and what was found. It now says so where the two differ, as `789eeec8f` did, under *Scope* item 10's "a claim found to hold takes no line". Reader: the proofer.
- **What phases 1 and 2 handed this phase.** The title pin of the case on who acts in `role-bundle-review.test.ts` is rewritten to the new title. `agents/proofer.md` step 4 now names `skills/code-review/when-a-case-acts.md`, which that document already said. A further pin of the rewritten records sentence stood in the case of #700's *Scope* item 2 and is rewritten too.

### H4: the pull request check's reader and `## Nits`

`frame/design.md` *Grounding* left open whether `pr-check/skills/code-review/scripts/chain_check.py` passes a round record holding `## Nits`. Read: `round_read` reads the `iadd` blocks and the one `## Findings` section, which `section_end` ends at the next heading of its level, and `table_rows` reads no round record. Executed: the new case of `round-record.test.ts` hands a record with `## Nits` and the same record without it to `round_read`. The run returned no error for either, and the same result for both. It passes at `dd48157e`.

### Seen red

The eight cases this phase added or rewrote in `role-bundle-review.test.ts` were seen red against the bundle's texts as `be30def3` holds them. The test file stood at `dd48157e`. The texts were reached as contract rule 22's first way states, with a scratch index: `restore --source=be30def3 -- apps/desktop/role-bundle` before the run, and `restore --source=HEAD` after it. `git status --porcelain` printed nothing before and after. The run printed `Tests  8 failed | 18 passed (26)`.

```
pnpm run test test/role-bundle-review.test.ts
 ELIFECYCLE  Test failed. See above for more details.
```

Five assertions say a text is not named. Each was seen red with that guard alone broken at `dd48157e`, by one line added with `Edit` and taken back with `Edit`. `git diff --quiet` exited 0 after the last.

- "- in every record, a field a check reads." added to `agents/proofer.md`'s list. The case failed on `expected '--- name: proofer description: | Revi…' not to contain 'a field a check reads.'`.
- "A field a check reads stays in a round's read in every record." added to the review skill. The same case failed on `not to contain 'stays in a round\'s read in every rec…'`.

```
pnpm run test test/role-bundle-review.test.ts --testNamePattern="and no field a check reads"
 ELIFECYCLE  Test failed. See above for more details.
```

- "Read for compliance first." added under the review skill's title. S10's case failed on `compliance first: expected '--- name: code-review description: | …' not to contain 'compliance first'`.
- "Read for compliance first." added to the proofer's description. S10's case failed on `expected '--- name: proofer description: | Revi…' not to contain 'compliance first'`.

```
pnpm run test test/role-bundle-review.test.ts --testNamePattern="answer stage 1's three questions"
 ELIFECYCLE  Test failed. See above for more details.
```

- The old `What matched:` placeholder added to the template. S12's case failed on `templates/records/sdd-round.md says a claim of the frame or the build, at`.

```
pnpm run test test/role-bundle-review.test.ts --testNamePattern="only for a yes to a question of stage 1"
 ELIFECYCLE  Test failed. See above for more details.
```

The case of `round-record.test.ts` asserts that a section is not read. Neither reader holds a guard of that section alone: each reads only `iadd` blocks and the `## Findings` section, so the section's table reaches neither. So the case was seen red against the defect it is written for, a reader that takes the section for one it reads, once in each reader. Each break was made with `Edit` and taken back with `Edit`, and `git diff --quiet` exited 0 after. In `apps/desktop/src/daemon/round-record.ts#findingSpans` the heading test took `## Nits` beside `## Findings`. The case failed at its line 223, the daemon reader's comparison, with the refusal "a second `## Findings` section; a round record holds one". In `chain_check.py#sections_of` the same test took `## Nits`. The case failed at its line 226, the check reader's comparison, with the same refusal.

```
pnpm run test test/round-record.test.ts --testNamePattern="holds a .## Nits. section"
 ELIFECYCLE  Test failed. See above for more details.
```

The phase adds no unit of code, so no break by hand of a new unit is owed.

### The suites at `dd48157e`

Each command ran in `apps/desktop`. The test files are the 59 files outside the layer `app` that `node apps/desktop/scripts/tests-reading.mjs` printed for the paths `git diff --name-only be30def3 HEAD` named. That listing also named five files of the layer `app`, and `test:app` ran them.

```
pnpm run test $(cat <scratch>/unit-files.txt)
  logic, process, daemon, pty: 63.4 s across, 415.7 s of files 8 at once, a bound of 52.0 s and 11.4 s above it; the last to start test/daemon-role-sessions-panes.test.ts at 48.7 s, the longest test/chain-command-stages.test.ts, 52.7 s
```

```
OWLERY_BACKGROUND=1 pnpm run test:app
  app: 112.4 s across, 527.7 s of files 6 at once, a bound of 87.9 s and 24.5 s above it; the last to start test/screenshots.test.ts at 83.9 s, the longest test/built-app-navigation.test.ts, 38.9 s
```

```
pnpm run typecheck
> tsc --noEmit
```

The first command exited 0 with `Test Files  59 passed (59)`, and the second exited 0 with `Test Files  39 passed | 5 skipped (44)`. `test/screenshots.test.ts` was among the skipped files. The `screenshots` entry of `Check inputs` selects no path this phase changed. The four other files of the layer `app` the listing named passed. The typecheck exited 0.

### Census of the old leads and sentences

The search below joins each file's lines, since a citation can wrap across lines. At `dd48157e` it printed `apps/desktop/test/role-bundle-review.test.ts` alone, whose assertions name the old sentences as gone:

```
for f in $(git ls-files | grep -v '^agentory/threads' | grep -E '\.(md|ts|mjs|json|py)$'); do perl -0777 -ne 'my $t=$_; $t=~s/\s+/ /g; print "$ARGV\n" if $t=~/held word for word|compliance first|\*\*Compliance\*\*|in every record, a field a check reads|a claim of the frame or the build, at|a line of any record that a check reads and would refuse|round-\*\.md` before starting/' "$f"; done
```

The same search over the files of `be30def3` printed that file and `agents/proofer.md`, `docs/forms/the-round-record.md`, `skills/code-review/SKILL.md` and `templates/records/sdd-round.md`, all under `apps/desktop/role-bundle/`. So the search finds the old sentences where they stand.

### For the next phase

- No entry of `apps/desktop/role-bundle/taken.json` changed in this phase. The new document's entry stands at `0.58.0`, and every other entry at `0.52.0`.
