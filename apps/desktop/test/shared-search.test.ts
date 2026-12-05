// layer: process
// The search of GitHub for repositories that carry the mark
// (`src/daemon/shared-search.ts`): the reading of the person's words into
// `gh`'s query, the reader of what `gh search repos` prints, empty and with
// results, called with text, the listing for a repository with its own left
// out and the bound, and the call on a stand-in for `gh` that notes its
// arguments (acceptance row 1 of #793). No case reaches GitHub.
import { afterEach, describe, expect, it } from "vitest";
import { MARK_TOPIC } from "../src/daemon/publish-mark";
import { RESULTS_LISTED, SEARCH_FIELDS, foundOf, listedFor, queryOf, searchShared } from "../src/daemon/shared-search";
import { githubStandIn } from "./github-stand-in";
import { temporaryRepository } from "./repositories";

const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

/** One repository as `gh search repos --json` with `SEARCH_FIELDS` prints it. */
const printed = (fullName: string, more: Record<string, unknown> = {}) => ({ fullName, description: `The workflows of ${fullName}`, stargazersCount: 3, pushedAt: "2026-12-04T10:00:00Z", isArchived: false, ...more });

/** A repository as the search lists it. */
const listed = (fullName: string) => ({ repository: fullName, address: `https://github.com/${fullName}`, description: `The workflows of ${fullName}`, stars: 3, pushedAt: "2026-12-04T10:00:00Z", archived: false });

describe("the reading of a search", () => {
  it("passes the person's words to gh one argument each, a run in double quotes as one phrase without its quotes, and a qualifier, OR and a word that opens with a hyphen as typed", () => {
    expect(queryOf("")).toEqual([]);
    expect(queryOf("   ")).toEqual([]);
    expect(queryOf("review  chain")).toEqual(["review", "chain"]);
    expect(queryOf('"code review" OR inspector -topic:demo user:someone')).toEqual(["code review", "OR", "inspector", "-topic:demo", "user:someone"]);
    expect(queryOf('""')).toEqual([]);
  });

  it("reads each repository in gh's order with its name, address, description, stars, last push and whether it is archived, an empty list as none, and refuses a text that is no list or a repository with no owner and name", () => {
    expect(foundOf("[]")).toEqual([]);
    expect(foundOf(JSON.stringify([printed("someone/flows"), printed("team/old", { description: "", stargazersCount: 0, isArchived: true })]))).toEqual([
      listed("someone/flows"),
      { repository: "team/old", address: "https://github.com/team/old", description: null, stars: 0, pushedAt: "2026-12-04T10:00:00Z", archived: true },
    ]);
    expect(() => foundOf("To get started with GitHub CLI")).toThrow("gh search repos printed no list Owlery reads");
    expect(() => foundOf(JSON.stringify([{ description: "x" }]))).toThrow("gh search repos printed a repository with no owner and name");
    expect(() => foundOf(JSON.stringify([printed("no-slash")]))).toThrow("gh search repos printed a repository with no owner and name");
  });

  it("leaves out the repository the dialog is open on, whatever the case of its name, lists the bound at most, and says GitHub holds more only where others than it pass the bound", () => {
    const found = [listed("someone/flows"), listed("Me/Mine"), listed("team/more")];
    expect(listedFor(found, "https://github.com/me/mine")).toEqual({ found: [listed("someone/flows"), listed("team/more")], cut: false });
    expect(listedFor(found, null)).toEqual({ found, cut: false });
    const many = Array.from({ length: RESULTS_LISTED + 2 }, (_, at) => listed(`o/r${String(at)}`));
    expect(listedFor(many.slice(0, RESULTS_LISTED), null).cut).toBe(false);
    expect(listedFor(many.slice(0, RESULTS_LISTED + 1), null)).toEqual({ found: many.slice(0, RESULTS_LISTED), cut: true });
    // GitHub gave the bound and one more, the one more being the repository left out: nothing beyond the bound is left.
    expect(listedFor(many.slice(0, RESULTS_LISTED + 1), many[3]?.address ?? null)).toEqual({ found: many.slice(0, RESULTS_LISTED + 1).filter((_, at) => at !== 3), cut: false });
    expect(listedFor(many, many[3]?.address ?? null).cut).toBe(true);
  });
});

describe("the call of gh search repos", () => {
  it("asks gh for the repositories that carry the mark, ordered by the last push, newest first, two more than the bound, with the person's words after --, and reads what it prints", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const gh = githubStandIn(made.base, made.repo);
    gh.answer("search repos", { out: JSON.stringify([printed("someone/flows")]) });
    expect(await searchShared(gh.cli(), '"code review" -topic:demo')).toEqual([listed("someone/flows")]);
    expect(await searchShared(gh.cli(), "")).toEqual([listed("someone/flows")]);
    const asked = `search repos --topic ${MARK_TOPIC} --sort updated --order desc --limit ${String(RESULTS_LISTED + 2)} --json ${SEARCH_FIELDS} --`;
    expect(gh.calls()).toEqual([`${asked} code review -topic:demo`, asked]);
    expect(MARK_TOPIC).toBe("owlery-workflow");
  });
});
