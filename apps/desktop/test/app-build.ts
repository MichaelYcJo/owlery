// The global setup of the `app` project (vitest.config.mts): the run builds
// its app once, into the run's own app folder (`run-app.ts`), before its first
// built-app file, and no built-app file builds it. Several built-app files run
// at once (`scripts/layers.mjs#appFilesAtOnce`), each with an app of its own
// that loads that folder, so a build beside them would rewrite the files a
// running app loads. A run whose environment names no app folder, one started
// without the launcher, is refused here before it builds anything, so it
// writes nothing into `apps/desktop/dist` (issue #1607).
import { makeRunApp } from "./run-app";

export default async function setup(): Promise<void> {
  await makeRunApp();
}
