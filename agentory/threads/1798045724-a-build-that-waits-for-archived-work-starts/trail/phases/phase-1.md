# Phase 1: 1798045724-a-build-that-waits-for-archived-work-starts

## What this phase found

**The choices the plan left to the build.**

- How the watch and the look are told of the waits. The hold's judgment gives the archived work items a wait is for (`apps/desktop/src/daemon/prerequisite-hold.ts#prerequisiteHold`), and the hold's subject keeps them for each chain (`apps/desktop/src/daemon/daemon-prerequisites.ts#PrerequisitesSubject.waitedFor`), where a chain that does not rest on the hold counts for none. The watch and the look ask it at each turn. The hold arranges a turn of the watch after its own turn, and the end of a chain's run arranges one as before.
- The words. The sentence says "#7 (First work) was archived, and its pull request #1 is still open". The log says "the pull request of archived work item 1 was not read: <why>", and says nothing of a read that the daemon's close ended.
- The calls. The read is the one the watch makes, `apps/desktop/src/daemon/github.ts#viewPullRequest`, with the calls that one makes for a head whose checks need them. All of them read.
- Nothing left `apps/desktop/src/daemon/daemon-pull-request.ts`, which stays under its limit.
- Comments beyond *Scope* item 5 that stated an old fact, for the proofer: the heads of `apps/desktop/src/daemon/daemon-pull-request-comments.ts` and `apps/desktop/src/daemon/merged-meanwhile.ts`, `apps/desktop/src/daemon/comment-events.ts#commentsCarried`, `apps/desktop/src/daemon/daemon-clients.ts#ClientsSubject.readOutside`, and the member `prerequisites` in `apps/desktop/src/daemon/daemon-parts.ts`.

**A departure from the frame: the text of the rule.** `frame/design.md` `## Rule changes` had `docs/architecture.md` say that the daemon reads the pull request of each archived work item a chain waits for, at once when a window connects. That holds only of a stored open pull request: M4 has the daemon look for one where none or a closed one is stored, and the look keeps to its own wait when a window connects. Both editions now say which is read, which is looked for and where the look is not made, and say of this read and this look alone that they merge and write nothing, since a merge the watch began before the archive can still end after it.

**Gaps of the frame, filled, for the proofer.**

- When a pull request is next read stands in the new module and not in the map the watch's reads share, so the rest wait of that read delays no read the watch makes of the work item once it is restored.
- A pull request the look found for an archived work item is stored with no commit pushed, as the watch's own adoption first stores one, and with no event of a failed check. A restore has the watch read it again, which judges its body and adds the events.
- A read that finds the pull request still open stores nothing (M9), so its `readAt` stays at the last read that was stored.

**The daemon file's time.** `apps/desktop/test/daemon-prerequisites.test.ts` took from 55 s to 115 s in this phase's runs, some of them beside other runs on the machine, and its layer's budget is 60 s. The two cases added took 11.5 s together in a run of their own. They check what only a running daemon shows: the read at the daemon's start with no client, the read as a window connects, no read before the wait and once the waiting work item is archived or its build has started, the look for a pushed branch with git real, and the close that ends a read under way. What a read stores, and which work items are read or looked for, is checked by calls in `apps/desktop/test/archived-pull-request.test.ts`, `apps/desktop/test/pull-request-find.test.ts` and `apps/desktop/test/prerequisite-hold.test.ts`.

The cases of the hold were seen red against the sources as they stood before the change, with `archived-pull-request.ts` left in place. The two added daemon cases, the two whose sentence changed and the two added cases of values failed:

```
agentic red --timeout 2400 --from 76ec6dd6c --tests "pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs test/daemon-prerequisites.test.ts test/prerequisite-hold.test.ts" apps/desktop/src/daemon/daemon-prerequisites.ts apps/desktop/src/daemon/prerequisite-hold.ts apps/desktop/src/daemon/pull-request-find.ts apps/desktop/src/daemon/daemon-pull-request.ts apps/desktop/src/daemon/daemon-wiring-chain.ts apps/desktop/src/daemon/daemon-wiring-pull-request.ts
agentic red: red (exit 1 with the paths as 76ec6dd6c holds them, exit 0 at HEAD 5ded5101f; 0 of 6 paths did not stand at 76ec6dd6c, and 0 files of HEAD's were taken out; 379.4s)
```

The units were seen red against a break of each. `<run>` is `pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs --bail 1`, and `<scratch>` the phase's scratch folder. The first run, at 8ee2c318a, broke the new module. Its first and fourth breaks survived, since an early return and a filter each held what the other did, and its last broke a function that forgot a deleted work item's time. The commit 7c745e60a took the early return and that function out, and the second run shows the filter's break red:

```
agentic mutate apps/desktop/src/daemon/archived-pull-request.ts --timeout 1500 --replace 'if (waited.size === 0) return [];' '' --replace 'item.archivedAt !== null && item.pullRequest?.state === "open" && waited' 'item.pullRequest?.state === "open" && waited' --replace '&& item.pullRequest?.state === "open" && waited' '&& waited' --replace ' && waited.has(item.id));' ');' --replace 'due === undefined || due.asks !== this.uses.asks() ? 0' 'due === undefined ? 0' --replace 'at: Date.now() + this.uses.restMs()' 'at: Date.now()' --replace 'viewed !== null && viewed.state !== "open" && this' 'viewed !== null && this' --replace '    if (!this.waits(id)) return false;' '' --replace 'return !this.uses.isClosed() && (this' 'return (this' --replace '(this.uses.store.workItem(workItemId)?.item.archivedAt ?? null) !== null && this' 'this' --replace ' && this.uses.waitedFor().has(workItemId);' ';' --replace 'if (!this.uses.isClosed()) console' 'console' --replace 'if (stored?.url !== before?.url || stored' 'if (stored' --replace ' || stored?.state !== before?.state) return' ') return' --replace 'failed.some(({ name, link, startedAt }) => sameEvent(event, { name, head: shown.head, link, ...(startedAt === undefined ? {} : { startedAt }) }))' 'failed.some(({ name }) => name === event.name)' --replace ', ...commentsCarried(stored, shown.url) }' ' }' --replace '    this.uses.settle(workItemId, standing);' '' --replace '    this.due.delete(workItemId);' '' --tests "<run> test/archived-pull-request.test.ts" --out <scratch>/mut-module
agentic mutate: 18 mutants, 16 red, 2 SURVIVED, 0 with no verdict (1253.6s)
```

A call with one break prints its verdict first and then the failing run, so its verdict line stands here:

```
agentic mutate apps/desktop/src/daemon/archived-pull-request.ts --timeout 2400 --replace ' && waited.has(item.id));' ');' --tests "<run> test/archived-pull-request.test.ts" --out <scratch>/mut-b
red: the cases failed against the mutation (exit 1) (31.6s)
```

```
agentic mutate apps/desktop/src/daemon/prerequisite-hold.ts --timeout 2400 --replace 'pull?.state === "open" ? `${named} was archived, and' 'pull !== null ? `${named} was archived, and' --replace '.filter((item) => item.archived && item' '.filter((item) => item' --replace 'item.archived && item.pullRequest?.state !== "merged").map' 'item.archived).map' --replace 'const archived = holding.flatMap' 'const archived = named.map((issue) => ({ issue })).flatMap' --tests "<run> test/prerequisite-hold.test.ts" --out <scratch>/mut-c
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (13.1s)
```

```
agentic mutate apps/desktop/src/daemon/pull-request-find.ts --timeout 2400 --replace 'return item.archivedAt !== null && waited' 'return waited' --replace 'waited.has(item.id) && unopened(item)' 'unopened(item)' --replace 'has(item.id) && unopened(item) &&' 'has(item.id) &&' --replace 'id !== item.id && branch === item.branch' 'branch === item.branch' --replace ' && !beside().some(({ id, branch }) => id !== item.id && branch === item.branch)' '' --replace 'all.filter(({ repository }) => repository.folder === folder).map' 'all.map' --tests "<run> test/pull-request-find.test.ts" --out <scratch>/mut-d
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (20.9s)
```

The seams of the hold, `daemon-prerequisites.ts#PrerequisitesSubject.builtAfterAt`, `turn` and `waitedFor`, were seen red against their breaks. The fourth, a wait counted for a chain that does not rest, survived the first run. The daemon case that opens "starts the build of work built after an archived work item" gained the archive and the restore of the waiting work item, and the second run shows it red:

```
agentic mutate apps/desktop/src/daemon/daemon-prerequisites.ts --timeout 2400 --replace '    this.keepArchived(held.item.id, hold);' '' --replace '        this.keepArchived(id, hold);' '' --replace '      if (this.waitedFor().size > 0) this.scheduleWatch();' '' --replace 'for (const { item } of this.resting()) for (const id of this.archivedOf.get(item.id) ?? []) waited.add(id);' 'for (const ids of this.archivedOf.values()) for (const id of ids) waited.add(id);' --tests "<run> test/daemon-prerequisites.test.ts -t 1884" --out <scratch>/mut-e
agentic mutate: 4 mutants, 3 red, 1 SURVIVED, 0 with no verdict (175.9s)
```

```
agentic mutate apps/desktop/src/daemon/daemon-prerequisites.ts --timeout 2400 --replace 'for (const { item } of this.resting()) for (const id of this.archivedOf.get(item.id) ?? []) waited.add(id);' 'for (const ids of this.archivedOf.values()) for (const id of ids) waited.add(id);' --tests "<run> test/daemon-prerequisites.test.ts -t 1884" --out <scratch>/mut-g
red: the cases failed against the mutation (exit 1) (31.3s)
```

The seams of `daemon-pull-request.ts#PullRequestSubject` were seen red against theirs: the read in the watch's turn and its time in `scheduleWatch`, the look's hand to the new module, what the look and the module take of the waits, the signal of the daemon's close, the folder of a work item whose own is gone, the removal of a cleared check's text, and the count of the asks:

```
agentic mutate apps/desktop/src/daemon/daemon-pull-request.ts --timeout 2400 --replace 'this.archived.read(), ' '' --replace 'this.archived.next() ?? Infinity, ' '' --replace '(held.item.archivedAt === null ? this.adopt(held, url) : this.archived.adopt(held, url))' 'this.adopt(held, url)' --replace 'waitedFor: uses.waitedFor, restMs' 'waitedFor: () => new Set(), restMs' --replace 'waitedFor: uses.waitedFor, cli: async (held) => this.watchCli(await this.commandEnvironment(), ghFolder(held))' 'waitedFor: uses.waitedFor, cli: async (held) => this.githubCli(await this.commandEnvironment(), ghFolder(held), "read the pull request")' --replace 'waitedFor: uses.waitedFor, cli: async (held) => this.watchCli(await this.commandEnvironment(), ghFolder(held))' 'waitedFor: uses.waitedFor, cli: async (held) => this.watchCli(await this.commandEnvironment(), held.item.worktree)' --replace 'settle: (id, standing) => this.settleFailures(id, standing, { events: [], clock: 0 })' 'settle: () => undefined' --replace 'asks: uses.pullRequestAsksNow' 'asks: () => 0' --tests "<run> test/daemon-prerequisites.test.ts -t 1884" --out <scratch>/mut-f
agentic mutate: 8 mutants, 8 red, 0 SURVIVED, 0 with no verdict (366.4s)
```
