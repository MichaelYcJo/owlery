// layer: logic
// The screenshots' links the daemon writes into a pull request's body
// (`src/daemon/shot-links.ts`), each from its text: the link of a file and
// its path read back, and the section between `<!-- owlery:shots -->` and
// `<!-- /owlery:shots -->` put into a body, replaced or taken out, and the
// refusal of a body whose markers do not stand once each. `shot-links.test.ts`
// holds the reading the pull request check gives, the count of a head's
// files and the body the chain command writes, each on a temporary
// repository.
import { describe, expect, it } from "vitest";
import { BACK_CLOSE, BACK_OPEN, SECTION_CLOSE, withShotsSection } from "../src/daemon/github";
import { SHOTS_CLOSE, SHOTS_OPEN, linkPath, linksOf, shotLink } from "../src/daemon/shot-links";

const DIRECTORY = "agentory/threads/1-x";
const FOLDER = `${DIRECTORY}/screenshots/`;
const BOARD = `${FOLDER}board.png`;
const VIEW = `${FOLDER}dark/the view é.png`;
const HEAD = "a".repeat(40);

/** The section the daemon writes for the files at the paths, linked at the commit. */
function sectionAt(commit: string, directory: string, paths: readonly string[]): string {
  const folder = `${directory}/screenshots/`;
  return [SHOTS_OPEN, "## Screenshots", "", `Each file under \`${folder}\` as the head commit holds it:`, "", ...paths.map((path) => `- ![${path.slice(folder.length)}](../blob/${commit}/${linkPath(path)}?raw=true)`), SHOTS_CLOSE].join("\n");
}

describe("a screenshot's link", () => {
  it("writes the form the check counts, each byte of the path's UTF-8 that is not an ASCII letter, a digit, `-`, `.`, `_`, `~` or `/` as `%XX`, with an alt text cut of `[`, `]` and line endings, and reads it back to the file's path", () => {
    const path = `${FOLDER}뷰 [dark]\n(1)?#.png`;
    const link = shotLink(HEAD, path, "뷰 [dark]\r\n(1)?#.png");
    expect(link).toBe(`![뷰 dark(1)?#.png](../blob/${HEAD}/agentory/threads/1-x/screenshots/%EB%B7%B0%20%5Bdark%5D%0A%281%29%3F%23.png?raw=true)`);
    expect(linksOf(`A line.\n- ${link}\n  ${shotLink(HEAD, VIEW, "view")} and ${link}`)).toEqual(
      new Map([
        [path, [HEAD]],
        [VIEW, [HEAD]],
      ]),
    );
  });
});

describe("the section of the screenshots' links in a body", () => {
  it("is put after the inspection sheet of a body that holds none, or after the inspection section where the body holds no sheet, replaced from its opening marker to its closing one where it stands, and gone where no file stands any longer, and no other line changes, with the lines ended as the body ends them (S8)", () => {
    const inspection = [`<!-- owlery:inspection -->`, "## Inspection", SECTION_CLOSE].join("\n");
    const sheet = [BACK_OPEN, "## Inspection sheet", BACK_CLOSE].join("\n");
    const section = sectionAt(HEAD, DIRECTORY, [BOARD]);
    const old = sectionAt("b".repeat(40), DIRECTORY, [BOARD, VIEW]);
    for (const end of ["\n", "\r\n"]) {
      const lines = (...parts: string[]): string => parts.join("\n\n").split("\n").join(end);
      const above = lines("A person's line above.", inspection, sheet);
      expect(withShotsSection(`${above}${end}${end}A person's line below.${end}`, section)).toBe(`${lines("A person's line above.", inspection, sheet, section, "A person's line below.")}${end}`);
      expect(withShotsSection(`${above}${end}`, section)).toBe(`${lines("A person's line above.", inspection, sheet, section)}${end}`);
      expect(withShotsSection(`${lines(inspection, "A person's line below.")}${end}`, section)).toBe(`${lines(inspection, section, "A person's line below.")}${end}`);
      expect(withShotsSection(`${lines("A person's line above.", inspection, sheet, `  ${old}\t`, "A person's line below.")}${end}`, section)).toBe(`${lines("A person's line above.", inspection, sheet, section, "A person's line below.")}${end}`);
      // Where no file stands any longer, the section goes with the blank line that set it apart.
      expect(withShotsSection(`${lines("A person's line above.", inspection, sheet, old, "A person's line below.")}${end}`, null)).toBe(`${lines("A person's line above.", inspection, sheet, "A person's line below.")}${end}`);
      expect(withShotsSection(`${lines(inspection, sheet, old)}${end}`, null)).toBe(`${lines(inspection, sheet)}${end}`);
    }
    expect(withShotsSection(`${old}\n\nA person's line.\n`, null)).toBe("A person's line.\n");
    expect(withShotsSection("A person's body.\n", null)).toBe("A person's body.\n");
    expect(withShotsSection("A person's body.\n", section)).toBe(`${section}\n\nA person's body.\n`);
    expect(withShotsSection("", section)).toBe(`${section}\n`);
  });

  it("refuses a body that holds either of its markers otherwise than once each, or its closing marker before its opening one, saying which, whether the section is replaced or taken out (S8)", () => {
    const section = sectionAt(HEAD, DIRECTORY, [BOARD]);
    for (const given of [section, null]) {
      expect(() => withShotsSection(`${SHOTS_OPEN}\n${SHOTS_OPEN}\n${SHOTS_CLOSE}\n`, given)).toThrow(`the body holds 2 \`${SHOTS_OPEN}\` lines, and Owlery replaces one section of the screenshots' links`);
      expect(() => withShotsSection(`${SHOTS_OPEN}\n${SHOTS_CLOSE}\n${SHOTS_CLOSE}\n`, given)).toThrow(`the body holds 2 \`${SHOTS_CLOSE}\` lines, and Owlery replaces one section of the screenshots' links`);
      expect(() => withShotsSection(`${SHOTS_CLOSE}\nA line.\n${SHOTS_OPEN}\n`, given)).toThrow(`the body holds no \`${SHOTS_CLOSE}\` line after its \`${SHOTS_OPEN}\` line, so Owlery cannot tell where its section of the screenshots' links ends`);
      expect(() => withShotsSection(`A line.\n${SHOTS_CLOSE}\n`, given)).toThrow(`the body holds no \`${SHOTS_CLOSE}\` line after its \`${SHOTS_OPEN}\` line`);
    }
  });
});
