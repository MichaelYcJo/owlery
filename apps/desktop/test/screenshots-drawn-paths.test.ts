// layer: logic
// The judgment of the text a view of the screenshot run draws
// (./screenshots-drawn-paths.ts): which folders of a text name the machine
// that took the shot, and the sentence the run fails with. The run itself,
// which reads each view before its shot, is ./screenshots.test.ts.
import { homedir, tmpdir } from "node:os";
import { describe, expect, it } from "vitest";
import { DRAWN_TEXT, drawsMachine, foldersDrawn, type Judged, judgedHere } from "./screenshots-drawn-paths";

/** A machine of a Mac's kind: a temporary folder under `/var/folders`, whose real path stands under `/private`, and a home folder. */
const MAC: Judged = { scene: ["/tmp/owlery-screenshots", "/private/tmp/owlery-screenshots"], machine: ["/var/folders/zz/abc123/T", "/private/var/folders/zz/abc123/T", "/Users/someone"] };

describe("the folders a view's text names", () => {
  it("lets the scene's folder through, as named and as its real path", () => {
    expect(foldersDrawn("/private/tmp/owlery-screenshots/scene/worktrees/project/share-the-export", MAC)).toEqual([]);
    expect(foldersDrawn("file:///tmp/owlery-screenshots/team-flows", MAC)).toEqual([]);
  });

  it("names the machine's temporary folder as `os.tmpdir()` gives it and as its real path, with the path it starts", () => {
    expect(foldersDrawn("A folder /var/folders/zz/abc123/T/owlery-work-items-x1y2z3/worktrees/project is read", MAC)).toEqual(["/var/folders/zz/abc123/T/owlery-work-items-x1y2z3/worktrees/project"]);
    expect(foldersDrawn("/private/var/folders/zz/abc123/T/owlery-app-q1w2e3", MAC)).toEqual(["/private/var/folders/zz/abc123/T/owlery-app-q1w2e3"]);
  });

  it("names the home folder", () => {
    expect(foldersDrawn("saved in /Users/someone/.owlery/worktrees", MAC)).toEqual(["/Users/someone/.owlery/worktrees"]);
  });

  it("names a folder under /tmp or /private/tmp that is not the scene's, and not one whose name only begins like it", () => {
    expect(foldersDrawn("/tmp/team-flows-a1b2c3 and /private/tmp/owlery-a1b2c3/worktrees", MAC)).toEqual(["/tmp/team-flows-a1b2c3", "/private/tmp/owlery-a1b2c3/worktrees"]);
    expect(foldersDrawn("/private/tmp/owlery-screenshots-2/scene", MAC)).toEqual(["/private/tmp/owlery-screenshots-2/scene"]);
    expect(foldersDrawn("/var/tmp/other /usr/tmpfiles", MAC)).toEqual([]);
  });

  it("takes the scene's folder out before it reads a machine whose temporary folder is /tmp itself", () => {
    const linux: Judged = { scene: MAC.scene, machine: ["/tmp", "/home/someone"] };
    expect(foldersDrawn("/tmp/owlery-screenshots/scene /tmp/leftover", linux)).toEqual(["/tmp/leftover"]);
  });

  it("reads no root of one character", () => {
    expect(foldersDrawn("/ and /usr/bin", { scene: MAC.scene, machine: ["/", "/"] })).toEqual([]);
  });

  it("judges this machine by its own temporary and home folders", () => {
    const judged = judgedHere("/private/tmp/owlery-screenshots");
    expect(foldersDrawn(`${tmpdir()}/owlery-work-items-x1y2z3/repo`, judged)).toHaveLength(1);
    expect(foldersDrawn(`${homedir()}/project`, judged)).toHaveLength(1);
    expect(foldersDrawn("/private/tmp/owlery-screenshots/scene/project", judged)).toEqual([]);
  });
});

describe("the sentence a view that draws a folder of the machine fails the run with", () => {
  it("names the view, each path and the scene's folder", () => {
    expect(drawsMachine("machine", ["/tmp/owlery-a1b2c3/worktrees", "/Users/someone/x"], "/private/tmp/owlery-screenshots")).toBe(
      'the view machine draws "/tmp/owlery-a1b2c3/worktrees", "/Users/someone/x", a folder of the machine that took the shot, and a shot names no machine: the scene\'s folders stand under /private/tmp/owlery-screenshots.',
    );
  });
});

describe("the page's reading of what it draws", () => {
  it("holds the visible text and the value of each visible field, and no field that is hidden", () => {
    const field = (value: string, visible: boolean): { value: string; getClientRects: () => unknown[] } => ({ value, getClientRects: () => (visible ? [{}] : []) });
    const document = { body: { innerText: "Machine\nthe text" }, querySelectorAll: (selector: string) => (selector === "input, textarea, select" ? [field("file:///tmp/team-flows-a1b2c3", true), field("/hidden/field", false)] : []) };
    // The expression runs in the page, which holds `document`; here it holds the stand-in above.
    const read = new Function("document", `return ${DRAWN_TEXT}`) as (given: unknown) => string;
    expect(read(document)).toBe("Machine\nthe text\nfile:///tmp/team-flows-a1b2c3");
  });
});
