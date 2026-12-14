# Review round 2: 1797233419-a-daemon-reads-its-files-from-inside-the-apps-folder

```iadd
target: 4e319397e, fixes 62bd4a2af..4e319397e
```

This is a verifying round. It reviewed the branch's own commits since round 1's target, `493c644c3`, `7c704adac`, `9ef825d30`, `1376cf841` and `4e319397e`. The merge `4f99d4dc1` shows no resolution of its own (`git show 4f99d4dc1` prints no diff), so the round reviewed none of the text it brought in from the base. It held this work against the merged tree, whose `apps/desktop/package.json` reads version 0.8.0. In this record `<scratch>` is this round's scratch folder outside the repository, and `<fix scratch>` the scratch folder of the fix pass of round 1.

Carried from round 1, not established again: where the copy's units stand in `apps/desktop/src/main/daemon-files.ts`, the readers of a build that `frame/design.md` *Grounding* lists under **Read and measured at `6d3193b3c` for round 1's findings**, and round 1's break of the reading of `script` in `apps/desktop/src/daemon/discovery.ts`, which the `paired` line below stands on. Round 1's finding 2 was closed `deferred #1271`. It stands deferred, and #1271 holds it. This round does not write it up again.

## Findings

### 1. A value in a test names a product made by another company, which the repository's rules forbid

```iadd
severity: must
kind: unforeseen defect
location: `apps/desktop/test/daemon-files-starts.test.ts:119`
evidence: executed `git grep -n -i -w <name> -- ':!agentory'` at the target, which printed this line alone, and `git grep -n -i -w <name> origin/release/v0.8.0 -- ':!agentory'`, which printed nothing; read `CLAUDE.md` *Framing and research*, the rule that opens "No other product is named in this repository or its tracker"
```

Here `<name>` stands for the product the constant's third field named at `4e319397e`, which this record does not write. Why it matters: the constant `QUARANTINE` of the case of S11 reads `"01c1;6b0e4dd7;<name>;1B05CFE4-3B3A-4BC6-81A7-722FAAD761AD"`. Its third field is the name of the program that downloaded the file, and here that is a web browser made by another company. `CLAUDE.md` *Framing and research* says that no other product is named in this repository, and the product named here is not one Owlery runs or works with. The base names it nowhere, so this work adds the only place it is named. The case does not need that value. It writes the attribute onto the stand-in files with `xattr -w` and then reads that the copy carries none, so any text in the third field holds the same fact.

This round found it outside the fix diff. It reached the case through the `gated` line of `case-candidates.mjs`. Phase 1's commit `dcd349f21` wrote the line. Round 1 judged whether the case should stand, and did not read the value.

```ts
  // The form of the value the files of an app installed from a downloaded `.dmg` carry, as the frame's probe read it on
  // 2026-12-14, with the name of the program that downloaded the image replaced.
  const QUARANTINE = "01c1;6b0e4dd7;a browser;1B05CFE4-3B3A-4BC6-81A7-722FAAD761AD";
```

The `git grep` above lists every place the tree names the product. It is a search on one spelling, so the fix pass also reads the comment above the constant and the work item's records, which the same search over `agentory/threads/1797233419-a-daemon-reads-its-files-from-inside-the-apps-folder` found clean.

```iadd
verdict: fixed 3b1cbae81
answer: The finding holds: the constant's third field named another company's browser, which `CLAUDE.md` *Framing and research* forbids. `QUARANTINE` now reads `01c1;6b0e4dd7;a browser;1B05CFE4-3B3A-4BC6-81A7-722FAAD761AD`, and the comment above it says the program's name was replaced. The case writes the value with `xattr -w` and reads that the copy carries no attribute, so it holds the same fact, and no red is owed for a change of a value it does not read: `node scripts/test-in-electron.mjs test/daemon-files.test.ts test/daemon-files-starts.test.ts` at `3b1cbae81` printed `Test Files  2 passed (2)`. The finding's `git grep -n -i -w <name> -- ':!agentory'` run again prints no tracked line, and the same search over the work item's records prints only round 2's own quotation of the line.
```

### 2. The `copyHash` case for one hash from two folders holds nothing that the other `copyHash` cases do not already hold

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/daemon-files.test.ts:408`, `apps/desktop/test/daemon-files.test.ts:393`
evidence: read `apps/desktop/test/daemon-files.test.ts:380-412`, `apps/desktop/test/daemon-files-app.test.ts:209-215`, `agentory/threads/1797233419-a-daemon-reads-its-files-from-inside-the-apps-folder/frame/design.md:133`
regression: round-1#1
```

Why it matters: the unit is the `copyHash` cases of `daemon-files.test.ts`, which `9ef825d30` added for round-1#1. S14's *Verifiable how* cell asks for one case for each kind of difference, one case showing that the hash reads no byte of `daemon.js`, and one showing that two folders of the same files give one hash. The fix put the third fact into every row of the `it.each` at `:393` as well, as the row's first assertion, `expect(hashOf(changed)).toBe(hashOf(standInApp(one)))`, before the row makes its change. That is where the defect came from. So the case at `:408`, "gives one hash for two stand-in app folders of the same files at two places", asserts what each of the eight rows already asserts. Its other assertion, the 64 hexadecimal characters, is also the first assertion of the case at `daemon-files-app.test.ts:212`, which calls `copyHash` too. A mutant that the case at `:408` fails on fails a row or that case as well. By `agents/proofer.md` *Each new test is read against its group*, a case that covers nothing beyond its group is a `should`.

The fix keeps S14's cell as it stands. The case at `:408` keeps the fact of the same files at two places. Each row compares the hash of one folder before and after its change, which is what the row is named for.

```ts
  it.each<[string, (app: string, base: string) => void]>([
    // the eight rows, as they stand
  ])("changes with %s", (_what, change) => {
    const base = folder();
    const app = standInApp(base);
    const before = hashOf(app);
    change(app, base);
    expect(hashOf(app)).not.toBe(before);
  });
```

The row "a byte of a module the app reaches through a symbolic link" writes under `base/store`, which the folder `app` of the same `base` links to, so it keeps its fact with one folder.

```iadd
verdict: fixed 3b1cbae81
answer: The finding holds: each `it.each` row's first assertion held the fact of the case "gives one hash for two stand-in app folders…". Applied as given: each row now builds one stand-in folder, reads its hash, makes its change and asserts the hash differs, under the name "changes with %s"; the symbolic-link row writes under `base/store`, which that folder links to. The case of two places keeps that fact alone. Seen red: `agentic mutate src/main/daemon-files.ts --timeout 1800` with seven mutants (reads `daemon.js`; reads no bytes; reads no path; skips `ws`; reads `ws` alone; reads `chain.js` alone; hashes each member by its absolute path, which only the case of two places can catch) and `--tests "node scripts/test-in-electron.mjs test/daemon-files.test.ts -t copyHash"` printed `agentic mutate: 7 mutants, 7 red, 0 SURVIVED, 0 with no verdict (246.7s)`.
```

## Confirmations

```iadd
confirms: round-1#1
```
What holds: a package whose chain command, role bundle or modules differ from another package's has another `daemon.js`, so it no longer runs the other package's copy. `apps/desktop/build.mjs:82-95` builds `daemon.js` last and writes at its head `copyHash` of the output's `chain.js` and `bundle` and of the building machine's modules of `OUTSIDE_MODULES`. `apps/desktop/src/main/daemon-files.ts:46-63` hashes each folder's path, each file's path and length, and each file's bytes, in name order. It follows links as `copyTree` does and leaves `daemon.js` out. `buildOf`, `wholeCopy`, `mayRun` and the checks of `package.ts` read the script's SHA-256 as before, so no reader of a build changed. Both steps that write into the bundle run before the hash is read. Executed: `diff -rq role-bundle dist/bundle` in `apps/desktop` printed 11 lines, the five definitions the models step rewrites and the stage agents the second step adds, so a hash read before either step would differ from the one in the built script, and the case at `daemon-files-app.test.ts:210` would fail on it. The fix replaced no mechanism, since the copy is still named by the build of `daemon.js`. The defect is no race, and the close names no `recurs:` line. The close's mutation run (`<fix scratch>/mutate-hash.txt`: 6 mutants, 6 red, none survived) and its `agentic red` of `build.mjs` (`<fix scratch>/red-app.txt`, red at the `toContain` of the hash) were read as claims, and their outputs say what the close says. A mutation score shows the unit is tested, not that it is safe. Executed: the `copyHash` cases passed in this round's run of `test/daemon-files.test.ts`, and `test/daemon-files-app.test.ts` passed with `dist/` built from the target. The correction row of `frame/plan.md` *Judgments of the run* dated 2026-12-15 limits the hash to the files of the building machine's `node_modules`, and the build follows that row.

```iadd
confirms: round-1#3
```
What holds: both `check:` operations of `frame/design.md` *Rule changes* (`:158`, `:163`) name `apps/desktop/test/daemon-files-starts.test.ts` and `apps/desktop/test/daemon-files-app.test.ts`. The claim the fold added to the rule's `to`, that the build writes a hash of the copy's other files into the daemon's script, is held by the case at `daemon-files-app.test.ts:210`, in a file that line names. Read.

What matched: the change still does what the issue asks, and the fix diff takes nothing from it. `daemon.json`'s `build` is the SHA-256 of the script the daemon runs, and the built daemon started from a copy opens a pane, launches a role session with the copy's bundle and runs the copy's chain command once the stand-in app folder is removed or replaced. Executed: `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-files-app.test.ts` in `<root>/apps/desktop`, 3 cases passed. `README.md` *Install* and `README.ko.md` *설치* now name 0.8.0, the version of the merged tree, as *Scope* item 8 asks. Round 1's nit is answered.

What matched: what worked before still works. The fix changes the daemon's script by one comment line at its head, `banner` of `build.mjs:93`, built with the options it had. The script's `external` list is `OUTSIDE_MODULES`, whose four names are the ones the literal list held. An app started from a checkout still starts from `dist/daemon.js`. Read `apps/desktop/build.mjs:82-95` and `git show 9ef825d30 -- apps/desktop/build.mjs`. Executed: the narrow run of `test/daemon-files.test.ts`, `test/daemon-files-starts.test.ts` and `test/discovery.test.ts`, 37 cases passed.

What matched: the fix diff touches no seam that a break is owed for. It splits no module, and it removes, moves and narrows no case. It moves the daemon's build step within `build.mjs`, and the run of `diff -rq` above shows that the case at `daemon-files-app.test.ts:210` fails if that step is put back before the bundle steps.

What matched: `node scripts/file-sizes-notice.mjs --grew origin/release/v0.8.0` named no file. No file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines.

What matched: the case candidate `gated` at `apps/desktop/test/daemon-files-starts.test.ts:121`, `it.runIf(process.platform === "darwin")`, stands. The case writes and reads `com.apple.quarantine` with macOS's `xattr`, which only macOS has, and the copy the attribute matters for is made on macOS alone. Finding 1 is about the constant the case writes, not about whether the case stands.

What matched: the case candidate `paired` of `apps/desktop/test/discovery.test.ts:44` and `:57`, at 14 of 20 shared title words, stands. The first case asserts the `build` field's three states and never a `script`. The second asserts the `script` field's three states. Round 1's break of the reading of `script` failed the second case alone (carried).

## Nits

| What differs | Location |
|---|---|
| The changelog says that "an app never runs an earlier package's copy whose `daemon.js` happened to match its own". The correction row of `frame/plan.md` *Judgments of the run* dated 2026-12-15 says the hash reads the building machine's `node_modules`, so two packages built from the same files on one machine, whose packager copied those modules differently, share one build and one copy. A reader of the pull request body takes no other step either way. | `agentory/threads/1797233419-a-daemon-reads-its-files-from-inside-the-apps-folder/changelog.md:5` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The built-app files with the `build.mjs` of `9ef825d30`. `docs/testing.md` *The runs of a work item* has a fix pass that changes what the built app is built from run `OWLERY_BACKGROUND=1 pnpm run test:app` at its end. The fix pass's outputs show only `test/daemon-files-app.test.ts` of that layer, and so does this round's run. No record of the work item names the batch as not run. This round does not need the batch: the script differs by a comment at its head, the package's `package:verify` started the built app (`<fix scratch>/verify.txt`, read), and the work item's first broad gate runs every built-app file. | `apps/desktop/build.mjs` | the orchestrator, at its broad gate |
| `pnpm run typecheck` at the fix pass's commits. `docs/testing.md` asks a fix pass to run it once, no output of the fix pass shows it, and contract rule 2 keeps it from this round. | `apps/desktop/src/main/daemon-files.ts`, `apps/desktop/test/daemon-files.test.ts`, `apps/desktop/test/daemon-files-app.test.ts` | the orchestrator, at its broad gate |
| Whether the fix pass's hand-back labelled the suite `unverified`. No record of the work item holds the hand-back. | `agentory/threads/1797233419-a-daemon-reads-its-files-from-inside-the-apps-folder/trail/rounds/round-1.md`, the close of finding 1 | the orchestrator |
| `package` and `package:verify` at the target. This round read the fix pass's outputs of both at `1376cf841`, whose code is the target's, and did not build a package. | `apps/desktop/src/package/package.ts` | the orchestrator, in its runs on the real path |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/daemon-files.test.ts test/daemon-files-starts.test.ts test/discovery.test.ts` in `<root>/apps/desktop` | 3 files, 37 cases passed. |
| `node scripts/test-in-electron.mjs test/daemon-files.test.ts` in `<root>/apps/desktop` | 1 file, 29 cases passed. |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-files-app.test.ts` in `<root>/apps/desktop` | 1 file, 3 cases passed, the case of the built daemon's script among them, with `dist/` built by the run from the target. |
| `diff -rq role-bundle dist/bundle` in `<root>/apps/desktop` | 11 lines: five definitions differ and the stage agents stand in `dist/bundle` alone, so both steps of `build.mjs` that write into the bundle change what the hash reads. |
| `git grep -n -i -w <name> -- ':!agentory'` at `<root>`, and the same at `origin/release/v0.8.0` | One line at the target, `apps/desktop/test/daemon-files-starts.test.ts:119`, and none at the base (finding 1). |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.8.0` at `<root>` | No file grew past the guide of 800 lines. |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.8.0` at `<root>` | Two lines: `gated` at `apps/desktop/test/daemon-files-starts.test.ts:121`, and `paired` of `apps/desktop/test/discovery.test.ts:44` and `:57`. Each is judged under `## Confirmations`. |
