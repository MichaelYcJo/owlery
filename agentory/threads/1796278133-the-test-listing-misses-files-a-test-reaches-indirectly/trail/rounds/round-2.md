# Review round 2: 1796278133-the-test-listing-misses-files-a-test-reaches-indirectly

```iadd
target: 56704c15, fixes 4fafe07d..56704c15
```

This is a verifying round. Its code is the diff of the fix pass since round 1's target, `git diff 4fafe07d..56704c15 -- apps scripts`: `apps/desktop/scripts/import-closure.mjs`, `apps/desktop/test/import-closure.test.ts`, `apps/desktop/test/reach-guard.ts`, `apps/desktop/test/test-failures.test.ts` and `scripts/suite-reads.mjs`. The range holds no merge of the base, and `origin/release/v0.3.4` stands at `8c20a720`, which the branch already holds. The records a later step acts on were read whole at `56704c15`: `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md` and `changelog.md`, with the diff of each since `4fafe07d`. No `agentory/parity.json` is declared, and `agentory/config.json` holds no `File length` key.

Carried from round 1 and not established again: where each subject lives (the closure in `import-closure.mjs`, the guard in `reach-guard.ts`, the maps in `scripts/suite-reads.mjs`), and the build's mutation runs over the units no fix changed. Each verdict below was reached on the code at `56704c15`.

## Findings

None. The round found no defect in the fix diff, and each close of round 1 holds.

## Confirmations

```iadd
confirms: round-1#1
```
What holds: `## Rule changes` 5 and 6 of `frame/design.md` change the clause that names `apps/desktop/scripts/citations.mjs` to name `apps/desktop/scripts/citing.mjs`, in `docs/testing.md` and in `docs/testing.ko.md`, as the finding's blocks wrote them. Each `from:` text still stands in the policy root, so the settle finds it. Executed: `git grep -n -F` on each `from:` text over `docs/` at `56704c15` printed `docs/testing.md:109` and `docs/testing.ko.md:109`. The Grounding row and H1's *Read by* cell now cite rule changes 1, 5 and 6 and 1 to 6 (read, `frame/design.md:9`, `:106`).

```iadd
confirms: round-1#2
```
What holds: `resolved` (`apps/desktop/scripts/import-closure.mjs:41-50`) takes the file a relative specifier names as written where a file stands there. Otherwise it asks TypeScript's resolver through a host whose `fileExists` refuses `.d.ts`, `.d.mts` and `.d.cts`, so no declaration file is followed. The orchestrator asked whether this keeps every input the replaced lines handled. The replaced lines were `ts.resolveModuleName(specifier, from, OPTIONS, ts.sys)` with the specifier's own path as the fallback. Read against them, each kind of input keeps its result, except the one the finding named:
- a bare specifier is refused before either arm (`:42`);
- a relative specifier that names no file as written goes to the resolver as before: an extensionless name, `./x.js` for `x.ts`, a folder's index, a folder with no index;
- a stylesheet and a JSON file named as written are the same file as before;
- an absolute specifier takes the same arms;
- a file under a `node_modules` folder and a specifier that names no file are refused after either arm (`:48-49`), as before;
- a name the resolver answered with a declaration file or a source beside the file named now gives the module, which is the defect the finding named.

The host spreads `ts.sys`, so the resolver keeps its `realpath`, `directoryExists` and `readFile`.

Executed: the probe of `## Probes` ran both closures, `4fafe07d`'s and `56704c15`'s, over a script that imports a symbolic link to a module and a module under a linked folder. Both gave the same closure. Both follow the link's own path, where Node runs the target's path and resolves the target's imports from its folder, so the fix changed nothing for a link. The tree tracks no symbolic link and no declaration file, and no two tracked modules share a name apart from their extension. Executed: `git ls-files -s` filtered to mode `120000`, `git ls-files '*.d.ts' '*.d.mts' '*.d.cts'`, and the tracked module names with their extensions cut and `uniq -d` all printed nothing. So no listing of the tree differs from what Node runs.

Executed: the fix's three new cases and the four earlier ones pass at `56704c15` (`caffeinate -s -i node scripts/test-in-electron.mjs test/import-closure.test.ts test/test-failures.test.ts` in `apps/desktop`: 2 files, 14 cases). Their being seen red against `f64e0877`, and the six mutants of `agentic mutate` that each failed, are the fix pass's claims, read and not run again. The answer's list names each kind above, and the list is whole. One kind stays as the resolver gives it: a name with no extension where a TypeScript source and a JavaScript module of that name stand side by side. The resolver takes the source, and so does esbuild, which bundles `settle-main.ts`. Node's `require` takes the module, and Node's ESM refuses the name. The runtimes do not agree on which file runs, and the tree holds no such pair, so this is not held as a finding.

```iadd
confirms: round-1#3
```
What holds: `REPORTER` comes from `ownPath("apps/desktop/scripts/test-failures.mjs", __filename)` through `realpathSync`, as `LAUNCHER` beside it does (`apps/desktop/test/test-failures.test.ts:19-20`). `scripts/suite-reads.mjs` names `apps/desktop/test/test-failures.test.ts` among that place's readers, and `ownPath` throws for a reader the map does not name (`apps/desktop/test/own-repository.ts:57-64`, read). Executed: `node apps/desktop/scripts/tests-reading.mjs apps/desktop/scripts/test-failures.mjs` from the top printed `citations.test.ts`, `gate-reruns.test.ts` and `test-failures.test.ts`. The comparison of `REPORTER` with the path the configuration names passes in the narrow run above.

The orchestrator asked about the close's class. The close lists the hand-built paths from four roots, `__dirname`, `import.meta`, `process.cwd()` and `require.resolve`, and from the helpers. It calls the paths spelt relative to the working folder inside text a sample. That description is right: a path can also come from a process's output, and that root is open. This round sampled it. Executed: `git grep -n -E 'show-toplevel|INIT_CWD|process\.env\.PWD'` in `apps/desktop/test` printed `chain-command-setup.test.ts:87` and `chain-command-stages.test.ts:142`, each a top of a temporary repository, and `pty.test.ts:156` and `:163`, a fixture value `/Users/x/owlery`. None of them is a repository path handed to a process.

```iadd
confirms: round-1#4
```
What holds: the guard's opening comment (`apps/desktop/test/reach-guard.ts:3-9`) says a start counts a part, split at the path delimiter, of an environment value that differs from the value its variable held when the test file began, with the `pnpm` grounds. `started` decides exactly that (`reach-guard.ts:123-127`: `value !== began[name] ? value.split(delimiter)`, with `environment: { ...process.env }` at `:209`). *Scope* item 7, S6 and `## Rule changes` 3 and 4 of `frame/design.md` say the same, and `frame/plan.md` A28 to A30 hold the choice (read).

What matched: the orchestrator's fold at `56704c15` makes *Scope* item 1 say only that each import "is resolved relative to its file" (`frame/design.md:57`). The code still holds that, and the resolver's options stay a `left to the build` choice under `frame/plan.md` A17. The changelog's new clause, that each import "is followed to the module that runs, never to a declaration file beside it", holds for the tree as it stands, which tracks no symbolic link. No other record a later step acts on states the old order. Executed: `git grep -n -i -E "as TypeScript('s resolver)? resolves|TypeScript's resolver" -- .` printed `frame/plan.md:84` (the fold's own row), round 1's record, the comments of `import-closure.mjs`, which describe the new order, and the name of the first case of `apps/desktop/test/import-closure.test.ts:33`.

That name, "each resolved as TypeScript resolves it", still states the old order for the case's `./a.mjs` and `./again.mjs`, which are now taken as written. The case holds S1 and its assertions still hold, and the name is read only by whoever next edits the case, so this round names the stale name and opens no finding.

One subject: `apps/desktop/test/role-bundle.test.ts` holds one describe, "the role bundle", whose cases read the files of the bundle the app ships; the fix range does not change it, and this work grew it by the one import of `ownPath`.

The notice of `node scripts/file-sizes-notice.mjs --grew origin/release/v0.3.4`, run from the top at `56704c15`, named that file alone: "apps/desktop/test/role-bundle.test.ts: 868 lines, past the guide of 800, and 867 at the merge base with origin/release/v0.3.4."

This round leaves nothing open. What comes due is the orchestrator's: its runs on the real path, then the broad gate, `test` and `test:app` under the refusing guard (S9 and the rows of `gaps.md` `## Not verified`), in the order `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives them, and then the inspector's spawn.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, `test` and `test:app`, at `56704c15`, beyond the two files this round ran; the fix pass's `app` run failed scenario 14 of `machine-dialog.test.ts` once, which passed alone | `gaps.md` `## Not verified`; round 1's finding 4 close | the orchestrator, at the broad gate after the rounds |
| The fix pass's mutation run over `import-closure.mjs` at `f256ebfc` (6 mutants, 6 red) and the cases seen red against `f64e0877`, read as claims and not run again | round 1's finding 2 close | the fix pass's record; a later round where a fix changes the unit |

## Probes

| Command | Result |
|---|---|
| `node test_tmp_closure_symlink.mjs` in the round's scratch directory, which writes `scripts/gate.mjs` importing `./link.mjs`, a link to `../other/real.mjs`, and `./sub/x.mjs`, with `sub` a link to `../lib`, then calls `importClosure` of `4fafe07d` and of `56704c15` and runs the script with Node | both closures: `scripts/b.mjs`, `scripts/gate.mjs`, `scripts/link.mjs`, `scripts/sub/x.mjs`, `scripts/sub/y.mjs`; Node printed `node ran other/b.mjs` and `node ran lib/y.mjs`; exit 0 |
| `caffeinate -s -i node scripts/test-in-electron.mjs test/import-closure.test.ts test/test-failures.test.ts` in `apps/desktop` | exit 0: 2 files, 14 cases passed |
| `node apps/desktop/scripts/tests-reading.mjs apps/desktop/scripts/test-failures.mjs` from the top | exit 0: `citations.test.ts`, `gate-reruns.test.ts`, `test-failures.test.ts` |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.3.4` from the top | exit 0: the one line quoted above |
