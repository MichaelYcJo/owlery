Part of #636

- "Which prefix the pull request's title takes: `test:`, since the change is to the built-app harness and two test files alone, and makes the cases wait past the reload they ask for; `fix:` came closest, but no product code changes." (`frame/plan.md` *Judgments of the run*, the row on the title's prefix, `Judgment` cell)
- "Where do the two hosted failures the frame left out of scope go? To issues of their own in the milestone `hardening: boundaries and edge cases`: #653 for `terminal-basics.test.ts`'s keyboard read after Cancel, and #654 for `machine-dialog.test.ts`'s null read of the dialog." (`frame/plan.md` *Judgments of the run*, the row on the two hosted failures, `Judgment` cell)
- "Does #636 close with that item still open?" (`frame/questions.md` Q1, `Question` cell)
- "(b): the pull request links #636 without a closing keyword. The orchestrator writes in #636 that the first item is met by this pull request, and leaves the issue open for scenario 10." (`frame/questions.md` Q1, `Default until answered` cell)
- "The orchestrator takes the runs once the pull request opens, before it merges. A failure of either file in them goes back to the framer as a regression with its log." (`frame/questions.md` Q2, `Default until answered` cell)

🤖 Generated with [Claude Code](https://claude.com/claude-code)
