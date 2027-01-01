// layer: process
// Claude Code's part of the accounts (`src/daemon/adapters/claude-accounts.ts`)
// through a stand-in CLI: a sign-in by a pane's command, the login and the
// email the CLI names it by, and a sign-out. The parts it decides with no CLI
// stand in `claude-accounts-calls.test.ts`.
import { readdirSync, rmSync, writeFileSync } from "node:fs";
import { execFile } from "node:child_process";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { claudeEnv } from "../src/daemon/adapters/claude";
import { claudeLogins } from "../src/daemon/adapters/claude-accounts";
import { homeFolder } from "../src/daemon/credential-places";
import { authStandIn, cleanups, folder, linksIn, loginsOf, ownFolder } from "./accounts-cases";
import { namesApart } from "./with-environment";

afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

describe("Claude Code's part of the accounts", () => {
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
    const { env, ...rest } = signIn;
    expect(rest).toEqual({ command: cli, args: ["auth", "login"], cwd: homeFolder(process.env) });
    expect(namesApart(env, claudeEnv(process.env, process.env.PATH ?? "/usr/bin:/bin", account))).toEqual([]);
    expect(signIn.env.CLAUDE_CONFIG_DIR).toBe(account);
    // The pane's process, run here as a pane would run it.
    await new Promise<void>((resolve, reject) => {
      execFile(signIn.command, signIn.args, { env: signIn.env }, (error) => (error ? reject(error) : resolve()));
    });
    expect(await logins.status(account)).toEqual({ signedIn: true, loginEndsAt: Date.parse("2099-12-31T09:30:00.000Z"), name: "stand-in@example.com" });
    // A login the CLI names no email for, as a case makes the stand-in print.
    writeFileSync(join(here, "no-email"), "");
    expect(await logins.status(account)).toEqual({ signedIn: true, loginEndsAt: Date.parse("2099-12-31T09:30:00.000Z"), name: null });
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
