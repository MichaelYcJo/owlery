// layer: app
// The editors' measurement (#1082): CodeMirror 6 and Monaco each draw a file
// in the built app's page, one launch for each scenario, component and run,
// with the memory read as `memory.ts` reads it, and Korean is replayed into
// each, one launch for each component (`editor-korean.ts`).
// `pnpm run measure:editors` sets `OWLERY_MEASURE_EDITORS` and takes it.
// Without the variable the file starts no app and fetches no package; the
// cases of the measurement's own functions stand in
// `editor-measurement-plan.test.ts`, `editor-candidates.test.ts` and
// `editor-korean.test.ts`.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { type BundledFile, fetchingOf, prepareCandidates, removeBundles } from "./editor-candidates";
import { type KoreanRead, koreanTable, replayKorean, replaysOf } from "./editor-korean";
import { type EditorRun, editorHeading, editorTables, launchesOf, measureEditor, measuring } from "./editor-measurement";
import { versions } from "./korean-pane";
import { startOf, thrownAway, treeNow } from "./memory";

describe.runIf(measuring(process.env))("the editors' measurement", () => {
  // A skipped suite's body still runs when the file is collected, so the plan is read only where the measurement runs, which `launchesOf` holds.
  const launches = launchesOf(process.env);
  const replays = replaysOf(process.env);
  const start = startOf(process.env);
  const runs: EditorRun[] = [];
  const korean: KoreanRead[] = [];
  let files: BundledFile[] = [];

  // The tree as the build read it, so the line over the tables names what was measured though the tree changes during the run.
  let tree = { commit: "", changed: false };

  // A fetch of every package and a bundle of each setup, before the first launch, so a package the registry does not serve fails the run before any launch.
  beforeAll(async () => {
    tree = treeNow();
    // The bundles leave the run's app folder with the run's process, a run a person stops with Ctrl-C among them, whose launch exits the process, so no other file of the run starts an app beside them.
    process.once("exit", removeBundles);
    files = await prepareCandidates(fetchingOf(process.env));
  }, 300_000);

  afterAll(() => {
    removeBundles();
    process.off("exit", removeBundles);
    // Written to the run's own output: the suite's runner shows nothing a case or a hook hands to `console.log`.
    process.stdout.write(`\n${editorHeading(versions(new Date()), tree)}\n\n${editorTables(runs, files)}\n\n${korean.length === 0 ? "" : `${koreanTable(korean)}\n\n`}`);
  });

  // A launch makes one work item with one pane, draws its files, waits 30 seconds, and reads the renderer 3 s after the collection, as `memory.test.ts`' scenarios of one pane took 32 to 36 s on 2026-12-07; `four` makes four panes. The limit is that of `memory.test.ts`.
  it.each(launches)("measures $scenario with $candidate, run $run", { timeout: 150_000 }, async (launched) => {
    const measured = await measureEditor(launched, start, files);
    runs.push(measured);
    expect(measured.left, "the processes that were still there after the stop").toEqual([]);
    expect(thrownAway(measured.samples, start), "the run is thrown away").toBeNull();
  });

  // A Korean launch makes one work item with one pane and replays each line and ending of `editor-korean.ts` into a fresh document, with no sample of the memory. The limit is the measurement's own.
  it.each(replays)("replays Korean into $title", { timeout: 150_000 }, async (candidate) => {
    const replayed = await replayKorean(candidate, start, files);
    korean.push(...replayed.reads);
    expect(replayed.left, "the processes that were still there after the stop").toEqual([]);
  });
});
