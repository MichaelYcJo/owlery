# Questions for the planner: fixed waits whose fact is an arrival

What the issue left open and the tree or a probe answered:

- Which waits stand for an arrival: `frame/design.md` *The waits that change*, by the criterion of the first row of `frame/plan.md` *Alternatives considered*.
- Whether the work is cut: `frame/plan.md` *Alternatives considered*, the row on one pull request.
- Whether a check keeps a new one out: `frame/plan.md` *Alternatives considered*, the row on the check.

| # | Summary | Question | Who can answer | Options & what each implies | Default until answered | Status |
|---|---|---|---|---|---|---|
| 1 | Whether the nine waits on a real Claude Code session stand | Nine waits in `pane-session.test.ts`, `pane-memory.test.ts` and `pane-status-line.test.ts` give a real Claude Code session time to draw or to take a line. Only a person's command starts these files, on the person's own login. No probe can run here, since it would spend that person's usage and need their sign-in | a person | **They stand**: a slow start of the CLI can fail such a run, and the person starts it again. **They wait on the CLI's screen**: a run ends sooner, a new release of the CLI that words its screen otherwise breaks the files, and the person has to start each file to see the change hold | They stand | **They stand**, the default taken 2026-12-23: the owner asked that the run go to its end with no stop |
| 2 | Whether the two waits for a composed syllable in the typed runs stand | `editor-typed.test.ts` and `korean-file-edit.ts` each give the input source half a second to compose the syllable of a person's last key, directly before the run takes the keyboard away or saves. The page's text would tell a case that the syllable stands. Only a person who types at a Korean input source starts these runs, so no agent can see a change of them hold | a person | **They stand**: a slow input source can make such an item test less than its name says, and #1230, which holds the next runs of a person, `editors:typed` for the first file and `korean:typed` for the second, takes the change with them. **They wait on the page's text now**: the change merges with nobody having seen it hold at a real input source | They stand | **They stand**, the default taken 2026-12-23: the change goes with the person's run of #1230 |
