# Phase 2: 1796973598-the-role-bundle-has-weighed-none-of-agenticseal-0-52-1-to-0-58-0

## What this phase found

### Choices taken from rows left to the build

These are for the proofer, from the three `left to the build` rows of `frame/plan.md` *Alternatives considered*.

- **Where each new sentence stands.**
  - `agents/inspector.md`: step 3 is rewritten in place under the lead of H2. The list of H1 opens the step. The sentences on the route's grounds, on a declared party with no record, on a records-only fix, on a confirmed close and on a commit no round read keep their places in the step. The sentence that opens `skills/code-review/when-a-case-acts.md` closes the step. The reading after a `withheld` verdict is a paragraph and a list after the first paragraph of the rule *The inspection covers the audited commit, and a later run audits what came after*. Step 1 opens with one sentence that sends such a run to that rule.
  - `templates/records/sdd-inspection.md`: H3's table takes the place of `### The parties`.
  - `docs/forms/the-inspection.md`: the paragraph's lead names the outgoing records, and its body names H3's heading and head. The last paragraph, *How it errs*, names the reader's test in place of the parties' stories.
  - `skills/agent-contract/SKILL.md`: the sentence of the correction row is rule 15's second sentence, after the hand-back clause.
- **Words that are not AgenticSeal's.** Each stays inside what its *Scope* item states.
  - H1 reads "a program" where AgenticSeal reads "a script". Owlery's readers of fact 8 are the daemon's modules and `pr-check/`.
  - `changelog.md` is "carried by the pull request's body", and AgenticSeal's "becomes the release note" is left out. Fact 8 names `github.ts#bodyRecords` as its reader, and no reader of the release notes.
  - The new document addresses no reader as "you", and the inspector's clause is the first of the two judged clauses of a small change in `agents/inspector.md` *Order of work*, as *Scope* item 9 states. The pass at full speed is on "the agent's own machine".
  - The inspector's definition names no command, since `apps/desktop/test/role-bundle-review.test.ts` refuses a command in it. The commits since a `withheld` block's target are "as git's log of the branch lists them".
- **How a text cites another.** Each new citation names the inspector's step by its lead, and a rule of the definition by its lead in italics.
- **Where the cases stand.** S7, S8 and S9's inspector part are cases of `apps/desktop/test/role-bundle-review.test.ts`, at 459 lines. The pin of rule 15 is a case of `apps/desktop/test/role-bundle-shared-skills.test.ts`, beside the case on rule 15's dashes.

```
node scripts/file-sizes-notice.mjs --grew e8febe5b
No file under apps/desktop/src or apps/desktop/test grew past the guide of 800 lines since the merge base with e8febe5b.
```

### Gaps of the frame filled, and departures

- **The new document's entry in `taken.json` is written in this phase, not in phase 4.** `apps/desktop/test/role-bundle-taken.test.ts` fails where a file under the bundle's four folders has no entry. The entry is H5's, spelt as H5 gives it, with `release` `0.58.0`. Its one change of the range, `bcb567640`, is weighed in `frame/design.md` *The changes weighed*. Phase 4 moves the other entries. Readers: phase 4's builder and the proofer.
- **The proofer's sentence on the inspector is corrected in this phase.** It said that the inspector's step 3 withholds on any frame sentence that HEAD contradicts. This phase's step 3 no longer does. Contract rule 19 has the commit that changes a fact correct each sentence stating it, and `frame/design.md` *Grounding* fact 11 has it re-point the citation. The two sentences that ended "whatever the frame's other readers would do with it" became one: the inspector reads such a sentence only in a record its step 3 lists, under the same reader's test. The rest of *Scope* item 11 is phase 3's: the nit, the dropped list item of a field a check reads, and the sentence that the inspector reads only H1's records. The pin in `role-bundle-review.test.ts` is rewritten with it. Readers: phase 3's builder, the proofer, and the orchestrator, which decides whether a correction row is owed.
- **The records-only fix reads only the outgoing records.** Step 3's paragraph on such a fix read "each sentence the fix added or rewrote there that a later step acts on" against the audited commit. *Scope* item 8 has step 3 compare no record outside H1 with HEAD, so the paragraph now reads the outgoing records alone, as `b5974702e` did. A record that does not say what the finding asked is still a `withheld` reason. Reader: the proofer.
- **`routing.md` *Why this way* is left out of the list of claims compared with nothing.** AgenticSeal lists it there. *Scope* item 8 keeps the route's grounds read against the diff, so the list leaves it out, and that paragraph lost only the words "like every other" and "a disagreement". Reader: the proofer.
- **A run after a `withheld` verdict reads in place of steps 1 to 3, and opens no other record.** *Scope* item 8 names what the run reads. The plan's Delivers cell reads the run "by that verdict's reason and what changed since", and `b5974702e` reads in place of the audit, so the build took that. The run stands on the earlier section for the rest and names it in a row, as the rule on a lapsed inspection already has a run do. An earlier section whose tables hold no row stands on no audit. The run also reads the findings and commits its prompt names, and the notes the rule on notes has it read, since the daemon's prompt names those for every run. Reader: the proofer.
- **What the daemon hands that run.** `apps/desktop/src/daemon/stage-records.ts#inspectionStage` hands the diff since a cleared, lapsed inspection, and otherwise the diff since the base, so a run after a `withheld` verdict gets the whole branch's diff. The definition has the inspector list the commits since the block's target itself. No code changes in this phase. Reader: the orchestrator, for whether an issue of the daemon's should hand that diff.
- **The new document says the proofer opens it.** The proofer's definition says so only from phase 3, by *Scope* item 10. Reader: phase 3's builder.
- **The inspector's description** read "audits every party's account against the tree". It now names the claims against the tree and the outgoing records against the tree and the issue. Grounds: contract rule 19. Reader: the proofer.

### Seen red

The seven cases this phase added or rewrote were seen red against the bundle's texts as `e8febe5b` holds them. The test files stood at `1915f140`. The texts were reached as contract rule 22's first way states, with a scratch index: `restore --source=e8febe5b -- apps/desktop/role-bundle` before the run, and `restore --source=HEAD` after it. `git status --porcelain` printed nothing before and after. The run printed `Tests  7 failed | 27 passed (34)`.

```
pnpm run test test/role-bundle-review.test.ts test/role-bundle-shared-skills.test.ts
 ELIFECYCLE  Test failed. See above for more details.
```

Two cases also assert that a text is not named. Each was seen red with that guard alone broken, at `1915f140`, by one sentence added with `Edit` and taken back with `Edit`. `git diff --quiet` exited 0 after each. For S7's case, "Read the frame against itself too." was added to `agents/proofer.md`. The run failed on `agents/proofer.md says Read the frame against itself too`.

```
pnpm run test test/role-bundle-review.test.ts --testNamePattern="every other sentence of the records as a claim"
 ELIFECYCLE  Test failed. See above for more details.
```

For S9's case, `OWLERY_` was added to `skills/code-review/when-a-case-acts.md`. The run failed on `OWLERY_: expected '# code-review, a case that drives a w…' not to contain 'OWLERY_'`.

```
pnpm run test test/role-bundle-review.test.ts --testNamePattern="in a document of its own"
 ELIFECYCLE  Test failed. See above for more details.
```

The phase adds no unit of code, so no break by hand is owed.

### The suites at `1915f140`

Each command ran in `apps/desktop`. The test files are the 58 files outside the layer `app` that `node apps/desktop/scripts/tests-reading.mjs` printed for the paths `git diff --name-only e8febe5b HEAD` named. That listing also named five files of the layer `app`, and `test:app` ran them.

```
pnpm run test $(cat <scratch>/unit-files.txt)
  logic, process, daemon, pty: 67.5 s across, 447.6 s of files 8 at once, a bound of 56.0 s and 11.5 s above it; the last to start test/daemon-role-sessions-panes.test.ts at 52.7 s, the longest test/chain-gate.test.ts, 55.4 s
```

```
OWLERY_BACKGROUND=1 pnpm run test:app
  app: 102.0 s across, 511.5 s of files 6 at once, a bound of 85.3 s and 16.7 s above it; the last to start test/screenshots.test.ts at 82.8 s, the longest test/slowed-page.test.ts, 40.3 s
```

```
pnpm run typecheck
> tsc --noEmit
```

The first command exited 0 with `Test Files  58 passed (58)`, and the second exited 0 with `Test Files  39 passed | 5 skipped (44)`. `test/screenshots.test.ts` was among the skipped files, and `test/role-bundle-app.test.ts` passed. The `screenshots` entry of `Check inputs` selects no path this phase changed. The typecheck exited 0.

### Census of the old lead and heading

The search below joins each file's lines, since a citation can wrap across lines. At `1915f140` it printed `apps/desktop/test/chain-roles.ts` and `apps/desktop/test/role-bundle-review.test.ts`:

```
for f in $(git ls-files | grep -v '^agentory/threads' | grep -E '\.(md|ts|mjs|json|py)$'); do perl -0777 -ne 'my $t=$_; $t=~s/\s+/ /g; print "$ARGV\n" if $t=~/The parties against each other|### The parties\b|Read the frame against itself/' "$f"; done
```

`chain-roles.ts` holds an inspection in the older form as a fixture, which stays by S15. `role-bundle-review.test.ts` names the three in its assertions that they are gone. The same search over the files of `e8febe5b` printed those two and `agents/inspector.md`, `agents/proofer.md`, `docs/forms/the-inspection.md` and `templates/records/sdd-inspection.md`, all under `apps/desktop/role-bundle/`. So the search finds the lead where the lead stands.

### For the next phases

- H2's lead stands in `agents/inspector.md` step 3, and `skills/code-review/when-a-case-acts.md` stands. The citation case of `role-bundle-texts.test.ts` passes at `1915f140`.
- `agents/proofer.md`'s rule opening **A round reads the records a later step acts on** already cites H2's lead, as the second item above says.
- `taken.json` holds the new document's entry at `0.58.0`, and every other entry at `0.52.0`.
