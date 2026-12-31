# Phase 4: 1798318088-the-background-work-stays-while-a-check-runs

## What this phase found

**What was built.** Where the limit ends the stay, `apps/desktop/src/daemon/daemon-clients.ts#ClientsSubject.idled` hands the waits it just judged to `stay.ts#noticesAtLimit`, which gives one notice for each `merge` and each `release` wait and none for a check, a build or an act. `daemon-notices.ts#NoticesSubject.stopsWaiting` gathers them, and the `handOnNow` that stood there hands them on with whatever else was gathered, before the exit.

**Choices.**

- The words, from the row "The words of the notification, beyond what H3 asks of it" that `frame/plan.md` leaves to the build: "Owlery stopped waiting for the merge in the background after six hours. The merge goes on once Owlery is open". They carry no last period, since `toTell` writes ", and N more" after the first notice's words of a group. Judged against H3.
- A departure from the letter of H3: a release's notice speaks of "the release's close" and not of its merge. A close can stand at its settle or at its tag, with its merge not begun or made already, and "the merge goes on" would then be false.
- `stopsWaiting` writes "notifications not shown, the daemon was given no program that shows them" to the log where the daemon has no program. The other notices of such a daemon stay out of the log, as before, since the next window tells of them. Judged against S19, which asks for the line.
- The condition `owed.ends === "wait limit"` in `idled` changes nothing a case can see, since the other end stands on no wait at all. It stays, so the line says when a person is told.
- The title of a release's notice is `release-stops.ts#releaseTitle`, taken out of `releaseStopNotifications`, so both notices of a release are titled by one function.
- `daemon-stay-merge.test.ts` took 53 of its layer's 60 seconds a file with this phase's cases in it. The cases of the limit went to `daemon-stay-limit.test.ts`, and what the two files share to `stay-merges.ts`.

**What the act decides by, beside what the next step decides by.** The notices are made of the waits `stayOwes` just judged and of the lists of the same tick, so what ends the stay and what is told never differ. The next step is the exit. It follows the program, at most 15 seconds later, and reads again only whether the daemon is at work.

**Limits.**

- A timed read that comes while the program shows the notification can still make a merge the person was just told Owlery stopped waiting for.
- One notification for more than three merges and releases counts them and does not say what became of them (`gaps.md` *Not done*).
- A person who opens Owlery and quits again is told again six hours later, where the merge still waits.

**The real path.** The built `daemon.js` of `808809ef0` was started twice through the app's own `ensureDaemon`, with no client, the product's idle wait of a minute and its own times between reads, over a real clone and a bare remote each, with the suite's stand-in for `gh`. `OWLERY_NOTIFIER` named a program that keeps what it is handed. The six hours were a move of the process's `Date.now`, by a script Node loads before the daemon. The first daemon had two merges given to Owlery, each with a workflow run of its head that went on, and the second had two such merges and two releases whose work had merged:

```
2026-12-29T17:23:25.847Z S10: the daemon 41815 started with no client
2026-12-29T17:23:27.028Z S20: the daemon 42534 started with no client
2026-12-29T17:25:57.031Z S10: 150 s later it runs, 0 notifications handed on, 4 reads of the workflow runs
2026-12-29T17:25:57.032Z S20: 150 s later it runs, 0 notifications handed on, 4 reads of the workflow runs
2026-12-29T17:25:57.032Z the clock of both moved six hours on
2026-12-29T17:26:26.315Z S10: handed [[{"opens":"work-item/1","title":"First work","body":"Owlery stopped waiting for the merge in the background after six hours. The merge goes on once Owlery is open"},{"opens":"work-item/2","title":"Second work","body":"Owlery stopped waiting for the merge in the background after six hours. The merge goes on once Owlery is open"}]]
owlery daemon 41815 stopped at 2026-12-29T17:26:26.289Z: wait limit, panes alive 0, agents working 0
2026-12-29T17:31:31.411Z S20: handed [[{"opens":"window","title":"Owlery","body":"4 things happened in 2 work items"}]]
owlery daemon 42534 stopped at 2026-12-29T17:31:31.394Z: wait limit, panes alive 0, agents working 0
```

The second daemon ended five minutes after the first, since the stand-in answered no read of the releases' pull requests and the daemon then reads six times. A release's own notice was handed on in a case alone, "reads the close once more at the limit" of `daemon-stay-release.test.ts`, and in no run of the built daemon. That macOS shows the notification was not run (`gaps.md` *Not done*).

**The breaks.** At `808809ef0`, what each wait gives, by `stay.test.ts`:

```
agentic mutate src/daemon/stay.ts --replace ' || workItem.muted ? []' ' ? []' --replace 'if (wait.is !== "release") return [];' 'if (wait.is !== "release") return [{ title: "", body: "", opens: "window" }];' --replace 'at: "work-item", workItemId: workItem.id, pane: null' 'at: "window"' --replace 'at: "release", release: release.id' 'at: "window"' --replace 'find(({ id }) => id === release?.repositoryId)' 'find(() => true)' --replace 'body: STOPPED_WAITING.release' 'body: STOPPED_WAITING.merge' --replace 'after six hours. The merge goes on' 'after a while. The merge goes on' --tests "node scripts/test-in-electron.mjs test/stay.test.ts --bail 1" --out <scratch>/m-stay
agentic mutate: 7 mutants, 7 red, 0 SURVIVED, 0 with no verdict (25.5s)
```

The gathering and the log line, by `daemon-notices.test.ts`. The third break survived:

```
agentic mutate src/daemon/daemon-notices.ts --replace 'if (notices.length > 0 && this.options.notifier === undefined)' 'if (this.options.notifier === undefined)' --replace 'if (notices.length > 0 && this.options.notifier === undefined)' 'if (false)' --replace 'if (notices.length > 0 && this.options.notifier === undefined)' 'if (notices.length > 0)' --replace 'of: workItemsOf(notice, { workItems: [] })' 'of: []' --replace '    this.gathered.push(...notices.map(' '    void (notices.map(' --tests "node scripts/test-in-electron.mjs test/daemon-notices.test.ts --bail 1" --out <scratch>/m-notices
agentic mutate: 5 mutants, 4 red, 1 SURVIVED, 0 with no verdict (12.7s)
```

The case that counts the notices asks for an empty log since `a2c325281`, and holds it:

```
agentic mutate src/daemon/daemon-notices.ts --replace 'if (notices.length > 0 && this.options.notifier === undefined)' 'if (notices.length > 0)' --tests "node scripts/test-in-electron.mjs test/daemon-notices.test.ts --bail 1" --out <scratch>/m-notices2
red: the cases failed against the mutation (exit 1) (13.6s)
```

The title of a release, by `release-stop-notices.test.ts`:

```
agentic mutate src/shared/release-stops.ts --replace '`Release ${version} of ${name}`' '`Release ${version}`' --tests "node scripts/test-in-electron.mjs test/release-stop-notices.test.ts --bail 1" --out <scratch>/m-title
red: the cases failed against the mutation (exit 1) (2.8s)
```

The seam from the end at the limit to the notices, by the cases of S10, S18, S19 and S20 of the two files of the layer `daemon`:

```
agentic mutate src/daemon/daemon-clients.ts --timeout 1500 --replace '    if (owed.ends === "wait limit") this.notices.stopsWaiting(noticesAtLimit(waits, this.lists()));
' '' --replace 'noticesAtLimit(waits, this.lists())' 'noticesAtLimit(waits, { ...this.lists(), releases: [] })' --replace 'noticesAtLimit(waits, this.lists())' 'noticesAtLimit(waits.slice(1), this.lists())' --tests "node scripts/test-in-electron.mjs test/daemon-stay-limit.test.ts test/daemon-stay-release.test.ts -t '(S10|S18|S19|S20)' --bail 1" --out <scratch>/m-clients
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (641.8s)
```

**The files run.** The 37 files below the layer `app` that this search finds for the units and options the phase changed, with `citations.test.ts` and `file-sizes.test.ts`, at `a2c325281`:

```
git grep -l -E '"\.\./src/daemon/stay"|stay-merges|daemon-notices"|NoticesSubject|noticesBetween|handOnNow|stopsWaiting|noticeStandIn|release-stops"|releaseStopNotifications|ClientsSubject|daemon-clients"|idleExitMs|onIdle|opensText|notices-with|OWLERY_NOTIFIER|notifier' -- 'apps/desktop/test/*.test.ts'
      Tests  554 passed (554)
```

`daemon-stay-limit.test.ts`, `daemon-stay-merge.test.ts` and `daemon-stay-release.test.ts` passed once more under `OWLERY_TEST_SLOW=1`, 15 cases. The five files of the layer `app` that the search finds, with `notice-click.test.ts`, passed too, a click on a notification of a work item and of a release among their cases:

```
node scripts/test-in-electron.mjs test/approval-line.test.ts test/notice-process-app.test.ts test/notices-with-no-window.test.ts test/notification-click.test.ts test/release-stop-app.test.ts test/notice-click.test.ts
      Tests  43 passed (43)
```

**The statements the frame lists.** Each statement of R2 is rewritten in both editions and in the head of `daemon-notices.ts`, and so is the sentence of R1 at `handOnNow`. The searches printed no further place that states either fact. The sentence of *Screen framework: Electron* on what a click opens named a release that stopped, and now names a release.

Cases that drive another program:

- `apps/desktop/test/daemon-stay-limit.test.ts` "makes at the last read a merge": the change of GitHub's answers stands on no read being under way, shown reached by the wait for `watching`; the file `shown` stands on the program running, shown reached by the wait for its run
- `apps/desktop/test/daemon-stay-limit.test.ts` "ends at the limit with nothing told of a muted work item's merge" and "ends at the limit in a daemon that was given no program": the move of the clock stands on the client having left with both merges judged, shown reached by the waits in `leaves`
- `apps/desktop/test/daemon-stay-limit.test.ts` "tells two merges and the two releases": the client's leave stands on each close's read having failed, shown reached by the wait for both waits unsettled
- `apps/desktop/test/daemon-stay-release.test.ts` "reads the close once more at the limit": the client's leave stands on the close having opened the settle's pull request, shown reached by the wait for its sentence
- none in `apps/desktop/test/stay.test.ts` and `apps/desktop/test/daemon-notices.test.ts`, values alone, nor in `apps/desktop/test/daemon-stay-merge.test.ts`, whose cases moved out or stand as they were, nor in `apps/desktop/test/stay-merges.ts`, which holds the helpers those files share
