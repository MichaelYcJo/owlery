# Design: probe for #1388's run on the real path

## Grounding

The tree as read at `3bed740131a11ee76d4b6d8831aaee3f07be6935`.

| Policy clause | What it fixes for this work |
|---|---|
| `issue.md` of this directory, *What the work changes* | *Scope* item 1 and the edge that nothing else changes. No policy clause governs a probe sentence. |

- `read`: `docs/name.md` ends with the fifth step of a numbered list and a newline, so an appended line stands on its own line with no edit of the line before it.
- `executed`: one line appended to a scratch copy of `docs/name.md` gives `1	0` under `git diff --no-index --numstat`, and `tail -n 1` prints the sentence.
- `read`: `scripts/documents-check.mjs` compares a document with its Korean twin by the count of lines that open with `#` and the count that open with `|`, and refuses one Korean word. The sentence opens with `T` and does not hold that word, so the check accepts it in `docs/name.md` alone.
- `executed`: `node apps/desktop/scripts/tests-reading.mjs docs/name.md` names no test file, so no suite reads the document.

## Scope

In:

1. `docs/name.md` gains one line at its end, as H1 states it.

Out:

- **Every other file outside this work item's directory**, `docs/name.ko.md` among them, because the issue says that nothing else changes. The work item's own records are written as the process asks.
- **The three *Done when* items of the issue.** They are the orchestrator's run of the built app of #1388's branch, and they describe that app and the orchestrator's own acts on the pull request, the branch and the issue. Nothing this work builds can make them hold, and they start only once this work item's chain reaches its pull request stage. *Phases* of `frame/plan.md` says how the build records them.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 The sentence stands | Given the built branch, when a reader opens the end of `docs/name.md`, then its last line is the sentence of H1, once, and the file ends with a newline. | `tail -n 1 docs/name.md` |
| S2 Nothing else changed | Given the built branch, when its diff is read outside `agentory/threads/`, then it holds one added line in `docs/name.md` and no removed line. | `git diff --numstat 3bed740131a11ee76d4b6d8831aaee3f07be6935 HEAD -- . ':(exclude)agentory/threads/'` |
| S3 The build runs again after an interruption | Given a build that stopped after it appended the line, when the build runs again, then the line still stands once. | `grep -c 'is a probe for #1388' docs/name.md` prints `1` |

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | The last line of `docs/name.md`, with no indent: `This line is a probe for #1388 and is never merged.` | The orchestrator that runs the probe, and a person who reads the pull request |

## Rule changes

- nothing
  why: the sentence marks a probe and states no rule, and the pull request that holds it is closed unmerged.

## Removes

- nothing
  why: the work adds one sentence and no mechanism, so nothing goes in return.

Framed 2026-12-18 by framer, before the build.
