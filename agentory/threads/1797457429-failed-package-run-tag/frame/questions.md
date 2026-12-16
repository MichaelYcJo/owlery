# Questions for the planner: a release tag whose package run failed shows in the inbox's group of drafts (#1260)

The tree and the probes answered these judgments the issue left open, and none is a row below:

- Which workflow is the package's: any workflow at a tag's push, since a release that stands says the build is there (`frame/plan.md` *Alternatives considered* row 4).
- How the runs at a tag are told from other runs of the same commit: `frame/design.md` G2.
- Whether a run a person dispatches clears the row: `frame/design.md` G5, and F2.
- How many tags and suites are read, and the limits of GitHub's API that bound them: `frame/plan.md` *Alternatives considered* row 3, and `frame/design.md` G8.
- Which runs a token can read: `frame/design.md` G9.
- How often the runs are read: `frame/plan.md` *Alternatives considered* row 5.

| # | Summary | Question | Who can answer | Options & what each implies | Default until answered | Status |
|---|---|---|---|---|---|---|
| Q1 | A real failed package run, on the real path | Does the built app show a tag whose package run failed on GitHub, open the run with a press, and drop the row once the tag's draft stands? No tag that the person can read on GitHub holds a failed run today (`frame/design.md` G6), and making one pushes a tag to GitHub, an act that leaves the machine, which no party of the run takes. The phases' runs on the real path prove the call and the window against this repository's real answer, and the cases prove the failure and its going with a stand-in `gh`. | a person | **A scratch repository**: the person makes a private repository with a workflow that fails at a tag's push, adds it to Owlery, pushes a tag, sees the row in the inbox, then makes the workflow pass, reruns it so it leaves a release of the tag, and sees the row go; about 15 minutes, before or after the merge. **The next real failure**: the person reads the row the first time a package run of their own fails, and files an issue where it does not show. **The cases alone**: no run on the real path of the failure. | **The next real failure** | open |
