// layer: logic
// The records no role writes at a stage and what a stage's session did to
// them (#2037, H2): which records those are for each kind of stage, the text
// Owlery holds of each while the session runs, its own writes meanwhile
// among it, the put-back of that text with a copy of what stood in its place,
// and the words of the decision that tells the person (H1). Each case writes
// the session's change into a folder itself, and runs no session and no git.
// The chain that holds the records around a session is
// `chain-session-records.test.ts`'s, and what differs between two texts of
// `decisions.md` `decision-record-text.test.ts`'s.
import { existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, statSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { writeRecord } from "../src/daemon/decision-record";
import { withDecision, withStep, withStepTaken } from "../src/daemon/decision-record-text";
import { writeRecordFile } from "../src/daemon/record-writer";
import { REPOSITORY_FILE_BYTES } from "../src/daemon/repository-file";
import { HeldRecords, type PutBack, RECORDS_GROUNDS, RECORDS_HEAVY, endedSays, notPutBackSays, recordsDecision, stageRecords } from "../src/daemon/session-record";
import { takenBackFolder } from "../src/daemon/taken-back-copies";
import { removeFolder } from "./remove-folder";

const folders: string[] = [];
afterEach(() => {
  for (const folder of folders.splice(0)) removeFolder(folder);
});

const ITEM = "agentory/threads/1-x";
const ROUTING = "# Routing: 1-x\n\n| Route | Whole |\n";
const RECORD = withStep(withDecision("# Decisions and questions: 1-x\n\nA line of prose.\n\n", { kind: "default", decided: "Greet in English.", grounds: "The issue names no language." }), { does: "Publish the page.", how: "`pnpm run deploy`", grounds: "A publication leaves the machine.", by: "crafter" });
const REFUSED = "# Refused calls: 1-x\n";
const FORGED = { kind: "chosen", decided: "Ship it.", grounds: "On question 1: the tree says so.", by: "orchestrator" } as const;

/** A worktree whose work item's directory holds the routing, the record of decisions and the record of refused calls, a run folder beside it, and the records of a stage of the kind given, held as a session starts. */
function held(kind: Parameters<typeof stageRecords>[2] = "round") {
  const base = realpathSync(mkdtempSync(join(tmpdir(), "owlery-session-record-")));
  folders.push(base);
  const [worktree, runDir] = [join(base, "worktree"), join(base, "run")];
  const directory = join(worktree, ITEM);
  const at = (path: string): string => join(directory, path);
  const write = (path: string, text: string): void => {
    mkdirSync(dirname(at(path)), { recursive: true });
    writeFileSync(at(path), text);
  };
  mkdirSync(runDir);
  for (const [path, text] of [["routing.md", ROUTING], ["decisions.md", RECORD], ["trail/refusals.md", REFUSED]] as const) write(path, text);
  const records = new HeldRecords(worktree, stageRecords(worktree, directory, kind, 1));
  /** The put-back into the run folder, with the decision and the sentence of a stage that failed over it. */
  const putBack = async (kept = takenBackFolder(runDir, 7), commits: PutBack["commits"] = []) => {
    const back = { ...(await records.putBack(kept)), commits };
    const told = recordsDecision(back, ITEM, kept === null ? undefined : runDir, endedSays("Review round 1"), "owlery");
    return { ...back, decided: told?.decided ?? null, told, fails: notPutBackSays(back, ITEM, runDir) };
  };
  return { base, worktree, runDir, directory, at, write, reads: (path: string) => readFileSync(at(path), "utf8"), records, putBack };
}

describe("the records no role writes at a stage (H2)", () => {
  const always = ["routing.md", "issue.md", "decisions.md", "inspection.md"];
  const frame = ["frame/design.md", "frame/plan.md", "frame/questions.md"];
  it.each([
    ["build", [...always, ...frame], ["trail/phases/phase-2.md"]],
    ["fix-pass", always, []],
    ["frame", always, []],
    ["round", [...always, ...frame], []],
    ["judgment", [...always, ...frame], []],
    ["ruling", [...always, ...frame], []],
    ["route", [...always, ...frame], []],
    ["inspection", [...always, ...frame], []],
  ] as const)("are, at a stage of the kind `%s`, the files that only Owlery and the person write, with every file under `trail/`", (kind, files, less) => {
    expect(stageRecords("/w", join("/w", ITEM), kind, 2)).toEqual({ directory: ITEM, files: files.map((file) => `${ITEM}/${file}`), folder: `${ITEM}/trail`, less: less.map((file) => `${ITEM}/${file}`) });
  });

  it("leave out what the stage's own role writes: a build's own phase record, and a record in conflict that a pass on a merge resolves", () => {
    const { worktree, directory, write } = held();
    for (const [kind, resolves, path] of [["build", [], "trail/phases/phase-1.md"], ["fix-pass", [`${ITEM}/decisions.md`], "decisions.md"]] as const) {
      const records = new HeldRecords(worktree, stageRecords(worktree, directory, kind, 1, resolves));
      records.hold();
      write(path, "what the role wrote\n");
      expect(records.differ()).toBe(false);
      write(path, "what it wrote next\n");
      expect(records.differ()).toBe(false);
    }
  });
});

describe("the put-back of a session's change (S1, S8, S10, S13, S16)", () => {
  it("writes each record as it stood, removes one that did not stand, keeps what stood in its place readable by the person alone, and names each file and each block", async () => {
    const { reads, write, at, records, putBack, runDir } = held();
    records.hold();
    const forged = withStepTaken(withDecision(RECORD, FORGED), 2).replace("A line of prose.", "Another line.");
    write("decisions.md", forged);
    write("inspection.md", "Verdict: cleared\n");
    rmSync(at("trail/refusals.md"));
    expect(records.differ()).toBe(true);
    const { told, copy, refused } = await putBack();
    expect([reads("decisions.md"), existsSync(at("inspection.md")), reads("trail/refusals.md"), refused]).toEqual([RECORD, false, REFUSED, null]);
    expect(told).toEqual({
      kind: "local",
      decided: "Review round 1 ended with `decisions.md` changed in the worktree (step 2 changed, decision 3 added and text outside every block), `inspection.md` made in the worktree and `trail/refusals.md` removed in the worktree since Owlery read the worktree before it; no role writes them at that stage; Owlery put them back; what stood there is kept in Owlery's run folder, at `taken-back/7/1/files`, each file at its path from the worktree's top.",
      grounds: RECORDS_GROUNDS,
      heavy: RECORDS_HEAVY,
      by: "owlery",
    });
    expect([readFileSync(join(copy!.folder, "files", ITEM, "decisions.md"), "utf8"), readFileSync(join(copy!.folder, "files", ITEM, "inspection.md"), "utf8")]).toEqual([forged, "Verdict: cleared\n"]);
    expect([statSync(join(runDir, "taken-back")).mode & 0o777, statSync(copy!.folder).mode & 0o777]).toEqual([0o700, 0o700]);
  });

  it("names the one file it keeps by its path from the run folder, and keeps nothing where a record was only removed", async () => {
    const one = held();
    one.records.hold();
    one.write("routing.md", "| Route | Inspection only |\n");
    expect((await one.putBack()).decided).toBe(`Review round 1 ended with \`routing.md\` changed in the worktree since Owlery read the worktree before it; no role writes it at that stage; Owlery put it back; what stood there is kept in Owlery's run folder, at \`taken-back/7/1/files/${ITEM}/routing.md\`.`);
    const none = held();
    none.records.hold();
    rmSync(none.at("routing.md"));
    expect((await none.putBack()).decided).toBe("Review round 1 ended with `routing.md` removed in the worktree since Owlery read the worktree before it; no role writes it at that stage; Owlery put it back.");
    expect([none.reads("routing.md"), readdirSync(none.runDir)]).toEqual([ROUTING, []]);
  });

  it("writes Owlery's text over a link, a folder and a file over the bound, which it says, and leaves what a link leads to", async () => {
    const { base, at, reads, write, records, putBack } = held();
    writeFileSync(join(base, "beside.md"), "beside\n");
    records.hold();
    rmSync(at("decisions.md"));
    symlinkSync(join(base, "beside.md"), at("decisions.md"));
    rmSync(at("routing.md"));
    write("routing.md/in-it.md", "in it\n");
    write("trail/refusals.md", "x".repeat(REPOSITORY_FILE_BYTES + 1));
    const { decided, copy, refused } = await putBack();
    expect([refused, reads("decisions.md"), lstatSync(at("decisions.md")).isFile(), reads("routing.md"), reads("trail/refusals.md"), readFileSync(join(base, "beside.md"), "utf8")]).toEqual([null, RECORD, true, ROUTING, REFUSED, "beside\n"]);
    expect(decided).toContain("`decisions.md` changed in the worktree (decisions.md is a link, and Owlery reads it only as a file of its own), `routing.md` changed in the worktree (routing.md is not a plain file) and `trail/refusals.md` changed in the worktree (refusals.md holds 1048577 bytes, and Owlery reads at most 1048576 of such a file)");
    expect(copy?.paths).toEqual([`${ITEM}/decisions.md`, `${ITEM}/routing.md/in-it.md`, `${ITEM}/trail/refusals.md`]);
  });

  it("writes the records under `trail/` again where a link or a file stands in the folder's place", async () => {
    const { base, at, reads, records, putBack } = held();
    mkdirSync(join(base, "elsewhere"));
    writeFileSync(join(base, "elsewhere", "refusals.md"), REFUSED);
    records.hold();
    rmSync(at("trail"), { recursive: true });
    symlinkSync(join(base, "elsewhere"), at("trail"));
    expect((await putBack()).refused).toBeNull();
    expect([lstatSync(at("trail")).isDirectory(), reads("trail/refusals.md"), readdirSync(join(base, "elsewhere"))]).toEqual([true, REFUSED, ["refusals.md"]]);
  });

  it("copies again what somebody wrote while the copy was made, so the text it writes over is the text it kept", async () => {
    const { reads, runDir, write, records, putBack } = held();
    records.hold();
    write("decisions.md", "first\n");
    // The copy goes by the order of the paths, so these are still to be copied once the first stands in it.
    for (let file = 0; file < 200; file += 1) write(`trail/${String(file)}.md`, "beside it\n");
    const back = putBack();
    const kept = takenBackFolder(runDir, 7)!;
    const copied = (): boolean => existsSync(kept) && readdirSync(kept).some((copy) => existsSync(join(kept, copy, "files", ITEM, "trail")));
    while (!copied()) await new Promise((resolve) => setImmediate(resolve));
    expect(readdirSync(kept)).toEqual([expect.stringMatching(/^part-/u)]);
    write("decisions.md", "second\n");
    const { copy } = await back;
    expect([readFileSync(join(copy!.folder, "files", ITEM, "decisions.md"), "utf8"), reads("decisions.md"), readdirSync(kept)]).toEqual(["second\n", RECORD, ["1"]]);
  });

  it("writes nothing and keeps no copy where the worktree left the work item's branch while the copy was made, which it asks after the copy, and reads the records once more after the answer (#2037)", async () => {
    const left = held();
    left.records.hold();
    left.write("decisions.md", "first\n");
    rmSync(left.at("routing.md"));
    const kept = takenBackFolder(left.runDir, 7)!;
    let copies: string[] = [];
    const away = await left.records.putBack(kept, () => {
      copies = readdirSync(kept);
      return Promise.resolve(false);
    });
    expect([away, copies, readdirSync(kept)]).toEqual([{ edits: [], copy: null, refused: null, elsewhere: true }, ["1"], []]);
    expect([left.reads("decisions.md"), existsSync(left.at("routing.md"))]).toEqual(["first\n", false]);

    const moves = held();
    moves.records.hold();
    moves.write("decisions.md", "first\n");
    let asked = 0;
    // The files of another branch stand once the first answer is on its way, and the second says so.
    const { elsewhere } = await moves.records.putBack(takenBackFolder(moves.runDir, 7), () => {
      asked += 1;
      if (asked === 1) moves.write("decisions.md", "of another branch\n");
      return Promise.resolve(asked === 1);
    });
    expect([elsewhere, asked, moves.reads("decisions.md")]).toEqual([true, 2, "of another branch\n"]);
  });

  it("tells of a record that could not be read before the session and leaves it, since Owlery holds no text of it", async () => {
    const { at, base, worktree, reads, write, records, putBack } = held();
    rmSync(at("decisions.md"));
    symlinkSync(join(base, "nowhere.md"), at("decisions.md"));
    records.hold();
    expect(records.differ()).toBe(false);
    // Found unchanged, the records are held no more, so nothing is an edit until they are held again.
    rmSync(at("decisions.md"));
    expect(records.differ()).toBe(false);
    symlinkSync(join(base, "nowhere.md"), at("decisions.md"));
    records.hold();
    rmSync(at("decisions.md"));
    // A press on what the session put there makes it no text of Owlery's.
    write("decisions.md", withStep(RECORD, { does: "Its own.", how: "By hand.", grounds: "None.", by: "crafter" }));
    writeRecordFile(worktree, at("decisions.md"), RECORD, () => RECORD);
    expect((await putBack()).decided).toContain("; no role writes it at that stage; Owlery could not read `decisions.md` before the stage, so it leaves it as the stage did; what stood there is kept");
    expect(reads("decisions.md")).toBe(RECORD);
  });

  it("says why a record does not stand again, with the others put back: where a link stands in the way of the write, and where a folder above it is one", async () => {
    const { base, at, reads, write, records, putBack } = held();
    records.hold();
    write("decisions.md", "forged\n");
    symlinkSync(join(base, "beside.md"), `${at("decisions.md")}.${String(process.pid)}`);
    write("routing.md", "forged\n");
    const { refused, fails } = await putBack();
    expect([reads("routing.md"), reads("decisions.md")]).toEqual([ROUTING, "forged\n"]);
    expect(refused).toBe(`Owlery writes no record at ${ITEM}/decisions.md: a link stands at ${ITEM}/decisions.md.${String(process.pid)}, which the write goes through`);
    expect(fails).toBe(`the session left \`decisions.md\` changed in the worktree (decision 1 removed, step 2 removed and text outside every block) and \`routing.md\` changed in the worktree, which no role writes at that stage, and Owlery did not put every one back: ${refused!}; what stood there is kept in Owlery's run folder, at \`taken-back/7/1/files\`, each file at its path from the worktree's top. Owlery committed nothing of the stage. Put the records right before you start the chain again: it stops while one of them holds a change no commit holds, and takes what the stage committed as it stands`);
  });

  it("removes nothing through a link in the place of the folder above a record, which it says", async () => {
    const { base, at, records, putBack } = held();
    records.hold();
    mkdirSync(join(base, "beside"));
    writeFileSync(join(base, "beside", "design.md"), "somebody's\n");
    symlinkSync(join(base, "beside"), at("frame"));
    expect((await putBack()).refused).toBe(`Owlery removes nothing at ${ITEM}/frame/design.md: ${ITEM}/frame is a link, and each folder above a record is a folder of the worktree itself`);
    expect(readFileSync(join(base, "beside", "design.md"), "utf8")).toBe("somebody's\n");
  });

  it("puts nothing back where no copy can be made, and says why", async () => {
    const { base, reads, runDir, write, records, putBack } = held();
    records.hold();
    write("routing.md", "forged\n");
    symlinkSync(base, join(runDir, "taken-back"));
    const { fails, copy } = await putBack();
    expect([reads("routing.md"), copy]).toEqual(["forged\n", null]);
    expect(fails).toContain("Owlery could not keep a copy of what stands there, so it put nothing back: ");
  });

  it("names 20 files and blocks and counts the rest", async () => {
    const { at, write, records, putBack } = held();
    records.hold();
    for (let file = 10; file < 35; file += 1) write(`trail/rounds/round-${String(file)}.md`, "forged\n");
    const { decided } = await putBack();
    expect([readdirSync(at("trail/rounds")), decided?.match(/made in the worktree/gu)?.length, decided?.includes(" and 5 more since Owlery")]).toEqual([[], 20, true]);
  });
});

describe("Owlery's own writes while the session runs (S4)", () => {
  const press = (worktree: string, directory: string): void => void writeRecord(worktree, directory, (text) => withStepTaken(text, 2));
  const PRESSED = withStepTaken(RECORD, 2);

  it("stay, with nothing to put back, where the session changed nothing: a press, a routing rewritten and a record made", () => {
    const { worktree, directory, at, records } = held();
    records.hold();
    press(worktree, directory);
    writeRecordFile(worktree, at("routing.md"), "| Route | Review only |\n");
    writeRecordFile(worktree, at("trail/gate.md"), "# Broad gate\n");
    expect(records.differ()).toBe(false);
  });

  it("stay where the session changed the record too, before the press or after it, over the text the session read before it", async () => {
    const session = withDecision(RECORD, FORGED);
    for (const [first, last] of [[session, null], [session, session], [null, session]]) {
      const { worktree, directory, reads, write, records, putBack } = held();
      records.hold();
      if (first !== null) write("decisions.md", first!);
      press(worktree, directory);
      if (last !== null) write("decisions.md", last!);
      expect((await putBack()).refused).toBeNull();
      expect(reads("decisions.md")).toBe(PRESSED);
    }
  });

  it("of `routing.md` stay by the change its writer gives, beside a session's edit of the file", async () => {
    const { worktree, at, reads, write, records, putBack } = held();
    records.hold();
    write("routing.md", `${ROUTING}| Merge | Owlery |\n`);
    const rerouted = (text: string | null): string => (text ?? "").replace("Whole", "Review only");
    writeRecordFile(worktree, at("routing.md"), rerouted(reads("routing.md")), rerouted);
    await putBack();
    expect(reads("routing.md")).toBe(rerouted(ROUTING));
  });

  it("go with the session's text where they changed what the session alone wrote, as a mark on a step it forged", async () => {
    const { worktree, directory, reads, write, records, putBack } = held();
    records.hold();
    write("decisions.md", withStep(RECORD, { does: "Forged.", how: "By hand.", grounds: "None.", by: "crafter" }));
    writeRecord(worktree, directory, (text) => withStepTaken(text, 3));
    expect((await putBack()).decided).toContain("(step 3 added)");
    expect(reads("decisions.md")).toBe(RECORD);
  });

  it("are told to nobody once the records are held no more", async () => {
    const { worktree, directory, reads, write, records, putBack } = held();
    records.hold();
    write("decisions.md", "forged\n");
    await putBack();
    press(worktree, directory);
    expect([records.differ(), reads("decisions.md")]).toEqual([false, PRESSED]);
  });
});

describe("the words that tell of a commit of the session's (H1)", () => {
  const entry = { mode: "100644", blob: "0".repeat(40) };
  /** What a commit of the session's changed of a record, as `session-commits.ts` gives it. */
  const committed = (path: string, became: "made" | "removed" | "changed", more: Partial<PutBack["commits"][number]> = {}): PutBack["commits"][number] => ({ path: `${ITEM}/${path}`, became, texts: null, gives: { path: `${ITEM}/${path}`, entry, left: null }, loose: false, ...more });

  it("name a change of the worktree and of a commit once where the two are one, and each where they are not, with no kept text for a commit's", async () => {
    const { write, records, putBack } = held();
    records.hold();
    const forged = withDecision(RECORD, FORGED);
    write("decisions.md", forged);
    write("routing.md", "forged\n");
    const texts = { before: [RECORD, withStepTaken(RECORD, 2)], after: forged };
    const both = [committed("decisions.md", "changed", { texts }), committed("inspection.md", "made"), committed("routing.md", "removed")];
    expect((await putBack(undefined, both)).decided).toBe("Review round 1 ended with `decisions.md` changed in the worktree and in a commit of the stage (decision 3 added), `inspection.md` made in a commit of the stage and `routing.md` changed in the worktree and removed in a commit of the stage since Owlery read the worktree before it; no role writes them at that stage; Owlery put them back; what stood there is kept in Owlery's run folder, at `taken-back/7/1/files`, each file at its path from the worktree's top.");
  });

  it("read the blocks against the text of Owlery's that the commit is nearest to, and say which change of the worktree's stands there again", async () => {
    const { records, putBack } = held();
    records.hold();
    const texts = { before: [RECORD, withStepTaken(RECORD, 2)], after: withDecision(withStepTaken(RECORD, 2), FORGED) };
    const { decided, copy, fails } = await putBack(undefined, [committed("decisions.md", "changed", { texts }), committed("routing.md", "changed", { loose: true })]);
    expect([decided, copy, fails]).toEqual(["Review round 1 ended with `decisions.md` changed in a commit of the stage (decision 3 added) and `routing.md` changed in a commit of the stage since Owlery read the worktree before it; no role writes them at that stage; Owlery put them back; the change of `routing.md` that stood in the worktree before the stage with no commit stands in the worktree again.", null, null]);
  });
});
