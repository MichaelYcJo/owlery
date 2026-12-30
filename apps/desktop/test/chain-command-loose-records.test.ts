// layer: process
// The chain command over a record of the work item that no commit holds as
// the worktree has it (`src/daemon/loose-records.ts#whyNoCommandOver`):
// `start` and `owed` are refused, write no prompt and leave the record as it
// stands, and the commands that record a role's answer are not, so an answer
// whose commit a signing program refused is recorded by its own command again. Each case
// runs the command in a temporary repository, in the case's own process. No
// case starts an agent.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { readInspection } from "../src/daemon/inspection-records";
import { clean, givenInspection, givenRound, inspectionWith, runSection } from "./chain-roles";
import { commitAll, commitsAfterMain, head, refuseOnce, status, write } from "./chain-work-item";
import { commandOn, commandWorld } from "./chain-command-run";
import { DIRECTORY, cleanups, read, recordOf } from "./chain-command-cases";
import { world } from "./worlds";

const greetWork = world(() => commandWorld());
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

const INSPECTION = `${DIRECTORY}/inspection.md`;
const says = (path: string): string => `No commit holds the record ${path} as the worktree has it, and the chain would write over it. Commit it or take it back, and run this command again. Where a command of this chain wrote it and its commit was refused, run that command again instead.`;

describe("the chain command over a loose record", () => {
  it("refuses `owed` and `start` over a verdict or a round no commit holds, with the file named, no prompt written and the file as it stood, and hands the round once the verdict is committed (L5 of #2054)", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    await on.said(["start"]);
    const from = head(on.repo);
    const verdict = inspectionWith(null, "1795388700-greet", 1, `${on.built} against main`, "withheld reason: the greeting has no end");
    write(on.repo, INSPECTION, verdict);
    for (const command of ["owed", "start"]) {
      const end = await on.run([command]);
      expect([end.code === 0, end.out, end.err.includes(says(INSPECTION))], command).toEqual([false, "", true]);
    }
    const prompts = (): string[] => (existsSync(join(on.runDir, "chain")) ? readdirSync(join(on.runDir, "chain"), { recursive: true, encoding: "utf8" }).filter((name) => name.endsWith(".prompt.md")) : []);
    expect([prompts(), readFileSync(join(on.repo, INSPECTION), "utf8"), head(on.repo)]).toEqual([[], verdict, from]);
    commitAll(on.repo, "chore: record a verdict by hand");
    expect(await on.said(["owed"])).toMatchObject({ step: "round", round: 1 });
    expect(prompts()).toHaveLength(1);

    write(on.repo, recordOf(1), "What a person wrote.\n");
    expect((await on.run(["owed"])).err).toContain(says(recordOf(1)));
    expect(read(join(on.repo, recordOf(1)))).toBe("What a person wrote.\n");
  });

  it("records a verdict whose commit a signing program refused by the same `inspect` again, once, while `owed` is refused over it (L5 of #2054)", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    await on.said(["start"]);
    await on.said(["round", on.answer("round-1.md", clean(givenRound(read((await on.said(["owed"])).prompt))))]);
    await on.said(["gate"]);
    const given = givenInspection(read((await on.said(["owed"])).prompt));
    const inspect = ["inspect", on.answer("inspection-1.md", runSection(given)), "--inspected-by", "agent-inspector", "--model", "owl-large"];
    refuseOnce(on.repo, "chore: record the inspector's verdict");
    expect((await on.run(inspect)).err).toContain("error: the signer refuses");
    expect(status(on.repo)).toEqual([expect.stringContaining(INSPECTION)]);
    expect((await on.run(["owed"])).err).toContain(says(INSPECTION));
    expect(await on.said(inspect)).toMatchObject({ recorded: "inspection", run: 1, verdict: "cleared" });
    expect([readInspection(read(join(on.repo, INSPECTION))).verdicts.map(({ is }) => is), status(on.repo), commitsAfterMain(on.repo).filter(({ subject }) => subject === "chore: record the inspector's verdict").length]).toEqual([["cleared"], [], 1]);
    expect(await on.said(["owed"])).toMatchObject({ step: "cleared" });
  });
});
