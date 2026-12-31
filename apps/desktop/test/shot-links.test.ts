// layer: process
// The screenshots' links the daemon writes into a pull request's body and
// counts before it sends or writes one (`src/daemon/shot-links.ts`): the link
// of each file under a work item's `screenshots/` at the head commit, read as
// the pull request check reads it (`pr-check/lib/shots.py`), the section
// between `<!-- owlery:shots -->` and `<!-- /owlery:shots -->` in a new body,
// in an open one's the stage rewrites and in the file the chain command's
// `body` writes, and the refusal of a body that leaves a file without its
// link. Each case runs on a temporary repository, and none starts a daemon
// or reaches GitHub; `shot-links-stage.test.ts` holds the pull request
// stage's, and `shot-links-texts.test.ts` the link's form and the section's
// place in a body, each from its text. The section's composer drops its last
// link where `dropping.last` is set, so a case reaches the refusal of a body
// the composition got wrong.
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { composeBack } from "../src/shared/inspection-sheet";
import { backSection, bodyRecords, inspectionSection, pullRequestBody, withBackSection, withInspectionSection, withShotsSection } from "../src/daemon/github";
import { backRecords } from "../src/daemon/inspection-sheet-records";
import { pathSection } from "../src/daemon/path-section";
import { SHOTS_CLOSE, SHOTS_OPEN, linkPath, linksOf, refuseUnlinked, shotLink, unlinkedShots, unlinkedSays } from "../src/daemon/shot-links";
import { readWorkPath } from "../src/daemon/work-path-reads";
import { clean, givenInspection, givenRound, runSection } from "./chain-roles";
import { type Cleanups, commitAll, head, write } from "./chain-work-item";
import { BRANCH as COMMAND_BRANCH, commandOn } from "./chain-command-run";
import { DIRECTORY as COMMAND_DIRECTORY } from "./chain-command-cases";
import { ownPath } from "./own-repository";
import { git, temporaryRepository } from "./repositories";

/** Whether the section's composer drops its last link, as a defect of the composition would. */
const dropping = vi.hoisted(() => ({ last: false }));
vi.mock("../src/daemon/shot-links", async (importOriginal) => {
  const real = await importOriginal<typeof import("../src/daemon/shot-links")>();
  return {
    ...real,
    shotsSection: (...args: Parameters<typeof real.shotsSection>): string | null => {
      const section = real.shotsSection(...args);
      if (!dropping.last || section === null) return section;
      const lines = section.split("\n");
      return [...lines.slice(0, -2), ...lines.slice(-1)].join("\n");
    },
  };
});

const cleanups: Cleanups = [];
afterEach(async () => {
  dropping.last = false;
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

const DIRECTORY = "agentory/threads/1-x";
const FOLDER = `${DIRECTORY}/screenshots/`;
const BOARD = `${FOLDER}board.png`;
const VIEW = `${FOLDER}dark/the view é.png`;
const HEAD = "a".repeat(40);

/** A temporary repository, removed when the case ends. */
function repository(): { base: string; repo: string } {
  const made = temporaryRepository();
  cleanups.push(made.remove);
  return made;
}

/** The section the daemon writes for the files at the paths, linked at the commit. */
function sectionAt(commit: string, directory: string, paths: readonly string[]): string {
  const folder = `${directory}/screenshots/`;
  return [SHOTS_OPEN, "## Screenshots", "", `Each file under \`${folder}\` as the head commit holds it:`, "", ...paths.map((path) => `- ![${path.slice(folder.length)}](../blob/${commit}/${linkPath(path)}?raw=true)`), SHOTS_CLOSE].join("\n");
}

/** The reason a promise was refused with, or the text "fulfilled". */
async function refusal(promise: Promise<unknown>): Promise<string> {
  try {
    await promise;
    return "fulfilled";
  } catch (error) {
    return error instanceof Error ? error.message : String(error);
  }
}

/** What `links` of the check's `pr-check/lib/shots.py` gives for each text, run with `python3`. */
function checkReads(texts: readonly string[]): Record<string, string[]>[] {
  const reader = ["import importlib.util, json, sys", "spec = importlib.util.spec_from_file_location('shots', sys.argv[1])", "shots = importlib.util.module_from_spec(spec)", "spec.loader.exec_module(shots)", "print(json.dumps([shots.links(text) for text in json.load(sys.stdin)]))"].join("\n");
  // Every character past ASCII goes as an escape, so the run reads the texts whatever encoding its input has.
  const input = JSON.stringify(texts).replace(/[\u007f-￿]/gu, (character) => `\\u${character.charCodeAt(0).toString(16).padStart(4, "0")}`);
  const run = spawnSync("python3", ["-I", "-B", "-c", reader, ownPath("pr-check/lib/shots.py", __filename)], { input, encoding: "utf8", env: { PATH: process.env.PATH ?? "/usr/bin:/bin" } });
  if (run.error) throw run.error;
  expect(run.stderr).toBe("");
  return JSON.parse(run.stdout) as Record<string, string[]>[];
}

describe("a screenshot's link", () => {
  it("reads every link of a body as the check's Python reads it: the white space Python's `\\s` holds and JavaScript's does not ends a path, U+FEFF stands in one, a `%` with no two hexadecimal digits stays as written, a path that is no UTF-8 names no file, and a byte order mark the path opens with is kept", () => {
    const at = (path: string, alt = "a", commit = HEAD): string => `![${alt}](../blob/${commit}/${path}?raw=true)`;
    // Characters each `\s` holds that the other does not, some both hold and some neither holds, inside a path.
    const characters = [0x9, 0xa, 0xb, 0xc, 0xd, 0x1b, 0x1c, 0x1d, 0x1e, 0x1f, 0x20, 0x21, 0x7f, 0x85, 0xa0, 0x1680, 0x180e, 0x2000, 0x2005, 0x200a, 0x200b, 0x2028, 0x2029, 0x202f, 0x205f, 0x3000, 0xfeff];
    const texts = [
      ...characters.map((code) => at(`x${String.fromCodePoint(code)}y.png`)),
      at("a%zz%41.png"),
      at("a%C3.png"),
      at("%EF%BB%BFa.png"),
      at("%c3%a9.png"),
      at("a%2Fb%.png"),
      at("a%4.png"),
      at("x(1).png"),
      at("a.png", "a]b"),
      at("a.png", "a[b"),
      at("a.png", "a\nb"),
      at("a.png", "a\rb"),
      at("a.png", "a b"),
      at("a.png", "a", HEAD.slice(1)),
      at("a.png", "a", `${HEAD}a`),
      at("a.png", "a", HEAD.toUpperCase()),
      `- ${at("a.png")}\n    ${at("a.png", "b", "b".repeat(40))} ${at("a.png")}${at("b.png")}`,
      `${at("a.png")}?raw=true) ![a](../blob/${HEAD}/a.png?raw=false)`,
    ];
    const ours = texts.map((text) => Object.fromEntries(linksOf(text)));
    expect(ours).toEqual(checkReads(texts));
    // The run holds what each set alone holds: U+0085 and U+001C end a path for Python, and U+FEFF does not.
    expect(ours[characters.indexOf(0x85)]).toEqual({});
    expect(ours[characters.indexOf(0x1c)]).toEqual({});
    expect(ours[characters.indexOf(0xfeff)]).toEqual({ "x﻿y.png": [HEAD] });
  });
});

describe("the count of the screenshots' links", () => {
  /** A repository whose head commits the two screenshots and a submodule's entry beside them, which is no file. */
  function shots(): { repo: string; head: string } {
    const made = repository();
    write(made.repo, BOARD, "board\n");
    write(made.repo, VIEW, "view\n");
    write(made.repo, "agentory/threads/2-y/routing.md", "# Routing\n");
    commitAll(made.repo, "chore: take the screenshots");
    git(made.repo, "update-index", "--add", "--cacheinfo", `160000,${head(made.repo)},${FOLDER}module`);
    git(made.repo, "commit", "--quiet", "-m", "chore: add a submodule");
    return { repo: made.repo, head: head(made.repo) };
  }

  it("refuses each file under the work item's screenshots/ at the head that no link of the body holds, and refuses nothing where each file has its link at the head, on any line, in a list item or not, nor for a work item with no screenshot", async () => {
    const { repo, head: at } = shots();
    expect(await unlinkedShots(repo, at, DIRECTORY, "A body with no link.")).toEqual([
      { path: BOARD, why: "none" },
      { path: VIEW, why: "none" },
    ]);
    expect(await unlinkedShots(repo, at, DIRECTORY, `Above.\n\n- ${shotLink(at, VIEW, "the view")}\n\nA sentence with ${shotLink(at, BOARD, "the board")} in it.`)).toEqual([]);
    expect(await unlinkedShots(repo, at, "agentory/threads/2-y", "A body with no link.")).toEqual([]);
  });

  it("refuses a file taken again after its link was written, and one linked at a commit the clone does not hold, and passes it where one of its links names a commit that holds it as the head does", async () => {
    const { repo, head: first } = shots();
    write(repo, BOARD, "board, taken again\n");
    const second = commitAll(repo, "chore: take the board again");
    const unknown = "f".repeat(40);
    expect(await unlinkedShots(repo, second, DIRECTORY, `${shotLink(first, BOARD, "board")} ${shotLink(unknown, VIEW, "view")}`)).toEqual([
      { path: BOARD, why: "stale" },
      { path: VIEW, why: "stale" },
    ]);
    // The view did not change, so its link at the first commit holds it.
    expect(await unlinkedShots(repo, second, DIRECTORY, `${shotLink(first, BOARD, "board")} ${shotLink(second, BOARD, "board")} ${shotLink(first, VIEW, "view")}`)).toEqual([]);
  });

  it("says each file it refused, those with no link first, and throws that sentence where it refuses one", async () => {
    expect(unlinkedSays([{ path: BOARD, why: "none" }])).toBe(`the body leaves a screenshot the work item committed without its link: it holds no link to \`${BOARD}\``);
    expect(unlinkedSays([{ path: BOARD, why: "stale" }])).toBe(`the body leaves a screenshot the work item committed without its link: it links \`${BOARD}\` only at a commit that does not hold it as the head commit does`);
    expect(
      unlinkedSays([
        { path: VIEW, why: "stale" },
        { path: BOARD, why: "none" },
        { path: `${FOLDER}c.png`, why: "none" },
        { path: `${FOLDER}d.png`, why: "stale" },
      ]),
    ).toBe(`the body leaves a screenshot the work item committed without its link: it holds no link to \`${BOARD}\` and \`${FOLDER}c.png\`, and links \`${VIEW}\` and \`${FOLDER}d.png\` only at a commit that does not hold each as the head commit does`);
    const { repo, head: at } = shots();
    expect(await refusal(refuseUnlinked(repo, at, DIRECTORY, shotLink(at, BOARD, "board")))).toBe(`the body leaves a screenshot the work item committed without its link: it holds no link to \`${VIEW}\``);
    expect(await refusal(refuseUnlinked(repo, at, DIRECTORY, `${shotLink(at, BOARD, "board")}${shotLink(at, VIEW, "view")}`))).toBe("fulfilled");
  });
});

describe("the section of the screenshots' links in a body", () => {
  /** A work item's records as a cleared chain leaves them, with the screenshots given, and its head. */
  function cleared(paths: readonly string[]): { repo: string; head: string } {
    const made = repository();
    write(made.repo, `${DIRECTORY}/routing.md`, "# Routing\n");
    for (const path of paths) write(made.repo, path, `${path}\n`);
    write(made.repo, `${DIRECTORY}/inspection.md`, [`# Inspection: 1-x`, "", "## Run 1", "", "```iadd", `target: ${HEAD} against main`, "Verdict: cleared", "built-by: the session, s-1", "inspected-by: s-2", "model: fake", "rules: owlery 0.0.2", "```", ""].join("\n"));
    write(made.repo, `${DIRECTORY}/changelog.md`, "- The greeting ends with a full stop.\n");
    return { repo: made.repo, head: commitAll(made.repo, "chore: record the inspector's verdict") };
  }

  it("stands in a new body after the inspection sheet, one link for each file at the head commit, which the count passes, and stands nowhere where the work item committed no screenshot (S7)", async () => {
    const { repo, head: at } = cleared([VIEW, BOARD]);
    const records = await bodyRecords(repo, at, DIRECTORY);
    const back = composeBack(await backRecords(repo, join(repo, DIRECTORY), at, null), [], 0);
    expect(records.shots).toBe(sectionAt(at, DIRECTORY, [BOARD, VIEW]));
    const body = pullRequestBody(records, back);
    expect(body).toBe(`${[inspectionSection(records), backSection(back, DIRECTORY), sectionAt(at, DIRECTORY, [BOARD, VIEW]), "## What changed\n\n- The greeting ends with a full stop."].join("\n\n")}\n`);
    expect(await unlinkedShots(repo, at, DIRECTORY, body)).toEqual([]);
    const none = cleared([]);
    const plain = await bodyRecords(none.repo, none.head, DIRECTORY);
    expect(plain.shots).toBeNull();
    expect(pullRequestBody(plain, back)).not.toContain(SHOTS_OPEN);
  });

  it("gives no link of the section to the body's limit, in a new body and in one it rewrites: the parts below it give way, and every link stays (S10)", async () => {
    const { repo, head: at } = cleared([BOARD, VIEW]);
    const records = await bodyRecords(repo, at, DIRECTORY);
    const back = composeBack(await backRecords(repo, join(repo, DIRECTORY), at, null), [], 0);
    const least = pullRequestBody(records, back, 10);
    expect(least).toBe(`${[inspectionSection(records), backSection(back, DIRECTORY), sectionAt(at, DIRECTORY, [BOARD, VIEW]), `## What changed\n\n\`${DIRECTORY}/changelog.md\` holds this part.`].join("\n\n")}\n`);
    expect(await unlinkedShots(repo, at, DIRECTORY, least)).toEqual([]);
    const rewritten = withBackSection(withShotsSection(withInspectionSection("A person's line.\n", inspectionSection(records)), records.shots), back, DIRECTORY, 10);
    expect(await unlinkedShots(repo, at, DIRECTORY, rewritten)).toEqual([]);
  });
});

describe("the body the chain command writes", () => {
  it("writes the section of the screenshots' links after the two others, and the path's section last, into the file of the chain command's `body`, and refuses, naming the file, and writes no file where the body's count refuses one (S9, S11)", async () => {
    const on = await commandOn(cleanups);
    await on.said(["start"]);
    const shot = `${COMMAND_DIRECTORY}/screenshots/the greeting.png`;
    write(on.repo, shot, "a greeting\n");
    commitAll(on.repo, "chore: take the greeting's screenshot");
    const round = await on.said(["owed"]);
    await on.said(["round", on.answer("round-1.md", clean(givenRound(readFileSync(round.prompt ?? "", "utf8"))))]);
    await on.said(["gate"]);
    const inspection = await on.said(["owed"]);
    await on.said(["inspect", on.answer("inspection-1.md", runSection(givenInspection(readFileSync(inspection.prompt ?? "", "utf8")))), "--inspected-by", "agent-inspector", "--model", "owl-large"]);
    const file = join(on.runDir, "chain", "1795388700-greet", "pull-request-body.md");
    dropping.last = true;
    expect(await on.run(["body"])).toEqual({ code: 1, out: "", err: `The body leaves a screenshot the work item committed without its link: it holds no link to \`${shot}\`, so Owlery writes no body.\n` });
    expect(existsSync(file)).toBe(false);
    dropping.last = false;
    const { body } = await on.said<{ body: string }>(["body"]);
    expect(body).toBe(file);
    const at = head(on.repo);
    const records = await bodyRecords(on.repo, at, COMMAND_DIRECTORY);
    const back = composeBack(await backRecords(on.repo, join(on.repo, COMMAND_DIRECTORY), at, null), [], 0);
    // The path of the work stands last, read at the head against the base the pane names (#724, H4).
    const path = pathSection(await readWorkPath({ branch: COMMAND_BRANCH, baseBranch: "main", baseCommit: null }, { folder: on.repo, directory: join(on.repo, COMMAND_DIRECTORY) }));
    expect(path).toContain("<summary>The path of this work: 1 review, no problem found, inspection cleared</summary>");
    expect(readFileSync(file, "utf8")).toBe(`${[inspectionSection(records), backSection(back, COMMAND_DIRECTORY), sectionAt(at, COMMAND_DIRECTORY, [shot]), path].join("\n\n")}\n`);
  });
});
