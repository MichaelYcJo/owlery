// layer: process
// The trust in a downloaded update (src/main/update-trust.ts) on the Mac's own
// tools, through `systemTrust`: zips the file builds once of an app signed ad
// hoc, of that app with a file changed after it was signed, of one that names
// no version, of a folder that holds no app, of a symbolic link named as an
// app, of an app with a folder beside it, and a file that is no zip, and
// zips it writes itself whose entries name the modes of the folders `ditto`
// unpacks, which neither `ditto` nor `zip` writes. No app
// signed with a Developer ID certificate stands on the machine, so the
// accepted arm is the owner's run of Q1 of the work item's questions. Where a case stands in for a tool, it
// says which, and the others run. The order of the checks and their words
// stand in ./update-trust.test.ts.
import { execFileSync } from "node:child_process";
import { chmodSync, copyFileSync, existsSync, lstatSync, mkdirSync, mkdtempSync, realpathSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { crc32 } from "node:zlib";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { CODESIGN, DITTO, type Ran, SPCTL, systemTrust, updateTrust } from "../src/main/update-trust";
import { removeFolder } from "./remove-folder";

/** An entry of a zip `zipOf` writes: a folder where `name` ends in `/`, a symbolic link to `link`, or a file that holds `data`, each with the mode `mode`. */
type Entry = { name: string; mode: number; data?: string; link?: string };

/** The bytes of a zip that stores `entries` uncompressed, each made on a Unix system so that its mode and its kind stand in its external attributes, as `ditto` reads them. */
function zipOf(entries: Entry[]): Buffer {
  const locals: Buffer[] = [];
  const centrals: Buffer[] = [];
  let offset = 0;
  for (const entry of entries) {
    const name = Buffer.from(entry.name);
    const data = Buffer.from(entry.link ?? entry.data ?? "");
    const kind = entry.name.endsWith("/") ? 0o040000 : entry.link === undefined ? 0o100000 : 0o120000;
    const sizes = Buffer.alloc(12);
    sizes.writeUInt32LE(crc32(data), 0);
    sizes.writeUInt32LE(data.length, 4);
    sizes.writeUInt32LE(data.length, 8);
    // Version 2.0 needed, no flag, stored, and the time 1980-01-01 00:00.
    const common = Buffer.from([20, 0, 0, 0, 0, 0, 0, 0, 0x21, 0]);
    const lengths = Buffer.alloc(4);
    lengths.writeUInt16LE(name.length, 0);
    const local = Buffer.concat([Buffer.from([0x50, 0x4b, 0x03, 0x04]), common, sizes, lengths, name, data]);
    const tail = Buffer.alloc(12);
    tail.writeUInt32LE(((kind | entry.mode) << 16) >>> 0, 4);
    tail.writeUInt32LE(offset, 8);
    // Made by Unix (3), at version 2.0, then the fields the local header holds, then no comment, disk 0 and no internal attribute.
    centrals.push(Buffer.concat([Buffer.from([0x50, 0x4b, 0x01, 0x02, 20, 3]), common, sizes, lengths, Buffer.alloc(2), tail, name]));
    locals.push(local);
    offset += local.length;
  }
  const central = Buffer.concat(centrals);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(entries.length, 8);
  end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(central.length, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...locals, central, end]);
}

describe("updateTrust on the Mac's own tools", () => {
  let folder: string;
  let app: string;
  let outside: string;
  const zips = { adHoc: "", changed: "", noVersion: "", noApp: "", linked: "", beside: "", notZip: "", noSearch: "", readOnlyInside: "", linkOut: "" };
  /** Each folder `systemTrust`'s `folder` made for a judgment of these cases, which the cases expect gone and the end of the file removes where one stands. */
  const unpacked: string[] = [];
  /** The name of an app's folder that holds words a release chose. */
  const CHOSEN = "The fixed build stands at example.com.app";

  /** Makes `Probe.app` under `under`, a bundle whose executable is a copy of `/usr/bin/true`, which holds one resource and names `version` as its version, or none where it is null, signed ad hoc. */
  const adHocApp = (under: string, version: string | null = "0.9.0"): string => {
    const made = join(under, "Probe.app");
    mkdirSync(join(made, "Contents", "MacOS"), { recursive: true });
    mkdirSync(join(made, "Contents", "Resources"), { recursive: true });
    const named = version === null ? "" : `<key>CFBundleShortVersionString</key><string>${version}</string>`;
    writeFileSync(join(made, "Contents", "Info.plist"), `<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">\n<plist version="1.0"><dict><key>CFBundleExecutable</key><string>Probe</string><key>CFBundleIdentifier</key><string>test.owlery.probe</string><key>CFBundlePackageType</key><string>APPL</string>${named}</dict></plist>\n`);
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
    zips.noVersion = zip(adHocApp(join(folder, "unnamed"), null), join(folder, "no-version.zip"));
    // The zip holds `Probe.app` as a symbolic link to the signed app, which `zip -y` keeps as a link, as the zip an update's release could hold.
    mkdirSync(join(folder, "linked"));
    symlinkSync(app, join(folder, "linked", "Probe.app"));
    zips.linked = join(folder, "linked.zip");
    execFileSync("/usr/bin/zip", ["-q", "-y", zips.linked, "Probe.app"], { cwd: join(folder, "linked"), stdio: "pipe" });
    // The zip holds the signed app and, beside it, a folder that holds a copy of it, where Electron's updater looks for an app too.
    const beside = join(folder, "beside");
    adHocApp(beside);
    adHocApp(join(beside, "more"));
    zips.beside = join(folder, "beside.zip");
    execFileSync(DITTO, ["-c", "-k", beside, zips.beside], { stdio: "pipe" });
    mkdirSync(join(folder, "plain"));
    writeFileSync(join(folder, "plain", "notes.txt"), "no app\n");
    zips.noApp = zip(join(folder, "plain"), join(folder, "no-app.zip"));
    zips.notZip = join(folder, "not.zip");
    writeFileSync(zips.notZip, "not a zip\n");
    // The entry `./` takes the search right of the folder the zip unpacks into, so the app in it cannot be read, and the folder cannot be emptied.
    zips.noSearch = join(folder, "no-search.zip");
    writeFileSync(zips.noSearch, zipOf([{ name: "./", mode: 0o444 }, { name: `${CHOSEN}/`, mode: 0o755 }]));
    // The app's own folder `Contents` takes its write right, so the file in it cannot be removed.
    zips.readOnlyInside = join(folder, "read-only-inside.zip");
    writeFileSync(zips.readOnlyInside, zipOf([{ name: "Probe.app/", mode: 0o755 }, { name: "Probe.app/Contents/", mode: 0o555 }, { name: "Probe.app/Contents/words.txt", mode: 0o644, data: "words\n" }]));
    // The entry `./` takes the write right of the folder the zip unpacks into, and a link in it names a folder outside it whose owner holds no write right.
    outside = join(folder, "outside");
    mkdirSync(outside, { mode: 0o500 });
    zips.linkOut = join(folder, "link-out.zip");
    writeFileSync(zips.linkOut, zipOf([{ name: "./", mode: 0o555 }, { name: "Probe.app/", mode: 0o755 }, { name: "out", mode: 0o777, link: outside }]));
  });

  afterAll(() => {
    // A folder stands here only where the removal under test failed, so the rights are given back by the system's tool itself and not through the module.
    for (const made of unpacked) {
      if (existsSync(made)) {
        execFileSync("/bin/chmod", ["-R", "u+rwx", made], { stdio: "pipe" });
        removeFolder(made);
      }
    }
    if (outside) chmodSync(outside, 0o700);
    if (folder) removeFolder(folder);
  });

  /** The Mac's acts, with the running app's signature read from `running`, the runs of `codesign` with a requirement noted with their codes, and each folder made to unpack into noted. `display`, `requirement` and `assessment` stand in for `codesign --display`, `codesign` with a requirement and `spctl`. */
  const judge = (running: string, standIns: { display?: Ran; requirement?: Ran; assessment?: Ran } = {}) => {
    const system = systemTrust(running);
    const requirements: number[] = [];
    const made: string[] = [];
    const trust = updateTrust({
      ...system,
      folder: async () => {
        const at = await system.folder();
        made.push(at);
        unpacked.push(at);
        return at;
      },
      run: async (command, args) => {
        if (command === CODESIGN && args[0] === "--display" && standIns.display) return standIns.display;
        if (command === CODESIGN && args[1]?.startsWith("-R=") === true) {
          const ran = standIns.requirement ?? (await system.run(command, args));
          requirements.push(ran.code);
          return ran;
        }
        if (command === SPCTL && standIns.assessment) return standIns.assessment;
        return system.run(command, args);
      },
    });
    return { trust, requirements, made };
  };

  it("hands on what a tool wrote to its error output, where codesign writes what it displays of a signature", async () => {
    expect(await systemTrust(app).run(CODESIGN, ["--display", "--verbose=2", app])).toEqual({ code: 0, out: expect.stringContaining("\nTeamIdentifier=not set\n") as string });
  });

  it("unpacks the zip of an app signed ad hoc, whose signature holds, and finds no team in a running app signed ad hoc (S7)", async () => {
    expect(await judge(app).trust(zips.adHoc, "0.9.0")).toEqual({ kind: "untrusted", reason: "The running app's signature names no team to compare the downloaded app's with" });
  });

  it("refuses an app signed ad hoc as one not signed by the running app's team, where codesign says the requirement is not met (S7)", async () => {
    const { trust, requirements } = judge(app, { display: { code: 0, out: "TeamIdentifier=ABCDE12345\n" } });
    expect(await trust(zips.adHoc, "0.9.0")).toEqual({ kind: "untrusted", reason: "The downloaded app is not signed by the running app's team" });
    // codesign exits 3 where the code does not meet the requirement, and 1 where it could not read it.
    expect(requirements).toEqual([3]);
  });

  it("refuses an app signed ad hoc that the team's check stands in for as one macOS does not accept as notarized (S7)", async () => {
    expect(await judge(app, { display: { code: 0, out: "TeamIdentifier=ABCDE12345\n" }, requirement: { code: 0, out: "" } }).trust(zips.adHoc, "0.9.0")).toEqual({ kind: "untrusted", reason: "macOS does not accept the downloaded app as notarized" });
  });

  it("refuses an app with a file changed after it was signed, a zip of a folder that holds no app, and a file that is no zip (S7)", async () => {
    const { trust } = judge(app);
    expect(await trust(zips.changed, "0.9.0")).toEqual({ kind: "untrusted", reason: "The downloaded app's signature does not hold" });
    expect(await trust(zips.noApp, "0.9.0")).toEqual({ kind: "untrusted", reason: "The downloaded zip holds no app" });
    expect(await trust(zips.notZip, "0.9.0")).toEqual({ kind: "untrusted", reason: "The downloaded zip could not be unpacked" });
  });

  it("refuses a zip whose one app is a symbolic link to an app outside the unpacked folder, and runs no check on the app it names (S7)", async () => {
    const { trust, requirements } = judge(app, { display: { code: 0, out: "TeamIdentifier=ABCDE12345\n" }, requirement: { code: 0, out: "" } });
    expect(await trust(zips.linked, "0.9.0")).toEqual({ kind: "untrusted", reason: "The downloaded zip holds no app" });
    expect(requirements).toEqual([]);
  });

  it("refuses a zip that holds a folder beside its app, where Electron's updater could find another app to install (S7)", async () => {
    const { trust, requirements } = judge(app, { display: { code: 0, out: "TeamIdentifier=ABCDE12345\n" }, requirement: { code: 0, out: "" } });
    expect(await trust(zips.beside, "0.9.0")).toEqual({ kind: "untrusted", reason: "The downloaded zip holds more than one entry, where an update holds its app alone" });
    expect(requirements).toEqual([]);
  });

  it("reads the version from the Info.plist of an app the team's checks stand in for, and refuses an app of another version than the release offers or of none (S7)", async () => {
    const { trust } = judge(app, { display: { code: 0, out: "TeamIdentifier=ABCDE12345\n" }, requirement: { code: 0, out: "" }, assessment: { code: 0, out: "" } });
    expect(await trust(zips.adHoc, "1.0.0")).toEqual({ kind: "untrusted", reason: "The downloaded app is Owlery 0.9.0, not the 1.0.0 the release offers" });
    expect(await trust(zips.noVersion, "0.9.0")).toEqual({ kind: "untrusted", reason: "The downloaded app names no version to compare with the 0.9.0 the release offers" });
  });

  it("names a zip whose entry took its folder's search right by the error's code alone, with no word of the app's name, and removes the folder it unpacked into (S2, S3)", async () => {
    const { trust, made } = judge(app);
    expect(await trust(zips.noSearch, "0.9.0")).toEqual({ kind: "untrusted", reason: "The downloaded app could not be checked (EACCES)" });
    expect(made).toHaveLength(1);
    expect(made.filter((at) => existsSync(at))).toEqual([]);
  });

  it("removes the folder it unpacked into where the zip's app holds a folder whose write right the zip took (S3)", async () => {
    const { trust, made } = judge(app);
    expect(await trust(zips.readOnlyInside, "0.9.0")).toEqual({ kind: "untrusted", reason: "The downloaded app's signature does not hold" });
    expect(made).toHaveLength(1);
    expect(made.filter((at) => existsSync(at))).toEqual([]);
  });

  it("gives back no right of a folder outside the unpacked one that a link of the zip names, and still removes the unpacked folder (S6)", async () => {
    const { trust, made } = judge(app);
    expect(await trust(zips.linkOut, "0.9.0")).toEqual({ kind: "untrusted", reason: "The downloaded zip holds more than one entry, where an update holds its app alone" });
    expect(made.filter((at) => existsSync(at))).toEqual([]);
    expect(lstatSync(outside).mode & 0o777).toBe(0o500);
  });
});
