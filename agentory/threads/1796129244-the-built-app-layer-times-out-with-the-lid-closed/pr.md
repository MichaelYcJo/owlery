Part of #496

- "Which prefix the pull request's title takes: `fix:`, since a start of the built app in the background now keeps Chromium from backgrounding its page and macOS from suspending it, a change of the shipped app's main process that the built-app layer's timeouts with the lid closed called for; `test:` came closest, for the harness's new message on a failed wait, but the change that answers the issue is the app's." (`frame/plan.md` *Judgments of the run*, the row on the title's prefix, `Judgment` cell)
- "`frame/design.md` *Scope*; `changelog.md`" (`frame/plan.md` *Judgments of the run*, the row on the title's prefix, `Grounds` cell)
- The run with the lid closed and the display off (S1, the issue's *Done when* 2) is not taken in this work item and stays on #496, as the owner chose on 2026-12-02; the run taken that day had the lid closed and the external display on, and passed (`frame/questions.md` Q1; `frame/plan.md` *Judgments of the run*, the row of 2026-12-02).

🤖 Generated with [Claude Code](https://claude.com/claude-code)
