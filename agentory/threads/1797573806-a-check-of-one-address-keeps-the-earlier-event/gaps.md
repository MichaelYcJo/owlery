# Closing memo: 1797573806-a-check-of-one-address-keeps-the-earlier-event

## Not verified

| Item | Who must answer |
|---|---|
| closed The issue's second *Done when* item on the real path that `frame/plan.md` *Phases* row 1 names, with no stand-in for `gh`: in the app built from the branch, following a pull request into the release branch, a commit status `probe-1475` posted `failure` at the head with the description `attempt 1` and one fixed `target_url` shows "Show output" with `attempt 1`; the same context posted again at the same head with the same `target_url`, first `pending`, then `failure` with `attempt 2`, both between two reads of the daemon, raises one notification that names the check at the next read, "Show output" shows `attempt 2`, and the stored event holds the second failed post's start (S1, S8). The crafter cannot take it: posting a status on GitHub is an act contract rule 6 withholds from every agent. | Answered by the orchestrator's run on 2026-12-18, bound 20 minutes, which ended in 82 s: the app built from the branch at `e86367c6c` followed probe pull request #1520 into a probe base, with a `gh` that refused every write and refused none. The status `probe-1475` posted `failure` with `attempt 1` at 08:09:35Z was one stored event at the head with that start and the fixed address, and "Show output" showed `attempt 1`. The same context posted `pending` at 08:10:25Z and `failure` with `attempt 2` at 08:10:26Z, both between two reads of the daemon; at the next read the stored event stood alone with `startedAt` 08:10:26Z and a new `since`, the run folder held `attempt 2` alone, one notification "Check failed: probe-1475" was raised, and "Show output" showed `attempt 2`. G1 holds: `gh` gives a status context's `startedAt` as its latest post. The same driver over a build of the base failed the event's replacement, the notification and the output on a stand-in `gh`. #1520 was closed unmerged and its branches deleted. |

## Not done

nothing
