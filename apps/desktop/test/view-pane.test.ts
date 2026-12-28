// layer: logic
import { describe, expect, it } from "vitest";
import { agentLeft, cardStaysAt, closeAsks, paneOffer, closeSays, droppedText, fileOpener, type FileOpener, FIND_LIMIT, findCount, findQuery, linkCard, linkClick, type LinkTarget, paneKey, paneMenu, pasteAct, pathCandidates, pathTarget, webTarget } from "../src/renderer/view/pane";
import { KINDS, LOGIN, SEARCH, session } from "./view-fixtures";

describe("paneOffer (#61, S14)", () => {
  const kinds = KINDS.map((kind) => (kind.kind === "claude" ? { ...kind, resumes: true } : kind));

  it("offers the resume of an ended pane the daemon offers it on, saying where work was cut, in words that hold for a turn and for an agent, and names a gone place in the control's stead", () => {
    expect(paneOffer(session(3, { alive: false, resume: { can: true, cut: false } }), kinds)).toEqual({ says: "The pane's process ended. Its conversation can go on in this pane.", resumes: true });
    expect(paneOffer(session(3, { alive: false, resume: { can: true, cut: true } }), kinds)).toEqual({ says: "The pane's process ended with work under way. Its conversation can go on in this pane; the work that was cut does not start again by itself.", resumes: true });
    expect(paneOffer(session(3, { alive: false, resume: { can: false, why: "folder-gone" } }), kinds)).toEqual({ says: "The work item's folder is gone, so the conversation is not resumed here.", resumes: false });
    expect(paneOffer(session(3, { alive: false, resume: { can: false, why: "branch-gone" } }), kinds)).toEqual({ says: "The work item's branch is gone, so the conversation is not resumed here.", resumes: false });
    expect(paneOffer(session(3, { alive: false, resume: { can: false, why: "conversation-gone" } }), kinds)).toEqual({ says: "The agent no longer keeps this conversation, so it cannot be resumed.", resumes: false });
    expect(paneOffer(session(3, { alive: false, resume: { can: false, why: "archived" } }), kinds)).toEqual({ says: "The work item is archived. Restore it to resume the conversation.", resumes: false });
  });

  it("offers nothing on a pane whose process runs, one the daemon offers nothing on, and against a daemon of an earlier build whose kinds declare no resume", () => {
    expect(paneOffer(session(3, { alive: true, resume: { can: true, cut: false } }), kinds)).toBeNull();
    expect(paneOffer(session(3, { alive: false }), kinds)).toBeNull();
    expect(paneOffer(session(3, { alive: false, resume: null }), kinds)).toBeNull();
    expect(paneOffer(session(3, { alive: false, resume: { can: true, cut: false } }), KINDS)).toBeNull();
    expect(paneOffer(session(3, { kind: "shell", alive: false, resume: { can: true, cut: false } }), kinds)).toBeNull();
  });
});

describe("closeAsks", () => {
  it("asks before a pane whose session runs and is working closes", () => {
    expect(closeAsks(session(1, { state: "working" }))).toBe(true);
  });

  it("asks before a pane beside an agent its session started closes, whatever the session's own state, and says that the agent works and not the session, but where the session's own turn runs (S9 of #2076)", () => {
    const beside = (["finished", "waiting", null, "working"] as const).map((state) => session(1, { state, agentWorks: true }));
    expect(beside.map(closeAsks)).toEqual([true, true, true, true]);
    expect(beside.map(agentLeft)).toEqual([true, true, true, false]);
    expect([session(1, { state: "finished" }), session(1, { state: "working" }), session(1, { state: "finished", agentWorks: true, alive: false })].map(agentLeft)).toEqual([false, false, false]);
  });

  it.each([
    ["is waiting", session(1, { state: "waiting" })],
    ["has finished its turn", session(1, { state: "finished" })],
    ["has no state yet", session(1)],
    ["is of a kind that reports no state", session(1, { kind: "shell" })],
    ["was working when its process ended", session(1, { state: "working", alive: false })],
    ["ended beside an agent it started", session(1, { state: "finished", alive: false, agentWorks: true })],
  ])("asks nothing where the session %s", (_name, closing) => {
    expect(closeAsks(closing)).toBe(false);
  });
});

describe("closeSays", () => {
  const working = (...labels: string[]) => labels.map((label) => ({ label, agent: false }));
  const beside = (...labels: string[]) => labels.map((label) => ({ label, agent: true }));

  it('says of one working pane what the dialog said before a close took several panes, with "Close pane"', () => {
    expect(closeSays(working("Claude Code"), 1)).toEqual({ says: "Claude Code is working. Closing the pane ends its session.", confirm: "Close pane" });
  });

  it("names the one working pane among idle ones, and counts every pane the close ends", () => {
    expect(closeSays(working("Claude Code"), 3)).toEqual({ says: "Claude Code is working. Closing 3 panes ends its session.", confirm: "Close 3 panes" });
  });

  it("names each working pane in the order given, and says that their sessions end", () => {
    expect(closeSays(working("Claude Code 1", "Claude Code 2"), 2)).toEqual({ says: "Claude Code 1 and Claude Code 2 are working. Closing 2 panes ends their sessions.", confirm: "Close 2 panes" });
    expect(closeSays(working("Claude Code 1", "Claude Code 2", "Claude Code 3"), 4)).toEqual({ says: "Claude Code 1, Claude Code 2 and Claude Code 3 are working. Closing 4 panes ends their sessions.", confirm: "Close 4 panes" });
  });

  it("says of a pane whose session's turn ended that an agent the session started still works and that the close ends it, alone and beside panes whose sessions work (S9 of #2076)", () => {
    expect(closeSays(beside("Claude Code"), 1)).toEqual({ says: "An agent that Claude Code started is still working. Closing the pane ends that agent.", confirm: "Close pane" });
    expect(closeSays(beside("Claude Code 1", "Claude Code 2"), 3)).toEqual({ says: "Agents that Claude Code 1 and Claude Code 2 started are still working. Closing 3 panes ends those agents.", confirm: "Close 3 panes" });
    expect(closeSays([...beside("Claude Code 1"), ...working("Claude Code 2")], 2)).toEqual({ says: "Claude Code 2 is working. An agent that Claude Code 1 started is still working. Closing 2 panes ends their sessions and that agent.", confirm: "Close 2 panes" });
  });

  it("says that nothing of the close is at work any more, where the work ended while the dialog was open", () => {
    expect(closeSays([], 1)).toEqual({ says: "The pane is no longer at work. Closing it ends its session.", confirm: "Close pane" });
    expect(closeSays([], 2)).toEqual({ says: "None of the 2 panes is at work any more. Closing them ends their sessions.", confirm: "Close 2 panes" });
  });
});

describe("droppedText", () => {
  it("types a path of safe characters alone as it is, with one space after it", () => {
    expect(droppedText(["/Users/x/Shots_2026-11-20/a+b=c:d,e@f%g.PNG"])).toBe("/Users/x/Shots_2026-11-20/a+b=c:d,e@f%g.PNG ");
  });

  it.each([..." '\"\\()[]{}<>&;|$`!*?~#^"])("writes a backslash before %j", (character) => {
    expect(droppedText([`/t/a${character}b.png`])).toBe(`/t/a\\${character}b.png `);
  });

  it("writes a character outside ASCII as it is, a Korean syllable among them", () => {
    expect(droppedText(["/t/스크린샷 한 it's.png"])).toBe("/t/스크린샷\\ 한\\ it\\'s.png ");
    expect(droppedText(["/t/café—é.png"])).toBe("/t/café—é.png ");
  });

  it("joins two paths by one space, in the order given, with one space after the last", () => {
    expect(droppedText(["/t/a b.png", "/t/c.png"])).toBe("/t/a\\ b.png /t/c.png ");
  });

  it.each([
    ["a line feed", "/t/a\nb.png"],
    ["a carriage return", "/t/a\rb.png"],
    ["an escape", "/t/a\u001bb.png"],
    ["a tab", "/t/a\tb.png"],
    ["a null", "/t/a\u0000b.png"],
    ["a delete", "/t/a\u007fb.png"],
  ])("leaves out a path that holds %s", (_name, path) => {
    expect(droppedText([path, "/t/c.png"])).toBe("/t/c.png ");
    expect(droppedText([path])).toBe("");
  });

  it("leaves out a file that has no path, and types nothing where no path is left", () => {
    expect(droppedText(["", "/t/c.png", ""])).toBe("/t/c.png ");
    expect(droppedText([""])).toBe("");
    expect(droppedText([])).toBe("");
  });
});

describe("pasteAct", () => {
  it("hands the pane the paths of files that are on a disk, written as dropped files' paths are, before any text or image beside them (scenario D2)", () => {
    expect(pasteAct({ paths: ["/t/a b.png", "/t/c.txt"], text: true, image: true })).toEqual({ kind: "paths", text: "/t/a\\ b.png /t/c.txt " });
    expect(pasteAct({ paths: ["", "/t/c.txt"], text: false, image: false })).toEqual({ kind: "paths", text: "/t/c.txt " });
  });

  it("leaves a paste that holds text to the terminal, though an image stands beside it (scenario D2)", () => {
    expect(pasteAct({ paths: [], text: true, image: true })).toEqual({ kind: "text" });
    // A file with no path, as an image copied from a page arrives, is no path to hand on.
    expect(pasteAct({ paths: [""], text: true, image: true })).toEqual({ kind: "text" });
  });

  it("hands the pane the path of the image the main process writes, where the paste holds an image and no text (scenario D1)", () => {
    expect(pasteAct({ paths: [""], text: false, image: true })).toEqual({ kind: "image" });
    expect(pasteAct({ paths: [], text: false, image: true })).toEqual({ kind: "image" });
    // A path the pane could not take is no path either.
    expect(pasteAct({ paths: ["/t/a\tb.png"], text: false, image: true })).toEqual({ kind: "image" });
  });

  it("hands the pane nothing where the paste holds no path, no text and no image", () => {
    expect(pasteAct({ paths: [], text: false, image: false })).toBeNull();
    expect(pasteAct({ paths: ["", "/t/a\u001bb.png"], text: false, image: false })).toBeNull();
  });
});

describe("paneKey", () => {
  const enter = { key: "Enter", shift: false, ctrl: false, alt: false, meta: false, isComposing: false, keyCode: 13 };
  /** The three editing keys, each pressed with the Command key and no other modifier, and what each does. */
  const EDITING = [
    ["ArrowLeft", 37, "lineStart"],
    ["ArrowRight", 39, "lineEnd"],
    ["Backspace", 8, "deleteToLineStart"],
  ] as const;
  const command = (key: string, keyCode: number) => ({ ...enter, key, keyCode, meta: true });

  it("reads Enter with the Shift key as the key that sends a line feed, on a Mac keyboard and on another", () => {
    expect(paneKey({ ...enter, shift: true }, true)).toBe("lineFeed");
    expect(paneKey({ ...enter, shift: true }, false)).toBe("lineFeed");
  });

  it("leaves Shift+Enter to the terminal during a composition, told by the event and told by the key code of a key the input source took", () => {
    expect(paneKey({ ...enter, shift: true, isComposing: true }, true)).toBeNull();
    expect(paneKey({ ...enter, shift: true, keyCode: 229 }, true)).toBeNull();
  });

  it.each(["ctrl", "alt", "meta"] as const)("leaves Shift+Enter to the terminal where the %s key is held as well", (modifier) => {
    expect(paneKey({ ...enter, shift: true, [modifier]: true }, true)).toBeNull();
  });

  it("leaves Enter without the Shift key to the terminal, and every other key with it", () => {
    expect(paneKey(enter, true)).toBeNull();
    expect(paneKey({ ...enter, alt: true }, true)).toBeNull();
    expect(paneKey({ ...enter, key: "Tab", keyCode: 9, shift: true }, true)).toBeNull();
    expect(paneKey({ ...enter, key: "J", keyCode: 74, shift: true }, true)).toBeNull();
  });

  it.each(EDITING)("reads %s with the Command key on a Mac keyboard as an editing key of macOS", (key, keyCode, does) => {
    expect(paneKey(command(key, keyCode), true)).toBe(does);
  });

  it.each(EDITING)("leaves %s with the Command key to the terminal during a composition", (key, keyCode) => {
    expect(paneKey({ ...command(key, keyCode), isComposing: true }, true)).toBeNull();
    expect(paneKey({ ...command(key, 229) }, true)).toBeNull();
  });

  it.each(EDITING)("leaves %s to the terminal without the Command key, and with another modifier held as well", (key, keyCode) => {
    expect(paneKey({ ...command(key, keyCode), meta: false }, true)).toBeNull();
    for (const modifier of ["shift", "ctrl", "alt"] as const) expect(paneKey({ ...command(key, keyCode), [modifier]: true }, true)).toBeNull();
  });

  it.each(EDITING)("leaves %s to the terminal on a keyboard without the Command key, with the Control key and with a key the event names as the Command key", (key, keyCode) => {
    expect(paneKey(command(key, keyCode), false)).toBeNull();
    expect(paneKey({ ...command(key, keyCode), meta: false, ctrl: true }, false)).toBeNull();
  });

  it("leaves every other key with the Command key to the terminal", () => {
    for (const [key, keyCode] of [["ArrowUp", 38], ["ArrowDown", 40], ["Delete", 46], ["Enter", 13], ["a", 65]] as const) expect(paneKey(command(key, keyCode), true)).toBeNull();
  });
});

describe("paneMenu", () => {
  const texts = (mac: boolean, selection: boolean) => paneMenu(mac, selection).map((item) => (item === null ? "-" : item.text));

  it("holds the seven items in their order, \"Find\u2026\" after \"Select All\", with a rule before the two that clear and before the one that closes", () => {
    expect(texts(true, false)).toEqual(["Copy", "Paste", "Select All", "Find\u2026", "-", "Clear Screen", "Reset Terminal", "-", "Close Pane"]);
    expect(texts(false, true)).toEqual(texts(true, false));
  });

  it("names each item's act", () => {
    expect(paneMenu(true, true).flatMap((item) => (item === null ? [] : [item.act]))).toEqual(["copy", "paste", "selectAll", "find", "clear", "reset", "close"]);
  });

  it("shows the keys of Copy, Paste, Find\u2026 and Close Pane on a Mac keyboard, and no key on any other item", () => {
    expect(paneMenu(true, true).flatMap((item) => (item === null ? [] : [[item.text, item.keys]]))).toEqual([
      ["Copy", "\u2318C"],
      ["Paste", "\u2318V"],
      ["Select All", ""],
      ["Find\u2026", "\u2318F"],
      ["Clear Screen", ""],
      ["Reset Terminal", ""],
      ["Close Pane", "\u2318W"],
    ]);
  });

  it("shows no key on a keyboard without the Command key", () => {
    expect(paneMenu(false, true).flatMap((item) => (item === null ? [] : [item.keys]))).toEqual(["", "", "", "", "", "", ""]);
  });

  it("disables Copy where the terminal holds no selection, and no other item", () => {
    const disabled = (selection: boolean) => paneMenu(true, selection).flatMap((item) => (item !== null && !item.enabled ? [item.text] : []));
    expect(disabled(false)).toEqual(["Copy"]);
    expect(disabled(true)).toEqual([]);
  });
});

describe("findQuery and findCount (scenario A3)", () => {
  const bar = { text: "Error", matchCase: false, regex: false };

  it("searches what the field holds, with the case only where \"Match case\" is on, and as a regular expression only where \"Regular expression\" is on", () => {
    expect(findQuery(bar)).toEqual({ term: "Error", caseSensitive: false, regex: false });
    expect(findQuery({ ...bar, matchCase: true })).toEqual({ term: "Error", caseSensitive: true, regex: false });
    expect(findQuery({ ...bar, text: "err(or" })).toEqual({ term: "err(or", caseSensitive: false, regex: false });
    expect(findQuery({ ...bar, text: "err(or)?", regex: true, matchCase: true })).toEqual({ term: "err(or)?", caseSensitive: true, regex: true });
  });

  it("searches nothing where the field is empty", () => {
    expect(findQuery({ ...bar, text: "" })).toBeNull();
    expect(findQuery({ ...bar, text: "", regex: true })).toBeNull();
  });

  it("refuses a pattern that is no regular expression with a sentence, where \"Regular expression\" is on, and searches nothing", () => {
    expect(findQuery({ ...bar, text: "err(or", regex: true })).toEqual({ refusal: "Not a regular expression" });
    expect(findQuery({ ...bar, text: "[a-", regex: true, matchCase: true })).toEqual({ refusal: "Not a regular expression" });
    expect(findQuery({ ...bar, text: "a{2,1}", regex: true })).toEqual({ refusal: "Not a regular expression" });
  });

  it("counts from the newest match, which the add-on gives as the last of its results", () => {
    expect(findCount({ resultIndex: 16, resultCount: 17 })).toBe("1 of 17");
    expect(findCount({ resultIndex: 14, resultCount: 17 })).toBe("3 of 17");
    expect(findCount({ resultIndex: 0, resultCount: 17 })).toBe("17 of 17");
    expect(findCount({ resultIndex: 0, resultCount: FIND_LIMIT })).toBe("1,000 of 1,000");
  });

  it("says that nothing matched, and that it stopped counting past the limit, where the add-on counts one past it or names no match in front", () => {
    expect(findCount({ resultIndex: -1, resultCount: 0 })).toBe("No match");
    expect(findCount({ resultIndex: 3, resultCount: FIND_LIMIT + 1 })).toBe("More than 1,000 matches");
    expect(findCount({ resultIndex: -1, resultCount: FIND_LIMIT + 1 })).toBe("More than 1,000 matches");
    expect(findCount({ resultIndex: -1, resultCount: 12 })).toBe("More than 1,000 matches");
  });
});

describe("pathCandidates", () => {
  const texts = (line: string): string[] => pathCandidates(line).map(({ text }) => text);

  it.each([
    ["a path from the root", "/etc/hosts"],
    ["a path from the home folder", "~/notes/a.txt"],
    ["a path from the folder itself", "./a.ts"],
    ["a path from the folder above", "../b/a.ts"],
    ["a path with no mark before it", "src/a.ts"],
    ["a folder's path that ends in a slash", "src/main/"],
    ["a path that ends in the folder above", "src/main/.."],
    ["a path in Korean", "문서/메모.txt"],
  ])("takes %s as a candidate, whole", (_name, path) => {
    expect(pathCandidates(path)).toEqual([{ text: path, start: 0, end: path.length }]);
  });

  it("takes each run between spaces that holds a slash, with where it stands in the line's text", () => {
    expect(pathCandidates("edit src/a.ts  and /tmp/b now")).toEqual([
      { text: "src/a.ts", start: 5, end: 13 },
      { text: "/tmp/b", start: 19, end: 25 },
    ]);
    // A place is counted in the text's characters, whatever width a terminal draws each in.
    expect(pathCandidates("한글 src/a.ts")).toEqual([{ text: "src/a.ts", start: 3, end: 11 }]);
  });

  it("takes no run without a slash, and none that holds the mark of an address", () => {
    expect(texts("README.md docs test ~ .. 12:5")).toEqual([]);
    expect(texts("https://example.com/a/b file:///etc/hosts")).toEqual([]);
    expect(texts("")).toEqual([]);
  });

  it("takes no run of slashes, dots and tildes alone, such as the mark that opens a comment", () => {
    expect(texts("// a comment")).toEqual([]);
    expect(texts("a / b ./ ../ ~/ ../.. /.")).toEqual([]);
  });

  it("cuts the quotes, the brackets and the punctuation that stand around a path in a sentence", () => {
    expect(pathCandidates("see `src/a.ts`, 'src/b.ts' and (\"/tmp/c\").")).toEqual([
      { text: "src/a.ts", start: 5, end: 13 },
      { text: "src/b.ts", start: 17, end: 25 },
      { text: "/tmp/c", start: 33, end: 39 },
    ]);
    expect(texts("[src/a.ts] {src/b.ts} <src/c.ts> src/d.ts; src/e.ts! src/f.ts? src/g.ts: src/h.ts.")).toEqual(["src/a.ts", "src/b.ts", "src/c.ts", "src/d.ts", "src/e.ts", "src/f.ts", "src/g.ts", "src/h.ts"]);
  });

  it("keeps a line number, and a column after it, apart from the path at its end, and leaves them out of the link's range", () => {
    expect(pathCandidates("at src/a.ts:12 and src/b.ts:12:5")).toEqual([
      { text: "src/a.ts", start: 3, end: 11, line: 12 },
      { text: "src/b.ts", start: 19, end: 27, line: 12, column: 5 },
    ]);
    // As a search prints a match, and as a sentence closes on one.
    expect(pathCandidates("src/a.ts:12: const a = 1")).toEqual([{ text: "src/a.ts", start: 0, end: 8, line: 12 }]);
    expect(pathCandidates("(src/a.ts:12:5).")).toEqual([{ text: "src/a.ts", start: 1, end: 9, line: 12, column: 5 }]);
    // A path with no number has neither.
    expect(Object.keys(pathCandidates("src/a.ts")[0] ?? {})).toEqual(["text", "start", "end"]);
    // A number that is part of the name stays.
    expect(texts("logs/2026-11-20 v1/a:b")).toEqual(["logs/2026-11-20", "v1/a:b"]);
    expect(pathCandidates("v1/a:b")[0]?.line).toBeUndefined();
  });
});

describe("webTarget and pathTarget", () => {
  it("reads an http or https address as a web address, as the URL's parser writes it", () => {
    expect(webTarget("https://example.com/a")).toEqual({ kind: "web", address: "https://example.com/a" });
    expect(webTarget("HTTP://Example.com/a b")).toEqual({ kind: "web", address: "http://example.com/a%20b" });
  });

  it.each(["file:///etc/hosts", "javascript:alert(1)", "vscode://file/etc/hosts", "example.com/a", ""])("gives %j no target", (address) => {
    expect(webTarget(address)).toBeNull();
  });

  it("reads the worktree of another work item the window lists as that work item's", () => {
    expect(pathTarget(SEARCH.worktree, [LOGIN, SEARCH], LOGIN.id)).toEqual({ kind: "workItem", path: SEARCH.worktree, workItemId: SEARCH.id });
    expect(pathTarget(SEARCH.worktree, [LOGIN, SEARCH], undefined)).toEqual({ kind: "workItem", path: SEARCH.worktree, workItemId: SEARCH.id });
  });

  it("reads the worktree of the view on screen, a folder inside a worktree and any other folder as another path", () => {
    expect(pathTarget(LOGIN.worktree, [LOGIN, SEARCH], LOGIN.id)).toEqual({ kind: "path", path: LOGIN.worktree });
    expect(pathTarget(`${SEARCH.worktree}/src`, [LOGIN, SEARCH], LOGIN.id)).toEqual({ kind: "path", path: `${SEARCH.worktree}/src` });
    expect(pathTarget("/etc", [LOGIN, SEARCH], LOGIN.id)).toEqual({ kind: "path", path: "/etc" });
    expect(pathTarget(SEARCH.worktree, [LOGIN], LOGIN.id)).toEqual({ kind: "path", path: SEARCH.worktree });
  });

  it("reads a path a file stands at as a file, with the line and the column the pane printed after it", () => {
    expect(pathTarget("/w/project/fix login/src/a.ts", [LOGIN, SEARCH], LOGIN.id, { line: 12, column: 5 })).toEqual({ kind: "file", path: "/w/project/fix login/src/a.ts", line: 12, column: 5 });
    expect(pathTarget("/etc/hosts", [LOGIN, SEARCH], LOGIN.id, { line: 3 })).toEqual({ kind: "file", path: "/etc/hosts", line: 3 });
    expect(pathTarget("/etc/hosts", [LOGIN, SEARCH], LOGIN.id, {})).toEqual({ kind: "file", path: "/etc/hosts" });
  });
});

describe("fileOpener", () => {
  it("opens a file in the editor the person chose, where the Mac still holds it", () => {
    expect(fileOpener({ chosen: "Zed", installed: ["Visual Studio Code", "Zed"] })).toEqual({ editor: "Zed" });
  });

  it("shows a file in Finder where the person chose Finder, where the chosen editor is gone, and where no choice was made and the Mac holds no editor of the list (scenario C5)", () => {
    expect(fileOpener({ chosen: "finder", installed: ["Visual Studio Code"] })).toBe("finder");
    expect(fileOpener({ chosen: "Zed", installed: ["Visual Studio Code"] })).toBe("finder");
    expect(fileOpener({ chosen: null, installed: [] })).toBe("finder");
  });

  it("asks where no choice was made and the Mac holds an editor of the list (scenario C3)", () => {
    expect(fileOpener({ chosen: null, installed: ["Xcode"] })).toBe("ask");
  });
});

describe("linkClick and linkCard", () => {
  const WEB: LinkTarget = { kind: "web", address: "https://example.com/a" };
  const WORK_ITEM: LinkTarget = { kind: "workItem", path: SEARCH.worktree, workItemId: SEARCH.id };
  const PATH: LinkTarget = { kind: "path", path: "/etc/hosts" };
  const none = { meta: false, ctrl: false, shift: false };

  it.each([
    ["a Mac keyboard", true, { ...none, meta: true }, { ...none, ctrl: true }],
    ["a keyboard without the Command key", false, { ...none, ctrl: true }, { ...none, meta: true }],
  ])("answers a click on %s from the link's target and the keys held", (_name, mac, key, other) => {
    expect(linkClick("web", key, mac)).toBe("browser");
    expect(linkClick("web", { ...key, shift: true }, mac)).toBe("browser");
    expect(linkClick("workItem", key, mac)).toBe("workItem");
    expect(linkClick("workItem", { ...key, shift: true }, mac)).toBe("finder");
    expect(linkClick("path", key, mac)).toBe("finder");
    expect(linkClick("path", { ...key, shift: true }, mac)).toBe("finder");
    for (const kind of ["web", "workItem", "path"] as const) {
      // A click without the key stays the terminal's, which selects text with it. On a Mac the Control key with a click is the secondary click.
      expect(linkClick(kind, none, mac)).toBeNull();
      expect(linkClick(kind, { ...none, shift: true }, mac)).toBeNull();
      expect(linkClick(kind, other, mac)).toBeNull();
      expect(linkClick(kind, { ...other, shift: true }, mac)).toBeNull();
    }
  });

  it("gives a card the whole target, and a row for each thing a person can do, with the keys of a Mac keyboard", () => {
    expect(linkCard(WEB, true)).toEqual({
      title: "https://example.com/a",
      rows: [
        { text: "Open in browser", keys: "⌘ Click", act: "browser" },
        { text: "Copy link", keys: "", act: "copy" },
      ],
    });
    expect(linkCard(WORK_ITEM, true)).toEqual({
      title: SEARCH.worktree,
      rows: [
        { text: "Open work item", keys: "⌘ Click", act: "workItem" },
        { text: "Open in Finder", keys: "⇧ ⌘ Click", act: "finder" },
      ],
    });
    expect(linkCard(PATH, true)).toEqual({
      title: "/etc/hosts",
      rows: [
        { text: "Show in Finder", keys: "⌘ Click", act: "finder" },
        { text: "Copy path", keys: "", act: "copy" },
      ],
    });
  });

  it("names the Control key on a keyboard without the Command key", () => {
    expect(linkCard(WEB, false).rows.map(({ keys }) => keys)).toEqual(["Ctrl Click", ""]);
    expect(linkCard(WORK_ITEM, false).rows.map(({ keys }) => keys)).toEqual(["Ctrl Click", "Shift Ctrl Click"]);
    expect(linkCard(PATH, false).rows.map(({ keys }) => keys)).toEqual(["Ctrl Click", ""]);
  });

  const FILE: LinkTarget = { kind: "file", path: "/w/project/fix login/src/a.ts", line: 12, column: 5 };

  it("opens a file in the chosen editor at a click with the key, shows it in Finder with the Shift key as well, and copies its path from the card (scenarios C1 and C2)", () => {
    const zed = { editor: "Zed" };
    expect(linkClick("file", { ...none, meta: true }, true, zed)).toBe("editor");
    expect(linkClick("file", { ...none, meta: true, shift: true }, true, zed)).toBe("finder");
    expect(linkClick("file", none, true, zed)).toBeNull();
    expect(linkClick("file", { ...none, ctrl: true }, true, zed)).toBeNull();
    expect(linkCard(FILE, true, zed)).toEqual({
      title: "/w/project/fix login/src/a.ts",
      rows: [
        { text: "Open in Zed", keys: "⌘ Click", act: "editor" },
        { text: "Show in Finder", keys: "⇧ ⌘ Click", act: "finder" },
        { text: "Copy path", keys: "", act: "copy" },
      ],
    });
  });

  it('asks for an editor at a click with the key where none was chosen, and names the row "Open in an editor…" (scenario C3)', () => {
    expect(linkClick("file", { ...none, meta: true }, true, "ask")).toBe("editor");
    expect(linkClick("file", { ...none, meta: true, shift: true }, true, "ask")).toBe("finder");
    expect(linkCard(FILE, true, "ask").rows).toEqual([
      { text: "Open in an editor…", keys: "⌘ Click", act: "editor" },
      { text: "Show in Finder", keys: "⇧ ⌘ Click", act: "finder" },
      { text: "Copy path", keys: "", act: "copy" },
    ]);
  });

  it("gives a file the clicks and the card of a path where no editor opens it (scenario C5)", () => {
    for (const shift of [false, true]) expect(linkClick("file", { ...none, meta: true, shift }, true, "finder")).toBe("finder");
    expect(linkCard(FILE, true, "finder")).toEqual({ ...linkCard(PATH, true), title: FILE.path });
    // A file's link shows in Finder where no opener is named, as a path's does.
    expect(linkClick("file", { ...none, meta: true }, true)).toBe("finder");
  });

  it.each([true, false])("names on no row a key the click does not answer with that row's act (a Mac keyboard: %s)", (mac) => {
    // The click a row's keys name, read from the row's own words.
    const clickOf = (keys: string) => ({ meta: keys.includes("⌘"), ctrl: keys.includes("Ctrl"), shift: keys.includes("⇧") || keys.includes("Shift") });
    let named = 0;
    const cases: [LinkTarget, FileOpener | undefined][] = [
      [WEB, undefined],
      [WORK_ITEM, undefined],
      [PATH, undefined],
      [FILE, { editor: "Xcode" }],
      [FILE, "ask"],
      [FILE, "finder"],
    ];
    for (const [target, opener] of cases) {
      for (const { keys, act } of linkCard(target, mac, opener).rows) {
        if (keys === "") continue;
        expect(keys.endsWith(" Click")).toBe(true);
        expect(linkClick(target.kind, clickOf(keys), mac, opener)).toBe(act);
        named += 1;
      }
    }
    expect(named).toBe(9);
  });
});
describe("cardStaysAt", () => {
  it.each(["Meta", "Shift", "Control", "Alt"])("keeps the card at a press of the %s key by itself", (key) => {
    expect(cardStaysAt(key)).toBe(true);
  });

  it.each(["a", "A", "Enter", "Escape", "ArrowLeft", "Backspace", " ", "CapsLock", "meta", "Process", ""])("takes the card away at the key %j, with or without a modifier key held", (key) => {
    expect(cardStaysAt(key)).toBe(false);
  });
});
