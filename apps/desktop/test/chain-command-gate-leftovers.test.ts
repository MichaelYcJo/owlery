// layer: process
// The processes a run of the chain command's `gate` left once its command
// had ended (S9 of #602): the record a pass commits names them above its run
// block, and the inspection's prompt then names the inspector's paragraph
// that reads them; the refusal of a run that failed, and of a pass whose
// record was refused, names them; and a gate run again for the load names
// the earlier run's below that run's sentence. Each command leaves a real
// process (`left-processes.ts`), which the command reads with the machine's
// `ps`. Each case calls the subcommands in a temporary repository, in the
// case's own process, and no case starts an agent. The child a program
// leaves in a group of its own stands in `chain-command-stages.test.ts`.
import { existsSync, mkdtempSync, realpathSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { NOTES_ABOVE_LINE, NOTE_RULE_LEAD } from "../src/daemon/chain/prompts";
import { earlierRunSays, twiceFailedWhy } from "../src/daemon/chain/says";
import { MachineTurns } from "../src/daemon/machine-turns";
import { TURN_SOCKET, TurnServer, turnGiver } from "../src/daemon/turn-socket";
import { clean, givenRound } from "./chain-roles";
import { head } from "./chain-work-item";
import { commandOn } from "./chain-command-run";
import { DIRECTORY, cleanups, read } from "./chain-command-cases";
import { escaped, leaves, leftNamed } from "./left-processes";
import { git } from "./repositories";

afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

const GATE_PATH = `${DIRECTORY}/trail/gate.md`;

/** A folder outside every repository, by its real path, which a command writes into and whose removal ends the processes it left. */
function outside(): string {
  const made = realpathSync(mkdtempSync(join(tmpdir(), "owlery-command-case-")));
  cleanups.push(() => rmSync(made, { recursive: true, force: true }));
  return made;
}

/** Runs the chain through the command to its gate, the routing and a round 1 with no finding, in a repository whose broad gate is `gate`, given `OUT` the folder `out`. */
async function toGate(gate: string, out: string): Promise<Awaited<ReturnType<typeof commandOn>>> {
  const on = await commandOn(cleanups, { gate, env: { OUT: out } });
  await on.said(["start"]);
  const round = await on.said(["owed"]);
  await on.said(["round", on.answer("round-1.md", clean(givenRound(read(round.prompt))))]);
  return on;
}

/** Answers the command's turns as a daemon that reads the machine over its load, 9 on 4 cores, so a run that fails runs once more, alone. */
async function overLoad(on: Awaited<ReturnType<typeof commandOn>>): Promise<void> {
  const turns = new MachineTurns({ limit: 1, load: () => 9 });
  const server = await TurnServer.listen(join(on.runDir, TURN_SOCKET), turnGiver(turns, { cores: 4 }));
  cleanups.push(() => server.close());
}

/** The pattern of a failure whose command exited with code 3 and left the process `item` names. */
const exited3 = (item: string): string => `${escaped("the command exited with code 3, and once its command had ended it left 1 process running: ")}${item}`;

describe("the processes a run of the chain command's `gate` left", () => {
  it("are named in the record a pass commits, directly above its run block, and the inspection's prompt then names the inspector's paragraph on the text above a run block (S9, S10)", async () => {
    const out = outside();
    const on = await toGate(leaves("passed"), out);
    const before = head(on.repo);
    expect(await on.said(["gate"])).toEqual({ recorded: "gate", round: 1, check: "broad gate", commit: before });
    expect(git(on.repo, "show", `HEAD:${GATE_PATH}`)).toMatch(new RegExp(`\\n\\nOnce its command had ended, the run below left 1 process running: ${leftNamed(cleanups, out, "passed")}\\.\\n\\n\`\`\`aicd\\nrun: ${before} against `, "u"));
    const inspection = await on.said(["owed"]);
    expect(inspection).toMatchObject({ step: "inspection" });
    expect(read(inspection.prompt).split("\n")).toContain(`- ${NOTES_ABOVE_LINE} ${NOTE_RULE_LEAD}`);
  });

  it("are named in the refusal of a run that failed, after its failure and before what the command printed, and nothing is committed (S9)", async () => {
    const out = outside();
    const on = await toGate(`${leaves("failed")}; echo the suite is red; exit 3`, out);
    const before = head(on.repo);
    const end = await on.run(["gate"]);
    expect([end.code, end.out]).toEqual([1, ""]);
    expect(end.err).toMatch(new RegExp(`^The broad gate failed: ${exited3(leftNamed(cleanups, out, "failed"))}\\.\\nthe suite is red\\n$`, "u"));
    expect(head(on.repo)).toBe(before);
    expect(existsSync(join(on.repo, GATE_PATH))).toBe(false);
  });

  it("are named in the refusal of a pass whose record the reader refused, after the reader's sentence, since no paragraph was committed (S9)", async () => {
    const out = outside();
    const on = await toGate(`${leaves("refused")}; echo '<!-- hidden -->' > "$OWLERY_GATE_NOTES"`, out);
    const before = head(on.repo);
    const end = await on.run(["gate"]);
    expect([end.code, end.out]).toEqual([1, ""]);
    const reader = "the notes the broad gate's command left hold a line Owlery cannot read, line 1: the line begins with `<!--`, and a record carries no HTML comment: the check reads one as text, so delete the comment";
    expect(end.err).toMatch(new RegExp(`^The broad gate failed: ${escaped(`${reader}, and once its command had ended it left 1 process running: `)}${leftNamed(cleanups, out, "refused")}\\.\\n$`, "u"));
    expect(head(on.repo)).toBe(before);
  });

  it("are named for each run of a gate run again for the load: the earlier run's below its sentence and the run below's above the run block, each naming only its own, and where both runs fail, the refusal names each run's in its failure (S7, S9)", async () => {
    const outPassed = outside();
    // The first run leaves `first` and fails, and the second leaves `second` and passes.
    const again = await toGate(`if [ -e "$OUT/first.pid" ]; then ${leaves("second")}; exit 0; fi; ${leaves("first")}; exit 3`, outPassed);
    await overLoad(again);
    const end = await again.run(["gate"]);
    expect(end.code, end.err).toBe(0);
    const record = git(again.repo, "show", `HEAD:${GATE_PATH}`);
    const commit = /run: ([0-9a-f]+) against/u.exec(record)?.[1] ?? "";
    const earlier = escaped(earlierRunSays({ commit, ended: "exit code 3", load: 9, cores: 4, beside: 0 }));
    expect(record).toMatch(new RegExp(`\\n\\n${earlier}\\n\\nOnce its command had ended, the earlier run left 1 process running: ${leftNamed(cleanups, outPassed, "first")}\\.\\n\\nOnce its command had ended, the run below left 1 process running: ${leftNamed(cleanups, outPassed, "second")}\\.\\n\\n\`\`\`aicd\\nrun: `, "u"));

    const outFailed = outside();
    const twice = await toGate(`if [ -e "$OUT/first.pid" ]; then ${leaves("second")}; exit 3; fi; ${leaves("first")}; exit 3`, outFailed);
    await overLoad(twice);
    const before = head(twice.repo);
    const refused = await twice.run(["gate"]);
    expect(refused.code).toBe(1);
    const why = escaped(twiceFailedWhy("FIRST", "SECOND")).replace("FIRST", () => exited3(leftNamed(cleanups, outFailed, "first"))).replace("SECOND", () => exited3(leftNamed(cleanups, outFailed, "second")));
    expect(refused.err).toMatch(new RegExp(`^The broad gate failed: ${why}\\.\\n`, "u"));
    expect(head(twice.repo)).toBe(before);
  });
});
