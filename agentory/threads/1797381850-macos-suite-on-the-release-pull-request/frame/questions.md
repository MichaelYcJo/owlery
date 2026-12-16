# Questions for the planner: 1797381850-macos-suite-on-the-release-pull-request (#1334)

The tree answered these judgments that the issue and the spawn left open; each stands where its grounds are, and no row below reopens it.

- What the release's pull request owes when a job of its hosted run fails: `frame/plan.md` *Alternatives considered*, the `chosen` row that opens "What the release's pull request owes".
- Whether `rerun-unstarted.yml` stays: `frame/plan.md` *Alternatives considered*, the rows on removing and keeping it, and `frame/design.md` G13.
- What the job `check` reads over skipped jobs: `frame/design.md` H2, with G3 and G4.
- How the deal and `slowdowns` still find earlier records, now from far fewer runs: `frame/design.md` G8 and *Scope* item 5, and the `chosen` row of `frame/plan.md` on the artifact list.
- Where a case is read on the hosted runner before the inspection: `frame/plan.md` *Alternatives considered*, the `chosen` row on a draft into `main`.
- `agentic pr-wait` and #1079: `frame/design.md` G5 and *Scope*, the item out on `Rerun wait`.
- Which places lean on `check` running the suite on every pull request: `frame/design.md` G16, G17 and G18, and `## Rule changes`.

| # | Summary | Question | Who can answer | Options & what each implies | Default until answered | Status |
|---|---|---|---|---|---|---|
| Q1 | The hosted runs that show rows A1 and A2 before the inspection | Rows A1 and A2 of `frame/design.md` are what `check.yml` does on GitHub's runner. The build's machine cannot start that runner, and neither can the framer, which pushes nothing and opens no pull request (contract rule 6). The orchestrator can, by pushing this branch and opening two drafts. Who takes those runs, and where are they read? | a person | **orchestrator's drafts**: the orchestrator opens a draft of this branch into the release branch and one into `main` before the inspection, reads row A1 on the first and row A2 on the second, and closes the draft into `main` unmerged. **the pull request's own run**: the work item's own pull request shows row A1 after the inspection, and the release's pull request shows row A2 after this work merges, with no draft. | **orchestrator's drafts** | open |
