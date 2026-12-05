# Implementation Plan: no rule says that another product is never named (#888)

Planned by the session on 2026-12-05: the issue states the rule word for word and names the files, so no framer and no `frame/design.md`. The change states no new rule of a policy document under `docs/`: it takes names out of their sentences and keeps what each sentence says; the rule itself stands in `CLAUDE.md`.

## Technical context

- `CLAUDE.md` *Framing and research*: the rule #888 quotes, as a new bullet after the bullet opening **A comparison with another product inventories every surface a person touches**, word for word.
- The names, read with `git grep -n -i -w -E 'orca|conductor|cmux|paseo|kiro|parallel-code|linear|superset|vibe-kanban|crystal|sculptor|cursor|windsurf|zed|warp'` over the tree outside `agentory/threads/` at `0f038009` (`-w`, since `\b` does not work in macOS's `git grep -E`): `docs/design.md` and `docs/design.ko.md` (*What to avoid*: *The marks of a generic AI product* items 3, 5 and 7, the table of *The patterns of the nearest products* and the paragraph after it, about lines 521 to 540), `docs/architecture.md` and `docs/architecture.ko.md` (lines 136, 292, 514, 527, 528 and 649), `docs/roadmap.md` and `docs/roadmap.ko.md` (line 126), and `apps/desktop/test/fixtures/claude-interrupted-turn.json`. A hit that is a CSS function (`linear-gradient`), the text cursor or a code identifier is no product name, and a hit that names an editor or a terminal a person opens a work item in is a name the rule keeps; `frame/keep-1.txt` holds each such line.
- Named where the work needs it, and kept: Claude Code, Claude, Codex, git, GitHub, macOS, Apple's services, the editors and terminals a person opens a work item in where the text is about opening one, and services Owlery runs on (Fly.io, Cloudflare and the like). A product named only as one Owlery is compared with, or whose page or app is described as a neighbour's, goes, whatever else it is.
- The role bundle (`apps/desktop/role-bundle/`) is read for a text that sends an agent to compare with another product and names one.

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | The rule in `CLAUDE.md`; each name of the list above rewritten by the job a person does there or the surface they touch, both editions alike; the fixture's text without the name, its meaning for the cases that read it kept | the `git grep` above, run without `-n` from the repository's top over `-- . ':!agentory/threads/'` and sorted under `LC_ALL=C sort`, prints exactly the lines `frame/keep-1.txt` holds: a CSS function or the text cursor, a code identifier, and an editor or a terminal a person opens a work item in, which `CLAUDE.md` *Framing and research* keeps; the test files that read the fixture pass; `node scripts/documents-check.mjs` | 451457b8 |

## Overlap with the release

Read on 2026-12-05 after `git fetch --all --prune`. `docs/design.md` and `docs/design.ko.md` are changed by #60 (dialog rows), #61 (merged, its rows) and #62 (its rows); none of them changes the section *What to avoid*, so this work merges in any order and takes theirs by merging the base. `docs/architecture.md` is changed by #59 (merged) and #60's rule changes at the settle, not on their branches' lines above.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #60, #62 | `docs/design.md`, `docs/design.ko.md`, other sections | either | the sections do not overlap |

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-05 | Which texts the rule reaches beyond those the plan lists, as round 1's finding 2 corrected it. The tools Owlery runs, opens or builds on stay, under the rule's exception for a product Owlery runs or works with. The apps `apps/desktop/measurements/suite-times.md` named as the machine's state during a measurement are neither, so the fix pass describes them by their job. The names a name search records as colliding with "owl" (`docs/name.md`, `docs/iadd.md`) cannot be stated without the name, and the rule's words reach them while the owner's "제품명(타사)" does not: that is `frame/questions.md` Q1, the owner's, with the names kept until answered. Also folded here from phase 1's hand-back: the sections of `docs/design.md` are *What to avoid*, *The marks of a generic AI product* and *The patterns of the nearest products*, and the role bundle names no product and stays as it is | phase 1's hand-back of `451457b8` and its census; `trail/rounds/round-1.md` finding 2 | `CLAUDE.md` *Framing and research*; `docs/name.md`; `docs/architecture.md` *Code runs the order, the orchestrator judges*; AgenticSeal 0.51.0 |
| 2026-12-05 | Which rows move out before the broad run? `frame/questions.md` Q1 is filed as #908 in the milestone `owner: by hand`; the plan has no *What the daemon could do beyond the issue*, since the session planned the work and no daemon behaviour changes | `skills/implement/orchestration.md` *Orchestrator: drain the rows before the broad run, and keep the records* | AgenticSeal 0.51.0 |
| 2026-12-05 | Which prefix the pull request's title takes, and which issues it closes: `docs:`, closing #888 | The work puts the rule #888 quotes into `CLAUDE.md` *Framing and research* word for word and takes out of `docs/design.md`, `docs/architecture.md`, `docs/roadmap.md`, both editions alike, a measurement record and a test fixture each name of a product Owlery is compared with, describing it by the job a person does there: all three of #888's *Done when* items, the second read with the role bundle, which names no product; whether the rule reaches the name collisions of `docs/name.md` and `docs/iadd.md` is #908, the owner's | `skills/commit-pr-convention/SKILL.md`; `docs/roadmap.md` *Releases and the tracker* |
