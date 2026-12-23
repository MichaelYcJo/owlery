# Changelog: cases of the suite that failed under load hold when an answer comes late

Issues #1707, #1772 and #1808: three cases of the desktop app's suite, and one more that a comment of #1707 names, failed now and then under load. The app did what its rules say in each run that was reproduced, so nothing in the app changes. Each case took for granted an order that load can turn round.

- **The case of the release dialog's kept plan waits for the setup's plan before it counts (#1707).** The dialog asks two plans as it is used, and the call of the first could come after the count.
- **The case of a failed broad gate holds the gate until it has read the second pull request's hold (#1772).** The hold ends when the first work item's chain stops, so a gate that failed at once could end it before it was said. The gate's command also ends once the case's cleanup has run, so a case that fails early leaves no process.
- **The case of a release's hold that begins during a merge no longer asserts what the second work item compared (#1707).** A new case holds the fact behind that assertion: a hold that begins while GitHub compares a head with its base goes before the sentence about the base's tip.
- **The case that sets the pull request check beside the daemon is two cases (#1808).** One asks both about each name in one call, and the other reads the inspection end to end at four heads. That second case took 2.4 s, where the old one took 8.6 s.
- **The cleanup of the snapshot's hanging filter takes a process that ended by itself for ended.** It read whether the process ran and then signalled it, and the process could end between the two.
