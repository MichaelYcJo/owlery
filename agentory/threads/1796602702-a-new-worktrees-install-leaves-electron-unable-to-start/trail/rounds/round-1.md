# Review round 1: 1796602702-a-new-worktrees-install-leaves-electron-unable-to-start

```iadd
target: 6d2951f6 against origin/release/v0.5.0
```

The round reviewed the branch at `6d2951f6` against `origin/release/v0.5.0` at `788d64d4`. That commit is also the branch's merge base, so the range holds no merge of the base. The round read the work item's records whole at the target, issue #619 with its one comment, and every hunk of the diff. It also read the launcher `apps/desktop/scripts/test-in-electron.mjs` whole, `apps/desktop/scripts/suite-turn.mjs` where the launcher calls it, `apps/desktop/scripts/layers.mjs#filesByLayer`, `apps/desktop/test/own-repository.ts`, the install steps of `.github/workflows/check.yml` and `.github/workflows/package.yml`, `.worktreesetup`, the daemon's `worktreesRoot` (`apps/desktop/src/daemon/worktrees.ts:29`), and Electron 45.3.3's own `index.js`, `install.js` and `package.json` under `node_modules/.pnpm`. This is the first round, so no fact was carried from an earlier round: each fact below was opened at the target. `agentory/parity.json` is not declared, so no parity comparison ran.

`node scripts/file-sizes-notice.mjs --grew origin/release/v0.5.0` printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines since the merge base. So the round judges no file's subjects for it. The chain check printed no notice at a line of `frame/design.md`.

## Findings

### 1. No case holds that the launcher refuses before it takes the machine's turn

```iadd
severity: should
kind: promise not shown
location: `apps/desktop/test/installed-electron.test.ts:105-131`
evidence: executed `node scripts/test-in-electron.mjs test/installed-electron.test.ts test/test_tmp_before_turn.test.ts test/suite-turn.test.ts test/tests-reading.test.ts test/reach-guard.test.ts` in `apps/desktop` of a scratch clone of `6d2951f6`; read `apps/desktop/test/installed-electron.test.ts:105-109`, `apps/desktop/scripts/suite-turn.mjs:257-266`, `apps/desktop/scripts/layers.mjs:32`, `apps/desktop/scripts/test-in-electron.mjs:133-166`
```

Why it matters: S4 of `frame/design.md` promises that the launcher "exits 1, takes no turn, starts no vitest and downloads nothing", and H1 states the same order for its readers: the sentence and the exit come "before it takes the machine's turn". The code keeps the promise. `electronProblem` is the first call of `main()` (`test-in-electron.mjs:137`), and `suiteTurn` comes at line 164. But no case holds the turn part. A later edit that moves the check and the `require("electron")` below the turn passes every case of the file. A refused run would then first wait for another run's turn, possibly for minutes, before it named the missing binary.

The three launcher cases cannot see the turn, for two reasons. First, `launch` passes the run's own environment, which holds the held-turn mark `OWLERY_TEST_TURN=held` that the launcher gives vitest (`suiteEnvironment`, `test-in-electron.mjs:80`), and `suiteTurn` returns at once on that mark (`suite-turn.mjs:259`). Second, `launcherTree` makes no `test/` folder, so `filesByLayer` throws and `suiteTurn` takes no turn there either (`suite-turn.mjs:261-264`, `layers.mjs:32`).

The build disclosed the gap. `gaps.md` `## Not done` says "a check moved after the turn and the temporary folder would pass them" and that "a case would need a port that the turn's holder listens on". `trail/phases/phase-2.md` line 24 says the same. A port is not needed. The probe below ran a launcher that removes the mark, gives the turn a port that is no port number and selects a `pty` file. The launcher as it stands wrote the sentence alone. A copy with the check and the `require` moved after `suiteTurn` first wrote "held starts without the machine's turn: port no port could not be bound (ERR_SOCKET_BAD_PORT)." So that case tells the two orders apart. The probe made no case of the repository: it stays in the scratch clone. The fix pass writes the case and shows it red as contract rule 15 asks.

```ts
// apps/desktop/test/installed-electron.test.ts, a fourth case of "the launcher before it loads Electron"
it("writes the sentence before it takes the machine's turn, in a run that would take one", () => {
  const pkg = electronPackage();
  const { launcher, top } = launcherTree(pkg.folder);
  // A word that selects a `pty` file makes the run heavy, and a port that is no port has the turn write its own line to the error output.
  mkdirSync(join(top, "apps", "desktop", "test"));
  writeFileSync(join(top, "apps", "desktop", "test", "held.test.ts"), "// layer: pty\n");
  const { OWLERY_TEST_TURN: _held, ELECTRON_OVERRIDE_DIST_PATH: _override, ...rest } = process.env;
  void _held;
  void _override;
  const run = spawnSync(process.execPath, [launcher, "held"], { encoding: "utf8", env: { ...rest, ELECTRON_RUN_AS_NODE: "1", OWLERY_TEST_TURN_PORT: "no port" } });
  expect([run.status, run.stderr]).toEqual([1, `${electronProblem({}, () => pkg.index, "")}\n`]);
});
```

Once the case stands, the fix pass removes the first bullet of `gaps.md` `## Not done`, which then no longer holds.

```iadd
verdict: fixed 6dd72e91
answer: Wrote the case as the finding gave it, in `apps/desktop/test/installed-electron.test.ts`, and checked that it reads as the finding says before taking it (the launcher's `launch` carries `OWLERY_TEST_TURN=held`, and `launcherTree` makes no `test/` folder). Shown red with only the guard it names changed: an `await suiteTurn(...)` call put before the check in `main()` of `test-in-electron.mjs` made it fail, and its failing line is the turn's own, `held starts without the machine's turn: port no port could not be bound (ERR_SOCKET_BAD_PORT).` ahead of the sentence; the edit was taken back by hand and the launcher is as it stood. The first bullet of `gaps.md` `## Not done` is removed in the same pass. The fix adds a case and no unit, and no mechanism is replaced. `trail/phases/phase-2.md` line 24 still says no case holds the order, which was true at `df0dd3dae` and is false at HEAD: `installed-electron.test.ts`'s case "writes the sentence before it takes the machine's turn, in a run that would take one" holds it.
```

### 2. The command the sentence names breaks where the package's folder holds a space

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/scripts/installed-electron.mjs:26`, `apps/desktop/test/installed-electron.test.ts:50`, `apps/desktop/test/installed-electron.test.ts:61`
evidence: executed `node test_tmp_quote.mjs` in the round's scratch folder; executed `git grep -n -e "node <the package" -e "restore them with" -e "restore it with" 6d2951f6 -- apps agentory/threads/1796602702-a-new-worktrees-install-leaves-electron-unable-to-start`; read `apps/desktop/scripts/installed-electron.mjs:26-32`, `apps/desktop/src/daemon/hooks.ts:99-102`
```

Why it matters: S4 and S5 promise a sentence that "names the command that restores them". A person or an agent copies that command into a shell. `installed-electron.mjs:26` writes it as `node ${join(folder, "install.js")}` with the path bare. The probe made a package under a folder named `My Projects` and ran the command the sentence named. Node failed with `Error: Cannot find module '<tmp>/My'`, because the shell split the path at the space. A checkout under such a folder is ordinary on macOS: a repository folder whose name holds a space, or a home folder synced to iCloud under `Library/Mobile Documents`. The daemon's worktrees stand under `<root>/<repository's folder name>/` (`worktrees.ts:93-104`), so a repository folder with a space gives every work item's worktree one. The daemon already quotes every path it writes into a command line, with `shellQuote` (`apps/desktop/src/daemon/hooks.ts:100`). The launcher's module is a `.mjs` run by plain Node and cannot import that TypeScript file, so it needs the same three lines of its own.

The search above printed the statements of the command's form. In the code there are the module's two sentences (lines 30 and 32), which both use `restore`, and the two cases that pin them (`installed-electron.test.ts:50`, `:61`). In the records there are `frame/design.md` S4, `frame/plan.md`'s `chosen` row and `changelog.md` line 6, and the phase record. Each record writes the command as `node <the package's folder>/install.js`. A quoted path is still that command, so no record's reader acts otherwise, and the fix owes no record a change. The search covers these spellings only, and is a sample under contract rule 12.

Precondition: the command is read by a POSIX shell (sh, bash or zsh), which is what the app's people run on macOS. A single-quoted word holds every character but `'`, which the replacement closes, escapes and reopens.

```js
// apps/desktop/scripts/installed-electron.mjs, above `electronProblem`
/** `value` as one word of a POSIX shell's command line, whatever it holds, as `src/daemon/hooks.ts#shellQuote` writes it. */
function shellWord(/** @type {string} */ value) {
  return `'${value.replace(/'/g, `'\\''`)}'`;
}

// line 26
const restore = `node ${shellWord(join(folder, "install.js"))}`;
```

```ts
// apps/desktop/test/installed-electron.test.ts, line 50
expect(electronProblem({}, () => pkg.index, pkg.top)).toBe(`Electron cannot start, because path.txt and dist/ are missing in ${pkg.folder}, where Electron's download did not run or did not finish; restore them with \`node '${pkg.folder}/install.js'\`.`);

// line 61
`Electron cannot start, because the binary ${pkg.folder}/dist/Electron.app/Contents/MacOS/Electron, which ${pkg.folder}/path.txt names, is missing under dist/ in ${pkg.folder}, where Electron's download did not run or did not finish; restore it with \`node '${pkg.folder}/install.js'\`.`,
```

The first launcher case builds its expected sentence from `electronProblem` itself, and the second reads only the binary's path, so neither changes.

```iadd
verdict: fixed 6dd72e91
answer: Applied the paste-ready fix after reading it against the code: `shellWord` in `apps/desktop/scripts/installed-electron.mjs` is a body of a module the tree holds and adds a private helper whose name the round gave and `src/daemon/hooks.ts#shellQuote` has in TypeScript, a unit the frame does not name but one only a script in plain Node can hold, so I took it as a part the fix names whole and name it here for the orchestrator. It is read by a POSIX shell, as the finding's precondition says. The two pinned sentences and a third case (a folder `My Projects/it's`, whose sentence reads `'.../My Projects/it'\''s/install.js'`) were seen red against the old code (`names a missing path.txt...`, the new quoting case and `names the binary path.txt names...` failed on the bare path), then green. `agentic mutate` over `shellWord` ran 3 mutants (no escape of the quote, double quotes as the wrapper, `"` in place of `'` in the pattern), 3 red, 0 SURVIVED. The command that lists the places of the form, `git grep -n -e "node <the package" -e "restore them with" -e "restore it with"`, was run again at HEAD with the broader `-e "install.js"`: it prints the module's `restore` line, the cases that pin it, `changelog.md` line 6 (changed to the quoted form), and `frame/design.md` S4, `frame/plan.md` rows and the phase records, which write `node <the package's folder>/install.js` as the command's form and a quoted path is still that command, so they stand; `trail/phases/phase-2.md` line 17 states the sentence at `df0dd3dae` with the bare path, which HEAD changes to the quoted one. The search is a sample, as the finding says. The read of the range ran at `e8b4fcdf`: `agentic range agentory/threads/1796602702-a-new-worktrees-install-leaves-electron-unable-to-start --from 6d2951f6 --out fix-1/range.md --fix-pass` printed `range: 6d2951f6f8f9defc9e6c69c8808172dc3ba6b26b..cc34a2c9ad1d72bf5559c87a73f09c21c43454b4`, `wrote: fix-1/range.md, 311 lines` and `bound: 40 lines, printed hunks cut at it: 0`, and the four frame files and `routing.md` as not printed whole with no hunk of theirs in the range. I read the file to line 311 (a later commit, `e8b4fcdf`, adds one row to `gaps.md` `## Not verified` that the file does not hold; I read that hunk by `git diff`). The statements HEAD leaves standing: `frame/design.md` S4 and S5 and `frame/plan.md`'s `chosen` row of the command write `node <the package's folder>/install.js`, which the quoted path still is; `trail/phases/phase-2.md` lines 17 and 24 state the sentence's bare path and the missing case at `df0dd3dae`, which HEAD changes and which a phase record states at its own commit. The part the sample did not reach: other sentences that name the command in words other than `install.js`.
```

## Confirmations

What matched: *Scope* item 1 and H2. `apps/desktop/package.json:9` reads `install-electron && electron-rebuild --only node-pty`. `install-electron` is the `bin` of Electron's package for `install.js`, and pnpm links it into `apps/desktop/node_modules/.bin`, since `electron` is a dependency of `apps/desktop` (`apps/desktop/package.json:53`). `install.js` exits 1 where the download or the extraction fails (`install.js:52-56`), and `&&` passes that exit to pnpm. A `pnpm install --frozen-lockfile` of a scratch clone of `6d2951f6` with no `node_modules` exited 0, printed `apps/desktop postinstall$ install-electron && electron-rebuild --only node-pty`, and left the package with `path.txt` naming `Electron.app/Contents/MacOS/Electron` and its `dist/` (executed). That is S1. The round did not repeat S2 and S3, which phase 1 labels executed.

What matched: *Scope* items 2 and 3, H1 and the `chosen` rows of the module and the command. `electronProblem` (`installed-electron.mjs:17-34`) judges as Electron's own `index.js` judges (`index.js:25-50`). It checks nothing under a non-empty `ELECTRON_OVERRIDE_DIST_PATH`, reads a missing or empty `path.txt` as no binary, and otherwise checks `dist/<path.txt>`. The launcher only wires the module in: it resolves without loading (`require.resolve`), writes the sentence to the error output and exits 1 before `require("electron")`, the run's folder, the turn and vitest (`test-in-electron.mjs:136-142`). The subject's logic stands in its own module, as the frame placed it (read).

What matched: S7, with the folder the sentence names. The repository's top is `join(root, "..", "..")` from `apps/desktop`, and the third launcher case pins it against a tree whose launcher stands at `apps/desktop/scripts` (read, `installed-electron.test.ts:126-130`).

What matched: `## Removes`. `electron` left `pnpm.onlyBuiltDependencies` (`package.json`). The launcher's download at its first run is gone, because nothing loads Electron's `index.js` where the binary is missing. Both READMEs state the install downloads the binary. A search of the tree at the target for the old sentence, `install.js`, `install-electron`, `onlyBuiltDependencies` and `approve-builds`, outside the work item's records, printed no other statement of how Electron's binary arrives (executed, `git grep` at `HEAD`).

What matched: the new and changed cases pass. `installed-electron.test.ts`, `suite-turn.test.ts`, `tests-reading.test.ts` and `reach-guard.test.ts` passed in the scratch clone, together with the probe file: 5 files and 46 cases (executed). `scripts/suite-reads.mjs` names each case that copies a launcher script by its path, which `ownPath` requires (`own-repository.ts`).

What matched: the build's `seen red` claims for the module, read against the cases. Each mutant phase 2 names changes a string or a branch that a case pins exactly: `toBe` on both sentences of a missing file, `toBeNull` on the override, the throw on another lookup failure, and the exact sentence and empty standard output of the launcher cases. The round did not run the mutants again.

What matched: the records a later step acts on. `routing.md`, *Scope*, *User scenarios & acceptance*, *Data & interfaces*, `## Rule changes`, `## Removes`, the `chosen` and `left to the build` rows, *Phases* with Status cells `72d38e42d` and `df0dd3dae`, *Overlap with the release*, *Operational impact*, *Judgments of the run*, `frame/questions.md`, the rows of `gaps.md` `## Not verified` and `changelog.md` state what the target does (read). Each `## Not verified` row names the orchestrator and the act it answers by, as the *Verified by* cells give the broad run and the hosted install to it.

Two comments read wider than the code. Neither is a finding, because only whoever edits the file next reads them. `launcherTree`'s docstring says "as the package `pkg` names", and its parameter is `electron` (`installed-electron.test.ts:92`). `scripts/suite-reads.mjs:66` says "A case copies the launcher with the modules it imports", and two cases now copy it: `suite-turn.test.ts` and `installed-electron.test.ts`.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The launcher with #977's refusal of an empty list of files in place. #977 has not merged into the base at this target, so the order the plan's `left to the build` row leaves open (the check before or after that refusal) is not read with both changes standing | `apps/desktop/scripts/test-in-electron.mjs#main`, after the merge of the base that brings #977 | The round that reads that merge of the base, as `frame/plan.md` *Overlap with the release* says this work's rounds read the launcher with both changes in place |
| The whole suite, the repository-wide lint and the typecheck. The suite stays `unverified`, as the phases labelled it, and the label is honest: `gaps.md` `## Not verified` names the files no phase ran and gives them to the orchestrator | the work item's whole diff | The orchestrator, at its broad run (`skills/implement/orchestration.md` *Orchestrator: the order inside a ticket*) |
| An install whose Electron download goes over the network, its time and its failure on a hosted runner | the install steps of `.github/workflows/check.yml` | The orchestrator, from the pull request's `check` run, as `gaps.md` `## Not verified` row 2 gives it |

## Probes

| Command | Result |
|---|---|
| `pnpm install --frozen-lockfile` at the top of a scratch clone of `6d2951f6` with no `node_modules`, through the session's heavy-command lock | exited 0. Its output holds `apps/desktop postinstall$ install-electron && electron-rebuild --only node-pty`, and Electron's package then held `path.txt` (`Electron.app/Contents/MacOS/Electron`) and `dist/` |
| `node scripts/test-in-electron.mjs test/installed-electron.test.ts test/test_tmp_before_turn.test.ts test/suite-turn.test.ts test/tests-reading.test.ts test/reach-guard.test.ts` in `apps/desktop` of that clone, through the lock | 5 files passed, 46 cases. The probe `test_tmp_before_turn.test.ts` ran the launcher without `OWLERY_TEST_TURN`, with `OWLERY_TEST_TURN_PORT=no port`, the word `held` and a tree holding `test/held.test.ts` of the layer `pty`, on a package with no `path.txt`. The launcher as it stands exited 1 with the sentence alone on its error output. A copy with the check and `require("electron")` moved after `suiteTurn` exited 1 with "held starts without the machine's turn: port no port could not be bound (ERR_SOCKET_BAD_PORT)." before the sentence (finding 1) |
| `node test_tmp_quote.mjs` in the round's scratch folder | the clone's `electronProblem`, on a package under a folder named `My Projects`, named `node <tmp>/My Projects/node_modules/electron/install.js`; running that command through the shell failed with `Error: Cannot find module '<tmp>/My'` (finding 2) |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.5.0` in the worktree | exited 0, and named no file past the guide that the change grew |
