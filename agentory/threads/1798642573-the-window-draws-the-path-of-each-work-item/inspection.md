# Inspection: 1798642573-the-window-draws-the-path-of-each-work-item

`<clone>` is the inspector's clone at the audited commit, except where a row names another commit, `<scratch>` its scratch directory, `<probe>` a script there that calls the branch's own modules, and `<runner>` is `sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs --bail 1 <test file>'`, with the test file the row names.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The path holds every review, inspection and run its records give | `frame/design.md` *The order of the steps* | `<probe>` over the 462 pull requests of this repository whose change holds one work item's directory, each composed with `readWorkPath`, and a count of the records' own lines beside it, at `e765f1b08` | holds: none is refused, each round record is drawn or named as unread, and each review counts as many problems as its record has findings. Two reviews count one fix less than a search for `verdict: fixed` does, which also counts quoted lines; neither record was opened |
| Five breaks of `apps/desktop/src/renderer/view/path.ts`: the head of the key, the run that failed only as the base does, the cut of a question, the line a press goes to by its commit, the sentence of a merged work item | `trail/phases/phase-2.md` *Seen red* | `agentic mutate apps/desktop/src/renderer/view/path.ts --tests "<runner>"`, `test/view-path.test.ts` | holds: 5 mutants, 5 red. The second break is made at `failedRun(step)`, where the condition stands now |
| A phase stands at the commit that closes no problem, an inspection with no verdict is named, a problem came back in a later review alone, a file of no known name is named | `trail/rounds/round-1.md` findings 4, 6 and 9 | `agentic mutate apps/desktop/src/daemon/work-path.ts --tests "<runner>"`, `test/work-path.test.ts` | holds: 4 mutants, 4 red |
| Two lines a branch merged stand in the order of their commits' dates | `trail/rounds/round-1.md` finding 1 | `agentic mutate apps/desktop/src/daemon/work-path-reads.ts --tests "<runner>"`, `--date-order` made `--topo-order`, `test/work-path-reads.test.ts` | holds: red, in the case of S44 |
| The note of a group names its open questions and its failed runs, and no answered question and no run that failed only as the base does | `frame/design.md` H3 | `agentic mutate apps/desktop/src/shared/path-short.ts --tests "<runner>"`, `test/path-short.test.ts`; `<probe>` over the groups of the 462 paths | holds: 3 mutants, 3 red; the notes of all 409 groups give the counts of their own steps |
| The opening of a work item lets go of what follows the strip | `trail/rounds/round-11.md` finding 1 | `agentic mutate apps/desktop/src/renderer/column-place.ts --tests "<runner>"`, `opening \|\|` taken out, `test/path-strip.test.ts`, at `fd2458752`, since which neither file changed | holds: the file passes as it is, and the break is red in "comes in late with what the person points at" |
| Nothing is removed | `frame/design.md` *Removes* | read against the diff | holds: the four places, the inspection sheet and the hold of a build stand |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| *Done when* 1: the daemon's path holds every node and edge its records give, a case fails where the two disagree, and a work item with no round gives its phases alone | `apps/desktop/src/daemon/work-path.ts`, `apps/desktop/src/daemon/work-path-reads.ts`, `apps/desktop/src/shared/protocol-path.ts`, `apps/desktop/test/work-path.test.ts` | holds |
| *What the daemon does with the path*, first bullet: one reading of the records, no file written and no record field added | `apps/desktop/src/daemon/daemon-reads.ts#readPath`, `apps/desktop/src/daemon/work-path-reads.ts` | holds: it is composed at each ask and kept nowhere by the daemon |
| *Done when* 2: a pull request carries the collapsed path, and an update replaces it in place | the whole diff | not in this pull request, and still owed: the work is cut into parts by `CLAUDE.md`, the bullet on a unit of work, and by `docs/roadmap.md` *Releases and the tracker*, the bullet on a pull request that closes an issue. #724 stays open with "Part of #724" until this item is met |
| *Done when* 3 and 4 | #1113 and #1114, by the issue's split of 2026-12-09 | no item of this issue any more |
| The release note | `changelog.md`, each sentence against `apps/desktop/src/shared/path-short.ts`, `apps/desktop/src/shared/path-words.ts`, `apps/desktop/src/renderer/path-strip.ts`, `apps/desktop/src/renderer/view/path.ts` and `apps/desktop/src/renderer/sheet.ts` | holds |
| The documents and comments the diff writes, in both editions | `docs/architecture.md`, `docs/design.md`, `docs/product.md`, `docs/testing.md` and their Korean twins, and the heads of the new modules | holds |
| The broad gate | `trail/gate.md`, its last run at `4c26fb2b2`, which this work item's records alone follow | holds: passed, once `apps/desktop/test/held-daemon-app.test.ts` ran again |

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `trail/phases/phase-2.md` *Seen red*, the breaks of `apps/desktop/src/renderer/sheet.ts` and of a pointer that has not moved | Neither was run again: the machine's slots were held. The files' cases pass in the broad run |
| `frame/plan.md` *Phases*, the Status cell of phase 1 | It names `f3186907b`, a commit made after round 1, so this work's own path draws "Review 1" before "Phase 1", though that review read the phase. The path follows the record |

```aicd
target: c18183836a9b76b4b1c2b5f2d1c8d11047b27bc1 against ea8d1cbcf6f9f7e38a72376d4fefbfe0783b6d43
Verdict: cleared
```
