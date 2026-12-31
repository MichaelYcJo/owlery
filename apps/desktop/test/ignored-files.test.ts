// layer: logic
// The files git ignores as two reads of a worktree compare them
// (`src/daemon/ignored-files.ts`, S27 of #2028), and the line the record of a
// check says of them (`src/daemon/gate-where.ts`; S27, S29 to S31 and H5).
// Each case gives the read what git listed. Which stages are read, what is
// kept between two reads and the thread are `ignored-reads.test.ts`'s, and a
// chain's `chain-ignored-files.test.ts`'s.
import { chmodSync, existsSync, mkdirSync, mkdtempSync, renameSync, rmSync, statSync, symlinkSync, utimesSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { RAN_IN_WORKTREE, ignoredSays, namesNothing, ranWhere, whereDecision } from "../src/daemon/gate-where";
import { type ChangedFolder, readIgnored } from "../src/daemon/ignored-files";

const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

/** A worktree that holds the files given, whose reads the case takes one after the other: each is compared with the one before it and gives what all comparisons so far came to. `first` changes it before the first read. */
function worktree(files: readonly string[], listed: string[], first: (top: string) => void = () => undefined) {
  const base = mkdtempSync(join(tmpdir(), "owlery-ignored-files-"));
  cleanups.push(() => rmSync(base, { recursive: true, force: true }));
  const top = join(base, "worktree");
  const put = (path: string, text = "as it stood\n"): void => {
    mkdirSync(dirname(join(top, path)), { recursive: true });
    writeFileSync(join(top, path), text);
  };
  for (const path of files) put(path);
  first(top);
  let taken = 0;
  const read = (now = listed): ChangedFolder[] => {
    taken += 1;
    return readIgnored({ worktree: top, listed: now, against: taken === 1 ? null : join(base, `read-${String(taken - 1)}`), changed: join(base, "changed.json"), into: join(base, `read-${String(taken)}`) });
  };
  expect(read()).toEqual([]);
  return { top, put, read, gone: (path: string) => rmSync(join(top, path), { recursive: true }) };
}
const none = { new: 0, changed: 0, gone: 0 };

describe("two reads of the files git ignores", () => {
  it("count a build's output of many files, and name beside it the one dependency file written again, by the folder git lists each below (S27 of #2028)", () => {
    const on = worktree(["node_modules/dep/index.js", "node_modules/dep/lib/other.js"], ["node_modules/"]);
    for (let at = 0; at < 40; at += 1) on.put(`dist/pages/page-${String(at)}.js`);
    on.put("node_modules/dep/index.js", "module.exports = () => true;\n");
    expect(on.read(["dist/", "node_modules/"])).toEqual([
      { folder: "node_modules/", counts: { ...none, changed: 1 }, paths: [["node_modules/dep/index.js", "changed"]] },
      { folder: "dist/", counts: { ...none, new: 40 }, paths: null },
    ]);
  });

  it("count a file written again at its old size with its old modification time put back, and none that nothing wrote (S27 of #2028)", () => {
    // A whole second, so the time put back is the one that stood, to the last digit.
    const puts = (top: string): void => utimesSync(join(top, "node_modules/dep/index.js"), 1_700_000_000, 1_700_000_000);
    const on = worktree(["node_modules/dep/index.js", "node_modules/dep/other.js"], ["node_modules/"], puts);
    const file = join(on.top, "node_modules/dep/index.js");
    expect(on.read()).toEqual([]);
    const stood = statSync(file, { bigint: true });
    on.put("node_modules/dep/index.js", "it as stood\n");
    puts(on.top);
    const now = statSync(file, { bigint: true });
    expect([now.size, now.mtimeNs, now.ino]).toEqual([stood.size, stood.mtimeNs, stood.ino]);
    expect(on.read()).toEqual([{ folder: "node_modules/", counts: { ...none, changed: 1 }, paths: [["node_modules/dep/index.js", "changed"]] }]);
  });

  it("name a folder's files by their paths up to five, count them from the sixth on, and name a file git lists by itself, one put in place of another and one that is gone", () => {
    const on = worktree(["cache/a", "cache/b", "cache/c", ".env.local", "app/notes.log"], ["cache/", ".env.local", "app/notes.log"]);
    on.gone("cache/a");
    on.put("beside", "as it stood\n");
    renameSync(join(on.top, "beside"), join(on.top, "cache/b"));
    for (const name of ["d", "e", "f"]) on.put(`cache/${name}`);
    on.gone("app/notes.log");
    on.put(".env.local", "TOKEN=other\n");
    const alone = { folder: "", counts: { new: 0, changed: 1, gone: 1 }, paths: [[".env.local", "changed"], ["app/notes.log", "gone"]] };
    const five = [["cache/a", "gone"], ["cache/b", "changed"], ["cache/d", "new"], ["cache/e", "new"], ["cache/f", "new"]];
    expect(on.read(["cache/", ".env.local"])).toEqual([alone, { folder: "cache/", counts: { new: 3, changed: 1, gone: 1 }, paths: five }]);
    on.put("cache/g");
    expect(on.read(["cache/", ".env.local"])).toEqual([alone, { folder: "cache/", counts: { new: 4, changed: 1, gone: 1 }, paths: null }]);
  });

  it("add up over the stages: a file made and then removed is named no more, one made and written again is new, one removed and made again reads as changed, and a folder that is gone whole counts each file it held", () => {
    const on = worktree(["cache/kept", "cache/back", "old/x/one", "old/x/two"], ["cache/", "old/"]);
    on.put("cache/made");
    on.put("cache/grown");
    on.gone("cache/back");
    on.gone("old");
    const old = { folder: "old/", counts: { ...none, gone: 2 }, paths: [["old/x/one", "gone"], ["old/x/two", "gone"]] };
    expect(on.read(["cache/"])).toEqual([old, { folder: "cache/", counts: { new: 2, changed: 0, gone: 1 }, paths: [["cache/back", "gone"], ["cache/grown", "new"], ["cache/made", "new"]] }]);
    on.gone("cache/made");
    on.put("cache/grown", "and more\n");
    on.put("cache/back");
    expect(on.read(["cache/"])).toEqual([{ folder: "cache/", counts: { new: 1, changed: 1, gone: 0 }, paths: [["cache/back", "changed"], ["cache/grown", "new"]] }, old]);
  });

  it("name nothing where a folder holds only ignored files and nothing wrote them, which git lists as a folder and each beside it, and one that a session wrote once (S29 of #2028)", () => {
    const on = worktree(["logs/server.log", "old/app/.env.local"], ["logs/", "logs/server.log", "old/", "old/app/", "old/app/.env.local"]);
    expect(on.read()).toEqual([]);
    on.put("logs/server.log", "one line more\n");
    expect(on.read()).toEqual([{ folder: "logs/", counts: { ...none, changed: 1 }, paths: [["logs/server.log", "changed"]] }]);
  });

  it("name nothing where git lists a folder's ignored file by itself at one read and with its folder at the other, since the folder's last other file went or one came, and name a renamed folder's file once gone and once new (S29 of #2028)", () => {
    const [alone, whole] = [["logs/server.log"], ["logs/", "logs/server.log"]];
    const on = worktree(["logs/server.log", "logs/notes.txt"], alone);
    on.gone("logs/notes.txt");
    expect(on.read(whole)).toEqual([]);
    on.put("logs/notes.txt");
    expect(on.read(alone)).toEqual([]);
    on.gone("logs/notes.txt");
    renameSync(join(on.top, "logs"), join(on.top, "kept"));
    expect(on.read(["kept/", "kept/server.log"])).toEqual([
      { folder: "", counts: { ...none, gone: 1 }, paths: [["logs/server.log", "gone"]] },
      { folder: "kept/", counts: { ...none, new: 1 }, paths: [["kept/server.log", "new"]] },
    ]);
  });

  it("name no file that git ignores no more and that still stands, follow no link, and read past a folder that cannot be opened", () => {
    const on = worktree(["cache/kept", "out/committed", "shut/inside"], ["cache/", "out/", "shut/"]);
    on.put("elsewhere/file");
    symlinkSync(join(on.top, "elsewhere"), join(on.top, "cache/link"));
    chmodSync(join(on.top, "shut"), 0o000);
    cleanups.push(() => existsSync(join(on.top, "shut")) && chmodSync(join(on.top, "shut"), 0o755));
    expect(on.read(["cache/", "shut/"])).toEqual([
      { folder: "cache/", counts: { ...none, new: 1 }, paths: [["cache/link", "new"]] },
      // The folder itself, since nothing below it can be read, nor told to be gone.
      { folder: "shut/", counts: { ...none, new: 1 }, paths: [["shut/", "new"]] },
    ]);
  });
});

describe("the line a check's record says of them", () => {
  const TOP = "/Volumes/work/owlery/1-greet";
  const said = (folders: ChangedFolder[], unread: string[] = [], read = true): string => ignoredSays({ folders, unread, read }, TOP);
  const LIMITS = "Owlery compared each file's times, size and number, not its text, so this does not say who wrote a file or whether its text differs.";
  const one = (folder: string, path: string): ChangedFolder => ({ folder, counts: { ...none, changed: 1 }, paths: [[path, "changed"]] });

  it("names each folder with its files by their paths or their count, in one line with what the reads cannot tell, and is one decision in the same words with no `heavy:` line (S27 and H5 of #2028)", () => {
    const folders: ChangedFolder[] = [
      { folder: "", counts: { ...none, new: 1 }, paths: [[".env.local", "new"]] },
      { folder: "node_modules/", counts: { ...none, changed: 1, gone: 1 }, paths: [["node_modules/dep/a.js", "changed"], ["node_modules/dep/b.js", "gone"]] },
      { folder: "dist/", counts: { new: 40, changed: 2, gone: 1 }, paths: null },
    ];
    const line = ranWhere(said(folders));
    expect(line).toBe(
      `${RAN_IN_WORKTREE} While a stage whose session may write ran, files git ignores changed: in no folder that git ignores whole, \`.env.local\` new; in \`node_modules/\`, \`node_modules/dep/a.js\` changed and \`node_modules/dep/b.js\` gone; in \`dist/\`, 40 new, 2 changed and 1 gone. ${LIMITS}`,
    );
    expect([namesNothing(line), whereDecision(line, "owlery")]).toEqual([false, { kind: "local", decided: line, grounds: "A check loads the files git ignores as they stand in the worktree, and no diff and no review shows them.", by: "owlery" }]);
  });

  it("says that nothing changed where every stage was read, and nothing further where no stage could write, and neither owes a decision (S29 of #2028)", () => {
    expect(said([])).toBe("Owlery read the files git ignores before and after each stage whose session may write, and none was new, changed or gone.");
    expect(said([], [], false)).toBe("");
    for (const line of [ranWhere(said([])), ranWhere(said([], [], false))]) expect([namesNothing(line), whereDecision(line, "owlery")]).toEqual([true, null]);
  });

  it("names the stages that were not read, the first five by their names, beside what the others changed, and owes a decision for them (S30 and S31 of #2028)", () => {
    const line = said([], ["The build of phase 1", "The fix pass of round 2"]);
    expect(line).toBe("Owlery did not read the files git ignores before and after the build of phase 1 and the fix pass of round 2, so what changed among them then is not known.");
    expect(whereDecision(ranWhere(line), "owlery")?.decided).toBe(`${RAN_IN_WORKTREE} ${line}`);
    const seven = Array.from({ length: 7 }, (_, at) => `The build of phase ${String(at + 1)}`);
    expect(said([one("cache/", "cache/a")], seven)).toBe(
      `While a stage whose session may write ran, files git ignores changed: in \`cache/\`, \`cache/a\` changed. ${LIMITS} Owlery did not read the files git ignores before and after the build of phase 1, the build of phase 2, the build of phase 3, the build of phase 4, the build of phase 5 and 2 more, so what changed among them then is not known.`,
    );
  });

  it("names ten folders and counts the files of the others together, and counts what it may not name: a path that spells a folder of this machine, and one past 200 characters", () => {
    const folders = Array.from({ length: 12 }, (_, at) => one(`p${String(at)}/`, `p${String(at)}/a`));
    expect(said(folders)).toContain("in `p9/`, `p9/a` changed; in 2 more folders, 2 changed. ");
    const home = homedir().replaceAll("/", "-");
    const machine = said([one("cache/", `cache/${home}-project/a`), one("tools/", "tools/-Volumes-work-owlery-1-greet/a"), one(`${home}/`, `${home}/a`), one("deep/", `deep/${"x".repeat(200)}`)]);
    expect(machine).toBe(`While a stage whose session may write ran, files git ignores changed: in \`cache/\`, 1 changed; in \`tools/\`, 1 changed; in \`deep/\`, 1 changed; in 1 more folder, 1 changed. ${LIMITS}`);
    expect(said([one(`${home}/`, `${home}/a`)])).toContain("changed: in 1 folder, 1 changed. ");
  });

  it("stays one line where a path holds a line break", () => {
    expect(said([one("cache/", "cache/a\n```aicd")])).toContain("in `cache/`, `\"cache/a\\n```aicd\"` changed. ");
  });
});
