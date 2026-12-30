# Review round 1: 1798580922-the-daemon-cases-hold-under-load

```aicd
target: 989b150cb against origin/release/next
```

The round reviews the work's first pull request, phases 1 and 2, for #1009. Phases 3 to 5 are not built, as `frame/plan.md` *Phases* has it.

## Findings

### 1. The listing does not name `reader-rows.test.ts` for a change of the suite's own modules, which that file reads and fails on

```aicd
severity: should
kind: unforeseen defect
location: `scripts/suite-reads.mjs:235`, `apps/desktop/test/reader-rows.test.ts:124`, `apps/desktop/test/tests-reading.test.ts:155`, `docs/testing.md:181`, `docs/testing.md:211`, `docs/testing.ko.md:181`, `docs/testing.ko.md:211`
evidence: executed `node apps/desktop/scripts/tests-reading.mjs apps/desktop/test/usage-hold.test.ts`; executed `node scripts/test-in-electron.mjs test/usage-hold.test.ts test/reader-rows.test.ts` in `apps/desktop`, with the call in `usage-hold.test.ts` changed as the grounds say
```

Why it matters: `apps/desktop/test/reader-rows.test.ts:124` reads the text of every module under `apps/desktop/test`, so it can fail by a change of any of them. No import names those modules, and no map joins the folder to the file. `WALK_READERS` joins the same folder to the two other cases that read it as text, `file-sizes.test.ts` and `citations.test.ts`, for this very reason: `docs/testing.md:181` says that a phase then fails "in that phase and not at the broad gate". The new case is listed for a change of the maps alone.

The round showed it. In a clone, `ownFile("docs/architecture.md", __filename)` of `usage-hold.test.ts` became `ownFile(["docs", "architecture.md"].join("/"), __filename)`. The file's own 15 cases passed, since its row stands. `reader-rows.test.ts` failed and named the file. The listing for the changed file printed `citations.test.ts`, `file-sizes.test.ts` and `usage-hold.test.ts`, and not `reader-rows.test.ts`.

How one comes to it: a phase or a fix pass, after the work item's first gate, writes a call that computes its place, passes `__filename` through a variable, or renames a helper on import, for a place whose row stands already. The phase's listing and the later gates leave out the one file that refuses it. The red comes first in the whole run of the release's pull request, or in the first gate of another work item, whose session did not write the call. The first gate of the work item that writes the call before that gate still catches it.

The round tried the first two parts of the fix below in the clone. The listing for `usage-hold.test.ts` then named `reader-rows.test.ts` too, and `reader-rows`, `tests-reading`, `repository-gate`, `file-sizes` and `citations` passed: 5 files, 69 cases. `reader-rows.test.ts` takes 1 to 2 s, so its place in more listings costs little. The two documents and the two comments are not tried, and the search for statements of the fact, `git grep -n "whole as text\|Two cases read\|two cases read" -- docs scripts apps/desktop`, is a sample. *Scope* item 2 of `frame/design.md` and the second row of its `## Rule changes` say where the file is listed, so they follow the fix.

```diff
--- a/scripts/suite-reads.mjs
+++ b/scripts/suite-reads.mjs
@@ the head comment
-// place's readers. Two cases read every file under places a module of their
-// own lists, as text, and `WALK_READERS` joins those places to them, which
-// `ownPath` reads with `PATH_READERS`.
+// place's readers. Two cases read every file under places a module of their
+// own lists, as text, and `apps/desktop/test/reader-rows.test.ts` reads every
+// module under `apps/desktop/test` so. `WALK_READERS` joins those places to
+// them, which `ownPath` reads with `PATH_READERS`.
@@ the comment of WALK_READERS
- * Each place two cases read whole, as text and running none of it, with the
- * case that reads it, from the repository's top: the case of the bound on a
- * file's size, for each folder of `FOLDERS` of `scripts/file-sizes.mjs`, and
- * the case of the citations of a unit, for each place of `CASE_READS` of
- * `apps/desktop/scripts/citing.mjs`. The listing names a place's case for a
+ * Each place a case reads whole, as text and running none of it, with the
+ * cases that read it, from the repository's top: the case of the bound on a
+ * file's size, for each folder of `FOLDERS` of `scripts/file-sizes.mjs`, the
+ * case of the citations of a unit, for each place of `CASE_READS` of
+ * `apps/desktop/scripts/citing.mjs`, and the case of the rows of these maps,
+ * for the suite's folder. The listing names a place's cases for a
@@ WALK_READERS
   for (const place of CASE_READS) (walked[place] ??= []).push("apps/desktop/test/citations.test.ts");
+  (walked["apps/desktop/test"] ??= []).push("apps/desktop/test/reader-rows.test.ts");
   return walked;
--- a/apps/desktop/test/tests-reading.test.ts
+++ b/apps/desktop/test/tests-reading.test.ts
@@ the case of S7 of #532
     expect(readersOf("docs/design.md")).not.toContain("apps/desktop/test/file-sizes.test.ts");
+    // The case of the maps' rows reads every module of the suite as text.
+    expect(readersOf("apps/desktop/test/fixtures/claude-stream.jsonl")).toContain("apps/desktop/test/reader-rows.test.ts");
--- a/docs/testing.md
+++ b/docs/testing.md
@@ line 181, after the sentence that opens "The citations case is named for each such path"
+For a path under `apps/desktop/test/` the listing also names `apps/desktop/test/reader-rows.test.ts`, which reads every module there as text, so that a phase whose call of `ownPath` or `ownFile` that file refuses fails in that phase.
@@ line 211, after "to the case that reads each, and the listing follows no import of them."
+It joins `apps/desktop/test/` to `reader-rows.test.ts` in the same way.
--- a/docs/testing.ko.md
+++ b/docs/testing.ko.md
@@ line 181, after the sentence that opens "인용 테스트도 그런 경로마다 꼽으므로"
+`apps/desktop/test/` 아래의 경로에는 그곳의 모듈을 모두 글로 읽는 `apps/desktop/test/reader-rows.test.ts`도 꼽으므로, 그 테스트가 거절하는 `ownPath`나 `ownFile` 호출을 쓴 단계는 그 단계 안에서 실패합니다.
@@ line 211, after "목록은 그 자리의 import를 따라가지 않습니다."
+`apps/desktop/test/`도 같은 방식으로 `reader-rows.test.ts`에 잇습니다.
```

```aicd
verdict: fixed 64d6d05f4
answer: `WALK_READERS` joins `apps/desktop/test` to `reader-rows.test.ts`, with the record's assertion, comments and sentences, `docs/testing.md:184`'s list of the cases that read whole folders, and *Scope* item 2 and the rule row of `frame/design.md`. Over each path `git ls-files` gives, the listing only gained: `reader-rows.test.ts`, for paths under `apps/desktop/test/` alone. The same commit takes what the round found beside the finding, and 007dfed1e holds one more row in its case. A specifier that resolves to no file gives each path asked for, so with `scripts/version-alone.mjs` removed the listing prints its nine files again. A given path a row of the maps still names, as a place or a reader, and the tree no longer holds is read as a change of the maps, so with `checks-wait.test.ts` removed the listing prints what it prints for the maps, `repository-gate.test.ts` among them. A computed `import()` without `/* @vite-ignore */` and an `import.meta.glob` end the listing with an error that names the file, and `hook-times.ts` and `running-case.ts`, which load a package that way, carry the mark. The round's other forms of import are deferred in `frame/design.md` *Cases left out*. The two forms of a call that escaped `reader-rows.test.ts` no longer do: `importsMaps` reads the module with its types dropped, and a default export that hands its reader on is named itself. The search of the finding still prints `scripts/suite-reads.mjs:16`, `docs/testing.md:181` and `docs/testing.md:211`, which state the new fact, and `docs/architecture.md:493` and `slowed-process.test.ts:113`, which speak of other things. Breaks of the fix, 17 in all, were each red and none survived. No sentence of a phase record is false of HEAD by the fix but phase 1's and 2's counts of what the listing names, which stand for their own commits. Cases that drive another program: none in `apps/desktop/test/import-closure.test.ts`, whose cases await `importClosure`; `apps/desktop/test/reader-rows.test.ts`, whose cases parse texts; `apps/desktop/test/tests-reading.test.ts`, whose cases start a process of their own with `spawnSync` and read it once it has ended; `apps/desktop/test/own-repository.ts`, `apps/desktop/test/hook-times.ts` and `apps/desktop/test/running-case.ts`, helpers whose one changed line is a comment or a mark in a comment.
location: `scripts/suite-reads.mjs:238`, `apps/desktop/scripts/import-closure.mjs:57`, `apps/desktop/scripts/tests-reading.mjs:106`, `apps/desktop/test/reader-rows.test.ts:81`, `apps/desktop/test/tests-reading.test.ts:157`, `docs/testing.md:181`, `docs/testing.md:184`, `docs/testing.md:211`, `docs/testing.ko.md:181`, `docs/testing.ko.md:184`, `docs/testing.ko.md:211`
```

## Confirmations

What matched: the change does what #1009 asks, as far as this round can read it. The time went into vitest transforming the suite's modules once for each project, and the listing no longer asks for that. In this round's run of five files at a one-minute load average between 54 and 96 on 10 cores, `tests-reading.test.ts` passed in 104.6 s and its longest case took 28.9 s of its 60 s, with no limit raised. The case the issue names, S7 of #532, is still red against its defect: with the readers of `WALK_READERS` no longer matched for a path under a folder, it and the case of the citations failed. The whole run under load stands in `## Not judged`.

What matched: what worked before still works for the tree as it stands. For each of the 963 test files the modules vitest's own reading gives and the modules the new reading gives are the same but for `apps/desktop/test/pty-guard.ts`, the target of the configuration's one alias, which a setup file imports, so the listing names those projects' files for it. The new reading adds no module. Every relative path a module of the suite hands `vi.mock`, `vi.doMock` or `vi.importActual` stands in the closure of its test file. The one computed `import()` of a repository file in the suite is the load of the maps in `own-repository.ts`. No module of `apps/desktop/test` outside `fixtures/` is without a test file the listing names for it. A module that does not parse ends the listing with exit code 1 and no line, and the gate runs every file then.

What matched: the tests protect the change in the cases the round broke or read. Beside the break above, the phase records claim a break of each seam: the closure of a test file, of a setup file, of a bundle's entry and of a place of the maps, the end of esbuild's process, the load of the maps, each refusal, and each kind of row. The replaced text of each is the seam it names.

What matched: a row of the maps cannot go unseen at this target. The round took each of the 216 pairs of a place and a reader in the three maps and asked whether `reader-rows.test.ts` would refuse its loss, or the listing for `scripts/suite-reads.mjs` names the reader's files. Two pairs have neither, `check-workflow.test.ts` and `check-workflow-result.test.ts` for `.github/workflows/check.yml`. Neither file calls `ownPath`: both reach the place through `check-workflow-reader.ts`, whose own row is held.

Two forms of a call escape `reader-rows.test.ts`, and the tree holds neither, so they are no finding. One is a file that imports the maps for a type alone without `import type`, as `import { type PATH_READERS }` or a name only `typeof` uses: `importsMaps` (`reader-rows.test.ts:76`) passes it over as a file the listing names, and the listing drops the import. The other is a function that hands its reader on and is a module's default export, called under another name.

Judgment on `case-candidates.mjs --new origin/release/next`: it printed no line. Judgment on `file-sizes-notice.mjs --grew origin/release/next`: no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide.

The choices `left to the build` for these phases stand: the layer `process` for `import-closure.test.ts`, since esbuild starts a process, and the maps' load by a top-level `await import()` of a computed path.

Cases that drive another program: none in `apps/desktop/test/import-closure.test.ts`, whose cases await `importClosure`; `apps/desktop/test/reader-rows.test.ts`, whose cases parse texts; `apps/desktop/test/own-repository.ts`, a helper with no act and no wait; `apps/desktop/test/tests-reading.test.ts`, whose cases start a process of their own with `spawnSync` and read it once it has ended.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The time of `tests-reading.test.ts` and of its longest case in a loaded whole run, #1009's first *Done when* item | `gaps.md` *Not verified*, row 2 | the orchestrator, from the first broad gate |
| The whole suite over the two phases | `gaps.md` *Not verified*, rows 1 and 3 | the orchestrator, from the first broad gate |

## Probes

`<clone>` is the round's own clone at the target, and each probe file stood in its `apps/desktop`.

| Command | Result |
|---|---|
| `node test_tmp_compare.mjs all`: for each test file, vitest's `getTestDependencies` against `importClosure`, and the same for 95 small modules, one for each form of import | 963 test files. Vitest alone reaches `apps/desktop/test/pty-guard.ts`, for 428 files, and the new reading reaches nothing vitest does not. Of the forms, vitest follows and the new reading does not: ``import(`./t-${x}.ts`)``, `import.meta.glob`, `import {} from`, `export {} from`, a path from the app's folder that opens with `/`, a `file:` address, `import source`, an import inside `if (false)`, and `./both` where `both.js` and `both.ts` both stand, which the new reading takes for the second. The comparison over the suite shows that no module it reaches is reached by one of them alone. The new reading follows and vitest does not: `require`, `import x = require`, `import("./" + "t")`, `import(a ? "./t" : "./u")` and `vi.mock(import("./t"))` |
| `node --experimental-strip-types test_tmp_maps.mjs`: each row of the maps against `reachesOf` and the listing for `scripts/suite-reads.mjs`, and each `vi.*`, `import()` and `createRequire` of the suite | 26 files listed for the maps; 216 rows, two whose loss nothing refuses and nothing needs; no relative path of a `vi.*` call outside its file's closure |
| `node --experimental-strip-types test_tmp_forms2.mjs`: twelve forms of a call against `unnamed` with empty maps | Nine named. Not named: an inline import of the maps' types, an import of the maps only a type uses, and a default export that hands its reader on |
| `node scripts/test-in-electron.mjs test/usage-hold.test.ts test/reader-rows.test.ts`, with the place in `usage-hold.test.ts` computed | `usage-hold.test.ts` passed, 15 cases. `reader-rows.test.ts` failed in the case of S5 of #2061 and named `usage-hold.test.ts`. The listing for `usage-hold.test.ts` did not name `reader-rows.test.ts` |
| `node scripts/test-in-electron.mjs test/reader-rows.test.ts test/tests-reading.test.ts test/repository-gate.test.ts test/file-sizes.test.ts test/citations.test.ts`, with the row and the assertion of finding 1's fix | 5 files and 69 cases passed, and the listing for `usage-hold.test.ts` named `reader-rows.test.ts` |
| `node scripts/test-in-electron.mjs test/tests-reading.test.ts -t "S7 of #532\|S10 of #564"`, with `readersReached` matching a place of `WALK_READERS` alone and no path under it | Three cases failed: S7 of #532, S10 of #564 and S9 of #472 |
| `node apps/desktop/scripts/tests-reading.mjs docs/design.md`, with a line that does not parse added to `apps/desktop/src/renderer/press.ts` | Exit code 1, esbuild's error on the error stream, nothing on the output |
| `node apps/desktop/scripts/tests-reading.mjs apps/desktop/test/checks-wait.test.ts`, with that file removed and its row left | `citations.test.ts` and `file-sizes.test.ts`. `repository-gate.test.ts`, whose case S7 refuses a reader the tree does not hold, is not named |
| `node apps/desktop/scripts/tests-reading.mjs scripts/version-alone.mjs`, before and after the file is removed with its importers left | Nine files before. After: `case-candidates-new.test.ts`, `case-candidates.test.ts` and `citations.test.ts`, and not `version-alone.test.ts`, `gate-course.test.ts` and the others whose imports name it |
