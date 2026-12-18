# Phase 1: 1797602923-korean-input-failed-and-nothing-kept-its-message

## What this phase found

In this record `<scratch>` is the phase's scratch directory outside the repository, `<shared git folder>` is what `git rev-parse --git-common-dir` printed in the worktree, and every command ran in `apps/desktop` unless it says otherwise.

**The frame holds, with one statement the history contradicts.** `frame/design.md` *Grounding* G10 says #1518 (`76940a4fa`) moved the version "in that file alone". `git show 76940a4fa` shows that it also moved `.github/workflows/owlery-inspection.yml`, the step that clones the check: its name and its two `--branch` lines went from 0.10.2 to 0.10.3. `git show --stat` of `5ffeda861` (#1492), `b4f105bb0` (#1421), `ee5aeacb0` (#1398) and `439300dd4` (#1331) shows each of those version moves changed that file too. The step's own comment says it clones "the release's tag, or the release's branch until the tag exists". The frame names `apps/desktop/package.json` alone, so this is a gap of the frame. The build filled it as those moves did: the step's name and its two clone lines now name 0.10.4. Its reader is the pull request's check `owlery-inspection`, which clones the check at that ref, and the round reads the choice. `git clone --depth 1 --branch v0.10.4` of the repository exited 128, since no such tag stands. `git clone --depth 1 --branch release/v0.10.4` exited 0, and its tree held `agentory`, `apps` and `docs` at `180d4abe6`. Judged against `frame/plan.md` *Operational impact* and the tree's convention.

**Choices from the `left to the build` rows of `frame/plan.md` *Alternatives considered*.**
- The variable is `OWLERY_KEPT_RUN` (`KEPT_RUN` of `apps/desktop/scripts/kept-failures.mjs`). Its value is JSON: the folder the launcher started in, its start in milliseconds, its process id and its words. The launcher sets it unless its own environment holds the mark of a held turn. The reporter takes it out of its environment beside `OWLERY_TEST_FAILURES`.
- The reporter sorts the failed modules once. It writes the gate's record from that list with names alone, as before, and hands `keep` the same files with each error's message. Each of the two has its own `try`, so a failure while one is made leaves the other.
- The kept module reads the shared git folder with `git -C <folder> rev-parse --git-common-dir`, resolved against that folder. It reads HEAD with `git rev-parse --verify --quiet HEAD`, at the run's end. H1 does not say when HEAD is read. Read at the end, a run that passed starts no git process at all, since only a run with something to keep reaches `keep`.
- The line S1 prints reads `The run's failures are kept in <path>`, and the line S6 prints reads `The run's failures were not kept: <why>`.
- The words S10 adds are `apps/desktop/test/korean-pane.ts#conditionsSaid`'s, for example `; the page had not loaded anew since the app's start, and the pane's textarea never lost the keyboard inside the window during the line`.
- korean-input reaches `BuiltApp`'s reading through `BuiltApp#loadedAnew`, now public. It answers true, false, or null where the page cannot be read. A private `loadedAnewSays` keeps the words the failed `evaluate` and `until` added before. `apps/desktop/test/built-app.ts` grew from 801 to 805 lines. That is past the guide of 800 and under the limit of 1000, and the proofer judges it from `node scripts/file-sizes-notice.mjs --grew <base>`.

**Decisions settled while writing the code.**
- S2 and S6 read together: the line saying no record was kept is printed only where the run failed. A run that passed prints nothing, even outside a git repository. Judged against `frame/design.md` S2 and S6.
- A record is written with the flag `wx`, so a record of the same name is never written over, and the run says why it kept none (S5, S6). A record's age is its file's modification time. Only names of the form `<digits>-<digits>.json` are removed. An entry that cannot be read or removed, such as a folder of that name, stays (S7, H1).
- Errors outside a case include each suite's errors as well as the module's. Vitest 4.1.12 puts the error of a group's `beforeAll` on the group's suite, and does not list the group's case among the failed ones. The launcher's run of `hook.test.mjs` in `apps/desktop/test/test-failures.test.ts` shows it: that file's entry holds the hook's message under `errors` and an empty `cases`. Judged against S3.
- `Typing#endedFromOutside` reads its count as `window.__koreanInput?.blurred ?? null`. Before this phase, a page loaded anew threw there. Now it answers false, and the message from `Typing#conditions` says the page loaded anew. Judged against *Scope* item 2 and S10.
- A case was added to `apps/desktop/test/korean-input.test.ts`. It types the first line where a line of as many bytes is expected, and holds the whole message `deliver` fails with (S10, "A case that holds the words"). Its message is made before the line is typed. Shown red against the code before the change, it had thrown while it made the message after `deliver` had started. The typing then ran past the case's end, and the run's record held that as an unhandled error (`3b2ae77e4`).

**Seen red.** The new and changed cases of the two korean files were seen red against the code before the change, through the repository's launcher in this worktree. That run is also the run on the real path for S1 (below).

```
agentic red --from 8a0a004ed --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/korean-pane.test.ts test/korean-input.test.ts" test/korean-pane.ts test/built-app.ts
agentic red: red (exit 1 with the paths as 8a0a004ed holds them, exit 0 at HEAD bb3bfbbfb; 0 of 2 paths did not stand at 8a0a004ed, and 0 files of HEAD's were taken out; 23.3s)
```

**The run on the real path for S1** (executed). The run above printed `The run's failures are kept in <shared git folder>/owlery-run-failures/1797606933950-45282.json`. The record names `head` `bb3bfbbfb8915d7743e9e2822d447a4732dc121d`, the words `test/korean-pane.test.ts` and `test/korean-input.test.ts`, and `reason` `failed`. It holds:
- `apps/desktop/test/korean-pane.test.ts`, case `a failed line of the replayed case > says whether the page loaded anew since the app's start and how often the pane's textarea lost the keyboard, and what could not be read`: `conditionsSaid is not a function`.
- `apps/desktop/test/korean-input.test.ts`, case `Korean typed into a terminal pane > says in a failed line's message what the pane's process received, whether the page loaded anew and how often the pane lost the keyboard`: `conditionsSaid is not a function`. Each of its other 14 failed cases holds `typing.conditions is not a function`, from `shows the syllable being composed until it is committed` to `does not take a composition the window's own code ended for one ended from outside`.
- Under `unhandled`: `Input.dispatchKeyEvent was not sent: the case "test/korean-input.test.ts > Korean typed into a terminal pane > says in a failed line's message …" made it, and Vitest had ended that case, so its body sends nothing more to the built app`.

**Mutation.** Each block below is the command as typed, then the last line it printed. The `--out` folders hold each mutant's output.

The kept module's units: the removal's age (mutant 1, and mutant 2 removing every record), the write's `wx`, the HEAD it reads, the shared git folder from `git` (taken as `<folder>/.git`, which a worktree does not hold), the record's name without the process id, the reader's process id, the filter of the names it removes, the reader's words, and the reason in the line of a folder that does not stand.

```
agentic mutate scripts/kept-failures.mjs --replace 'if (now - statSync(path).mtimeMs > KEPT_DAYS * 24 * 60 * 60 * 1000) rmSync(path);' 'if (now - statSync(path).mtimeMs > KEPT_DAYS * 24 * 60 * 60 * 1000 * 3) rmSync(path);' --replace 'if (now - statSync(path).mtimeMs > KEPT_DAYS * 24 * 60 * 60 * 1000) rmSync(path);' 'rmSync(path);' --replace '{ flag: "wx" }' '{ flag: "w" }' --replace 'head = git(run.folder, ["rev-parse", "--verify", "--quiet", "HEAD"]) || null;' 'head = null;' --replace 'folder = join(resolve(run.folder, git(run.folder, ["rev-parse", "--git-common-dir"])), KEPT_FOLDER);' 'folder = join(resolve(run.folder, ".git"), KEPT_FOLDER);' --replace '`${run.started}-${run.pid}.json`' '`${run.started}.json`' --replace 'Number.isSafeInteger(run.pid) && words' 'words' --replace 'names.filter((entry) => RECORD.test(entry))' 'names' --replace 'run.words.every((/** @type {unknown} */ word) => typeof word === "string")' 'true' --replace 'return { problem: `no shared git folder stands for ${run.folder}: ${whyOf(error)}` };' 'return { problem: `no shared git folder stands for ${run.folder}` };' --tests "node scripts/test-in-electron.mjs test/kept-failures.test.ts test/test-failures.test.ts --bail=1" --out <scratch>/mutants-kept
agentic mutate: 10 mutants, 8 red, 1 SURVIVED, 1 with no verdict (864.0s)
```

The survivor was the reader's process id: no value the case of the variable gave held a process id that is no number. The case now gives one, and a folder that is no string (`bb3bfbbfb`). The mutant with no verdict was the HEAD it reads, which waited 297 s for the machine's slots and ran out at 300 s. The three ran again:

```
agentic mutate scripts/kept-failures.mjs --replace 'head = git(run.folder, ["rev-parse", "--verify", "--quiet", "HEAD"]) || null;' 'head = null;' --replace 'Number.isSafeInteger(run.pid) && words' 'words' --replace 'typeof run?.folder === "string" && ' '' --timeout 0 --tests "node scripts/test-in-electron.mjs test/kept-failures.test.ts" --out <scratch>/mutants-kept-2
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (208.7s)
```

The reporter's units: the variable taken out of the environment, a run that passed keeping nothing, a run whose only failure is an unhandled error, the suites' errors, the cases' errors, the unhandled messages, the path in the printed line, the message read from an error, and the module's own errors.

```
agentic mutate scripts/test-failures.mjs --replace '    delete env[KEPT_RUN];' '' --replace 'if (this.run && (failed.length > 0 || unhandledErrors.length > 0))' 'if (this.run)' --replace ' || unhandledErrors.length > 0))' '))' --replace ', ...[...testModule.children.allSuites()].flatMap((suite) => suite.errors())' '' --replace 'errors: (testCase.result().errors ?? []).map(messageOf)' 'errors: []' --replace 'unhandled: unhandledErrors.map(messageOf)' 'unhandled: []' --replace '`The run'"'"'s failures are kept in ${kept.path}\n`' '`The run'"'"'s failures are kept\n`' --replace 'return typeof message === "string" ? message : String(error);' 'return String(error);' --replace 'errors: [...testModule.errors(), ' 'errors: [' --timeout 0 --tests "node scripts/test-in-electron.mjs test/test-failures-record.test.ts test/test-failures.test.ts" --out <scratch>/mutants-reporter
agentic mutate: 9 mutants, 9 red, 0 SURVIVED, 0 with no verdict (49.5s)
```

The seam of the gate's record, which the reporter's change split into `writeGate`. The breaks were the call of `apps/desktop/scripts/test-failures.mjs#writeGate` taken out, the failed cases' names left out of it, and a run with the gate's variable alone writing nothing. They ran under the cases of both sides of the seam, `apps/desktop/test/test-failures-record.test.ts`, `apps/desktop/test/test-failures.test.ts` and `apps/desktop/test/gate-reruns.test.ts`. Each break failed `test-failures-record.test.ts`'s case "names each test file whose module failed from the repository's top", and the second and third also failed `test-failures.test.ts`'s case "writes each test file that failed, with its failed cases".

```
agentic mutate scripts/test-failures.mjs --replace '    if (this.target) this.writeGate(failed, unhandledErrors, reason);' '' --replace 'cases: [...testModule.children.allTests("failed")].map(({ fullName }) => fullName)' 'cases: []' --replace 'if (!this.target && !this.run) return;' 'if (!this.run) return;' --timeout 0 --tests "node scripts/test-in-electron.mjs test/test-failures-record.test.ts test/test-failures.test.ts test/gate-reruns.test.ts" --out <scratch>/mutants-reporter-seam
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (265.9s)
```

The launcher's naming of the run, the seam between `apps/desktop/scripts/test-in-electron.mjs` and the reporter. The breaks were the mark of a held turn not read, the run not named, the process id given as 0, and the words given as none. The first failed `test-failures.test.ts`'s case "keeps no record of its failures, as a launcher a case of a run starts holds the mark of a held turn". The other three failed its case "keeps the run's failures with their messages in the shared git folder".

```
agentic mutate scripts/test-in-electron.mjs --replace 'if (process.env.OWLERY_TEST_TURN !== TURN_HELD.OWLERY_TEST_TURN) env[KEPT_RUN]' 'env[KEPT_RUN]' --replace 'if (process.env.OWLERY_TEST_TURN !== TURN_HELD.OWLERY_TEST_TURN) env[KEPT_RUN] = keptRun({ folder: process.cwd(), started, pid: process.pid, words: process.argv.slice(2) });' '' --replace 'started, pid: process.pid, words' 'started, pid: 0, words' --replace 'words: process.argv.slice(2) });' 'words: [] });' --timeout 0 --tests "node scripts/test-in-electron.mjs test/test-failures.test.ts" --out <scratch>/mutants-launcher
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (415.9s)
```

The words of `conditionsSaid`: each of its four choices.

```
agentic mutate test/korean-pane.ts --replace 'const page = loaded === null ?' 'const page = loaded === undefined ?' --replace ': loaded ? "the page loaded anew under the case' ': !loaded ? "the page loaded anew under the case' --replace 'blurred === 0 ? "never lost the keyboard"' 'blurred === -1 ? "never lost the keyboard"' --replace 'blurred === 1 ? "lost the keyboard once"' 'blurred === -1 ? "lost the keyboard once"' --replace 'const keyboard = blurred === null ?' 'const keyboard = blurred === undefined ?' --timeout 0 --tests "node scripts/test-in-electron.mjs test/korean-pane.test.ts" --out <scratch>/mutants-said
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (26.2s)
```

The seam between `Typing#conditions` and the page: `BuiltApp#loadedAnew` not called, and the count read as null. Each failed three cases of `korean-input.test.ts`: "says in a failed line's message …", "names a composition that something outside the window ended …" and "does not take a composition the window's own code ended …".

```
agentic mutate test/korean-pane.ts --replace 'conditionsSaid(await this.app.loadedAnew(), ' 'conditionsSaid(null, ' --replace '"window.__koreanInput?.blurred ?? null"' '"null"' --timeout 0 --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/korean-input.test.ts" --out <scratch>/mutants-typing
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (23.6s)
```

The seam the split of `BuiltApp#loadedAnew` touches: `apps/desktop/test/built-app.ts#loadedAnewSays` saying nothing, and `BuiltApp#loadedAnew` always answering false. Each failed `apps/desktop/test/built-app-navigation.test.ts`'s case "says in a failed wait and in a failed evaluate that the page loaded anew, where it did".

```
agentic mutate test/built-app.ts --replace 'return (await this.loadedAnew()) === true ? "; the page' 'return false ? "; the page' --replace '!== this.document;' '!== this.document && false;' --timeout 0 --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/built-app-navigation.test.ts test/korean-input.test.ts" --out <scratch>/mutants-builtapp
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (218.9s)
```

The words `deliver` adds, taken out of its message. This failed `korean-input.test.ts`'s case "says in a failed line's message …".

```
agentic mutate test/korean-input.test.ts --replace '${outside}${conditions}`)' '${outside}`)' --timeout 0 --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/korean-input.test.ts" --out <scratch>/mutants-deliver
red: the cases failed against the mutation (exit 1) (31.0s)
```

**The phase's runs, at `3b2ae77e4` with the version move uncommitted in the worktree** (executed).
- `pnpm run typecheck`: exit 0.
- `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test-failures.test.ts test/test-failures-record.test.ts test/kept-failures.test.ts test/korean-pane.test.ts`: exit 0, 4 files and 33 cases passed. These are the non-app test files the phase changed.
- `OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/korean-input.test.ts`: exit 0, 19 cases passed and 1 skipped.
- From the top, `node scripts/documents-check.mjs`: exit 0, "8 documents, each with its Korean twin".
- `node apps/desktop/scripts/tests-reading.mjs` over the phase's changed paths, `apps/desktop/package.json` among them, printed 570 test files: every file of the suite. The *Phase boundary* row of the plugin's `skills/verify/SKILL.md` gives the readers of a changed path in the plan's last phase to the broad gate, which runs every file at a work item's first gate. So this phase ran no other reader. The built-app files ran in the runs below.
- `agentory/config.json` holds no `Fast checks` key, so no command ran for it.

**The runs on the real path for the issue's two *Done when* items (S11)** (executed). The command was `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs --project app --all`, the command `pnpm run test:app` runs, so run 1 is also the `test:app` run the version move owes. The runs went one after another, with no other run of this phase beside them. They started 2026-12-18 15:16:56 UTC, and the bound was 30 minutes from then. Each run waited for the machine's slots while other sessions' runs held them, and that wait counts in the bound.
- Run 1, 15:16:56 to 15:24:58: exit 1 after 310.7 s of waiting for the slots, 1-minute load 15.22 at its start and 14.96 at its end. 1 file failed, 52 passed and 7 were skipped. Its kept record, `<shared git folder>/owlery-run-failures/1797607017003-54033.json` (head `3b2ae77e4`), holds one case, `apps/desktop/test/pane-links.test.ts`, `a terminal pane's basics in the built app > shows a card under a link the pointer rests on, with what a click does, and copies the address from its row`, with the message `the window never showed a link under the pointer`. korean-input passed its 19 cases.
- Run 2, 15:24:58 to 15:32:44: exit 1 after 325.2 s of waiting, load 14.96 and 11.50. Its kept record, `<shared git folder>/owlery-run-failures/1797607498182-62708.json` (head `3b2ae77e4`), holds the same case of `pane-links.test.ts`, with the message `the window never showed the card of the address`. korean-input passed.
- Run 3, 15:32:44 to 15:45:50: exit 0 after 615.0 s of waiting, load 11.50 and 17.23. 53 files passed and 7 were skipped, so it kept no record. korean-input passed.
- Run 4 started at 15:45:50. It was stopped at the bound, 15:46:56, and ended at 15:47:05 with exit 143, before korean-input reported. The apps and daemons its files had started were left running after the stop. This phase stopped them by the process ids `ps` listed under this worktree's path, all of which started inside run 4's minute.
- No run failed korean-input. `archive-earlier-daemon.test.ts` and `machine-dialog.test.ts`, the other two files of #1383's run, passed in runs 1 to 3. So the frame's *Scope*, *Out* holds: the issue's two *Done when* items wait on a later run whose kept record names the failing case.
- `pane-links.test.ts`'s case failed in runs 1 and 2. `frame/design.md` *Grounding* G5 says it failed in a run of this layer at `180d4abe6`, the base, at its line 284. This phase changes nothing that case reads but `apps/desktop/test/built-app.ts`, whose words for a failed wait stay as they were, and the version the built app carries. Neither message holds the words "the page loaded anew".
