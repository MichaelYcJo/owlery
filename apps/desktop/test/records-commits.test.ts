// layer: logic
// Which of a branch's commits are the records' alone
// (`src/daemon/records-commits.ts`), and how many of a branch's commits are
// not: each case gives the paths of each commit and the work item's
// directory, as git would have printed them, and reads no git.
import { describe, expect, it } from "vitest";
import { buildCommitCount, recordsAlone } from "../src/daemon/records-commits";

const DIRECTORY = "agentory/threads/1796125336-item";

describe("recordsAlone", () => {
  it("is a commit whose every path stands under the work item's directory, at any depth", () => {
    expect(recordsAlone([`${DIRECTORY}/routing.md`], DIRECTORY)).toBe(true);
    expect(recordsAlone([`${DIRECTORY}/routing.md`, `${DIRECTORY}/frame/design.md`, `${DIRECTORY}/trail/rounds/round-1.md`], DIRECTORY)).toBe(true);
  });

  it("is no commit of the records where one of its paths stands outside the directory", () => {
    expect(recordsAlone([`${DIRECTORY}/trail/phases/phase-1.md`, "apps/desktop/src/daemon/daemon-reads.ts"], DIRECTORY)).toBe(false);
    expect(recordsAlone(["README.md"], DIRECTORY)).toBe(false);
  });

  it("reads a path as under the directory by its whole folder names, so a sibling whose name opens with the directory's name is outside it", () => {
    expect(recordsAlone([`${DIRECTORY}-2/routing.md`], DIRECTORY)).toBe(false);
    expect(recordsAlone([`${DIRECTORY}x/routing.md`], DIRECTORY)).toBe(false);
    // A file at the directory's own path is no path under it.
    expect(recordsAlone([DIRECTORY], DIRECTORY)).toBe(false);
  });

  it("is no commit of the records where it changes no path, as an empty commit or a merge that brought nothing does", () => {
    expect(recordsAlone([], DIRECTORY)).toBe(false);
  });

  it("reads a moved file as the path it left and the path it took, so a file moved into the directory or out of it makes the commit no commit of the records", () => {
    expect(recordsAlone(["notes.md", `${DIRECTORY}/notes.md`], DIRECTORY)).toBe(false);
    expect(recordsAlone([`${DIRECTORY}/notes.md`, "notes.md"], DIRECTORY)).toBe(false);
    expect(recordsAlone([`${DIRECTORY}/old.md`, `${DIRECTORY}/new.md`], DIRECTORY)).toBe(true);
  });

  it("reads another work item's directory and a file of the records root above `threads/` as outside the directory", () => {
    expect(recordsAlone(["agentory/threads/1796125337-other/routing.md"], DIRECTORY)).toBe(false);
    expect(recordsAlone(["agentory/config.json"], DIRECTORY)).toBe(false);
    expect(recordsAlone(["agentory/README.md", `${DIRECTORY}/routing.md`], DIRECTORY)).toBe(false);
  });

  it("reads a directory given with a closing slash as the same directory", () => {
    expect(recordsAlone([`${DIRECTORY}/routing.md`], `${DIRECTORY}/`)).toBe(true);
    expect(recordsAlone([`${DIRECTORY}-2/routing.md`], `${DIRECTORY}/`)).toBe(false);
  });

  it("reads a path whose name holds a line break, a space or a quote as the path it is", () => {
    expect(recordsAlone([`${DIRECTORY}/a\nb.md`, `${DIRECTORY}/with space.md`, `${DIRECTORY}/"quoted".md`], DIRECTORY)).toBe(true);
    expect(recordsAlone([`\n${DIRECTORY}/routing.md`], DIRECTORY)).toBe(false);
  });
});

describe("buildCommitCount", () => {
  it("counts every commit that is not the records' alone, and so all of them on a branch that holds no commit of the records", () => {
    const code = ["src/one.ts"];
    const records = [`${DIRECTORY}/routing.md`];
    expect(buildCommitCount([], DIRECTORY)).toBe(0);
    expect(buildCommitCount([records, [`${DIRECTORY}/frame/design.md`]], DIRECTORY)).toBe(0);
    expect(buildCommitCount([records, code, [], ["src/two.ts", `${DIRECTORY}/trail/phases/phase-1.md`], records], DIRECTORY)).toBe(3);
    expect(buildCommitCount([code, code, code], DIRECTORY)).toBe(3);
  });
});
