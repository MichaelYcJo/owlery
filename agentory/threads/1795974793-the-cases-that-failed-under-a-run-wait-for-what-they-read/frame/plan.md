# Implementation Plan: the cases that failed under a run wait for what they read

## Technical context

The tree as read at `e076c780`.

What this builds on, all under `apps/desktop/`:

- `src/daemon/daemon.ts#close` (`:1011-1056`) awaits the server, the stops of headless runs and gates, `words` and `wordCommits`, `chains`, `readingCommits` and `branchReads`. The members it does not await are `watching` (`:709`, set at `:5271`), `changing` (`:636`), `measuring` (`:620`) and the fetches of `fetches` (`BaseFetches`, `src/daemon/worktrees.ts:509-546`, whose `close` at `:543` only aborts). `this.ending` (`:646`) is the close's signal, which `commitBounds` (`:3718-3720`) hands every commit. `src/daemon/github.ts#runProcess` (`:110`) bounds a `gh` call by `limitMs` and takes no signal.
- `test/remove-folder.ts` holds the retry of 40 tries 50 ms apart, `test/remove-folder.test.ts` its case under a writer of 300 ms, and `test/repositories.ts#traced` (`:24-46`) its one caller. The shared cleanups remove with a plain `rmSync`: `test/chain-run.ts:373`, `:381`, `:468` and `:541`, `test/daemon-run.ts:231`, `test/repositories.ts:113`, and `test/worlds.ts:99` and `:130`. The pty files run their cleanups reversed in an `afterEach` (`test/daemon-run.ts:47-50`, `test/chain.test.ts:82-84`), so a daemon closes before the folders made before it are removed.
- `test/chain-run.ts#ghStandIn` (`:218-264`) notes each call in its folder under a lock, and `GhAnswer.held` holds a call until `release`.
- `test/approval-line.test.ts:122-125` is the stand-in for the pane's session, and `:406-409` the reads of #466.
- `test/gate.test.ts:90-103` is #477's case, and `src/daemon/gate.ts#startGate` (`:99-154`) the gate it pins.
- `test/built-app.ts#click` (`:368-394`) and `#missedPress` (`:397-407`), and `test/work-item-form.test.ts#create` and `#howFar` (`:112-138`).

The failure scenario of the chosen approach, six months on: a change adds a background read of git that the daemon keeps in a member the close does not await. Under load the read outlives a case's daemon, and the removal throws, naming the file that came late, in a run that need not be that change's own. The failure is loud and names its writer, which is why the removal names what came late, and the close's docstring lists what it waits for, so the next change reads the list. A case pins the watch alone, so a writer of another kind is caught by the removal and not by a case of the close.

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| Keep the retry of `removeFolder` and give every shared cleanup the same retry, as #410's added *Done when* allows | A daemon that stops while its watch or a fetch runs keeps writing into a person's repository after the close, as the close's docstring says it does not. The next writer the tree gains is hidden too, and a writer that runs past two seconds fails the case with no name | Rejected: the cause stands in the tree (`frame/design.md` *What each cause is*), and a retry where a cause stands hides it |
| The traced case waits for a message the daemon sends after its read of the branch, before `traced` reads | A read that changes nothing sends no message, so the wait can hang (1795908399, `trail/rounds/round-5.md:95`). It reaches neither the watch's turn nor the two other files of #410 | Rejected |
| A cleanup waits a fixed time before it removes a folder | A writer longer than the wait still fails, and a fast run pays the wait in every case (`docs/testing.md` *Waits*) | Rejected |
| The close ends and waits for every process the daemon's background work started; a case closes its daemon before it reads or removes the daemon's folders; a removal is made once and names what came late | The one of *Technical context*: a new background read in a member the close does not await is caught by the removal, loudly and by name, not by a case of the close | Chosen |
| Replace the members the close awaits with one runner through which every git and `gh` the daemon starts passes, holding each live process for the close | The starts stand in `worktrees.ts`, `github.ts`, `gate.ts`, `records-place.ts` and `worktree-setup.ts`, and the chain command calls many of them with no daemon. A runner kept by the module would make one daemon's close wait for another's processes in a test process that runs many daemons, and one passed to each function changes most of the daemon's calls of git, among them the hunks #53 changes. The premise that keeps the members: each kind of background work the daemon starts is held in a member the close can await. It was checked by listing the members and the `void` calls (`frame/design.md` *What each cause is*, executed), and the calls not read there are read by phase 2 | Kept, with the runner filed as an issue (`frame/design.md` *What the daemon could do beyond the issue*) |
| #466: a longer deadline, or a pause before the parse | A pause measures time where a state can be read, and a slower runner still misses it | Rejected |
| #466: the stand-in writes the owed file to a temporary name and moves it into place, so the file only ever stands whole | The case reads the file once the stage arrives, which can come before the move, and reads "nothing", so the case still needs a wait for the file | Rejected; the wait for the line answers both |
| #466: the deadline loop waits for the owed file's first line with its line end | A stand-in that never writes the line fails the loop's expectation after 20 s, with the file's text in the message, as the stage's expectation does | Chosen |
| #477: a longer `killAfterMs` | The shell exited with 0 on its own, and a longer wait gives it longer to do so | Rejected |
| #477: `while :; do wait; done` in place of `wait` | The shell still rests on the builtin, and where `wait` returns at once with no child left, the loop spins until the kill | Rejected |
| #477: `exec sleep 30` as the group's leader | `exec` puts no builtin between the signal and the kill; a `sleep` that ignores SIGTERM ends only by the kill or after 30 s, past the case's bound of 1.5 s | Chosen |
| #440: a longer `CREATION_MS` | The next case found no work item at all, so the creation never came, and a longer wait waits for nothing | Rejected |
| #440: `create` presses Create again where the view does not come | A press the page lost would pass on its second try, where a person's press can be lost the same way | Rejected |
| #440: replace `BuiltApp#click`'s two CDP events with the element's `click()` in the page | The page's `click()` raises no pointer events and moves no focus, so a case would pass where a person's press misses. The premise that keeps the real press is the harness's own: a case presses as a person presses (`test/built-app.ts:361-367`) | Kept, with the press's record widened (*Scope* item 5) |
| #440: measure first, naming in the miss whether the press clicked, whether the page sent, and what the status line said, then fix what a miss shows | A cause that only the runner shows waits for the next runner miss | Chosen |

## Phases

Every command runs in `apps/desktop` unless it says otherwise. A list of files reaches the runner as `node scripts/test-in-electron.mjs $(cat <list>)`, the list written under the crafter's scratch directory. A run under load is one file's case alone, `-t '<the case's name>'`, run repeatedly beside synthetic load, such as one busy process for each core, with `sysctl -n vm.loadavg` read before and after, and recorded in the phase record with the command, the count and each failure's message.

| Phase | Delivers | Verified by | Status |
|---|---|---|---|
| 1 | *Scope* item 1 | `node scripts/test-in-electron.mjs test/remove-folder.test.ts`, its case seen red against the retry. The unit-layer files that import a changed helper, listed by `git grep -l -F -e 'from "./repositories"' -e 'from "./chain-run"' -e 'from "./daemon-run"' -e 'from "./worlds"' -- test` (50 files at `e076c780`, executed) and filtered to those whose first line is not `// layer: app`, under `node scripts/test-in-electron.mjs $(cat <list>)`. The built-app files among that list read the changed helpers, so `OWLERY_BACKGROUND=1 pnpm run test:app` once at the phase's end. From the repository's top level, `git grep -n -e REMOVAL_TRIES -e REMOVAL_PAUSE_MS -- . ':(exclude)agentory/threads/1795974793-the-cases-that-failed-under-a-run-wait-for-what-they-read/'` prints nothing; at `e076c780` it printed `apps/desktop/test/remove-folder.ts:16`, `:17`, `:26` and `:27` alone, each a line *Scope* item 1 removes, so the search can fail (executed). Runs under load of the three cases of #410 against the close as it stands, with what each error named | `0b9c7e7c` |
| 2 | *Scope* item 2, and the rule of `docs/architecture.md` that `frame/design.md` *Rule changes* adds | The new case of `daemon.test.ts`, seen red against the old close. The unit-layer files that start a daemon, listed by `git grep -l -F -e 'new Daemon(' -e 'from "./daemon-run"' -e 'from "./chain-run"' -e 'from "./chain-command-run"' -- test` (28 files at `e076c780`, executed) and filtered to those whose first line is not `// layer: app`, under `node scripts/test-in-electron.mjs $(cat <list>)`. `src/daemon/` is built into the app, so `OWLERY_BACKGROUND=1 pnpm run test:app` once at the phase's end. The runs under load of phase 1 made again against the new close, with the counts beside phase 1's | |
| 3 | *Scope* item 3 | `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/approval-line.test.ts`, seen red with the wait removed and the stand-in's write delayed, and green with the wait | |
| 4 | *Scope* item 4 | The probe of the old command under load, as `test_tmp_*` under the crafter's scratch, with its result in the record. `node scripts/test-in-electron.mjs test/gate.test.ts`, the case seen red with the kill removed from `src/daemon/gate.ts#startGate`'s `stop` | |
| 5 | *Scope* item 5 | `test/built-app.ts` is read by every built-app file, so `OWLERY_BACKGROUND=1 pnpm run test:app` once at the phase's end, and by the unit-layer files `test/built-app.test.ts`, `test/chain-gate.test.ts`, `test/daemon-client.test.ts` and `test/gate.test.ts` (`git grep -l 'from "./built-app"' -- test`, executed), under `node scripts/test-in-electron.mjs` with those four. The miss's text read once from a forced miss, not committed. Runs of `test/work-item-form.test.ts` under load, three built-app files at once, with each miss's message in the record | |

## Overlap with the release

Read on 2026-11-30 after `git fetch`: #53's branch `origin/feat/53-the-questions-of-a-work-item-have-a-screen` at `68834ac7`, cut from `137a110f` and with round 4 closed; #54's at `19e72698` and #55's at `529ead61`. Each branch was compared with the release branch from its merge base, `git diff --name-only origin/release/v0.3.0...<branch>` (executed).

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #53 | `apps/desktop/src/daemon/daemon.ts`: #53 changes the `createWorkItem` handler, which this work's close waits for through `this.changing`, and the hunks near `branchUp` and `readBranchNow`; this work changes `close`, which neither hunk reaches | #53 | #53 is in its last rounds and this work is unbuilt, so the rebase on it falls inside this work's own rounds. The creation this work's close waits for is #53's after its merge |
| #53 | `apps/desktop/test/work-item-form.test.ts`, the case of #440: #53 rewrites how the issue is picked and what the creation commits, and adds a case of two picks; this work changes `create`'s miss and runs the file under load | #53 | Phase 5 measures the form as #53 leaves it, so a miss it reads is of the form that ships |
| #53 | `apps/desktop/src/renderer/renderer.ts#createWorkItem`: #53 changes the button's text; this work reads the function, and changes it only where phase 5 shows the cause there | #53 | The same as the row above |
| #53 | `apps/desktop/test/chain.test.ts`, `daemon-work-items.test.ts` and `test/repositories.ts`: #53 adds cases and changes `StoredPlace` and `writeStore`; this work changes `traced`'s case, `traced`, `temporaryRepository`'s removal and the removal every shared cleanup makes | #53 | #53's new cases go through the removal this work makes once. A case of #53 that leaves a writer then fails here by name, inside this work's rounds and not inside #53's |
| #54, #55 | none: neither branch changes a file this work changes, as read | no order | No file and no rule of this work is read by either change as it stands |

## Operational impact

None. No migration, environment variable, dependency or break of compatibility, and this pull request carries no version move.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| | | | |
