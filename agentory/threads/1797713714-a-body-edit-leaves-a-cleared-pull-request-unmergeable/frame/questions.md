# Questions for the planner: an edit of a pull request's body leaves a cleared pull request unmergeable (#1640)

The tree and GitHub's records answered these judgments the issue left open, and they are not asked again:

- What made GitHub refuse #1630's merge: `frame/design.md` G1 to G5.
- Which of the issue's two candidates the work changes, the cancel on `edited` or the required check's context: `frame/plan.md` *Alternatives considered*, the rows on the commit status and on keeping `cancel-in-progress`.
- Whether a rerun of the cancelled run, a new push or a wait before the edit is the fix: `frame/plan.md` *Alternatives considered*, the rows on each.
- Whether the release ruleset takes a commit status named `inspection`: `frame/design.md` G6.

| # | Summary | Question | Who can answer | Options & what each implies | Default until answered | Status |
|---|---|---|---|---|---|---|
| Q1 | A rule that names an app as the source of `inspection` | An administrator who requires `inspection` on GitHub can name the app it must come from, and picking the check from GitHub's list may name GitHub Actions. Does such a rule take a commit status that the job posts with the run's token? This repository's rule names no source (G6), so no read here shows it, and a probe needs a rule on GitHub that names the source and a pull request under it, which no read-only command makes. | a measurement | **Any source in the README**: `README.md` and `README.ko.md` say the rule takes `inspection` from any source, which holds whatever the answer is, and nothing else changes. **Measure it in phase 1's run**: the orchestrator adds to the probe base a rule that names GitHub Actions as the source of `inspection`, reads whether arm B's merge is taken, and the README states what it read. | **Any source in the README** | open |
