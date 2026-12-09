// layer: process
// The role bundle's hook, the one file of its folder `hooks/`: the case runs
// the hook's command in a shell. The rest of the bundle's text, which the
// cases read in the tree, stands in `role-bundle-texts.test.ts`, but for what
// it tells the parties that review the work and answer a review, which stands
// in `role-bundle-review.test.ts`.
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";
import { SUBCOMMANDS } from "../src/daemon/chain-command";
import { ownPath } from "./own-repository";
import { standIn } from "./stand-ins";

const BUNDLE = ownPath("apps/desktop/role-bundle", __filename);

/** Every file under a folder, by its path from the folder, sorted. */
function filesOf(folder: string): string[] {
  const found: string[] = [];
  const walk = (at: string): void => {
    for (const name of readdirSync(at)) {
      const path = join(at, name);
      if (statSync(path).isDirectory()) walk(path);
      else found.push(relative(folder, path));
    }
  };
  walk(folder);
  return found.sort();
}

describe("the role bundle", () => {
  const read = (path: string): string => readFileSync(join(BUNDLE, path), "utf8");

  it("holds one hook and no other: a `PreToolUse` hook on `AskUserQuestion` whose command runs the chain command's `ask` where the environment names the command and does nothing where it names none, with no hook that prints the rules or draws a stamp, and no hooks key in the manifest", () => {
    const files = filesOf(BUNDLE);
    expect(files.filter((file) => file.split("/").includes("hooks") || file.endsWith("hooks.json"))).toEqual(["hooks/hooks.json"]);
    const command = '[ -z "$OWLERY_CHAIN" ] || "$OWLERY_CHAIN" ask';
    expect(JSON.parse(read("hooks/hooks.json"))).toEqual({ hooks: { PreToolUse: [{ matcher: "AskUserQuestion", hooks: [{ type: "command", command }] }] } });
    expect(SUBCOMMANDS).toContain("ask");
    expect(Object.keys(JSON.parse(read(".claude-plugin/plugin.json")) as object)).not.toContain("hooks");
    // The command as a shell runs it: with no chain command named it ends with 0 and starts nothing, and with one named it hands that command `ask` and ends as it ended.
    const folder = realpathSync(mkdtempSync(join(tmpdir(), "owlery-hook-")));
    try {
      const chain = join(folder, "chain command");
      standIn(chain, `printf '%s\\n' "$@" > '${folder}/args'\ncat > '${folder}/input'\necho refused >&2\nexit 2`);
      const run = (env: Record<string, string>) => spawnSync("/bin/sh", ["-c", command], { env: { PATH: "/usr/bin:/bin", ...env }, input: '{"tool_name":"AskUserQuestion"}', encoding: "utf8" });
      expect([run({}).status, existsSync(join(folder, "args"))]).toEqual([0, false]);
      expect([run({ OWLERY_CHAIN: "" }).status, existsSync(join(folder, "args"))]).toEqual([0, false]);
      const held = run({ OWLERY_CHAIN: chain });
      expect([held.status, held.stderr]).toEqual([2, "refused\n"]);
      expect(readFileSync(join(folder, "args"), "utf8")).toBe("ask\n");
      expect(readFileSync(join(folder, "input"), "utf8")).toBe('{"tool_name":"AskUserQuestion"}');
    } finally {
      rmSync(folder, { recursive: true, force: true });
    }
  });
});
