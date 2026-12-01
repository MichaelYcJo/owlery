# Review round 1: 1796129241-a-load-flake-reruns-the-whole-broad-gate

```iadd
target: 21d29bd6 against origin/release/v0.3.2
```

The round reviewed this work item's own diff, `git diff origin/release/v0.3.2...21d29bd6`. The merge base is `5e71528b`, the base's tip, so no merge of the base stands in the range (executed: `git merge-base --is-ancestor origin/release/v0.3.2 HEAD`, and `git log origin/release/v0.3.2` names `5e71528b` at its tip). This is the first round, so no fact is carried from an earlier round. Every fact below was re-established at the target. The probes ran in a `git clone --no-local` of the worktree at `21d29bd6` under the round's scratch directory, whose `node_modules` and `apps/desktop/node_modules` were links to the worktree's.

## Findings

### 1. The gate passes over a failing file whose fixture or whose layer's setup module under `apps/desktop/test/` the change holds

```iadd
severity: must
kind: promise not shown
location: `scripts/gate-reruns.mjs:47-48`, `scripts/gate-reruns.mjs:235-253`, `apps/desktop/test/gate-reruns.test.ts:195-216`
evidence: executed `node apps/desktop/scripts/tests-reading.mjs apps/desktop/test/fixtures/basics-shell.sh`, `node apps/desktop/scripts/tests-reading.mjs apps/desktop/test/terminal-pane.ts`, `node apps/desktop/scripts/tests-reading.mjs apps/desktop/test/fixtures/printer.sh`, `node apps/desktop/scripts/tests-reading.mjs apps/desktop/test/app-build.ts`, `node apps/desktop/scripts/tests-reading.mjs apps/desktop/test/process-guard.ts`, each at the clone's top; read `apps/desktop/test/terminal-pane.ts:18`, `apps/desktop/test/memory.ts:13`, `apps/desktop/vitest.config.mts:13-15`, `apps/desktop/vitest.config.mts:26`, `apps/desktop/vitest.config.mts:38`, `docs/testing.md:50`, `frame/design.md:61`, `frame/plan.md:70`
```

Why it matters: S3 promises that a failing file does not run alone where the change holds "a path under `apps/desktop/test/`" that the file reads (`frame/design.md:61`). The rule this work adds to `docs/testing.md` says the same: the gate passes over a file only where the work changed no "test file or helper under `apps/desktop/test/` that it reads" (`frame/design.md:86`). The gate reads "reads" through the listing alone (`scripts/gate-reruns.mjs:243-253`), and the listing follows imports. Two kinds of path under `apps/desktop/test/` reach a case by no import, so the gate places no reader on them and passes over the file.

- **Scripts and data under `fixtures/`, which a case runs or reads where they stand** (`docs/testing.md:50`: "A script under `apps/desktop/test/fixtures/` runs where it stands"). `apps/desktop/test/terminal-pane.ts:18` runs `fixtures/basics-shell.sh` as the shell of its panes, and `terminal-basics.test.ts`, the built-app file of #411 that G10 names, imports `terminal-pane.ts`. The listing over `apps/desktop/test/terminal-pane.ts` printed `terminal-basics.test.ts` among six files. The listing over `apps/desktop/test/fixtures/basics-shell.sh` printed `apps/desktop/test/file-sizes.test.ts` alone. Over `fixtures/printer.sh`, which `apps/desktop/test/memory.ts:13` runs, it printed the same single file.
- **The modules `apps/desktop/vitest.config.mts` loads for a layer.** `test/app-build.ts` is the `globalSetup` of the `app` project (`apps/desktop/vitest.config.mts:15`, `:38`), so it runs before every built-app file, the files of #305, #411 and #512 among them. `test/process-guard.ts` is the `setupFiles` of every `logic` file (`:13`, `:26`). The listing over either printed `apps/desktop/test/file-sizes.test.ts` alone.

So a work that changes `fixtures/basics-shell.sh` or `test/app-build.ts`, where `terminal-basics.test.ts` then fails in the whole run and passes alone, gets the gate's pass and a note. A4's evidence, "the work changed neither the file, nor the cases' helpers it reads", then does not hold, and the inspector is told by the note's form that it does. The frame relies on the opposite reading too. `frame/plan.md:70`, the row of #496 in *Overlap with the release*, says #496 changes `apps/desktop/test/app-build.ts`, "which every built-app file reads and S3 reads in its gate". At the target S3 reads no reader of that file, so #496's gate would pass over a built-app file its change made fail under load. The class was listed from what produces the defect, the paths a case reaches without an import: the three modules `vitest.config.mts:13-15` names under `test/` (complete, from that file), and the folder `fixtures/`, whose files a case reaches by `join(__dirname, "fixtures", ...)`. A search of `join(__dirname|here, ...)` over `apps/desktop/test` found no path outside `fixtures/` read so, and that search is a sample. The listing over `test/pty-guard.ts`, the third, printed 30 files, so it does place readers there. It is kept in the list below, since the configuration's `alias` gives it to every `logic` and `process` file that reaches `node-pty`, which the listing may not count whole.

The fix holds each of these paths as a path of the harness, which fails closed as the rest of S3 does. A case under the harness's group pins it. A second case reads the configuration's own projects, so a module the configuration later loads from `test/` and the list lacks fails a case, and the list is no copy left to drift. The statements the fix owes: `git grep -n -F 'apps/desktop/scripts/`, and each path the `install` entry'` at the target printed `changelog.md:6`, `frame/design.md:55` and `frame/design.md:86`, and `frame/design.md:91` states the same in Korean. `scripts/gate-reruns.mjs:14-18` states the harness in its header. The two frame lines and the rule texts are the framer's to fold. That search is a sample of the fact's statements.

```js
// scripts/gate-reruns.mjs, in place of lines 47-48
/**
 * The paths under the app's test folder that a case reaches through no import, so the listing names none of their
 * readers: the modules `apps/desktop/vitest.config.mts` loads for a layer (its `setupFiles`, `alias` and
 * `globalSetup`), and the scripts and data under `fixtures/`, which a case runs or reads where they stand
 * (docs/testing.md *Stand-ins*). A change to one of them reaches every failing file, as the harness does.
 */
export const UNLISTED = ["apps/desktop/test/process-guard.ts", "apps/desktop/test/pty-guard.ts", "apps/desktop/test/app-build.ts", "apps/desktop/test/fixtures/"];

/** The paths of the suite's harness beside the `install` entry, as pathspecs from the repository's top. */
const HARNESS = ["apps/desktop/vitest.config.mts", "apps/desktop/scripts/", ...UNLISTED];
```

```ts
// apps/desktop/test/gate-reruns.test.ts, two rows added to the table of the case at line 196
["a fixture under apps/desktop/test/", (repo) => write(repo, "apps/desktop/test/fixtures/shell.sh", "exit 0\n"), `The change since ${RELEASE} holds apps/desktop/test/fixtures/shell.sh, a path of the suite's harness, ${STOP}\n`],
["a module the configuration loads", (repo) => write(repo, "apps/desktop/test/app-build.ts", "export default () => {};\n"), `The change since ${RELEASE} holds apps/desktop/test/app-build.ts, a path of the suite's harness, ${STOP}\n`],

// and one case, in the same file, that reads the configuration's projects
it("holds as the harness each module the suite's configuration loads from its test folder", async () => {
  const { projectsOf } = await import("../vitest.config.mts");
  const { UNLISTED } = await import("../../../scripts/gate-reruns.mjs"); // NAME NOT IN TREE until the fix exports it
  const loaded = projectsOf(join(__dirname, "..")).flatMap(({ test }) => [...[test?.setupFiles ?? []].flat(), ...[test?.globalSetup ?? []].flat(), ...(Array.isArray(test?.alias) ? test.alias.map(({ replacement }) => replacement) : [])]);
  for (const path of loaded.filter((path) => path.startsWith(join(__dirname, "")))) expect(UNLISTED).toContain(`apps/desktop/test/${relative(__dirname, path)}`);
});
```

The case assumes the test runs from the app's folder with `__dirname` the real path of `apps/desktop/test`, as the other cases of the file assume, and it needs `relative` imported from `node:path`.

```iadd
verdict: fixed 4cc53efb
answer: Built to the fold of `6e3470ed` (frame/design.md *User scenarios & acceptance*, the harness sentence above the table, and S3), not to the paste-ready `UNLISTED` list, which is a list kept beside the configuration that the fold rejected and a module-level name the frame does not hold. `scripts/gate-reruns.mjs#harness` holds `apps/desktop/test/fixtures/` in `HARNESS` as a pathspec. Where the change holds a path under `apps/desktop/test/`, it also loads `apps/desktop/vitest.config.mts` through this checkout's vitest (`createVitest`, loader `runner`, as the listing loads it, since the Node.js 22.14 the gate runs on refuses a `.mts` file: executed, `ERR_UNKNOWN_FILE_EXTENSION`), and holds each `setupFiles`, `globalSetup` and `alias` replacement of its resolved projects that stands under `apps/desktop/test/`; `pty-guard.ts` is among them by its alias. A configuration vitest cannot load fails closed with the line `The modules apps/desktop/vitest.config.mts loads for a layer could not be read: ...`. Cases in `apps/desktop/test/gate-reruns.test.ts`: a fixture row in the S3 table; `runs no file alone where the change holds a module the suite's configuration loads ...`, which copies the real configuration into a fixture, reads `projectsOf` for the modules it loads from `test/` (asserting `process-guard.ts`, `pty-guard.ts` and `app-build.ts` among them) and expects the harness line for each; and the unloadable configuration, in the case that names no install entry. Each was seen red against `fc0ce595` (executed: `node scripts/test-in-electron.mjs test/gate-reruns.test.ts` in `apps/desktop`, 5 failed: the fixture row exited 0, the configuration case read the listing's line for `process-guard.ts`, the unloadable case read the listing's failure). `agentic mutate scripts/gate-reruns.mjs` at `4cc53efb` over the whole file turned 7 of 7 mutants of this fix red: `setupFiles`, `globalSetup` and the alias each left out, the fixtures pathspec dropped, the modules never read, the folder filter matching nothing, and the unloadable refusal turned into a harness. No mutant survived. The evidence's `git grep -n -F` for the harness sentence, run again at `6072d9ad`, prints `trail/rounds/round-1.md:27` alone, the finding's own text. The frame lines it named were folded in `6e3470ed`, and `changelog.md:6` and the head comment of `scripts/gate-reruns.mjs` now state the harness as the fold has it. The listing's own line for a failure now joins a message's lines with spaces, as the new line does, so each stays one line.
```

### 2. The note's second load is read before the file's own run, so it gives the load the whole run left and not the load the file passed under

```iadd
severity: should
kind: unforeseen defect
location: `scripts/gate-reruns.mjs:263`, `scripts/gate-reruns.mjs:172`, `scripts/gate.mjs:252`
evidence: read `scripts/gate-reruns.mjs:258-275`, `scripts/gate.mjs:250-254`, `apps/desktop/scripts/suite-turn.mjs:257-273`, `trail/phases/phase-3.md:83`, `frame/design.md:78`
```

Why it matters: the note is what the inspector and the case's issue read to judge whether the load explains a failure (H2, A18). The gate reads `own` at `scripts/gate-reruns.mjs:263`, before it starts `pnpm` for the file. The 1-minute load average then still holds the gate's own whole run, which ended a moment before. Where the file is a `pty` or built-app file, the launcher then waits for the machine's turn behind other worktrees' runs (`apps/desktop/scripts/suite-turn.mjs:257-273`) before vitest starts, and that wait comes after the reading too. Phase 3's run on the real path shows the effect: the note read 11.38 when the whole run started and 13.26 when its own run started (`trail/phases/phase-3.md:83`). The second number is higher than the first because the gate's suite had just loaded the machine, not because the probe ran under more load. A reader of "passed alone; the 1-minute load was 11.38 ... and 13.26 when its own run started" learns that the file passed alone at a higher load than the whole run's. From that a reader would conclude the load does not explain the failure and suspect the work, which is the opposite of what the run showed. The first number has the same flaw from the other side. It is read at `scripts/gate.mjs:252`, before the typecheck and before the suite takes its turn, so it gives the machine's load before the gate's run, not at the failure. The handover H2 asks for these two moments, so the build matches its words (`frame/design.md:78`). The defect is in what those moments can tell, which the frame did not weigh.

The pair a reader can compare is the load when the whole run ended, which is when its failures were known, and the load when the file's own run ended, which covers the last minute of the run that passed. Both are read after an await that already stands. The fix changes what H2 says the note holds, so the framer folds H2 with it. The statements it owes: `git grep -n -F '1-minute load' -- scripts apps/desktop/test agentory/threads/1796129241-a-load-flake-reruns-the-whole-broad-gate` printed `scripts/gate-reruns.mjs:56`, `scripts/gate-reruns.mjs:172`, `apps/desktop/test/gate-reruns.test.ts:131`, `frame/design.md:78`, `frame/design.md:86`, `changelog.md:7` and `gaps.md:11`, and `frame/design.md:91` states it in Korean. That search is a sample of the fact's statements.

```js
// scripts/gate.mjs, in `suite`: read the load once the whole run has ended, in place of before it starts
const ran = await runs.run("pnpm", ["-r", "run", "check"], { ...process.env, [FAILURES_VARIABLE]: record });
const whole = load();

// scripts/gate-reruns.mjs, in `reruns`: read the load once the file's own run has ended
const ran = await given.run("pnpm", args, process.env);
const own = load();

// scripts/gate-reruns.mjs, `noteOf`
return `The gate passed over ${given.file} at ${given.head.slice(0, 12)}: it failed in the whole run ${cases} and passed alone; the 1-minute load was ${given.whole} when the whole run ended and ${given.own} when its own run ended.`;
```

The regular expression of `apps/desktop/test/gate-reruns.test.ts:131` reads `ended` in both places with the fix. The `whole` docstring of `reruns` (`scripts/gate-reruns.mjs:204`) becomes "the load when the whole run ended".

```iadd
verdict: fixed 4cc53efb
answer: `scripts/gate.mjs#suite` reads `whole` once the whole run's `pnpm` has ended, and `scripts/gate-reruns.mjs#reruns` reads `own` once the file's own run has ended, as H2 reads after the fold of `6e3470ed`; `noteOf` writes `when the whole run ended and ... when its own run ended`, and the docstring of `reruns` and the head comment say the same. The case at `apps/desktop/test/gate-reruns.test.ts:131` reads `ended` in both places, and was seen red against `fc0ce595` on that word (executed). A mutant that puts the old wording back went red (executed, in the batch of finding 1). No case can set the machine's load, so no case pins which moment each number is read at; `gaps.md:11` gives that reading to the proofer of the round after this pass. The evidence's `git grep -n -F '1-minute load' -- scripts apps/desktop/test agentory/threads/1796129241-a-load-flake-reruns-the-whole-broad-gate`, run again at `6072d9ad`, prints: `scripts/gate-reruns.mjs:69` and `:210`, `apps/desktop/test/gate-reruns.test.ts:131`, `changelog.md:7` and `gaps.md:11`, each stating the new moments; `frame/design.md:78` and `:86`, folded; `frame/design.md:9`, `:96` and `:118`, which state the rule this work removes; `trail/phases/phase-3.md:35` and `:83`, phase 3's record of what it built and ran, which a phase keeps; and this round's own lines 68, 70 and 82.
```

### 3. The gate builds the listing's options a second time beside the command that lists

```iadd
severity: should
kind: unforeseen defect
location: `scripts/gate-reruns.mjs:157-167`, `apps/desktop/scripts/tests-reading.mjs:59-62`
evidence: read `scripts/gate-reruns.mjs:157-167`, `apps/desktop/scripts/tests-reading.mjs:33-34`, `apps/desktop/scripts/tests-reading.mjs:59-62`, `agentory/config.json` (`Tests reading paths`)
```

Why it matters: S3 reads the test files that read the change through "the listing of G7", which is the command `Tests reading paths` of `agentory/config.json`, `node apps/desktop/scripts/tests-reading.mjs`. Its options are built at `apps/desktop/scripts/tests-reading.mjs:60-61`: the readers `[SUITE_READERS, SCRIPT_READERS]` and `within` from `FOLDERS` and `SIZE_CASE`. `scripts/gate-reruns.mjs:159-166` builds the same options again. It loads `FOLDERS` and both maps itself and writes `SIZE_CASE` as the literal `"apps/desktop/test/file-sizes.test.ts"`. Nothing ties the two. A later change to what the command passes, such as a third map of readers, changes what the daemon and the crafters list and leaves the gate reading the old set. The gate would then pass over a file the command names as a reader of the change. A fact has one source (the plugin's `skills/core/SKILL.md` *The rule a mechanism is kept against*), and here the module that holds the command can export it.

```js
// apps/desktop/scripts/tests-reading.mjs, in place of lines 59-62
/** The test files that read `paths`, each from the repository's top, as the command `Tests reading paths` lists them. */
export function suiteReading(/** @type {readonly string[]} */ paths) {
  const within = Object.fromEntries(FOLDERS.map((folder) => [folder, [SIZE_CASE]]));
  return testsReading(paths, { desktop: DESKTOP, top: TOP, readers: [SUITE_READERS, SCRIPT_READERS], within });
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) {
  for (const file of await suiteReading(process.argv.slice(2))) process.stdout.write(`${file}\n`);
}
```

```js
// scripts/gate-reruns.mjs, in place of lines 156-167
/** The test files that read `paths`, each from the repository's top, as the command `Tests reading paths` lists them. */
async function reading(/** @type {string[]} */ paths) {
  // Loaded where it is asked for: it loads vitest, which the job that runs the gate's `--decide` has not installed.
  const { suiteReading } = await import(pathToFileURL(join(import.meta.dirname, "..", "apps", "desktop", "scripts", "tests-reading.mjs")).href);
  return /** @type {string[]} */ (await suiteReading(paths));
}
```

The precondition is the one `scripts/gate.mjs` already holds: the gate runs at the repository's top. `TOP` of `tests-reading.mjs` is read from the module's own place, where `reading` read `process.cwd()`. The two name the same folder there. `scripts/suite-reads.mjs` already names `apps/desktop/test/gate-reruns.test.ts` among the readers of `tests-reading.mjs`, so no row of it changes.

```iadd
verdict: fixed 4cc53efb
answer: Fixed in own words, without the paste-ready `suiteReading`: that is a module-level name the frame does not hold, which `skills/implement/fix-pass.md` *A fix that needs a unit the frame does not name waits for the fold* stops. `apps/desktop/scripts/tests-reading.mjs#testsReading`, a unit the tree holds, now takes the command's readers, `[SUITE_READERS, SCRIPT_READERS]`, and its `within`, `SIZE_CASE` for each folder of `FOLDERS`, as the defaults of its options. The command and `scripts/gate-reruns.mjs#reading` both give neither, so the options and `SIZE_CASE` are built in one place. The gate still gives its own `desktop` and `top`, those of the working folder, which a case's fixture repository needs. This replaces the gate's assembly of the options, and the replaced lines handled two items, both kept. The readers maps hold no key under `apps/desktop/test/`, the only paths the gate lists, so no input of the gate observes them. For the command they are held by `tests-reading.test.ts` `lists from this repository's top ...`, which went red on `readers = []` (executed: `agentic mutate` over both files unfiltered). A batch filtered to `--testNamePattern=size` left that mutant SURVIVED, since the filter left the case out, and the unfiltered run is the one that turned it red. The size case reached through `within` is held by the new case `runs no file alone where the failing file is the case of the bound on a file's size ...`. It passed against `fc0ce595`, before the change. It went red against the replaced lines broken alone (executed: `agentic mutate` of `[folder, ["apps/desktop/test/file-sizes.test.ts"]]` to `[folder, []]` in a scratch clone at `fc0ce595` holding the new case, `expected [ +0, …] to deeply equal [ 3, …]`), and red against the new default `within = {}`. Narrow set: `node apps/desktop/scripts/tests-reading.mjs` over the four paths of `git diff --name-only fc0ce595 4cc53efb` printed `test/file-sizes.test.ts`, `test/gate-reruns.test.ts`, `test/repository-gate.test.ts` and `test/tests-reading.test.ts`. In `apps/desktop`, `node scripts/test-in-electron.mjs` over those four files exited 0 with 42 cases passed, and `pnpm run typecheck` exited 0 (executed, at `4cc53efb`). No path of the `test:app` or `screenshots` entries of `Check inputs` changed, so no built-app or screenshot run is owed. The run on the real path, row 3 of `frame/plan.md`, was taken again (executed) in a new `git clone --no-local` under the pass's scratch at `4cc53efb`, cut the way phase 3's was, with `node scripts/gate.mjs` at its top. Run 1 exited 0 and wrote `... the 1-minute load was 14.15 when the whole run ended and 14.15 when its own run ended.` to the clone's `trail/gate.md`. Run 2, with a product change and the probe failing every run, exited 1 with `failed again alone`. Run 3, with the probe changed, exited 1 with `the change since origin/release/v0.3.2 holds it`. Run 4, with `apps/desktop/test/process-guard.ts` changed, exited 1 with `holds apps/desktop/test/process-guard.ts, a path of the suite's harness`. Run 5, with `apps/desktop/test/fixtures/shell.sh` added, exited 1 with the same line for the fixture. The record was unchanged after runs 2 to 5, and no `owlery-gate-failures-*` folder stood after the runs (executed). Read of the range, at `6072d9ad`: `agentic range agentory/threads/1796129241-a-load-flake-reruns-the-whole-broad-gate --from 21d29bd6 --out <scratch>/fix-1/range.txt` printed `agentic range: 21d29bd6189390b637e5db1d8dcf016040ccc2ef..a81691374286a65c0a48d54308016c3f2cfc7d99`, `wrote: .../fix-1/range.txt, 1162 lines` and `bound: 40 lines, printed hunks cut at it: 0`. That read was taken at `a8169137` and read whole. It found an over-long line of the head comment of `scripts/gate-reruns.mjs`, fixed in `6072d9ad` (`git show 6072d9ad` prints that one hunk). Sample, a sample of each fact's statements: `git grep -n "whole run started\|own run started\|at the whole run and at\|1-minute load" -- . ':(exclude)agentory/threads/*/trail/'` and the two evidence commands above. The places they print stand for the reasons given in findings 1 and 2. `docs/roadmap.md:107` and `docs/testing.md` change at the settle through `## Rule changes`. The sample does not reach other branches.
```

## Confirmations

What matched: *Scope* items 1 and 2 and H1. The record's form at `apps/desktop/scripts/test-failures.mjs:47-65` is H1's: `reason`, `unhandled` as a count, and `files` with each failed module's path from the top and its failed cases, `cases` empty for a module that failed outside a case. The reporter is a module of its own named in `apps/desktop/vitest.config.mts:48` beside the two others (A13). `scripts/gate-reruns.mjs#failing` refuses an absent file, a parse error and any other shape, as H1's last sentence asks (read). The build claims each case of `apps/desktop/test/test-failures.test.ts` was seen red with its own guard removed (`trail/phases/phase-1.md`, its table), read as a claim. Reading settles the case `gives its cases no variable`: without `delete env.OWLERY_TEST_FAILURES` at `test-failures.mjs:37`, the case's file writes the record's path into `seen`.

What matched: S7 and the frame's row that leaves it to the build. The reporter takes the variable out of the environment vitest gives it when vitest makes it (`test-failures.mjs:36-37`), so neither the workers nor a launcher a case starts see it. The real-path case starts the launcher and reads that a case of that run saw no variable (read: `apps/desktop/test/test-failures.test.ts:105-152`).

What matched: *Scope* item 3, A1, A10, A15, A27 and A28. The reruns stand in `scripts/gate-reruns.mjs`, and `scripts/gate.mjs` gives the step only its readers of git, the record's path and the run (`scripts/gate.mjs:247-271`). Each failing file is checked against the change before any file runs alone (`scripts/gate-reruns.mjs:230-257`), so A15's "a file S3 holds does not run alone" holds for every file and not only the first. The first file that fails alone ends the reruns (`:269-272`), and each S4 and S13 cause returns the whole run's code with one line (`:215-234`, `:244-249`, `:265-268`, `:277-282`). Finding 1 names the one part of S3 that does not hold.

What matched: S6, S9, S11 and H2's form. With `OWLERY_GATE_NOTES` set and not empty the note goes to that file alone (`scripts/gate-reruns.mjs:183-187`); otherwise to the routed work item's `trail/gate.md`, made with the daemon's heading where none stands, after a blank line (`:188-197`); otherwise it is printed only. The note line opens with `The gate passed over`, so it opens no fence and no `<!--`, and each case name is written as JSON, so a line end in a name opens no line (`:170-173`). Each run makes its own record folder (`scripts/gate.mjs:249`) and the daemon's runners their own notes folder (`apps/desktop/src/daemon/gate.ts#gateNotes`), so two gates share neither (S9, read). A daemon of an earlier build gives no variable and builds its record on HEAD's copy (`apps/desktop/src/daemon/stage-records.ts:124`), so S11's account holds (read).

What matched: *Scope* item 4, H3 and S8, word for word. Both runners give `OWLERY_GATE_NOTES` over the environment they already gave (`apps/desktop/src/daemon/daemon-gate.ts:265`, `apps/desktop/src/daemon/chain-command-stages.ts:421`), read the text only where the run exited 0, and remove the folder in a `finally` (`daemon-gate.ts:308-312`, `chain-command-stages.ts:432-435`). `apps/desktop/src/daemon/inspection-records.ts#gateText` cuts the ending line ends, adds nothing for empty text, places the text below the earlier run's sentence and above the run block, and refuses a line the reader refuses and a run block, naming the notes and the line. The two real-path cases read each of these at `apps/desktop/test/chain-gate.test.ts:494-520` and `apps/desktop/test/chain-command-stages.test.ts:300-323` (read). The phase-2 refusal of a run block among the notes is now H3's own sentence, folded at `7c06162e`.

What matched: S10. `children` keeps an interrupt, a `SIGTERM` and a `SIGHUP`, sends the last two on to the command that runs, and throws `Ended` once the command has ended (`scripts/gate-reruns.mjs:75-111`). `suite`'s `finally` removes the record's folder and the handlers (`scripts/gate.mjs:267-270`), and the gate then ends by the same signal (`:316-318`). The case at `apps/desktop/test/gate-reruns.test.ts:266-276` reads the signal, that no note stands and that the folder is gone (read). A signal that arrives while the listing runs, or after the last file's run, is kept, and the gate then ends by its exit code and not by the signal where no later command runs. S10 asks for the signal while a file runs alone, and the daemon reads its own stop and not the exit, so this is no finding.

What matched: S12. `--decide` takes no path of the change, and a whole run that passes returns 0 at `scripts/gate.mjs:255` before any rerun is read (read).

What holds, for the row of `gaps.md` that gives the proofer the removal of the notes folder at a `stopGate`, the time limit and the daemon's close (`gaps.md:9`): each of the three ends `await started.ended` with the process's exit, after which the `finally` at `apps/desktop/src/daemon/daemon-gate.ts:308-312` runs `notes?.remove()`. The daemon's close pushes each gate's `stop()` and waits for it (`apps/desktop/src/daemon/daemon.ts:682-686`). Read, not run.

What holds, for the row that gives the proofer the moments of the two loads (`gaps.md:11`): `whole` is read at `scripts/gate.mjs:252` right before the whole run's `pnpm` starts, and `own` at `scripts/gate-reruns.mjs:263` right before the file's `pnpm` starts, each at its own moment. Read, not run. Finding 2 says why those moments mislead the note's reader.

What holds, for the row that gives the proofer the listing's failure and a run that does not start (`gaps.md:12`): a listing that throws, its import included, is caught at `scripts/gate-reruns.mjs:244-249` and returns the whole run's code with one line. A run whose `spawn` fails reaches `give({ status: 1, error })` at `:99`, and `reruns` returns the whole run's code with one line at `:265-268`. Read, not run.

What matched: the records a later step acts on. `routing.md`; *Scope*, *User scenarios & acceptance*, *Data & interfaces*, `## Rule changes` and `## Removes` of `frame/design.md`; the `chosen` and `left to the build` rows, *Phases*, *Overlap with the release*, *Operational impact* and *Judgments of the run* of `frame/plan.md`; `frame/questions.md`; `gaps.md`; `changelog.md`; and `pr.md` were each read whole at the target. Row 3 of *Phases* names the run on the real path as the fold at `7c06162e` redrew it, and phase 3's record shows that run. *Operational impact* says this work's own gate passes over no file, and the change holds `apps/desktop/vitest.config.mts` and `apps/desktop/scripts/test-failures.mjs`, both harness paths. The sentence of `frame/plan.md:70` that S3 reads `app-build.ts` for built-app files is contradicted by the target, and finding 1 holds that defect in the code, where the fix makes the sentence true. `Commit and pull request language` is English, so no `pr.<lang>.md` is owed. The repository has no contribution guide and no pull request template, so `pr.md` is held to neither. Each `from` of `## Rule changes` stands once in its document (executed for `docs/roadmap.md`: `git grep -n -F` printed line 107 alone).

What matched: the new tests against their groups. `apps/desktop/test/gate-reruns.test.ts` holds S1 to S6, S10 and S13's pinned causes, one case or table row for each, and none of them repeats a case of `apps/desktop/test/repository-gate.test.ts`. That file's three changed cases read only the one line the reruns add for a stand-in that writes no record. The two H3 cases of `chain-gate.test.ts` and `chain-command-stages.test.ts` each hold one of the two runners of G3, so neither covers the other's.

No file is named by the notice of the files past the guide: `node scripts/file-sizes-notice.mjs --grew origin/release/v0.3.2` at the worktree's top printed "No file under apps/desktop/src or apps/desktop/test grew past the guide of 800 lines since the merge base with origin/release/v0.3.2." and exited 0. So no line of one subject is owed. `agentory/config.json` holds no `File length` key.

One comment outside this work's diff: phase 3 names four comments that still cite `chain.ts#standingOf`, in `build-stages.ts`, `inspection-state.ts` and `plan-record.ts`. They stood so at the base, and this diff cites the unit at `chain/standing.ts`, where it stands (`apps/desktop/src/daemon/chain/standing.ts:168`).

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the typecheck and the documents' leg at the target, with the failures reporter in a real whole run. The round ran no suite. | `apps/desktop` | the orchestrator, at the broad gate (`node scripts/gate.mjs`), after the review rounds settle |
| The issue's *Done when* 3 for G10's cases: a real `pty` or built-app file that failed under load, run alone in its turn and passed over. | `gaps.md:10` | the orchestrator, from its broad gates after the merge |
| The launcher's case of `test-failures.test.ts` on GitHub's runner within its bound of 60 s. | `gaps.md:8` | the orchestrator, from `check` on the pull request |
| Whether the configuration's `alias` gives `test/pty-guard.ts` to a file the listing does not name. The listing over it named 30 files, and the round did not compare them with the `logic` and `process` files that reach `node-pty`. Finding 1's fix holds the file as the harness either way. | `apps/desktop/vitest.config.mts:14` | the fix pass, where it keeps or drops the entry |

## Probes

| Command | Result |
|---|---|
| `node apps/desktop/scripts/tests-reading.mjs apps/desktop/test/fixtures/basics-shell.sh` at the clone's top | executed: exit 0, printed `apps/desktop/test/file-sizes.test.ts` alone |
| `node apps/desktop/scripts/tests-reading.mjs apps/desktop/test/terminal-pane.ts` | executed: exit 0, printed `file-sizes.test.ts`, `find-bar.test.ts`, `pane-links.test.ts`, `pane-menu.test.ts`, `pane-tabs.test.ts` and `terminal-basics.test.ts` |
| `node apps/desktop/scripts/tests-reading.mjs apps/desktop/test/fixtures/printer.sh` | executed: exit 0, printed `apps/desktop/test/file-sizes.test.ts` alone, where `memory.ts:13` runs the script |
| `node apps/desktop/scripts/tests-reading.mjs apps/desktop/test/fixtures/claude-stand-in/prompt.cjs` | executed: exit 0, printed `file-sizes.test.ts` and `theme-controls.test.ts` |
| `node apps/desktop/scripts/tests-reading.mjs apps/desktop/test/app-build.ts` | executed: exit 0, printed `apps/desktop/test/file-sizes.test.ts` alone |
| `node apps/desktop/scripts/tests-reading.mjs apps/desktop/test/process-guard.ts` | executed: exit 0, printed `apps/desktop/test/file-sizes.test.ts` alone |
| `node apps/desktop/scripts/tests-reading.mjs apps/desktop/test/pty-guard.ts` | executed: exit 0, printed 30 test files |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.3.2` at the worktree's top | executed: exit 0, named no file |
