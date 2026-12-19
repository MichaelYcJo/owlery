# Review round 1: 1797684997-a-gate-and-a-screenshot-run-build-one-dist-at-once

```aicd
target: 322b51034 against origin/release/v0.12.0
```

This is the first round of the work item, so it carries no fact from an earlier round. Every verdict below was reached at `322b51034`. `<scratch>` is this round's scratch folder outside the repository, and `<root>` is the repository's top.

## Findings

### 1. The case of row A4 sends its signal once the stand-in has named its app folder, before the stand-in has set its trap, so the case passes only where the signal lands after the trap

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/suite-environment.test.ts:125`
evidence: executed `OWLERY_BACKGROUND=1 agentic mutate <root>/apps/desktop/test/suite-environment.test.ts --replace "\"trap 'exit 7' INT TERM HUP\", 'while" "\"sleep 0.5\", \"trap 'exit 7' INT TERM HUP\", 'while" --replace "'echo \$\$ > \"\$OUT/pid\"', 'mkdir" "\"trap 'exit 7' INT TERM HUP\", 'echo \$\$ > \"\$OUT/pid\"', 'mkdir" --tests "node scripts/test-in-electron.mjs test/suite-environment.test.ts -t 'gone once the launcher ends'" --timeout 280 --cwd <root>/apps/desktop --out <scratch>/mutants-trap-window`; read `apps/desktop/test/suite-environment.test.ts:125`, `apps/desktop/test/suite-environment.test.ts:135`, `apps/desktop/test/suite-environment.test.ts:139`, `apps/desktop/test/waits.ts:32`, `apps/desktop/scripts/test-in-electron.mjs:172`
```

Why it matters: the stand-in for vitest in the case `stands in the run's folder under the system's temporary folder while vitest runs, and is gone once the launcher ends` runs its lines in this order: it writes its pid, makes the app folder, writes `$OUT/app` with `mv`, and only then runs `trap 'exit 7' INT TERM HUP` (`suite-environment.test.ts:125`). The case polls for `$OUT/app` every 20 ms (`until`, `POLL_MS` of `waits.ts:32`) (`suite-environment.test.ts:135`) and sends `SIGINT`, `SIGTERM` or `SIGHUP` as soon as it reads the file (`suite-environment.test.ts:139`). The launcher forwards `SIGTERM` and `SIGHUP` to the stand-in and ignores `SIGINT` itself (`test-in-electron.mjs:172`). A signal that reaches the stand-in after the rename and before the `trap` line therefore finds no trap. The shell then either ends by the signal, so the launcher exits 1 and the case's expected 7 fails, or it is still waiting on `mv` and goes on into its loop, so the launcher never exits and the case times out. The window is the time the shell takes to reap `mv` and read the next line. On an idle Mac that is short beside the 20 ms poll, and on a loaded machine or the hosted runner it is longer. The case loops over three signals in each run.

The probe widened that window with `sleep 0.5` before the `trap` line (mutant 1). The case failed with `Error: Test timed out in 60000ms.` With the `trap` line moved first and no sleep (mutant 2), the case passed, which is the fix below. The probe did not show the case failing at the target as written. It shows that the case's result depends on where the signal lands.

```ts
    // A stand-in for vitest that sets its trap first, then makes the app folder it was given as the project `app`'s global setup makes it, names it, and runs until it is let go or signalled.
    const dist = electronStandIn(["trap 'exit 7' INT TERM HUP", 'echo $$ > "$OUT/pid"', 'mkdir -p "$OWLERY_TEST_APP/dist" && : > "$OWLERY_TEST_APP/dist/main.js"', 'printf \'%s\' "$OWLERY_TEST_APP" > "$OUT/app.partial" && mv "$OUT/app.partial" "$OUT/app"', 'while [ -d "$OUT" ] && [ ! -e "$OUT/go" ]; do sleep 0.05; done'].join("\n"));
```

```aicd
verdict: fixed 9d6bf8b8c
answer: The stand-in's `trap 'exit 7' INT TERM HUP` now stands first, before it writes its pid, makes the app folder and writes `$OUT/app`, so no signal the case sends after reading `$OUT/app` can find it untrapped (`apps/desktop/test/suite-environment.test.ts:127`). `OWLERY_BACKGROUND=1 agentic mutate test/suite-environment.test.ts` with two mutants under `node scripts/test-in-electron.mjs test/suite-environment.test.ts -t 'gone once the launcher ends'` (`--timeout 1200`, from `apps/desktop`) printed `agentic mutate: 2 mutants, 1 red, 1 SURVIVED, 0 with no verdict (285.0s)`. Mutant 1, the round's `sleep 0.5` put before the trap, survived: the case passes with it, which is the fix shown, and the mutant is equivalent, since the delay ends before the stand-in names its folder and the case sends no signal before that. Mutant 2, the trap moved back after the write of `$OUT/app` with the same `sleep 0.5` before it, was red: `Error: Test timed out in 60000ms.` `pnpm run typecheck` exited 0, and `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/suite-environment.test.ts` exited 0 with 6 cases passed, at `9d6bf8b8c`. The repository declares no `Fast checks` key, so none ran. The account of the read of the range stands in the crafter's hand-back.
```

### 2. The *Verified by* cell of phase 1 says the search for readers of the worktree's `dist/` prints no line and exits 1, and at the target it prints the A5 case's own line and exits 0

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1797684997-a-gate-and-a-screenshot-run-build-one-dist-at-once/frame/plan.md:36`
evidence: executed `git grep --no-color -n -e '__dirname, "\.\.", "dist"' -e 'APP_DIR, "dist"' -- apps/desktop/test` and `git grep --no-color -n -e '__dirname, "\.\.", "dist"' -e 'APP_DIR, "dist"' e741da272 -- apps/desktop/test` from `<root>`; read `apps/desktop/test/run-app.test.ts:51`
```

Why it matters: the cell's **Absence** sentence says the command prints no line and exits 1. At `322b51034`, and at `e741da272` where the phase's code was committed, it prints `apps/desktop/test/run-app.test.ts:51: const worktreeBuild = join(APP_DIR, "dist");` and exits 0. That line is correct code: the A5 case stats the worktree's `dist/` to show that the refused setup wrote nothing there, and `existsSync` and `statSync` are no reads the reach guard judges. The phase record claims the command "printed no line and exited 1" (`trail/phases/phase-1.md:67`). The command at its commit printed one line. The inspector, or a later session that runs the cell's check, gets exit 0 and a line. It would read the phase's absence check as failed, and withhold or reopen on a defect that is not there. The search here is on the command's own words. A statement of the same check in other words, if one exists, escapes it, and the fix pass owes that statement too. The row below is the fix. The orchestrator writes it, since a correction row is the orchestrator's.

```markdown
| 2026-12-19 | Which frame statement this corrects: `frame/plan.md` *Phases*, phase 1, *Verified by*, the sentence **Absence**. The search `git grep --no-color -n -e '__dirname, "\.\.", "dist"' -e 'APP_DIR, "dist"' -- apps/desktop/test` prints one line, `apps/desktop/test/run-app.test.ts:51`, and exits 0. That line is the case of row A5, which reads by `existsSync` and `statSync` that the refused global setup wrote nothing into the worktree's `apps/desktop/dist`. No other line stands. | Round 1, finding 2: the command printed that line at `e741da272` and at `322b51034`. | `frame/design.md` *Scope* item 4 and row A5 |
```

```aicd
verdict: fixed 9d6bf8b8c
answer: The plan's **Absence** sentence is corrected by the orchestrator's correction row of `frame/plan.md` *Judgments of the run* (`81fdc0c44`). The phase record's sentence, false of its own commit, now says the search printed `apps/desktop/test/run-app.test.ts:51` and exited 0, that the line is the case of row A5, and that the build's own run printed nothing because `run-app.test.ts` was not yet committed and `git grep` reads no untracked file. The finding's command, `git grep --no-color -n -e '__dirname, "\.\.", "dist"' -e 'APP_DIR, "dist"' -- apps/desktop/test`, run again at `9d6bf8b8c`, still prints that one line, which stands as the A5 case's read of the worktree's `dist/` by `existsSync` and `statSync`. A search of the work item's records for `no line and exit` and `printed no line` printed the phase record's line alone before the fix, and the plan's cell, which the correction row corrects.
location: `agentory/threads/1797684997-a-gate-and-a-screenshot-run-build-one-dist-at-once/trail/phases/phase-1.md:67`
```

## Confirmations

What matched: the change does what the issue asks. Each run of the launcher names a folder of its own, `OWLERY_TEST_APP`, inside the folder it makes for the run in the system's temporary folder (`apps/desktop/scripts/test-in-electron.mjs:100`). The project `app`'s global setup builds into that folder alone (`apps/desktop/test/app-build.ts:12`, `apps/desktop/test/run-app.ts:64`), so two runs of one worktree, a broad gate and a screenshot run among them (`apps/desktop/package.json`, the scripts `test` and `screenshots`), build two folders. The case `apps/desktop/test/run-app.test.ts:36` starts two builds of one worktree at once and reads both ending with the built app in place, which is the issue's second *Done when* item. read.

What matched: what worked before still works. The app started from the run's folder finds its page, preload, dock icon and daemon beside its own script (`apps/desktop/src/main/main.ts:122`, `apps/desktop/src/main/dock-image.ts:14`), and runs as an app started from a checkout because `app.isPackaged` is false (`apps/desktop/src/main/main.ts:128`). The packager builds `dist/` itself (`apps/desktop/src/package/package.ts:233`), and no workflow or script under `.github` and `scripts` names `dist`, by `git grep -n -w dist -- scripts .github agentory/config.json`, which printed nothing. A probe showed that the launcher's `rmSync` of its folder removes the link `node_modules` and leaves `apps/desktop/node_modules` standing (`## Probes`). executed and read.

What matched: the tests protect the change, with the seams the diff touches broken. The build's claims hold the breaks of the launcher's variable, the launcher's removal of its folder, the global setup's call, the folder `BuiltApp` hands Electron and the reach guard's exclusion (`trail/phases/phase-1.md`). This round broke the two seams no claim held: the entry of `run-app.ts` among the readers of `apps/desktop/build.mjs` in `scripts/suite-reads.mjs:80`, and the variable reaching a fixture's run through `apps/desktop/test/fixture-projects.ts:62`. Both turned their cases red (`## Probes`). executed.

One subject: `apps/desktop/test/role-session.test.ts` it holds the role sessions the daemon launches on the person's own CLI, each run only where its variable is set, and the change added one import line to it.

The lines `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.12.0` printed, each judged:

- `gated apps/desktop/test/role-session.test.ts:306`, `:384`, `:466` and `:599` stand. Each is a run on the person's login that costs their usage, gated by `OWLERY_ROLE_RUN` as the file's opening comment states. The diff changed only the folder each reads its role bundle from.
- `gated apps/desktop/test/suite-environment.test.ts:65` stands. It reads the shim git that only macOS has, and the diff moved its inline stand-in for Electron into the helper `electronStandIn` and changed none of its assertions.

## Nits

| What differs | Location |
|---|---|
| The row of row A1 names the orchestrator as the party that takes the run on the real path, where the cell of phase 1 gives that run to the crafter, and no correction row moves it. | `agentory/threads/1797684997-a-gate-and-a-screenshot-run-build-one-dist-at-once/gaps.md:7` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Row A1 and the issue's first *Done when* item on the real path: a run of the built-app files and a screenshot run of one worktree whose builds run at the same time. The build's two starts did not overlap, and the spawn prompt told this round not to run it. | `agentory/threads/1797684997-a-gate-and-a-screenshot-run-build-one-dist-at-once/gaps.md:7` | the orchestrator |
| The five files that run only with their variable set, `role-session.test.ts`, `pane-session.test.ts`, `editor-measurement.test.ts`, `editor-typed.test.ts` and `launch.test.ts`, each read as taking the run's folder and run by nobody. The spawn prompt told this round not to run them. | `agentory/threads/1797684997-a-gate-and-a-screenshot-run-build-one-dist-at-once/gaps.md:8` | the orchestrator |
| The desktop app's whole suite, which the phase hands over labelled not verified, and which no agent runs (contract rule 2). The label is honest: `gaps.md` names it. | `agentory/threads/1797684997-a-gate-and-a-screenshot-run-build-one-dist-at-once/gaps.md:9` | the orchestrator, at the broad gate |

## Probes

| Command | Result |
|---|---|
| `node <scratch>/test_tmp_rm_symlink.mjs`, which makes a folder holding `app/node_modules` as a link to another folder, removes it with `rmSync(..., { recursive: true, force: true })` as the launcher does, and checks the link's target | Node v22.14.0: the folder was gone, and the file under the link's target still stood. |
| `OWLERY_BACKGROUND=1 agentic mutate <root>/scripts/suite-reads.mjs --replace '"apps/desktop/build.mjs": ["apps/desktop/test/run-app.ts", ' '"apps/desktop/build.mjs": [' --tests 'node scripts/test-in-electron.mjs test/run-app.test.ts' --cwd <root>/apps/desktop --out <scratch>/mutants-suite-reads` | red: the A2 case of `run-app.test.ts` failed with `apps/desktop/test/run-app.ts reaches apps/desktop/build.mjs, and PATH_READERS of scripts/suite-reads.mjs does not name it among the readers of apps/desktop/build.mjs`. |
| `OWLERY_BACKGROUND=1 agentic mutate <root>/apps/desktop/test/fixture-projects.ts --replace '"OWLERY_TEST_SLOW"].includes(name)' '"OWLERY_TEST_SLOW", "OWLERY_TEST_APP"].includes(name)' --tests 'node scripts/test-in-electron.mjs test/running-case.test.ts --bail=1' --timeout 270 --cwd <root>/apps/desktop --out <scratch>/mutants-fixture-env` | red: the A21 case of `running-case.test.ts` failed, its fixture's run printing the refusal `This run's environment names no app folder in OWLERY_TEST_APP`. |
| The `agentic mutate` command of finding 1 | Baseline passed. Mutant 1, a `sleep 0.5` before the stand-in's `trap` line, was red: `Error: Test timed out in 60000ms.` Mutant 2, the `trap` line first, survived, so the case passes in that order. |
| `git grep --no-color -n -e '__dirname, "\.\.", "dist"' -e 'APP_DIR, "dist"' -- apps/desktop/test`, at `322b51034` and at `e741da272` | Each printed `apps/desktop/test/run-app.test.ts:51` and exited 0. |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.12.0` | Printed `apps/desktop/test/role-session.test.ts: 872 lines, past the guide of 800, and 871 at the merge base with origin/release/v0.12.0.` |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.12.0` | Printed the five `gated` lines judged under `## Confirmations`. |
