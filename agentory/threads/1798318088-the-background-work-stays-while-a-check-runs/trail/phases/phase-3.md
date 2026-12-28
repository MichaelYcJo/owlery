# Phase 3: 1798318088-the-background-work-stays-while-a-check-runs

## What this phase found

**What an act is, and where one is marked.** `apps/desktop/src/daemon/acts.ts` holds it, and an act added later is marked by the place it runs in.

- A person's press is an act from its message until the daemon sends the answer that carries the message's `requestId`, also where the client has left. A kind is a press unless `ANSWERS_THE_WINDOW` lists it as work that serves the window alone. So a kind added later keeps the daemon with no line of its own.
- What runs in the queue of the repositories' changes is an act: a creation, a hand-over, a rename and the follow of a branch renamed outside Owlery (#1937), an archive, a restore, a delete, a chain's start, the making and the removal of a ready worktree, a settle's commit, and its marks and carries in the main checkout (#2147).
- What runs in the turn of a worktree is an act: each commit of Owlery's there, of a person's word among them, a hand save, the person's own git acts, the press that opens a pull request, a merge with its last look, and a carry of a merged work item's decision.
- A person's word on a release's number is an act of its own, since the lists alone answer it.
- A turn of the watch and a read of a release's close are reads. The daemon lets one end before its own exit, and none is a wait of the six hours. The second *Departure* says why.
- Not acts: the setup of a worktree kept ready, a read that serves a window, and the pass over words no commit holds yet while no commit of it runs. The daemon that starts next makes each again.

**What ends an act that hangs.** A git that can run a hook is ended at 10 minutes, or a minute later where it makes a worktree, a commit of Owlery's at 5 minutes, a rename at 1 minute, and a call of `gh` at 1 minute. The act then ends as one that failed. An act that still does not end is left at the six hours, where the last read of the waits is itself ended after 10 minutes.

**Departures from the frame.**

- `ready` gains the optional field `changing`, where S17 and `frame/plan.md` C11 add none. C8 lets the app replace a daemon that only waits, since a wait holds nothing a replacement loses. An act does: a replacement would stop a creation half way. A daemon with a change under way says so in its answer to a hello, and the app keeps it at that load and replaces it at a later one. Judged against `docs/architecture.md` *What a session survives*, the rule that opens "An update of the app ends no session". The second row of `frame/design.md` `## Rule changes` and a row of `frame/plan.md` *Judgments of the run* say it. An app of an earlier build does not read the field, and a daemon of an earlier build does not send it.
- H1's row `act` counts the watch's turn and a read of a close as waits. Counted so, the read of a failed check's output, which begins as the last read of H2 ends, had the daemon read each wait a second time or end with the limit as its cause. Each such read now ends before the exit, once for an exit, and what stands then is judged again.
- The last read of H2 has a bound, which H2 does not give: a build is read behind the changes of its repository, so a change that never ends would have kept the daemon for good.
- S9 names a case of a press that opens a release. The case is of the press that publishes a draft release, `apps/desktop/test/daemon-publish-draft.test.ts`: both are held by the same mark, and an opened release goes on into chains, which keep the daemon for a reason of their own.

**What phase 2 stands on.** A wait that is said by a subject joins `ClientsSubject.waitsElsewhere`, not `waits`. The merge and the close themselves are held already: the merge as an act of a worktree's turn, and the close's read by the end of the reads. `ClientsSubject.readsLast` makes the last reads, so the close's read is added there.

**Limits.**

- "Restart Daemon…" and "Quit Owlery Completely…" name no act under way, and end one as before: the daemon's close waits up to 3 seconds for a commit, a change of a repository, a push of the Changes tab and a press that opens a pull request, and then ends them. It ends the `gh` of a "Merge", of the publishing of a draft and of the opening of a release at once.
- A daemon of a build before `changing` is replaced under an act, as before.
- An act under way when the six hours end is cut with no telling (S10).
- A git that starts no program, such as a read of an object, has no limit of its own. One that hangs in the queue keeps the daemon to the six hours, and then its close waits for it.

**The mutants, each seen red.** `<scratch>` is this phase's scratch folder. The acts, the queue's own word of what is under way, and the app's read of `changing`:

```
agentic mutate src/daemon/acts.ts --replace 'typeof requestId !== "number" || ' '' --replace 'ANSWERS_THE_WINDOW.has(type) || ' '' --replace ' || ANSWERED_BY_THE_LISTS.has(type)' '' --replace '    press.end();' '' --replace 'if (own === undefined || requestId === undefined || press === undefined) return;' 'if (own === undefined || requestId === undefined || press === undefined) return void [...(own?.values() ?? [])].forEach((each) => each.end());' --replace 'together([...presses, ' 'together([' --replace 'this.uses.changes(), ' '' --replace 'this.uses.worktrees(), ' '' --replace ', this.uses.numberWords()]' ']' --replace 'this.uses.watch(), ' '' --replace ', this.uses.releaseCloses()]' ']' --replace 'const ended = (): void => void this.live.delete(end);' 'const ended = (): void => undefined;' --replace 'Promise.allSettled(this.live)' 'super.get([...this.keys()].at(-1) ?? "")' --tests "node scripts/test-in-electron.mjs test/acts.test.ts --bail 1" --out <scratch>/m-acts
agentic mutate: 13 mutants, 13 red, 0 SURVIVED, 0 with no verdict (27.6s)
```

```
agentic mutate src/daemon/change-queue.ts --replace 'this.unplaced === 0 && ' '' --replace 'this.unplaced === 0 && this.orders.size === 0' 'this.unplaced === 0' --replace 'const stands = (): void => void (this.unplaced -= 1);' 'const stands = (): void => undefined;' --tests "node scripts/test-in-electron.mjs test/change-queue.test.ts --bail 1" --out <scratch>/m-queue
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (16.6s)
```

```
agentic mutate src/main/daemon-client.ts --replace 'ready.changing !== true &&' '' --tests "node scripts/test-in-electron.mjs test/daemon-client-reads.test.ts --bail 1" --out <scratch>/m-client
red: the cases failed against the mutation (exit 1) (11.0s)
```

The daemon's exit: what `ready` says, the wait for a change, the wait for its end, the limit while one hangs, the whole idle wait after it, and the end of the reads:

```
agentic mutate src/daemon/daemon-clients.ts --timeout 1500 --replace ', ...(changing ? { changing } : {})' '' --replace 'const changing = this.acts.changing() !== undefined;' 'const changing = (this.acts.changing() ?? this.acts.reading()) !== undefined;' --replace ', ...(this.acts.changing() === undefined ? [] : [{ is: "act" as const }])];' '];' --replace 'return this.waitsElsewhere().length > 0 ? this.arrangeExit() : this.actsEnd(timer);' 'return this.arrangeExit();' --replace 'const ended = await within(this.acts.changing(), this.options.idleExitMs ?? 60_000);' 'const ended = await within(this.acts.changing(), 2 ** 31 - 1);' --replace 'return ended ? this.arrangeExit() : this.idled(timer);' 'return this.idled(timer);' --replace 'const reading = readsEnded ? undefined : this.acts.reading();' 'const reading = undefined;' --tests "node scripts/test-in-electron.mjs test/daemon-stay-acts.test.ts --bail 1" --out <scratch>/m-clients
agentic mutate: 7 mutants, 7 red, 0 SURVIVED, 0 with no verdict (1631.2s)
```

```
agentic mutate src/daemon/daemon-clients.ts --timeout 1500 --replace '    this.acts.pressed(socket, message);' '' --replace '    this.acts.answered(socket, message);' '' --tests "node scripts/test-in-electron.mjs test/daemon-publish-draft.test.ts -t 2049 --bail 1" --out <scratch>/m-press
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (42.6s)
```

```
agentic mutate src/daemon/daemon-clients.ts --timeout 1500 --replace 'this.prerequisites.readAll()), gitLimitMs());' 'this.prerequisites.readAll()), 2 ** 31 - 1);' --tests "node scripts/test-in-electron.mjs test/daemon-prerequisites.test.ts -t 'never ends' --bail 1" --out <scratch>/m-last
red: the cases failed against the mutation (exit 1) (58.4s)
```

Where each act runs. The first form of this batch let the mutant of `changes` survive, since a creation is held by its press as well, and the case of the ready worktree was written for it:

```
agentic mutate src/daemon/daemon-wiring-clients.ts --timeout 1500 --replace 'changes: root.changesUnderWay' 'changes: () => undefined' --replace 'worktrees: () => root.wordCommits.underWay()' 'worktrees: () => undefined' --replace 'numberWords: () => parts.releaseNumber?.wording()' 'numberWords: () => undefined' --replace 'releaseCloses: () => parts.releaseClose.underWay()' 'releaseCloses: () => undefined' --tests "node scripts/test-in-electron.mjs test/daemon-stay-acts.test.ts --bail 1" --out <scratch>/m-wiring
agentic mutate: 4 mutants, 3 red, 1 SURVIVED, 0 with no verdict (76.8s)
```

```
agentic mutate src/daemon/daemon-wiring-clients.ts --timeout 1500 --replace 'changes: root.changesUnderWay' 'changes: () => undefined' --tests "node scripts/test-in-electron.mjs test/daemon-stay-acts.test.ts --bail 1" --out <scratch>/m-wiring2
red: the cases failed against the mutation (exit 1) (32.7s)
```

The exit's wait for a read of the watch. Red is the case "lets the read of a failed check's output, which its last look began, end before it ends (S9)" of `apps/desktop/test/daemon-stay.test.ts`, at "expected [ 'idle' ] to deeply equal []". The other case of S9 passes under this break, since the daemon's last look waits for the read it holds:

```
agentic mutate src/daemon/daemon-wiring-clients.ts --timeout 1500 --replace 'watch: () => parts.pullRequest.watching' 'watch: () => undefined' --tests "node scripts/test-in-electron.mjs test/daemon-stay.test.ts -t S9 --bail 1" --out <scratch>/m-watch
red: the cases failed against the mutation (exit 1) (114.7s)
```
**The real path.** The built `daemon.js` was started through the app's own `ensureDaemon`, with the idle wait of a minute the product has, over a real repository whose `post-checkout` hook waits. A client asked for a work item and left while the hook ran. A load of a build whose script differs came 150 seconds later, through the app's own `daemonForLoad`, and then the hook ended:

```
2026-12-28T05:55:57.877Z the hook runs, and the client left
2026-12-28T05:58:27.881Z 150 s later: the daemon runs
2026-12-28T05:58:27.907Z a load of another build attaches to the same daemon
2026-12-28T05:58:28.008Z the work item "Begun just before" stands, its worktree too
2026-12-28T05:59:27.935Z the daemon ended 60 s after the hook, 210 s after the client left
2026-12-28T05:59:27.936Z log: owlery daemon 79579 stopped at 2026-12-28T05:59:27.910Z: idle, panes alive 0, agents working 0
```

**Each press is answered.** A probe sent each of the 116 kinds the daemon handles with an id and nothing else. The daemon answered every one but the 11 that carry no id in `apps/desktop/src/shared/protocol.ts`. That holds the refusals. The answers of the presses that were taken were read in their handlers. A kind added later that carries an id and is never answered would keep a daemon to the six hours.

**The files run.** `node apps/desktop/scripts/tests-reading.mjs` prints 347 files for the phase's paths, since most cases import the daemon. Run were the files below the layer `app` that this search finds for the units and fields the phase changed, with `citations.test.ts` and `file-sizes.test.ts`:

```
git grep -l -E 'checkIdle|onIdle|idleExitMs|ChangeQueue|change-queue|wordCommits|runsNothing|daemonForLoad|ClientsSubject|DaemonParts|daemon-parts|daemon-wiring|/stay"|/acts"|ReleaseCloseSubject|ReleaseNumberSubject|\[.type., .ready|paneKinds' -- 'apps/desktop/test/*.test.ts'
      Tests  662 passed (662)
```

The daemon's cases the phase added passed once more under `OWLERY_TEST_SLOW=1`. The files of the layer `app` and the rest of the 347 are left to the broad run.

Cases that drive another program:

- `apps/desktop/test/daemon-stay-acts.test.ts`, the four cases of a worktree git makes: the client's leave, the second client's hello, the move of the clock and the release of the hook stand on the repository's `post-checkout` hook having begun, shown reached by the wait for the file it writes
- `apps/desktop/test/daemon-stay-acts.test.ts` "finishes the commit of a person's word that was answered before the client left": the client's leave stands on the `pre-commit` hook having begun, shown reached by the wait for the file it writes
- `apps/desktop/test/daemon-stay-acts.test.ts`, the two cases of a release's close and of the word on its number: the client's leave stands on the remote's half of git having begun while the case holds it, shown reached by the wait for the file it writes
- `apps/desktop/test/daemon-publish-draft.test.ts` "is finished by a daemon whose client left while GitHub was still asked": the client's leave stands on the stand-in for `gh` holding the publish, shown reached by the wait for its call
- `apps/desktop/test/daemon-stay.test.ts` "lets a read of the watch that is under way end before it ends": the client's leave stands on the stand-in for `gh` holding the read, shown reached by the wait for `gh.waits(call)`
- `apps/desktop/test/daemon-client.test.ts` "keeps a daemon of another build that says a change is under way": the load stands on each stand-in daemon listening, shown reached by the wait for the port it writes
- none in `apps/desktop/test/acts.test.ts`, `apps/desktop/test/change-queue.test.ts`, `apps/desktop/test/stay.test.ts`, `apps/desktop/test/daemon-client-reads.test.ts`: values alone; `apps/desktop/test/daemon-prerequisites.test.ts`: the daemon's subjects in the case's own process, over git and stand-ins that answer at once; `apps/desktop/test/daemon.test.ts`: a comment

### What the merge of the base brought

Judged against H1 of `frame/design.md` after the merge `886e274b2`, which took in #2150. It brings no wait and no act that the marks do not know:

- Its look for the pull request of a waited work item (`apps/desktop/src/daemon/pull-request-find.ts#PullRequestFind.look`) runs in the watch's turn, which is marked already. The build that waits for that work item is a `build` wait, so the look goes on while the daemon stays.
- `waitedFor` of the hold of builds and of a release's close gives ids and starts nothing. A close that waits for a work item keeps no daemon before phase 2.
- `apps/desktop/src/daemon/since-merge.ts` is read by `apps/desktop/src/daemon/daemon-reads.ts` alone, for the window.

20 test files that read the marks or #2150's code ran at `c1c1555d0`: 309 cases passed, and the run exited 1 at an error outside a case, in `apps/desktop/test/daemon-prerequisites.test.ts`. The same file then passed alone in 3 of 3 runs. The error is the case's of #2150 that opens "starts the build that waits for an archived work item and for one that is not archived". The first and the third work item each commit the same `src/part-1.ts`, the case merges both into the base, and the second's crafter, whose branch took that base, then has nothing to commit. The case ends as soon as the build starts, so the error comes only where the crafter commits before the daemon closes. With a wait of 3 seconds put after the build's start for one run, the branch held `src/part-1.ts` before the build and the same error came. The case is left as it stands, since it is not this work's.
