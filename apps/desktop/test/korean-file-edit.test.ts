// layer: app
// The Korean input regression test of the window's editor (#1083). It starts
// the built app, opens a file of a work item for editing in the Files tab,
// replays each line of `fixtures/korean-input.json` and each ending of a
// composition into the drawing through Electron's debugging port, saves, and
// reads the file's bytes on disk. A save asked while a syllable is still
// composing is among the endings. It does not stand for a macOS input source:
// `pnpm run korean:typed`, which a person runs at a release, types the same
// lines into the same file after it types into the terminal pane, under its
// variable. The cases of the functions stand in `korean-file-edit-run.test.ts`.
// The typed run keeps its record item by item through `typed-record.ts`.
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { atRestAfterFailure, STOP_MS } from "./built-app";
import { documentOf } from "./editor-korean";
import {
  barFor,
  expectedFile,
  fileItems,
  fileVerdicts,
  type FileTyped,
  NOTE,
  openFile,
  type Place,
  replayActs,
  replayedItem,
  SAVING,
  startEditor,
  typedItem,
} from "./korean-file-edit";
import { readFixture, replaySteps, showBar, versions } from "./korean-pane";
import { temporaryRepository } from "./repositories";
import { keeping, typedRecord } from "./typed-record";

const items = fileItems(readFixture().lines);
/** The run a person types at a release, started by `pnpm run korean:typed`. Without it the file is the replayed case. */
const TYPED = process.env.OWLERY_KOREAN_TYPED === "1";

describe.skipIf(TYPED)("Korean typed into the window's editor", () => {
  let place: Place;
  let repository: ReturnType<typeof temporaryRepository>;

  beforeAll(async () => {
    repository = temporaryRepository("korean-file-edit");
    place = await startEditor(repository, false);
    // The app starts in the background, and the page of a window without the system's focus reports none.
    await place.app.cdp("Emulation.setFocusEmulationEnabled", { enabled: true });
  }, 120_000);

  afterAll(async () => {
    // A case that failed before the last one leaves the app running.
    await place.app?.stop();
    repository?.remove();
  }, STOP_MS);
  // Each case types into the one file the start opened, so after a failed case the page is loaded anew and that file opened again.
  afterEach(...atRestAfterFailure(() => place.app, () => openFile(place)));

  it("draws the file for editing, with the keyboard the case gives it", async () => {
    expect(await place.app.evaluate(`document.querySelector("#files .file-text .cm-content").getAttribute("contenteditable")`)).toBe("true");
  });

  it.each(items.map((item) => [item.name, item] as const))("leaves the file as typed for %s", async (_name, item) => {
    const read = await replayedItem(place, item);
    // The first line's syllable stands in the drawing while it is composed, as it does in the terminal pane and in #1082's replay.
    if (item.whileComposing !== null) expect(read.composed, `${item.name}: the drawing while the syllable composed`).toBe(documentOf(item.whileComposing));
    expect(read.file, `${item.name}: the file's bytes`).toBe(expectedFile(item));
  });

  // The run a person types is the same code, and a replay stands in the person's place for the items below, one of each way the run ends an item: a key, the save shortcut, the keyboard leaving, and "Save" pressed while the syllable composes.
  it.each([items[0]!, ...items.filter((item) => item.name === "ended by the save shortcut" || item.name === "ended by the keyboard leaving the editor" || item.name === SAVING)].map((item) => [item.name, item] as const))(
    "runs the typed run's own steps for %s with a replay in the person's place",
    async (_name, item) => {
      await place.app.evaluate(NOTE);
      const at: [number, number] = [items.indexOf(item), items.length];
      const typed = typedItem(place, item, at);
      // The person acts once the bar names the item, which the run shows after it gave the fresh document the keyboard.
      await place.app.until(`document.getElementById("korean-typed-bar")?.textContent === ${JSON.stringify(barFor(item, at[0], at[1], false))}`, "the bar naming the item");
      await replaySteps(place.app, item.composing);
      await replayActs(place.app, item.rest);
      const result = await typed;
      expect(result, `${item.name}: the typed run's read`).toMatchObject({ item: item.name, expected: expectedFile(item), read: expectedFile(item), again: false });
      expect(result.noted.some((event) => event.type === "keydown" && event.inEditor), `${item.name}: the events the run noted of the typing`).toBe(true);
    },
  );
});

describe.runIf(TYPED)("the typed run of the window's editor", () => {
  it("leaves the file as typed for every line and ending a person types, and prints what read otherwise", async () => {
    const repository = temporaryRepository("korean-file-edit-typed");
    const place = await startEditor(repository, true);
    const record = typedRecord<FileTyped>("owlery-korean-file-edit-", versions(new Date()));
    // Written to the run's own output: the suite's runner shows nothing a case hands to `console.log`.
    process.stdout.write(`\nThe record of the typing is kept in ${record.path}, item by item.\n\n`);
    // A person stops the run with Ctrl-C, which no `finally` outlives. The daemon is no child of the run, so it is ended here.
    const end = (): void => {
      place.app.stopNow();
      repository.remove();
    };
    const interrupted = (): void => {
      end();
      process.exit(130);
    };
    for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"] as const) process.once(signal, interrupted);
    process.once("exit", end);
    try {
      await keeping(record, async () => {
        await place.app.evaluate(NOTE);
        await showBar(place.app, "The window's editor: the run begins. Type nothing until the bar names a line.");
        for (const [index, item] of items.entries()) record.took(await typedItem(place, item, [index, items.length]));
        await showBar(place.app, "The run is over: its terminal names what read otherwise.");
        const results = record.results;
        process.stdout.write(`\n${[...fileVerdicts(results), "", `Every event the typing produced is in ${record.path}.`].join("\n")}\n\n`);
        expect(results.filter((result) => result.read !== result.expected).map((result) => result.item)).toEqual([]);
      });
    } finally {
      for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"] as const) process.off(signal, interrupted);
      process.off("exit", end);
      await place.app.stop();
      repository.remove();
    }
    // A person types each line and each ending, about half a minute each, so the limit is an hour and no agent's run times it.
  }, 3_600_000);
});
