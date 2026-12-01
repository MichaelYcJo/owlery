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
    // The display is on in the runs this case is given, so the page draws.
    await expect((app as BuiltApp).until("false", "a state that never holds", 300)).rejects.toThrow(/^the window never showed a state that never holds; the page was visible and drew a frame within \d+ ms$/);
  });
});
