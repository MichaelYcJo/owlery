// The update's source: the effect that asks GitHub for the newest published
// release, through electron-updater, which reads the address of the releases
// from the update configuration the packager wrote into the app
// (src/shared/releases.ts, `UPDATE_CONFIG_NAME`). It asks without a login and
// with prereleases off, so GitHub shows it no draft and the newest published
// release decides, and it downloads nothing until the person asks and
// installs nothing at a quit. Whether a build can update itself at all is
// decided here too, from the update configuration's presence. The library is
// passed in as a loader, and the main process loads it at the first look of
// a build that can update itself (./main), so a build that cannot never loads
// it. What the course does with a look is ./update.
import type { Look, UpdateSource } from "./update";

/** The part of electron-updater's updater the source sets and calls. */
export interface Updater {
  autoDownload: boolean;
  autoInstallOnAppQuit: boolean;
  allowPrerelease: boolean;
  allowDowngrade: boolean;
  checkForUpdates(): Promise<{ isUpdateAvailable: boolean; updateInfo: { version: string } } | null>;
}

/**
 * Whether this build can update itself: where the packaged app holds the
 * update configuration, and the app was not started in the background, as a
 * test and an agent start it. An app started from a checkout holds no update
 * configuration beside Electron's binary.
 */
export function updatesItself(background: boolean, configured: boolean): boolean {
  return configured && !background;
}

/**
 * Sets the updater as the app uses it: no download until the person asks,
 * no install at a quit, no prerelease, which the library would allow where
 * the running version were one, and no older version.
 */
export function configured<T extends Updater>(updater: T): T {
  updater.autoDownload = false;
  updater.autoInstallOnAppQuit = false;
  updater.allowPrerelease = false;
  updater.allowDowngrade = false;
  return updater;
}

/** What the library's answer to a look says. It answers null only where it does not run, in an app that is not packaged. */
export function lookOf(result: Awaited<ReturnType<Updater["checkForUpdates"]>>): Look {
  if (result === null) return { kind: "failed", reason: "The updater does not run in an app that is not packaged" };
  return result.isUpdateAvailable ? { kind: "newer", version: result.updateInfo.version } : { kind: "notNewer" };
}

// The library's codes of an answer it could not read: the releases feed, the release's `latest-mac.yml`, or a version in it.
const UNREADABLE = new Set(["ERR_UPDATER_INVALID_RELEASE_FEED", "ERR_UPDATER_INVALID_UPDATE_INFO", "ERR_UPDATER_INVALID_VERSION", "ERR_UPDATER_NO_FILES_PROVIDED", "ERR_UPDATER_NO_CHECKSUM"]);

/**
 * What a look that failed says. The newest release with no `latest-mac.yml`,
 * one signed ad hoc or built before the update's files, holds no file an app
 * updates from. Otherwise the reason names what failed: a request GitHub
 * refused, by its status, which the library carries on the error or names in
 * the message of the error it wraps it in; no connection to GitHub, by the
 * network's error; an answer the library could not read; no published
 * release; or the first line of any other failure's message.
 */
export function failedLook(error: unknown): Look {
  const { code, statusCode, message } = (error ?? {}) as { code?: unknown; statusCode?: unknown; message?: unknown };
  if (code === "ERR_UPDATER_CHANNEL_FILE_NOT_FOUND") return { kind: "noFiles" };
  const said = typeof message === "string" ? message : String(error);
  const status = typeof statusCode === "number" ? statusCode : Number(/\bHttpError: (\d{3})\b/u.exec(said)?.[1] ?? Number.NaN);
  if (!Number.isNaN(status)) return { kind: "failed", reason: `GitHub refused the request (HTTP ${String(status)})` };
  const network = /\bnet::(ERR_[A-Z_]+)/u.exec(said)?.[1];
  if (network !== undefined) return { kind: "failed", reason: `No connection reached GitHub (net::${network})` };
  if (typeof code === "string" && UNREADABLE.has(code)) return { kind: "failed", reason: "GitHub's answer could not be read" };
  if (code === "ERR_UPDATER_NO_PUBLISHED_VERSIONS") return { kind: "failed", reason: "GitHub lists no published release" };
  const first = said.split("\n")[0]?.trim() ?? "";
  return { kind: "failed", reason: first === "" ? "The look failed with no reason" : first.slice(0, 200) };
}

/**
 * The source: at its first look it loads the updater and sets it, and each
 * look asks the library once and turns its answer or its failure into a look.
 * A load that failed is tried again at the next look.
 */
export function updateSource(load: () => Promise<Updater>): UpdateSource {
  let updater: Promise<Updater> | null = null;
  const loaded = (): Promise<Updater> => {
    updater ??= load().then(configured, (error: unknown) => {
      updater = null;
      throw error;
    });
    return updater;
  };
  return {
    async look() {
      try {
        return lookOf(await (await loaded()).checkForUpdates());
      } catch (error) {
        return failedLook(error);
      }
    },
  };
}
