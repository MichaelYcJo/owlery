# Review round 8: 1798513600-runs-of-the-suite-take-turns-and-leave-nothing

```aicd
target: f41f97f2029303c130092905d4d41f50955b549d, fixes 253e9a6587c192ffbbc1477a431584755775b579..f41f97f2029303c130092905d4d41f50955b549d
```

A verifying round by the proofer that wrote round 7, resumed. The range holds a merge of the base at `8be89fd8c`, the first part of #2156. The round read the work item's own commits and the merge's resolution, and none of the base's text but what this work's code and records touch. In this record `<scratch>` is the round's scratch folder, and `scripts-safe` is a copy of the clone's `scripts` folder that runs the cases while a break stands in `scripts`.

## Findings

None.

## Confirmations

```aicd
confirms: round-7#1
```
What holds: a run that ended nothing of a killed run leaves that run's folder, so the next run that asks for slots finds what still runs. `apps/desktop/scripts/test-in-electron.mjs` hands the removal `null` where it took no slot, `#endKilledRuns` gives `null` where the processes were not read, and `apps/desktop/scripts/suite-folders-left.mjs#commandNotRunning` then takes no folder by the id of an ended vitest. The round ran the finding's state again: a built-app run whose launcher and vitest got `SIGKILL`, a run of one `logic` file, and a run that asks for slots. The app, its three helpers, the daemon and a pane's `cat` were left. The `logic` run left the folder, and no process of the six ran after the run that asked, nor 20 s later. Another run of the round's own that asked for slots had come first and named the killed run's folder in its line. Putting `[]` back in place of `null` was red.

```aicd
confirms: round-7#2
```
What holds: a program of a person's or an agent's that names a file of the run's folder in its arguments goes on, with what it started, when a signal ends the run. The round ran round 7's probe again, and both processes ran on. `apps/desktop/scripts/suite-ends.mjs#tells` holds the rule for the launcher's own run and for a killed one, and each of its three conditions was red under a break of it.

```aicd
confirms: round-7#3
```
What holds: a removal of the folder before the ending is red, by the assertion in "goes on to its end where more signals come" of `apps/desktop/test/suite-ended-runs.test.ts`.

What matched: whether the narrower rule still ends every process of a run, the harm of #2109. The round watched the processes of ten test files, once with no `TMPDIR` and once with a folder of its own handed, and sorted each by the older rule and by `#tells`. They start the built app and its helpers, the daemon, panes with shells and stand-in programs, role sessions, the runner, git and a program whose read hangs. No process that the older rule told and whose environment the system shows was lost: each such process names the folder in another variable than `PWD` and `OLDPWD`. What the newer rule tells only under process 1 is a program of the system's, a shell that runs a stand-in or the wait of a role's text. While its caller is a process that is told, it ends with that one by descent, and once its caller has ended it is told by its arguments. One state is left between the two, and the round met it in a handed reading alone: a shell that lost its caller and names nothing, with a stand-in it started. The older rule told the stand-in and the newer tells neither. `gaps.md` *Not done* already names such a shell as going on, and the row on a program that nothing tells leaves out that what it started goes on with it. The round then sent `SIGTERM` to the launchers of six runs of four of those files, 3, 6 and 10 seconds after vitest began, in both forms of the folder. Between 57 and 277 processes were seen in each, and none was left 1 s after the launcher's exit. The run of a built-app file with 8 processes at work left none either.

What matched: whether the change still does what #2109 asks. Its first *Done when* speaks of processes "whose environment or arguments name the run's folder", under a text that calls them "the processes of its own run". The row of 2026-12-30 in `frame/plan.md` *Judgments of the run* takes the second as the measure and says so. The round finds the same reading in S10, and the runs above left no process of the run.

What matched: whether the text of #620 stands as the two sessions of `gaps.md` row 2 read it at `253e9a658`. The paragraph on load of `docs/testing.md` and of `docs/testing.ko.md`, the whole of `apps/desktop/role-bundle/skills/agent-contract/SKILL.md` and `CLAUDE.md` are byte for byte the same at that commit and at the target. The change of both editions of `docs/testing.md` in the range is one paragraph, on the folder and the end of a run.

What matched: whether what worked before still works. A run that ended with a code of its own still reads no process, and the exit code after `SIGTERM` is 143. A folder that says `none`, and one that a removal had begun on, still go at every launcher that removes.

What matched: whether the merge holds. `scripts/suite-reads.mjs` keeps the base's row and comment for `apps/desktop/test/hanging-read-process.ts` and this work's rows for `suite-ended-runs.test.ts`, `suite-ends.mjs` and both editions of `docs/testing.md`, and nothing else of either side is gone. The base's stop of the daemon can take ten seconds, and longer where git removes a worktree. S17 sends `SIGKILL` 2 seconds after `SIGTERM` whatever the daemon waits for, so the two do not contradict each other. The base changed no file of the launcher and no rule of `docs/testing.md`.

What matched: whether the records state the narrower rule alike. H2, H3, S13, S20 and S23 of `frame/design.md`, row 5 of *Alternatives considered* and the new row of *Judgments of the run* of `frame/plan.md`, both editions of `docs/testing.md`, `changelog.md` and *Not done* of `gaps.md` were read against the code. The three nits of round 7 are gone.

Carried from round 7 and not run again: `SIGHUP` to `pnpm` alone, the way `/bin/ps` prints a line break, and the judgment of each guard of `#killedFolder`, which the range does not touch.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed one line:

- `gated`, `apps/desktop/test/suite-turn.test.ts:410`, "starts when the holder is killed, once the vitest the holder left running has ended": it stands, as in round 7. The case needs a machine where one run of the layer's files fits and two do not, and two cases of `apps/desktop/test/suite-ended-runs.test.ts` hold S23 with no guard.

`node scripts/file-sizes-notice.mjs --grew origin/release/next` named no file.

Cases that drive another program:

- `apps/desktop/test/suite-ended-runs.test.ts` "goes on to its end where more signals come": the read of the folder stands on the launcher's first reading having begun, shown by the `until` on the file `reads`, and the hook holds that reading until the case writes `more`
- `apps/desktop/test/suite-ended-runs.test.ts` "keeps its folder though its vitest has ended": the file `go` stands on the run's programs running, shown by `allRun`; the read of the folder stands on the launcher's end, awaited before it, and the launcher ends only once its removal has
- `apps/desktop/test/suite-ends.test.ts` "gives this process with its parent": the reads stand on the child running with its own environment, shown by the `until` over the readings
- `apps/desktop/test/suite-ends.test.ts`, the other changed cases: they hand readings of their own and drive nothing, and the cases that end programs changed in the reading they are handed alone, after the same `allRun`
- none in `apps/desktop/test/suite-folders-left.test.ts`: it calls the removal over a folder of its own

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the lint and the typecheck at the target: `unverified` | `agentory/threads/1798513600-runs-of-the-suite-take-turns-and-leave-nothing/gaps.md` *Not verified* | the orchestrator's broad gate |
| Whether the two sessions of row 2 answered as the row says. The round read the row and that the text they read is unchanged, and ran neither session | `agentory/threads/1798513600-runs-of-the-suite-take-turns-and-leave-nothing/gaps.md` *Not verified*, row 2 | the orchestrator, who ran them |
| Whether a run of one file may pass a waiting run of many slots, as in the rounds before | `agentory/threads/1798513600-runs-of-the-suite-take-turns-and-leave-nothing/frame/questions.md` Q1 | a person |

## Probes

| Command | Result |
|---|---|
| `test/terminal-basics.test.ts` through the launcher; `SIGKILL` to the launcher and its vitest; then `test/load-rule.test.ts`; then `test/suite-folders-left.test.ts` | six processes ran on 3 s after the kill, with the folder. After the `logic` run the folder stood. After the run that asked for slots none of the six ran and the folder was gone, and 20 s later the same |
| `test/terminal-basics.test.ts` through the launcher; `SIGTERM` to the launcher alone with 8 processes at work | exit 143 after 1.0 s, none of the 8 left, the folder gone |
| A program of the round's own, with its own caller, one argument that names a file in a live run's folder, and one child; then `SIGTERM` to that run's launcher | exit 143, the program and its child ran on, the folder gone |
| The processes of a run of `terminal-basics`, `daemon-files-app`, `role-session-settle`, `role-bundle-wait`, `daemon-panes-alive`, `daemon-panes-claude`, `heavy-run-killed`, `chain-pane`, `codex-adapter` and `stop-reads`, read again and again and sorted by the older rule and by `#tells`; once with no `TMPDIR`, once with a folder handed | 68 cases passed and 1 was skipped, each time. Told by the older rule and not by the environment: 24 and 1 processes, each of the system's with no environment shown, and each told under process 1. Told by the older rule with an environment shown: 27 and 23, all told by the newer |
| `SIGTERM` to the launcher of a run of `daemon-panes-claude`, `role-session-settle`, `daemon-files-app` and `role-bundle-wait`, 3, 6 and 10 s after vitest began, in both forms of the folder | exit 143 within 0.5 s, six times; 57 to 277 processes seen in a run, none left 1 s later |
| Readings handed to `#runProcesses`: the folder in `PWD` with a space or an equals sign in its path, in `PWD` before another variable, in a variable whose name ends in `PWD`, in `TMPDIR` after arguments that read like a variable, and in arguments with and without a caller and an environment | each as H2 has it. A variable whose name holds a dash, directly after `PWD`, is read as part of `PWD`, and no program of the runs watched has one that names the folder |
| The reading of a shell under process 1 that names nothing and the stand-in it started, whose arguments name the folder, handed to `#runProcesses` | at `253e9a658` the stand-in was told, at the target neither |
| `agentic mutate scripts/suite-ends.mjs --timeout 900 --out <scratch>/m1 --tests "node scripts-safe/test-in-electron.mjs test/suite-ends.test.ts --bail=1"`: arguments counted with any parent, arguments counted beside a shown environment, `PWD` and `OLDPWD` counted | 3 mutants, 3 red |
| `agentic mutate scripts/test-in-electron.mjs --timeout 900 --out <scratch>/m2 --tests "node scripts-safe/test-in-electron.mjs test/suite-ended-runs.test.ts --bail=1"`: the folder removed before the ending, and `[]` in place of `null` for a run that takes no slot | 2 mutants, 2 red |
| `git show <commit>:<file>` of the four texts of #620 at `253e9a658` and at the target, by their checksums | the same |
