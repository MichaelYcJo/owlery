# Phase 1: 1797778100-an-open-release-takes-issues-on-and-follows-its-milestone

## What this phase found

**The frame holds for this phase.** Each coordinate phase 1 builds on was read at the commit the build started from, `7c885e6d1`. `apps/desktop/src/daemon/milestones.ts` holds the reach to milestones and states 100 as the most a page of GitHub's REST answers holds (G5). `apps/desktop/src/daemon/daemon-drafts.ts` has the form G11 gives. `ListedRelease` of `apps/desktop/src/shared/protocol-release.ts` is `Release & { repo }`, as H1 changes it. `apps/desktop/src/daemon/main.ts` turns the daemon's reads on by its options. Judged against `skills/implement/SKILL.md` *The frame is judged before it is built to*.

**Choices the frame names nowhere, which the build took.** No other program and no later phase breaks on them, so each is the builder's by the guide's question in `skills/implement/SKILL.md` *The frame is judged before it is built to*. The proofer reads them.

- The timed read runs every five minutes, `RELEASE_MILESTONES_EVERY_MS` of `apps/desktop/src/daemon/daemon-release-milestones.ts`, and the daemon's option `releaseMilestonesPollMs` sets another interval. The frame sets no interval (`frame/plan.md` *Operational impact*). Grounds: one read of a release is one REST request, of the person's 5,000 an hour (`frame/design.md` G4), so an open release costs twelve requests an hour. The drafts read every fifteen minutes because each read costs GraphQL points, which this read does not spend. The limit outside the repository that bounds the number is GitHub's count of REST requests an hour for the person's token.
- The read that an opening asks for once it ends `open` (`readNow`) runs whether or not a client is connected, as the drafts' `readNow` does. An opening is pressed from a window, so a client is connected in the flow S5 describes.
- What the daemon held of a release that left `open` stays in memory and is not sent: `shown` sends no field for a release the daemon no longer follows (S10). The memory is one entry for each release that was open during the daemon's life.
- The `gh` call says it cannot "read the issues of the release's milestone", and the person is told to "read again" after `gh auth login`, as the drafts' read says. The text `githubCli` names where no `gh` stands is "read the release's milestone".

**Gaps of the frame this phase filled, for phase 3's builder.**

- H1 names the reading's object type nowhere. The build names it `MilestoneReading`, with `MilestoneIssue` for one issue, in `apps/desktop/src/shared/protocol-release.ts`. The name `MilestoneIssues` was already taken by the message that answers `listMilestoneIssues`.
- H1 says `milestoneFailure` holds "one sentence". The build sends it with no full stop at its end, as `draftsFailure` is sent. The drafts' view adds the full stop when it draws the sentence (`apps/desktop/src/renderer/view/drafts.ts#failedRead`), and phase 3's row can do the same.
- `apps/desktop/test/release-gh.ts`, the stand-in for `gh` that the built-app case of the dialog runs, now answers H2's call from `milestone-issues.json` of its folder, and with `[]` where that file does not stand. Phase 3's built-app case and screenshot run can write the issues there.

**What the next phase needs.** No case holds the switch `releaseMilestones: true` that `apps/desktop/src/daemon/main.ts` sets. Only the built app runs `main.ts`, and no built-app case reads a release's milestone before phase 3. Phase 3's built-app case of the dialog holds it once it reads the issues in an open release's row. Every other seam of this phase is held, as the mutation claims below show.

**Departures from the frame.** None. For S5 at an opening's end, which phase 1's row names, the releases subject in `apps/desktop/src/daemon/daemon-releases.ts` asks the follow for a read once an opening ends `open`. That subject builds the releases of the lists, so its `listed` adds the fields of H1.

**The read with the person's own `gh`, on the real path the row names.** The issue's second item, the read with one call, ran against this repository's milestone `release: 0.15.0` (number 47), at `ed07f69e3`, from the repository's top. The probe bundled `apps/desktop/src/daemon/milestones.ts#readMilestoneIssues` with esbuild and ran it with Electron's Node, the Node the daemon ships on. `<scratch>` is this phase's scratch directory. The call it made and what it read:

```
ELECTRON_RUN_AS_NODE=1 NODE_PATH=apps/desktop/node_modules apps/desktop/node_modules/.bin/electron <scratch>/test_tmp_read_milestone.cjs 47
{"open":[684,825,920,1081,1238,1250,1633,1672,1673,1677],"closed":[],"cut":false,"firstOpen":{"number":684,"title":"feat: nothing orders the merges of cleared pull requests by what each leaves the others to resolve","url":"https://github.com/MichaelYcJo/owlery/issues/684"}}
```

The same call with `gh api` alone printed the ten issues, each `open` and none with a `pull_request` key, so the reading is GitHub's answer by rising number. Milestone 42 read five closed issues and no open one, and milestone 99999 read the failure G2 gives:

```
ELECTRON_RUN_AS_NODE=1 NODE_PATH=apps/desktop/node_modules apps/desktop/node_modules/.bin/electron <scratch>/test_tmp_read_milestone.cjs 99999
failed: gh api repos/{owner}/{repo}/issues?milestone=99999&state=all&per_page=100 exited with code 1: gh: Validation Failed (HTTP 422)
```

**Mutation claims.** Each command ran from the repository's top, `<scratch>` being this phase's scratch directory. The batch over the reader and the call broke the pull request's skip, the order by number, the count of the cut, the whole number from 1, the split of open and closed, the state the call asks for, the sentence of `gh` not logged in, the state an issue may hold, the refusal of text that is no list, and the refusal of an entry that is no issue. Each mutant failed a case of `apps/desktop/test/milestones.test.ts`: "reads the open issues and the closed ones apart", "says the reading is cut", "throws a sentence for text that is no list", "reads a milestone's issues open and closed by its number" or "says that gh is not logged in".

```
agentic mutate apps/desktop/src/daemon/milestones.ts --replace $'    if (isRecord(entry) && "pull_request" in entry) return [];\n' '' --replace '.sort((a, b) => a.number - b.number)' '.sort(() => 0)' --replace 'cut: value.length >= MILESTONES_PAGE' 'cut: issues.length >= MILESTONES_PAGE' --replace 'number < 1 || ' '' --replace 'closed: of("closed")' 'closed: of("open")' --replace '&state=all&per_page=' '&state=open&per_page=' --replace "ask(\"read the issues of the release's milestone\", \"read again\")" 'ask("read the milestone", "read again")' --replace $'(state !== "open" && state !== "closed")) return null;\n  return { number, title, url, state };' $'(state !== "open" && state !== "closed" && state !== "all")) return null;\n  return { number, title, url, state };' --replace 'throw new Error("gh api printed no list of issues Owlery reads")' 'return { open: [], closed: [], cut: false }' --replace 'if (issue === null) throw new Error("gh api printed an issue with no number, title, address or state");' '' --tests "node scripts/test-in-electron.mjs test/milestones.test.ts --bail=1" --cwd apps/desktop --timeout 1500 --out <scratch>/mutants-milestones
agentic mutate: 10 mutants, 10 red, 0 SURVIVED, 0 with no verdict (135.8s)
```

The batch over the follow broke, in order: the state `open` a followed release reads, the repository it must stand in, the test of a change before the lists are sent, the time of a read left out of that test, the issues a failed read keeps, the full stop taken off a failure, the hold of nothing after the close, the timer's stop while no client is connected, the timer arranged again after a timed read, the one read of a release that waits for its turn, the default interval, the fields hidden once a release leaves `open`, the switch that turns the follow on, and the close's end of the call. Mutant 10 survived. The case "reads one release at a time" read the calls before the queue had ended, so a second read of each release came after its read. Commit `ed07f69e3` has the case read the calls after a refresh that comes once the queue has ended. Each other mutant failed a case of `apps/desktop/test/daemon-release-milestones.test.ts`: "reads the milestone of each open release", "sends every client the lists where a read gives other issues", "sends the sentence of a read that failed with no issues", "holds nothing and sends no lists of a read the daemon's close ended", "reads each open release again on the timer", "arranges its timed read five minutes ahead", "shows no reading of a release once it no longer reads open", "reads no milestone in a daemon whose options do not turn the follow on" or "ends the call of gh under way at the daemon's close".

```
agentic mutate apps/desktop/src/daemon/daemon-release-milestones.ts --replace 'state === "open" && milestone !== null' 'milestone !== null' --replace 'milestone !== null && repository !== undefined ? [{ id, folder: repository.folder,' 'milestone !== null ? [{ id, folder: repository?.folder ?? "/nonexistent-folder",' --replace 'if (shownText(before) !== shownText(after)) this.uses.broadcastInbox();' 'this.uses.broadcastInbox();' --replace 'held?.failure]);' 'held?.failure, held?.reading?.readAt]);' --replace 'reading: before?.reading ?? null, failure' 'reading: null, failure' --replace '.replace(/\.+$/u, "")' '' --replace $'    if (!this.on) return;\n    this.held.set' '    this.held.set' --replace $'if (!this.on || this.uses.clients.size === 0) return;\n    await Promise.all' $'if (!this.on) return;\n    await Promise.all' --replace $'    await Promise.all(this.followed().map((release) => this.queue(release.id)));\n    this.arm();' '    await Promise.all(this.followed().map((release) => this.queue(release.id)));' --replace 'if (pending !== undefined && !pending.started) return pending.done;' '' --replace '?? RELEASE_MILESTONES_EVERY_MS)' '?? 1_000_000)' --replace 'const held = this.followedOf(release.id) === undefined ? undefined : this.held.get(release.id);' 'const held = this.held.get(release.id);' --replace $'    if (!this.on) return Promise.resolve();\n    this.arm();' '    this.arm();' --replace $'    this.closing.abort();\n    await this.tail;' '    await this.tail;' --tests "node scripts/test-in-electron.mjs test/daemon-release-milestones.test.ts --bail=1" --cwd apps/desktop --timeout 1500 --out <scratch>/mutants-follow
agentic mutate: 14 mutants, 13 red, 1 SURVIVED, 0 with no verdict (1193.7s)
```

At `ed07f69e3` the same break of the one read that waits for its turn failed the case "reads one release at a time", which read five calls in another order than the three reads and the refresh's two give.

```
agentic mutate apps/desktop/src/daemon/daemon-release-milestones.ts --replace 'if (pending !== undefined && !pending.started) return pending.done;' '' --tests "node scripts/test-in-electron.mjs test/daemon-release-milestones.test.ts --bail=1" --cwd apps/desktop --timeout 1500 --out <scratch>/mutants-follow-2
red: the cases failed against the mutation (exit 1) (96.7s)
```

**Seams this phase's change touches, each broken at `ed07f69e3`.** The call `apps/desktop/src/daemon/daemon-clients.ts#ClientsSubject.readOutside` makes of the follow's `look` was taken out, and the case "reads the milestone of each open release" of `apps/desktop/test/daemon-release-milestones.test.ts` failed:

```
agentic mutate apps/desktop/src/daemon/daemon-clients.ts --replace $'    void this.releaseMilestones.look();\n' '' --tests "node scripts/test-in-electron.mjs test/daemon-release-milestones.test.ts --bail=1" --cwd apps/desktop --timeout 1500 --out <scratch>/mutants-clients
red: the cases failed against the mutation (exit 1) (46.8s)
```

The call `apps/desktop/src/daemon/daemon.ts#Daemon.close` makes of the follow's `close` was taken out, and the case "ends the call of gh under way at the daemon's close" failed:

```
agentic mutate apps/desktop/src/daemon/daemon.ts --replace ', this.parts.releaseMilestones.close()]' ']' --tests "node scripts/test-in-electron.mjs test/daemon-release-milestones.test.ts --bail=1" --cwd apps/desktop --timeout 1500 --out <scratch>/mutants-daemon
red: the cases failed against the mutation (exit 1) (12.3s)
```

The wiring of `apps/desktop/src/daemon/daemon-wiring-work-items.ts#wireWorkItems` was broken twice: the releases subject's `milestoneShown` given nothing, and the follow given no release. Each failed the case "reads the milestone of each open release":

```
agentic mutate apps/desktop/src/daemon/daemon-wiring-work-items.ts --replace 'milestoneShown: (release) => parts.releaseMilestones.shown(release)' 'milestoneShown: () => ({})' --replace 'releases: () => parts.releases.releases.releases(), clients: root.clients' 'releases: () => [], clients: root.clients' --tests "node scripts/test-in-electron.mjs test/daemon-release-milestones.test.ts --bail=1" --cwd apps/desktop --timeout 1500 --out <scratch>/mutants-wiring
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (75.7s)
```

The releases subject's ask for a read at an opening's end (`apps/desktop/src/daemon/daemon-releases.ts#ReleasesSubject.run`) and its fields of the reading in `listed` were each taken out, and the case "reads the milestone of a release at once when its opening ends" of `apps/desktop/test/daemon-releases.test.ts` failed. That case is new, and this run is where it was seen red:

```
agentic mutate apps/desktop/src/daemon/daemon-releases.ts --replace $'    this.uses.readMilestoneNow(id);\n' '' --replace ', ...this.uses.milestoneShown(release) }));' ' }));' --tests "node scripts/test-in-electron.mjs test/daemon-releases.test.ts --bail=1" --cwd apps/desktop --timeout 1500 --out <scratch>/mutants-releases
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (81.8s)
```

The follow's `readNow` was broken twice under the same file: with no check of the switch, the case "cuts release/v<version> on the remote" read one call of `gh` more than its ten, and with no read, the case "reads the milestone of a release at once" failed:

```
agentic mutate apps/desktop/src/daemon/daemon-release-milestones.ts --replace $'    if (!this.on) return Promise.resolve();\n    return this.queue(id);' '    return this.queue(id);' --replace $'    if (!this.on) return Promise.resolve();\n    return this.queue(id);' '    return Promise.resolve();' --tests "node scripts/test-in-electron.mjs test/daemon-releases.test.ts --bail=1" --cwd apps/desktop --timeout 1500 --out <scratch>/mutants-readnow
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (71.1s)
```

The wiring of the releases subject's `readMilestoneNow` in `apps/desktop/src/daemon/daemon-wiring-work-items.ts#wireWorkItems` was given nothing, and the case "reads the milestone of a release at once" failed:

```
agentic mutate apps/desktop/src/daemon/daemon-wiring-work-items.ts --replace 'readMilestoneNow: (id) => void parts.releaseMilestones.readNow(id)' 'readMilestoneNow: () => undefined' --tests "node scripts/test-in-electron.mjs test/daemon-releases.test.ts --bail=1" --cwd apps/desktop --timeout 1500 --out <scratch>/mutants-wiring-2
red: the cases failed against the mutation (exit 1) (1123.8s)
```

**The runs of the phase boundary, at `ed07f69e3`.** The set is each test file the phase changed and each that `node apps/desktop/scripts/tests-reading.mjs` names for the paths `git diff --name-only 7c885e6d1 HEAD` printed, written to `<scratch>/reading.txt`: 240 files, of which 173 of the layers `logic`, `process`, `daemon` and `pty` and 67 of the layer `app`. The `pty` files run under the same command as the three layers the row names. In `apps/desktop`:

```
node scripts/test-in-electron.mjs $(cat <scratch>/unit-files.txt)
 Test Files  173 passed (173)
```

The 67 built-app files read the change through the bundle the built app is built from, so they run under their own suite, whose command the row's *Verified by* cell does not name: `OWLERY_BACKGROUND=1 pnpm run test:app`, which runs those 67 files and no other (`docs/testing.md` *The runs of a work item*). Eight of them skip their cases outside their own commands: `role-session.test.ts`, `role-session-proposal.test.ts`, `pane-session.test.ts`, `editor-typed.test.ts`, `editor-measurement.test.ts`, `launch.test.ts`, `memory.test.ts`, and `screenshots.test.ts`, whose run is phase 3's `pnpm run screenshots`.

```
OWLERY_BACKGROUND=1 pnpm run test:app
 Test Files  59 passed | 8 skipped (67)
```

The typecheck exited 0:

```
pnpm run typecheck
> tsc --noEmit
```

`agentory/config.json` declares no `Fast checks` key, so no command ran for it.
