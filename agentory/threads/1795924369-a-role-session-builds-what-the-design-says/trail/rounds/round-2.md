# Review round 2: 1795924369-a-role-session-builds-what-the-design-says

```iadd
target: 7f8b46bb, fixes 46f37f56..7f8b46bb
```

This round answers each close of round 1 and reviews the fix diff `46f37f56..7f8b46bb` as code. The diff holds the first fix pass (`d09cc5d0`, `28b8022c`, `6595842b`, `79d49a3b`, `b5221ebc`, `b562e4cf`, `0a53f905`, `647176bf`), its close blocks (`ba1d5975`), the framer's folds `04b3003c` and `f383d433`, the second pass (`185b8817`, `7281b8df`) and the amended close of finding 2 (`7f8b46bb`). It holds no merge of the base. The second pass is read as part of finding 2's fix, as the close of finding 2 says.

Round 1's coordinates were carried and opened again at the target, not searched for again. Its verdicts were not carried: each close below is judged at `7f8b46bb`. The fix passes did not read `daemon.ts`'s unchanged class body. This round read where the changed units reach: `Daemon#runChain`'s catch, which stops the chain with the sentence of any error a stage's prompt or record throws, and `#runBuild`, which calls `buildStage` and `recordBuild` unchanged. It also read the records the fixes changed, `changelog.md`, `gaps.md`, `frame/design.md`, `frame/plan.md` and `frame/questions.md`, each whole at the target.

The narrow run of the work item's cases of the two chain files passed: 13 cases, 0 failed. One probe settled what reading left open (`## Probes`). It made finding 1.

Beside the closes, the fixes changed this. `BEFORE_BUILD_SUBJECT` moved from `stage-records.ts` to `chain.ts`, and `git grep -n BEFORE_BUILD_SUBJECT` prints no importer of the old place. `worktrees.ts#lineCommits` is new, and `phaseCommits` and `buildStage` alone call it. The launch case's and the framer run's daemons in `test/role-session.test.ts` (`:347`, `:414`) now read the workflow too, so each launches on the workflow's `opus` by the daemon's `--model` where the adapter supplied the same model before. The fixes changed no other source file.

Plan row 29 (`frame/plan.md:47`) names two leavings the frame accepts with grounds, and this round does not write either up. First, a crafter's commit that carries one of Owlery's record subjects and changes only the directory is read as Owlery's. Second, a person's commit between two phases that changes a record, a fold by hand among them, is refused as the phase's: the phase after it stops at every start until that commit leaves the branch. Row 29 names #55 as the home of a fold under the daemon. Row 29 also names a third leaving, a commit of the plan by an earlier stage of a phase before the first closed one. Its grounds, "that stage itself was refused for it", do not hold the protection the close of finding 2 claims, and finding 1 holds it.

## Findings

### 1. A failed stage's commit that changes `frame/plan.md` becomes the start of phase 1, so the route change in the same commit escapes every later stage of the phase

```iadd
severity: should
location: `apps/desktop/src/daemon/stage-records.ts:688-689`, `agentory/threads/1795924369-a-role-session-builds-what-the-design-says/changelog.md:6`, `agentory/threads/1795924369-a-role-session-builds-what-the-design-says/frame/design.md:285`, `agentory/threads/1795924369-a-role-session-builds-what-the-design-says/frame/design.md:132`, `agentory/threads/1795924369-a-role-session-builds-what-the-design-says/frame/plan.md:47`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_phase_start.test.ts` in `apps/desktop` of the round's clone at `7f8b46bb`, which printed `{"first":"ChainStop: a commit of the phase changed a record the build does not write, at agentory/threads/1795388700-cleared-work/frame/plan.md and 1 more","prompt":"prompt does not name the commit","second":"committed","routedStraight":true}`; read `apps/desktop/src/daemon/stage-records.ts:677-698`, `agentory/threads/1795924369-a-role-session-builds-what-the-design-says/frame/plan.md:47`, `agentory/threads/1795924369-a-role-session-builds-what-the-design-says/frame/plan.md:56`; executed `git log --first-parent --format="%h %s" --name-only 01eb2313^..9771b389`
reopens: round-1#2
```

Why it matters: round 1's finding 2 named one path as "A stage that fails a check leaves its commits on the branch … A crafter that committed `| Review | straight to the PR |` and failed thus leaves the route rewritten for every later step". The close says the phase is now read from its start, so "the commits of every stage of the phase are read, one that failed or asked among them" (`changelog.md:6`). It also says the check of the records "keeps a crafter from rewriting the route … in any stage of the phase" (`frame/design.md:285`). One shape of that path remains open. The probe shows it.

The grounds. Before the first closed phase, `phaseCommits` takes as the start the newest commit on the line that changed `frame/plan.md`, whoever made it (`stage-records.ts:688-689`). A stage of phase 1 that commits one change to the plan and to `routing.md` is refused for it. Its own commits are read whatever the start (`:692-695`), and the probe's `first` shows that refusal. Its commit stays on the branch, and at the next start that commit is the plan's newest. The next stage's phase therefore begins after it. Its prompt does not name the commit (the probe's `prompt`), and its record commit lands (`second`) on a routing that reads `straight to the PR` (`routedStraight`). Plan row 29 names this leaving and gives as its grounds that "that stage itself was refused for it" (`frame/plan.md:47`). A refusal that the next start forgets is the defect finding 2 named, so the close does not hold here.

The fix keeps row 38's aim, a plan a person commits after a merge or a commit of code is the start (`frame/plan.md:56`). It also keeps a stage's commit from becoming the start. Before the first closed phase, the start is the newest commit that changed the plan and no path outside the frame's folder. The frame's commit, which also writes `routing.md` and `decisions.md`, then lies inside the range, and `isRecordSubject` leaves it out as Owlery's. This branch's shape still holds: `67e4632b`, the commit of the plan after the merge `df80b29d`, changes `frame/plan.md` alone (the `git log` on the `evidence:` line). A commit that changes the plan together with code or another record stays among the phase's commits and is refused at every start. One leaving remains: a crafter's commit of frame files alone can still become the start. Row 29 should say so in place of its present sentence on the earlier stage. Scope item 7 (`frame/design.md:132`), the paragraph *What this work adds as a mechanism* (`:285`), `changelog.md:6` and `phaseCommits`' docstring change with the rule. The probe's shape belongs in the case of scenario 7 in `test/chain.test.ts` as a regression case.

```ts
// stage-records.ts:688-689, in the arm where no phase before is closed
} else {
  // The start is the newest commit that wrote the plan and nothing outside the frame's folder: a fold's, or a person's commit of the plan. A commit that wrote the plan beside code or another record is a stage's or the frame's, and stays among the phase's commits, where Owlery's own are left out by their subjects.
  const frame = [standing.directory, FRAME_FOLDER].join("/").split("\\").join("/");
  at = line.map(({ paths }) => paths.includes(plan) && paths.every((path) => inFolder(path, frame))).lastIndexOf(true);
}
```

```iadd
verdict: fixed 21f83d0e
answer: `phaseCommits` takes as the start before the first closed phase the newest commit that changed `frame/plan.md` and no path outside the work item's `frame/` folder, or the base, as the paste-ready block and *Scope* item 7 of the fold `b8a78278` have it, and its docstring says so and names the leaving that remains, a crafter's commit of the frame's files alone. The case of scenario 7 in `test/chain.test.ts` holds the probe's shape as a regression: a stage of phase 1 commits one change to the plan and the routing and is refused, and the next stage is refused for that commit before its session by `buildStage` and at its record by `recordBuild`, each with the sentence that names the two paths. The spawn asked that the next stage's prompt name the commit; `buildStage` refuses before any prompt is built where a commit of the phase touches such a record (*Scope* item 7), so the refusal's sentence names it in place of a prompt. The case failed against `185b8817`'s rule at `buildStage`'s line, which resolved, and `agentic mutate` with the new condition removed turned the case red. The frame's commit, which writes the routing too, is no start now, so the case's sentence of a phase with no commit names the base, and the case of *Scope* item 10 commits the routing and the plan by hand in two commits, so its plan's commit stays the start; scenario 10's case is unchanged and green. `changelog.md:6` says it (`9e1020e5`).
```

## Confirmations

```iadd
confirms: round-1#1
```
What holds: the three daemons of `test/role-session.test.ts` take `bundleDir` as `daemon/main.ts:100-102` gives it (`:347`, `:414`, `:504`, read). The crafter run's daemon therefore reads the workflow, launches the stage on `opus` and names it in the ledger, and the assertion at `:582-586` stands as written. The real run that shows the case green is the orchestrator's, as `gaps.md:17` says (read).

What matched of finding 2's close, which finding 1 above reopens for one shape: a stage that asks is refused for a commit of the phase that touched a record before its questions are given back. A later stage of the phase reads an earlier stage's commits and its prompt names them. A phase whose code a failed stage committed closes with a stage that writes its record alone. The cases of scenarios 7 and 8 and the new case at `test/chain.test.ts` pin each of these, and they passed in this round's run (executed). Read at `apps/desktop/src/daemon/stage-records.ts:756-783` and `apps/desktop/src/daemon/chain.ts:1711`. `isRecordSubject` reads every subject the daemon commits a work item's records with. The list was made by `grep -rnoh` over `apps/desktop/src` for the `chore:` literals, and the subjects of the records place's setup and move are the only ones it leaves out. Those change paths outside the directory, so they are never read as Owlery's, and a move of the records between two phases would be refused. That is a leaving of the class of row 29, not of this close.

```iadd
confirms: round-1#3
```
What holds: `standingOf` reads the plan only where `implementation` is `crafter` and the head holds no round record (`apps/desktop/src/daemon/chain.ts:897`, read). The docstrings of `Standing.phases`, `standingOf` and `refusedAt` say so. Scenario 10's case commits after round 1 a plan whose Status reads `456b0af7`, and it rests at `reviewed` (executed, in the run below).

```iadd
confirms: round-1#4
```
What holds: `whyNoChain` lets the start through after a build that did not finish or a ruling of round 0, and refuses after a finished build (`apps/desktop/src/daemon/daemon.ts:4518`, read). The new case of `test/chain-judgments.test.ts` parks the ruling, answers, and builds the phase with the draft named (executed). The answer's commit, `chore: record the person's answers`, is read as Owlery's within the phase, as that case's commit list shows.

```iadd
confirms: round-1#5
```
What holds: `notTheBuilds` holds `issue.md` (`apps/desktop/src/daemon/stage-records.ts:643`, read). The case of scenario 7 refuses a change to it that no commit holds (executed). `recordBuild`'s docstring, `changelog.md:6`, Scope item 7 and scenario 7 of `frame/design.md` name it (read).

```iadd
confirms: round-1#6
```
What holds: Q1's Status cell (`frame/questions.md:21`) says both sessions built from the bundle's rules but for one step, phase 2's `changelog.md`, names `skills/implement/SKILL.md`'s citation and #489, and gives finding 1's reading of the failed assertion (read at `04b3003c` and at the target).

```iadd
confirms: round-1#7
```
What holds: `gaps.md:17` says the orchestrator ran the case at `ae0c32f2`, what it proved and the assertion that failed, and names `6595842b` and the run after it. The row stays open (read).

```iadd
confirms: round-1#8
```
What holds: `crafter-run/` holds `ledger.json`, `log.txt`, `run.json` and `sessions.json` and no copy of the directory (executed: `ls`). The case keeps no copy, and its header says `log.txt` holds each file. The repository's chain check names no line under `crafter-run/` (executed, below).

```iadd
confirms: round-1#9
```
What holds: the fixture's no-change block stands unfenced (`apps/desktop/test/fixtures/build-run/frame/design.md:35`, read). The design's paragraph on the order of the settle stands as a row of *Grounding* (`frame/design.md:88`). The chain check prints no `## Rule changes` notice for either (executed, below).

What matched: `lineCommits` reads `from..to` on the first-parent line with `-z` paths through `pathsBetween`, so a merge is one commit with the paths it brought (`apps/desktop/src/daemon/worktrees.ts:1624-1641`, read). `buildPrompt` names an earlier stage's commits with their subjects, and names none where none stand (`apps/desktop/src/daemon/chain.ts:1711`, pinned by the prompt's case, executed).

## Not judged

| What | Location | Who answers |
|---|---|---|
| The typecheck over `buildPrompt`'s field `commits`, `lineCommits` and the move of `BEFORE_BUILD_SUBJECT`, and the suite outside the two files this round ran; the suite is `unverified` | `gaps.md:19` | the orchestrator's broad gate, after the rounds settle |
| The built-app files whose app the fixes changed: `test/role-session.test.ts` with no variable set, `test/approval-line.test.ts`, `test/inspection-sheet-view.test.ts` and `test/screenshots.test.ts` (#496) | `gaps.md:18` | the orchestrator's run, with the display on |
| `pnpm run role:run:crafter` after `6595842b` | `gaps.md:17` | the orchestrator's run, alone on the machine |

## Probes

| Command | Result |
|---|---|
| `caffeinate -s -i node scripts/test-in-electron.mjs test/chain.test.ts test/chain-judgments.test.ts -t "#54"` in `apps/desktop` of the clone at `7f8b46bb`, under the machine's lock | 2 files, 13 passed and 196 skipped, exit 0 |
| `caffeinate -s -i node scripts/test-in-electron.mjs test/test_tmp_phase_start.test.ts` in the same place and under the lock: a frame of two phases, a stage of phase 1 that commits one change to `frame/plan.md` and to `routing.md` and is recorded, then a second stage whose prompt names the head after it, which commits code and writes the phase's record | the first stage is refused for the commit, `buildStage` for the second names no earlier commit, the second stage's record is committed, and `routing.md` at the head reads `straight to the PR` (finding 1) |
