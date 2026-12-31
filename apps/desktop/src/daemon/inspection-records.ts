// The text of the two records a chain ends with: the runs of the checks of
// the work item's inspector module, the broad gate's among them, in
// `trail/gate.md`, where each run Owlery writes is one that passed, and the
// inspector's verdicts in `inspection.md` of a work item's directory. This
// module gives each file's text with one run more, reads an inspector's answer
// for its run's section, and reads the blocks both files hold. The pull
// request check reads the same files in Python
// (`pr-check/skills/code-review/scripts/chain_check.py#broad_gate` and
// `#inspection`), and `record-blocks.ts` holds the grammar the two share. An
// inspection is read run by run, through `inspection-runs.ts`.
//
// An inspector writes the lines of a verdict block it can judge: `target:`,
// a `confirms:` line for each finding of the last round record whose close
// it confirmed in place of a verifying round, which its prompt names
// (`chain/step.ts#confirmationsOwed`), and `Verdict:`. Owlery's code writes
// the six it holds exactly, in
// the daemon's chain and in the chain command a pane's session runs
// (`stage-records.ts#recordVerdict`): who built the work, who inspected it,
// the inspecting model, the version of the rules, the workflow the inspected
// commit chooses for the work item, and the inspector module that workflow
// names at that commit, which produced the inspection
// (`workflow-choice.ts#inspectorChoiceAt`). No
// earlier run's section is edited, so the grounds of an earlier verdict stay
// beside its block (docs/architecture.md, "Records are committed to the
// repository").
//
// It reads no file and writes none: the chain reads through
// `repository-file.ts` and writes through `record-writer.ts`. Each refusal is
// thrown as an `Error` whose message is the second half of a sentence, with
// no capital and no full stop, as a `ChainStop`'s is.
import { join } from "node:path";
import { RAN_IN_WORKTREE, namesNothing } from "./gate-where";
import { commentsEnded, readRuns, runHeadings } from "./inspection-runs";
import { gfmLines } from "./markdown-walk";
import { BUILDERS_JOIN, RUN_BLOCK, assemble, builders, field, read, type Block, type Notice } from "./record-blocks";

/** The file of a work item's directory that holds the recorded runs of the checks of its inspector module, the broad gate's among them: each run Owlery writes passed, and a run the plugin's gate wrote may have failed (`Run.failedAtBase`). */
export const GATE_FILE = join("trail", "gate.md");

/** The file of a work item's directory that holds the inspector's verdicts. */
export const INSPECTION_FILE = "inspection.md";

/** The keys of a verdict block that Owlery writes, the daemon in its own chain and the chain command in a pane, in the order they are written. An inspector's block holds none. */
const DAEMONS_KEYS = ["built-by:", "inspected-by:", "model:", "rules:", "workflow:", "inspector:"] as const;

/** A line the reader refuses, at its 1-based line. */
export interface RefusedLine {
  line: number;
  why: string;
}

/** One run of a check of the inspector module: the commit it ran on, the base's commit, the check its block's `check:` line names, or null for a block of the broad gate, which holds none, the files its `on-base:` and `on-base-by-hand:` lines name, and the 1-based lines of its block's opener and closer. */
export interface Run {
  commit: string;
  base: string;
  check: string | null;
  /** The values of the block's `on-base:` and `on-base-by-hand:` lines as written, in that order, joined by `, `: the test files a run the plugin's gate recorded failed in, each of which fails at the base too. Null where the block holds neither line, which records a run that passed, as every block Owlery writes does. */
  failedAtBase: string | null;
  line: number;
  end: number;
}

/** What a gate record holds: its runs in the file's order, the newest last, and each line the reader refuses. Nothing is decided on a notice. */
export interface GateRecord {
  runs: Run[];
  refusals: RefusedLine[];
  notices: Notice[];
}

/**
 * One verdict block of an inspection: the `target:` value as written, the
 * audited commit and the word it names its base by (`readBaseWord`), the value of each `confirms:` line in the
 * block's order, as `round-<N>#<n>`, the verdict's word with the reason of a
 * `withheld` or the question of an `undecided`, each session that built the
 * work, the session that inspected it, the inspecting model, the rules, the
 * workflow and the inspector module that produced it, and the
 * 1-based lines of the block's opener and closer. A block written before the
 * daemon wrote its lines holds no builder and null for the other five.
 */
export interface Verdict {
  target: string;
  commit: string;
  base: string;
  confirms: string[];
  is: "cleared" | "withheld" | "undecided";
  says: string | null;
  builtBy: string[];
  inspectedBy: string | null;
  model: string | null;
  rules: string | null;
  workflow: string | null;
  inspector: string | null;
  line: number;
  end: number;
}

/** A commit's id as the word after `against` on a verdict's `target:` line may hold it: 7 to 40 characters of lower-case hexadecimal. */
const BASE_COMMIT = /^[0-9a-f]{7,40}$/u;

/**
 * The word Owlery writes after `against` on a verdict's `target:` line for
 * the base `name`, whose commit is `commit`, whole: `<name>@<commit>`, so the
 * record holds the commit of the base the inspection was read against. It is
 * `name` alone where that is itself an id of the commit, as where a work
 * item's base is given by a commit, and where the name gives no commit.
 */
export function baseWord(name: string, commit: string | null): string {
  const byCommit = /^[0-9a-f]{4,40}$/iu.test(name) && commit?.startsWith(name.toLowerCase()) === true;
  return commit === null || byCommit ? name : `${name}@${commit}`;
}

/**
 * What the word after `against` on a verdict's `target:` line names: the
 * base's name, and the id of the base's commit the inspection was read
 * against. The id is what follows the word's last `@`, or the whole word
 * where it holds none, and it is null where that is no commit's id
 * (`BASE_COMMIT`), and the name is then the whole word. A word that is an id
 * alone is the name too. Whether the repository holds the commit, and
 * whether the base still does, is `commit-reads.ts#heldCommit`'s.
 */
export function readBaseWord(word: string): { name: string; commit: string | null } {
  const at = word.lastIndexOf("@");
  const id = word.slice(at + 1);
  if (!BASE_COMMIT.test(id)) return { name: word, commit: null };
  return { name: at > 0 ? word.slice(0, at) : word, commit: id };
}

/** What an inspection holds: its verdicts in the file's order, the newest last, and each line the reader refuses. Nothing is decided on a notice. */
export interface InspectionFile {
  verdicts: Verdict[];
  refusals: RefusedLine[];
  notices: Notice[];
}

/** Who built a work item and who inspected it, as the daemon holds them: each building session's name, the inspecting session's id, the model its adapter reported, the version the daemon was given, the workflow's name the inspected commit chooses for the work item, and the name of the inspector module that workflow names there. */
export interface Parties {
  builtBy: readonly string[];
  inspectedBy: string;
  model: string;
  version: string;
  workflow: string;
  inspector: string;
}

/** Reads a gate record's text. */
export function readGate(text: string): GateRecord {
  const got = read(text, [RUN_BLOCK]);
  return {
    runs: got.blocks.map((block) => {
      const run = field(block, "run:");
      const atBase = ["on-base:", "on-base-by-hand:"].flatMap((key) => field(block, key)?.value ?? []);
      return { commit: run?.groups.commit ?? "", base: run?.groups.base ?? "", check: field(block, "check:")?.value ?? null, failedAtBase: atBase.length === 0 ? null : atBase.join(", "), line: block.line, end: block.end };
    }),
    refusals: got.refusals.map(({ line, why }) => ({ line, why })),
    notices: got.notices,
  };
}

function verdictOf(block: Block): Verdict {
  const target = field(block, "target:");
  const said = field(block, "Verdict:")?.value ?? "";
  const reason = /^withheld reason: (.*)$/su.exec(said)?.[1];
  const question = /^undecided question: (.*)$/su.exec(said)?.[1];
  return {
    target: target?.value ?? "",
    commit: target?.groups.commit ?? "",
    base: target?.groups.base ?? "",
    confirms: (block.fields.get("confirms:") ?? []).map(({ value }) => value),
    is: reason !== undefined ? "withheld" : question !== undefined ? "undecided" : "cleared",
    says: reason ?? question ?? null,
    builtBy: builders(block),
    inspectedBy: field(block, "inspected-by:")?.value ?? null,
    model: field(block, "model:")?.value ?? null,
    rules: field(block, "rules:")?.value ?? null,
    workflow: field(block, "workflow:")?.value ?? null,
    inspector: field(block, "inspector:")?.value ?? null,
    line: block.line,
    end: block.end,
  };
}

/** The newest run of the check `check` among a gate record's runs, the newest last: the newest whose `check:` line names it, or, where `check` is null, the newest that holds no `check:` line, which is the broad gate's. Undefined where no run of it stands. */
export function newestRunOf(runs: readonly Run[], check: string | null): Run | undefined {
  return runs.findLast((run) => run.check === check);
}

/** Reads an inspection's text, run by run (`inspection-runs.ts`). */
export function readInspection(text: string): InspectionFile {
  const got = readRuns(text);
  return { verdicts: got.blocks.map(verdictOf), refusals: got.refusals.map(({ line, why }) => ({ line, why })), notices: got.notices };
}

/** The first refusal as the end of a sentence that opens with `what`, or null where the reader refused nothing. */
function refusedAt(refusals: readonly RefusedLine[], what: string): string | null {
  const [first] = refusals;
  return first === undefined ? null : `${what}, line ${String(first.line)}: ${first.why}`;
}

/** The text that stands, ended with a line end where it had none, and one blank line after it. */
function above(stood: string): string {
  return `${stood}${stood.endsWith("\n") ? "" : "\n"}\n`;
}

/**
 * The text of a work item's `trail/gate.md` with one run more: the heading
 * `# Broad gate: <work item>` where no record stands, then what stands,
 * unchanged, then the sentence of an earlier run where one is given
 * (`chain/says.ts#earlierRunSays`), then the notes the run's command left
 * (`gate-folder.ts#gateFolder`) with their ending line ends cut, where any text is
 * left of them, then the paragraph of the processes the run left once its
 * command had ended where one is given (`gate-leftovers.ts#leftParagraph`),
 * then the paragraph of where the check ran, `where` (`gate-where.ts#ranWhere`),
 * and below them one run block that names the head the check
 * passed on against the base's commit, with a `check:` line that names the
 * check where `run.check` names one: a run of the broad gate holds none.
 * `before` is the file as it stands, or null.
 * It throws, saying which, where the reader refuses a line of what stands or
 * of the notes, where the notes hold a run block, where the head or the base
 * is no commit's hash, and where the reader would not read the run below
 * what stands.
 */
export function gateText(before: string | null, workItem: string, run: { head: string; base: string; check?: string | null }, earlier: string | null = null, notes: string | null = null, left: string | null = null, where: string = RAN_IN_WORKTREE): string {
  const refused = refusedAt(before === null ? [] : readGate(before).refusals, `${GATE_FILE} holds a line Owlery cannot read`);
  if (refused !== null) throw new Error(refused);
  const noted = (notes ?? "").replace(/[\r\n]+$/u, "");
  if (noted !== "") {
    const got = readGate(noted);
    const unread = refusedAt(got.refusals, "the notes the broad gate's command left hold a line Owlery cannot read");
    if (unread !== null) throw new Error(unread);
    // A run block among the notes would read as a run the gate passed, which only the exit of Owlery's own run of the command writes.
    const [forged] = got.runs;
    if (forged !== undefined) throw new Error(`the notes the broad gate's command left hold a run block, line ${String(forged.line)}, and Owlery alone writes a run`);
  }
  const text = `${above(before ?? `# Broad gate: ${workItem}\n`)}${earlier === null ? "" : above(earlier)}${noted === "" ? "" : above(noted)}${left === null ? "" : above(left)}${above(where)}${assemble([["run:", `${run.head} against ${run.base}`], ...(run.check == null ? [] : [["check:", run.check] as const])], [RUN_BLOCK])}`;
  // The lines above the run can leave a block in a comment or in a fence that may quote it, and a record the reader refuses is not written.
  const unread = refusedAt(readGate(text).refusals, `the run appended to ${GATE_FILE} would not be read`);
  if (unread !== null) throw new Error(unread);
  return text;
}

/**
 * Whether the newest run of a check of `checks`, the checks of the work
 * item's inspector module, each named as a run's `check` is (null for the
 * broad gate), wrote text above its block in a gate record other than blank
 * lines: the sentence of an earlier run that failed under load, the notes
 * the run's command left and the paragraph of the processes a run left once
 * its command had ended, and a paragraph of where the check ran that names a
 * file that changed at a path git ignores or a stage that was not read. One
 * that names neither is not counted (`gate-where.ts#namesNothing`): it stands
 * above other runs in the same words, so it says nothing of this one. A check's newest run is the one `newestRunOf`
 * picks, and its text stands between that run's block and the run block just
 * above it in the file, whichever check wrote that one, or between the
 * record's start and the block where none stands above it, whose heading
 * `# Broad gate: <work item>` on the first line (`gateText`) is no note. A
 * note above an older block of its check belongs to that older run and is
 * not counted, so a later run of the same check that wrote none lifts the
 * reason an earlier note gave, and a block of another check below the note
 * lifts nothing. A check that has no block, and a check `checks` does not
 * name, wrote none.
 */
export function holdsNotes(text: string, checks: readonly (string | null)[]): boolean {
  const { runs } = readGate(text);
  const lines = text.split("\n");
  return checks.some((check) => {
    const newest = newestRunOf(runs, check);
    if (newest === undefined) return false;
    const from = runs[runs.indexOf(newest) - 1]?.end ?? 0;
    return lines.slice(from, newest.line - 1).some((line, index) => line.trim() !== "" && !namesNothing(line) && !(from === 0 && index === 0 && line.startsWith("# Broad gate:")));
  });
}

/** The heading a run's section of an inspection opens with. */
export function runHeading(run: number): string {
  return `## Run ${String(run)}`;
}

/** The one verdict block of a run's section, which holds none of the six lines Owlery writes: the daemon in its own chain, and the chain command in a pane. It throws, saying which, where a second line of the section is a run's heading, at which the inspection would be cut, where the reader refuses a line, and where the section holds no such block, two, or one with a line Owlery writes. */
function inspectorsBlock(section: string): Block {
  const lines = gfmLines(section);
  const cut = runHeadings(lines).find((index) => index > 0);
  if (cut !== undefined) throw new Error(`its section holds a second heading of a run, \`${lines[cut] ?? ""}\` at line ${String(cut + 1)}, and Owlery begins another run's section at each such line, in a quotation too: write something before it on its line, such as \`>\``);
  const got = readRuns(section);
  const refused = refusedAt(got.refusals, "its section holds a line Owlery cannot read");
  if (refused !== null) throw new Error(refused);
  const [block] = got.blocks;
  if (block === undefined || got.blocks.length > 1) throw new Error(`its section holds ${block === undefined ? "no verdict block" : `${String(got.blocks.length)} verdict blocks`}, and a run's section holds one`);
  const written = DAEMONS_KEYS.find((key) => field(block, key) !== undefined);
  if (written !== undefined) throw new Error(`its verdict block holds a \`${written}\` line, which Owlery writes and an inspector does not`);
  return block;
}

/**
 * The run's section an inspector's answer holds: the answer from its first line
 * that opens with `## Run ` to its end, unchanged but that each comment it
 * leaves open is ended on its own line (`inspection-runs.ts#commentsEnded`),
 * since a comment left open would hold the runs below it. It throws, saying which,
 * where the answer holds no such line, where that heading is not this run's,
 * where the section holds a second heading of a run, where the reader refuses
 * a line of the section, where the section holds no
 * verdict block or more than one, where the block's `target:` line is not
 * the one the prompt gave, where the block holds a line the daemon
 * writes, where a `confirms:` line names no finding of `confirmable`, the
 * findings of the last round record closed `fixed`, and where the verdict
 * reads `cleared` and holds no `confirms:` line for a finding of `owed`, the
 * findings the prompt named as owed a confirmation. A `withheld` or
 * `undecided` verdict may confirm some of them and not others. Each finding
 * is named `round-<N>#<n>`. The first heading decides, as a round record's
 * does (`chain/answers.ts#roundRecordOf`): a section taken from a later
 * heading would leave another run's heading out of the record it was
 * written under.
 */
export function sectionOf(answer: string, given: { run: number; target: string; owed?: readonly string[]; confirmable?: readonly string[] }): string {
  const heading = runHeading(given.run);
  const lines = answer.split("\n");
  const at = lines.findIndex((line) => line.startsWith("## Run "));
  if (at === -1) throw new Error(`its answer holds no section of the inspection: no line of it reads \`${heading}\``);
  const headed = (lines[at] ?? "").replace(/\r$/u, "");
  if (headed !== heading) throw new Error(`its section is headed \`${headed}\`, and the run was given \`${heading}\``);
  const section = commentsEnded(lines.slice(at).join("\n"));
  const block = inspectorsBlock(section);
  const target = field(block, "target:")?.value ?? "";
  if (target !== given.target) throw new Error(`its verdict's target line reads \`${target}\`, and the run was given \`${given.target}\``);
  const verdict = verdictOf(block);
  const stray = verdict.confirms.find((said) => !(given.confirmable ?? []).includes(said));
  if (stray !== undefined) throw new Error(`its verdict block's \`confirms: ${stray}\` line names no finding of the last round record closed \`fixed\`: a \`confirms:\` line names a close the inspector read in place of a verifying round`);
  const unconfirmed = verdict.is === "cleared" ? (given.owed ?? []).filter((owed) => !verdict.confirms.includes(owed)) : [];
  if (unconfirmed.length > 0) throw new Error(`its verdict reads \`cleared\` and holds no \`confirms:\` line for ${unconfirmed.map((owed) => `\`${owed}\``).join(", ")}, which the prompt named as owed a confirmation: a \`cleared\` verdict confirms each, and a finding the inspector does not confirm is named in a \`withheld\` reason`);
  return section;
}

/** Where a 1-based line of a text begins, as GFM ends a line: at LF, CR or CRLF. */
function lineStart(text: string, line: number): number {
  const ends = /\r\n|\r|\n/gu;
  let at = 0;
  for (let passed = 1; passed < line; passed += 1) {
    if (ends.exec(text) === null) return text.length;
    at = ends.lastIndex;
  }
  return at;
}

/**
 * The text of a work item's `inspection.md` with one run's section more: the
 * heading `# Inspection: <work item>` where no inspection stands, then what
 * stands, unchanged but that a comment left open below its last verdict is
 * ended on its own line, and below it the section, changed in its verdict block
 * alone, where the daemon's six lines stand before the closing fence.
 * `before` is the file as it stands, or null, and `section` is what
 * `sectionOf` gave. It throws, saying which, where the reader refuses a line
 * of what stands; where no session is named as having built the work; where
 * the inspecting session is one of them, whatever the verdict reads; where the
 * section does not hold its one block; where the reader would not read the
 * section below what stands; and where the block it reads back does not
 * name the parties as given, as a name that holds a comma or a line end
 * does not.
 */
export function inspectionText(before: string | null, workItem: string, section: string, parties: Parties): string {
  const stood = readInspection(before ?? "");
  const refused = refusedAt(stood.refusals, `${INSPECTION_FILE} holds a line Owlery cannot read`);
  if (refused !== null) throw new Error(refused);
  if (parties.builtBy.length === 0) throw new Error("no session is named as having built the work, and a verdict names one or more");
  if (parties.builtBy.includes(parties.inspectedBy)) throw new Error(`the inspecting session, ${parties.inspectedBy}, is one of the sessions that built the work, and a session that built gives no verdict`);
  const block = inspectorsBlock(section);
  const lines = [`built-by: ${parties.builtBy.join(BUILDERS_JOIN)}`, `inspected-by: ${parties.inspectedBy}`, `model: ${parties.model}`, `rules: owlery ${parties.version}`, `workflow: ${parties.workflow}`, `inspector: ${parties.inspector}`];
  const closer = lineStart(section, block.end);
  const ended = `${section}${/[\r\n]$/u.test(section) ? "" : "\n"}`;
  const text = `${above(commentsEnded(before ?? `# Inspection: ${workItem}\n`))}${ended.slice(0, closer)}${lines.map((line) => `${line}\n`).join("")}${ended.slice(closer)}`;
  const got = readInspection(text);
  const unread = refusedAt(got.refusals, `the section appended to ${INSPECTION_FILE} would not be read`);
  if (unread !== null) throw new Error(unread);
  const newest = got.verdicts.at(-1);
  if (newest === undefined || got.verdicts.length !== stood.verdicts.length + 1) throw new Error(`the section appended to ${INSPECTION_FILE} would not be read as its newest verdict`);
  if (JSON.stringify(newest.builtBy) !== JSON.stringify(parties.builtBy)) {
    throw new Error(`the building sessions do not read back as they were given: \`${parties.builtBy.join("`, `")}\``);
  }
  if (newest.inspectedBy !== parties.inspectedBy || newest.model !== parties.model || newest.rules !== `owlery ${parties.version}` || newest.workflow !== parties.workflow || newest.inspector !== parties.inspector) throw new Error("the inspecting session, its model, the rules, the workflow or the inspector module do not read back as they were given");
  return text;
}
