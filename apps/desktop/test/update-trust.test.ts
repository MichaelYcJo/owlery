// layer: logic
// The trust in a downloaded update (src/main/update-trust.ts) with stand-ins
// for the system's tools: which tool runs on what, in which order, what each
// exit code that is not 0 says, and that the unpacked folder goes whatever
// the answer. The tools of the Mac themselves stand in
// ./update-trust-system.test.ts.
import { describe, expect, it } from "vitest";
import { CODESIGN, DITTO, type Ran, SPCTL, teamOf, updateTrust } from "../src/main/update-trust";

/** What `codesign --display --verbose=2` writes of an app signed with a Developer ID certificate, cut to the lines around the team. */
const SIGNED = "Executable=/Applications/Owlery.app/Contents/MacOS/Owlery\nIdentifier=com.owlery.app\nAuthority=Developer ID Application: Owlery (ABCDE12345)\nTeamIdentifier=ABCDE12345\n";

/** A judgment whose tools answer by the tool and its first argument: each answer a code, or a code and what the tool wrote. It notes each run, and the folders it made and removed. */
function judge(codes: Partial<Record<"ditto" | "verify" | "display" | "team" | "spctl", number | Ran>>, names: string[] = ["Owlery.app"]) {
  const runs: string[][] = [];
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
      if (args[0] === "--display") return answer("display", SIGNED);
      return args[1]?.startsWith("-R=") === true ? answer("team") : answer("verify");
    },
    runningApp: "/Applications/Owlery.app",
    folder: async () => "/tmp/owlery-update-1",
    names: async () => names,
    remove: async (folder) => void removed.push(folder),
  });
  return { trust, runs, removed };
}

describe("updateTrust", () => {
  it("trusts the app of a zip that unpacks, whose signature holds, that is signed by the running app's team with a certificate Apple issued, and that macOS accepts, each by the system's own tool, and removes the unpacked folder", async () => {
    const { trust, runs, removed } = judge({});
    expect(await trust("/cache/pending/Owlery-0.9.0-arm64-mac.zip")).toEqual({ kind: "trusted" });
    expect(runs).toEqual([
      ["/usr/bin/ditto", "-x", "-k", "/cache/pending/Owlery-0.9.0-arm64-mac.zip", "/tmp/owlery-update-1"],
      ["/usr/bin/codesign", "--verify", "--deep", "--strict", "/tmp/owlery-update-1/Owlery.app"],
      ["/usr/bin/codesign", "--display", "--verbose=2", "/Applications/Owlery.app"],
      ["/usr/bin/codesign", "--verify", '-R=anchor apple generic and certificate leaf[subject.OU] = "ABCDE12345"', "/tmp/owlery-update-1/Owlery.app"],
      ["/usr/sbin/spctl", "--assess", "--type", "execute", "/tmp/owlery-update-1/Owlery.app"],
    ]);
    expect(removed).toEqual(["/tmp/owlery-update-1"]);
  });

  it("says which check failed, runs none after it, and removes the unpacked folder (S7)", async () => {
    const cases: [Parameters<typeof judge>, string, number][] = [
      [[{ ditto: 1 }], "The downloaded zip could not be unpacked", 1],
      [[{}, ["notes.txt"]], "The downloaded zip holds no app", 1],
      [[{}, ["Owlery.app", "Other.app"]], "The downloaded zip holds no app", 1],
      [[{ verify: 1 }], "The downloaded app's signature does not hold", 2],
      [[{ display: { code: 0, out: "Identifier=com.owlery.app\nSignature=adhoc\nTeamIdentifier=not set\n" } }], "The running app's signature names no team to compare the downloaded app's with", 3],
      [[{ display: { code: 1, out: SIGNED } }], "The running app's signature names no team to compare the downloaded app's with", 3],
      [[{ team: 3 }], "The downloaded app is not signed by the running app's team", 4],
      [[{ spctl: 3 }], "macOS does not accept the downloaded app as notarized", 5],
    ];
    for (const [given, reason, ran] of cases) {
      const { trust, runs, removed } = judge(...given);
      expect(await trust("/cache/a.zip"), reason).toEqual({ kind: "untrusted", reason });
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
      remove: async (folder) => void removed.push(folder),
    });
    expect(await trust("/cache/a.zip")).toEqual({ kind: "untrusted", reason: "The downloaded app could not be checked (ENOSPC: no space left on device, mkdtemp)" });
    expect(removed).toEqual([]);
  });
});

describe("teamOf", () => {
  it("reads the team a signature names, and none from an app signed ad hoc", () => {
    expect(teamOf(SIGNED)).toBe("ABCDE12345");
    expect(teamOf("Identifier=Electron\nSignature=adhoc\nTeamIdentifier=not set\n")).toBeNull();
    expect(teamOf("Identifier=Electron\n")).toBeNull();
  });
});
