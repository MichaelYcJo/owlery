# Phase 1: 1798318088-the-background-work-stays-while-a-check-runs

## What this phase found

**What phases 2 to 4 stand on.** The names are taken from the `left to the build` row "How each subject says its wait to the stay".

- `apps/desktop/src/daemon/stay.ts` holds the type `Wait`, `STAY_LIMIT_MS`, `IdleCause` and `stayOwes`, which decides from values. A new wait is a member of `Wait.is`.
- `ClientsSubject.waits` in `apps/desktop/src/daemon/daemon-clients.ts` joins what each subject says. The watch says its own through `pullRequest.waits.waits()` (`apps/desktop/src/daemon/watch-waits.ts#WatchWaits`), and the hold through `prerequisites.waits()`.
- `apps/desktop/src/daemon/watch-waits.ts` is a file of its own because `daemon-pull-request.ts` stands close to the 1000 lines of `scripts/file-sizes.mjs`, and #2016's work adds to it. The wait `merge` belongs there.
- `ClientsSubject.idled` makes the last read at the limit. A subject whose wait is not reached by a read of the pull requests and then of the builds adds its read there.
- `ClientsSubject.waitsChanged` begins the idle wait anew once the last wait has ended. The send of the lists asks it. A subject whose wait ends with no send of the lists calls it itself, or the end is found when the idle wait that runs has passed.
- `apps/desktop/src/main/daemon-client.ts#runsNothing` is not changed. Phase 3 rewrites its comment.

**Choices taken from `left to the build` rows of `frame/plan.md` *Alternatives considered*.**

- The bound's cause in the stop line is `wait limit`.
- No option shortens the bound. A case moves the daemon's clock past it through the option `now`, so the product's own six hours are what each case reads.
- The bound is counted on the clock of `now`, which is the system's and goes on while the Mac sleeps. It counts from the last `checkIdle`, which each subject calls as work begins or ends, and it is judged each time an idle wait has passed.
- The lines of the waits stand in `watch-waits.ts`, and `daemon-pull-request.ts` calls it.

**Departures from the frame, each judged against `frame/design.md` H2.**

- The last read reads every followed pull request and then every build that waits, where H2 asks for the pull requests of a `checks` wait. A build can wait for a pull request whose checks have ended, and only a read of that one finds the merge.
- The daemon reads whether it is at work again when the idle wait has passed. Before this phase it did so only after a program had shown notices, so the exit cut a chain that began by itself within the idle wait, as the hold starts one. S8 needs that read.

**What the frame says and HEAD holds.** The work merged since the frame's base, up to the pull request #2143, contradicts no statement of the frame, so no fold was written. The searches of R1 print no statement its table does not name.

**Limits.**

- A stage of the chain that sent a head and then failed marks no head as sent, so the daemon stays only where the last read found a check running.
- A wait only a person can end, such as builds whose plans name each other, keeps the daemon to the bound as every `build` wait does.
- A pull request with no check running is read each five minutes, so a build starts up to that long after the merge it waits for.

**The mutants, each seen red.** `<scratch>` is this phase's scratch folder.

```
agentic mutate src/daemon/stay.ts --replace 'now - since < STAY_LIMIT_MS' 'now - since <= STAY_LIMIT_MS' --replace 'if (waits.length === 0) return { ends: "idle" };' '' --replace 'return readAgain ?' 'return !readAgain ?' --tests "node scripts/test-in-electron.mjs test/stay.test.ts --bail 1" --out <scratch>/m-stay
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (4.9s)
```

```
agentic mutate src/daemon/watch-waits.ts --replace 'if (failure === null) this' 'this' --replace 'item.pullRequest?.checks === "pending" || ' '' --replace ' || this.sentUnread.has(item.id)' '' --tests "node scripts/test-in-electron.mjs test/stay.test.ts --bail 1" --out <scratch>/m-watch
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (5.1s)
```

The seven of `daemon-clients.ts` under the pull request's cases take out the new idle wait after the last wait, the last read of the pull requests, the count from the last work, the check after the last read that a client or the close took over, the second look at the waits after the notices, the waits of the watch, and the cause of the exit:

```
agentic mutate src/daemon/daemon-clients.ts --timeout 1500 --replace 'if (this.waited && !waits) this.arrangeExit();' '' --replace '      await this.readPullRequestsNow();
      await' '      await' --replace '    this.workedAt = this.now();' '    this.workedAt ||= this.now();' --replace 'return this.idleTimer === timer && !this.closed ? this.idled(timer, true) : undefined;' 'return this.idled(timer, true);' --replace 'if (owed.ends === "idle" && this.waits().length > 0) return this.arrangeExit();' '' --replace 'return [...this.pullRequest.waits.waits(), ' 'return [' --replace 'this.options.onIdle?.(owed.ends)' 'this.options.onIdle?.("idle")' --tests "node scripts/test-in-electron.mjs test/daemon-stay.test.ts --bail 1" --out <scratch>/m-clients
agentic mutate: 7 mutants, 7 red, 0 SURVIVED, 0 with no verdict (107.8s)
```

The three under the build's case take out the read whether the daemon is at work, the last read of the builds and the waits of the hold:

```
agentic mutate src/daemon/daemon-clients.ts --timeout 1500 --replace '    if (this.busy()) return this.checkIdle();
    const owed' '    const owed' --replace '      await this.prerequisites.readAll().catch(() => undefined);
' '' --replace ', ...this.prerequisites.waits()]' ']' --tests "node scripts/test-in-electron.mjs test/daemon-prerequisites.test.ts -t 2049 --bail 1" --out <scratch>/m-builds2
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (365.5s)
```

```
agentic mutate src/daemon/daemon-pull-request.ts --timeout 1500 --replace '      this.waits.sent(item.id);' '' --replace '    this.waits.read(item.id, read);' '' --tests "node scripts/test-in-electron.mjs test/daemon-stay.test.ts --bail 1" --out <scratch>/m-pr
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (69.0s)
```

```
agentic mutate src/daemon/daemon-open-pull-request.ts --timeout 1500 --replace 'this.pullRequest.waits.sent(item.id);' '' --tests "node scripts/test-in-electron.mjs test/daemon-stay.test.ts --bail 1" --out <scratch>/m-press
red: the cases failed against the mutation (exit 1) (52.1s)
```

```
agentic mutate src/daemon/daemon-prerequisites.ts --timeout 1500 --replace '.then(() => this.turns.get(id))' '' --replace 'return this.resting().map(({ item }) => ({ is: "build", workItemId: item.id }));' 'return [];' --tests "node scripts/test-in-electron.mjs test/prerequisites-turn.test.ts -t 2049 --bail 1" --out <scratch>/m-prereq
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (60.6s)
```

**The real path.** The built `daemon.js` was started through the app's own `ensureDaemon`, with no client, the product's own idle wait of a minute and times between reads, over real clones and the suite's stand-in for `gh`. All four daemons still ran 150 seconds after their start. What each did then is its log's last line, or the line about the store:

```
S1, once the check failed: owlery daemon 44525 stopped at 2026-12-28T04:06:57.298Z: idle, panes alive 0, agents working 0
S8, once the first merged: owlery daemon 46754 stopped at 2026-12-28T04:09:04.201Z: idle, panes alive 0, agents working 0
S8, the second's stages in the store: ["frame","build"]
S10, once its clock was six hours on: owlery daemon 44686 stopped at 2026-12-28T04:05:57.131Z: wait limit, panes alive 0, agents working 0
S15, sent SIGTERM: owlery daemon 44876 stopped at 2026-12-28T04:05:31.648Z: signal SIGTERM, panes alive 0, agents working 0
```

S1's program for notifications was handed "Check failed: build" once, and those of S10 and S15 nothing. S10's six hours were given by a script that Node loaded before the daemon and that moved `Date.now`, so no run waited six hours. S8's build started and stopped at once, since that run had no `claude` to start.

**The files run.** `node apps/desktop/scripts/tests-reading.mjs` prints 341 files for the phase's paths, since most cases import the daemon. Run were the files of the layers below `app` that a `git grep -l` over `apps/desktop/test` finds for the units, options and messages the phase changed, with `citations.test.ts` and `file-sizes.test.ts`:

```
git grep -l -E 'checkIdle|onIdle|idleExitMs|scheduleWatch|PrerequisitesSubject|PullRequestSubject|ClientsSubject|OpenPullRequestSubject|stop-record|readLists|openPullRequest|StopCause|daemon-parts|DaemonParts' -- 'apps/desktop/test/*.test.ts'
      Tests  1 failed | 1074 passed (1075)
```

The one that failed is `apps/desktop/test/chain-start.test.ts` "goes on with no client connected", which waits for the exit after its chain's last stage sent a head. The daemon now stays until a read of that pull request (S2), and the case left the reads 30 seconds apart, as long as its wait. It gives the daemon a shorter time between two reads since, and the file passes:

```
node scripts/test-in-electron.mjs test/chain-start.test.ts test/citations.test.ts test/file-sizes.test.ts
      Tests  46 passed (46)
```

Each daemon case the phase added or changed, and the file of the notices whose helpers moved, passed once more under `OWLERY_TEST_SLOW=1`. A first form of the build's case ran both of its ways in one case and passed Vitest's 60 seconds there, so it is two cases now.

The five files of the layer `app` that the search names, and the rest of the 341, are left to the broad run.

Cases that drive another program:

- `apps/desktop/test/daemon-stay.test.ts` "stays while a check that began as the program showed the last notice runs": the checks answered anew while the program still shows the notice stand on the program having begun, shown reached by the wait for its first run; its release stands on the daemon having stored the read of the check that runs again, shown reached by the wait for `pending` in the store
- `apps/desktop/test/daemon-stay.test.ts` "leaves the last read to a client that says hello meanwhile": the second client's hello and the daemon's close stand on the stand-in for `gh` holding the last read, shown reached by the wait for `gh.waits(call)`
- none in `apps/desktop/test/stay.test.ts`, `apps/desktop/test/stop-record.test.ts`: values alone; `apps/desktop/test/daemon-prerequisites.test.ts`, `apps/desktop/test/prerequisites-turn.test.ts`, `apps/desktop/test/chain-start.test.ts`: the daemon's subjects in the case's own process, over git and stand-ins that answer at once; `apps/desktop/test/open-pull-request-world.ts`: a world's store and an answer's text; `apps/desktop/test/daemon-notices-run.test.ts`: no case changed, two helpers moved into `open-pull-request-world.ts`
