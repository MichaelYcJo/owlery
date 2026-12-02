# Review round 2: 1796129243-a-gh-stand-in-spins-for-ever

```iadd
target: 51d02a40, fixes 6d39d8ab..51d02a40
```

This is the verifying round of the fix range `6d39d8ab..51d02a40`. The range holds four commits and no merge: the framer's fold `783b66ea`, the changelog fragment `4ed8c65f`, the close of round 1's finding `51d02a40`, and the record of round 1 itself (`a5242af7`, which is the round's own text and not a fix). The range changes `frame/design.md`, adds `changelog.md` and appends the close block to `trail/rounds/round-1.md`. It changes no code and no test. `origin/release/v0.3.2` still stands at `5e71528b`, the cut `routing.md` names and the merge base of the target (executed: `git ls-remote origin refs/heads/release/v0.3.2`, `git merge-base`), so no merge of the base is in the range.

Carried from round 1, not re-derived: where the stand-in's lock wait stands (`apps/desktop/test/chain-run.ts:241`), where each bar of *Scope* item 3 stands, and the runs of phase 1 that round 1 carried as claims. The range changed none of those files. The round re-ran round 1's `evidence: executed` command and the search of S4, and read the records a later step acts on at the target, each to its end: `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md` and `pr.md`. The work item has no `pr.<lang>.md`, since both language keys of `agentory/config.json` read English.

## Findings

None. The round found no defect in the fix range or in the records a later step acts on at the target.

## Confirmations

```iadd
confirms: round-1#1
```
What holds: the close `fixed 783b66ea`. The fold removed the line `check: apps/desktop/test/gh-stand-in.test.ts` from both `to` values of `frame/design.md` *Rule changes*, and changed nothing else in them (executed: `git diff 6d39d8ab..51d02a40 -- agentory/threads/1796129243-a-gh-stand-in-spins-for-ever/frame/design.md`, which prints the two removed lines and nothing added). Both `to` values at the target, `frame/design.md:88` and `frame/design.md:92`, read as round 1's paste-ready fix writes them. Round 1's evidence command, `git grep -n -F 'check: apps/desktop/test/gh-stand-in.test.ts'`, run again at `51d02a40`, prints only `trail/rounds/round-1.md:17`, `:20` and `:40`, the round's own quotes and the close's account of the fix, and no line of `frame/design.md` (executed). The close claimed that the search printed only lines 17 and 20 at `4ed8c65f`; line 40 is the `answer:` that `51d02a40` added after that run, so the claim holds of the commit it names. The finding's class is the statements that a case holds the rule. `git grep -n -F 'gh-stand-in.test.ts'` over the work item's records outside `trail/` prints `changelog.md:5`, `frame/design.md:33` and `:60`, `frame/plan.md:24` and `:41`, and `gaps.md:6`. Each names the case as holding the lock's wait of the stand-in for `gh`, Done when 1 and 2, and none names it as holding the rule of `## Rule changes` (executed). That search is on the file's name, so it is a sample under contract rules 12 and 19: a statement of the same claim in other words would escape it. `gaps.md:10` and `frame/plan.md:31` (A16) still leave later waits to review, which now agrees with a rule that carries no check line, as `docs/testing.md:3` and the plugin's `skills/settle/rule-changes.md` *A rule has one shape* ask (read). The fix is a record edit: it replaces no mechanism, fixes no race, owed no mutation run, and round 1's finding holds no `recurs:` line, so no list of `skills/implement/fix-pass.md` *A fix covers the class, not the coordinate* was owed.

What matched: `changelog.md`, the one new unit of the range, read as a record a later step acts on. Its opening paragraph says the stand-in takes a lock before it notes a call, so that calls made at once each take their own number; `apps/desktop/test/chain-run.ts:240-241` holds that comment and the `until mkdir` wait before the count is read at line 242 (read). Its first item says a call waiting at the lock exits with 1 within one poll and prints nothing; line 241 tests `[ -e "$0" ] || exit 1` before each `sleep 0.01`, `mkdir`'s errors go to `/dev/null`, and no line before the lock prints (read). The new file `apps/desktop/test/gh-stand-in.test.ts` holds both claims of that item, the end at lines 64-77 and the wait and answer at lines 79-91 (read). Its second item says each wait G2 lists holds a bar on the loop's own line; the search of S4 printed nothing and exited 1 at the target (executed), and the commands handed to `/bin/sh -c` test a folder with `[ -d … ]` on the loop's line, at `chain-gate.test.ts:211` and `:255`, `chain-handover-pane.test.ts:194`, `:224`, `:253` and `:355`, and `daemon-work-items-pane-stage.test.ts:140` (executed: `git grep -n -E '\[ -d [^]]*\] && \[ ! -e|&& \[ -d ' -- apps/desktop/test`). Its third item says the design adds the rule through `## Rule changes`, which `frame/design.md:85-92` holds (read). The range changes none of the process files `docs/layout/the-record-layout.md` of the plugin lists, so the fragment owes no `### Process changes` table (read).

What matched: the other records a later step acts on, read at the target. `routing.md:30` names the cut `5e71528b`, still the merge base. `pr.md:3-4` quote the `Judgment` and `Grounds` cells of `frame/plan.md:64` word for word, and `pr.md:5` says what A12 decides (read). The phase's Status cell `490c43fd` at `frame/plan.md:41` is the build commit. `gaps.md` `## Not verified` holds the no-change block, and its `why:` and `## Not done` say what the code and the search of S4 hold at the target. `frame/questions.md` holds no open row. The *Overlap with the release* rows state an order of merges and facts dated 2026-12-01; the release branch has not moved since the cut, so no merge has yet made a row false. HEAD contradicts no sentence of these records that its reader would act on wrongly (read).

The run of `node scripts/file-sizes-notice.mjs --grew origin/release/v0.3.2` from the worktree's top named no file. It printed "No file under apps/desktop/src or apps/desktop/test grew past the guide of 800 lines since the merge base with origin/release/v0.3.2." and exited 0 (executed). So no file is owed a one-subject line. `apps/desktop/test/chain-run.ts` holds 955 lines and `apps/desktop/test/gh-stand-in.test.ts` 92 at the target (executed: `wc -l`). `agentory/config.json` holds no `File length` key.

The range adds no test, so no new test is read against its group.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The broad gate: the desktop suite, its built-app layer and the typecheck. The crafter handed over with the suite labelled `unverified`, and the label is honest, since the phase ran only the files that read its paths and the fix range changed no path a test reads. With this round nothing stays open: what comes due is the orchestrator's runs on the real path, then its broad run, in the order of the plugin's `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket*, and the inspector's spawn after them. | `node scripts/gate.mjs` | the orchestrator |
| Whether the failure of "tries a change whose commit keeps failing again after a wait that doubles at each failure" in phase 1's 43-file run is a case that fails under load or a defect, as round 1 named it. The fix range changed nothing that case reads, and this round did not run it. | `apps/desktop/test/daemon-route-commit.test.ts:489`; `trail/phases/phase-1.md:29` | the orchestrator's broad run |

## Probes

| Command | Result |
|---|---|
| `git grep -n -F 'check: apps/desktop/test/gh-stand-in.test.ts'`, from the top at 51d02a40 | printed `trail/rounds/round-1.md:17`, `:20` and `:40`, and no line of `frame/design.md` |
| the search of S4 (`frame/design.md:71`), from the top at 51d02a40 | printed nothing, exit 1 |
| `git grep -n -F 'gh-stand-in.test.ts' -- agentory/threads/1796129243-a-gh-stand-in-spins-for-ever ':!agentory/threads/1796129243-a-gh-stand-in-spins-for-ever/trail'` | printed `changelog.md:5`, `frame/design.md:33`, `:60`, `frame/plan.md:24`, `:41` and `gaps.md:6` |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.3.2`, from the top | exit 0; no file named |
