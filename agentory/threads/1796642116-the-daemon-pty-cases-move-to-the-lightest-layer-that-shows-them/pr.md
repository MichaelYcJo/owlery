Part of #1011

- "Which prefix the pull request's title takes, and which issues it closes: `test:`, closing none, with `Part of #1011`" (`frame/plan.md` *Judgments of the run*, Judgment)
- "The work changes test files, their helpers and the readers `scripts/suite-reads.mjs` declares for them, and no file under `apps/desktop/src`, and `test:` is the prefix the history gives such a change of #1011's (#1006, #1025). #1011 stays open until its work item (6) merges, and the phases this work item does not build are #1020's" (`frame/plan.md` *Judgments of the run*, Grounds)
- "Does the whole run stay in the local broad gate, or move to `check` on GitHub's runner with the local gate running the files that read the change? The owner's comment on issue #1011 keeps it local for now and says the question comes back in this frame. The tree gives the grounds and not the choice, which weighs the owner's machine's minutes against a failure that arrives after the inspection. This frame adds one ground: the files of G7 are expected at 705 s of 794 s of file time, and 1.4 s of the difference stands in the three files that moved to #1020 (G7), so this work shortens a whole run by about a ninth of these files' share and does not change what the choice weighs." (`frame/questions.md` Q1, Question)
- "Stays local, as the owner set it. No phase of this work builds on either answer." (`frame/questions.md` Q1, Default until answered)

🤖 Generated with [Claude Code](https://claude.com/claude-code)
