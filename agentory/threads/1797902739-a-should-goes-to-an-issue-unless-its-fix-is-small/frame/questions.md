# Questions for the planner: 1797902739-a-should-goes-to-an-issue-unless-its-fix-is-small

What the issue left open and the tree answered:

- Who tells a small fix, and by what: the first two rows of `frame/plan.md` *Alternatives considered*.
- What Owlery decides with no session: the third row there.
- Whether Owlery files the issue itself: `frame/grounding.md` *Policy clauses*, first row.
- One issue for each finding or for each round: `frame/grounding.md` *Facts*, the weighing of `01d551c6`.
- Whether `CLAUDE.md` *Review*'s rule on a third finding is rewritten: `frame/grounding.md` *Policy clauses*, the row on that rule.
- Whether a release of `taken.json` moves, and whether the two templates change: `frame/grounding.md` *Facts*.

| # | Summary | Question | Who can answer | Options & what each implies | Default until answered | Status |
|---|---|---|---|---|---|---|
| Q1 | Does a delegated merge wait until the follow-up issues are filed? | A person can delegate a work item's merge to Owlery. Today a step left for the person holds that merge, and filing follow-up issues is such a step. It was rare, since only rounds that had stopped left one. After this work most work items will leave one: 91 of the 112 measured had a `should` outside the records. Should the merge go out before the person files the issues? The tree states today's rule and not what the owner wants once the step is common, and no probe can show a preference. | a person | **The merge does not wait**: the work item merges by itself. The pull request's body lists the findings to file, and the work item's line shows the step until the person marks it taken. A person who never files them loses those findings with no later warning. **The merge waits, as today**: no finding is passed over, but most delegated merges stop for the person, and marking the step taken commits to the branch and costs another inspection. Phase 4 is then not built. | **The merge does not wait**. Phase 4 comes last and alone, so an answer that takes the other option drops it and changes nothing else. | answered 2026-12-22 by the owner: **The merge does not wait**. The orchestrator asked "후속 이슈를 아직 등록하지 않았어도, 맡겨 두신 자동 병합은 기다리지 않고 진행되게 할까요?" and the owner wrote "ㅇㅇ". Phase 4 is built |
