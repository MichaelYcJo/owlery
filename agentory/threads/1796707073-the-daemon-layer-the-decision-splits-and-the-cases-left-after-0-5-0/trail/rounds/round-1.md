# Review round 1: 1796707073-the-daemon-layer-the-decision-splits-and-the-cases-left-after-0-5-0

```iadd
target: f728a89b against origin/release/v0.6.0
```

The round reviews the whole diff `fdd48cd3..f728a89b`, where `fdd48cd3` is the release branch's commit the branch merged at `bf180a45`. That merge resolved nothing (`git show bf180a45` prints no combined diff), so every line of the diff is the branch's own. This is the first round, so no earlier record carries a coordinate or a fact, and every fact below was established in this round.

How the round read the moves. The frame asks first that no case be dropped or weakened in a move. The round listed every case of every `.ts` file under `apps/desktop/test` at `fdd48cd3` and at `f728a89b` with the TypeScript parser, by title, with its callee (`it`, `it.each` with its table, `it.skipIf`, `it.runIf`) and its body with white space folded. That method lists the whole class, since the shared case modules (`*-cases.ts`) hold no case of their own: 4,456 cases at the base and 4,458 at the head.
- Two titles are gone from the tree. One is `chain-command-stages.test.ts`'s "prints `chains` as an empty list…", which `## Removes` names; `chain-finding-chains.test.ts` (`logic`) holds scenarios 4 to 7 as calls at lines 57, 65, 77 and 84, and "prints at `owed` for a fix pass each open finding…" stays at `chain-command-stages.test.ts:254`. The other is `daemon-reads-build-commits.test.ts`'s "counts a commit of code beside the records'…", whose `removed` row in `trail/phases/phase-1.md` names the case of `branch-since-base.test.ts` that holds its facts, with phase 1's mutation runs. Ten other titles are phase 1's renames of the same cases to name five layers.
- No `it.each` table changed, and no case gained or lost `skipIf` or `runIf`.
- 106 cases changed file. The bodies of 94 are unchanged. The bodies of 12 differ only in a helper's new argument (`cleanups`, `"shell"`, `null`), `client` read as `chainClient`, or a creation that names no kind.
- 112 cases kept their file and changed their body. No body holds fewer assertion statements than before. Read one by one, each change takes a pane out of a case that read none of it: the creation's `kind`, a pane command that exits at once and the wait for its exit, a pane named among what runs, and a filter of the pane's `output`. Six assertions changed from reading the creation's pane to reading that no pane stands (see *What matched*).

## Findings

### 1. The work item holds no `changelog.md`, which the last phase owes

```iadd
severity: must
kind: unforeseen defect
location: `agentory/threads/1796707073-the-daemon-layer-the-decision-splits-and-the-cases-left-after-0-5-0/changelog.md`
evidence: executed `ls agentory/threads/1796707073-the-daemon-layer-the-decision-splits-and-the-cases-left-after-0-5-0` (frame, gaps.md, routing.md, trail); read `agentory/threads/1796707073-the-daemon-layer-the-decision-splits-and-the-cases-left-after-0-5-0/gaps.md:32`, `agentory/threads/1796707073-the-daemon-layer-the-decision-splits-and-the-cases-left-after-0-5-0/frame/plan.md:67`
```

Why it matters: the crafter's definition names `changelog.md` among its writes "in the last phase and in every fix pass". `agentic pr-body` copies the file into the pull request's body, and the inspector audits the body. Phase 7 is the last phase: `frame/plan.md` *Phases* ends at row 7, and the fold at `0a4fbc12` ended the work item there. The closed item at `gaps.md:32` says that a later spawn of phase 7 "writes `changelog.md` once the phase closes, since phase 7 is the last". It was closed when the files left went to #1043, and nobody wrote the changelog. The orchestrator asked this round to read whether the changelog claims a time saving, and there is no changelog to read. The fragment below claims none. It names the guard, the panes the moved daemon cases no longer open, and the per-case records.

```markdown
# Changelog: a test layer `daemon` refuses every pane, a work item can be created with no pane, and each case of the `pty` and daemon files is sorted

Issue #1020, part of issue #1011. A test case of the desktop app that started a daemon ran in the layer `pty`, which also allows a terminal pane, so a case that opened a pane it never read failed nothing. This work item adds a layer between `process` and `pty` that refuses every pane, lets a client create a work item with no pane, and reads each case of the `pty` and daemon test files at its body. It moves cases between layers and files. A moved case does the same work in its new file, and the layers before the built app run their files at one shared count, so the move itself makes no run shorter.

- **A test file may open with `// layer: daemon`.** Its cases may start a `Daemon` and connect clients to it. A pane's or a pty's start fails the case, also where the daemon caught the throw, as it catches a setup pane's start. The same guard now holds in `logic` and `process`. `test:unit`, the launcher's slots, the slowed run, the listing of the test files a path names, and `check`'s shards treat a `daemon` file as they treat a `pty` file, and `check`'s step is named "the layers before the built app, shard N of 3".
- **A client's `createWorkItem` may leave out `kind`.** The daemon then makes the work item as it makes one with a kind, starts no session pane, starts the setup pane only where the setup runs a command, and answers `workItemCreated` with `session: null`. The window still sends a kind with each creation, so a window and a daemon of two builds behave as before.
- **The daemon cases that read no pane open none.** They stand in `daemon` files and take their work items from the store or from a creation with no kind. A case that reads a pane stays in `pty`, in a file of its own where its file parted.
- **Each case of the `pty` files, of the daemon's files, and of the `process` and built-app files that #1011's work item (5) left to this issue is sorted in the phase records**: its sort, the layer it stands in and why, and the unit of each case left for the split. `screenshot-command.test.ts` runs under `logic`, two groups of `daemon-restart.test.ts` run under `daemon`, and a duplicate case of `chain-command-stages.test.ts` is removed.
- **A world built once for a whole run of the suite was built, measured and dropped.** Each world that several test files build took 32 to 1,014 ms to build, and no group of files showed the saving apart from the spread of two runs of one tree, so each file goes on building each world it names.
- **The policy documents change at the settle.** `frame/design.md` `## Rule changes` states the layer in `docs/testing.md`, and the `check:` lines of `docs/` that name a file a moved case left.
- **Left to other issues:** the `process` and built-app files this work item did not sort, with the `process` cases that need only `logic` (#1043), and the split of the daemon's decisions from their effects (#1044).
```

```iadd
verdict: fixed c427ff92
answer: `changelog.md` is written at `8c3f8f12` and its class sentence corrected at `c427ff92`, from the round's fragment read against the frame at `a56f7ad1`: the fragment claims no time saving and says the move itself makes no run shorter; its sorted class now names the `process` and built-app files the merges after work item (5)'s frame changed, as *Scope* item 5 reads after the fold at `0a4fbc12`, and names the span cases of finding 2 among the moves; "the same guard" reads "the same end of a case", since `logic` and `process` held a pty guard before and phase 1 added the end that fails a case whose code caught the throw; and a `### Process changes` table holds one row for the sentence of `CLAUDE.md` *Work items across sessions and machines* that phase 1 changed at `a7329f69`, as the plugin's `docs/layout/the-record-layout.md` *A change writes fragments, never a shared file* asks of a diff that changes `CLAUDE.md`. `ls` of the work item's directory now prints `changelog.md`.
```

### 2. Two cases that call `spanLines` and `spanAddress` stand in a `daemon` file, and their H3 rows say they read the daemon's socket

```iadd
severity: must
kind: promise not shown
location: `apps/desktop/test/daemon-line-comments.test.ts:480-516`, `agentory/threads/1796707073-the-daemon-layer-the-decision-splits-and-the-cases-left-after-0-5-0/trail/phases/phase-4.md:118-119`
evidence: read `apps/desktop/test/daemon-line-comments.test.ts:480-516`, `agentory/threads/1796707073-the-daemon-layer-the-decision-splits-and-the-cases-left-after-0-5-0/trail/phases/phase-4.md:37`, `agentory/threads/1796707073-the-daemon-layer-the-decision-splits-and-the-cases-left-after-0-5-0/frame/design.md:71-75`; executed `git show 7f6069f2:agentory/threads/1796642116-the-daemon-pty-cases-move-to-the-lightest-layer-that-shows-them/frame/design.md | grep -n spanLines` (lines 378 and 379 sort both cases `logic`), and a listing of every case of a `daemon` file at `f728a89b` whose body is not `async` (2 of 643, both here)
```

Why it matters: *Scope* item 3 asks that each case of the `pty` files "stands in the lightest layer its body needs", and that a case whose fact a function decides "becomes a call in a file of `logic` or `process`". `daemon-line-comments.test.ts` was a `pty` file, and phase 4 gave it `// layer: daemon`. Its `describe("the lines of a span")` at lines 480 to 516 holds two cases that are already synchronous calls of `spanLines` and `spanAddress` of `src/daemon/daemon-line-comments.ts`: they start no process and no daemon, so their body needs only `logic`. Work item (3)'s G9 at `7f6069f2`, whose sorts phase 4 says it took, sorts both to `logic`. Their rows at `phase-4.md:118-119` read `daemon`, and their grounds say "the case reads it through the daemon's socket; it starts no pane", which the bodies contradict. #1043 reads H3 to sort only the files no table here sorted, and #1011's work item (6) reads where each case stands, so both would take these two cases as daemon cases. The class is whole for cases with a synchronous body: of the 643 cases of `daemon` files at the head, these two are the only ones. An `async` case that starts no daemon is outside that listing, and the round names that part a sample (`## Not judged`).

The fix moves the whole `describe` block, with its fixture `body` and the helpers `old`, `now` and `texts`, into a new `logic` file, removes `spanAddress` and `spanLines` from the import at line 17 of `daemon-line-comments.test.ts`, and corrects the two rows. The fix pass also reads the rules of the `check:` lines that name `daemon-line-comments.test.ts` (`docs/architecture.md` lines 329 and 466, `docs/product.md` line 146, each with its `.ko.md`), and where a rule states the span of acceptance rows 2 and 3, names the line in its hand-back for an operation of `## Rule changes`, as *Scope* item 3 states for a case that left a file.

```ts
// layer: logic
// The lines of a span of a work item's diff, as the daemon reads them for a
// line comment (`src/daemon/daemon-line-comments.ts#spanLines` and
// `#spanAddress`), each a call with no daemon (acceptance rows 2 and 3). The
// add of a comment on such a span, through a daemon's socket, stands in
// `daemon-line-comments.test.ts`.
import { describe, expect, it } from "vitest";
import { spanAddress, spanLines } from "../src/daemon/daemon-line-comments";

// The block of `daemon-line-comments.test.ts` lines 480 to 516 follows here
// unchanged, from `describe("the lines of a span", () => {` to its `});`.
```

```markdown
| takes each drawn line from the span's | function now | logic | `apps/desktop/src/daemon/daemon-line-comments.ts#spanLines` | It calls `spanLines` with no daemon, and stands in `line-comment-spans.test.ts` now. |
| addresses a span on the new side, | function now | logic | `apps/desktop/src/daemon/daemon-line-comments.ts#spanAddress` | It calls `spanAddress` with no daemon, and stands in `line-comment-spans.test.ts` now. |
```

The new file's name `line-comment-spans.test.ts` is the round's choice and stands in no tree yet: the frame leaves the names of the files a case moves to to the build. `node apps/desktop/scripts/tests-reading.mjs` names, for the new file, `citations.test.ts` and `file-sizes.test.ts`, which the fix pass runs with the two changed test files.

```iadd
verdict: fixed 8c2ca805
answer: The `describe` "the lines of a span", with its fixture and helpers, moved whole into the new `logic` file `line-comment-spans.test.ts`, and `spanAddress` and `spanLines` left the import of `daemon-line-comments.test.ts`; both bodies are the text they were. The two rows of `trail/phases/phase-4.md` now read `logic` with `line-comment-spans.test.ts`, and the second names `#spanAddress`: their grounds were false of their own commit, since neither case reads a daemon's socket. Seen able to fail at the new path: `agentic mutate src/daemon/daemon-line-comments.ts` with `if (from.hunk !== to.hunk) return "across";` made `if (false) …` and `spanAddress`'s side made always `new`, under `node scripts/test-in-electron.mjs test/line-comment-spans.test.ts`, gave 2 mutants, 2 red, 0 survived. The class past the round's listing of cases whose body is not `async`: the 60 `daemon` files at `8c3f8f12` ran once under the guard of `logic`, and 13 of 645 cases passed, each in `daemon-accounts`, `daemon-inbox-reads` or `daemon-machine-awake` and each starting a `Daemon` through `daemon(` or `held(` (read), which H1 places in `daemon`; a case that starts git and no daemon fails that run, so that part stays a sample. Of the `check:` lines that name `daemon-line-comments.test.ts`, `docs/architecture.md` lines 329 (the store) and 466 (the batch's way to the crafter) state no span's lines; `docs/product.md` line 146 and the same line of `docs/product.ko.md` state that a person comments on "one line or a span of lines", which the moved cases hold, so each line would take `apps/desktop/test/line-comment-spans.test.ts` by an operation of `## Rule changes`, which this pass names for the framer and does not write.
location: `apps/desktop/test/line-comment-spans.test.ts`
```

### 3. Phase 6's H3 table of `daemon-panes-claude.test.ts` holds no row for its `it.each` case

```iadd
severity: should
kind: handover mismatch
location: `agentory/threads/1796707073-the-daemon-layer-the-decision-splits-and-the-cases-left-after-0-5-0/trail/phases/phase-6.md:174-190`
evidence: executed a script under the round's scratch folder that reads each H3 table of each phase record and the cases of the file it heads at the commit the phase started from (phase 1 at `ca559c08`, 3 at `6c7fe73c`, 4 at `bf180a45`, 6 at `deeaf61c`, 7 at `4c7e57a1`); read `git show deeaf61c:apps/desktop/test/daemon-panes-claude.test.ts` lines 192-203
```

Why it matters: H3 states "Every case of every file the phase read has a row". The script found a row for each case of every table of phases 1, 3, 4 and 7, and of 26 of phase 6's 27 tables. `daemon-panes-claude.test.ts` held 14 cases at `deeaf61c`, and its table holds 13 rows. The case with no row is the `it.each` "launches a Claude Code pane of a work item whose worktree holds %s with the settings alone", at lines 192 to 203. The row "launches a Claude Code pane of a work item whose" names the case at line 148 by its grounds, and its opening words name both cases, so H3's "enough to name one case" does not hold for it either. #1043's frame "sorts no file an H3 table here already sorted", so it would skip the file and leave this case unsorted.

```markdown
| launches a Claude Code pane of a work item whose worktree holds Owlery's | running system | pty | - | It reads the bundle, the run folder's head and the chain command's launcher a pane is started with, the pane's start. |
| (each) launches a Claude Code pane of a work item whose worktree holds %s | running system | pty | - | It reads the arguments and the variables a Claude Code pane of a worktree on no chain of Owlery's is started with, the pane's start. |
```

The first line replaces the row at line 180, and the second follows it.

```iadd
verdict: fixed f3a633dc
answer: The row of `daemon-panes-claude.test.ts`'s table in `trail/phases/phase-6.md` now opens "launches a Claude Code pane of a work item whose worktree holds Owlery's", and the `it.each` case "launches a Claude Code pane of a work item whose worktree holds %s with the settings alone" has the row after it, `running system` in `pty`, read at its body at `deeaf61c`: it reads the arguments and the variables of the Claude Code pane its creation starts. The table holds 14 rows for the file's 14 cases.
```

### 4. Two cells of `frame/plan.md` *Phases* state what HEAD contradicts: phase 5's command and phase 7's status

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1796707073-the-daemon-layer-the-decision-splits-and-the-cases-left-after-0-5-0/frame/plan.md:65`, `agentory/threads/1796707073-the-daemon-layer-the-decision-splits-and-the-cases-left-after-0-5-0/frame/plan.md:67`
evidence: executed `git diff --stat 3e95a046 3f1b68a5 -- apps scripts` (prints nothing), `git diff --stat 3e95a046 f728a89b -- apps scripts` (43 files changed), `git grep -n -F '3e95a046 HEAD' -- agentory/threads/1796707073-the-daemon-layer-the-decision-splits-and-the-cases-left-after-0-5-0` (only `frame/plan.md:65`)
```

Why it matters: the inspector reads *Phases* and runs what a *Verified by* cell names. Row 5's cell says "Once the store's code is reverted, `git diff --stat 3e95a046 HEAD -- apps scripts` prints nothing". At HEAD that command prints 43 files, because phases 6 and 7 changed `apps/` after the revert. The fact the cell means holds at the revert commit: `git diff --stat 3e95a046 3f1b68a5 -- apps scripts` prints nothing, as `gaps.md` lines 17 and 18 already say. A reader who runs the cell's command reads a revert that left code behind. Row 7's Status reads "part built", while the same row's *Delivers* cell, narrowed by the fold at `0a4fbc12`, names exactly what `ec3a25bc` built, and the second row of *Alternatives considered* ends the work item with phase 7 as built. A reader of the Status would take phase 7 for unfinished and wait for, or spawn, the rest. The search on `3e95a046 HEAD` is a sample of the first fact's statements, and found it in this cell alone.

```markdown
In the *Verified by* cell of row 5:
Once the store's code is reverted, `git diff --stat 3e95a046 3f1b68a5 -- apps scripts` prints nothing.

The Status cell of row 7:
built, `ec3a25bc`: the files of `frame/design.md` G6 and `daemon-restart.test.ts`, with the three moves; the files left go to #1043, each named in `trail/phases/phase-7.md`
```

The Status cell is the crafter's to write. The *Verified by* cell is the orchestrator's to fold (`skills/implement/SKILL.md` *3. The SDD file set*).

```iadd
verdict: fixed 8c3f8f12
answer: Phase 7's Status cell reads "built, `ec3a25bc`, recorded at `0b5506bf` and `38bd6ff6`", with the files it sorted and the files left going to #1043, as its *Delivers* cell reads since the fold at `0a4fbc12`; the *Verified by* cell of phase 5 was the orchestrator's fold at `a56f7ad1`. `trail/phases/phase-7.md`'s sentences "This spawn built part of the phase" and *The files left* state the phase at `ec3a25bc` before the cut, and stand as they read.
location: `agentory/threads/1796707073-the-daemon-layer-the-decision-splits-and-the-cases-left-after-0-5-0/frame/plan.md:67`
```

### 5. `daemon-run.ts` types and documents every creation's answer as carrying a pane, while the cases now create with no kind and read that answer through it

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/daemon-run.ts:97-104`, `apps/desktop/test/daemon-creation.test.ts:365-366`
evidence: read `apps/desktop/test/daemon-run.ts:97-104`, `apps/desktop/test/daemon-creation.test.ts:360-372`; executed `git grep -n -F 'as every creation of the cases sends one' -- apps` (only `daemon-run.ts:100`), and `grep -n 'type: "createWorkItem"' apps/desktop/test/*.ts | grep -v 'kind:' | wc -l` (77 creations name no kind at the head)
```

Why it matters: phase 2 typed `client(...).message("workItemCreated")` as `Answered`, whose `session` is `SessionInfo`. Its docstring says the answer carries the pane "as every creation of the cases sends one", and that a case which creates with no kind "reads it from `messages`". Phases 3 to 6 then made 77 creations of the cases name no kind, and cases read their answer through `message("workItemCreated")`: `daemon-creation.test.ts:365-366` sends a creation with no kind and takes `workItem` from that call. The type says `session` is a pane's info, and the daemon sends `null`. A later case that reads `session.id` after such a creation passes the typecheck and fails with a `TypeError`, and the docstring tells its author that this cannot happen. The search on the sentence's words is a sample: it finds the docstring and no other statement in other words.

```ts
/**
 * What `client(...).message` gives for a message of `type`: the message, and for
 * `workItemCreated` an answer typed as one to a creation that names a kind of
 * pane, whose `session` is that pane's info. A creation that names no kind is
 * answered with `session: null` (`daemon-creation-no-pane.test.ts`), which this
 * type does not show: a case that creates with no kind reads only `requestId`
 * and `workItem` of the answer, or reads the answer from `messages`.
 */
```

```iadd
verdict: fixed 1a0feec2
answer: `daemon-run.ts#Answered`'s docstring now says the answer is typed as one to a creation that names a kind, that a creation with no kind is answered with `session: null`, which the type does not show, and that a case which creates with no kind reads only `requestId` and `workItem` of the answer or reads it from `messages`; the type stays, since phase 2 chose it over a null check at each read after a creation with a kind (`trail/phases/phase-2.md`). `git grep -n -F 'as every creation of the cases sends one' -- apps` prints nothing; the two cases that read a null `session` take the answer from `messages` (`daemon-creation-no-pane.test.ts:22`, `daemon-panes-setup.test.ts:73`).
```

## Confirmations

What matched: *Scope* item 1 and H1. `apps/desktop/scripts/layers.mjs` holds five layers in H1's order with a `daemon` budget of 60 s. The project `daemon` of `apps/desktop/vitest.config.mts` resolves node-pty to `test/pty-guard.ts` and loads `test/pty-guard-setup.ts` and `test/slowed-process.ts`. `SLOT_LAYERS` of `suite-turn.mjs`, `test:unit` of `package.json`, the comments of G5's places, `check.yml`'s step and `CLAUDE.md`'s sentence on the slots name the layer (read, `git diff fdd48cd3 f728a89b` over those paths). `layers.test.ts` and the moved and new files passed under their guards (executed, `## Probes`).

What matched: *Scope* item 2 and H2. `protocol.ts` types `kind` as optional and `session` as `SessionInfo | null`. `daemon-creation.ts` starts the session pane only where `kind` is given, and `renderer.ts` takes a pane only from a `session` that is not null. `form.ts:402` sends `kind: kind.kind` in each creation, which A8 stands on (read).

What matched: the phase records' claim that each moved case kept its body. Of 106 cases that changed file, 94 bodies are unchanged and 12 differ only as the opening paragraph says (executed, the listing of the cases by title).

What matched: phase 6's claim, in its *Seen red* and in `gaps.md`'s open item of *Not done*, that the six assertions changed to read no pane were never shown red, because the guard fails such a case first. A pane appears in `sessions` only through `PanesSubject.startSession`, whose pty start the guard of `daemon` refuses. An uncaught throw fails the run, and a caught one fails the case at `pty-guard-setup.ts`'s `afterEach`. So in a `daemon` file the guard holds the fact before any of the six assertions reads it, and each assertion holds no fact the guard does not. The claim is honest, and the item stays open as written (read). The `setupCommandFor` of "records a setup whose pane could not start as failed" throws before any pty start, so that case passes the guard by a path that starts no pane (read, `daemon-panes-setup-no-pane.test.ts:55-63`).

What matched: the H4 figure of the world store's revert. `git diff --stat 3e95a046 3f1b68a5 -- apps scripts` printed nothing (executed). The store's code stands in no file of the head.

What matched: the work's value, as the orchestrator stated it to the owner. No sentence of the frame, of `gaps.md` or of a phase record claims that this work makes the suite faster. A11 asks only that no file or group stands above its time before by more than the spread of two runs of one tree. Phase 3's sum, 570.4 s against 376.8 s, stands on loads of up to 91.52 before and about 6 after, and its record says "the record claims no cause for them". The groups of phases 4, 6 and 7 read 0.85 to 1.06, and phase 4's 1.42 is closed by phase 5's runs at a low load. Phase 5 dropped the store on a measured saving inside that spread (read, the H4 sections of `trail/phases/phase-3.md` to `phase-7.md`).

What matched: the class of *Scope* items 3 and 5, read against the H3 tables. The 71 `pty` files of G4 at the base are the 1 file of phase 1, the 25 of phase 3, the 19 of phase 4 and the 27 of phase 6, `daemon-panes-alive.test.ts` among phase 6's and `daemon-reads-build-commits.test.ts` among phase 1's. Phase 7's 32 tables are G6's 31 files without `screenshots.test.ts` and `daemon-restart.test.ts`. Every case of those files has a row, but for finding 3 (executed, the H3 script).

What matched: the moves of *Scope* item 5. The two groups of `daemon-restart.test.ts` stand in `daemon-reads-records.test.ts` and `daemon-route-commit.test.ts`, `screenshot-command.test.ts` opens with `// layer: logic`, and the case of `## Removes` is gone with its facts held as the cell says. The branch changes no file left for #1043 but `reach-guard.test.ts` and `slowed-process.test.ts`, as the *Overlap with the release* row for #1043 says (executed, `git diff --name-only fdd48cd3 f728a89b` over the 83 files of `trail/phases/phase-7.md` *The files left*).

What matched: `## Rule changes`. Each of the 92 operations' `from` stands once in its file at the head, and each test file a `to` names on a `check:` line exists (executed, a script under the round's scratch folder that reads each operation and searches its document). The chain check printed no notice on a test pin or a copy in them.

One subject: `apps/desktop/src/renderer/renderer.ts` grew by one line, a comment and a null check in the handler of `workItemCreated`, and stays the window's connection, its screens and the table that takes each message of the daemon to its handler, which its header names as its one subject.

The H4 tables of phases 4 to 7 give each run's load as a column, where H4 puts the loads above the table. Each value H4 asks for stands in them under its own name, so no reader of H4 reads a figure wrong, and the round opens no finding on the layout.

## Not judged

| What | Location | Who answers |
|---|---|---|
| A9 over the whole suite: each case of a `daemon`, `process` or `logic` file passes under its guard in one run. The round ran the eight files of `## Probes` alone. | `agentory/threads/1796707073-the-daemon-layer-the-decision-splits-and-the-cases-left-after-0-5-0/gaps.md:12-21` | the orchestrator, by the broad gate's first run |
| A5's shards of `check`'s `unit`. | `.github/workflows/check.yml:109` | the orchestrator, at the pull request's `check` |
| Whether each `pty` row of H3 names a pane its case truly reads, and each `after a split` row its true unit. The round read the bodies of the cases that changed and a sample of the rows; the class runs to about a thousand rows. | the H3 tables of `trail/phases/phase-3.md`, `phase-4.md`, `phase-6.md` and `phase-7.md` | the inspector, and #1044's frame for the rows `after a split` |
| Whether an `async` case of a `daemon` file starts no daemon and needs a lighter layer. The listing of finding 2 reaches only the cases whose body is not `async`. | the `daemon` files at `f728a89b` | the fix pass of finding 2, by a run of the `daemon` files under the guard of `logic`, as phase 7 ran the `process` files of its class |
| Whether each `check:` line's rule is read right against each case that left a file it names. The round placed every operation, and read the rules of `docs/architecture.md` line 363 and the route rules. | `agentory/threads/1796707073-the-daemon-layer-the-decision-splits-and-the-cases-left-after-0-5-0/frame/design.md:133-608` | the settling session, which applies them |
| The screenshot run, which `Check inputs` selects for the change of `apps/desktop/src/renderer/` and `apps/desktop/src/shared/`. | `agentory/threads/1796707073-the-daemon-layer-the-decision-splits-and-the-cases-left-after-0-5-0/gaps.md:10` | the orchestrator |

The broad gate is not this round's, and the suite stands `unverified` for this round: the orchestrator answers it, by its runs on the real path and then its broad run, in the order of the plugin's `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket*, and the inspector's spawn after them.

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/layers.test.ts test/daemon-creation-no-pane.test.ts test/daemon-panes-setup-no-pane.test.ts test/daemon-reads-records.test.ts test/daemon-route-commit.test.ts test/screenshot-command.test.ts test/daemon-work-items-archive.test.ts test/daemon-conversations-no-pane.test.ts` in `apps/desktop` | exit 0; 8 files and 55 tests passed; the report printed `logic` 1 file, `process` 1 file and `daemon` 6 files |
| `git diff --stat 3e95a046 3f1b68a5 -- apps scripts` | printed nothing, exit 0 |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.6.0` | named `apps/desktop/src/renderer/renderer.ts`, 830 lines against 829 at the merge base |
| The listing of every case at `fdd48cd3` and `f728a89b` by the TypeScript parser, compared by title, callee and body | 2 titles gone, both accounted for; 106 cases changed file, 94 with the same body; 112 bodies changed in place, none with fewer assertion statements |
| The H3 script over the phase records | every case has a row but the `it.each` of finding 3; 1,310 rows over 104 tables |
| The placement of each operation of `## Rule changes` at the head | 92 operations, each `from` found once, each named test file present |
