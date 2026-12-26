# Phase 2: 1798182935-what-happens-with-no-window-is-notified

## What this phase found

**What the daemon holds for the comparison, measured.** The daemon keeps one copy of what the comparison reads of its last lists, `apps/desktop/src/shared/notices.ts#keptLists`. For 100 open work items, 100 archived ones, 100 panes and one repository, that copy is 176,226 bytes as JSON, where the lists themselves are 1,140,026 bytes. An open work item is 829 bytes of the 8,561 it has in the lists, with 30 commits, 60 changed files and a pull request of 12 checks. The copy takes 123 KB of the heap where its texts are the lists' own, as in the daemon, and 205 KB where it holds each text itself. Making it takes 0.15 ms. The lists were made by a script from the fixtures of the suite, and the script ran once, on Node, on the build's machine.

**What phase 3 needs.**

- `apps/desktop/src/daemon/notifier.ts` holds the daemon's side of H3 to H5: `Notifier`, `takeNotifierText` and `notifierOf` for the variable, `HandedNotice` for what the program is handed, `folderMark` and `noticeId` for the identifier, and `runNotifier`. The frame names `daemon-notices.ts` alone. The program's run stands in a module of its own because the app's main process imports the variable's reading and phase 3 the identifier's, and neither takes the daemon's subject.
- `apps/desktop/src/main/main.ts` takes the variable out of its environment into the constant `notifier` and hands it to `ensureDaemon`, whose last argument is the text of the variable for a daemon it starts. The app's own program is one more value of that constant. Without a value the daemon is started without the variable, whatever the app's environment holds.
- The daemon starts nothing where no file stands at `needs`. A folder there is no file.
- A notice that `ready` carries is raised by `apps/desktop/src/renderer/renderer.ts#raise`, whose click calls `onNoticeClick` with the target.
- `apps/desktop/test/notice-stand-in.ts` makes the program that stands in for the app's in a case.

**Choices taken from the rows `left to the build` of `frame/plan.md` *Alternatives considered*.**

- The words. The notification that counts is titled "Owlery" and says, for example, "6 things happened in 3 work items". It names no work item where none is told of. The log's line is `notifications not shown, <why>`, for example `notifications not shown, 2 of 2: no answer within 15 s`.
- The comments. The one of `WorkItem.muted` in `apps/desktop/src/shared/protocol-work-item.ts` said that the window alone raises notifications, and now names the daemon too. A search of `apps/desktop/src` for "notification" found no other that this phase makes false. The statement of `apps/desktop/src/main/forward.ts` about a click is phase 3's.

**Gaps of the frame filled.**

- N7 says that what a daemon's first lists hold is told by none, and not when a daemon has its first lists. A daemon reads git and the pull requests only once a client said hello, so its first lists hold what the last daemon stored. The daemon therefore tells nothing until the first whole read of git and of the pull requests after its start ended. Judged against N7 and against the burst of old notices that a start after days would raise.
- A daemon that lives on for days without a window reads git at the next window's hello. What that read finds goes with that window's `ready`, by the rule of N8, or is raised by the window where the read outlasts the wait for `ready`.
- Every list the daemon builds for a `ready`, an `inbox` or a `readLists` passes the comparison before it is sent (`daemon-clients.ts#ClientsSubject.takenLists`), so no window is sent a change that the daemon tells too. While a window is connected the comparison runs and its result is dropped. That keeps the ends of ways back told, which N5 needs.
- `keptLists` empties the fields that no kind reads, and keeps any other. A new kind that reads a new field of the lists before finds it. The kind that #1641 adds reads a field of the work item's pull request, which is kept.
- N10. The daemon that ends by itself waits for the program, 15 s at most, and stays where a client connected or a chain began meanwhile. A daemon that a person or the system ends kills a program that still runs.

**Limits the design leaves.**

- An update of the app that ends the daemon of the earlier build ends it by a signal, so notices gathered in the 5 to 60 s before it are dropped, as N10 says.
- Notices are handed to a window with its `ready`, and the daemon does not learn whether the window raised them. A window that ends in that moment takes them with it.
- The probe of an app of an earlier build sends no `window: false`, so it counts as a window for as long as it is connected, and takes what is gathered.
- What happened before the first whole read ended is told by none, a check that failed in those seconds among it.

**The breaks.** Each was seen red. `<scratch>` is the builder's scratch directory.

What the subject gathers and when it goes, `apps/desktop/src/daemon/daemon-notices.ts`. The first batch left three breaks unseen, and the cases that hold them came after it:

```
agentic mutate apps/desktop/src/daemon/daemon-notices.ts --replace 'this.last = keptLists(lists);' 'this.last ??= keptLists(lists);' --replace 'last === null ? []' 'last === undefined ? []' --replace '|| !this.begun ||' '||' --replace '|| this.closed || this' '|| this' --replace '|| this.uses.windowStands()) return' ') return' --replace 'this.timer ??= setTimeout(' 'this.timer = setTimeout(' --replace 'this.nextAt - performance.now()' '0' --replace 'gathered.length <= EACH' 'gathered.length < EACH' --replace 'if (!ids.has(id)) this' 'this' --replace 'this.gathered.splice(0)' 'this.gathered' --replace 'clearTimeout(this.timer);' '' --replace 'for (const run of this.runs) run.end();' '' --replace 'why !== null && !this.closed' 'why !== null' --replace 'notifier === undefined) return' 'false) return' --replace 'this.runs.size === 0 ? undefined :' '' --replace 'endsTold: this.endsTold' 'endsTold: new Map()' --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs --bail 1 test/daemon-notices.test.ts" --out <scratch>/mut-notices
agentic mutate: 16 mutants, 13 red, 3 SURVIVED, 0 with no verdict (50.5s)
```

```
agentic mutate apps/desktop/src/daemon/daemon-notices.ts --replace 'this.timer ??= setTimeout(' 'this.timer = setTimeout(' --replace 'clearTimeout(this.timer);' '' --replace 'why !== null && !this.closed' 'why !== null' --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs --bail 1 test/daemon-notices.test.ts" --out <scratch>/mut-notices2
agentic mutate: 3 mutants, 2 red, 1 SURVIVED, 0 with no verdict (17.2s)
```

```
agentic mutate apps/desktop/src/daemon/daemon-notices.ts --replace 'this.timer ??= setTimeout(' 'this.timer = setTimeout(' --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs --bail 1 test/daemon-notices.test.ts" --out <scratch>/mut-notices3
red: the cases failed against the mutation (exit 1) (7.5s)
```

What is kept of the lists, `apps/desktop/src/shared/notices.ts#keptLists`:

```
agentic mutate apps/desktop/src/shared/notices.ts --replace 'commits: null,' '' --replace 'pullRequest: workItem.pullRequest && { ...workItem.pullRequest, list: [] }' 'pullRequest: null' --replace 'asks: "", grounds: "", options: [], default: null })' '})' --replace 'stateText: null, stateQuestions: null }' '}' --replace '{ drafts: _drafts, failedTags' '{ failedTags' --replace 'archived: archived.map(kept)' 'archived: []' --replace 'chain: workItem.chain &&' 'chain: null as null && workItem.chain &&' --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs --bail 1 test/notices.test.ts" --out <scratch>/mut-kept
agentic mutate: 7 mutants, 5 red, 2 SURVIVED, 0 with no verdict (26.1s)
```

```
agentic mutate apps/desktop/src/shared/notices.ts --replace '{ drafts: _drafts, failedTags' '{ failedTags' --replace 'archived: archived.map(kept)' 'archived: []' --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs --bail 1 test/notices.test.ts" --out <scratch>/mut-kept2
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (7.9s)
```

The program's run and the variable, `apps/desktop/src/daemon/notifier.ts`. The second replaces the ninth break of the first, which threw where it should have waited:

```
agentic mutate apps/desktop/src/daemon/notifier.ts --replace 'delete env.OWLERY_NOTIFIER;' '' --replace '|| !isAbsolute(needs)' '' --replace 'if (!isFile(needs))' 'if (false)' --replace '?.isFile() ?? false' '!== undefined' --replace 'const { ELECTRON_RUN_AS_NODE: _asNode, ...env } = process.env;' 'const env = process.env;' --replace 'process.kill(-child.pid, "SIGKILL")' 'process.kill(child.pid, "SIGKILL")' --replace 'clearTimeout(limit);
        kill();' 'clearTimeout(limit);' --replace '(shown|kept|failed)' '(shown|failed)' --replace 'limitMs);
      // The code' '2 * LONGER);
      // The code' --timeout 1800 --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs --bail 1 test/notice-program.test.ts" --out <scratch>/mut-program
agentic mutate: 9 mutants, 9 red, 0 SURVIVED, 0 with no verdict (995.5s)
```

```
agentic mutate apps/desktop/src/daemon/notifier.ts --replace '), limitMs);' '), 100 * limitMs);' --timeout 3600 --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs --bail 1 test/notice-program.test.ts" --out <scratch>/mut-limit
red: the cases failed against the mutation (exit 1) (83.2s)
```

The seams of the clients' connection, `apps/desktop/src/daemon/daemon-clients.ts`. The ninth break of the first batch went unseen, and the second batch breaks its parts one by one against the cases that came after:

```
agentic mutate apps/desktop/src/daemon/daemon-clients.ts --replace 'message.window !== false);' 'true);' --replace 'this.windows.delete(socket);' '' --replace 'if (isWindow) this.windows.add(socket);' '' --replace 'void Promise.all([commits, pullRequests]).then(begins, begins);' 'begins();' --replace 'this.notices.take(lists);' '' --replace '{ type: "ready", ...lists, ...untold,' '{ type: "ready", ...lists,' --replace 'if (shown === undefined) this' 'this' --replace 'const shown = this.notices.handOnNow();' 'const shown = undefined as Promise<void> | undefined;' --replace '&& !this.closed && !this.busy() ?' '?' --timeout 3600 --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs --bail 1 test/daemon-notices-run.test.ts" --out <scratch>/mut-clients
agentic mutate: 9 mutants, 8 red, 1 SURVIVED, 0 with no verdict (218.1s)
```

```
agentic mutate apps/desktop/src/daemon/daemon-clients.ts --replace '&& !this.closed && !this.busy() ?' '&& !this.busy() ?' --replace '&& !this.closed && !this.busy() ?' '&& !this.closed ?' --replace 'this.idleTimer === timer && ' '' --timeout 3600 --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs --bail 1 test/daemon-notices-run.test.ts" --out <scratch>/mut-exit3
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (108.4s)
```

The other seams: the daemon's close, the hello of the app's question whether a daemon answers, the environment of the daemon the app starts, what the window does with its `ready`, and the two ends of the variable in the built app:

```
agentic mutate apps/desktop/src/daemon/daemon.ts --replace 'this.parts.notices.close();' '' --timeout 3600 --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs --bail 1 test/daemon-notices-run.test.ts" --out <scratch>/mut-close3
red: the cases failed against the mutation (exit 1) (86.6s)
```

```
agentic mutate apps/desktop/src/daemon/discovery.ts --replace 'token: discovery.token, window: false' 'token: discovery.token' --timeout 3600 --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs --bail 1 test/daemon-notices-run.test.ts" --out <scratch>/mut-disc
red: the cases failed against the mutation (exit 1) (28.7s)
```

```
agentic mutate apps/desktop/src/main/daemon-client.ts --replace 'OWLERY_NOTIFIER: notifier }' '}' --replace 'let own = startOne(runDir, daemonScript, logFile, notifier);' 'let own = startOne(runDir, daemonScript, logFile, undefined);' --timeout 3600 --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs --bail 1 test/daemon-client.test.ts" --out <scratch>/mut-start
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (28.3s)
```

```
agentic mutate apps/desktop/src/renderer/renderer.ts --replace 'raise(message.notices ?? []);' '' --replace 'held.wayBacksTold.set(workItemId, commit);' '' --timeout 3600 --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs --bail 1 test/notices-with-no-window.test.ts" --out <scratch>/mut-page
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (92.1s)
```

```
agentic mutate apps/desktop/src/daemon/main.ts --replace 'notifierOf(takeNotifierText(process.env))' 'notifierOf(process.env.OWLERY_NOTIFIER)' --timeout 3600 --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs --bail 1 test/notices-with-no-window.test.ts" --out <scratch>/mut-main2
red: the cases failed against the mutation (exit 1) (23.6s)
```

```
agentic mutate apps/desktop/src/main/main.ts --replace 'ensureDaemon(runDir, script, undefined, notifier)' 'ensureDaemon(runDir, script)' --timeout 3600 --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs --bail 1 test/notices-with-no-window.test.ts" --out <scratch>/mut-app2
red: the cases failed against the mutation (exit 1) (46.5s)
```
