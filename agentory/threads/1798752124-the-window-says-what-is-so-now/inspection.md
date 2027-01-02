# Inspection: 1798752124-the-window-says-what-is-so-now

The audit covers phase 2 of `frame/plan.md` *Phases*, which the pull request that closes #2192 carries alone. It was taken again over the merge of release 0.24.0, 5488f42de, at c81259e1a, after which b8a796ef3 changed `trail/gate.md` alone.

## Claims re-run

Each `agentic mutate` ran in `apps/desktop` of a clone of the branch, with `--tests "node scripts/test-in-electron.mjs --project logic --bail 1 <file>"`. Each built-app run is `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs --project app <file>` there. The two breaks of `apps/desktop/src/main/main.ts` that `trail/phases/phase-2.md` and `trail/rounds/round-1.md` record as red in the built app were not repeated.

| Claim | Source | Command | Result |
|---|---|---|---|
| The cases notice each break of the look in the main process | `trail/phases/phase-2.md`, *Mutation claims*, and `trail/rounds/round-1.md`, finding 2 | `agentic mutate src/main/daemon-look.ts` with 5 breaks over `test/daemon-look.test.ts`: the newest load alone counts; null while an end is under way; the process that took the ended one's place; the words of a quit the process did not hear; which page a quit refused | holds: 5 red, each at the case of its behaviour |
| The cases notice each break of the page's connection | `trail/phases/phase-2.md`, *Mutation claims* | `agentic mutate src/renderer/connect.ts` with 6 breaks over `test/connect.test.ts`: what is no daemon is closed; one that opened and closed is tried again at the next look; one connection for one address; the look ends once a daemon is found; the page loads again at the close of a connection the look found; the connection to an earlier address is closed | holds: 6 red, each at the case of its behaviour |
| The cases notice each break of what the control tells the look | `trail/phases/phase-2.md`, *Mutation claims* | `agentic mutate src/main/daemon-control.ts` with 2 breaks over `test/daemon-look.test.ts`: a restart counts as an end under way; the reason of the last quit is kept | holds: 2 red |
| The case holds both endings of the sentence that offers the end by force | `trail/rounds/round-2.md`, finding 1 | `agentic mutate src/renderer/view/removal.ts` with the two endings swapped, over `test/view-removal.test.ts -t daemonSilent` | holds: red |
| The built app connects to a daemon held at its start and later with one `hello`, starts and signals nothing meanwhile, and says how a quit and the process ended | `trail/phases/phase-2.md`, *What ran*, over the merged tree | the built-app run of `test/window-without-daemon-app.test.ts` | holds: passed |
| What release 0.24.0 brought holds on a page that connects late: the read decisions, the board, a press and a look away while no daemon answers | `trail/rounds/round-4.md`, *Probes* | the built-app run of that round's probe | holds: nothing sent and no error while the page looked; then one `hello`, the report of the read, the merge that waited for it, and the board with what it was told |
| A window that looks comes back from a restart a person asks for meanwhile, and the sentences of an offer left open are true | `changelog.md`, *Cancel* and the process that ends; `user-flow.md`, *after* | a built-app probe: "End It and Restart" from a window that looks; a restart whose process goes on while it is waited for; the offer of a complete quit left open as the process goes on | holds: a new daemon with one connection both times, and one load of the page at the second; at the third the status line said that the process has ended, the dialog beside it said to quit Owlery and open it again, and no process was started |
| The connection that `renderer.ts` and then `connection.ts` held is gone, and no sentence says that the window asks for the process once | `frame/design.md`, *Removes*, first row, and R1 | `git grep` for the function, for the file's name and its import, and for "asks for the daemon once" | holds: the importers of `apps/desktop/src/renderer/view/connection.ts`, another module, are all it prints |
| The documents pass their check | `trail/phases/phase-2.md`, *What ran* | `node scripts/documents-check.mjs` | holds: exit 0 |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| #2192: after a failed start the window connects by itself once the process answers | `apps/desktop/src/renderer/connect.ts#look`, `apps/desktop/src/main/daemon-look.ts#again` | holds |
| #2192: the status line goes | `apps/desktop/src/renderer/connect.ts#look`, which clears it at the daemon's `ready` | holds |
| #2192: the search for a process that answers stops nothing and starts no second one | `apps/desktop/src/main/daemon-look.ts#again`, which reads the run folder and whether a process exists, and calls neither the control's start nor its stop | holds |
| #2192, the comment of 2026-12-30: a page refused during a complete quit is told how that quit ended where Owlery did not quit | `apps/desktop/src/main/daemon-control.ts#daemonControl`, `unquit`, and `apps/desktop/src/main/daemon-look.ts#daemonLook` | holds, also where the load before it fails later |
| The release note says what HEAD does | `changelog.md`, read whole against the same files, `apps/desktop/src/renderer/removal.ts#endDaemon` and `apps/desktop/src/renderer/view/removal.ts#daemonSilent` | holds |
| The documents say what HEAD does | the paragraph on the look and "One daemon holds a run folder" of `docs/architecture.md` and its Korean twin, against `connect.ts`, `daemon-look.ts` and `apps/desktop/src/main/held-daemon.ts#silentSays` | holds in both editions |

## Notes

No note.

```aicd
target: 7d878db46db51c3bba5276d6d24683914814e59b against a0b87d113f9cdd772c26ddeda4b100a8d4dcffa4
Verdict: cleared
```

```aicd
target: b8a796ef37d006fddcd4c42aa99f57ed54a3a2b9 against ab20ec7acd3c0b319c106ef379356972eb0c2492
Verdict: cleared
```
