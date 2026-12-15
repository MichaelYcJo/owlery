// layer: logic
// The update's source (src/main/update-source.ts) without the library: which
// build asks GitHub at all, how the updater is set, what a look makes of the
// library's answer and of its failures, what a download passes on and ends
// in, and what an install hands on and answers, each failure in the shape the
// library gives it
// (builder-util-runtime's `newError` and `HttpError`, as electron-updater
// 6.8.11 throws them).
import { describe, expect, it } from "vitest";
import { configured, failedDownload, failedInstall, failedLook, lookOf, type Updater, updateSource, updatesItself } from "../src/main/update-source";

/** What a stand-in download does: the percents it emits in order, then the files it answers or the error it throws. */
type Downloaded = { percents: number[]; ends: string[] | Error };

/** What a stand-in install does at `quitAndInstall`: throw an error, or nothing, as the call returns once it asked Electron's updater, which emits a failure later on `error`. */
type Installed = Error | "returns";

/** An updater as the library makes it for a running prerelease, with the defaults it then sets, that answers each check with the next of `answers`, a result or an error it throws, each download with the next of `downloads`, emitting its percents to the listeners of `download-progress` as the library does, and each install with the next of `installs`. It notes at each check whether it was set as `configured` sets it, counts its installs, and keeps its listeners by event. */
function updater(answers: (Awaited<ReturnType<Updater["checkForUpdates"]>> | Error)[], downloads: Downloaded[] = [], installs: Installed[] = []): Updater & { checkedSet: boolean[]; installed: number; listeners: Map<string, ((value: never) => void)[]> } {
  const listeners = new Map<string, ((value: never) => void)[]>();
  return {
    autoDownload: true,
    autoInstallOnAppQuit: true,
    allowPrerelease: true,
    allowDowngrade: true,
    checkedSet: [],
    installed: 0,
    listeners,
    async checkForUpdates() {
      this.checkedSet.push(!this.autoDownload && !this.autoInstallOnAppQuit && !this.allowPrerelease && !this.allowDowngrade);
      const next = answers.shift();
      if (next instanceof Error) throw next;
      return next ?? null;
    },
    async downloadUpdate() {
      const next = downloads.shift();
      if (next === undefined) throw new Error("Please check update first");
      for (const percent of next.percents) for (const listener of listeners.get("download-progress") ?? []) (listener as (info: { percent: number }) => void)({ percent });
      if (next.ends instanceof Error) throw next.ends;
      return next.ends;
    },
    quitAndInstall() {
      this.installed += 1;
      const next = installs.shift();
      if (next === undefined) throw new Error("the case gave the updater no install");
      if (next instanceof Error) throw next;
    },
    on(event: string, listener: (value: never) => void) {
      listeners.set(event, [...(listeners.get(event) ?? []), listener]);
    },
    off(event: string, listener: (value: never) => void) {
      listeners.set(event, (listeners.get(event) ?? []).filter((held) => held !== listener));
    },
  };
}

/** An error of the library's own, with its code. */
const libraryError = (message: string, code: string): Error => Object.assign(new Error(message), { code });

describe("updatesItself", () => {
  it("lets a packaged app that holds the update configuration ask GitHub, and neither an app without it nor one started in the background (S5)", () => {
    expect(updatesItself(false, true)).toBe(true);
    expect(updatesItself(false, false)).toBe(false);
    expect(updatesItself(true, true)).toBe(false);
  });
});

describe("configured", () => {
  it("downloads nothing until the person asks, installs nothing at a quit, and takes no prerelease and no older version (S3, S13)", () => {
    const set = configured(updater([]));
    expect({ autoDownload: set.autoDownload, autoInstallOnAppQuit: set.autoInstallOnAppQuit, allowPrerelease: set.allowPrerelease, allowDowngrade: set.allowDowngrade }).toEqual({ autoDownload: false, autoInstallOnAppQuit: false, allowPrerelease: false, allowDowngrade: false });
  });

  it("listens to the library's error event, so an error it emits outside a call is no exception nobody catches", () => {
    const set = configured(updater([]));
    expect(set.listeners.get("error")).toHaveLength(1);
  });
});

describe("lookOf", () => {
  it("reads a newer version by its version, a newest release that is not newer, and the null of an updater that does not run", () => {
    expect(lookOf({ isUpdateAvailable: true, updateInfo: { version: "0.9.0" } })).toEqual({ kind: "newer", version: "0.9.0" });
    expect(lookOf({ isUpdateAvailable: false, updateInfo: { version: "0.8.0" } })).toEqual({ kind: "notNewer" });
    expect(lookOf(null)).toEqual({ kind: "failed", reason: "The updater does not run in an app that is not packaged" });
  });
});

describe("failedLook", () => {
  it("reads a newest release with no latest-mac.yml as one that holds no file an app updates from (S4)", () => {
    expect(failedLook(libraryError("Cannot find latest-mac.yml in the latest release artifacts (https://github.com/MichaelYcJo/owlery/releases/download/v0.7.0/latest-mac.yml): HttpError: 404", "ERR_UPDATER_CHANNEL_FILE_NOT_FOUND"))).toEqual({ kind: "noFiles" });
  });

  it("names a request GitHub refused by its status, on the library's HTTP error and inside the error it wraps it in (S17)", () => {
    const refused = Object.assign(new Error("429 Too Many Requests\nHeaders: {}"), { name: "HttpError", statusCode: 429, code: "HTTP_ERROR_429" });
    expect(failedLook(refused)).toEqual({ kind: "failed", reason: "GitHub refused the request (HTTP 429)" });
    const wrapped = libraryError("Unable to find latest version on GitHub (https://github.com/MichaelYcJo/owlery/releases/latest), please ensure a production release exists: HttpError: 403 Forbidden\nHeaders: {}", "ERR_UPDATER_LATEST_VERSION_NOT_FOUND");
    expect(failedLook(wrapped)).toEqual({ kind: "failed", reason: "GitHub refused the request (HTTP 403)" });
  });

  it("names no connection by the network's error, on its own and inside the error the library wraps it in (S17)", () => {
    expect(failedLook(new Error("net::ERR_INTERNET_DISCONNECTED"))).toEqual({ kind: "failed", reason: "No connection reached GitHub (net::ERR_INTERNET_DISCONNECTED)" });
    const wrapped = libraryError("Unable to find latest version on GitHub (https://github.com/MichaelYcJo/owlery/releases/latest), please ensure a production release exists: Error: net::ERR_NAME_NOT_RESOLVED\n    at SimpleURLLoaderWrapper.<anonymous>", "ERR_UPDATER_LATEST_VERSION_NOT_FOUND");
    expect(failedLook(wrapped)).toEqual({ kind: "failed", reason: "No connection reached GitHub (net::ERR_NAME_NOT_RESOLVED)" });
    expect(failedLook(new Error("net::ERR_HTTP2_PROTOCOL_ERROR"))).toEqual({ kind: "failed", reason: "No connection reached GitHub (net::ERR_HTTP2_PROTOCOL_ERROR)" });
    expect(failedDownload(new Error("net::ERR_HTTP_1_1_REQUIRED"))).toEqual({ kind: "failed", reason: "No connection reached GitHub (net::ERR_HTTP_1_1_REQUIRED)" });
    const http2 = libraryError("Unable to find latest version on GitHub (https://github.com/MichaelYcJo/owlery/releases/latest), please ensure a production release exists: Error: net::ERR_HTTP2_PROTOCOL_ERROR\n    at SimpleURLLoaderWrapper.<anonymous>", "ERR_UPDATER_LATEST_VERSION_NOT_FOUND");
    expect(failedLook(http2)).toEqual({ kind: "failed", reason: "No connection reached GitHub (net::ERR_HTTP2_PROTOCOL_ERROR)" });
  });

  it("says that GitHub's answer could not be read where the library could not read the feed, the update file or its version, and names a repository with no published release (S17)", () => {
    for (const code of ["ERR_UPDATER_INVALID_RELEASE_FEED", "ERR_UPDATER_INVALID_UPDATE_INFO", "ERR_UPDATER_INVALID_VERSION", "ERR_UPDATER_NO_FILES_PROVIDED", "ERR_UPDATER_NO_CHECKSUM"]) {
      expect(failedLook(libraryError("Cannot parse releases feed: Error: Unexpected close tag\nXML:\n<feed>", code)), code).toEqual({ kind: "failed", reason: "GitHub's answer could not be read" });
    }
    expect(failedLook(libraryError("No published versions on GitHub", "ERR_UPDATER_NO_PUBLISHED_VERSIONS"))).toEqual({ kind: "failed", reason: "GitHub lists no published release" });
  });

  it("says any other failure as the look's fixed sentence with the error's code alone, and no word of a message a release could choose (S7)", () => {
    expect(failedLook(new Error("The operation was aborted\n    at somewhere"))).toEqual({ kind: "failed", reason: "The look failed" });
    expect(failedLook(new Error('Cannot parse blockmap "https://example.com/net::ERR_CHOSEN_WORDS HttpError: 999.zip.blockmap"'))).toEqual({ kind: "failed", reason: "The look failed" });
    expect(failedLook(libraryError("Words a release chose: HttpError: 999 net::ERR_CHOSEN_WORDS", "ERR_UPDATER_INVALID_RELEASE_FEED"))).toEqual({ kind: "failed", reason: "GitHub's answer could not be read" });
    expect(failedLook(new Error("Words a release chose: net::ERR_CHOSEN_WORDS"))).toEqual({ kind: "failed", reason: "The look failed" });
    expect(failedLook(new Error("Words a release chose: HttpError: 999"))).toEqual({ kind: "failed", reason: "The look failed" });
    expect(failedLook(libraryError("Words a release chose", "words a release chose"))).toEqual({ kind: "failed", reason: "The look failed" });
    expect(failedLook(new Error(""))).toEqual({ kind: "failed", reason: "The look failed" });
    expect(failedLook("a thrown text")).toEqual({ kind: "failed", reason: "The look failed" });
  });
});

describe("updateSource", () => {
  it("loads the updater at the first look and sets it before it checks, loads it once, and reads each answer and each failure", async () => {
    const made = updater([{ isUpdateAvailable: true, updateInfo: { version: "0.9.0" } }, libraryError("No published versions on GitHub", "ERR_UPDATER_NO_PUBLISHED_VERSIONS"), { isUpdateAvailable: false, updateInfo: { version: "0.8.0" } }]);
    let loads = 0;
    const source = updateSource(async () => {
      loads += 1;
      return made;
    });
    expect(loads).toBe(0);
    expect(await source.look()).toEqual({ kind: "newer", version: "0.9.0" });
    expect(await source.look()).toEqual({ kind: "failed", reason: "GitHub lists no published release" });
    expect(await source.look()).toEqual({ kind: "notNewer" });
    expect(made.checkedSet).toEqual([true, true, true]);
    expect(loads).toBe(1);
  });

  it("answers a load that failed as a failed look, and loads again at the next look", async () => {
    let loads = 0;
    const source = updateSource(async () => {
      loads += 1;
      if (loads === 1) throw libraryError("Cannot find module 'electron-updater'", "MODULE_NOT_FOUND");
      return updater([{ isUpdateAvailable: false, updateInfo: { version: "0.8.0" } }]);
    });
    expect(await source.look()).toEqual({ kind: "failed", reason: "The look failed (MODULE_NOT_FOUND)" });
    expect(await source.look()).toEqual({ kind: "notNewer" });
    expect(loads).toBe(2);
  });

  it("downloads the release its last look found, passes on how far the download is while it runs and stops listening once it ended, and answers the zip among the files it wrote (S6)", async () => {
    const made = updater([{ isUpdateAvailable: true, updateInfo: { version: "0.9.0" } }], [{ percents: [0, 41.5, 100], ends: ["/cache/pending/Owlery-0.9.0-arm64-mac.zip"] }]);
    const source = updateSource(async () => made);
    await source.look();
    const percents: number[] = [];
    expect(await source.download((percent) => percents.push(percent))).toEqual({ kind: "downloaded", file: "/cache/pending/Owlery-0.9.0-arm64-mac.zip" });
    expect(percents).toEqual([0, 41.5, 100]);
    expect(made.listeners.get("download-progress")).toEqual([]);
  });

  it("answers a download that failed with why, and one that wrote no zip of the app, and stops listening after each (S6)", async () => {
    const made = updater([], [{ percents: [10], ends: Object.assign(new Error("sha512 checksum mismatch, expected a, got b"), { code: "ERR_CHECKSUM_MISMATCH" }) }, { percents: [], ends: ["/cache/pending/Owlery-arm64.dmg"] }]);
    const source = updateSource(async () => made);
    expect(await source.download(() => undefined)).toEqual({ kind: "failed", reason: "The downloaded zip does not match the hash the release states" });
    expect(await source.download(() => undefined)).toEqual({ kind: "failed", reason: "The download wrote no zip of the app" });
    expect(made.listeners.get("download-progress")).toEqual([]);
  });

  it("answers a download whose load of the library failed as a failed download", async () => {
    const source = updateSource(async () => {
      throw libraryError("Cannot find module 'electron-updater'", "MODULE_NOT_FOUND");
    });
    expect(await source.download(() => undefined)).toEqual({ kind: "failed", reason: "The download failed (MODULE_NOT_FOUND)" });
  });
});

describe("updateSource's install", () => {
  /** Emits `error` on the updater as the library does, to each listener it holds. */
  const emit = (made: ReturnType<typeof updater>, error: Error): void => {
    for (const listener of made.listeners.get("error") ?? []) (listener as (error: Error) => void)(error);
  };
  /** The message Electron's updater emits where the app runs from a read-only volume, as Squirrel.Mac words it. */
  const READ_ONLY = "Cannot update while running on a read-only volume. The application is on a read-only volume. Please move the application and try again.";

  it("hands the downloaded release to Electron's updater through the library, and answers nothing while no failure comes, as the app then quits (S8)", async () => {
    const made = updater([], [], ["returns"]);
    const source = updateSource(async () => made);
    let answered = false;
    void source.install().then(() => {
      answered = true;
    });
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(made.installed).toBe(1);
    expect(made.listeners.get("error")).toHaveLength(2);
    expect(answered).toBe(false);
  });

  it("answers a hand-over that failed later with why, read from the library's error event, and stops listening to it (S12)", async () => {
    const made = updater([], [], ["returns"]);
    const source = updateSource(async () => made);
    const install = source.install();
    await new Promise((resolve) => setTimeout(resolve, 0));
    emit(made, new Error(READ_ONLY));
    expect(await install).toBe("Owlery runs from a place macOS does not let it be replaced in, such as its mounted .dmg. Move Owlery into Applications and open it from there, and it offers the update again");
    expect(made.listeners.get("error")).toHaveLength(1);
  });

  it("answers an install whose call threw, or whose load of the library failed, with the install's fixed sentence and the error's code, and stops listening", async () => {
    const made = updater([], [], [new Error("Could not get code signature for running application")]);
    expect(await updateSource(async () => made).install()).toBe("The install failed");
    expect(made.listeners.get("error")).toHaveLength(1);
    const unloaded = updateSource(async () => {
      throw libraryError("Cannot find module 'electron-updater'", "MODULE_NOT_FOUND");
    });
    expect(await unloaded.install()).toBe("The install failed (MODULE_NOT_FOUND)");
  });
});

describe("failedInstall", () => {
  it("says to move Owlery into Applications where it runs from a read-only volume, and any other failure as the install's fixed sentence with no word of its message, the downloaded file's name the feed chose among them (S12, S7)", () => {
    expect(failedInstall(new Error("Cannot update while running on a read-only volume. The application is on a read-only volume. Please move the application and try again."))).toBe("Owlery runs from a place macOS does not let it be replaced in, such as its mounted .dmg. Move Owlery into Applications and open it from there, and it offers the update again");
    expect(failedInstall(new Error("Code signature at URL file:///private/var/folders/x/Owlery.app/ did not pass validation: code object is not signed at all\n    at somewhere"))).toBe("The install failed");
    expect(failedInstall(new Error('Cannot pipe "Words a release chose net::ERR_CHOSEN_WORDS HttpError: 999.zip": Error: socket hang up'))).toBe("The install failed");
    expect(failedInstall(new Error(""))).toBe("The install failed");
  });
});

describe("failedDownload", () => {
  it("names a zip whose hash is not the release's, a release with no zip of the app for this Mac, a refused request, no connection, and any other failure as the download's fixed sentence with the error's code alone (S6, S7)", () => {
    expect(failedDownload(Object.assign(new Error("sha512 checksum mismatch, expected a, got b"), { code: "ERR_CHECKSUM_MISMATCH" }))).toEqual({ kind: "failed", reason: "The downloaded zip does not match the hash the release states" });
    expect(failedDownload(Object.assign(new Error("ZIP file not provided: []"), { code: "ERR_UPDATER_ZIP_FILE_NOT_FOUND" }))).toEqual({ kind: "failed", reason: "The release holds no zip of the app for this Mac" });
    expect(failedDownload(Object.assign(new Error("404 Not Found\nHeaders: {}"), { name: "HttpError", statusCode: 404 }))).toEqual({ kind: "failed", reason: "GitHub refused the request (HTTP 404)" });
    expect(failedDownload(new Error("net::ERR_CONNECTION_RESET"))).toEqual({ kind: "failed", reason: "No connection reached GitHub (net::ERR_CONNECTION_RESET)" });
    expect(failedDownload(libraryError("ENOSPC: no space left on device, write '/cache/pending/Words a release chose.zip'\n    at somewhere", "ENOSPC"))).toEqual({ kind: "failed", reason: "The download failed (ENOSPC)" });
    expect(failedDownload(new Error('Blockmap "https://example.com/Words a release chose net::ERR_CHOSEN_WORDS.zip.blockmap" is empty'))).toEqual({ kind: "failed", reason: "The download failed" });
    expect(failedDownload(new Error(""))).toEqual({ kind: "failed", reason: "The download failed" });
  });
});
