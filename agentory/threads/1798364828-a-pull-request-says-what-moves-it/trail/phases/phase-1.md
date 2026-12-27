# Phase 1: 1798364828-a-pull-request-says-what-moves-it

## What this phase found

**What phase 2 stands on.** `apps/desktop/src/shared/uninspected-route.ts#uninspectedRoute` answers whether a work item's route takes an inspection: `direct` for the person's direct route, `kept` for a routing's direct and the review alone, null for every other route. S18's judgment can read the same function. `apps/desktop/src/shared/merge-offer.ts#UNINSPECTED_SAYS` is the merge's sentence there, and `apps/desktop/src/renderer/view/facts.ts#pullRequestFacts` drops a `held` that says the refused "Merge" sentence word for word.

**Departures from the frame and gaps filled.**

- Departure from S15, read by the proofer: on the review alone or a routing's direct whose branch head holds no place for records, the sentence ends with how to set the records up, and not with the failing check and "Route…". Such a branch holds no record of the work item for the check to judge, and no chain runs on it before that place stands, whichever route "Route…" gives. Judged against `pr-check/README.md` and `apps/desktop/src/shared/new-inspection.ts#NO_RECORDS`, which the inspected routes' refusal ends with there too.
- S15's sentence on the check carries a condition: one opened by hand fails it "where the branch holds the work item's records". A "Review only" work item has none before its chain's first start, and the check then judges nothing. Judged against `docs/aicd.md` *A work item's route*.
- Gap, read by the proofer: the start of the chain beside the section on the person's direct route. The daemon refuses every such start with `apps/desktop/src/daemon/chain-start-refusal.ts#DIRECT_NO_INSPECTION`, so the place of the way back stays hidden there, on a hotfix branch too, beside "Open pull request" and beside "Merge". The control at the view's foot is left as it stands, since `docs/architecture.md` *Code runs the order, the orchestrator judges*, "A work item whose chain does not run has one way on for that chain, or none", and its cases hold it.
- Gap, read by the proofer: a draft on such a route. The sentence of the route stands before the draft's, since marking the draft ready leads to no merge of Owlery's.
- The press of "Merge" read the route the store holds, and the window the route the lists carry, which the routing at the branch's head names. The press now reads the lists' route at its first judgment (`apps/desktop/src/daemon/daemon-merge-pull-request.ts`), so both give one sentence. Its two later judgments follow a cleared head or a hotfix branch, where the route decides nothing.

**Choices taken from the rows `left to the build`.**

- The sentences stand in `apps/desktop/src/shared/pull-request-offer.ts#opensByHand` and `UNINSPECTED_SAYS`. A refusal with no button is the refusal of today with `noPress`, so the daemon's press, which refuses with the offer's sentence, needed no change for S19.
- Further places that stated R2 and were rewritten: the row of the merge button in `docs/design.md` and `docs/design.ko.md`, with where #66's control stands and the sentence of a route that takes no inspection; the head and the comments of `apps/desktop/src/shared/merge-offer.ts`, `apps/desktop/src/renderer/view/merge-pull-request.ts` and `apps/desktop/src/renderer/open-pull-request.ts`; and the sentence `REVIEWED_SAYS`, which `UNINSPECTED_SAYS` replaces.
- Read and left, since each says that a line or a sheet shows a route that took no inspection: `docs/design.md`'s paragraph on the screenshot run and the comments of `apps/desktop/test/screenshots-views.ts`.

**The phase's runs.** `pnpm --filter @owlery/desktop run typecheck`, `node scripts/documents-check.mjs`, and `node scripts/test-in-electron.mjs <files>` in `apps/desktop`. `node apps/desktop/scripts/tests-reading.mjs` lists 440 files for the changed paths, nearly the suite, since every file that starts the app or a daemon reads them. The files run are instead the 66 that `git grep` finds to name a changed unit, a changed file, the two requests, #66's offer or the facts of the view, with `test/citations.test.ts`, `test/file-sizes.test.ts` and `test/layers.test.ts`. The other files are the broad gate's. The run on the real path is the case "says on the direct route, with no button": the built app over its own daemon and a real clone, a commit of the branch between the two sentences, and an earlier window's press sent by a second client of that daemon.

**Each new case was seen red by a break of what it holds.** The runs were taken from `apps/desktop`. `<launcher>` is `node scripts/test-in-electron.mjs`, and `<out>` a folder of the phase's scratch directory.

The first five calls break the units: the reading of the route, the offer and its sentences, the merge's sentence, and the words of the two controls.

```
agentic mutate src/shared/uninspected-route.ts --timeout 3600 --replace ' && route.destination === null' '' --replace 'route?.route === "direct" || route?.route === "review"' 'route?.route === "review"' --replace ' || route?.route === "review"' '' --replace ' || Boolean(reviewed)' '' --tests "<launcher> test/pull-request-offer.test.ts test/merge-offer.test.ts --bail 1" --out <out>
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (19.1s)
```

```
agentic mutate src/shared/pull-request-offer.ts --timeout 3600 --replace 'route === "kept" && "offers" in way' '"offers" in way' --replace ' : null, noPress: true };' ' : null };' --replace 'built === false' 'built !== true' --replace 'pullRequest === null ? "open it"' 'pullRequest !== null ? "open it"' --replace 'if (noRecords === true) return `${says} ${NO_RECORDS}`;' '' --replace 'pullRequest === null ? "open" :' 'pullRequest !== null ? "open" :' --replace 'if (item.hotfix) return' 'if (item.hotfix && uninspectedRoute(item) === null) return' --replace 'if (route !== null) return' 'if (route === "direct") return' --tests "<launcher> test/pull-request-offer.test.ts --bail 1" --out <out>
agentic mutate: 8 mutants, 8 red, 0 SURVIVED, 0 with no verdict (27.0s)
```

```
agentic mutate src/shared/merge-offer.ts --timeout 3600 --replace '  if (inspection?.state !== "cleared" && item.hotfix == null && uninspectedRoute(item) !== null) return { is: "refused", why: UNINSPECTED_SAYS };' '' --replace 'inspection?.state !== "cleared" && item.hotfix == null && ' 'item.hotfix == null && ' --replace 'inspection?.state !== "cleared" && item.hotfix == null && ' 'inspection?.state !== "cleared" && ' --tests "<launcher> test/merge-offer.test.ts --bail 1" --out <out>
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (12.4s)
```

```
agentic mutate src/renderer/view/open-pull-request.ts --timeout 3600 --replace ' && offer.noPress === true' ' && offer.says === ""' --replace 'uninspectedRoute(item) !== "direct"' 'uninspectedRoute(item) === null' --replace 'uninspectedRoute(item) !== "direct"' 'item !== null' --tests "<launcher> test/view-open-pull-request.test.ts --bail 1" --out <out>
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (10.8s)
```

```
agentic mutate src/renderer/view/merge-pull-request.ts --timeout 3600 --replace 'refused, wayBack: starts };' 'refused, wayBack: true };' --replace 'wayBack: offer.is === "hotfix" && starts' 'wayBack: offer.is === "hotfix"' --tests "<launcher> test/view-merge-pull-request.test.ts --bail 1" --out <out>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (10.0s)
```

The next three were seen red at the seams: the daemon's press of "Open pull request", the route the press of "Merge" reads, and the button the window hides. The third call was ended by a second mutant that survived.

```
agentic mutate src/shared/pull-request-offer.ts --timeout 3600 --replace 'if (route !== null) return' 'if (route === undefined) return' --tests "<launcher> test/pull-request-press.test.ts --bail 1" --out <out>
red: the cases failed against the mutation (exit 1) (10.1s)
```

```
agentic mutate src/daemon/daemon-merge-pull-request.ts --timeout 3600 --replace '{ ...item, route: listed, inspection' '{ ...item, inspection' --tests "<launcher> test/daemon-merge-pull-request.test.ts -t 'as the lists carry it' --bail 1" --out <out>
red: the cases failed against the mutation (exit 1) (40.6s)
```

```
agentic mutate src/renderer/open-pull-request.ts --timeout 3600 --replace ' || words.label === null;' ';' --replace 'drawWayBack(workItem, words.wayBack)' 'drawWayBack(workItem, true)' --tests "<launcher> test/open-pull-request-view.test.ts -t 'says on the direct route, with no button' --bail 1" --out <out>
agentic mutate: 2 mutants, 1 red, 1 SURVIVED, 0 with no verdict (1201.4s)
```

That mutant shows #66's control on the person's direct route. The work item of the case offered no start then. It now stores a chain that stopped before the work item was declared, over a base that holds the records' place, and the call after it is red:

```
agentic mutate src/renderer/open-pull-request.ts --timeout 7200 --replace 'drawWayBack(workItem, words.wayBack)' 'drawWayBack(workItem, true)' --tests "<launcher> test/open-pull-request-view.test.ts --bail 1" --out <out>
red: the cases failed against the mutation (exit 1) (436.4s)
```

**The shots.** The command of `pnpm --filter @owlery/desktop run screenshots` ran with `OWLERY_SCREENSHOT_DIR` at the scratch directory. Of what it wrote, the views `direct`, `judged-direct` and `reviewed`, in Night watch's dark and light, stand in the work item's `screenshots/`. They are the views of the scene whose section says other words.

Cases that drive another program:

- `apps/desktop/test/open-pull-request-view.test.ts` "says on the direct route, with no button": the first press of the earlier window, at the sentence "Nothing is built", stands on the daemon having read the branch with nothing built, shown reached by `app.until(stands(before))`, since the window draws that sentence from the daemon's lists; the second press stands on the daemon having read the commit, shown reached by `app.until(stands(after))`; each refusal read stands on the daemon's answer, shown reached by `earlier.message("error")` with the press's `requestId`; the reads of the remote's branches and of the calls of `gh` stand on that answer to the second press
- `apps/desktop/test/daemon-merge-pull-request.test.ts` "refuses with the sentence of the route the routing at the head names": the read of the listed route stands on the daemon having read the branch's head, shown reached by the `done` of `readLists` that `pressing` waits for; the read of the refusal and of the calls of `gh` stands on the daemon's answer, shown reached by `press`, which waits for it
- none in `apps/desktop/test/pull-request-offer.test.ts`, `apps/desktop/test/merge-offer.test.ts`, `apps/desktop/test/view-open-pull-request.test.ts`, `apps/desktop/test/view-merge-pull-request.test.ts`, `apps/desktop/test/pull-request-press.test.ts`: functions of the process the case runs in
