# Review round 1: 1795922966-a-role-session-frames-the-work

```iadd
target: 9f95525c against origin/release/v0.3.0
```

The round read the branch against `c60416ab`, the merge base with `origin/release/v0.3.0`, which is the base's head. It read `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `frame/keep-1.txt`, `gaps.md`, `changelog.md`, `trail/phases/phase-1.md` to `phase-3.md` and `framer-run/` whole at the target. The work item holds no `pr.md` and no earlier round record, so no coordinate was carried from a round. The phase records' counts of passing cases and their mutation runs are carried as the crafter's claims and were not run again: no file under `apps/desktop/src` or `apps/desktop/role-bundle` changed after `2873b404`, where phase 2 ran them, except `apps/desktop/src/daemon/main.ts`, which the merge `9f95525c` brought and which none of those files reads (`git diff --stat 2873b404 HEAD -- apps/desktop/src apps/desktop/role-bundle apps/desktop/test`, executed).

## Findings

### 1. A framer session starts and runs to its end on a worktree whose uncommitted change the frame's commit is certain to refuse

```iadd
severity: should
location: `apps/desktop/src/daemon/stage-records.ts:298-304`, `apps/desktop/src/daemon/stage-records.ts:356-359`, `apps/desktop/src/daemon/daemon.ts:4275-4279`, `apps/desktop/src/daemon/daemon.ts:4014`, `apps/desktop/test/chain.test.ts`, `agentory/threads/1795922966-a-role-session-frames-the-work/frame/design.md:75-76`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_frame_loose.test.ts` in `apps/desktop` of the round's clone at `9f95525c`; read `apps/desktop/src/daemon/daemon.ts:4014`, `apps/desktop/src/daemon/stage-records.ts:356-359`
```

Why it matters: the chain's start lets a change inside the work item's directory stand. `whyNoChain` drops from its list of loose paths every path inside the directory (`daemon.ts:4014`). The frame's commit refuses every loose path outside `frame/` but `decisions.md` and `trail/refusals.md` (`stage-records.ts:356-359`). So a person's uncommitted edit of `gaps.md`, `routing.md`, `issue.md` or any other file of the directory passes the start and fails the commit. Nothing between the two reads the worktree: `runFrame` builds the prompt (`frameStage`) and starts the session (`daemon.ts:4275-4279`). The probe started a chain on a framer routing with `gaps.md` written and not committed. The fake framer session started, wrote the frame, and the chain stopped with "The frame stage failed: the worktree holds a change no commit holds outside the frame/ folder, at agentory/threads/1795388700-cleared-work/gaps.md." Phase 3 measured a real stage at 5.1 minutes and $1.93 converted (`framer-run/run.json`). Each new start meets the same edit and runs another whole session, since the files stay as a draft and the start check passes again. The frame does not ask for this. *Scope* item 10 names the commit's conditions, and item 11 says only that a failure stops the chain. The commit's guard holds: no edit of a person's reaches the frame's commit. Only the session's start lacks the guard.

The fix reads the same condition before the session starts. Owlery then starts no framer for a commit it would refuse. The fix pass also owes a case in `chain.test.ts` under *the frame stage (#52)*, and a sentence in *Scope* item 10 or 11 of `frame/design.md`. Those are the orchestrator's to fold.

```ts
// apps/desktop/src/daemon/stage-records.ts, beside `frameFolder`
/**
 * The paths of the worktree that hold a change no commit holds outside the
 * `frame/` folder, but the work item's record of decisions and of refused
 * calls, which the frame's commit takes as every record's commit does
 * (`commitRecords`).
 */
function outsideFrame(loose: readonly string[], place: Pick<Place, "worktree" | "directory">, frame: string): string[] {
  const records = [RECORD_FILE, REFUSALS_FILE].map((file) => relative(place.worktree, join(place.directory, file)));
  return loose.filter((path) => !inFolder(path, frame) && !records.includes(path));
}

/** The sentence of a frame stage refused for a change outside the `frame/` folder. */
function outsideFrameSays(outside: readonly string[]): string {
  return `the worktree holds a change no commit holds outside the frame/ folder, at ${outside[0] ?? ""}${outside.length > 1 ? ` and ${String(outside.length - 1)} more` : ""}`;
}

// In `frameStage`, in place of the line that reads `drafts`:
  const loose = await uncommittedPaths(place.worktree);
  // A change the frame's commit would refuse stops the chain before the session starts, so no session runs to that refusal.
  const outside = outsideFrame(loose, place, frame);
  if (outside.length > 0) throw new ChainStop(outsideFrameSays(outside));
  const drafts = loose.filter((path) => inFolder(path, frame)).sort();

// In `recordFrame`, in place of the lines from `const records` to the `throw` of `outside`:
  const loose = await uncommittedPaths(worktree);
  const outside = outsideFrame(loose, place, frame);
  if (outside.length > 0) throw new ChainStop(outsideFrameSays(outside));
```

```ts
// apps/desktop/test/chain.test.ts, in `describe("the frame stage (#52)")`; `chainStoppedSays` is exported by `chain.ts` and not yet imported by this file
it("starts no framer where the work item's directory holds a change no commit holds outside the frame/ folder, and stops the chain with the sentence that names it", async () => {
  const { adapter, started } = framer(FRAME);
  const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter });
  const a = workItems[0]!;
  unbuilt(a);
  write(a.worktree, `${DIRECTORY}/gaps.md`, "# Closing memo\n");
  expect(await c.startChain(a.id)).toBe("done");
  expect(await c.chain(a.id, "stopped")).toMatchObject({ state: "stopped", says: chainStoppedSays(`the worktree holds a change no commit holds outside the frame/ folder, at ${DIRECTORY}/gaps.md`), stages: [] });
  expect(started).toEqual([]);
});
```

```iadd
verdict: fixed d3275504
location: `agentory/threads/1795922966-a-role-session-frames-the-work/changelog.md:7`, `agentory/threads/1795922966-a-role-session-frames-the-work/gaps.md`
answer: `d3275504` builds the unit the fold `f52d7b1e` added to `frame/design.md` *Scope* item 10 and *Data & interfaces*: `stage-records.ts#outsideFrame(loose, place, frame)`, not exported, gives the commit's sentence on a loose path outside `frame/` that is neither the place's `decisions.md` nor its `trail/refusals.md`, or null. `frameStage` reads the worktree's uncommitted paths once, throws a `ChainStop` with that sentence before the prompt is built, and takes the prompt's drafts from the same read. `recordFrame` reads `outsideFrame` in place of its own filter and sentence, and the sentence keeps every word. The fix follows the fold's one function that returns a sentence or null, and not the paste-ready pair of a list and a sentence, which `frame/plan.md` *Alternatives considered* row 11 rejects. The case of `chain.test.ts` *the frame stage (#52)*, "starts no framer where the worktree holds a change no commit holds in the work item's directory outside the frame/ folder …" (scenario 13), asserts that no session starts, that the chain lists no stage, that the head does not move, that `gaps.md` stays uncommitted, that the ledger holds no entry, and the sentence of `chainStoppedSays`. It was seen red against the old `stage-records.ts`, where the chain said "The frame stage failed: …", and again with `agentic mutate` removing `frameStage`'s throw, at the same assertion. `changelog.md:7` now says that no framer session starts where the worktree already holds such a change, and `47d40906` removes `gaps.md` *Not done*'s two paragraphs that the fold made false.
```

### 2. The rule changes that the settle writes into `docs/architecture.md`, and the changelog, state the frame's commit as it stood before the fold of *Scope* item 10

```iadd
severity: should
location: `agentory/threads/1795922966-a-role-session-frames-the-work/frame/design.md:176`, `agentory/threads/1795922966-a-role-session-frames-the-work/frame/design.md:181`, `agentory/threads/1795922966-a-role-session-frames-the-work/changelog.md:7`
evidence: executed `git grep -n -F -e 'no change outside' -e 'nothing changed outside' -e '그 폴더 밖의 변경이 없고' -e 'commits the three files' -e '세 파일을 커밋합니다' -- agentory/threads/1795922966-a-role-session-frames-the-work apps/desktop/role-bundle docs` at `9f95525c`; read `apps/desktop/src/daemon/stage-records.ts:336-362`
```

Why it matters: phase 2 departed from *Scope* item 10. The frame's commit lets the work item's `decisions.md` and `trail/refusals.md` stand beside the frame and commits them with it, as every record's commit does (`stage-records.ts:356-362`, `trail/phases/phase-2.md`). The fold `073c2c6f` rewrote *Scope* item 10 (`frame/design.md:75`) to say so. It left the `add` operations of `## Rule changes` on *Code runs the order, the orchestrator judges* as they stood. The English one says that Owlery "commits the three files where each stands, … the worktree holds no change outside the folder" (`:176`), and the Korean one says the same (`:181`). The code commits every file the `frame/` folder holds and no commit does, a keep file among them, together with those two records (`stage-records.ts:360-362`). It refuses only a change outside both. The settle writes these `to` values into `docs/architecture.md` and its Korean edition, so the policy would state a condition the code does not hold. `changelog.md:7` says "nothing changed outside `frame/`", which a person reads in the release notes. The search printed five lines. `frame/design.md:75` is *Scope* item 10, which holds. `trail/phases/phase-2.md:7` is a dated record of the phase. The other three are this finding's locations. The search is a sample under contract rules 12 and 19: a statement of the condition in other words escapes it.

```text
frame/design.md:176, in the `to` of the English `add`, in place of "Owlery commits the three files where each stands, the design ends with the framer's mark, the worktree holds no change outside the folder and the head has not moved, and otherwise commits nothing":
Owlery commits the files of the folder, with the work item's record of decisions and of refused calls, where the three files stand, the design ends with the framer's mark, the worktree holds no other change outside the folder and the head has not moved, and otherwise commits nothing

frame/design.md:181, in the `to` of the Korean `add`, in place of "Owlery는 세 파일이 모두 있고, 설계가 framer의 표시로 끝나며, 워크트리에 그 폴더 밖의 변경이 없고, 헤드가 움직이지 않았을 때 세 파일을 커밋합니다.":
Owlery는 세 파일이 모두 있고, 설계가 framer의 표시로 끝나며, 워크트리에 그 폴더 밖의 변경이 작업의 결정 기록과 거절 기록 말고는 없고, 헤드가 움직이지 않았을 때, 그 폴더의 파일을 그 두 기록과 함께 커밋합니다.

changelog.md:7, in place of "The daemon commits the three files where each stands, the design ends with the framer's mark, nothing changed outside `frame/` and the head stood still.":
The daemon commits the files of `frame/`, with the work item's record of decisions and of refused calls, where the three files stand, the design ends with the framer's mark, nothing else changed outside `frame/` and the head stood still.
```

Where finding 1's fix lands, each of the three sentences also gains that Owlery starts no framer session where the worktree already holds such a change.

```iadd
verdict: fixed 2d788566
answer: `2d788566` rewrites `changelog.md:7` to what `recordFrame` commits: every file of `frame/`, a keep file among them, with the work item's record of decisions and of refused calls, where the three files stand, the mark ends the design, nothing else changed outside `frame/` and the head stood still. The two `to` values at `frame/design.md:176` and `:181` are frame text, which the crafter does not write (`agents/crafter.md` *Job*, contract rule 6), so they stay for the orchestrator's fold with this finding's paste-ready text, and `gaps.md` *Not done* names them. The evidence's `git grep`, run again at `671d728e`, prints `frame/design.md:75` (*Scope* item 10, which holds), `frame/design.md:176` and `:181` (the fold's), `gaps.md:29` (this pass's note of those two), `trail/phases/phase-2.md:7` (a dated record of phase 2), the lines of this record that quote the finding, and `apps/desktop/role-bundle/skills/implement/fix-pass.md:90`, which states a fix pass's condition and not the frame's commit. The sentence on the session's start that this finding asks for once finding 1's fix lands waits with finding 1, which this pass leaves open.
```

### 3. A framer's file tools may write a `.git` folder, a `.gitignore` or a `.gitattributes` inside `frame/`, and a nested git config runs its command for any git run in that folder

```iadd
severity: should
location: `apps/desktop/src/daemon/role-grants.ts:163-175`, `apps/desktop/test/daemon.test.ts`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_verdict_on.test.ts` and `node scripts/test-in-electron.mjs test/test_tmp_frame_commit.test.ts` in `apps/desktop` of the round's clone at `9f95525c`; read `apps/desktop/src/daemon/role-grants.ts:129-175`
```

Why it matters: the framer is the first role that writes files and reads text strangers wrote. The issue's record holds every comment GitHub does not hide (`framer-run/design.md`, the row on `agents/framer.md`). The grant is what bounds a framer that such text misled. `verdictOn` allows a framer any path under `frame/` (`role-grants.ts:170`). *Scope* item 2 says so. *Scope* item 4 and `agents/framer.md` *Job* name what the framer writes: the three files and a phase's keep files. The probe asked `verdictOn` for `<frame>/.git/config` and got `allow`. A file tool runs in Claude Code's own process, which no sandbox holds (`apps/desktop/test/role-session.test.ts`, the file's head comment). So the write lands. The second probe wrote the three files and a nested `.git` folder whose config sets `core.fsmonitor` to a command, then called `recordFrame`. The daemon's own git commands did not run the command. Git reads a folder holding `.git` as another repository, so the commit failed with "agentory/threads/1795922966-x/frame was written and not committed: On branch main", and the stage would fail. A `git status` run with that folder as its working folder did run the command, outside every sandbox. A shell prompt that shows git's state runs one such command whenever a person changes into the folder. The folder stays after the failure as the next stage's draft. Nothing at the next start sees the `.git` folder, since git never lists a path named `.git`. A `.gitignore` in `frame/` can hide the frame's own files from `uncommittedPaths`, and the commit then leaves out the design. The crafter's grant reaches the same names anywhere in the worktree. That grant predates this diff and is not this finding.

The fix refuses, under the grant that writes the frame, a path with a part whose name opens with `.git`. A figure or a drawing that a frame keeps in its folder is still allowed. `daemon.test.ts`, in the case "allows a write inside the folder …", gains `write(join(frame, ".git", "config"))` and `write(join(frame, ".gitignore"))` among the refused writes. The case is to be seen red with the new check removed.

```ts
// apps/desktop/src/daemon/role-grants.ts, in `verdictOn`, in place of the branch of a write that names a path
    if (request.path !== null) {
      // A part named `.git` or opening with it makes git read the folder as a repository of its own, or obey rules of its own there.
      // Its config runs a command for every git run in the folder, outside the sandbox. A frame holds none of them.
      // `insideFolder` places every reading of the path inside the folder first, so the parts read here are the parts the write lands on.
      const gitPart = (path: string): boolean => [path, path.trim()].some((text) => relative(writable, resolve(worktree, text)).split(sep).some((part) => part.toLowerCase().startsWith(".git")));
      if (insideFolder(request.path, worktree, writable) && !(grant.writes === "frame" && gitPart(request.path))) return { answer: "allow" };
      return grant.writes === "frame"
        ? refuse("outside-frame", `Owlery lets the ${role.role} write only inside the frame/ folder of the work item's directory, ${writable}, and no file of git's there, and ${request.path} is not such a write.`, "the write")
        : refuse("outside-worktree", `Owlery lets the ${role.role} write only inside the work item's worktree, and ${request.path} is outside it.`, "the write");
    }
```

The refusal's sentence changes, so the fix pass owes the sentence's pins in the same commit: `OUTSIDE_FRAME` in `daemon.test.ts` and the assertion in `role-session.test.ts` that quotes it. The search that lists them is `git grep -n -F "write only inside the frame/ folder" -- apps/desktop`. The precondition: on a file system that ignores case, `.GIT` names the same folder, which the lower-casing covers. The check reads names alone and assumes no link inside `frame/`, which `insideFolder` already refuses.

```iadd
verdict: fixed ce904d6b
location: `agentory/threads/1795922966-a-role-session-frames-the-work/changelog.md:6`
answer: `ce904d6b` has `verdictOn` refuse, under the frame's grant alone and the rule `outside-frame`, a write inside `frame/` whose path holds a part whose name opens with `.git`, with case folded and Unicode's default-ignorable code points dropped. The fix is written in the pass's own words and not as the paste-ready one. The parts are read from the path's text and from where each reading really lands, so a link inside `frame/` to a `.git` folder, a `.git` that is a link, and a `..` after a link into `.git` are refused too. The finding's assumption that `insideFolder` refuses a link inside `frame/` does not hold for a link that stays inside it. The refusal has a sentence of its own, "Owlery lets the framer write no file of git's in the frame/ folder …", so the sentence of a write outside the folder is unchanged, and `OUTSIDE_FRAME` and `role-session.test.ts:579` still pin it. `git grep -n -F "write only inside the frame/ folder" -- apps/desktop` at `671d728e` prints `role-grants.ts:174`, `daemon.test.ts:1340` and `role-session.test.ts:579`, each that unchanged sentence. The new case of `daemon.test.ts`, "refuses a write inside the folder whose path holds a part named .git …", was seen red against the old `role-grants.ts`, where all five writes were allowed. `agentic mutate` removed each guard, the whole check, the case fold, the drop of ignorable code points, the reading of the real location, the reading of the text, and the reading of the path before `..` is settled, and each mutant failed the case at the assertion of its own guard. `671d728e` spells the ignorable code point of the case as `\u200c` in place of the raw character. `changelog.md:6`, which the finding's `location:` does not name, says the framer writes no file of git's in `frame/`. The crafter's grant is left as it is, and `gaps.md` *Not done* names it, with no issue filed.
```

## Confirmations

What matched: the framer writes nothing outside `frame/` (executed). The probe `test_tmp_verdict_on.test.ts` refused under `outside-frame` a relative `design.md`, `frame/../routing.md`, a sibling folder whose name opens with `frame`, a link in `frame/` to `src/a.ts`, a dangling link to `src/new.ts`, a folder link `frame/srcdir`, `frame/` as a link to `src/`, as a link to another folder of the directory and as a file, and a work item's directory that is a link. It allowed the absolute and the relative path of `frame/design.md`, a deeper path, and the folder's path read through `/private`, which macOS's temporary folder is a link to. `test_tmp_frame_commit.test.ts` refused `<frame>/srcdir/../x.md` where `srcdir` is a link to `src/`. The crafter's answers are as before: `src/a.ts` allowed, a path outside refused under `outside-worktree`. The framer's commands take the `scratch` grant (`role-grants.ts:49`), so `Daemon#commandsOf` gives them the scratch folder alone (read). Phase 1's `pnpm run role:refusal:framer` measured the real CLI asking before each `Write` (`trail/phases/phase-1.md:25`). That fact is carried, not re-run.

What matched: the frame's commit carries only `frame/`'s files and the two records (read and executed). `recordFrame` refuses any other loose path (`stage-records.ts:356-359`). `commitPaths` adds the named paths and commits with `git commit … -- <paths>` (`worktrees.ts:1411-1415`), so a person's staged change elsewhere stays out of the commit. A person's edit made during the stage is refused at the commit: the probe `test_tmp_frame_loose.test.ts` left `head moved: false` and no commit. A person's word saved during the stage waits for the next record's commit while the chain runs (`daemon.ts`, `commitOwed`, read). Finding 1 is the gap at the start.

What matched: #372's delegated merge and #51's judgment of the route are untouched (read and executed). `git diff -U0 c60416ab..HEAD -- apps/desktop/src`, searched for `merge`, `runPullRequest`, `pull-request`, `recordRouteJudgment` and `judgedRoutingText`, printed only the import line of `daemon.ts` and the line of `CHAIN_STAGE_KINDS`. The step `route` stands before the frame in `stepOwed` (`chain.ts:567-568`). `standingOf` reads `built` as before wherever `Planning` names no framer (`chain.ts:723-729`). No hunk of `daemon.ts` touches `runPullRequest` or `runRoute`.

What matched: no commit in `origin/release/v0.3.0..HEAD` carries another work item's trailer (executed). `git log --no-merges --format='%(trailers:key=IADD-Routing,valueonly)' origin/release/v0.3.0..HEAD` printed `1795922966-a-role-session-frames-the-work` for each of the 19 commits. The three merges carry `no work item`. `git show --remerge-diff` of `9f95525c` and of `937151d2` printed no resolution. The merge `9f95525c` brought `apps/desktop/src/daemon/main.ts`, test helpers and another work item's records, and none of the files of this diff.

What matched: phase 1's keep search, piped to `diff` against `frame/keep-1.txt` from the repository's top at `9f95525c`, exited 0 (executed). So *Kept lines* holds after the merge.

What matched: scenario 6 (read). `framer-run/questions.md` holds two rows, and each says why the tree and a probe could not answer it. Q1 is a person's choice between two branches. Q2 needs an interactive terminal, which the sandbox refuses. Its `## Grounding` names a probe it ran in its scratch folder as `executed`, with its command. `run.json` records 5.1 minutes and `finished`, which `frame/questions.md` Q3 quotes.

What matched: the two shots under `screenshots/` (read, the dark one opened). It shows the framer's place `Failed` and, under the places, "Framer: The frame stage left no …/frame/plan.md.", as `docs/design.md`'s screenshot paragraph says.

What matched: the new cases of `chain.test.ts` under *the frame stage (#52)* were each read against the cases of `stepOwed`, `framePrompt` and the chain's run in the same file. Each holds a scenario the frame names, and none repeats another.

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether a file a person left uncommitted in `frame/` is to be read as "a draft no party read". `framePrompt` names every uncommitted file there so, and the framer rewrites it. *Scope* item 9 and *Alternatives considered* row 10 choose this for a failed stage's draft. Nothing tells a person's file from a stage's | `apps/desktop/src/daemon/chain.ts`, `framePrompt`; `agentory/threads/1795922966-a-role-session-frames-the-work/frame/design.md:74` | the orchestrator, at the fold |
| The whole suite, the project-wide typecheck and the built-app files that phases 1 and 2 name. The round ran none of them, by contract rule 2 and the spawn's rule of the machine | `agentory/threads/1795922966-a-role-session-frames-the-work/gaps.md` *Not verified* | the orchestrator, at the broad gate |
| The test files the phases ran, the mutation runs and the seen-red runs the phase records name. They are carried as the crafter's claims, since nothing they read changed after `2873b404` | `trail/phases/phase-1.md`, `trail/phases/phase-2.md` | the orchestrator's broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_verdict_on.test.ts` in `apps/desktop` of `<scratch>/clone` at `9f95525c`, a `logic` file calling `verdictOn` on a temporary tree | 1 passed. The answers are the ones the first confirmation and finding 3 name. `<frame>/.git/config` was allowed. A path padded with spaces was refused for the framer, since its untrimmed reading lands outside `frame/` |
| `node scripts/test-in-electron.mjs test/test_tmp_frame_commit.test.ts` in the same place, a `process` file calling `verdictOn` and `recordFrame` on a temporary repository | 1 passed. `<frame>/srcdir/../x.md` refused. With a nested `.git` folder whose config sets `core.fsmonitor`, `recordFrame` threw "agentory/threads/1795922966-x/frame was written and not committed: On branch main", and the head did not move. The command did not run under the daemon's git, and it ran under `git status` in `frame/` |
| `node scripts/test-in-electron.mjs test/test_tmp_frame_loose.test.ts` in the same place, a `pty` file starting a chain through the daemon on the fake adapter | 1 passed. With `gaps.md` uncommitted in the work item's directory, one framer session started, and the chain stopped with "The frame stage failed: the worktree holds a change no commit holds outside the frame/ folder, at agentory/threads/1795388700-cleared-work/gaps.md." The head did not move |
| `git grep … \| LC_ALL=C sort \| diff - agentory/threads/1795922966-a-role-session-frames-the-work/frame/keep-1.txt`, phase 1's keep search, from the worktree's top at `9f95525c` | exit 0 |
| `PYTHONDONTWRITEBYTECODE=1 python3 -B pr-check/skills/code-review/scripts/chain_check.py --baseline origin/release/v0.3.0 --worktree` in the worktree, before this record was written and again after | exit 0 both times. Before, it printed that the pull request's state is unknown, so no pull request is judged ready. It also printed that `routing.md` declares the review chain while `trail/rounds/` holds no `round-N.md`, and that git carries no gate record and no inspection file. After, the line on `trail/rounds/` gave way to one line for each of this record's three findings, each open for want of a close block. The lines on the gate record and the inspection file stood |
