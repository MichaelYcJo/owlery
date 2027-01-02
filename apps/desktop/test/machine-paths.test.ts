// layer: logic
// The rule by which a record names no folder of the person's machine
// (`src/daemon/machine-paths.ts`, #2163): where the folders stand for a
// checkout and an environment, what stands for each in a text, what only
// begins like one of them, and the lines a commit holds already. The folders
// are made up, and a checkout is the files git lays out, written by the case.
// What a commit does with the rule is `respelled-records.test.ts`'s.
import { mkdirSync, mkdtempSync, realpathSync, symlinkSync, writeFileSync } from "node:fs";
import { homedir, tmpdir, userInfo } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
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
const FOLDERS: MachineFolders = { worktree: `${HOME}/trees/owlery/greet`, main: `${HOME}/code/owlery`, worktrees: "/Volumes/work/trees", run: "/Volumes/work/run", home: HOME, account: "/Users/account" };
const NONE: MachineFolders = { worktree: null, main: null, worktrees: null, run: null, home: null, account: null };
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
    expect(machineFolders(join(worktree, "agentory/threads"), env)).toEqual({ worktree, main, worktrees: "/Volumes/trees", run: "/Volumes/run", home: HOME, account: userInfo().homedir });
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
    ["a home in an address with a host of its own", `file://localhost${HOME}/a and editor://file${HOME}/b`, "file://localhost~/a and editor://file~/b"],
    ["a home after a sign that is no part of a name", `HOME=${HOME} host:${HOME}/x (${HOME})`, "HOME=~ host:~/x (~)"],
    ["a home after an option's letter, a diff's sign and the sign of a file given to a program", `-I${HOME}/a +${HOME}/b\n-${HOME}/c\n++${HOME}/d @${HOME}/e`, "-I~/a +~/b\n-~/c\n++~/d @~/e"],
    ["a home after an escaped sign and a terminal's colour", `"a\\n${HOME}/x" \u001b[31m${HOME}/y`, '"a\\n~/x" \u001b[31m~/y'],
    ["a home after a side's letter in a diff, whose path keeps its `/`", `diff --git a${HOME}/x b${HOME}/y\n--- a${FOLDERS.worktree ?? ""}/src/a.ts\n+++ b${FOLDERS.main ?? ""}`, "diff --git a~/x b~/y\n--- a/src/a.ts\n+++ b/."],
    ["a home in Markdown's emphasis and struck out", `_${HOME}/x_ __${HOME}/y__ ~~${HOME}/z~~`, "_~/x_ __~/y__ ~~~/z~~"],
    ["a folder after a sign a program spells and after a coloured search's", `\\u0027${HOME}/x \\x27${HOME}/y \\012${HOME}/z %20${HOME}/v \u001b[K${HOME}/w \u001b[2K${HOME}/u \u001b[K${FOLDERS.worktree ?? ""}/a.ts \\n${FOLDERS.worktree ?? ""}/b.ts`, "\\u0027~/x \\x27~/y \\012~/z %20~/v \u001b[K~/w \u001b[2K~/u \u001b[Ka.ts \\nb.ts"],
    ["a home in an address of a web development server and of a named machine", `http://localhost:5173/@fs${HOME}/a.ts http://localhost:5173/@fs/${HOME}/d.ts file://Adas-Mac.local${HOME}/b http://localhost:5173/@fs${FOLDERS.worktree ?? ""}/c.ts`, "http://localhost:5173/@fs~/a.ts http://localhost:5173/@fs/~/d.ts file://Adas-Mac.local~/b http://localhost:5173/@fs/c.ts"],
    ["a home, and a file in it, that a word of another script follows with no space", `메모는 ${HOME}에 있다. ${HOME}/notes.md를 본다. ${HOME}의, ${HOME}ㆍ${HOME}へ、${HOME}の中 ${HOME}ディスク ${HOME}目录 ${HOME}_에 ${HOME}.다음`, "메모는 ~에 있다. ~/notes.md를 본다. ~의, ~ㆍ~へ、~の中 ~ディスク ~目录 ~_에 ~.다음"],
    ["a home and a checkout right after a word of another script", `メモは${HOME}/aと${HOME}にある。Mac의${HOME} は${FOLDERS.worktree ?? ""}/a.ts`, "メモは~/aと~にある。Mac의~ はa.ts"],
    ["a home before the signs that close Markdown's emphasis and those of a sentence", `_${HOME}_ __${HOME}__ ~~${HOME}~~ ${HOME}->/tmp ${HOME}-->b ${HOME}~ ${HOME}- ${HOME}+`, "_~_ __~__ ~~~~~ ~->/tmp ~-->b ~~ ~- ~+"],
    ["a home before the closing signs of Korean and Japanese", ["」", "』", "）", "】", "〉", "》", "”", "’", "、", "。", "·", "・", "…", "～", "〜", "→"].map((sign) => `${HOME}${sign}`).join(""), "~」~』~）~】~〉~》~”~’~、~。~·~・~…~～~〜~→"],
    ["Owlery's own two that a word of another script follows", "/Volumes/work/trees에서 /Volumes/work/run의", "$OWLERY_WORKTREES에서 $OWLERY_RUN_DIR의"],
    ["a file of a checkout that a word follows, and a checkout before the closing signs of Korean and Japanese", `${FOLDERS.worktree ?? ""}/a.ts를 「${FOLDERS.worktree ?? ""}」 「${FOLDERS.worktree ?? ""}/」 ${FOLDERS.main ?? ""}/、`, "a.ts를 「.」 「./」 ./、"],
    ["the home alone of a checkout that a word follows, and of a folder beside one", `${FOLDERS.worktree ?? ""}에서 ${FOLDERS.main ?? ""}백업/a.ts ${FOLDERS.main ?? ""}-> ${HOME}한글/a.md`, "~/trees/owlery/greet에서 ~/code/owlery백업/a.ts ~/code/owlery-> ~한글/a.md"],
    ["the home on macOS's disk of the homes", `/System/Volumes/Data${HOME}/x`, "~/x"],
    ["the home the system holds for the account", "/Users/account/x", "~/x"],
  ])("names %s and not whose it is", (_, text, as) => {
    expect(respell(text)).toBe(as);
    expect(respell(as)).toBe(as);
  });

  it.each([
    ["another person's home that begins like this one", `${HOME}c/x, ${HOME}-old/x, ${HOME}_2, ${HOME}.old/x, ${HOME}é/x, ${HOME}e\u0301/x, ${HOME}\u0301/x, ${HOME}--old, ${HOME}_/x and ${HOME}@work`],
    ["a folder that begins like one of Owlery's", "/Volumes/work/trees-2/x and /Volumes/work/running"],
    ["another home's project", "-Users-ada-bc-code, -Users-ada-b9 and old-Users-ada-b-code"],
    ["a folder that holds the home", "/Users/ada and /Users"],
    ["a longer path that holds the home's", `test/fixtures${HOME}/a.ts:3, https://example.com${HOME}/x, /Volumes/Backup${HOME}/x, src/${HOME}/x, a-I${HOME}/x, ./-I${HOME}/x, src/a${HOME}/x, .${HOME}/x, ~${HOME}/x, app${HOME}/x, -isystem${HOME}/x, /Volumes/백업${HOME}/x and src/백업${HOME}/x`],
  ])("keeps %s", (_, text) => {
    expect(respell(text)).toBe(text);
  });

  it("takes the longest folder first, whichever stands in which", () => {
    const nested = respelling({ worktree: "/Users/ada/app/.trees/greet", main: "/Users/ada/app", worktrees: "/Users/ada/app/.trees", run: "/Volumes/run", home: "/Users/ada", account: null });
    expect(nested("/Users/ada/app/.trees/greet/a.ts /Users/ada/app/.trees/other/a.ts /Users/ada/app/a.ts /Users/ada/a.ts")).toBe("a.ts .trees/other/a.ts a.ts ~/a.ts");
    const inside = respelling({ ...FOLDERS, worktrees: "/Volumes/owlery", run: "/Volumes/owlery/run" });
    expect(inside("/Volumes/owlery/run/log /Volumes/owlery/app/greet")).toBe("$OWLERY_RUN_DIR/log $OWLERY_WORKTREES/app/greet");
  });

  it("writes Owlery's own two from the home where they stand in it", () => {
    const own = respelling({ ...FOLDERS, worktrees: `${HOME}/.owlery/trees`, run: `${HOME}/.owlery/run` });
    expect(own(`${HOME}/.owlery/trees/a ${HOME}/.owlery/run/log`)).toBe("~/.owlery/trees/a ~/.owlery/run/log");
    expect(respelling({ ...FOLDERS, run: "/Users/account/run" })("/Users/account/run/log")).toBe("~/run/log");
  });

  it("meets a home at the disk's top, and a program's option like its project's name never", () => {
    const root = respelling({ ...NONE, home: "/root" });
    expect(root("/root/a.ts, src/root/a.ts, a/root/a.ts, 문서/root/a.ts and --root -root +/root \\n/root")).toBe("~/a.ts, src/root/a.ts, a/root/a.ts, 문서/root/a.ts and --root -root +~ \\n~");
  });

  it("meets a home whose own name ends in another script before any letter of such a one, though the name may go on with it", () => {
    const hong = respelling({ ...NONE, home: "/Users/홍길동" });
    expect(hong("/Users/홍길동에 있다. /Users/홍길동/a.md /Users/홍길동2/a.md")).toBe("~에 있다. ~/a.md /Users/홍길동2/a.md");
  });

  it("meets each folder as given and with every link resolved", () => {
    const at = folder();
    mkdirSync(join(at, "disk/ada"), { recursive: true });
    symlinkSync(join(at, "disk"), join(at, "homes"));
    const linked = recordRespelling(at, { HOME: join(at, "homes/ada") });
    expect(linked(`${at}/homes/ada/a.ts ${at}/disk/ada/a.ts`)).toBe("~/a.ts ~/a.ts");
  });

  it("leaves a text it gave as it is, where what is left of a path closes up into another", () => {
    const twice = respelling({ ...NONE, worktree: "/w", home: "/h (x)/b" });
    const as = twice("in /w/a, /h (/w/x)/b/c");
    expect(as).toBe("in ./a, /h (./x)/b/c");
    expect(twice(as)).toBe(as);
    // The path from the top begins with a folder that reads as a side's letter, and one stands after such a letter.
    const sides = respelling({ ...NONE, worktree: "/w/t", home: "/h/b" });
    for (const [text, is] of [["/w/t/a/h/b/c", "./a/h/b/c"], ["a/w/t/h/b/c", "a/./h/b/c"]] as const) expect([sides(text), sides(is)]).toEqual([is, is]);
  });

  it("walks a text the same few times, however many paths of it close up one into the next", () => {
    const worktree = "/w (x)";
    const walked = (deep: number): number => {
      const text = `${"/w (".repeat(deep)}${worktree}${"/x)".repeat(deep)}`;
      const replaces = vi.spyOn(String.prototype, "replace");
      respelling({ ...NONE, worktree })(text);
      const signs = replaces.mock.contexts.reduce((sum: number, each) => sum + String(each).length, 0);
      replaces.mockRestore();
      return signs / text.length;
    };
    expect(walked(10)).toBeGreaterThan(1);
    expect(walked(2000)).toBeLessThan(5);
  });

  it("changes nothing where no folder is known, and the disk's top is none", () => {
    for (const home of [null, "/"]) expect(respelling({ ...NONE, home })("/a/b -a")).toBe("/a/b -a");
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
    expect(searched).toEqual(["/Volumes/work/trees", "/Volumes/work/run", "/Users/account", HOME, "-Users-account", "-Users-ada-b"]);
    expect(searchedFor({ ...NONE, home: "/root" })).toEqual(["/root", "-System-Volumes-Data-root"]);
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
