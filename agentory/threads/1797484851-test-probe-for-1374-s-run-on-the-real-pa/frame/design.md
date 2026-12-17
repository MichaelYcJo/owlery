# Design: a probe line in docs/name.md for #1374's run on the real path

## Grounding

The tree as read at `6e88f8d15f2962dbf4587d782e2561279ad9652f`, whose parent `59a1f079` is the tip of `release/v0.10.1` that the work merges into.

| Policy clause | What it fixes for this work |
|---|---|
| `skills/implement/SKILL.md` *Document layout — two roots, three lifetimes* | The work's subject is the text of a document of the policy root, `docs/name.md`, and it changes no code. So the work edits that document directly in its pull request, and `## Rule changes` holds the no-change block (*Scope* item 1). |
| `docs/testing.md` *The runs of a work item* | A change of documents alone runs the documents' leg, `node scripts/documents-check.mjs`, and no test file at the work item's first gate. This fixes the phase's *Verified by* cell. |
| `docs/testing.md` *A document the suite reads* | A case opens a document only where `scripts/suite-reads.mjs` names it. That list does not name `docs/name.md`, so no case of the suite reads the file the work changes. |

- **The documents' leg passes with the line added and with `docs/name.ko.md` unchanged.** `scripts/documents-check.mjs` compares an English document with its Korean twin only by the count of lines that open with `#` and the count that open with `|`, and refuses the Korean word for seal (read). The added sentence opens with `This`, so neither count moves. `grep -c '^#'` and `grep -c '^|'` give 5 and 0 for both `docs/name.md` and `docs/name.ko.md`, and neither file holds the ruled-out word (executed: `grep -c '^#' docs/name.md`, the same for `'^|'`, `도장` and `docs/name.ko.md`). This is why *Scope* item 2 leaves the Korean edition unchanged.
- **No test file reads `docs/name.md`.** `git grep -n "name\.md"` outside `agentory/threads/` prints links in `CLAUDE.md`, `README.md`, `docs/iadd.md` and `docs/name.ko.md`, and one string in `apps/desktop/test/reach-guard.test.ts`, a fixture that checks the guard refuses a read of that path whatever the file holds (executed). `scripts/suite-reads.mjs` names no `docs/name.md` (read), `apps/desktop/scripts/citing.mjs` keeps `docs` out of `CASE_READS` (read), and `scripts/file-sizes.mjs` bounds only `apps/desktop/src` and `apps/desktop/test` (read).
- **`docs/name.md` ends with a newline after its last line, item 5 of a numbered list.** `tail -c 50 docs/name.md | od -c` prints `\n` as the last byte, and the file holds 43 lines (executed: `wc -l docs/name.md`).
- **The base `59a1f079` stands on `refs/heads/release/v0.10.1`** (executed: `git for-each-ref --format='%(refname)' --contains 59a1f079`).

## Scope

1. In: the sentence of row *The probe line* of *User scenarios & acceptance* is appended to `docs/name.md`. The document's subject is the name, and the sentence is a probe that is never merged, so it stands in that file only because issue #1418 names that file.
2. Out: `docs/name.ko.md`, every other document, all code and all tests. Issue #1418 says nothing else changes. The documents' leg needs no Korean line (*Grounding*), and the pull request closes unmerged, so no reader of the policy root ever meets the two editions apart.
3. Out: the pull request stage, "Retry pull request", the check `inspection` and closing the pull request. These are the run of #1374's built app that the orchestrator takes after the inspector clears this work. The build of this work item takes none of them (rows *The pull request opens* and *Closed unmerged*).

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| The probe line | Given `docs/name.md` at the base, when the build's commit lands, then the file's last line reads exactly `This line is a probe for #1374 and is never merged.`, with one empty line between it and item 5 of the list above it, and a newline after it. Every line before the sentence is unchanged. | `tail -n 2 docs/name.md` prints an empty line and then the sentence. `git diff <base>...HEAD -- docs/name.md` shows two added lines and no removed line. |
| Nothing else changes | Given the branch at the build's commit, when the diff against the base is read, then it changes no path but `docs/name.md`, outside the work item's directory. | `git diff --name-only origin/release/v0.10.1...HEAD -- ':(exclude)agentory/threads/'` prints `docs/name.md` alone. |
| The documents' leg | Given the line added and `docs/name.ko.md` unchanged, when the documents' leg runs, then it exits 0. | `node scripts/documents-check.mjs` from the repository's top exits 0. |
| The pull request opens | Given the inspector cleared the work, when #1374's built app opens the pull request into `release/v0.10.1` after a refused `gh pr create` and "Retry pull request", then the pull request's body holds the inspection section, and its check `inspection` concludes `SUCCESS` at the head. | The orchestrator reads the pull request on GitHub after Owlery opens it. No stage of this work item takes that reading. |
| Closed unmerged | Given the pull request open, when the orchestrator ends the probe, then the pull request is closed unmerged and its branch is deleted. | The orchestrator's act and its reading on GitHub. No stage of this work item takes it. |

## Data & interfaces

The work hands nothing to a later phase or another program: it has one phase, and the sentence of row *The probe line* is read only by the orchestrator on GitHub.

## Rule changes

- nothing
  why: the work's subject is the text of docs/name.md, which its pull request edits directly, and the line it adds states no rule.

## Removes

- nothing
  why: the work adds one probe line to a document and takes nothing out of the tree.

Framed 2026-12-17 by framer, before the build.
