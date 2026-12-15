// layer: process
// The trust in a downloaded update (src/main/update-trust.ts) on the Mac's own
// tools, through `systemTrust`: zips the file builds once of an app signed ad
// hoc, of that app with a file changed after it was signed, of a folder that
// holds no app, and a file that is no zip. No app signed with a Developer ID
// certificate stands on the machine, so the accepted arm is the owner's run
// of Q1 of the work item's questions. Where a case stands in for one tool, it
// says which, and the others run. The order of the checks and their words
// stand in ./update-trust.test.ts.
import { execFileSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, realpathSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { CODESIGN, DITTO, type Ran, systemTrust, updateTrust } from "../src/main/update-trust";
import { removeFolder } from "./remove-folder";

describe("updateTrust on the Mac's own tools", () => {
  let folder: string;
  let app: string;
  const zips = { adHoc: "", changed: "", noApp: "", notZip: "" };

  /** Makes `Probe.app` under `under`, a bundle whose executable is a copy of `/usr/bin/true` and which holds one resource, signed ad hoc. */
  const adHocApp = (under: string): string => {
    const made = join(under, "Probe.app");
    mkdirSync(join(made, "Contents", "MacOS"), { recursive: true });
    mkdirSync(join(made, "Contents", "Resources"), { recursive: true });
    writeFileSync(join(made, "Contents", "Info.plist"), `<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">\n<plist version="1.0"><dict><key>CFBundleExecutable</key><string>Probe</string><key>CFBundleIdentifier</key><string>test.owlery.probe</string><key>CFBundlePackageType</key><string>APPL</string></dict></plist>\n`);
    copyFileSync("/usr/bin/true", join(made, "Contents", "MacOS", "Probe"));
    writeFileSync(join(made, "Contents", "Resources", "words.txt"), "as signed\n");
    execFileSync(CODESIGN, ["--sign", "-", "--force", "--deep", made], { stdio: "pipe" });
    return made;
  };
  const zip = (path: string, into: string): string => {
    execFileSync(DITTO, ["-c", "-k", "--keepParent", path, into], { stdio: "pipe" });
    return into;
  };

  beforeAll(() => {
    folder = realpathSync(mkdtempSync(join(tmpdir(), "owlery-trust-")));
    app = adHocApp(join(folder, "signed"));
    zips.adHoc = zip(app, join(folder, "ad-hoc.zip"));
    const changed = adHocApp(join(folder, "changed"));
    writeFileSync(join(changed, "Contents", "Resources", "words.txt"), "changed after the signature\n");
    zips.changed = zip(changed, join(folder, "changed.zip"));
    mkdirSync(join(folder, "plain"));
    writeFileSync(join(folder, "plain", "notes.txt"), "no app\n");
    zips.noApp = zip(join(folder, "plain"), join(folder, "no-app.zip"));
    zips.notZip = join(folder, "not.zip");
    writeFileSync(zips.notZip, "not a zip\n");
  });

  afterAll(() => {
    if (folder) removeFolder(folder);
  });

  /** The Mac's acts, with the running app's signature read from `running`, and the runs of `codesign` with a requirement noted with their codes. */
  const judge = (running: string, standIns: { display?: Ran; requirement?: Ran } = {}) => {
    const system = systemTrust(running);
    const requirements: number[] = [];
    const trust = updateTrust({
      ...system,
      run: async (command, args) => {
        if (command === CODESIGN && args[0] === "--display" && standIns.display) return standIns.display;
        if (command === CODESIGN && args[1]?.startsWith("-R=") === true) {
          const ran = standIns.requirement ?? (await system.run(command, args));
          requirements.push(ran.code);
          return ran;
        }
        return system.run(command, args);
      },
    });
    return { trust, requirements };
  };

  it("hands on what a tool wrote to its error output, where codesign writes what it displays of a signature", async () => {
    expect(await systemTrust(app).run(CODESIGN, ["--display", "--verbose=2", app])).toEqual({ code: 0, out: expect.stringContaining("\nTeamIdentifier=not set\n") as string });
  });

  it("unpacks the zip of an app signed ad hoc, whose signature holds, and finds no team in a running app signed ad hoc (S7)", async () => {
    expect(await judge(app).trust(zips.adHoc)).toEqual({ kind: "untrusted", reason: "The running app's signature names no team to compare the downloaded app's with" });
  });

  it("refuses an app signed ad hoc as one not signed by the running app's team, where codesign says the requirement is not met (S7)", async () => {
    const { trust, requirements } = judge(app, { display: { code: 0, out: "TeamIdentifier=ABCDE12345\n" } });
    expect(await trust(zips.adHoc)).toEqual({ kind: "untrusted", reason: "The downloaded app is not signed by the running app's team" });
    // codesign exits 3 where the code does not meet the requirement, and 1 where it could not read it.
    expect(requirements).toEqual([3]);
  });

  it("refuses an app signed ad hoc that the team's check stands in for as one macOS does not accept as notarized (S7)", async () => {
    expect(await judge(app, { display: { code: 0, out: "TeamIdentifier=ABCDE12345\n" }, requirement: { code: 0, out: "" } }).trust(zips.adHoc)).toEqual({ kind: "untrusted", reason: "macOS does not accept the downloaded app as notarized" });
  });

  it("refuses an app with a file changed after it was signed, a zip of a folder that holds no app, and a file that is no zip (S7)", async () => {
    const { trust } = judge(app);
    expect(await trust(zips.changed)).toEqual({ kind: "untrusted", reason: "The downloaded app's signature does not hold" });
    expect(await trust(zips.noApp)).toEqual({ kind: "untrusted", reason: "The downloaded zip holds no app" });
    expect(await trust(zips.notZip)).toEqual({ kind: "untrusted", reason: "The downloaded zip could not be unpacked" });
  });
});
