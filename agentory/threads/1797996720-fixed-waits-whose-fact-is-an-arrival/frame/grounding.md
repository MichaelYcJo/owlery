# Grounding: fixed waits whose fact is an arrival

In the commands below, `<frame>` is the framer's scratch directory. The probes ran in clones of the branch there, made with `git clone --no-local`, and nothing of them is in the tree.

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `docs/testing.md` *Waits*, the first rule | A fixed wait is wrong for a state a case can read, and right for an absence, a limit that passes and an order. The criterion of `frame/design.md` says how the two are told apart |
| `docs/testing.md` *Waits*, the rule that every wait goes through `waits.ts` | Each new wait on a state takes `STATE_MS`. A shorter bound is right only where running out is the fact, so rows 39 to 41 lose theirs |
| `docs/testing.md` *The layers*, the rule on a class of the suite's cases | The class is listed by a search over the text of the tests at the commit read, and not from the issue's count |
| `CLAUDE.md` *Framing and research* | What produces the symptom is named first, and a longer wait is no answer to it |
| `CLAUDE.md` *Work items across sessions and machines* | No phase is more than one spawn closes, and a measure comes before a mechanism |

## Facts

- **What produces the symptom is the case's own fixed span, standing where an order is missing between the case and what it needs.** Load decides only when it shows. It stands in this repository's tests, and it is what the issue asks to change.
- **The class is 275 waits in 98 files.** executed: `git grep -n 'pause(' -- apps/desktop/test` prints 279 lines in 100 files. Four are no wait: the definition in `waits.ts`, two lines of source text in `limits.test.ts`, and the refused call in `waits-calls.test.ts`. Each of the 275 was read in its case. The issue counted 245, and its comment 270 in 95 files, at earlier commits.
- **Of the 43 waits, 29 fail their case when late and 13 let it pass unproved.** One is a second wait for a claim the wait after it holds. Read, but for the rows below.
- **With every fixed wait ended at once, 13 cases of the 84 test files run fail: 12 hold a row of the table, and one holds a limit that passes.** executed: `pause` of a clone ends after 0 ms, and each file ran alone by `node scripts/test-in-electron.mjs test/<file>`. The rows are 5, 8 to 11, 13 to 16, 31 to 33, 39, 40 and 43. The one right case is of `chain-gate.test.ts`, where a command ignores its signal past a limit. The run found row 43, which the reading had taken for an absence. On a machine that is not loaded it finds no wait of harm `P`, and no row whose state comes within a few milliseconds. `editor-typed.test.ts` skipped its one case. Not run: `waits`, `waits-calls` and `worlds`, whose waits are the span itself, `screenshots`, `role-session`, and the three files of the real Claude Code session.
- **The state of every row was built and holds.** executed: each row was changed as `frame/design.md` says in `<frame>/clone2`, and each file was run alone by `node scripts/test-in-electron.mjs test/<file>`. Every case passed. The files that call the replay of row 20 passed too. None ran under the typecheck or the lint. unverified: the crafter runs both.
- **A watch of a log needs two turns of the event loop before it reports an append.** executed: `session-log.test.ts` and `daemon-panes-agent-state.test.ts` in `<frame>/clone2`. With no turn, two cases of each file ran out their 30 s. With one turn, one case of `session-log.test.ts` did. With two, all passed. The number is bounded outside the repository by how Node's event loop arms a file's watch on macOS: the first turn can run before the loop's next poll.
- **A batch written directly after the event that names the log is lost to a watch not yet armed, until the next append.** executed: row 20 built with the read to the end alone, without the armed watch, ran out 30 s in two cases of `daemon-panes-agent-state.test.ts` and one of `daemon-panes-claude.test.ts`. With both it passed.
- **The terminal of the window answers a status query, and the pane's process is handed the answer.** executed: rows 37 and 38 in `find-bar.test.ts` on the built app, six cases of six passed. The stand-in for the shell writes each byte it is handed to a file, and a terminal answers a query only after what was printed before it.
- **The delays of S1 and S2 were not run**, except the wait taken out for rows 15, 18 and 22. unverified: the crafter runs them, and the phase record holds what each showed.
- **Nothing keeps a new wait of the wrong kind out today.** `pause` throws without a reason, and `apps/desktop/scripts/case-candidates.mjs` names no wait.
- **Five waits that stand have no comment that says why, or a wrong one.** executed: a script over the lines above each call, and then read.
- **Three files start a real Claude Code session only where a person's command asks for it.** `pane-session.test.ts`, `pane-memory.test.ts` and `pane-status-line.test.ts` skip their cases in every other run.

## Alternatives dropped

| Approach | Failure scenario | Why dropped |
|---|---|---|
| A longer fixed wait, a retry or a rerun of the case | A machine under more load passes the longer wait too, and a case of harm `P` still passes unproved | It answers the symptom, and leaves the missing order in the case |
| Every fixed wait that stands becomes a wait on a state too | An absence has no state to wait on, so the case would read at once and pass where the thing comes later | The time is the fact there |
| The daemon reports to a case that a message, a read or a watch is done | A message only tests read ships to every person | The daemon's own fields and `settled` tell it already |
| A check that names a new wait by its reason's words | A reason worded otherwise passes, and a right one that names an arrival is refused | A script does not judge meaning |
| A run with every fixed wait ended at once, as a gate | It fails right cases whose fact is a limit that passes, and passes the 13 waits of harm `P` | It is a measure and no verdict |
| The armed watch's wait stands in `waits.ts` or in `daemon-run.ts` | The first would name one file's watch among the waits of every case, and the second is loaded by no case of the log alone | A subject of its own takes a module of its own |
| The wait of `screenshots.test.ts` changes here | It meets #1209's rewrite of the file and owes the screenshot run | Its fact is the length of a motion, so it stands by the criterion |
