// layer: logic
// The update's source (src/main/update-source.ts) without the library: which
// build asks GitHub at all, how the updater is set, and what a look makes of
// the library's answer and of its failures, each failure in the shape the
// library gives it (builder-util-runtime's `newError` and `HttpError`, as
// electron-updater 6.8.11 throws them).
import { describe, expect, it } from "vitest";
import { configured, failedLook, lookOf, type Updater, updateSource, updatesItself } from "../src/main/update-source";

/** An updater as the library makes it for a running prerelease, with the defaults it then sets, that answers each check with the next of `answers`, a result or an error it throws, and notes at each check whether it was set as `configured` sets it. */
function updater(answers: (Awaited<ReturnType<Updater["checkForUpdates"]>> | Error)[]): Updater & { checkedSet: boolean[] } {
  return {
    autoDownload: true,
    autoInstallOnAppQuit: true,
    allowPrerelease: true,
    allowDowngrade: true,
    checkedSet: [],
    async checkForUpdates() {
      this.checkedSet.push(!this.autoDownload && !this.autoInstallOnAppQuit && !this.allowPrerelease && !this.allowDowngrade);
      const next = answers.shift();
      if (next instanceof Error) throw next;
      return next ?? null;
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
  });

  it("says that GitHub's answer could not be read where the library could not read the feed, the update file or its version, and names a repository with no published release (S17)", () => {
    for (const code of ["ERR_UPDATER_INVALID_RELEASE_FEED", "ERR_UPDATER_INVALID_UPDATE_INFO", "ERR_UPDATER_INVALID_VERSION", "ERR_UPDATER_NO_FILES_PROVIDED", "ERR_UPDATER_NO_CHECKSUM"]) {
      expect(failedLook(libraryError("Cannot parse releases feed: Error: Unexpected close tag\nXML:\n<feed>", code)), code).toEqual({ kind: "failed", reason: "GitHub's answer could not be read" });
    }
    expect(failedLook(libraryError("No published versions on GitHub", "ERR_UPDATER_NO_PUBLISHED_VERSIONS"))).toEqual({ kind: "failed", reason: "GitHub lists no published release" });
  });

  it("names any other failure by the first line of its message, cut to 200 characters, and one with no message as such", () => {
    expect(failedLook(new Error("The operation was aborted\n    at somewhere"))).toEqual({ kind: "failed", reason: "The operation was aborted" });
    expect(failedLook(new Error("x".repeat(300)))).toEqual({ kind: "failed", reason: "x".repeat(200) });
    expect(failedLook(new Error(""))).toEqual({ kind: "failed", reason: "The look failed with no reason" });
    expect(failedLook("a thrown text")).toEqual({ kind: "failed", reason: "a thrown text" });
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
      if (loads === 1) throw new Error("Cannot find module 'electron-updater'");
      return updater([{ isUpdateAvailable: false, updateInfo: { version: "0.8.0" } }]);
    });
    expect(await source.look()).toEqual({ kind: "failed", reason: "Cannot find module 'electron-updater'" });
    expect(await source.look()).toEqual({ kind: "notNewer" });
    expect(loads).toBe(2);
  });
});
