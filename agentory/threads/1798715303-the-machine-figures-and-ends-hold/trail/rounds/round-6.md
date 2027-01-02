# Review round 6: 1798715303-the-machine-figures-and-ends-hold

```aicd
target: 98945491f9d53d83c48b759566e6f8d68b9f8ae0, fixes f6d1a82a06e79cc005b984383c4332027107459b..98945491f9d53d83c48b759566e6f8d68b9f8ae0
```

A verifying round over the fixes of round 5. `<clone>` is the round's clone of the branch.

## Findings

None.

## Confirmations

```aicd
confirms: round-5#1
```
What holds: both editions of `docs/architecture.md`, the comment of `gateLimit` and the release note say that a program that writes no more comes to the limit, that the waits have none, and how a person ends such a gate. The finding's `git grep` prints nothing. `gateLimit` itself did not change, so the limit still ends no gate whose lines go on, which is now what the sentences say. `gaps.md` *Not done* holds the limit, the two programs at once and the Mac's sleep.

```aicd
confirms: round-5#2
```
What holds: the release note gives the start of each line and the 30 seconds past which a line counts for nothing. A command written by it has its whole wait left out, since its lines are then the form `suite-gate-wait.mjs` writes.

```aicd
confirms: round-5#3
```
What holds: the probe of round 5 gives nothing at a pipe and returns at once, for the notes and for the waits. The close replaced the read, and its list of what the old read handled is whole: a missing file, a link to a file, a file of any size, a folder, a link to nothing, a file that may not be read, a pipe and a device. The cases hold each that was kept, and the pipe. Each break the round made of them turned a case red.

What matched: the other callers of `repositoryFileText` get what they did. Its third parameter falls back to the bound that stood, and the sentence of a refusal names the same number. No caller beside `gate-folder.ts` gives a third argument. One hands the unit on as a function, `daemon-route.ts` to `route-change.ts`, which calls it with the path alone. With the fallback made unbounded, "reads a file of 1048576 bytes whole, and refuses one of a byte more with both counts" failed.

What matched: a device gives nothing, and nobody loses by it. The notes of a command that put a link to `/dev/null` there read as no notes, where they read as empty ones. A link to `/dev/zero`, which the old read would have read without end, returns at once.

What matched: the bound the gate's folder takes off is off for the right reason. A file of the waits past 1 MiB comes of a wait of more than a day, and a bound would pass over all of its lines. The reader checks the size it finds at the open, and a file of a size reads that much, so one that grows meanwhile ends.

What matched: the sentences, read once as a person would. Both editions of `docs/architecture.md` say one thing. The release note reads in order: who it helps, what the command writes, what counts for nothing, when a gate still stops and when it does not. "Stop" stands on the gate's line while the command runs (`apps/desktop/src/renderer/column.ts`).

What matched: the time of the case in `chain-gate.test.ts`. The second command has 6 s to write its line and sleeps 7 s, which is past both runs' limits, so the case still shows that the first run's limit stops nothing.

`case-candidates.mjs --new` printed the one line round 5 judged, and it stands for the same reason.

Cases that drive another program:

- `apps/desktop/test/chain-gate.test.ts` "leaves out of its time limit the time the command says it waited": the second start stands on the chain stopped, shown reached by the wait for `stopped`; the read of the stages stands on the chain at rest, shown reached by the wait for `rested`.
- none in `apps/desktop/test/repository-file.test.ts`: reads in the case's own process, beside an opener that no act or read of a case stands on; `apps/desktop/test/gate-folder.test.ts`: files the case writes itself; `apps/desktop/test/gate-limit.test.ts`: a title.

One subject: `apps/desktop/src/daemon/chain-command-stages.ts` its subcommands each commit or run one stage of the chain in a pane, and the fixes did not touch it.

One subject: `apps/desktop/test/chain-gate.test.ts` its cases all hold the broad gate of a work item's chain, and the fixes added no line.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the first item of the issue's *Done when*, one turn for a set of breaks, is still to be built | `frame/questions.md` Q1 | a person |
| Whether the whole suite passes over phase 5 and its fixes | `gaps.md` *Not verified*, row 4 | the orchestrator, by the broad gate |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_round6.test.ts` in `<clone>/apps/desktop`: the notes and the waits at a pipe with a writer after 3 s, at a link to `/dev/null` and at one to `/dev/zero` | null for the notes and no text for the waits, each in under 1 ms |
| the same file: `repositoryFileText` with no bound given, over a file of 1,048,577 bytes, a link to it refused and followed, a folder and nothing | the refusals with both counts, the link's and the folder's sentences, and null |
| `git grep -n -F -e "hangs while it waits" -e "멎은 명령" -- docs apps` | nothing |
| `agentic mutate apps/desktop/src/daemon/repository-file.ts`, over `repository-file.test.ts` and `gate-folder.test.ts`: the fallback of the bound made `Infinity`; `O_NONBLOCK` taken out | 2 red: the case of 1,048,576 bytes; the three cases of a pipe |
| `agentic mutate apps/desktop/src/daemon/gate-folder.ts`, over the same files: the bound given no more; links refused | 2 red, each at "gives the command's notes and its waits through a link and however long they are" |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | the one line of round 5 |
