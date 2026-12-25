# Phase 3: 1798157575-a-role-session-writes-no-file-another-program-runs

## What this phase found

**How the name reaches the stage.** The subject that answers a session's request tells the session's `allowsWrite` the path of each write its role's rule allows, and answers after it returns. `daemon-chain-stage.ts#runStage` sets that function for the session of a stage, and stores and sends the names in the same turn. So a call the rule refuses reaches no name, and nothing of the adapter's runs before the name stands. A session outside a chain's stage has no such function.

**How the name goes.** Each end of a stage passes `daemon-chain-start.ts#withoutLive`, which drops the field beside the process id and the session. The cases end a stage by its own finish, by a refused answer, by the account's usage limit and by a person's stop.

**What the line reads.** It reads the newest stage of the chain in whichever state, and not the working one alone, so the names a daemon's end leaves on a cut stage show too (phase 4). A stage that ended holds none, so the two readings differ in that case alone.

**Two gaps of the frame, filled here, for the proofer.**

- Which part of a crowded line gives way. The frame names the part's place and its ink, and not that. The words of an expected spend go first, as before, then the count of the decisions down to its first number, and "Wrote a file that runs" last. The first order taken, with the count last, cut the words to "Wro…" on the scene's crowded line, so they said nothing: the first screenshot run showed it. `docs/design.md` and its Korean edition state the order, and `frame/design.md` `## Rule changes` holds the two sentences of each.
- Which work item of the scene shows it. The frame asks for one whose working stage holds a path. `docs/design.md` *A pull request that changes the window carries its screenshots* says that no shot shows a stage at work, since the daemon reads a stored running chain as stopped. So the scene's work item whose build of phase 2 failed is now one whose build the daemon's end cut, and that stage holds the path. The words, the place and the ink are the same ones. The paragraph of that section which counts the scene's work items says so in both editions; it describes the scene and states no rule, so `## Rule changes` holds no item for it.

**R2.** The four statements are rewritten, `docs/design.md` and `docs/design.ko.md` with two further sentences of the same row, on the face the words are set in and on what gives way.

**The shots.** The run was taken three times. The first showed "Wro…". The second, after the order changed, showed "Wrote a file that ru…": the shrink still gave the words a part of a pixel, and an ellipsis takes the end of words that miss any part of one. The case had let half a pixel pass, and now lets 1/64 pass. The third is the one committed, `screenshots/night-watch-dark-inbox.png` and `screenshots/night-watch-light-inbox.png`, each opened and held against the row "A line of the inbox" of `docs/design.md`. In both, the line "Build the export of the archive" reads "The build of ph…", "1 hea…", "Wrote a file that runs" and "1 new": the words stand after the decisions and before the badge, whole, in the label's face and the faint ink of the words beside them, with no colour or weight of their own, and the decisions give way down to their first number as the row states. The other lines read as before.

The name before the answer was seen red with the two acts in the other order, and with the name taken out; its end was seen red with the field kept by `withoutLive`:

```
agentic mutate apps/desktop/src/daemon/daemon-role-sessions.ts <1 --replace pair, twice> --tests "pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs test/chain-run-files-live.test.ts --bail 1"
red, red
agentic mutate apps/desktop/src/daemon/daemon-chain-start.ts <1 --replace pair> --tests "pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs test/chain-run-files-live.test.ts --bail 1"
red
```
