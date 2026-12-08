// layer: logic
// The cut of a text the daemon keeps (`src/daemon/daemon-text.ts#cutText`):
// a pane's state text among them, which the daemon cuts as its agent's event
// arrives (`daemon-panes.ts#PanesSubject`). The cut as the inbox lists a
// question's text stands in `daemon-panes-agent-state.test.ts`.
import { describe, expect, it } from "vitest";
import { cutText } from "../src/daemon/daemon-text";

describe("cutText", () => {
  it("keeps 2000 characters of a state's text, and cuts inside no character", () => {
    expect(cutText("x".repeat(2000))).toBe("x".repeat(2000));
    expect(cutText(`${"x".repeat(2000)}y`)).toBe("x".repeat(2000));
    // An owl is two characters of a text, and the cut would fall between them.
    expect(cutText(`${"x".repeat(1999)}\u{1F989} and more`)).toBe("x".repeat(1999));
    expect(cutText(`${"x".repeat(1998)}\u{1F989} and more`)).toBe(`${"x".repeat(1998)}\u{1F989}`);
    expect(cutText(null)).toBeNull();
  });
});
