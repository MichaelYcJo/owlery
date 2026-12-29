# Inspection: 1798312220-a-stopped-merge-says-why

## Claims re-run

Every command ran in `apps/desktop` of a clone in the inspector's scratch directory. The breaks of `daemon-release-close.ts` ran at the audited commit, those of `daemon-release-settle.ts` and the probes at `44092e1f0`, after which the branch changes records alone, and the other breaks at `1cf41f538`, after which the branch changes neither the file broken nor the cases run. Each break was written and restored by `agentic mutate`, with `--tests` of `node scripts/test-in-electron.mjs --bail 1 <file>`. The probes are files of a clone and are not in the tree.

| Claim | Source | Command | Result |
|---|---|---|---|
| Nothing is told of the close's wait for work still to merge, and another stop can be: once the release's pull request was closed without a merge, once it has merged, or where the work is Owlery's to merge | `changelog.md`, *The close of a release*, *What to know*; `docs/architecture.md`, the paragraph on a release whose every work item has merged, and its Korean edition | a probe over `release-settle-world.ts` and a daemon: a release that closes, whose pull request #92 is open, with a second work item whose merge the person keeps, #1002 open; then #92 closed without a merge | holds. The wait for #1002 carries no stop, and the close of #92 then carries `held`. The stops of the tag and of a merge GitHub refuses beside Owlery's own work were read in `daemon-release-close.ts#followClose` and `release-hold.ts#heldBack` |
| Once Owlery has read that you stopped the close by closing the settle's pull request, nothing is told of a pull request open into the release's branch, or of a release with no work item left | `changelog.md`, the same list; `frame/design.md` H3; `frame/plan.md`, the last row of *Judgments of the run* | two breaks of `began` in `daemon-release-close.ts#openClose`, one of `stopsHere` and one of `liftedBy`; `test/daemon-release-close-stops.test.ts` and `test/daemon-release-close.test.ts`. And a probe that archives the last work item, once after Owlery read that pull request closed and once before | holds: both red. The probe carries no stop after that read, and carries `held` before it, which the sentence leaves open |
| Where the settle's pull request and the release's own both wait for you at one commit, you are told of the first alone | `changelog.md`, *The close of a release*, "You are told of a stop once" | a probe over the same world: the settle's #91 closed without a merge while the release's own #92 is open, then #92 closed too, with `releaseStopNotifications` over the lists the daemon sent | holds: both carry `held` at that commit, and one notification comes, for #91 |
| No work item left and an open pull request are stops once the close has begun, at the number opened first, and a draft is `held` | `trail/rounds/round-8.md`, the `answer:` of finding 1; `trail/phases/phase-4.md` | four breaks of `release-close.ts`; `test/release-close.test.ts` | holds: four red |
| A release an earlier build left closing has begun its close | `trail/rounds/round-8.md`, the `answer:` of finding 1 | the state `closing` left out of `began`; `test/daemon-release-close-stops.test.ts` and `test/daemon-release-close.test.ts` | holds: red |
| A workflow run that waits for an approval is the stop `check` | `changelog.md`; `trail/phases/phase-4.md` | the approval left out of `daemon-release-close.ts#unlistedWait`; `test/daemon-release-close-stops.test.ts` and `test/daemon-release-close.test.ts` | holds: red |
| The store holds a hold as told only once its notice went, and a window is named the stops told | `trail/phases/phase-5.md` | three breaks of `daemon-notices.ts`; `test/daemon-notices.test.ts` | holds: three red |
| No refused commit of the name or the route offers the merge on GitHub beside a word that waits | `changelog.md`; `trail/phases/phase-5.md` | two breaks of `merge-waits.ts`; `test/merge-waits.test.ts` | holds: both red |
| A stop is told once, not over its repository's dialog, and is kept between two lists and in the store | `changelog.md`; `trail/phases/phase-5.md` | two breaks of `release-stops.ts`, one of `notices.ts#keptLists`, one of `releases.ts#closeOf`; `test/release-stop-notices.test.ts`, `test/notices.test.ts`, `test/releases.test.ts` | holds: four red |
| The window tells no stop `ready` names, opens the release's dialog at a click, and tells none over that dialog | `trail/phases/phase-5.md` | three breaks of `renderer.ts`; `test/notices-with-no-window.test.ts -t raises` | holds: three red, each at its own line |
| A pane's stage is not made the person's, and git giving no answer is not | `trail/phases/phase-5.md`, the cases the first inspection asked for | one break of `daemon-chain-start.ts`, by `test/daemon-bring-up.test.ts -t A10`, and one of `worktree-stands.ts#noCommitFrom`, by `test/worktree-stands.test.ts` | holds: both red, each at the added line |
| Each of the four stops of the settle that no case asked for has one: a branch of the settle's name at another commit, a judgment that ended with no answer, a version file that refuses at the judgment's commit, and the read that opens a pull request a settler wrote into | `trail/rounds/round-10.md`; `changelog.md` | four breaks of `daemon-release-settle.ts`, one of each stop; `test/daemon-release-settle-judgment.test.ts -t S12` | holds: four red |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| *Done when* 1: a delegated merge held for a reason only the person can end waits for them, with one notification, and a case holds each reason | the first pull request's diff, inspected there; here `apps/desktop/src/daemon/merge-waits.ts`, `apps/desktop/src/daemon/daemon-notices.ts` and the cases added for the refusals of a start | holds. The issue's exception was made before the first commit outside `agentory/` |
| *Done when* 2: a release whose merge stops tells the person once, with a window and without one | `apps/desktop/src/daemon/release-close-stops.ts`, `apps/desktop/src/daemon/release-close.ts`, `apps/desktop/src/daemon/release-settle.ts`, `apps/desktop/src/daemon/release-merge.ts`, `apps/desktop/src/daemon/daemon-release-close.ts`, `apps/desktop/src/shared/release-stops.ts`, `apps/desktop/src/shared/notices.ts`, `apps/desktop/src/renderer/renderer.ts` | holds. The issue's two exceptions were made before the first commit outside `agentory/`. That macOS shows the notification is a person's to see, and `gaps.md` says so |

## Notes

No note.

```aicd
target: 403abc153f4a29e5d3caa5a424c2100d84a95073 against d568cefb15d8904bd31a3beeea9af54cf2e69bf1
Verdict: cleared
```
