// The trust in a downloaded update: the judgment on the app inside the zip
// the update's source downloaded, before anything hands it to Electron's
// updater. The zip is unpacked into a folder of its own, which is removed
// afterwards. The zip holds one entry alone, and that entry is a folder
// itself and not a symbolic link: at a link the tools below would judge the
// app the link names, outside the zip, and Electron's updater looks for the
// app to install through every folder the zip holds. The app in it is then
// judged by the system's own tools: its signature holds, deep and strict; it
// is signed by a certificate Apple issued to the running app's team, the team
// the running app's own signature names; macOS's assessment accepts it, which
// for a Developer ID app means its notarization holds; and the version its
// sealed `Info.plist` names is the version the release offers, read last so
// that only the team's own words reach the person, and so an older app of the
// same team is not taken for the newer release. The library's
// hash only shows that the zip is the file the release names, and Electron's
// updater reads no notarization and no version. The first check that fails
// names what failed. The tools are run through acts passed in, so the cases
// can stand in for them, and `systemTrust` gives the acts of the Mac itself.
// The course that calls it is ./update.
import { execFile } from "node:child_process";
import { lstat, mkdtemp, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

/** The judgment: the downloaded app may be handed on, or why not. */
export type Trust = { kind: "trusted" } | { kind: "untrusted"; reason: string };

/** What a run of a tool ended in: its exit code, and what it wrote to its output and its error output. */
export interface Ran {
  code: number;
  out: string;
}

/** What the judgment is made with. */
export interface TrustActs {
  /** Runs a tool by its path with `args` and no shell. It never rejects: a tool that could not start or did not end answers a code that is not 0. */
  run(command: string, args: string[]): Promise<Ran>;
  /** The running app's bundle, `Owlery.app`, whose signature names the team the downloaded app has to be signed by. */
  runningApp: string;
  /** Makes a new empty folder to unpack the zip into. */
  folder(): Promise<string>;
  /** The names a folder holds, hidden ones among them. */
  names(folder: string): Promise<string[]>;
  /** Whether `path` is a folder itself, read without following a symbolic link at `path`: a link named as an app names an app outside the unpacked folder. */
  isFolder(path: string): Promise<boolean>;
  /** Removes a folder with what it holds, whatever modes the zip set on it and on the folders in it. */
  remove(folder: string): Promise<void>;
}

/** The system's tools the judgment runs, by their paths, so no other program of the same name on the person's path is run. */
export const DITTO = "/usr/bin/ditto";
export const CODESIGN = "/usr/bin/codesign";
export const SPCTL = "/usr/sbin/spctl";
export const CHMOD = "/bin/chmod";

/**
 * The code an error carries, where its producer set one apart from its
 * message: the `code` field, where it is a string of capitals, digits and
 * underscores that opens with a capital, as the system's `EACCES` and the
 * library's `ERR_UPDATER_ZIP_FILE_NOT_FOUND` are. Null for any other error.
 * A code is never read from a message, which can name a path or a word a
 * release chose. The update's source says its reasons' codes by it too
 * (./update-source).
 */
export function codeOf(error: unknown): string | null {
  const code = (error as { code?: unknown } | null)?.code;
  return typeof code === "string" && /^[A-Z][A-Z0-9_]*$/u.test(code) ? code : null;
}

/** The team a signature names, from what `codesign --display --verbose=2` wrote, or null where it names none, as an app signed ad hoc names none. */
export function teamOf(display: string): string | null {
  return /^TeamIdentifier=([A-Z0-9]{10})$/mu.exec(display)?.[1] ?? null;
}

const untrusted = (reason: string): Trust => ({ kind: "untrusted", reason });

/**
 * The judgment on the zip at `zip` of the release that offers `version`, in
 * this order: the zip unpacks, it holds one entry alone, that entry is an
 * app's folder itself, the app's signature holds, the running app names a
 * team, the app is signed by that team with a certificate Apple issued,
 * macOS accepts it as notarized, and the app is that version. The first
 * that fails is the answer, and the folder the zip was unpacked into is
 * removed whatever the answer. An act that throws before that folder exists
 * is named by the first line of its message, which names no file of the zip.
 * One that throws once the folder exists is named by its code alone
 * (`codeOf`), since its message can name an entry of the zip, whose name the
 * release chose.
 */
export function updateTrust(acts: TrustActs): (zip: string, version: string) => Promise<Trust> {
  return async (zip, version) => {
    let folder: string | null = null;
    try {
      folder = await acts.folder();
      if ((await acts.run(DITTO, ["-x", "-k", zip, folder])).code !== 0) return untrusted("The downloaded zip could not be unpacked");
      const names = await acts.names(folder);
      if (names.length > 1) return untrusted("The downloaded zip holds more than one entry, where an update holds its app alone");
      const name = names[0];
      if (name === undefined || !name.endsWith(".app")) return untrusted("The downloaded zip holds no app");
      const app = join(folder, name);
      if (!(await acts.isFolder(app))) return untrusted("The downloaded zip holds no app");
      if ((await acts.run(CODESIGN, ["--verify", "--deep", "--strict", app])).code !== 0) return untrusted("The downloaded app's signature does not hold");
      const own = await acts.run(CODESIGN, ["--display", "--verbose=2", acts.runningApp]);
      const team = own.code === 0 ? teamOf(own.out) : null;
      if (team === null) return untrusted("The running app's signature names no team to compare the downloaded app's with");
      if ((await acts.run(CODESIGN, ["--verify", `-R=anchor apple generic and certificate leaf[subject.OU] = "${team}"`, app])).code !== 0) return untrusted("The downloaded app is not signed by the running app's team");
      if ((await acts.run(SPCTL, ["--assess", "--type", "execute", app])).code !== 0) return untrusted("macOS does not accept the downloaded app as notarized");
      // Read last, by the system's own tool at its path: an ad hoc signature seals words anyone wrote, so only the Info.plist of an app of the running app's team that macOS accepts is read and named to the person.
      const read = await acts.run("/usr/libexec/PlistBuddy", ["-c", "Print :CFBundleShortVersionString", join(app, "Contents", "Info.plist")]);
      const named = read.code === 0 ? read.out.trim() : "";
      if (named === "") return untrusted(`The downloaded app names no version to compare with the ${version} the release offers`);
      if (named !== version) return untrusted(`The downloaded app is Owlery ${named}, not the ${version} the release offers`);
      return { kind: "trusted" };
    } catch (error) {
      const said = folder === null ? ((error instanceof Error ? error.message : String(error)).split("\n")[0]?.trim() ?? "").slice(0, 200) : (codeOf(error) ?? "");
      return untrusted(`The downloaded app could not be checked${said === "" ? "" : ` (${said})`}`);
    } finally {
      if (folder !== null) await acts.remove(folder).catch(() => undefined);
    }
  };
}

/** How long one tool may run before the judgment takes it as failed: an assessment that waits on a network that never answers ends here. */
export const TOOL_MS = 5 * 60 * 1000;

/**
 * The acts of the Mac itself: each tool run with no shell, the zip unpacked
 * into a new folder of the system's temporary folder. `ditto` gives the
 * folder it unpacks into, and each folder in it, the mode the zip names for
 * it, so a zip can take away the owner's right to list, enter or write them.
 * The removal gives those rights back first with `chmod -R`, which follows
 * no symbolic link the zip holds, so no mode outside the folder changes. Its
 * exit is not read: it fails where the folder went already.
 */
export function systemTrust(runningApp: string): TrustActs {
  const run: TrustActs["run"] = (command, args) =>
    new Promise((resolve) => {
      execFile(command, args, { timeout: TOOL_MS }, (error, stdout, stderr) => {
        resolve({ code: error === null ? 0 : typeof error.code === "number" ? error.code : 1, out: `${stdout}${stderr}` });
      });
    });
  return {
    run,
    runningApp,
    folder: () => mkdtemp(join(tmpdir(), "owlery-update-")),
    names: (folder) => readdir(folder),
    isFolder: async (path) => (await lstat(path)).isDirectory(),
    remove: async (folder) => {
      await run(CHMOD, ["-R", "u+rwx", folder]);
      await rm(folder, { recursive: true, force: true });
    },
  };
}
