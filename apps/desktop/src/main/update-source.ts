// The update's source: the effect that asks GitHub for the newest published
// release, through electron-updater, which reads the address of the releases
// from the update configuration the packager wrote into the app
// (src/shared/releases.ts, `UPDATE_CONFIG_NAME`). It asks without a login and
// with prereleases off, so GitHub shows it no draft and the newest published
// release decides, and it downloads nothing until the person asks and
// installs nothing at a quit. On the person's word it downloads the zip of
// the app the last look found newer, which the library checks against the
// hash the release states, and says how far the download is. On the
// person's second word it hands the downloaded release to Electron's
// updater, which quits the app and starts the newer one, and it reads a
// hand-over that failed from the library's `error` event. Whether a build
// can update itself at all is decided here too, from the update
// configuration's presence. The library is passed in as a loader, and the
// main process loads it at the first look of a build that can update itself
// (./main), so a build that cannot never loads it. What the course does with
// a look and a download is ./update.
import type { Fetched, Look, UpdateSource } from "./update";

/** The part of electron-updater's updater the source sets and calls. */
export interface Updater {
  autoDownload: boolean;
  autoInstallOnAppQuit: boolean;
  allowPrerelease: boolean;
  allowDowngrade: boolean;
  checkForUpdates(): Promise<{ isUpdateAvailable: boolean; updateInfo: { version: string } } | null>;
  /** Downloads the release the last check found newer, and answers the paths of the files it wrote. */
  downloadUpdate(): Promise<string[]>;
  /** Has Electron's updater fetch the downloaded zip from the library, install it once the app quits, and quit the app and start the newer one. A failure on the way is emitted on `error`. */
  quitAndInstall(): void;
  on(event: "download-progress", listener: (info: { percent: number }) => void): unknown;
  on(event: "error", listener: (error: Error) => void): unknown;
  off(event: "download-progress", listener: (info: { percent: number }) => void): unknown;
  off(event: "error", listener: (error: Error) => void): unknown;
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
 * the running version were one, and no older version. Each failure is read
 * from the call that failed, so the library's `error` event is taken and
 * dropped: an `error` the library emits with no listener, as it emits each
 * error of Electron's own updater, would end in an exception of the main
 * process that nothing catches. The install, which no call answers, listens
 * to that event itself while it runs.
 */
export function configured<T extends Updater>(updater: T): T {
  updater.autoDownload = false;
  updater.autoInstallOnAppQuit = false;
  updater.allowPrerelease = false;
  updater.allowDowngrade = false;
  updater.on("error", () => undefined);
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
  if ((error as { code?: unknown } | null)?.code === "ERR_UPDATER_CHANNEL_FILE_NOT_FOUND") return { kind: "noFiles" };
  return { kind: "failed", reason: reasonOf(error, "The look failed with no reason") };
}

/**
 * What a download that failed says: a zip whose hash is not the one the
 * release states, a release that names no zip of the app for this Mac, or,
 * as a look's failure names it, a request GitHub refused, no connection to
 * GitHub, or the first line of any other failure's message.
 */
export function failedDownload(error: unknown): Fetched {
  const code = (error as { code?: unknown } | null)?.code;
  if (code === "ERR_CHECKSUM_MISMATCH") return { kind: "failed", reason: "The downloaded zip does not match the hash the release states" };
  if (code === "ERR_UPDATER_ZIP_FILE_NOT_FOUND") return { kind: "failed", reason: "The release holds no zip of the app for this Mac" };
  return { kind: "failed", reason: reasonOf(error, "The download failed with no reason") };
}

/**
 * What a hand-over to Electron's updater that failed says: an app that runs
 * from a place macOS does not let it be replaced in, as the mounted `.dmg`
 * or a folder of a download macOS runs it from a copy of, which Electron's
 * updater names a read-only volume, or, as a look's failure names it, the
 * first line of any other failure's message.
 */
export function failedInstall(error: unknown): string {
  const said = error instanceof Error ? error.message : String(error);
  if (/\bread-only volume\b/iu.test(said)) return "Owlery runs from a place macOS does not let it be replaced in, such as its mounted .dmg. Move Owlery into Applications and open it from there, and it offers the update again";
  return reasonOf(error, "The install failed with no reason");
}

/** The reason a call of the library failed, as a look and a download share it, or `none` where its message says nothing. */
function reasonOf(error: unknown, none: string): string {
  const { code, statusCode, message } = (error ?? {}) as { code?: unknown; statusCode?: unknown; message?: unknown };
  const said = typeof message === "string" ? message : String(error);
  const status = typeof statusCode === "number" ? statusCode : Number(/\bHttpError: (\d{3})\b/u.exec(said)?.[1] ?? Number.NaN);
  if (!Number.isNaN(status)) return `GitHub refused the request (HTTP ${String(status)})`;
  const network = /\bnet::(ERR_[A-Z_]+)/u.exec(said)?.[1];
  if (network !== undefined) return `No connection reached GitHub (net::${network})`;
  if (typeof code === "string" && UNREADABLE.has(code)) return "GitHub's answer could not be read";
  if (code === "ERR_UPDATER_NO_PUBLISHED_VERSIONS") return "GitHub lists no published release";
  const first = said.split("\n")[0]?.trim() ?? "";
  return first === "" ? none : first.slice(0, 200);
}

/**
 * The source: at its first look it loads the updater and sets it, and each
 * look asks the library once and turns its answer or its failure into a look.
 * A load that failed is tried again at the next look. A download asks the
 * library for the release its last look found, takes its progress while it
 * runs, and answers the zip of the app among the files it wrote. An install
 * asks the library to quit and install, and answers the first failure the
 * library emits or the call throws; where none comes, the app quits.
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
    async download(progress) {
      const listener = (info: { percent: number }): void => progress(info.percent);
      let made: Updater | null = null;
      try {
        made = await loaded();
        made.on("download-progress", listener);
        const zip = (await made.downloadUpdate()).find((file) => file.endsWith(".zip"));
        return zip === undefined ? { kind: "failed", reason: "The download wrote no zip of the app" } : { kind: "downloaded", file: zip };
      } catch (error) {
        return failedDownload(error);
      } finally {
        made?.off("download-progress", listener);
      }
    },
    async install() {
      let made: Updater;
      try {
        made = await loaded();
      } catch (error) {
        return failedInstall(error);
      }
      return new Promise<string>((answer) => {
        const failed = (error: unknown): void => {
          made.off("error", failed);
          answer(failedInstall(error));
        };
        made.on("error", failed);
        try {
          made.quitAndInstall();
        } catch (error) {
          failed(error);
        }
      });
    },
  };
}
