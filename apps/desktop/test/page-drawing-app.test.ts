// layer: app
// The page's drawing state as the harness's wait on what the window shows names it, read from the page of an app started in
// the background. `page-drawing.test.ts` holds the words on given readings.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { BuiltApp, STOP_MS } from "./built-app";

describe("a wait on what the window shows that never came", () => {
  let app: BuiltApp | undefined;

  beforeAll(async () => {
    app = await BuiltApp.start({});
  });

  afterAll(async () => {
    await app?.stop();
  }, STOP_MS);

  it("ends its failure with the page's visibility state and whether the page drew a frame within the bound", async () => {
    const started = app as BuiltApp;
    const failed = await started.until("false", "a state that never holds", 300).then(
      () => "",
      (error: Error) => error.message,
    );
    // The page's state as the page answers it after the wait: visible with the display on, and whatever a start in the background answers with the displays off. A started app's page draws in either, or no wait of the layer comes.
    const visibility = await started.evaluate<string>("document.visibilityState");
    expect(failed).toMatch(new RegExp(`^the window never showed a state that never holds; the page was ${visibility} and drew a frame within \\d+ ms$`));
  });
});
