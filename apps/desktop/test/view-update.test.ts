// layer: logic
// What the window says of a newer release (src/renderer/view/update.ts): the
// status line's notice and the update's dialog for each answer. The built app
// draws them in ./update-app.test.ts.
import { describe, expect, it } from "vitest";
import { RELEASES_PAGE } from "../src/shared/releases";
import { RELEASES_PAGE_SAYS, updateDialog, updateNotice } from "../src/renderer/view/update";

describe("updateNotice", () => {
  it("names the version that is available, and says nothing of a build that cannot update itself or with nothing to say (S1, S5)", () => {
    expect(updateNotice({ kind: "available", version: "0.9.0" })).toBe("Owlery 0.9.0 is available.");
    expect(updateNotice({ kind: "none" })).toBe("");
    expect(updateNotice({ kind: "cannot" })).toBe("");
  });
});

describe("updateDialog", () => {
  it("says the look runs, and for each answer what it found (S2, S4, S5, S14, S17)", () => {
    expect(updateDialog(null)).toEqual({ head: "Looking for a newer release", says: "Owlery asks GitHub for its newest published release." });
    expect(updateDialog({ kind: "cannot" })).toEqual({ head: "This build does not update itself", says: "It was built without Owlery's Developer ID signature or started from a checkout, so it asks GitHub nothing. A newer release installs by hand from its .dmg on the releases page." });
    expect(updateDialog({ kind: "upToDate", version: "0.8.0" })).toEqual({ head: "Owlery is up to date", says: "Owlery 0.8.0 is the newest published release." });
    expect(updateDialog({ kind: "available", version: "0.9.0" })).toEqual({ head: "Owlery 0.9.0 is available", says: "It is the newest published release. The releases page says what it changes." });
    expect(updateDialog({ kind: "notInstallable" })).toEqual({ head: "The newest release does not install from here", says: "The newest published release holds no file an app updates from. Its .dmg on the releases page installs it by hand." });
    expect(updateDialog({ kind: "failed", reason: "GitHub refused the request (HTTP 429)" })).toEqual({ head: "GitHub could not be asked", says: "GitHub refused the request (HTTP 429). The releases page holds the newest release." });
  });

  it("names the releases page of this repository's newest published release, by its address without the scheme (H3)", () => {
    expect(RELEASES_PAGE).toBe("https://github.com/MichaelYcJo/owlery/releases/latest");
    expect(RELEASES_PAGE_SAYS).toBe("github.com/MichaelYcJo/owlery/releases/latest");
  });
});
