# Implementation Plan: a probe line in docs/name.md for #1374's run on the real path

## Technical context

The tree as read at `6e88f8d15f2962dbf4587d782e2561279ad9652f`.

The work builds on `docs/name.md` alone. That its last line ends with a newline, that its Korean edition needs no change for the documents' leg, and that no test file reads it stand in `frame/design.md` *Grounding*.

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| Append the sentence to `docs/name.md` as its own paragraph, after one empty line | None found: the sentence renders apart from the list, and the documents' leg counts no line it adds. | chosen: issue #1418 asks for the sentence on its own line at the end of the file, and an empty line keeps it out of item 5 of the list when the file renders on GitHub. |
| Append the sentence directly under item 5, with no empty line | Markdown reads the sentence as a continuation of item 5, so on GitHub it is not on its own line, as the issue asks. | rejected: the orchestrator reads the file on GitHub, where the sentence would join the list item. |
| Add a Korean sentence to `docs/name.ko.md` as well | The issue says no other document changes, so the diff would carry a change the issue rules out. | rejected: the documents' leg needs no Korean line (`frame/design.md` *Grounding*), and the pull request closes unmerged, so the two editions never stand apart in the base. |
| State the change as an operation of `## Rule changes` for the settle | The sentence states no rule, and the pull request never merges, so no settle would ever read the operation. | rejected: the work's subject is the document's text, which `skills/implement/SKILL.md` *Document layout — two roots, three lifetimes* has the pull request edit directly. |

No choice is left to the build.

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | `frame/design.md` *Scope* item 1, under the limit of item 2 | The suite the change falls in is the documents' leg, `node scripts/documents-check.mjs` from the repository's top, exit 0 (row *The documents' leg*). No test file of `pnpm --filter @owlery/desktop run test` reads `docs/name.md` (`frame/design.md` *Grounding*), so the phase runs none. The run on the real path of row *The probe line* is a read of the file in the tree: `tail -n 2 docs/name.md` prints an empty line and the sentence. Row *Nothing else changes* is held by `git diff --name-only origin/release/v0.10.1...HEAD -- ':(exclude)agentory/threads/'`, which prints `docs/name.md` alone. Rows *The pull request opens* and *Closed unmerged* are held by no run of this phase: the pull request opens only after the inspector clears the work, and its reading and closing are the orchestrator's. | `12a5c1f0` |

## Overlap with the release

The frame stage's prompt names no other work item. Issue #1418 exists for the run of #1374's built app, but this work reads and changes nothing that #1374's work adds: its build appends a line to a document, and the built app of #1374 is what the orchestrator runs after the inspection.

```iadd
build-after: none
```

## Operational impact

None: no migration, no environment variable, no dependency and no version move. The pull request is closed unmerged.
