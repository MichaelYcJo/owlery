// layer: logic
// The edit of the Files tab's file apart from the page
// (`src/renderer/view/file-edit.ts`): whether the file takes typing and the
// sentence of why not, what ⌘S does, what the head says of a save's answer
// and of its refusal, which kept edits go with their work item, and how a
// file's whole text is cut for a drawing and joined back, its line break, its
// last line's ending and its byte order mark kept.
import { describe, expect, it } from "vitest";
import { EDIT_KEPT, EDIT_UNKNOWN_SAYS, editIs, fileTextOf, fileTextParts, keptGo, saveKeyDoes, savedSays, saveRefusalSays } from "../src/renderer/view/file-edit";

const EDIT = { read: "a".repeat(64), readOnly: null, commits: true };
const HELD = "A session of the work item, or an agent it started, is working.";
const COMMIT = "1234567890abcdef1234567890abcdef12345678";

describe("whether the Files tab's file takes typing", () => {
  it("takes typing where the read says it can be edited and nothing holds the work item (E1)", () => {
    expect(editIs({ edit: EDIT }, null, false)).toEqual({ editable: true, says: null });
  });

  it("is read-only with the daemon's sentence of what holds the work item, and says that an unsaved edit is kept (E2, E10)", () => {
    expect(editIs({ edit: EDIT }, HELD, false)).toEqual({ editable: false, says: HELD });
    expect(editIs({ edit: EDIT }, HELD, true)).toEqual({ editable: false, says: `${HELD} ${EDIT_KEPT}` });
  });

  it("is read-only with the daemon's sentence of why the file cannot be edited, before what holds the work item (E3)", () => {
    const readOnly = "`a.txt` holds bytes that are not UTF-8, which a save from the window would rewrite.";
    expect(editIs({ edit: { ...EDIT, readOnly } }, HELD, false)).toEqual({ editable: false, says: readOnly });
  });

  it("is read-only and says that a restart of the daemon brings editing where the read carries no word on editing or the lists no hold (E17)", () => {
    expect(editIs({}, null, false)).toEqual({ editable: false, says: EDIT_UNKNOWN_SAYS });
    expect(editIs({ edit: EDIT }, undefined, false)).toEqual({ editable: false, says: EDIT_UNKNOWN_SAYS });
    expect(EDIT_UNKNOWN_SAYS).toBe(`Owlery's background process is from an earlier build and saves no file, so the file is read-only here. Choose "Restart Daemon…" from the menu to bring editing.`);
  });
});

describe("what ⌘S does in the drawing", () => {
  it("moves to the message field where the save commits and no message is written, saves where one is or where the save commits nothing, and does nothing where no save can go (E4, E5)", () => {
    expect(saveKeyDoes({ can: true, commits: true, message: " \n" })).toBe("field");
    expect(saveKeyDoes({ can: true, commits: true, message: "fix: the name" })).toBe("save");
    expect(saveKeyDoes({ can: true, commits: false, message: "" })).toBe("save");
    expect(saveKeyDoes({ can: false, commits: false, message: "" })).toBeNull();
  });
});

describe("what the file's head says of a save", () => {
  it("says the commit a save made, in short (E4)", () => {
    expect(savedSays({ commit: COMMIT, uncommitted: null }, true)).toEqual({ says: "Saved and committed 1234567.", output: null });
  });

  it("says the daemon's sentence of why a save that was not to commit committed nothing (E5, E6)", () => {
    expect(savedSays({ commit: null, uncommitted: "Git ignores `.env`, so nothing was committed." }, false)).toEqual({ says: "Saved. Git ignores `.env`, so nothing was committed.", output: null });
    const held = "`a.txt` held changes no commit holds before the save, so nothing was committed: the change stands in the Changes tab's changes not staged.";
    expect(savedSays({ commit: null, uncommitted: held }, false)).toEqual({ says: `Saved. ${held}`, output: null });
    expect(savedSays({ commit: null, uncommitted: null }, false)).toEqual({ says: "Saved.", output: null });
  });

  it("says that a commit asked for was refused and where the change stands, with git's output as git printed it (E7)", () => {
    const output = "error: the hook refused `this`\n";
    expect(savedSays({ commit: null, uncommitted: output }, true)).toEqual({ says: "Saved, and the commit was refused, so the change stands in the Changes tab's changes not staged.", output });
  });

  it("says the daemon's refusal of a save, or that a restart brings editing where the daemon does not know the save (E8, E17)", () => {
    expect(saveRefusalSays({ message: "Nothing was saved: the message is empty." })).toBe("Nothing was saved: the message is empty.");
    expect(saveRefusalSays({ message: "unknown request type: saveWorktreeFile", unknown: true })).toBe(EDIT_UNKNOWN_SAYS);
  });
});

describe("the unsaved edits the window keeps while their Files tab is away", () => {
  it("lets go the edit of each work item the lists no longer hold, as one archived or deleted, and keeps the others (E15)", () => {
    expect(keptGo(new Map([[3, "kept"], [5, "kept"], [8, "kept"]]).keys(), [{ id: 5 }, { id: 9 }])).toEqual([3, 8]);
    expect(keptGo([5], [{ id: 5 }])).toEqual([]);
  });
});

describe("a file's text cut for a drawing and joined back", () => {
  it("gives back the file's whole text, whatever its line break, its last line's ending and its byte order mark (E18)", () => {
    for (const text of ["one\ntwo\n", "one\ntwo", "one\r\ntwo\r\n", "one\r\ntwo", "﻿one\r\ntwo\r\n", "﻿one", "", "\n", "\r\n", "one"]) {
      const cut = fileTextParts(text);
      expect(fileTextOf(cut, cut.body.split(cut.lineBreak))).toBe(text);
    }
  });

  it("holds out of the drawing the byte order mark and the last line's ending, and joins new lines with the file's own line break (E18)", () => {
    const cut = fileTextParts("﻿one\r\ntwo\r\n");
    expect(cut).toEqual({ bom: true, lineBreak: "\r\n", endsWithBreak: true, body: "one\r\ntwo" });
    expect(fileTextOf(cut, ["one", "two", "three"])).toBe("﻿one\r\ntwo\r\nthree\r\n");
    expect(fileTextOf(fileTextParts("one\ntwo"), ["one", "two", "three"])).toBe("one\ntwo\nthree");
  });
});
