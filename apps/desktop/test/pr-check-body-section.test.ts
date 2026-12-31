// layer: process
// The pull request check's body arm (`pr-check/`): the inspection section of
// a pull request's body, which the check holds to the newest verdict block of
// the work item's `inspection.md` at the head commit, and a body it names as
// not read. Each case runs the check as the workflow on GitHub does, with
// `python3` in a temporary repository whose records the case builds, and the
// pull request's payload. The body a daemon's pull request stage wrote, read
// by the check, stands in `pr-check-body.test.ts`.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { git } from "./repositories";
import { world } from "./worlds";
import { DAEMONS_LINES, bodySection, cleanups, clearedBuild, commitAll, declaredBuild, fixPassBuild, gated, inspected, manyLines, reviewedBuild, run, runsTheCheck, section, write } from "./pr-check-cases";


runsTheCheck(__filename);

describe("the pull request check", () => {
  afterEach(async () => {
    for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
  });

  const file = "agentory/threads/1-x/inspection.md";

  // The worlds of the file's cases, each built once (`worlds.ts#world`). A case takes a copy of the one it starts from, removed when it ends.
  const reviewedWork = world(() => reviewedBuild());
  const clearedWork = world(() => clearedBuild());
  // A branch whose last round holds two findings closed `fixed` by one small commit, and whose inspection confirms both, which the records arm reads (#579); `block` is the newest verdict block's lines.
  const confirmedWork = world(() => {
    const made = declaredBuild();
    fixPassBuild(made, { commits: [{ x: manyLines(3) }], findings: [{ at: "x", close: "fixed" }, { at: "x", close: "fixed" }], confirms: ["round-1#1", "round-1#2"] });
    const text = readFileSync(join(made.repo, "agentory/threads/1-x/inspection.md"), "utf8");
    return { ...made, block: (text.split("```iadd\n")[1] ?? "").split("```")[0]?.trimEnd().split("\n") ?? [] };
  });

  /** A copy of the branch `reviewedBuild` builds. */
  const reviewed = (): Promise<{ base: string; repo: string; gate: string }> => reviewedWork.copy(cleanups);

  /** A copy of the branch `clearedBuild` builds. */
  const clearedBranch = (): Promise<{ base: string; repo: string; gate: string; block: string[] }> => clearedWork.copy(cleanups);

  // The sentence every refusal of the body arm ends with.
  const SECTION_IS = "the inspection section, between `<!-- owlery:inspection -->` and `<!-- /owlery:inspection -->`, is the newest verdict block of the work item's `inspection.md` at the head commit, which Owlery's daemon copies there line for line";

  it("passes a ready pull request whose body holds the inspection section as the daemon writes it, alone and between a person's lines, with the lines ended as a browser ends them too, and names no line of the body", async () => {
    const made = await clearedBranch();
    for (const lines of [bodySection(...made.block), ["A person's line above.", "", ...bodySection(...made.block), "", "A person's line below, with `<!-- a comment -->` in it."]]) {
      for (const end of ["\n", "\r\n"]) {
        const passed = await run(made, { body: lines.join(end) });
        expect(passed.exit, passed.output).toBe(0);
        expect(passed.output).not.toContain("the pull request's body");
      }
    }
    // A fence like a block's in the section is named, as in a record, and decides nothing.
    const near = bodySection(...made.block);
    near.splice(-1, 0, "```Iadd", "x", "```");
    const named = await run(made, { body: near.join("\n") });
    expect(named.exit, named.output).toBe(0);
    expect(named.output).toContain("agentory/threads/1-x:0  the pull request's body, line 16: not read: ````Iadd` opens a fence like an `aicd` block and is not one");
  });

  it("passes a ready pull request whose newest verdict stands below a run that left a fence open in a list, which a fence above that verdict would end: the verdict clears, its confirmations hold, and the body's section copies it (S39 of #2237)", async () => {
    const made = await confirmedWork.copy(cleanups);
    const text = readFileSync(join(made.repo, file), "utf8");
    const at = text.indexOf("```iadd");
    write(made.repo, file, `${text.slice(0, at)}${section(1, git(made.repo, "rev-parse", "HEAD").trim()).replace("Verdict: cleared", "Verdict: withheld reason: a").replace("```iadd", "- ````md\n  a\n```iadd")}\n## Run 2\n\n${"````\na\n````"}\n${text.slice(at)}`);
    commitAll(made.repo, "chore: record the inspector's verdict", "1-x");
    const passed = await run(made, { body: bodySection(...made.block).join("\n") });
    expect(passed.exit, passed.output).toBe(0);
  });

  it("refuses a ready pull request whose cleared run a comment holds, at the run's heading, though its body copies that run's verdict (S46 of #2237)", async () => {
    const made = await confirmedWork.copy(cleanups);
    const text = readFileSync(join(made.repo, file), "utf8");
    write(made.repo, file, `${section(1, git(made.repo, "rev-parse", "HEAD").trim()).replace("Verdict: cleared", "Verdict: withheld reason: a")}\n<!-- taken back\n\n## Run 2\n\n${text.slice(text.indexOf("```iadd"))}-->\n`);
    commitAll(made.repo, "docs: take the inspection back", "1-x");
    const refused = await run(made, { body: bodySection(...made.block).join("\n") });
    expect(refused.exit, refused.output).toBe(1);
    expect(refused.output).toContain(`${file}:10  \`## Run 2\` may be commented out, since the HTML comment that opens at line 8 may not have ended here`);
    expect(refused.output).toContain("the section's verdict block copies none");
  });

  it("passes a ready pull request whose newest verdict names the base's commit beside its name, as the daemon writes it, and whose body copies that line (S6 of #1948)", async () => {
    const made = await reviewed();
    gated(made);
    const target = `target: ${made.gate} against main@${git(made.repo, "rev-parse", "main").trim()}`;
    inspected(made, section(1, made.gate, ...DAEMONS_LINES).replace(`target: ${made.gate} against main`, target));
    const passed = await run(made, { body: bodySection(target, "Verdict: cleared", ...DAEMONS_LINES).join("\n") });
    expect(passed.exit, passed.output).toBe(0);
  });

  it("refuses an inspection section that is not the newest verdict block of inspection.md at the head commit, on the work item's directory and naming the body's line: another target, a verdict that is not cleared, a line the reader refuses, a second block and no block", async () => {
    const made = await clearedBranch();
    const base = git(made.repo, "rev-parse", "main").trim();
    const refused = async (lines: string[], said: string): Promise<void> => {
      const answer = await run(made, { body: ["A person's line.", ...lines].join("\n") });
      expect(answer.output).toContain(`agentory/threads/1-x:0  the pull request's body, ${said}; ${SECTION_IS}\n`);
      expect(answer.exit).toBe(1);
    };
    // The person's line is the body's first, so the section's marker is its second and the block's opener its seventh.
    await refused(bodySection(`target: ${base} against main`, ...made.block.slice(1)), `line 8: the section's verdict block holds \`target: ${base} against main\` where the newest verdict block of \`agentory/threads/1-x/inspection.md\` at the head commit holds \`target: ${made.gate} against main\``);
    await refused(bodySection(made.block[0] ?? "", "Verdict: withheld reason: x", ...made.block.slice(2)), "line 9: the section's verdict block holds `Verdict: withheld reason: x` where the newest verdict block of `agentory/threads/1-x/inspection.md` at the head commit holds `Verdict: cleared`");
    await refused(bodySection(...made.block.slice(0, 2), "colour: blue", ...made.block.slice(2)), "line 10: `colour: blue` is no field of a verdict block, which takes `target:`, `original:`, `confirms:`, `Verdict:`, `built-by:`, `inspected-by:`, `model:`, `rules:`, `workflow:` and `inspector:`, each written `<key>: <value>`");
    // A block whose daemon's lines are gone differs from the record's by their absence.
    await refused(bodySection(...made.block.slice(0, 2)), "line 7: the section's verdict block holds no `built-by:` line, no `inspected-by:` line, no `model:` line, no `rules:` line, no `workflow:` line and no `inspector:` line where the newest verdict block of `agentory/threads/1-x/inspection.md` at the head commit holds `built-by: the session, s-1`, `inspected-by: s-2`, `model: owl-large`, `rules: owlery 0.0.2`, `workflow: owl-chain` and `inspector: owl-chain`");
    const twice = bodySection(...made.block);
    twice.splice(-1, 0, "", "```iadd", ...made.block, "```");
    await refused(twice, "line 18: the inspection section holds a second verdict block");
    await refused(["<!-- owlery:inspection -->", "## Inspection", "", "No block.", "<!-- /owlery:inspection -->"], "line 2: the inspection section holds no verdict block");

    // A branch with no inspection: the section copies a record that is not there.
    const uninspected = await reviewed();
    gated(uninspected);
    const none = await run(uninspected, { body: ["A person's line.", ...bodySection(...made.block)].join("\n") });
    expect(none.output).toContain(`agentory/threads/1-x:0  the pull request's body, line 7: the section's verdict block copies none, since no judged work item's \`inspection.md\` holds a verdict block that reads at the head commit; ${SECTION_IS}\n`);
    expect(none.exit).toBe(1);
  });

  it("passes a body whose inspection section holds the newest verdict block's confirms lines in their order, and refuses one that leaves a line out, adds one or reorders them, naming the body's first line that differs", async () => {
    const made = await confirmedWork.copy(cleanups);
    const confirmed = made.block;
    const [target = "", ...rest] = confirmed.filter((line) => !line.startsWith("confirms:"));
    const passed = await run(made, { body: ["A person's line.", ...bodySection(...confirmed)].join("\n") });
    expect(passed.exit, passed.output).toBe(0);
    expect(passed.output).not.toContain("the pull request's body");
    // The person's line is the body's first, so the section's marker is its second and the block's opener its seventh: the block's target is line 8.
    const refused = async (lines: string[], said: string): Promise<void> => {
      const answer = await run(made, { body: ["A person's line.", ...bodySection(...lines)].join("\n") });
      expect(answer.output).toContain(`agentory/threads/1-x:0  the pull request's body, ${said}; ${SECTION_IS}\n`);
      expect(answer.exit).toBe(1);
    };
    const record = "where the newest verdict block of `agentory/threads/1-x/inspection.md` at the head commit holds `confirms: round-1#1` and `confirms: round-1#2`";
    await refused([target, "confirms: round-1#1", ...rest], `line 7: the section's verdict block holds \`confirms: round-1#1\` ${record}`);
    await refused([target, "confirms: round-1#1", "confirms: round-1#2", "confirms: round-1#3", ...rest], `line 11: the section's verdict block holds \`confirms: round-1#1\`, \`confirms: round-1#2\` and \`confirms: round-1#3\` ${record}`);
    await refused([target, "confirms: round-1#2", "confirms: round-1#1", ...rest], `line 9: the section's verdict block holds \`confirms: round-1#2\` and \`confirms: round-1#1\` ${record}`);
    await refused([target, ...rest], `line 7: the section's verdict block holds no \`confirms:\` line ${record}`);
  });

  it("names the body's inspection section as not read and refuses nothing of it where the body holds no inspection section, where it holds two, and where its closing marker does not follow its opening one, and names the whole body as not read where the payload holds none", async () => {
    const made = await clearedBranch();
    const unread = async (body: string | null, why: string): Promise<void> => {
      const answer = await run(made, { body });
      // The count of the screenshots' links reads a body that is a text, so only its inspection section goes unread; with no body, the count reads none either (`pr-check-shots.test.ts`).
      const said =
        body === null
          ? `not read: the pull request's body, since ${why}, so no inspection section of it is compared with \`inspection.md\`, whose newest verdict block Owlery's daemon copies there, and no screenshot's link of it is counted\n`
          : `not read: an inspection section in the pull request's body, since ${why}, so none is compared with \`inspection.md\`, whose newest verdict block Owlery's daemon copies there\n`;
      expect(answer.output).toContain(said);
      expect(answer.exit, answer.output).toBe(0);
    };
    await unread("hello", "it holds no `<!-- owlery:inspection -->` line and no `<!-- /owlery:inspection -->` line");
    await unread([...bodySection(...made.block), ...bodySection(...made.block)].join("\n"), "it holds 2 `<!-- owlery:inspection -->` lines, and a body holds one inspection section");
    await unread([...bodySection(...made.block)].reverse().join("\n"), "it holds no `<!-- /owlery:inspection -->` line after a `<!-- owlery:inspection -->` line");
    await unread(bodySection(...made.block).slice(0, -1).join("\n"), "it holds no `<!-- /owlery:inspection -->` line after a `<!-- owlery:inspection -->` line");
    await unread(null, "the event payload holds no `pull_request.body`");
    // A marker line is one of the two markers with spaces and tabs at its ends, and with no other character there: the daemon reads it so too.
    await unread([`\u0085<!-- owlery:inspection -->`, "x", `\ufeff<!-- /owlery:inspection -->`].join("\n"), "it holds no `<!-- owlery:inspection -->` line and no `<!-- /owlery:inspection -->` line");
    const spaced = bodySection(...made.block);
    spaced[0] = ` \t${spaced[0] ?? ""}\t `;
    spaced[spaced.length - 1] = `\t${spaced.at(-1) ?? ""}  `;
    for (const end of ["\u0085", "\u001c", "\ufeff"]) {
      const read = await run(made, { body: [...spaced, "", "## What changed", "", `${end}<!-- /owlery:inspection -->`, `<!-- owlery:inspection -->${end}`].join("\n") });
      expect(read.exit, read.output).toBe(0);
      expect(read.output, JSON.stringify(end)).not.toContain("the pull request's body");
    }

    // A declaration that does not read judges no work item, so the section has no record to be compared with.
    write(made.repo, "agentory/threads/1-x/routing.md", "# Routing: 1-x\n\nNo table.\n");
    commitAll(made.repo, "chore: break the declaration", "1-x");
    const unjudged = await run(made, { body: bodySection(...made.block).join("\n") });
    expect(unjudged.output).toContain("not read: an inspection section in the pull request's body, since no declaration of this pull request reads, so none is compared with `inspection.md`");
    expect(unjudged.output).not.toContain("the pull request's body, line");
  });
});
