# Questions for the planner: a hook that does not end holds one change, and no other repository's

What the issues left open and the tree or a probe answered:

- Whether #269 still names a command with no limit: `frame/grounding.md` F4.
- What stands after each of the three commands was ended: `frame/grounding.md` F8 to F19.
- Whether a limit on the three commands is enough: `frame/grounding.md` F6.
- Whether one repository's hook should hold another's change: `frame/grounding.md` F3, and the queue's row of `frame/plan.md` *Alternatives considered*.
- How long the limit is: `frame/grounding.md` F20 to F22, and the first row of `frame/plan.md` *Alternatives considered*.
- Whether a half-made worktree is kept or taken back: `frame/grounding.md` *Alternatives dropped*.

| # | Summary | Question | Who can answer | Options & what each implies | Default until answered | Status |
|---|---|---|---|---|---|---|
| Q1 | Whether one repository's changes stop waiting for another's in this release | The limits meet every *Done when* of both issues. The one queue of all repositories is what lets one hook hold the others, and the title of #1935 names it, but no item of its *Done when* asks to change it. How much of a patch release this may take is the owner's to say, so no document and no probe answers it. | a person | **Change the queue**: phase 4 is built, in the first pull request or in the second (`frame/plan.md` *Phases*), and a change waits only for its own repository. **Limits alone**: phase 4 falls away, a hook holds every repository for up to ten minutes for each git it hangs, and *Scope* item 7, S1 to S6 of the design and its rule go with it | **Change the queue** | **Change the queue**: the default, taken by the orchestrator on 2026-12-25 under the owner's delegation of the release. The owner was told that phase 4 follows as a second pull request unless they say otherwise, and has given no answer of their own |
