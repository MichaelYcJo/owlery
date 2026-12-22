// layer: process
// Claude Code's part of the panes the daemon resumes
// (`src/daemon/adapters/claude-conversations.ts`): the live listing
// `claude agents --json` read for the conversations that run under a config
// folder, run through a stand-in for the CLI that notes each run and the
// folder `CLAUDE_CONFIG_DIR` named, only under a folder that holds the CLI's
// state file; whether a config folder keeps a conversation; and the list of
// the conversations a config folder keeps, read from a bounded part of each
// transcript, on stand-in transcripts and on transcripts Claude Code 2.1.335
// wrote (`test/fixtures/claude-transcripts/`). No case starts a real `claude`.
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, symlinkSync, utimesSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { claudeAdapter, claudeEnv } from "../src/daemon/adapters/claude";
import { AGENTS_ARGS, claudeRunning, keepsIn, keptIn, runningOf } from "../src/daemon/adapters/claude-conversations";
import { STATE_FILE } from "../src/daemon/adapters/claude-first-start";
import { cleanups, script, temporaryFolder } from "./claude-adapter-cases";

afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

/** A conversation's id, as Claude Code names one. */
const CONVERSATION = "a99099b6-accd-47d0-853b-547820b31e6d";
const OTHER = "0f3c2a51-5b7e-4d0e-9c1a-2b8d7e6f5a40";
/** The conversations of `test/fixtures/claude-transcripts/`: one Claude Code 2.1.335 started in the probe's folder `A` with `claude -p "say hi"`, and one written by hand in `A` that it resumed in the folder `B` with `claude -p --resume <id> "say ok"`, each with no login and its endpoint on a loopback port that refuses, so no request left the machine (2026-12-05). The lines of the types `attachment`, `api-request-shape`, `api-request-blob` and `api-request`, which hold the CLI's own text of its requests, were left out of each file; every other line stands as the CLI wrote it. */
const STARTED = "31b85a24-c099-4edf-a2a9-e0e66adeee69";
const RESUMED = "7c1e4a2b-3d5f-4e60-9a8b-1c2d3e4f5a6b";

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

  it("keeps one with nothing written to it after a time where each transcript of its name was last written at that time or before it, and never one that stands nowhere (S16 of #1794)", () => {
    const own = temporaryFolder();
    const at = 1_797_900_000_000;
    for (const [project, time] of [["first", at - 5000], ["second", at]] as const) {
      mkdirSync(join(own, "projects", project), { recursive: true });
      writeFileSync(join(own, "projects", project, `${CONVERSATION}.jsonl`), "");
      utimesSync(join(own, "projects", project, `${CONVERSATION}.jsonl`), time / 1000, time / 1000);
    }
    // The Finder leaves a file of its own beside the project folders.
    writeFileSync(join(own, "projects", ".DS_Store"), "");
    const { keepsConversation } = claudeAdapter({});
    expect([at - 1, at].map((by) => keepsConversation?.(own, CONVERSATION, by))).toEqual([false, true]);
    expect(keepsConversation?.(own, OTHER, at)).toBe(false);
  });
});

/** A transcript's line as Claude Code 2.1.335 writes one of a turn: its type, the conversation's id, and the fields given. */
function turn(type: string, conversation: string, fields: Record<string, unknown>): string {
  return JSON.stringify({ parentUuid: null, isSidechain: false, userType: "external", sessionId: conversation, version: "2.1.335", type, ...fields });
}

/** Writes a stand-in transcript of the conversation into the project folder `project` of the config folder's `projects`, its lines each closed by a new line, last written at `at` where given, and gives its path. */
function transcript(config: string, project: string, conversation: string, lines: readonly string[], at?: number): string {
  mkdirSync(join(config, "projects", project), { recursive: true });
  const path = join(config, "projects", project, `${conversation}.jsonl`);
  writeFileSync(path, lines.map((line) => `${line}\n`).join(""));
  if (at !== undefined) utimesSync(path, at / 1000, at / 1000);
  return path;
}

describe("the conversations a config folder keeps (H6, the first member; S11, S13)", () => {
  const THIRD = "5d1e7c3b-9a24-4f60-8b1d-2c3e4f5a6b7c";
  const AT = Date.UTC(2026, 11, 5, 9, 30);

  it("lists each conversation by its id and its file's time, with the folder and the branch its newest line naming a folder names, and its newest title or else its first prompt that is no command and no note of the CLI's, and leaves out a subagent's transcript and a file named for no conversation", async () => {
    const config = temporaryFolder();
    transcript(config, "-w-a", CONVERSATION, [
      turn("user", CONVERSATION, { cwd: "/w/a", gitBranch: "first", message: { role: "user", content: "Make the build pass" } }),
      turn("assistant", CONVERSATION, { cwd: "/w/a", gitBranch: "first", message: { role: "assistant", content: [{ type: "text", text: "Done." }] } }),
      JSON.stringify({ type: "ai-title", sessionId: CONVERSATION, aiTitle: "An older title" }),
      JSON.stringify({ type: "ai-title", sessionId: CONVERSATION, aiTitle: "Fix the build" }),
      turn("user", CONVERSATION, { cwd: "/w/b", gitBranch: "second", message: { role: "user", content: "And the tests" } }),
      JSON.stringify({ type: "last-prompt", sessionId: CONVERSATION, lastPrompt: "And the tests" }),
    ], AT);
    transcript(config, "-w-c", OTHER, [
      turn("user", OTHER, { cwd: "/w/c", gitBranch: "HEAD", isMeta: true, message: { role: "user", content: "Caveat: the messages below were generated by the user while running local commands." } }),
      turn("user", OTHER, { cwd: "/w/c", gitBranch: "HEAD", message: { role: "user", content: "<command-name>/model</command-name>" } }),
      turn("user", OTHER, { cwd: "/w/c", gitBranch: "HEAD", message: { role: "user", content: [{ type: "text", text: "  Name the files\nof this folder  " }] } }),
    ], AT - 60_000);
    // A subagent's transcript stands in a folder named for its parent, and its lines carry the parent's id.
    mkdirSync(join(config, "projects", "-w-a", CONVERSATION, "subagents"), { recursive: true });
    writeFileSync(join(config, "projects", "-w-a", CONVERSATION, "subagents", "agent-a1b2.jsonl"), `${turn("user", CONVERSATION, { cwd: "/w/a", agentId: "a1b2", isSidechain: true, message: { role: "user", content: "Look" } })}\n`);
    writeFileSync(join(config, "projects", "-w-a", "notes.jsonl"), `${turn("user", THIRD, { cwd: "/w/a", message: { role: "user", content: "x" } })}\n`);
    const listed = await keptIn(config);
    expect(listed.toSorted((a, b) => a.conversation.localeCompare(b.conversation))).toEqual([
      { conversation: OTHER, lastAt: AT - 60_000, read: true, folder: "/w/c", branch: null, title: "Name the files of this folder" },
      { conversation: CONVERSATION, lastAt: AT, read: true, folder: "/w/b", branch: "second", title: "Fix the build" },
    ]);
    expect(await claudeAdapter({}).listConversations?.(config)).toEqual(listed);
  });

  it("lists a transcript it cannot place as one it could not read, cuts a long title, and lists a config folder with no projects as keeping none", async () => {
    const config = temporaryFolder();
    transcript(config, "-w-a", CONVERSATION, ["{not json", JSON.stringify({ type: "last-prompt", sessionId: CONVERSATION, lastPrompt: "x" })], AT);
    // A first prompt longer than a title is cut to 200 characters, the last of them an ellipsis.
    transcript(config, "-w-a", OTHER, [turn("user", OTHER, { cwd: "/w/a", message: { role: "user", content: `Go ${"on ".repeat(120)}` } })], AT);
    expect((await keptIn(config)).toSorted((a, b) => a.conversation.localeCompare(b.conversation))).toEqual([
      { conversation: OTHER, lastAt: AT, read: true, folder: "/w/a", branch: null, title: `${`Go ${"on ".repeat(120)}`.slice(0, 199)}…` },
      { conversation: CONVERSATION, lastAt: AT, read: false },
    ]);
    expect(await keptIn(temporaryFolder())).toEqual([]);
  });

  it("reads no transcript whole: it places a conversation by the newest folder line inside the bound at the file's end, and else by the newest inside the bound at its start, never by one between them, and leaves every file as it was, byte for byte and in its time (S13; plan rows 13 and 29)", async () => {
    const config = temporaryFolder();
    const bounds = { head: 2048, tail: 2048 };
    const filler = (conversation: string): string => JSON.stringify({ type: "api-request-blob", sessionId: conversation, message: "x".repeat(3000) });
    // The newest folder line stands between the two bounds, and the end holds a line longer than its bound: the start's line places it.
    transcript(config, "-w", CONVERSATION, [
      turn("user", CONVERSATION, { cwd: "/w/start", gitBranch: "at-start", message: { role: "user", content: "Begin" } }),
      filler(CONVERSATION),
      turn("user", CONVERSATION, { cwd: "/w/middle", gitBranch: "in-the-middle", message: { role: "user", content: "Later" } }),
      filler(CONVERSATION),
    ], AT);
    // The end holds a whole folder line inside its bound, after which a subagent's line and a line with an empty folder name none: it places it, and takes the end's title over the start's.
    transcript(config, "-w", OTHER, [
      turn("user", OTHER, { cwd: "/w/start", gitBranch: "at-start", message: { role: "user", content: "Begin" } }),
      JSON.stringify({ type: "ai-title", sessionId: OTHER, aiTitle: "The start's title" }),
      filler(OTHER),
      filler(OTHER),
      turn("user", OTHER, { cwd: "/w/end", gitBranch: "at-end", message: { role: "user", content: "Last" } }),
      JSON.stringify({ type: "ai-title", sessionId: OTHER, aiTitle: "The end's title" }),
      turn("user", OTHER, { cwd: "/w/subagent", isSidechain: true, message: { role: "user", content: "Look" } }),
      turn("system", OTHER, { cwd: "" }),
    ], AT);
    const before = held(config);
    expect((await keptIn(config, bounds)).toSorted((a, b) => a.conversation.localeCompare(b.conversation))).toEqual([
      { conversation: OTHER, lastAt: AT, read: true, folder: "/w/end", branch: "at-end", title: "The end's title" },
      { conversation: CONVERSATION, lastAt: AT, read: true, folder: "/w/start", branch: "at-start", title: "Begin" },
    ]);
    expect(held(config)).toEqual(before);
  });

  it("reads the transcripts Claude Code 2.1.335 wrote with no login and its endpoint on the loopback, one it started and one it resumed in another folder, and leaves each as it was, byte for byte and in its time (Done when 6 on the real path)", async () => {
    const config = temporaryFolder();
    const fixtures = join(__dirname, "fixtures", "claude-transcripts");
    // The two folders the probe ran Claude Code in, each a repository on a branch of its own, as the transcripts name them.
    const probe = "/private/tmp/claude-501/s/176091547912/scratchpad/1796454508-no-cli-session-comes-in-and-none-resumes-after-a-reboot/phase-2/probe";
    mkdirSync(join(config, "projects", "-probe-A"), { recursive: true });
    for (const name of readdirSync(fixtures)) copyFileSync(join(fixtures, name), join(config, "projects", "-probe-A", name));
    const before = held(config);
    const listed = await keptIn(config);
    const at = (id: string): number => statSync(join(config, "projects", "-probe-A", `${id}.jsonl`)).mtimeMs;
    expect(listed.toSorted((a, b) => a.conversation.localeCompare(b.conversation))).toEqual([
      { conversation: STARTED, lastAt: at(STARTED), read: true, folder: `${probe}/A`, branch: "topic-a", title: "say hi" },
      { conversation: RESUMED, lastAt: at(RESUMED), read: true, folder: `${probe}/B`, branch: "topic-b", title: "Name the files of this folder" },
    ]);
    expect(held(config)).toEqual(before);
  });
});
