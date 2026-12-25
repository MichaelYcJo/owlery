# Inspection: 1798182935-what-happens-with-no-window-is-notified

In the tables below, a command ran in `apps/desktop` of a clone of the branch at the audited commit, in the inspector's scratch directory, `T` stands for `node scripts/test-in-electron.mjs --bail 1`, and `<out>` for a directory there.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| Breaks of what the daemon gathers, when it goes and how more than three are told are seen red | `trail/phases/phase-2.md` *The breaks*, `trail/rounds/round-1.md` finding 1 | `agentic mutate src/daemon/daemon-notices.ts`, five breaks: the check whether a window stands taken out, the first whole read's end taken out, the early return for up to three taken out, a request of several work items grouped with its first, and the minute between two hands taken out; `--tests "T test/daemon-notices.test.ts"` | holds: 5 red |
| The comparison mutes a work item, and what is kept of the lists holds the archived work items | `trail/phases/phase-2.md` *The breaks* | `agentic mutate src/shared/notices.ts`, three breaks: a stopped chain's and a pull request's notice without the mute, and `archived: []`; `--tests "T test/notices.test.ts test/view-notifications.test.ts"` | holds: 3 red |
| A click of another run folder opens the window alone, and no window is told before the app made one | `trail/phases/phase-3.md` *The breaks* | `agentic mutate src/main/notice-click.ts`, both breaks; `--tests "T test/notice-click.test.ts"` | holds: 2 red |
| Breaks of the clients' connection are seen red against `daemon-notices-run.test.ts` | `trail/phases/phase-2.md` *The breaks* | `agentic mutate src/daemon/daemon-clients.ts`, three breaks; `--tests "T test/daemon-notices-run.test.ts"` | no verdict on the breaks: the file failed unchanged, in the case of the next row, so no break was written |
| The case "is not told again where the window read the lists again and then left" holds the call in `answerReadLists` | `trail/rounds/round-1.md` finding 2, its `answer:` | the run of the row above, and `T test/daemon-notices-run.test.ts -t "lists again and then left\|carries it, and is not told"` with the stand-in for `gh` made to answer the second work item's `pr view` 0.5 s later | does not hold: both runs timed out after 30 s at `test/daemon-notices-run.test.ts:112`, and the case beside it passed. The case gives `listsWaitMs: 100`, so `readAgain` at `:226` is answered while the watch's turn still reads. `s.read("pending")` at `:227` is met by an earlier turn's reads. `oneFailed` at `:228` then sets the held answer in the middle of a turn: one read has taken "pending", the other takes the hold, and no read stores "failed" |
| What the window would have told a person of is told after they quit Owlery | `changelog.md:5` | a probe on the world and helpers of `test/daemon-notices-run.test.ts`: a daemon with one open pull request whose checks run and no session, whose one window leaves; `T test/test_tmp_idle.test.ts` | does not hold: the daemon asked to exit at its idle limit with the checks still pending, and nothing was handed on. The limit it ships with is 60 s (`src/daemon/daemon-clients.ts#ClientsSubject.checkIdle`) |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| A failed-check event stored while no window is connected raises one system notification, titled with the work item's title and naming the check | `apps/desktop/src/daemon/daemon-notices.ts`, `apps/desktop/src/shared/notices.ts#pullRequestNotifications`, `apps/desktop/src/main/notice-process.ts` | holds in the tree, and more than three together are told as `frame/design.md` N8 gives. What macOS shows is `frame/questions.md` Q1's |
| A window that connects later raises none for the same event | `apps/desktop/src/daemon/daemon-clients.ts#ClientsSubject.greet`, `apps/desktop/src/renderer/renderer.ts` | holds |
| A click opens the app at the work item's view | `apps/desktop/src/main/notice-click.ts`, `apps/desktop/src/renderer/view/notice-opens.ts` | holds in the tree. macOS's own hand of the click is Q1's |
| A person who muted the work item's notifications gets none | `apps/desktop/src/shared/notices.ts`, each kind of a work item | holds |
| `## Removes`: the window's own module of the notifications, and its call for each kind | `git grep` for `view/notifications`, `view/came-back` and `view/inspection-apart` in `apps/desktop`, `docs` and `scripts`, and `apps/desktop/src/renderer/renderer.ts#takeLists` | holds: none stands |

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `user-flow.md:12` | "You quit it" leads to "Its background work goes on" alone. The daemon ends a minute after the quit where no pane, no agent and no chain keeps it, and nothing is told from then on |

```aicd
target: 8b0f375c73dbdc49c4efc440c30e557200c04163 against 05e52483c4434a0b04386fdc361f7d1ae0b7daf3
Verdict: withheld reason: (1) the release note, `changelog.md:5`, says that what the window would have told a person of is told after they quit Owlery, a merge GitHub did not make among it, and `changelog.md:3` names a failed check and a merged pull request; at HEAD the daemon ends 60 s after the quit where no pane, no agent and no chain keeps it (`apps/desktop/src/daemon/daemon-clients.ts#ClientsSubject.busy` and `checkIdle`), also while a pull request's checks run or a delegated merge waits, so none of these is told then, and it reads no draft release while no client is connected (`apps/desktop/src/daemon/daemon-drafts.ts`), and the note names neither limit; (2) the crafter's claim in round 1 finding 2 that the case "is not told again where the window read the lists again and then left" holds the call does not hold, since the case acts before the watch's turn has ended (`apps/desktop/test/daemon-notices-run.test.ts:226` to `:228`): it failed on the unchanged file under load, and again with a `gh` that answers one pull request 0.5 s later
```
