Closes #553

- "Which prefix the pull request's title takes: `fix:`, since a pull request could open with no link to the screenshots its work item committed and nothing counted them, and the work makes the check and the daemon count them and the daemon write them; `feat:` came closest, for the links section the daemon now writes, but it serves the fix alone." (`frame/plan.md` *Judgments of the run*, the row on the title's prefix, `Judgment` cell)
- "`frame/design.md` *Scope*; `changelog.md`" (`frame/plan.md` *Judgments of the run*, the row on the title's prefix, `Grounds` cell)
- The issue's first *Done when* item asks the daemon to refuse a body without a shot's link; the daemon also writes the links, since its body held none and a refusal alone would fail every pull request it opens with shots (`frame/plan.md` *Alternatives considered*, A1).

🤖 Generated with [Claude Code](https://claude.com/claude-code)
