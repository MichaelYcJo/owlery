// layer: logic
// Claude Code's part of the accounts (`src/daemon/adapters/claude-accounts.ts`),
// called with no CLI: the names it links into an account's folder, the
// first-start mark its furnishing carries into the folder's state file, where
// a folder keeps its conversations, and the CLI's word on a login read from
// what `auth status` printed. A sign-in and a sign-out through a stand-in CLI
// stand in `claude-accounts.test.ts`.
import { mkdirSync, readdirSync, readFileSync, realpathSync, symlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { claudeAdapter } from "../src/daemon/adapters/claude";
import { authArgs, claudeLogins, LINKED_NAMES, linkOwn, loginStatusOf } from "../src/daemon/adapters/claude-accounts";
import { FIRST_START_MARK, STATE_FILE } from "../src/daemon/adapters/claude-first-start";
import { cleanups, contents, folder, handedFolder, linksIn, loginsOf, ownFolder } from "./accounts-cases";

afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

describe("Claude Code's part of the accounts", () => {
  it("links into an account's folder each listed name the person's folder holds and no other, leaves a name the account's folder holds already, follows no link into the person's folder and changes nothing of it (scenario 5's links)", () => {
    const own = ownFolder();
    const account = folder("owlery-made-");
    writeFileSync(join(account, "CLAUDE.md"), "The account's own.\n");
    symlinkSync(join(account, "nowhere"), join(account, "rules"));
    const before = contents(own);
    expect(linkOwn(account, own)).toEqual(["settings.json", "skills", "projects", "history.jsonl"]);
    expect(linksIn(account)).toEqual({ "settings.json": join(own, "settings.json"), skills: join(own, "skills"), projects: join(own, "projects"), "history.jsonl": join(own, "history.jsonl"), rules: join(account, "nowhere") });
    expect(readFileSync(join(account, "CLAUDE.md"), "utf8")).toBe("The account's own.\n");
    expect(readdirSync(account).sort()).toEqual(["CLAUDE.md", "history.jsonl", "projects", "rules", "settings.json", "skills"]);
    expect(contents(own)).toEqual(before);
    // A second call finds nothing missing.
    expect(linkOwn(account, own)).toEqual([]);
    expect(LINKED_NAMES).not.toContain(".claude.json");
    expect(LINKED_NAMES).not.toContain(".credentials.json");
  });

  it("carries the person's first-start mark into an account's state file at the furnishing, only once the person's folder is known, from the state file the adapter names, and writes no mark where it names none (#641, S1)", () => {
    const own = ownFolder();
    const ownState = join(folder("owlery-home-"), STATE_FILE);
    writeFileSync(ownState, JSON.stringify({ [FIRST_START_MARK]: true, userID: "person" }));
    const account = folder("owlery-made-");
    const login = { oauthAccount: { emailAddress: "account@example.com" } };
    writeFileSync(join(account, STATE_FILE), JSON.stringify(login));
    const ownBefore = contents(own);
    let known: string | null = null;
    const logins = claudeLogins({ locate: () => Promise.reject(new Error("no CLI runs in this case")), envOf: () => ({}), ownFolder: () => known, ownStateFile: () => ownState });
    logins.furnish(account);
    expect(JSON.parse(readFileSync(join(account, STATE_FILE), "utf8"))).toEqual(login);
    // An adapter that names no state file of the person's carries no mark, though it links.
    known = own;
    loginsOf("/no/cli", () => own).furnish(account);
    expect(JSON.parse(readFileSync(join(account, STATE_FILE), "utf8"))).toEqual(login);
    logins.furnish(account);
    expect(JSON.parse(readFileSync(join(account, STATE_FILE), "utf8"))).toEqual({ ...login, [FIRST_START_MARK]: true });
    expect(Object.keys(linksIn(account)).sort()).toEqual(["CLAUDE.md", "history.jsonl", "projects", "settings.json", "skills"]);
    expect(contents(own)).toEqual(ownBefore);
  });

  it("answers where a config folder keeps its conversations by the real path of its projects, through the adapter, so a folder whose projects links into the person's answers as the person's does, and null for a folder that holds none (scenario 9)", () => {
    const own = folder();
    mkdirSync(join(own, "projects"));
    const linked = handedFolder("Linked");
    symlinkSync(join(own, "projects"), join(linked, "projects"));
    const { conversationsOf } = claudeAdapter({});
    expect([conversationsOf?.(own), conversationsOf?.(linked), conversationsOf?.(handedFolder())]).toEqual([realpathSync(join(own, "projects")), realpathSync(join(own, "projects")), null]);
  });

  it("reads the CLI's word on a login from how `auth status` exited, the end it printed and the email it printed for a login that stands, kept without the white space at its ends, and nothing from any other exit (scope item 4 and scenario E, the adapter's part)", () => {
    expect(authArgs("login")).toEqual(["auth", "login"]);
    expect(authArgs("status")).toEqual(["auth", "status"]);
    expect(authArgs("logout")).toEqual(["auth", "logout"]);
    expect(loginStatusOf(0, '{"loggedIn":true,"email":"person@example.com","loginExpiresAt":"2026-12-20T09:30:00.000Z"}')).toEqual({ signedIn: true, loginEndsAt: Date.parse("2026-12-20T09:30:00.000Z"), name: "person@example.com" });
    expect(loginStatusOf(0, '{"loggedIn":true,"email":"  person@example.com\\n","loginExpiresAt":null}')).toEqual({ signedIn: true, loginEndsAt: null, name: "person@example.com" });
    expect(loginStatusOf(0, '{"loggedIn":true,"authMethod":"api_key"}')).toEqual({ signedIn: true, loginEndsAt: null, name: null });
    expect(loginStatusOf(0, '{"loginExpiresAt":"soon"}')).toEqual({ signedIn: true, loginEndsAt: null, name: null });
    // An email that is empty once trimmed, or no string, names no login, and the daemon names the account itself.
    for (const email of ['""', '" "', "null", "7", '["person@example.com"]', '{"address":"person@example.com"}']) expect(loginStatusOf(0, `{"loggedIn":true,"email":${email}}`)?.name).toBeNull();
    expect(loginStatusOf(0, "not json")).toEqual({ signedIn: true, loginEndsAt: null, name: null });
    // No login stands where the command exited 1, so an email it printed names none.
    expect(loginStatusOf(1, '{"loggedIn":false,"email":"person@example.com"}')).toEqual({ signedIn: false, loginEndsAt: null, name: null });
    expect(loginStatusOf(1, "not json")).toEqual({ signedIn: false, loginEndsAt: null, name: null });
    expect(loginStatusOf(2, '{"loggedIn":true,"email":"person@example.com"}')).toBeUndefined();
  });
});
