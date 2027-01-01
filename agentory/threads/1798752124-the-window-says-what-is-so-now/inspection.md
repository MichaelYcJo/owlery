# Inspection: 1798752124-the-window-says-what-is-so-now

The audit covers phase 2 of `frame/plan.md` *Phases*, which the pull request that closes #2192 carries alone. The claims were run again at 2c0b946e7, after which the branch changed no path outside the work item's records.

## Claims re-run

Each `agentic mutate` ran in `apps/desktop` of a clone of the branch, with `--tests "node scripts/test-in-electron.mjs --project logic --bail 1 <file>"`.

| Claim | Source | Command | Result |
|---|---|---|---|
| The cases notice each break of the look in the main process | `trail/phases/phase-2.md`, *Mutation claims*, and `trail/rounds/round-1.md`, finding 2 | `agentic mutate src/main/daemon-look.ts` with 4 breaks over `test/daemon-look.test.ts`: the newest load alone counts; null while an end is under way; the process that took the ended one's place; the words of a quit the process did not hear | holds: 4 red |
| The cases notice each break of the page's connection | `trail/phases/phase-2.md`, *Mutation claims* | `agentic mutate src/renderer/connect.ts` with 4 breaks over `test/connect.test.ts`: what is no daemon is closed; one that opened and closed is tried again at the next look; one connection for one address; the look ends once a daemon is found | holds: 4 red |
| The cases notice each break of what the control tells the look | `trail/phases/phase-2.md`, *Mutation claims* | `agentic mutate src/main/daemon-control.ts` with 2 breaks over `test/daemon-look.test.ts`: a restart counts as an end under way; the reason of the last quit is kept | holds: 2 red |
| The case holds both endings of the sentence that offers the end by force | `trail/rounds/round-2.md`, finding 1 | `agentic mutate src/renderer/view/removal.ts` with the two endings swapped, over `test/view-removal.test.ts -t daemonSilent` | holds: red |
| `renderer.ts#connect` is gone, and no sentence says that the window asks for the process once | `frame/design.md`, *Removes*, first row, and R1 | R1's `git grep`, and `git grep -n "function connect" -- apps/desktop/src` | holds: R1's search prints the head of `daemon-control.ts`, which names the look, and the sentence of the load's request, which stands |
| The documents pass their check | `trail/phases/phase-2.md`, *What ran* | `node scripts/documents-check.mjs` | holds: exit 0 |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| #2192: after a failed start the window connects by itself once the process answers | `apps/desktop/src/renderer/connect.ts#look`, `apps/desktop/src/main/daemon-look.ts#again` | holds |
| #2192: the status line goes | `apps/desktop/src/renderer/connect.ts#look`, which clears it at the daemon's `ready` | holds |
| #2192: the search for a process that answers stops nothing and starts no second one | `apps/desktop/src/main/daemon-look.ts#again`, which reads the run folder and whether a process exists, and calls neither the control's start nor its stop | holds |
| #2192, the comment of 2026-12-30: a page refused during a complete quit is told how that quit ended where Owlery did not quit | `apps/desktop/src/main/daemon-control.ts#daemonControl`, `unquit`, and `apps/desktop/src/main/daemon-look.ts#daemonLook` | holds, also where the load before it fails later |
| The release note says what HEAD does | `changelog.md`, read whole against the same files and `apps/desktop/src/renderer/view/removal.ts#daemonSilent` | holds |

## Notes

No note.

```aicd
target: 7d878db46db51c3bba5276d6d24683914814e59b against a0b87d113f9cdd772c26ddeda4b100a8d4dcffa4
Verdict: cleared
```
