// layer: logic
// What a pane that carries the Owl Chain is given (`src/daemon/pane-chain.ts`):
// the head and the direct head appended to its session's system prompt, the
// files the daemon writes them to in its run folder, and whether a folder
// carries the chain. Each case reads the texts, or writes and reads files
// under a temporary folder, and starts no process; the cases that run a
// launcher the daemon wrote are `pane-chain.test.ts`'s.
import { mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { DIRECT_HEAD_FILE, HEAD_FILE, LAUNCHER_FILE, carriedIn, directHead, paneHead, writePaneChain } from "../src/daemon/pane-chain";

const dirs: string[] = [];
function scratch(): string {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), "owlery-pane-chain-")));
  dirs.push(dir);
  return dir;
}
afterEach(() => {
  for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true });
});

describe("paneHead", () => {
  it("says the four things a pane's session is told and names the document that holds the rules: the session carries the owl chain, a branch takes its inspection from it before its pull request or its end, the bundle's document and the pane's environment say how, and the session runs `choose-route` before its first edit and asks nothing else at the start but the one question of the models that *The models of the stages* adds to the call that asks the route; and the route `choose-route` gives is the work item's, so the session takes no routing step another text it holds names at the start, a plugin's among them (scenario 9)", () => {
    const head = paneHead();
    expect(head.split("\n")[0]).toBe("# Owlery: this session carries the Owl Chain");
    expect(head).toContain("so it carries the Owl Chain: the roles of Owlery's role bundle, which is loaded as the plugin `owlery` for this session alone.");
    expect(head).toContain("A branch is cleared by the Owl Chain's inspection before its pull request is opened or the work is called done.");
    expect(head).toContain("The bundle's document `skills/inspection/SKILL.md`, listed as the skill `owlery:inspection`, says how. The chain command is the program this pane's environment names in `OWLERY_CHAIN`.");
    expect(head.split("\n").slice(-3)).toEqual([
      "",
      'Before its first edit of the work a person hands it, this session runs `"$OWLERY_CHAIN" choose-route` and does what the section *The route, before the first edit* of that document says. It asks nothing else at the start but the one question of the models that the section *The models of the stages* of that document adds to the call that asks the route: not whether the run stops for a question, which the route decides, not the branch, which is the worktree\'s, and not the base, which `OWLERY_BASE` names. The route `choose-route` prints, or keeps from the person\'s answer, is the work item\'s route, and on every route but the direct one the chain command writes the work item\'s `routing.md` from it. Where other text this session holds, a plugin\'s among them, names a routing step of its own at the start, such as a question of the route or a `routing.md` the session writes, this session takes no such step.',
      "",
    ]);
    // The head states no step of the chain: the document it names does.
    for (const word of ["owed", "round", "gate", "--base"]) expect(head, word).not.toContain(word);
  });
});

describe("directHead", () => {
  it("says that the session makes a change with no IADD records, which trailer its commits end with, and that the check does not judge its pull request (scenario 7), and that the person chose the route in Owlery, so the session takes no routing step another text it holds names at the start, a plugin's among them", () => {
    expect(directHead()).toBe(
      [
        "# Owlery: this session makes a change with no records",
        "",
        "This session makes a change with no IADD records. End each commit's message with the trailer `IADD-Routing: no work item`. Its pull request is not judged by the check `inspection`.",
        "",
        "The person chose this work item's route in Owlery. Where other text this session holds, a plugin's among them, names a routing step of its own at the start, such as a question of the route, this session takes no such step.",
        "",
      ].join("\n"),
    );
  });
});

describe("writePaneChain", () => {
  it("writes the head, the direct head and the launcher into the run folder, readable by the user alone, and names them with the bundle", () => {
    const dir = join(scratch(), "run");
    const chain = writePaneChain(dir, { node: process.execPath, script: "/app/dist/chain.js", bundleDir: "/app/dist/bundle" });
    expect(chain).toEqual({ bundleDir: "/app/dist/bundle", headFile: join(dir, HEAD_FILE), launcher: join(dir, LAUNCHER_FILE), directHeadFile: join(dir, DIRECT_HEAD_FILE) });
    expect(readFileSync(chain.headFile, "utf8")).toBe(paneHead());
    expect(readFileSync(chain.directHeadFile, "utf8")).toBe(directHead());
    expect(statSync(dir).mode & 0o777).toBe(0o700);
    expect(statSync(chain.headFile).mode & 0o777).toBe(0o600);
    expect(statSync(chain.directHeadFile).mode & 0o777).toBe(0o600);
    expect(statSync(chain.launcher).mode & 0o777).toBe(0o700);
  });
});

describe("carriedIn", () => {
  const chain = { bundleDir: "/app/dist/bundle", headFile: "/run/pane-head.md", launcher: "/run/owl-chain", directHeadFile: "/run/pane-direct-head.md" };

  /** A start of a pane in a folder, under System default. */
  const start = (folder: string) => ({ continueLatest: false, folder, base: "main", accountDir: null });

  it("gives the chain for a folder whose installed check is Owlery's, read at each call, and nothing for any other folder or where the daemon holds no chain to give", () => {
    const folder = scratch();
    const carries = carriedIn(chain);
    expect(carries(start(folder))).toBeNull();
    mkdirSync(join(folder, ".github", "workflows"), { recursive: true });
    writeFileSync(join(folder, ".github", "workflows", "owlery-inspection.yml"), "name: inspection\n");
    // Nothing of the folder is kept between two launches.
    expect(carries(start(folder))).toEqual(chain);
    expect(carries(start(join(folder, "absent")))).toBeNull();
    expect(carriedIn(undefined)(start(folder))).toBeNull();
  });

  it("gives the chain in a folder on the owl chain whatever plugins the person's Claude Code enables there, under any account, and reads none of their settings", () => {
    const folder = scratch();
    mkdirSync(join(folder, ".github", "workflows"), { recursive: true });
    writeFileSync(join(folder, ".github", "workflows", "owlery-inspection.yml"), "name: inspection\n");
    // The folder's own settings enable the AgenticSeal plugin, as a project's may.
    mkdirSync(join(folder, ".claude"));
    for (const file of ["settings.json", "settings.local.json"]) writeFileSync(join(folder, ".claude", file), `${JSON.stringify({ enabledPlugins: { "agentic@agenticseal": true } })}\n`);
    const carries = carriedIn(chain);
    expect(carries(start(folder))).toEqual(chain);
    expect(carries({ ...start(folder), accountDir: "/accounts/handed" })).toEqual(chain);
  });

  it("gives a pane of a work item on the direct route the direct head alone in a folder on the owl chain, the chain to every other route, and nothing in a folder on none (scenario 7)", () => {
    const folder = scratch();
    const carries = carriedIn(chain);
    const direct = { ...start(folder), route: { route: "direct" as const, destination: null, answered: "2026-11-29" } };
    expect(carries(direct)).toBeNull();
    mkdirSync(join(folder, ".github", "workflows"), { recursive: true });
    writeFileSync(join(folder, ".github", "workflows", "owlery-inspection.yml"), "name: inspection\n");
    expect(carries(direct)).toEqual({ headFile: "/run/pane-direct-head.md" });
    expect(carries({ ...start(folder), route: { route: "review", destination: "stop", answered: "2026-11-29" } })).toEqual(chain);
    expect(carries({ ...start(folder), route: null })).toEqual(chain);
  });
});
