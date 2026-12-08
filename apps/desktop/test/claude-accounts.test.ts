// layer: process
// Claude Code's part of the accounts (`src/daemon/adapters/claude-accounts.ts`):
// the names it links into an account's folder, the first-start mark its
// furnishing carries into the folder's state file, where a folder keeps its
// conversations, the CLI's word on a login, and a sign-in and a sign-out
// through a stand-in CLI.
import { mkdirSync, readdirSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { execFile } from "node:child_process";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { claudeAdapter, claudeEnv } from "../src/daemon/adapters/claude";
import { authArgs, claudeLogins, LINKED_NAMES, linkOwn, loginStatusOf } from "../src/daemon/adapters/claude-accounts";
import { FIRST_START_MARK, STATE_FILE } from "../src/daemon/adapters/claude-first-start";
import { authStandIn, cleanups, contents, folder, handedFolder, linksIn, loginsOf, ownFolder } from "./accounts-cases";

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

  it("signs a folder in by a pane's command, reads its login and the email the CLI names it by, and signs it out through the CLI with the folder as CLAUDE_CONFIG_DIR, links only once the person's folder is known, and rejects with the CLI's words where it failed (scope item 12)", async () => {
    const { cli, here, calls } = authStandIn();
    const account = folder("owlery-made-");
    const own = ownFolder();
    let known: string | null = null;
    const logins = loginsOf(cli, () => known);
    logins.furnish(account);
    expect(readdirSync(account)).toEqual([]);
    known = own;
    logins.furnish(account);
    expect(Object.keys(linksIn(account)).sort()).toEqual(["CLAUDE.md", "history.jsonl", "projects", "settings.json", "skills"]);
    expect(await logins.status(account)).toEqual({ signedIn: false, loginEndsAt: null, name: null });
    const signIn = await logins.signIn(account);
    expect(signIn).toEqual({ command: cli, args: ["auth", "login"], env: claudeEnv(process.env, process.env.PATH ?? "/usr/bin:/bin", account) });
    expect(signIn.env.CLAUDE_CONFIG_DIR).toBe(account);
    // The pane's process, run here as a pane would run it.
    await new Promise<void>((resolve, reject) => {
      execFile(signIn.command, signIn.args, { env: signIn.env }, (error) => (error ? reject(error) : resolve()));
    });
    expect(await logins.status(account)).toEqual({ signedIn: true, loginEndsAt: Date.parse("2026-12-20T09:30:00.000Z"), name: "stand-in@example.com" });
    // A login the CLI names no email for, as a case makes the stand-in print.
    writeFileSync(join(here, "no-email"), "");
    expect(await logins.status(account)).toEqual({ signedIn: true, loginEndsAt: Date.parse("2026-12-20T09:30:00.000Z"), name: null });
    rmSync(join(here, "no-email"));
    writeFileSync(join(here, "refuse-logout"), "");
    await expect(logins.signOut(account)).rejects.toThrow("claude auth logout exited with 2: Logout failed.");
    rmSync(join(here, "refuse-logout"));
    await logins.signOut(account);
    expect(await logins.status(account)).toEqual({ signedIn: false, loginEndsAt: null, name: null });
    // A CLI given no folder exits otherwise than 0 or 1, which says nothing of a login.
    const unnamed = claudeLogins({ locate: () => Promise.resolve({ cli, path: process.env.PATH ?? "/usr/bin:/bin" }), envOf: (path) => ({ PATH: path }), ownFolder: () => own });
    await expect(unnamed.status(account)).rejects.toThrow("claude auth status exited with 64.");
    expect(calls()).toEqual([`auth status|${account}`, `auth login|${account}`, `auth status|${account}`, `auth status|${account}`, `auth logout|${account}`, `auth logout|${account}`, `auth status|${account}`, "auth status|"]);
    const lost = claudeLogins({ locate: () => Promise.reject(new Error("claude was not found by the login shell (/bin/zsh)")), envOf: (path, at) => claudeEnv(process.env, path, at), ownFolder: () => own });
    await expect(lost.signIn(account)).rejects.toThrow("claude was not found by the login shell (/bin/zsh)");
    await expect(lost.status(account)).rejects.toThrow("claude was not found by the login shell (/bin/zsh)");
    await expect(lost.signOut(account)).rejects.toThrow("claude was not found by the login shell (/bin/zsh)");
  });
});
