# Changelog: every start of the suite's app draws at one pixel to the point

Issue #1445: the built-app files ran at the scale of whichever display stood first on the machine. On the owner's Mac that was two pixels to the point on one day and one on another, and on GitHub's hosted runner it is one. So a case that read within a device pixel passed every gate on the Mac and failed first on the release's hosted run, as #1377's case of `dialog-foot.test.ts` did on #1415.

- **One scale on every machine.** `BuiltApp.start` passes Chromium's switch `--force-device-scale-factor` to the app on every start, a measurement's and the screenshot run's among them, so the suite's app draws its page at one pixel to the point, the scale the hosted runner draws at, whatever display is attached.
- **Another scale by a variable.** A run that reads the page as a display of two pixels to the point draws it sets `OWLERY_TEST_SCALE=2`. Any decimal number greater than 0 sets the scale, and the start refuses every other value before the app starts, naming the variable and the value. `apps/desktop/test/page-scale.ts` reads the variable.
- **The cases.** `apps/desktop/test/page-scale.test.ts` reads the page's scale and size in an app started with the variable absent and with it set to `2`, and reads that a value naming no scale ends the start. `apps/desktop/test/page-scale-setting.test.ts` reads the values the variable takes and refuses.
- **The documents say it.** `docs/testing.md` *`check` on GitHub* and its Korean edition state the rule, with the runs that showed the difference.
