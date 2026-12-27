// The place for work records in a person's repository, and the pull request
// check beside it: what a repository's main checkout holds of them, what a
// setup would write, and the setup itself, which is the commit Owlery makes
// in a repository at its connection, and the commit that moves the check
// to the app's version once the person read it (docs/architecture.md,
// "Records are committed to the repository"). Git runs with arguments,
// never through a shell: the setup's `git add` and `git commit` through
// `bounded-git.ts#commitRunner`, under its limit, and every other git with
// `bounded-git.ts#execGit`.
import { createHash } from "node:crypto";
import { lstatSync, mkdirSync, readFileSync, readdirSync, rmSync, rmdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { type AcceptedInspectors, type HotfixShown, MARKER, ROOT, ROOT_MARKERS, type RecordsPlace, type RecordsPlan } from "../shared/protocol-repository";
import { FIRST_LIST_VERSION, acceptedInspectors } from "./accepted-inspectors";
import { commitRunner, execGit } from "./bounded-git";
import { fileReadAt } from "./commit-reads";
import { FIRST_PREFIX_VERSION, hotfixPrefix } from "./hotfix-prefix";
import { FIRST_AICD_VERSION } from "./chain/record-names";
import { repositoryFileText } from "./repository-file";

/** The subject of the commit a setup makes. */
export const SUBJECT = "chore: add the place for work records and the pull request check";

/** The subject of the commit that moves the workflow's check to a version of Owlery. */
export function moveSubject(version: string): string {
  return `chore: move the pull request check to Owlery ${version}`;
}
/** The workflow a setup writes, which is the check. */
export const WORKFLOW = ".github/workflows/owlery-inspection.yml";
/** The modes git gives a file: one it cannot run, and one it can. A link and a submodule have other modes. */
const FILE_MODES = ["100644", "100755"];
/**
 * Names a work item's records bear below its directory, `threads/<work-item-id>/`
 * of the root. They are a sample and no list of every record: a stage writes
 * a phase and a round under other numbers, and a later release may add a
 * record.
 */
const RECORDS = ["routing.md", "issue.md", "frame/design.md", "frame/plan.md", "frame/questions.md", "gaps.md", "changelog.md", "pr.md", "decisions.md", "trail/phases/phase-1.md", "trail/rounds/round-1.md", "trail/gate.md", "inspection.md"] as const;

/** What a new root's `README.md` holds. Its first line is the marker. */
function readmeText(): string {
  return [
    MARKER,
    "",
    "Owlery keeps the work records of this repository here, and commits them. The first line of this file is the marker the pull request check reads: leave it as it is.",
    "",
    "- `config.json` holds what this repository says about itself. `Broad gate` is the command that must pass on a commit before it is inspected, or, where `Test runner` names the check on GitHub that runs it, on the pull request's head before Owlery merges. `Commit and pull request language` and `Record language` name the language of commits and of records.",
    "- `threads/<work-item-id>/` holds one work item's records: how it was routed, its design, its review rounds, the broad gate's run, the inspection, and `decisions.md`, the decisions made for it without asking and the questions it was parked with.",
    "",
    `The check runs on every pull request from \`${WORKFLOW}\`. It judges a pull request whose branch a \`routing.md\` under \`threads/\` names, and passes every other one unjudged.`,
    "",
  ].join("\n");
}

/** What a new root's `config.json` holds: the two languages the check asks for, and the broad gate command. */
function configText(command: string): string {
  return `${JSON.stringify({ "Commit and pull request language": "English", "Record language": "English", "Broad gate": command }, null, 2)}\n`;
}

/**
 * Owlery's integration branch, which every release of Owlery is built on and
 * which is never deleted: the branch a workflow's clone step falls back to
 * where no tag of its pinned version stands (`docs/roadmap.md` *Releases and
 * the tracker*).
 */
const INTEGRATION_BRANCH = "release/next";

/**
 * The workflow a setup writes, for a version of Owlery: it fetches the check
 * from Owlery's repository at the tag of that version, and at Owlery's
 * integration branch where no such tag stands, as for a build made between
 * two releases, and runs the check's script under
 * `pr-check/` with `--post`. The job checks out the pull request's head
 * commit, the one the script posts on, and never the merge of it into the base
 * that GitHub prepares, so a change the base gained and the branch has not
 * merged lapses neither the gate's run nor, unless the inspected commit had
 * taken that change back, the inspection. The job's id, `records`, is one
 * check's name on GitHub, and the script posts its verdict as the commit
 * status `inspection`, with the run's token, which the job's permissions let
 * write a commit status. A status stands under no workflow
 * run, so a run that a later event of the pull request cancels hides no
 * verdict. The permissions also let the job write a check, which the check of
 * an earlier release posts its verdict as.
 */
export function workflowText(version: string): string {
  return `# The pull request check of Owlery: a pull request that declares a work item
# carries the records it owes, and a ready one carries a cleared inspection
# at its head. A pull request that declares no work item is not judged.
# The check posts its verdict as the commit status \`inspection\` on the pull
# request's head commit, which an administrator can make required.
# This file fetches the check from Owlery's repository at one release, the
# one named below. That line moves when the file is written again.

name: inspection

on:
  pull_request:
    # A draft made ready and a body edited make no commit, so each is named.
    types: [opened, synchronize, reopened, edited, ready_for_review, converted_to_draft]

concurrency:
  group: \${{ github.workflow }}-\${{ github.event.pull_request.number || github.run_id }}
  cancel-in-progress: true

permissions:
  contents: read
  checks: write
  statuses: write

jobs:
  records:
    runs-on: ubuntu-latest
    steps:
      # The pull request's head commit, which the check posts its verdict on,
      # and never the merge of it into the base that GitHub prepares: a change
      # the base gained after the branch's last run of the gate is the branch's
      # to merge, and a check that read it would refuse the branch for it.
      - uses: actions/checkout@v4
        with:
          ref: \${{ github.event.pull_request.head.sha }}
          fetch-depth: 0 # the check reads the commits since the base branch

      # The version's tag, or Owlery's integration branch where no such tag stands.
      - name: the check, at Owlery ${version}
        shell: bash
        run: |
          git clone --quiet --depth 1 --branch v${version} \\
            https://github.com/MichaelYcJo/owlery.git "$RUNNER_TEMP/owlery" \\
          || git clone --quiet --depth 1 --branch ${INTEGRATION_BRANCH} \\
            https://github.com/MichaelYcJo/owlery.git "$RUNNER_TEMP/owlery"

      - name: a declared work item carries the records it owes
        shell: bash
        env:
          GITHUB_TOKEN: \${{ github.token }}
        run: |
          python3 "$RUNNER_TEMP/owlery/pr-check/skills/code-review/scripts/chain_check.py" \\
            --baseline "origin/\${{ github.base_ref }}" \\
            --post
`;
}

/**
 * The version of Owlery a workflow's clone step fetches the check at: the one
 * version every tag's line, `--branch v<version> \`, names, where the text
 * also holds a fallback line. A fallback line is the one `workflowText`
 * writes, `--branch release/next \`, or the one a build before issue #1122
 * wrote, `--branch release/v<version> \`, which has to name that same
 * version on each such line. Null where no tag's line or no fallback line
 * stands, where the lines name different versions, and for no text. Nothing
 * guesses the version of a step a person rewrote.
 */
export function pinnedVersion(text: string | null): string | null {
  if (text === null) return null;
  const named = (pattern: RegExp): string[] => [...text.matchAll(pattern)].map((match) => match[1] ?? "");
  const [tags, numbered] = [named(/--branch v([^\s\\]+) \\$/gmu), named(/--branch release\/v([^\s\\]+) \\$/gmu)];
  const integration = new RegExp(`--branch ${INTEGRATION_BRANCH} \\\\$`, "mu").test(text);
  const [first] = tags;
  if (first === undefined || (numbered.length === 0 && !integration)) return null;
  return [...tags, ...numbered].every((version) => version === first) ? first : null;
}

/** A version's three numbers and whether a suffix follows them, or null where the text is no version: three numbers joined by dots, and an optional suffix that starts at `-`. */
function versionParts(version: string): { numbers: number[]; suffixed: boolean } | null {
  const match = /^(\d+)\.(\d+)\.(\d+)(-.*)?$/u.exec(version);
  if (match === null) return null;
  return { numbers: [match[1], match[2], match[3]].map(Number), suffixed: match[4] !== undefined };
}

/**
 * Whether the version `a` is older than `b`: its first number that differs
 * is smaller, or the numbers are equal and only `a` carries a suffix. A
 * text that is no version is older than none, and none is older than it;
 * two versions of equal numbers that both carry a suffix are neither older.
 */
export function olderVersion(a: string, b: string): boolean {
  const [older, newer] = [versionParts(a), versionParts(b)];
  if (older === null || newer === null) return false;
  for (const [at, number] of older.numbers.entries()) {
    const other = newer.numbers[at] ?? 0;
    if (number !== other) return number < other;
  }
  return older.suffixed && !newer.suffixed;
}

/** The first version of Owlery whose pull request check takes `# What AICD keeps in agentory/` as a records root's first line, beside the line every version takes, spelt apart from `MARKER`. */
export const FIRST_AICD_ROOT_VERSION = "0.10.2";
const EVERY_CHECK_TAKES = "# What IADD keeps in agentory/";

/** Whether the pull request check of Owlery `version` takes a `README.md` that opens with `line` as a records root's: the IADD line at every version, and each line of `ROOT_MARKERS` from `FIRST_AICD_ROOT_VERSION` on. */
export function checkTakesRoot(version: string, line: string): boolean {
  return line === EVERY_CHECK_TAKES || (ROOT_MARKERS.includes(line) && !olderVersion(version, FIRST_AICD_ROOT_VERSION));
}

/** Whether anything stands at a path of the repository, a link that leads nowhere among it. */
function stands(folder: string, path: string): boolean {
  try {
    lstatSync(join(folder, path));
    return true;
  } catch {
    return false;
  }
}

/** A file's text, or null where it is not read: where none stands, and where `repositoryFileText` refuses what stands, which is what is no plain file and a file over its bound. A link is followed, so a root behind one is seen and the plan can refuse it. */
function textOf(file: string): string | null {
  try {
    return repositoryFileText(file, "followed");
  } catch {
    return null;
  }
}

/** The first line of a text, its line end taken off, as `pr-check/lib/optin.py` reads a root's `README.md`, or null for no text. */
function firstLine(text: string | null): string | null {
  return text?.split("\n", 1)[0]?.replace(/\r+$/, "") ?? null;
}

/** Whether a `README.md` of that text is a records root's: its first line is one of `ROOT_MARKERS`. Null is a file that does not stand. */
export function opensWithMarker(text: string | null): boolean {
  const first = firstLine(text);
  return first !== null && ROOT_MARKERS.includes(first);
}

/** The root that stands in a working tree: `agentory` where its `README.md` is a root's, and null where it is not. */
export function rootOf(folder: string): string | null {
  return opensWithMarker(textOf(join(folder, ROOT, "README.md"))) ? ROOT : null;
}

/** Whether a commit holds no records root: its `README.md` there does not open with a marker, or does not stand. A read git fails says false, which the log then says, so a branch is said to hold none only where git answered. */
export async function rootlessAt(folder: string, commit: string): Promise<boolean> {
  try {
    return !opensWithMarker(await fileReadAt(folder, commit, `${ROOT}/README.md`));
  } catch (error) {
    console.error(`whether ${commit} of ${folder} holds a records root was not read: ${error instanceof Error ? error.message : String(error)}`);
    return false;
  }
}

/** The workflow that stands in a working tree: Owlery's, or null where it does not. */
function checkOf(folder: string): string | null {
  return stands(folder, WORKFLOW) ? WORKFLOW : null;
}

/**
 * Whether a folder is on the owl chain: Owlery's workflow stands in it,
 * committed or not. A Claude Code pane that opens in such a folder carries
 * the chain (`pane-chain.ts#carriedIn`). A folder with no such workflow, or that does
 * not stand, is on none of Owlery's. The folder is read as it stands at the call, and nothing of it
 * is kept.
 */
export function onOwlChain(folder: string): boolean {
  return stands(folder, WORKFLOW);
}

/**
 * What the repository's main checkout holds of the records place, read from
 * its working tree, committed or not. Git is not asked, and a folder that
 * holds none of it, or does not stand, gives null six times. The older
 * check is the version `pinnedVersion` reads in Owlery's workflow where it
 * is older than `version`, the daemon's own, and null where no version is
 * given and for a workflow whose version is not read. The inspectors are
 * what the root's `config.json` says under `Accepted inspectors`
 * (`accepted-inspectors.ts#acceptedInspectors`), as the window shows them,
 * and so is the prefix under `Hotfix prefix` (`hotfix-prefix.ts#hotfixPrefix`).
 */
export function readRecordsPlace(folder: string, version?: string): RecordsPlace {
  const root = rootOf(folder);
  const configText = root === null ? null : textOf(join(folder, root, "config.json"));
  const value = configFrom(configText)?.["Broad gate"];
  const check = checkOf(folder);
  const pinned = version === undefined ? null : pinnedVersion(textOf(join(folder, WORKFLOW)));
  return { root, check, broadGate: typeof value === "string" ? value : null, olderCheck: pinned !== null && version !== undefined && olderVersion(pinned, version) ? pinned : null, inspectors: root === null ? null : shownInspectors(configText), hotfix: root === null ? null : shownPrefix(configText) };
}

/** What the window is sent of the hotfix prefix a text of `config.json` holds: the reader's answer without which case of a value that does not read it is, which no window reads. */
function shownPrefix(configText: string | null): HotfixShown {
  const read = hotfixPrefix(configText);
  return read.is === "unread" ? { is: "unread", says: read.says } : read;
}

/** What the window is sent of the list of accepted inspectors a text of `config.json` holds: the reader's answer without which case of a list that does not read it is, which no window reads. */
function shownInspectors(configText: string | null): AcceptedInspectors {
  const list = acceptedInspectors(configText);
  return list.is === "unread" ? { is: "unread", says: list.says } : list;
}

/** The text of the records root's `config.json` in a working tree, committed or not, or null where the folder holds no records root or the root no such file. */
export function configTextOf(folder: string): string | null {
  const root = rootOf(folder);
  return root === null ? null : textOf(join(folder, root, "config.json"));
}

/**
 * The heavy commands a working tree's records root names in its
 * `config.json` under `Heavy commands`, each by its name with its command
 * line, read as `readRecordsPlace` reads the root. A value that is no object
 * names none, and an entry whose value is no text or is empty names nothing.
 * The broad gate is heavy whether or not it is named here, and the chain
 * asks for its turn itself (`machine-turns.ts`).
 */
export function readHeavyCommands(folder: string): Record<string, string> {
  const root = rootOf(folder);
  return root === null ? {} : heavyCommandsIn(folder, root);
}

/** The heavy commands `config.json` of the root at `root` in a working tree names, read as `readHeavyCommands` reads its root's: `records-migration.ts` reads a root in the earlier form's with it. */
export function heavyCommandsIn(folder: string, root: string): Record<string, string> {
  return heavyCommandsFrom(textOf(join(folder, root, "config.json")));
}

/** The JSON object a text of a records root's `config.json` holds, read past a byte order mark an editor wrote, or null where the text is null or holds no JSON object. */
export function configFrom(configText: string | null): Record<string, unknown> | null {
  if (configText === null) return null;
  try {
    const config = JSON.parse(configText.replace(/^\uFEFF/u, "")) as unknown;
    return typeof config === "object" && config !== null && !Array.isArray(config) ? (config as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

/** The heavy commands the text of a records root's `config.json` names under `Heavy commands`, each by its name with its command line, as `readHeavyCommands` reads them: none where the text holds no JSON object or the value is no object, and nothing for an entry that holds no text or an empty one. */
export function heavyCommandsFrom(configText: string | null): Record<string, string> {
  const value = configFrom(configText)?.["Heavy commands"];
  if (typeof value !== "object" || value === null || Array.isArray(value)) return {};
  return Object.fromEntries(Object.entries(value as Record<string, unknown>).filter((entry): entry is [string, string] => typeof entry[1] === "string" && entry[1].trim() !== ""));
}

/** The key of a records root's `config.json` that names each check's input, and its entry that names the broad gate's. The pull request check reads the same two (`pr-check/lib/config.py#CHECK_INPUTS_KEY`). */
export const CHECK_INPUTS_KEY = "Check inputs";
export const GATE_INPUT_KEY = "Broad gate";

/** The broad gate's input as a reader takes it: the git pathspecs it hands git after `--`, and why the declaration was not read, or null where it was read or none stands. */
export interface GateInput {
  pathspecs: string[];
  unread: string | null;
}

/** The broad gate's input where the records root declares none, or declares one that does not read: every path outside the work item's directory, a folder from the repository's top. */
export function defaultGateInput(directory: string): string[] {
  return [`:(top,exclude,literal)${directory.split("\\").join("/").replace(/\/+$/u, "")}`];
}

/** The JSON name of a parsed value's type, as a sentence of `gateInputOf` names it. */
function jsonType(value: unknown): string {
  if (Array.isArray(value)) return "array";
  if (value === null) return "null";
  return typeof value === "object" ? "object" : typeof value === "number" ? "number" : typeof value === "boolean" ? "boolean" : "string";
}

/**
 * The input of a check that the text of a records root's `config.json`
 * names for the work item whose directory is `directory`, from the
 * repository's top: the list of git pathspecs that the entry `entry` of
 * `Check inputs` holds, as written, the entry `Broad gate` for the broad
 * gate and the name of its `Heavy commands` entry for another check of the
 * inspector module (`gate-checks.ts#checkInputOf`). Where the text is null,
 * the key is absent or its object holds no such entry, the input is
 * `defaultGateInput`'s, with nothing unread. Where the text is no JSON
 * object, `Check inputs` holds no object, or the entry holds no list of
 * pathspecs each a text that is not white space alone, it is
 * `defaultGateInput`'s too, and `unread` says which value was not read, as
 * the pull request check says it (`pr-check/lib/config.py#gate_input`). It
 * matches no path itself: the caller hands the pathspecs to git, and takes
 * `defaultGateInput`'s where git refuses one.
 */
export function gateInputOf(configText: string | null, directory: string, entry: string = GATE_INPUT_KEY): GateInput {
  const fallback = (unread: string | null): GateInput => ({ pathspecs: defaultGateInput(directory), unread });
  if (configText === null) return fallback(null);
  const config = configFrom(configText);
  if (config === null) return fallback("config.json does not read as one JSON object");
  if (!(CHECK_INPUTS_KEY in config)) return fallback(null);
  const inputs = config[CHECK_INPUTS_KEY];
  if (typeof inputs !== "object" || inputs === null || Array.isArray(inputs)) return fallback(`\`${CHECK_INPUTS_KEY}\` holds a JSON ${jsonType(inputs)}, and its value is an object`);
  if (!Object.hasOwn(inputs, entry)) return fallback(null);
  const listed = (inputs as Record<string, unknown>)[entry];
  if (!pathspecList(listed)) return fallback(`\`${entry}\` of \`${CHECK_INPUTS_KEY}\` holds no list of git pathspecs, each a text that is not white space alone`);
  return { pathspecs: [...listed], unread: null };
}

/** Whether an entry of `Check inputs` holds a list of git pathspecs, each a text that is not white space alone, as `gateInputOf` reads the broad gate's. */
function pathspecList(value: unknown): value is string[] {
  return Array.isArray(value) && value.length > 0 && value.every((spec): spec is string => typeof spec === "string" && spec.trim() !== "");
}

/** One heavy command's input as `heavyInputsOf` reads it: the command's name, the git pathspecs its entry of `Check inputs` holds, as written, and null with why the entry was not read where it holds no list of them. */
export interface HeavyInput {
  name: string;
  pathspecs: string[] | null;
  unread: string | null;
}

/**
 * The input of each heavy command that the text of a records root's
 * `config.json` names in `Check inputs`, in the entries' order: each entry
 * whose key `heavy`, the commands of `Heavy commands`, names, with its git
 * pathspecs as written, and with null and the sentence that says so where
 * it holds no list of pathspecs each a text that is not white space alone,
 * so its caller takes every path outside the work item's directory in its
 * place. `unread` holds a sentence for each entry whose key is neither
 * `Broad gate` nor a heavy command's name, which no command takes, and for
 * a text that holds no JSON object or a `Check inputs` that holds no
 * object, which then names no input. A null text, and a text with no
 * `Check inputs`, name none and leave nothing unread. It matches no path
 * itself: the caller hands the pathspecs to git.
 */
export function heavyInputsOf(configText: string | null, heavy: Readonly<Record<string, string>>): { inputs: HeavyInput[]; unread: string[] } {
  if (configText === null) return { inputs: [], unread: [] };
  const config = configFrom(configText);
  if (config === null) return { inputs: [], unread: ["config.json does not read as one JSON object"] };
  if (!(CHECK_INPUTS_KEY in config)) return { inputs: [], unread: [] };
  const entries = config[CHECK_INPUTS_KEY];
  if (typeof entries !== "object" || entries === null || Array.isArray(entries)) return { inputs: [], unread: [`\`${CHECK_INPUTS_KEY}\` holds a JSON ${jsonType(entries)}, and its value is an object`] };
  const inputs: HeavyInput[] = [];
  const unread: string[] = [];
  for (const [name, value] of Object.entries(entries as Record<string, unknown>)) {
    if (name === GATE_INPUT_KEY) continue;
    if (!Object.hasOwn(heavy, name)) unread.push(`\`${name}\` of \`${CHECK_INPUTS_KEY}\` names neither \`${GATE_INPUT_KEY}\` nor a command of \`Heavy commands\`, so no command takes its paths`);
    else if (pathspecList(value)) inputs.push({ name, pathspecs: [...value], unread: null });
    else inputs.push({ name, pathspecs: null, unread: `\`${name}\` of \`${CHECK_INPUTS_KEY}\` holds no list of git pathspecs, each a text that is not white space alone` });
  }
  return { inputs, unread };
}

/** The key of a records root's `config.json` that names the command which lists the test files reading given paths (`build-stages.ts#heavyRunsOf`). */
export const TESTS_READING_KEY = "Tests reading paths";

/** The key of a records root's `config.json` that names the command of the checks that read the repository's whole tree in seconds, which a crafter runs before it hands back (`build-stages.ts#heavyRunsOf`). The AgenticSeal plugin reads the same spelling, so a repository both run in names its checks once. */
export const FAST_CHECKS_KEY = "Fast checks";

/**
 * The command line a key of the text of a records root's `config.json`
 * names, or the sentence that says its value is no text that is not white
 * space alone. Null where the text is null, holds no JSON object, or holds
 * no such key: the repository names no such command.
 */
function commandLineOf(configText: string | null, key: string): { command: string } | { unread: string } | null {
  const config = configFrom(configText);
  if (config === null || !(key in config)) return null;
  const command = config[key];
  return typeof command === "string" && command.trim() !== "" ? { command } : { unread: `\`${key}\` holds no command line, a text that is not white space alone` };
}

/** The command line of `Tests reading paths`, read as `commandLineOf` reads a key. */
export function testsReadingOf(configText: string | null): { command: string } | { unread: string } | null {
  return commandLineOf(configText, TESTS_READING_KEY);
}

/** The command line of `Fast checks`, read as `commandLineOf` reads a key. */
export function fastChecksOf(configText: string | null): { command: string } | { unread: string } | null {
  return commandLineOf(configText, FAST_CHECKS_KEY);
}

/**
 * A command the repository's own `package.json` names as its likely broad
 * gate: its `check` script, or its `test` script where it has no `check`,
 * run by the package manager whose lock file stands at the top, and by npm
 * where none does. Null where the file does not stand, is no JSON, or holds
 * neither script. It is a proposal a person reads and changes, and decides
 * nothing.
 */
export function proposedBroadGate(folder: string): string | null {
  let scripts: unknown;
  try {
    scripts = (JSON.parse(textOf(join(folder, "package.json")) ?? "null") as { scripts?: unknown } | null)?.scripts;
  } catch {
    return null;
  }
  if (typeof scripts !== "object" || scripts === null) return null;
  const script = ["check", "test"].find((name) => typeof (scripts as Record<string, unknown>)[name] === "string");
  if (script === undefined) return null;
  const manager = [
    ["pnpm-lock.yaml", "pnpm"],
    ["yarn.lock", "yarn"],
    ["bun.lock", "bun"],
    ["bun.lockb", "bun"],
  ].find(([lock = ""]) => stands(folder, lock))?.[1];
  return `${manager ?? "npm"} run ${script}`;
}

/** Runs git in a folder, and gives its exit code with what it printed. It rejects only where git could not be started. */
export function git(cwd: string, args: string[]): Promise<{ code: number; stdout: string; stderr: string }> {
  return new Promise((resolve, reject) => {
    execGit(args, { cwd, encoding: "utf8", maxBuffer: 16 * 1024 * 1024 }, (error, stdout, stderr) => {
      if (error && typeof error.code !== "number") reject(error);
      else resolve({ code: error ? (error.code as number) : 0, stdout, stderr });
    });
  });
}

/**
 * What git lists at or below the root's name and `.github`: each file,
 * link and submodule by its path, with its mode. `args` is the listing, of
 * a commit's tree or of the index, and each prints a mode, more, a tab and
 * the path, with a NUL after each entry. A folder has no entry of its own.
 */
async function listed(folder: string, args: string[]): Promise<Map<string, string>> {
  const list = await git(folder, [...args, "--", ROOT, ".github"]);
  if (list.code !== 0) throw new Error(list.stderr.trim() || "git could not list what it holds of the records place");
  const held = new Map<string, string>();
  for (const entry of list.stdout.split("\0")) {
    const tab = entry.indexOf("\t");
    if (tab !== -1) held.set(entry.slice(tab + 1), entry.slice(0, entry.indexOf(" ")));
  }
  return held;
}

/** The paths among those given that git ignores. Git prints each one, and exits 1 where it ignores none. It throws with git's words where git cannot say. */
async function ignoredAmong(folder: string, paths: readonly string[]): Promise<string[]> {
  if (paths.length === 0) return [];
  const ignored = await git(folder, ["check-ignore", "--", ...paths]);
  if (ignored.code !== 0 && ignored.code !== 1) throw new Error(ignored.stderr.trim() || "git could not say whether it ignores the paths of the records place");
  return ignored.stdout.split("\n").filter((path) => path !== "");
}

/** Whether something other than a folder stands at a path of the repository: a file, or a link, which is not followed. */
function standsAsNoFolder(folder: string, path: string): boolean {
  try {
    return !lstatSync(join(folder, path)).isDirectory();
  } catch {
    return false;
  }
}

/** Whether a file stands at a path of the repository. A link is not followed, and is none. */
function standsAsFile(folder: string, path: string): boolean {
  try {
    return lstatSync(join(folder, path)).isFile();
  } catch {
    return false;
  }
}

/** The names in a sentence: one, two with "and", or more with commas and "and". */
function named(names: readonly string[]): string {
  return names.length < 3 ? names.join(" and ") : `${names.slice(0, -1).join(", ")} and ${names.at(-1) ?? ""}`;
}

/**
 * Whether the working tree shows something at a path under exactly that
 * name, a link among it, as a reader of the tree finds it: each name is
 * looked up in its folder's listing, so a link or a submodule above the
 * path is read through, and a name that differs only in the case of its
 * letters is another name on every disk.
 */
function shows(folder: string, path: string): boolean {
  let at = folder;
  for (const name of path.split("/")) {
    try {
      if (!readdirSync(at).includes(name)) return false;
    } catch {
      return false;
    }
    at = join(at, name);
  }
  return true;
}

/**
 * What a setup of the records place in a repository would write and commit,
 * with `broadGate` as the command of a new `config.json`. Nothing is
 * written.
 *
 * The plan is made from the commit the checkout stands at and from nothing
 * else, because that is what a clone and the check on GitHub get. A
 * repository with no commit is planned as one that holds nothing. The root
 * is kept where the commit holds its `README.md` as a file that opens with
 * the marker, with its `config.json` where the commit holds one. A new root
 * is planned where the commit holds nothing at or below its name. The workflow is kept where
 * the commit holds it as a file and the plan does not move its check, and
 * planned where the commit holds none.
 *
 * Where the commit holds Owlery's workflow as a file, the version
 * `pinnedVersion` reads in the commit's text of it is older than `version`,
 * and the plan writes no other file, the plan moves the check: the
 * workflow's entry carries `workflowText(version)`, the plan carries `move`
 * with both versions, and the subject is `moveSubject(version)`. A plan that
 * creates the root moves the workflow so too where the check of that
 * version does not take `MARKER` as a root's first line
 * (`checkTakesRoot`), in the setup's commit and under its subject. The
 * moved workflow is compared below as a kept file.
 *
 * The checkout then has to hold the place as the commit does, since the
 * setup writes into the checkout and the daemon reads the place from it.
 * What is compared is what the plan keeps or writes and what the daemon
 * reads. The plan's files, Owlery's workflow and every path below a new
 * root differ where git's status reports them, changed, removed, staged,
 * untracked or ignored. A kept file also differs where no file stands at
 * its path in the checkout, which status does not report of a sparse
 * checkout, and where its text there, hashed as git would store it, is not
 * the commit's: status reports no change of a path it is told not to look
 * at, by the skip-worktree or the assume-unchanged flag of its index
 * entry. The root's `README.md` where the plan neither keeps nor writes it
 * is the project's own, and the daemon reads one thing of it, whether it
 * opens with the marker: it differs where the checkout's text or the
 * index's answers that otherwise than the commit's, and no other edit of it
 * does.
 *
 * The plan is `blocked` by the first of these that holds: the commit holds
 * something of the project's own at the root's name; git ignores a
 * file of the plan; git ignores the folder `threads/` of the root or one of
 * the sample of record paths below it; something other than a folder is at
 * `threads` of the root, where each work item's records go, in the
 * checkout, the index or the commit; something other than a folder is at a
 * folder above a path the setup creates, in the same three; the disk finds a
 * path the setup needs under the same name in other letters; the commit
 * holds a link, a submodule or a folder at a path the setup creates; the
 * checkout differs from the commit as above, and each such path is named;
 * the plan writes a file and no branch is checked out. Where none of them
 * holds and git could not say whether it ignores a record path, no plan is
 * made: this throws with git's words.
 * The stamp is made of the commit the checkout stands at, the branch and
 * the files, so it is another once a commit lands, the branch changes, the
 * command is another or a move is to another version.
 */
export async function planRecords(folder: string, broadGate: string, version: string): Promise<RecordsPlan> {
  const inside = await git(folder, ["rev-parse", "--is-inside-work-tree"]);
  if (inside.code !== 0 || inside.stdout.trim() !== "true") throw new Error(inside.stderr.trim() || `${folder} is no checkout of a repository`);
  const [atHead, onBranch] = await Promise.all([git(folder, ["rev-parse", "--verify", "--quiet", "HEAD"]), git(folder, ["symbolic-ref", "--quiet", "--short", "HEAD"])]);
  const head = atHead.code === 0 ? atHead.stdout.trim() : null;
  const branch = onBranch.code === 0 ? onBranch.stdout.trim() : null;

  const [inCommit, inIndex] = await Promise.all([head === null ? new Map<string, string>() : listed(folder, ["ls-tree", "-r", "-z", head]), listed(folder, ["ls-files", "--cached", "--stage", "-z"])]);
  /** Whether the commit holds a file at the path. A link and a submodule are none. */
  const holdsFile = (path: string): boolean => FILE_MODES.includes(inCommit.get(path) ?? "");
  /** Whether the commit holds anything at the path or below it: a file, a link, a submodule or a folder. */
  const holds = (path: string): boolean => [...inCommit.keys()].some((held) => held === path || held.startsWith(`${path}/`));
  /** The commit's text of a file it holds, as git stores it, or null where it holds no file there. */
  const committed = async (path: string): Promise<string | null> => {
    if (head === null || !holdsFile(path)) return null;
    const blob = await git(folder, ["cat-file", "blob", `${head}:${path}`]);
    if (blob.code !== 0) throw new Error(blob.stderr.trim() || `git could not read ${path} of the commit`);
    return blob.stdout;
  };

  const readmes = [`${ROOT}/README.md`];
  const readme = await committed(`${ROOT}/README.md`);
  const kept = opensWithMarker(readme) ? ROOT : null;
  const root = kept ?? (holds(ROOT) ? null : ROOT);
  const check = holdsFile(WORKFLOW) ? WORKFLOW : null;
  const files: RecordsPlan["files"] = [];
  if (root !== null) {
    files.push({ path: `${root}/README.md`, text: kept === null ? readmeText() : null });
    files.push({ path: `${root}/config.json`, text: holdsFile(`${root}/config.json`) ? null : configText(broadGate.trim()) });
  }
  // The move: where the commit's text of Owlery's workflow pins an older version than this one, and the plan writes no file of the setup or creates the root under a check that does not take the line it writes, the workflow is written whole for this version.
  const pinned = root !== null && check === WORKFLOW ? pinnedVersion(await committed(WORKFLOW)) : null;
  const line = (kept === null ? null : firstLine(readme)) ?? MARKER;
  const move = pinned !== null && olderVersion(pinned, version) && (kept === null ? !checkTakesRoot(pinned, MARKER) : files.every((file) => file.text === null)) ? { from: pinned, to: version, readsList: !olderVersion(pinned, FIRST_LIST_VERSION), readsPrefix: !olderVersion(pinned, FIRST_PREFIX_VERSION), readsAicd: !olderVersion(pinned, FIRST_AICD_VERSION), readsRoot: checkTakesRoot(pinned, line) } : null;
  files.push({ path: check ?? WORKFLOW, text: check === null || move !== null ? workflowText(version) : null });
  /** Whether the plan writes the file over the commit's: the moved workflow, which is compared below as a kept file, since the commit holds it. */
  const moved = (path: string): boolean => move !== null && path === WORKFLOW;
  // Every file the commit writes, and the ones of them the setup creates where nothing stands, which the arms on folders, letters and what the commit holds read.
  const written = files.filter((file) => file.text !== null).map((file) => file.path);
  const created = written.filter((path) => !moved(path));

  const planned = files.map((file) => file.path);

  // The plan's files and Owlery's workflow, as git holds them. Status is asked of them and of everything below a new root, so every entry it prints is one of those.
  const own = [...new Set([...planned, WORKFLOW])];
  const status = await git(folder, ["--no-optional-locks", "status", "--porcelain=v1", "-z", "--no-renames", "--ignored", "--untracked-files=all", "--", ...own, ...(kept === null && root !== null ? [root] : [])]);
  if (status.code !== 0) throw new Error(status.stderr.trim() || "git could not say how the checkout differs from its commit");
  const reported = status.stdout.split("\0").filter((entry) => entry !== "").map((entry) => entry.slice(3));
  const apart = new Set(own.filter((path) => reported.includes(path)));
  // A kept file as the checkout holds it, against the commit's: one at whose path no file stands, which status does not report of a sparse checkout, and one whose text, hashed as git would store it, is another. Status is not the reading of that text: it reports no change of a path whose index entry is flagged skip-worktree or assume-unchanged, whatever the checkout holds.
  const keptFiles = files.filter((file) => file.text === null || moved(file.path)).map((file) => file.path);
  const standing = keptFiles.filter((path) => standsAsFile(folder, path));
  for (const path of keptFiles) if (!standing.includes(path)) apart.add(path);
  if (standing.length > 0) {
    const [hashed, stored] = await Promise.all([git(folder, ["hash-object", "--", ...standing]), git(folder, ["rev-parse", ...standing.map((path) => `${head ?? ""}:${path}`)])]);
    if (hashed.code !== 0 || stored.code !== 0) throw new Error(`${hashed.stderr}${stored.stderr}`.trim() || "git could not compare the checkout's files of the records place with the commit's");
    const [inCheckout, atCommit] = [hashed.stdout.trim().split("\n"), stored.stdout.trim().split("\n")];
    standing.forEach((path, at) => {
      if (inCheckout[at] !== atCommit[at]) apart.add(path);
    });
  }
  // What the daemon reads of the root's `README.md`: whether it is a root's. Where the plan neither keeps nor writes the file it is the project's own, and this is all that is compared of it. The index's text is read too, since the person's next commit takes it.
  for (const path of readmes) {
    const atCommit = opensWithMarker(await committed(path));
    const staged = FILE_MODES.includes(inIndex.get(path) ?? "") ? (await git(folder, ["cat-file", "blob", `:${path}`])).stdout : null;
    if (opensWithMarker(textOf(join(folder, path))) !== atCommit || opensWithMarker(staged) !== atCommit) apart.add(path);
  }
  const differing = [...[...new Set([...planned, ...readmes, WORKFLOW])].filter((path) => apart.has(path)), ...reported.filter((path) => !own.includes(path))];

  // The folders above the created paths at which the checkout, the index or the commit holds a file, a link or a submodule.
  const above = new Set<string>();
  for (const path of created) for (let at = dirname(path); at !== "."; at = dirname(at)) above.add(at);
  const notFolders = [...above].filter((at) => standsAsNoFolder(folder, at) || inCommit.has(at) || inIndex.has(at));
  // A created path or a folder above one that the disk finds and the folder's own listing does not name: it stands under other letters, on a disk that takes the two names for one. The highest such name of a path is the one named. On a disk that tells them apart nothing stands there, and none is named.
  const otherLetters = [...above, ...created].filter((at) => stands(folder, at) && !shows(folder, at) && (dirname(at) === "." || shows(folder, dirname(at))));
  // A path the setup creates at which the commit holds a link, a submodule or a folder: the checkout may hold it as the commit does, and the setup still has no place for its file.
  const occupied = created.filter(holds);
  // Where git cannot say whether it ignores a path, behind a link for one, the path is among those that differ or below a folder that is none.
  const ignored = await ignoredAmong(folder, planned).catch(() => []);
  // Where a work item's records go is asked too: a rule over it leaves a root that cannot keep a record, though git ignores none of the root's own files. The paths asked are the folder and RECORDS below a work item's directory, a sample, since the patterns of a `.gitignore` have no end: a rule that names a work item's id or another record is not found.
  const threads = root === null ? null : `${root}/threads`;
  // Where a work item's records go has to be a folder git keeps. A file, a link or a submodule there leaves no work item a directory, a record written through a link lands outside the place, and git cannot say whether it ignores a path behind one. `listed` holds an entry at the path only for one of those three, and the checkout's own is read without following a link.
  const threadsNoFolder = threads !== null && (standsAsNoFolder(folder, threads) || inCommit.has(threads) || inIndex.has(threads));
  const records = threads === null ? [] : [`${threads}/`, ...RECORDS.map((name) => `${threads}/0-work-item/${name}`)];
  // Where git cannot answer for a record path, behind a link for one, nothing is read as ignoring none: an arm below refuses the plan, as where `threads` or the root itself is a link, or the plan fails below with git's words.
  const asked: { ignored: string[]; unanswered: unknown } = await ignoredAmong(folder, records).then(
    (paths) => ({ ignored: paths, unanswered: null }),
    (failure: unknown) => ({ ignored: [], unanswered: failure }),
  );
  const ignoredRecords = asked.ignored;
  let blocked: string | null = null;
  if (root === null) {
    blocked = `${ROOT}/ holds something of this repository's own, so Owlery has no folder to keep work records in. Rename that folder in a commit, and open this again.`;
  } else if (ignored.length > 0) {
    blocked = `Git ignores ${named(ignored)} in this repository, so it cannot keep work records in its tree. A repository that cannot is out of scope for Owlery.`;
  } else if (ignoredRecords.length > 0) {
    blocked = `Git ignores ${ignoredRecords.length} of the ${records.length} paths Owlery asked about where a work item's records go in this repository, ${ignoredRecords[0] ?? ""} among them, so it cannot keep work records in its tree. The paths asked are ${root}/threads/ and a sample of the names a work item's records bear, so a rule that ignores another record is not found here. A repository that cannot keep work records in its tree is out of scope for Owlery.`;
  } else if (threads !== null && threadsNoFolder) {
    blocked = `Each work item's records go in a folder at ${threads}/, and something other than a folder stands there in this repository. Rename or remove it, commit that where git holds it, and open this again.`;
  } else if (notFolders.length > 0) {
    blocked = `The setup needs a folder at ${named(notFolders)}, and something else stands there in this repository. Rename or remove it, and open this again.`;
  } else if (otherLetters.length > 0) {
    blocked = `The setup needs ${named(otherLetters)}, and this disk finds something of the repository there under the same name in other letters, which git and GitHub take for another name. Rename it, and open this again.`;
  } else if (occupied.length > 0) {
    blocked = `The commit this checkout stands at holds something other than a file at ${named(occupied)}, where the setup writes one. Rename it in a commit, and open this again.`;
  } else if (differing.length > 0) {
    blocked = `This checkout does not hold ${named(differing)} as the commit it stands at does. Owlery plans the records place from the commit, which is what a clone and the check on GitHub get. Commit what is named or put it back as the commit has it, widening a sparse checkout that leaves it out, and open this again.`;
  } else if (written.length > 0 && branch === null) {
    blocked = "No branch is checked out in this repository, so the commit has no branch to land on. Check a branch out and open this again.";
  }
  if (blocked === null && asked.unanswered !== null) throw asked.unanswered;
  const writesConfig = files.some((file) => file.path.endsWith("/config.json") && file.text !== null);
  return { branch, subject: move === null || kept === null ? SUBJECT : moveSubject(version), files, blocked, proposedBroadGate: writesConfig ? proposedBroadGate(folder) : null, move, stamp: createHash("sha256").update(JSON.stringify([head, branch, files])).digest("hex") };
}

/**
 * Sets up the records place of a repository, after the person read its
 * plan: the plan is made again, and the setup is refused where its stamp is
 * not `stamp`, where it is `blocked`, and where it writes a `config.json`
 * and the command is empty. A plan that writes no file changes nothing and
 * makes no commit.
 *
 * Each file of the setup is created only where nothing stands at its path,
 * and the plan is blocked where the commit or the index holds one of the
 * paths, so the setup replaces no file and its cleanup unstages nothing of
 * the person's. The one file written over is the workflow of a plan that
 * moves the check, which the plan found as the commit holds it. The move is
 * refused where the workflow's text just before the write is not the one
 * read before the plan was made again, as the plan reads a person's file,
 * so an edit saved while the plan ran is not written over. Those paths
 * alone are staged and those paths alone are committed, on the branch the
 * checkout stands on, with the person's git identity and the repository's
 * hooks: no option skips a hook or a signature, and nothing is pushed. What
 * else is staged stays staged. Where a write or the commit fails, those
 * paths are unstaged, the files and the folders this call created are
 * removed, a moved workflow is written back as it stood, and the error
 * holds git's words, a hook's output among them.
 *
 * The `git add` and the `git commit` run together under `limitMs`,
 * `COMMIT_LIMIT_MS` where none is given, as `bounded-git.ts#commitRunner`
 * states. The one under way at the limit is ended, and the setup fails as
 * above with the sentence that it did not end in the limit and was ended. A
 * `git commit` ended after it made the commit, in a hook that runs after it
 * such as `post-commit`, leaves the index holding each path as the commit
 * does, and the setup stands as after a commit that ended by itself.
 */
export async function setUpRecords(folder: string, broadGate: string, version: string, stamp: string, limitMs?: number): Promise<void> {
  // The workflow's text before the plan compares the file with the commit's. A move writes over it only where the file still holds that text, so an edit saved while the plan runs git is refused, not replaced. It is read as the plan reads a person's file (`repositoryFileText`): no link is opened, no pipe is waited on, nothing over `REPOSITORY_FILE_BYTES` is read, and what it refuses is null here, which refuses a move.
  const beforePlan = ((): string | null => {
    try {
      return repositoryFileText(join(folder, WORKFLOW));
    } catch {
      return null;
    }
  })();
  const plan = await planRecords(folder, broadGate, version);
  if (plan.stamp !== stamp) throw new Error("The repository changed since the plan was read. Read the plan again.");
  if (plan.blocked !== null) throw new Error(plan.blocked);
  const writes = plan.files.filter((file): file is { path: string; text: string } => file.text !== null);
  if (writes.length === 0) return;
  if (broadGate.trim() === "" && writes.some((file) => file.path.endsWith("/config.json"))) throw new Error("The broad gate command is empty. Type the command that must pass on a work item's commit before Owlery merges it.");
  const paths = writes.map((file) => file.path);
  const madeFiles: string[] = [];
  const madeFolders: string[] = [];
  /** The moved workflow as it stood before it was written over, which a failure writes back. */
  let replaced: { path: string; bytes: Buffer } | null = null;
  let staged = false;
  try {
    for (const { path, text } of writes) {
      if (plan.move !== null && path === WORKFLOW) {
        const bytes = readFileSync(join(folder, path));
        // Thrown before anything is staged or replaced, so the cleanup below writes nothing back and unstages nothing.
        // The two reads are compared as UTF-8 text, so two files that differ only in bytes that are no UTF-8 compare equal.
        if (beforePlan === null || bytes.toString("utf8") !== beforePlan) throw new Error("The repository changed since the plan was read. Read the plan again.");
        // The plan found the checkout's file as the commit holds it, so what is written back is the commit's text as the checkout holds it.
        replaced = { path, bytes };
        writeFileSync(join(folder, path), text);
        continue;
      }
      // The folders above the file that do not stand yet, the highest first, so a failure removes them and no other.
      const missing: string[] = [];
      for (let above = dirname(path); above !== "." && !stands(folder, above); above = dirname(above)) missing.unshift(above);
      for (const made of missing) {
        mkdirSync(join(folder, made));
        madeFolders.push(made);
      }
      // `wx` refuses a path at which something stands, so nothing of the person's is written over.
      writeFileSync(join(folder, path), text, { flag: "wx" });
      madeFiles.push(path);
    }
    staged = true;
    const bounded = commitRunner({ limitMs });
    const added = await bounded(folder, ["add", "--", ...paths]);
    if (added.ended !== null) throw new Error(added.ended);
    if (added.code !== 0) throw new Error(added.said || "git add failed");
    const committed = await bounded(folder, ["commit", "-m", plan.subject, "--", ...paths]);
    if (committed.ended !== null) {
      // A commit ended in a hook that runs after it, such as `post-commit`, was made: the index then holds each path as the commit does, and git exits 0.
      if ((await git(folder, ["diff", "--cached", "--quiet", "--", ...paths])).code !== 0) throw new Error(committed.ended);
    } else if (committed.code !== 0) throw new Error(committed.said || "git commit failed");
  } catch (error) {
    // A checkout with no commit has no state to reset a path to, so the paths leave the index by name.
    if (staged) await git(folder, (await git(folder, ["rev-parse", "--verify", "--quiet", "HEAD"])).code === 0 ? ["reset", "--quiet", "--", ...paths] : ["rm", "--cached", "--quiet", "--ignore-unmatch", "--", ...paths]).catch(() => undefined);
    for (const path of madeFiles) rmSync(join(folder, path), { force: true });
    if (replaced !== null) writeFileSync(join(folder, replaced.path), replaced.bytes);
    for (const made of madeFolders.reverse()) {
      try {
        // Only an empty folder goes: one that gained a file meanwhile stays.
        rmdirSync(join(folder, made));
      } catch {
        // The refusal of the setup is what the person is told.
      }
    }
    throw error;
  }
}
