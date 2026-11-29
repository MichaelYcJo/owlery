# Phase 2: 1795920314-an-owl-chain-pane-asks-the-route

## What this phase found

1. **The frame holds against the tree at `39fddaaa`, the fold commit the phase began at, with the departures below (read).** `chain-command.ts#here`, `#start`, `#ask`, `#turnSocket`, `turn-socket.ts#TurnServer.accept`, `main.ts`'s `TurnServer.listen`, `daemon.ts#stageTold`, `#paneRoute`, `#chainDirectory` and `#mergeBase`, `repositories.ts#StoredRoute`, `#isStoredRoute`, `#addWorkItem` and `hooks.ts#paneCommands` stand as `frame/plan.md` *Technical context* names them. `accept` dispatches by the kind of the first line, `askOf` first and `stageLineOf` after it, which is the premise *Alternatives considered* row 12 keeps the socket on. The route lines are read between the two.

2. **Departure: a `keep-route` line carries its `route` and `destination` as the line held them, typed `unknown`, and not as `RouteName` and `DestinationChoice | null` as `frame/design.md` *The turn socket's route lines* types them.** The socket checks only the kind and the folder. `Daemon#routeKept` reads the choice through `isRouteChoice`, so its sentence for a choice that names no route is reachable from a line. Typed as the design writes it, the socket would have to refuse such a line itself, with a sentence of its own. Judged against `frame/design.md` *The sentences*, the row of `routeKept`, a choice that does not read.

3. **The daemon's answer is the exported type `StoredAnswer`, `RouteChoice & { answered: string; in: "form" | "pane" }`, which `RouteReply.stands` holds as the design gives it.** A server given no `RouteKeeper` answers each route line with `{ is: "refused", why: NO_ROUTES_SAYS }`, "This daemon of Owlery keeps no route on its turn socket." The design names that case and gives it no sentence. A socket that closes with no answer, as a daemon of an earlier build does, an answer that does not read, and no answer within `ROUTE_LINE_WAIT_MS` (5 s) each read as no daemon (`turn-socket.ts#askRoute`).

4. **`routeAsked` refuses a folder of no work item with the sentence the design gives `routeKept`, and `route` passes that refusal on.** The design gives `routeAsked` no refusal. `start` reads a refusal, no daemon and no stored route alike, as no route, and writes today's text. So a worktree that Owlery does not keep starts as before routes were offered. Judged against `frame/design.md` *User scenarios* row 6, "Given no daemon and no variable, `start` writes today's text".

5. **`start` reads the route after `here`, through `routeStanding`, so its refusals of `OWLERY_ROUTE` come after the refusals of `here`.** At `39fddaaa` they came before. No case runs both refusals at once, and the sentences are unchanged.

6. **`route` reads a `routing.md` that names the branch through `chain.ts#routeChoiceOf`, which this phase moved out of `inspection-state.ts#routeAt` unchanged.** `routeAt` now calls it. Since a route left to the orchestrator writes the whole Owl Chain's rows, `route` prints `"whole"` for such a routing, as `routeAt` gives `WorkItem.route` at `39fddaaa`. `route` reads the routing as the worktree holds it, as `ask` does, committed or not.

7. **The sentences the design does not give.** Where `--answer` names no route's label, two routes' labels or two destinations' labels, `route` refuses with one sentence, which quotes the labels given: "`route --answer` takes one route's label and at most one label of where the run ends, as `route` printed them, and was given …". The "a route stands" sentence names the route's label alone. `chain-command.ts` refuses with it where a routing or `OWLERY_ROUTE` stands, and `routeKept` refuses with it where the store holds one. `RepositoryStore#answerRoute` answers `false` for an id of no work item too, where `setWorkItem` answers `undefined`. The design's signature is `boolean`.

8. **The four refusals of `daemon.ts#mergeBase` read "Open the pull request" from `DESTINATION_LABELS`, as `frame/plan.md` *Judgments of the run* row 2 asks, and each was seen red (executed).** At `39fddaaa` no case pinned two of them, the work item that would start from no branch and the default branch Owlery cannot tell. The case `refuses a merge where the work item would start from no branch, and where Owlery cannot tell the repository's default branch …` of `daemon-work-items.test.ts` now pins both. The second is reached only where the patterns leave out `~DEFAULT_BRANCH`, since that pattern reads as every branch while the default branch is unknown (`shared/protocol.ts#matchesBranch`).
   - With the literal refusals still in `daemon.ts`, the command was `agentic mutate src/shared/protocol.ts --replace '{ "pull-request": "Open the pull request",' '{ "pull-request": "Open a pull request",'`, over the two cases. It printed `SURVIVED`, so the refusals did not read the constant then.
   - After the change, the same command printed `red`, with both cases failing.
   - Then each refusal alone took `${DESTINATION_LABELS.stop}` in place of its label, in four runs of `agentic mutate src/daemon/daemon.ts`. Each printed `red`, and its failing line quotes that refusal's message with "Stop at the branch".

9. **Each new case was seen red against the source at `39fddaaa` (executed).** The source of this phase was stashed (`git stash push -- apps/desktop/src`) with the new cases in place.
   - `chain-command.test.ts`, `repositories.test.ts` and `hooks.test.ts`, run in one command over the new cases, exited 1, with `Tests  9 failed | 105 skipped (114)`. The failing lines were "The chain command has no subcommand route.", `store.answerRoute is not a function`, the routing without the pane's lines, and `OWLERY_ROUTE` without `in`.
   - `daemon-work-items.test.ts` exited 1, with `Tests  2 failed | 120 skipped (122)`, on `d.routeAsked is not a function` and `d.routeKept is not a function`.
   - After `git stash pop` the same runs exited 0.
   - Three cases were added after the build commit, and each was seen red only through a break of its guard (item 10): the socket that gives no readable answer, the daemon's chain start from a pane's route, and the choice that names no route where a route stands.

10. **`agentic mutate` over each file that adds behaviour, at `54e10534` (executed).**
    - `chain-command.ts`, 11 breaks: `11 mutants, 11 red, 0 SURVIVED, 0 with no verdict`. The breaks hit the label of the two routes outside IADD, the branch under the review alone, the form's default destination, the count of destinations, a pane's `from`, the refusal where a route stands, the refusal with no daemon (twice), the routing's read, the direct sentence and `start`'s reading of the stored route.
    - `turn-socket.ts`, 6 breaks: `6 mutants, 6 red`. The breaks hit the dispatch of `keep-route`, the refusal of a server with no keeper, the check of `in` and of the choice in a reply, a refusal with no sentence, and the client's reading of the reply.
    - `repositories.ts`, 5 breaks: `5 mutants, 5 red`.
    - `hooks.ts`, 1 break: `red`.
    - `daemon.ts`, 7 breaks: the first run printed `7 mutants, 6 red, 1 SURVIVED`. The break that survived deleted `routeKept`'s `isRouteChoice` check, which `answerRoute`'s own check then answered with the same sentence. Commit `54e10534` adds the case where a choice that names no route meets a stored route, and the same break then printed `red`.
    - The run for `chain-command.ts` first printed `no baseline`. The case for a socket that gives no answer timed out, because it awaited `server.close`, whose callback never came after the server had ended a connection with `socket.end`. A probe in the scratch directory, `test_tmp_route_probe.mjs`, ran once and showed it. Commit `ad50a3e3` serves the case from one server and does not await its close.

11. **The phase boundary set, at `54e10534`, each command from `apps/desktop` with `ELECTRON_OVERRIDE_DIST_PATH` (executed).**
    - `node scripts/test-in-electron.mjs test/chain-command.test.ts test/repositories.test.ts test/hooks.test.ts`: exit 0, with `Test Files  3 passed (3)` and `Tests  115 passed (115)`.
    - Each of the following ran alone:
      - `test/daemon-work-items.test.ts`: exit 0, 123 passed.
      - `test/daemon-inbox.test.ts`: exit 0, 106 passed.
      - `test/heavy-run.test.ts`: exit 0, 11 passed.
      - `test/gate.test.ts`: exit 0, 18 passed.
    - The cell does not name the following files, which read a path this phase changed:
      - `test/pane-chain.test.ts test/inspection-state.test.ts test/machine-turns.test.ts` in one command: exit 0, 33 passed.
      - `test/chain.test.ts` alone: exit 0, 113 passed.
    - From the repository's top, `node scripts/documents-check.mjs` exit 0: "The documents' leg passed: 8 documents, each with its Korean twin."
    - The typecheck ran through `tsconfig.json` in the scratch directory, over the nine changed source files and the four changed test files, and exited 0.

12. **`docs/architecture.md` line 167 and its Korean edition now say that the person gives `OWLERY_ROUTE`'s answer in the form or in a pane, and that a pane's answer holds `"in":"pane"`.** The orchestrator asked for this in the phase that changes `hooks.ts`. The paragraph of line 325, which says what `start` reads, still names `OWLERY_ROUTE` alone. It stays for phase 3, where `frame/design.md` *Scope* item 5 rewrites the chain command's paragraph.
