# Phase 1: 1797838312-the-settle-writes-the-taken-number-into-the-version-file

## What this phase found

**The units phases 2 and 3 call** (the `left to the build` row of `frame/plan.md` *Alternatives considered* on names and arguments). Both modules sit in `apps/desktop/src/daemon/`.

- `version-files-git.ts#versionAt(worktree: string, commit: string, number: string): Promise<VersionOwed>` is the call a phase 2 or 3 reader makes. It reads the key at `commit` from git's objects, then each named file, and gives what `version-files.ts#versionOwed` decides. `commit` is a commit's name that holds no line end and does not open with `-`, otherwise the answer is a refusal. It never throws: a read git fails is a refusal that says git's first line.
- `VersionOwed` is `{ is: "none" }` for no file named, `{ is: "holds" }` for every file holding the number, `{ is: "moves"; moves: VersionMove[] }` and `{ is: "refused"; says: string }`. Each `VersionMove` is `{ path, version, mode, text }`: the version the file names, the git mode to keep, and the text H2 writes. Phase 2 hashes `text` and puts it into the tree at `mode`, and Owlery's merge computes the same tree by the same call. A file that holds the number is in no move, so phase 3's sentence for a file that does not hold it names each `moves` entry (`path`, `version`) with the number, and a file that stops is already a refusal whose sentence is `stopsSays(path, version, number)`.
- `versionOwed(key, files, number)`, `fileVersion(path, at)`, `movedText(path, text, number)`, `owes(version, number)` and `versionFilesKey(text)` are the decisions on texts, and read no git. `versionFilesAt(worktree, commit)` and `fileAt(worktree, commit, path)` are the two reads of git that `versionAt` joins.
- `VERSION_FILES_KEY` and `CONFIG_FILE` are exported from `version-files.ts`.

**Choices taken from a `left to the build` row.**

- How a `.json` file's text is rewritten: `movedText` finds the one string token of the top-level `version` with a scan of the text that follows quotes and depth, and replaces that token with `JSON.stringify(number)`. Each other byte stays, so a file's indentation, key order and line end are kept. The cases read each written text back by `fileVersion` and by `JSON.parse`. Grounds: H2 states the result each reader reads, and no reader breaks on the way.
- The order of two holds is untouched here, since this phase builds none of the settle's sentences.

**Gaps of the frame, filled** (read by the framer and the round at phases 2 and 3):

- A `.json` file that names the top-level key `version` twice does not read, with a sentence that says how many times, as the key of `config.json` does for its own key twice (`topKeyCount`). `JSON.parse` keeps the last value, so a move that wrote the first would leave the file naming the other number. H2 says nothing of it.
- A file's text that opens with a byte order mark does not read as a `.json` file or as one word, since `JSON.parse` refuses it and a BOM is no part of a word. H1 names the mark for the key alone.
- The key's `unread` carries one more kind than H1's list, `git`, for a read of `config.json` that git failed or a name that gives no commit, with git's first line in its sentence. H1 lists the faults of a text, and the git read is phase 2's and 3's to refuse on.
- The order in which H1's faults are met is: parse, object, twice, value, an element that is no string or is empty, a path of a faulty form, a path written twice. The paths are checked place by place, so the fault at the lowest place is the first.
- `[]` and `null` give `{ is: "none" }`, and a `named` answer holds at least one path.
- `ls-tree --full-tree` reads each path from the top whichever folder git runs in, and a path that names a folder reads as a directory, a mode `120000` as a link, and a `commit` entry as a submodule.

**This phase departs from no `chosen` row and no handover of `frame/design.md` *Data & interfaces*.** H1, H2, H3 and H7 are built as stated, and `frame/plan.md` *Technical context* holds at HEAD.

**The places outside the policy root that state what this phase changes.** `scripts/suite-reads.mjs` names `apps/desktop/test/version-files.test.ts` among the readers of `agentory/config.json`, `apps/desktop/package.json` and `.github/workflows/owlery-inspection.yml`, which V6's case reaches by `ownFile` and `ownPath`. `docs/architecture.md` and `docs/architecture.ko.md` each gained the paragraph of the first `add` operation of `frame/design.md` *Rule changes* with its check line, before the paragraph that opens "A person settles a repository's records from the window" and its Korean twin. The second `add` has no other place to write. The phase added no line to `records-place.ts`, which `version-files.ts` imports `olderVersion`, `pinnedVersion` and `workflowText` from.

**Census of the tests that read the phase's paths.** `node apps/desktop/scripts/tests-reading.mjs scripts/suite-reads.mjs` names 647 files, the whole suite, because `apps/desktop/test/own-repository.ts` imports that script. This phase did not run them: the whole suite is the broad gate's (contract rule 2), and `gaps.md` holds the row. The command over the other paths, `agentory/config.json`, the two modules, the two test files and the two documents, named `citations.test.ts`, `file-sizes.test.ts`, `records-place-config.test.ts`, `role-bundle-shared-skills.test.ts`, `tests-reading.test.ts`, `usage-forecast.test.ts`, `usage-hold.test.ts`, and the phase's two files, and this phase ran all nine with `reach-guard.test.ts`, `reach-guard-judgment.test.ts` and `records-place-workflow-text.test.ts`.

**Runs** (each in `apps/desktop` unless it says otherwise; all at the phase's last code commit):

```
node scripts/test-in-electron.mjs test/citations.test.ts test/file-sizes.test.ts test/records-place-config.test.ts test/role-bundle-shared-skills.test.ts test/tests-reading.test.ts test/usage-forecast.test.ts test/usage-hold.test.ts test/version-files-git.test.ts test/version-files.test.ts test/reach-guard.test.ts test/reach-guard-judgment.test.ts test/records-place-workflow-text.test.ts
 Test Files  12 passed (12)
OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/version-files-git.test.ts
 Test Files  1 passed (1)
pnpm run typecheck
> tsc --noEmit
node scripts/documents-check.mjs     (at the top)
The documents' leg passed: 8 documents, each with its Korean twin.
```

The promise of V6, that the frame says where a connected repository's version stands and how code reads it, ran on the real path: the case of `version-files.test.ts` named "this repository's own version files (#1698, V6)" reads `agentory/config.json`, `apps/desktop/package.json` and `.github/workflows/owlery-inspection.yml` in the tree through `ownFile` and `ownPath`, and found both files reading the version `0.15.1-next` by the kinds `json` and `workflow`.

**Mutation claims.** `agentic mutate` broke these units of `version-files.ts`: the hold test of `owes`, its `moves` against `stops` branch, the key's checks of a path ending in `/`, of a path written twice and of the key written twice, the scan's key flag after a comma, the line end a word file keeps, the workflow kind's equality with the text the setup writes, the skip of a file that holds the number, the `none` answer for `[]`, the `.json` form's key written twice, the `.json` suffix test, the refusal of a file that does not read, and the refusal of a key that does not read. It broke these of `version-files-git.ts`: the submodule, link and directory classes, the `none` answer for an unread key, the dash guard on the commit's name, the refusal for a name that gives no commit, `--full-tree`, a read git fails inside the loop, and the answer for a path the tree lacks. It broke the three reader lists of `scripts/suite-reads.mjs` that name `version-files.test.ts`. The first call of 15 mutants left one survivor and the call on the git file left three, and each survivor was a check no input reaches or a case the run lacked: a depth test on the scan's key flag that the flag already holds (`depth === 1 && key`, removed in the code, the `if (key)` mutant then red), a path-equality test on the line `ls-tree` printed that git's own matching makes redundant (removed), `--full-tree`, which a case run from a folder of the repository now holds, and the loop's git failure, which a case that removes a blob's object now holds.

```
agentic mutate src/daemon/version-files.ts --replace 'if (version === number) return "holds";' 'if (false) return "holds";' [13 more --replace pairs] --tests "node scripts/test-in-electron.mjs test/version-files.test.ts test/version-files-git.test.ts --bail 1" --out <scratch>/mutants-vf
agentic mutate: 15 mutants, 14 red, 1 SURVIVED, 0 with no verdict (17.9s)
agentic mutate src/daemon/version-files-git.ts --replace 'if (entry === null) return' 'if (false) return' --replace '"ls-tree", "-z", "--full-tree", commit, "--", path' '"ls-tree", "-z", commit, "--", path' --replace 'return { is: "refused", says: failedSays(path, error) };' 'continue;' --tests "node scripts/test-in-electron.mjs test/version-files.test.ts test/version-files-git.test.ts --bail 1" --out <scratch>/mutants-vg2
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (5.0s)
agentic mutate src/daemon/version-files.ts --replace 'if (key) {' 'if (true) {' --tests "node scripts/test-in-electron.mjs test/version-files.test.ts --bail 1" --out <scratch>/mutants-vf4
red: the cases failed against the mutation (exit 1) (2.0s)
agentic mutate ../../scripts/suite-reads.mjs --replace [the three reader lists, each without version-files.test.ts] --tests "node scripts/test-in-electron.mjs test/version-files.test.ts --bail 1"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (3.5s)
```

The first run of the git file's nine mutants printed `agentic mutate: 9 mutants, 6 red, 3 SURVIVED` before the changes named above.

**No `seen red` claim**: every case of this phase is a case of a unit the phase adds, shown red by the mutation claims above.

**Not available in this run**: the `Fast checks` key is absent from `agentory/config.json`, so no such command ran, and the repository holds no linter or formatter for `apps/desktop` that a command of its scripts names.
