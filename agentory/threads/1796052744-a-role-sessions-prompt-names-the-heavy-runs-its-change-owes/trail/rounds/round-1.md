# Review round 1: 1796052744-a-role-sessions-prompt-names-the-heavy-runs-its-change-owes

```iadd
target: 2473c8a1 against origin/release/v0.3.0
```

The round read the whole branch, `0ff7b99b..2473c8a1`, against the frame as its last fold left it (`5dfb1eb2`, judged at `2473c8a1`): compliance with `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `CLAUDE.md` and the role bundle first, then quality. It read `routing.md`, the three frame files, `gaps.md` and `changelog.md` whole at the target; the work item holds no `pr.md`. No earlier round stands, so no coordinate or verdict was carried from one. The runs and the breaks the two phase records list (`trail/phases/phase-1.md` *The phase's runs* and *Seen red, and each unit broken*, `trail/phases/phase-2.md` the same) are the implementer's account: this round read them as claims and ran none of the suite again.

`SCRIPT_READERS`, which the fold of `5dfb1eb2` takes into *Scope* item 8 and which the fix pass after this round builds, is not built at the target. Finding 5 judges that its shape needs one part the frame does not give it.

## Findings

### 1. A branch with no stage record that merged its base gets a block that names none of the merge's paths

```iadd
severity: should
location: `apps/desktop/src/daemon/stage-records.ts:132-140`, `apps/desktop/test/chain.test.ts`, `agentory/threads/1796052744-a-role-sessions-prompt-names-the-heavy-runs-its-change-owes/frame/design.md:40`, `agentory/threads/1796052744-a-role-sessions-prompt-names-the-heavy-runs-its-change-owes/frame/design.md:76`, `agentory/threads/1796052744-a-role-sessions-prompt-names-the-heavy-runs-its-change-owes/changelog.md:7`
evidence: executed `sh <scratch>/round-1/test_tmp_anchor.sh`; `git grep -n -F -e "every path since its base" -e "where the branch left its base" -e "every input path since its base" -e "the commit it last shared with the base" -e "the commit the head shares with the chain's base" -- agentory/threads/1796052744-a-role-sessions-prompt-names-the-heavy-runs-its-change-owes apps/desktop/src`; read `apps/desktop/src/daemon/stage-records.ts:132-140`, `apps/desktop/src/daemon/worktrees.ts:1504-1507`
```

Why it matters: the rule change of `frame/design.md:180` says a later stage owes a heavy command again where "a commit since that end, a merge of the base among them, changes a path of its input", and that where no stage record stands the daemon "takes the commit where the branch left its base ... so a work item built in a pane reads every path since its base". `changelog.md:7` and `frame/plan.md:11` say the same. `runsSince` (`stage-records.ts:133`) takes `git merge-base <head> <base.reads>` as that commit. Once the branch has merged its base, the merge base is the base's tip that the merge brought in, not the commit the branch left. The block is then read from after the merge, and every path the merge changed falls out of it.

The probe built a branch with one commit of its own, then merged a base commit that changed `src/renderer/view.ts`. `git merge-base HEAD main` named the base's tip, `d799c82d`, and not the fork, `c2deb428`. The diff from the merge base under `src/renderer/` printed nothing; the diff from the fork printed `src/renderer/view.ts`. So a pane-built work item that merges its base before its first fix pass from Owlery gets `` `screenshots` ...: no path of its input changed. ``, which tells the crafter to skip the run the merge owes. The case of S4 (`chain.test.ts`, "reads the newest building stage's end ...") asks `runsSince` at `commits.routing`, before the fixture's merge, so it holds only the branch that never merged.

The cause is `frame/design.md` *Scope* item 3 and S4, which name "the commit the head shares with the chain's base". That reads the same as the commit the branch left only until a merge. The search printed the statements of the fallback: `changelog.md:7`, `frame/design.md:40`, `:76` and `:180`, `frame/plan.md:11`, `trail/phases/phase-1.md:17` (a phase record, which stays as written), `chain.ts:1764` (the block's words, which stay true once the commit is the fork) and `stage-records.ts:121`. The search runs on the fact's words, so it is a sample: a statement in other words escapes it.

```ts
// apps/desktop/src/daemon/stage-records.ts, runsSince; add `commitNamed` to the import from "./worktrees".
export async function runsSince(worktree: string, standing: Standing, base: ChainBase): Promise<HeavyRuns["since"]> {
  const fork = await sharedCommit(worktree, standing.head, base.reads);
  if (fork === null) throw new ChainStop(`the branch and its base ${base.named} share no commit, so no commit stands to read the heavy runs since`);
  const line = await lineSubjects(worktree, fork, standing.head);
  for (const { commit, subject } of line) {
    const stage = stageRecorded(subject);
    if (stage !== null) return { commit, stage };
  }
  // After a merge of the base the shared commit is the base's merged tip. The branch left its base at the first parent of the oldest commit on its own line, so the merge's paths stay among those read.
  const oldest = line.at(-1);
  const left = oldest === undefined ? null : await commitNamed(worktree, `${oldest.commit}^`);
  return { commit: left ?? fork, stage: null };
}
```

The docstring at `stage-records.ts:119-130` then says "the first parent of the oldest commit on the head's own line after the commit it shares with the base, the commit where the branch left its base, with no stage". `frame/design.md:40` and `:76` say the same in place of "the commit the head shares with the chain's base", and `changelog.md:7` in place of "the commit the branch shares with the chain's base". `chain.test.ts` gains a case of `runsSince` on a branch with no stage record whose base changed `src/renderer/view.ts` and was merged: it names the commit the branch was cut at, and a fix pass's block names `src/renderer/view.ts`. The case is shown red against the code at the target.

```iadd
verdict: fixed 2b6f6e5c
answer: `runsSince` now gives, where the branch's own line holds no record of a building stage, the first parent of the oldest commit on that line, and the shared commit where the line holds none, as the paste-ready fix has it; its docstring says why a merge of the base needs it, and `changelog.md:7` says "the commit where the branch left the chain's base, before any merge of the base the branch made since". The case of S4 in `apps/desktop/test/chain.test.ts` gains a branch `pane`, cut at the routing's commit, that merges `main` after `main` changed `src/renderer/view.ts`, and asks that `runsSince` names the commit the branch was cut at; the case of S1, S2 and S6 asks that a fix pass's block on that branch names `src/renderer/view.ts` since that commit. Both failed against the code at the target (`runsSince` gave the merged tip, and the block said no path of the input changed) and pass after the fix; the fix's return written back as `{ commit: fork, stage: null }` through `agentic mutate` turned both red. The finding's search, run again at HEAD, prints `changelog.md:7`, now corrected; `chain.ts:1766`, `stage-records.ts:121` and `:127`, `frame/design.md:180` and `frame/plan.md:11`, which say "where the branch left its base" or "every path since its base" and which the fix makes true; `trail/phases/phase-1.md:17`, a phase record that stays as written; this record; and `frame/design.md:40` and `:76`, which still name the commit the head shares with the base, as `frame/design.md:111` does in words the search does not hold. The crafter writes no frame line, and its hand-back names those three for the orchestrator's fold.
```

### 2. A close of the daemon during the listing starts the crafter's session after the close

```iadd
severity: should
location: `apps/desktop/src/daemon/daemon.ts:5850-5865`, `apps/desktop/test/chain.test.ts`, `agentory/threads/1796052744-a-role-sessions-prompt-names-the-heavy-runs-its-change-owes/gaps.md:7`
evidence: read `apps/desktop/src/daemon/daemon.ts:1139-1186`, `apps/desktop/src/daemon/daemon.ts:5244-5274`, `apps/desktop/src/daemon/daemon.ts:3194-3220`, `apps/desktop/src/daemon/daemon.ts:3104-3114`, `apps/desktop/src/daemon/gate.ts:173-184`, `apps/desktop/src/daemon/stage-records.ts:183-197`; executed `git grep -n -e "Tests reading paths" -e "TESTS_READING_KEY" -e "runListing" -- apps/desktop/test`
```

Why it matters: the docstring of `Daemon#listing` (`daemon.ts:5850-5857`) says "Nothing starts once the daemon has closed: the stage then fails with the daemon's close". `trail/phases/phase-1.md:27` claims the runner "starts nothing once it has closed", judged against #513's rule in `Daemon#close`'s docstring that nothing starts after the close. That holds where the close comes before the listing: the check at `daemon.ts:5862` throws. It does not hold where the close comes during the listing, which is where a 120 s command spends its time.

`close` sets `closed` (`daemon.ts:1140`), waits up to `COMMIT_CLOSE_WAIT_MS` for words, then aborts `ending` (`:1180`). `runListing` then stops the command and returns `{ exitCode: null }` (`gate.ts:181-184`). It throws nothing. `heavyRunsOf` writes "it was ended before it exited" (`stage-records.ts:194`), `buildStage` or `fixPassStage` returns its prompt, and `runStage` checks `closed` only after the session (`daemon.ts:5274`). Before it, `beginHeadless` and `startHeadless` start the adapter with no check of `closed` (`daemon.ts:3194-3220`, `:3104-3105`). The adapter is stopped only once it has started (`:3113`). So a close during a listing launches a crafter's process after the close, and the close waits for it.

The closing memo's row (`gaps.md:7`) names the review chain as the answerer of whether the refusal after the close holds. The answer is that the refusal holds before the listing and not during it. The search found no case of the daemon's chain that names `Tests reading paths`: the cases of the listing run `runListing` (`gate.test.ts`), `buildStage` with a runner of their own (`chain.test.ts`), and the chain command (`chain-command.test.ts`). So nothing runs `Daemon#listing`, and this defect leaves the suite green.

```ts
// apps/desktop/src/daemon/daemon.ts, Daemon#listing
  private listing(): Lists {
    return async (command, paths, worktree) => {
      const env = await this.commandEnvironment();
      if (this.closed) throw new ChainStop("the daemon closed");
      const listed = await runListing({ command, paths, cwd: worktree, env, ended: this.ending.signal });
      // A close during the listing ends it, and the stage then starts no session.
      if (this.closed) throw new ChainStop("the daemon closed");
      return listed;
    };
  }
```

The docstring then says that a close during the listing ends it and fails the stage, so no session starts. `chain.test.ts` gains a case of the daemon's chain whose records root names a `Tests reading paths` stand-in that waits. The daemon is closed while the stand-in runs, and the fake adapter then reports no started session. The case is shown red against the code at the target. The memo's row is then marked `closed`.

```iadd
verdict: fixed f659b03a
answer: `Daemon#listing` throws `ChainStop("the daemon closed")` after `runListing` returns where the daemon closed meanwhile, as the paste-ready fix has it, so the build or the fix pass ends with the close before `runStage` begins a session; its docstring says that a close during the listing fails the stage too. `apps/desktop/test/chain.test.ts` gains the case opening "starts no crafter's session where the daemon closes while its chain runs the command of `Tests reading paths`": the records root of the built work's world names a stand-in listing that marks its start and sleeps, the daemon is closed once the mark stands, and the noted adapter reports no start. Against the code at the target it failed with one crafter's start, the build of phase 1; it passes after the fix, and the second check removed through `agentic mutate` turned it red. The row of `gaps.md` on `Daemon#listing` is marked `closed` with that case. The finding's search, run again at HEAD, prints that case at `chain.test.ts:2334` and `:2341` beside the earlier hits, so a case of the daemon's chain now names `Tests reading paths`.
```

### 3. The screenshot run's declared input leaves out the scene's own file and the shared modules the renderer draws from

```iadd
severity: should
location: `agentory/config.json:15`, `agentory/threads/1796052744-a-role-sessions-prompt-names-the-heavy-runs-its-change-owes/frame/design.md:98`, `agentory/threads/1796052744-a-role-sessions-prompt-names-the-heavy-runs-its-change-owes/frame/design.md:104`
evidence: read `apps/desktop/test/screenshots.test.ts:1-5`, `apps/desktop/test/screenshots.test.ts:195-217`, `apps/desktop/test/screenshots.ts:6-11`, `apps/desktop/package.json:32`; executed `grep -rn 'from "\.\./shared/' apps/desktop/src/renderer | cut -d'"' -f2 | sort | uniq -c`
```

Why it matters: `CLAUDE.md:20` says the screenshot run runs where a diff changes what the window draws, and now defines that as "a path the `screenshots` entry of `Check inputs` ... selects". The entry (`config.json:15`) is `apps/desktop/src/renderer/`, `apps/desktop/test/screenshots.ts` and `docs/design.md`, the prose list the bullet held before. Once the daemon reads it, a path it leaves out is a run the block says nobody owes. That is the opposite of the frame's own rule that a declaration "costs a run and never skips one" (`frame/design.md:180`).

Two inputs of the shots are missing. First, `pnpm run screenshots` runs `test/screenshots.test.ts` (`package.json:32`), and that file's header says it builds the scene: it "starts the built app ... on a temporary repository with sixteen work items, one in each state". `test/screenshots.ts`, which the entry names, holds the list of views and helpers. A change of the scene in `screenshots.test.ts` is outside the entry. Second, the renderer imports `apps/desktop/src/shared/` 24 times (`appearance`, `protocol`, `inspection-sheet` and others), and `screenshots.ts:7` imports `src/shared/appearance`. A change there can change what a shot draws and is outside the entry. The frame took the list from G3 as written (`frame/design.md:104`).

```json
"screenshots": ["apps/desktop/src/renderer/", "apps/desktop/src/shared/", "apps/desktop/test/screenshots.ts", "apps/desktop/test/screenshots.test.ts", "docs/design.md"],
```

The same line replaces the entry in `frame/design.md:98`. `frame/design.md:104` reads: "The input of `screenshots` is the list G3 states, with the scene's own file `apps/desktop/test/screenshots.test.ts` and the modules the renderer imports from `apps/desktop/src/shared/`." The case of S10 in `records-place.test.ts` reads the entry from the file, so it needs no edit. Whether the daemon's words the window shows, such as `chain.ts#stoppedSays`, which `screenshots.test.ts:202` imports, and `apps/desktop/src/main/` belong in the input too is a judgment this round leaves to the orchestrator (`## Not judged`).

```iadd
verdict: fixed 50b3029d
answer: The `screenshots` entry of `Check inputs` in `agentory/config.json` is the paste-ready line: `apps/desktop/src/renderer/`, `apps/desktop/src/shared/`, `apps/desktop/test/screenshots.ts`, `apps/desktop/test/screenshots.test.ts` and `docs/design.md`. `git diff --name-only --no-renames 0ff7b99b~1 0ff7b99b` with those five pathspecs printed `apps/desktop/src/shared/inspection-sheet.ts`, `apps/desktop/src/shared/protocol.ts` and `apps/desktop/test/screenshots.test.ts` beside six renderer files, `apps/desktop/test/screenshots.ts` and `docs/design.md`, so each new pathspec selects what it names, and the case of S10 in `records-place.test.ts`, which reads the entry from the file, passes. A change of data adds no case. `frame/design.md:98` and `:104` still give the old entry; the crafter writes no frame line, and its hand-back names both for the orchestrator's fold. The round's `## Not judged` row on `chain.ts#stoppedSays` and `apps/desktop/src/main/` stays the orchestrator's.
```

### 4. The block tells a crafter to run the screenshot run after a merge in a work item that commits no shot

```iadd
severity: should
location: `apps/desktop/src/daemon/chain.ts:1783`, `apps/desktop/role-bundle/skills/verify/SKILL.md:279-283`, `apps/desktop/test/chain.test.ts`, `apps/desktop/test/role-bundle.test.ts`, `agentory/threads/1796052744-a-role-sessions-prompt-names-the-heavy-runs-its-change-owes/frame/design.md:151`, `agentory/threads/1796052744-a-role-sessions-prompt-names-the-heavy-runs-its-change-owes/frame/design.md:164`
evidence: read `apps/desktop/src/daemon/chain.ts:1761-1788`, `CLAUDE.md:20`, `apps/desktop/role-bundle/skills/verify/SKILL.md:275-283`, `apps/desktop/role-bundle/agents/crafter.md:46-55`
```

Why it matters: `CLAUDE.md:20` holds the owner's rule that "a work item that commits no shot runs it at no merge". The issue asks the prompt to name "the views whose shots the work item commits" for that reason. Between a building stage's end and the next stage, the commits that change code are a merge of the base and nothing else of the crafter's. So for a work item with no shot, "its input changed" means that a merge changed it. The block still ends with "Run each command whose input changed, and each one whose input your own change touches" (`chain.ts:1783`), and `crafter.md` step 4 repeats it. The crafter is told to take the run the owner's rule says it does not owe.

The bundle's paragraph (`SKILL.md:279-283`) reads two ways. It says "A heavy command whose files the work item commits in its directory ... runs again at a merge only where the work item commits such a file". In a work item that commits no shot, the screenshot run is not "a heavy command whose files the work item commits", so read one way the paragraph does not apply, and the row of a merge above it owes the run. Read the other way, it owes nothing. `skills/writing-style/SKILL.md` *에이전트와 검사가 읽는 글은 한 가지로만 읽히게 쓴다* asks for one reading of text an agent reads. The frame's block and paragraph (`frame/design.md:151`, `:164`) are where both came from.

```ts
// apps/desktop/src/daemon/chain.ts:1783, the line after the runs
    ...(runs.length === 0 ? [] : ["Run each command whose input changed, and each one whose input your own change touches, as `skills/verify/SKILL.md` *Scope: cheap and often, broad and once* says. A command whose runs make files a work item commits, such as the screenshot run, is owed by a change you did not make only where the work item commits a file of it, as named above."]),
```

```markdown
A merge is the moment the tree stops being the one that was tested, at the
paths its diff changed and nowhere else. A heavy command whose runs make
files a work item commits in its directory, such as the screenshot run, runs
again at a merge only in a work item that commits such a file and where the
merge changed a path of its input, and opens and compares those files alone.
A work item that commits none runs it at no merge.
```

`frame/design.md:151` and `:164` take the same sentences. The pins of `role-bundle.test.ts` (S8) and the expected lines of the case of `heavyRunsLines` in `chain.test.ts` follow them. `crafter.md` step 4, after "Run each command whose input changed or whose input your own change touches", gains "but a command whose runs make files the work item commits only where it commits one". Its pin in `role-bundle.test.ts` follows.

```iadd
verdict: fixed de6e1187
location: `apps/desktop/role-bundle/agents/crafter.md`, `agentory/threads/1796052744-a-role-sessions-prompt-names-the-heavy-runs-its-change-owes/changelog.md`
answer: The block's sentence after the runs (`chain.ts#heavyRunsLines`) now reads, in one sentence, "Run each command whose input changed, and each one whose input your own change touches, as `skills/verify/SKILL.md` *Scope: cheap and often, broad and once* says, but not a command whose runs make files the work item commits, such as the screenshot run, where a merge of the base alone changed its input and the work item commits no file of it, as named above." The pass wrote it in its own words: the paste-ready "a change you did not make" also holds, on a branch with no stage record read from where it left its base, the work item's own earlier commits, whose change of the window the owner's rule does not spare, so the sentence names the merge, and the exception stands in the sentence it narrows. The bundle's paragraph after the table of `skills/verify/SKILL.md` is the paste-ready text, and `agents/crafter.md` step 4 takes the same exception into its sentence on what to run; `changelog.md`'s item on the role bundle says the same. The expected line of the case of `heavyRunsLines` in `chain.test.ts` and the two pins of `role-bundle.test.ts` follow. The first failed against the code at the target; the pins failed with HEAD's step 4 and paragraph written back into the worktree, each at its own sentence (`role-bundle.test.ts:150` for step 4, `:168` for the paragraph); all pass after the fix. `frame/design.md:151` and `:164` still give the old sentence and paragraph; the crafter writes no frame line, and its hand-back names both for the orchestrator's fold.
```

### 5. `SUITE_READERS` is a list kept beside the tree that no check holds in step with the test files that open each document

```iadd
severity: should
location: `scripts/suite-reads.mjs:13-23`, `apps/desktop/test/own-repository.ts:11-15`, `apps/desktop/test/records-place.test.ts:234`, `apps/desktop/test/records-place.test.ts:237`, `apps/desktop/test/records-place.test.ts:293`, `apps/desktop/test/records-place.test.ts:300`, `apps/desktop/test/records-place.test.ts:1175`, `apps/desktop/test/themes.test.ts:467`, `apps/desktop/test/repository-gate.test.ts:302-303`, `agentory/threads/1796052744-a-role-sessions-prompt-names-the-heavy-runs-its-change-owes/frame/design.md:45`, `agentory/threads/1796052744-a-role-sessions-prompt-names-the-heavy-runs-its-change-owes/frame/design.md:166`
evidence: executed `git grep -n -e "ownFile(" -e "SUITE_READS" -e "suite-reads" -- apps/desktop/test scripts`; read `apps/desktop/test/own-repository.ts:1-15`, `apps/desktop/scripts/tests-reading.mjs:38-48`
```

Why it matters: `skills/core/SKILL.md` *The rule a mechanism is kept against* says "Nothing is kept beside the tree to stay in step with it". `SUITE_READERS` maps each document to the test files that open it, and the listing names those files from it (`tests-reading.mjs:44`). A crafter's prompt then says these are "the test files that read the paths changed". `ownFile` holds the keys in step, since it throws for a document the list does not name. Nothing holds the readers in step. A test file that starts opening `docs/design.md` through `ownFile` tomorrow passes, and the listing leaves it out with no sign. Today the readers match the callers the search printed: `themes.test.ts:467` and the five calls in `records-place.test.ts`. The fold's `SCRIPT_READERS` (`frame/design.md:45`, `:166`) has the same shape, and no guard either.

`ownFile` can hold the readers exactly, as it holds the keys, by taking the file that opens the document:

```ts
// apps/desktop/test/own-repository.ts
import { join, relative, sep } from "node:path";
import { SUITE_READERS, SUITE_READS } from "../../../scripts/suite-reads.mjs";

/** The path of `path`, from the repository's top, which `scripts/suite-reads.mjs` names with `reader`, the test file that opens it (its `__filename`), among its readers; it throws for any other path, and for a reader the list does not name. */
export function ownFile(path: string, reader: string): string {
  if (!SUITE_READS.includes(path)) throw new Error(`The suite reads ${path} of this repository, which scripts/suite-reads.mjs does not name. Add it there, so a change of it alone runs the suite.`);
  const by = relative(TOP, reader).split(sep).join("/");
  const readers = (SUITE_READERS as Record<string, readonly string[]>)[path] ?? []; // the .mjs object's inferred type has no index signature
  if (!readers.includes(by)) throw new Error(`${by} opens ${path}, which SUITE_READERS of scripts/suite-reads.mjs does not name it a reader of. Add it there, so the listing of the test files that read given paths names it.`);
  return join(TOP, path);
}
```

Each caller the search printed passes `__filename` as `reader`. `__filename` is not used in the tree's test files today, while `__dirname` is (`tests-reading.test.ts:15`): the fix pass confirms vitest gives it. `repository-gate.test.ts:302` maps each path with its first reader, `ownFile(read, join(top, SUITE_READERS[read][0]))`. `:303` passes `__filename`, and a third assertion there asks that a reader the list does not name throws. The fold's `SCRIPT_READERS` takes the same guard: the test files that run a script by its path get the script's path from a helper beside `ownFile`, which throws for a script or a reader the map does not name. `frame/design.md:45` and `:166` name that helper with the map.

```iadd
verdict: fixed 7fa446fe
location: `apps/desktop/scripts/tests-reading.mjs`, `apps/desktop/test/tests-reading.test.ts`, `apps/desktop/test/documents-check.test.ts`, `apps/desktop/test/rerun-unstarted.test.ts`, `apps/desktop/test/pr-check.test.ts`, `apps/desktop/test/round-record.test.ts`, `agentory/threads/1796052744-a-role-sessions-prompt-names-the-heavy-runs-its-change-owes/changelog.md`, `agentory/threads/1796052744-a-role-sessions-prompt-names-the-heavy-runs-its-change-owes/gaps.md`
answer: `ownFile(path, reader)` takes the test file that opens the document, its `__filename`, which vitest gives, and throws where `SUITE_READERS` does not name it among the document's readers, as the paste-ready fix has it; each caller the finding's search printed passes `__filename`. The fold's `SCRIPT_READERS` stands in `scripts/suite-reads.mjs`, `tests-reading.mjs` reads it beside `SUITE_READERS` (its `testsReading` takes a list of maps), and its guard is `ownScript(script, reader)` beside `ownFile`, through which each test file that runs a script by a path from the repository's top now takes the path. A search of `apps/desktop/test` for paths joined to the repository's top listed five such scripts, so the map holds the three the fold names, `.github/scripts/rerun-unstarted.mjs` with `rerun-unstarted.test.ts`, and `pr-check/skills/code-review/scripts/chain_check.py` with `pr-check.test.ts` and `round-record.test.ts`. `repository-gate.test.ts` holds a case for each helper, each path given to its first reader and the throws for a path, a script and a reader the maps do not name, and a case that each path of both maps is a file of the tree. Each reader check removed through `agentic mutate` failed its throw assertion (`repository-gate.test.ts:307` and `:313`); the entry of `scripts/gate.mjs` removed failed `repository-gate.test.ts` at its `ownScript` and the case of S9; and the case of S9, which now gives `scripts/gate.mjs` and asks for `repository-gate.test.ts`, failed before `tests-reading.mjs` read `SCRIPT_READERS`. The comments of `scripts/suite-reads.mjs` and of `tests-reading.mjs:10-13` say what the listing reads now, and `changelog.md` names both maps and both helpers. The finding's search, run again at HEAD, prints each `ownFile` caller with `__filename`, the `ownScript` callers, and the readers of `SUITE_READS` in `scripts/gate.mjs` and `repository-gate.test.ts`, which take no reader. What a script loads in its turn, the folder `pr-check/lib/` that two more test files run with `python3`, and a template a case opens by its path stay unnamed by either map, and `gaps.md` `## Not done` says so. `frame/design.md:45`, `:166` and `:168` name the maps and not the helpers, and `:168` gives `testsReading` no list of maps; the hand-back names them for the orchestrator's fold.
```

### 6. The `CLAUDE.md` bullet restates the rule change's sentence and copies the listing's command line

```iadd
severity: should
location: `CLAUDE.md:20`, `agentory/threads/1796052744-a-role-sessions-prompt-names-the-heavy-runs-its-change-owes/changelog.md:20`, `agentory/threads/1796052744-a-role-sessions-prompt-names-the-heavy-runs-its-change-owes/frame/design.md:45`
evidence: executed `python3 skills/code-review/scripts/chain_check.py --baseline origin/release/v0.3.0 --root <the branch worktree> --worktree` (the plugin's script); read `CLAUDE.md:1-3`, `CLAUDE.md:20`, `agentory/config.json:18`
```

Why it matters: the chain check printed this notice at the frame: "agentory/threads/1796052744-a-role-sessions-prompt-names-the-heavy-runs-its-change-owes/frame/design.md:180  this `to` repeats a passage of `CLAUDE.md`: 7 of its runs of 15 words stand there, one of them "a crafter's prompt, for a phase's build and for a fix pass, names each heavy"". The rule change adds that sentence to `docs/architecture.md`, its policy home. `CLAUDE.md` keeps its own copy after the settle, since the settle writes only the sections of the policy root. `CLAUDE.md:1` says "A rule whose home is a policy document under `docs/` stands there, and this file links to it rather than restating it". The same sentence also copies the value of `Tests reading paths` (`config.json:18`), `node apps/desktop/scripts/tests-reading.mjs`, which goes stale at the next change of the key's value. The issue's ask is met by the prompt itself, which each crafter reads. The bullet's owner-facing rule (which runs a merge owes, and where shots stand) does not need the sentence.

Remove the bullet's sentence that opens "A crafter's prompt, for a phase's build and for a fix pass, names each heavy command" and ends "lists them.", and keep the rest of the bullet. The row of `changelog.md:20` *Process changes* then names only the two changes left, in its *Change* cell:

```markdown
| 2026-12-01 | `CLAUDE.md` *Work items across sessions and machines*, the bullet opening **A heavy check runs where its input changed**: the screenshot run's input is the `screenshots` entry of `Check inputs` in `agentory/config.json`, and the shots a work item commits stand in the folder `screenshots/` of its directory | The bullet listed the screenshot run's input in prose, which the daemon now reads from the declaration | [3f9c795b](https://github.com/MichaelYcJo/owlery/commit/3f9c795b16056441fa3b58561ef44ffe591d63d2) |
```

`frame/design.md:45`, the last sentence of *Scope* item 8, then reads: "The `CLAUDE.md` bullet of G3 names the entry of `screenshots` in place of its list of paths."

```iadd
verdict: fixed b4d601be
answer: The bullet's sentence that opened "A crafter's prompt, for a phase's build and for a fix pass, names each heavy command" and ended "lists them." is removed, and the rest of the bullet stands; the row of `changelog.md` *Process changes* is the paste-ready row. `git grep -n -F` of the sentence's opening words prints `frame/design.md:180` alone, the rule change whose home is `docs/architecture.md`. The finding's command, `python3 skills/code-review/scripts/chain_check.py --baseline origin/release/v0.3.0 --root <the branch worktree> --worktree` with the plugin's script, run again after the fix, exits 0 and prints no notice of a passage of `CLAUDE.md`. `frame/design.md:45` still says that the bullet names the block the prompts give; the crafter writes no frame line, and its hand-back names it for the orchestrator's fold.
```

### 7. `frame/questions.md` keeps Q1 open, which phase 1 settled at its default

```iadd
severity: should
location: `agentory/threads/1796052744-a-role-sessions-prompt-names-the-heavy-runs-its-change-owes/frame/questions.md:16`
evidence: read `agentory/threads/1796052744-a-role-sessions-prompt-names-the-heavy-runs-its-change-owes/frame/questions.md:16`, `agentory/threads/1796052744-a-role-sessions-prompt-names-the-heavy-runs-its-change-owes/trail/phases/phase-1.md:21`, `apps/desktop/src/daemon/chain.ts:1713`, `apps/desktop/src/daemon/gate.ts:159`
```

Why it matters: Q1's Status cell reads `open`. `trail/phases/phase-1.md:21` says "`frame/questions.md` Q1, settled at its default", and the target holds it: `HEAVY_RUNS_NAMED` is 20 (`chain.ts:1713`), `LISTING_LIMIT_MS` is 120 s (`gate.ts:159`), and the cases pin both. Neither fold after phase 1 or phase 2 changed the cell (`frame/plan.md` *Judgments of the run*). The inspector reads an open row as a question no one answered. Q2 stays open, since its second half waits for a role session's sandbox.

```markdown
| Q1 | ... | the work | ... | ... | settled at its default by phase 1: `HEAVY_RUNS_NAMED` 20 and `LISTING_LIMIT_MS` 120 s (`trail/phases/phase-1.md` *Decisions settled while building*) |
```

The cells marked `...` stay as they stand.

```iadd
verdict: fixed 76132cb9
location: `agentory/threads/1796052744-a-role-sessions-prompt-names-the-heavy-runs-its-change-owes/frame/questions.md`
answer: The orchestrator wrote Q1's Status cell at `76132cb9`, a commit of the work item's records alone: "answered 2026-12-01 by the work, phase 1, on its default: 20 changed paths of one command, 20 listed test files, and `LISTING_LIMIT_MS` 120 s", with `trail/phases/phase-1.md` and `chain.ts#HEAVY_RUNS_NAMED` as its grounds; the other cells stand, and Q2 stays open. The fix pass made no change of its own here and writes this close for the orchestrator's commit.
```

## Confirmations

What matched: `records-place.ts#heavyInputsOf` (`:337`) gives each entry whose key `Heavy commands` names with its pathspecs as written, `pathspecs: null` with its sentence for an entry that holds no list, one sentence of `unread` for a key that names neither `Broad gate` nor a heavy command, and one sentence and no input for a text that holds no JSON object or a `Check inputs` that holds no object. That is *Scope* item 1 and S6 as the fold of `19bb4ccc` states them (read). The case of S6 in `records-place.test.ts` covers each branch, and `heavyRunsOf` takes every path outside the directory for a `pathspecs: null` entry and for a pathspec git refuses (`stage-records.ts:166-179`, read).

What matched: `testsReadingOf` (`records-place.ts:364`) and `TESTS_READING_KEY` match *Scope* item 2. `configFrom` is the one parser and reads past a byte order mark, as `trail/phases/phase-1.md:24` claims (read).

What matched: `chain.ts#fixPassSubject` is what `recordFixPass` writes (`stage-records.ts:1003`), and `stageRecorded` reads both subjects back through their builders, so a subject with a leading zero is no stage's end (read). The chain command's `fix-pass` reads the round record through `fixPassCommitted` (`chain-command.ts:788`) and runs no listing, and `owed` gives `fixPassStage` a runner built on `runListing` with the pane's environment (`chain-command.ts:465`, `:471-473`), as the fold states (read).

What matched: `gate.ts#runListing` (`:173`) quotes each path with `shellQuote`, ends the group at the limit and at the signal, starts nothing on a signal aborted before, and gives 127 where no process starts. The cases in `gate.test.ts` hold each, as the phase's breaks claim (read). The claim that `Daemon#listing` refuses after the close holds before the listing and not during it (finding 2).

What matched: the block's sentences in `chain.ts#heavyRunsLines` say what S1 to S6 ask, the cut at 20 with ", and N more" among them. The block stands before the scratch paragraph in both prompts (`chain.ts:1426`, `:1848`, read).

What matched: the rewritten row of a merge and the paragraph after the table in `role-bundle/skills/verify/SKILL.md:275-283` are the text of `frame/design.md:160` and `:164`, word for word, and the rows *Phase boundary* and *Review rounds 1..n* add the heavy commands (read). Finding 4 asks that the paragraph change to one reading. The search of `frame/plan.md` phase 1 printed nothing and exited 1 at the target (executed).

What matched: `agentory/config.json` holds the keys of `frame/design.md` *Data & interfaces* as written (read). Finding 3 asks for two more paths of the `screenshots` entry. `SUITE_READERS` names each document `SUITE_READS` named, in its order, and the comment's two items that *Removes* names are gone (read).

What matched: the `from:` lines of the rule changes to `docs/architecture.md`, `docs/architecture.ko.md`, `docs/iadd.md` and `docs/iadd.ko.md` quote the `to:` text of #456's unsettled rule changes in `agentory/threads/1795962752-the-daemon-reruns-only-what-a-change-touched/frame/design.md` (read). The settle in merge order finds each one.

What matched: the timings in `changelog.md:12` are the table of `trail/phases/phase-2.md` *`frame/questions.md` Q2, measured*, and the row of `changelog.md:20` links the commit that changed `CLAUDE.md` alone (`git show --stat 3f9c795b`, executed).

The new cases were read against their groups. `tests-reading.test.ts` is a new file with no other case of the script. The cases of `heavyRunsLines`, `runsSince`, `fixPassStage` and `buildStage` in `chain.test.ts` each hold a scenario no earlier case of the same function holds. `agentic layout --pairs` read no pair (executed). No case was found that covers only what its group already covers.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the typecheck and the lint at the target. The phase records' runs are the crafter's account, and this round ran none of them; the suite is `unverified` | `trail/phases/phase-1.md` *The phase's runs*, `trail/phases/phase-2.md` *The phase's runs* | the orchestrator's broad run after the rounds settle |
| Whether `node apps/desktop/scripts/tests-reading.mjs` runs under Claude Code's sandbox of a role session, the second half of `frame/questions.md` Q2 | `gaps.md:9` | the first build stage of a role session that meets the listing, as Q2's default says |
| Whether the daemon's words the window shows (`chain.ts#stoppedSays` and the others `screenshots.test.ts:202` imports) and `apps/desktop/src/main/` belong in the `screenshots` input beside finding 3's two paths. Adding them makes the run owed at most daemon changes | `agentory/config.json:15` | the orchestrator, against the owner's rule in `CLAUDE.md:20` |

## Probes

| Command | Result |
|---|---|
| `sh <scratch>/round-1/test_tmp_anchor.sh`, a repository with a base commit, a branch commit, and a base commit to `src/renderer/view.ts` merged into the branch | `git merge-base HEAD main` printed the base's tip `d799c82d`, not the fork `c2deb428`; the diff from the merge base under `src/renderer/` printed nothing, and from the fork printed `src/renderer/view.ts` |
| `git grep -n -e "Tests reading paths" -e "TESTS_READING_KEY" -e "runListing" -- apps/desktop/test` | hits in `chain-command.test.ts`, `chain.test.ts`, `gate.test.ts`, `records-place.test.ts` and `tests-reading.test.ts`, none in a case of the daemon's chain; a probe of absence, not a proof |
| `python3 skills/code-review/scripts/chain_check.py --baseline origin/release/v0.3.0 --root <the branch worktree> --worktree`, before this record | exit 0; one notice at `frame/design.md:180`, quoted in finding 6 |
| The search of `frame/plan.md` phase 1, from the top | printed nothing, exit 1 |
| `agentic layout --pairs` | 0 files read, 0 pairs |
