// layer: daemon
// A commit that a crafter's session makes of a record that names a folder of
// the person's machine (#2163), over the chain of a daemon: the record on the
// disk once the stage is committed (S45), and the stop over a commit that
// passed the rule of the session's git by, with the person's word that goes on
// (S44). What that rule stores is `record-filter.test.ts`'s. The home is a
// made-up one, every session runs on the fake adapter in a temporary
// repository with real git, and none starts an agent.
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { endsCommits, foldersSays, holdsHead, keepsHead } from "../src/daemon/session-commits-kept";
import { REVIEW_ALONE, type CrafterWork, fixes, roles } from "./chain-roles";
import { type Cleanups, DIRECTORY, commitAll, status, write } from "./chain-work-item";
import { CUTS, type Cut, cutStages, ended, readsHead, under } from "./cut-stages";
import { cut } from "./cut-work-item";
import { crafterGit, filterProgram } from "./record-filter-program";
import { git, temporaryClone } from "./repositories";

const HOME = "/Users/ada.b";
const program = filterProgram();
beforeEach(() => {
  vi.stubEnv("HOME", HOME);
});
const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
  vi.unstubAllEnvs();
});

const { upTo } = cutStages(cleanups, [], { built: REVIEW_ALONE });
const SUBJECT = CUTS["fix-pass"].subject;
const EVIDENCE = `${DIRECTORY}/evidence/run.txt`;
const ranIn = (cwd: string): string => `ran in ${cwd}/src with ${HOME}/.tool\n`;
const RAN = "ran in src with ~/.tool\n";
const headOf = (worktree: string): string => git(worktree, "rev-parse", "HEAD").trim();
/** Commits what the index holds, and gives the commit. */
const committed = (cwd: string, message: string): string => (git(cwd, "commit", "--quiet", "-m", message), headOf(cwd));
/** Stores the record past every filter, as a command that asks none does, and commits it. */
const past = (cwd: string): string => {
  write(cwd, EVIDENCE, ranIn(cwd));
  const blob = git(cwd, "hash-object", "-w", "--no-filters", EVIDENCE).trim();
  git(cwd, "update-index", "--add", "--cacheinfo", `100644,${blob},${EVIDENCE}`);
  return committed(cwd, "docs: keep the run");
};
/** A fix pass whose first session also does `also`. */
const pass = (also: (cwd: string) => void | Promise<void>): Cut => {
  let ran = false;
  const crafter: CrafterWork = async (cwd, prompt) => {
    const answer = fixes(cwd, prompt);
    if (!ran) {
      ran = true;
      await also(cwd);
    }
    return answer;
  };
  return { ...CUTS["fix-pass"], given: { crafter } };
};
const stagesOf = ({ state, stages }: Awaited<ReturnType<typeof ended>>): [string, string[]] => [state, stages.map(({ kind }) => kind)];
/** The stop over one commit, as the person reads it. */
const stopOf = (since: string, commit: string, path = EVIDENCE): string =>
  `A commit made since ${since} began names a folder of this Mac in the work records: ${commit.slice(0, 7)} in \`${path}\`. Once it is pushed, no later commit takes that out of the history. Continue the chain to take the commit as it stands, or first rewrite it yourself.`;

describe("a fix pass whose session commits a record that names a folder of the machine", () => {
  it("leaves the record on the disk as its commit holds it, no change in the worktree and a chain that goes on, where the session's git stored it by the rule (S43, S45)", async () => {
    let commit = "";
    const on = await upTo(
      pass(async (cwd) => {
        const run = mkdtempSync(join(tmpdir(), "owlery-session-folders-"));
        cleanups.push(() => rmSync(run, { recursive: true, force: true }));
        const { env } = await crafterGit(join(run, "roles"), program, cwd, HOME);
        write(cwd, EVIDENCE, ranIn(cwd));
        const session = { ...process.env, ...env, PATH: "/usr/bin:/bin" };
        execFileSync("git", ["add", "--", EVIDENCE], { cwd, env: session });
        execFileSync("git", ["commit", "--quiet", "-m", "docs: keep the run"], { cwd, env: session });
        commit = headOf(cwd);
        expect(readFileSync(join(cwd, EVIDENCE), "utf8")).toBe(ranIn(cwd));
      }),
    );
    await on.starts();
    expect(stagesOf(await ended(on.c))).toEqual(["rested", ["round", "fix-pass", "round"]]);
    expect([readsHead(on.worktree, EVIDENCE, commit), readFileSync(join(on.worktree, EVIDENCE), "utf8"), status(on.worktree)]).toEqual([RAN, RAN, []]);
    // The stage's own commit had nothing of it left to change.
    expect(git(on.worktree, "show", "--format=", "--name-only", under(on.worktree, SUBJECT)[0] ?? "")).not.toContain(EVIDENCE);
    expect(holdsHead(on.runDir, 1)).toBe(false);
  });

  it("stops the chain before its next stage with the commit and the file named, over a command that asks no filter, and goes on with the commit as it stands once the person continued (S44)", async () => {
    let commit = "";
    const on = await upTo(pass((cwd) => void (commit = past(cwd))));
    await on.starts();
    const stopped = await ended(on.c);
    expect([stopped.state, stopped.says]).toEqual(["stopped", stopOf("the fix pass of round 1", commit)]);
    // The stage itself is done: its commit stands, and holds the record by the rule.
    expect([stopped.stages.at(-1)?.kind, stopped.stages.at(-1)?.state, under(on.worktree, SUBJECT).length, readsHead(on.worktree, EVIDENCE), status(on.worktree), holdsHead(on.runDir, 1)]).toEqual(["fix-pass", "finished", 1, RAN, [], true]);
    expect(await on.c.startChain(1)).toBe("done");
    await on.c.until(() => ((on.c.workItem(1)?.chain?.stages.length ?? 0) > stopped.stages.length ? true : undefined));
    const rested = await ended(on.c);
    expect([rested.state, rested.stages.filter(({ kind }) => kind === "fix-pass").length, readsHead(on.worktree, EVIDENCE, commit), holdsHead(on.runDir, 1)]).toEqual(["rested", 1, ranIn(on.worktree), false]);
  });

  it("stops over such a commit also where the usage limit ended the session, whose chain would have gone on by itself (S44)", async () => {
    let commit = "";
    const crafter = (cwd: string): void => void (commit = past(cwd));
    const on = await upTo(pass(() => undefined), { options: { roleAdapter: roles({ crafter }, { limitEnd: (_prompt, role) => (role?.role === "crafter" ? { status: "reached", used: 1, resetsAt: Date.now() + 3_600_000, window: "five_hour" } : null) }) } });
    await on.starts();
    const stopped = await ended(on.c);
    expect([stopped.state, stopped.waits, stopped.says.startsWith(`${stopOf("the fix pass of round 1", commit)} `)]).toEqual(["stopped", undefined, true]);
  });

  it("is read at the next daemon's start of the chain where the daemon ended during the session (S44)", async () => {
    let commit = "";
    let close = (): void => {};
    const on = await upTo(pass((cwd) => ((commit = past(cwd)), close())));
    const closed = new Promise<void>((resolve) => (close = () => resolve(on.d.close())));
    await on.starts();
    await closed;
    expect(holdsHead(on.runDir, 1)).toBe(true);
    const next = await on.next();
    const chain = await next.c.until(() => {
      const now = next.c.workItem(1)?.chain;
      return now?.says.includes(EVIDENCE) === true ? now : undefined;
    });
    expect([chain.state, chain.says, next.started()]).toEqual(["stopped", expect.stringContaining(stopOf("the stage that Owlery's end cut", commit)), []]);
    expect(await next.c.startChain(1)).toBe("done");
    expect((await ended(next.c)).state).toBe("rested");
  });
});

describe("a push of Owlery's outside the chain", () => {
  it("waits while the chain is stopped over such a commit, and where the daemon's end left the commits of a stage unread (S44)", async () => {
    const on = await cut(() => undefined);
    await on.merge();
    const from = headOf(on.repo);
    expect(on.subject.holdsTaking(on.item as never)).toBe(false);
    const commit = past(on.repo);
    keepsHead(on.runDir, on.item, from);
    const says = `Owlery does not merge the pull request. ${stopOf("the stage that Owlery's end cut", commit)}`;
    expect([on.subject.holdsTaking(on.item as never), await on.merge(), await on.merge()]).toEqual([true, says, says]);
  });
});

describe("the commits a stage's end reads", () => {
  it("leave on the disk what no commit holds, a record git turns the line ends of included, and what is staged (S45)", async () => {
    const made = temporaryClone();
    cleanups.push(made.remove);
    const { repo } = made;
    write(repo, ".gitattributes", "agentory/ends.md text eol=crlf\n");
    const from = commitAll(repo, "chore: line ends");
    const files = ["agentory/ends.md", "agentory/more.md", "agentory/staged.md", "agentory/again.md"];
    const text = ranIn(repo).replace("\n", "\r\n");
    for (const file of files) write(repo, file, text);
    const { env } = await crafterGit(join(made.base, "roles"), program, repo, HOME);
    const session = (...args: string[]) => execFileSync("git", args, { cwd: repo, env: { ...process.env, ...env, PATH: "/usr/bin:/bin" } });
    session("add", "-A");
    session("commit", "--quiet", "-m", "docs: runs");
    write(repo, "agentory/more.md", `${text}and ${HOME}/more\n`);
    write(repo, "agentory/staged.md", "staged\n");
    session("add", "agentory/staged.md");
    // The session wrote this one by the rule itself, after its commit.
    write(repo, "agentory/again.md", RAN.replace("\n", "\r\n"));
    expect(await endsCommits(made.base, { id: 1, createdAt: 5, worktree: repo, branch: "main", baseBranch: null }, "the build of phase 1", from)).toBeNull();
    expect(files.map((file) => readFileSync(join(repo, file), "utf8"))).toEqual([RAN.replace("\n", "\r\n"), `${text}and ${HOME}/more\n`, "staged\n", RAN.replace("\n", "\r\n")]);
    expect(git(repo, "status", "--porcelain").split("\n")).toEqual([" M agentory/more.md", "M  agentory/staged.md", ""]);
  });

  /** A work item's branch on a clone, and what its stage's end says of what `does` committed on it. */
  async function readOf(does: (on: { repo: string; base: string }) => void): Promise<string | null> {
    const made = temporaryClone();
    cleanups.push(made.remove);
    write(made.repo, "agentory/old.md", ranIn(made.repo));
    commitAll(made.repo, "docs: what the base holds");
    git(made.repo, "switch", "--quiet", "--create", "work");
    const from = headOf(made.repo);
    does(made);
    return endsCommits(made.base, { id: 1, createdAt: 5, worktree: made.repo, branch: "work", baseBranch: "main" }, "the build of phase 1", from);
  }

  it("leave the disk as the commit holds it after a merge, whose conflict the session resolved and whose record it edited, and a record that a person edited since as it stands (S45)", async () => {
    const made = temporaryClone();
    cleanups.push(made.remove);
    const { repo } = made;
    const old = `an earlier build ran in ${HOME}/log\n`;
    write(repo, "agentory/both.md", old);
    write(repo, "agentory/kept.md", old);
    for (const file of ["hand", "beside", "cut"]) write(repo, `agentory/${file}.md`, old);
    commitAll(repo, "docs: what an earlier build wrote");
    git(repo, "switch", "--quiet", "--create", "work");
    write(repo, "agentory/both.md", `${old}mine\n`);
    const from = commitAll(repo, "docs: mine");
    git(repo, "switch", "--quiet", "main");
    write(repo, "agentory/both.md", `${old}theirs\n`);
    write(repo, "agentory/brought.md", old);
    commitAll(repo, "docs: theirs");
    git(repo, "switch", "--quiet", "work");
    const { env } = await crafterGit(join(made.base, "roles"), program, repo, HOME);
    const session = (...args: string[]) => spawnSync("git", args, { cwd: repo, env: { ...process.env, ...env, PATH: "/usr/bin:/bin" } }).status;
    expect(session("merge", "--quiet", "--no-edit", "main")).toBe(1);
    write(repo, "agentory/both.md", `${old}mine\ntheirs\n`);
    session("add", "-A");
    session("commit", "--quiet", "--no-edit");
    for (const file of ["brought", "kept", "hand", "beside", "cut"]) write(repo, `agentory/${file}.md`, `${old}now ${HOME}/log\n`);
    session("add", "-A");
    session("commit", "--quiet", "-m", "docs: more");
    // A person takes the folder out of a line that the head still holds with it, or edits beside what the session wrote.
    const edited = { hand: "an earlier build ran in ~/log\nnow ~/log\n", beside: `a person's line\nnow ${HOME}/log\n`, cut: `${old}now ${HOME}/log` };
    for (const [file, text] of Object.entries(edited)) write(repo, `agentory/${file}.md`, text);
    expect(await endsCommits(made.base, { id: 1, createdAt: 5, worktree: repo, branch: "work", baseBranch: "main" }, "the build of phase 1", from)).toBeNull();
    const more = `${old}now ~/log\n`;
    const held = { both: "an earlier build ran in ~/log\nmine\ntheirs\n", brought: more, kept: more, ...edited };
    expect(Object.fromEntries(Object.keys(held).map((file) => [file, readFileSync(join(repo, "agentory", `${file}.md`), "utf8")]))).toEqual(held);
    expect(git(repo, "status", "--porcelain")).toBe(" M agentory/beside.md\n M agentory/cut.md\n M agentory/hand.md\n");
  });

  it("name a commit that a later one took back, and the first five of more, with a count of the rest (S44)", async () => {
    let first = "";
    const taken = await readOf(({ repo }) => {
      write(repo, "agentory/a.md", ranIn(repo));
      first = commitAll(repo, "docs: a run");
      git(repo, "rm", "--quiet", "agentory/a.md");
      git(repo, "commit", "--quiet", "-m", "docs: no run");
    });
    expect(taken).toBe(stopOf("the build of phase 1", first, "agentory/a.md"));
    const found = Array.from({ length: 7 }, (_each, n) => ({ commit: String(n).repeat(40), paths: ["agentory/a.md"], pushed: false }));
    expect(foldersSays("the build of phase 1", found)).toContain("7 commits made since the build of phase 1 began name a folder of this Mac in the work records: 0000000 in `agentory/a.md`, 1111111 in `agentory/a.md`, 2222222 in `agentory/a.md`, 3333333 in `agentory/a.md`, 4444444 in `agentory/a.md` and 2 more.");
  });

  it("name one that the person pushed meanwhile, under the branch's name or another, and say that it is on the remote already (S44)", async () => {
    const commits: string[] = [];
    const said = await readOf(({ repo }) => {
      for (const [file, name] of [["a", "work"], ["b", "elsewhere"]] as const) {
        write(repo, `agentory/${file}.md`, ranIn(repo));
        commits.push(commitAll(repo, "docs: a run"));
        git(repo, "push", "--quiet", "origin", `work:${name}`);
      }
    });
    const [a = "", b = ""] = commits.map((commit) => commit.slice(0, 7));
    expect(said).toBe(`2 commits made since the build of phase 1 began name a folder of this Mac in the work records: ${a} in \`agentory/a.md\` and ${b} in \`agentory/b.md\`. They are on the remote already, and no later commit takes that out of the history. Continue the chain to take the commits as they stand, or first rewrite them yourself, on the remote too.`);
    const one = (n: number, pushed: boolean) => ({ commit: String(n).repeat(40), paths: ["agentory/a.md"], pushed });
    expect(foldersSays("the build of phase 1", [one(1, true)])).toContain(". It is on the remote already, and no later commit takes that out of the history. Continue the chain to take the commit as it stands, or first rewrite it yourself, on the remote too.");
    expect(foldersSays("the build of phase 1", [one(1, true), one(2, false)])).toContain(". Once they are pushed, no later commit takes that out of the history, and 1111111 is on the remote already. Continue");
  });

  it("name one of a branch that the session made and merged, and none of a base that the branch was moved on to (S44)", async () => {
    let side = "";
    const said = await readOf(({ repo }) => {
      // The base as the remote holds it has a commit that the clone's own branch of it lacks, as after a fetch.
      git(repo, "switch", "--quiet", "--create", "landed", "main");
      write(repo, "agentory/theirs.md", ranIn(repo));
      commitAll(repo, "docs: another work item's run");
      git(repo, "update-ref", "refs/remotes/origin/main", "landed");
      git(repo, "switch", "--quiet", "work");
      git(repo, "merge", "--quiet", "--ff-only", "landed");
      git(repo, "switch", "--quiet", "--create", "side");
      write(repo, "agentory/side.md", ranIn(repo));
      side = commitAll(repo, "docs: a run");
      git(repo, "switch", "--quiet", "work");
      git(repo, "merge", "--quiet", "--no-ff", "--no-edit", "side");
    });
    expect(said).toBe(stopOf("the build of phase 1", side, "agentory/side.md"));
  });

  it("name none over a file outside the records root, a record that held the line before, and a merge of what the base or the remote holds (S44)", async () => {
    expect(
      await readOf(({ repo }) => {
        write(repo, "src/a.ts", ranIn(repo));
        write(repo, "agentory/old.md", `${ranIn(repo)}more\n`);
        commitAll(repo, "docs: more");
        git(repo, "switch", "--quiet", "main");
        write(repo, "agentory/theirs.md", ranIn(repo));
        commitAll(repo, "docs: another work item's run");
        git(repo, "switch", "--quiet", "--create", "theirs");
        write(repo, "agentory/pushed.md", ranIn(repo));
        commitAll(repo, "docs: a run a remote's branch holds");
        git(repo, "push", "--quiet", "origin", "theirs");
        git(repo, "switch", "--quiet", "work");
        git(repo, "merge", "--quiet", "--no-edit", "main");
        git(repo, "merge", "--quiet", "--no-edit", "theirs");
      }),
    ).toBeNull();
  });

  it("say that git could not read them, and wait for the person all the same (S44)", async () => {
    const made = temporaryClone();
    cleanups.push(made.remove);
    const of = { id: 1, createdAt: 5, worktree: made.repo, branch: "main", baseBranch: null };
    const said = await endsCommits(made.base, of, "the build of phase 1", "0".repeat(39) + "1");
    expect([said?.startsWith("Owlery could not read whether a commit made since the build of phase 1 began names a folder of this Mac in the work records: "), holdsHead(made.base, 1)]).toEqual([true, true]);
  });
});
