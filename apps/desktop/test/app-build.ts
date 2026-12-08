// The global setup of the `app` project (vitest.config.mts): the run builds
// `dist/` once, before its first built-app file, and no built-app file builds
// it. Several built-app files run at once
// (`scripts/layers.mjs#appFilesAtOnce`), each with an app of its own that
// loads `dist/`, so a build beside them would rewrite the files a running app
// loads. It runs in vitest's main process, which carries no
// `OWLERY_TEST_LAYER`, so it calls `buildInto` and not the guarded `buildApp`.
import { join } from "node:path";
import { buildInto } from "./built-app";

export default function setup(): void {
  buildInto(join(__dirname, "..", "dist"));
}
