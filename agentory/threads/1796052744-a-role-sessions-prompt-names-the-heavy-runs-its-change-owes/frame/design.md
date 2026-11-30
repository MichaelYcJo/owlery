# Design: a role session's prompt names the heavy runs its change owes (#472)

## Grounding

The tree as read at `19373949`, this work item's routing commit on `0ff7b99b` of `release/v0.3.0`. The release's other branches were read with `git show origin/<branch>:<path>` and `git diff origin/release/v0.3.0...origin/<branch>` as the remote-tracking refs stood on 2026-12-01, at the commits `frame/plan.md` *Overlap with the release* names. This framer ran no fetch and checked none of them out.

| Policy clause | What it fixes for this work |
|---|---|
| G1. `routing.md` (read) | `Planning` framer, `Implementation` crafter, the review chain, `open the pull request` into the release branch, `Automation` yes. Every row of `frame/questions.md` carries a default the build takes. |
| G2. Issue #472, its body and *Done when*, with no comment (executed: `gh issue view 472 --json title,body,comments`) | Three asks: the fix pass's and the build stage's prompts name each heavy command whose input `Check inputs` names, whether that input changed since the command's last run, and the views whose shots the work item commits; a repository can name a command that lists the test files reading given paths, and the prompt names those files; the role bundle's `skills/verify/SKILL.md` row for a merge reads the same judgment. |
| G3. `CLAUDE.md` *Work items across sessions and machines*, the bullet opening **A heavy check runs where its input changed** (read) | The owner's rule of 2026-11-29: the screenshot run runs where a diff changes what the window draws; after a merge of the base it runs again only where the merge's diff touches its input, and only the views whose shots the work item commits are opened and compared; a work item that commits no shot runs it at no merge; a test file runs where a change or a merge touches what it reads. The bullet lists the screenshot run's input in prose, which this work moves into `Check inputs` (*Scope* item 8). |
| G4. #456's frame, `agentory/threads/1795962752-the-daemon-reruns-only-what-a-change-touched/frame/design.md` *Data & interfaces*, *Out, and why* and `## Rule changes` (read) | `Check inputs` maps a check's name to a list of git pathspecs. "Each key names a check: `Broad gate`, or a name `Heavy commands` holds", and an entry for a heavy command is the grammar this work reads. Its *Out* leaves to this work the screenshot and test-file arms, the prompts, and the rows of `skills/verify/SKILL.md` *Scope: cheap and often, broad and once*. Its unsettled `## Rule changes` are the policy in force for *Code runs the order, the orchestrator judges* and *The root and its configuration*, so this design's `from:` lines quote their `to:` text. |
| G5. `apps/desktop/src/daemon/chain.ts#buildPrompt` (`:1737`), `#fixPassPrompt` (`:1408`); `stage-records.ts#buildStage` (`:722`) and `#fixPassStage` (`:837`); `chain-command.ts:465`, where `owed` hands a pane the prompt `fixPassStage` builds, and `chain-command.ts:783`, where `fix-pass` calls `fixPassStage` for the round record the commit was read at alone (read) | Both prompts name the worktree, the records and the commit rules, and no heavy command. One builder each serves the daemon's chain and a pane's chain command, so a block added there reaches both. A block built inside `fixPassStage` would also run where `fix-pass` records a pass and hands no prompt, so that caller reads the round record apart (*Scope* item 5). |
| G6. `records-place.ts#heavyCommandsIn` (`:244`), `#gateInputOf` (`:286`), `CHECK_INPUTS_KEY` and `GATE_INPUT_KEY` (`:251`) (read) | The daemon reads `Heavy commands` from a working tree and `Check inputs` for its `Broad gate` entry alone. An unread declaration falls back to every path outside the work item's directory and names what it did not read. |
| G7. `adapters/claude.ts#claudeEnv` (`:170`), `heavy-runs.ts#HeavyRun` (read); issues #506 and #507 (executed: `gh issue list --state open`) | A role session's environment holds five names and no `OWLERY_RUN`, so its heavy runs reach no daemon (#506), and a line of `heavy-runs.jsonl` holds no commit. No record the daemon could read names the commit a role session's heavy run ran at (`frame/plan.md` Alternatives row A2). |
| G8. `chain.ts#buildSubject` (`:103`), `#isRecordSubject` (`:151`), and the subject `chore: record the fix pass of round <N>` that `stage-records.ts#recordFixPass` writes (`:884`) (read) | Owlery writes one subject of its own for the commit that records each phase and each fix pass, so the newest building stage's end is read from the branch's first-parent line by those subjects, a form Owlery writes in one spelling. |
| G9. `apps/desktop/role-bundle/skills/verify/SKILL.md` *Scope: cheap and often, broad and once* (`:202` to `:281`), `agents/crafter.md` steps 4, 7 and 9, `skills/implement/fix-pass.md` (`:7`), and `apps/desktop/test/role-bundle.test.ts:134`, which pins step 4's sentence on what the prompt names (read) | The row of a merge says the broad gate is what can fail. The *Phase boundary* and *Review rounds 1..n* rows name test files and no heavy command. Steps 4 and 9 and `fix-pass.md` list what each prompt names, and are rewritten with the prompts (contract rule 19). |
| G10. `docs/testing.md` *The runs of a work item* (read); `apps/desktop/build.mjs` (read) | A phase and a fix pass run the files they changed and the files that read what they changed, and the built-app files once, at their end, where they changed what the built app is built from. `build.mjs` builds the app from `src/`, `role-bundle/`, `assets/` and a stylesheet of `node_modules`. |
| G11. `docs/design.md` *A pull request that changes the window carries its screenshots* (read); `ls agentory/threads/*/` (executed) | `pnpm run screenshots` in `apps/desktop` writes `<theme>-<appearance>-<view>.png`, and the files are committed in the work item's records. The work items that commit shots hold them in a folder `screenshots/` of their directory, such as `1795924369-a-role-session-builds-what-the-design-says/screenshots/night-watch-dark-build.png`. No document names that folder. |
| G12. vitest 4.1.12, `cac.DzDtg8hz.js:2262` to `:2267` and `cli-api.B0Pz1_R7.js:11497` and `:11551#filterTestsBySource` in the main checkout's `node_modules` (read); probes under the scratch directory (executed) | `vitest list --filesOnly --related a.ts` exits 1 with "Unknown option `--related`". The Node API, `createVitest("test", { related, watch: false, run: true, cache: false })` and `getRelevantTestSpecifications()`, listed only `a.test.ts` for `a.ts` in a scratch project, and loaded no test module: a test file that writes a file when imported wrote none. On a `git clone --no-local` of this tree at `19373949`, with the main checkout's `node_modules` linked, it listed 25 test files for `src/daemon/heavy-runs.ts` in 2.53 s real and 602 MB peak resident memory, and none for `src/renderer/renderer.ts` with `docs/design.md`. So vitest's graph names the imports a test file reaches, and neither the built app a built-app file starts nor a document a case opens. |
| G13. `scripts/suite-reads.mjs` (read); its readers, `scripts/gate.mjs`, `apps/desktop/test/own-repository.ts` and `apps/desktop/test/repository-gate.test.ts` (executed: `git grep -n SUITE_READS`) | `SUITE_READS` lists the documents the suite opens. Which test file opens each stands in the file's comment alone, so no program reads it. |
| G14. `gate.ts#startGate` (`:99`), `#gateEnvironment` (`:54`) and `#loginPath` (`:39`) (read) | The daemon already runs a repository's command in a worktree with the person's login `PATH`, bounded in time and in what it keeps of the output. |
| G15. The declaration's pathspecs, on git 2.54.0 in this worktree (executed: `git diff --name-only --no-renames 8fb1e441 0ff7b99b -- apps/desktop/src/renderer/ apps/desktop/test/screenshots.ts docs/design.md` printed six renderer files, `apps/desktop/test/screenshots.ts` and `docs/design.md`; `git diff --name-only --no-renames 0805e8de 0ff7b99b -- ':(glob)**/package.json' pnpm-lock.yaml pnpm-workspace.yaml patches/` printed `apps/desktop/package.json`) | The entries of *Scope* item 8 select what they name. |
| G16. `skills/implement/SKILL.md` *Document layout — two roots, three lifetimes*, under the plugin root (read); `agentory/config.json`, which names no `Policy root` (read) | This work's subject is the code, so the policy root `docs/` changes through `## Rule changes`. `CLAUDE.md` is no document of the policy root, and #456 edited its bullet in its pull request, as *Scope* item 8 does. |
| G17. The latest release's *Process changes* (executed: `gh release view --json body`, release v0.2.0) and the fragments under `agentory/threads/` (executed: `grep -l 'Process changes'`) | #456's fragment holds the row of its change to the bullet G3 names. This work's change to the same bullet takes a row of its own in its fragment. |
| G18. The search of `frame/plan.md` phase 1's *Verified by* cell, from the repository's top at `19373949` (executed, below) | It prints the two lines of `apps/desktop/role-bundle/skills/verify/SKILL.md` that *Scope* item 6 rewrites, `:275` and `:279`, and no other line. |

The search of G18, as run:

```
git grep -n -F -e '| A merge, or a dependency bump | The broad gate.' -e 'The last row is the one that gets narrowed by mistake' -- . ':!agentory/threads/1796052744-a-role-sessions-prompt-names-the-heavy-runs-its-change-owes'
```

## Scope

### In

1. **`Check inputs` names a heavy command's input, and the daemon reads each such entry.** `records-place.ts` gains `heavyCommandsFrom(configText)`, the `Heavy commands` a config text names, through which `heavyCommandsIn` reads, and `heavyInputsOf(configText, heavy)`, which gives each entry of `Check inputs` whose key `heavy` names with its pathspecs, and a sentence for each entry it did not read: an entry whose key is neither `Broad gate` nor a heavy command's name, and an entry whose value is no non-empty list of text that is not white space alone. A text that holds no JSON object, and a `Check inputs` that holds no object, give one sentence and no input, since giving every heavy command every path would name `test`, the whole suite, as owed, which contract rule 2 leaves to the broad gate and *Out, and why* keeps out of `Check inputs`. `gateInputOf` keeps the `Broad gate` entry.
2. **A repository names the command that lists the test files reading given paths, in `Tests reading paths` of its records root's `config.json`.** `records-place.ts` gains `TESTS_READING_KEY` and `testsReadingOf(configText)`, which gives the command line, or a sentence where the value is no text that is not white space alone. *Data & interfaces* gives what the command takes and prints.
3. **The newest building stage's end is read from the branch.** `stage-records.ts#runsSince(worktree, standing, base)` gives the newest commit on the head's first-parent line after the commit the head shares with the chain's base whose subject is `buildSubject(<n>)` or `fixPassSubject(<n>)`, with the stage it records. Where none stands, it gives the commit where the branch left its base: the first parent of the oldest commit on that line, and the shared commit where the line holds none, since once the branch has merged its base the shared commit is the base's merged tip, and only the first parent keeps the paths that merge brought among those read. It reads the base by `ChainBase.reads`, as the chain reads the branch against it, and not by `Standing.base`, which names no commit once that branch is gone. Where git names no commit the head shares with it, it throws a `ChainStop`, and the stage starts no session. `chain.ts` gains `fixPassSubject(round)`, which `recordFixPass` writes in place of its literal subject.
4. **Both prompts name the heavy runs.** `chain.ts#heavyRunsLines(given)` writes the block *Data & interfaces* gives, and `buildPrompt` and `fixPassPrompt` each take `runs` and end with it, before the scratch folder's paragraph the daemon appends. For each heavy command `heavyInputsOf` gives, the block names its command line, its input, the paths of that input that changed since `runsSince`'s commit, and, where the head holds files in the folder of the work item's directory named as the command, those files.
5. **The daemon runs the listing, and both stage readers hand the block.** `buildStage` and `fixPassStage` read `config.json` at the head, as `standingOf` reads it, take `runsSince`'s commit, select each command's changed paths with `worktrees.ts#pathsBetween` and its pathspecs, and run the command of `Tests reading paths` in the worktree over the paths changed since that commit outside the work item's directory, where any are. Each takes the chain's `ChainBase` and a runner from its caller, both required: the daemon's chain (`Daemon#runBuild`, `#runFixPass`) gives one built on `gate.ts#startGate` with `gateEnvironment`, and the chain command's `owed` one with the pane's environment. The chain command's `fix-pass`, which records a pass, reads the committed round record through `stage-records.ts#fixPassCommitted`, which `fixPassStage` also reads it through, so recording a pass runs no listing. A pathspec git refuses takes the work item's default input for that command, as `standingOf` takes it for the gate, and the block says so. Where the daemon closes while the listing runs, its runner throws a `ChainStop`, so the stage ends before any session starts.
6. **The role bundle says what the prompt names and what a merge owes.** `skills/verify/SKILL.md`: the row of a merge in *The narrow command still has to be able to fail* and the paragraph after that table read as *Data & interfaces* gives, and the rows *Phase boundary* and *Review rounds 1..n* of *Scope: cheap and often, broad and once* add each heavy command the prompt names as owed. `agents/crafter.md` steps 4 and 9 and `skills/implement/fix-pass.md`'s opening paragraph name the block among what the prompt names. `test/role-bundle.test.ts` pins the new sentences where it pins step 4's.
7. **The cases**, in the files `frame/plan.md` names, each shown red as contract rule 15 asks.
8. **Owlery declares its own heavy runs and its listing.** `agentory/config.json` gains the heavy command `screenshots`, the entries of `Check inputs` *Data & interfaces* gives, and `Tests reading paths`. `apps/desktop/scripts/tests-reading.mjs` is the listing. `scripts/suite-reads.mjs` gains `SUITE_READERS`, each document with the test files that open it, and `SUITE_READS` is its keys. It also gains `SCRIPT_READERS`, each script a test file runs by its path with the test files that run it, `scripts/gate.mjs` with `apps/desktop/test/repository-gate.test.ts` among them, since a script a case starts as a process is no import vitest's graph follows, and the listing names those files from it. `apps/desktop/test/own-repository.ts` holds each map to its readers: `ownFile(path, __filename)` throws where `SUITE_READERS` does not name the calling test file among the document's readers, and `ownScript(script, __filename)` where `SCRIPT_READERS` does not name it among the script's. The scripts stand in a map of their own and not among the keys of `SUITE_READERS`, since `SUITE_READS` is those keys and `scripts/gate.mjs` reads it as documents (`frame/plan.md` Alternatives row A11). The `CLAUDE.md` bullet of G3 names the entry of `screenshots` in place of its list of paths.
9. **`changelog.md`** names the change under `### Changed`, and the `CLAUDE.md` change as a row of `### Process changes`.

### Out, and why

- **A record of each heavy run with the commit it ran at.** A role session's runs reach no daemon (#506), and the line of a run holds no commit (G7). The prompt reads the newest building stage's end in its place (`frame/plan.md` Alternatives rows A1 and A2). *What the daemon could do beyond the issue* item 1.
- **The daemon running the files and the commands a merge owes itself.** #400 and #517 ask the daemon to run what a stage left; this work names them to the session that runs them.
- **The typecheck's sentence in the same two prompts.** #500's, through the branch of #489, #499 and #500 (`frame/plan.md` *Overlap with the release*).
- **The proofer's and the inspector's prompts.** The issue names the crafter's two. *What the daemon could do beyond the issue* item 6.
- **The test files the listing still misses, and what else the window's shots draw from.** A reader the listing does not follow beyond imports, `SUITE_READERS` and `SCRIPT_READERS`, and whether the input of `screenshots` should hold more than its entry selects, such as a sentence of the daemon a shot shows, are #528's.
- **An entry of `Check inputs` for the heavy command `test`.** Its narrow runs are by file, which the listing names, and its whole run is the broad gate's (contract rule 2).
- **The AgenticSeal plugin's `skills/verify/SKILL.md`.** It is the plugin's; this work changes the bundle's copy.

## What the daemon could do beyond the issue

The daemon outlives the window and sees every work item, record, hook event, cost and check result on the machine.

1. **Name a heavy command's actual last run.** With the head and whether the tree was clean at the command's input on each line of `heavy-runs.jsonl`, and with role sessions reaching the runner (#506), the block could name the commit each command last passed at in place of the newest building stage's end. Not in scope: an addition to #506, or an issue of its own.
2. **Run what a merge of the base owes before the next stage.** The daemon sees each merge on the branch, and the block's lists are what it owes. It could run the listed test files and the owed heavy commands itself, outside any sandbox, in the machine's turn. Not in scope: it extends #400 and #517.
3. **Count what the block spared.** For each stage, the heavy commands whose input no change touched, with the longest run of each in `heavy-runs.jsonl`, are the record that keeps or drops this mechanism (`skills/core/SKILL.md` *The rule a mechanism is kept against*). Not in scope: it extends #473, which asks the same count of the broad gate.
4. **Say on a work item's line what a merge owes.** Once a merge of the base lands, the view could name the heavy commands whose input it changed. Not in scope: an issue to file.
5. **Hand the same block to a pane.** `chain-command.ts` builds a fix pass's prompt through `fixPassStage` (G5), so a pane's `owed` hands the block with no code of its own. Cheap and in scope: *Scope* item 5.
6. **Name the test files that read a round's diff to the proofer.** A round's prompt could carry the listing of the reviewed paths, so the proofer judges coverage against the files that read them. Not in scope: an issue to file.
7. **Propose `Check inputs` entries and `Tests reading paths` when a repository is connected**, from its package scripts and its test runner. Not in scope: it extends #473.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1. A merge touched a command's input | Given a work item whose phase 2 record commit is followed by a merge of the base that changes `src/renderer/view.ts`, and a `config.json` that names `screenshots` with the input `["src/renderer/"]`; when the fix pass's prompt is built; then it names `screenshots`, its command line and its input, says that its input changed since the phase 2 record's commit, and names `src/renderer/view.ts` | A case of `fixPassStage` in `apps/desktop/test/chain.test.ts`, red against the code at the frame's commit |
| S2. Nothing touched the input | Given S1's work item with no merge; when the fix pass's prompt is built; then it says that no path of the input of `screenshots` changed since that commit, and that the pass's own change owes it where it changes a path of that input | The same case, without the merge |
| S3. The shots the work item commits | Given S1's work item whose directory holds `screenshots/night-watch-dark-build.png` and `screenshots/night-watch-light-build.png` at the head; when either prompt is built; then it names those two files under the command's line, and where the folder holds none it says the work item commits no file there | A case of `heavyRunsLines` and of `buildStage` in `chain.test.ts` |
| S4. The anchor | Given a branch whose newest stage record is the fix pass of round 1, after phase 2's; then `runsSince` names that commit and the fix pass of round 1. Given a branch with no such record; then it names the commit where the branch left its base, the first parent of the oldest commit on the head's line after the commit it shares with the chain's base, read by `ChainBase.reads` where the branch round 1's record names is gone, so a merge of the base on that line keeps the paths it brought; and the shared commit where that line holds no commit. Given a base with which git names no shared commit; then it throws a `ChainStop` | Cases of `runsSince` in `chain.test.ts` |
| S5. The listing | Given `Tests reading paths` naming a stand-in that prints two paths, one of which the worktree does not hold; when a stage's prompt is built after a change since the anchor; then the stand-in is run once in the worktree with each changed path outside the work item's directory as one argument, and the prompt names the path the worktree holds. Given no changed path, the stand-in is not run. Given an exit code other than 0, the prompt quotes the first line it printed and names no file. Given no key, the prompt says the repository names no such command | Cases of `buildStage` in `chain.test.ts` with a stand-in of `test/stand-ins.ts` |
| S6. A declaration that does not read | Given an entry of `Check inputs` keyed by a name `Heavy commands` does not hold, or holding no list of pathspecs, or a pathspec git refuses; then the prompt names each, and for the refused one names every changed path outside the work item's directory as its input's change. Given a `config.json` that holds no JSON object, or a `Check inputs` that holds no object; then the prompt names it in one sentence and names no command as owed | Cases of `heavyInputsOf` in `apps/desktop/test/records-place.test.ts`, and of `fixPassStage` in `chain.test.ts` |
| S7. A pane's fix pass | Given S1's work item in a pane; when the chain command's `owed` hands the fix pass; then the prompt it writes holds the block | A case in `apps/desktop/test/chain-command.test.ts` |
| S8. The bundle's words | Given phase 1's build; when `role-bundle.test.ts` runs; then it finds the rewritten row of a merge and the sentences of steps 4 and 9 that name the block | `apps/desktop/test/role-bundle.test.ts`, and the search of `frame/plan.md` phase 1, which prints nothing |
| S9. Owlery's listing | Given this repository; when `node apps/desktop/scripts/tests-reading.mjs apps/desktop/src/daemon/heavy-runs.ts docs/design.md` runs from its top; then it prints `apps/desktop/test/heavy-run.test.ts` and `apps/desktop/test/themes.test.ts` among its lines, each path from the repository's top once, and loads no test module. Given `scripts/gate.mjs` among the paths; then it prints `apps/desktop/test/repository-gate.test.ts`, which runs that script by its path | `apps/desktop/test/tests-reading.test.ts` |
| S10. Owlery's declaration reads | Given this repository's `agentory/config.json`; when `heavyInputsOf` and `testsReadingOf` read it; then each entry reads, with nothing unread | A case in `records-place.test.ts`, beside the case that reads its `Broad gate` entry |

## Data & interfaces

**The keys**, as Owlery's own `agentory/config.json` holds them after phase 2:

```json
"Heavy commands": {
  "test": "pnpm --filter @owlery/desktop run test",
  "test:app": "pnpm --filter @owlery/desktop run test:app",
  "install": "pnpm install",
  "screenshots": "pnpm --filter @owlery/desktop run screenshots"
},
"Check inputs": {
  "Broad gate": [":(exclude)agentory/threads/"],
  "test:app": ["apps/desktop/src/", "apps/desktop/role-bundle/", "apps/desktop/assets/", "apps/desktop/build.mjs", "apps/desktop/package.json", "pnpm-lock.yaml", "patches/"],
  "screenshots": ["apps/desktop/src/renderer/", "apps/desktop/src/shared/", "apps/desktop/test/screenshots.ts", "apps/desktop/test/screenshots.test.ts", "docs/design.md"],
  "install": [":(glob)**/package.json", "pnpm-lock.yaml", "pnpm-workspace.yaml", "patches/"]
},
"Tests reading paths": "node apps/desktop/scripts/tests-reading.mjs"
```

- An entry of `Check inputs` other than `Broad gate` is read where `Heavy commands` names its key, and its value is the grammar #456 gave every entry (G4). The input of `test:app` is what `build.mjs` builds the app from (G10). The input of `screenshots` is the list G3 states, with the shared modules the renderer draws from (`apps/desktop/src/shared/`) and the run's own file (`apps/desktop/test/screenshots.test.ts`), which review round 1 found it lacked (`trail/rounds/round-1.md` finding 3). The pathspecs of the frame's commit are G15's.
- **`Tests reading paths`** is a command line. The daemon runs it in the worktree at the head with each path appended as one word, each quoted for a POSIX shell (`hooks.ts#shellQuote`), every path from the repository's top. It prints one path from the repository's top on each line, and a line that names no file of the worktree is passed over. It ends within `LISTING_LIMIT_MS`, a constant of the build's, or is ended and read as failed.
- **The folder of a command's files.** A folder of the work item's directory named as a heavy command holds what that command's runs made that the work item commits, such as the shots of `screenshots`. The block names the files the head holds there.

**`stage-records.ts`**:

```ts
// The newest building stage's end, or where none stands the commit where the branch left its base (the first parent of the oldest commit after the one it shares with base.reads, or that shared commit where none follows); a ChainStop where git names no shared commit.
runsSince(worktree: string, standing: Standing, base: ChainBase): Promise<HeavyRuns["since"]>
// What a caller gives to run the listing: the exit code, null where the command was ended, and what it printed.
type Lists = (command: string, paths: readonly string[], worktree: string) => Promise<{ exitCode: number | null; output: string }>
buildStage(place, standing, step, base: ChainBase, lists: Lists)
fixPassStage(place, standing, step, base: ChainBase, lists: Lists)
// The round record as the head holds it, which the chain command's `fix-pass` reads with no listing.
fixPassCommitted(place, standing, step): Promise<string>
```

**`records-place.ts`**:

```ts
interface HeavyInput { name: string; pathspecs: string[] | null; unread: string | null }
heavyInputsOf(configText: string | null, heavy: Readonly<Record<string, string>>): { inputs: HeavyInput[]; unread: string[] }
```

**`chain.ts`**:

```ts
interface HeavyRuns {
  directory: string;
  since: { commit: string; stage: { phase: number } | { round: number } | null };
  runs: readonly { name: string; command: string; input: readonly string[]; changed: readonly string[]; refused: string | null; files: readonly string[] }[];
  unread: readonly string[];
  // null where no key names a command; { unread } where the key's value does not read
  tests: { command: string; asked: number; files: readonly string[] | null; failed: string | null } | { unread: string } | null;
}
heavyRunsLines(given: HeavyRuns): string[]
buildPrompt(given: { ...; runs: HeavyRuns })
fixPassPrompt(given: { ...; runs: HeavyRuns })
fixPassSubject(round: number): string
```

**The block**, as the prompt shows it (the build sets each sentence's words; S1 to S6 hold what each says):

```
Heavy runs, since `1a2b3c4d`, where the fix pass of round 1 ended:
- `screenshots` (`pnpm --filter @owlery/desktop run screenshots`), whose input is `apps/desktop/src/renderer/`, `apps/desktop/src/shared/`, `apps/desktop/test/screenshots.ts`, `apps/desktop/test/screenshots.test.ts`, `docs/design.md`: its input changed in `apps/desktop/src/renderer/view.ts`. The work item commits `screenshots/night-watch-dark-build.png` and `screenshots/night-watch-light-build.png` of it.
- `test:app` (`pnpm --filter @owlery/desktop run test:app`), whose input is ...: no path of its input changed.
Run each command whose input changed, and each one whose input your own change touches, as `skills/verify/SKILL.md` *Scope: cheap and often, broad and once* says, but not a command whose runs make files the work item commits, such as the screenshot run, where a merge of the base alone changed its input and the work item commits no file of it, as named above.

The test files that read the paths changed since then, as `node apps/desktop/scripts/tests-reading.mjs` lists them: `apps/desktop/test/view.test.ts`. List the paths your own change touches with the same command before you hand back.
```

Where `Check inputs` names no heavy command's input, the block is one sentence that says so, and where `Tests reading paths` names no command, one sentence says that too. A command's list of changed paths, and the listing's files, are cut at a count of the build's with a line that says how many more there are.

**The bundle's row of a merge**, in `skills/verify/SKILL.md` *The narrow command still has to be able to fail*:

> | A merge, or a dependency bump | What reads a path the merge changed: each test file that reads one, each heavy command whose input, as `Check inputs` of the `agentory/` root's `config.json` names it, holds one, and the broad gate after the rounds. A run whose input the merge did not touch still holds, and a crafter's prompt names those it touched since the newest building stage ended. |

and the paragraph after the table:

> A merge is the moment the tree stops being the one that was tested, at the paths its diff changed and nowhere else. A heavy command whose runs make files a work item commits in its directory, such as the screenshot run, runs again at a merge only in a work item that commits such a file and where the merge changed a path of its input, and opens and compares those files alone. A work item that commits none runs it at no merge.

**`scripts/suite-reads.mjs`**: `SUITE_READERS: Record<string, string[]>`, each document from the repository's top with the test files that open it, from the repository's top; `SUITE_READS = Object.keys(SUITE_READERS)`. `SCRIPT_READERS: Record<string, string[]>`, each script a test file runs by its path, from the repository's top, with the test files that run it, from the repository's top; at `694035c2` it holds `scripts/gate.mjs`, `scripts/documents-check.mjs`, `apps/desktop/scripts/tests-reading.mjs`, `.github/scripts/rerun-unstarted.mjs` and `pr-check/skills/code-review/scripts/chain_check.py`. `apps/desktop/test/own-repository.ts`: `ownFile(path: string, reader: string)` and `ownScript(script: string, reader: string)`, each called with the test file's `__filename`, throw where the map does not name that file among the path's readers.

**`apps/desktop/scripts/tests-reading.mjs <paths>`** prints, once each and sorted, every test file of `apps/desktop/test` whose import graph reaches a given path as vitest's Node API lists it (G12), each test file among the given paths, and each test file `SUITE_READERS` or `SCRIPT_READERS` names for a given path, through `testsReading(paths, { desktop, top, readers })`, whose `readers` is the list of the two maps. It runs no case and writes no file: the results cache is off, and the configuration is loaded in place with `configLoader: "runner"`, since vite's default loader writes a bundle of `vitest.config.mts` into `apps/desktop/node_modules/.vite-temp/` (`trail/phases/phase-2.md` *What this phase found* item 1).

## Rule changes

- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: The value maps a check's name to a list of git pathspecs, and Owlery reads the entry of `Broad gate`.
  to: The value maps a check's name to a list of git pathspecs, and Owlery reads the entry of `Broad gate` and the entry of each command `Heavy commands` names.
- add
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  to: **A crafter's prompt, for a phase's build and for a fix pass, names each heavy command whose input `Check inputs` names, the paths of that input that changed since the newest building stage ended, and the test files that read the paths that changed.** A building stage runs at its end each heavy command whose input its own change touched, so a run its input owes stands at that stage's end, and a later stage owes it again only where its own change, or a commit since that end, a merge of the base among them, changes a path of its input. The daemon reads that end from the subjects of the commits that record a phase and a fix pass, and takes the commit where the branch left its base where none stands, so a work item built in a pane reads every path since its base. Where the work item's directory holds a folder named as a heavy command, the prompt names the files the work item commits there, the shots of the screenshot run among them, so a run opens and compares those alone. The test files are what the command `Tests reading paths` of the records root's `config.json` prints for those paths, run in the worktree at the head; where the key is absent the prompt says so, and where the command fails it quotes the command's first line. An entry that does not read, or a pathspec git refuses, is named in the prompt, and that command's input is then every path outside the work item's directory, so an entry that does not read costs a run and never skips one. A `config.json` that holds no JSON object, or a `Check inputs` that holds no object, is named in the prompt with no command's input, since every path for every heavy command would name the whole suite as owed, which the broad gate runs.
    check: apps/desktop/test/chain.test.ts apps/desktop/test/records-place.test.ts apps/desktop/test/chain-command.test.ts
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 값은 검사의 이름마다 git pathspec의 목록을 두고, Owlery는 `Broad gate`의 항목을 읽습니다.
  to: 값은 검사의 이름마다 git pathspec의 목록을 두고, Owlery는 `Broad gate`의 항목과 `Heavy commands`가 이름 붙인 명령마다의 항목을 읽습니다.
- add
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  to: **크래프터의 프롬프트, 곧 단계의 빌드와 수정 패스의 프롬프트는 `Check inputs`가 입력을 밝힌 무거운 명령마다, 가장 새로 만든 단계가 끝난 뒤 그 입력에서 바뀐 경로와, 바뀐 경로를 읽는 테스트 파일을 짚습니다.** 만드는 단계는 끝에서, 자기 변경이 입력을 건드린 무거운 명령을 돌립니다. 그래서 입력이 빚진 실행은 그 단계의 끝에 서 있고, 다음 단계는 자기 변경이나 그 끝 뒤의 커밋, 베이스의 머지를 포함한 커밋이 그 입력의 경로를 바꿀 때만 다시 빚집니다. 데몬은 그 끝을 단계와 수정 패스를 기록한 커밋의 제목에서 읽고, 그런 커밋이 없으면 브랜치가 베이스에서 갈라진 커밋을 씁니다. 그래서 칸에서 만든 작업은 베이스 뒤의 모든 경로를 읽습니다. 작업의 디렉터리에 무거운 명령과 같은 이름의 폴더가 있으면, 프롬프트는 작업이 그곳에 커밋한 파일을 짚습니다. 스크린샷 실행의 스크린샷도 그 가운데 하나이고, 실행은 그 파일만 열어 비교합니다. 테스트 파일은 기록 뿌리의 `config.json`에 있는 `Tests reading paths`의 명령이 그 경로들에 대해 출력하는 것이고, 명령은 head의 worktree에서 돕니다. 키가 없으면 프롬프트가 그렇다고 말하고, 명령이 실패하면 명령이 출력한 첫 줄을 옮깁니다. 읽히지 않는 항목이나 git이 거절한 pathspec은 프롬프트에 이름이 적히고, 그 명령의 입력은 작업의 디렉터리 밖의 모든 경로가 됩니다. 그래서 읽히지 않는 항목은 실행을 한 번 더 들게 할 뿐 건너뛰게 하지 않습니다. JSON 객체가 아닌 `config.json`이나 객체가 아닌 `Check inputs`는 프롬프트에 이름이 적히고, 어느 명령의 입력도 되지 않습니다. 모든 무거운 명령에 모든 경로를 주면 테스트 묶음 전체를 빚진 것으로 짚게 되는데, 그것은 전체 검사가 돌리기 때문입니다.
    check: apps/desktop/test/chain.test.ts apps/desktop/test/records-place.test.ts apps/desktop/test/chain-command.test.ts
- change
  file: docs/iadd.md
  section: The root and its configuration
  from: Owlery writes `Commit and pull request language`, `Record language` and `Broad gate`, and reads `Broad gate`, `Heavy commands`, the commands that take their turn on the machine, and `Check inputs`, the paths each check reads, of which the daemon and the pull request check read the broad gate's.
  to: Owlery writes `Commit and pull request language`, `Record language` and `Broad gate`, and reads `Broad gate`, `Heavy commands`, the commands that take their turn on the machine, `Check inputs`, the paths each check reads, of which the daemon and the pull request check read the broad gate's and the daemon reads each heavy command's, and `Tests reading paths`, the command that lists the test files reading given paths.
- change
  file: docs/iadd.ko.md
  section: 루트와 그 설정
  from: Owlery는 `Commit and pull request language`, `Record language`, `Broad gate`를 쓰고, `Broad gate`, `Heavy commands`(기기에서 차례를 기다리는 명령), `Check inputs`(검사마다 읽는 경로)를 읽습니다. `Check inputs` 가운데 데몬과 PR 검사가 읽는 것은 전체 검사의 항목입니다.
  to: Owlery는 `Commit and pull request language`, `Record language`, `Broad gate`를 쓰고, `Broad gate`, `Heavy commands`(기기에서 차례를 기다리는 명령), `Check inputs`(검사마다 읽는 경로), `Tests reading paths`(주어진 경로를 읽는 테스트 파일을 꼽는 명령)를 읽습니다. `Check inputs` 가운데 데몬과 PR 검사는 전체 검사의 항목을 읽고, 데몬은 무거운 명령마다의 항목도 읽습니다.
- add
  file: docs/testing.md
  section: The runs of a work item
  to: **The test files that read given paths are what `node apps/desktop/scripts/tests-reading.mjs <paths>` prints, the command `Tests reading paths` of `agentory/config.json` names, and a phase's and a fix pass's prompt names those that read the paths changed since the newest building stage ended.** It names each test file whose imports reach a path, as vitest's own graph of a run's modules reads them, each test file among the paths, and each test file `scripts/suite-reads.mjs` names as opening a document among them or as running a script among them by its path, and it runs no case. A built-app file reads the built app, which no import names, so its run is the heavy command `test:app`, owed where a path its entry of `Check inputs` selects changed. A phase and a fix pass list the paths they change themselves with the same command before they hand back.
    check: apps/desktop/test/tests-reading.test.ts
- add
  file: docs/testing.ko.md
  section: 작업 하나가 거치는 실행
  to: **주어진 경로를 읽는 테스트 파일은 `agentory/config.json`의 `Tests reading paths`가 이름 붙인 명령 `node apps/desktop/scripts/tests-reading.mjs <paths>`가 출력하는 것이고, 단계와 수정 패스의 프롬프트는 가장 새로 만든 단계가 끝난 뒤 바뀐 경로를 읽는 파일을 짚습니다.** 이 명령은 vitest가 실행의 모듈을 읽는 그래프에서 import가 그 경로에 닿는 테스트 파일, 경로 가운데 테스트 파일인 것, 그리고 `scripts/suite-reads.mjs`가 경로 가운데 문서를 연다고, 또는 경로 가운데 스크립트를 그 경로로 돌린다고 적은 테스트 파일을 꼽고, 테스트는 하나도 돌리지 않습니다. 빌드한 앱 파일은 어떤 import도 짚지 않는 빌드한 앱을 읽으므로, 그 실행은 무거운 명령 `test:app`이고, `Check inputs`에 있는 그 항목이 고르는 경로가 바뀌었을 때 빚집니다. 단계와 수정 패스는 자기가 바꾼 경로를 넘기기 전에 같은 명령으로 꼽습니다.
    check: apps/desktop/test/tests-reading.test.ts
- change
  file: docs/testing.md
  section: A document the suite reads
  from: The list's own comment says which case reads each of its paths.
  to: `SUITE_READERS` of the same file names the test files that open each of its paths, and `ownFile`, given the calling test file, throws for one it does not name among a path's readers, so the listing of the test files that read given paths reads a list the suite holds in step.
- change
  file: docs/testing.ko.md
  section: 테스트 묶음이 읽는 문서
  from: 목록의 경로마다 어느 테스트가 그것을 읽는지는 목록 자신의 주석이 밝힙니다.
  to: 목록의 경로마다 그것을 여는 테스트 파일은 같은 파일의 `SUITE_READERS`가 짚습니다. `ownFile`은 부른 테스트 파일을 받아, 그 파일이 경로를 읽는 파일로 적혀 있지 않으면 예외를 던집니다. 그래서 주어진 경로를 읽는 테스트 파일의 목록은 테스트 묶음이 맞춰 두는 목록을 읽습니다.
- change
  file: docs/design.md
  section: A pull request that changes the window carries its screenshots
  from: They are committed in the pull request's own records under the records root's `threads/`.
  to: They are committed in the work item's directory under the records root's `threads/`, in its folder `screenshots/`, which is named as the heavy command `screenshots` of `agentory/config.json`, so a crafter's prompt names the shots the work item commits.
- change
  file: docs/design.ko.md
  section: 창을 바꾸는 PR은 스크린샷을 싣습니다
  from: 파일은 기록 뿌리의 `threads/` 아래 그 PR의 기록에 커밋합니다.
  to: 파일은 기록 뿌리의 `threads/` 아래 그 작업의 디렉터리에서, `agentory/config.json`의 무거운 명령 `screenshots`와 같은 이름의 폴더 `screenshots/`에 커밋합니다. 그래서 크래프터의 프롬프트가 그 작업이 커밋한 스크린샷을 짚습니다.

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The row of a merge that owes the broad gate whatever the merge touched, and the paragraph that calls it the row narrowed by mistake | `apps/desktop/role-bundle/skills/verify/SKILL.md` *The narrow command still has to be able to fail*, the table's last row and the paragraph after the table | The rewritten row and paragraph of *Data & interfaces*, which name what a merge's diff owes |
| The prose list of the screenshot run's input | `CLAUDE.md` *Work items across sessions and machines*, the bullet opening **A heavy check runs where its input changed**, "the renderer, the screenshot scene (`apps/desktop/test/screenshots.ts`), or a form of `docs/design.md`" | The entry `screenshots` of `Check inputs` in `agentory/config.json`, which the bullet names |
| The prose that says which test file opens each document | `scripts/suite-reads.mjs`, the comment's two items opening "`themes.test.ts` reads" and "`records-place.test.ts` reads" | `SUITE_READERS`, which the listing reads |
| The fix pass record's literal subject | `apps/desktop/src/daemon/stage-records.ts#recordFixPass` | `chain.ts#fixPassSubject`, from which `runsSince` reads the same subject |
| The second parse of `Heavy commands` | `apps/desktop/src/daemon/records-place.ts#heavyCommandsIn` | `heavyCommandsFrom`, which it reads through |

This work adds a mechanism: a key of `config.json`, a block of two prompts with its reader of the newest building stage's end, and a convention that a folder of the work item's directory named as a heavy command holds that command's files. What it takes out in return is the rerun of every heavy command at every merge and every fix pass, and the opening of every shot, which the issue names as the cost, and the copies the table lists. The listing is the repository's own command, so a repository that names none pays nothing for it.

Framed 2026-12-01 by framer, before the build.
