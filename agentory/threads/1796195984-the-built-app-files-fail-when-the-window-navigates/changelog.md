# Changelog: the built-app files fail when the window navigates

Issue #636. On GitHub's hosted runner the `app` job failed `test/pane-links.test.ts` with `Inspected target navigated or closed`, and `test/terminal-basics.test.ts` scenario 10 with waits that ran out. This changes the test harness only. The app and its daemon do not change.

- **A case that reloads the window's page now does it through `BuiltApp.reload`, which returns once the new page has loaded and shows a screen.** The failing set-up sent `location.reload()` and polled at once. On a slow page the port answers the first poll with the navigation error. On a page slowed 20 times that sequence failed 14 times in 40, and the new reload failed none. `test/pane-links.test.ts` and the case "stays on its own page…" of `test/terminal-basics.test.ts` use it.
- **A navigation no case asked for still fails the call that meets it, and the error now names the call.** The message holds the port's method and, for an evaluate, the start of its expression, where the hosted logs of #636 named no caller.
- **A failed wait or a failed evaluate of `BuiltApp` says where the page loaded anew under the case,** so the next hosted failure of any built-app case says whether its window navigated.
- **Scenario 10's waits on the Save's answer name the Save's state when they run out:** what the daemon's `stage-models.json` holds, the dialog's refusal line, and whether Save is disabled. Its cause is still open: no run showed it, and this work adds no fix for it.
- **`test/built-app-navigation.test.ts` holds these on a page slowed 20 times.**
