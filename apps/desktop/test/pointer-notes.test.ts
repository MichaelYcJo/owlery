// layer: app
// What the notes of ./pointer-notes.ts tell apart in the built app: a press
// of a key and one of the mouse, each of which takes a link's card or keeps it
// from showing, and a move of another at the very place the harness's pointer
// rested. The notes' other cases stand in ./pane-links.test.ts, beside the
// cases whose misses the notes explain.
import { describe, expect, it } from "vitest";
import { KEYS } from "./built-app-presses";
import { withNotes } from "./pointer-notes";
import { app, CARD_SHOWN, cell, EMPTY_ROW, OVER_LINK, pointAt, pointAway, startApp } from "./terminal-pane";

describe("the notes of what reached the page of the built app", () => {
  startApp();

  /** Brings the pointer from a row with no link onto the first row's link, and answers where it is. */
  async function ontoTheLink(): Promise<{ x: number; y: number }> {
    await pointAway();
    const at = await pointAt(9, 0);
    await app.until(OVER_LINK, "a link under the pointer");
    return at;
  }

  /** A wait for the card that ends with the notes where it runs out. Its bound is shorter than `STATE_MS`, since its running out is the fact. */
  const cardComes = (): Promise<void> => withNotes(app, () => app.until(CARD_SHOWN, "the card of the address", 500));

  it("names a press of a key, on a link and on a row with none", async () => {
    await ontoTheLink();
    await app.key("body", KEYS.Escape);
    await expect(cardComes()).rejects.toThrow(/; at \d+ ms a link came under the pointer; .*at \d+ ms a press of the key Escape/);
    await pointAway();
    await app.key("body", KEYS.Escape);
    await expect(cardComes()).rejects.toThrow(/, the page saw at \d+ ms a press of the key Escape$/);
  });

  it("names a press of the mouse", async () => {
    const at = await ontoTheLink();
    // The press is sent as the page stands: the pointer rests on the link already.
    await app.rawInput("Input.dispatchMouseEvent", { type: "mousePressed", ...at, button: "left", clickCount: 1 });
    await app.rawInput("Input.dispatchMouseEvent", { type: "mouseReleased", ...at, button: "left", clickCount: 1 });
    await expect(cardComes()).rejects.toThrow(/; at \d+ ms a link came under the pointer; .*at \d+ ms a press of the mouse/);
  });

  it("names a move of another to the place the harness's pointer rested at before", async () => {
    await ontoTheLink();
    const rest = await cell(9, EMPTY_ROW);
    // The main process sends the move, as the system does one of a person's.
    await app.evaluateMain(`void electron.BrowserWindow.getAllWindows()[0].webContents.sendInputEvent(${JSON.stringify({ type: "mouseMove", x: Math.floor(rest.x), y: Math.floor(rest.y) })})`);
    await app.until(`!(${OVER_LINK}) && !(${CARD_SHOWN})`, "no link under the pointer, and no card, at the move");
    await expect(cardComes()).rejects.toThrow(new RegExp(`a move of the pointer to ${Math.floor(rest.x)}, ${Math.floor(rest.y)}, which the harness did not send; at \\d+ ms the link under the pointer went`));
  });
});
