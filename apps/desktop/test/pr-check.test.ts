// layer: pty
// The pull request check: the scripts under `pr-check/` at the top of the
// repository, which the workflow of a connected repository fetches and runs
// on GitHub. Each case runs the check as that workflow does, with `python3`
// in a temporary repository and a pull request's payload in
// `GITHUB_EVENT_PATH`.
import { execFileSync, spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { planRecords, setUpRecords } from "../src/daemon/records-place";
import { recordFrame } from "../src/daemon/stage-records";
import { migrateRecords, planMigration } from "../src/daemon/records-migration";
import { workItemInspection } from "../src/daemon/inspection-state";
import { gateHolds, standingOf, stepOwed } from "../src/daemon/chain";
import { gateText } from "../src/daemon/inspection-records";
import { type Cleanups, commitInspection, inspectionWith, proofs, roles, roundRecord, standing } from "./chain-run";
import { commandOn, inspectThrough } from "./chain-command-run";
import { ownScript } from "./own-repository";
import { git, temporaryRepository } from "./repositories";
import { standIn } from "./stand-ins";
import { world } from "./worlds";

const PR_CHECK = join(__dirname, "..", "..", "..", "pr-check");
const CHAIN_CHECK = ownScript("pr-check/skills/code-review/scripts/chain_check.py", __filename);

/**
 * The folder Python writes the bytecode of the check's runs in, outside
 * `pr-check/`, made for the file and removed once its cases end. A run
 * after the first reads it and compiles nothing. With `-B` in its place,
 * each run compiled every module it loads, the check's and, where the
 * suite's `python3` keeps no bytecode of its own library, the library's.
 */
let bytecode = "";
beforeAll(() => {
  bytecode = realpathSync(mkdtempSync(join(tmpdir(), "owlery-bytecode-")));
});
afterAll(() => rmSync(bytecode, { recursive: true, force: true }));

/** The first line of a records root's `README.md`, which the check tells a root by. */
const MARKER = "# What IADD keeps in agentory/";

/** Writes a file in a repository, with the folders above it. */
function write(repo: string, path: string, text: string): void {
  mkdirSync(dirname(join(repo, path)), { recursive: true });
  writeFileSync(join(repo, path), text);
}

/** Commits everything in the folder. A commit of a work item names it in the trailer the check reads. */
function commitAll(repo: string, subject: string, workItem?: string): void {
  git(repo, "add", "--all");
  git(repo, "commit", "--quiet", "-m", subject, ...(workItem === undefined ? [] : ["-m", `IADD-Routing: ${workItem}`]));
}

/** Commits a records root on the checked-out branch: the marked `README.md`, and a `config.json` that names both languages. */
function commitRoot(repo: string): void {
  write(repo, "agentory/README.md", `${MARKER}\n\nOwlery keeps the work records of this repository here.\n`);
  write(repo, "agentory/config.json", `${JSON.stringify({ "Commit and pull request language": "English", "Record language": "English", "Broad gate": "true" }, null, 2)}\n`);
  commitAll(repo, "chore: add the place for work records");
}

/** The `routing.md` of a work item that goes through the review chain on a branch, framed and built by the parties named. */
function routing(workItem: string, branch: string, planning = "the session", implementation = "the session"): string {
  return [
    `# Routing: ${workItem}`,
    "",
    "| Axis | Answer |",
    "|---|---|",
    "| Review | through the review chain |",
    "| Destination | open the pull request |",
    `| Planning | ${planning} |`,
    `| Implementation | ${implementation} |`,
    "| Automation | yes |",
    `| Branch | ${branch} |`,
    "",
    "Answered 2026-11-22 by the session, before the first edit.",
    "",
  ].join("\n");
}

/** A `decisions.md` holding a reversed decision and an open question, each as an `iadd` block. */
const DECISIONS = [
  "# Decisions and questions: 1-x",
  "",
  "```iadd",
  "decision: 1 route",
  "decided: The work item runs through the review chain, with no framer.",
  "grounds: `docs/roadmap.md` *Milestones* row 2 puts every pull request of a work item under the check.",
  "by: orchestrator",
  "state: reversed",
  "reversal: Frame it first: the change reaches the protocol.",
  "```",
  "",
  "```iadd",
  "question: 2",
  "asks: May the run push the branch to `origin`?",
  "grounds: No document of the repository grants it, and a session cannot grant itself a push.",
  "by: inspector",
  "option: `yes` The branch is pushed and the pull request opens.",
  "option: `no` The work item stays on this machine.",
  "default: `yes`",
  "state: open",
  "```",
  "",
].join("\n");

// Each run of the check starts Python and its git, which takes seconds while the rest of the suite runs beside it.
describe("the pull request check", { timeout: 30_000 }, () => {
  const cleanups: Cleanups = [];
  afterEach(async () => {
    for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
  });

  /** Builds a temporary repository with one commit on `main`. */
  const bare = (): { base: string; repo: string } => {
    const { base, repo } = temporaryRepository();
    return { base, repo };
  };

  /** Builds the repository `bare` builds with the records root committed on `main`. */
  const rootedBuild = (): { base: string; repo: string } => {
    const made = bare();
    commitRoot(made.repo);
    return made;
  };

  // The worlds of the file's cases, each built once (`worlds.ts#world`). A case takes a copy of the one it starts from, removed when it ends.
  const bareWork = world(bare);
  const rootedWork = world(rootedBuild);
  const declaredWork = world(() => declaredBuild());
  const reviewedWork = world(() => reviewedBuild());
  const clearedWork = world(() => clearedBuild());
  const featureWork = world(() => featureBuild());

  /** A copy of a temporary repository with one commit on `main`. */
  const repository = (): Promise<{ base: string; repo: string }> => bareWork.copy(cleanups);

  /** A copy of the repository `repository` gives, with the records root committed on `main`. */
  const rootedRepository = (): Promise<{ base: string; repo: string }> => rootedWork.copy(cleanups);

  /**
   * Runs the check in the repository against `main`, as a pull request that is
   * ready or a draft. The environment is the few names the run needs and no
   * other, and Python writes its bytecode in the file's folder `bytecode`, not into `pr-check/`.
   * `inspecting` runs it as the broad gate's step does, before the inspector has
   * written: what only the later stages write is then printed and not failed.
   * The payload's body is a line with no inspection section, and with `body` false
   * the payload holds no body: the check reads neither.
   */
  const check = (made: { base: string; repo: string }, state: "ready" | "draft", inspecting = false, body = true): { exit: number | null; output: string } => {
    const payload = join(made.base, `${state}.json`);
    writeFileSync(payload, JSON.stringify({ pull_request: { draft: state === "draft", ...(body ? { body: "hello" } : {}) } }));
    const run = spawnSync("python3", [CHAIN_CHECK, "--baseline", "main", ...(inspecting ? ["--inspecting"] : [])], {
      cwd: made.repo,
      encoding: "utf8",
      env: { PATH: process.env.PATH ?? "/usr/bin:/bin", HOME: made.base, GITHUB_EVENT_PATH: payload, PYTHONPYCACHEPREFIX: bytecode },
    });
    if (run.error) throw run.error;
    return { exit: run.status, output: `${run.stdout}${run.stderr}` };
  };

  /** Builds a repository with the records root on `main`, and a branch `feature` whose `routing.md` declares a work item through the review chain, with no round record. */
  const declaredBuild = (): { base: string; repo: string } => {
    const made = rootedBuild();
    git(made.repo, "checkout", "--quiet", "-b", "feature");
    write(made.repo, "agentory/threads/1-x/routing.md", routing("1-x", "feature"));
    write(made.repo, "x", "x\n");
    commitAll(made.repo, "feat: x", "1-x");
    return made;
  };

  /** Nine lines, the first and the last as given: git merges a change of the first line and a change of the last as two hunks. */
  const nine = (first: string, last: string): string => `${[first, "two", "three", "four", "five", "six", "seven", "eight", last].join("\n")}\n`;

  /** Builds a branch `feature` of the repository `rootedBuild` builds, whose `main` also holds `CLAUDE.md` and `shared.txt` of nine lines, with one commit of `x` and of `shared.txt` with its first line changed, and no records of a work item; `baseCommit` is the commit of `main`. */
  const featureBuild = (): { base: string; repo: string; baseCommit: string } => {
    const made = rootedBuild();
    write(made.repo, "CLAUDE.md", "# Working in this repository\n");
    write(made.repo, "shared.txt", nine("one", "nine"));
    commitAll(made.repo, "docs: the rules and a shared file");
    const baseCommit = git(made.repo, "rev-parse", "HEAD").trim();
    git(made.repo, "checkout", "--quiet", "-b", "feature");
    write(made.repo, "x", "x\n");
    write(made.repo, "shared.txt", nine("one, on the branch", "nine"));
    commitAll(made.repo, "feat: x");
    return { ...made, baseCommit };
  };

  /** A copy of the branch `declaredBuild` builds. */
  const declared = (): Promise<{ base: string; repo: string }> => declaredWork.copy(cleanups);

  it("reads the routing trailer of the pull request's own commits in both spellings: `IADD-Routing:`, and `Seal-Routing:`, which a commit written before the rename carries and no commit can rewrite, each refused where it names a work item no declaration names and passed where it names the declared one", async () => {
    const made = await reviewed();
    for (const [key, item] of [["IADD-Routing", "9-gone"], ["Seal-Routing", "8-gone"], ["Seal-Routing", "1-x"]] as const) {
      write(made.repo, `${item}-${key}.txt`, "x\n");
      git(made.repo, "add", "--all");
      git(made.repo, "commit", "--quiet", "-m", `chore: a commit of ${item}`, "-m", `${key}: ${item}`);
    }
    const said = check(made, "draft").output;
    expect(said).toContain("carries `IADD-Routing: 9-gone`, and no routing declaration this pull request judges names that work item");
    expect(said).toContain("carries `Seal-Routing: 8-gone`, and no routing declaration this pull request judges names that work item");
    expect(said).not.toContain("1-x`, and no routing declaration");
  });

  it("passes a ready pull request that declares no work item, and says that it examined nothing, in a repository with the records root and in one with none", async () => {
    const examinedNothing = "this pull request declared neither way, so the review-chain check examined nothing";

    const withRoot = await rootedRepository();
    git(withRoot.repo, "checkout", "--quiet", "-b", "outside");
    write(withRoot.repo, "x", "x\n");
    commitAll(withRoot.repo, "an outside contributor's change");
    const rooted = check(withRoot, "ready");
    expect(rooted.output).toContain(examinedNothing);
    expect(rooted.exit).toBe(0);

    const noRoot = await repository();
    git(noRoot.repo, "checkout", "--quiet", "-b", "outside");
    write(noRoot.repo, "x", "x\n");
    commitAll(noRoot.repo, "an outside contributor's change");
    const rootless = check(noRoot, "ready");
    expect(rootless.output).toContain(examinedNothing);
    expect(rootless.exit).toBe(0);
  });

  it("fails a ready pull request whose branch declares a work item through the review chain and holds no round record, names its routing.md, and passes the same pull request as a draft", async () => {
    const made = await declared();
    const ready = check(made, "ready");
    expect(ready.output).toContain("agentory/threads/1-x/routing.md:0  declares `through the review chain` and agentory/threads/1-x/trail/rounds/ holds no `round-N.md`");
    expect(ready.exit).toBe(1);
    // The root names both languages, so no refusal is about the root's `config.json`.
    expect(ready.output).not.toContain("config.json");
    expect(check(made, "draft").exit).toBe(0);
  });

  it("reads the root a setup of the records place wrote: a branch that declares a work item with no round record fails as a ready pull request, and no refusal names a key of config.json", async () => {
    const made = await repository();
    const plan = await planRecords(made.repo, "true", "1.2.3");
    await setUpRecords(made.repo, "true", "1.2.3", plan.stamp);
    expect(existsSync(join(made.repo, "agentory", "config.json"))).toBe(true);
    git(made.repo, "checkout", "--quiet", "-b", "feature");
    write(made.repo, "agentory/threads/1-x/routing.md", routing("1-x", "feature"));
    write(made.repo, "x", "x\n");
    commitAll(made.repo, "feat: x", "1-x");
    const ready = check(made, "ready");
    // The check tells the written root by its marker, so it judges the branch its `routing.md` names.
    expect(ready.output).toContain("agentory/threads/1-x/routing.md:0  declares `through the review chain` and agentory/threads/1-x/trail/rounds/ holds no `round-N.md`");
    expect(ready.exit).toBe(1);
    // The written `config.json` names both languages, so the check refuses nothing of it.
    expect(ready.output).not.toContain("config.json");
    expect(ready.output).not.toContain("language");
  });

  it("reads the root the move from the earlier form wrote: a work item cleared on a branch of the moved commit passes, and one whose branch the earlier form cleared before it moved its records lapses, with a new inspection owed", async () => {
    /** A repository whose `main` holds a root in the earlier form, committed. */
    const earlier = async (): Promise<{ base: string; repo: string }> => {
      const made = await repository();
      write(made.repo, "seal/README.md", "# What AgenticSeal maintains in seal/\n");
      write(made.repo, "seal/config.json", `${JSON.stringify({ "Commit and pull request language": "English", "Record language": "English", "Broad gate": "true" }, null, 2)}\n`);
      write(made.repo, ".github/workflows/owlery-seal.yml", "name: seal\n");
      commitAll(made.repo, "chore: the plugin's records");
      return made;
    };
    /** Records a round with no finding, the gate's run and a cleared verdict on the branch, under `root`, with the fence `fence` and the verdict's words of that form; gives the gate's commit. */
    const cleared = (made: { repo: string }, root: string, fence: string, verdict: string[]): string => {
      write(made.repo, `${root}/threads/1-x/routing.md`, routing("1-x", "feature"));
      write(made.repo, "x", "x\n");
      commitAll(made.repo, "feat: x", "1-x");
      const target = git(made.repo, "rev-parse", "HEAD").trim();
      write(made.repo, `${root}/threads/1-x/trail/rounds/round-1.md`, ["# Review round 1: 1-x", "", fence, `target: ${target} against main`, "```", "", "## Findings", "", "## Confirmations", ""].join("\n"));
      commitAll(made.repo, "chore: record review round 1", "1-x");
      const gate = git(made.repo, "rev-parse", "HEAD").trim();
      write(made.repo, `${root}/threads/1-x/trail/gate.md`, ["# Broad gate: 1-x", "", fence, `run: ${gate} against ${git(made.repo, "rev-parse", "main").trim()}`, "```", ""].join("\n"));
      write(made.repo, `${root}/threads/1-x/${fence === "```iadd" ? "inspection" : "guarantee"}.md`, [`# ${fence === "```iadd" ? "Inspection" : "Guarantee"}: 1-x`, "", "## Run 1", "", fence, `target: ${gate} against main`, ...verdict, "```", ""].join("\n"));
      commitAll(made.repo, "chore: record the broad gate's run and the verdict", "1-x");
      return gate;
    };

    const after = await earlier();
    await migrateRecords(after.repo, "1.2.3", (await planMigration(after.repo, "1.2.3")).stamp);
    git(after.repo, "checkout", "--quiet", "-b", "feature");
    const gate = cleared(after, "agentory", "```iadd", ["Verdict: cleared", ...DAEMONS_LINES]);
    const passed = check(after, "ready");
    expect(passed.exit, passed.output).toBe(0);
    expect(passed.output).not.toContain(gate.slice(0, 7));

    // The branch was cleared in the earlier form, and its own move lands after the cleared commit, outside the closing records.
    const before = await earlier();
    git(before.repo, "checkout", "--quiet", "-b", "feature");
    const earlierGate = cleared(before, "seal", "```seal", ["Verdict: sealed", "built-by: the session, s-1", "judged-by: s-2", "model: owl-large", "rules: owlery 0.1.0"]);
    await migrateRecords(before.repo, "1.2.3", (await planMigration(before.repo, "1.2.3")).stamp);
    const lapsed = check(before, "ready");
    expect(lapsed.output).toContain(`agentory/threads/1-x/inspection.md:0  the inspection lapsed: \``);
    expect(lapsed.output).toContain(`\` changed after the cleared commit \`${earlierGate.slice(0, 7)}\`, outside the closing records; a new inspection is owed at HEAD`);
    expect(lapsed.exit).toBe(1);
  });

  it("passes the records a cleared chain of two rounds and one fix pass left, as a ready pull request with no body: the gate's record, and the inspection whose verdict block names the fix pass's session among the builders and another as the judge, in a commit that also carries the row of the write the inspector was refused, its command allowed, and fails the same branch before round 2 for the verifying round it owes (#127)", async () => {
    // The first start stops after the fix pass: round 2's proofer answers with no record until the case lets it.
    let verifies = false;
    // The inspector asks to write a file and to run a command: its grant refuses the write, which is a row of `trail/refusals.md` in the commit that carries the inspection, and allows the command, which the sandbox bounds.
    const asks = (_prompt: string, role?: { role: string }) => (role?.role === "inspector" ? [{ tool: "Write", action: "write" as const, path: "notes.md", text: "notes.md" }, { tool: "Bash", action: "run" as const, path: null, text: "pnpm -r run check" }] : []);
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { roleAdapter: roles({ proofer: (given) => (given.round === 2 && !verifies ? "No record." : proofs(given)) }, { asks }) });
    const a = workItems[0]!;
    const worktree = { base: join(a.worktree, ".."), repo: a.worktree };
    expect(await c.startChain(a.id)).toBe("done");
    await c.chain(a.id, "stopped");
    const owed = check(worktree, "ready", true);
    expect(owed.output).toContain("a verifying round is owed");
    expect(owed.exit).toBe(1);

    verifies = true;
    expect(await c.startChain(a.id)).toBe("done");
    await c.chain(a.id, "rested");
    // The daemon's own records, read by the check's Python: the rounds, the run block and the verdict block with the daemon's lines.
    const cleared = check(worktree, "ready", false, false);
    expect(cleared.exit, cleared.output).toBe(0);
    for (const file of ["round-", "gate.md", "inspection.md:"]) expect(cleared.output, file).not.toContain(file);
    expect(git(a.worktree, "show", "--name-only", "--format=%s", "HEAD").trim().split("\n")).toEqual(["chore: record the inspector's verdict", "", "agentory/threads/1795388700-cleared-work/inspection.md", "agentory/threads/1795388700-cleared-work/trail/refusals.md"]);
    expect(readFileSync(join(a.worktree, "agentory/threads/1795388700-cleared-work/trail/refusals.md"), "utf8")).toMatch(/\n\| inspection 2 \| inspector \| Write \| writes a file \| no-write \|\n$/u);
    expect(readFileSync(join(a.worktree, "agentory/threads/1795388700-cleared-work/inspection.md"), "utf8")).toMatch(/\nbuilt-by: the session, fake-\d+\ninspected-by: fake-\d+\nmodel: fake\nrules: owlery 0\.0\.2\nworkflow: owl-chain\ninspector: owl-chain\n```\n/u);
    // A body with no inspection section is named as not read, and the same records pass with it.
    const ready = check(worktree, "ready");
    expect(ready.exit, ready.output).toBe(0);
    expect(ready.output).toContain("not read: the pull request's body, since it holds no `<!-- owlery:inspection -->` line and no `<!-- /owlery:inspection -->` line");
  });

  /**
   * The branch `declared` makes, after one round that left no finding: the
   * round's record, committed, and the gate's commit, which is the head that
   * record leaves. Nothing of the gate or the inspection is written.
   */
  const reviewedBuild = (): { base: string; repo: string; gate: string } => {
    const made = declaredBuild();
    const target = git(made.repo, "rev-parse", "HEAD").trim();
    write(made.repo, "agentory/threads/1-x/trail/rounds/round-1.md", ["# Review round 1: 1-x", "", "```iadd", `target: ${target} against main`, "```", "", "## Findings", "", "## Confirmations", ""].join("\n"));
    commitAll(made.repo, "chore: record review round 1", "1-x");
    return { ...made, gate: git(made.repo, "rev-parse", "HEAD").trim() };
  };

  /** A copy of the branch `reviewedBuild` builds. */
  const reviewed = (): Promise<{ base: string; repo: string; gate: string }> => reviewedWork.copy(cleanups);

  /** Commits the gate's record as the daemon writes it: one run block that names the gate's commit against the base's commit. */
  const gated = (made: { repo: string; gate: string }): void => {
    write(made.repo, "agentory/threads/1-x/trail/gate.md", ["# Broad gate: 1-x", "", "```iadd", `run: ${made.gate} against ${git(made.repo, "rev-parse", "main").trim()}`, "```", ""].join("\n"));
    commitAll(made.repo, "chore: record the broad gate's run", "1-x");
  };

  /** One run's section of an inspection: its heading, and a verdict block that targets the gate's commit and holds the lines given after its verdict. */
  const section = (run: number, gate: string, ...lines: string[]): string => [`## Run ${String(run)}`, "", "```iadd", `target: ${gate} against main`, "Verdict: cleared", ...lines, "```", ""].join("\n");

  /** Commits an inspection of the sections given, with whatever else the case wrote. */
  const inspected = (made: { repo: string }, ...sections: string[]): void => {
    write(made.repo, "agentory/threads/1-x/inspection.md", ["# Inspection: 1-x", "", sections.join("\n")].join("\n"));
    commitAll(made.repo, "chore: record the inspector's verdict", "1-x");
  };

  const REFUSED_CALLS = ["# Refused calls: 1-x", "", "| Stage | Role | Tool | What the call does | Rule |", "|---|---|---|---|---|", "| inspection 1 | inspector | Write | writes a file | no-write |", ""].join("\n");
  const DAEMONS_LINES = ["built-by: the session, s-1", "inspected-by: s-2", "model: owl-large", "rules: owlery 0.0.2", "workflow: owl-chain", "inspector: owl-chain"];

  /** Builds the branch `reviewedBuild` builds, gated, and cleared by one verdict block with the daemon's lines; `block` is that block's lines between its fences. */
  const clearedBuild = (): { base: string; repo: string; gate: string; block: string[] } => {
    const made = reviewedBuild();
    gated(made);
    inspected(made, section(1, made.gate, ...DAEMONS_LINES));
    return { ...made, block: [`target: ${made.gate} against main`, "Verdict: cleared", ...DAEMONS_LINES] };
  };

  /** A copy of the branch `clearedBuild` builds. */
  const clearedBranch = (): Promise<{ base: string; repo: string; gate: string; block: string[] }> => clearedWork.copy(cleanups);

  /** An inspection section written by hand in the form the daemon writes (`github.ts#inspectionSection`): its two marker lines around a heading, a sentence and an `iadd` block of the lines given. */
  const bodySection = (...block: string[]): string[] => [
    "<!-- owlery:inspection -->",
    "## Inspection",
    "",
    "The newest verdict of `agentory/threads/1-x/inspection.md`. An inspection binds the commit it names, and the check `inspection` says whether it holds at this pull request's head commit:",
    "",
    "```iadd",
    ...block,
    "```",
    "<!-- /owlery:inspection -->",
  ];

  /** What the check sent a server: each request's method, path, two of its headers and its JSON body. */
  type Sent = { method: string; url: string; authorization: string; accept: string; body: { [key: string]: unknown; output: { title: string; summary: string } } };

  /** A server on the loopback address that notes each request and answers it with `status`, closed when the case ends. */
  const server = async (status = 201): Promise<{ url: string; sent: Sent[] }> => {
    const sent: Sent[] = [];
    const listening = createServer((request, response) => {
      let text = "";
      request.setEncoding("utf8");
      request.on("data", (chunk: string) => {
        text += chunk;
      });
      request.on("end", () => {
        sent.push({ method: request.method ?? "", url: request.url ?? "", authorization: request.headers.authorization ?? "", accept: request.headers.accept ?? "", body: JSON.parse(text) as Sent["body"] });
        response.writeHead(status, { "content-type": "application/json" });
        response.end(status < 300 ? '{"id": 1}' : '{"message": "Resource not accessible by integration"}');
      });
    });
    await new Promise<void>((resolve) => listening.listen(0, "127.0.0.1", resolve));
    cleanups.push(() => new Promise<void>((resolve) => listening.close(() => resolve())));
    return { url: `http://127.0.0.1:${String((listening.address() as AddressInfo).port)}`, sent };
  };

  /** The names a run of the workflow hands the check, with the API at `url`. */
  const posting = (url: string): Record<string, string> => ({ GITHUB_TOKEN: "t0ken", GITHUB_REPOSITORY: "owner/project", GITHUB_API_URL: url });

  /**
   * Runs the check as `check` does, without blocking the server a case
   * started. The payload holds `draft`, the head commit as `head.sha`, and
   * `body`, a line with no inspection section where none is given and no body
   * where it is null.
   */
  const run = (made: { base: string; repo: string }, options: { draft?: boolean; body?: string | null; baseline?: string; args?: string[]; env?: Record<string, string> } = {}): Promise<{ exit: number | null; output: string }> => {
    const payload = join(made.base, "event.json");
    const head = git(made.repo, "rev-parse", "HEAD").trim();
    writeFileSync(payload, JSON.stringify({ pull_request: { draft: options.draft ?? false, head: { sha: head }, ...(options.body === null ? {} : { body: options.body ?? "hello" }) } }));
    return new Promise((resolve, reject) => {
      const child = spawn("python3", [CHAIN_CHECK, "--baseline", options.baseline ?? "main", ...(options.args ?? [])], {
        cwd: made.repo,
        env: { PATH: process.env.PATH ?? "/usr/bin:/bin", HOME: made.base, GITHUB_EVENT_PATH: payload, PYTHONPYCACHEPREFIX: bytecode, ...options.env },
      });
      let output = "";
      const take = (chunk: string): void => {
        output += chunk;
      };
      child.stdout.setEncoding("utf8").on("data", take);
      child.stderr.setEncoding("utf8").on("data", take);
      child.on("error", reject);
      child.on("close", (exit) => resolve({ exit, output }));
    });
  };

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
    expect(named.output).toContain("agentory/threads/1-x:0  the pull request's body, line 16: not read: ````Iadd` opens a fence like an `iadd` block and is not one");
  });

  it("passes a ready pull request whose body is the one the daemon's pull request stage wrote for a cleared chain of two rounds and one fix pass, the back of the inspection with each stage's cost among it, and names no line of it", async () => {
    const usage = { costUsd: 0.25, converted: true, models: [{ model: "fake", inputTokens: 1000, outputTokens: 200, cacheReadTokens: 3000, cacheWriteTokens: 400, costUsd: 0.25 }] };
    const { c, workItems, gh } = await standing(cleanups, ["Cleared work"], { roleAdapter: roles({}, { usage: () => usage }) });
    const a = workItems[0]!;
    expect(await c.startChain(a.id)).toBe("done");
    await c.chain(a.id, "rested");
    const created = gh.calls().findIndex((call) => call[1] === "create");
    const body = gh.bodies()[created] ?? "";
    expect(body).toContain("\n<!-- /owlery:inspection -->\n\n<!-- owlery:back -->\n## Inspection sheet\n");
    expect(body).toContain("\n| Round 1 | | under 1 min | 1,000 / 200 | 3,000 / 400 | $0.25 converted |\n");
    const passed = await run({ base: join(a.worktree, ".."), repo: a.worktree }, { body });
    expect(passed.exit, passed.output).toBe(0);
    expect(passed.output).not.toContain("the pull request's body");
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
    await refused(bodySection(...made.block.slice(0, 2), "colour: blue", ...made.block.slice(2)), "line 10: `colour: blue` is no field of a verdict block, which takes `target:`, `original:`, `Verdict:`, `built-by:`, `inspected-by:`, `model:`, `rules:`, `workflow:` and `inspector:`, each written `<key>: <value>`");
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
  }, 60_000);

  it("names the body as not read and refuses nothing of it where it holds no inspection section, where it holds two, where its closing marker does not follow its opening one, and where the payload holds no body", async () => {
    const made = await clearedBranch();
    const unread = async (body: string | null, why: string): Promise<void> => {
      const answer = await run(made, { body });
      expect(answer.output).toContain(`not read: the pull request's body, since ${why}, so no inspection section of it is compared with \`inspection.md\`, whose newest verdict block Owlery's daemon copies there\n`);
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
    expect(unjudged.output).toContain("not read: the pull request's body, since no declaration of this pull request reads, so no inspection section of it is compared with `inspection.md`");
    expect(unjudged.output).not.toContain("the pull request's body, line");
  });

  it("posts its verdict with --post as the check `inspection` on the payload's head commit, one request a run: success titled with the cleared commit and the owl chain that wrote its verdict block, failure where the head has no inspection or other records are refused, neutral for a draft that would be refused, success for a pull request that declares no work item, and failure where the check could not run; the job's exit stays the check's", async () => {
    const { url, sent } = await server();
    const env = posting(url);
    const last = (): Sent["body"] | undefined => sent.at(-1)?.body;

    const made = await clearedBranch();
    const head = git(made.repo, "rev-parse", "HEAD").trim();
    const cleared = await run(made, { body: null, args: ["--post"], env });
    expect(cleared.exit, cleared.output).toBe(0);
    expect(sent.map((request) => [request.method, request.url, request.authorization, request.accept])).toEqual([["POST", "/repos/owner/project/check-runs", "Bearer t0ken", "application/vnd.github+json"]]);
    expect(last()).toMatchObject({ name: "inspection", head_sha: head, status: "completed", conclusion: "success", output: { title: `Cleared by the Owl Chain at ${made.gate.slice(0, 7)}` } });
    expect(last()?.output.summary).toContain(["```iadd", ...made.block, "```"].join("\n"));
    expect(cleared.output).toContain(`chain-check: posted \`inspection\`, success: Cleared by the Owl Chain at ${made.gate.slice(0, 7)}\n`);

    // The inspection stands, and the body's section names another commit: the body arm alone refuses.
    const base = git(made.repo, "rev-parse", "main").trim();
    const other = await run(made, { body: bodySection(`target: ${base} against main`, ...made.block.slice(1)).join("\n"), args: ["--post"], env });
    expect(other.exit).toBe(1);
    expect(last()).toMatchObject({ head_sha: head, conclusion: "failure", output: { title: "The records are refused" } });
    expect(last()?.output.summary).toContain(`- agentory/threads/1-x:0  the pull request's body, line 7: the section's verdict block holds \`target: ${base} against main\``);

    const uninspected = await reviewed();
    gated(uninspected);
    const none = await run(uninspected, { args: ["--post"], env });
    expect(none.exit).toBe(1);
    expect(last()).toMatchObject({ head_sha: git(uninspected.repo, "rev-parse", "HEAD").trim(), conclusion: "failure", output: { title: "Not cleared: no inspection at the head commit" } });
    expect(last()?.output.summary).toContain("- agentory/threads/1-x/inspection.md:0  git carries no inspection file");

    const draft = await run(uninspected, { draft: true, args: ["--post"], env });
    expect(draft.exit).toBe(0);
    expect(last()).toMatchObject({ conclusion: "neutral", output: { title: "Draft: judged when it is ready" } });
    expect(last()?.output.summary).toContain("- agentory/threads/1-x/inspection.md:0  git carries no inspection file");

    const outside = await rootedRepository();
    git(outside.repo, "checkout", "--quiet", "-b", "outside");
    write(outside.repo, "x", "x\n");
    commitAll(outside.repo, "an outside contributor's change");
    const undeclared = await run(outside, { args: ["--post"], env });
    expect(undeclared.exit).toBe(0);
    expect(last()).toMatchObject({ conclusion: "success", output: { title: "Not judged: no work item is declared" } });

    const broken = await run(made, { baseline: "no-such-branch", args: ["--post"], env });
    expect(broken.exit).toBe(2);
    expect(last()).toMatchObject({ head_sha: head, conclusion: "failure", output: { title: "The inspection check could not run" } });
    expect(sent).toHaveLength(6);
  }, 60_000);

  it("keeps its exit code where GitHub refuses the post and prints one notice with GitHub's status, and sends nothing without --post, without GITHUB_TOKEN, under --worktree or under --inspecting", async () => {
    const refusing = await server(403);
    const made = await clearedBranch();
    const uninspected = await reviewed();
    for (const [branch, exit] of [[made, 0], [uninspected, 1]] as const) {
      const answer = await run(branch, { body: null, args: ["--post"], env: posting(refusing.url) });
      expect(answer.exit, answer.output).toBe(exit);
      expect(answer.output.split("`inspection` was not posted: GitHub answered 403")).toHaveLength(2);
    }
    expect(refusing.sent).toHaveLength(2);

    const quiet = await server();
    const { GITHUB_TOKEN: _token, ...tokenless } = posting(quiet.url);
    expect((await run(made, { body: null, env: posting(quiet.url) })).exit).toBe(0);
    const noToken = await run(made, { body: null, args: ["--post"], env: tokenless });
    expect(noToken.exit).toBe(0);
    expect(noToken.output).toContain("`inspection` was not posted: the environment holds no `GITHUB_TOKEN`");
    // The working tree is not what CI posts on, and the broad gate's own run comes before the inspection.
    for (const [flag, why] of [["--worktree", "--worktree reads the working tree, and CI posts the check from HEAD"], ["--inspecting", "--inspecting runs before the inspector writes `inspection.md`"]] as const) {
      expect((await run(made, { body: null, args: ["--post", flag], env: posting(quiet.url) })).output).toContain(`\`inspection\` was not posted: ${why}\n`);
    }
    expect(quiet.sent).toEqual([]);
  }, 60_000);

  it("posts a ready pull request whose inspection a later commit lapsed as a failure titled with the lapsed inspection and its cleared commit, naming the Owl Chain where each lapsed verdict block holds `workflow: owl-chain` and no workflow where one holds none, though it holds a `rules:` line, also where the commit after the inspection was taken back and the inspection arm refuses nothing, posts the same head as a draft as neutral, keeps the title of no inspection for a head with no inspection and for one whose newest verdict is withheld, which no later commit lapses, and titles as lapsed an inspection whose commit HEAD does not descend from or the repository cannot resolve", async () => {
    const { url, sent } = await server();
    const env = posting(url);
    const last = (): Sent["body"] | undefined => sent.at(-1)?.body;
    const LAPSED = (gate: string): string => `Inspection of the Owl Chain lapsed: a commit landed after ${gate.slice(0, 7)}`;

    const changed = await clearedBranch();
    write(changed.repo, "x", "x, changed\n");
    commitAll(changed.repo, "fix: x", "1-x");
    const lapsed = await run(changed, { body: null, args: ["--post"], env });
    expect(lapsed.exit, lapsed.output).toBe(1);
    expect(last()).toMatchObject({ head_sha: git(changed.repo, "rev-parse", "HEAD").trim(), conclusion: "failure", output: { title: LAPSED(changed.gate) } });
    expect(last()?.output.summary).toContain(`- agentory/threads/1-x/inspection.md:0  the inspection lapsed: \`x\` changed after the cleared commit \`${changed.gate.slice(0, 7)}\``);
    expect(lapsed.output).toContain(`chain-check: posted \`inspection\`, failure: ${LAPSED(changed.gate)}\n`);

    // A verdict block that names no workflow is not the Owl Chain's, though it holds Owlery's `rules:` line, so the title of its lapsed inspection names no workflow.
    const unnamed = await reviewed();
    gated(unnamed);
    inspected(unnamed, section(1, unnamed.gate, ...DAEMONS_LINES.slice(0, 4)));
    write(unnamed.repo, "x", "x, changed\n");
    commitAll(unnamed.repo, "fix: x", "1-x");
    expect((await run(unnamed, { body: null, args: ["--post"], env })).exit).toBe(1);
    expect(last()).toMatchObject({ conclusion: "failure", output: { title: `Inspection lapsed: a commit landed after ${unnamed.gate.slice(0, 7)}` } });
    // A verdict block with none of the daemon's lines is not the Owl Chain's either.
    const plugins = await reviewed();
    gated(plugins);
    inspected(plugins, section(1, plugins.gate));
    write(plugins.repo, "x", "x, changed\n");
    commitAll(plugins.repo, "fix: x", "1-x");
    expect((await run(plugins, { body: null, args: ["--post"], env })).exit).toBe(1);
    expect(last()).toMatchObject({ conclusion: "failure", output: { title: `Inspection lapsed: a commit landed after ${plugins.gate.slice(0, 7)}` } });
    // Nor where one of two lapsed inspections is the owl chain's: a second work item on the branch, cleared at the same commit by a block with no `rules:` line.
    const two = await clearedBranch();
    write(two.repo, "agentory/threads/2-y/routing.md", routing("2-y", "feature"));
    write(two.repo, "agentory/threads/2-y/trail/gate.md", ["# Broad gate: 2-y", "", "```iadd", `run: ${two.gate} against ${git(two.repo, "rev-parse", "main").trim()}`, "```", ""].join("\n"));
    write(two.repo, "agentory/threads/2-y/inspection.md", ["# Inspection: 2-y", "", section(1, two.gate)].join("\n"));
    commitAll(two.repo, "chore: record the second work item's inspection", "2-y");
    write(two.repo, "x", "x, changed\n");
    commitAll(two.repo, "fix: x", "1-x");
    const both = await run(two, { body: null, args: ["--post"], env });
    expect(both.exit).toBe(1);
    expect(both.output).toContain("agentory/threads/2-y/inspection.md:0  the inspection lapsed");
    expect(last()).toMatchObject({ conclusion: "failure", output: { title: `Inspection lapsed: a commit landed after ${two.gate.slice(0, 7)}` } });

    // The tree at the head is the cleared tree, and the rounds arm and the gate arm read the two commits after the inspection.
    const back = await clearedBranch();
    write(back.repo, "x", "x, changed\n");
    commitAll(back.repo, "fix: x", "1-x");
    write(back.repo, "x", "x\n");
    commitAll(back.repo, "revert: x", "1-x");
    const taken = await run(back, { body: null, args: ["--post"], env });
    expect(taken.exit, taken.output).toBe(1);
    expect(last()).toMatchObject({ conclusion: "failure", output: { title: LAPSED(back.gate) } });
    expect(last()?.output.summary).not.toContain("inspection.md:");
    expect(last()?.output.summary).toContain("- agentory/threads/1-x/trail/rounds/round-1.md:0  the last round's `target:` is behind HEAD");

    const draft = await run(changed, { draft: true, body: null, args: ["--post"], env });
    expect(draft.exit).toBe(0);
    expect(last()).toMatchObject({ conclusion: "neutral", output: { title: "Draft: judged when it is ready" } });

    const uninspected = await reviewed();
    gated(uninspected);
    expect((await run(uninspected, { body: null, args: ["--post"], env })).exit).toBe(1);
    expect(last()).toMatchObject({ conclusion: "failure", output: { title: "Not cleared: no inspection at the head commit" } });
    // A withheld verdict is no inspection, so a commit after it lapses none.
    const withheld = await reviewed();
    gated(withheld);
    inspected(withheld, section(1, withheld.gate, ...DAEMONS_LINES).replace("Verdict: cleared", "Verdict: withheld reason: x"));
    write(withheld.repo, "x", "x, changed\n");
    commitAll(withheld.repo, "fix: x", "1-x");
    expect((await run(withheld, { body: null, args: ["--post"], env })).exit).toBe(1);
    expect(last()).toMatchObject({ conclusion: "failure", output: { title: "Not cleared: no inspection at the head commit" } });
    expect(last()?.output.summary).toContain(`- agentory/threads/1-x/inspection.md:0  the inspection is behind HEAD: \`x\` changed after the commit it names, \`${withheld.gate.slice(0, 7)}\`, outside the closing records\n`);
    expect(last()?.output.summary).not.toContain("the inspection lapsed");
    // A withheld verdict and a merge of the base after it that keeps the branch's tree over the base's change of `README.md`: no inspection lapsed, and the arm names the path whose content on the base the head does not hold.
    const withheldMerged = await reviewed();
    gated(withheldMerged);
    inspected(withheldMerged, section(1, withheldMerged.gate, ...DAEMONS_LINES).replace("Verdict: cleared", "Verdict: withheld reason: x"));
    mergeMain(withheldMerged.repo, (repo) => write(repo, "README.md", "a repository, changed on the base\n"), ["-s", "ours"]);
    expect((await run(withheldMerged, { body: null, args: ["--post"], env })).exit).toBe(1);
    expect(last()).toMatchObject({ conclusion: "failure", output: { title: "Not cleared: no inspection at the head commit" } });
    expect(last()?.output.summary).toContain(`- agentory/threads/1-x/inspection.md:0  the inspection is behind HEAD: the base's \`README.md\` changed after the commit it names, \`${withheldMerged.gate.slice(0, 7)}\`, forked from it, and HEAD does not hold the base's content there\n`);

    // An inspection whose commit HEAD does not descend from, and one whose commit the repository does not hold, have lapsed, as the daemon reads them.
    const off = await reviewed();
    gated(off);
    git(off.repo, "checkout", "--quiet", "-b", "aside", "main");
    write(off.repo, "aside.txt", "Aside\n");
    commitAll(off.repo, "feat: aside");
    const aside = git(off.repo, "rev-parse", "HEAD").trim();
    git(off.repo, "checkout", "--quiet", "feature");
    inspected(off, section(1, aside, ...DAEMONS_LINES));
    expect((await run(off, { body: null, args: ["--post"], env })).exit).toBe(1);
    expect(last()).toMatchObject({ conclusion: "failure", output: { title: LAPSED(aside) } });
    expect(last()?.output.summary).toContain(`- agentory/threads/1-x/inspection.md:0  the inspection lapsed: HEAD does not descend from the cleared commit \`${aside.slice(0, 7)}\`; a new inspection is owed at HEAD`);
    const nowhere = await reviewed();
    gated(nowhere);
    inspected(nowhere, section(1, "d".repeat(40), ...DAEMONS_LINES));
    expect((await run(nowhere, { body: null, args: ["--post"], env })).exit).toBe(1);
    expect(last()).toMatchObject({ conclusion: "failure", output: { title: LAPSED("d".repeat(40)) } });
    expect(last()?.output.summary).toContain(`- agentory/threads/1-x/inspection.md:0  the inspection lapsed: this repository cannot resolve the cleared commit \`${"d".repeat(40)}\`; a new inspection is owed at HEAD`);
    expect(sent).toHaveLength(11);
  }, 60_000);

  /** Commits the work item's `routing.md` with the row `Inspection` answered so, beside its other rows. */
  const routedWith = (made: { repo: string }, item: string, answer: string): void => {
    write(made.repo, `agentory/threads/${item}/routing.md`, routing(item, "feature").replace("| Automation | yes |", `| Automation | yes |\n| Inspection | ${answer} |`));
    commitAll(made.repo, `docs: route ${item} with the inspection answered ${answer}`, item);
  };

  it("posts a ready pull request whose one work item's route takes no inspection, and whose rounds hold with no inspection, as a failure titled with the route", async () => {
    const { url, sent } = await server();
    const made = await reviewed();
    routedWith(made, "1-x", "none");
    const failed = await run(made, { body: null, args: ["--post"], env: posting(url) });
    expect(failed.exit, failed.output).toBe(1);
    expect(sent.at(-1)?.body).toMatchObject({ conclusion: "failure", output: { title: "Not cleared: the work item's route takes no inspection" } });
    expect(failed.output).toContain("agentory/threads/1-x/inspection.md:0  git carries no inspection file");
  });

  it("keeps the title of no inspection for the same branch where its routing answers `Inspection` with `the inspector`, or with an answer outside the row's two", async () => {
    const { url, sent } = await server();
    for (const answer of ["the inspector", "None"]) {
      const made = await reviewed();
      routedWith(made, "1-x", answer);
      expect((await run(made, { body: null, args: ["--post"], env: posting(url) })).exit).toBe(1);
      expect(sent.at(-1)?.body, answer).toMatchObject({ conclusion: "failure", output: { title: "Not cleared: no inspection at the head commit" } });
    }
  });

  it("keeps the title of no inspection where one of two judged work items with no inspection takes none by its route and the other takes one", async () => {
    const { url, sent } = await server();
    const made = await reviewed();
    routedWith(made, "1-x", "none");
    write(made.repo, "agentory/threads/2-y/routing.md", routing("2-y", "feature"));
    commitAll(made.repo, "docs: route the second work item", "2-y");
    const failed = await run(made, { body: null, args: ["--post"], env: posting(url) });
    expect(failed.exit).toBe(1);
    expect(failed.output).toContain("agentory/threads/2-y/inspection.md:0  git carries no inspection file");
    expect(sent.at(-1)?.body).toMatchObject({ conclusion: "failure", output: { title: "Not cleared: no inspection at the head commit" } });
  });

  it("passes the records the AgenticSeal plugin's process leaves, each commit in them short, as a ready pull request whose body the plugin composed with no inspection section, and posts it as cleared at the verdict's commit: a routing that names a framer and a crafter, a design whose rule changes are none and that ends with the framer's mark, its plan, a round, the gate's run, and a verdict block of a target and a verdict alone", async () => {
    const { url, sent } = await server();
    const made = await rootedRepository();
    const base = git(made.repo, "rev-parse", "--short=7", "main").trim();
    git(made.repo, "checkout", "--quiet", "-b", "feature");
    write(made.repo, "agentory/threads/1-x/routing.md", routing("1-x", "feature", "framer", "crafter"));
    commitAll(made.repo, "docs: route the 1-x work item", "1-x");
    write(made.repo, "agentory/threads/1-x/frame/design.md", ["# Design: x (#1)", "", "## Scope", "", "1. **x holds one line.**", "", "## Rule changes", "", "- nothing", "  why: The work states no rule.", "", "## Removes", "", "| Removes | Coordinate | Where it lands, or why it can go |", "|---|---|---|", "| nothing | | |", "", "Framed 2026-11-24 by framer, before the build.", ""].join("\n"));
    write(made.repo, "agentory/threads/1-x/frame/plan.md", ["# Implementation Plan: x (#1)", "", "## Phases", "", "| Phase | Delivers | Verified by | Status |", "|---|---|---|---|", "| 1 | x | Scenario 1 | |", ""].join("\n"));
    commitAll(made.repo, "docs: frame the 1-x work item", "1-x");
    write(made.repo, "x", "x\n");
    commitAll(made.repo, "feat: x", "1-x");
    const built = git(made.repo, "rev-parse", "--short=7", "HEAD").trim();
    write(made.repo, "agentory/threads/1-x/trail/rounds/round-1.md", ["# Review round 1: 1-x", "", "```iadd", `target: ${built} against ${base}`, "```", "", "The round read the diff whole.", "", "## Findings", "", "## Confirmations", ""].join("\n"));
    commitAll(made.repo, "chore: record review round 1", "1-x");
    const gate = git(made.repo, "rev-parse", "--short=7", "HEAD").trim();
    write(made.repo, "agentory/threads/1-x/trail/gate.md", ["# 1-x — broad gate", "", "```iadd", `run: ${gate} against ${base}`, "```", ""].join("\n"));
    commitAll(made.repo, "chore: record the broad gate's run", "1-x");
    const inspection = ["# Inspection: 1-x", "", `Audited at \`${gate}\` against the base \`main\`, resolved to \`${base}\`.`, "", "## The parties", "", "| Party | Says | Agrees with | Disagrees with |", "|---|---|---|---|", "| The design | x | the diff | none |", "", "```iadd", `target: ${gate} against ${base}`, "Verdict: cleared", "```", ""];
    write(made.repo, "agentory/threads/1-x/inspection.md", inspection.join("\n"));
    commitAll(made.repo, "chore: record the inspector's verdict", "1-x");
    const body = ["x holds one line.", "", "## From the records", "", "## Broad gate", "", "From `trail/gate.md`.", "", "```iadd", `run: ${gate} against ${base}`, "```", ""].join("\n");

    const passed = await run(made, { body, args: ["--post"], env: posting(url) });
    expect(passed.exit, passed.output).toBe(0);
    expect(passed.output).toContain("not read: the pull request's body, since it holds no `<!-- owlery:inspection -->` line and no `<!-- /owlery:inspection -->` line");
    expect(passed.output).not.toContain("agentory/threads/1-x/");
    expect(sent.map((request) => request.body)).toMatchObject([{ conclusion: "success", output: { title: `Cleared at ${gate}` } }]);
  }, 60_000);

  it("reads a frame Owlery's frame stage committed as its arms `frame` and `rule changes` read one: a routing that names a framer, and the stage's one commit of the three files whose design ends with the framer's mark and holds a block of rule changes, leave neither arm a problem, where the routing alone leaves the frame arm one (scenario 4 of #52)", async () => {
    const made = await rootedRepository();
    git(made.repo, "checkout", "--quiet", "-b", "feature");
    write(made.repo, "agentory/threads/1-x/routing.md", routing("1-x", "feature", "framer", "crafter"));
    commitAll(made.repo, "chore: declare the routing of the work item", "1-x");
    const unframed = check(made, "draft");
    expect(unframed.output).toContain("declares `Planning | framer` and git carries no agentory/threads/1-x/frame/design.md");
    const design = ["# Design: x (#1)", "", "## Scope", "", "1. **x holds one line.**", "", "## Rule changes", "", "- change", "  file: docs/x.md", "  section: X", "  from: x holds no line.", "  to: **x holds one line.** Its reader reads one.", "", "## Removes", "", "| Removes | Coordinate | Where it lands, or why it can go |", "|---|---|---|", "| nothing | | |", "", "Framed 2026-11-29 by framer, before the build.", ""].join("\n");
    for (const [file, text] of [["design.md", design], ["plan.md", "# Implementation Plan: x (#1)\n"], ["questions.md", "# Questions for the planner: x (#1)\n"]] as const) write(made.repo, `agentory/threads/1-x/frame/${file}`, text);
    const at = git(made.repo, "rev-parse", "HEAD").trim();
    await recordFrame({ worktree: made.repo, branch: "feature", directory: join(made.repo, "agentory/threads/1-x") }, { rounds: [], openQuestion: false, reversals: [], head: at, base: "main", changed: [], directory: "agentory/threads/1-x", gateCommit: null, sinceGate: [], droppedSinceGate: [], inspected: null, gateInputUnread: null, verdicts: [], clearedCommit: null, sinceCleared: null, review: "through the review chain", inspection: "the inspector", left: null, planning: "framer", implementation: null, phases: null, framed: false, folds: [], reframed: [], converged: [], built: false });
    expect(git(made.repo, "log", "-1", "--format=%s%n%b").trim()).toBe("chore: record the frame of the work item\nIADD-Routing: 1-x");
    const framed = check(made, "draft");
    for (const line of framed.output.split("\n").filter((said) => said.includes("frame/") || /rule changes|Rule changes/u.test(said))) expect(line).toBe("");
    expect(framed.output).not.toContain("declares `Planning | framer`");
  });

  it("reads a reframe Owlery committed after round 1 as its arm `frame` reads one: the design's `Reframed … by framer, after round 1.` line under the mark leaves the arm no problem, where such a line by another party leaves it one (#55, Scope item 7)", async () => {
    const made = await rootedRepository();
    git(made.repo, "checkout", "--quiet", "-b", "feature");
    write(made.repo, "agentory/threads/1-x/routing.md", routing("1-x", "feature", "framer", "crafter"));
    const design = ["# Design: x (#1)", "", "## Scope", "", "1. **x holds one line.**", "", "## Rule changes", "", "- nothing", "  why: The work states no rule.", "", "## Removes", "", "| Removes | Coordinate | Where it lands, or why it can go |", "|---|---|---|", "| nothing | | |", "", "Framed 2026-11-29 by framer, before the build.", ""].join("\n");
    for (const [file, text] of [["design.md", design], ["plan.md", "# Implementation Plan: x (#1)\n"], ["questions.md", "# Questions for the planner: x (#1)\n"]] as const) write(made.repo, `agentory/threads/1-x/frame/${file}`, text);
    commitAll(made.repo, "chore: record the frame of the work item", "1-x");
    write(made.repo, "agentory/threads/1-x/frame/design.md", `${design.replace("1. **x holds one line.**", "1. **x holds one line, which ends with a full stop.**")}Reframed 2026-12-01 by framer, after round 1.\n`);
    const at = git(made.repo, "rev-parse", "HEAD").trim();
    await recordFrame({ worktree: made.repo, branch: "feature", directory: join(made.repo, "agentory/threads/1-x") }, { rounds: [], openQuestion: false, reversals: [], head: at, base: "main", changed: [], directory: "agentory/threads/1-x", gateCommit: null, sinceGate: [], droppedSinceGate: [], inspected: null, gateInputUnread: null, verdicts: [], clearedCommit: null, sinceCleared: null, review: "through the review chain", inspection: "the inspector", left: null, planning: "framer", implementation: null, phases: null, framed: true, folds: [], reframed: [], converged: [], built: false }, undefined, undefined, 1);
    expect(git(made.repo, "log", "-1", "--format=%s%n%b").trim()).toBe("chore: record the reframe after round 1\nIADD-Routing: 1-x");
    const reframed = check(made, "draft");
    for (const line of reframed.output.split("\n").filter((said) => said.includes("frame/"))) expect(line).toBe("");
    write(made.repo, "agentory/threads/1-x/frame/design.md", `${design}Reframed 2026-12-01 by the session, after round 1.\n`);
    commitAll(made.repo, "docs: reframe by hand", "1-x");
    expect(check(made, "draft").output).toContain("agentory/threads/1-x/routing.md says `Planning | framer` and agentory/threads/1-x/frame/design.md's foot says `Reframed 2026-12-01 by the session, after round 1.`");
  });

  it("starts no git command twice in one run, on a cleared branch and on one whose inspection a later commit lapsed, where several arms read the same records and the same commits: a read the run made before is given its first answer", async () => {
    /** The arguments of each git process a run started, from the events git wrote in `trace`, one file a process. */
    const started = (trace: string): string[] =>
      readdirSync(trace).flatMap((file) => {
        const events = readFileSync(join(trace, file), "utf8").split("\n").filter((line) => line !== "").map((line) => JSON.parse(line) as { event: string; argv?: string[] });
        return events.filter(({ event }) => event === "start").map(({ argv }) => (argv ?? []).slice(1).join(" "));
      });
    const cleared = await clearedBranch();
    const lapsed = await clearedBranch();
    write(lapsed.repo, "x", "x, changed\n");
    commitAll(lapsed.repo, "fix: x", "1-x");
    for (const [name, made, exit] of [["cleared", cleared, 0], ["lapsed", lapsed, 1]] as const) {
      const trace = join(made.base, "trace");
      mkdirSync(trace);
      const answer = await run(made, { body: null, env: { GIT_TRACE2_EVENT: trace } });
      expect(answer.exit, answer.output).toBe(exit);
      const asked = started(trace);
      // `chain_check.py#originals_of`, `#inspection` and `#newest_verdict` each read the inspection at HEAD.
      expect(asked.filter((args) => args.endsWith(" show HEAD:agentory/threads/1-x/inspection.md")), name).toHaveLength(1);
      expect(asked.filter((args, index) => asked.indexOf(args) !== index), name).toEqual([]);
    }
  });

  it("passes the gate's record and the inspection as the daemon writes them: a run block that names the head, then a verdict block with the lines on who built and who judged that targets the same commit, in a commit that also carries trail/refusals.md, and fails where that commit carries another file of the work item", async () => {
    const made = await reviewed();
    gated(made);
    write(made.repo, "agentory/threads/1-x/trail/refusals.md", REFUSED_CALLS);
    inspected(made, section(1, made.gate, ...DAEMONS_LINES));
    const cleared = check(made, "ready", false, false);
    expect(cleared.exit, cleared.output).toBe(0);
    expect(cleared.output).not.toContain("inspection.md:");

    // Only the closing records follow the cleared commit: a decision committed after it lapses the inspection.
    write(made.repo, "agentory/threads/1-x/decisions.md", DECISIONS);
    commitAll(made.repo, "chore: record a decision and a question", "1-x");
    const behind = check(made, "ready", false, false);
    expect(behind.output).toContain(`agentory/threads/1-x/inspection.md:0  the inspection lapsed: \`agentory/threads/1-x/decisions.md\` changed after the cleared commit \`${made.gate.slice(0, 7)}\`, outside the closing records; a new inspection is owed at HEAD\n`);
    expect(behind.exit).toBe(1);
  });

  /**
   * Has `main` gain what `gain` writes, in a commit of its own, and merges
   * `main` into `feature` with git's options given: `resolve` writes what
   * the merge commit itself changes, before it is made.
   */
  const mergeMain = (repo: string, gain: (repo: string) => void, options: string[] = [], resolve?: (repo: string) => void): void => {
    git(repo, "checkout", "--quiet", "main");
    gain(repo);
    git(repo, "add", "--all");
    git(repo, "commit", "--quiet", "--allow-empty", "-m", "feat: the base moves");
    git(repo, "checkout", "--quiet", "feature");
    git(repo, "merge", "--quiet", "--no-ff", "--no-commit", ...options, "main");
    resolve?.(repo);
    git(repo, "add", "--all");
    git(repo, "commit", "--quiet", "--no-edit");
    expect(git(repo, "rev-list", "--parents", "-n", "1", "HEAD").trim().split(" ")).toHaveLength(3);
  };

  /**
   * A branch `feature` as `featureBuild` builds it, then the records of a
   * chain that cleared it, as the daemon writes and commits them; `gate` is
   * the cleared commit, and `item` the work item as the daemon's reader
   * takes it.
   */
  const clearedHistory = async (given: { inspection?: boolean; verdict?: string; target?: string } = {}) => {
    const { baseCommit: base, ...made } = await featureWork.copy(cleanups);
    const gate = commitInspection(made.repo, { workItem: "1-x", branch: "feature", base, ...given });
    return { ...made, gate, item: { worktree: made.repo, branch: "feature", baseBranch: "main", baseCommit: base } };
  };
  type Cleared = Awaited<ReturnType<typeof clearedHistory>>;

  const GATE_AT = "agentory/threads/1-x/trail/gate.md";

  /** Commits a run of the broad gate at the head, below the runs the gate's record holds, as the daemon's gate stage writes it. */
  const gatedAtHead = (repo: string): void => {
    write(repo, GATE_AT, gateText(git(repo, "show", `HEAD:${GATE_AT}`), "1-x", { head: git(repo, "rev-parse", "HEAD").trim(), base: git(repo, "rev-parse", "main").trim() }));
    commitAll(repo, "chore: record the broad gate's run");
  };

  /** The check's line for a newest gate run, at the cleared commit `gate`, that a merge left behind HEAD at `path`. */
  const GATE_BEHIND = (path: string, gate: string): string => `${GATE_AT}:0  the newest gate run is behind HEAD: \`${path}\` changed after the commit it names, \`${gate.slice(0, 7)}\`, ${UNDECLARED}\n`;
  /** The check's line for a cleared inspection that lapsed where the head's content of `path` moved since the cleared commit. */
  const LAPSED_AT = (path: string, gate: string): string => `agentory/threads/1-x/inspection.md:0  the inspection lapsed: \`${path}\` changed after the cleared commit \`${gate.slice(0, 7)}\`, outside the closing records; a new inspection is owed at HEAD\n`;
  /** The check's line for a cleared inspection that lapsed where the base's content of `path` moved and the head does not hold it. */
  const DROPPED_AT = (path: string, gate: string): string => `agentory/threads/1-x/inspection.md:0  the inspection lapsed: the base's \`${path}\` changed after the cleared commit \`${gate.slice(0, 7)}\` forked from it, and HEAD does not hold the base's content there; a new inspection is owed at HEAD\n`;
  /** The daemon's sentences of the same three. */
  const GATE_OWED = (gate: string): string => `The broad gate is owed after the cleared commit \`${gate.slice(0, 7)}\`.`;
  const CHANGED_AFTER = (path: string, gate: string): string => `\`${path}\` changed after the cleared commit \`${gate.slice(0, 7)}\`.`;
  const DROPPED_SAYS = (path: string, gate: string): string => `The base's \`${path}\` changed after the cleared commit \`${gate.slice(0, 7)}\` forked from it, and the head does not hold the base's content there.`;

  /**
   * The merges of the base after a cleared inspection, each with the line
   * the check prints and the sentence the daemon says, or null for both
   * where the inspection holds at the head: the base's own change keeps it,
   * and the gate is owed again at the merge.
   */
  const MERGES: [string, (made: Cleared) => void, ((gate: string) => string) | null, ((gate: string) => string) | null][] = [
    ["a merge of a base that gained another file, with no run of the gate at the merge", ({ repo }) => mergeMain(repo, (at) => write(at, "other.txt", "Another file\n")), (gate) => GATE_BEHIND("other.txt", gate), GATE_OWED],
    ["the same merge, with a run of the gate at the merge", ({ repo }) => {
      mergeMain(repo, (at) => write(at, "other.txt", "Another file\n"));
      gatedAtHead(repo);
    }, null, null],
    // The head of #452 the issue names: the merge of #450, which brought one line of `CLAUDE.md`.
    ["a merge of a base that changed a line of CLAUDE.md, with a run of the gate at the merge", ({ repo }) => {
      mergeMain(repo, (at) => write(at, "CLAUDE.md", "# Working in this repository\n\nA heavy check runs where its input changed.\n"));
      gatedAtHead(repo);
    }, null, null],
    ["the same merge of CLAUDE.md, with no run of the gate at the merge", ({ repo }) => mergeMain(repo, (at) => write(at, "CLAUDE.md", "# Working in this repository\n\nA heavy check runs where its input changed.\n")), (gate) => GATE_BEHIND("CLAUDE.md", gate), GATE_OWED],
    ["a merge commit that itself changes a source file, with a run of the gate at the merge", ({ repo }) => {
      mergeMain(repo, () => undefined, [], (at) => write(at, "x", "x, edited in the merge\n"));
      gatedAtHead(repo);
    }, (gate) => LAPSED_AT("x", gate), (gate) => CHANGED_AFTER("x", gate)],
    // The base never changed the path, so the head holds it as the base does only because the resolution took the work's change there back.
    ["a merge commit that itself writes a file the branch changed back to the base's content, with a run of the gate at the merge", ({ repo }) => {
      mergeMain(repo, () => undefined, [], (at) => write(at, "shared.txt", nine("one", "nine")));
      gatedAtHead(repo);
    }, (gate) => LAPSED_AT("shared.txt", gate), (gate) => CHANGED_AFTER("shared.txt", gate)],
    ["a merge commit that itself removes a file the branch added, with a run of the gate at the merge", ({ repo }) => {
      mergeMain(repo, () => undefined, [], (at) => git(at, "rm", "--quiet", "x"));
      gatedAtHead(repo);
    }, (gate) => LAPSED_AT("x", gate), (gate) => CHANGED_AFTER("x", gate)],
    ["a clean merge of a branch hunk and a base hunk of one file, with a run of the gate at the merge", ({ repo }) => {
      mergeMain(repo, (at) => write(at, "shared.txt", nine("one", "nine, on the base")));
      expect(git(repo, "show", "HEAD:shared.txt")).toBe(nine("one, on the branch", "nine, on the base"));
      gatedAtHead(repo);
    }, (gate) => LAPSED_AT("shared.txt", gate), (gate) => CHANGED_AFTER("shared.txt", gate)],
    ["a merge that keeps the cleared content of a file over the base's change of it, with a run of the gate at the merge", ({ repo }) => {
      mergeMain(repo, (at) => write(at, "shared.txt", nine("one", "nine, on the base")), ["-s", "ours"]);
      gatedAtHead(repo);
    }, (gate) => DROPPED_AT("shared.txt", gate), (gate) => DROPPED_SAYS("shared.txt", gate)],
    // The head's tree is the cleared tree, so the gate holds at the cleared commit; the daemon owes the gate again, since no inspection of that commit can hold at the head.
    ["the same keeping merge, with no run of the gate at the merge", ({ repo }) => mergeMain(repo, (at) => write(at, "shared.txt", nine("one", "nine, on the base")), ["-s", "ours"]), (gate) => DROPPED_AT("shared.txt", gate), (gate) => DROPPED_SAYS("shared.txt", gate)],
    ["a merge of a base that committed the file the branch committed before the inspection, byte for byte", ({ repo }) => mergeMain(repo, (at) => write(at, "x", "x\n")), null, null],
    ["a merge of a base that gained a commit and its revert", ({ repo }) => {
      mergeMain(repo, (at) => {
        write(at, "other.txt", "Another file\n");
        commitAll(at, "feat: another file");
        git(at, "rm", "--quiet", "other.txt");
      });
    }, null, null],
    // The base's change of a file of the work item's own directory is no part of the work the inspection read.
    ["a merge that keeps the branch's tree over the base's change of a file of the work item's directory", ({ repo }) => mergeMain(repo, (at) => write(at, "agentory/threads/1-x/notes.md", "notes\n"), ["-s", "ours"]), null, null],
  ];

  it("gives one answer, in the check and in the daemon, for each merge of the base after the inspection: the base's own change keeps the inspection and owes the gate at the merge, and a path the pull request still changes whose content the merge moved, or whose content on the base the head does not hold, lapses it, as does a path the base never moved at which the merge took the work's change back", async () => {
    const answers = [];
    const owed = [];
    for (const [name, make, line, says] of MERGES) {
      const made = await clearedHistory();
      make(made);
      const inspection = await workItemInspection(made.item, git(made.repo, "rev-parse", "HEAD").trim());
      const checked = check(made, "ready", false, false);
      // Every line the check prints of the work item's records: the round's, the gate's and the inspection's among them, so a merge that owes a round, or a gate whose run holds, prints one more.
      const printed = checked.output.split("\n").filter((said) => said.startsWith("agentory/threads/1-x/"));
      answers.push([name, inspection, checked.exit, printed]);
      owed.push([name, says === null ? { state: "cleared", commit: made.gate, why: null } : { state: "lapsed", commit: made.gate, why: says(made.gate) }, line === null ? 0 : 1, line === null ? [] : [line(made.gate).trimEnd()]]);
    }
    expect(answers).toEqual(owed);
  }, 120_000);

  /** What the check's gate arm says of a path outside the work item's records where `Check inputs` names no input, where it names one that does not read or that git refuses, and of a path of a declared input. */
  const UNDECLARED = "outside the work item's records, the broad gate's input where `Check inputs` of `agentory/config.json` names none";
  const UNREAD_INPUT = "outside the work item's records, the broad gate's input where `Check inputs` of `agentory/config.json` does not read";
  const DECLARED = "a path of the broad gate's input, which `Check inputs` of `agentory/config.json` names";

  /**
   * A branch `feature` as `featureBuild` builds it, with `config.json`
   * declaring the broad gate's input `inputs` where it is given, in a commit
   * before the routing's, then the records of a chain that cleared it, as
   * `clearedHistory` commits them.
   */
  const declaredHistory = async (inputs: unknown) => {
    const { baseCommit: base, ...made } = await featureWork.copy(cleanups);
    if (inputs !== undefined) {
      write(made.repo, "agentory/config.json", `${JSON.stringify({ "Commit and pull request language": "English", "Record language": "English", "Broad gate": "true", "Check inputs": { "Broad gate": inputs } }, null, 2)}\n`);
      commitAll(made.repo, "chore: name the broad gate's input");
    }
    const gate = commitInspection(made.repo, { workItem: "1-x", branch: "feature", base });
    return { ...made, gate };
  };

  /** Commits a file and gives the commit. */
  const committed = (repo: string, path: string, text: string, subject: string): string => {
    write(repo, path, text);
    commitAll(repo, subject);
    return git(repo, "rev-parse", "HEAD").trim();
  };

  it("gives one answer, in the check's gate arm and in the daemon, for each declaration of the broad gate's input and each commit after the gate's run, and names in the check's refusal the path and the key (S3, S4, S5, S6)", async () => {
    const DECISIONS_AT = "agentory/threads/1-x/decisions.md";
    // Each: the declaration, the commit after the gate's run, whether the gate holds at the head, and the check's line of the gate's arm, given the commit made and the gate's.
    const histories: [string, unknown, (repo: string) => string, boolean, ((made: string, gate: string) => string) | null][] = [
      ["a narrow declaration, and a commit of README.md", ["src/"], (repo) => committed(repo, "README.md", "# Read me\n", "docs: read me"), true, null],
      ["a narrow declaration, and a commit of a file it names", ["src/"], (repo) => committed(repo, "src/a.ts", "export {};\n", "feat: a"), false, (made) => `commit ${made.slice(0, 8)} after it touches \`src/a.ts\`, ${DECLARED}`],
      ["a narrow declaration, and a commit of config.json (S4)", ["src/"], (repo) => committed(repo, "agentory/config.json", `${JSON.stringify({ "Commit and pull request language": "English", "Record language": "English", "Broad gate": "true", "Heavy commands": { test: "true" }, "Check inputs": { "Broad gate": ["src/"] } }, null, 2)}\n`, "chore: name a heavy command"), false, (_, gate) => `\`agentory/config.json\` changed after the commit it names, \`${gate.slice(0, 7)}\`, which holds the broad gate's command and its input, \`Check inputs\``],
      ["a declaration of the records root, and a commit of a closing record alone (S7)", ["agentory/"], (repo) => committed(repo, "agentory/threads/1-x/trail/refusals.md", REFUSED_CALLS, "chore: record the refusals"), true, null],
      ["a declaration of the records root, and a commit of decisions.md", ["agentory/"], (repo) => committed(repo, DECISIONS_AT, "# Decisions and questions: 1-x\n", "chore: record a decision"), false, (made) => `commit ${made.slice(0, 8)} after it touches \`${DECISIONS_AT}\`, ${DECLARED}`],
      ["a narrow declaration, and a merge that keeps the cleared content of a file it does not name over the base's change of it", ["src/"], (repo) => {
        mergeMain(repo, (at) => write(at, "shared.txt", nine("one", "nine, on the base")), ["-s", "ours"]);
        return git(repo, "rev-parse", "HEAD").trim();
      }, true, null],
      ["no declaration, and a commit of decisions.md (S5)", undefined, (repo) => committed(repo, DECISIONS_AT, "# Decisions and questions: 1-x\n", "chore: record a decision"), true, null],
      ["no declaration, and a commit of a source file (S5)", undefined, (repo) => committed(repo, "x", "x, changed\n", "fix: x"), false, (made) => `commit ${made.slice(0, 8)} after it touches \`x\`, ${UNDECLARED}`],
      ["a declaration that does not read, and a commit of decisions.md (S6)", "src/", (repo) => committed(repo, DECISIONS_AT, "# Decisions and questions: 1-x\n", "chore: record a decision"), true, null],
      ["a declaration that does not read, and a commit of a source file (S6)", "src/", (repo) => committed(repo, "x", "x, changed\n", "fix: x"), false, (made) => `commit ${made.slice(0, 8)} after it touches \`x\`, ${UNREAD_INPUT}`],
      ["a declaration git refuses, and a commit of a source file (S6)", [":(nomagic)src/"], (repo) => committed(repo, "x", "x, changed\n", "fix: x"), false, (made) => `commit ${made.slice(0, 8)} after it touches \`x\`, ${UNREAD_INPUT}`],
      ["a declaration git refuses, and a commit of decisions.md (S6)", [":(nomagic)src/"], (repo) => committed(repo, DECISIONS_AT, "# Decisions and questions: 1-x\n", "chore: record a decision"), true, null],
    ];
    const answers = [];
    const owed = [];
    for (const [name, inputs, make, holds, line] of histories) {
      const made = await declaredHistory(inputs);
      const after = make(made.repo);
      const standing = await standingOf(made.repo, join(made.repo, "agentory/threads/1-x"), after, "main", "head");
      const checked = check(made, "ready", false, false);
      const printed = checked.output.split("\n").filter((said) => said.startsWith(`${GATE_AT}:`) || said.startsWith("agentory/config.json:"));
      answers.push([name, gateHolds(standing), printed]);
      const unread = typeof inputs === "string" ? ["agentory/config.json:0  the broad gate's input was not read: `Broad gate` of `Check inputs` holds no list of git pathspecs, each a text that is not white space alone, so it is every path outside the work item's directory"] : Array.isArray(inputs) && String(inputs[0]).startsWith(":(nomagic)") ? ["agentory/config.json:0  the broad gate's input was not read: git refuses a pathspec of `Broad gate` of `Check inputs`, so it is every path outside the work item's directory"] : [];
      owed.push([name, holds, [...unread, ...(line === null ? [] : [`${GATE_AT}:0  the newest gate run is behind HEAD: ${line(after, made.gate)}`])]]);
      // The daemon names the declaration it did not read, git's words with it where git refused it.
      expect(standing.gateInputUnread === null, name).toBe(unread.length === 0);
    }
    expect(answers).toEqual(owed);
  }, 120_000);

  it("reads the change with no pathspec and leaves the work item's directory out by its path where git refuses a list of exclusions alone, so a run behind HEAD fails the gate arm as before `Check inputs` and a record's commit leaves it holding (Q1 (b))", async () => {
    const DECISIONS_AT = "agentory/threads/1-x/decisions.md";
    const REFUSED_NOTICE = "agentory/config.json:0  the broad gate's input was not read: git refuses a pathspec of `Broad gate` of `Check inputs`, so it is every path outside the work item's directory";
    // A git that refuses every list of pathspecs holding exclusions alone, the input of a repository that declares nothing among them, as Q1 (b) supposes a runner's git might.
    const real = execFileSync("/bin/sh", ["-c", "command -v git"], { encoding: "utf8" }).trim();
    const refusing = [
      "seen=0; any=0; positive=0",
      'for a in "$@"; do',
      '  if [ "$seen" = 1 ]; then any=1; case "$a" in \':(\'*exclude*) ;; *) positive=1 ;; esac',
      '  elif [ "$a" = "--" ]; then seen=1; fi',
      "done",
      'if [ "$any" = 1 ] && [ "$positive" = 0 ]; then echo "fatal: a list of exclusions alone" >&2; exit 128; fi',
      `exec '${real}' "$@"`,
    ].join("\n");
    // Each: the declaration, the path a commit after the gate's run changes and its text, and the check's line of the gate's arm, given that commit.
    const histories: [string, unknown, string, string, ((made: string) => string) | null][] = [
      ["no declaration, and a commit of a source file", undefined, "x", "x, changed\n", (made) => `commit ${made.slice(0, 8)} after it touches \`x\`, ${UNDECLARED}`],
      ["no declaration, and a commit of decisions.md", undefined, DECISIONS_AT, "# Decisions and questions: 1-x\n", null],
      ["a declaration of exclusions alone, and a commit of a source file", [":(exclude)docs/"], "x", "x, changed\n", (made) => `commit ${made.slice(0, 8)} after it touches \`x\`, ${UNREAD_INPUT}`],
    ];
    const answers = [];
    const owed = [];
    for (const [name, inputs, path, text, line] of histories) {
      const made = await declaredHistory(inputs);
      const bin = join(made.base, "refusing-git");
      mkdirSync(bin);
      standIn(join(bin, "git"), refusing);
      const after = committed(made.repo, path, text, "fix: a change after the gate's run");
      const checked = await run(made, { body: null, env: { PATH: `${bin}:${process.env.PATH ?? "/usr/bin:/bin"}` } });
      answers.push([name, checked.output.split("\n").filter((said) => said.startsWith(`${GATE_AT}:`) || said.startsWith("agentory/config.json:"))]);
      owed.push([name, [...(inputs === undefined ? [] : [REFUSED_NOTICE]), ...(line === null ? [] : [`${GATE_AT}:0  the newest gate run is behind HEAD: ${line(after)}`])]]);
    }
    expect(answers).toEqual(owed);
  }, 120_000);

  it("names as the commit the inspection is owed on the gate's where the head's tree differs from it in the closing records alone, a change taken back among them, and otherwise the newest commit on the head's own line that changed a path that is no closing record, a merge of the base among them (Q2)", async () => {
    const made = await declaredHistory(undefined);
    const directory = join(made.repo, "agentory/threads/1-x");
    const inspected = async (): Promise<string | null> => (await standingOf(made.repo, directory, git(made.repo, "rev-parse", "HEAD").trim(), "main", "head")).inspected;
    expect(await inspected()).toBe(made.gate);
    committed(made.repo, "agentory/threads/1-x/scratch.md", "A note the person takes back.\n", "docs: note the work");
    git(made.repo, "rm", "--quiet", "agentory/threads/1-x/scratch.md");
    commitAll(made.repo, "docs: take the note back");
    expect(await inspected()).toBe(made.gate);
    const decided = committed(made.repo, "agentory/threads/1-x/decisions.md", "# Decisions and questions: 1-x\n", "chore: record a decision");
    committed(made.repo, "agentory/threads/1-x/trail/refusals.md", REFUSED_CALLS, "chore: record the refusals");
    expect(await inspected()).toBe(decided);
    mergeMain(made.repo, (at) => write(at, "other.txt", "Another file\n"));
    const merged = git(made.repo, "rev-parse", "HEAD").trim();
    committed(made.repo, "agentory/threads/1-x/trail/refusals.md", `${REFUSED_CALLS}\n`, "chore: record the refusals again");
    expect(await inspected()).toBe(merged);
  });

  it("passes its gate arm and its inspection arm where a narrow declaration's gate holds across a commit of a document that a verifying round read and the inspector cleared, and the daemon reads that head as cleared at that round's commit and no gate (S3)", async () => {
    const made = await declaredHistory(["src/"]);
    const routed = git(made.repo, "rev-parse", `${made.gate}~1`).trim();
    const readme = committed(made.repo, "README.md", "# Read me\n", "docs: read me");
    write(made.repo, "agentory/threads/1-x/trail/rounds/round-2.md", roundRecord("# Review round 2: 1-x", `${readme}, fixes ${routed}..${readme}`));
    commitAll(made.repo, "chore: record review round 2", "1-x");
    const read = git(made.repo, "rev-parse", "HEAD").trim();
    const directory = join(made.repo, "agentory/threads/1-x");
    // Before the verdict: the gate holds, and the inspection is owed on the round's commit.
    expect(stepOwed(await standingOf(made.repo, directory, read, "main", "head"))).toEqual({ is: "inspection", round: 2, commit: read, run: 2 });
    write(made.repo, "agentory/threads/1-x/inspection.md", inspectionWith(git(made.repo, "show", "HEAD:agentory/threads/1-x/inspection.md"), "1-x", 2, `${read} against main`));
    commitAll(made.repo, "chore: record the inspector's verdict", "1-x");
    const head = git(made.repo, "rev-parse", "HEAD").trim();
    expect(stepOwed(await standingOf(made.repo, directory, head, "main", "head"))).toEqual({ is: "cleared", round: 2, at: read });
    const checked = check(made, "ready", false, false);
    expect(checked.output).not.toContain(`${GATE_AT}:`);
    expect(checked.output).not.toContain("inspection.md:");
    expect(checked.exit, checked.output).toBe(0);
  });

  it("compares the trees of the cleared commit and HEAD where the cleared commit shares no commit with the base, as a line of another history that a merge took in leaves it, and names the first path that differs", async () => {
    const made = await rootedRepository();
    git(made.repo, "checkout", "--quiet", "--orphan", "feature");
    git(made.repo, "rm", "--quiet", "-r", "-f", ".");
    write(made.repo, "agentory/threads/1-x/routing.md", routing("1-x", "feature"));
    write(made.repo, "x", "x\n");
    commitAll(made.repo, "feat: x on a line of its own", "1-x");
    const target = git(made.repo, "rev-parse", "HEAD").trim();
    write(made.repo, "agentory/threads/1-x/trail/rounds/round-1.md", ["# Review round 1: 1-x", "", "```iadd", `target: ${target} against main`, "```", "", "## Findings", "", "## Confirmations", ""].join("\n"));
    commitAll(made.repo, "chore: record review round 1", "1-x");
    const gate = git(made.repo, "rev-parse", "HEAD").trim();
    gated({ repo: made.repo, gate });
    inspected(made, section(1, gate, ...DAEMONS_LINES));
    git(made.repo, "merge", "--quiet", "--no-edit", "--allow-unrelated-histories", "main");
    // Git names no commit the cleared one shares with the base.
    expect(() => git(made.repo, "merge-base", gate, "main")).toThrow();
    const merged = check(made, "ready", false, false);
    expect(merged.output).toContain(LAPSED_AT("README.md", gate));
    expect(merged.exit).toBe(1);
  });

  it("gives the daemon's answer for each history of a work item's head: it passes where the daemon reads the inspection as cleared, and fails where the daemon reads it as lapsed or reads none", async () => {
    const INSPECTION_AT = "agentory/threads/1-x/inspection.md";
    // The merges of the base are the case above's, which holds the two readers' sentences too.
    const histories: [string, (made: Cleared) => void, "cleared" | "lapsed" | null, { inspection?: boolean; verdict?: string; target?: string }?][] = [
      ["the cleared head", () => undefined, "cleared"],
      ["a commit that changes the inspection below its block", ({ repo }) => {
        write(repo, INSPECTION_AT, `${git(repo, "show", `HEAD:${INSPECTION_AT}`)}\nThe inspector's notes end here.\n`);
        commitAll(repo, "docs: note below the verdict");
      }, "cleared"],
      ["a commit of the refused calls", ({ repo }) => {
        write(repo, "agentory/threads/1-x/trail/refusals.md", REFUSED_CALLS);
        commitAll(repo, "chore: record the refusals");
      }, "cleared"],
      ["a commit that changes a source file", ({ repo }) => {
        write(repo, "x", "x, changed\n");
        commitAll(repo, "fix: x");
      }, "lapsed"],
      ["a commit that changes decisions.md", ({ repo }) => {
        write(repo, "agentory/threads/1-x/decisions.md", "# Decisions and questions: 1-x\n");
        commitAll(repo, "chore: record a decision");
      }, "lapsed"],
      ["a commit that adds a round record", ({ repo }) => {
        const at = git(repo, "rev-parse", "HEAD").trim();
        write(repo, "agentory/threads/1-x/trail/rounds/round-2.md", roundRecord("# Review round 2: 1-x", `${at}, fixes ${at}..${at}`));
        commitAll(repo, "chore: record review round 2");
      }, "lapsed"],
      ["a merge of a base whose commits add and take back a file of the work item's directory alone", ({ repo }) => {
        git(repo, "checkout", "--quiet", "main");
        write(repo, "agentory/threads/1-x/notes.md", "notes\n");
        commitAll(repo, "docs: notes");
        git(repo, "rm", "--quiet", "agentory/threads/1-x/notes.md");
        git(repo, "commit", "--quiet", "-m", "revert: notes");
        git(repo, "checkout", "--quiet", "feature");
        git(repo, "merge", "--quiet", "--no-ff", "--no-edit", "main");
      }, "cleared"],
      ["two commits of which the second takes the first back", ({ repo }) => {
        write(repo, "x", "x, changed\n");
        commitAll(repo, "fix: x");
        write(repo, "x", "x\n");
        commitAll(repo, "revert: x");
      }, "lapsed"],
      ["a head with no inspection", () => undefined, null, { inspection: false }],
      ["a newest verdict block that reads withheld", () => undefined, null, { verdict: "withheld reason: x" }],
      ["a newest verdict block that reads undecided", () => undefined, null, { verdict: "undecided question: May it?" }],
      ["an inspection followed by a withheld verdict", ({ repo, gate }) => {
        write(repo, INSPECTION_AT, inspectionWith(git(repo, "show", `HEAD:${INSPECTION_AT}`), "1-x", 2, `${gate} against main`, "withheld reason: x"));
        commitAll(repo, "chore: record the inspector's verdict");
      }, null],
      ["an inspection with a line the reader refuses", ({ repo }) => {
        write(repo, INSPECTION_AT, git(repo, "show", `HEAD:${INSPECTION_AT}`).replace("Verdict: cleared\n", "Verdict: cleared\ngate: passed\n"));
        commitAll(repo, "chore: write a line the reader refuses");
      }, null],
      ["a branch reset to the commit before the inspection", ({ repo }) => git(repo, "reset", "--quiet", "--hard", "HEAD~1"), null],
      ["an inspection of a commit the head does not hold", ({ repo }) => {
        git(repo, "checkout", "--quiet", "-b", "aside", "main");
        write(repo, "aside.txt", "Aside\n");
        commitAll(repo, "feat: aside");
        const aside = git(repo, "rev-parse", "HEAD").trim();
        git(repo, "checkout", "--quiet", "feature");
        write(repo, INSPECTION_AT, inspectionWith(null, "1-x", 1, `${aside} against main`));
        commitAll(repo, "chore: record the inspector's verdict");
      }, "lapsed", { inspection: false }],
      ["an inspection of no commit of the repository", () => undefined, "lapsed", { target: "d".repeat(40) }],
    ];
    const answers = [];
    for (const [name, make, , given] of histories) {
      const made = await clearedHistory(given);
      make(made);
      const inspection = await workItemInspection(made.item, git(made.repo, "rev-parse", "HEAD").trim());
      answers.push([name, inspection?.state ?? null, check(made, "ready", false, false).exit]);
    }
    expect(answers).toEqual(histories.map(([name, , state]) => [name, state, state === "cleared" ? 0 : 1]));
  }, 120_000);

  it("refuses a verdict block whose judge is one of its builders, at the inspected-by line, and reads the newest block alone: a judge that built none of the work passes, and so does a block that names no builder", async () => {
    const made = await reviewed();
    gated(made);
    inspected(made, section(1, made.gate, "built-by: the session, s-1", "inspected-by: s-1", "model: owl-large", "rules: owlery 0.0.2"));
    const same = check(made, "ready", false, false);
    // The file's heading, a blank line, the run's heading and a blank line stand above the block, whose fourth line names the judge.
    expect(same.output).toContain(
      "agentory/threads/1-x/inspection.md:9  `inspected-by: s-1` names a session that the block's `built-by:` line names too: the session that inspects a work item built none of it, so this verdict block clears nothing",
    );
    expect(same.exit).toBe(1);

    // The judge is found wherever the line names it, before `the session` too.
    inspected(made, section(1, made.gate, "built-by: s-1, the session", "inspected-by: s-1"));
    const first = check(made, "ready", false, false);
    expect(first.output).toContain("agentory/threads/1-x/inspection.md:9  `inspected-by: s-1` names a session");
    expect(first.exit).toBe(1);

    // A second run by another session: the first block still stands above it, and only the newest is read for its judge.
    inspected(made, section(1, made.gate, "built-by: the session, s-1", "inspected-by: s-1", "model: owl-large", "rules: owlery 0.0.2"), section(2, made.gate, "built-by: the session, s-1", "inspected-by: s-2", "model: owl-large", "rules: owlery 0.0.2"));
    const other = check(made, "ready", false, false);
    expect(other.output).not.toContain("inspected-by");
    expect(other.exit, other.output).toBe(0);

    // A block written before the daemon wrote its lines names no builder and no judge, and one that names a judge alone has nothing to compare.
    inspected(made, section(1, made.gate), section(2, made.gate, "inspected-by: s-1"));
    expect(check(made, "ready", false, false).exit).toBe(0);
    // `the session` is a builder's name and no id: a judge's id that is a part of a builder's is another session.
    inspected(made, section(1, made.gate, "built-by: the session, s-10", "inspected-by: s-1"));
    expect(check(made, "ready", false, false).exit).toBe(0);
  });

  it("passes, as a ready pull request, a branch a pane's session cleared through the chain command, with the body the command composes and with none", async () => {
    const on = await commandOn(cleanups);
    await inspectThrough(on);
    const made = { base: on.folder, repo: on.repo };
    const { body } = await on.said<{ body: string }>(["body"]);
    const composed = await run(made, { body: readFileSync(body, "utf8") });
    expect(composed.output).not.toContain("inspection.md:");
    expect(composed.exit, composed.output).toBe(0);
    expect((await run(made, { body: null })).exit).toBe(0);
    // The same branch with its verdict taken off is refused, so the pass above read the command's records.
    git(on.repo, "reset", "--quiet", "--hard", "HEAD~1");
    expect((await run(made, { body: null })).exit).toBe(1);
  });

  it("says of a verdict that is not cleared what Owlery does next, at the verdict's line: the person fixes what a withheld reason names and the chain is started again, in the pane's session or by the daemon, an undecided question is decided by the pane's session or by the orchestrator agent, or answered by the person, and the gate and the inspector's stage then append their blocks", async () => {
    const next =
      ": a ready pull request needs `cleared`. Where the reason of a `withheld` verdict names something to fix, fix it and start the chain again, in the pane's session or by Owlery's daemon. The question of an `undecided` verdict is decided by the pane's session or by Owlery's orchestrator agent, or answered by the person. The chain then runs the broad gate and the inspector's stage on the new head, and each appends its block";
    const made = await reviewed();
    gated(made);
    inspected(made, section(1, made.gate, ...DAEMONS_LINES).replace("Verdict: cleared", "Verdict: withheld reason: the changelog names `gone.ts`, which the tree does not hold"));
    const withheld = check(made, "ready", false, false);
    expect(withheld.output).toContain(`agentory/threads/1-x/inspection.md:7  the inspector's verdict reads \`Verdict: withheld reason: the changelog names \`gone.ts\`, which the tree does not hold\`${next}\n`);
    expect(withheld.exit).toBe(1);

    inspected(made, section(1, made.gate, ...DAEMONS_LINES).replace("Verdict: cleared", "Verdict: undecided question: does item 4 cover a renamed branch?"));
    const undecided = check(made, "ready", false, false);
    expect(undecided.output).toContain(`agentory/threads/1-x/inspection.md:7  the inspector's verdict reads \`Verdict: undecided question: does item 4 cover a renamed branch?\`${next}\n`);
    expect(undecided.exit).toBe(1);
    for (const said of [withheld.output, undecided.output]) for (const word of ["below the newest block", "seal gate", "templates/", "new HEAD"]) expect(said, word).not.toContain(word);
  });

  it("says of a missing gate record, of one with no run, of a missing `inspection.md` and of one with no verdict what Owlery's daemon writes, and names no command and no template of AgenticSeal", async () => {
    const made = await reviewed();
    const none = check(made, "ready", false, false);
    expect(none.exit).toBe(1);
    expect(none.output).toContain(
      "agentory/threads/1-x/trail/gate.md:0  git carries no gate record: once the review rounds settle, Owlery's daemon runs the repository's broad gate on the branch's head and commits this record where the run passes",
    );
    expect(none.output).toContain("agentory/threads/1-x/inspection.md:0  git carries no inspection file: the inspector's stage of Owlery's daemon writes it once the broad gate's newest run holds at the branch's head");

    write(made.repo, "agentory/threads/1-x/trail/gate.md", "# Broad gate: 1-x\n\nThe run passed.\n");
    write(made.repo, "agentory/threads/1-x/inspection.md", "# Inspection: 1-x\n\nVerdict: cleared\n");
    commitAll(made.repo, "chore: write both records with no block", "1-x");
    const empty = check(made, "ready", false, false);
    expect(empty.exit).toBe(1);
    expect(empty.output).toContain(
      "agentory/threads/1-x/trail/gate.md:0  no run block: a passed run of the broad gate stands in an `iadd` block holding `run: <tree> against <base commit>`, which Owlery's daemon appends below the text already there",
    );
    expect(empty.output).toContain(
      "agentory/threads/1-x/inspection.md:0  no verdict block: the inspector's verdict stands in an `iadd` block holding `target: <sha> against <base>`, the `original:` line where one is owed and `Verdict:`, which the inspector's stage of Owlery's daemon appends below the text already there once the broad gate's newest run holds at the branch's head",
    );
    for (const said of [none.output, empty.output]) for (const word of ["seal gate", "orchestrator", "templates/", "#1198"]) expect(said, word).not.toContain(word);
  });

  it("does not read decisions.md: a reversed decision and an open question in the work item's directory change neither its exit nor its output", async () => {
    const made = await declared();
    const before = check(made, "ready");
    expect(before.exit).toBe(1);
    write(made.repo, "agentory/threads/1-x/decisions.md", DECISIONS);
    commitAll(made.repo, "chore: record a decision and a question", "1-x");
    const after = check(made, "ready");
    expect(after.output).not.toContain("decisions.md");
    expect(after).toEqual(before);
  });
});

describe("the pr-check folder", () => {
  const read = (path: string): string => readFileSync(join(PR_CHECK, path), "utf8");

  it("holds every script chain_check.py loads, each at the path the check reaches it by, and not the body's composer or the two readers only it loaded", () => {
    const scripts = [
      ...["sibling", "lines", "blocks", "fields", "gitcmd", "optin", "console", "config", "gate", "routing", "tables", "items"].map((name) => `lib/${name}.py`),
      "skills/code-review/scripts/chain_check.py",
      "skills/settle/scripts/rule_changes.py",
      "skills/settle/scripts/passages.py",
      ".github/scripts/rules.py",
    ];
    expect(scripts.filter((script) => !existsSync(join(PR_CHECK, script)))).toEqual([]);
    const gone = ["skills/code-review/scripts/pr_body.py", ".github/scripts/close_issues_on_release.py", "lib/gaps.py"];
    expect(gone.filter((script) => existsSync(join(PR_CHECK, script)))).toEqual([]);
    // The marker the cases above write is the one the taken check tells a records root by.
    expect(read("lib/optin.py")).toContain(`\nMARKER = ${JSON.stringify(MARKER)}\n`);
  });

  it("keeps AgenticSeal's licence text beside the scripts, and its notice names where they started, the release and the licence", () => {
    const licence = read("LICENSE");
    expect(licence.startsWith("MIT License\n")).toBe(true);
    expect(licence).toContain("\nCopyright (c) 2026 AgenticSeal contributors\n");
    expect(licence).toContain("The above copyright notice and this permission notice shall be included in all\ncopies or substantial portions of the Software.");
    const notice = read("README.md");
    for (const named of ["AgenticSeal", "https://github.com/MichaelYcJo/AgenticSeal", "0.38.4", "MIT License", "`LICENSE`"]) expect(notice, named).toContain(named);
  });

  it("reads each example block of the role bundle's form of `## Rule changes` with the reader the check parses a design's section with, and refuses none: the framer writes the section from that form (scenario 12 of #52)", () => {
    const form = readFileSync(join(__dirname, "..", "role-bundle", "docs", "forms", "the-rule-changes.md"), "utf8");
    const section = form.slice(form.indexOf("\n## Rule changes\n"));
    const blocks = [...section.matchAll(/^```\n([\s\S]*?)^```$/gmu)].map(([, block = ""]) => block);
    // The form's blocks: the change its opening paragraph shows, an add and a remove, and the no-change block.
    expect(blocks.map((block) => block.split("\n")[0])).toEqual(["- change", "- add", "- nothing"]);
    const script = [
      "import json, sys",
      "sys.path.insert(0, sys.argv[1])",
      "sys.path.insert(0, sys.argv[2])",
      "import rule_changes",
      "out = []",
      "for block in json.load(sys.stdin):",
      "    parsed = rule_changes.parse('# Design\\n\\n## Rule changes\\n\\n' + block, 'docs')",
      "    out.append({'ops': [[op.kind, op.file, op.section] for op in parsed.ops or []], 'errors': parsed.errors, 'unread': parsed.unread})",
      "sys.stdout.write(json.dumps(out))",
    ].join("\n");
    const run = spawnSync("python3", ["-c", script, join(PR_CHECK, "lib"), join(PR_CHECK, "skills", "settle", "scripts")], { input: JSON.stringify(blocks), encoding: "utf8", env: { PATH: process.env.PATH ?? "/usr/bin:/bin", PYTHONPYCACHEPREFIX: bytecode } });
    if (run.error) throw run.error;
    expect(run.status, run.stderr).toBe(0);
    expect(JSON.parse(run.stdout)).toEqual([
      { ops: [["change", "docs/forms/the-round-record.md", "The round record"]], errors: [], unread: [] },
      {
        ops: [
          ["add", "docs/architecture.md", "Code runs the order, the orchestrator judges"],
          ["remove", "docs/roadmap.md", "Releases and the tracker"],
        ],
        errors: [],
        unread: [],
      },
      { ops: [], errors: [], unread: [] },
    ]);
  });
});
