# Closing memo: 1797542324-a-check-failed-again-keeps-the-earlier-run

## Not verified

| Item | Who must answer |
|---|---|
| The issue's second *Done when* item on the real path, with no stand-in: with the branch's app following a pull request into the release branch whose one workflow fails at once and prints its attempt number, the row of that check offers "Show output" and shows the first attempt's text; the orchestrator then runs the failed job again at the same head with `gh run rerun --job <id>` and presses nothing in the window until the job has failed again; at the daemon's next read one notification names the check, and "Show output" shows the second attempt's text. Every case of the phase runs the daemon against a stand-in for `gh`, which holds two addresses for one check by the case's own words. | The orchestrator, who opens the probe pull request and runs the job again, and cites `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket*, where it takes the run and closes the row. The run must observe what the paragraph of `trail/phases/phase-1.md` opening **The runs on the real path.** lists. |

## Not done

Nothing. The cases that a break of the phase's units would have left green are named in `trail/phases/phase-1.md`: one mutant of `check-failures.ts#withOutput` survived because the `some` guard before it makes the break unreachable, and is named there.
