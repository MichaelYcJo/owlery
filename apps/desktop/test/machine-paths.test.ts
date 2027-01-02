// layer: logic
// The rule by which a record names no folder of the person's machine
// (`src/daemon/machine-paths.ts`, #2163): where the folders stand for a
// checkout and an environment, what stands for each in a text, what only
// begins like one of them, and the lines a commit holds already. The folders
// are made up, and a checkout is the files git lays out, written by the case.
// What a commit does with the rule is `respelled-records.test.ts`'s.
import { mkdirSync, mkdtempSync, realpathSync, symlinkSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { type MachineFolders, machineFolders, recordRespelling, respelledOver, respelling, searchedFor, textOfBytes } from "../src/daemon/machine-paths";
import { removeFolder } from "./remove-folder";

const removes: (() => void)[] = [];
afterEach(() => {
  for (const remove of removes.splice(0).reverse()) remove();
});

/** A temporary folder, its links resolved. */
function folder(): string {
  const made = realpathSync(mkdtempSync(join(tmpdir(), "owlery-machine-")));
  removes.push(() => removeFolder(made));
  return made;
}

const HOME = "/Users/ada.b";
/** The folders of a person who keeps Owlery's own two outside the home. */
const FOLDERS: MachineFolders = { worktree: `${HOME}/trees/owlery/greet`, main: `${HOME}/code/owlery`, worktrees: "/Volumes/work/trees", run: "/Volumes/work/run", home: HOME };
const respell = respelling(FOLDERS);

describe("the folders of a machine", () => {
  it("are the top of the worktree and of its main checkout, wherever in the checkout the folder given stands, and the home and Owlery's two as the environment names them", () => {
    const at = folder();
    const [main, worktree] = [join(at, "code/app"), join(at, "trees/greet")];
    for (const each of [join(main, ".git/worktrees/greet"), join(worktree, "agentory/threads")]) mkdirSync(each, { recursive: true });
    writeFileSync(join(main, ".git/HEAD"), "ref: refs/heads/main\n");
    writeFileSync(join(main, ".git/worktrees/greet/commondir"), "../..\n");
    writeFileSync(join(worktree, ".git"), `gitdir: ${main}/.git/worktrees/greet\n`);
    const env = { HOME, OWLERY_WORKTREES: "/Volumes/trees", OWLERY_RUN_DIR: "/Volumes/run" };
    expect(machineFolders(join(worktree, "agentory/threads"), env)).toEqual({ worktree, main, worktrees: "/Volumes/trees", run: "/Volumes/run", home: HOME });
    expect(machineFolders(join(main, ".git"), env)).toMatchObject({ worktree: main, main });
    // A pane's launcher names the run folder where nothing else does, and a daemon that no variable tells keeps both in the home.
    expect(machineFolders(worktree, { HOME, OWLERY_CHAIN: "/Volumes/run/chain" })).toMatchObject({ worktrees: null, run: "/Volumes/run" });
    expect(machineFolders(worktree, {})).toMatchObject({ worktrees: null, run: null, home: homedir() });
  });

  it("name no main checkout where the shared git directory is no folder's `.git`, and no checkout at all outside one", () => {
    const at = folder();
    const worktree = join(at, "greet");
    for (const each of [join(at, "app.git/worktrees/greet"), worktree]) mkdirSync(each, { recursive: true });
    writeFileSync(join(at, "app.git/worktrees/greet/commondir"), "../..\n");
    writeFileSync(join(worktree, ".git"), `gitdir: ${at}/app.git/worktrees/greet\n`);
    expect(machineFolders(worktree, { HOME })).toMatchObject({ worktree, main: null });
    expect(machineFolders(at, { HOME })).toMatchObject({ worktree: null, main: null });
  });
});

describe("a text by the rule", () => {
  it.each([
    ["a file of the worktree, its line kept", `${FOLDERS.worktree ?? ""}/src/greet.ts:12`, "src/greet.ts:12"],
    ["a file of the main checkout", `see \`${FOLDERS.main ?? ""}/src/greet.ts\`.`, "see `src/greet.ts`."],
    ["the worktree itself", `cd ${FOLDERS.worktree ?? ""} && git status`, "cd . && git status"],
    ["the worktree itself with the slash after it", `in \`${FOLDERS.worktree ?? ""}/\`, and ${FOLDERS.main ?? ""}/, too`, "in `./`, and ./, too"],
    ["a file beside the worktree's", `${FOLDERS.worktree ?? ""}//src/greet.ts`, "src/greet.ts"],
    ["Owlery's folder of worktrees", "/Volumes/work/trees/owlery/other/a.ts", "$OWLERY_WORKTREES/owlery/other/a.ts"],
    ["Owlery's run folder", "the log in /Volumes/work/run.", "the log in $OWLERY_RUN_DIR."],
    ["the home and what stands in it", `${HOME}, ${HOME}/.zshrc and "${HOME}"`, '~, ~/.zshrc and "~"'],
    ["the home where the text ends", HOME, "~"],
    ["the home as Claude Code names a project by it", "~/.claude/projects/-Users-ada-b-code-owlery/x.jsonl", "~/.claude/projects/-home-code-owlery/x.jsonl"],
    ["a home and a home's project in one path", `${HOME}/.claude/projects/-Users-ada-b/x.jsonl`, "~/.claude/projects/-home/x.jsonl"],
    ["a home in an address", `file://${HOME}/notes.md`, "file://~/notes.md"],
  ])("names %s and not whose it is", (_, text, as) => {
    expect(respell(text)).toBe(as);
    expect(respell(as)).toBe(as);
  });

  it.each([
    ["another person's home that begins like this one", `${HOME}c/x, ${HOME}-old/x, ${HOME}_2, ${HOME}.old/x, ${HOME}é/x and ${HOME}@work`],
    ["a folder that begins like one of Owlery's", "/Volumes/work/trees-2/x and /Volumes/work/running"],
    ["another home's project", "-Users-ada-bc-code, -Users-ada-b9 and old-Users-ada-b-code"],
    ["a folder that holds the home", "/Users/ada and /Users"],
  ])("keeps %s", (_, text) => {
    expect(respell(text)).toBe(text);
  });

  it("takes the longest folder first, whichever stands in which", () => {
    const nested = respelling({ worktree: "/Users/ada/app/.trees/greet", main: "/Users/ada/app", worktrees: "/Users/ada/app/.trees", run: "/Volumes/run", home: "/Users/ada" });
    expect(nested("/Users/ada/app/.trees/greet/a.ts /Users/ada/app/.trees/other/a.ts /Users/ada/app/a.ts /Users/ada/a.ts")).toBe("a.ts .trees/other/a.ts a.ts ~/a.ts");
    const inside = respelling({ ...FOLDERS, worktrees: "/Volumes/owlery", run: "/Volumes/owlery/run" });
    expect(inside("/Volumes/owlery/run/log /Volumes/owlery/app/greet")).toBe("$OWLERY_RUN_DIR/log $OWLERY_WORKTREES/app/greet");
  });

  it("writes Owlery's own two from the home where they stand in it", () => {
    const own = respelling({ ...FOLDERS, worktrees: `${HOME}/.owlery/trees`, run: `${HOME}/.owlery/run` });
    expect(own(`${HOME}/.owlery/trees/a ${HOME}/.owlery/run/log`)).toBe("~/.owlery/trees/a ~/.owlery/run/log");
  });

  it("meets a home at the disk's top only where a path opens, and a program's option like its project's name never", () => {
    const root = respelling({ worktree: null, main: null, worktrees: null, run: null, home: "/root" });
    expect(root("/root/a.ts, src/root/a.ts and --root -root")).toBe("~/a.ts, src/root/a.ts and --root -root");
  });

  it("meets each folder as given and with every link resolved", () => {
    const at = folder();
    mkdirSync(join(at, "disk/ada"), { recursive: true });
    symlinkSync(join(at, "disk"), join(at, "homes"));
    const linked = recordRespelling(at, { HOME: join(at, "homes/ada") });
    expect(linked(`${at}/homes/ada/a.ts ${at}/disk/ada/a.ts`)).toBe("~/a.ts ~/a.ts");
  });

  it("leaves a text it gave as it is, where what is left of a path closes up into another", () => {
    const twice = respelling({ worktree: "/w/a", main: null, worktrees: null, run: null, home: "/h/b" });
    expect(twice("/h//w/a/b/c")).toBe("~/c");
  });

  it("changes nothing where no folder is known, and the disk's top is none", () => {
    for (const home of [null, "/"]) expect(respelling({ worktree: null, main: null, worktrees: null, run: null, home })("/a/b -a")).toBe("/a/b -a");
  });
});

describe("the bytes of a file", () => {
  it("are a text where they are UTF-8 with no null byte, a byte order mark kept", () => {
    expect(["\uFEFFé\n", ""].map((text) => textOfBytes(Buffer.from(text)))).toEqual(["\uFEFFé\n", ""]);
    expect([Buffer.from("a\0b"), Buffer.from([0x61, 0xe9])].map(textOfBytes)).toEqual([null, null]);
  });
});

describe("what a search looks for", () => {
  it("is in each text the rule changes", () => {
    const searched = searchedFor(FOLDERS);
    expect(searched).toEqual([FOLDERS.worktree, FOLDERS.main, "/Volumes/work/trees", "/Volumes/work/run", HOME, "-Users-ada-b"]);
    expect(searchedFor({ worktree: null, main: null, worktrees: null, run: null, home: "/root" })).toEqual(["/root"]);
  });
});

describe("a text over the one a commit holds", () => {
  it("keeps each line the commit holds and respells every other, their ends of line as they stood", () => {
    const stood = `# Log\r\nran in ${HOME}/old\r\n`;
    expect(respelledOver(`${stood}ran in ${HOME}/new\r\n`, stood, respell)).toBe(`${stood}ran in ~/new\r\n`);
    expect(respelledOver(`${stood}ran in ${HOME}/new\n`, null, respell)).toBe("# Log\r\nran in ~/old\r\nran in ~/new\n");
    expect(respelledOver("nothing\n", stood, respell)).toBe("nothing\n");
  });
});
