Closes #572

- "Which prefix the pull request's title takes: `refactor:`, since the work cuts three test files past the 800-line guide into modules by subject and changes no case, title or assertion; `test:` came closest, since every file it changes is a test file, but nothing a case checks changes." (`frame/plan.md` *Judgments of the run*, the row on the title's prefix, `Judgment` cell)
- "`frame/design.md` *Scope*; issue #572" (`frame/plan.md` *Judgments of the run*, the row on the title's prefix, `Grounds` cell)
- "What answers the issue's second *Done when* for `chain-pull-request.test.ts` (about 81 s) and `chain-start.test.ts` (about 62 s), which stand past the `pty` layer's budget of 60 s and under the guide of 800 lines? The tree cannot answer it: `docs/testing.md` *The budget* answers a file past its budget with a cut of its cases' time, and the issue offers a written reason in its place, which is a rule that *The budget* does not hold. Which of the two the product keeps is the person's. No probe answers it either: where the two files' time stands is read in a whole run, which no agent runs (contract rule 2), and the times the issue gives stand in no file of the tree (`frame/design.md` G11)." (`frame/questions.md` Q1, `Question` cell)
- "(a)" (`frame/questions.md` Q1, `Default until answered` cell)
- "(a) This work leaves both files as they stand, and the orchestrator files an issue to cut where their cases' time stands, by `docs/testing.md` *A case that only reads an input is a call*. The second *Done when* is then met for `chain-judgments.test.ts` alone in this pull request." (`frame/questions.md` Q1, `Options & what each implies` cell, option (a))

🤖 Generated with [Claude Code](https://claude.com/claude-code)
