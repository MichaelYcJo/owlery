Part of #1011

- "Every run of the gate takes one course: the files that read the change since its last run, with the files that failed in that run, every file where it has no last run, and a record of what passed and failed (H1, H2)" (`frame/plan.md` *Alternatives considered*, Alternative)
- "The frame is reframed around one course for the broad gate and one counter of the machine's slots, in place of adding a record of a failed run beside the pieces the gate has" (`frame/plan.md` *Judgments of the run*, Judgment)
- "A test file the change holds that fails in a gate fails that gate, even where its second run in the same gate passes, as `scripts/gate-reruns.mjs` holds today" (`frame/plan.md` *Judgments of the run*, Judgment)
- "The rule that a phase runs the files it adds or changes slowed once stays; the broad gate alone drops its slowed runs" (`frame/plan.md` *Judgments of the run*, Judgment)
- "Which prefix the pull request's title takes, and which issues it closes: `fix:`, closing none, with `Part of #1011`" (`frame/plan.md` *Judgments of the run*, Judgment)

🤖 Generated with [Claude Code](https://claude.com/claude-code)
