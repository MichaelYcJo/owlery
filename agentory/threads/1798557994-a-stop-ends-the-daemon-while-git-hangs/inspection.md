# Inspection: 1798557994-a-stop-ends-the-daemon-while-git-hangs

The tables hold the audit of the second part, phases 2 and 3, at the target of the newest block. The first part merged as #2176, and its two blocks stand first. `<clone>` is a clone of the audited code in this inspection's scratch folder, `<base>` a clone whose `apps/desktop/src` and `apps/desktop/build.mjs` stand at `84d114c25`, and `<run>` is `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs` in its `apps/desktop`. `<breaks>` is the one run over `<clone>` with the breaks of its rows made, each held by cases of its own: `<run> test/read-limits.test.ts test/daemon-stop-hangs.test.ts test/settle-removal.test.ts test/settle.test.ts test/stop-limit.test.ts -t "<the cases>"`, 10 failed of 10 taken. `<probe>` is the settle's reader and commit bundled from `<clone>` and from `<base>`, run over repositories the probe makes. The same cases passed with no break in the gate's run (`trail/gate.md`).

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The new cases are red without this work, and the push refused at its limit is not, since the first part gave it that limit | `trail/phases/phase-2.md`, "The new cases seen red"; `trail/phases/phase-3.md`, "Seen red" | in `<base>`, `<run> test/read-limits.test.ts test/daemon-stop-hangs.test.ts test/settle-removal.test.ts test/daemon-release-close.test.ts test/daemon-read-limits.test.ts -t "S18\|S19\|S21\|counts against\|named to the daemon\|nothing removed, where the person\|keeps what the person wrote\|opens, merges and tags nothing"` | holds: 16 failed, 1 passed, that push. A pane gave nothing back while a settle's git hung, the stop said "Owlery's background process did not stop", and the settle's first git held the daemon for ten minutes, until this inspection ended it |
| A stop whose first step holds the thread is ended by the second thread | `trail/phases/phase-2.md`, "The units and the seams broken in clones" | `<breaks>`, `apps/desktop/src/daemon/main.ts`, the start of the second thread out | holds: `daemon-stop-hangs.test.ts` "ends the process where the stop's own first step holds" red, the daemon stood after 30 s |
| `round-4#1`: the second thread ends the process at its latest time also where the first runs | `trail/rounds/round-4.md`, finding 1 | `<breaks>`, `apps/desktop/src/daemon/held-stop.ts`, `Math.min(still(), times.latestMs - since())` to `still()` | holds: both rows of `stop-limit.test.ts` "ends the process at the latest time also where its first thread still runs" red, the wait never ended |
| The reading of the hooks' names ends at the limit of its git | `trail/phases/phase-2.md`, the same passage | `<breaks>`, `apps/desktop/src/daemon/git-hooks.ts`, the limit left out of `boundRead` | holds: `read-limits.test.ts` "is over at the git's limit where a file of it never answers" red |
| A read of a commit's records ends with the daemon's close | the same passage | `<breaks>`, `apps/desktop/src/daemon/read-bound.ts`, `end` and `kill` do nothing | holds: `read-limits.test.ts` "is named to the daemon's stop, which ends it with the reads" red |
| A settle reads nothing out of a git that came to its limit | `trail/phases/phase-3.md`, "Seen red" | `<breaks>`, `apps/desktop/src/daemon/bounded-git.ts`, `ended` left out of the error | holds: `settle-removal.test.ts` "reads nothing out of a git that came to its limit" red, the plan resolved |
| The settle command ends its git at Ctrl-C | the same passage | `<breaks>`, `apps/desktop/src/daemon/settle-main.ts`, `killUnderWay();` out | holds: `settle.test.ts` "ends the git it waits for where a signal ends it" red, the git ran on |
| A settle refuses where the person committed or switched while its plan was read | `trail/rounds/round-4.md`; `apps/desktop/src/daemon/settle-removal.ts`, `settleRecords` | `<breaks>`, the comparison after `standsAt` out; `<probe>`, a commit that adds a record during the plan's last git | holds: both rows of "is refused, with nothing removed, where the person" red. In the probe `<base>` removed the committed record and `<clone>` refused with it in place |
| `round-5#1`: a settle git refuses, or whose commit fails, leaves what the person saved meanwhile | `trail/rounds/round-5.md`, finding 1 | `<breaks>`, the put-back writing over every file; `<probe>`, an edit during the plan's last git, and a file written again while the commit's hook ran and refused | holds: "keeps what the person wrote after its plan was read" red. In the probe `<base>` wrote the commit's text over both, and `<clone>` kept both and put back the file that was gone |
| Records a settle had taken out are put back where a stop ends its commit, unless git takes longer than two seconds | `changelog.md`, "A git that hangs is ended" | `<probe>`, the bounds' signal and then `endReads` 2 s later while the commit's hook hangs; the same with each git of the put-back one second slower | holds: put back after 0.15 s, the status clean and no `index.lock`. With the slow gits the files stay out, listed by `git status` as deleted, at both sources |

The rows of *Removes* in `frame/design.md` that phases 2 and 3 take are gone: no git of `apps/desktop/src/daemon/settle.ts` or `apps/desktop/src/daemon/earlier-releases.ts` starts with the thread held, and no sentence of `docs/architecture.md` or `docs/architecture.ko.md` names #2156. The words on a daemon held before its stop, with #2173, and the way out by Activity Monitor are phase 4's, and both still hold.

## The change against the issue

This is the second pull request, and it closes no issue: phase 4 finishes #2156 with #2173.

| Item of the issue | Read against | Result |
|---|---|---|
| A stop the person asks for ends the daemon within a bound, also while a git read of an act hangs | `apps/desktop/src/daemon/bounded-git.ts`, `read-bound.ts`, `settle.ts` and `earlier-releases.ts`, whose gits leave the thread free; `held-stop.ts` `endHeld`, started by `main.ts` | holds: ten seconds, and fourteen where a call holds the thread once the stop began. A git that removes or makes a worktree puts it off, to ten and a half minutes at the latest |
| The next daemon opens on the run folder | `apps/desktop/test/daemon-stop-hangs.test.ts` | holds: the next daemon answers after the end by either thread |
| Whatever asks it to end: the two menu items, an update, the idle exit | `apps/desktop/src/daemon/main.ts` `stop`, which every cause passes and which starts the second thread | holds |
| The reads that carry no limit: `commit-reads.ts`, `settle.ts`, `base-gained.ts`, `hotfix-prefix.ts` | each start of a process in `apps/desktop/src/daemon` | holds: each git an act starts has a limit and an end at the stop. The copying of a new worktree's files has no limit and ends at the stop, as `changelog.md` says |
| "as on a network folder that is gone" | `changelog.md` *What to know*, `gaps.md` *Not done* | left to phase 4, with #2173, where the folder holds the daemon before the stop. Where it does once the stop began, the second thread ends the process |
| A case holds it with a git that hangs | `apps/desktop/test/daemon-stop-hangs.test.ts` | holds: the real git on a named pipe, red at the base |

Each sentence of `changelog.md` was read against HEAD and holds.

## Notes

No note.

```aicd
target: f6560c58073153032dfa801dc9b74e21a146a4b2 against e55956324e6f41f95d992bf748c3430af18df681
confirms: round-1#1
confirms: round-1#2
confirms: round-1#3
confirms: round-1#4
confirms: round-1#5
confirms: round-1#6
Verdict: withheld reason: ground (b), sentences of the diff that HEAD contradicts, written by the build. (1) `docs/architecture.md:104` says that the app's 15 seconds are "longer than a stop takes where git removes no worktree", and `docs/architecture.ko.md:104` that the daemon ends before them "git이 워크트리를 지우는 중이 아니면"; a stop during a person's settle whose plan's git hangs (`apps/desktop/src/daemon/settle.ts:111`) removes no worktree and outlasted the 15 seconds in the probe, as line 34 of both editions says of a call that holds the daemon's thread, so both sentences owe that second exception. (2) `docs/architecture.md:65` and `docs/architecture.ko.md:65` say that the close leaves no git at work and ends the ones that hang, and that a close that is not cut waits until each process has exited; `apps/desktop/src/daemon/daemon.ts#Daemon.close` waits for no plan of a settle (`apps/desktop/src/daemon/daemon-settle.ts#planSettle`), and `apps/desktop/src/daemon/stop-limit.ts#stopWithin` ends the process without a look at what `under-way.ts` still lists, so the probe's hung git of a plan outlived the daemon: either the stop ends what is still listed before it exits, or the sentences and the header of `apps/desktop/src/daemon/under-way.ts` name what is left
```

```aicd
target: f5fda648f39aa244ea8730e81f25c61ecf55c0e9 against e55956324e6f41f95d992bf748c3430af18df681
Verdict: cleared
```

```aicd
target: cb2623d0ba81fe6bd6166938908e67cd7ee33333 against 84d114c2545f59a05372ccb032cdfea2dcbbbaf7
Verdict: cleared
```
