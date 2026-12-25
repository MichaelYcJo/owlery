# Phase 1: 1798182941-the-pane-links-cases-wait-on-what-they-read

## What this phase found

**The frame holds.** With the pointer moved on past the card, the card leaves, in the built app at its own speed and slowed. The frame had left that unverified.

**The red on the helper as it stood** is the first mutant below, which takes out the step past the card and leaves the helper's earlier body. It fails after 30 s with "the window never showed no link under the pointer, and no card", the message of the hosted failures. The other mutants break the wait for the card to leave, the choice of a cell by the card's box, and the fall to the tile's last row in `apps/desktop/test/terminal-pane.ts#pointAway` and `apps/desktop/test/terminal-pane.ts#pastTheCard`. The cases were seen red so:

```
agentic mutate apps/desktop/test/terminal-pane.ts --replace <the step past the card> 'if (at.x < 0) {' --replace <the wait's card> <the wait without it> --replace <the test of the card's box> 'return' --replace 'of [${EMPTY_ROW}, rows - 1])' 'of [${EMPTY_ROW}])' --tests 'node scripts/test-in-electron.mjs test/pane-links.test.ts -t "L1|fails at a card|no cell to go" --bail 1' --cwd apps/desktop
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (98.4s)
```

**Choices taken from the rows left to the build** (`frame/plan.md` *Alternatives considered*):

- *Which cell past the card the pointer goes to.* The harness reads whether the element at the pointer's place stands in the card. If it does, the pointer goes to the last cell the card's box does not cover, of the row no case prints on, or else of the tile's last row, where the cursor stands. No link stands on either. The cell stays inside the terminal, because a terminal that the pointer leaves keeps its replies for the row it was on and would not ask for that row's links anew.
- *A further statement of R1.* The search of the frame printed none that states the old place, and no other was found.

**The harness hides no defect of the app.** It moves on once. A case keeps the app from reading that the pointer left the card, and the harness's wait then fails with its message. `apps/desktop/test/terminal-pane.ts#pointAway` takes a bound for that case, in place of 30 s.

**A state the frame does not name:** a card that covers both rows whole leaves the pointer no cell to go to. The harness then fails and says so, and a case holds it. In the cases' pane the app's own card, at its own width, leaves cells free beside it.
