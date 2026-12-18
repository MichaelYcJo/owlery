// layer: process
// A repository's hotfix prefix (`src/daemon/hotfix-prefix.ts`): the key
// `Hotfix prefix` of the records root's `config.json`, read by the daemon's
// reader and by the pull request check's (`pr-check/lib/config.py#hotfix_prefix`)
// to the same answer for each input of `./hotfix-prefix-cases.ts`, and which
// branch it makes a hotfix branch. The check's reader runs in `python3` with
// the check's library on its path, as `pr-check.test.ts` runs the reader of
// the list of accepted inspectors.
import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { HOTFIX_KEY, basePrefix, hotfixBranch, hotfixPrefix, prefixOf } from "../src/daemon/hotfix-prefix";
import { write } from "./chain-work-item";
import { git, temporaryRepository } from "./repositories";
import { PREFIX_INPUTS, PREFIX_OBJECTS, type PrefixUnread } from "./hotfix-prefix-cases";
import { ownPath } from "./own-repository";

const PR_CHECK = ownPath("pr-check", __filename);

/** The words the check's reader says for each case of a value that does not read, as `pr-check/lib/config.py#hotfix_prefix` writes them. */
const UNREAD_SAYS: Record<PrefixUnread, string> = {
  parse: "`config.json` does not parse as JSON (",
  object: "where the config is one object of keys, so `Hotfix prefix` cannot be read",
  twice: "`Hotfix prefix` appears 2 times — one value",
  empty: "`Hotfix prefix` holds an empty string, and its value is the start of a branch's name, or null for none",
  value: ", and its value is the start of a branch's name, or null for none",
};

describe("the hotfix prefix", () => {
  it("reads each input to the answer the pull request check's reader gives: `hotfix/` without the key, the string the key holds, none for `null`, and none for a value that does not read, each such value named with the file and the key (acceptance rows 5 and 13 of #64, H1)", () => {
    const read = PREFIX_INPUTS.map(({ text }) => hotfixPrefix(text));
    expect(read.map((answer) => ({ prefix: prefixOf(answer), unread: answer.is === "unread" ? answer.unread : null }))).toEqual(PREFIX_INPUTS.map(({ prefix, unread }) => ({ prefix, unread })));
    for (const answer of read) if (answer.is === "unread") expect(answer.says).toMatch(/`(agentory\/config\.json|Hotfix prefix)`.*`(agentory\/config\.json|Hotfix prefix)`/u);
    // A prefix the key does not write is the default's, and the answer says which it is, as the dialog "Records and check" says it.
    const unset = ["no config.json", "no key", "the key inside another key's object alone"];
    expect(read.map((answer) => answer.is)).toEqual(PREFIX_INPUTS.map((input) => (input.unread !== null ? "unread" : input.prefix === null ? "none" : unset.includes(input.is) ? "unset" : "set")));

    const script = ["import json, sys", "sys.path.insert(0, sys.argv[1])", "import config", "out = []", "for text in json.loads(sys.stdin.buffer.read().decode('utf-8')):", "    prefix, unread = config.hotfix_prefix(text)", "    out.append({'prefix': prefix, 'unread': unread})", "json.dump(out, sys.stdout)"].join("\n");
    const checks = spawnSync("python3", ["-B", "-I", "-c", script, join(PR_CHECK, "lib")], { input: JSON.stringify(PREFIX_INPUTS.map((input) => input.text)), encoding: "utf8", env: { PATH: process.env.PATH ?? "/usr/bin:/bin" } });
    expect(checks.status, checks.stderr).toBe(0);
    const answers = JSON.parse(checks.stdout) as { prefix: string | null; unread: string | null }[];
    PREFIX_INPUTS.forEach((input, index) => {
      const answer = answers[index];
      expect(answer?.prefix, input.is).toBe(input.prefix);
      if (input.unread === null) expect(answer?.unread, input.is).toBeNull();
      else {
        expect(answer?.unread, input.is).toContain(UNREAD_SAYS[input.unread]);
        expect(answer?.unread, input.is).toContain(`\`${HOTFIX_KEY}\``);
      }
    });
    // A constant Python's `json` takes and JSON does not is named in the sentence of a text that does not parse.
    expect(answers[PREFIX_INPUTS.findIndex((input) => input.is === "NaN beside the key")]?.unread).toContain("(NaN is no JSON value)");
  });

  it("makes a branch a hotfix branch where its name starts with the prefix, character for character, and no branch where none stands, the value does not read, or the work item has no branch (acceptance row 5 of #64, H1 and H3)", () => {
    const unset = hotfixPrefix(null);
    expect(hotfixBranch(unset, "hotfix/login")).toEqual({ prefix: "hotfix/" });
    expect(hotfixBranch(unset, "hotfix/")).toEqual({ prefix: "hotfix/" });
    expect(hotfixBranch(unset, "hotfix")).toBeNull();
    expect(hotfixBranch(unset, "Hotfix/login")).toBeNull();
    expect(hotfixBranch(unset, "feat/hotfix/login")).toBeNull();
    expect(hotfixBranch(unset, null)).toBeNull();
    const urgent = hotfixPrefix(`{ "${HOTFIX_KEY}": "urgent/" }`);
    expect(hotfixBranch(urgent, "urgent/x")).toEqual({ prefix: "urgent/" });
    expect(hotfixBranch(urgent, "hotfix/x")).toBeNull();
    expect(hotfixBranch(hotfixPrefix(`{ "${HOTFIX_KEY}": null }`), "hotfix/x")).toBeNull();
    expect(hotfixBranch(hotfixPrefix(`{ "${HOTFIX_KEY}": "" }`), "hotfix/x")).toBeNull();
    expect(hotfixBranch(hotfixPrefix(`{ "${HOTFIX_KEY}": 1 }`), "hotfix/x")).toBeNull();
    expect(hotfixBranch(hotfixPrefix("{"), "hotfix/x")).toBeNull();
  });
  describe("as the work item's base holds it", () => {
    const made: { remove: () => void }[] = [];
    afterEach(() => {
      for (const each of made.splice(0)) each.remove();
    });

    it("reads the prefix at the base branch and never at the branch's head, so a branch that names its own start in its own commits is no hotfix branch; and reads none for no base branch, for one git cannot resolve and for a read git fails, and the default for a base with no config.json (acceptance row 5)", async () => {
      const repo = temporaryRepository();
      made.push(repo);
      expect(await basePrefix(repo.repo, "main")).toEqual({ is: "unset", prefix: "hotfix/" });
      write(repo.repo, "agentory/config.json", `${JSON.stringify({ [HOTFIX_KEY]: "urgent/" })}\n`);
      git(repo.repo, "add", "agentory/config.json");
      git(repo.repo, "commit", "--quiet", "-m", "chore: name the hotfix prefix");
      git(repo.repo, "switch", "--quiet", "-c", "owlery/x");
      write(repo.repo, "agentory/config.json", `${JSON.stringify({ [HOTFIX_KEY]: "owlery/" })}\n`);
      git(repo.repo, "commit", "--quiet", "-am", "chore: name the branch's own start");
      const read = await basePrefix(repo.repo, "main");
      expect(read).toEqual({ is: "set", prefix: "urgent/" });
      expect(hotfixBranch(read, "owlery/x")).toBeNull();
      expect([await basePrefix(repo.repo, null), await basePrefix(repo.repo, "gone")]).toEqual([{ is: "none" }, { is: "none" }]);
      // Git fails at `main@{u}`, as `main` has no upstream, and a read git fails reads none too (#547).
      expect(await basePrefix(repo.repo, "main@{u}")).toEqual({ is: "none" });
    });

    it("reads each object a base can hold at `agentory/config.json` to the answer the check's own read of the base gives (`chain_check.py#hotfix_branch`): a folder and a link as a file that does not parse, and no object and a submodule's commit the repository lacks as no file (acceptance row 13 of #64, H1)", async () => {
      const script = [
        "import importlib.util, json, sys",
        "spec = importlib.util.spec_from_file_location('chain_check', sys.argv[1])",
        "cc = importlib.util.module_from_spec(spec)",
        "sys.modules['chain_check'] = cc",
        "spec.loader.exec_module(cc)",
        "said, notice = cc.hotfix_branch(sys.argv[2], 'agentory', 'main', 'hotfix/x')",
        "json.dump({'said': said, 'notice': None if notice is None else notice[2]}, sys.stdout)",
      ].join("\n");
      for (const object of PREFIX_OBJECTS) {
        const repo = temporaryRepository();
        made.push(repo);
        object.place(repo.repo);
        git(repo.repo, "commit", "--quiet", "--allow-empty", "-m", `chore: ${object.is}`);
        const read = await basePrefix(repo.repo, "main");
        expect({ prefix: prefixOf(read), unread: read.is === "unread" ? read.unread : null }, object.is).toEqual({ prefix: object.prefix, unread: object.unread });
        const ran = spawnSync("python3", ["-B", "-I", "-c", script, join(PR_CHECK, "skills", "code-review", "scripts", "chain_check.py"), repo.repo], { encoding: "utf8", env: { PATH: process.env.PATH ?? "/usr/bin:/bin" } });
        expect(ran.status, `${object.is}: ${ran.stderr}`).toBe(0);
        const check = JSON.parse(ran.stdout) as { said: string | null; notice: string | null };
        if (object.unread === null) expect([check.said?.startsWith(`The branch \`hotfix/x\` starts with the hotfix prefix \`${object.prefix ?? ""}\``), check.notice], object.is).toEqual([true, null]);
        else expect([check.said, check.notice?.includes(UNREAD_SAYS[object.unread])], object.is).toEqual([null, true]);
      }
    });
  });
});
