# Review round 2: 1795891292-the-daemon-reads-git-fewer-times

```iadd
target: f46525c8, fixes c0658934..f46525c8
```

This verifying round read `git diff c0658934..f46525c8` on the branch `perf/377-the-daemon-reads-git-fewer-times`. The diff holds the code of `4094c940`, which changes `apps/desktop/test/repositories.ts#traced` and adds a case to `apps/desktop/test/chain-command.test.ts`. It holds the retaken counts of `bcd9398b` in `apps/desktop/measurements/daemon-git.md`, the record fixes of `c52efae9` and `34b8116e`, and the close blocks and the two frame lines that `f46525c8` folds. The base `origin/release/v0.2.2` stands at `0805e8de`, as it stood in round 1, and the range holds no merge. The round read the work item's records whole at `f46525c8`: `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md`, the three phase records and round 1. No `pr.md` and no `pr.<lang>.md` stands, and no `agentory/parity.json` is declared.

In this record, `<scratch>` means the scratchpad that `frame/design.md` *Grounding* names, and `<round>` means `<scratch>/1795891292-the-daemon-reads-git-fewer-times/round-2`. The folder `<round>/clone` is a `git clone --no-local` of the worktree at `f46525c8`, and its two `node_modules` folders are links to the worktree's. Every run below ran there, one command at a time, with no command naming more than three test files.

Round 1 gave these coordinates, which this round carried and did not search for again. The readers of a null `standsAt` are `chain-command.ts:183`, `:193` and `:756`, and `daemon.ts:135`, `:3726` and `:3805`. The method of the traced count is phase 3's `measure.sh` line and `argvcount.mjs`, which the fix pass ran again as `<scratch>/1795891292-the-daemon-reads-git-fewer-times/fix-1/measure.sh`. Every verdict below is this round's own.

## Findings

### 1. The frame's row of the traced counts calls `3e983ae4` the commit that closed phase 2, but the plan and phase 3's record give that role to `c7e907cf`

```iadd
severity: should
location: `agentory/threads/1795891292-the-daemon-reads-git-fewer-times/frame/design.md:175`
evidence: read `agentory/threads/1795891292-the-daemon-reads-git-fewer-times/frame/design.md:175`, `agentory/threads/1795891292-the-daemon-reads-git-fewer-times/frame/plan.md:56-59`, `agentory/threads/1795891292-the-daemon-reads-git-fewer-times/trail/phases/phase-3.md:11`, `apps/desktop/measurements/daemon-git.md:13`, `apps/desktop/measurements/suite-times.md:34`; executed `git grep -n -E "closed phase 2|close[sd]? phase 2|that closed the build|closing phase 2" HEAD -- agentory/threads/1795891292-the-daemon-reads-git-fewer-times apps/desktop/measurements` and `git diff --stat c7e907cf 3e983ae4 -- apps/ pr-check/ scripts/`
regression: round-1#1
```

Why it matters: the unit is the *After* cell of the row *The traced counts* in `frame/design.md` *The measurements*, which `f46525c8` folded from the fix pass of round 1's finding 1. Before the fix, the frame said the counts were taken "at the build's last commit". The fix retook the count of `chain-command.test.ts` at `4094c940`, and the fold rewrote the cell to name both commits. The defect comes from the fold's description of `3e983ae4` as "the commit that closed phase 2". The plan's *Phases* table gives `c7e907cf` as phase 2's *Status* (`frame/plan.md:56`). Phase 3's record says its rows *After* "were measured at `3e983ae4`, not at `c7e907cf`", and it reads the plan's "commit that closed phase 2" as `c7e907cf` (`trail/phases/phase-3.md:11`). `daemon-git.md:13` and `suite-times.md:34` each call `c7e907cf` "the commit that closed the build's last phase of code", and say `3e983ae4` holds the same `apps/`. `3e983ae4` is the orchestrator's fold of phase 2's findings into the frame, and it changes `frame/design.md` alone.

So the records disagree about which commit closed phase 2. The inspector reads this cell against the plan's *Status* column. The counts hold either way, since `git diff --stat c7e907cf 3e983ae4 -- apps/ pr-check/ scripts/` printed nothing. The `git grep` printed this cell, `frame/plan.md:57` and `:59`, `trail/phases/phase-3.md:11`, `daemon-git.md:13` and `suite-times.md:34`. Only this cell names `3e983ae4` as the commit that closed phase 2. `frame/plan.md:59` is the framer's plan for W1, written before the build, and phase 3 records W1's run at `3e983ae4` as a departure. The search is a sample under contract rules 12 and 19, because a statement in other words escapes it.

```markdown
| The traced counts of `daemon.test.ts`, `daemon-work-items.test.ts`, `daemon-inbox.test.ts`, `daemon-word.test.ts` and `chain-command.test.ts`, each command counted | at `d181e877`, before the build's first change | at `3e983ae4`, whose `apps/`, `pr-check/` and `scripts/` are those of `c7e907cf`, the commit that closed phase 2, and `chain-command.test.ts`'s at `4094c940`, where `traced` restores the trace's value | the crafter, with a traced run of each file alone as #200's phases 3 and 4 made one |
```

```iadd
verdict: fixed d5ab1baf
location: `agentory/threads/1795891292-the-daemon-reads-git-fewer-times/frame/design.md:175`
answer: The orchestrator's `d5ab1baf` rewrites the cell to name `3e983ae4` as the commit whose `apps/`, `pr-check/` and `scripts/` are those of `c7e907cf`, and `c7e907cf` as the commit that closed phase 2, which is what `frame/plan.md:56`, `trail/phases/phase-3.md:11`, `daemon-git.md:13` and `suite-times.md:34` say. Only the work item's records change, so the inspector is the first reader of this fix.
```

## Confirmations

```iadd
confirms: round-1#1
```
What holds: `test/repositories.ts:10-30` at `f46525c8` keeps the outer value of `GIT_TRACE2_EVENT`, copies the case's events into it where it names a folder, and gives the value back in its `finally`, as the paste-ready fix asked (read). The round reran the fix pass's `measure.sh` over `<round>/clone` at `f46525c8`, and `apps/` there is the same as at `4094c940`: `git diff --stat 4094c940 f46525c8 -- apps pr-check scripts` names `daemon-git.md` alone. 28 cases passed, with 3,351 processes, 3,348 at top level, 183 `for-each-ref`, 33 `rev-list`, 1,063 `rev-parse`, 25 `symbolic-ref` and 387 `merge-base`. That is the row at `daemon-git.md:69`, with git's own time at 7.8 s against the row's 7.7 s, at a load of 2.00 before and 1.80 after (executed). From the same count, `rev-parse --verify --quiet main^{commit}` ran 167 times, `merge-base <base> <head>` 181 times and `merge-base --is-ancestor` 206 times, which are the figures at `daemon-git.md:71`. The 25 `symbolic-ref` are 22 `symbolic-ref --quiet --short HEAD` and 3 `symbolic-ref --quiet HEAD`. That fits the sentence's 19 of `#ask` and `#turnPlace` plus the new case's 6: one `--short` and one `--quiet` for each of `owed`, `start` and `migrate` (executed). The sum at `daemon-git.md:3` is 13,311, which the five *after* rows give (read). The other four rows did not move: `git grep -n "traced(" 4094c940 -- apps/desktop/test` printed only `chain-command.test.ts`, `chain.test.ts`, `worktrees.test.ts` and the definition (executed). `git diff --stat 3e983ae4 4094c940 -- apps/desktop/src apps/desktop/test pr-check scripts` printed only `chain-command.test.ts` and `repositories.ts`, which supports what `daemon-git.md:13` says of `4094c940` (executed). The stale figures of round 1, namely 3,064, 13,027, "from 387 to 157", "from 418 to 171" and "196 after", stand nowhere in the measurements or in the work item's records outside the rounds (executed, `git grep` exit 1).

```iadd
confirms: round-1#2
```
What holds: `chain-command.test.ts:503-511` runs `owed`, `start` and `migrate` on `git checkout --orphan owlery/unborn` and checks that no records folder is made. With `apps/desktop/src` checked out from `0805e8de` and the tests of `f46525c8`, the case passed alone (`-t "on a branch with no commit"`, 1 passed and 27 skipped), so it holds the sentences of `0805e8de` (executed). With `migrate`'s branch at `chain-command.ts:756` made `stands?.short ?? null` and nothing else changed, the case failed at `chain-command.test.ts:509`. It received "The worktree's HEAD names no branch yet. ..." where it expects the sentence that `migrate` has nothing to move, so it fails on the guard it names (executed). For the daemon's side, `daemon.ts:3726` made `stands!.head` turned `chain.test.ts` *reads round 1 against the commit the branch was cut at where the work item's base branch is gone* red at `chain.test.ts:1247`, with "Cannot read properties of null (reading 'head')" where it expects `done` (executed). So the answer's claim that this existing case holds the daemon's null reader is true for that reader. This round did not run the `here` mutants and the other two daemon mutants again: the fix pass's `mutant-1.txt`, `mutant-2.txt`, `daemon-2.txt` and `daemon-3.txt` were not opened. The case covers a state no other case of the file reaches: the case at `chain-command.test.ts:454` takes an orphan branch but commits on it first (read).

```iadd
confirms: round-1#3
```
What holds: `frame/design.md:152` lists a name that opens with `-`, or holds `..`, `@{`, white space, or any of `~`, `^`, `:`, `?`, `*`, `[` and `\`. That is the pattern `/^(?!-)(?!.*\.\.)(?!.*@\{)[^\s~^:?*[\\]+$/u` at `worktrees.ts:1173` (read). `git grep -n -F 'ASKED_BASE'` over the work item's records outside the rounds printed the frame's line and `trail/phases/phase-2.md:14` and `:35`, and none of them gives a shorter list (executed).

```iadd
confirms: round-1#4
```
What holds: `routing.md:17-19` dates each of the three quotes 2026-11-28, which meets the bullet of `CLAUDE.md` *Work items across sessions and machines* that asks for the words "verbatim and with their date" (read). `frame/design.md:59` dates the first two. The date of the third rests on the orchestrator's conversation, which this round cannot open, so it stands in *Not judged*.

What matched: the frame line folded at `frame/design.md:114` says that the new case of `chain-command.test.ts` holds the sentences of `owed`, `start` and `migrate`, and was seen red with the fallback removed. The case and the migrate mutant above show both (executed).

What matched: the new row of `gaps.md` *Not verified* names the three files that call `traced` at `bcd9398b`, and the round ran the other two at `f46525c8`. `node scripts/test-in-electron.mjs test/chain.test.ts test/worktrees.test.ts` passed 221 cases in 2 files (executed). The traced run above passed `chain-command.test.ts`.

What matched: the bullet *A traced file* at `daemon-git.md:20` says a case that counts its own processes copies them into the file's folder and gives `GIT_TRACE2_EVENT` back its value. `traced` does that when the case's `work` returns. When `work` throws, the copy is skipped and the value is still given back, and the bullet makes no claim about that case (read, `test/repositories.ts:15-28`).

## Not judged

| What | Location | Who answers |
|---|---|---|
| The date of the third quote, "그렇게하자", which no record of the tree dates | `agentory/threads/1795891292-the-daemon-reads-git-fewer-times/routing.md:19` | the orchestrator, from the conversation |
| The fix pass's mutants of `here`'s branch and head, and of `daemon.ts:135` and `:3805`, which this round read from the close block and did not run again | `<scratch>/1795891292-the-daemon-reads-git-fewer-times/fix-1/mutant-1.txt`, `mutant-2.txt`, `daemon-2.txt`, `daemon-3.txt` | the inspector |
| The broad gate at `f46525c8`: the whole suite, the typecheck and the documents' leg, which no agent runs (contract rule 2). The runs above are `executed` and narrow, and the suite is `unverified` | `gaps.md` *Not verified* | the orchestrator |
| Q1, whether Owlery requires git 2.41 | `frame/questions.md`, Q1 | a person |

## Probes

| Command | Result |
|---|---|
| `sh <scratch>/1795891292-the-daemon-reads-git-fewer-times/fix-1/measure.sh <round>/clone <round>/trace-out` at `f46525c8` | exit 0, 28 cases passed; 3,351 processes, 3,348 top level, 7.8 s of git, `for-each-ref`=183 `rev-list`=33 `rev-parse`=1063 `symbolic-ref`=25 `merge-base`=387; 167 `main^{commit}`, 181 `merge-base <base> <head>`, 206 `merge-base --is-ancestor` |
| `node scripts/test-in-electron.mjs test/chain-command.test.ts -t "on a branch with no commit"` with `apps/desktop/src` checked out from `0805e8de` | exit 0, 1 passed and 27 skipped. The source was then checked out from `HEAD` again, and `git status --short` showed only the two `node_modules` links |
| the same command with `chain-command.ts:756` made `stands?.short ?? null` | exit 1 at `chain-command.test.ts:509`, the no-branch sentence received for `migrate`. The source was then restored |
| `node scripts/test-in-electron.mjs test/chain.test.ts -t "where the work item's base branch is gone"` with `daemon.ts:3726` made `stands!.head` | exit 1 at `chain.test.ts:1247`, "Cannot read properties of null (reading 'head')" where `done` is expected. The source was then restored |
| `node scripts/test-in-electron.mjs test/chain.test.ts test/worktrees.test.ts` at `f46525c8` | exit 0, 2 files and 221 cases passed |
