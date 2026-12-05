# Implementation Plan: no rule says that another product is never named (#888)

Planned by the session on 2026-12-05: the issue states the rule word for word and names the files, so no framer and no `frame/design.md`. The change states no new rule of a policy document under `docs/`: it takes names out of their sentences and keeps what each sentence says; the rule itself stands in `CLAUDE.md`.

## Technical context

- `CLAUDE.md` *Framing and research*: the rule #888 quotes, as a new bullet after the bullet opening **A comparison with another product inventories every surface a person touches**, word for word.
- The names, read with `git grep -n -i -w -E 'orca|conductor|cmux|paseo|kiro|parallel-code|linear|superset|vibe-kanban|crystal|sculptor|cursor|windsurf|zed|warp'` over the tree outside `agentory/threads/` at `0f038009` (`-w`, since `\b` does not work in macOS's `git grep -E`): `docs/design.md` and `docs/design.ko.md` (*What the window does not look like* items 3, 5 and 7, the table of neighbouring products and the paragraph after it, about lines 521 to 540), `docs/architecture.md` and `docs/architecture.ko.md` (lines 136, 292, 514, 527, 528 and 649), `docs/roadmap.md` and `docs/roadmap.ko.md` (line 126), and `apps/desktop/test/fixtures/claude-interrupted-turn.json`. A hit that is a CSS function (`linear-gradient`) or a code identifier is no product name.
- Named where the work needs it, and kept: Claude Code, Claude, Codex, git, GitHub, macOS, Apple's services, the editors and terminals a person opens a work item in where the text is about opening one, and services Owlery runs on (Fly.io, Cloudflare and the like). A product named only as one Owlery is compared with, or whose page or app is described as a neighbour's, goes, whatever else it is.
- The role bundle (`apps/desktop/role-bundle/`) is read for a text that sends an agent to compare with another product and names one.

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | The rule in `CLAUDE.md`; each name of the list above rewritten by the job a person does there or the surface they touch, both editions alike; the fixture's text without the name, its meaning for the cases that read it kept | the `git grep` above prints no product name outside `agentory/threads/`; the test files that read the fixture pass; `node scripts/docs-check.mjs` or the documents' own checks the broad gate runs, where one reads the changed headings | open |

## Overlap with the release

Read on 2026-12-05 after `git fetch --all --prune`. `docs/design.md` and `docs/design.ko.md` are changed by #60 (dialog rows), #61 (merged, its rows) and #62 (its rows); none of them changes the section *What the window does not look like* or the table of neighbouring products, so this work merges in any order and takes theirs by merging the base. `docs/architecture.md` is changed by #59 (merged) and #60's rule changes at the settle, not on their branches' lines above.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #60, #62 | `docs/design.md`, `docs/design.ko.md`, other sections | either | the sections do not overlap |

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
