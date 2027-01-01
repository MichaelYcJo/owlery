# Inspection: 1798642573-the-window-draws-the-path-of-each-work-item

`<clone>` is the inspector's clone at `7c5e305d6`, which this work item's records alone follow, `<scratch>` its scratch directory, `<probe>` a script there that calls the clone's own modules, and `<runner>` is `sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs --bail 1 <test files>'`, run in `<clone>` with the test files the row names.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The part that merged stands after the older reviews of the branch, with their fixes before any newer review, the changed plan and the questions after them, and in the short form the nodes before it give way first | `trail/rounds/round-15.md` finding 1 | `agentic mutate apps/desktop/src/shared/path-short.ts --tests "<runner>"`, `test/path-short.test.ts test/path-section.test.ts`, five breaks: no review counted as older, fixes sought past a newer review, nothing kept behind the older review, no node before the part given way, the part put nowhere in the short form's steps | holds: 5 mutants, 5 red |
| The section's limits, its short form, its words at a question nobody answered, the note of a group, the inspection it sums up, `GH-12`, a link inside one node, and the room a body needs | `trail/phases/phase-3.md` *Seen red*; `trail/rounds/round-6.md` finding 2; `trail/rounds/round-7.md` finding 1 | `agentic mutate apps/desktop/src/daemon/path-section.ts --tests "<runner>"`, `test/path-section.test.ts` | holds: 10 mutants, 10 red |
| The path is left out first at the limit, stands below the other sections, and its marker lines are read as Owlery's | `trail/phases/phase-3.md` *Seen red* | `agentic mutate apps/desktop/src/daemon/github.ts --tests "<runner>"`, `test/pull-request-sections.test.ts` | holds: 4 mutants, 4 red |
| The pane's `body` writes the path | `trail/rounds/round-6.md` finding 1 | `agentic mutate apps/desktop/src/daemon/chain-command-stages.ts --tests "<runner>"`, `test/shot-links.test.ts -t "writes the section of the screenshots"` | holds: red, at the comparison of the whole file |
| The body the daemon sends holds the path | `trail/rounds/round-15.md` *Probes* | `agentic mutate apps/desktop/src/daemon/pull-request-send.ts --tests "<runner>"`, `test/chain-pull-request.test.ts -t "back of the inspection"`, `clearedBody` with `path: null` | holds: red, in that case |
| The path is read at the commit the body is for | `trail/phases/phase-3.md` *How the section is written* | `agentic mutate apps/desktop/src/daemon/work-path-reads.ts --tests "<runner>"`, `test/work-path-reads.test.ts -t "body carries"`, the given commit not read | holds: red |
| No line of a drawing stands outside the grammar of nodes and edges, and no section closes an issue | `trail/rounds/round-15.md` *Probes* | `<probe>` over the heads of this clone's branches whose change holds a work item's directory, each composed with `readWorkPath` and `pathSection` | holds: 148 sections, no such line, no issue closed |
| A dotted line goes back from a review to the earlier reviews its problems go back to, and none inside a group | `docs/architecture.md:477`, `docs/architecture.ko.md:477`, `trail/rounds/round-17.md` finding 1 | `<probe>`, a merged part with reviews 1 and 2, the second with a problem of the first, and a review 3 that goes back to both | holds: one line, from review 3 to the group, and none in it |
| A person's word becomes no mention and no number of a GitHub issue in the source either | `docs/architecture.md:479`, `docs/architecture.ko.md:479`, `trail/rounds/round-17.md` finding 2 | `<probe>`, `drawnText` of `#12`, `o/r#12`, `GH-12`, `@name`, `@org/team`, an issue's address and `www.x.y` | holds: each holds an entity where GitHub reads the sign |
| The group of a merged part stands after the last older review, and after its fixes where no newer review stands between | `docs/architecture.md:398`, `docs/architecture.ko.md:398`, `trail/rounds/round-18.md` finding 1 | `<probe>`, `everyNode` drawn for a branch with no newer review, with one after the fixes, with one between the review and its fixes, for a part that holds fixes alone, and for a branch cut before any review | holds in each: after the fixes, after the fixes, before the newer review and the fixes, after the review the fixes answer, and after the plan. Both editions say so |
| The close of round 18's finding 1 is a small change | `trail/rounds/round-18.md` finding 1 | read against the diff of `ee70680f1`; `git grep -n -F '더 새 리뷰' -- docs apps/desktop/src`; `node scripts/documents-check.mjs` in `<clone>` | holds: one clause of one document, which changes no behaviour and no format a program reads. The order it states is held by the cases of `test/path-short.test.ts`, as the first row has it. The search prints that one line, and the check exits 0 |
| Nothing is removed | `frame/design.md` *Removes* | read against the diff | holds |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| *Done when* 1: the daemon's path holds every node and edge its records give, a case fails where the two disagree, and a work item with no round gives its phases alone | `apps/desktop/src/daemon/work-path.ts`, which merged with #2246 and which the diff leaves as it is; `apps/desktop/src/shared/path-short.ts#atPart`, `apps/desktop/test/path-short.test.ts` | holds: the diff moves the group of a merged part and takes no step away |
| *Done when* 2: a pull request the daemon opens or updates carries the collapsed path, and an update replaces it in place | `apps/desktop/src/daemon/pull-request-send.ts#clearedBody`, `apps/desktop/src/daemon/github.ts#pullRequestBody` and `#withSections`, `apps/desktop/src/daemon/chain-command-stages.ts#body`, `apps/desktop/test/chain-pull-request.test.ts`, `apps/desktop/test/pull-request-sections.test.ts` | holds: the body of a cleared head carries it, in the daemon's three ways of sending one and in the pane's. It goes without it past GitHub's limit and where git does not answer, which `docs/architecture.md` says |
| *Done when* 3 and 4 | #1113 and #1114, by the issue's split of 2026-12-09 | no item of this issue any more, so with this part each item of #724 is met |
| *What the daemon does with the path*, second bullet: between markers of its own, replaced as the other sections are | `apps/desktop/src/daemon/path-section.ts#PATH_OPEN`, `apps/desktop/src/daemon/github.ts#withSection` | holds |
| The release note | `changelog.md`, each sentence against `apps/desktop/src/daemon/path-section.ts`, `apps/desktop/src/daemon/github.ts` and `apps/desktop/src/shared/path-short.ts` | holds |
| The documents and comments the diff writes or rewrites | both editions of `docs/architecture`, and the comments of `apps/desktop/src` in the diff | holds, in the six places of the earlier verdict too |
| The merge of the base at `7c5e305d6` | `git show --remerge-diff`, and the sentences of #2258 beside this work's in both editions of `docs/architecture` | holds: it is git's own merge, and no file of `apps` is changed by both. No sentence of the one is made false by the other |
| The broad gate | `trail/gate.md`, its run at `7c5e305d6`, which this work item's records alone follow | holds: passed, once `apps/desktop/test/work-item-form.test.ts` ran again. It ran the files that read a change since the whole run at `026e6c7e2`, which passed too |

## Notes

No note.

```aicd
target: c18183836a9b76b4b1c2b5f2d1c8d11047b27bc1 against ea8d1cbcf6f9f7e38a72376d4fefbfe0783b6d43
Verdict: cleared
```

```aicd
target: 026e6c7e28a23ed109330918ff37237893004b25 against eb33db3dab74e5126f7e81e9cbfb04d460a6f7a2
Verdict: withheld reason: six places say more than the code does. (1) `docs/architecture.md:474` and `docs/architecture.ko.md:474` say that a dotted line goes back from each problem that came of an earlier review; `path-section.ts#returnLines` draws one line for a pair of nodes and none inside a node. (2) `docs/architecture.md:476` and `docs/architecture.ko.md:476` say that no word becomes a link in the source either, and that each sign is written as the entity that stands for it; GitHub links a commit's id in a commit's message, and a tilde and a hyphen are written as entities that only look like them. (3) `docs/architecture.md:395` and `docs/architecture.ko.md:395` say that the group of a merged part stands after the last older review and its fixes; `path-short.ts#olderThanPart` leaves fixes made after a newer review behind the group, and puts a group with no review after the review its fixes answer. (4) the comment at `apps/desktop/src/daemon/path-section.ts:39` says that the drawing shows at most 80 characters of a question and 40 of an answer; `nodeText` cuts neither where a question names a group. (5) `changelog.md:6` says that the oldest steps become one group, "Earlier steps"; `path-short.ts#shortNodes` makes two, one on each side of a merged part. (6) `changelog.md:9` says that a dotted line goes back where a problem came from an earlier review; none does inside a group
```

```aicd
target: 4fe0d0480e519fff39b92eecca1d20d86c705503 against 410bfa07367489372e872ddfb63e94a356dd20e8
confirms: round-18#1
Verdict: cleared
```
