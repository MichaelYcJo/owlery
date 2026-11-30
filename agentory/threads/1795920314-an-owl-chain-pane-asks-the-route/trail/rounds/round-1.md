# Review round 1: 1795920314-an-owl-chain-pane-asks-the-route

```iadd
target: 616ae261 against origin/release/v0.3.0
```

This is the first round, so no earlier round's coordinates are carried. Each fact below was established at the target. The diff was read against `5467eda3`, which `git merge-base HEAD origin/release/v0.3.0` printed and which is the second parent of the merge `58a8fd78`. The round ran in the branch's worktree that the spawn prompt names, and changed nothing in it but this record. The unit suite as a whole, the built-app suite, the typecheck of the whole project and the broad gate are `unverified`, and the orchestrator answers them at the broad run.

## Findings

### 1. The skill tells the session to pass every label the person chose, and `route` refuses the group's label even where the person also chose a label of `apart`

```iadd
severity: should
location: `apps/desktop/src/daemon/chain-command.ts:463-474`, `apps/desktop/role-bundle/skills/inspection/SKILL.md:38-42`, `apps/desktop/test/chain-command.test.ts:733`, `agentory/threads/1795920314-an-owl-chain-pane-asks-the-route/frame/design.md:132`
evidence: read `apps/desktop/src/daemon/chain-command.ts:463-485`, `apps/desktop/role-bundle/skills/inspection/SKILL.md:38-44`, `apps/desktop/test/chain-command.test.ts:733`, `apps/desktop/test/role-bundle.test.ts:206`; executed `git grep -n -F "for each label the person chose" -- apps docs agentory/threads/1795920314-an-owl-chain-pane-asks-the-route` and `grep -n "APART_LABEL\|Review only, or direct" apps/desktop/test/chain-command.test.ts`
```

Why it matters: a person who wants the review alone or the direct route answers three options. In the first call they choose "Review only, or direct", the group's option, and a destination, and in the `apart` call they choose the route. The skill then says: "run `route` with `--answer <label>` for each label the person chose, as it was printed, and with no other label" (`SKILL.md:41-42`). The group's label is one the person chose, and `route` printed it among its options. But `choiceOf` refuses that label wherever it stands, before it reads the others (`chain-command.ts:474`). Its sentence tells the session to "Put the call `apart` names, and pass the label the person chose there". The session has already put that call. A session that reads the sentence as written puts `apart` again, and the person is asked a second time. A session that reads it loosely drops the group's label and passes the rest. Neither reading is the one the skill gives. The design says `--answer` "takes a route's label once and a destination's label at most once" (`design.md:132`), and it does not say what the group's label does beside them. The one case that passes the group's label passes it alone (`chain-command.test.ts:733`), so no case holds the call the skill describes. The search on the skill's words printed `SKILL.md:41` and its pin `role-bundle.test.ts:206`, and no other statement. This search on the fact's words is a sample under contract rules 12 and 19.

The fix below keeps the skill's sentence and its pin. `route` reads the group's label as no label where a label of `apart` stands beside it, and still refuses it alone. A fix pass that rewords the skill instead also owes `role-bundle.test.ts:206` and the refusal's sentence.

```ts
// apps/desktop/src/daemon/chain-command.ts, choiceOf. The docstring's line 463 reads:
//  * It throws a `Refusal` for the label of the two routes outside IADD given
//  * without a label of `apart`, for a label `route` did not print, and for
//  * labels that name no route, two routes or two destinations.
function choiceOf(labels: readonly string[]): RouteChoice {
  const destinations = Object.entries(DESTINATION_LABELS) as [Exclude<DestinationChoice, "merge">, string][];
  const { ask, apart } = routeQuestions();
  const printed = [...ask.questions, ...apart.questions].flatMap(({ options }) => options.map(({ label }) => label));
  // The person who chose the group's option then chose one of `apart`'s, and the skill passes both.
  const apartLabels = apart.questions.flatMap(({ options }) => options.map(({ label }) => label));
  const withApart = labels.some((label) => apartLabels.includes(label));
  const routes: RouteName[] = [];
  const ends: DestinationChoice[] = [];
  for (const label of labels) {
    if (label === APART_LABEL) {
      if (withApart) continue;
      throw new Refusal(`"${APART_LABEL}" names two routes. Put the call \`apart\` names, and pass the label the person chose there.`);
    }
    // ... the rest of the loop and the function as they stand
  }
}
```

```markdown
apps/desktop/test/chain-command.test.ts, the case "keeps the labels the person chose ... (scenario 4)": one more answer,
the group's label, a destination and "Review only" in that order, which keeps the review alone with the branch,
as the case's other answers are held. The refusal at line 733 stays as it is: the group's label alone is refused.

agentory/threads/1795920314-an-owl-chain-pane-asks-the-route/frame/design.md:132, after "in either order.":
The group's label "Review only, or direct" passed beside a label of `apart` is read as no label, and passed without one it is refused.
```

```iadd
verdict: fixed 256d0736
answer: `choiceOf` now reads the group's label as no label where a label of `apart` stands beside it, and still refuses it alone, as the paste-ready fix gives it, with the docstring's sentence on the refusal rewritten. The skill's sentence and its pin `role-bundle.test.ts:206` stay. The case "keeps the labels the person chose" of `chain-command.test.ts` gains two answers, the group's label, "Stop at the branch" and "Review only", and "Direct, no records" with the group's label after it. It failed against `choiceOf` as `d9c2d6b2` holds it, with the group's refusal (executed, exit 1, `1 failed | 1 passed | 38 skipped`), and passes at `256d0736`. `agentic mutate` over the two new lines first printed `2 mutants, 1 red, 1 SURVIVED`. A `withApart` that read any second label survived, so `dabd8a76` adds the refusal of the group's label beside a destination's and no label of `apart` to the refusals' case, and the same run then printed `2 mutants, 2 red, 0 SURVIVED, 0 with no verdict` (executed). `df3227ac` rewrites `route`'s docstring, which said `--answer` is "given once or twice", to "given once for each label the person chose". The frame's sentence at `frame/design.md:132` is not written here: the crafter does not write `frame/design.md`, and the orchestrator folds it. The evidence's search, `git grep -n -F "for each label the person chose" -- apps docs agentory/threads/1795920314-an-owl-chain-pane-asks-the-route`, run again after `df3227ac`, prints `role-bundle.test.ts:206`, the pin that stays, and two lines of this record. The skill's sentence wraps between "person" and "chose", so the search does not print it. Narrow set after the fix, each from `apps/desktop` with `ELECTRON_OVERRIDE_DIST_PATH` set to `…/electron/dist/Electron.app/Contents/MacOS` (executed): `chain-command.test.ts pane-chain.test.ts hooks.test.ts` in one command, 76 passed; `repositories.test.ts`, 49 passed; `OWLERY_BACKGROUND=1 … role-bundle.test.ts` alone, 27 passed. Phase 1's search with `keep-1.txt` printed nothing, with exit 0, and the typecheck of `chain-command.ts` and its test with their imports exited 0.
```

### 2. The design names the turn socket's route lines `RouteAsk`, and the code names them `RouteLine` and their handler `RouteKeeper`

```iadd
severity: should
location: `agentory/threads/1795920314-an-owl-chain-pane-asks-the-route/frame/design.md:137-139`
evidence: executed `git grep -n "RouteAsk\|RouteLine\|RouteKeeper" -- agentory/threads/1795920314-an-owl-chain-pane-asks-the-route apps/desktop/src docs`; read `apps/desktop/src/daemon/turn-socket.ts:175-187`, `apps/desktop/src/daemon/turn-socket.ts:259`
```

Why it matters: *Data & interfaces* *The turn socket's route lines* states the interface of this work's code, so it is read against the target. Its type is `RouteAsk` (`design.md:137`), and the signature of `TurnServer.listen` takes `routes?: { asked(folder: string): RouteReply; kept(ask: Extract<RouteAsk, ...>) }` (`design.md:139`). The code exports `RouteLine` (`turn-socket.ts:175`) and the interface `RouteKeeper` (`turn-socket.ts:184-187`), and `listen` takes `routes?: RouteKeeper` (`turn-socket.ts:259`). The fold of `616ae261` rewrote line 137's values to `unknown` and left the name. A reader who opens the code by the design's name finds nothing: the search printed `RouteAsk` at `design.md:137` and `:139` alone, and no record names `RouteLine` or `RouteKeeper`. This search on the names is a sample under contract rules 12 and 19.

```ts
// agentory/threads/1795920314-an-owl-chain-pane-asks-the-route/frame/design.md:137-139, replaced whole:
type RouteLine = { is: "route"; folder: string } | { is: "keep-route"; folder: string; route: unknown; destination: unknown }; // the socket passes the values unread, and `routeKept` refuses a choice that does not read
type RouteReply = { is: "route"; stands: (RouteChoice & { answered: string; in: "form" | "pane" }) | null } | { is: "refused"; why: string };
// TurnServer.listen(socketPath, giver, told, routes?: RouteKeeper), where RouteKeeper is { asked(folder: string): RouteReply; kept(line: Extract<RouteLine, { is: "keep-route" }>): RouteReply }
```

```iadd
verdict: fixed fb839cf4
location: `agentory/threads/1795920314-an-owl-chain-pane-asks-the-route/frame/design.md:137-139`
answer: the orchestrator's fold replaces `RouteAsk` with the code's `RouteLine` and names the handler `RouteKeeper`, as the paste-ready text gives them (`turn-socket.ts:175`). The same fold writes finding 1's frame sentence after "in either order." at `frame/design.md:132`, and rewrites *Scope* item 2's "given once or twice" to "given once for each label the person chose". `git grep -n RouteAsk -- agentory/threads/1795920314-an-owl-chain-pane-asks-the-route/frame` prints nothing.
```

### 3. The closing memo states what another work item changes and predicts the merge that brings it, a state no commit of this branch changes

```iadd
severity: should
location: `agentory/threads/1795920314-an-owl-chain-pane-asks-the-route/gaps.md:16`
evidence: executed `git grep -n -F "#222 changes" -- agentory/threads/1795920314-an-owl-chain-pane-asks-the-route`; read `agentory/threads/1795920314-an-owl-chain-pane-asks-the-route/gaps.md:16`, `agentory/threads/1795920314-an-owl-chain-pane-asks-the-route/frame/plan.md:59`, `agentory/threads/1795920314-an-owl-chain-pane-asks-the-route/frame/plan.md:71`
```

Why it matters: *Not done* says "#222 changes `view.ts`, so the merge that brings #222 here is the place to reword it if the orchestrator wants it gone". What another work item changes, and which merge comes next, is a state outside this branch, which contract rule 19's third paragraph holds. Another pull request's merge, a reframe of #222 or a change of the merge order makes the sentence false with no commit on this branch, and no round would read it again. The orchestrator acts on *Not done*, so a stale sentence there sends it to a merge that may not come. The search printed this line and `trail/phases/phase-3.md:15`. The phase record is the history of its phase, and it stays. `frame/plan.md:59` and `frame/plan.md:71` name #222 under the date they were read, as the overlap table and the judgments table hold them, and they stay too. This search on the fact's words is a sample under contract rules 12 and 19.

```markdown
agentory/threads/1795920314-an-owl-chain-pane-asks-the-route/gaps.md:16, replaced whole:

Phase 3 leaves the docstring of `view.ts#routeFields` quoting "Open the pull request" and "Stop at the branch" in prose, at lines 3564, 3565 and 3571 of `a22df1c2`. It describes what the form offers, and no case and no search reads it. So this work leaves it, and a later change of `routeFields` rewords it where the orchestrator wants the quotes gone.
```

```iadd
verdict: fixed 5f587499
answer: `gaps.md:16` is replaced whole with the paste-ready sentence, which names no other work item and no merge. The evidence's search, `git grep -n -F "#222 changes" -- agentory/threads/1795920314-an-owl-chain-pane-asks-the-route`, run again after the fix, prints `frame/plan.md:59`, `trail/phases/phase-3.md:15`, and two lines of this record. The finding gives each of them standing: the overlap table and the phase record are dated to their reading, and this record holds the finding. `5f587499` also writes the work item's `changelog.md`, which the last phase owed and did not write.
```

## Confirmations

What matched: the five lines of `frame/keep-1.txt` are the only lines of `apps/desktop/src` and `apps/desktop/role-bundle` that quote a route's label. Phase 1's search, run from the repository's top at the target, printed nothing and exited 0 (executed). `ROUTE_OPTIONS` stands at `apps/desktop/src/shared/protocol.ts:283-289` with the five lines unchanged from `view.ts` at `5467eda3`. `DESTINATION_LABELS` stands at `protocol.ts:292`, and `renderer/renderer.ts`, `renderer/view.ts`, `daemon/chain.ts`, `daemon/chain-command.ts` and `daemon/daemon.ts` read the labels from there (read).

What matched: `chain.ts#routeQuestions` builds the three questions of *Data & interfaces* *The pane's question* with the headers, questions, options and descriptions the table gives, and every question has `multiSelect: false` (read, `apps/desktop/src/daemon/chain.ts:732-756`). The two quoted route names of the "Done" question come from `ROUTE_OPTIONS`, as `trail/phases/phase-1.md` item 3 claims.

What matched: `routingText` writes the pane's answered line and *Why this way* as *The sentences* gives them, for a route left to the orchestrator and for the others, and the form's lines stay as they were (read, `chain.ts:785-792`). `routeAnswerOf` reads `in` as `trail/phases/phase-1.md` item 2 claims: `pane` gives `in: "pane"`, absent or `form` gives no `in`, and any other value gives null (read, `chain.ts:851-859`).

What matched: `Daemon#routeKept` refuses a folder of no work item, a choice `isRouteChoice` refuses, the merge, and a work item that stores a route, each with its sentence of *The sentences*. It stores through `RepositoryStore#answerRoute` with `in` `pane`, sends the inbox, and answers with `routeAsked` (read, `apps/desktop/src/daemon/daemon.ts:3334-3371`). `answerRoute` refuses the merge as well (read, `apps/desktop/src/daemon/repositories.ts:432-438`), so `owesMerge` (`daemon.ts:4926-4928`) reads no merge a pane gave. A stored route that an earlier build wrote reads with no `in`, since `isStoredRoute` takes `in` absent or `pane` (read, `repositories.ts:95-98`).

What matched: `start` reads the route through `routeStanding` after `here`, refuses the direct route from either source, and writes today's text where no daemon answers or the daemon refuses, as `trail/phases/phase-2.md` items 4 and 5 claim (read, `chain-command.ts:420-431`, `chain-command.ts:557-563`). `ask` reads the route through the same reader where HEAD names no branch and where no directory or two name it, and refuses only under a route left to the orchestrator, with the sentence of *The sentences* (read, `chain-command.ts:796-811`). Where one directory names the branch its routing decides as before.

What matched: `paneHead` holds the fourth paragraph of *Data & interfaces* *The head's fourth paragraph* word for word (read, `apps/desktop/src/daemon/pane-chain.ts:53`). `directHead` and `route --answer` print one sentence, `DIRECT_SAYS` (read, `pane-chain.ts:64-69`). The skill's section *The route, before the first edit* names no route's label and no hint, and the bundle's `README.md` states the new reading of `ask` (read).

What matched: `docs/iadd.md`, `docs/architecture.md` and `docs/product.md` carry the sentences of *Scope* item 5, and the Korean editions carry the same changes (read, by `git diff --word-diff`). `node scripts/documents-check.mjs`, run from the repository's top, printed "The documents' leg passed: 8 documents, each with its Korean twin." and exited 0 (executed).

What matched: the three changed files of the layer `process`, `test/chain-command.test.ts`, `test/hooks.test.ts` and `test/pane-chain.test.ts`, passed in one command at the target: 3 files and 76 cases, exit 0 (executed). This round ran no file of the layer `pty` or `logic`.

**`role-bundle.test.ts`, run alone once at the target.** The target `616ae261` differs from `a22df1c2` only in the work item's records: `git diff --stat a22df1c2..HEAD` names `frame/design.md`, `frame/plan.md`, `gaps.md` and `trail/phases/phase-3.md` alone. So this run reads the code and the bundle the two failures were read at. The file passed whole: `Test Files  1 passed (1)`, `Tests  27 passed (27)`, exit 0, in 4.49 s (executed). The two stop cases, the CLI notice at 1158 ms and the unreadable `repositories.json` at 716 ms, passed among them. The load averages were 6.73, 16.71 and 20.81 when the run started. This supports the crafter's reading that the failures at `a22df1c2` came from the loaded machine and not from the README sentence. One run of a timing case does not prove it: the gate's run of the file answers it, and `gaps.md`'s phase 3 row stays with the orchestrator. The command the spawn prompt gave, with `ELECTRON_OVERRIDE_DIST_PATH` set to Electron's `dist` folder, ran no test in this worktree: *Probes* says why. The run above set the variable to `dist/Electron.app/Contents/MacOS`, the form `frame/plan.md`'s phase 1 *Verified by* cell gives.

**Phase 2's commits and `role-bundle.test.ts`.** Five commits of the branch hold a tree whose first case of `role-bundle.test.ts` fails: `bbd413d1`, `a860b621`, `ad50a3e3`, `54e10534` and `97575f6e`. That case requires the skill to name each subcommand of `SUBCOMMANDS` but `ask` and `run` (`apps/desktop/test/role-bundle.test.ts:108`). `bbd413d1` adds `route` to `SUBCOMMANDS`, and the skill first names `` `route` `` at `2a78f7b8` (executed: `git show <commit>:<path> | grep -c` over both files at each commit from `39fddaaa` to `2a78f7b8`). That the case fails at those commits is read from the assertion and not run. So yes, the branch holds commits that do not hold. No such commit reaches the release branch, since a release's pull requests merge by squash and each work item is one commit there (`docs/roadmap.md:100`). The target holds, by the run above. The cause is phase 2's *Verified by* cell (`frame/plan.md:46`), which named no file that reads `SUBCOMMANDS`, while `docs/testing.md` *The runs of a work item* has a phase run "the files that read what they changed". `trail/phases/phase-3.md` item 5 states it, and nothing is left for a fix pass to change in the code, so this round opens no finding on it. `gaps.md`'s phase 2 row still holds the built-app suite at `54e10534` as not verified, though phase 3 item 5 has read it red there and `2a78f7b8` closed it. The orchestrator can read that row together with phase 3 item 5.

Two smaller things, which this round opens no finding for. First, the sentence that a route stands has two copies. One is `chain-command.ts#standsSays` (`chain-command.ts:453-455`). The other is inline in `Daemon#routeKept` (`daemon.ts:3367`). The lookup of a route's label from `ROUTE_OPTIONS` is also written three times, at `chain.ts:692`, `chain-command.ts:450` and `daemon.ts:3367`. An edit of one copy of the sentence leaves the other. Second, the case of `daemon-work-items.test.ts` that holds the refusals of `mergeBase` names itself "(scenario 6)", but *User scenarios* row 6 is `start` writing a pane's route. Its fact comes from `frame/plan.md` *Judgments of the run* row 2.

## Not judged

| What | Location | Who answers |
|---|---|---|
| What the session does where the person declines the route question, by Escape or by Claude Code's own "Other" option. *The flow, against the tools of every day* says a person who presses Escape "is asked nothing more, and the work goes the whole Owl Chain". The skill's section says nothing of a declined or free answer, and `route --answer` refuses a label it did not print. What a model does with that is a run in a real pane | `apps/desktop/role-bundle/skills/inspection/SKILL.md:28-53`, `agentory/threads/1795920314-an-owl-chain-pane-asks-the-route/frame/design.md:49` | the orchestrator, in the built app with `frame/questions.md` Q3 |
| `main.ts` passes `Daemon#routeAsked` and `#routeKept` to `TurnServer.listen`, and no case starts `main.ts`. Read: the wiring matches `RouteKeeper`'s signature. Not run | `apps/desktop/src/daemon/main.ts:106` | the orchestrator, with `gaps.md`'s row on it |
| The unit suite as a whole, the built-app suite, the typecheck of the whole project and the broad gate at the target, `unverified` | the repository | the orchestrator, at the broad run |
| The files of the layers `pty` and `logic` the diff changes, which this round did not run: `chain.test.ts`, `daemon-work-items.test.ts`, `repositories.test.ts`, `view.test.ts`, and the built-app `work-item-form.test.ts` | `apps/desktop/test/` | the orchestrator, at the broad run |

## Probes

| Command | Result |
|---|---|
| From `apps/desktop`: `OWLERY_BACKGROUND=1 ELECTRON_OVERRIDE_DIST_PATH=<the main checkout>/node_modules/.pnpm/electron@45.3.3/node_modules/electron/dist node scripts/test-in-electron.mjs test/role-bundle.test.ts` | Exit 1 with nothing printed, and no test ran. With the variable set, `require("electron")` gives `<variable>/<path.txt>` or `<variable>/electron` (`apps/desktop/node_modules/electron/index.js:30-31`). The worktree's Electron holds no `path.txt`, and `dist/electron` does not exist, so the runner's `spawnSync` started nothing and returned status 1 |
| From `apps/desktop`: the same command with the variable set to `.../electron/dist/Electron.app/Contents/MacOS` | `Test Files  1 passed (1)`, `Tests  27 passed (27)`, exit 0, 4.49 s, at `616ae261` |
| From `apps/desktop`: `ELECTRON_OVERRIDE_DIST_PATH=.../electron/dist/Electron.app/Contents/MacOS node scripts/test-in-electron.mjs test/chain-command.test.ts test/hooks.test.ts test/pane-chain.test.ts` | `Test Files  3 passed (3)`, `Tests  76 passed (76)`, exit 0 |
| From the repository's top: phase 1's search with `frame/keep-1.txt`, as `frame/plan.md:45` gives it | Nothing printed, exit 0 |
| From the repository's top: `node scripts/documents-check.mjs` | "The documents' leg passed: 8 documents, each with its Korean twin.", exit 0 |
| For each commit from `39fddaaa` to `2a78f7b8`: `git show <commit>:apps/desktop/src/daemon/chain-command.ts \| grep -c '"owed", "route"'` and `git show <commit>:apps/desktop/role-bundle/skills/inspection/SKILL.md \| grep -c` on `` `route` `` | `SUBCOMMANDS` holds `route` from `bbd413d1` on. The skill names `` `route` `` first at `2a78f7b8`, with 3 lines, and 0 at each commit before it |
