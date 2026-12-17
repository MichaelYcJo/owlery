# Phase 1: 1797542339-screenshots-print-the-run-temporary-folder

## What this phase found

**The frame holds, with one open item of its own answered.** `frame/design.md` G2 left open whether a view draws the app's user data folder. It does: the view `accounts-added` draws `<user data folder>/run/accounts/3`, which the check of `## Scope` item 3 found in the first run of the phase. The app's folder now stands at `/tmp/owlery-screenshots/app`, through a new option `userDataAt` of `BuiltApp.start` in `apps/desktop/test/built-app.ts`. The launcher's own folder `owlery-suite-git-<six characters>` stands outside the run and no view drew it in 174 shots of the check. It stays where it is. Grounds: the check's own failure and `frame/design.md` *Scope* item 2, which asks that each further folder the check finds drawn stand under the scene's folder.

**Choices taken from `left to the build` rows of `frame/plan.md` *Alternatives considered*.**

- *Where the run takes the hold and waits.* The hold is taken in the test file's own `beforeAll` of `apps/desktop/test/screenshots-app.ts#startApp`, registered before the hook that makes the scene, with limit `0`, which Vitest reads as no limit. The wait therefore never counts against the 240 s of the scene's hook (G5). The launcher still takes its slot before that hook, so a waiting run holds one slot, which the plan's first row names as its cost. The reader is the proofer of the round that reads the phase.
- *The names under `/tmp/owlery-screenshots`.* `scene` holds the repository and the worktrees (`apps/desktop/test/repositories.ts#temporaryRepository` takes the folder as its new second argument), `ready` holds the ready worktree of the Machine dialog, `team-flows` holds the shared workflows' source repository, and `app` holds the app's user data folder. Each run makes them anew under its own hold, so two runs draw the same names. The reader is the proofer.
- *Each further folder the check finds drawn.* One: the app's user data folder, as the first paragraph of this record states. The reader is the proofer.

**Gap of the frame filled.** `frame/design.md` H2 names one file for the `screenshots` entry of `Check inputs`, `apps/desktop/test/screenshots-folder.ts`. `apps/desktop/test/screenshots-drawn-paths.ts` is not in the entry: a change of it changes whether a run fails, not what a shot draws. `apps/desktop/test/built-app.ts` is not in it either, and a change of its `userDataAt` moves a path a shot draws; `agentory/config.json` `Check inputs` names no `built-app.ts` today, and the build left that as it stood. The reader is the orchestrator, who reads the entry at the next merge of the base.

**Departure from the plan's *Verified by*.** The plan names `test/screenshot-command.test.ts` among the files `tests-reading.mjs` prints. It printed no such file for the phase's paths, so the build added it by name. The listing for the phase's paths printed 300 files, `node apps/desktop/scripts/tests-reading.mjs apps/desktop/test/repositories.ts apps/desktop/test/built-app.ts apps/desktop/test/screenshots-adoptions.ts apps/desktop/test/screenshots-app.ts apps/desktop/test/screenshots.test.ts apps/desktop/test/screenshots-folder.ts apps/desktop/test/screenshots-folder.test.ts apps/desktop/test/screenshots-drawn-paths.ts apps/desktop/test/screenshots-drawn-paths.test.ts apps/desktop/test/temporary-repository-at.test.ts docs/design.md docs/design.ko.md agentory/config.json`, which stands that wide because `apps/desktop/test/repositories.ts` is read by most files of the suite.

**One case added that the frame does not name.** `apps/desktop/test/temporary-repository-at.test.ts` (layer `process`) holds the new second argument of `temporaryRepository`, which a change to a helper that most files read owes a case.

**The `Fast checks` key.** `agentory/config.json` holds no `Fast checks` key, so no command ran for it.

**Suite commands.** The files of the listing and the case of the screenshot command, 301 files, as `OWLERY_TEST_FAILURES=<scratch>/failures.json node scripts/test-in-electron.mjs $(cat <scratch>/files.txt)` in `apps/desktop`:

```
Test Files  292 passed | 9 skipped (301)
     Tests  3128 passed | 18 skipped (3146)
```

The nine skipped files include `test/screenshots.test.ts`, which runs only under `OWLERY_SCREENSHOTS=1`. `pnpm run typecheck` in `apps/desktop` exited 0 after the last commit that changes code. The census asked by `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.2`: `gated` for the case of the port that cannot be bound, which skips itself where the process runs as an administrator, since that process may bind a port under 1024; `paired` for the first case of `screenshots-folder.test.ts` against a case of `view-update.test.ts`, answered by changing the case to pin the hold's port under `TURN_PORT`; `unreached` for the type `HoldOptions`, which is no export since; `unreached` for the file `screenshots-drawn-paths.test.ts`, which holds pure cases of the judgment and reaches no file outside the test folder on purpose.

**Runs on the real path.** `OWLERY_SCREENSHOT_DIR=<scratch>/run1 pnpm --filter @owlery/desktop run screenshots` twice, one after the other, each at the tree of commit `6e736448e`, whose code the later commits leave as it was but for the type export. Both ended `exit 0` with `174 screenshots in <scratch>/run1` and `<scratch>/run2`; the check of the first drawn text passed before each of the 174 shots. `test -e /tmp/owlery-screenshots` exited 1 after each run. `git ls-files` of the work item's `screenshots/` printed nothing. The shots `machine`, `view` and `adoptions` of the two runs, opened in night watch's dark appearance, draw the same paths in both: `/private/tmp/owlery-screenshots/ready/worktrees/project/.owlery-ready-a1b2c3`, `/private/tmp/owlery-screenshots/scene/worktrees/project/fix-the-login-redirect` and `file:///private/tmp/owlery-screenshots/team-flows`. They differ in the commit hashes of the scene, which `frame/design.md` *Scope* out item 2 leaves. 155 of the 174 files of the two runs differ by bytes, and 19 are identical. The case of `test/screenshots.test.ts` under `OWLERY_TEST_SLOW=1`, with `OWLERY_SCREENSHOTS=1`, ended at its limit of 300 s in the build's run at HEAD and in a run of the tree of `origin/release/v0.10.2`'s test folder (run through `GIT_INDEX_FILE=<scratch>/index git restore --source=origin/release/v0.10.2 --staged --worktree -- apps/desktop/test` and put back from HEAD, the worktree clean after), so it is no failure this change made; `gaps.md` holds the row. `test/temporary-repository-at.test.ts` passed in the same slowed run at HEAD.

**Seen red.** The check before each shot was red in the first run of the phase, which met the app's folder:

```
Error: the view accounts-added draws "/private/var/folders/<two letters>/<name>/T/owlery-app-<six characters>/run/accounts/3", a folder of the machine that took the shot, and a shot names no machine: the scene's folders stand under /private/tmp/owlery-screenshots.
```

**Mutation claims.** The cases `the hold of the screenshot run's folder` of `apps/desktop/test/screenshots-folder.test.ts` against seven breaks of `apps/desktop/test/screenshots-folder.ts` (the sentence said once, the wait on the holder's connection, the refusal of a foreign holder, the removal at the hold, the removal at the release, the refusal of another bind error, the release of the port after a failed make): five were red and two survived. The survivor that waits by a poll in place of the holder's connection is equivalent in what it does, since the run still waits until the port binds. The survivor of the other bind error was answered by the case `fails where the port cannot be bound for another reason than being held`, which was red with the guard removed (`Test timed out in 60000ms`).

```
agentic mutate apps/desktop/test/screenshots-folder.ts --cwd apps/desktop --timeout 900 --replace ... --tests "node scripts/test-in-electron.mjs test/screenshots-folder.test.ts --bail=1" --out <scratch>/mut-folder
agentic mutate: 7 mutants, 5 red, 2 SURVIVED, 0 with no verdict (96.1s)
```

The cases of `apps/desktop/test/screenshots-drawn-paths.test.ts` against nine breaks of `apps/desktop/test/screenshots-drawn-paths.ts`: eight red and one survived. The survivor drops the home folder as `homedir()` gives it and keeps its real path, which are one string on the machine that ran it, so no case can tell them apart here.

```
agentic mutate apps/desktop/test/screenshots-drawn-paths.ts --cwd apps/desktop --timeout 120 --replace ... --tests "node scripts/test-in-electron.mjs test/screenshots-drawn-paths.test.ts --bail=1" --out <scratch>/mut-drawn
agentic mutate: 9 mutants, 8 red, 1 SURVIVED, 0 with no verdict (16.7s)
```

The seams the change touches, broken with `agentic mutate`: the call of `temporaryRepository` with a folder (`apps/desktop/test/repositories.ts`), by the case `makes the repository and the worktrees' folder under the folder it is given` of `apps/desktop/test/temporary-repository-at.test.ts`, and the folder's making in the same function.

```
agentic mutate apps/desktop/test/repositories.ts --cwd apps/desktop --timeout 900 --replace ... --tests "node scripts/test-in-electron.mjs test/temporary-repository-at.test.ts --bail=1" --out <scratch>/mut-repo
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (743.3s)
```

The seams of the hold's call in `apps/desktop/test/screenshots-app.ts`, of the `userDataAt` option of `apps/desktop/test/built-app.ts` and of the call of the check in `apps/desktop/test/screenshots.test.ts` were not broken with `agentic mutate`. Only the real run reaches them, which takes minutes while the machine's slots are shared with other runs, so the first run's red line above is their one claim.
