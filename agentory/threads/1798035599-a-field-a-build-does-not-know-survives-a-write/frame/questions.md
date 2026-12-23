# Questions for the planner: a field a build does not know survives a write

Judgments the issue left open and the tree answered:

- Which depth is safe to write back: `frame/plan.md` *Alternatives considered*, the second, third and fourth rows.
- Whether an unknown field reaches a client: `frame/plan.md` *Alternatives considered*, the fifth row.
- What becomes of `line-comments.json` with an unknown field in a source or a side: the last row of `frame/grounding.md` *Alternatives dropped*.
- Whether a file states a version: `frame/grounding.md` *Alternatives dropped*, the row on a version.

| # | Summary | Question | Who can answer | Options & what each implies | Default until answered | Status |
|---|---|---|---|---|---|---|
| Q1 | Which files keep a field the build does not know | The issue names `repositories.json` alone, and the same loss stands in others. How far does this work go? The tree shows when each file is written and what it holds. It cannot show how much a lost setting is worth to the person who goes back a release, and no probe measures that | a person | **The two files the daemon writes by itself**: `repositories.json` and `accounts.json`, and the rest stays with #1306. **The repositories alone**: the account part and B7 leave. **Every file of settings too**: five more stores follow in a pull request of their own | **The two files the daemon writes by itself** | open |
