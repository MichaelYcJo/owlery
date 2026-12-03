# Review round 1: 1796278133-the-test-listing-misses-files-a-test-reaches-indirectly

```iadd
target: 4fafe07d against origin/release/v0.3.4
```

The target is the branch at `4fafe07d` against `origin/release/v0.3.4` at `8c20a720`, which the branch merged at `1f9b8d01`. The merge base is that tip, so the diff holds this work item's commits alone. This is the first round, so no fact is carried from an earlier round: every coordinate below was opened at the target. The frame was read whole at the target (`routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md`, `pr.md`), and so were the three phase records. No `agentory/parity.json` is declared, and `agentory/config.json` holds no `File length` key.

## Findings

### 1. The rule changes leave `docs/testing.md` naming `citations.mjs` as the file that lists the citation case's places, which moved to `citing.mjs`

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1796278133-the-test-listing-misses-files-a-test-reaches-indirectly/frame/design.md:118-139`
evidence: executed `git grep -n -F -o 'apps/desktop/scripts/citations.mjs` names as read by the case of the citations' -- docs/` and `git grep -n -F -o '`apps/desktop/scripts/citations.mjs`가 그 테스트가 읽는다고 적은' -- docs/` at the target; read `apps/desktop/scripts/citing.mjs:1-26`, `apps/desktop/scripts/citations.mjs:51-72` of the diff
```

Why it matters: the settle writes `docs/testing.md` *The runs of a work item* from `## Rule changes`, and its reader is a test author or an agent who looks up where the citation case's places are listed. *Scope* item 2 moves `CASE_READS` and `CITING` out of `apps/desktop/scripts/citations.mjs` into `apps/desktop/scripts/citing.mjs`, and the diff does that (`citing.mjs:1-26`; `citations.mjs` now imports `CITING` from it). The two searches above print one line each: `docs/testing.md:109` still says the listing names the citation case "for a path that is or stands under a folder or a file `apps/desktop/scripts/citations.mjs` names as read by the case of the citations of a unit", and `docs/testing.ko.md:109` says the same. Rule change 1 replaces only the clause before it, and no change block names this clause. After the settle, the same section would state the places once in `citing.mjs` (rule change 3) and once in `citations.mjs` (this clause), and a reader who opens `citations.mjs` for `CASE_READS` finds no such export. The search is on the fact's words, so it is a sample: a statement in other words would escape it. The other hits of `citations.mjs` under `docs/` (`docs/architecture.md:62` and its edition) name the command, which stays in `citations.mjs`.

```text
- change
  file: docs/testing.md
  section: The runs of a work item
  from: for a path that is or stands under a folder or a file `apps/desktop/scripts/citations.mjs` names as read by the case of the citations of a unit,
  to: for a path that is or stands under a folder or a file `apps/desktop/scripts/citing.mjs` names as read by the case of the citations of a unit,
- change
  file: docs/testing.ko.md
  section: 작업 하나가 거치는 실행
  from: `apps/desktop/scripts/citations.mjs`가 그 테스트가 읽는다고 적은 폴더나 파일의 경로
  to: `apps/desktop/scripts/citing.mjs`가 그 테스트가 읽는다고 적은 폴더나 파일의 경로
```

```iadd
verdict: fixed b485430e
location: `agentory/threads/1796278133-the-test-listing-misses-files-a-test-reaches-indirectly/frame/design.md`
answer: The framer folded the finding at `b485430e`: `## Rule changes` 5 and 6 of `frame/design.md` change the clause of `docs/testing.md` and of `docs/testing.ko.md` that names `apps/desktop/scripts/citations.mjs` as the file listing the citation case's places to name `apps/desktop/scripts/citing.mjs`, as the finding's change blocks write it, and the Grounding row and H1's *Read by* cell now cite rule changes 1, 5 and 6 and 1 to 6. The finding's two searches, run again at `01975f30`, still print `docs/testing.md:109` and `docs/testing.ko.md:109`; each stands until the settle writes rule changes 5 and 6, since a work item whose subject is the code leaves the policy root to the settle.
```

### 2. The import closure takes a declaration file in place of the module it declares, and then misses that module and every module it imports

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/scripts/import-closure.mjs:37-43`, `apps/desktop/test/import-closure.test.ts`
evidence: executed `node test_tmp_closure_declaration.mjs` in the round's scratch directory, a probe that calls `importClosure` of the target's `apps/desktop/scripts/import-closure.mjs` over fixture files; executed `git ls-files '*.d.ts' '*.d.mts' '*.d.cts'` at the target, which printed nothing; read `apps/desktop/scripts/import-closure.mjs:37-43`
```

Why it matters: `resolved` (`import-closure.mjs:37-43`) asks TypeScript's resolver first and takes its answer. For a specifier such as `./a.mjs`, that resolver prefers a TypeScript or declaration file beside the module (`a.mts`, then `a.d.mts`) over `a.mjs`, which is the file Node runs. The probe built `gate.mjs` importing `./a.mjs`, which imports `./b.mjs`. Without a declaration file the closure was `gate.mjs`, `a.mjs` and `b.mjs`. With `a.d.mts` beside `a.mjs` it was `gate.mjs` and `a.d.mts` alone. So a change of `a.mjs` or `b.mjs` would list no reader of the declared script, which is the miss issue #528 exists to close, and nothing reports it. The tree holds no declaration file today (the `git ls-files` run), so no listing is wrong at the target. The frame leaves the resolver's options to the build (`frame/plan.md` A17), so this is judged as code.

The replaced lines handle five kinds of input, and the fix keeps each: a bare specifier, which is not followed; a relative specifier TypeScript resolves where the name as written is no file (an extensionless name, `./x.js` for `x.ts`, a folder's index, JSON), which still goes to TypeScript; a relative specifier that names a file TypeScript does not resolve, such as a stylesheet, which is that file; a file under a `node_modules` folder, which is not followed; and a specifier that names no file, which is not followed. The one input it changes is a specifier that names an existing file as written while TypeScript prefers another file: it now takes the file as written, as Node does. The fix assumes paths are compared as the file system gives them, with no case folding.

```js
function resolved(/** @type {string} */ specifier, /** @type {string} */ from) {
  if (!isRelative(specifier)) return null;
  // A specifier that names a file as written is that file, as Node runs it: TypeScript's resolver would take a declaration file beside it (`a.d.mts` for `./a.mjs`) in its place.
  const named = resolve(dirname(from), specifier);
  const found = existsSync(named) && statSync(named).isFile() ? named : (ts.resolveModuleName(specifier, from, OPTIONS, ts.sys).resolvedModule?.resolvedFileName ?? named);
  if (found.split(/[\\/]/).includes("node_modules")) return null;
  return existsSync(found) && statSync(found).isFile() ? resolve(found) : null;
}
```

```ts
// apps/desktop/test/import-closure.test.ts, in the describe of the closure
it("follows the module a specifier names as written where a declaration file stands beside it (S1)", () => {
  const root = folder({
    "scripts/gate.mjs": 'import { a } from "./a.mjs";\nexport const g = a;\n',
    "scripts/a.mjs": 'import { b } from "./b.mjs";\nexport const a = b;\n',
    "scripts/a.d.mts": "export declare const a: number;\n",
    "scripts/b.mjs": "export const b = 1;\n",
  });
  expect(closureOf(root, "scripts/gate.mjs")).toEqual(["scripts/a.mjs", "scripts/b.mjs", "scripts/gate.mjs"]);
});
```

The docstring of `resolved` (`import-closure.mjs:33-36`) and the file's opening comment (`import-closure.mjs:11-16`, "resolved relative to its file, as TypeScript's resolver resolves it") state the old order, and the fix pass owes them the same change.

```iadd
verdict: fixed f256ebfc
location: `apps/desktop/scripts/import-closure.mjs`, `apps/desktop/test/import-closure.test.ts`, `agentory/threads/1796278133-the-test-listing-misses-files-a-test-reaches-indirectly/changelog.md`
answer: `resolved` now takes the file a relative specifier names as written where one stands there, as Node loads it, and otherwise asks TypeScript's resolver through a host whose `fileExists` refuses each path ending in `ts.Extension.Dts`, `Dmts` or `Dcts`, so the resolver never answers with a declaration file; the file's opening comment and the docstring of `resolved` say so, and `01975f30` adds to the changelog's first item that each import is followed to the module that runs. The paste-ready fix was read against the code and not applied as written: taking the file as written closes `./a.mjs` beside `a.d.mts` or `a.mts`, but leaves TypeScript's answer for a specifier that names no file as written, so `./d` beside `d.d.ts` and `d.js`, `./lib` beside `lib/index.d.ts` and `lib/index.js`, and `./typed.mjs` beside `typed.d.mts` alone still gave the declaration file; the class, built from what makes the defect, is each answer of the resolver that is a declaration file or a source beside the file a runtime loads, and the fix covers both arms. What the replaced lines handled, read from them: a bare specifier, not followed, kept (the case "follows no bare specifier, no computed specifier…"); a relative specifier TypeScript resolves where no file stands as written, extensionless, `./x.js` for `x.ts` and a folder's index, kept (the case "follows a static import at any depth…" for `../lib/b`, and the case "resolves as TypeScript does a specifier that names no file as written…", committed green at `f64e0877` and seen red there by `agentic mutate` with the resolver's answer removed); a folder with no index, not followed, and an absolute specifier, followed, kept (the same case, red at `f64e0877` with the `isFile` check removed and with the `/` arm of `isRelative` removed, 3 mutants, 3 red); a relative specifier naming a file TypeScript does not resolve, such as a stylesheet, kept and now taken as written (the case "names a file a relative specifier names that TypeScript does not resolve…"); JSON, which TypeScript resolved to the file named and which is now taken as written, the same file; a file under a `node_modules` folder and a specifier that names no file, each not followed, kept (the case "follows no bare specifier…"); dropped: TypeScript's answer where it is a declaration file or a source beside the file named, which is the defect. The cases "follows the file a relative specifier names as written…" and "follows no declaration file where TypeScript resolves a specifier…" were red against the closure of `f64e0877` (received `a.d.mts` and `c.mts`; `d.d.ts`, `lib/index.d.ts`, `typed.d.cts` and `typed.d.mts`) and green after. `agentic mutate` over `apps/desktop/scripts/import-closure.mjs` at `f256ebfc` with `--tests "node scripts/test-in-electron.mjs test/import-closure.test.ts"`: 6 mutants, the as-written arm removed, its `isFile` check removed, the host's filter removed and each of its three extensions dropped, 6 red, none survived. The finding's `git ls-files '*.d.ts' '*.d.mts' '*.d.cts'`, run again at `01975f30`, prints nothing, and a loop over `git ls-files` found no TypeScript source beside a JavaScript file of the same name, so no listing of the tree changes. The resolver's use is the build's choice under `frame/plan.md` A17. *Scope* item 1 of `frame/design.md` still says each import "is resolved relative to its file, as TypeScript's resolver resolves it", which HEAD departs from for a file named as written and for a declaration file; that line is the framer's to fold, and the hand-back names it.
```

### 3. `test-failures.test.ts` hands a started vitest the reporter's path inside a configuration it writes, built by hand, against the rule this work adds

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/test-failures.test.ts:19`, `apps/desktop/test/test-failures.test.ts:123`, `scripts/suite-reads.mjs:64`
evidence: executed `git grep -n -E 'JSON\.stringify\((join\(|APP_DIR|TOP|REPORTER|SCRIPT|LAUNCHER|top\b)' -- .` in `apps/desktop/test` at the target; read `apps/desktop/test/test-failures.test.ts:18-19`, `apps/desktop/test/test-failures.test.ts:114-131`, `scripts/suite-reads.mjs:64`
```

Why it matters: `## Rule changes` 3 and 4 add to `docs/testing.md`: "So a case that hands a process a path inside other text takes the path from `ownPath`." *Scope*'s *Out* line on K6 says review reads each such case against that rule. `test-failures.test.ts:19` builds `REPORTER` as `join(APP_DIR, "scripts", "test-failures.mjs")`, and `:123` writes it into the `vitest.config.mjs` of a fixture tree. The launcher's vitest then loads the reporter from the repository by that path. The phase 3 record names this case under *Departures from the frame* and leaves it undeclared. Today the listing still names `test-failures.test.ts` for a change of the reporter, because the test file also imports `../scripts/test-failures.mjs`, so no run is missed at the target. But the tree breaks the rule on the day the settle writes it, and the declaration is the one thing that keeps the listing right if the import goes. The search above is spelling-based, so it is a sample: it found this one path handed inside text that is a file of the repository the process loads. The other hits are under `apps/desktop/test/`, an excluded root (`layers.test.ts:83`, `reach-guard.test.ts:102-110`), or listing inputs that no process opens (`tests-reading.test.ts:72`).

```ts
// apps/desktop/test/test-failures.test.ts:19, as LAUNCHER beside it is taken
const REPORTER = realpathSync(ownPath("apps/desktop/scripts/test-failures.mjs", __filename));
```

```js
// scripts/suite-reads.mjs:64
  "apps/desktop/scripts/test-failures.mjs": ["apps/desktop/test/gate-reruns.test.ts", "apps/desktop/test/test-failures.test.ts"],
```

The case at `test-failures.test.ts:101-104` compares `REPORTER` with the path the configuration names, `join(here, "scripts", "test-failures.mjs")` of `vitest.config.mts:51`. Today it compares it with `realpathSync(join(__dirname, ".."))` joined to the same names, so `realpathSync` keeps the comparison as it stands.

```iadd
verdict: fixed cb8703a7
answer: `REPORTER` takes the reporter's path from `ownPath("apps/desktop/scripts/test-failures.mjs", __filename)` through `realpathSync`, as `LAUNCHER` beside it does, with a comment saying why, and `scripts/suite-reads.mjs` names `apps/desktop/test/test-failures.test.ts` among that place's readers, with the comment above those entries saying a case writes the reporter's path into the configuration of a run it starts. Seen red: with the call in place and the reader not yet named, `node scripts/test-in-electron.mjs test/test-failures.test.ts` in `apps/desktop` failed at the file's load with `ownPath`'s sentence naming the file and `PATH_READERS`; with the reader named it passed 7 cases, the one comparing `REPORTER` with the configuration's reporter among them. The class was listed from what makes it: a repository path a case writes into other text is built from `__dirname`, `import.meta`, `process.cwd()`, `require.resolve` or the helpers, and `git grep -n -E '__dirname|import\.meta\.(dirname|url|filename)|process\.cwd\(\)|require\.resolve' -- .` in `apps/desktop/test` at `b485430e` printed 98 lines in 43 files; each path built from them was read through the variable that holds it (`APP_DIR`, `TOP`, `top`, `app`), and each other stands under an excluded root (`test/`, `test/fixtures/`, `dist/`, `node_modules/`), is the top itself, is a process's `cwd`, is handed to code in the case's own process, or is a path `reach-guard.test.ts` writes into its fixtures undeclared on purpose, for the guard to refuse; `test-failures.test.ts:19` was the one instance. A path spelt relative to the working folder inside text is built from none of those roots, so that part of the class is a sample. The finding's search, run again at `01975f30`, prints `layers.test.ts:83`, `reach-guard.test.ts:102`, `:103`, `:110` and `:111`, `tests-reading.test.ts:72` and `:114` and `test-failures.test.ts:127`, each under an excluded root, the top, a temporary folder or a listing input, `import-closure.test.ts:108`, a temporary folder of a case finding 2 added, and `test-failures.test.ts:124`, which now writes the path `ownPath` gave. A declaration adds no behaviour, so no mutation run is owed. `trail/phases/phase-3.md` *Departures from the frame* still says the reporter's path is built by hand, which is that phase's record as it stood and is left as it is.
```

### 4. The frame, the rule changes and the guard's opening comment say a start is refused for any environment value that names a path, and the guard reads only values the test file did not begin with

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1796278133-the-test-listing-misses-files-a-test-reaches-indirectly/frame/design.md:71`, `agentory/threads/1796278133-the-test-listing-misses-files-a-test-reaches-indirectly/frame/design.md:95`, `agentory/threads/1796278133-the-test-listing-misses-files-a-test-reaches-indirectly/frame/design.md:133`, `agentory/threads/1796278133-the-test-listing-misses-files-a-test-reaches-indirectly/frame/design.md:138`, `apps/desktop/test/reach-guard.ts:3-6`
evidence: executed `git grep -n -o -E '.{60}(environment value|environment variables names|환경 변수의 값이).{40}' -- agentory/threads/1796278133-the-test-listing-misses-files-a-test-reaches-indirectly/ apps/desktop/test/reach-guard.ts apps/desktop/test/reach-guard.test.ts` at the target; read `apps/desktop/test/reach-guard.ts:120-126`, `apps/desktop/test/reach-guard.ts:206`
```

Why it matters: *Scope* item 7 (`design.md:71`), S6 (`design.md:95`) and rule changes 3 and 4 (`design.md:133`, `:138`) state that a start is a reach where "the value of one of its environment variables" names a path, and the guard's opening comment (`reach-guard.ts:3-6`) says the same. The guard reads only the values that differ from the environment it took when the test file began (`reach-guard.ts:120-126`, with `environment: { ...process.env }` at `:206`). Phase 2 took that narrowing as a decision of the build, with good grounds: under `pnpm`, `PWD`, `INIT_CWD` and `npm_package_json` name the repository's folders on every start. The changelog says "changed environment value" and is right. No fold carried the narrowing into the frame, though: `frame/plan.md` *Judgments of the run* judges phase 2's other notes and not this one. The rule changes settle into `docs/testing.md`. A later agent who edits the guard by that rule would widen it to every value and refuse every start the suite makes under `pnpm`. The search is a sample on the fact's words. It also printed `changelog.md:7`, `phase-3.md:53` and `reach-guard.test.ts:288`, which already say "changed".

```text
frame/design.md:71, the second act of Scope item 7:
   - the start of a process whose command, one of its arguments, or a value of its environment that the environment the test file began with did not hold names a path.

frame/design.md:95, in S6:
or starts a process that names such a path in its command, an argument or an environment value the test file did not begin with.

frame/design.md:133, in rule change 3:
and the start of a process whose command, argument or an environment value the test file did not begin with names a path.

frame/design.md:138, in rule change 4:
그리고 명령이나 인자나, 테스트 파일이 시작할 때의 환경에 없던 환경 변수의 값이 경로를 짚는 프로세스의 시작입니다.

apps/desktop/test/reach-guard.ts:5-6:
// start of a process whose command, one of its arguments, or a value of its
// environment that the test file did not begin with names a path. A reach is undeclared where its
```

```iadd
verdict: fixed b0738fd3
location: `agentory/threads/1796278133-the-test-listing-misses-files-a-test-reaches-indirectly/frame/plan.md`
answer: The framer folded the frame's statements at `b485430e`: *Scope* item 7, S6 and `## Rule changes` 3 and 4 of `frame/design.md` say a start's environment counts only where a value differs from the one its variable held when the test file began, and rows A28 to A30 of `frame/plan.md` hold that choice with its grounds. `b0738fd3` rewrites the guard's opening comment, `apps/desktop/test/reach-guard.ts:3-9`, to what `started` decides: a part, split at the path delimiter, of an environment value that differs from the value its variable held when the test file began, with the `pnpm` grounds. The finding's search, run again at `01975f30`, prints `frame/design.md:71`, `:95`, `:133` and `:138`, which now say a changed value; `changelog.md:7`, `trail/phases/phase-3.md:53` and `reach-guard.test.ts:288`, which said so already; `frame/plan.md:83`, the orchestrator's row that sends the finding to the framer; and `trail/rounds/round-1.md`, the finding itself. The comment's new words fall outside the search's spelling, and `git grep -n -E 'environment (value|variable)s?( names|s names)|value of one of its environment|its environment variables' -- . ':!agentory/threads/'` at `b0738fd3` prints `reach-guard.test.ts:288` alone. A comment adds no behaviour, so no case and no mutation run is owed. The narrow set of this pass, at `d5b03b6c`, whose code is that of `b0738fd3`: `node apps/desktop/scripts/tests-reading.mjs` over the five code paths the pass changed printed 85 files; `node scripts/test-in-electron.mjs` over the 59 of layers `logic`, `process` and `pty` in `apps/desktop` passed 59 files, 976 cases, `reach-guard.test.ts` and its fixture runs through the configuration's own projects among them; `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs` over the 26 `app` files passed 24 and skipped 1, and failed 1 case, scenario 14 of `machine-dialog.test.ts`, which waited for a fourth tab, and that file alone then passed 11 cases, so it failed in one run of two, as issue #305 records under load; `pnpm run typecheck` exited 0. The `app` files ran through the launcher, as `docs/testing.md` *The runs of a work item* gives an agent, and not through `pnpm run test:app`, which phase 3's *Verified by* cell names for a change of the guard's code, since this pass changed neither the guard's code nor what the built app is built from.
```

## Confirmations

What matched: S1, S2, S4 and S5, the listing's readers. The tree case of `apps/desktop/test/tests-reading.test.ts:52-83` reads `readersReached` for each path those rows name, and its fixture case (`:151-183`) holds depth, a re-export through `mid.mjs`, the folder edge, a helper reader (S3) and a declared file that is no module. Executed: `node apps/desktop/scripts/tests-reading.mjs apps/desktop/scripts/import-closure.mjs` from the top printed `citations.test.ts`, `gate-reruns.test.ts`, `import-closure.test.ts`, `repository-gate.test.ts` and `tests-reading.test.ts`, which the phase 3 record claims, and the gate's closure reaches the listing through the now literal import of `scripts/gate-reruns.mjs:201`.

What matched: phase 3 claims a change of `apps/desktop/scripts/citing.mjs` lists 84 test files. Executed: `node apps/desktop/scripts/tests-reading.mjs apps/desktop/scripts/citing.mjs | wc -l` printed 84.

What matched: S6, the refusing arm, and the import closure's cases. Executed: `caffeinate -s -i node scripts/test-in-electron.mjs test/reach-guard.test.ts test/import-closure.test.ts` in `apps/desktop` at the target passed 2 files and 13 cases. The fixture runs cover the reads of `FS_READS` and `PROMISES_READS`, the reads through `createReadStream`, `cpSync`, `cp` and `globSync`, the starters of `STARTS`, `exec` and the promised `execFile`, and the per-file declaration in two processes and in one. The mutation runs that show each arm red are the build's claim (`trail/phases/phase-3.md`), read and not run again.

What matched: S7 and H1. `apps/desktop/test/own-repository.ts:57-64` admits a place of `PATH_READERS` or `WALK_READERS` and throws with the two sentences that name `PATH_READERS`, and `apps/desktop/test/repository-gate.test.ts:377-393` holds every place and reader of the three maps against the tree (read). `WALK_READERS` holds no place by hand (`scripts/suite-reads.mjs:114-131`, read).

What matched: G4. `scripts/suite-reads.mjs` imports `scripts/file-sizes.mjs`, which imports nothing, and `apps/desktop/scripts/citing.mjs`, which imports nothing (read). The `changes` job of `.github/workflows/check.yml:29-40` checks out the whole tree, so the import of `../apps/desktop/scripts/citing.mjs` resolves there (read).

What matched: H2, H3 and S8. `testsReading` keeps its call and its default maps (`apps/desktop/scripts/tests-reading.mjs:76-98`), and the command's entry is unchanged (`:100-103`) (read).

What matched: H4 and S10. The `screenshots` entry of `agentory/config.json:15` holds its earlier pathspecs, then `apps/desktop/src/main/` and `apps/desktop/src/daemon/chain/says.ts`, word for word. Executed: `git ls-files` over the entry's pathspecs printed `apps/desktop/src/main/window-size.ts` and `apps/desktop/src/daemon/chain/says.ts`, and no other file under `apps/desktop/src/daemon/`. So `says.ts` still stands where H4 names it after the merge of the base.

What matched: *Scope* item 4, the rename. Executed: `git grep -n -w -e SCRIPT_READERS -e ownScript -e OWN_WITHIN -e SIZE_CASE -e CITATIONS_CASE -- . ':!agentory/threads/'` at the target printed nothing (exit 1), including in the files the merge of the base brought.

What matched: *Scope* items 3 and 7 place the closure in `apps/desktop/scripts/import-closure.mjs` and the guard in `apps/desktop/test/reach-guard.ts`, and the diff puts each subject's logic there. `own-repository.ts` gains only the list of declared places the guard reads (`:17-29`), which `frame/plan.md` A19 leaves to the build (read).

What matched: every test file that calls `runsTheCheck(__filename)` stands among the readers of `pr-check` in `scripts/suite-reads.mjs:100-112` (executed `git grep -n "runsTheCheck(" -- .` in `apps/desktop/test`).

What matched: the guard sees starts through `node:child_process` alone, as `frame/plan.md` A20 scopes it, so a pty start through `node-pty` is not judged. No pty-layer case starts a pty with a repository path in the tree today (executed a search of the starts in the files whose first line is `// layer: pty`).

What matched: `gaps.md` `## Not verified` names the orchestrator for each whole run the frame gives it, S9 among them, and the cases the merge of the base brought, which the orchestrator ran at `1f9b8d01` (its spawn prompt says 4 files, 118 cases, under the refusing guard; not run again here).

One subject: `apps/desktop/test/role-bundle.test.ts` holds one describe, "the role bundle", whose cases read the files of the bundle the app ships, and this work grew it by the one import of `ownPath`.

The notice of `node scripts/file-sizes-notice.mjs --grew origin/release/v0.3.4`, run from the top at the target, named that file alone: "apps/desktop/test/role-bundle.test.ts: 868 lines, past the guide of 800, and 867 at the merge base with origin/release/v0.3.4."

A cost this round saw and does not hold as a finding: `tests-reading.test.ts` now declares each path it hands the listing, so a change of `docs/design.md`, `docs/architecture.md`, `.github/workflows/check.yml`, `apps/desktop/src/daemon/heavy-runs.ts` or `apps/desktop/src/renderer/index.html` lists that file, which takes about a minute. The listing errs toward more files, and the phase 3 record names the cost.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, `test` and `test:app`, under the refusing guard at the target, which no round runs (S9) | `gaps.md` `## Not verified` | the orchestrator, at the broad gate after the rounds |
| The build's mutation runs over `reach-guard.ts`, `own-repository.ts`, `suite-reads.mjs`, `tests-reading.mjs` and `import-closure.mjs`, read as claims and not run again | `trail/phases/phase-1.md`, `trail/phases/phase-2.md`, `trail/phases/phase-3.md` | the build's records; a later round where a fix changes those units |

## Probes

| Command | Result |
|---|---|
| `node test_tmp_closure_declaration.mjs` in the round's scratch directory, which writes `gate.mjs` importing `./a.mjs`, which imports `./b.mjs`, and calls `importClosure` before and after writing `a.d.mts` | before: `scripts/a.mjs`, `scripts/b.mjs`, `scripts/gate.mjs`; after: `scripts/a.d.mts`, `scripts/gate.mjs` (finding 2) |
| `caffeinate -s -i node scripts/test-in-electron.mjs test/reach-guard.test.ts test/import-closure.test.ts` in `apps/desktop` | exit 0: 2 files, 13 cases passed |
| `node apps/desktop/scripts/tests-reading.mjs apps/desktop/scripts/import-closure.mjs` from the top | exit 0: five test files, as above |
| `node apps/desktop/scripts/tests-reading.mjs apps/desktop/scripts/citing.mjs` from the top, counted | 84 lines |
| `node apps/desktop/scripts/tests-reading.mjs apps/desktop/test/reach-guard.ts` from the top | `citations.test.ts`, `file-sizes.test.ts`, `reach-guard.test.ts`; a module the configuration loads for a layer is the suite's harness, which *Scope*'s *Out* leaves to the broad gate's reruns |
