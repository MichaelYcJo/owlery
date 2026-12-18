# Changelog: the Files tab's case waits for the daemon's read of its commit before it reads the strip

Issue #1451: on the hosted runner the first case of `apps/desktop/test/files-view.test.ts` read four tabs in the view's strip where it expected three. The product held no defect: the daemon's timed read of the case's own commit starts the crafter's place, and that puts the inspection sheet's tab in the strip, at a time the case did not order.

- **The suite's case no longer reads the strip across the daemon's read.** The setup of the Files tab's built-app file opens the shown work item's view and waits until the strip holds the inspection sheet's tab, which the daemon's read of the setup's commit brings. The first case then reads the strip as it stands, the sheet's tab first, and the file's other cases no longer meet that read while they count the Files tab's reads. No behaviour of the app changes.
