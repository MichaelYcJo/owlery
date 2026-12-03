// layer: logic
// Claude Code's first-start mark (`src/daemon/adapters/claude-first-start.ts`):
// where a config folder's state file stands, and the mark the furnishing
// carries from the person's own state file into an account folder's, under
// each condition of #641's design H1.
import { chmodSync, lstatSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, statSync, symlinkSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { carryFirstStart, FIRST_START_MARK, PARTIAL_NAME, planFirstStart, STATE_FILE, stateFileOf, writeFirstStart } from "../src/daemon/adapters/claude-first-start";

const cleanups: (() => void)[] = [];

afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

/** A temporary folder by its real path, removed after the case with whatever a case made unreadable in it. */
function scratch(): string {
  const made = realpathSync(mkdtempSync(join(tmpdir(), "owlery-first-start-")));
  cleanups.push(() => {
    for (const name of readdirSync(made, { recursive: true, encoding: "utf8" })) if (!lstatSync(join(made, name)).isSymbolicLink()) chmodSync(join(made, name), 0o700);
    chmodSync(made, 0o700);
    rmSync(made, { recursive: true, force: true });
  });
  return made;
}

/** The login a signed-in account folder's state file holds, which no case may lose or copy. */
const ACCOUNT_LOGIN = { emailAddress: "account@example.com", accountUuid: "00000000-0000-0000-0000-00000000000a" };

/** What `ownState` writes for a person whose state file holds no mark at all. */
const NO_MARK = Symbol("no mark");

/** A person's own state file holding the mark with the value `mark`, or none for `NO_MARK`, and the keys no account folder may take, at `<home>/.claude.json`, and its path. */
function ownState(home: string, mark: unknown = true): string {
  const file = join(home, STATE_FILE);
  const keys = { oauthAccount: { emailAddress: "person@example.com" }, userID: "person", mcpServers: { tools: { command: "tools" } }, projects: { "/work": { hasTrustDialogAccepted: true } }, lastOnboardingVersion: "2.1.334" };
  writeFileSync(file, JSON.stringify(mark === NO_MARK ? keys : { ...keys, [FIRST_START_MARK]: mark }, null, 2));
  return file;
}

/** An account folder whose state file holds `state` as JSON, or the text `state` where it is a string, with the mode `mode`, and its path. */
function account(base: string, state: unknown = { oauthAccount: ACCOUNT_LOGIN, numStartups: 3, tipsHistory: { "new-user-warmup": 1 } }, mode = 0o644): string {
  const folder = join(base, "account");
  mkdirSync(folder);
  const file = join(folder, STATE_FILE);
  writeFileSync(file, typeof state === "string" ? state : JSON.stringify(state, null, 2));
  chmodSync(file, mode);
  // A time in the past, so a case reads that the file was not written by its modification time as well as by its bytes.
  utimesSync(file, new Date("2026-01-01T00:00:00Z"), new Date("2026-01-01T00:00:00Z"));
  return folder;
}

/** What a folder holds, each name with the bytes of each file its owner may read and the modification time and mode of every path, so a case reads that nothing was written, made or removed. */
function held(dir: string): Record<string, string> {
  return Object.fromEntries(
    readdirSync(dir, { recursive: true, encoding: "utf8" }).map((name) => {
      const at = join(dir, name);
      const stat = lstatSync(at);
      const kind = stat.isSymbolicLink() ? "link" : stat.isFile() ? ((stat.mode & 0o400) === 0 ? "unreadable" : readFileSync(at, "utf8")) : "folder";
      return [name, `${kind}|${String(stat.mtimeMs)}|${(stat.mode & 0o7777).toString(8)}`];
    }),
  );
}

describe("where a config folder's state file stands", () => {
  it("is .claude.json of the folder the login shell names, and .claude.json of the home where it names none, not of the home's .claude (H1 (b))", () => {
    expect(stateFileOf("/Users/person/.claude-of-the-shell", "/Users/person")).toBe("/Users/person/.claude-of-the-shell/.claude.json");
    expect(stateFileOf(null, "/Users/person")).toBe("/Users/person/.claude.json");
  });
});

describe("the first-start mark an account folder takes from the person's own state file", () => {
  it("sets the one key in the account's state file where the person's holds it: the file parses to what it held with the key added, keeps its mode, and is the folder's one file, and the person's file is as it was (S1, S7)", () => {
    const base = scratch();
    const own = ownState(base);
    const ownBefore = readFileSync(own, "utf8");
    // A mode the system's mask would change on a new file, so the case reads that the mode is set and not left to the mask.
    const folder = account(base, undefined, 0o664);
    const file = join(folder, STATE_FILE);
    const before = JSON.parse(readFileSync(file, "utf8")) as Record<string, unknown>;
    expect(carryFirstStart(folder, own)).toEqual({ written: true });
    const after = JSON.parse(readFileSync(file, "utf8")) as Record<string, unknown>;
    expect(after).toEqual({ ...before, [FIRST_START_MARK]: true });
    // No key of the person's but the mark: not their login, their id, their MCP servers or the folders they trusted.
    for (const key of ["userID", "mcpServers", "projects", "lastOnboardingVersion"]) expect(after).not.toHaveProperty(key);
    expect(after.oauthAccount).toEqual(ACCOUNT_LOGIN);
    expect(statSync(file).mode & 0o7777).toBe(0o664);
    expect(lstatSync(file).isFile()).toBe(true);
    expect(readdirSync(folder)).toEqual([STATE_FILE]);
    expect(readFileSync(own, "utf8")).toBe(ownBefore);
    // Laid out as Claude Code lays the file out, two spaces deep.
    expect(readFileSync(file, "utf8")).toBe(JSON.stringify({ ...before, [FIRST_START_MARK]: true }, null, 2));
  });

  it("sets the key where the account's state file holds it with another value than true, in the place the file held it (H1 (d))", () => {
    for (const value of [false, "true", 1, null]) {
      const base = scratch();
      const folder = account(base, { [FIRST_START_MARK]: value, oauthAccount: ACCOUNT_LOGIN });
      expect(carryFirstStart(folder, ownState(base))).toEqual({ written: true });
      expect(readFileSync(join(folder, STATE_FILE), "utf8")).toBe(JSON.stringify({ [FIRST_START_MARK]: true, oauthAccount: ACCOUNT_LOGIN }, null, 2));
    }
  });

  it("leaves a state file that holds the mark as it is, with its bytes and its modification time, and so a second furnishing writes nothing (S6)", () => {
    const base = scratch();
    const own = ownState(base);
    const folder = account(base, { oauthAccount: ACCOUNT_LOGIN, [FIRST_START_MARK]: true });
    const before = held(folder);
    expect(carryFirstStart(folder, own)).toEqual({ written: false, because: "marked" });
    expect(held(folder)).toEqual(before);
  });

  it("writes nothing for a person whose own state file holds no mark, or holds it with another value than true (S3)", () => {
    for (const mark of [NO_MARK, false, "true", 1, null]) {
      const base = scratch();
      const own = ownState(base, mark);
      const folder = account(base);
      const before = held(folder);
      expect(carryFirstStart(folder, own)).toEqual({ written: false, because: "own unmarked" });
      expect(held(folder)).toEqual(before);
    }
  });

  it("writes nothing while the person's own folder is not known, and where their state file is absent, unreadable or no JSON object (S4)", () => {
    const base = scratch();
    const folder = account(base);
    const before = held(folder);
    expect(carryFirstStart(folder, null)).toEqual({ written: false, because: "unknown" });
    expect(carryFirstStart(folder, join(base, "absent", STATE_FILE))).toEqual({ written: false, because: "own unmarked" });
    const unreadable = ownState(base);
    chmodSync(unreadable, 0o000);
    expect(carryFirstStart(folder, unreadable)).toEqual({ written: false, because: "own unmarked" });
    for (const text of ["not json", "[true]", "null", "true", `"${FIRST_START_MARK}"`, ""]) {
      const own = join(base, `own-${String(text.length)}.json`);
      writeFileSync(own, text);
      expect(carryFirstStart(folder, own)).toEqual({ written: false, because: "own unmarked" });
    }
    expect(held(folder)).toEqual(before);
  });

  it("makes no state file in a folder that holds none, and writes through no link, into no folder by the file's name, into no file it cannot read and into no file that is no JSON object (S5)", () => {
    const base = scratch();
    const own = ownState(base);
    const empty = join(base, "empty");
    mkdirSync(empty);
    expect(carryFirstStart(empty, own)).toEqual({ written: false, because: "no state file" });
    expect(readdirSync(empty)).toEqual([]);

    // A link to a file that would take the key: the file it leads to is not written.
    const linked = join(base, "linked");
    mkdirSync(linked);
    const target = join(base, "target.json");
    writeFileSync(target, JSON.stringify({ oauthAccount: ACCOUNT_LOGIN }));
    symlinkSync(target, join(linked, STATE_FILE));
    const targetBefore = held(base)["target.json"];
    expect(carryFirstStart(linked, own)).toEqual({ written: false, because: "not a file" });
    expect(held(base)["target.json"]).toBe(targetBefore);
    expect(readdirSync(linked)).toEqual([STATE_FILE]);

    const folderByName = join(base, "folder-by-name");
    mkdirSync(join(folderByName, STATE_FILE), { recursive: true });
    expect(carryFirstStart(folderByName, own)).toEqual({ written: false, because: "not a file" });
    expect(readdirSync(folderByName)).toEqual([STATE_FILE]);

    for (const text of ["not json", "[]", "null", '"text"', ""]) {
      const at = scratch();
      const folder = account(at, text);
      const before = held(folder);
      expect(carryFirstStart(folder, own)).toEqual({ written: false, because: "no object" });
      expect(held(folder)).toEqual(before);
    }

    const unreadable = account(scratch(), undefined, 0o000);
    const before = held(unreadable);
    expect(carryFirstStart(unreadable, own)).toEqual({ written: false, because: "unreadable" });
    expect(held(unreadable)).toEqual(before);
  });

  it("throws nothing and leaves the folder as it was where the folder cannot be written, and the next furnishing sets the mark once it can (S5)", () => {
    const base = scratch();
    const own = ownState(base);
    const folder = account(base);
    const before = held(folder);
    chmodSync(folder, 0o500);
    expect(carryFirstStart(folder, own)).toEqual({ written: false, because: "unwritable" });
    chmodSync(folder, 0o700);
    expect(held(folder)).toEqual(before);
    expect(carryFirstStart(folder, own)).toEqual({ written: true });
  });

  it("writes nothing where the state file changed after it was read, by its bytes or by its modification time alone, and leaves no file of its own (S8)", () => {
    const changes: [string, (file: string) => void][] = [
      ["a write of another size", (file) => writeFileSync(file, JSON.stringify({ oauthAccount: ACCOUNT_LOGIN, numStartups: 4000 }))],
      ["a write of the same size at a later time", (file) => utimesSync(file, new Date(), new Date())],
      [
        "a write of another size at the same time",
        (file) => {
          const { atime, mtime } = statSync(file);
          writeFileSync(file, `${readFileSync(file, "utf8")} `);
          utimesSync(file, atime, mtime);
        },
      ],
      ["a file removed", (file) => rmSync(file)],
    ];
    for (const [what, change] of changes) {
      const base = scratch();
      const folder = account(base);
      const file = join(folder, STATE_FILE);
      const plan = planFirstStart(folder, ownState(base));
      expect(plan, what).toMatchObject({ write: { file } });
      change(file);
      const changed = held(folder);
      expect(plan.write === undefined ? undefined : writeFirstStart(plan.write), what).toEqual({ written: false, because: "changed" });
      expect(held(folder), what).toEqual(changed);
      expect(readdirSync(folder), what).not.toContain(PARTIAL_NAME);
    }
  });

  it("leaves no file of its own where the rename fails, as onto a folder that stands where the state file stood, as it was read (S5, S9)", () => {
    const base = scratch();
    const file = join(base, STATE_FILE);
    mkdirSync(join(file, "inside"), { recursive: true });
    expect(writeFirstStart({ file, read: lstatSync(file), text: "{}" })).toEqual({ written: false, because: "unwritable" });
    expect(readdirSync(base)).toEqual([STATE_FILE]);
    expect(readdirSync(file)).toEqual(["inside"]);
  });

  it("writes over a file an earlier write left by its own name, mode or link, through no link it finds there, and leaves the folder its state file alone (S9)", () => {
    const base = scratch();
    const own = ownState(base);
    const folder = account(base);
    writeFileSync(join(folder, PARTIAL_NAME), "{ half a file");
    chmodSync(join(folder, PARTIAL_NAME), 0o600);
    expect(carryFirstStart(folder, own)).toEqual({ written: true });
    expect(readdirSync(folder)).toEqual([STATE_FILE]);
    expect(statSync(join(folder, STATE_FILE)).mode & 0o7777).toBe(0o644);

    const linked = account(scratch());
    const outside = join(base, "outside.json");
    writeFileSync(outside, "the person's own\n");
    symlinkSync(outside, join(linked, PARTIAL_NAME));
    expect(carryFirstStart(linked, own)).toEqual({ written: true });
    expect(readFileSync(outside, "utf8")).toBe("the person's own\n");
    expect(readdirSync(linked)).toEqual([STATE_FILE]);
    expect(JSON.parse(readFileSync(join(linked, STATE_FILE), "utf8"))).toMatchObject({ [FIRST_START_MARK]: true, oauthAccount: ACCOUNT_LOGIN });
  });
});
