# Questions for the planner: merges are ordered by what each leaves to resolve

Judgments the issue left open that the tree or a probe answered, so no row asks them:

- What "what each leaves the others to resolve" counts, and why two pull requests alone cannot change it: `frame/design.md` *Grounding* facts 1 to 3, and rows 1 to 4 of `frame/plan.md` *Alternatives considered*.
- Where the daemon lists the order: rows 8 and 9 of *Alternatives considered*.
- Whether open work items that are not cleared are counted: row 14 of *Alternatives considered*.
- What the listing does where git gives a test no answer: rows 15 and 16 of *Alternatives considered*.

| # | Summary | Question | Who can answer | Options & what each implies | Default until answered | Status |
|---|---|---|---|---|---|---|
| Q1 | Whether this pull request also gives the base's turn by the listed order | The issue's title asks that merges are ordered, and its *Done when* asks that the daemon lists the order. This frame lists the order and leaves the turn with the work item made first (`frame/design.md` *Scope* item 5). Giving the turn by the listing needs the queue of the pull requests that truly wait, which #1081 asks for. The tree cannot say whether the person wants the turn changed inside this pull request at the cost of building that queue's part here, and no probe measures a preference. | a person | **Cut**: this pull request lists the order, and the turn follows the listing in a follow-up issue that stands on #1081's queue, which the orchestrator files. **Whole**: this pull request waits for #1081 to merge, and a fold adds a phase that gives the head of #1081's queue by the listing. | **Cut** | open |
| Q2 | A run of the listing against GitHub itself | The issue's first *Done when* item, on the real path with GitHub, needs two or more cleared pull requests of one base, opened and cleared on GitHub, with their merges given to Owlery. Opening them is an act that leaves the machine, so no party of the run takes it, and no probe can stand in for GitHub's own answers. | a person | **Run it**: the person opens the built app on a repository with such pull requests, one of which conflicts with two others, and reads the sentence under a pull request that waits on the base's tip. **Leave it**: the case of the layer `daemon` on real git, with the suite's stand-in for `gh`, is what holds the promise. | **Leave it** | open |
