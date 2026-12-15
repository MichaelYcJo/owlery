// The trust in a downloaded update: the judgment on the app inside the zip
// the update's source downloaded, before anything hands it to Electron's
// updater. The zip is unpacked into a folder of its own, which is removed
// afterwards, and the app in it is judged by the exit codes of the system's
// own tools: its signature holds, deep and strict; it is signed by a
// certificate Apple issued to the running app's team, the team the running
// app's own signature names; and macOS's assessment accepts it, which for a
// Developer ID app means its notarization holds. The library's hash only
// shows that the zip is the file the release names, and Electron's updater
// reads no notarization. The first check that fails names what failed. The
// tools are run through acts passed in, so the cases can stand in for them,
// and `systemTrust` gives the acts of the Mac itself. The course that calls
// it is ./update.
import { execFile } from "node:child_process";
import { mkdtemp, readdir, rm } from "node:fs/promises";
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
  /** The names a folder holds. */
  names(folder: string): Promise<string[]>;
  /** Removes a folder with what it holds. */
  remove(folder: string): Promise<void>;
}

/** The system's tools the judgment runs, by their paths, so no other program of the same name on the person's path is run. */
export const DITTO = "/usr/bin/ditto";
export const CODESIGN = "/usr/bin/codesign";
export const SPCTL = "/usr/sbin/spctl";

/** The team a signature names, from what `codesign --display --verbose=2` wrote, or null where it names none, as an app signed ad hoc names none. */
export function teamOf(display: string): string | null {
  return /^TeamIdentifier=([A-Z0-9]{10})$/mu.exec(display)?.[1] ?? null;
}

const untrusted = (reason: string): Trust => ({ kind: "untrusted", reason });

/**
 * The judgment on the zip at `zip`, in this order: the zip unpacks, it holds
 * one app, the app's signature holds, the running app names a team, the app
 * is signed by that team with a certificate Apple issued, and macOS accepts
 * it as notarized. The first that fails is the answer, and the folder the
 * zip was unpacked into is removed whatever the answer.
 */
export function updateTrust(acts: TrustActs): (zip: string) => Promise<Trust> {
  return async (zip) => {
    let folder: string | null = null;
    try {
      folder = await acts.folder();
      if ((await acts.run(DITTO, ["-x", "-k", zip, folder])).code !== 0) return untrusted("The downloaded zip could not be unpacked");
      const apps = (await acts.names(folder)).filter((name) => name.endsWith(".app"));
      if (apps.length !== 1 || apps[0] === undefined) return untrusted("The downloaded zip holds no app");
      const app = join(folder, apps[0]);
      if ((await acts.run(CODESIGN, ["--verify", "--deep", "--strict", app])).code !== 0) return untrusted("The downloaded app's signature does not hold");
      const own = await acts.run(CODESIGN, ["--display", "--verbose=2", acts.runningApp]);
      const team = own.code === 0 ? teamOf(own.out) : null;
      if (team === null) return untrusted("The running app's signature names no team to compare the downloaded app's with");
      if ((await acts.run(CODESIGN, ["--verify", `-R=anchor apple generic and certificate leaf[subject.OU] = "${team}"`, app])).code !== 0) return untrusted("The downloaded app is not signed by the running app's team");
      if ((await acts.run(SPCTL, ["--assess", "--type", "execute", app])).code !== 0) return untrusted("macOS does not accept the downloaded app as notarized");
      return { kind: "trusted" };
    } catch (error) {
      const said = (error instanceof Error ? error.message : String(error)).split("\n")[0]?.trim() ?? "";
      return untrusted(`The downloaded app could not be checked${said === "" ? "" : ` (${said.slice(0, 200)})`}`);
    } finally {
      if (folder !== null) await acts.remove(folder).catch(() => undefined);
    }
  };
}

/** How long one tool may run before the judgment takes it as failed: an assessment that waits on a network that never answers ends here. */
export const TOOL_MS = 5 * 60 * 1000;

/** The acts of the Mac itself: each tool run with no shell, the zip unpacked into a new folder of the system's temporary folder. */
export function systemTrust(runningApp: string): TrustActs {
  return {
    run: (command, args) =>
      new Promise((resolve) => {
        execFile(command, args, { timeout: TOOL_MS }, (error, stdout, stderr) => {
          resolve({ code: error === null ? 0 : typeof error.code === "number" ? error.code : 1, out: `${stdout}${stderr}` });
        });
      }),
    runningApp,
    folder: () => mkdtemp(join(tmpdir(), "owlery-update-")),
    names: (folder) => readdir(folder),
    remove: (folder) => rm(folder, { recursive: true, force: true }),
  };
}
