# Changelog: the merge press's test helper holds the pull request watch's reads past each case's limit

Issue #1335: a case of `daemon-merge-pull-request.test.ts` counted a read of the pull request watch among the calls of `gh` the press made, under load, and failed. The failure no longer happened at the base once the helper waited for the daemon's answer to a refresh (#1407). This work removes what was left of its cause. It changes no file the app ships.

- **The helper's watch intervals follow the case limit.** `pressing` started its daemon with a watch that reads again after 60 s, written as a number apart from the case limit of the suite. It now takes the case limit as that interval, so the watch's next timed read falls after the end of any case that began before it, and a later rise of the limit carries to the helper with no edit.
