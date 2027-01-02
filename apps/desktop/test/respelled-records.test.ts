// layer: process
// What a commit of Owlery's does so that no record it holds names a folder of
// the person's machine (`src/daemon/respelled-records.ts`, #2163), in a
// temporary repository under a made-up home: the files a commit names, by
// `worktree-stands.ts#commitPaths`, and after a stage whose session may write
// every text file of the work item's directory at the head, by
// `stage-commit.ts#commitSwept`. What stands for each folder in a text is
// `machine-paths.test.ts`'s, and the stages that commit so
// `chain-machine-paths.test.ts`'s.
import { chmodSync, closeSync, existsSync, lstatSync, mkdirSync, openSync, readFileSync, rmSync, symlinkSync, writeFileSync, writeSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { writeRecord } from "../src/daemon/decision-record";
import { withDecision } from "../src/daemon/decision-record-text";
import type { GivenBack } from "../src/daemon/given-back";
import { FOLDERS_SAY, ISSUE_FILE } from "../src/daemon/issue-record";
import type { PickedIssue } from "../src/daemon/issues";
import { commitRecord } from "../src/daemon/record-in-checkout";
import { respellNamed } from "../src/daemon/respelled-records";
import { commitRecords, commitSwept } from "../src/daemon/stage-commit";
import type { KeptCommit } from "../src/daemon/stage-commit-kept";
import { recordIssue } from "../src/daemon/stages-before-build";
import { commitPaths } from "../src/daemon/worktree-stands";
import { MARKER } from "../src/shared/protocol-repository";
import { git, traced } from "./repositories";
import { standIn } from "./stand-ins";
import { cleanups, repository } from "./worktrees-cases";

const HOME = "/Users/ada.b";
beforeEach(() => {
  vi.stubEnv("HOME", HOME);
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

const ITEM = "agentory/threads/1-x";
const TRAILER = "AICD-Routing: 1-x";
const SUBJECT = "chore: record the stage";

/** A repository with a file's writer, a session's commit of all that stands, Owlery's two ways to commit, and the reads of the head, the disk and git's status. */
function repo() {
  const { repo: at } = repository();
  const write = (path: string, text: string | Buffer): void => {
    mkdirSync(dirname(join(at, path)), { recursive: true });
    writeFileSync(join(at, path), text);
  };
  return {
    at,
    write,
    session: (): void => void (git(at, "add", "--all"), git(at, "commit", "--quiet", "-m", "feat: the session's own")),
    commits: (...paths: string[]) => commitPaths(at, "main", paths, SUBJECT, [TRAILER]),
    sweeps: (paths: string[], back: GivenBack[] = []) => commitSwept({ worktree: at, branch: "main", directory: join(at, ITEM) }, paths, SUBJECT, [TRAILER], back),
    head: (path: string): string => git(at, "show", `HEAD:${path}`),
    disk: (path: string): string => readFileSync(join(at, path), "utf8"),
    entry: (path: string): string => git(at, "ls-tree", "HEAD", "--", path).split(/\s/u)[0] ?? "",
    status: (): string => git(at, "status", "--porcelain", "--untracked-files=all"),
  };
}

describe("the records a commit names", () => {
  it("name no folder of the machine at the head and on the disk, a file a session left among them, and a file outside the records root keeps its bytes (S26, S28)", async () => {
    const on = repo();
    const text = `Built in ${on.at}/src/a.ts:3, which ${HOME}/notes.md asks for.\n`;
    on.write(`${ITEM}/gaps.md`, text);
    on.write(`${ITEM}/a [b]*.md`, text);
    on.write("src/a.md", text);
    await on.commits(`${ITEM}/gaps.md`, `:(literal)${ITEM}/a [b]*.md`, "src/a.md");
    const as = "Built in src/a.ts:3, which ~/notes.md asks for.\n";
    expect([on.head(`${ITEM}/gaps.md`), on.head(`${ITEM}/a [b]*.md`), on.head("src/a.md"), on.disk(`${ITEM}/gaps.md`), on.status()]).toEqual([as, as, text, as, ""]);
  });

  it("keep each line the head holds already, and their mode (S27)", async () => {
    const on = repo();
    const [old, path] = [`Ran in ${HOME}/old.\n`, `${ITEM}/trail/log.sh`];
    on.write(path, old);
    chmodSync(join(on.at, path), 0o755);
    on.session();
    on.write(path, `${old}Ran in ${HOME}/new.\n`);
    await on.commits(path);
    expect([on.head(path), on.entry(path), on.status()]).toEqual([`${old}Ran in ~/new.\n`, "100755", ""]);
  });

  it("keep their bytes where they are no text: a null byte, no UTF-8, a link and a folder (S28)", async () => {
    const on = repo();
    const bytes = { nul: Buffer.from(`\0${HOME}/a`), latin: Buffer.concat([Buffer.from(`${HOME}/a`), Buffer.from([0xe9])]) };
    on.write(`${ITEM}/nul`, bytes.nul);
    on.write(`${ITEM}/latin`, bytes.latin);
    on.write(`${ITEM}/folder/a.md`, `${HOME}/a\n`);
    symlinkSync(`${HOME}/a`, join(on.at, ITEM, "link"));
    await respellNamed(on.at, [`${ITEM}/nul`, `${ITEM}/latin`, `${ITEM}/link`, `${ITEM}/folder`, `${ITEM}/none`]);
    expect([readFileSync(join(on.at, ITEM, "nul")), readFileSync(join(on.at, ITEM, "latin")), lstatSync(join(on.at, ITEM, "link")).isSymbolicLink(), on.disk(`${ITEM}/folder/a.md`), existsSync(join(on.at, ITEM, "none"))]).toEqual([bytes.nul, bytes.latin, true, `${HOME}/a\n`, false]);
  });

  it("start no git where none names a folder, and one read of the head for each that does", async () => {
    const on = repo();
    on.write(`${ITEM}/plain.md`, "nothing here\n");
    on.write(`${ITEM}/named.md`, `${HOME}/a\n`);
    expect(await traced(() => respellNamed(on.at, [`${ITEM}/plain.md`, "src/a.md"]))).toEqual([]);
    expect((await traced(() => respellNamed(on.at, [`${ITEM}/plain.md`, `${ITEM}/named.md`]))).length).toBe(1);
  });

  it("keep what another program wrote while git read the head's text, by the rule as well", async () => {
    const on = repo();
    const path = `${ITEM}/gaps.md`;
    on.write(path, `${HOME}/a\n`);
    // The program writes once, at the one read of the head.
    const bin = join(on.at, ".git/bin");
    mkdirSync(bin);
    standIn(join(bin, "git"), `[ -e '${bin}/wrote' ] || { touch '${bin}/wrote'; echo '${HOME}/b' >> '${join(on.at, path)}'; }\nPATH='${process.env.PATH ?? ""}' exec git "$@"`);
    vi.stubEnv("PATH", `${bin}:${process.env.PATH ?? ""}`);
    await respellNamed(on.at, [path]);
    expect([existsSync(join(bin, "wrote")), on.disk(path)]).toEqual([true, "~/a\n~/b\n"]);
  });

  it("stay the files that stand, so a program that holds one open to append loses nothing it writes after the commit", async () => {
    const on = repo();
    const path = `${ITEM}/trail/run.log`;
    on.write(path, `one ${HOME}/a\n`);
    const open = openSync(join(on.at, path), "a");
    try {
      await on.commits(path);
      writeSync(open, "two\n");
    } finally {
      closeSync(open);
    }
    expect([on.head(path), on.disk(path)]).toEqual(["one ~/a\n", "one ~/a\ntwo\n"]);
  });

  it("are the person's words too, which the record of decisions holds by the rule before any commit, and a record written in a checkout", async () => {
    const on = repo();
    on.write(`${ITEM}/decisions.md`, "# Decisions and questions: 1-x\n\n");
    const decided = (text: string): string => withDecision(text, { kind: "chosen", decided: `Read ${on.at}/src/a.ts first.`, grounds: `It is in ${HOME}/notes.md.`, by: "orchestrator" });
    writeRecord(on.at, join(on.at, ITEM), decided);
    expect(on.disk(`${ITEM}/decisions.md`)).toContain("Read src/a.ts first.");
    expect(on.disk(`${ITEM}/decisions.md`)).not.toContain(HOME);
    const path = "agentory/threads/2-y/decisions.md";
    on.write(path, "# Decisions and questions: 2-y\n\n");
    on.session();
    const change = { branch: "main", path, change: decided, holds: (text: string) => text.includes("Read src/a.ts first."), subject: SUBJECT, trailer: "AICD-Routing: 2-y" };
    standIn(join(on.at, ".git/hooks/pre-commit"), "echo refused >&2; exit 1");
    await expect(commitRecord(on.at, change)).rejects.toThrow("refused");
    // What the call wrote is what it reads the file against, so the record is put back.
    expect([on.disk(path), on.status()]).toEqual(["# Decisions and questions: 2-y\n\n", ""]);
    rmSync(join(on.at, ".git/hooks/pre-commit"));
    await commitRecord(on.at, change);
    expect(on.head(path)).toContain("It is in ~/notes.md.");
  });
});

describe("the record of a picked issue, at the work item's creation", () => {
  it("names no folder of the machine, and says so", async () => {
    const on = repo();
    on.write("agentory/README.md", `${MARKER}\n`);
    on.session();
    const issue: PickedIssue = { number: 7, title: "fix: a", url: "https://github.com/owner/project/issues/7", state: "open", labels: [], assignees: [], updatedAt: "2026-11-28T00:00:00Z", author: "owner", createdAt: "2026-11-20T09:00:00Z", body: `In ${HOME}/a and ${on.at}/b.ts.`, comments: [] };
    const directory = await recordIssue(on.at, "main", issue, Date.UTC(2026, 10, 29));
    const text = on.head(relative(on.at, join(directory, ISSUE_FILE)));
    expect([text.includes("In ~/a and b.ts."), text.includes(FOLDERS_SAY)]).toEqual([true, true]);
  });
});

describe("the commit of a stage's records", () => {
  it("is kept and written with each line the head holds as it stands, and every other by the rule, and after a stage that may write with no line that names a folder (S26, S27)", async () => {
    const on = repo();
    const [record, round] = [`${ITEM}/decisions.md`, `${ITEM}/trail/rounds/round-1.md`];
    const stood = `# Decisions and questions: 1-x\n\nFrom ${HOME}/before.md.\n\n`;
    on.write(record, stood);
    on.write(round, `Read ${HOME}/a\n`);
    on.session();
    const kept: (string | null)[] = [];
    const keep = { keep: ({ texts, blocks }: Omit<KeptCommit, "stage">) => void kept.push(...texts.map(({ after }) => after), ...blocks.map(({ text }) => text)), refused: () => undefined, drop: () => undefined };
    const place = { worktree: on.at, branch: "main", directory: join(on.at, ITEM), keep };
    const decides = (grounds: string) => (text: string) => withDecision(text, { kind: "chosen", decided: "It stays.", grounds: `${grounds} in ${HOME}/notes.md.`, by: "orchestrator" });
    const texts = [[join(on.at, round), `Read ${HOME}/a\nand ${HOME}/b\n`]] as [string, string][];
    await commitRecords(place, [join(on.at, round)], SUBJECT, { texts, change: decides("One") });
    expect(on.head(round)).toBe(`Read ${HOME}/a\nand ~/b\n`);
    expect(kept.splice(0)).toEqual([on.head(round), on.head(record).replace(stood, "")]);
    expect(on.head(record)).toContain("grounds: One in ~/notes.md.");
    await commitRecords(place, [join(on.at, round)], SUBJECT, { texts, change: decides("Two"), swept: true });
    expect(on.head(round)).toBe("Read ~/a\nand ~/b\n");
    expect([kept[0], kept[1]?.includes("grounds: Two in ~/notes.md.")]).toEqual([on.head(round), true]);
    expect(on.head(record)).toContain("From ~/before.md.");
  });
});

describe("the commit after a stage whose session may write", () => {
  it("leaves no text file of the work item's directory that names a folder at the head, one the session committed itself among them, and the disk holds the same (S26)", async () => {
    const on = repo();
    for (const path of ["frame/design.md", "evidence/a b.txt", "trail/log.sh", "gaps.md"]) on.write(`${ITEM}/${path}`, `in ${HOME}/a\n`);
    chmodSync(join(on.at, ITEM, "trail/log.sh"), 0o755);
    on.write(`${ITEM}/nul`, `\0${HOME}/a`);
    on.write(`${ITEM}/latin`, Buffer.concat([Buffer.from(`${HOME}/a`), Buffer.from([0xe9])]));
    on.write("agentory/threads/2-y/gaps.md", `in ${HOME}/a\n`);
    on.write("src/a.ts", `in ${HOME}/a\n`);
    // A repository that folds its records in a pull request has git call each of them binary.
    on.write(".gitattributes", "agentory/** -diff\n");
    on.session();
    on.write(`${ITEM}/gaps.md`, `in ${HOME}/a\nand ${HOME}/b\n`);
    await on.sweeps([`${ITEM}/gaps.md`]);
    for (const path of ["frame/design.md", "evidence/a b.txt", "trail/log.sh"]) expect([path, on.head(`${ITEM}/${path}`), on.disk(`${ITEM}/${path}`)]).toEqual([path, "in ~/a\n", "in ~/a\n"]);
    expect([on.head(`${ITEM}/gaps.md`), on.entry(`${ITEM}/trail/log.sh`), on.status()]).toEqual(["in ~/a\nand ~/b\n", "100755", ""]);
    // What is no text, another work item's record and the code keep their bytes (S28).
    expect(git(on.at, "show", "--format=", "--name-only", "HEAD").trim().split("\n").sort()).toEqual(["evidence/a b.txt", "frame/design.md", "gaps.md", "trail/log.sh"].map((path) => `${ITEM}/${path}`));
  });

  it("gives the head back a record of a session's commit by the rule too, and a path it removes as before", async () => {
    const on = repo();
    on.write(`${ITEM}/routing.md`, `in ${HOME}/a\n`);
    on.session();
    const was = git(on.at, "rev-parse", `HEAD:${ITEM}/routing.md`).trim();
    on.write(`${ITEM}/routing.md`, "forged\n");
    on.write(`${ITEM}/inspection.md`, "Verdict: cleared\n");
    on.session();
    const left = (path: string) => ({ mode: "100644", blob: git(on.at, "rev-parse", `HEAD:${path}`).trim() });
    const back = [
      { path: `${ITEM}/routing.md`, entry: { mode: "100644", blob: was }, left: left(`${ITEM}/routing.md`) },
      { path: `${ITEM}/inspection.md`, entry: null, left: left(`${ITEM}/inspection.md`) },
    ];
    await on.sweeps([], back);
    expect([on.head(`${ITEM}/routing.md`), git(on.at, "ls-tree", "-r", "--name-only", "HEAD", "--", ITEM)]).toEqual(["in ~/a\n", `${ITEM}/routing.md\n`]);
  });

  it("leaves the disk of a file it does not name as it stood where the commit is refused", async () => {
    const on = repo();
    on.write(`${ITEM}/frame/design.md`, `in ${HOME}/a\n`);
    on.session();
    on.write(`${ITEM}/gaps.md`, "new\n");
    standIn(join(on.at, ".git/hooks/pre-commit"), "echo refused >&2; exit 1");
    await expect(on.sweeps([`${ITEM}/gaps.md`])).rejects.toThrow("refused");
    expect([on.disk(`${ITEM}/frame/design.md`), on.status()]).toEqual([`in ${HOME}/a\n`, `?? ${ITEM}/gaps.md\n`]);
    rmSync(join(on.at, ".git/hooks/pre-commit"));
    await on.sweeps([`${ITEM}/gaps.md`]);
    expect([on.disk(`${ITEM}/frame/design.md`), on.status()]).toEqual(["in ~/a\n", ""]);
  });
});
