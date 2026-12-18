# Changelog: a built-app case no longer presses the refresh into a refresh still under way

Issue #1516: the hosted `app` job of release 0.10.2's pull request into `main` failed the neutral check's case of `apps/desktop/test/pull-request-comments-view.test.ts` after 30 s. The case pressed the sidebar's refresh while the skipped check's case's refresh was still under way. The window keeps one refresh request at a time and drops that press, so the pull request was not read again and the view kept the earlier answer.

- **A built-app case presses the refresh through `apps/desktop/test/refresh-press.ts`.** It presses only once the window's earlier refresh has its answer and returns once its own press's answer has come. The presses of `apps/desktop/test/pull-request-comments-view.test.ts`, `apps/desktop/test/draft-releases-view.test.ts` and the screenshot helpers `apps/desktop/test/screenshots-check.ts`, `apps/desktop/test/screenshots-comments.ts` and `apps/desktop/test/screenshots-views.ts` go through it. A case of the first file holds a press that follows a refresh under way.
- **The waits on the checks' result name what the view held.** A wait of the first file on `#pull-request-checks` that runs out says the text the element held at its last read.
- **`docs/testing.md` and `docs/testing.ko.md` state the rule** in *Waits* and *기다림*.
