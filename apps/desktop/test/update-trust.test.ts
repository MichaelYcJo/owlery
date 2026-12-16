// layer: logic
// The trust in a downloaded update (src/main/update-trust.ts) with stand-ins
// for the system's tools: which tool runs on what, in which order, what each
// exit code that is not 0 says, what the unpacked folder has to hold, the
// version the downloaded app has to name, what a failure that threw says, and
// that the unpacked folder goes whatever the answer. The tools of the Mac
// themselves stand in ./update-trust-system.test.ts.
import { describe, expect, it } from "vitest";
import { CODESIGN, DITTO, type Ran, SPCTL, teamOf, updateTrust } from "../src/main/update-trust";

/** What `codesign --display --verbose=2` writes of an app signed with a Developer ID certificate, cut to the lines around the team. */
const SIGNED = "Executable=/Applications/Owlery.app/Contents/MacOS/Owlery\nIdentifier=com.owlery.app\nAuthority=Developer ID Application: Owlery (ABCDE12345)\nTeamIdentifier=ABCDE12345\n";

/** A judgment whose tools answer by the tool and its first argument: each answer a code, or a code and what the tool wrote. The unpacked folder holds `names`, and the entry asked of is a folder itself where `folder` is true. It notes each run, each entry asked of, and the folders it made and removed. */
function judge(codes: Partial<Record<"ditto" | "verify" | "version" | "display" | "team" | "spctl", number | Ran>>, names: string[] = ["Owlery.app"], folder = true) {
  const runs: string[][] = [];
  const asked: string[] = [];
  const removed: string[] = [];
  const answer = (key: keyof typeof codes, out = ""): Ran => {
    const given = codes[key] ?? 0;
    return typeof given === "number" ? { code: given, out } : given;
  };
  const trust = updateTrust({
    run: async (command, args) => {
      runs.push([command, ...args]);
      if (command === DITTO) return answer("ditto");
      if (command === SPCTL) return answer("spctl");
      if (command === "/usr/libexec/PlistBuddy") return answer("version", "0.9.0\n");
      if (args[0] === "--display") return answer("display", SIGNED);
      return args[1]?.startsWith("-R=") === true ? answer("team") : answer("verify");
    },
    runningApp: "/Applications/Owlery.app",
    folder: async () => "/tmp/owlery-update-1",
    names: async () => names,
    isFolder: async (path) => {
      asked.push(path);
      return folder;
    },
    remove: async (made) => void removed.push(made),
  });
  return { trust, runs, asked, removed };
}

describe("updateTrust", () => {
  it("trusts the app of a zip that unpacks into that app's folder alone, whose signature holds, that is signed by the running app's team with a certificate Apple issued, that macOS accepts, and that is the version the release offers, each by the system's own tool in that order, and removes the unpacked folder", async () => {
    const { trust, runs, asked, removed } = judge({});
    expect(await trust("/cache/pending/Owlery-0.9.0-arm64-mac.zip", "0.9.0")).toEqual({ kind: "trusted" });
    expect(asked).toEqual(["/tmp/owlery-update-1/Owlery.app"]);
    expect(runs).toEqual([
      ["/usr/bin/ditto", "-x", "-k", "/cache/pending/Owlery-0.9.0-arm64-mac.zip", "/tmp/owlery-update-1"],
      ["/usr/bin/codesign", "--verify", "--deep", "--strict", "/tmp/owlery-update-1/Owlery.app"],
      ["/usr/bin/codesign", "--display", "--verbose=2", "/Applications/Owlery.app"],
      ["/usr/bin/codesign", "--verify", '-R=anchor apple generic and certificate leaf[subject.OU] = "ABCDE12345"', "/tmp/owlery-update-1/Owlery.app"],
      ["/usr/sbin/spctl", "--assess", "--type", "execute", "/tmp/owlery-update-1/Owlery.app"],
      ["/usr/libexec/PlistBuddy", "-c", "Print :CFBundleShortVersionString", "/tmp/owlery-update-1/Owlery.app/Contents/Info.plist"],
    ]);
    expect(removed).toEqual(["/tmp/owlery-update-1"]);
  });

  it("says which check failed, runs none after it, and removes the unpacked folder (S7)", async () => {
    const cases: [Parameters<typeof judge>, string, number][] = [
      [[{ ditto: 1 }], "The downloaded zip could not be unpacked", 1],
      [[{}, []], "The downloaded zip holds no app", 1],
      [[{}, ["notes.txt"]], "The downloaded zip holds no app", 1],
      [[{}, ["Owlery.app", "Other.app"]], "The downloaded zip holds more than one entry, where an update holds its app alone", 1],
      [[{}, ["Owlery.app", "notes"]], "The downloaded zip holds more than one entry, where an update holds its app alone", 1],
      [[{}, ["Owlery.app"], false], "The downloaded zip holds no app", 1],
      [[{ verify: 1 }], "The downloaded app's signature does not hold", 2],
      // An app whose signature holds and that the team's check refuses has no word of its Info.plist read or shown, whatever its Info.plist names.
      [[{ team: 3, version: { code: 0, out: "words of no team\n" } }], "The downloaded app is not signed by the running app's team", 4],
      [[{ display: { code: 0, out: "Identifier=com.owlery.app\nSignature=adhoc\nTeamIdentifier=not set\n" } }], "The running app's signature names no team to compare the downloaded app's with", 3],
      [[{ display: { code: 1, out: SIGNED } }], "The running app's signature names no team to compare the downloaded app's with", 3],
      [[{ team: 3 }], "The downloaded app is not signed by the running app's team", 4],
      [[{ spctl: 3 }], "macOS does not accept the downloaded app as notarized", 5],
      [[{ version: { code: 0, out: "0.8.0\n" } }], "The downloaded app is Owlery 0.8.0, not the 0.9.0 the release offers", 6],
      [[{ version: { code: 1, out: 'Print: Entry, ":CFBundleShortVersionString", Does Not Exist\n' } }], "The downloaded app names no version to compare with the 0.9.0 the release offers", 6],
      [[{ version: { code: 0, out: "\n" } }], "The downloaded app names no version to compare with the 0.9.0 the release offers", 6],
    ];
    for (const [given, reason, ran] of cases) {
      const { trust, runs, removed } = judge(...given);
      expect(await trust("/cache/a.zip", "0.9.0"), reason).toEqual({ kind: "untrusted", reason });
      expect(runs, reason).toHaveLength(ran);
      expect(removed, reason).toEqual(["/tmp/owlery-update-1"]);
    }
  });

  it("answers an act that threw as an app that could not be checked, and removes nothing it did not make", async () => {
    const removed: string[] = [];
    const trust = updateTrust({
      run: async () => ({ code: 0, out: "" }),
      runningApp: "/Applications/Owlery.app",
      folder: async () => {
        throw new Error("ENOSPC: no space left on device, mkdtemp\n    at somewhere");
      },
      names: async () => [],
      isFolder: async () => true,
      remove: async (folder) => void removed.push(folder),
    });
    expect(await trust("/cache/a.zip", "0.9.0")).toEqual({ kind: "untrusted", reason: "The downloaded app could not be checked (ENOSPC: no space left on device, mkdtemp)" });
    expect(removed).toEqual([]);
  });

  it("answers an act that threw once the folder was made by the error's code alone, and by no code where the error carries none of capitals, digits and underscores, and removes that folder (S5)", async () => {
    const named = "lstat '/tmp/owlery-update-1/Words a release chose.app'";
    const cases: [unknown, string][] = [
      [Object.assign(new Error(`EACCES: permission denied, ${named}\n    at somewhere`), { code: "EACCES" }), "The downloaded app could not be checked (EACCES)"],
      [Object.assign(new Error(named), { code: "ERR_FS_EISDIR" }), "The downloaded app could not be checked (ERR_FS_EISDIR)"],
      [new Error(`EACCES: permission denied, ${named}`), "The downloaded app could not be checked"],
      [Object.assign(new Error(named), { code: "Words a release chose" }), "The downloaded app could not be checked"],
      [Object.assign(new Error(named), { code: "EACCES " }), "The downloaded app could not be checked"],
      [Object.assign(new Error(named), { code: "_EACCES" }), "The downloaded app could not be checked"],
      [Object.assign(new Error(named), { code: 13 }), "The downloaded app could not be checked"],
      [named, "The downloaded app could not be checked"],
    ];
    for (const [thrown, reason] of cases) {
      const removed: string[] = [];
      const trust = updateTrust({
        run: async () => ({ code: 0, out: "" }),
        runningApp: "/Applications/Owlery.app",
        folder: async () => "/tmp/owlery-update-1",
        names: async () => ["Words a release chose.app"],
        isFolder: async () => {
          throw thrown;
        },
        remove: async (folder) => void removed.push(folder),
      });
      expect(await trust("/cache/a.zip", "0.9.0"), reason).toEqual({ kind: "untrusted", reason });
      expect(removed, reason).toEqual(["/tmp/owlery-update-1"]);
    }
  });

  it("keeps its answer where the unpacked folder could not be removed", async () => {
    const trust = updateTrust({
      run: async (_command, args) => ({ code: 0, out: args[0] === "--display" ? SIGNED : "0.9.0\n" }),
      runningApp: "/Applications/Owlery.app",
      folder: async () => "/tmp/owlery-update-1",
      names: async () => ["Owlery.app"],
      isFolder: async () => true,
      remove: async () => {
        throw new Error("EBUSY: resource busy or locked, rmdir");
      },
    });
    expect(await trust("/cache/a.zip", "0.9.0")).toEqual({ kind: "trusted" });
  });
});

describe("teamOf", () => {
  it("reads the team a signature names, and none from an app signed ad hoc", () => {
    expect(teamOf(SIGNED)).toBe("ABCDE12345");
    expect(teamOf("Identifier=Electron\nSignature=adhoc\nTeamIdentifier=not set\n")).toBeNull();
    expect(teamOf("Identifier=Electron\n")).toBeNull();
  });
});
