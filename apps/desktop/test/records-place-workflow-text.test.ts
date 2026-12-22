// layer: logic
// The text of Owlery's workflow of the pull request check, which a setup of
// the place for work records writes (`src/daemon/records-place.ts`): what the
// workflow fetches and runs, the root the taken check reads, the version its
// clone step pins and how an older version is told, read from the text and
// from this repository's own `pr-check/`. One case holds this repository's
// own workflow to the one a setup writes. `records-place-workflow.test.ts`
// holds the plans and the moves of the check, in a temporary repository.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { FIRST_AICD_ROOT_VERSION, checkTakesRoot, olderVersion, pinnedVersion, workflowText } from "../src/daemon/records-place";
import { MARKER, ROOT, ROOT_MARKERS } from "../src/shared/protocol-repository";
import { ownFile, ownPath } from "./own-repository";
import { VERSION, WORKFLOW, earlierWorkflow } from "./records-place-cases";

const PR_CHECK = ownPath("pr-check", __filename);
/**
 * The first line of the AgenticSeal plugin's records root in the earlier
 * form, `seal/`, which a checkout whose root still stands in `seal/` opens
 * with. This repository's root moved to `agentory/` with #354.
 */
const PLUGIN_ROOT_MARKER = "# What AgenticSeal maintains in seal/";
/**
 * The first line this repository's own `agentory/README.md` opens with, spelt
 * apart from `MARKER`, the line Owlery writes: the line Owlery writes and the
 * line this repository's root holds moved at different times (#1480, #1522).
 */
const OWN_ROOT_MARKER = "# What AICD keeps in agentory/";
/**
 * The version the workflow of a checkout whose records still stand in the
 * plugin's root stays pinned at, since the check of a later release reads
 * AICD's forms alone. This repository moved its root and its workflow with
 * #354, so its own workflow follows the app's version.
 */
const PIN_HELD_FOR_THE_PLUGIN = "0.1.0";

describe("the records place", () => {
  it("writes a workflow that fetches the check from Owlery's repository at the version's tag, falls back to Owlery's integration branch, release/next, and to no branch named for the version, runs a script that stands under pr-check/, and lets it post `inspection` with the run's token from a job of another name, `records` (A1 of #1122)", () => {
    const text = workflowText(VERSION);
    expect(text).toContain("\nname: inspection\n");
    expect(text).toContain("\njobs:\n  records:\n");
    expect(text).not.toContain("\n  inspection:\n");
    expect(text).toContain("\n# The check posts its verdict as the commit status `inspection` on the pull\n# request's head commit, which an administrator can make required.\n");
    expect(text).toContain('git clone --quiet --depth 1 --branch v1.2.3 \\\n            https://github.com/MichaelYcJo/owlery.git "$RUNNER_TEMP/owlery" \\\n          || git clone --quiet --depth 1 --branch release/next \\\n            https://github.com/MichaelYcJo/owlery.git "$RUNNER_TEMP/owlery"\n');
    expect(text).not.toContain("release/v");
    expect(text).toContain("- name: the check, at Owlery 1.2.3\n");
    expect(text).not.toContain("<version>");
    const script = /python3 "\$RUNNER_TEMP\/owlery\/(pr-check\/[^"]+)"/.exec(text)?.[1];
    expect(script).toBe("pr-check/skills/code-review/scripts/chain_check.py");
    expect(existsSync(join(PR_CHECK, "..", script ?? "missing"))).toBe(true);
    expect(text).toContain('--baseline "origin/${{ github.base_ref }}" \\\n            --post\n');
    expect(text).toContain("fetch-depth: 0");
    // The job checks out the head commit the check posts on, which GitHub's own default, the merge of it into the base, is not.
    expect(text).toContain("      - uses: actions/checkout@v4\n        with:\n          ref: ${{ github.event.pull_request.head.sha }}\n          fetch-depth: 0 # the check reads the commits since the base branch\n");
    // The job may read the code, write a commit status, which the check posts its verdict as, and write a check, which the check of an earlier release posts it as, and nothing else (H2 of #1640); its step is handed the run's token.
    expect(text).toContain("\npermissions:\n  contents: read\n  checks: write\n  statuses: write\n\n");
    expect(text).toContain("        env:\n          GITHUB_TOKEN: ${{ github.token }}\n");
    // The marker the root's README opens with is one of the lines the taken check tells a root by, and the check reads the lines the daemon does.
    expect(readFileSync(join(PR_CHECK, "lib", "optin.py"), "utf8")).toContain(`\nMARKERS = (${ROOT_MARKERS.map((line) => JSON.stringify(line)).join(", ")})\n`);
    expect(ROOT_MARKERS).toContain(MARKER);
  });

  it("names the root the taken check reads under the name the app writes it at", () => {
    expect(readFileSync(join(PR_CHECK, "lib", "optin.py"), "utf8")).toContain(`\nHOME = ${JSON.stringify(ROOT)}\n`);
  });

  it("reads the version the clone step of Owlery's workflow names, in the spelling workflowText writes, for a release's number and for a marker, and in the spelling a build before #1122 wrote, and none where the tag's line or the fallback line is missing, the lines name different versions, or the text is no such workflow (A2 to A4 of #1122)", () => {
    for (const version of ["0.0.4", "0.1.0-rc.1", "0.14.1-next"]) {
      expect([pinnedVersion(workflowText(version)), pinnedVersion(earlierWorkflow(version))]).toEqual([version, version]);
    }
    // A numbered fallback that names another version than the tag's line.
    const apart = earlierWorkflow("0.0.4").replace("--branch release/v0.0.4 \\", "--branch release/v0.0.3 \\");
    expect(apart).toContain("--branch release/v0.0.3 \\");
    expect(pinnedVersion(apart)).toBeNull();
    // Two tags' lines that name different versions.
    expect(pinnedVersion(`${workflowText("0.0.4")}          || git clone --quiet --depth 1 --branch v0.0.3 \\\n`)).toBeNull();
    // A fallback line of each spelling: the numbered one has to name the tag's version.
    const both = workflowText("0.0.4").replace("--branch release/next \\\n", "--branch release/next \\\n          || git clone --quiet --depth 1 --branch release/v0.0.4 \\\n");
    expect(both).toContain("--branch release/v0.0.4 \\");
    expect([pinnedVersion(both), pinnedVersion(both.replace("--branch release/v0.0.4 \\", "--branch release/v0.0.3 \\"))]).toEqual(["0.0.4", null]);
    // The fallback line read where it ends the text, and not where a blank follows its backslash.
    const now = workflowText("0.0.4");
    const ending = now.slice(0, now.indexOf("--branch release/next \\\n") + "--branch release/next \\".length);
    expect(ending.endsWith("|| git clone --quiet --depth 1 --branch release/next \\")).toBe(true);
    expect([pinnedVersion(ending), pinnedVersion(now.replace("--branch release/next \\\n", "--branch release/next \\ \n"))]).toEqual(["0.0.4", null]);
    // A workflow whose lines end in CR LF reads as the same workflow with LF line ends, in either spelling, a pin and no pin alike (finding 1 of round 1).
    for (const text of [now, earlierWorkflow("0.0.4"), apart, both, both.replace("--branch release/v0.0.4 \\", "--branch release/v0.0.3 \\")]) {
      expect(pinnedVersion(text.replace(/\n/gu, "\r\n"))).toBe(pinnedVersion(text));
    }
    expect([now, earlierWorkflow("0.0.4")].map((text) => pinnedVersion(text.replace(/\n/gu, "\r\n")))).toEqual(["0.0.4", "0.0.4"]);
    for (const text of [workflowText("0.0.4"), earlierWorkflow("0.0.4")]) {
      const fallbackless = text.replace(/ {10}\|\| git clone [^\n]*\n[^\n]*\n/u, "");
      expect(fallbackless).not.toContain("--branch release/");
      expect(pinnedVersion(fallbackless)).toBeNull();
      const tagless = text.replace(/ {10}git clone [^\n]*\n[^\n]*\n/u, "");
      expect(tagless).not.toContain("--branch v");
      expect(pinnedVersion(tagless)).toBeNull();
      // A step a person rewrote to fetch the check from another branch.
      expect(pinnedVersion(text.replace("--branch v0.0.4 \\", "--branch main \\"))).toBeNull();
      const stepless = text.replace(/ {10}git clone [^\n]*\n[^\n]*\n {10}\|\| git clone [^\n]*\n[^\n]*\n/u, "");
      expect(stepless).not.toContain("--branch");
      expect(pinnedVersion(stepless)).toBeNull();
    }
    expect(pinnedVersion("name: inspection\n")).toBeNull();
    expect(pinnedVersion(null)).toBeNull();
  });

  it("tells an older version by its numbers, compared as numbers from the first, a version with a suffix older than the same numbers without one, and no version older or newer than text that does not parse as one", () => {
    expect(olderVersion("0.0.4", "0.1.0")).toBe(true);
    expect(olderVersion("0.1.0", "0.0.4")).toBe(false);
    expect(olderVersion("0.0.9", "0.0.10")).toBe(true);
    expect(olderVersion("0.0.10", "0.0.9")).toBe(false);
    expect(olderVersion("1.0.0", "0.9.9")).toBe(false);
    expect(olderVersion("0.1.0-rc.1", "0.1.0")).toBe(true);
    expect(olderVersion("0.1.0", "0.1.0-rc.1")).toBe(false);
    expect(olderVersion("0.1.0", "0.1.0")).toBe(false);
    expect(olderVersion("0.1.0-rc.1", "0.1.0-rc.2")).toBe(false);
    expect(olderVersion("0.1.0-rc.2", "0.1.0-rc.1")).toBe(false);
    expect(olderVersion("main", "0.1.0")).toBe(false);
    expect(olderVersion("0.1.0", "main")).toBe(false);
    expect(olderVersion("0.1", "0.1.0")).toBe(false);
    expect(olderVersion("0.0.4", "0.1")).toBe(false);
  });

  it("tells whether the check of a version takes a root's first line: the IADD line at every version, the AICD line from the first version that takes it, and no line that is no root's (H2 of #1480)", () => {
    const AICD = "# What AICD keeps in agentory/";
    const IADD = "# What IADD keeps in agentory/";
    expect([checkTakesRoot("0.0.1", IADD), checkTakesRoot("0.10.1", AICD), checkTakesRoot(FIRST_AICD_ROOT_VERSION, AICD), checkTakesRoot("9.9.9", AICD)]).toEqual([true, false, true, true]);
    expect(FIRST_AICD_ROOT_VERSION).toBe("0.10.2");
    expect(checkTakesRoot("9.9.9", "# What AICD keeps in seal/")).toBe(false);
  });

  it("holds Owlery's own workflow to the one a setup writes for the app's version, so the pull request that moves the version rewrites it, and its pin to 0.1.0 while this repository's records stand in the AgenticSeal plugin's root, and its own root to the AICD line (S8 of #1480, S1 of #1522)", () => {
    const { version } = JSON.parse(readFileSync(ownPath("apps/desktop/package.json", __filename), "utf8")) as { version: string };
    const top = join(PR_CHECK, "..");
    const pluginRoot = join(top, "seal", "README.md");
    const onThePlugin = existsSync(pluginRoot) && readFileSync(pluginRoot, "utf8").startsWith(`${PLUGIN_ROOT_MARKER}\n`);
    if (onThePlugin) {
      // The plugin's root and its pinned workflow, which keeps the name the plugin's process reads.
      expect(pinnedVersion(readFileSync(join(top, ".github/workflows/owlery-seal.yml"), "utf8"))).toBe(PIN_HELD_FOR_THE_PLUGIN);
    } else {
      // Once the root has moved, Owlery's own root and the workflow a setup writes, for the app's version.
      expect(readFileSync(ownFile("agentory/README.md", __filename), "utf8").split("\n")[0]).toBe(OWN_ROOT_MARKER);
      expect(readFileSync(ownPath(WORKFLOW, __filename), "utf8")).toBe(workflowText(version));
    }
  });

  it("names, in the paragraph of this repository's own `agentory/README.md` on the marker, the line the file opens with (S2 of #1522)", () => {
    const readme = readFileSync(ownFile("agentory/README.md", __filename), "utf8");
    const paragraph = readme.split("\n\n").find((part) => part.startsWith("**The first line of this file is the marker.**"))?.replace(/\s+/gu, " ");
    expect(paragraph).toContain(`It reads \`${OWN_ROOT_MARKER}\`.`);
    expect(readme.split("\n")[0]).toBe(OWN_ROOT_MARKER);
  });

  it("says in docs/aicd.md and its Korean edition that Owlery writes the AICD line and rewrites no root that stands, and that a setup moves a workflow pinned before the first release that takes it (S9 of #1480)", () => {
    const english = readFileSync(ownFile("docs/aicd.md", __filename), "utf8").replace(/\s+/gu, " ");
    expect(english).toContain(`Owlery writes the AICD line, in the method's name, into a root its setup creates and into a root it moves from the earlier form, and rewrites no root that stands.`);
    expect(english).toContain(`The check of an Owlery release before ${FIRST_AICD_ROOT_VERSION} takes the IADD line alone, so a setup that creates a root where Owlery's workflow is pinned to such a release moves the workflow in the same commit.`);
    const korean = readFileSync(ownFile("docs/aicd.ko.md", __filename), "utf8");
    expect(korean).toContain("Owlery는 설정이 새로 만드는 루트와 예전 형식에서 옮기는 루트에 방법론의 이름으로 쓴 AICD 줄을 쓰고, 이미 있는 루트는 고쳐 쓰지 않습니다.");
    expect(korean).toContain(`${FIRST_AICD_ROOT_VERSION}보다 앞선 Owlery 릴리스의 검사는 IADD 줄만 받으므로`);
  });
});
