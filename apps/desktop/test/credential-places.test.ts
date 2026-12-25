// layer: logic
// The places a role session's commands are refused every read in
// (`src/daemon/credential-places.ts`, and Claude Code's own in
// `src/daemon/adapters/claude-login-places.ts`): the list, how a place is
// named where it is a link and where it does not stand, and what a launch
// gives back inside one. Each case makes a home of its own under a temporary
// folder with stand-ins that hold no credential, and opens no real home.
import { mkdirSync, readFileSync, symlinkSync, writeFileSync } from "node:fs";
import { userInfo } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { commandReads } from "../src/daemon/adapters/claude-login-places";
import { CREDENTIAL_PLACES, credentialPlaces, heldIn, homeOf } from "../src/daemon/credential-places";
import { cleanups, temporaryFolder } from "./claude-adapter-cases";
import { ownPath } from "./own-repository";

afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

/** The places every role's launch refuses the reads of, whatever its adapter, in the design's order (H1 of #285). */
const PLACES = [".ssh", ".gnupg", ".aws", ".azure", ".config/gcloud", ".okta", ".vault-token", ".terraform.d/credentials.tfrc.json", ".terraformrc", ".kube", ".docker/config.json", ".npmrc", ".config/gh", ".netrc", ".git-credentials", ".config/git/credentials", "Library/Keychains"];

/** A home of the case's own, reached through a link, so its path is not its real one: the path through the link, and the real one. */
function homes(): { home: string; real: string } {
  const base = temporaryFolder();
  const real = join(base, "real");
  mkdirSync(real);
  symlinkSync(real, join(base, "home"));
  return { home: join(base, "home"), real };
}

/** Writes a stand-in file, and the folders above it. */
function standInFile(path: string): void {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, "stand-in\n");
}

describe("the places where a person's credentials stand", () => {
  it("names each place under the home's real path, one that stands and one that does not alike (C1 and C3 of #285)", () => {
    const { home, real } = homes();
    standInFile(join(real, ".npmrc"));
    mkdirSync(join(real, ".ssh"));
    expect(credentialPlaces(home)).toEqual(PLACES.map((place) => join(real, place)));
  });

  it("names a place that is a link where it leads, and a link whose target does not stand by its own path (C2 of #285)", () => {
    const { home, real } = homes();
    const elsewhere = temporaryFolder();
    standInFile(join(elsewhere, "ssh", "id"));
    standInFile(join(elsewhere, "npmrc"));
    symlinkSync(join(elsewhere, "ssh"), join(real, ".ssh"));
    symlinkSync(join(elsewhere, "npmrc"), join(real, ".npmrc"));
    symlinkSync(join(elsewhere, "gone"), join(real, ".aws"));
    const places = credentialPlaces(home);
    const named = (place: string): string | undefined => places[PLACES.indexOf(place)];
    expect([named(".ssh"), named(".npmrc"), named(".aws")]).toEqual([join(elsewhere, "ssh"), join(elsewhere, "npmrc"), join(real, ".aws")]);
  });

  it("names a place that does not stand where a command would make it, inside a folder above it that is a link (C3 of #285)", () => {
    const { home, real } = homes();
    const elsewhere = temporaryFolder();
    symlinkSync(elsewhere, join(real, ".config"));
    const places = credentialPlaces(home);
    expect([places[PLACES.indexOf(".config/gh")], places[PLACES.indexOf(".config/git/credentials")]]).toEqual([join(elsewhere, "gh"), join(elsewhere, "git/credentials")]);
  });

  it("names the places under the home as it is written where the system gives no real path for it (C10 of #285)", () => {
    const { home } = homes();
    const missing = join(home, "missing");
    expect(credentialPlaces(missing)).toEqual(PLACES.map((place) => join(missing, place)));
    expect(commandReads({ denyRead: [], allowRead: [] }, missing, [], []).denyRead).toEqual([join(missing, ".claude.json"), join(missing, ".claude")]);
  });

  it("stands whole in the rule of both editions of `docs/architecture.md`, with Claude Code's own places beside it (H1 of #285)", () => {
    for (const [file, opening] of [["docs/architecture.md", "**A role session's commands run in the operating system's sandbox"], ["docs/architecture.ko.md", "**역할 세션의 명령은 운영체제의 샌드박스 안에서 돌고"]] as const) {
      const rule = readFileSync(ownPath(file, __filename), "utf8").split("\n").find((line) => line.startsWith(opening)) ?? "";
      expect([...CREDENTIAL_PLACES, ".claude.json", ".claude", "shell-snapshots"].filter((place) => !rule.includes(`\`${place}\``)), file).toEqual([]);
    }
  });

  it("takes the home `HOME` names, and the system's own for the user where it names none or an empty one", () => {
    expect(homeOf({ HOME: "/a/home" })).toBe("/a/home");
    const own = userInfo().homedir;
    expect([homeOf({}) === own, homeOf({ HOME: "" }) === own]).toEqual([true, true]);
  });

  it("gives back a folder that a place holds or is, and none beside a place or around one (C4 of #285)", () => {
    expect(heldIn(["/h/.ssh", "/h/.aws"], ["/h/.ssh/repo", "/h/.aws", "/h/.ssh-keys", "/h", "/w"])).toEqual(["/h/.ssh/repo", "/h/.aws"]);
  });
});

describe("Claude Code's own places", () => {
  it("refuses `.claude.json` and `.claude` of the home and a config folder it is given wherever it stands, by their real paths, beside what the launch was given, and gives back the shell snapshots of each folder (H1 of #285)", () => {
    const { home, real } = homes();
    const elsewhere = temporaryFolder();
    mkdirSync(join(elsewhere, "account"));
    symlinkSync(join(elsewhere, "account"), join(elsewhere, "via"));
    const given = { denyRead: ["/run"], allowRead: ["/run/scratch/1"] };
    const own = [join(real, ".claude.json"), join(real, ".claude")];
    expect(commandReads(given, home, [], [])).toEqual({ denyRead: ["/run", ...own], allowRead: ["/run/scratch/1", join(real, ".claude/shell-snapshots")] });
    expect(commandReads(given, home, [null, join(elsewhere, "via")], [])).toEqual({
      denyRead: ["/run", ...own, join(elsewhere, "account")],
      allowRead: ["/run/scratch/1", join(real, ".claude/shell-snapshots"), join(elsewhere, "account/shell-snapshots")],
    });
    // A session whose config folder is the home's own names it once.
    expect(commandReads(given, home, [join(home, ".claude"), join(home, ".claude")], []).denyRead).toEqual(["/run", ...own]);
  });

  it("refuses the config folder the person's login shell names beside an account's, each less its shell snapshots, so a session under an account reads no file of the other login (H1 of #285)", () => {
    const { home, real } = homes();
    const elsewhere = temporaryFolder();
    const reads = commandReads({ denyRead: [], allowRead: [] }, home, [join(elsewhere, "of-the-shell"), join(elsewhere, "account")], []);
    expect(reads).toEqual({
      denyRead: [join(real, ".claude.json"), join(real, ".claude"), join(elsewhere, "of-the-shell"), join(elsewhere, "account")],
      allowRead: [join(real, ".claude/shell-snapshots"), join(elsewhere, "of-the-shell/shell-snapshots"), join(elsewhere, "account/shell-snapshots")],
    });
  });

  it("gives back shell snapshots that are a link into another config folder both by the link's own path and where it leads (C5 of #285)", () => {
    const { home, real } = homes();
    const elsewhere = temporaryFolder();
    mkdirSync(join(elsewhere, "own", "shell-snapshots"), { recursive: true });
    mkdirSync(join(elsewhere, "account"));
    symlinkSync(join(elsewhere, "own", "shell-snapshots"), join(elsewhere, "account", "shell-snapshots"));
    expect(commandReads({ denyRead: [], allowRead: [] }, home, [null, join(elsewhere, "account")], []).allowRead).toEqual([join(real, ".claude/shell-snapshots"), join(elsewhere, "account/shell-snapshots"), join(elsewhere, "own/shell-snapshots")]);
  });

  it("gives back the worktree and the git folder that a refused place holds, one of Claude Code's or one it was given, and keeps the place refused (C4 of #285)", () => {
    const { home, real } = homes();
    const worktree = join(real, ".claude/worktrees/w");
    const gitFolder = join(real, ".ssh/repo/.git");
    const reads = commandReads({ denyRead: credentialPlaces(home), allowRead: [] }, home, [], [worktree, gitFolder]);
    expect(reads.allowRead).toEqual([join(real, ".claude/shell-snapshots"), worktree, gitFolder]);
    expect(reads.denyRead).toEqual([...PLACES, ".claude.json", ".claude"].map((place) => join(real, place)));
    expect(commandReads({ denyRead: credentialPlaces(home), allowRead: [] }, home, [], ["/w/tree", "/w/repo/.git"]).allowRead).toEqual([join(real, ".claude/shell-snapshots")]);
  });
});
