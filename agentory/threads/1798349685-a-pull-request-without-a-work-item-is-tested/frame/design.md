# Design: a pull request without a work item is tested, and the built app's stop leaves nothing that writes (#1651, #1318)

The tree as read at `ca4edf28f`.

The two issues share no cause. They are two parts, each a pull request that closes its own issue, and neither reads the other's code. The part of #1318 merges first (`frame/plan.md` *Phases*).

## Scope

In, for #1318:

1. **The harness's stop of the built app ends the app first, then every daemon of the app's run folder, and removes the folder after both** (S1 to S4, S7). It stands in `apps/desktop/test/built-app.ts`. Today the harness asks both to end at the same moment and waits only for the processes it could name then, so an app that is still running starts a daemon that nothing waits for (`frame/grounding.md` F1 to F4).
2. **The same order holds in each of the three places of that file that stop an app: the stop a case awaits, the stop a signal's handler makes, and the start that fails** (S5, S6). No other file of the suite starts the app (`frame/grounding.md` F6).
3. **The folder is removed once, by the suite's own removal, which names each path that came during it** (S8).

In, for #1651:

4. **A job `reading` of `.github/workflows/check.yml` runs the typecheck and the test files that read the change, for a pull request that is not into `main`, holds a path that is no document or a document the suite reads, and whose head branch no work item names** (S10 to S13, S16, S17).
5. **The files are the ones the broad gate's own course would take for the same change**, read since the pull request's base: `scripts/gate.mjs` and `scripts/gate-course.mjs` give the job its run (S14, S15).
6. **The job `check` passes such a pull request only where `reading` succeeded** (S10, S16, S18).
7. **The documents say so**, in both editions (`## Rule changes`).

Out, with why:

- **The checks GitHub requires.** The ruleset of the release branches requires `inspection` and not `check` (`frame/grounding.md` F13). What `check` says is this work's. Whether GitHub refuses a merge on it is a setting of the repository, which only the owner changes, and the merging party reads every check before it merges.
- **A pull request that a work item names.** Its broad gate runs the suite, and the check `inspection` refuses it without the gate's record at its head.
- **How the version moves.** The key `Version files` of `agentory/config.json` already names both places that hold the version, and the settle moves them together. The job holds whatever a pull request changes, a version among it.

### Cases left out

| The issue's words | Case left out | What the tree gives in it once the work is built | Why it is left out | What handling it would take | Decision |
|---|---|---|---|---|---|
| "while a test that reads a path it changed fails" (#1651) | A test file that reaches a changed path in a way the command `Tests reading paths` does not see | `check` passes, and the file runs on the release's pull request into `main`, which runs every file | `docs/testing.md` *The runs of a work item* defines the files that read a path as what that command prints, and a miss is a defect of the listing that its own cases hold | Every test file on each such pull request: five macOS jobs of about 25 minutes, all that GitHub gives the repository at once | rejected 2026-12-27: `docs/testing.md` defines what reads a path as what that command prints, a miss is a defect of the listing, and the release's pull request runs every file before anything reaches a person |
| "waits for what still writes into its temporary folder" (#1318) | A process that a case itself had the app's daemon start, such as a pane's, and that writes into the folder after the daemon's end | The removal fails and names the path | `docs/testing.md` *Waits* gives that wait to the case, and no sighting shows such a writer | A wait for every process that holds the folder in its environment, which macOS does not show for its own shells | rejected 2026-12-27: `docs/testing.md` *Waits* gives that wait to the case, no sighting shows such a writer, and the removal names the path |

## User scenarios & acceptance *(mandatory)*

"The folder" is the user data folder the harness made for the app. "A daemon of the folder" is a daemon whose run folder stands in it.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 a stop right after the start | Given an app whose daemon has not written `daemon.json` yet. When the case stops it. Then no process of the app and no daemon of the folder runs, the folder is gone, and nothing stands at its path afterwards. The stop kills nothing and does not wait out `APP_END_MS`. | a case of the layer `app`, red at the base, where that stop takes 30 s and kills the daemon (`frame/grounding.md` F3) |
| S2 a main process slower to end than its daemon | Given an app whose main process ends some seconds after it was asked to. When the case stops it. Then S1's result holds. | a case of the layer `app` that holds the main process's quit back 3 s, red at the base, where a new daemon runs after the stop (`frame/grounding.md` F2) |
| S3 a stop once the app has settled | Given an app connected to its daemon. When the case stops it. Then S1's result holds, and the answer is an empty list, as today. `at the base:` the probe of F3, whose stops 800 ms and more after the start answered with an empty list in under 2 s. | the built-app files that assert the stop's answer |
| S4 a process that does not end | Given a main process or a daemon that ignores the request to end. When the case stops the app. Then the harness kills it, still ends every daemon of the folder, answers with what it killed, and returns within `STOP_MS`, whose value stays. | cases of `apps/desktop/test/built-app.test.ts` on stand-in processes |
| S5 a run that a signal ends | Given the stop that a signal's handler makes. Then S1's result holds before the call returns. | a case of `apps/desktop/test/built-app-user-data.test.ts` |
| S6 a start that fails | Given a start that fails after the app was spawned. Then S1's result holds, and the start fails with its own error. | a case of the layer `app` whose start fails once the app has spawned |
| S7 a folder the caller named | Given a start with `userDataAt`. When the case stops the app. Then no daemon of the folder runs, and the folder stays, as today. `at the base:` `apps/desktop/test/built-app-user-data.test.ts` holds the folder's stay, and passed in the kept run of 2026-12-27T00:05Z. | the same file |
| S8 another writer | Given a file that comes into the folder while it is removed. Then the stop fails and names the path. The harness tries no second removal. | `apps/desktop/test/remove-folder.test.ts`, which holds that removal's own rule |
| S9 the file of the issue | `apps/desktop/test/running-case.test.ts` passes ten runs of `test:app` in a row while a second worktree runs `test:app`. | the orchestrator's run of `frame/plan.md` phase 1 |
| S10 a change that breaks a reader | Given a pull request into a release branch whose head branch no work item names, and a test file that reads a path it changed and fails. When `check` runs. Then `reading` fails and its log names the file, and `check` fails. | the first run of `frame/plan.md` phase 2, which is #1649's change; the cases of the workflow and of the gate |
| S11 a change that breaks none | Given such a pull request whose readers pass. Then `reading` and `check` succeed, and the log says which files ran and why. | the second run of phase 2; a case of the gate |
| S12 a pull request a work item names | Given a head branch that exactly one `routing.md` names in its one `Branch` row. Then `reading` is skipped, no job asks for a macOS runner, and `check` succeeds as today. `at the base:` `apps/desktop/test/check-workflow-result.test.ts` holds that combination among the passing ones. | the cases of the workflow; the work's own pull request |
| S13 documents alone, none of which the suite reads, and a pull request into `main` | Then `reading` is skipped, and `check` gives what it gives today. `at the base:` the same file holds both combinations. | the cases of the workflow |
| S14 a change of the suite's harness, or a listing that fails | Then `reading` runs every test file, as the gate does for such a change. | a case of the gate |
| S15 a file that fails once | Then the failed files run once more. The run passes where they pass and the change holds none of them, as the gate's own rule has it. | a case of the gate |
| S16 who declares is not known | Given a `changes` that failed, that did not say whether a work item names the branch, or that found two that do. Then `check` never passes with `reading` skipped: `check` fails, or `reading` runs. | the cases of the workflow's result and of the gate |
| S17 no runner, or an install that stalls | Then `check` does not pass, and `rerun-unstarted.yml` runs the job again as it does any job of `check`. Where it no longer does, after its last attempt or an install that failed twice, `check` stays as it ended until a person runs the job again. | the case that holds the step `install` of each installing job; `apps/desktop/test/rerun-unstarted.test.ts` as it stands |
| S18 a run that does not end | Given a `reading` that reaches its limit. Then it is cancelled and `check` fails. | the cases of the workflow's result |
| S19 the runs that read earlier records | Given a kept run of `reading`. Then the deal of the shards and the list of what ran slower read none of its times. | a case of the workflow: the job keeps no artifact whose name either reads |
| S20 the macOS jobs of one pull request | No pull request can start more than five of them: `unit` and `app`, or `reading`, and never both. | the case of `apps/desktop/test/check-workflow.test.ts` that bounds them at five, whose count today adds up every job of the file |

## User flow

The work changes no flow a user follows.

## Data & interfaces

The work has no handover: neither phase stands on the other, and the job `reading` and the gate's run for it come in one phase.

## Rule changes

| Rule | Document |
|---|---|
| The harness's stop of the built app ends the app before its daemon, and removes the app's folder once no daemon of it runs, since an app that still runs starts a daemon in place of one that ended | `docs/testing.md` and `docs/testing.ko.md`, *Waits*, beside the rule that a case removes a folder once every process that writes in it has ended |
| A pull request into a release branch that no work item names runs, in one macOS job, the typecheck and the test files the broad gate would take for its change, and `check` passes it only where they pass | `docs/testing.md` and `docs/testing.ko.md`, *`check` on GitHub*: the opening rule, the table of the jobs and the rule on which pull request asks for a macOS runner |
| The job's limit is 150 minutes, with what bounds it: a change of the suite's harness runs every file in that one job, GitHub ends a hosted job at 360 minutes, and the job is one of the five macOS jobs GitHub runs at once for the repository | `docs/testing.md` and `docs/testing.ko.md`, *`check` on GitHub* |
| The target of one minute for `check` of a change into a release branch holds for a work item's pull request, and one that no work item names takes as long as the files that read it | `docs/testing.md` and `docs/testing.ko.md`, *The budget* |

## Statements of a rewritten fact

### R1 What `check` runs on a pull request into a release branch

*Scope* items 4 and 6 change it.

```
git grep -n -E "asks? for no macOS|request into a release branch the run|any change into a release branch|under .suite. into a release branch|into a release branch runs no suite|whole suite runs in two places|on the runner only in .check. of a pull request|only a pull request into .main. runs the suite|.check.'s .unit. and .app. jobs" ca4edf28f -- .github docs CLAUDE.md README.md scripts apps/desktop agentory/config.json
git grep -n -E "macOS 러너를 쓰지|릴리스 브랜치로 향하는|러너에서 도는 것은 .main.으로|테스트 묶음은 .main.으로 향하는|.check.의 .unit.과 .app." ca4edf28f -- docs
```

| Statement | The build |
|---|---|
| `.github/workflows/check.yml`, the head comment, "The suite runs here only on a pull request into `main`" | rewritten |
| `.github/workflows/check.yml`, the comment of the job `check`, "The one result." | rewritten |
| `.github/workflows/check.yml`, the line `check` prints, "The change into a release branch runs no suite here" | rewritten: it is printed for a pull request a work item names |
| `docs/testing.md` and `docs/testing.ko.md`, *`check` on GitHub*, "`check` runs the documents' leg for every pull request" | rewritten |
| `docs/testing.md` and `docs/testing.ko.md`, *`check` on GitHub*, the table's row of `check` | rewritten, with a row for `reading` |
| `docs/testing.md` and `docs/testing.ko.md`, *`check` on GitHub*, "A pull request into a release branch, and a pull request of documents alone" | rewritten |
| `docs/testing.md` and `docs/testing.ko.md`, *`check` on GitHub*, "A case holds on GitHub's runner as it holds on the owner's Mac" | rewritten where it says that the suite runs on the runner only for `main` |
| `docs/testing.md` and `docs/testing.ko.md`, *`check` on GitHub*, "A case that fails on GitHub's runner and passes on the owner's Mac" | stands: a draft into `main` is still the one way a work item's head runs there |
| `docs/testing.ko.md`, *`check` on GitHub*, the twin of "A job that fails in the hosted run of the release's pull request" | stands: it speaks of the pull request into `main` |
| `docs/testing.md` and `docs/testing.ko.md`, *The budget*, the row of `check` "for any change into a release branch" | rewritten |
| `docs/testing.md`, *The runs of a work item*, "A work item's whole suite runs in two places" | stands: it speaks of a work item |
| `docs/roadmap.md` and `docs/roadmap.ko.md`, *Releases and the tracker*, "The step `install` of `check`'s `unit` and `app` jobs" | rewritten to hold `reading`, whose step has the same 10 minutes |

### R2 How the harness stops the built app

*Scope* items 1 to 3 change it.

```
git grep -n -E "children as they stood|after the app and the daemon were asked|Stops the app and the daemon|the app stopped where it was spawned|once it is asked to, by the harness|Asks the main process and the others" ca4edf28f -- docs apps/desktop
```

| Statement | The build |
|---|---|
| `apps/desktop/test/built-app.ts`, the comment of `APP_END_MS`, "How long the app's main process" | rewritten where the order changes what the time bounds |
| `apps/desktop/test/built-app.ts`, "Asks the main process and the others to end" | rewritten |
| `apps/desktop/test/built-app.ts`, "Ends a start that failed" | rewritten |
| `apps/desktop/test/built-app.ts`, "Stops the app and the daemon its run folder names at this call" | rewritten |
| `apps/desktop/test/built-app.ts`, "Stops the app and the daemon and removes the user data folder" | rewritten |

## Removes

- nothing
  why: phase 1 changes how the tests stop the built app and takes out no check. Phase 2, a pull request of its own, adds one job and takes out no check: the suite's other runs each hold a tree that job does not read, a work item's head and the release merged together.

## What the daemon could do beyond the issue

- **Run the files that read the change on the person's Mac, before Owlery merges a pull request it opened with no work item, such as a release's settle.** It would serve a repository whose GitHub runs no tests. It costs a stage of the release's close, a place for its result in the window, and the machine's turn. Not taken: this repository's workflow holds the case.
- **Refuse to start a daemon once the app quits.** A window whose daemon ends while the app quits gets a new daemon today, which ends by itself after 60 s with no client. It costs one condition where the main process answers the window, and a case. Not taken: it leaves #1318's other path open (`frame/grounding.md` *Alternatives dropped*), and a person loses nothing by it.

Framed 2026-12-27 by framer, before the build.
