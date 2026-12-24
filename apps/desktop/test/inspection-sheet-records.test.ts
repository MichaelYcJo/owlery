// layer: process
// What the committed records of a work item say for the inspection sheet,
// as the daemon reads them at the branch's head commit: the inspection's record,
// the earlier inspections with what came back on each one's way back, the rounds with their findings, the commit that lapsed a lapsed inspection,
// the refused calls, and each stage the records say ran with the records it
// left; and the commits those records name, which the work
// item's commits mark. Each case commits the records to a temporary
// repository as the daemon's writers write them, and no case starts an
// agent or reaches a remote.
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { refusalsText } from "../src/daemon/chain/answers";
import { type HandedCheck, type HandedComment, batchRecordText } from "../src/daemon/comment-batch";
import { MARKER } from "../src/shared/protocol-repository";
import { backRecords, commitMarks } from "../src/daemon/inspection-sheet-records";
import type { Inspection } from "../src/shared/protocol-chain";
import { withCloses } from "./batch-closes";
import { commitClearedAfterAFix, commitInspection, inspectionWith, roundRecord } from "./chain-roles";
import { type Cleanups, commitAll, head, VERSION, write } from "./chain-work-item";
import { git, temporaryRepository } from "./repositories";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

const NAME = "1795400730-cleared-work";
const DIRECTORY = `agentory/threads/${NAME}`;
const BRANCH = "feat/cleared-work";
const F = "```";
const HEADING = (round: number): string => `# Review round ${String(round)}: ${NAME}`;

/**
 * A repository whose `main` holds the records root, checked out on a branch
 * that adds a source file and then the records of a chain that cleared it
 * (`chain-roles.ts#commitInspection`), with the options that helper takes.
 * `before` commits what the branch holds before the records.
 */
function clearedBranch(options: { inspection?: boolean; verdict?: string; before?: (repo: string) => void } = {}) {
  const made = temporaryRepository();
  cleanups.push(made.remove);
  const repo = made.repo;
  write(repo, "agentory/README.md", `${MARKER}\n\nOwlery keeps the work records of this repository here.\n`);
  const base = commitAll(repo, "chore: add the place for work records");
  git(repo, "checkout", "--quiet", "-b", BRANCH);
  write(repo, "feature.txt", "A greeting\n");
  commitAll(repo, "feat: greet");
  options.before?.(repo);
  const gate = commitInspection(repo, { workItem: NAME, branch: BRANCH, base, ...options });
  const directory = join(repo, DIRECTORY);
  return { repo, base, gate, directory, read: (inspection: Inspection | null) => backRecords(repo, directory, head(repo), inspection), marks: (inspection: Inspection | null) => commitMarks(repo, directory, head(repo), inspection) };
}

/** A lapsed inspection of the commit, with a sentence the module does not read. */
const lapsed = (commit: string): Inspection => ({ state: "lapsed", commit, why: "A sentence of the inspection." });

describe("the records of the inspection sheet", () => {
  it("reads the round records the branch's head commit holds and none the worktree holds alone, each finding with its symptom, its places, its close and its references, and a record with a refused line with its other findings and the count of the lines refused", async () => {
    const { repo, directory, gate, read } = clearedBranch();
    // Round 1's target is the commit of the routing, three below the verdict's.
    const routed = git(repo, "rev-parse", "HEAD~3").trim();
    const round2 = [
      HEADING(2),
      "",
      `${F}iadd`,
      `target: ${gate}, fixes ${gate}..${gate}`,
      F,
      "",
      "## Findings",
      "",
      "### 1. A session that exits before its result line stays working",
      "",
      `${F}iadd`,
      "severity: must",
      "location: `src/daemon/headless.ts:88`, `src/b.ts:3-9`, `src/c.ts`",
      "reopens: round-1#2",
      F,
      "",
      `${F}iadd`,
      "verdict: fixed 86cb04d",
      "answer: The session ends at its exit.",
      F,
      "",
      "### 2. A close the reader refuses",
      "",
      `${F}iadd`,
      "severity: should",
      "location: `src/d.ts`",
      F,
      "",
      `${F}iadd`,
      "verdict: open",
      F,
      "",
      "### 3. A wrong sentence",
      "",
      `${F}iadd`,
      "severity: nit",
      "location: `docs/e.md:4`",
      "regression: round-1",
      F,
      "",
      `${F}iadd`,
      "verdict: deferred #141",
      F,
      "",
      "### 4. Another wrong sentence",
      "",
      `${F}iadd`,
      "severity: nit",
      "location: `docs/e.md:9`",
      "regression: round-1#1",
      F,
      "",
      "## Confirmations",
      "",
      `${F}iadd`,
      "confirms: round-1#1",
      F,
      "",
    ].join("\n");
    write(repo, `${DIRECTORY}/trail/rounds/round-2.md`, round2);
    commitAll(repo, "chore: record review round 2");
    // A third round written and not committed says nothing.
    write(repo, `${DIRECTORY}/trail/rounds/round-3.md`, roundRecord(HEADING(3), `${gate} against main`, [1]));
    expect(git(repo, "status", "--porcelain")).toContain("round-3.md");

    const got = await read(null);
    expect(got.head).toBe(head(repo));
    expect(got.rounds).toEqual([
      { round: 1, target: routed, findings: [], confirms: [], unread: 0 },
      {
        round: 2,
        target: gate,
        findings: [
          {
            number: 1,
            says: "A session that exits before its result line stays working",
            severity: "must",
            places: [
              { path: "src/daemon/headless.ts", lines: "88" },
              { path: "src/b.ts", lines: "3-9" },
              { path: "src/c.ts", lines: null },
            ],
            close: { verdict: "fixed", commit: "86cb04d", home: null, answer: "The session ends at its exit." },
            reopens: { round: 1, finding: 2 },
            regression: null,
          },
          {
            number: 3,
            says: "A wrong sentence",
            severity: "nit",
            places: [{ path: "docs/e.md", lines: "4" }],
            close: { verdict: "deferred", commit: null, home: "#141", answer: null },
            reopens: null,
            regression: { round: 1, finding: null },
          },
          { number: 4, says: "Another wrong sentence", severity: "nit", places: [{ path: "docs/e.md", lines: "9" }], close: null, reopens: null, regression: { round: 1, finding: 1 } },
        ],
        confirms: [{ round: 1, finding: 1 }],
        unread: 1,
      },
    ]);
    expect(directory).toBe(join(repo, DIRECTORY));
  });

  it("reads the inspection's record from the newest verdict block where it is an inspection: the cleared commit, the branch, the base, the item, the gate's commit, the rounds the cleared commit holds, who built, who judged, the model and the rules", async () => {
    const { repo, base, gate, read } = clearedBranch({
      before: (folder) => {
        write(folder, `${DIRECTORY}/trail/rounds/round-2.md`, roundRecord(HEADING(2), `${head(folder)} against main`));
        write(folder, `${DIRECTORY}/trail/rounds/round-3.md`, roundRecord(HEADING(3), `${head(folder)} against main`));
        write(folder, `${DIRECTORY}/trail/rounds/notes.md`, "No round record.\n");
        commitAll(folder, "chore: record two rounds early");
      },
    });
    // A round recorded after the inspection is no round of the record.
    write(repo, `${DIRECTORY}/trail/rounds/round-4.md`, roundRecord(HEADING(4), `${gate}, fixes ${gate}..${gate}`));
    commitAll(repo, "chore: record review round 4");
    const got = await read({ state: "lapsed", commit: gate, why: "A sentence of the inspection." });
    expect(got.record).toEqual({ commit: gate, branch: BRANCH, base: "main", item: NAME, gate, rounds: 3, builtBy: ["the session"], inspectedBy: "s-2", model: "fake", rules: `owlery ${VERSION}` });
    expect(got.rounds.map(({ round }) => round)).toEqual([1, 2, 3, 4]);
    // The row "Base" shows the base's name, without the commit of it the newest verdict's target line holds (S6 of #1948).
    write(repo, `${DIRECTORY}/inspection.md`, inspectionWith(git(repo, "show", `HEAD:${DIRECTORY}/inspection.md`), NAME, 2, `${gate} against main@${base}`));
    commitAll(repo, "chore: record the inspector's verdict");
    expect((await read(null)).record).toEqual(got.record);
  });

  it("gives no record where the newest verdict block is no inspection, where no `inspection.md` stands and where the reader refuses a line of it, and still gives the rounds", async () => {
    const withheld = clearedBranch({ verdict: "withheld reason: The suite failed." });
    const none = clearedBranch({ inspection: false });
    const refused = clearedBranch();
    write(refused.repo, `${DIRECTORY}/inspection.md`, `${git(refused.repo, "show", `HEAD:${DIRECTORY}/inspection.md`)}\n${F}iadd\nVerdict: cleared\n${F}\n`);
    commitAll(refused.repo, "chore: add a block with no target");
    for (const [name, branch] of [
      ["withheld", withheld],
      ["no inspection", none],
      ["refused", refused],
    ] as const) {
      const got = await branch.read(null);
      expect([got.record, got.rounds.map(({ round }) => round)], name).toEqual([null, [1]]);
    }
  });

  it("names the oldest commit on the branch's own line that changes a path that is no closing record, as the commit that lapsed a lapsed inspection, with its subject", async () => {
    // Closing records alone, then a commit that changes a source file and one that changes a closing record and a source file.
    const source = clearedBranch();
    write(source.repo, `${DIRECTORY}/trail/refusals.md`, refusalsText(null, NAME, { kind: "inspection", round: 1, role: "inspector", calls: [] }));
    commitAll(source.repo, "chore: record the refusals");
    expect((await source.read(lapsed(source.gate))).lapsedBy).toBeNull();
    // The work item's `pr.md` and a `pr.<lang>.md` beside it are closing records too (#1189).
    write(source.repo, `${DIRECTORY}/pr.md`, "The report\n");
    write(source.repo, `${DIRECTORY}/pr.ko.md`, "보고\n");
    commitAll(source.repo, "chore: write the pull request's report");
    expect((await source.read(lapsed(source.gate))).lapsedBy).toBeNull();
    write(source.repo, "feature.txt", "A greeting.\n");
    const changed = commitAll(source.repo, "fix: end the greeting");
    write(source.repo, "feature.txt", "A greeting!\n");
    commitAll(source.repo, "fix: end the greeting otherwise");
    expect((await source.read(lapsed(source.gate))).lapsedBy).toEqual({ commit: changed, subject: "fix: end the greeting" });
    // An inspection that holds names none, whatever follows it.
    expect((await source.read({ state: "cleared", commit: source.gate, why: null })).lapsedBy).toBeNull();
    expect((await source.read(null)).lapsedBy).toBeNull();

    // A commit that changes a closing record and a source file together.
    const together = clearedBranch();
    write(together.repo, `${DIRECTORY}/inspection.md`, `${git(together.repo, "show", `HEAD:${DIRECTORY}/inspection.md`)}\nA note.\n`);
    write(together.repo, "feature.txt", "A greeting.\n");
    const both = commitAll(together.repo, "fix: end the greeting and note it");
    expect((await together.read(lapsed(together.gate))).lapsedBy).toEqual({ commit: both, subject: "fix: end the greeting and note it" });

    // A commit that moves a source file, named by both its paths, git's detection of a move kept out.
    const moved = clearedBranch();
    git(moved.repo, "mv", "feature.txt", "greeting.txt");
    const move = commitAll(moved.repo, "refactor: move the greeting");
    expect((await moved.read(lapsed(moved.gate))).lapsedBy).toEqual({ commit: move, subject: "refactor: move the greeting" });

    // A merge of the base is named by its merge commit, and not by the base's own commit.
    const merged = clearedBranch();
    git(merged.repo, "checkout", "--quiet", "main");
    write(merged.repo, "other.txt", "Another file\n");
    commitAll(merged.repo, "feat: another file");
    git(merged.repo, "checkout", "--quiet", BRANCH);
    git(merged.repo, "merge", "--quiet", "--no-edit", "main");
    expect((await merged.read(lapsed(merged.gate))).lapsedBy).toEqual({ commit: head(merged.repo), subject: git(merged.repo, "log", "-1", "--format=%s").trim() });
  });

  it("names a signed commit that lapsed an inspection by its hash alone where the repository's git sets `log.showSignature`, whose check of the signature would stand where the commit opens (round 1, finding 1)", async () => {
    const signed = clearedBranch();
    // An ssh key of the case's own, which signs each commit after the cleared one, and the repository's own setting, never the person's.
    const key = join(signed.repo, "..", "signing-key");
    execFileSync("ssh-keygen", ["-q", "-t", "ed25519", "-N", "", "-C", "test@owlery.invalid", "-f", key]);
    writeFileSync(join(signed.repo, "..", "allowed-signers"), `test@owlery.invalid ${readFileSync(`${key}.pub`, "utf8")}`);
    git(signed.repo, "config", "gpg.format", "ssh");
    git(signed.repo, "config", "user.signingkey", key);
    git(signed.repo, "config", "gpg.ssh.allowedSignersFile", join(signed.repo, "..", "allowed-signers"));
    git(signed.repo, "config", "commit.gpgSign", "true");
    git(signed.repo, "config", "log.showSignature", "true");
    write(signed.repo, "feature.txt", "A greeting.\n");
    const changed = commitAll(signed.repo, "fix: end the greeting");
    // The setting is on: git's own log prints the signature's check.
    expect(git(signed.repo, "log", "-1", "--format=%H", changed)).toContain("Good \"git\" signature");
    expect((await signed.read(lapsed(signed.gate))).lapsedBy).toEqual({ commit: changed, subject: "fix: end the greeting" });
  });

  it("names no commit where the head does not hold the cleared commit, and where the repository holds no commit of the name the inspection gives", async () => {
    const moved = clearedBranch();
    git(moved.repo, "reset", "--quiet", "--hard", "HEAD~4");
    write(moved.repo, "feature.txt", "A greeting, again\n");
    commitAll(moved.repo, "fix: greet again");
    expect((await moved.read(lapsed(moved.gate))).lapsedBy).toBeNull();
    const missing = clearedBranch();
    write(missing.repo, "feature.txt", "A greeting.\n");
    commitAll(missing.repo, "fix: end the greeting");
    expect((await missing.read(lapsed("f".repeat(40)))).lapsedBy).toBeNull();
  });

  it("gives the rounds in the order of their numbers, round 10 after round 2, which the back and a pull request's body list them in", async () => {
    const { repo, gate, read } = clearedBranch();
    for (const round of [10, 2]) write(repo, `${DIRECTORY}/trail/rounds/round-${String(round)}.md`, roundRecord(HEADING(round), `${gate} against main`));
    commitAll(repo, "chore: record review rounds 2 and 10");
    expect((await read(null)).rounds.map((round) => round.round)).toEqual([1, 2, 10]);
  });

  it("reads the refused calls of `trail/refusals.md` as the head holds it, each row's stage and rule, and counts a row whose stage or rule its writer does not write as not read", async () => {
    const { repo, read } = clearedBranch();
    let text = refusalsText(null, NAME, { kind: "build", round: 1, role: "crafter", calls: [{ tool: "Write", action: "write", rule: "outside-worktree" }] });
    text = refusalsText(text, NAME, { kind: "round", round: 1, role: "proofer", calls: [{ tool: "Write", action: "write", rule: "no-write" }, { tool: "Bash", action: "run", rule: "no-command" }] });
    text = refusalsText(text, NAME, { kind: "ruling", round: 1, role: "orchestrator", calls: [{ tool: "Edit", action: "write", rule: "no-write" }] });
    text = refusalsText(text, NAME, { kind: "fix-pass", round: 1, role: "crafter", calls: [{ tool: "Write", action: "write", rule: "outside-worktree" }] });
    text = refusalsText(text, NAME, { kind: "inspection", round: 1, role: "inspector", calls: [{ tool: "Fetch", action: "other", rule: "other" }] });
    text += "| deploy 1 | crafter | Write | writes a file | no-write |\n| round 1 | proofer | Write | writes a file | sometimes |\n";
    write(repo, `${DIRECTORY}/trail/refusals.md`, text);
    commitAll(repo, "chore: record the refusals");
    // A row written and not committed says nothing.
    write(repo, `${DIRECTORY}/trail/refusals.md`, `${text}| round 2 | proofer | Write | writes a file | no-write |\n`);
    const got = await read(null);
    expect([got.refusals, got.unreadRefusals]).toEqual([
      [
        { kind: "build", round: 1, rule: "outside-worktree" },
        { kind: "round", round: 1, rule: "no-write" },
        { kind: "round", round: 1, rule: "no-command" },
        { kind: "ruling", round: 1, rule: "no-write" },
        { kind: "fix-pass", round: 1, rule: "outside-worktree" },
        { kind: "inspection", round: 1, rule: "other" },
      ],
      2,
    ]);
  });

  it("names each stage the head's records say ran, with the paths it left from the work item's directory and the commit its record says it read: the frame's files, its three first, each phase's build by its phase, each round and the fix pass of a round one of whose findings holds a close, the gate and the inspection, and nothing of a file written and not committed (scenario 2)", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const { repo } = made;
    write(repo, "agentory/README.md", `${MARKER}\n\nOwlery keeps the work records of this repository here.\n`);
    const base = commitAll(repo, "chore: add the place for work records");
    git(repo, "checkout", "--quiet", "-b", BRANCH);
    for (const file of ["keep-1.txt", "questions.md", "plan.md", "design.md"]) write(repo, `${DIRECTORY}/frame/${file}`, `The ${file}\n`);
    for (const file of ["phase-10.md", "phase-2.md", "phase-1.md", "notes.md", "phase-0.md", "phase-4.md.orig"]) write(repo, `${DIRECTORY}/trail/phases/${file}`, `# ${file}\n`);
    commitAll(repo, "chore: record the frame and the phases");
    commitClearedAfterAFix(repo, { workItem: NAME, branch: BRANCH, base });
    // The routing, round 1, the fix, the fix pass's close, round 2, the gate's run and the inspection, each in a commit of its own.
    const [routed, passed, gated] = ["HEAD~6", "HEAD~3", "HEAD~2"].map((name) => git(repo, "rev-parse", name).trim());
    write(repo, `${DIRECTORY}/trail/phases/phase-3.md`, "# Phase 3\n");
    write(repo, `${DIRECTORY}/trail/rounds/round-3.md`, roundRecord(HEADING(3), `${gated ?? ""} against main`));
    const got = await backRecords(repo, join(repo, DIRECTORY), head(repo), null);
    expect(got.left).toEqual([
      { kind: "frame", round: null, paths: ["frame/design.md", "frame/plan.md", "frame/questions.md", "frame/keep-1.txt"], read: null },
      { kind: "build", round: 1, paths: ["trail/phases/phase-1.md"], read: null },
      { kind: "build", round: 2, paths: ["trail/phases/phase-2.md"], read: null },
      { kind: "build", round: 10, paths: ["trail/phases/phase-10.md"], read: null },
      { kind: "round", round: 1, paths: ["trail/rounds/round-1.md"], read: routed },
      { kind: "fix-pass", round: 1, paths: ["trail/rounds/round-1.md"], read: null },
      { kind: "round", round: 2, paths: ["trail/rounds/round-2.md"], read: passed },
      { kind: "gate", round: null, paths: ["trail/gate.md"], read: gated },
      { kind: "inspection", round: null, paths: ["inspection.md"], read: gated },
    ]);
    // A head that holds no frame, no phase record and no inspection names none of their stages, and a gate's record whose newest block its reader refuses names the gate with no commit read.
    const bare = clearedBranch({ inspection: false });
    write(bare.repo, `${DIRECTORY}/trail/gate.md`, `${git(bare.repo, "show", `HEAD:${DIRECTORY}/trail/gate.md`)}\n${F}iadd\nrun: no commit\n${F}\n`);
    commitAll(bare.repo, "chore: add a block of the gate's record that its reader refuses");
    expect((await bare.read(null)).left).toEqual([
      { kind: "round", round: 1, paths: ["trail/rounds/round-1.md"], read: git(bare.repo, "rev-parse", "HEAD~3").trim() },
      { kind: "gate", round: null, paths: ["trail/gate.md"], read: null },
    ]);
  });

  it("marks each round's commit whole, where its record writes it short or whole, the commit the gate's newest run names and the newest verdict's commit with its word, in that order, and nothing of a record written and not committed or of a name the repository does not hold", async () => {
    const { repo, gate, marks } = clearedBranch();
    // Round 1's target is the commit of the routing, three below the verdict's.
    const routed = git(repo, "rev-parse", "HEAD~3").trim();
    write(repo, `${DIRECTORY}/trail/rounds/round-2.md`, roundRecord(HEADING(2), `${gate.slice(0, 7)} against main`));
    write(repo, `${DIRECTORY}/trail/rounds/round-3.md`, roundRecord(HEADING(3), "0000000 against main"));
    commitAll(repo, "chore: record review rounds 2 and 3");
    write(repo, `${DIRECTORY}/trail/rounds/round-4.md`, roundRecord(HEADING(4), `${routed} against main`));
    expect(await marks(null)).toEqual([
      { commit: routed, by: "round", round: 1 },
      { commit: gate, by: "round", round: 2 },
      { commit: gate, by: "gate" },
      { commit: gate, by: "verdict", is: "cleared" },
    ]);
  });

  it("marks the newest verdict's commit with each of its words, and no verdict where no `inspection.md` stands or the reader refuses a line of it; and no gate's run where the reader refuses a line of `trail/gate.md`", async () => {
    const withheld = clearedBranch({ verdict: "withheld reason: The suite failed." });
    const undecided = clearedBranch({ verdict: "undecided question: Which greeting stands?" });
    const none = clearedBranch({ inspection: false });
    const refused = clearedBranch();
    write(refused.repo, `${DIRECTORY}/inspection.md`, `${git(refused.repo, "show", `HEAD:${DIRECTORY}/inspection.md`)}\n${F}iadd\nVerdict: cleared\n${F}\n`);
    write(refused.repo, `${DIRECTORY}/trail/gate.md`, `${git(refused.repo, "show", `HEAD:${DIRECTORY}/trail/gate.md`)}\n${F}iadd\nrun: no commit\n${F}\n`);
    commitAll(refused.repo, "chore: add a block of each record that its reader refuses");
    const of = async (branch: ReturnType<typeof clearedBranch>) => (await branch.marks(null)).filter(({ by }) => by !== "round");
    expect(await of(withheld)).toEqual([
      { commit: withheld.gate, by: "gate" },
      { commit: withheld.gate, by: "verdict", is: "withheld" },
    ]);
    expect(await of(undecided)).toEqual([
      { commit: undecided.gate, by: "gate" },
      { commit: undecided.gate, by: "verdict", is: "undecided" },
    ]);
    expect(await of(none)).toEqual([{ commit: none.gate, by: "gate" }]);
    expect(await of(refused)).toEqual([]);
  });

  it("marks the commit that lapsed a lapsed inspection, the one the sheet names, and none where only closing records follow the cleared commit or the inspection holds", async () => {
    const { repo, gate, marks } = clearedBranch();
    const lapses = async (inspection: Inspection | null) => (await marks(inspection)).filter(({ by }) => by === "lapse");
    write(repo, `${DIRECTORY}/trail/refusals.md`, refusalsText(null, NAME, { kind: "inspection", round: 1, role: "inspector", calls: [] }));
    commitAll(repo, "chore: record the refusals");
    expect(await lapses(lapsed(gate))).toEqual([]);
    write(repo, "feature.txt", "A greeting.\n");
    const changed = commitAll(repo, "fix: end the greeting");
    expect(await lapses(lapsed(gate))).toEqual([{ commit: changed, by: "lapse" }]);
    expect(await lapses({ state: "cleared", commit: gate, why: null })).toEqual([]);
    expect(await lapses(null)).toEqual([]);
  });
});

describe("the earlier inspections of the inspection sheet (#66, H3)", () => {
  /** Appends a run to the branch's `inspection.md` with the verdict given, naming the commit given, and commits it as a chain commits a verdict, with the work item's routing trailer. Gives the commit. */
  const appendRun = (repo: string, run: number, target: string, verdict = "cleared"): string => {
    write(repo, `${DIRECTORY}/inspection.md`, inspectionWith(git(repo, "show", `HEAD:${DIRECTORY}/inspection.md`), NAME, run, `${target} against main`, verdict));
    return commitWith(repo, "chore: record the inspector's verdict", `IADD-Routing: ${NAME}`);
  };
  /** Commits everything with the subject and the trailer lines given, none where none is, and gives the commit. */
  const commitWith = (repo: string, subject: string, trailers: string | null): string => {
    git(repo, "add", "--all");
    git(repo, "commit", "--quiet", "-m", subject, ...(trailers === null ? [] : ["-m", trailers]));
    return head(repo);
  };

  it("gives each verdict block before the newest that clears and names a commit the repository holds, the oldest first, with its run, its commit whole, the commit that lapsed it with its subject and whether git reads neither routing trailer in that commit, and the commits from that one on until the next inspection's lapse (acceptance rows 11 and 15)", async () => {
    const made = clearedBranch();
    // A closing record committed by the chain, with its trailer, and then a commit by hand, with none, which lapses run 1: the trailers read are the lapsing commit's own.
    write(made.repo, `${DIRECTORY}/trail/refusals.md`, refusalsText(null, NAME, { kind: "inspection", round: 1, role: "inspector", calls: [] }));
    commitWith(made.repo, "chore: record the refused calls", `IADD-Routing: ${NAME}`);
    write(made.repo, "feature.txt", "A greeting.\n");
    const hand = commitWith(made.repo, "fix: end the greeting", null);
    const run2 = appendRun(made.repo, 2, hand, "withheld reason: The suite failed.");
    // A cleared block whose commit the repository does not hold counts its run and gives no entry.
    const run3 = appendRun(made.repo, 3, "f".repeat(40));
    const run4 = appendRun(made.repo, 4, hand);
    // A commit of a pane's chain on the direct route lapses run 4: its trailer's value names no work item, and the key stands.
    write(made.repo, "other.txt", "Another file\n");
    const routed = commitWith(made.repo, "feat: another file", "IADD-Routing: no work item");
    const run5 = appendRun(made.repo, 5, routed);
    // A commit of an earlier build carries the trailer of its time.
    write(made.repo, "feature.txt", "A greeting!\n");
    const earlierBuild = commitWith(made.repo, "fix: greet louder", `Seal-Routing: ${NAME}`);
    const run6 = appendRun(made.repo, 6, earlierBuild);
    // A commit written under the method's new name carries `AICD-Routing:`, which the daemon reads as it reads the others (S3 of #1426).
    write(made.repo, "feature.txt", "A greeting!!\n");
    const aicdBuild = commitWith(made.repo, "fix: greet louder still", `AICD-Routing: ${NAME}`);
    const run7 = appendRun(made.repo, 7, aicdBuild);
    const got = await made.read({ state: "cleared", commit: aicdBuild, why: null });
    expect(got.earlier).toEqual([
      { run: 1, commit: made.gate, lapsedBy: { commit: hand, subject: "fix: end the greeting", outsideChain: true }, wayBack: [hand, run2, run3, run4], cameBack: [] },
      { run: 4, commit: hand, lapsedBy: { commit: routed, subject: "feat: another file", outsideChain: false }, wayBack: [routed, run5], cameBack: [] },
      { run: 5, commit: routed, lapsedBy: { commit: earlierBuild, subject: "fix: greet louder", outsideChain: false }, wayBack: [earlierBuild, run6], cameBack: [] },
      { run: 6, commit: earlierBuild, lapsedBy: { commit: aicdBuild, subject: "fix: greet louder still", outsideChain: false }, wayBack: [aicdBuild, run7], cameBack: [] },
    ]);
    // The newest block is no earlier inspection, whatever its word.
    appendRun(made.repo, 8, aicdBuild, "withheld reason: The suite failed.");
    expect((await made.read(null)).earlier?.map(({ run }) => run)).toEqual([1, 4, 5, 6, 7]);
  });

  it("gives an earlier inspection no lapse and no commits of its way back where only closing records follow it or the head does not hold its commit, and gives none where one block stands, no `inspection.md` stands or the reader refuses a line of it (acceptance row 11)", async () => {
    const again = clearedBranch();
    appendRun(again.repo, 2, again.gate);
    expect((await again.read(null)).earlier).toEqual([{ run: 1, commit: again.gate, lapsedBy: null, wayBack: [], cameBack: [] }]);
    // A cleared commit of the base after the branch left it, which the head's line does not hold.
    const elsewhere = clearedBranch();
    git(elsewhere.repo, "checkout", "--quiet", "main");
    write(elsewhere.repo, "base.txt", "The base's file\n");
    const based = commitAll(elsewhere.repo, "feat: the base's file");
    git(elsewhere.repo, "checkout", "--quiet", BRANCH);
    write(elsewhere.repo, `${DIRECTORY}/inspection.md`, inspectionWith(null, NAME, 1, `${based} against main`));
    commitAll(elsewhere.repo, "chore: record a verdict of the base's commit");
    appendRun(elsewhere.repo, 2, elsewhere.gate);
    expect((await elsewhere.read(null)).earlier).toEqual([{ run: 1, commit: based, lapsedBy: null, wayBack: [], cameBack: [] }]);
    // A `pr.md` and a `pr.<lang>.md` committed after an earlier run, whose commit a later run cleared, lapse nothing (#1189).
    const reported = clearedBranch();
    write(reported.repo, `${DIRECTORY}/pr.md`, "The report\n");
    write(reported.repo, `${DIRECTORY}/pr.ko.md`, "보고\n");
    const report = commitAll(reported.repo, "chore: write the pull request's report");
    appendRun(reported.repo, 2, report);
    expect((await reported.read(null)).earlier).toEqual([{ run: 1, commit: reported.gate, lapsedBy: null, wayBack: [], cameBack: [] }]);

    expect((await clearedBranch().read(null)).earlier).toEqual([]);
    expect((await clearedBranch({ inspection: false }).read(null)).earlier).toEqual([]);
    const refused = clearedBranch();
    appendRun(refused.repo, 2, refused.gate);
    write(refused.repo, `${DIRECTORY}/inspection.md`, `${git(refused.repo, "show", `HEAD:${DIRECTORY}/inspection.md`)}\n${F}iadd\nVerdict: cleared\n${F}\n`);
    commitAll(refused.repo, "chore: add a block with no target");
    expect((await refused.read(null)).earlier).toEqual([]);
  });

  it("gives an earlier inspection that a later run cleared again before anything lapsed it no lapse and no commits of its way back, so the lapse and its way back are the later run's alone (round 1, finding 2)", async () => {
    const made = clearedBranch();
    // Run 2 clears the commit run 1 cleared, as an inspector run again at a head its records alone moved.
    appendRun(made.repo, 2, made.gate);
    write(made.repo, "feature.txt", "A greeting.\n");
    const hand = commitWith(made.repo, "fix: end the greeting", null);
    write(made.repo, `${DIRECTORY}/trail/rounds/round-2.md`, roundRecord(HEADING(2), `${hand} against main`));
    const round2 = commitWith(made.repo, "chore: record review round 2", `IADD-Routing: ${NAME}`);
    const run3 = appendRun(made.repo, 3, round2);
    expect((await made.read({ state: "cleared", commit: round2, why: null })).earlier).toEqual([
      { run: 1, commit: made.gate, lapsedBy: null, wayBack: [], cameBack: [] },
      { run: 2, commit: made.gate, lapsedBy: { commit: hand, subject: "fix: end the greeting", outsideChain: true }, wayBack: [hand, round2, run3], cameBack: [] },
    ]);

    // A later run that cleared a commit of the base after the branch left it, which the head's line does not hold, cleared the branch nowhere: run 1 keeps its lapse.
    const apart = clearedBranch();
    git(apart.repo, "checkout", "--quiet", "main");
    write(apart.repo, "base.txt", "The base's file\n");
    const based = commitAll(apart.repo, "feat: the base's file");
    git(apart.repo, "checkout", "--quiet", BRANCH);
    appendRun(apart.repo, 2, based);
    write(apart.repo, "feature.txt", "A greeting!\n");
    const byHand = commitWith(apart.repo, "fix: greet louder", null);
    write(apart.repo, `${DIRECTORY}/trail/rounds/round-2.md`, roundRecord(HEADING(2), `${byHand} against main`));
    const reviewed = commitWith(apart.repo, "chore: record review round 2", `IADD-Routing: ${NAME}`);
    const cleared = appendRun(apart.repo, 3, reviewed);
    expect((await apart.read({ state: "cleared", commit: reviewed, why: null })).earlier).toEqual([
      { run: 1, commit: apart.gate, lapsedBy: { commit: byHand, subject: "fix: greet louder", outsideChain: true }, wayBack: [byHand, reviewed, cleared], cameBack: [] },
      { run: 2, commit: based, lapsedBy: null, wayBack: [], cameBack: [] },
    ]);
  });

  it("gives each earlier inspection what came back on its way back: each handed section of the batch records a commit of that way back added, with its close, the commit a fixed close names and the answer a rejected close gives, and none of a batch of another way back (#72, H5, W9)", async () => {
    const made = clearedBranch();
    const AT = "a".repeat(40);
    const records: HandedCheck = { check: { name: "records", head: AT, link: "https://github.com/o/p/actions/runs/7/job/21" } };
    const lee: HandedComment = { event: { kind: "review", author: "lee", bot: false, review: "changes-requested", place: null, url: "https://github.com/o/p/pull/1#pullrequestreview-9" }, text: "Rename it.", hunk: null };
    const batchPath = (batch: number): string => `${DIRECTORY}/trail/comments/batch-${String(batch)}.md`;
    const hand = (batch: number, comments: readonly (HandedCheck | HandedComment)[]): string => {
      write(made.repo, batchPath(batch), batchRecordText({ workItem: NAME, batch, sent: "2026-12-16", head: AT, comments }));
      return commitWith(made.repo, `chore: record the person's line comments, batch ${String(batch)}`, `IADD-Routing: ${NAME}`);
    };
    // Run 1's way back: a batch that hands a failed check and a comment, the fix, and the pass that closes the batch, which run 2 clears.
    const handed = hand(1, [records, lee]);
    write(made.repo, "feature.txt", "A greeting.\n");
    const fix = commitWith(made.repo, "fix: end the greeting", `IADD-Routing: ${NAME}`);
    write(made.repo, batchPath(1), withCloses(git(made.repo, "show", `HEAD:${batchPath(1)}`), [`verdict: fixed ${fix}`, "verdict: rejected\nanswer: The name stands."]));
    const passed = commitWith(made.repo, "chore: record the pass of batch 1", `IADD-Routing: ${NAME}`);
    const run2 = appendRun(made.repo, 2, passed);
    // Run 2's way back: a batch left open, which run 3 clears.
    const second = hand(2, [{ ...records, check: { ...records.check, name: "inspection" } }]);
    const run3 = appendRun(made.repo, 3, second);
    expect((await made.read({ state: "cleared", commit: second, why: null })).earlier).toEqual([
      {
        run: 1,
        commit: made.gate,
        lapsedBy: { commit: handed, subject: "chore: record the person's line comments, batch 1", outsideChain: false },
        wayBack: [handed, fix, passed, run2],
        cameBack: [
          { kind: "check", name: "records", batch: 1, close: "fixed", commit: fix, answer: null },
          { kind: "comment", name: "lee", batch: 1, close: "rejected", commit: null, answer: "The name stands." },
        ],
      },
      { run: 2, commit: passed, lapsedBy: { commit: second, subject: "chore: record the person's line comments, batch 2", outsideChain: false }, wayBack: [second, run3], cameBack: [{ kind: "check", name: "inspection", batch: 2, close: "open", commit: null, answer: null }] },
    ]);
    // A close written after the way back's last commit is read as the head holds it.
    write(made.repo, batchPath(2), withCloses(git(made.repo, "show", `HEAD:${batchPath(2)}`), ["verdict: rejected\nanswer: A runner was missing."]));
    commitWith(made.repo, "chore: record the pass of batch 2", `IADD-Routing: ${NAME}`);
    expect((await made.read(null)).earlier?.[1]?.cameBack).toEqual([{ kind: "check", name: "inspection", batch: 2, close: "rejected", commit: null, answer: "A runner was missing." }]);
  });
});
