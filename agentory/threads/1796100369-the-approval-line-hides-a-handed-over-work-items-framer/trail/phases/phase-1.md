# Phase 1: 1796100369-the-approval-line-hides-a-handed-over-work-items-framer

## What this phase found

### Where the units the frame names stand after the release's splits

The frame was read at `f48dd319`. The build ran at `01e7d994`, after the parts of #532 that split the view, the daemon's root and the daemon's other modules had merged. Each unit was found by its name with `git grep`. The framer's fold reads these places in place of the frame's coordinates.

| Frame names | Where the unit stands at `01e7d994` |
|---|---|
| `apps/desktop/src/renderer/view.ts#ROUTE_PLACES`, `#approvalPlaces`, `#placeStarted` | `apps/desktop/src/renderer/view/approval-line.ts` |
| `apps/desktop/src/renderer/view.ts#changesSince` | `apps/desktop/src/renderer/view/summary.ts` |
| `apps/desktop/src/renderer/view.ts`, the place drawn as a button | `apps/desktop/src/renderer/shared.ts#approvalSection`, unchanged |
| `apps/desktop/src/shared/protocol.ts`, the work item's message | `apps/desktop/src/shared/protocol-work-item.ts#WorkItem`; `protocol.ts` exports the names again |
| `apps/desktop/src/daemon/daemon.ts`, where the work item's message is composed | `apps/desktop/src/daemon/daemon-work-items.ts#WorkItemsSubject.workItemOf`; the branch is read in `apps/desktop/src/daemon/daemon-reads.ts#ReadsSubject.readBranch`, and `daemon.ts` keeps only the map `branches` |
| `apps/desktop/src/daemon/decision-record.ts#RouteRows` | `apps/desktop/src/daemon/routing-declaration.ts#RouteRows`; `decision-record.ts` exports it again |
| `apps/desktop/src/daemon/chain.ts#routingText` | `apps/desktop/src/daemon/chain/routing.ts#routingText`; `chain.ts` exports it again |
| `apps/desktop/src/daemon/inspection-state.ts#routeAt` | the same file |
| `apps/desktop/test/view.test.ts` | `apps/desktop/test/view-approval-line.test.ts` and `apps/desktop/test/view-summary.test.ts` |
| `apps/desktop/test/screenshots.test.ts#HANDED_OVER` | the constant in `apps/desktop/test/screenshots-scene.ts`, the write of the request's routing in `apps/desktop/test/screenshots-app.ts`, and the view `batch` in `apps/desktop/test/screenshots-views.ts` |

The files of `docs/` that `## Rule changes` names did not move, and each `from:` sentence still stands there.

### The crafter's place counts the records' commits, so two scenarios do not hold as the frame states them

The crafter's place reads the count of the branch's commits after its base commit (`approval-line.ts#byRecords`, from `branch-since-base.ts#readBranches`). That count holds every commit, the commit of the routing and `issue.md` and the commit of a judgment or a frame among them. The frame assumed it holds the build's commits alone.

- **S9 and S2 at the view `batch`.** The frame says the line holds Framer, Crafter, Proofer and Inspector, each "Not started". The tree gives Framer "Not started", Crafter "2 commits", Proofer and Inspector "Not started". The first handed-over work item's branch holds the hand-over's commit and the judgment's commit. The base's shot at `01e7d994` says "2 commits" at the crafter's place too, so the count is not this work's. The build made the wait at `batch` check the four places in order and the framer's place "Not started" and no button, and does not check the crafter's note.
- **S4 in a real flow.** "Your session" stands where the records leave the crafter's place not started, which is where the branch holds no commit after its base. A routing at the head is itself a commit after the base, unless the base commit already holds it, as for a picked branch whose fork point holds the routing. So a work item of a pane, whose routing names the session, shows "1 commit" or more and not "Your session" from the moment its routing is committed. The view's cases hold S4's rule. No run on the real path reaches it: no view of the screenshot scene holds a routing that names the session on a branch with no commit after its base, and the plan's *Verified by* cell gives S4 that wait. This stands open in `gaps.md` `## Not verified`.

Whether the crafter's count should leave out the commits that change the work item's records alone is a decision the frame did not take, and it changes what every work item's line says. It goes to the framer through the orchestrator, judged against `docs/design.md` *Components and their states*.

### Choices taken from the rows `left to the build`

- **The words S4's place says to a pointer and a screen reader.** The label is "Your session builds the work", so the mark says "Crafter: Your session builds the work" through `placeWords`. The note under the name is "Your session", which the frame fixes. Judged against `docs/design.md` *The voice of the window's words*: no first person.
- **How the code knows that S4's place has not started.** `placeStarted` reads a place as not started where its note is "Not started" or "Your session" (`YOUR_SESSION` in `approval-line.ts`). The state stays `no-agent`, which the frame fixes. A place not started is no button in a view (`shared.ts#approvalSection`) and opens no inspection sheet (`inspection.ts#hasBack`), both through `placeStarted`.
- **Which test files hold the new cases.** S2 to S5 and S7 in `test/view-approval-line.test.ts`, S8 in `test/view-summary.test.ts`, and S1 and S6 in `test/daemon-route-work-item.test.ts`. S6 extends the case of #393 scenario 5, whose routing is now written in the hand-over form, since that case already holds a change of the route whose commit waits. No scene view holds S4's wait, as the section above says.

### Gaps of the frame the build filled

- **The rows where git could not read the head.** H1 says the field is null where the daemon read the head and found no routing. `daemon-reads.ts#ReadsSubject.routeOf` sends `roles` null where `routeAt` throws, as it sends the route null there, since the plan's row on one read says that a reader that fails gives neither. The protocol's comment on `WorkItem.roles` says so. Read by the proofer.
- **The look keeps no rows.** `last-look.ts#lookOf` keeps a list of named fields, and `roles` is not among them, as `took` is not. H1 says the daemon stores none of it, so the build added nothing there. The cases that list a work item's fields and the look's fields name `roles` (`test/daemon-run.ts#WORK_ITEM_FIELDS`, `test/daemon-creation.test.ts`, `test/daemon-inbox.test.ts`, `test/daemon-repositories.test.ts`, `test/daemon-reads-branches.test.ts`). Read by the proofer.
- **A work item made with no branch.** `daemon-creation.ts` stores a reading of the base commit for it before git is asked, and that reading now carries `roles` null, since no routing names a work item with no branch.

### What was shown red

Each new case was seen red before it was committed.

- The cases of S2 and S4 failed against the view as it stood at `01e7d994`.
- The cases of S1 and S6 failed against the daemon at `01e7d994`: S1 timed out waiting for a work item with `roles`, and S6 failed at its line `expect(last()?.roles).toEqual(HANDED_ROWS)`.
- The cases of S3, S5 and S8 assert that something is not drawn or not counted, and passed against the old code. Each was shown red by a mutation that removes the guard it names, below.

### Mutations

Each command ran at `f5c6d17a` with `agentic mutate`, and each read `red`.

| Unit | Break | Red case |
|---|---|---|
| the framer's place in the route, `approval-line.ts` | `roles?.planning === "framer"` to `=== "nobody"` | S2 |
| the same | to `!== "the session"` | S5 |
| "Your session" for the session alone | `roles?.implementation === "the session"` to `!== "crafter"` | S5 |
| "Your session" only where the records leave the place not started | `reached === NOT_STARTED &&` removed | S4 |
| "Your session" for the crafter alone | `role === "crafter"` to `role !== "inspector"` | S4 |
| `placeStarted` | `&& place.note !== YOUR_SESSION.note` removed | S4 |
| `routeAt`'s rows, `inspection-state.ts` | `implementation: rows.implementation` to `implementation: null` | S1, S6 |
| the same, on the route that takes an inspection | `roles` to `roles: null` in that return | S1, S6 |
| `workItemOf` sends the rows, `daemon-work-items.ts` | `, roles: read.roles` removed | S1, S6 |
| the summary's comparison, `summary.ts` | a comparison of `roles` added to `differs` | S8 |

### Runs

- `node scripts/test-in-electron.mjs` over the 110 files of the layers `logic`, `process` and `pty` that `node apps/desktop/scripts/tests-reading.mjs` printed for the paths changed from `01e7d994` to `f5c6d17a`: 107 files passed and 3 failed, 5 cases in all. Each failure was a case that pins the fields of a work item or of the look, which now differs by `roles`. `62309232` names `roles` in those cases, and the four files that read `test/daemon-run.ts#WORK_ITEM_FIELDS` or hold those cases, `daemon-creation`, `daemon-inbox`, `daemon-reads-branches` and `daemon-repositories`, then passed, 90 cases.
- `OWLERY_BACKGROUND=1 pnpm run test:app` at `62309232`: 23 files passed and 3 skipped, as their own gates skip them.
- `pnpm run screenshots` at `62309232`, with `OWLERY_BACKGROUND=1`: the run passed the wait at `batch` and stopped at the view `tabs` with "the window never showed the blue tab's menu", after 21 files of Night watch's dark appearance. The same command at `01e7d994`, in a worktree made for it and removed after, stopped at the same view with the same message and wrote files of the same 21 names. That is #560, open, so the run's failure is not this work's. The light appearance's shot of `batch` came from a probe: a copy of `test/screenshots.test.ts` whose list of shots holds the view `batch` alone, run once and removed. It wrote both appearances' files of `batch` and then failed on the run's count of `gh` calls, which the views it skipped make.
- `pnpm run typecheck` in `apps/desktop`: exit 0.
