// layer: process
// The carry of a reversed decision in a repository's main checkout
// (`src/daemon/decision-carry-checkout.ts`, issue #139): the draft read at
// the commit the checkout stands at, each state that blocks a carry, and the
// commit of the decision's state, with what it puts back where the commit is
// not made. Each case runs in a copy of one temporary repository, never in
// Owlery's own. The draft's words stand in `decision-carry.test.ts`.
import { chmodSync, existsSync, mkdirSync, readFileSync, renameSync, rmSync, statSync, symlinkSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { CARRY_MOVED_SAYS } from "../src/daemon/decision-carry";
import { checkCarry, readCarryDraft, writeCarried } from "../src/daemon/decision-carry-checkout";
import { withCarried } from "../src/daemon/decision-record-text";
import { NOT_COMMITTED_SAYS, NO_IDENTITY_SAYS } from "../src/daemon/record-in-checkout";
import { NO_BRANCH_SAYS, planSettle } from "../src/daemon/settle-removal";
import type { DecisionCarry } from "../src/shared/protocol-carry";
import { MARKER } from "../src/shared/protocol-repository";
import { git, runs, temporaryRepository } from "./repositories";
import { ENDED, RETURNED, WHY } from "./returned-record";
import { standIn } from "./stand-ins";
import { until } from "./waits";
import { world } from "./worlds";

const F = "```";
const DIRECTORY = "agentory/threads/3-y";
const PATH = `${DIRECTORY}/decisions.md`;
const block = (id: number, ...state: string[]): string[] => [`${F}iadd`, `decision: ${String(id)} route`, `decided: Decision ${String(id)}, with no framer.`, "grounds: The change reaches no protocol.  ", ...state, F, ""];
/** A record whose decision 1 is reversed, 2 stands as decided and 3 is reversed too, with prose around the blocks. */
const RECORD = ["# Decisions", "", "Prose — a line of it.", "", ...block(1, "state: reversed", "reversal: Frame it first."), ...block(2, "state: decided"), ...block(3, "state: reversed", "reversal: Ask first."), "The end, with no line end"].join("\n");

const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const cleanup of cleanups.splice(0)) cleanup();
});

function write(repo: string, path: string, text: string | Buffer): void {
  mkdirSync(dirname(join(repo, path)), { recursive: true });
  writeFileSync(join(repo, path), text);
}

const head = (repo: string): string => git(repo, "rev-parse", "HEAD").trim();
const status = (repo: string): string => git(repo, "status", "--porcelain=v1", "--untracked-files=all");
const record = (repo: string): string => readFileSync(join(repo, PATH), "utf8");

function commitAll(repo: string, subject: string): string {
  git(repo, "add", "--all");
  git(repo, "commit", "--quiet", "-m", subject);
  return head(repo);
}

const made = world(() => {
  const { base, repo } = temporaryRepository();
  write(repo, "agentory/README.md", `${MARKER}\n`);
  write(repo, PATH, RECORD);
  commitAll(repo, "docs: the release's records");
  return { base, repo };
});

/** A copy of the repository, and the carry of its decision 1 as drafted at its commit. */
async function repository(): Promise<{ base: string; repo: string; carry: DecisionCarry }> {
  const { base, repo } = await made.copy(cleanups);
  return { base, repo, carry: { directory: DIRECTORY, decision: 1, commit: head(repo) } };
}

describe("the draft of a carry", () => {
  it("is read from the record as the checkout's commit holds it, for the decision the settle's plan names, and writes nothing (A2, H1)", async () => {
    const { repo, carry } = await repository();
    const plan = await planSettle(repo);
    expect(plan.keeps.map(({ directory, rows }) => [directory, rows.map((row) => row.decision)])).toEqual([[DIRECTORY, [1, 3]]]);
    const draft = await readCarryDraft(repo, DIRECTORY, 3);
    expect(draft).toMatchObject({ ...carry, decision: 3, blocked: null, title: "Take in the reversal of decision 3: `Ask first.`" });
    expect(draft.body).toContain(block(3, "state: reversed", "reversal: Ask first.").slice(0, -1).join("\n"));
    expect(draft.body).not.toContain("Decision 1,");
    expect([head(repo), status(repo)]).toEqual([carry.commit, ""]);
    // The person's edit of the file is not what the draft reads, and blocks it.
    write(repo, PATH, RECORD.replace("Ask first.", "Edited."));
    const edited = await readCarryDraft(repo, DIRECTORY, 3);
    expect([edited.title, edited.blocked]).toEqual([draft.title, expect.stringContaining(`Git lists ${PATH} as staged, changed or not tracked`)]);
  });

  it("throws where the commit holds no such decision or no such record, where the text names no work item's directory, and where the checkout has no commit (H2)", async () => {
    const { repo } = await repository();
    await expect(readCarryDraft(repo, DIRECTORY, 9)).rejects.toThrow(`holds no decision 9 that Owlery's reader reads in ${PATH}`);
    await expect(readCarryDraft(repo, "agentory/threads/4-z", 1)).rejects.toThrow("holds no file at agentory/threads/4-z/decisions.md");
    for (const directory of ["agentory/threads/..", "agentory/threads/", "agentory/threads/3-y/frame", "docs/threads/3-y", "agentory/3-y", "/agentory/threads/3-y"]) await expect(readCarryDraft(repo, directory, 1), directory).rejects.toThrow("is no work item's directory");
    // A link at the record's path is no record, though it leads to one.
    renameSync(join(repo, PATH), join(repo, DIRECTORY, "other.md"));
    symlinkSync("other.md", join(repo, PATH));
    commitAll(repo, "docs: a link");
    await expect(readCarryDraft(repo, DIRECTORY, 1)).rejects.toThrow(`holds no file at ${PATH}`);
    git(repo, "checkout", "--quiet", "--orphan", "unborn");
    await expect(readCarryDraft(repo, DIRECTORY, 1)).rejects.toThrow("fatal:");
  });
});

describe("what blocks a carry in the checkout", () => {
  /** Each state, made in a copy of the repository, with the decision carried there and the sentence it is refused with. */
  const states: [string, (repo: string) => unknown, RegExp | string, number?][] = [
    ["on no branch", (repo) => git(repo, "checkout", "--quiet", "--detach"), NO_BRANCH_SAYS],
    ["a merge under way", (repo) => writeFileSync(join(repo, ".git", "MERGE_HEAD"), `${head(repo)}\n`), /^A merge is under way in this checkout/u],
    ["a rebase under way", (repo) => mkdirSync(join(repo, ".git", "rebase-merge")), /^A rebase is under way/u],
    ["a cherry-pick under way", (repo) => writeFileSync(join(repo, ".git", "CHERRY_PICK_HEAD"), `${head(repo)}\n`), /^A cherry-pick is under way/u],
    ["a revert under way", (repo) => writeFileSync(join(repo, ".git", "REVERT_HEAD"), `${head(repo)}\n`), /^A revert is under way/u],
    ["the record changed", (repo) => write(repo, PATH, `${RECORD}\nmore\n`), /^Git lists .* as staged, changed or not tracked/u],
    [
      "the record staged",
      (repo) => {
        write(repo, PATH, `${RECORD}\nmore\n`);
        git(repo, "add", PATH);
      },
      /^Git lists .* as staged, changed or not tracked/u,
    ],
    ["the record not tracked", (repo) => git(repo, "rm", "--quiet", "--cached", PATH), /^Git lists .* as staged, changed or not tracked/u],
    ["no identity to commit with", (repo) => git(repo, "config", "user.name", ""), NO_IDENTITY_SAYS],
    ["a decision that stands", () => undefined, `Decision 2 of ${PATH} is not reversed, and only a reversed decision is carried to an issue.`, 2],
    [
      "a record the checkout leaves out",
      (repo) => {
        git(repo, "update-index", "--skip-worktree", PATH);
        rmSync(join(repo, PATH));
      },
      "the record holds no decision 1",
    ],
  ];

  it.each(states)("is %s: the draft says it, and the carry is refused with the same sentence and writes nothing (A5)", async (_, make, says, decision = 1) => {
    const { repo, carry } = await repository();
    make(repo);
    const before = [head(repo), status(repo), existsSync(join(repo, PATH)) ? record(repo) : null];
    const { blocked } = await readCarryDraft(repo, DIRECTORY, decision);
    expect(blocked).toMatch(says);
    await expect(checkCarry(repo, { ...carry, decision })).rejects.toThrow(blocked ?? "");
    await expect(writeCarried(repo, { ...carry, decision }, 12)).rejects.toThrow(blocked ?? "");
    expect([head(repo), status(repo), existsSync(join(repo, PATH)) ? record(repo) : null]).toEqual(before);
  });

  it("is a checkout that stands at another commit than the draft's, and a record whose bytes a write would change (A5)", async () => {
    const { repo, carry } = await repository();
    write(repo, PATH, Buffer.concat([Buffer.from(RECORD), Buffer.from([0xe9, 0x0a])]));
    const latin = commitAll(repo, "docs: a byte that is no UTF-8");
    await expect(checkCarry(repo, carry)).rejects.toThrow(CARRY_MOVED_SAYS);
    await expect(writeCarried(repo, carry, 12)).rejects.toThrow(CARRY_MOVED_SAYS);
    expect((await readCarryDraft(repo, DIRECTORY, 1)).blocked).toBe(`${PATH} holds bytes that are no UTF-8, which Owlery cannot write back as they stand.`);
    expect([head(repo), status(repo)]).toEqual([latin, ""]);
  });

  it("is nothing where another file of the checkout is staged, changed or not tracked", async () => {
    const { repo, carry } = await repository();
    write(repo, `${DIRECTORY}/notes.md`, "the person's\n");
    write(repo, "agentory/README.md", `${MARKER}\nmore\n`);
    expect((await readCarryDraft(repo, DIRECTORY, 1)).blocked).toBeNull();
    expect(await checkCarry(repo, carry)).toEqual({ branch: "main", path: PATH });
  });
});

describe("the carry's commit", () => {
  it("writes the one line of the state and commits the record alone on the checkout's branch, with the subject, the trailer, the person's identity and the hooks, pushes nothing, and leaves what else is staged (H4, A10)", async () => {
    const { base, repo, carry } = await repository();
    const origin = join(base, "origin.git");
    git(base, "clone", "--quiet", "--bare", repo, origin);
    git(repo, "remote", "add", "origin", origin);
    const mark = join(base, "hook-ran");
    standIn(join(repo, ".git/hooks/pre-commit"), `echo ran >> '${mark}'`);
    write(repo, "other.txt", "staged by the person\n");
    git(repo, "add", "other.txt");
    await writeCarried(repo, carry, 12);
    expect(git(repo, "rev-parse", "HEAD~1").trim()).toBe(carry.commit);
    expect(git(repo, "rev-parse", "--abbrev-ref", "HEAD").trim()).toBe("main");
    expect(git(repo, "diff", "--name-status", carry.commit, "HEAD")).toBe(`M\t${PATH}\n`);
    expect(git(repo, "log", "-1", "--format=%B")).toBe("chore: carry a reversed decision to #12\n\nAICD-Routing: no work item\n\n");
    expect(git(repo, "log", "-1", "--format=%an <%ae>").trim()).toBe(`${git(repo, "config", "user.name").trim()} <${git(repo, "config", "user.email").trim()}>`);
    expect(readFileSync(mark, "utf8")).toBe("ran\n");
    expect(git(origin, "rev-parse", "main").trim()).toBe(carry.commit);
    const after = RECORD.replace("state: reversed", "state: carried #12");
    expect([record(repo), git(repo, "show", `HEAD:${PATH}`), status(repo)]).toEqual([after, after, "A  other.txt\n"]);
    // The settle's plan names the decision no more, and keeps the directory for the other one.
    expect((await planSettle(repo)).keeps.map(({ rows }) => rows.map((row) => row.decision))).toEqual([[3]]);
    // A second carry of the decision is refused at its draft's commit, and at a new one by its state.
    await expect(checkCarry(repo, carry)).rejects.toThrow(CARRY_MOVED_SAYS);
    await expect(checkCarry(repo, { ...carry, commit: head(repo) })).rejects.toThrow("is carried to #12 already");
  });

  it("carries a reversal the fix pass did not carry out from its row, with why in the draft, and the settle then removes the directory though the step beside it is left; one whose step is taken has nothing to carry (#2048 S9, S10)", async () => {
    const { repo } = await repository();
    write(repo, PATH, RETURNED);
    const commit = commitAll(repo, "docs: a pass's word");
    const draft = await readCarryDraft(repo, DIRECTORY, 1);
    expect(draft).toMatchObject({ commit, blocked: null, title: "Take in the reversal of decision 1: `Sign them with my key.`" });
    expect(draft.body).toContain(`## Why it was not carried out\n\n${F}text\n${WHY}\n${F}`);
    await writeCarried(repo, { directory: DIRECTORY, decision: 1, commit }, 12);
    expect(record(repo)).toBe(withCarried(RETURNED, 1, "#12"));
    expect(record(repo)).toContain("state: left");
    expect((await planSettle(repo)).removes).toEqual([DIRECTORY]);
    write(repo, PATH, ENDED);
    commitAll(repo, "docs: the step taken");
    expect([(await planSettle(repo)).removes, (await readCarryDraft(repo, DIRECTORY, 1)).blocked]).toEqual([[DIRECTORY], `Decision 1 of ${PATH} was reversed, and its step is marked taken, so nothing is left to carry to an issue.`]);
  });

  it("keeps the record's line ends and its execute bit, and takes a directory whose name git would read as a pattern as itself (H4)", async () => {
    const { repo } = await repository();
    const text = RECORD.replaceAll("\n", "\r\n");
    write(repo, "agentory/threads/3-*/decisions.md", text);
    chmodSync(join(repo, "agentory/threads/3-*/decisions.md"), 0o755);
    const commit = commitAll(repo, "docs: a record of another form");
    // The person's edit of a record the pattern would match is no part of the carry.
    write(repo, PATH, `${RECORD}\nmore\n`);
    await writeCarried(repo, { directory: "agentory/threads/3-*", decision: 1, commit }, 12);
    expect(git(repo, "diff", "--raw", "--no-abbrev", commit, "HEAD").trim()).toMatch(/^:100755 100755 [0-9a-f]+ [0-9a-f]+ M\tagentory\/threads\/3-\*\/decisions\.md$/u);
    expect(git(repo, "show", "HEAD:agentory/threads/3-*/decisions.md")).toBe(text.replace("state: reversed", "state: carried #12"));
    expect(status(repo)).toBe(` M ${PATH}\n`);
  });

  it("puts the record back, its permissions among it, and says why where a hook refuses the commit, where the commit runs past its bound and where the daemon's close ends it (A8)", async () => {
    const { base, repo, carry } = await repository();
    chmodSync(join(repo, PATH), 0o644);
    const putBack = (): void => {
      expect([head(repo), status(repo), record(repo)]).toEqual([carry.commit, "", RECORD]);
      expect(statSync(join(repo, PATH)).mode & 0o777).toBe(0o644);
      expect(existsSync(join(repo, ".git", "index.lock"))).toBe(false);
    };
    standIn(join(repo, ".git/hooks/pre-commit"), "echo 'the hook refuses the carry' >&2\nexit 1");
    await expect(writeCarried(repo, carry, 12)).rejects.toThrow("the hook refuses the carry");
    putBack();

    // A hook that notes its process and never ends.
    const noted = join(base, "hook-pids.txt");
    standIn(join(repo, ".git/hooks/pre-commit"), `echo $$ >> '${noted}'\nwhile [ ! -e '${join(base, "never")}' ] && [ -e "$0" ]; do sleep 0.2; done`);
    const started = (): number[] => (existsSync(noted) ? readFileSync(noted, "utf8").split("\n").filter((line) => line !== "").map(Number) : []);
    cleanups.unshift(() => {
      for (const pid of started()) if (runs(pid)) process.kill(pid, "SIGKILL");
    });
    await expect(writeCarried(repo, carry, 12, { limitMs: 2000 })).rejects.toThrow("git commit did not end in 2 seconds and was ended");
    putBack();
    const ended = new AbortController();
    const carrying = writeCarried(repo, carry, 12, { ended: ended.signal });
    await until(() => (started().length === 2 ? true : undefined), "the second commit's hook to start");
    ended.abort();
    await expect(carrying).rejects.toThrow("the commit was ended");
    putBack();
  });

  it("says that git made no commit, and puts the record back, where a clean filter takes the new state out again", async () => {
    const { repo } = await repository();
    write(repo, ".gitattributes", "decisions.md filter=state\n");
    git(repo, "config", "filter.state.clean", "perl -pe 's/^state: carried #12$/state: reversed/'");
    const commit = commitAll(repo, "chore: filter the records");
    await expect(writeCarried(repo, { directory: DIRECTORY, decision: 1, commit }, 12)).rejects.toThrow(NOT_COMMITTED_SAYS);
    expect([head(repo), status(repo), record(repo)]).toEqual([commit, "", RECORD]);
  });
});
