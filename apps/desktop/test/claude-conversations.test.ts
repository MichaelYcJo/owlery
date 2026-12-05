// layer: process
// Claude Code's part of the panes the daemon resumes
// (`src/daemon/adapters/claude-conversations.ts`): the live listing
// `claude agents --json` read for the conversations that run under a config
// folder, run through a stand-in for the CLI that notes each run and the
// folder `CLAUDE_CONFIG_DIR` named, only under a folder that holds the CLI's
// state file; and whether a config folder keeps a conversation. No case
// starts a real `claude`.
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, symlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { claudeAdapter, claudeEnv } from "../src/daemon/adapters/claude";
import { AGENTS_ARGS, claudeRunning, keepsIn, runningOf } from "../src/daemon/adapters/claude-conversations";
import { STATE_FILE } from "../src/daemon/adapters/claude-first-start";
import { cleanups, script, temporaryFolder } from "./claude-adapter-cases";

afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

/** A conversation's id, as Claude Code names one. */
const CONVERSATION = "a99099b6-accd-47d0-853b-547820b31e6d";
const OTHER = "0f3c2a51-5b7e-4d0e-9c1a-2b8d7e6f5a40";

/**
 * A stand-in for the CLI in a folder of its own: it notes each run as its
 * arguments and the folder `CLAUDE_CONFIG_DIR` named, or `unset`, prints what
 * `listing` holds and exits with the code `code` holds, 0 where it holds
 * none. `sleep` makes it wait that many seconds first.
 */
function listingStandIn(): { cli: string; listing: (text: string) => void; code: (n: number) => void; sleep: (seconds: number) => void; calls: () => string[] } {
  const here = temporaryFolder();
  const cli = script(here, "claude", `printf '%s|%s\\n' "$*" "\${CLAUDE_CONFIG_DIR-unset}" >> '${here}/calls'\n[ -f '${here}/sleep' ] && sleep "$(cat '${here}/sleep')"\n[ -f '${here}/listing' ] && cat '${here}/listing'\nexit "$(cat '${here}/code' 2>/dev/null || echo 0)"`);
  return {
    cli,
    listing: (text) => writeFileSync(join(here, "listing"), text),
    code: (n) => writeFileSync(join(here, "code"), String(n)),
    sleep: (seconds) => writeFileSync(join(here, "sleep"), String(seconds)),
    calls: () => (existsSync(join(here, "calls")) ? readFileSync(join(here, "calls"), "utf8").trim().split("\n") : []),
  };
}

/** Each path under the folder with its bytes and its modified time, so a case reads that nothing was added, removed or written. */
function held(folder: string): Record<string, string> {
  return Object.fromEntries(
    readdirSync(folder, { recursive: true, encoding: "utf8" }).map((name) => {
      const path = join(folder, name);
      const stat = statSync(path);
      return [name, `${String(stat.mtimeMs)} ${stat.isFile() ? readFileSync(path, "base64") : "folder"}`];
    }),
  );
}

describe("the live listing's answer", () => {
  it("reads each listed session's id and its process, and a process the listing names as no number as none", () => {
    expect(runningOf(JSON.stringify([{ sessionId: CONVERSATION, pid: 4242, cwd: "/w", status: "busy" }, { sessionId: OTHER, status: "idle" }]))).toEqual([
      { conversation: CONVERSATION, pid: 4242 },
      { conversation: OTHER, pid: null },
    ]);
    expect(runningOf("[]\n")).toEqual([]);
  });

  it("refuses an answer that holds no JSON, no array, or a session with no id, so a listing whose shape changed refuses every resume and never reads as none running (S8)", () => {
    expect(() => runningOf("Usage: claude agents")).toThrow("claude agents --json printed no JSON, so it cannot say which conversations run.");
    expect(() => runningOf('{"sessions":[]}')).toThrow("claude agents --json printed no list of sessions, so it cannot say which conversations run.");
    expect(() => runningOf(JSON.stringify([{ sessionId: CONVERSATION }, { pid: 7 }]))).toThrow("claude agents --json listed a session with no id, so it cannot say which conversations run.");
  });
});

describe("the conversations that run under a config folder", () => {
  const running = (cli: string, home: string, named = true, timeoutMs?: number) => claudeRunning({ locate: () => Promise.resolve({ cli, path: "/usr/bin:/bin" }), envOf: (path, folder) => claudeEnv({ HOME: home }, path, folder), named: () => named, home, ...(timeoutMs === undefined ? {} : { timeoutMs }) });

  it("runs the listing under a folder that holds the CLI's state file, with that folder in CLAUDE_CONFIG_DIR, and answers what it lists, leaving every file of the folder as it was, byte for byte and in its time (S13)", async () => {
    const stand = listingStandIn();
    const home = temporaryFolder();
    const config = join(home, "work");
    mkdirSync(join(config, "sessions"), { recursive: true });
    writeFileSync(join(config, STATE_FILE), "{}\n");
    writeFileSync(join(config, "settings.json"), "{}\n");
    stand.listing(JSON.stringify([{ sessionId: CONVERSATION, pid: 4242 }]));
    const before = held(config);
    expect(await running(stand.cli, home)(config)).toEqual([{ conversation: CONVERSATION, pid: 4242 }]);
    expect(stand.calls()).toEqual([`${AGENTS_ARGS.join(" ")}|${config}`]);
    expect(held(config)).toEqual(before);
  });

  it("answers no conversation and runs nothing under a folder that holds no state file, which has never run the CLI, so the listing writes nothing into it (S13; plan row 32)", async () => {
    const stand = listingStandIn();
    const home = temporaryFolder();
    const fresh = join(home, "fresh");
    mkdirSync(fresh);
    stand.listing(JSON.stringify([{ sessionId: CONVERSATION, pid: 4242 }]));
    expect(await running(stand.cli, home)(fresh)).toEqual([]);
    expect(stand.calls()).toEqual([]);
    expect(readdirSync(fresh)).toEqual([]);
  });

  it("runs the listing of the default login's folder that the login shell names none for with no CLAUDE_CONFIG_DIR, and reads its state file in the home, where Claude Code keeps it, and not in the folder", async () => {
    const stand = listingStandIn();
    const home = temporaryFolder();
    const own = join(home, ".claude");
    mkdirSync(own);
    stand.listing("[]");
    // The folder holds no state file of its own, and the home holds none either: nothing runs.
    expect(await running(stand.cli, home, false)(own)).toEqual([]);
    expect(stand.calls()).toEqual([]);
    writeFileSync(join(home, STATE_FILE), "{}\n");
    expect(await running(stand.cli, home, false)(own)).toEqual([]);
    expect(stand.calls()).toEqual([`${AGENTS_ARGS.join(" ")}|unset`]);
    expect(readdirSync(own)).toEqual([]);
  });

  it("rejects with a sentence where the listing exits otherwise than 0, prints no list, or runs past its time (S8)", async () => {
    const stand = listingStandIn();
    const home = temporaryFolder();
    writeFileSync(join(home, STATE_FILE), "{}\n");
    stand.listing("error: unknown command 'agents'\n");
    stand.code(1);
    await expect(running(stand.cli, home)(home)).rejects.toThrow("claude agents --json exited with 1.");
    stand.code(0);
    await expect(running(stand.cli, home)(home)).rejects.toThrow("claude agents --json printed no JSON, so it cannot say which conversations run.");
    stand.listing("[]");
    stand.sleep(2);
    await expect(running(stand.cli, home, true, 200)(home)).rejects.toThrow("claude agents --json did not finish.");
  });

  it("runs the listing through the CLI the adapter's login shell finds: under the default login's folder with no CLAUDE_CONFIG_DIR where the shell names none, and under any other folder with it", async () => {
    const stand = listingStandIn();
    const home = temporaryFolder();
    writeFileSync(join(home, STATE_FILE), "{}\n");
    mkdirSync(join(home, ".claude"));
    const handed = join(home, "handed");
    mkdirSync(handed);
    writeFileSync(join(handed, STATE_FILE), "{}\n");
    stand.listing("[]");
    const shell = script(home, "shell", `printf '\\n__owlery_cli=%s\\n__owlery_path=%s\\n__owlery_config=\\n' '${stand.cli}' '/usr/bin:/bin'`);
    const adapter = claudeAdapter({ SHELL: shell, HOME: home, USER: "person" });
    expect(await adapter.runningConversations?.(join(home, ".claude"))).toEqual([]);
    expect(await adapter.runningConversations?.(handed)).toEqual([]);
    expect(stand.calls()).toEqual([`${AGENTS_ARGS.join(" ")}|unset`, `${AGENTS_ARGS.join(" ")}|${handed}`]);
  });
});

describe("whether a config folder keeps a conversation", () => {
  it("keeps one whose transcript stands in a project folder of its projects, behind a link too, and none other, an id that is no conversation's among them", () => {
    const home = temporaryFolder();
    const person = join(home, "person-projects");
    mkdirSync(join(person, "-Users-person-repo"), { recursive: true });
    writeFileSync(join(person, "-Users-person-repo", `${CONVERSATION}.jsonl`), "");
    const own = join(home, "own");
    mkdirSync(own);
    symlinkSync(person, join(own, "projects"));
    expect(keepsIn(own, CONVERSATION)).toBe(true);
    expect(keepsIn(own, OTHER)).toBe(false);
    // A text that is no conversation's id is joined into no path, though it would lead to a transcript that stands.
    expect(keepsIn(own, `../-Users-person-repo/${CONVERSATION}`)).toBe(false);
    const bare = join(home, "bare");
    mkdirSync(bare);
    expect(keepsIn(bare, CONVERSATION)).toBe(false);
    expect(claudeAdapter({}).keepsConversation?.(own, CONVERSATION)).toBe(true);
  });
});
