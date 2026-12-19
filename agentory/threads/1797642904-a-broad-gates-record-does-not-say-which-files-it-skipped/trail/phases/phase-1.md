# Phase 1: 1797642904-a-broad-gates-record-does-not-say-which-files-it-skipped

## What this phase found

**The frame holds, and the build built to it.** `frame/plan.md` *Judgments of the run* holds no correction row, so the frame was read as its sections state. Each coordinate of `frame/design.md` *Grounding* that the build stood on was read at `08cf0718a` and held: the reporter's filter on the state `failed`, the gate's read of the reporter's record only after a failed run, the form `scripts/gate-record.mjs` reads a line of the gate's by, the scripts of `apps/desktop/package.json`, and the import of the listing only where it is asked for.

**A gap of the frame: the daemon's inspector reads the line of the skipped files as a note above the run block.** Under the daemon's chain the line stands in the notes file, and the daemon writes it above the run block (A7). The inspector reads each such note by the paragraph of `apps/desktop/role-bundle/agents/inspector.md` that opens **A note above a run block of `trail/gate.md` is read against the diff.** That paragraph says that a note naming "a file the gate passed over" is a `withheld` reason where the diff changes the file or the code its cases exercise. `docs/aicd.md` *The inspection and its check*, in the paragraph that opens **The inspection's prompt names what no round read**, says that a note naming a file whose cases' code the diff changed is a `withheld` reason. The line of the skipped files names files, and "passed over" can be read as "skipped". Read so, every work item whose diff reaches the code of a skipped file would be withheld, and no later gate would answer it, since each gate skips the same files. The frame neither decided nor left this. The phase's first hand-back named it, and the orchestrator's correction row of 2026-12-19 in `frame/plan.md` *Judgments of the run* took it into scope. `4ac6ae051` builds that row. It adds one sentence to `docs/aicd.md` *The inspection and its check*, in the paragraph that opens **The inspection's prompt names what no round read**, and the same sentence in Korean to `docs/aicd.ko.md` *검수와 그 검사*. It adds the same rule to the paragraph of `apps/desktop/role-bundle/agents/inspector.md` that opens **A note above a run block of `trail/gate.md` is read against the diff.** Each sentence says that the line of the test files a run skipped whole, which opens `The run at`, is no note of a file the gate passed over and gives no `withheld` reason, and that the inspector reads it as the run's account of what it did not run. The grounds are the row's: every later gate skips the same files, so a reason given on the line would never end. No case can hold a rule an inspector reads for meaning, so no case was written and none was shown red. The paragraph of `docs/aicd.md` keeps its `check:` line, `apps/desktop/test/chain-prompts.test.ts`, which holds the prompt's naming of the rule and not this sentence. The correction row says that the design's `## Rule changes` gains the operations on these texts. The crafter writes no line of `frame/design.md`, so the build wrote no operation there, and the orchestrator writes them.

**The choice taken from the `left to the build` row on the words of `<why>` and of the package that could not be read** (`frame/plan.md` *Alternatives considered*). Form (c) of H1 ends with one of:
- `the reporter wrote no record of the run`, where the record's file does not stand;
- `the reporter's record of the run is no JSON`;
- `` the reporter's record of the run holds no list `skipped` of paths ``, where the key is absent, as in an older reporter's record, or holds anything other than an array of strings.

Where the package cannot be read, form (a) names each file alone, and the line ends with `` No script that runs a file was read, since <why>. `` The words of `<why>` there are `` `apps/desktop/package.json` could not be read ``, `` `apps/desktop/package.json` is no JSON ``, `` `apps/desktop/package.json` holds no object `` and `` the key `scripts` of `apps/desktop/package.json` holds no object ``. A package with no key `scripts` is read as a package with no script, so each skipped file is named as run by no script of it, as A5's first sentence states. This is how the stand-in package of `apps/desktop/test/gate-reruns.test.ts` reads. The row names no reader, so the round reads these words in the diff.

**The choice taken from the `left to the build` row on the other places that state the gate's line or the reporter's record** (`frame/plan.md` *Alternatives considered*). The method was a search, so its list is a sample. `git grep -l -E "OWLERY_TEST_FAILURES|gate-record\.mjs|test-failures\.mjs|line of each run|one line for each run|line of the gate's"` over the tree outside `agentory/threads` was run before the phase's first commit, over `08cf0718a` with the phase's edits in the working tree. Its hits that state the record or the line are the header comments of `apps/desktop/test/test-failures.test.ts` and `apps/desktop/test/test-failures-record.test.ts`, and the build added the skipped files to both. Its other hits, `apps/desktop/scripts/case-times.mjs`, `apps/desktop/scripts/test-in-electron.mjs`, `apps/desktop/src/daemon/chain/prompts.ts`, `apps/desktop/src/daemon/heavy-runs.ts`, `apps/desktop/test/chain-standing.test.ts`, `apps/desktop/test/pr-check-gate.test.ts`, `apps/desktop/test/gate-load-lines.ts`, `apps/desktop/vitest.config.mts`, `scripts/gate-load.mjs` and `scripts/suite-reads.mjs`, name the reporter or the gate's record for another fact, and hold. The two texts of the gap above were found by reading `docs/aicd.md` and `apps/desktop/role-bundle/agents/inspector.md`, which the search did not reach.

**Decisions made while writing the code.**
- The run's line and the line of the skipped files go to their place in one write, so they stand on two adjacent lines with no blank line between them. That is the build's reading of H1's "right below". One write also means a notes file or a record that cannot take them fails the gate once with 1, as A8 asks. `scripts/gate-record.mjs#written` then says `The lines stand in …` or `the lines are printed only`, and the gate says `The lines could not be written: …`. A run of no test file keeps its one line and the singular words. Judged against `frame/design.md` *Data & interfaces* H1 and row A8.
- The gate reads the second run's record after a second run that passed too. Before this work it read none after a pass. So the second run's line of skipped files is read from that run's own record, as A3 asks.
- `scripts/gate-skipped.mjs#skippedLine` sorts the files itself, and does not count on the reporter's order. H1 gives the line the order of the paths.
- `scripts/suite-reads.mjs` `PATH_READERS` now names `apps/desktop/test/chain-gate.test.ts` among the readers of `scripts/gate.mjs`. The A7 case reaches the gate by its path through `apps/desktop/test/own-repository.ts#ownPath`, which throws for a reader the map does not name (`docs/testing.md` *The runs of a work item*).
- The case of the reporter's run over a real vitest, in `apps/desktop/test/test-failures.test.ts`, gained a file whose one group `describe.skipIf(true)` skips, and a file that skips one of its two groups. It reads that the record's `skipped` names the first alone. This is `frame/design.md` *Grounding*'s probe of vitest 4.1.12 held as a case of the repository's own launcher.

**Rows of `frame/design.md` *User scenarios & acceptance* that a case does not hold, or that rest on a reading.**
- The second sentence of A4, that a failed run whose record has no `skipped` list is read for its failures as before, is held by the existing cases of `apps/desktop/test/gate-reruns.test.ts`. Their records, made by `failedOn`, hold no `skipped` list, and they still run the failed files a second time.
- A10 is `read`: the record's file stands in the folder `scripts/gate-course.mjs#course` makes with `mkdtempSync` for each gate, and this work adds no file outside it.
- A11's case, `apps/desktop/test/repository-gate.test.ts`, passed in the runs below. `scripts/gate-skipped.mjs` imports `node:fs` alone (`read`).
- A1's run on the real path and A12's row are the orchestrator's, and `gaps.md` holds them.

**Seen red.** The new and changed cases of the reporter's record were seen red against `08cf0718a`. They are the cases of `apps/desktop/test/test-failures-record.test.ts` that open "names each test file whose module failed", "names the files skipped whole" and "prints why no record was kept", and the case of `apps/desktop/test/test-failures.test.ts` that opens "writes each test file that failed". Each failed at its `toEqual` of the record, which had no `skipped`.

```
agentic red --from 08cf0718a --timeout 600 --tests "env OWLERY_BACKGROUND=1 pnpm -C apps/desktop exec node scripts/test-in-electron.mjs test/test-failures-record.test.ts test/test-failures.test.ts" apps/desktop/scripts/test-failures.mjs
agentic red: red (exit 1 with the paths as 08cf0718a holds them, exit 0 at HEAD 41a865344; 0 of 1 paths did not stand at 08cf0718a, and 0 files of HEAD's were taken out; 5.9s)
```

The new and changed cases of the gate's line were seen red against `08cf0718a`, 17 cases across four files. Of `apps/desktop/test/gate-course.test.ts` they are the first gate's case, the case of a line that cannot be written (A8), and the cases of A1 with A5, A2, A4 and A5. Of `apps/desktop/test/gate-reruns.test.ts` they are the case of A3 and the three other changed cases. Of `apps/desktop/test/repository-gate.test.ts` they are the six cases of a run of test files. Of `apps/desktop/test/chain-gate.test.ts` it is the case of A7. Each failing line read was the assertion of the record, the notes or the printed lines, where the line of the skipped files was missing. None failed at an import: the cases start `scripts/gate.mjs` as a process, and at `08cf0718a` its course imports no `scripts/gate-skipped.mjs`.

```
agentic red --from 08cf0718a --timeout 600 --tests "env OWLERY_BACKGROUND=1 pnpm -C apps/desktop exec node scripts/test-in-electron.mjs test/gate-course.test.ts test/gate-reruns.test.ts test/repository-gate.test.ts test/chain-gate.test.ts" scripts/gate-course.mjs scripts/gate-record.mjs scripts/gate-skipped.mjs
agentic red: red (exit 1 with the paths as 08cf0718a holds them, exit 0 at HEAD 41a865344; 1 of 3 paths did not stand at 08cf0718a, and 1 files of HEAD's were taken out; 218.6s): a file HEAD holds under the paths did not stand at 08cf0718a, so a case that loads one fails at its import whatever the change did; read the failing line above
```

The case of A6 and the assertion of A9 pass against `08cf0718a`, as a case that asserts a line is not read or not written does. They were shown red by the mutations below that remove the one guard each names.

**Mutation claims.** The run over `scripts/gate-skipped.mjs`, which the phase adds, broke ten of its units. The breaks were: the rule that a file is named after the launcher, the cut at `&&`, the assignments, the sort, the check that `skipped` holds strings alone, the reading of an absent `scripts` as no script, form (b), the form of a file no script runs, the words `no variable`, and the ` and ` between two assignments. Each turned red a case of `apps/desktop/test/gate-course.test.ts` "the line of the test files a run skipped whole", or for the absent `scripts` the A3 case of `apps/desktop/test/gate-reruns.test.ts` that opens "runs the files that failed once more". `<scratch>` is this phase's scratch directory outside the repository.

```
agentic mutate scripts/gate-skipped.mjs --replace 'files: launcher === -1 ? [] : words.slice(launcher + 1)' 'files: words' --replace '.split("&&")' '.split("&&&")' --replace 'assignments: words.slice(0, first === -1 ? words.length : first)' 'assignments: []' --replace '[...skipped.files].sort()' '[...skipped.files]' --replace '!Array.isArray(skipped) || !skipped.every((file) => typeof file === "string")' '!Array.isArray(skipped)' --replace 'parsed.scripts ?? {}' 'parsed.scripts' --replace 'if (skipped.files.length === 0) return' 'if (skipped.files.length === -1) return' --replace 'return found.length === 0 ?' 'return false ?' --replace '"no variable"' '"none"' --replace '.join(" and ")' '.join(", ")' --tests "env OWLERY_BACKGROUND=1 pnpm -C apps/desktop exec node scripts/test-in-electron.mjs test/gate-course.test.ts test/gate-reruns.test.ts --bail=1" --timeout 600 --out <scratch>/mutants-gate-skipped
agentic mutate: 10 mutants, 10 red, 0 SURVIVED, 0 with no verdict (423.7s)
```

The case holds the cut at `&&` from `84e7ff563`, which gave the second command of the case's script a variable its first does not set. Before that commit both commands set the same variable, so a break of the cut would have named the same assignments. The mutation run above ran at `84e7ff563`.

The run over `scripts/gate-course.mjs` broke the seams where the course calls `scripts/gate-skipped.mjs`. Mutant 1 passed a record to the line of a run of no test file, and the A9 case of `apps/desktop/test/gate-course.test.ts` that opens "runs the typecheck alone" failed at its `not.toContain("The run at ")`. Mutant 2 took the record out of the line of a first run that passed, and the first gate's case that opens "runs the typecheck and every test file" failed. Mutant 3 took it out of the line of a first run that failed, and mutant 4 gave the second run's line the first run's record. Each turned red the A3 case of `apps/desktop/test/gate-reruns.test.ts`, at its read of the notes.

```
agentic mutate scripts/gate-course.mjs --replace 'loadOf(before, loadNow()) : "" }) ? 0 : 1;' 'loadOf(before, loadNow()) : "" }, join(folder, "first.json")) ? 0 : 1;' --replace 'load: loadOf(before, after) }, first) ? 0 : 1;' 'load: loadOf(before, after) }) ? 0 : 1;' --replace 'load: loadOf(before, after) }, first)) return 1;' 'load: loadOf(before, after) })) return 1;' --replace 'load: loadOf(again, ended) }, second)) return 1;' 'load: loadOf(again, ended) }, first)) return 1;' --tests "env OWLERY_BACKGROUND=1 pnpm -C apps/desktop exec node scripts/test-in-electron.mjs test/gate-course.test.ts test/gate-reruns.test.ts --bail=1" --timeout 600 --out <scratch>/mutants-gate-course
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (51.5s)
```

The run over `scripts/gate-record.mjs` broke two units. Mutant 1 had `linesIn` read a line that opens `The run at` as a line of the gate's with no failed file. The A6 case of `apps/desktop/test/gate-course.test.ts` that opens "reads its last run from the run's line" then ran no file again, and failed at its `toMatchObject`. Mutant 2 put the singular back for two lines, and the first gate's case failed at its read of what the gate printed.

```
agentic mutate scripts/gate-record.mjs --replace 'const found = LINE.exec(line);' 'const found = LINE.exec(line) ?? /^The run at ([0-9a-f]{12})()/u.exec(line);' --replace '"The lines stand" : "The line stands"' '"The line stands" : "The line stands"' --tests "env OWLERY_BACKGROUND=1 pnpm -C apps/desktop exec node scripts/test-in-electron.mjs test/gate-course.test.ts test/gate-reruns.test.ts --bail=1" --timeout 600 --out <scratch>/mutants-gate-record
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (21.5s)
```

**The phase's runs, at `84e7ff563`, in `apps/desktop` unless named.** The set is each test file the phase changed, with each file `node apps/desktop/scripts/tests-reading.mjs` printed for the code paths the phase changed other than `scripts/suite-reads.mjs`, and the two cases of the reach guard. For `scripts/suite-reads.mjs` the listing prints nearly every test file of the suite, since every case reaches it through `apps/desktop/test/own-repository.ts`. This phase is the plan's last, so those files are the broad run's, as `skills/verify/SKILL.md` *Scope: cheap and often, broad and once* gives the readers of a changed path to it.

```
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/case-candidates-new.test.ts test/case-candidates.test.ts test/citations.test.ts test/file-sizes.test.ts test/gate-course.test.ts test/gate-reruns.test.ts test/repository-gate.test.ts test/test-failures-record.test.ts test/test-failures.test.ts test/tests-reading.test.ts test/chain-gate.test.ts test/reach-guard.test.ts test/reach-guard-judgment.test.ts
Test Files  13 passed (13); Tests  156 passed (156); exit 0
```

The files of the layers `process` and `daemon` where the phase added or changed a case, slowed once:

```
OWLERY_BACKGROUND=1 OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/gate-course.test.ts test/gate-reruns.test.ts test/repository-gate.test.ts test/test-failures.test.ts test/chain-gate.test.ts
Test Files  5 passed (5); Tests  81 passed (81); exit 0
```

```
pnpm run typecheck
exit 0
```

From the repository's top:

```
node scripts/documents-check.mjs
The documents' leg passed: 8 documents, each with its Korean twin.
```

**The runs of the rule change, at `4ac6ae051`, in `apps/desktop`.** The set is each file `node apps/desktop/scripts/tests-reading.mjs` printed for `apps/desktop/role-bundle/agents/inspector.md`, `docs/aicd.md` and `docs/aicd.ko.md` that reads their sentences: the role bundle's own checks of its texts, the case of `docs/aicd.md`'s workflow text, the case of the citations, and the case of the copy of the bundle's source. The paragraph's `check:` line, `apps/desktop/test/chain-prompts.test.ts`, ran alone after them. The listing printed 65 files for those paths. The others, the built-app files and the chain's and the daemon's files among them, read the bundle whole or start a role on it, and are the broad run's, as for `scripts/suite-reads.mjs` above.

```
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/role-bundle-frame.test.ts test/role-bundle-review.test.ts test/role-bundle-shared-skills.test.ts test/role-bundle-taken.test.ts test/role-bundle-texts.test.ts test/role-bundle.test.ts test/records-place-workflow-text.test.ts test/citations.test.ts test/copy-source.test.ts
Test Files  9 passed (9); Tests  122 passed (122); exit 0
```

```
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/chain-prompts.test.ts
Test Files  1 passed (1); Tests  40 passed (40); exit 0
```

From the repository's top, `node scripts/documents-check.mjs` printed "The documents' leg passed: 8 documents, each with its Korean twin." at `4ac6ae051`.

The repository declares no `Fast checks` key in `agentory/config.json`, so no such run was made.
