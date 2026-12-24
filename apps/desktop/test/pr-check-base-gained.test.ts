// layer: process
// A cleared inspection where the inspected commit had taken back work of
// another work item, and the base gains that work after the inspection. The
// branch `feature` holds the commits of the branch `other`, which `main` does
// not hold yet; it takes some of them back, and is inspected against `main` by
// the commit its verdict names; then `main` takes `other`. Each history is
// read by the pull request check, as GitHub runs it, and by the daemon's
// reading of a lapse, and the two name the same path
// (`pr-check-lapses.ts#lapsedAt`), and the chain command owes the inspection
// where they name one, where no gate is owed before it. The two readings are
// `src/daemon/base-gained.ts` and `pr-check/lib/base_gained.py`. What the next
// inspection is handed of such a path stands in
// `chain-command-base-gained.test.ts`, and a daemon that reads such a lapse
// in `daemon-shared-commit.test.ts`.
import { chmodSync, mkdirSync, rmSync, symlinkSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { chainCommand } from "../src/daemon/chain-command";
import { BUNDLE } from "./chain-command-run";
import { commitInspection, commitVerdict } from "./chain-roles";
import { NOW, VERSION } from "./chain-work-item";
import { cleanups, commitAll, nine, rootedBuild, runsTheCheck, write } from "./pr-check-cases";
import { DIRECTORY, baseTakesOther, lapsedAt, merge, on, shared, under } from "./pr-check-lapses";
import { git } from "./repositories";
import { world } from "./worlds";

runsTheCheck(__filename);

afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

interface Made {
  base: string;
  repo: string;
}

/** Both readers' answers for the head (`lapsedAt`), where no merge followed the inspection, with the step the chain command's `owed` gives there: the inspection where one lapsed, and none otherwise. */
async function readAt(made: Made & { cleared: string }): Promise<string[]> {
  const paths = await lapsedAt(made);
  const end = await chainCommand(["owed"], { cwd: made.repo, env: { PATH: process.env.PATH, HOME: made.base, OWLERY_RUN_DIR: join(made.base, "run"), OWLERY_BASE: "main" }, bundleDir: BUNDLE, version: VERSION, now: () => NOW, input: () => Promise.resolve(""), say: () => {} });
  expect(end.err).toBe("");
  expect((JSON.parse(end.out.split("\n")[0] ?? "") as { step: string }).step).toBe(paths.length === 0 ? "cleared" : "inspection");
  return paths;
}

const headOf = (repo: string, name = "HEAD"): string => git(repo, "rev-parse", name).trim();

/** Points the link `link` at `target`. */
const linkTo = (repo: string, target: string): void => {
  rmSync(join(repo, "link"), { force: true });
  symlinkSync(target, join(repo, "link"));
};

/** Has the index name `commit` as the submodule `module`, whose folder stands empty, as in a clone that fetched none. */
const moduleAt = (repo: string, commit: string): void => {
  mkdirSync(join(repo, "module"), { recursive: true });
  git(repo, "update-index", "--add", "--cacheinfo", `160000,${commit},module`);
};

/**
 * `feature` checked out at a merge of `other`, whose one commit changes each
 * file below, before the branch takes any of it back. `main` holds neither.
 */
const held = world((): Made => {
  const made = rootedBuild();
  const { repo } = made;
  for (const path of ["whole.txt", "places.txt", "kept.txt", "refined.txt", "beside.txt", "part.txt", "cut.txt", "removed.txt", "gone.txt", "gone-too.txt", "remade.txt", "mode.txt"]) write(repo, path, nine("one", "nine"));
  write(repo, "restored.txt", nine("one\nguard 1\nguard 2", "nine"));
  for (const path of ["one.bin", "two.bin"]) write(repo, path, "\0start");
  linkTo(repo, "whole.txt");
  moduleAt(repo, "1".repeat(40));
  commitAll(repo, "docs: the files both sides start from");
  git(repo, "branch", "other");
  git(repo, "checkout", "--quiet", "-b", "feature");
  on(repo, "other", () => {
    write(repo, "whole.txt", nine("one, by the other work", "nine"));
    write(repo, "places.txt", nine("one, by the other work", "nine, by the other work"));
    write(repo, "kept.txt", nine("one, by the other work", "nine"));
    write(repo, "refined.txt", nine("one, by the other work", "nine"));
    for (const path of ["beside.txt", "part.txt"]) write(repo, path, nine("one\nguard 1\nguard 2\nguard 3", "nine"));
    for (const path of ["cut.txt", "removed.txt"]) write(repo, path, nine("one, by the other work", "nine"));
    write(repo, "restored.txt", nine("one", "nine"));
    write(repo, "added.txt", nine("one, added", "nine"));
    write(repo, "added-too.txt", nine("one, added", "nine"));
    for (const path of ["gone.txt", "gone-too.txt", "remade.txt"]) rmSync(join(repo, path));
    chmodSync(join(repo, "mode.txt"), 0o755);
    for (const path of ["one.bin", "two.bin"]) write(repo, path, "\0by the other work");
    linkTo(repo, "kept.txt");
    moduleAt(repo, "2".repeat(40));
    write(repo, `${DIRECTORY}/left.md`, "A note\n");
  });
  // The first path in git's order, so a reading that names the branch's own work names it before any other.
  write(repo, "a.txt", "The branch's own\n");
  commitAll(repo, "feat: the branch's own work");
  merge(repo, "other");
  return made;
});

/** A copy of `held` whose branch then commits `change` and is cleared against `main` by the word `against` gives of `main`'s commit, `main@<id>` where none is given. */
async function cleared(change: (repo: string) => void, against: (id: string) => string = (id) => `main@${id}`): Promise<Made & { cleared: string }> {
  const made = await held.copy(cleanups);
  change(made.repo);
  write(made.repo, "own.txt", "The branch's own\n");
  commitAll(made.repo, "feat: what the branch does with the other work");
  const main = headOf(made.repo, "main");
  return { ...made, cleared: commitInspection(made.repo, { workItem: "1-x", branch: "feature", base: main, against: against(main) }) };
}

/** What the branch does with one path of the other work, by the path, each of which takes some of that work back (S9). */
const TAKES_BACK: Record<string, (repo: string) => void> = {
  "added.txt": (repo) => rmSync(join(repo, "added.txt")),
  "gone.txt": (repo) => write(repo, "gone.txt", nine("one", "nine")),
  "gone-too.txt": (repo) => write(repo, "gone-too.txt", nine("one, and edited", "nine")),
  link: (repo) => linkTo(repo, "whole.txt"),
  "mode.txt": (repo) => chmodSync(join(repo, "mode.txt"), 0o644),
  module: (repo) => moduleAt(repo, "1".repeat(40)),
  "one.bin": (repo) => write(repo, "one.bin", "\0start"),
  "places.txt": (repo) => write(repo, "places.txt", nine("one, by the other work", "nine")),
  "whole.txt": (repo) => write(repo, "whole.txt", nine("one", "nine")),
};

describe("a cleared inspection whose base gains work the branch had taken back", () => {
  it("lapses, in the check and in the daemon, at each path where the branch undid the other work whole, at one of two places, by a removal or by a restore, and at no other, once the base takes that work by a merge commit or by a fast-forward, before the branch merges the base and after (S9)", async () => {
    const paths = Object.keys(TAKES_BACK).sort().map((path) => `${path}: base`);
    for (const how of ["a merge commit", "a fast-forward"] as const) {
      const made = await cleared((repo) => {
        for (const change of Object.values(TAKES_BACK)) change(repo);
      });
      expect(await readAt(made), how).toEqual([]);
      on(made.repo, "main", () => write(made.repo, "main.txt", "The base's own file\n"));
      expect(await readAt(made), how).toEqual([]);
      baseTakesOther(made.repo, how);
      expect((await readAt(made)).sort(), how).toEqual(paths);
      merge(made.repo, "main");
      expect((await lapsedAt(made)).sort(), how).toEqual(paths);
    }
  }, 60_000);

  it.each(Object.entries(TAKES_BACK))("names `%s` in both readers where it is the one path the branch took back (S9)", async (path, change) => {
    const made = await cleared(change);
    baseTakesOther(made.repo);
    expect(await readAt(made)).toEqual([`${path}: base`]);
  }, 60_000);

  it("lapses at a submodule whose pointer the branch put back beside a line of `.gitmodules` that hides it (#783)", async () => {
    const made = await cleared((repo) => {
      write(repo, ".gitmodules", '[submodule "module"]\n\tpath = module\n\tignore = all\n');
      moduleAt(repo, "1".repeat(40));
    });
    baseTakesOther(made.repo);
    expect(await lapsedAt(made)).toEqual(["module: base"]);
  });

  it("stands where the branch wrote the other work's lines anew, took its lines out and wrote one of its own there, took out a part of the lines it added, restored a part of the lines it deleted, deleted a line or a file it edited, restored a file it deleted with other lines and another mode, edited a file it added, wrote a binary file, a link and a submodule both changed, removed a file of its own records, or touched none of it, before the branch merges the base and after, and lapses at each text file both changed where git fails the merge of a file (S10, S14)", async () => {
    const made = await cleared((repo) => {
      write(repo, "refined.txt", nine("one, by the other work, and refined", "nine, by the branch"));
      write(repo, "beside.txt", nine("one\nthe branch's own line", "nine"));
      for (const path of ["part.txt", "restored.txt"]) write(repo, path, nine("one\nguard 1", "nine"));
      write(repo, "cut.txt", nine("one", "nine").replace("one\n", ""));
      rmSync(join(repo, "removed.txt"));
      write(repo, "remade.txt", nine("one, and edited", "nine"));
      chmodSync(join(repo, "remade.txt"), 0o755);
      write(repo, "added-too.txt", nine("one, added", "nine, by the branch"));
      write(repo, "two.bin", "\0by the branch");
      linkTo(repo, "refined.txt");
      moduleAt(repo, "3".repeat(40));
      rmSync(join(repo, DIRECTORY, "left.md"));
    });
    baseTakesOther(made.repo);
    expect(await readAt(made)).toEqual([]);
    await under(made, '[ "$a" = "merge-file" ] && exit 1', async () => {
      expect(await lapsedAt(made)).toEqual(["added-too.txt", "beside.txt", "cut.txt", "part.txt", "refined.txt", "remade.txt", "removed.txt", "restored.txt"].map((path) => `${path}: base`));
    });
    merge(made.repo, "main");
    expect(await lapsedAt(made)).toEqual([]);
  }, 60_000);

  it("holds again once the next inspection cleared the head against the base that gained the work, and names no path of a base that moved on in work the branch never held (S11)", async () => {
    const made = await cleared(TAKES_BACK["whole.txt"]!);
    baseTakesOther(made.repo);
    expect(await readAt(made)).toEqual(["whole.txt: base"]);
    const next = { ...made, cleared: commitVerdict(made.repo, { workItem: "1-x", against: `main@${headOf(made.repo, "main")}` }) };
    expect(await readAt(next)).toEqual([]);
    on(made.repo, "main", () => write(made.repo, "whole.txt", nine("one, by the other work", "nine, moved")));
    expect(await readAt(next)).toEqual([]);
  }, 60_000);

  it("reads the base's commit from a word that is a commit's id alone, and from one that opens it (S12, S13)", async () => {
    for (const against of [(id: string) => id, (id: string) => `main@${id.slice(0, 10)}`]) {
      const made = await cleared(TAKES_BACK["whole.txt"]!, against);
      baseTakesOther(made.repo);
      expect(await readAt(made)).toEqual(["whole.txt: base"]);
    }
  }, 60_000);

  it("is read as before where the verdict names no commit of the base, or one the repository does not hold, or one the base does not hold (S12, S13)", async () => {
    const words: [string, (id: string) => string][] = [["the base's name alone", () => "main"], ["a commit the repository does not hold", () => `main@${"a".repeat(40)}`], ["a word that is no id", (id) => `main@${id.toUpperCase()}x`], ["a branch whose name reads as an id", () => "main@deadbeef"]];
    for (const [name, against] of words) {
      const made = await cleared(TAKES_BACK["whole.txt"]!, against);
      git(made.repo, "branch", "deadbeef", "main");
      baseTakesOther(made.repo);
      expect(await readAt(made), name).toEqual([]);
    }
    // A commit that once stood on `main`, which was then rewritten without it.
    const rewritten = await held.copy(cleanups);
    on(rewritten.repo, "main", () => write(rewritten.repo, "main.txt", "A file\n"));
    const lost = headOf(rewritten.repo, "main");
    TAKES_BACK["whole.txt"]!(rewritten.repo);
    commitAll(rewritten.repo, "feat: take the other work back");
    const made = { ...rewritten, cleared: commitInspection(rewritten.repo, { workItem: "1-x", branch: "feature", base: lost, against: `main@${lost}` }) };
    git(made.repo, "branch", "--quiet", "--force", "main", `${lost}~1`);
    baseTakesOther(made.repo);
    expect(await readAt(made)).toEqual([]);
  }, 60_000);

  /** `feature` holds `other` and a commit of `main` that conflicts with it at `places.txt`, resolved its own way, whose last line is `last`, and `main` then takes `other`, resolved another way. */
  async function conflicting(last = "nine, by the other work"): Promise<Made & { cleared: string }> {
    const made = await held.copy(cleanups);
    const { repo } = made;
    on(repo, "main", () => write(repo, "places.txt", nine("one, by the base", "nine")));
    merge(repo, "main", [], () => write(repo, "places.txt", nine("one, by the branch", last)));
    write(repo, "whole.txt", nine("one", "nine"));
    commitAll(repo, "feat: take the other work back");
    const main = headOf(repo, "main");
    const at = commitInspection(repo, { workItem: "1-x", branch: "feature", base: main, against: `main@${main}` });
    baseTakesOther(repo, "a merge commit", () => write(repo, "places.txt", nine("one, by the base", "nine, by the other work")));
    expect(shared(repo, "HEAD")).toBe(2);
    return { ...made, cleared: at };
  }

  it("lapses at a path where the commits the head shares with the base conflict, and names it once after a merge that keeps the branch's side (S14)", async () => {
    expect(await readAt(await conflicting())).toEqual(["places.txt: base", "whole.txt: base"]);
    // The branch's side lacks a line of the other work, so the reading of the base's own content names the file after the merge, and the one of the work gained does too.
    const made = await conflicting("nine");
    merge(made.repo, "main", [], () => write(made.repo, "places.txt", nine("one, by the branch", "nine")));
    expect(await lapsedAt(made)).toEqual(["places.txt: base", "whole.txt: base"]);
  }, 60_000);

  it("lapses at a path where the commits the inspected commit shared with the recorded base conflict, though the ones the head shares with the base now do not (S14)", async () => {
    const made = await conflicting();
    const { repo } = made;
    // The branch's merge of the two, in a history of its own.
    git(repo, "branch", "part", `${made.cleared}~3`);
    expect(git(repo, "log", "-1", "--format=%P", "part").trim().split(" ")).toHaveLength(2);
    write(repo, "places.txt", nine("one, by the branch again", "nine, by the other work"));
    commitAll(repo, "feat: the branch's own line anew");
    const next = { ...made, cleared: commitVerdict(repo, { workItem: "1-x", against: `main@${headOf(repo, "main")}` }) };
    expect(shared(repo, next.cleared)).toBe(2);
    // A commit of the base's own is no work the inspected commit held, so nothing is read there, a conflict among it.
    on(repo, "main", () => write(repo, "main.txt", "The base's own file\n"));
    expect(await lapsedAt(next)).toEqual([]);
    git(repo, "checkout", "--quiet", "main");
    merge(repo, "part", [], () => write(repo, "places.txt", nine("one, by the branch", "nine, by the other work")));
    git(repo, "checkout", "--quiet", "feature");
    expect(shared(repo, "HEAD")).toBe(1);
    expect(await lapsedAt(next)).toContain("places.txt: base");
  }, 60_000);

  it("lapses at each path the other work changed, and at none the branch alone did, where git cannot merge the shared commits, as one older than 2.38 cannot (S14)", async () => {
    const made = await conflicting();
    // The head differs at each of them from the one shared commit that does not hold that work.
    const others = git(made.repo, "diff", "--no-renames", "--name-only", "main~1^", "other", "--", `:(exclude)${DIRECTORY}`).trim().split("\n");
    expect(others).toContain("kept.txt");
    await under(made, '[ "$a" = "--write-tree" ] && exit 129', async () => {
      expect((await readAt(made)).sort()).toEqual(others.map((path) => `${path}: base`).sort());
    });
  }, 60_000);
});
