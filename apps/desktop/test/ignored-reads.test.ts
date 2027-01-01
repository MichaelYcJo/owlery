// layer: process
// The reads of the files git ignores that Owlery takes around each stage
// whose session may write (`src/daemon/ignored-reads.ts`, S29 to S31 of
// #2028): which stages they name as not read, what a daemon that ends during
// a stage leaves the next one, the bound of a read and the thread it runs in.
// Each case lists the files with git in a temporary repository, and an end of
// the daemon is a second `IgnoredReads` on the same run folder. What two
// reads compare and the words of a check's record are `ignored-files.test.ts`'s,
// and the stages and the check that call these `chain-ignored-files.test.ts`'s.
import { existsSync, mkdirSync, mkdtempSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { build } from "esbuild";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { IGNORED_FOLDER, IgnoredReads, type IgnoredReadsOptions, writingStages } from "../src/daemon/ignored-reads";
import { ownPath } from "./own-repository";
import { gitThat } from "./hanging-hook";
import { git, runs, temporaryRepository } from "./repositories";
import { adds, initializes, library, SUB } from "./submodule-worktrees";
import { until } from "./waits";

const cleanups: (() => void)[] = [];
afterEach(() => {
  vi.restoreAllMocks();
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

/** The build's thread, bundled as `build.mjs` bundles it. */
let script = "";
beforeAll(async () => {
  const folder = mkdtempSync(join(tmpdir(), "owlery-ignored-thread-"));
  script = join(folder, "ignored-files.js");
  await build({ entryPoints: [ownPath("apps/desktop/src/daemon/ignored-files-main.ts", __filename)], outfile: script, bundle: true, platform: "node", format: "cjs", logLevel: "silent" });
  return () => rmSync(folder, { recursive: true, force: true });
});

const BUILD = "The build of phase 1";
const FIX = "The fix pass of round 1";
const NONE = { new: 0, changed: 0, gone: 0 };

/** A repository whose git ignores `node_modules/`, with one dependency installed and the packages a removed folder left, which git lists as `removed/` and as `removed/node_modules/`, and the reads of its one work item, each time as a daemon that starts holds them. */
function installed(options: IgnoredReadsOptions = {}) {
  const made = temporaryRepository();
  cleanups.push(made.remove);
  const put = (path: string, text: string): void => {
    mkdirSync(dirname(join(made.repo, path)), { recursive: true });
    writeFileSync(join(made.repo, path), text);
  };
  put(".gitignore", "node_modules/\n");
  put("node_modules/dep/index.js", "module.exports = false;\n");
  put("removed/node_modules/left/index.js", "module.exports = false;\n");
  git(made.repo, "add", ".gitignore");
  git(made.repo, "commit", "--quiet", "-m", "chore: ignore the dependencies");
  const of = { id: 7, createdAt: 1, worktree: made.repo };
  const daemon = () => {
    let closed = false;
    let end = (): void => undefined;
    const closes = new Promise<void>((resolve) => {
      end = resolve;
    });
    const reads = new IgnoredReads({ runDir: join(made.base, "run"), ...options }, { closes, isClosed: () => closed });
    return { reads, close: () => { closed = true; end(); } };
  };
  const logged = vi.spyOn(console, "error").mockImplementation(() => undefined);
  return { ...made, of, put, daemon, logged, kept: join(made.base, "run", IGNORED_FOLDER, "7") };
}
/** The one changed dependency, as `count` files of its folder in all. */
const changed = (path: string, is: "new" | "changed") => ({ folder: "node_modules/", counts: { ...NONE, [is]: 1 }, paths: [[path, is]] });

describe("the reads around a stage whose session may write", () => {
  it("add up what each stage changed, leave out what changed between two stages, and say that nothing did (S27 and S29 of #2028)", async () => {
    const on = installed();
    const { reads } = on.daemon();
    const first = await reads.before(on.of, []);
    first?.begins(BUILD);
    await first?.ends();
    expect(await reads.said(on.of, [BUILD])).toMatchObject({ folders: [], unread: [], read: true });
    // The person's own install, while no stage runs.
    on.put("node_modules/mine/index.js", "module.exports = 1;\n");
    const second = await reads.before(on.of, [BUILD]);
    second?.begins(FIX);
    on.put("node_modules/dep/index.js", "module.exports = true;\n");
    await second?.ends();
    expect(await reads.said(on.of, [BUILD, FIX])).toMatchObject({ folders: [changed("node_modules/dep/index.js", "changed")], unread: [], read: true });
    expect(on.logged).not.toHaveBeenCalled();
  });

  it("hold what a submodule ignores too, and name a stage as not read where one cannot be read (#2086)", async () => {
    const on = installed();
    adds(on.repo, library(cleanups, { ".gitignore": "node_modules/\n" }));
    initializes(on.repo);
    on.put(`${SUB}/node_modules/dep/index.js`, "module.exports = false;\n");
    // A file whose filter only the submodule names cannot be compared, which is no matter to what git ignores.
    git(join(on.repo, SUB), "config", "filter.shout.clean", "tr a-z A-Z");
    on.put(`${SUB}/filtered.txt`, "changed\n");
    const { reads } = on.daemon();
    const first = await reads.before(on.of, []);
    first?.begins(BUILD);
    on.put(`${SUB}/node_modules/dep/index.js`, "module.exports = true;\n");
    await first?.ends();
    const told = [{ ...changed(`${SUB}/node_modules/dep/index.js`, "changed"), folder: `${SUB}/node_modules/` }];
    expect(await reads.said(on.of, [BUILD])).toMatchObject({ folders: told, unread: [], read: true });
    const second = await reads.before(on.of, [BUILD]);
    second?.begins(FIX);
    on.put(`${SUB}/.git`, "gitdir: /nowhere\n");
    await second?.ends();
    expect(await reads.said(on.of, [BUILD, FIX])).toMatchObject({ folders: told, unread: [FIX], read: true });
    expect(on.logged.mock.calls.flat().join("\n")).toContain(`were not read: Owlery did not look inside ${SUB}: `);
  });

  it("name a stage as not read where the read before it or the one after it fails, say why in the log alone, and go on with the next stage (S30 of #2028)", async () => {
    for (const fails of ["before", "after"] as const) {
      const on = installed();
      const { reads } = on.daemon();
      const breaks = async <T>(when: "before" | "after", act: () => Promise<T>): Promise<T> => {
        if (when !== fails) return act();
        renameSync(join(on.repo, ".git"), join(on.base, "away"));
        const gave = await act();
        renameSync(join(on.base, "away"), join(on.repo, ".git"));
        return gave;
      };
      const first = await breaks("before", () => reads.before(on.of, []));
      first?.begins(BUILD);
      on.put("node_modules/dep/index.js", "module.exports = true;\n");
      await breaks("after", async () => first?.ends());
      expect(await reads.said(on.of, [BUILD]), fails).toMatchObject({ folders: [], unread: [BUILD], read: false });
      expect(on.logged.mock.calls.flat().join("\n"), fails).toContain(`the files git ignores in ${on.repo} were not read: `);
      const second = await reads.before(on.of, [BUILD]);
      second?.begins(FIX);
      on.put("node_modules/new.js", "\n");
      await second?.ends();
      expect(await reads.said(on.of, [BUILD, FIX]), fails).toMatchObject({ folders: [changed("node_modules/new.js", "new")], unread: [BUILD], read: true });
    }
  });

  it("leave the read before a stage standing where the daemon ends during it, and the next daemon compares with it before the next stage or check (S30 of #2028)", async () => {
    for (const next of ["check", "stage"] as const) {
      const on = installed();
      const cut = on.daemon();
      const stage = await cut.reads.before(on.of, []);
      stage?.begins(BUILD);
      on.put("node_modules/dep/index.js", "module.exports = true;\n");
      cut.close();
      await stage?.ends();
      const { reads } = on.daemon();
      if (next === "stage") {
        const again = await reads.before(on.of, [BUILD]);
        again?.begins(FIX);
        await again?.ends();
      }
      expect(await reads.said(on.of, [BUILD]), next).toMatchObject({ folders: [changed("node_modules/dep/index.js", "changed")], unread: [], read: true });
      expect(on.logged, next).not.toHaveBeenCalled();
    }
  });

  it("name the cut stage as not read where its read stands no more, and leave no read of a stage whose session never began (S30 of #2028)", async () => {
    const on = installed();
    const cut = on.daemon();
    (await cut.reads.before(on.of, []))?.begins(BUILD);
    cut.close();
    rmSync(join(on.kept, "before"));
    const { reads } = on.daemon();
    expect(await reads.said(on.of, [BUILD])).toMatchObject({ folders: [], unread: [BUILD], read: false });
    await reads.before(on.of, [BUILD]);
    on.put("node_modules/dep/index.js", "module.exports = true;\n");
    expect(await reads.said(on.of, [BUILD])).toMatchObject({ folders: [], unread: [BUILD], read: false });
  });

  it("name each earlier stage whose session may write where nothing is kept of the work item, as after an older build or for another work item of the id, and nothing where there was none (S31 of #2028)", async () => {
    const stages = (["route", "frame", "build", "build", "round", "fix-pass", "fix-pass", "judgment", "gate"] as const).map((kind, at) => ({ kind, round: kind === "frame" ? 0 : at > 4 ? 1 : 2 }));
    const earlier = writingStages(stages);
    expect(earlier).toEqual(["The frame stage", "The build of phase 2", FIX]);
    const on = installed();
    const { reads } = on.daemon();
    expect(await reads.said(on.of, earlier)).toMatchObject({ folders: [], unread: earlier, read: false });
    expect(await reads.said(on.of, [])).toMatchObject({ folders: [], unread: [], read: false });
    const stage = await reads.before(on.of, []);
    stage?.begins(BUILD);
    await stage?.ends();
    expect(await on.daemon().reads.said({ ...on.of, createdAt: 2 }, [FIX])).toMatchObject({ unread: [FIX], read: false });
    // The work item's own folder goes with it.
    expect(existsSync(on.kept)).toBe(true);
    reads.drop(7);
    expect(existsSync(on.kept)).toBe(false);
    expect(await reads.said(on.of, [FIX])).toMatchObject({ unread: [FIX], read: false });
  });
});

describe("the thread a read runs in", () => {
  it("gives what the read in the daemon's own thread gives, with the build's script", async () => {
    const on = installed({ ignoredFilesScript: script });
    const { reads } = on.daemon();
    const stage = await reads.before(on.of, []);
    stage?.begins(BUILD);
    on.put("node_modules/dep/index.js", "module.exports = true;\n");
    await stage?.ends();
    expect(await reads.said(on.of, [BUILD])).toMatchObject({ folders: [changed("node_modules/dep/index.js", "changed")], unread: [], read: true });
    expect(on.logged).not.toHaveBeenCalled();
  });

  it("ends at its bound while the git that looks for the submodules still runs, and the stage is then not read (#2086)", async () => {
    const on = installed({ ignoredFilesLimitMs: 1000 });
    const { hung } = gitThat(cleanups, on.base, 'case " $* " in *" --stage "*) true ;; *) false ;; esac', "hang");
    const { reads } = on.daemon();
    const stage = await reads.before(on.of, []);
    expect([hung().map(runs), on.logged.mock.calls.length]).toEqual([[true], 1]);
    stage?.begins(BUILD);
    await stage?.ends();
    expect(hung().length).toBe(1);
    expect(await reads.said(on.of, [BUILD])).toMatchObject({ unread: [BUILD], read: false });
  });

  it("ends at its bound and at the daemon's close, also where the thread never rests, and the stage is then not read, with no failure of it (S30 of #2028)", async () => {
    const folder = mkdtempSync(join(tmpdir(), "owlery-ignored-script-"));
    cleanups.push(() => rmSync(folder, { recursive: true, force: true }));
    const hangs = join(folder, "hangs.js");
    writeFileSync(hangs, "for (;;);\n");
    const on = installed({ ignoredFilesScript: hangs, ignoredFilesLimitMs: 300 });
    const { reads } = on.daemon();
    const stage = await reads.before(on.of, []);
    stage?.begins(BUILD);
    await stage?.ends();
    expect(await reads.said(on.of, [BUILD])).toMatchObject({ folders: [], unread: [BUILD], read: false });
    expect(on.logged).toHaveBeenCalledTimes(1);

    const [begun, marks] = [join(folder, "begun"), join(folder, "marks.js")];
    writeFileSync(marks, `require("node:fs").writeFileSync(${JSON.stringify(begun)}, "");\nfor (;;);\n`);
    const closing = installed({ ignoredFilesScript: marks, ignoredFilesLimitMs: 600_000 });
    const daemon = closing.daemon();
    const waits = daemon.reads.before(closing.of, []);
    await until(() => (existsSync(begun) ? true : undefined), "the thread at work");
    daemon.close();
    expect(await waits).toBeNull();
    // The close is no failure of the read, so the log says nothing of it.
    expect(closing.logged.mock.calls.flat().filter((line) => String(line).includes(closing.repo))).toEqual([]);
  });
});
