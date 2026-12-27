# Review round 5: 1798349685-a-pull-request-without-a-work-item-is-tested

```aicd
target: 3c1751af2 against origin/release/next
```

A finding round of phase 2 (#1651). Phase 1 merged as #2120 and is not judged again. No run on GitHub was taken: the job `reading` was run here through `scripts/gate.mjs --reading` with a stand-in for `pnpm`. `<scratch>` is the round's scratch folder.

## Findings

### 1. A pull request that changes `docs/architecture.md` alone passes `check` while a test that reads it fails

```aicd
severity: must
kind: unforeseen defect
location: `scripts/suite-reads.mjs:134`, `scripts/suite-reads.mjs:135`, `scripts/gate-course.mjs:193`, `apps/desktop/test/repository-gate.test.ts:622`
evidence: executed `node scripts/gate.mjs --decide --base origin/probe-base` over a commit that rewords one sentence of `docs/architecture.md` (`documents`, exit 0); executed `node scripts/test-in-electron.mjs test/role-signing.test.ts` at the same commit (1 failed); executed `node apps/desktop/scripts/tests-reading.mjs docs/architecture.md` (8 test files)
```

Why it matters: #1651 is done when such a pull request "cannot pass `check` while a test that reads a path it changed fails". Here `--decide` answers `documents`, "a document the suite does not read". `reading` is then skipped and `check` passes. The documents' leg passes too. The break merges green, and the next change of code meets it, as with #1649.

Eight test files read the English edition and five the Korean one. They reach both through `ownPath` and `PATH_READERS`. `--decide` reads `SUITE_READERS` alone. A listing of the three maps against the gate's own rule of what a document is printed these two paths and no other. `docs/testing.md` *A document the suite reads* already asks a case to open a document through `ownFile`, for this very reason. The code of the base breaks that rule, and the work's own promise now rests on it.

No ground of the frame passes the case. The first row of `frame/design.md` *Cases left out* is of a file the listing does not see, and the listing names all eight. A release's settle is not affected, since it moves the version too. A pull request that corrects a document alone is.

The fix moves the two rows, so the broad gate of a work item gets the same answer: its later gate runs the readers, and its first gate runs every file. The added lines keep a document out of `PATH_READERS`, and are red with the maps as they stand. With the fix in the round's clone, `--decide` answered `suite`, `--reading` chose the typecheck and the eight files, and the test files it touches and `tests-reading.test.ts` passed (*Probes*).

With it, the first bullet of part 2 of `changelog.md` is true. Without it, "`check` passes it only where they pass" is false of this case, as are the row of `phase-2.md` on documents and the line `check` prints under `documents`.

```diff
--- scripts/suite-reads.mjs
 In SUITE_READERS, above the comment that opens "The method's definition, in both editions", put the comment
 and the two rows below, taken out of PATH_READERS with their lists of readers unchanged:
   // A case holds the sentence of both editions that names the two kinds of a run's folder the code counts.
   "docs/architecture.ko.md": [...],
   "docs/architecture.md": [...],

--- apps/desktop/test/{credential-places,gate-leftovers,role-signing,run-files,usage-forecast,usage-hold}.test.ts
 Each `ownPath` becomes `ownFile`, in the import and at each call.

--- apps/desktop/test/view-new-inspection.test.ts
-import { ownFile, ownPath } from "./own-repository";
+import { ownFile } from "./own-repository";
-      const rules = readFileSync(ownPath(file, __filename), "utf8")
+      const rules = readFileSync(ownFile(file, __filename), "utf8")

--- apps/desktop/test/repository-gate.test.ts, whose repository now holds one document more, with its twin
-/** The leg's line for the built repository's three documents. */
-const LEG = "The documents' leg passed: 4 documents, each with its Korean twin.\n";
+/** The leg's line for the built repository's documents. */
+const LEG = "The documents' leg passed: 5 documents, each with its Korean twin.\n";

--- the same file, in "names in the three maps only files and folders the tree holds"
       expect(place.endsWith("/"), place).toBe(false);
+      // A change of documents alone runs the suite only for a document of SUITE_READERS.
+      expect(/^(?:docs\/|agentory\/|CLAUDE\.md$|README(?:\.ko)?\.md$)/u.test(place), place).toBe(false);
```

```aicd
verdict: fixed 58fab8205
answer: the two rows of `docs/architecture.md` and its Korean edition stand in `SUITE_READERS`, and the seven test files open them through `ownFile`. Over a change of either edition alone `--decide` printed `documents` at `3c1751af2` and prints `suite` now, and `--reading` takes the typecheck with the eight readers of the English edition or the five of the Korean one; `docs/product.md` stays `documents`. The class is each place of `PATH_READERS` and `WALK_READERS` that the gate takes for a document: these two and no other, and the guard of `apps/desktop/test/reach-guard.ts` refuses a read declared in no map. The case "names in the three maps" asks the gate's own `isDocument`, now exported, in place of the paste-ready fix's copy of its rule, and refuses a folder of documents too: a row of `docs/architecture.md` and a row of `docs` put into `PATH_READERS` each turn it red (`agentic mutate`: 2 mutants, 2 red). `docs/testing.md` *The runs of a work item* and *The budget*, and the rule on `ownPath`, now speak of documents the suite does not read, in both editions (`468b6c0ea`, `073dea2ef`). What it adds to a work item's own gate: a later gate whose change holds this document and no code runs the typecheck and those readers, where it ran nothing, about 100 s of files, 87 s of them `tests-reading.test.ts` by the median of eight kept runs; a first gate of such a change runs every file, 23 to 26 minutes in those runs. Of the 187 commits since 2026-11-28 that change the document, 6 change documents alone. The commands of `trail/phases/phase-2.md` for S10 and S11 now leave this commit out (`4e4076a08`): `scripts/suite-reads.mjs` is imported by the setup of every test file, so with it `--reading` takes 894 files, and without it 139. The table of that record on what each pull request runs stays true. Cases that drive another program: none in `apps/desktop/test/repository-gate.test.ts`: the maps of this repository read; `apps/desktop/test/credential-places.test.ts`, `apps/desktop/test/gate-leftovers.test.ts`, `apps/desktop/test/role-signing.test.ts`, `apps/desktop/test/run-files.test.ts`, `apps/desktop/test/usage-forecast.test.ts`, `apps/desktop/test/usage-hold.test.ts`, `apps/desktop/test/view-new-inspection.test.ts`: the text of a document read.
location: `scripts/suite-reads.mjs:31`, `scripts/gate-course.mjs:181`, `apps/desktop/test/repository-gate.test.ts:627`
```

### 2. Three texts say that only a pull request into `main` runs the whole suite on the runner, and `reading` runs every file for a change of the harness

```aicd
severity: must
kind: unforeseen defect
location: `.github/workflows/check.yml:5`, `.github/workflows/check.yml:276`, `docs/testing.md:253`, `docs/testing.md:258`, `docs/testing.ko.md:253`, `docs/testing.ko.md:258`
evidence: executed `git grep -n -F "The whole suite runs" 3c1751af2 -- .github docs`, `git grep -n -F "pull request into \`main\` runs the suite there" 3c1751af2 -- docs`, `git grep -n -F "테스트 묶음 전체가 러너에서 도는" 3c1751af2 -- docs`, `git grep -n -F "PR에서만 러너에서 돕니다" 3c1751af2 -- docs`; executed `--reading` over a changed dependency and a changed lockfile (every test file)
```

Why it matters: the change wrote "The whole suite runs here only on a pull request into `main`" at `check.yml:5`, and its twin at `docs/testing.md:253`. The comment of the job `reading` and the paragraph of `docs/testing.md` on its limit of 150 minutes say the opposite: a change of the harness with no work item runs every test file there. The sentence at `docs/testing.md:258` stood before and the change made it untrue.

`check.yml:276` is false of another fact. The job's steps do ask GitHub: `setup-node` for its cache and the install for Electron's binary. What holds is that no step uses git's credential.

The searches printed the five places on the suite. They are a sample, since other words escape them. Each text below names what a work item's pull request does and leaves the rest out.

```md
<!-- .github/workflows/check.yml, the head comment, in place of "The whole suite runs here only on a pull request into `main`, the release's or a draft's: for a pull request" -->
The shards of `unit` and the job `app` run here only on a pull request into `main`, the release's or a draft's: for a pull request

<!-- .github/workflows/check.yml, at persist-credentials -->
# The job runs the pull request's own code, and no step of it needs git's credential.

<!-- docs/testing.md:253, in place of "The whole suite runs on the runner only in `check` of a pull request into `main`, and the release's pull request runs it after every work item of the release has merged," -->
A work item's pull request into a release branch runs no case on the runner, and the release's pull request runs the whole suite there after every work item of the release has merged,

<!-- docs/testing.md:258, in place of "and only a pull request into `main` runs the suite there," -->
and a work item's pull request runs the suite there only where it goes into `main`,

<!-- docs/testing.ko.md:253, in place of "테스트 묶음 전체가 러너에서 도는 것은 `main`으로 향하는 PR의 `check`뿐이고, 릴리스의 PR은 릴리스의 작업이 모두 합쳐진 뒤에 그것을 돌립니다." -->
릴리스 브랜치로 향하는 작업의 PR은 러너에서 테스트를 하나도 돌리지 않고, 릴리스의 PR은 릴리스의 작업이 모두 합쳐진 뒤에 테스트 묶음 전체를 돌립니다.

<!-- docs/testing.ko.md:258, in place of "테스트 묶음은 `main`으로 향하는 PR에서만 러너에서 돕니다." -->
작업의 PR은 `main`으로 향할 때에만 러너에서 테스트 묶음을 돌립니다.
```

```aicd
verdict: fixed 468b6c0ea
answer: the record's texts stand in `.github/workflows/check.yml` and in both editions of `docs/testing.md`, read against the job `reading`, which runs every file for a change of the harness. The comment of the job `check` said that a change of documents alone skips every job of the suite, which is false of a document the suite reads, and says so now. The four searches of the evidence on the wording print nothing.
```

## Confirmations

What matched: whether the change does what #1651 asks. Finding 1 is the one case where it does not. The cases: a workflow file, a removed script, a dependency, the lockfile, a renamed test file, a renamed source, a file no test reads, a listing that fails, a moved version, and a document the suite reads. A listing that throws runs every file (`scripts/gate-course.mjs:508`). A gate that cannot load fails `changes`, and `check` with it.

What matched: which head decides. `declared` (`scripts/gate-course.mjs:261`) reads the pull request's head commit, and the check `inspection` reads the same head (`pr-check/skills/code-review/scripts/chain_check.py:3007`), judges each pull request that `declared` calls named, and refuses it where no gate record stands for its head. So a `routing.md` that a pull request or a fork adds to pass by the tests is refused by `inspection`. A renamed branch, a settle that removes the directory, a second part whose row names the first branch, and a name that two directories hold each answer `none`, and the tests run.

What matched: the workflow's order of failure. `reading` has no `always()`, so a `changes` that failed skips it and `check` fails on `CHANGES`. An output that was never written is `unsaid`, under which `reading` runs. A failed, cancelled or timed-out `reading` fails `check`, whose line names its result. A rerun of the failed jobs keeps the outputs of `changes`, and the merge commit still holds the base it was made on, so the change is read the same. `rerun-unstarted.mjs` names no job, and reruns `reading` with `check`. No text of another person stands in a script: the branch, the base and the head's commit are variables, quoted, and git takes the branch as no pattern.

What matched: the release's own close. The settle and the version move have no `routing.md` that names their branch, so each waits for `reading`, whose runner GitHub gives or refuses in about 15 minutes. The release's pull request goes into `main` and skips `reading`. No case waits on a job that never starts.

What matched: the limit of 150 minutes. The kept records of run 52039061129, read again here: the four shards ran 1,312, 1,283, 1,424 and 1,169 s at two files at once, and the built-app files 790 and 830 s at three. That is 100 minutes for every file, inside the 90 to 110 the documents give.

What matched: whether what worked before still works. A gate with no argument and `--decide` take the course and the words they took. `course` hands `run` the same last run, base and record, and the cases of the gate that stood before stand unchanged but for the text of the arguments.

What matched: whether the tests protect the change. The seams are `changes` to `reading` and `check` through the output `work-item`, `gate.mjs` to `declared` and to `readingCourse`, and `readingCourse` to `run`. The build's nineteen breaks hold them, and `check-workflow.test.ts:210` holds the output's name and the step's text word for word.

What matched: the commands of `phase-2.md` for S10 and S11. They show both. The first commit's change is the phase's own with the version, which reaches no path of the harness, so the readers alone run. The branch is named by no `routing.md`, and the pull request runs its own `check.yml`. The warning about an early exit 0 is right: count it only with `check` in the list.

Of the line of `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next`, the pair `gate-reruns.test.ts:226` and `gate-reruns.test.ts:283`: both stand. The first holds a work item's record, whose second line names the file for the next gate. The second holds a pull request's run, which has no next gate, writes no record and reads its change from the base it was given. `node scripts/file-sizes-notice.mjs --grew origin/release/next` names no file.

Cases that drive another program: none in `apps/desktop/test/gate-course.test.ts`, `apps/desktop/test/gate-reruns.test.ts`, `apps/desktop/test/repository-gate.test.ts`: the gate over a repository of the case's own, waited for to its end before a read; `apps/desktop/test/check-workflow-result.test.ts`: the step's text in one bash waited for to its end; `apps/desktop/test/check-workflow.test.ts`: the workflow's text.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| S10 and S11 on GitHub's runner: the output between jobs, the checkout's branches, and the readers of a moved version passing there | `gaps.md`, the open row of S10 and S11 | the orchestrator's run, before the preflight |
| A test file that reaches a changed path in a way the listing does not see. No instance was found among the kinds of change run below, so there was none to run | `frame/design.md` *Cases left out*, the first row | the orchestrator, where one is met |

## Probes

| Command | Result |
|---|---|
| in a clone, one sentence of `docs/architecture.md` reworded and committed: `node scripts/gate.mjs --decide --base origin/probe-base`, `node scripts/documents-check.mjs`, `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/role-signing.test.ts` | `documents` at exit 0; the leg passed; 1 failed, 18 passed: "says in both that the first stage whose session commits where the settings sign is marked heavy once for the work item (#2008)" |
| `node <scratch>/test_tmp_docs.mjs`, each place of `PATH_READERS` and `WALK_READERS` that the gate takes for a document | `docs/architecture.md` and `docs/architecture.ko.md` |
| `bash <scratch>/test_tmp_listing.sh`: `node scripts/gate.mjs --reading --base origin/probe-base` over one change at a time, with a `pnpm` that prints its words | `package.yml`: the citations' file. `owlery-inspection.yml`: that file and the two that hold the pin. `rerun-unstarted.mjs` removed: its two files and the citations'. A dependency, and the lockfile: every file. A test file renamed to a name with a space and Korean letters: that file, handed as one word, and the bound on sizes. A source renamed so with its importers: 332 files. `LICENSE`: the typecheck alone. `scripts/version-alone.mjs` removed: the gate does not load and exits 1 |
| finding 1's fix in the clone: `--decide` and `--reading` over a changed `docs/architecture.md` | `suite`; the typecheck and the eight files |
| the same fix: `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/<file>.test.ts` for each test file of the fix and `tests-reading`, one at a time | each passed. One case of `tests-reading.test.ts` ran out its 60 s under the machine's load, and passed when run once more by itself |
| the fix's added lines over `scripts/suite-reads.mjs` of the target: `node scripts/test-in-electron.mjs test/repository-gate.test.ts -t "names in the three maps"` | red: `docs/architecture.ko.md: expected true to be false` |
