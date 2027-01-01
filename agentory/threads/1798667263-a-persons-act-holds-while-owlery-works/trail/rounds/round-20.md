# Review round 20: 1798667263-a-persons-act-holds-while-owlery-works

```aicd
target: f63f462e5cad8672932b9abcfc73face012787b8, fixes b1ff70fa1cbd8a2a46ab692d73c300a6dedb6c1b..f63f462e5cad8672932b9abcfc73face012787b8
```

The round reads the repair of the three sentences the inspection of phase 3 withheld on, with the four small items the same commit takes. The fixes change no code that the app runs: a changelog, a skill's sentence, a comment, two `check:` lines, a test helper and a test file. Each of them holds.

## Findings

None.

## Confirmations

What matched: the three reasons of the inspection.

- `changelog.md:9` and `changelog.md:12` speak of a session that runs the Owl Chain in a pane, and `changelog.md:12` says that one on the direct route follows no later change. Such a pane is opened with the direct head alone (`apps/desktop/src/daemon/pane-chain.ts:146`), and a session whose route became the direct one is told to call the chain command no more (`apps/desktop/src/daemon/chain-command-route.ts:45`).
- `changelog.md:9` says that the session is asked to tell of the new route where its own call waited for the commit. `atRoute` prints `routeChanged` in that case alone.
- The comment of `markedWork` names the one broad gate the repository has.

What matched: the new case of `apps/desktop/test/chain-command-route.test.ts` holds what its name says. The change is stored as the second ask for a turn reaches the keeper, before that turn is given, and the command asks for a change only once it holds the turn, so no speed of either side changes what it meets. The load and the cores are given by the case, so the first run counts as one over its load on every machine. It fails where the kept first run is dropped: the gate then runs three times and passes. `cores` of `routesKept` reaches `turnGiver` and nothing else, and its default is what stood there.

What matched: `apps/desktop/src/daemon/chain/routing.ts:17`. The view's answer is declared as such in two places: `apps/desktop/src/daemon/route-change.ts:257`, where the commit of the change makes the directory, and `apps/desktop/src/daemon/chain-command-setup.ts:55`, where `start` makes it while the change waits.

What matched: `skills/inspection/SKILL.md`, *The route, before the first edit*. `choose-route` reads the daemon's store, which holds a route changed in the view.

What matched: the `check:` lines. `chain-command-route.test.ts` holds what the rule at `docs/architecture.md:552` says of `owed`, `gate`, `body` and `destination`, and what the rule at `:636` says of the call. `daemon-route-commit-asked.test.ts` holds what `:636` says of the daemon: what holds the commit, what does not, and that no chain starts after it. Both editions carry the same lines.

What matched: each other sentence phase 3 adds in the changelog, in both editions of the architecture, in the skill, in the comments and in the messages, read for a session on the direct route and for a turn that ended before the next call. Three were weighed and stand, since nobody would act wrongly on them:

- `changelog.md:10`, "A session that reaches the end is told whether the work item's route now ends at the branch": a session on the direct route is told nothing, and the direct route has no such end to choose.
- `docs/architecture.md:636`, "The call goes on at the new route and prints what changed": a change to the direct route ends the call, whose sentence says that no step is owed there.
- `skills/inspection/SKILL.md`, *The loop*, "Such a call prints `routeChanged`": where Owlery committed the change between two turns no call prints it. The `step` and the `destination` the session then goes by are those of the new route.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed two lines, and none for the new case:

- `paired`, `role-bundle-texts.test.ts:552` with `:580`: both stand. One holds what the skill says of `drops`, the other what it says of a changed route.
- `unreached`, `Keeper` of `chain-command-cases.ts:59`: it stands, as the type of what `changed` and `routesKept` of that file take and give.

Cases that drive another program: none in `apps/desktop/test/chain-command-route.test.ts`, `apps/desktop/test/chain-command-cases.ts`: the command, its socket and its keeper run in the case's own process, and the file the broad gate writes is read once the command has ended

## Nits

| What differs | Location |
|---|---|
| "a session in a pane goes on at the route the person changed it to" says of every session what the changelog now says of one that runs the chain: "a session that runs the Owl Chain in a pane goes on at the route the person changed it to" | `agentory/threads/1798667263-a-persons-act-holds-while-owlery-works/pr.md:3` |
| The row on the direct route gives one reason of two: "since such a pane was opened without the chain command, or its session was told to call it no more" | `agentory/threads/1798667263-a-persons-act-holds-while-owlery-works/gaps.md:57` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the lint and the type check at the target, whose last run, at b01cf55c1, came before the new case | `agentory/threads/1798667263-a-persons-act-holds-while-owlery-works/trail/gate.md` | the orchestrator's broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/chain-command-route.test.ts test/role-bundle-texts.test.ts test/citations.test.ts`, in the clone | exit 0, 66 cases passed, the new one in 1.1 s |
| `node scripts/test-in-electron.mjs test/chain-command-route.test.ts -t "keeps a first run"`, with `before` of `gateAtRoute` as null in the clone | exit 1 at the case's first assertion: the gate passed and was recorded, where the case expects the refusal that names the change |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | exit 0, two lines, each judged above |
