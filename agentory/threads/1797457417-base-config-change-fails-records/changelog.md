# Changelog: the pull request check reads the pull request's head commit

Issue #1373: a pull request whose base gained a change to `agentory/config.json` failed `records` and `inspection`, as if the branch had made it.

- **The workflow of the pull request check checks out the pull request's head commit, and no longer GitHub's merge of it into the base.** The check posts its verdict on the head commit, and it read the merge, whose tree holds every change the base gained since the branch forked. A change the base gained after the branch's newest gate run, which the branch has not merged, therefore lapsed the run and the inspection (#1367 on 2026-12-16). The check now judges the commit the daemon judges, and a merge of the base that the branch commits is read as before. A connected repository takes the change when the app moves its workflow to this version.
