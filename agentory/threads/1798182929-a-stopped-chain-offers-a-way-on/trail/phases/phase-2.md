# Phase 2: 1798182929-a-stopped-chain-offers-a-way-on

## What this phase found

**The `left to the build` row on the shots: 21 views of the scene moved.** Each is committed under `screenshots/` in dark and light, 42 shots, as `night-watch-<appearance>-<view>.png`. Those of 20 views were taken of the source at `551124762`. The fix pass over round 3 then changed one more view, `batch`, and its two shots were taken at `de731b852` by the same command.

| Views | What the foot or the pull request section now shows |
|---|---|
| `build`, `frame`, `find`, `view`, `inspection-alone`, `workflow-edit` | "Continue chain", since the chain stopped. In `workflow-edit` it stands in the head of the edited file too |
| `rename`, `setup-failed`, `tabs`, `tabs-more`, `took` | "First inspection", since the branch holds a build with no verdict |
| `direct`, `judged-direct`, `reviewed` | No button, and the section names no pane, since the route takes no inspection. `direct` says nothing of records |
| `conversations`, `disk-held`, `resume` | No button, and beside "Open pull request" that the chain is running already |
| `batch` | No button, and the section names no pane, since the routing names a crafter and nothing is built |
| `parked`, `usage` | No button, and that the chain waits for the answers to its questions |
| `held` | No button, and that what the chain waits for starts it again |

Each of the 42 shots was opened and read against H1, W17 and W18 of `frame/design.md`, and each shows what the row states.

**How the views were found.** The screenshot run ran twice, once on this work and once on the base `fc2890d8a` in a clone, each in `apps/desktop`:

```
OWLERY_SCREENSHOTS=1 OWLERY_SCREENSHOT_THEMES=night-watch OWLERY_SCREENSHOT_DIR=<scratch> pnpm run screenshots
```

Each run passed its 3 cases and wrote 210 shots. A comparison of the pixels of each pair named the views that differ. Most differ only in a time, a hash or a cursor, which a second run of one tree moves too, and those are not committed.

**One theme was taken.** The run took `night-watch` in dark and light. The button and the sentences are drawn from the tokens every theme sets, and no style changed in this work, so the other themes are not looked at. Judged against `docs/design.md`.

**The drawing, `user-flow.md`, stands before the verifying round.** The orchestrator asked for it in this spawn, so that the round reads it. It was drawn from `inspectionOffer`, `pullRequestOffer` and `mergeOffer`.

**The account of the search.** The pictures and the drawing change no rule. The searches for the sentences the fix pass changed ran at the commit of the shots:

```
git grep -n -E 'New inspection|First inspection|offers no inspection|새 검수나 첫 검수|검수를 내놓' -- . ':(exclude)agentory/threads'
git grep -n -i -E 'takes the inspection through its chain|패인이 그 체인으로' -- . ':(exclude)agentory/threads'
git grep -n -E 'goes on once the work|and the chain goes on\.|Once the work is built' -- . ':(exclude)agentory/threads'
git grep -n -E 'records have to be set up|기록을 먼저 설정|NO_INSPECTION_SAYS' -- . ':(exclude)agentory/threads'
```

Each line they print outside the cases is the rule, a comment of it or its policy, and holds. Three items of `changelog.md` were narrowed on the last read against the code: "First inspection" to a route that takes an inspection, the item on a waiting chain to one that runs too, and the records' sentence to where "Open pull request" or "Merge" waits for an inspection, since a hotfix branch and a draft say something else.
