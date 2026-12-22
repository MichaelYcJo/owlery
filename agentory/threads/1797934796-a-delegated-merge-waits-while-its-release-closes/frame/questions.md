# Questions for the planner: 1797934796-a-delegated-merge-waits-while-its-release-closes

The issue left these open, and the tree or a document answered them:

- Whether the press of "Merge" is held: `frame/grounding.md` *Policy clauses*, the row of `docs/aicd.md`.
- When a release counts as closing: `frame/grounding.md` *Policy clauses*, the row of `docs/roadmap.md`, and F4.
- What ends the hold where a close fails, is abandoned or stands still: `frame/plan.md` *Alternatives considered*, the row on the end of the hold.
- What the close does with the work it holds back: `frame/grounding.md` F3.
- What holds where the release's state does not read: `frame/design.md` A12, on F6.

| # | Summary | Question | Who can answer | Options & what each implies | Default until answered | Status |
|---|---|---|---|---|---|---|
| Q1 | Where the hold is first run on GitHub | On which repository is a delegated merge first seen to wait for a real close and to go ahead after its tag? The run needs a release merged into a default branch and tagged on GitHub, which cannot be taken back, or a new repository on the person's account. No probe of the framer and no party of the run may make either. The cases run real git on a bare remote with a stand-in for `gh`. | a person | **With #1354**: the run joins the one #1354 already asks for, the first close the daemon takes on GitHub, with one delegated work item cleared during it. The pull request does not wait for it. **A repository made now**: the person makes one with a release branch, a package workflow and a check `inspection`, and the orchestrator takes the run before the inspection. | **With #1354** | answered 2026-12-22 by the orchestrator under `agentic`: **With #1354**, the default. A comment on #1354 names what the run reads. |
