# Questions for the planner: the short-wait case of chain-pull-request failed under load because the watch rewrote the body from a reading of the branch older than the stage's push (#1351)

The tree answered these judgments the ticket left open, and nobody reopens them here:

- What produces the failure: `frame/design.md` G1.
- Whether a slowed run shows the old case red: `frame/design.md` G14.
- Whether the case alone, or a longer wait, would do: `frame/plan.md` *Alternatives considered*, the rows opening "The case alone orders its reads" and "Keep the fixed wait".
- Where this item merges against the release's other items: `frame/plan.md` *Overlap with the release*.

| # | Summary | Question | Who can answer | Options & what each implies | Default until answered | Status |
|---|---|---|---|---|---|---|
| Q1 | Keep the work to the case, or change the watch too | The issue asks for a change of the case alone, and names the case's fixed wait as what produces its failure. The frame changes the daemon's watch too, since the failure comes from the watch rewriting a body for a head that is no longer the branch's head (`frame/design.md` G1), which a window that connects just after a stage's push can meet outside the suite (G4). The tree cannot say whether the person wants a test-only pull request in this release's suite track. Should the work keep to the case? | a person | **Frame as written**: the watch reads the branch's head before it rewrites, and the case waits on the watch's reads; the pull request changes daemon code and takes the prefix `fix:`. **The case alone**: the case orders the daemon's reads itself and waits on them; the daemon keeps rewriting from an older reading, and the orchestrator files that as an issue of its own. | Frame as written | open |
