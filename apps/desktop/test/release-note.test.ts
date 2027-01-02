// layer: process
// The note of a draft release, composed from the release's changelog
// fragments as git's objects hold them (`src/daemon/release-note.ts`, H3 of
// #1259). One repository, built once, holds three releases: `v0.1.0`, the
// first; `v0.2.0`, whose fragments a settle removed before the tag and whose
// branch merged into `main` by a merge whose tree is its first parent's for
// the records; `v0.3.0`, which adds no fragment; and `v0.4.0`, whose range
// adds a fragment that is no text. The cases only read it. No case reaches
// GitHub; the daemon's press that composes the note is
// `daemon-publish-draft.test.ts`'s.
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { settlementGrounds } from "../src/daemon/chain/settlement";
import { weighingDecided } from "../src/daemon/chain/own-lines";
import { withDecision } from "../src/daemon/decision-record-text";
import { type NoteGit, addedOf, composeNote } from "../src/daemon/release-note";
import { git, temporaryRepository } from "./repositories";

let made: ReturnType<typeof temporaryRepository>;
let clock = 1_800_000_000;

/** Writes each file of `files`, a text or the bytes given, under the repository, a null removing the records' `threads` folder whole. */
function write(files: Record<string, string | Buffer | null>): void {
  for (const [path, text] of Object.entries(files)) {
    const file = join(made.repo, path);
    if (text === null) {
      rmSync(file, { recursive: true, force: true });
      continue;
    }
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, text);
  }
}

/** Commits every change with the subject given, a second after the commit before it. */
function commit(subject: string): void {
  clock += 1;
  git(made.repo, "add", "-A");
  const date = `@${String(clock)} +0000`;
  execFileSync("git", ["commit", "--quiet", "--allow-empty", "-m", subject], { cwd: made.repo, env: { ...process.env, GIT_AUTHOR_DATE: date, GIT_COMMITTER_DATE: date } });
}

const fragment = (directory: string): string => `agentory/threads/${directory}/changelog.md`;

/** The repository's git, as the daemon hands one to the composition: it gives what git printed and throws where git failed. */
const noteGit: NoteGit = async (args) => git(made.repo, ...args);

beforeAll(() => {
  made = temporaryRepository();
  write({ [fragment("1797000001-old-work")]: "# Changelog: old work\n\nOld body.\n" });
  commit("feat: old work (#1)");
  write({ "agentory/threads": null });
  commit("chore: settle the released work records");
  git(made.repo, "tag", "-a", "v0.1.0", "-m", "v0.1.0");
  git(made.repo, "checkout", "--quiet", "-b", "release/v0.2.0");
  write({ [fragment("1797000002-alpha")]: "# Changelog: a person does alpha\n\nAlpha as first written.\n" });
  commit("feat: alpha (#12)");
  write({ [fragment("1797000003-beta")]: "Beta's own first line\n\n- a point\n", "agentory/threads/1797000003-beta/notes/changelog.md": "# Changelog: no fragment\n" });
  commit("feat: beta (#13)");
  write({ [fragment("1797000002-alpha")]: "# Changelog: a person does alpha\n\nAlpha as it shipped.\n\n\n" });
  commit("fix: alpha as it shipped (#14)");
  write({ [fragment("1797000004-gamma")]: "# Changelog: gamma\n\nGamma body.\n" });
  commit("docs: gamma names no pull request");
  write({ "agentory/threads": null });
  commit("chore: settle the released work records");
  git(made.repo, "checkout", "--quiet", "main");
  clock += 1;
  execFileSync("git", ["merge", "--quiet", "--no-ff", "-m", "Merge the release v0.2.0", "release/v0.2.0"], { cwd: made.repo, env: { ...process.env, GIT_AUTHOR_DATE: `@${String(clock)} +0000`, GIT_COMMITTER_DATE: `@${String(clock)} +0000` } });
  git(made.repo, "tag", "v0.2.0");
  write({ "README.md": "a repository, changed\n" });
  commit("docs: the readme (#15)");
  git(made.repo, "tag", "v0.3.0");
  write({ [fragment("1797000005-binary")]: Buffer.from([0x23, 0x00, 0x01, 0x02]), [fragment("1797000006-delta")]: "# Changelog: delta\n" });
  commit("feat: delta and a binary (#21)");
  git(made.repo, "tag", "v0.4.0");
});

afterAll(() => made.remove());

describe("the note of a release", () => {
  it("holds one block for each fragment the range since the release tag before it adds, the oldest first, each under its pull request's number and as the newest commit of the range holds it, read with full history through the release's merge (H3, G1, G2)", async () => {
    expect(await composeNote(noteGit, "v0.2.0")).toEqual({
      note: ["#12\n## A person does alpha\n\nAlpha as it shipped.", "#13\nBeta's own first line\n\n- a point", "## Gamma\n\nGamma body."].join("\n\n"),
      since: "v0.1.0",
      fragments: 3, leftOut: 0,
      unread: null,
    });
  });

  it("reads the tag's whole history where no release tag stands before it", async () => {
    expect(await composeNote(noteGit, "v0.1.0")).toEqual({ note: "#1\n## Old work\n\nOld body.", since: null, fragments: 1, leftOut: 0, unread: null });
  });

  it("gives an empty note and a count of none where the range adds no fragment, and names nothing unread", async () => {
    expect(await composeNote(noteGit, "v0.3.0")).toEqual({ note: "", since: "v0.2.0", fragments: 0, leftOut: 0, unread: null });
  });

  it("leaves out a fragment that is no text git can show and names its directory in one sentence", async () => {
    expect(await composeNote(noteGit, "v0.4.0")).toEqual({ note: "#21\n## Delta", since: "v0.3.0", fragments: 1, leftOut: 0, unread: "The changelog fragment of 1797000005-binary is no text git can show, so the note leaves it out." });
  });

  it("gives an empty note and says why where git cannot read the tag", async () => {
    const composed = await composeNote(noteGit, "v9.9.9");
    expect(composed).toMatchObject({ note: "", since: null, fragments: 0, leftOut: 0 });
    expect(composed.unread).toMatch(/^Owlery could not compose the note: .*v9\.9\.9/su);
  });
});

describe("the note of a release whose fragments name findings of their review rounds", () => {
  /** A work item's records beside its fragment: a finding of round 1 put off as `exposes` and one that was not, each named by the fragment, and a round 2 whose finding reopens the first and is closed as given, or none. */
  const records = (directory: string, mended: boolean): Record<string, string> => {
    const folder = `agentory/threads/${directory}`;
    const finding = (number: number, verdict: string, reopens = ""): string => `### ${String(number)}. The key\n\n\`\`\`aicd\nseverity: should\nkind: unforeseen defect\nlocation: \`feature.txt:1\`\nevidence: read \`feature.txt:1\`\n${reopens}\`\`\`\n\nWords.\n\n\`\`\`aicd\nverdict: ${verdict}\nanswer: Read.\n\`\`\`\n\n`;
    const round = (number: number, findings: string): string => `# Review round ${String(number)}: ${directory}\n\n\`\`\`aicd\ntarget: ${"a".repeat(40)} against main\n\`\`\`\n\n## Findings\n\n${findings}`;
    const weighed = [{ finding: 1, settles: "follow-up" as const, grounds: "It is put off.", costs: "exposes" as const }, { finding: 2, settles: "follow-up" as const, grounds: "It is put off.", costs: "loses" as const }];
    return {
      [fragment(directory)]: "# Changelog: the key\n\n- The door of round 1's finding 1 stays.\n- The page of round-1#2 is late.\n",
      [`${folder}/decisions.md`]: withDecision("", { kind: "route", decided: weighingDecided(1, weighed), grounds: settlementGrounds(1, weighed), by: "orchestrator" }),
      [`${folder}/trail/rounds/round-1.md`]: round(1, `${finding(1, "deferred decision 1")}${finding(2, "deferred decision 1")}`),
      ...(mended ? { [`${folder}/trail/rounds/round-2.md`]: round(2, finding(1, `fixed ${"b".repeat(7)}`, "reopens: round-1#1\n")) } : {}),
    };
  };
  const GONE = "- This part tells of a finding that the person reads in Owlery.";

  it("leaves out the parts that name a finding put off as `exposes` and still open by the records beside the fragment, counts them, and keeps the part of a mended finding and of one of another cost (#2088)", async () => {
    git(made.repo, "checkout", "--quiet", "-b", "findings", "v0.4.0");
    write(records("1797000007-open", false));
    commit("feat: the open one (#22)");
    write(records("1797000008-mended", true));
    commit("feat: the mended one (#23)");
    write({ "agentory/threads": null });
    commit("chore: settle the released work records");
    git(made.repo, "tag", "v0.5.0");
    const note = [`#22\n## The key\n\n${GONE}\n- The page of round-1#2 is late.`, "#23\n## The key\n\n- The door of round 1's finding 1 stays.\n- The page of round-1#2 is late."].join("\n\n");
    expect(await composeNote(noteGit, "v0.5.0")).toEqual({ note, since: "v0.4.0", fragments: 2, leftOut: 1, unread: null });
    // Where git does not show the records, every finding may be one that is still open.
    const blind: NoteGit = (args) => (args[0] === "ls-tree" ? Promise.reject(new Error("no tree")) : noteGit(args));
    expect(await composeNote(blind, "v0.5.0")).toMatchObject({ leftOut: 4, unread: null });
  });
});

describe("the reader of the log of the fragments", () => {
  it("keeps a fragment's first adding commit and its last adding or changing commit, and reads no file that is no fragment", () => {
    const printed = ["\x01a1\x02feat: one (#1)\0\nA\0agentory/threads/x/changelog.md\0A\0agentory/threads/x/gaps.md\0", "\x01b2\x02fix: one (#2)\0\nM\0agentory/threads/x/changelog.md\0", "\x01c3\x02feat: two\0\nM\0agentory/threads/y/changelog.md\0A\0agentory/threads/y/z/changelog.md\0"].join("");
    expect(addedOf(printed)).toEqual([{ path: "agentory/threads/x/changelog.md", subject: "feat: one (#1)", newest: "b2" }]);
  });
});
