// layer: logic
// The folder `pr-check/` at the top of the repository, read in the tree:
// every script `chain_check.py` loads, at the path the check reaches it by,
// and AgenticSeal's licence kept beside the scripts it took, with the notice
// that names where they started. The check's runs over a work item's
// records stand in `pr-check-records.test.ts`.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { ROOT_MARKERS } from "../src/shared/protocol-repository";
import { ownPath } from "./own-repository";
import { MARKER } from "./pr-check-cases";

const PR_CHECK = ownPath("pr-check", __filename);

describe("the pr-check folder", () => {
  const read = (path: string): string => readFileSync(join(PR_CHECK, path), "utf8");

  it("holds every script chain_check.py loads, each at the path the check reaches it by, and not the body's composer or the two readers only it loaded", () => {
    const scripts = [
      ...["sibling", "lines", "blocks", "fields", "gitcmd", "optin", "console", "config", "gate", "routing", "tables", "items", "small_change", "shared_state", "base_gained"].map((name) => `lib/${name}.py`),
      "skills/code-review/scripts/chain_check.py",
      "skills/settle/scripts/rule_changes.py",
      "skills/settle/scripts/passages.py",
      ".github/scripts/rules.py",
    ];
    expect(scripts.filter((script) => !existsSync(join(PR_CHECK, script)))).toEqual([]);
    const gone = ["skills/code-review/scripts/pr_body.py", ".github/scripts/close_issues_on_release.py", "lib/gaps.py"];
    expect(gone.filter((script) => existsSync(join(PR_CHECK, script)))).toEqual([]);
    // The check tells a records root by the lines the daemon does (S8), and the marker the cases of `pr-check-records.test.ts` write is one of them.
    expect(read("lib/optin.py")).toContain(`\nMARKERS = (${ROOT_MARKERS.map((line) => JSON.stringify(line)).join(", ")})\n`);
    expect(ROOT_MARKERS).toContain(MARKER);
  });

  it("keeps AgenticSeal's licence text beside the scripts, and its notice names where they started, the release and the licence", () => {
    const licence = read("LICENSE");
    expect(licence.startsWith("MIT License\n")).toBe(true);
    expect(licence).toContain("\nCopyright (c) 2026 AgenticSeal contributors\n");
    expect(licence).toContain("The above copyright notice and this permission notice shall be included in all\ncopies or substantial portions of the Software.");
    const notice = read("README.md");
    for (const named of ["AgenticSeal", "https://github.com/MichaelYcJo/AgenticSeal", "0.38.4", "MIT License", "`LICENSE`"]) expect(notice, named).toContain(named);
  });
});
