# Questions for the planner: a release's settle starts when its work has merged (#239)

The issue left these judgments open, and the tree answered each. Their grounds stand where each line points, and none is a row below:

- Which settle the daemon starts: the AgenticSeal plugin's `agentic settle` (`frame/design.md` *Grounding*, the spawn's row and the plugin's `SKILL.md` row).
- Whether the settle is a work item whose inspection clears before its pull request opens, or a change of `docs/iadd.md`'s invariant 7 (`frame/plan.md` *Alternatives considered*, rows 1, 1a and 1b).
- Where the settle's two questions go and where what it takes in place of asking is recorded: the setting answers the first and the settler's proposals the second, as decisions of the settle's `decisions.md`, a promotion marked heavy (`frame/plan.md` rows 8, 8a and 8b; `frame/design.md` *Data & interfaces* *The records*).
- Whether a target may be a pattern such as `release/*`: yes, in the syntax of the branches the person merges (`frame/design.md` *Scope* item 1; *Grounding*, the row of `docs/roadmap.md` *Releases and the tracker*).
- What counts as one merge's work: the directories the branch's history added after the newest settle's directory standing at its tip (`frame/design.md` *Scope* item 3, the first condition; `frame/plan.md` rows 3a and 7).
- Whether the settle's pull request merges by itself: where the setting delegates it, by #372's destination and never into the default branch or a branch the person merges (the issue's section of 2026-11-29; `frame/plan.md` rows 6 and 10).
- Which route the settle takes: the inspection alone (`frame/plan.md` row 2).
- Who runs `--apply`: Owlery's code (`frame/plan.md` row 5).

Under the owner's rule of 2026-11-29 (#55's issue body), a row below that only a person can answer does not stop the build: its default holds, and the pull request marks it at the top of its body as a heavy decision.

| # | Question | Who can answer | Options & what each implies | Default until answered | Status |
|---|---|---|---|---|---|
| Q1 | When is a release branch's work complete enough for the daemon to start its settle? | a person | (a) The four conditions of `frame/design.md` *Scope* item 3: released work at the tip, no open pull request into the branch, no unmerged work item of this daemon based on it, and no branch of the clone declaring a work item the branch never held. Work on another Mac with no pull request and no fetched branch is not seen, and its later merge gets a second settle (`frame/plan.md` *Technical context*). (b) (a), and also no open issue of the GitHub milestone the released items' issues belong to without merged work: no exact reading ties a release branch to a milestone here, so this needs a rule a person sets (*What the daemon could do beyond the issue* item 3). (c) (a), and also a quiet time after the last merge, which a person would have to choose. The tree cannot choose among them: it is how long a person wants the release to wait, and what they accept as a second settle | (a) | open |
| Q2 | Does the settler's sandbox let its commands read the plugin's folder under `~/.claude/plugins/` and run `bin/agentic settle` with `python3` in the worktree? | the work | (a) Yes: the sandbox's `denyRead` names the daemon's run folder alone (`docs/architecture.md` *Role sessions run detached from the user's environment*), and the settle runs as *Scope* item 8 states. (b) No: the daemon names the folder in the sandbox's read allowance, or runs the dry run itself and hands its output to the session. No probe ran here: it needs a real role session on the person's Claude Code, which writes Claude Code's own state, such as `~/.claude.json`, outside the scratch folder. Phase 3's real run answers it | (a) | open |
