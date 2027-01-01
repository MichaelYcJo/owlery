# A daemon that stays: its memory and its calls to GitHub

**Owlery's background process held 27.4 to 28.2 MB while it stayed for one pull request of which a check ran, after the app had quit, in three runs on 2026-12-30.** With the window open it held 31.1 to 31.2 MB in the same launches. Nothing of the window was left. One read of that pull request is one call to GitHub, which comes to 120 calls an hour at most. This is the page that `docs/architecture.md` *Memory design* cites for what a stay costs. No number here is a limit on a feature.

## What was measured

| | |
|---|---|
| Date | 2026-12-30 |
| Commit | `7973bfc7c`, with nothing under `apps/desktop` that the commit does not hold |
| Machine | MacBook Pro, Apple M1 Pro, 16 GB, 10 cores |
| Versions | macOS 26.6, Electron 45.3.3 |
| The daemon | one process, started by the built app, on one repository with one work item |
| What keeps it | the work item's open pull request, with one check that runs to the end of the run |
| GitHub | a stand-in for `gh` that answers at once and notes each call |
| 1 MB | 1,048,576 bytes, as Activity Monitor counts it |

Each number is macOS's `phys_footprint` of the daemon's process, read with `footprint --noCategories -f bytes`, as in `measurements/memory.md`. Each run is a launch of its own. The app opens, the daemon is read 20 seconds later, and the app is quit as a person quits it. The daemon is then read 70, 100 and 130 seconds after the app's end. A daemon that nothing keeps ends after a minute, so at each of those readings the check alone kept it.

## The command

It was run from `apps/desktop`, and it makes three launches:

```
OWLERY_BACKGROUND=1 OWLERY_TEST_ALONE=1 OWLERY_MEMORY_SCENARIOS=stay pnpm run measure:memory
```

It exited 0 after 456 seconds, once it had waited 540 seconds for the machine's other runs of the suite to end. Under `OWLERY_TEST_ALONE=1` no other run of the suite starts beside it. The load average over one minute was 11.63 at its start, which those runs had left, and 3.53 at its end. The table gives it at each reading.

## The memory

| Run | With the window, MB | After the app quit, MB, at 70 s / 100 s / 130 s | Reads of the pull request since the quit | Load average, 1 min |
|---|---|---|---|---|
| 1 | 31.1 | 28.0 / 27.7 / 28.2 | 3 / 4 / 5 | 6.39 / 5.73 / 4.30 |
| 2 | 31.1 | 27.9 / 27.5 / 28.0 | 3 / 4 / 5 | 3.61 / 3.56 / 3.20 |
| 3 | 31.2 | 27.8 / 27.4 / 27.9 | 3 / 4 / 5 | 2.60 / 2.31 / 2.88 |

- **The three runs lie within 0.8 MB of each other**, while the load fell from 6.39 to 2.31.
- **No process stood below the daemon at any reading.** A `gh` or a git runs below it for the time of a read alone, and none was under way at those seconds.
- **The number does not climb from read to read.** The readings cover a little over two minutes, and nobody has read a daemon after hours of a stay.

## The calls to GitHub

The calls of one read are counted, and a case holds each count (`test/daemon-stay-calls.test.ts`), over a stand-in for `gh`. They are those of a read that comes while the wait goes on, once the first reads after the daemon's start have been made. **The calls an hour are calculated and were not measured**: the calls of one read, times the reads an hour holds at the time between two reads. For a pull request that time counts from the end of a read, so an hour holds fewer. A release's reads begin that far apart, and one more follows where one of its work items has just merged.

| What the daemon waits for | What one read asks for | Calls | Time between two reads | Calls an hour, at most | Of them GraphQL / REST |
|---|---|---|---|---|---|
| `checks`: a check of a pull request runs | the pull request | 1 | 30 s | 120 | 120 / 0 |
| `checks`: every check listed passed, or none is listed, and a workflow run of its last commit goes on | the pull request, the workflow runs | 2 | 30 s | 240 | 120 / 120 |
| `merge`: a merge given to Owlery, while a check runs | the pull request, the repository | 2 | 30 s | 240 | 240 / 0 |
| `merge`: the same, its checks passed and a workflow run of its last commit going on | the pull request, the repository, the reviews, the rules on the base, the workflow runs, the comparison with the base | 6 | 30 s | 720 | 360 / 360 |
| `release`: a release Owlery closes, while a check of its settle's pull request runs | the pull requests into the release's branch, the settle's pull request found and read | 3 | 2 min | 90 | 60 / 30 |
| `release`: the same, while a check of the release's own pull request runs | the pull requests into the release's branch, the release's pull request | 2 | 2 min | 60 | 30 / 30 |
| `build`: a build that waits for other work, whose pull request's checks passed | the pull request of that work, the workflow runs, its issue | 3 | 5 min | 36 | 24 / 12 |

**GitHub gives a login 5,000 REST requests an hour and 5,000 points of GraphQL an hour, each counted apart.** The rows add up over what the daemon follows. A merge given to Owlery whose listed checks passed while a workflow run goes on is the most of a row, and takes 360 of the 5,000 of each, about one in fourteen, while that run goes on.

What a call costs of those limits was asked of GitHub on 2026-12-30, with `gh` 2.100.0. `gh pr view`, `gh pr list` and `gh repo view` each sent one request of GraphQL. GitHub gave a cost of 1 point for a query of each of the five kinds the table counts as GraphQL.

A read can ask for more than its row says:

- The pull requests into a release's branch take one REST request for each 100 of them, within one call of `gh`. This repository's `release/next` had 200 that day, which made two.
- Every open pull request the daemon follows is read too, also one that keeps nothing: every 30 seconds while a check of it runs or GitHub's head is a commit Owlery did not send, such as a push of the person's own, and every 5 minutes otherwise. Where the read finds that every check passed, or none listed, it reads the workflow runs of the last commit too, which is one REST request more, 12 an hour for each such pull request at rest. It does so too where a check failed and none runs, for how often GitHub ran the workflow: 12 an hour more, and 120 where GitHub's head is a commit Owlery did not send, which the daemon reads every 30 seconds, until a check runs again or a new commit comes.
- A pull request of which a listed check runs takes one REST request more at a read while the last answer about the workflow runs of its last commit holds one that failed, to learn whether that run passed since. Where that run itself started again, that is one read. Where it stands failed while another check runs, it is each read, every 30 seconds.
- The read that finds a pull request merged takes one REST request more, once in the pull request's life, for how often GitHub ran its workflows again. The merge a watch's read makes takes none for it, since that read had the runs.
- A merge given to Owlery whose workflow runs hold it no more, and among which an older run did not pass while a newer one of its workflow passed, takes one REST request more at a read, for the pull requests of the last commit.
- The comments on a pull request are read once more where something on it changed since they were last read, and every 5 minutes where GitHub gives no time of its last change.
- A pull request whose checks hold the status `inspection` as passed takes one call more, one with two check runs of one name another, and each cancelled job of a workflow run one of its own, for as long as a rerun of that run may still come.
- A work item whose pushed branch has no open pull request makes the daemon list its repository's pull requests every 5 minutes.
- A release's read asks for more once its checks have passed. The comment over `RELEASE_CLOSE_EVERY_MS` in `src/daemon/daemon-release-close.ts` counts those calls.

These were read in the code, and no case here counts them.

## What this did not read

- A daemon that stays for a merge, a release or a build, whose footprint may differ by the texts it keeps of them.
- A daemon with many repositories and work items.
- A stay of hours, and one through a Mac's sleep.
- The time and the network a real `gh` takes, which the stand-in does not have.
