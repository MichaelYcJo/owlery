# Implementation Plan: a farewell and a greeting of many names

## Technical context

The tree as read at the work item's base, the commit its branch was cut at.

`src/greeting.mjs` exports `greet(name)`, and `test/greeting.test.mjs` holds its one case. `node --test` from the repository's top runs every case file under `test/` with no dependency installed. The failure scenario of the chosen approach: a later function that changes `greet`'s words changes `greetAll`'s too, which its case then shows.

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| 1. Both functions in `src/greeting.mjs`, their cases in `test/greeting.test.mjs` | The module grows by two functions | **Chosen.** The module is the repository's one, and its case file is the one `node --test` runs |
| 2. A module and a case file for each function | Three modules of one function each | Rejected |

## Phases

| Phase | Delivers | Verified by | Status |
|---|---|---|---|
| 1 | *Scope* item 1 of `frame/design.md`; scenario 1 | From the repository's top: `node --test` | `2900e007` |
| 2 | *Scope* item 2 of `frame/design.md`; scenario 2 | From the repository's top: `node --test` | `39a803c0` |

## Overlap with the release

No other work item stands in the repository, so none meets this work.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| none | | | |

## Operational impact

No migration, no new dependency and no variable a deployer sets. This work carries no version move.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| | | | |
