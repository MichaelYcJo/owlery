// The list of what the role bundle's taken texts have not weighed of
// AgenticSeal: for each text `apps/desktop/role-bundle/taken.json` records as
// taken, each commit of AgenticSeal between the text's recorded release and
// a later release that changed the paths the text was taken from, and each
// file AgenticSeal added in that range that no text records.
//
//   node scripts/agenticseal-changes.mjs --repo <a clone of AgenticSeal> --to <release>
//
// `<release>` is `X.Y.Z` or `vX.Y.Z`, whose tag in the clone is `vX.Y.Z`. It
// runs from any folder: it finds `taken.json` from its own place in the
// repository, and reads git in the clone alone. It writes no file, in the
// clone or anywhere else, and each call of git it makes reads and takes no
// lock, so two runs never meet.
//
// On success it prints Markdown on the standard output and exits 0, whatever
// the list holds: a heading that names the release, then one section for
// each taken text, in the order of the texts' bundle paths, then a section of
// the added files. A text whose recorded release is the release given or a
// later one has nothing to weigh. For any other text it walks the range's
// commits that are no merge, oldest first, from the text's paths at its
// release, and follows each path through the renames git detects. A path a
// commit removes with no rename is named with each path the same commit added
// in its folder. A path a rename or a removal left is not followed on by the
// rename or the removal alone: a later commit that changes the path is listed
// where the file it changes is the text's, which a branch forked before kept,
// a merge kept or a rename brought back, and not where the commit descends
// from another file added or renamed there since, whatever the commits' dates. The added files
// are the files under `agents/`, `skills/`, `docs/` and `templates/` at the release
// given that the earliest recorded release did not hold, which no `from`
// names and no walk reached by a rename, each with the oldest commit of the
// range that added it.
//
// A missing or unknown argument, a `taken.json` it cannot read, a `--repo`
// that is no folder or no git repository, a missing tag of the release given
// or of a recorded release, a recorded path its release's tag does not hold,
// and a call of git that does not start or fails end it at 1 with no list,
// and one line on the error output for each thing it refused. The cases stand in
// `apps/desktop/test/agenticseal-changes.test.ts`. It imports Node's own
// modules alone, and starts git alone.
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, realpathSync, statSync } from "node:fs";
import { dirname, join, posix } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

/** A refusal that ends the command at 1, with one line for each thing it refused. */
export class Refusal extends Error {
  /** @param {string[]} lines */
  constructor(lines) {
    super(lines.join("\n"));
    this.lines = lines;
  }
}

/** The record of the taken texts, from the repository's top. */
const RECORD = "apps/desktop/role-bundle/taken.json";

/** The folders of AgenticSeal whose added files the last section names. */
const FOLDERS = ["agents", "skills", "docs", "templates"];

/** A release as the record and `--to` write it, with the `v` its tag adds left out. */
const RELEASE = /^v?(\d+)\.(\d+)\.(\d+)$/u;

/** The size of git's output a call takes in, larger than any log of a release range. */
const MAX_BUFFER = 256 * 1024 * 1024;

/** How the command is called, as each refusal of an argument ends. */
const USAGE = "The command takes --repo <a clone of AgenticSeal> and --to <release>, each once.";

/**
 * `--repo` and `--to` from the arguments, the release without its `v`, or a
 * `Refusal` that names each argument it refused.
 *
 * @param {string[]} args
 * @returns {{ repo: string, to: string }}
 */
function argumentsOf(args) {
  /** @type {Record<string, string>} */
  const given = {};
  /** @type {string[]} */
  const refused = [];
  for (let at = 0; at < args.length; at += 1) {
    const name = /** @type {string} */ (args[at]);
    const value = args[at + 1];
    if (name !== "--repo" && name !== "--to") refused.push(`${name} is no argument of the command. ${USAGE}`);
    else if (value === undefined || value.startsWith("--")) refused.push(`${name} has no value. ${USAGE}`);
    else {
      if (name in given) refused.push(`${name} is given twice. ${USAGE}`);
      else given[name] = value;
      at += 1;
    }
  }
  for (const name of ["--repo", "--to"]) if (!args.includes(name)) refused.push(`${name} is missing. ${USAGE}`);
  const to = given["--to"];
  if (to !== undefined && !RELEASE.test(to)) refused.push(`--to ${to} is no release of the form X.Y.Z or vX.Y.Z.`);
  if (refused.length > 0) throw new Refusal(refused);
  return { repo: /** @type {string} */ (given["--repo"]), to: /** @type {string} */ (to).replace(/^v/u, "") };
}

/**
 * The taken texts of the record at `file`, by bundle path in the order of
 * the paths, each with its AgenticSeal paths and release, or a `Refusal`
 * that names each fault the command cannot read past.
 *
 * @param {string} file
 * @returns {{ text: string, from: string[], release: string }[]}
 */
function takenTexts(file) {
  let record;
  try {
    record = JSON.parse(readFileSync(file, "utf8"));
  } catch (error) {
    throw new Refusal([`${RECORD} could not be read: ${/** @type {Error} */ (error).message}`]);
  }
  const taken = record?.taken;
  if (taken === null || typeof taken !== "object" || Array.isArray(taken)) throw new Refusal([`${RECORD} holds no object taken.`]);
  /** @type {string[]} */
  const refused = [];
  const texts = Object.keys(taken)
    .sort()
    .map((text) => {
      const { from, release } = taken[text] ?? {};
      if (!Array.isArray(from) || from.length === 0 || from.some((path) => typeof path !== "string" || path === "")) refused.push(`${RECORD}: ${text} has no from of AgenticSeal paths.`);
      if (typeof release !== "string" || !RELEASE.test(release) || release.startsWith("v")) refused.push(`${RECORD}: ${text} has no release of the form X.Y.Z.`);
      return { text, from: /** @type {string[]} */ (from), release: /** @type {string} */ (release) };
    });
  if (refused.length > 0) throw new Refusal(refused);
  return texts;
}

/** Below 0 where release `a` comes before release `b`, each `X.Y.Z`, above 0 where it comes after, and 0 for the same release: each number is read as a number. */
const compare = (/** @type {string} */ a, /** @type {string} */ b) => a.localeCompare(b, "en", { numeric: true });

/** The run of git with `args` in the clone at `repo`, or a `Refusal` that names the call where git did not start. Each call reads, and none takes a lock or writes. */
function started(/** @type {string} */ repo, /** @type {string[]} */ args) {
  const ran = spawnSync("git", args, { cwd: repo, encoding: "utf8", maxBuffer: MAX_BUFFER });
  if (ran.error !== undefined) throw new Refusal([`git ${args.join(" ")} could not start: ${ran.error.message}`]);
  return ran;
}

/** What git printed for `args` in the clone at `repo`, or a `Refusal` that names the call where git did not start or exited non-zero. */
function git(/** @type {string} */ repo, /** @type {string[]} */ args) {
  const ran = started(repo, args);
  if (ran.status !== 0) throw new Refusal([`git ${args.join(" ")} exited ${ran.status}: ${ran.stderr.trim().split("\n").join(" ")}`]);
  return ran.stdout;
}

/** Whether the clone holds the tag `tag` on a commit. */
function holdsTag(/** @type {string} */ repo, /** @type {string} */ tag) {
  return started(repo, ["rev-parse", "--verify", "--quiet", `refs/tags/${tag}^{commit}`]).status === 0;
}

/** Every file path the tree of `tag` holds, under `folders` where they are given. */
function filesAt(/** @type {string} */ repo, /** @type {string} */ tag, /** @type {string[]} */ folders = []) {
  return new Set(git(repo, ["ls-tree", "-r", "-z", "--name-only", `refs/tags/${tag}`, "--", ...folders]).split("\0").filter((path) => path !== ""));
}

/**
 * @typedef {{ status: string, path: string, to?: string }} Change
 * @typedef {{ full: string, hash: string, date: string, subject: string, changes: Change[] }} Commit
 */

/**
 * The commits between the tags `from` and `to` that are no merge, oldest
 * first, each with what it changed against its parent, renames detected, and
 * the parents of every commit between the tags, merges among them, by full
 * hash.
 *
 * @param {string} repo
 * @param {string} from
 * @param {string} to
 * @returns {{ commits: Commit[], parents: Map<string, string[]> }}
 */
function commitsBetween(repo, from, to) {
  const range = `refs/tags/${from}..refs/tags/${to}`;
  // With -z git writes each path as it stands, unquoted. The date order puts a child after its parent where the child's date is the older.
  const out = git(repo, ["log", "-z", "--reverse", "--date-order", "--no-merges", "-M", "--name-status", "--format=%x01%H%x00%h%x00%cs%x00%s", range]);
  /** @type {Map<string, string[]>} */
  const parents = new Map();
  for (const line of git(repo, ["log", "--format=%H %P", range]).split("\n").filter((line) => line !== "")) {
    const [hash, ...of] = line.split(" ");
    parents.set(/** @type {string} */ (hash), of);
  }
  const commits = out
    .split("\x01")
    .slice(1)
    .map((record) => {
      const [full, hash, date, subject, ...rest] = record.split("\0");
      const fields = rest.map((field) => field.replace(/^\n/u, "")).filter((field) => field !== "");
      /** @type {Change[]} */
      const changes = [];
      for (let at = 0; at < fields.length; ) {
        const status = /** @type {string} */ (fields[at]);
        // -M detects renames and no copies, whatever the clone's configuration says.
        if (status.startsWith("R")) {
          changes.push({ status: "R", path: /** @type {string} */ (fields[at + 1]), to: /** @type {string} */ (fields[at + 2]) });
          at += 3;
        } else {
          changes.push({ status, path: /** @type {string} */ (fields[at + 1]) });
          at += 2;
        }
      }
      return { full: /** @type {string} */ (full), hash: /** @type {string} */ (hash), date: /** @type {string} */ (date), subject: /** @type {string} */ (subject), changes };
    });
  return { commits, parents };
}

/** A path as the list writes it. */
const code = (/** @type {string} */ path) => `\`${path}\``;

/** The paths joined as a sentence names them. */
function named(/** @type {string[]} */ paths) {
  const spans = paths.map(code);
  return spans.length < 2 ? spans.join("") : `${spans.slice(0, -1).join(", ")} and ${spans.at(-1)}`;
}

/**
 * The walk of one text through `commits`, from its paths `from`: one line
 * for each commit that changed a path the text stood at or left, and every
 * path the walk reached.
 *
 * @param {Commit[]} commits
 * @param {Map<string, string[]>} parents
 * @param {string[]} from
 * @returns {{ lines: string[], reached: Set<string> }}
 */
function walk(commits, parents, from) {
  const at = new Set(from);
  // A path a rename or a removal left. A commit of a branch made before it can still change the path, dated after it, and the line of commits then holds the change after the rename or the removal.
  /** @type {Set<string>} */
  const left = new Set();
  // For each path that was left, each commit read so far that put a file there: the text's file where the commit renamed it there, and another file where the commit added one outright or renamed another there.
  /** @type {Map<string, { full: string, text: boolean }[]>} */
  const puts = new Map();
  const reached = new Set(from);
  /** @type {string[]} */
  const lines = [];
  for (const commit of commits) {
    // The commit and each commit of the range it descends from, read where the commit changes a path that was left: the date order does not say which line a commit stands on, its parents do.
    /** @type {Set<string>} */
    const above = new Set();
    if (commit.changes.some(({ path }) => left.has(path)))
      for (const stack = [commit.full]; stack.length > 0; ) {
        const hash = /** @type {string} */ (stack.pop());
        if (above.has(hash)) continue;
        above.add(hash);
        stack.push(...(parents.get(hash) ?? []));
      }
    /** @type {string[]} */
    const parts = [];
    // A path the text stands at was no path the commit added, and a rename's new path is no path the commit changed beside the rename.
    for (const change of commit.changes) {
      if (change.status === "A" && left.has(change.path)) puts.set(change.path, [...(puts.get(change.path) ?? []), { full: commit.full, text: false }]);
      // At a path that was left, the last commit read that put a file there, of those the commit descends from, says whose file the commit changes. Where none stands, the file is the text's, which the commit's line kept, so a commit of a branch forked before the rename or the removal is listed whatever its date.
      const last = (puts.get(change.path) ?? []).filter(({ full }) => above.has(full)).at(-1);
      const text = left.has(change.path) ? last === undefined || last.text : at.has(change.path);
      if (change.status === "R" && left.has(/** @type {string} */ (change.to))) {
        const to = /** @type {string} */ (change.to);
        puts.set(to, [...(puts.get(to) ?? []), { full: commit.full, text }]);
      }
      if (!text) continue;
      if (change.status === "R") {
        const to = /** @type {string} */ (change.to);
        parts.push(`${code(change.path)} renamed to ${code(to)}`);
        at.delete(change.path);
        left.add(change.path);
        at.add(to);
        reached.add(to);
      } else if (change.status === "D") {
        const folder = posix.dirname(change.path);
        const added = commit.changes.filter(({ status, path }) => status === "A" && posix.dirname(path) === folder).map(({ path }) => path);
        parts.push(`${code(change.path)} removed, ${added.length === 0 ? "with no file added in its folder" : `with ${named(added)} added in its folder`}`);
        at.delete(change.path);
        left.add(change.path);
      } else parts.push(`${code(change.path)} changed`);
    }
    if (parts.length > 0) lines.push(`- ${code(commit.hash)} ${commit.date}, ${parts.join(", ")}: ${commit.subject}`);
  }
  return { lines, reached };
}

/**
 * The list, as the command prints it, for the clone at `repo`, the release
 * `to` and the record at `record`. It throws a `Refusal` for each thing it
 * refused.
 *
 * @param {string} repo
 * @param {string} to
 * @param {string} record
 * @returns {string}
 */
export function changesList(repo, to, record) {
  const texts = takenTexts(record);
  // git started in a folder that does not stand fails as git that does not start does, so the folder is read first.
  if (!existsSync(repo) || !statSync(repo).isDirectory()) throw new Refusal([`--repo ${repo} is no folder.`]);
  const ran = started(repo, ["rev-parse", "--git-dir"]);
  if (ran.status !== 0) throw new Refusal([`--repo ${repo} is no git repository: ${ran.stderr.trim().split("\n").join(" ")}`]);
  const releases = [...new Set(texts.map(({ release }) => release))].sort(compare);
  /** @type {string[]} */
  const refused = [];
  if (!holdsTag(repo, `v${to}`)) refused.push(`The clone holds no tag v${to}, the release --to names.`);
  /** @type {Map<string, Set<string>>} */
  const held = new Map();
  for (const release of releases) {
    const recording = texts.filter((text) => text.release === release);
    if (!holdsTag(repo, `v${release}`)) {
      refused.push(`The clone holds no tag v${release}, the release ${RECORD} records for ${named(recording.map(({ text }) => text))}.`);
      continue;
    }
    const files = filesAt(repo, `v${release}`);
    held.set(release, files);
    for (const { text, from } of recording) for (const path of from) if (!files.has(path)) refused.push(`${RECORD} takes ${text} from ${code(path)}, which the tag v${release} does not hold.`);
  }
  if (refused.length > 0) throw new Refusal(refused);

  /** @type {Map<string, { commits: Commit[], parents: Map<string, string[]> }>} */
  const logs = new Map();
  // A text recorded at --to or after it has nothing to weigh, and where the earliest release is such a one, the section of added files has no range to read.
  for (const release of releases) if (compare(release, to) < 0) logs.set(release, commitsBetween(repo, `v${release}`, `v${to}`));
  const reached = new Set(texts.flatMap(({ from }) => from));
  const out = [`# The AgenticSeal changes up to ${to} that the role bundle's taken texts have not weighed`, ""];
  for (const { text, from, release } of texts) {
    out.push(`## ${text}`, "", `Weighed up to ${release}, from ${named(from)}.`, "");
    const log = logs.get(release);
    const walked = log === undefined ? { lines: [], reached: new Set() } : walk(log.commits, log.parents, from);
    for (const path of walked.reached) reached.add(path);
    out.push(...(walked.lines.length === 0 ? [`Nothing to weigh up to ${to}.`] : walked.lines), "");
  }

  const earliest = /** @type {string} */ (releases[0]);
  out.push("## Files AgenticSeal added that no taken text records", "", `Each file under ${named(FOLDERS.map((folder) => `${folder}/`))} at ${to} that ${earliest} did not hold, which no text's \`from\` names and no rename of a text's path reaches, with the oldest commit that added it.`, "");
  /** @type {string[]} */
  const added = [];
  const commits = logs.get(earliest)?.commits;
  if (commits !== undefined) {
    const before = /** @type {Set<string>} */ (held.get(earliest));
    for (const path of [...filesAt(repo, `v${to}`, FOLDERS)].sort()) {
      if (before.has(path) || reached.has(path)) continue;
      // A rename's new path is a path its commit added.
      const adding = commits.find(({ changes }) => changes.some((change) => (change.status === "A" ? change.path : change.to) === path));
      added.push(adding === undefined ? `- ${code(path)}, which no commit of the range that is no merge added` : `- ${code(path)}, added at ${code(adding.hash)} ${adding.date}: ${adding.subject}`);
    }
  }
  out.push(...(added.length === 0 ? ["None stands."] : added));
  return `${out.join("\n")}\n`;
}

function main(/** @type {string[]} */ args) {
  const { repo, to } = argumentsOf(args);
  const top = join(dirname(fileURLToPath(import.meta.url)), "..");
  return changesList(repo, to, join(top, RECORD));
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  try {
    process.stdout.write(main(process.argv.slice(2)));
  } catch (error) {
    if (!(error instanceof Refusal)) throw error;
    process.stderr.write(`${error.lines.join("\n")}\n`);
    process.exitCode = 1;
  }
}
