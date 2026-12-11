# Phase 1: 1796865002-dead-useless-and-duplicated-cases-stand

## What this phase found

**The frame holds, as its one correction row corrects it.** The row corrects G10 and *Scope* item 5, which phase 1 does not read: phase 1 reads no case of #1166. The build stands on H1, *Scope* items 1 and 2, and A1 to A3 as written, judged against `frame/design.md` and `frame/plan.md` at `81cd74fe`.

**The lister's lines after H1's fields (the `left to the build` row on the fields of a line).** Each field is apart by a tab, and each field has its whitespace collapsed to one space. A case is named as `<path>:<line>` and then its title. The lines take these forms:
- `gated`, the case or the group, then the gate's text from the chain's start through the gate, such as `it.skipIf(OFF)` or `it.todo`.
- `unreached`, `export`, the helper as `<path>:<line>`, then the export's name. A default export is named `default`.
- `unreached`, `file`, then the test file's path.
- `unasserted`, then the case.
- `paired`, `bodies`, the count of tokens as `<n> tokens`, then each case of the group in the order of its file's path and its line.
- `paired`, `titles`, then `equal` or the words both titles hold over the words either holds as `<both>/<either>`, then the two cases.

The lines are sorted by their UTF-16 code units. Phases 2 and 3 and the proofer read these forms. The case of A2 in `apps/desktop/test/case-candidates.test.ts` holds them.

**How a title is cut into words (the `left to the build` row on a title's words).** A title is lowered in case and split at each character that is neither a letter nor a digit. Each word is of three characters or more, and a word is counted once. The share of words is read only where both titles hold four words or more, as G2's prototype read it. Equal titles are paired at any length. Two titles are compared only where they share a word among the first of each title's words, in the order of how few titles hold each word. The count taken from the front of that order is as many as can be missed with seven tenths still met. A probe ran a copy of the lister at `e3d66042` over this repository, with every word of each title in place of that front, and the copy printed the same bytes as the lister. Phase 3 reads the lines, and no program reads the cut.

**The units, one module (the `left to the build` row on the units).** Every method stands in `apps/desktop/scripts/case-candidates.mjs`, and no file stands beside it. `candidates(texts)` takes the texts by their paths, so a case hands it a tree with no folder. `main` reads the tree, and `wordsOf` is exported for its own case.

**The layer of `apps/desktop/test/case-candidates.test.ts` is `logic` (the `left to the build` row on the layer).** Its cases call the lister in their own process, and they write and read files under a temporary folder. One case reads the repository through `ownPath`, as `apps/desktop/test/file-sizes.test.ts`, a `logic` file, does.

**The declarations of `scripts/suite-reads.mjs` (the `left to the build` row on the declarations).** The case of A2 runs `main` at the repository's top. `main` reads each file of code under `apps/desktop/scripts` and `scripts`, and `apps/desktop/vitest.config.mts`. So `PATH_READERS` gained the places `apps/desktop/scripts` and `scripts` with that test file as their reader, and the reader joined the entry of `apps/desktop/vitest.config.mts`. Every test file reaches `scripts/suite-reads.mjs` through `apps/desktop/test/own-repository.ts`. So `node apps/desktop/scripts/tests-reading.mjs` named every test file for the phase's paths, all 455, and the phase ran them all (below). A later phase that changes `scripts/suite-reads.mjs` meets the same listing. A change under `apps/desktop/scripts` or `scripts` now also lists `apps/desktop/test/case-candidates.test.ts`, a `logic` file of about 2.4 s.

**Decisions taken while writing the code, each judged against `frame/design.md` *Scope* item 2 and H1.**
- `true`, `false` and `null` are literals for `bodies`, since *Scope* item 2 sets aside "each literal". G2's prototype kept them as tokens. So the lister prints 59 groups of 170 cases, where G2 counted 47 groups of 122 cases. The count stays under twice G2's count, the bound past which `frame/plan.md` *Phases* has phase 3 say so before it reads.
- The tokens of a body are the parse's leaves. So the text of a template counts as a literal, and a comment counts as no token. The program parses no comment of a `.ts` file into a node. A check that skipped such nodes stood in the code until its mutant survived, and the phase removed it (below).
- A case is a call of `it` or `test` imported from vitest, by any alias or through vitest imported whole, in a test file or a helper. Helpers such as `apps/desktop/test/repositories-cases.ts` define cases, and *Scope* item 1 reads each test file and helper. A call of `bench` is no case and no group.
- A relative import is followed to a file of the read texts. The path is tried as written, then with `.js` or `.mjs` turned to `.ts` or `.mts`, then with `.ts` added. An import of a package names no file. Every helper of the tree is a `.ts` file. So an import without an extension of a `.mts` or a `.mjs` helper, or of a folder's `index.ts`, is not followed, and that helper's exports would print as `unreached`.
- `unreached` reads exports the way the tree writes them. A destructured export is read by each name it binds, which G2's prototype did not do. So two exports the prototype missed are printed: `_repo` of `apps/desktop/test/repositories-cases.ts` and `_unsent` of `apps/desktop/test/view-fixtures.ts`. A named default export is printed as `default`, where the prototype printed `setup` of `apps/desktop/test/app-build.ts`. An `export *` of a helper names nothing, and it takes every export of the module it names.
- `unreached` for a test file follows the test file's imports through every file of `apps/desktop/test`, around a cycle. It counts a call of `ownPath` or `ownFile` in any file it reaches as a reach of the repository.
- H1 gives one exit code, 1, both to a file the lister cannot read and to a parse with a syntax error. In both cases the lister prints no candidate. `apps/desktop/scripts/limits.mjs` gives 2 to the first. The lister follows H1.

**For phase 3.** The lister prints a pair that names this phase's own test file: `paired`, `titles`, `13/18`, `apps/desktop/test/case-candidates.test.ts:305`, the case on the syntax error, with `apps/desktop/test/limits.test.ts:450`. The two cases hold two commands' exit codes.

**What the lister printed on the real path, by method.** `node apps/desktop/scripts/case-candidates.mjs` ran from the repository's top at `5e8c960d`. It exited 0 and wrote nothing to its error stream. It printed 279 lines:
- `gated`: 42 lines.
- `unreached`: 69 lines of `export` and 3 of `file`: `apps/desktop/test/running-case-mark.test.ts`, `apps/desktop/test/slowed-page-setting.test.ts` and `apps/desktop/test/timer-bounds.test.ts`.
- `unasserted`: 19 lines.
- `paired`: 59 lines of `bodies`, 170 cases in all, and 87 of `titles`, 7 of them `equal`.

The run took 2.2 s of wall time, beside the phase's run of the suite.

**Each new case seen red.** Each case of `apps/desktop/test/case-candidates.test.ts` was run alone in `apps/desktop` against a mutant of the guard its title names, at `5e8c960d`. Each command ran from the worktree's top, and its `--cwd` was typed as the worktree's absolute path to `apps/desktop`. Each command is written below with that path from the top, a form one run of the eleventh command also took red. Each command, then the last line it printed:

```
agentic mutate apps/desktop/scripts/case-candidates.mjs --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/case-candidates.test.ts --testNamePattern 'prints as .gated. each case'" --replace '"skip", "todo", "only"' '"skip", "only"'
red: the cases failed against the mutation (exit 1) (1.7s)
```

```
agentic mutate apps/desktop/scripts/case-candidates.mjs --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/case-candidates.test.ts --testNamePattern 'prints as .unreached. each export'" --replace 'if (names.has("*")) continue;' ''
red: the cases failed against the mutation (exit 1) (1.7s)
```

```
agentic mutate apps/desktop/scripts/case-candidates.mjs --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/case-candidates.test.ts --testNamePattern 'prints as .unreached. each test file'" --replace '(source !== undefined && reaches(source)) || ' ''
red: the cases failed against the mutation (exit 1) (1.8s)
```

```
agentic mutate apps/desktop/scripts/case-candidates.mjs --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/case-candidates.test.ts --testNamePattern 'prints as .unasserted. each case'" --replace 'new Set(["expect", "assert"])' 'new Set(["expect"])'
red: the cases failed against the mutation (exit 1) (1.7s)
```

```
agentic mutate apps/desktop/scripts/case-candidates.mjs --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/case-candidates.test.ts --testNamePattern 'by .bodies. each group'" --replace 'ts.isTemplateLiteralKind(at.kind) || ' ''
red: the cases failed against the mutation (exit 1) (1.7s)
```

```
agentic mutate apps/desktop/scripts/case-candidates.mjs --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/case-candidates.test.ts --testNamePattern 'by .titles. each pair'" --replace 'both * whole >= part * either' 'both * whole > part * either'
red: the cases failed against the mutation (exit 1) (1.7s)
```

```
agentic mutate apps/desktop/scripts/case-candidates.mjs --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/case-candidates.test.ts --testNamePattern 'cuts a title into its runs'" --replace 'title.toLowerCase()' 'title'
red: the cases failed against the mutation (exit 1) (1.7s)
```

```
agentic mutate apps/desktop/scripts/case-candidates.mjs --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/case-candidates.test.ts --testNamePattern 'prints the same lines, sorted'" --replace 'lines: lines.sort(byUnits)' 'lines'
red: the cases failed against the mutation (exit 1) (1.7s)
```

```
agentic mutate apps/desktop/scripts/case-candidates.mjs --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/case-candidates.test.ts --testNamePattern 'whose title is no literal'" --replace 'ts.isStringLiteral(title) || ts.isNoSubstitutionTemplateLiteral(title)' 'ts.isStringLiteral(title)'
red: the cases failed against the mutation (exit 1) (1.6s)
```

```
agentic mutate apps/desktop/scripts/case-candidates.mjs --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/case-candidates.test.ts --testNamePattern 'folder outside .fixtures/.'" --replace ' && !path.startsWith(`${FIXTURES}/`)' ''
red: the cases failed against the mutation (exit 1) (1.7s)
```

```
agentic mutate apps/desktop/scripts/case-candidates.mjs --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/case-candidates.test.ts --testNamePattern 'prints nothing and exits 0 over a folder'" --replace 'if (statSync(at).isFile()) {' 'if (false) {'
red: the cases failed against the mutation (exit 1) (1.8s)
```

```
agentic mutate apps/desktop/scripts/case-candidates.mjs --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/case-candidates.test.ts --testNamePattern 'each file whose parse gives a syntax error'" --replace 'if (unparsed.length > 0) return 1;' 'if (unparsed.length > 0) return 0;'
red: the cases failed against the mutation (exit 1) (1.7s)
```

```
agentic mutate apps/desktop/scripts/case-candidates.mjs --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/case-candidates.test.ts --testNamePattern 'names a place it cannot read'" --replace 'so no candidate is listed: ${' 'so: ${'
red: the cases failed against the mutation (exit 1) (1.8s)
```

```
agentic mutate apps/desktop/scripts/case-candidates.mjs --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/case-candidates.test.ts --testNamePattern 'over this repository.s own suite'" --replace 'if (statSync(at).isFile()) {' 'if (false) {'
red: the cases failed against the mutation (exit 1) (3.8s)
```

Each run printed `Tests  1 failed | 13 skipped (14)`, and its failing case was the one its pattern names.

**The mutants of every unit of the module.** One `agentic mutate` call in the worktree's top ran 93 mutants at `998b1176`, one `--replace` pair each, against the whole file. The file is `apps/desktop/scripts/case-candidates.mjs`, the cases ran in `apps/desktop` with `--tests "node scripts/test-in-electron.mjs test/case-candidates.test.ts"`, and the pairs cover each unit: `treeTexts`, `candidates`, `parsed`, `vitestNames`, `chainOf`, `ends`, `calledName`, `sitesOf`, `asserts`, `resolved`, `importsOf`, `exportsOf`, `bound`, `reaches`, `unreached`, `shapeOf`, `pairedBodies`, `pairedTitles`, `wordsOf` and `main`, with the constants `GATES`, `SHARE` and `FEWEST_WORDS`. Its `--cwd` is written from the top as above. The command, then its last line:

```
agentic mutate apps/desktop/scripts/case-candidates.mjs --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/case-candidates.test.ts" \
 --replace ' && !path.startsWith(`${FIXTURES}/`)' '' \
 --replace 'entry.isFile() && CODE.test(path) &&' 'entry.isFile() &&' \
 --replace 'if (statSync(at).isFile()) {' 'if (false) {' \
 --replace 'if (unparsed.length > 0) return { lines: [], unparsed };' '' \
 --replace 'code.filter((path) => path.startsWith(`${TEST}/`))' 'code' \
 --replace 'const cases = sites.filter((site) => CASES.has(site.function));' 'const cases = sites;' \
 --replace 'site.body !== undefined && !asserts(site.body)' 'site.body !== undefined && asserts(site.body)' \
 --replace 'return { lines: lines.sort(byUnits), unparsed: [] };' 'return { lines, unparsed: [] };' \
 --replace 'program.getSyntacticDiagnostics(source).length === 0' 'true' \
 --replace 'statement.moduleSpecifier.text !== "vitest"' 'statement.moduleSpecifier.text !== "vitest/config"' \
 --replace 'if (bindings !== undefined && ts.isNamespaceImport(bindings)) wholes.add(bindings.name.text);' '' \
 --replace 'if (CASES.has(original) || GROUPS.has(original)) names.set' 'names.set' \
 --replace 'const original = (element.propertyName ?? element.name).text;' 'const original = element.name.text;' \
 --replace 'names.set(element.name.text, original)' 'names.set(original, original)' \
 --replace 'else if (ts.isTaggedTemplateExpression(at)) at = at.tag;' '' \
 --replace '(ts.isCallExpression(parent) || ts.isPropertyAccessExpression(parent)) && parent.expression === call' 'ts.isPropertyAccessExpression(parent) && parent.expression === call' \
 --replace '(ts.isCallExpression(parent) || ts.isPropertyAccessExpression(parent)) && parent.expression === call' 'ts.isCallExpression(parent) && parent.expression === call' \
 --replace 'ends(node) && node.arguments.length > 0' 'ends(node)' \
 --replace 'if (!wholes.has(start.text)) return names.get(start.text);' 'if (!wholes.has(start.text) || true) return names.get(start.text);' \
 --replace 'return CASES.has(name) || GROUPS.has(name) ? name : undefined;' 'return name || undefined;' \
 --replace 'export const GATES = new Set(["skip", "todo", "only", "fails", "skipIf", "runIf"]);' 'export const GATES = new Set(["todo", "only", "fails", "skipIf", "runIf"]);' \
 --replace 'export const GATES = new Set(["skip", "todo", "only", "fails", "skipIf", "runIf"]);' 'export const GATES = new Set(["skip", "only", "fails", "skipIf", "runIf"]);' \
 --replace 'export const GATES = new Set(["skip", "todo", "only", "fails", "skipIf", "runIf"]);' 'export const GATES = new Set(["skip", "todo", "fails", "skipIf", "runIf"]);' \
 --replace 'export const GATES = new Set(["skip", "todo", "only", "fails", "skipIf", "runIf"]);' 'export const GATES = new Set(["skip", "todo", "only", "skipIf", "runIf"]);' \
 --replace 'export const GATES = new Set(["skip", "todo", "only", "fails", "skipIf", "runIf"]);' 'export const GATES = new Set(["skip", "todo", "only", "fails", "runIf"]);' \
 --replace 'export const GATES = new Set(["skip", "todo", "only", "fails", "skipIf", "runIf"]);' 'export const GATES = new Set(["skip", "todo", "only", "fails", "skipIf"]);' \
 --replace '? called : gateLink' '? gateLink : gateLink' \
 --replace 'called !== undefined && ts.isCallExpression(called)' 'called !== undefined' \
 --replace 'ts.isStringLiteral(title) || ts.isNoSubstitutionTemplateLiteral(title)' 'ts.isStringLiteral(title)' \
 --replace 'ts.isStringLiteral(title) || ts.isNoSubstitutionTemplateLiteral(title)' 'ts.isNoSubstitutionTemplateLiteral(title)' \
 --replace 'title: collapsed(' 'title: (' \
 --replace 'ts.isArrowFunction(argument) || ts.isFunctionExpression(argument)' 'ts.isArrowFunction(argument)' \
 --replace '(body).body,' '(body),' \
 --replace 'const ASSERTIONS = new Set(["expect", "assert"]);' 'const ASSERTIONS = new Set(["expect"]);' \
 --replace 'const ASSERTIONS = new Set(["expect", "assert"]);' 'const ASSERTIONS = new Set(["assert"]);' \
 --replace 'if (ts.isCallExpression(node)) {' 'if (ts.isIdentifier(node) && ASSERTIONS.has(node.text)) found = true; if (ts.isCallExpression(node)) {' \
 --replace 'if (!specifier.startsWith(".")) return null;' '' \
 --replace 'path.replace(/\.(m?)js$/u, ".$1ts")' 'path.replace(/\.js$/u, ".ts")' \
 --replace 'path.replace(/\.(m?)js$/u, ".$1ts")' 'path' \
 --replace ', `${path}.ts`]' ']' \
 --replace '  return path;
}' '  return null;
}' \
 --replace 'clause?.name === undefined ? [] : ["default"]' '[]' \
 --replace 'if (bindings !== undefined && ts.isNamespaceImport(bindings)) names.push("*");' '' \
 --replace 'names.push(...bindings.elements.map((element) => (element.propertyName ?? element.name).text));' 'names.push(...bindings.elements.map((element) => element.name.text));' \
 --replace 'clause.elements.map((element) => (element.propertyName ?? element.name).text) : ["*"]' 'clause.elements.map((element) => element.name.text) : ["*"]' \
 --replace 'clause.elements.map((element) => (element.propertyName ?? element.name).text) : ["*"]' 'clause.elements.map((element) => (element.propertyName ?? element.name).text) : []' \
 --replace 'node.expression.kind === ts.SyntaxKind.ImportKeyword || ' '' \
 --replace '(ts.isIdentifier(node.expression) && node.expression.text === "require")' 'false' \
 --replace 'add(node.argument.literal, ["*"]);' '' \
 --replace 'if (target !== null) found.push' 'found.push' \
 --replace 'if (ts.isExportAssignment(statement)) found.push(["default", statement]);' 'if (ts.isExportAssignment(statement)) found.push();' \
 --replace 'found.push([element.name.text, element]);' 'found.push([(element.propertyName ?? element.name).text, element]);' \
 --replace 'ts.SyntaxKind.DefaultKeyword' 'ts.SyntaxKind.AsyncKeyword' \
 --replace 'found.push(...bound(declaration.name).map(' 'found.push(...bound(declaration.name).slice(0, 1).map(' \
 --replace 'ts.isOmittedExpression(element) ? [] : bound(element.name)' 'bound(/** @type {ts.BindingElement} */ (element).name)' \
 --replace 'const REACHES = new Set(["ownPath", "ownFile"]);' 'const REACHES = new Set(["ownPath"]);' \
 --replace 'const REACHES = new Set(["ownPath", "ownFile"]);' 'const REACHES = new Set(["ownFile"]);' \
 --replace 'if (ts.isCallExpression(at) && ts.isIdentifier(at.expression)' 'if ("expression" in at && ts.isIdentifier(/** @type {any} */ (at).expression)' \
 --replace 'if (target !== path) for' 'for' \
 --replace 'tested.filter((each) => !TEST_FILE.test(each))' 'tested' \
 --replace 'if (names.has("*")) continue;' '' \
 --replace 'if (!names.has(name)) lines.push' 'lines.push' \
 --replace 'reaching.set(path, false);' '' \
 --replace 'if (known !== undefined) return known;' '' \
 --replace '(source !== undefined && reaches(source)) || ' '' \
 --replace '!target.startsWith(`${TEST}/`) || reachesOut(target)' 'reachesOut(target)' \
 --replace '!target.startsWith(`${TEST}/`) || reachesOut(target)' '!target.startsWith(`${TEST}/`)' \
 --replace 'tested.filter((each) => TEST_FILE.test(each))' 'tested' \
 --replace 'if (at.kind >= ts.SyntaxKind.FirstJSDocNode && at.kind <= ts.SyntaxKind.LastJSDocNode) return;' '' \
 --replace 'if (at.kind === ts.SyntaxKind.SyntaxList) return;' '' \
 --replace 'if (ts.isIdentifier(at) || ts.isPrivateIdentifier(at)) tokens.push("I");' 'if (ts.isIdentifier(at)) tokens.push("I");' \
 --replace 'ts.isLiteralKind(at.kind) || ' '' \
 --replace 'ts.isTemplateLiteralKind(at.kind) || ' '' \
 --replace ' || at.kind === ts.SyntaxKind.TrueKeyword' '' \
 --replace ' || at.kind === ts.SyntaxKind.FalseKeyword' '' \
 --replace ' || at.kind === ts.SyntaxKind.NullKeyword' '' \
 --replace 'if (site.body === undefined) continue;' '' \
 --replace '.filter(({ sites }) => sites.length > 1)' '.filter(({ sites }) => sites.length >= 1)' \
 --replace 'count: tokens.length' 'count: tokens.length + 1' \
 --replace 'for (let j = i + 1; j < same.length; j++)' 'for (let j = i; j < same.length; j++)' \
 --replace 'export const FEWEST_WORDS = 4;' 'export const FEWEST_WORDS = 3;' \
 --replace 'if (was.title === site.title) continue;' '' \
 --replace 'if (both * whole >= part * either)' 'if (both * whole > part * either)' \
 --replace 'words.size - needed + 1' 'words.size - needed' \
 --replace '[...words].sort(order)' '[...words]' \
 --replace 'export const SHARE = [7, 10];' 'export const SHARE = [3, 4];' \
 --replace 'title.toLowerCase()' 'title' \
 --replace '/[^\p{L}\p{N}]+/u' '/[^\p{L}]+/u' \
 --replace 'word.length >= SHORTEST_WORD' 'word.length > SHORTEST_WORD' \
 --replace 'so no candidate is listed: ${' 'so: ${' \
 --replace 'if (unparsed.length > 0) return 1;' 'if (unparsed.length > 0) return 0;' \
 --replace 'does not parse, so no candidate is listed.' 'does not parse.' \
 --replace 'for (const line of lines) out(`${line}\n`);' ''
agentic mutate: 93 mutants, 92 red, 1 SURVIVED, 0 with no verdict (295.5s)
```

At HEAD the pair of mutant 69 no longer matches, since `5e8c960d` removed its line, and `agentic mutate` refuses a call that holds it. So a run of the batch again leaves that pair out. The mutant that survived, mutant 69, removed the skip of JSDoc nodes in `shapeOf`. A probe showed that the program parses no JSDoc node in a `.ts` file. So `5e8c960d` removed the skip, and with it the check no input distinguishes. The cases passed again and the lister's output over the tree was unchanged.

Before the batch, the build removed or pinned each guard that no input distinguished: a filter of code in `candidates`, a check for `node_modules`, the conditions in `sitesOf` and `ends` that the chain makes true, the early returns of the walks, `posix.normalize` and four of the five endings tried after an import's path. These changes are at `deed6125` and `998b1176`. Mutants were not run on the type guards that only narrow `noUncheckedIndexedAccess`, such as `start === undefined` in `calledName`. Nor on the tie-break of the order of words in `pairedTitles`, since prefix filtering finds every pair under any one order of the words.

**The suite commands of the phase.** All ran in `apps/desktop` at `5e8c960d`. `pnpm run typecheck` exited 0. No case of the layers `process`, `daemon` or `pty` changed, so no slowed run is owed.

The phase's paths are `apps/desktop/scripts/case-candidates.mjs`, `apps/desktop/test/case-candidates.test.ts` and `scripts/suite-reads.mjs`. For them, `node apps/desktop/scripts/tests-reading.mjs` printed all 455 test files, the built-app files among them. So the run took each of them, in one launcher run, with `OWLERY_BACKGROUND=1` for the built-app files. `<list>` is a file of the 455 paths the listing printed, each written from `apps/desktop`. The command, then a line of its counts, then its last line:

```
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs $(cat <list>)
      Tests  2 failed | 5346 passed | 16 skipped (5364)
  app: 101.9 s across, 479.8 s of files 6 at once, a bound of 80.0 s and 22.0 s above it; the last to start test/memory.test.ts at 279.1 s, the longest test/line-comments-view.test.ts, 36.7 s
```

Two files failed, in one case each, and the phase changed neither:
- `test/chain-pull-request.test.ts`, the case "commits at once the person's change in the work item's view to the merge". It asserted a call of `gh pr merge` and received none, and the file ran 78.6 s against the `daemon` layer's budget of 60 s.
- `test/daemon-work-items-archive-panes.test.ts`, the case "archives a work item whose pane runs only where the archive names the pane". Its replay held no text printed before the archive.

A run of `agentic mutate` on `test/case-candidates.test.ts`, the eleventh command above, started during the whole run. It writes its mutant into the module, so the module may have held the mutant while the whole run read it. So the three files that read the module were run again with the two that failed:

```
node scripts/test-in-electron.mjs test/chain-pull-request.test.ts test/daemon-work-items-archive-panes.test.ts test/case-candidates.test.ts test/citations.test.ts test/file-sizes.test.ts
      Tests  69 passed (69)
```

Each of the two files thus failed in one run of two. The change reaches them only through the declarations of `scripts/suite-reads.mjs`, which no case of either reads. They are named here for the broad gate, and not chased.
