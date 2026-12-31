// Runs on this machine the check the job `records` of the check `inspection`
// would run on this branch's pull request, at the repository's top (#1148):
//
//   node scripts/records-check.mjs <base> [--inspecting] [--body <file>]
//
// <base> is any name git resolves to a commit, and is the pull request's
// base. `--inspecting` is the check's own option: the gate record, the
// inspection and what the inspector confirms are printed and refuse nothing.
// `--body` names the file the check reads as the pull request's body.
//
// The job runs neither the branch's `pr-check/` nor the installed plugin's
// copy. Its workflow clones Owlery at the first ref that stands of those its
// clone step names, and GitHub reads that workflow in the merge of the branch
// and its base. So this command reads the same step from the same merge, takes
// `pr-check/` and the file its release stands in at the same ref into a
// temporary folder, and has it judge `HEAD` on the branch checked out as a
// ready pull request. It hands the check no token and never asks it to post.
// It prints the ref and the commit of the copy, and one line for each way its
// run differs from the job's.
//
// Exit 0: the job would pass. Exit 1: the job would refuse, with each refusal
// printed as the check prints it. Exit 2: the check could not run, with one
// sentence on the error output. An error the check itself stopped with is
// that too, since its cause may be this machine.
//
// A run writes no ref, no stash entry and no worktree entry, and leaves the
// worktree as it was. Its folder stands under the system's temporary folder
// and goes when the run ends, at an interrupt, a quit, a hang-up and a request
// to end too. The module imports Node's own modules alone, since
// `scripts/gate.mjs` loads its modules in a job that installs nothing
// (apps/desktop/test/records-check.test.ts).
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync, writeSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

/** The workflow whose clone step names the check's copy. */
const WORKFLOW = ".github/workflows/owlery-inspection.yml";

/** The check's script, from the top of the copy. */
const SCRIPT = ["pr-check", "skills", "code-review", "scripts", "chain_check.py"];

/** The file the check reads its own release from (`pr-check/lib/writer.py#own`), from the top of the copy. */
const RELEASE = "apps/desktop/package.json";

/** The folder of the records, from the repository's top. */
const RECORDS = "agentory/";

/** The longest one call that may reach the network runs, in milliseconds, which `RECORDS_CHECK_BOUND_MS` sets for a case. On 2026-12-24 no such call took longer than 2 s. What bounds it from outside is the machine's network and GitHub's service: a call over a slow line takes longer, and one past the bound ends the run at 2. */
const BOUND_MS = Number(process.env.RECORDS_CHECK_BOUND_MS ?? "") || 60_000;

/** The oldest Python that runs the check (`pr-check/README.md`). */
const PYTHON = [3, 12];

/** The paths a line names before it counts the rest. */
const NAMED = 5;

/** The check could not run, with the one sentence that says why. */
export class CouldNotRun extends Error {}

/** The environment of each call: git and ssh ask for no password, by a prompt or by a window. */
const UNASKED = { GIT_TERMINAL_PROMPT: "0", GIT_ASKPASS: "", SSH_ASKPASS_REQUIRE: "never", GCM_INTERACTIVE: "never" };

/** The names a git hook hands its commands, which would turn a call in the copy, or in the worktree, on another repository. */
const HOOKS_NAMES = ["GIT_DIR", "GIT_WORK_TREE", "GIT_INDEX_FILE", "GIT_COMMON_DIR", "GIT_OBJECT_DIRECTORY"];

/** `text` on one line. */
const oneLine = (/** @type {string} */ text) => text.trim().split(/\s*\n\s*/u).join(" ");

/**
 * What starts the run's processes. Each runs in a session of its own, so it
 * has no terminal to ask at, and is ended with every process it started in
 * that session at its bound or at `stop`.
 */
function processes() {
  /** @type {Set<import("node:child_process").ChildProcess>} */
  const running = new Set();
  const end = (/** @type {import("node:child_process").ChildProcess} */ child) => {
    try {
      if (child.pid !== undefined) process.kill(-child.pid, "SIGKILL");
    } catch {
      // The process has already ended.
    }
  };
  /**
   * Runs `command` and gives its exit code, null where it ended with none, and what it wrote. `bound` ends it after so many milliseconds, which is `late`, and `shown` leaves its output to this process's own.
   * @param {string} command
   * @param {string[]} args
   * @param {{ cwd: string, env?: NodeJS.ProcessEnv, bound?: number, shown?: boolean }} options
   * @returns {Promise<{ status: number | null, stdout: string, stderr: string, error: Error | null, late: boolean }>}
   */
  const run = (command, args, { cwd, env = process.env, bound, shown = false }) =>
    new Promise((done) => {
      const own = Object.fromEntries(Object.entries(env).filter(([name]) => !HOOKS_NAMES.includes(name)));
      const child = spawn(command, args, { cwd, env: { ...own, ...UNASKED }, detached: true, stdio: ["ignore", shown ? "inherit" : "pipe", "pipe"] });
      running.add(child);
      let stdout = "";
      let stderr = "";
      child.stdout?.setEncoding("utf8").on("data", (chunk) => (stdout += chunk));
      child.stderr?.setEncoding("utf8").on("data", (chunk) => (stderr += chunk));
      /** @type {NodeJS.Timeout | undefined} */
      let timer;
      const settle = (/** @type {number | null} */ status, /** @type {Error | null} */ error, late = false) => {
        clearTimeout(timer);
        running.delete(child);
        done({ status, stdout, stderr, error, late });
      };
      child.on("error", (error) => settle(null, error));
      child.on("close", (status) => settle(status, null));
      if (bound !== undefined)
        timer = setTimeout(() => {
          end(child);
          // A process the call left in another session may hold its output open.
          child.stdout?.destroy();
          child.stderr?.destroy();
          settle(null, null, true);
        }, bound);
    });
  return { run, stop: () => running.forEach(end) };
}

/**
 * Each clone the workflow's text makes for the job, in its order: the ref and
 * the address it names. Null where a `git clone` of the text is not written as
 * Owlery writes it (`apps/desktop/src/daemon/records-place.ts#workflowText`),
 * or where the text holds none.
 *
 * @param {string} text
 * @returns {{ ref: string, address: string }[] | null}
 */
export function clones(text) {
  const read = text
    .split("\n")
    .filter((line) => !line.trimStart().startsWith("#"))
    .join("\n")
    .replace(/\\\n\s*/gu, "");
  const found = [...read.matchAll(/\bgit clone --quiet --depth 1 --branch ([^\s"'$-][^\s"'$]*) ([^\s"'$-][^\s"'$]*) "\$RUNNER_TEMP\/owlery"(?=\s|$)/gu)];
  if (found.length === 0 || found.length !== [...read.matchAll(/\bgit\s+clone\b/gu)].length) return null;
  return found.map(([, ref = "", address = ""]) => ({ ref, address }));
}

/**
 * Runs the check on `HEAD` of the repository at `top` against `base`, and
 * gives 0 where the job would pass and 1 where it would refuse. It throws a
 * `CouldNotRun` where the check could not run. `say` takes each line but the
 * check's own, which go to the output of this process. A signal that ends the
 * run ends its processes, removes its folder and then ends this process.
 * `branch` names the branch whose pull request the check judges, as where the
 * gate runs with `HEAD` on none, and null or its absence leaves it `HEAD`'s.
 *
 * @param {string} top
 * @param {string} base
 * @param {{ inspecting?: boolean, body?: string | null, branch?: string | null }} options
 * @param {(line: string) => void} say
 * @returns {Promise<0 | 1>}
 */
export async function recordsCheck(top, base, { inspecting = false, body = null, branch = null }, say) {
  const { run, stop } = processes();
  let folder = "";
  try {
    folder = mkdtempSync(join(realpathSync(tmpdir()), "owlery-records-check-"));
  } catch (error) {
    throw new CouldNotRun(`The run's folder could not be made: ${/** @type {Error} */ (error).message}.`);
  }
  const clear = () => {
    try {
      rmSync(folder, { recursive: true, force: true, maxRetries: 5, retryDelay: 50 });
    } catch (error) {
      say(`The run's folder could not be removed: ${/** @type {Error} */ (error).message}.`);
    }
  };
  const signals = /** @type {const} */ (["SIGINT", "SIGTERM", "SIGHUP", "SIGQUIT"]);
  const cut = (/** @type {NodeJS.Signals} */ signal) => {
    stop();
    clear();
    for (const each of signals) process.off(each, cut);
    process.kill(process.pid, signal);
  };
  for (const signal of signals) process.on(signal, cut);
  try {
    return await judged(run, folder, top, base, { inspecting, body, branch }, say);
  } finally {
    for (const signal of signals) process.off(signal, cut);
    clear();
  }
}

/**
 * The run of `recordsCheck`, with its processes and its folder.
 * @param {ReturnType<typeof processes>["run"]} run
 * @param {string} folder
 * @param {string} cwd
 * @param {string} base
 * @param {{ inspecting: boolean, body: string | null, branch: string | null }} options
 * @param {(line: string) => void} say
 * @returns {Promise<0 | 1>}
 */
async function judged(run, folder, cwd, base, { inspecting, body, branch: given }, say) {
  /** What git answered for `args` in the repository, null where it exited non-zero. */
  const git = async (/** @type {string[]} */ ...args) => {
    const ran = await run("git", args, { cwd });
    if (ran.error !== null) throw new CouldNotRun(`git could not start: ${ran.error.message}.`);
    return ran.status === 0 ? ran.stdout : null;
  };

  const top = (await git("rev-parse", "--show-toplevel"))?.replace(/\n$/u, "");
  if (top === undefined || top !== realpathSync(cwd)) throw new CouldNotRun("The records check runs at the top of a repository's worktree.");
  const head = (await git("rev-parse", "--verify", "--quiet", "HEAD^{commit}"))?.trim();
  const branch = given ?? (await git("symbolic-ref", "--quiet", "--short", "HEAD"))?.trim();
  if (head === undefined) throw new CouldNotRun("HEAD names no commit.");
  if (branch === undefined) throw new CouldNotRun("HEAD stands on no branch, and the check reads the work item from the branch's name.");
  const commit = (await git("rev-parse", "--verify", "--quiet", "--end-of-options", `${base}^{commit}`))?.trim();
  if (commit === undefined) throw new CouldNotRun(`The base ${base} names no commit of this repository.`);

  /** @type {{ draft: false, body?: string }} */
  const pull = { draft: false };
  if (body !== null) {
    try {
      pull.body = readFileSync(resolve(cwd, body), "utf8");
    } catch (error) {
      throw new CouldNotRun(`The body's file could not be read: ${/** @type {Error} */ (error).message}.`);
    }
  }

  const wanted = PYTHON.join(".");
  const probe = await run("python3", ["-c", `import sys; sys.exit(0 if sys.version_info >= (${PYTHON.join(", ")}) else 3)`], { cwd: folder });
  if (probe.status === 3) throw new CouldNotRun(`The python3 on the PATH is older than ${wanted}, which the check needs.`);
  if (probe.status !== 0) throw new CouldNotRun(`The check needs a python3 of ${wanted} or newer, and none runs here${probe.error === null ? "" : `: ${probe.error.message}`}.`);

  // GitHub reads the workflow in the merge of the branch and its base.
  const merged = await run("git", ["merge-tree", "--write-tree", "--no-messages", head, commit], { cwd });
  const tree = merged.status === 0 ? merged.stdout.trim() : head;
  const text = await git("cat-file", "blob", `${tree}:${WORKFLOW}`);
  const where = tree === head ? "HEAD" : `the merge of HEAD and ${base}`;
  if (text === null) throw new CouldNotRun(`No workflow stands at ${WORKFLOW} in ${where}, so no copy of the check is named.`);
  const steps = clones(text);
  if (steps === null) throw new CouldNotRun(`The clone step of ${WORKFLOW} in ${where} does not read as the one Owlery writes, so no copy of the check is named.`);

  say(`The records check judges ${branch} at ${head.slice(0, 12)} against ${base} at ${commit.slice(0, 12)}, as a ready pull request.`);
  if (merged.status === 1) say(`The run differs from the job's: HEAD and ${base} conflict, so GitHub starts no run of the job until the conflict is resolved, and the workflow is read at HEAD.`);
  else if (merged.status !== 0) say(`The run differs from the job's: git could not merge HEAD and ${base}, so the workflow is read at HEAD: ${oneLine(merged.stderr)}`);
  if (body === null) say("The run differs from the job's: it was given no body with --body <file>, so the pull request's body is not read.");
  await uncommitted(git, say);
  await behind(run, git, cwd, base, commit, say);

  const copy = await copied(run, folder, steps);
  say(`The check is the one at ${copy.ref} of ${copy.address}, commit ${copy.commit}.`);

  const payload = join(folder, "event.json");
  writeFileSync(payload, JSON.stringify({ pull_request: pull }));
  // The check reads a branch it is given from the name the job reads it by. No other name of a workflow's run reaches it but the payload's, its token and its step summary among them.
  const env = { ...Object.fromEntries(Object.entries(process.env).filter(([name]) => !name.startsWith("GITHUB_"))), GITHUB_EVENT_PATH: payload, ...(given === null ? {} : { GITHUB_HEAD_REF: given }) };
  const ran = await run("python3", [copy.script, "--baseline", commit, ...(inspecting ? ["--inspecting"] : [])], { cwd, env, shown: true });
  // Python exits with 1 where a script stops at an error too, and says so in this line.
  const stopped = /^Traceback \(most recent call last\):$/mu.test(ran.stderr);
  if (ran.error !== null || stopped || (ran.status !== 0 && ran.status !== 1)) {
    const why = ran.error?.message ?? (oneLine(ran.stderr) || (ran.status === null ? "it was ended by a signal" : `it exited ${ran.status}`));
    throw new CouldNotRun(`The check stopped before it had judged the records: ${why}`);
  }
  if (ran.stderr !== "") say(ran.stderr.trimEnd());
  if (ran.status === 1) {
    say("The check refuses these records, and the job would refuse the pull request.");
    return 1;
  }
  say(inspecting ? "The check refuses nothing that stands before the inspection." : "The check refuses nothing.");
  return 0;
}

/**
 * Says which changes of the worktree no commit holds. The check reads the
 * records at `HEAD`, and the files a rule's `check:` line names in the
 * worktree, where the job has the commit's own.
 * @param {(...args: string[]) => Promise<string | null>} git
 * @param {(line: string) => void} say
 */
async function uncommitted(git, say) {
  const listed = await git("--no-optional-locks", "status", "--porcelain=v1", "-z", "--no-renames", "--untracked-files=normal");
  if (listed === null) {
    say("The run may differ from the job's: git did not say which changes of this worktree are not committed.");
    return;
  }
  const paths = listed.split("\0").filter((entry) => entry !== "").map((entry) => entry.slice(3));
  const named = (/** @type {string[]} */ some) => some.slice(0, NAMED).join(", ") + (some.length > NAMED ? ` and ${some.length - NAMED} more` : "");
  const records = paths.filter((path) => path.startsWith(RECORDS));
  const others = paths.filter((path) => !path.startsWith(RECORDS));
  if (records.length > 0) say(`The run differs from the job's: the job reads commits alone, and these records are not committed: ${named(records)}`);
  if (others.length > 0) say(`The run differs from the job's: the check reads the files a rule names in this worktree, and these changes are not committed: ${named(others)}`);
}

/**
 * Says so where `base` is a remote-tracking branch and its remote's branch
 * stands at another commit, or could not be asked.
 * @param {ReturnType<typeof processes>["run"]} run
 * @param {(...args: string[]) => Promise<string | null>} git
 * @param {string} cwd
 * @param {string} base
 * @param {string} commit
 * @param {(line: string) => void} say
 */
async function behind(run, git, cwd, base, commit, say) {
  const full = (await git("rev-parse", "--verify", "--quiet", "--symbolic-full-name", "--end-of-options", base))?.trim() ?? "";
  const remotes = ((await git("remote")) ?? "").split("\n").filter((name) => name !== "");
  // A remote's name may hold a `/`, so the longest that fits is the ref's.
  const remote = remotes.filter((name) => full.startsWith(`refs/remotes/${name}/`)).sort((a, b) => b.length - a.length)[0];
  if (remote === undefined) return;
  const branch = full.slice(`refs/remotes/${remote}/`.length);
  const asked = await run("git", ["ls-remote", remote, `refs/heads/${branch}`], { cwd, bound: BOUND_MS });
  if (asked.status !== 0) {
    say(`The run may differ from the job's: ${remote} did not answer whether ${base} is behind it.`);
    return;
  }
  const there = asked.stdout.split("\t")[0] ?? "";
  if (there === "") say(`The run differs from the job's: ${remote} holds no branch ${branch}, which ${base} stands for here.`);
  else if (there !== commit) say(`The run differs from the job's: ${base} is at ${commit.slice(0, 12)} here and at ${there.slice(0, 12)} on ${remote}, so fetch it.`);
}

/**
 * Takes the check's folder, and the file the check reads its own release
 * from, at the first ref of `steps` that stands at its address into `folder`, and gives that ref, its address, the commit and the
 * script's path. An address that does not answer ends the run rather than
 * passing to the next ref, whose copy may be another than the job's.
 * @param {ReturnType<typeof processes>["run"]} run
 * @param {string} folder
 * @param {{ ref: string, address: string }[]} steps
 */
async function copied(run, folder, steps) {
  const bound = BOUND_MS;
  const failed = (/** @type {string} */ address, /** @type {Awaited<ReturnType<typeof run>>} */ ran) =>
    new CouldNotRun(`The check's copy could not be taken from ${address}: ${ran.late ? `it did not answer in ${bound / 1000} s` : ran.error?.message ?? oneLine(ran.stderr)}.`);
  for (const { ref, address } of steps) {
    // Exit 2 of --exit-code: the address answered, and holds no such ref.
    const asked = await run("git", ["ls-remote", "--exit-code", address, `refs/heads/${ref}`, `refs/tags/${ref}`], { cwd: folder, bound });
    if (asked.status === 2) continue;
    if (asked.status !== 0) throw failed(address, asked);
    const at = join(folder, "owlery");
    // The job's own clone, with no file but the check's folder and the one its release stands in left written, and no hook of a person's configuration run.
    const cloned = await run("git", ["-c", "core.hooksPath=/dev/null", "clone", "--quiet", "--depth", "1", "--filter=blob:none", "--sparse", "--branch", ref, address, at], { cwd: folder, bound });
    if (cloned.status !== 0) throw failed(address, cloned);
    // The option names one file, which git's cone patterns cannot, and a git that knows no `--no-cone` reads it too.
    const written = await run("git", ["-c", "core.hooksPath=/dev/null", "-c", "core.sparseCheckoutCone=false", "sparse-checkout", "set", `/${SCRIPT[0]}/`, `/${RELEASE}`], { cwd: at, bound });
    if (written.status !== 0) throw failed(address, written);
    const script = join(at, ...SCRIPT);
    if (!existsSync(script)) throw new CouldNotRun(`${ref} of ${address} holds no ${SCRIPT.join("/")}.`);
    const commit = (await run("git", ["rev-parse", "HEAD"], { cwd: at })).stdout.trim();
    return { ref, address, commit, script };
  }
  throw new CouldNotRun(`None of the refs the workflow's clone step names stands at its address: ${steps.map(({ ref }) => ref).join(", ")}.`);
}

/** The values the arguments give, or a refusal naming what is wrong with them. */
function parse(/** @type {string[]} */ args) {
  const usage = "node scripts/records-check.mjs <base> [--inspecting] [--body <file>]";
  /** @type {string[]} */
  const bases = [];
  let inspecting = false;
  /** @type {string | null} */
  let body = null;
  for (let at = 0; at < args.length; at += 1) {
    const arg = /** @type {string} */ (args[at]);
    if (arg === "--inspecting") inspecting = true;
    else if (arg === "--body") {
      at += 1;
      const file = args[at];
      if (file === undefined || file.startsWith("--")) throw new CouldNotRun(`--body needs a file: ${usage}`);
      body = file;
    } else if (arg.startsWith("-")) throw new CouldNotRun(`${arg} is no option of this command: ${usage}`);
    else bases.push(arg);
  }
  const [base] = bases;
  if (base === undefined || base === "" || bases.length !== 1) throw new CouldNotRun(`It takes one base: ${usage}`);
  return { base, inspecting, body };
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  try {
    const { base, ...options } = parse(process.argv.slice(2));
    process.exitCode = await recordsCheck(process.cwd(), base, options, (line) => writeSync(1, `${line}\n`));
  } catch (error) {
    // Node ends with 1 at an error nothing caught, which here would read as a refusal.
    writeSync(2, `${error instanceof CouldNotRun ? error.message : `The records check stopped at an error of its own: ${error instanceof Error ? error.stack : String(error)}`}\n`);
    process.exitCode = 2;
  }
}
