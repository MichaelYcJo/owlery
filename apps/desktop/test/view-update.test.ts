// layer: logic
// What the window says of a newer release (src/renderer/view/update.ts): the
// status line's notice and the update's dialog for each answer, for each
// state of the download and the restart, and for each answer to the word to
// restart, with the sessions it names as kept. The built app draws them in
// ./update-app.test.ts.
import { describe, expect, it } from "vitest";
import { RELEASES_PAGE } from "../src/shared/releases";
import { keptSessions, RELEASES_PAGE_SAYS, shownOf, updateDialog, updateNotice } from "../src/renderer/view/update";

describe("updateNotice", () => {
  it("names the version that is available, and says nothing of a build that cannot update itself or with nothing to say (S1, S5)", () => {
    expect(updateNotice({ kind: "available", version: "0.9.0" })).toBe("Owlery 0.9.0 is available.");
    expect(updateNotice({ kind: "none" })).toBe("");
    expect(updateNotice({ kind: "cannot" })).toBe("");
  });

  it("says how far the download is, its check, the check passed, and the update's failure (S6, S7)", () => {
    expect(updateNotice({ kind: "downloading", version: "0.9.0", percent: 42 })).toBe("Owlery 0.9.0 is downloading, 42% so far.");
    expect(updateNotice({ kind: "checking", version: "0.9.0" })).toBe("Owlery 0.9.0 is downloaded, and its signature is being checked.");
    expect(updateNotice({ kind: "downloaded", version: "0.9.0" })).toBe("Owlery 0.9.0 is downloaded and checked.");
    expect(updateNotice({ kind: "downloadFailed", version: "0.9.0", reason: "No connection reached GitHub (net::ERR_NETWORK_CHANGED)" })).toBe("The update to Owlery 0.9.0 failed.");
  });

  it("says the restart into the downloaded version while it runs (S8)", () => {
    expect(updateNotice({ kind: "installing", version: "0.9.0" })).toBe("Owlery restarts into 0.9.0.");
  });
});

describe("shownOf", () => {
  it("shows in the dialog what the status line names, and nothing where it names nothing", () => {
    expect(shownOf({ kind: "downloading", version: "0.9.0", percent: 42 })).toEqual({ kind: "downloading", version: "0.9.0", percent: 42 });
    expect(shownOf({ kind: "none" })).toBeNull();
    expect(shownOf({ kind: "cannot" })).toBeNull();
  });
});

describe("updateDialog", () => {
  it("says the look runs, and for each answer what it found, offering the download of an available version alone (S2, S4, S5, S14, S17)", () => {
    expect(updateDialog(null)).toEqual({ head: "Looking for a newer release", says: "Owlery asks GitHub for its newest published release.", download: null, restart: null });
    expect(updateDialog({ kind: "cannot" })).toEqual({ head: "This build does not update itself", says: "It was built without Owlery's Developer ID signature or started from a checkout, so it asks GitHub nothing. A newer release installs by hand from its .dmg on the releases page.", download: null, restart: null });
    expect(updateDialog({ kind: "upToDate", version: "0.8.0" })).toEqual({ head: "Owlery is up to date", says: "Owlery 0.8.0 is the newest published release.", download: null, restart: null });
    expect(updateDialog({ kind: "available", version: "0.9.0" })).toEqual({ head: "Owlery 0.9.0 is available", says: "It is the newest published release. The releases page says what it changes. Nothing is downloaded until it is asked for.", download: "Download", restart: null });
    expect(updateDialog({ kind: "notInstallable" })).toEqual({ head: "The newest release does not install from here", says: "The newest published release holds no file an app updates from. Its .dmg on the releases page installs it by hand.", download: null, restart: null });
    expect(updateDialog({ kind: "failed", reason: "GitHub refused the request (HTTP 429)" })).toEqual({ head: "GitHub could not be asked", says: "GitHub refused the request (HTTP 429). The releases page holds the newest release.", download: null, restart: null });
  });

  it("says how far the download is, its check, the check passed, and what failed with the download offered again (S6, S7)", () => {
    expect(updateDialog({ kind: "downloading", version: "0.9.0", percent: 42 })).toEqual({ head: "Downloading Owlery 0.9.0", says: "42% of it has arrived. Nothing is installed while it downloads, and a quit stops the download.", download: null, restart: null });
    expect(updateDialog({ kind: "checking", version: "0.9.0" })).toEqual({ head: "Checking Owlery 0.9.0", says: "Owlery checks the downloaded app's signature and notarization with macOS's own tools before anything installs it.", download: null, restart: null });
    expect(updateDialog({ kind: "downloadFailed", version: "0.9.0", reason: "macOS does not accept the downloaded app as notarized" })).toEqual({ head: "The update to Owlery 0.9.0 failed", says: "macOS does not accept the downloaded app as notarized. Nothing was installed, and this version keeps running. Its .dmg on the releases page installs it by hand.", download: "Download again", restart: null });
  });

  it("offers the restart into the version whose download passed its check, which keeps the daemon's sessions running, and says the restart while it runs (S8)", () => {
    expect(updateDialog({ kind: "downloaded", version: "0.9.0" })).toEqual({ head: "Owlery 0.9.0 is downloaded", says: "Its signature and its notarization hold. Restart quits this version and opens 0.9.0 in its place. The daemon is not stopped, so its sessions keep running and the newer window attaches to them. A quit without Restart installs nothing.", download: null, restart: "Restart" });
    expect(updateDialog({ kind: "installing", version: "0.9.0" })).toEqual({ head: "Restarting into Owlery 0.9.0", says: "macOS puts 0.9.0 in place of this version, and Owlery quits and opens it. The daemon is not stopped, so its sessions keep running.", download: null, restart: null });
  });

  it('says why the app keeps running after the word to restart: the daemon at work started from inside the folder, with waiting and "Restart Daemon…" as the ways on, or what failed in the hand-over (S9, S12)', () => {
    expect(updateDialog({ kind: "daemonAtWork", version: "0.9.0" })).toEqual({ head: "Owlery 0.9.0 waits for the running sessions", says: 'The daemon was started from inside this version\'s folder, which the install replaces, so its running sessions could open no new pane after it. Wait until they end, or choose "Restart Daemon…" in the Owlery menu, which ends them, and then choose Restart again.', download: null, restart: null });
    expect(updateDialog({ kind: "installFailed", version: "0.9.0", reason: "Owlery runs from a place macOS does not let it be replaced in, such as its mounted .dmg. Move Owlery into Applications and open it from there, and it offers the update again" })).toEqual({ head: "The update to Owlery 0.9.0 failed", says: "Owlery runs from a place macOS does not let it be replaced in, such as its mounted .dmg. Move Owlery into Applications and open it from there, and it offers the update again. Nothing was installed, and this version keeps running. Its .dmg on the releases page installs it by hand.", download: null, restart: null });
  });

  it("names the releases page of this repository's newest published release, by its address without the scheme (H3)", () => {
    expect(RELEASES_PAGE).toBe("https://github.com/MichaelYcJo/owlery/releases/latest");
    expect(RELEASES_PAGE_SAYS).toBe("github.com/MichaelYcJo/owlery/releases/latest");
  });
});

describe("keptSessions", () => {
  it("names the running sessions and those waiting for the machine as kept through the restart, and no section of a kind that holds none (S8)", () => {
    expect(keptSessions({ running: ["#3 Korean input: Shell"], queued: ["#4 Build: crafter"] })).toEqual([
      { caption: "Running sessions that keep running", lines: ["#3 Korean input: Shell"] },
      { caption: "Sessions waiting for the machine that keep waiting", lines: ["#4 Build: crafter"] },
    ]);
    expect(keptSessions({ running: [], queued: ["#4 Build: crafter"] })).toEqual([{ caption: "Sessions waiting for the machine that keep waiting", lines: ["#4 Build: crafter"] }]);
    expect(keptSessions({ running: [], queued: [] })).toEqual([]);
  });
});
