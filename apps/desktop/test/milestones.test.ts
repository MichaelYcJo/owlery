// layer: process
// The reach to a repository's milestones through the person's `gh`
// (`src/daemon/milestones.ts`): the reader of GitHub's answer, called with
// text, and the calls, run on a stand-in for `gh` in a temporary repository,
// which list the open milestones and a milestone's issues, read a
// milestone's issues open and closed by its number, find one by its
// title over every page, make one, read one by its number, change its
// description, rename one with its description and set one on an issue, and say each failure in one sentence. No case reaches GitHub (#919,
// `frame/design.md` A2, A7 and H4, #1238's S7 to S9 and H2, and #1673's M1).
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { ISSUES_LISTED, LIST_FIELDS, issuesOf } from "../src/daemon/issues";
import { ISSUES_ENDPOINT, MILESTONES_ENDPOINT, MILESTONES_PAGE, describeMilestone, issueMilestone, issueMilestoneOf, listMilestoneIssues, listMilestones, makeMilestone, milestoneIssuesOf, milestoneOf, milestoneTitled, milestonesOf, readMilestone, readMilestoneIssues, renameMilestone, setIssueMilestone } from "../src/daemon/milestones";
import { temporaryRepository } from "./repositories";
import { standIn } from "./stand-ins";

const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

/** The reason a promise was refused with, or the text "fulfilled". */
async function refusal(promise: Promise<unknown>): Promise<string> {
  try {
    await promise;
    return "fulfilled";
  } catch (error) {
    return error instanceof Error ? error.message : String(error);
  }
}

/** A milestone as GitHub's REST answer gives one, with the fields Owlery does not read beside those it reads. */
const rest = (number: number, title: string, state = "open", description: string | null = `About ${title}.`) => ({ url: `https://api.github.com/repos/owner/project/milestones/${String(number)}`, html_url: `https://github.com/owner/project/milestone/${String(number)}`, number, title, description, open_issues: number * 2, closed_issues: 1, state, due_on: null });
const READ_33 = { number: 33, title: "release: 0.8.0", description: "About release: 0.8.0.", openIssues: 66, url: "https://github.com/owner/project/milestone/33", state: "open" };

describe("the reader of GitHub's milestones", () => {
  it("reads a milestone's number, title, description, count of open issues, address and state, and an empty description where GitHub gives none", () => {
    expect(milestoneOf(rest(33, "release: 0.8.0"))).toEqual(READ_33);
    expect(milestoneOf(rest(4, "Goal", "closed", null))).toEqual({ number: 4, title: "Goal", description: "", openIssues: 8, url: "https://github.com/owner/project/milestone/4", state: "closed" });
  });

  it("reads no milestone that lacks a number, a title, an address, a count of open issues or a state of GitHub's two", () => {
    const whole = rest(4, "Goal");
    const broken = [{ ...whole, number: "4" }, { ...whole, title: null }, { ...whole, html_url: undefined }, { ...whole, open_issues: "8" }, { ...whole, state: "all" }, [whole], null];
    expect(broken.map(milestoneOf)).toEqual(broken.map(() => null));
  });

  it("reads a list of milestones in GitHub's order, and throws a sentence for text that is no list or holds a milestone it cannot read", () => {
    expect(milestonesOf(JSON.stringify([rest(33, "release: 0.8.0"), rest(4, "Goal")])).map((milestone) => milestone.number)).toEqual([33, 4]);
    expect(() => milestonesOf("{ not json")).toThrow("gh api printed no list of milestones Owlery reads");
    expect(() => milestonesOf(JSON.stringify(rest(4, "Goal")))).toThrow("gh api printed no list of milestones Owlery reads");
    expect(() => milestonesOf(JSON.stringify([rest(4, "Goal"), { number: 5 }]))).toThrow("gh api printed a milestone with no number, title, address, count of open issues or state");
  });
});

describe("the reader of a milestone's issues (#1238)", () => {
  /** An issue as GitHub's REST list of a repository's issues gives one, with fields Owlery does not read beside those it reads; `pull` makes it a pull request, as that list gives one. */
  const issue = (number: number, state: string, pull = false) => ({ url: `https://api.github.com/repos/owner/project/issues/${String(number)}`, html_url: `https://github.com/owner/project/issues/${String(number)}`, number, title: `Issue ${String(number)}`, state, labels: [], milestone: { number: 47 }, ...(pull ? { pull_request: { url: "" } } : {}) });
  const shown = (number: number) => ({ number, title: `Issue ${String(number)}`, url: `https://github.com/owner/project/issues/${String(number)}` });

  it("reads the open issues and the closed ones apart, each by rising number whatever order GitHub gave, and leaves each pull request out (S8)", () => {
    expect(milestoneIssuesOf(JSON.stringify([issue(12, "closed"), issue(9, "open"), issue(15, "open", true), issue(3, "open"), issue(5, "closed"), { number: "x", pull_request: {} }]))).toEqual({ open: [shown(3), shown(9)], closed: [shown(5), shown(12)], cut: false });
    expect(milestoneIssuesOf("[]")).toEqual({ open: [], closed: [], cut: false });
  });

  it("says the reading is cut where the answer holds as many entries as the read asks for, its pull requests counted, and not where it holds one fewer (S9, H2)", () => {
    const entries = (count: number) => Array.from({ length: count }, (_, at) => issue(at + 1, "open", at === 0));
    const full = milestoneIssuesOf(JSON.stringify(entries(MILESTONES_PAGE)));
    expect(full.cut).toBe(true);
    expect(full.open).toHaveLength(MILESTONES_PAGE - 1);
    expect(milestoneIssuesOf(JSON.stringify(entries(MILESTONES_PAGE - 1))).cut).toBe(false);
  });

  it("throws a sentence for text that is no list, and for an entry with no whole number, no title, no address or a state that is neither open nor closed (S8)", () => {
    expect(() => milestoneIssuesOf("{ not json")).toThrow("gh api printed no list of issues Owlery reads");
    expect(() => milestoneIssuesOf(JSON.stringify(issue(3, "open")))).toThrow("gh api printed no list of issues Owlery reads");
    const whole = issue(3, "open");
    for (const broken of [{ ...whole, number: "3" }, { ...whole, number: 2.5 }, { ...whole, number: 0 }, { ...whole, title: null }, { ...whole, html_url: undefined }, { ...whole, state: "all" }, null, [whole]]) expect(() => milestoneIssuesOf(JSON.stringify([whole, broken]))).toThrow("gh api printed an issue with no number, title, address or state");
  });
});

describe("the calls of gh for milestones", () => {
  /** A temporary repository and a stand-in for `gh` in it that notes its arguments, one call to a line, prints the text `pages` holds for a call that asks for that page, `out` for every other call, writes `err` and exits with `exit`. */
  function calling(answer: { out?: string; pages?: Record<number, string>; err?: string; exit?: number }) {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const gh = join(made.base, "gh");
    const noted = join(made.base, "gh-calls.txt");
    writeFileSync(join(made.base, "out"), answer.out ?? "");
    writeFileSync(join(made.base, "err"), answer.err ?? "");
    const pages = Object.entries(answer.pages ?? {}).map(([at, text]) => {
      writeFileSync(join(made.base, `page-${at}`), text);
      return `*"&page=${at}") cat '${join(made.base, `page-${at}`)}' ;;`;
    });
    standIn(gh, [`printf '%s\\n' "$*" >> '${noted}'`, `case "$*" in ${pages.join(" ")} *) cat '${join(made.base, "out")}' ;; esac`, `cat '${join(made.base, "err")}' >&2`, `exit ${String(answer.exit ?? 0)}`].join("\n"));
    return { ...made, cli: { gh: [gh] as [string], env: { PATH: process.env.PATH ?? "/usr/bin:/bin" }, cwd: made.repo, limitMs: 20_000 }, calls: () => (existsSync(noted) ? readFileSync(noted, "utf8").split("\n").filter((line) => line !== "") : []) };
  }

  it("lists the open milestones through gh api in the repository's folder, one page at most, as the dialog lists them, and says the list is cut where it holds a whole page (A2)", async () => {
    const { cli, calls } = calling({ pages: { 1: JSON.stringify([rest(33, "release: 0.8.0"), rest(4, "Goal")]) } });
    expect(await listMilestones(cli)).toEqual({ milestones: [{ number: 33, title: "release: 0.8.0", description: "About release: 0.8.0.", openIssues: 66, url: "https://github.com/owner/project/milestone/33" }, { number: 4, title: "Goal", description: "About Goal.", openIssues: 8, url: "https://github.com/owner/project/milestone/4" }], cut: false });
    expect(calls()).toEqual([`api ${MILESTONES_ENDPOINT}?state=open&per_page=${String(MILESTONES_PAGE)}&page=1`]);
    const full = calling({ pages: { 1: JSON.stringify(Array.from({ length: MILESTONES_PAGE }, (_, at) => rest(at + 1, `Goal ${String(at + 1)}`))) } });
    expect((await listMilestones(full.cli)).cut).toBe(true);
  });

  it("finds the milestone of a title among the open and the closed ones, reading the next page only where a page is whole and holds none of that title, and finds none after a page that is not whole (A7, A8)", async () => {
    const first = JSON.stringify(Array.from({ length: MILESTONES_PAGE }, (_, at) => rest(at + 100, `Goal ${String(at)}`)));
    const found = calling({ pages: { 1: first, 2: JSON.stringify([rest(7, "release: 0.7.0", "closed"), rest(33, "release: 0.8.0")]) } });
    expect(await milestoneTitled(found.cli, "release: 0.8.0")).toEqual(READ_33);
    expect(await milestoneTitled(found.cli, "release: 0.7.0")).toMatchObject({ number: 7, state: "closed" });
    expect(found.calls()).toEqual([1, 2, 1, 2].map((at) => `api ${MILESTONES_ENDPOINT}?state=all&per_page=${String(MILESTONES_PAGE)}&page=${String(at)}`));
    const none = calling({ pages: { 1: first, 2: JSON.stringify([rest(7, "release: 0.7.0", "closed")]), 3: JSON.stringify([rest(33, "release: 0.8.0")]) } });
    expect(await milestoneTitled(none.cli, "release: 0.8.0")).toBeNull();
    expect(none.calls()).toHaveLength(2);
    const early = calling({ pages: { 1: JSON.stringify([rest(33, "release: 0.8.0")]) } });
    expect(await milestoneTitled(early.cli, "release: 0.8.0")).toEqual(READ_33);
    expect(early.calls()).toHaveLength(1);
  });

  it("lists a milestone's open issues by its number, as many as the form's list asks for at most, as the form lists issues, and says the list is cut where it holds that many (A2)", async () => {
    const listed = JSON.stringify([{ number: 919, title: "Open a release", url: "https://github.com/owner/project/issues/919", labels: [], assignees: [], updatedAt: "2026-12-14T00:00:00Z" }]);
    const { cli, calls } = calling({ out: listed });
    expect(await listMilestoneIssues(cli, 33)).toEqual({ issues: issuesOf(listed), cut: false });
    expect(calls()).toEqual([`issue list --milestone 33 --state open --limit ${String(ISSUES_LISTED)} --json ${LIST_FIELDS}`]);
    const many = Array.from({ length: ISSUES_LISTED }, (_, at) => ({ number: at + 1, title: `Issue ${String(at + 1)}`, url: `https://github.com/owner/project/issues/${String(at + 1)}` }));
    expect((await listMilestoneIssues(calling({ out: JSON.stringify(many) }).cli, 33)).cut).toBe(true);
  });

  it("reads a milestone's issues open and closed by its number with one call of gh api, as many as a page holds (S3, H2)", async () => {
    const { cli, calls } = calling({ out: JSON.stringify([{ number: 9, title: "Follow the milestone", html_url: "https://github.com/owner/project/issues/9", state: "open" }]) });
    expect(await readMilestoneIssues(cli, 47)).toEqual({ open: [{ number: 9, title: "Follow the milestone", url: "https://github.com/owner/project/issues/9" }], closed: [], cut: false });
    expect(calls()).toEqual([`api ${ISSUES_ENDPOINT}?milestone=47&state=all&per_page=${String(MILESTONES_PAGE)}`]);
  });

  it("makes a milestone with its title and description, changes a milestone's description by its number, and gives each as GitHub answered (H4)", async () => {
    const { cli, calls } = calling({ out: JSON.stringify(rest(33, "release: 0.8.0")) });
    const description = "Track 1: #919.\n\nOwlery opened release 0.8.0 from these issues.";
    expect(await makeMilestone(cli, "release: 0.8.0", description)).toEqual(READ_33);
    expect(await describeMilestone(cli, 33, description)).toEqual(READ_33);
    // The stand-in notes each call's arguments joined by spaces, so the description's blank line splits its note into lines.
    expect(calls()).toEqual([`api ${MILESTONES_ENDPOINT} -X POST -f title=release: 0.8.0 -f description=Track 1: #919.`, "Owlery opened release 0.8.0 from these issues.", `api ${MILESTONES_ENDPOINT}/33 -X PATCH -f description=Track 1: #919.`, "Owlery opened release 0.8.0 from these issues."]);
    expect(await refusal(makeMilestone(calling({ out: "[]" }).cli, "release: 0.8.0", ""))).toBe("gh api printed no milestone Owlery reads");
  });

  it("reads one milestone by its number with its description, as a take-on reads it before it adds its lines (#1238, H5)", async () => {
    const { cli, calls } = calling({ out: JSON.stringify(rest(33, "release: 0.8.0")) });
    expect(await readMilestone(cli, 33, "hand the issue over again")).toEqual(READ_33);
    expect(calls()).toEqual([`api ${MILESTONES_ENDPOINT}/33`]);
    expect(await refusal(readMilestone(calling({ out: "[]" }).cli, 33, "hand the issue over again"))).toBe("gh api printed no milestone Owlery reads");
  });

  it("renames a milestone by its number and sets its description in one call, gives it as GitHub answered, and says a failure with what the close does after the login (#1673, M1)", async () => {
    const { cli, calls } = calling({ out: JSON.stringify(rest(33, "release: 0.9.0")) });
    expect(await renameMilestone(cli, 33, "release: 0.9.0", "About.\n\nRenamed.")).toMatchObject({ number: 33, title: "release: 0.9.0" });
    // The stand-in notes each call's arguments joined by spaces, so the description's blank line splits its note into lines.
    expect(calls()).toEqual([`api ${MILESTONES_ENDPOINT}/33 -X PATCH -f title=release: 0.9.0 -f description=About.`, "Renamed."]);
    expect(await refusal(renameMilestone(calling({ out: "[]" }).cli, 33, "release: 0.9.0", ""))).toBe("gh api printed no milestone Owlery reads");
    const out = calling({ err: "To get started with GitHub CLI, please run:  gh auth login\n", exit: 4 });
    expect(await refusal(renameMilestone(out.cli, 33, "release: 0.9.0", ""))).toBe("gh is not logged in to GitHub, so Owlery cannot rename the release's milestone: run `gh auth login` in a terminal, then wait for the close's next read");
  });

  it("reads the number of the milestone an issue stands in through gh issue view, and none where it stands in none, and throws a sentence for an answer it cannot read (A7)", async () => {
    const { cli, calls } = calling({ out: JSON.stringify({ milestone: { number: 33, title: "release: 0.8.0", description: "", dueOn: null } }) });
    expect(await issueMilestone(cli, 919)).toBe(33);
    expect(calls()).toEqual(["issue view 919 --json milestone"]);
    expect(issueMilestoneOf(JSON.stringify({ milestone: null }))).toBeNull();
    expect(() => issueMilestoneOf(JSON.stringify({ number: 919 }))).toThrow("gh issue view printed no milestone Owlery reads");
    expect(() => issueMilestoneOf(JSON.stringify({ milestone: { title: "release: 0.8.0" } }))).toThrow("gh issue view printed a milestone with no number");
  });

  it("sets a milestone on an issue by the milestone's title through gh issue edit, and on nothing else (H4)", async () => {
    const { cli, calls } = calling({ out: "https://github.com/owner/project/issues/919\n" });
    await setIssueMilestone(cli, 919, "release: 0.8.0");
    expect(calls()).toEqual(["issue edit 919 --milestone release: 0.8.0"]);
  });

  it("says that gh is not logged in where it exits with 4, with what the person does after, and passes gh's first line for any other failure", async () => {
    const out = calling({ err: "To get started with GitHub CLI, please run:  gh auth login\n", exit: 4 });
    expect(await refusal(listMilestones(out.cli))).toBe("gh is not logged in to GitHub, so Owlery cannot list the milestones: run `gh auth login` in a terminal, then open the dialog again");
    expect(await refusal(listMilestoneIssues(out.cli, 33))).toBe("gh is not logged in to GitHub, so Owlery cannot list the milestone's issues: run `gh auth login` in a terminal, then pick the milestone again");
    expect(await refusal(makeMilestone(out.cli, "release: 0.8.0", ""))).toBe("gh is not logged in to GitHub, so Owlery cannot make the release's milestone: run `gh auth login` in a terminal, then continue the release");
    expect(await refusal(describeMilestone(out.cli, 33, ""))).toBe("gh is not logged in to GitHub, so Owlery cannot add to the milestone's description: run `gh auth login` in a terminal, then continue the release");
    expect(await refusal(setIssueMilestone(out.cli, 919, "release: 0.8.0"))).toBe("gh is not logged in to GitHub, so Owlery cannot move the issue into the release's milestone: run `gh auth login` in a terminal, then continue the release");
    expect(await refusal(readMilestoneIssues(out.cli, 47))).toBe("gh is not logged in to GitHub, so Owlery cannot read the issues of the release's milestone: run `gh auth login` in a terminal, then read again");
    // A take-on names what the person does after the login (#1238).
    expect(await refusal(readMilestone(out.cli, 33, "hand the issue over again"))).toBe("gh is not logged in to GitHub, so Owlery cannot read the release's milestone: run `gh auth login` in a terminal, then hand the issue over again");
    expect(await refusal(describeMilestone(out.cli, 33, "", "hand the issue over again"))).toBe("gh is not logged in to GitHub, so Owlery cannot add to the milestone's description: run `gh auth login` in a terminal, then hand the issue over again");
    expect(await refusal(issueMilestone(out.cli, 919))).toBe("gh is not logged in to GitHub, so Owlery cannot read the issue's milestone: run `gh auth login` in a terminal, then continue the release");
    expect(await refusal(issueMilestone(out.cli, 919, "hand the issue over again"))).toBe("gh is not logged in to GitHub, so Owlery cannot read the issue's milestone: run `gh auth login` in a terminal, then hand the issue over again");
    const said = "gh: Validation Failed (HTTP 422)";
    const failed = calling({ err: `${said}\n`, exit: 1 });
    expect(await refusal(makeMilestone(failed.cli, "release: 0.8.0", ""))).toBe(`gh api ${MILESTONES_ENDPOINT} exited with code 1: ${said}`);
    expect(await refusal(setIssueMilestone(failed.cli, 919, "release: 0.8.0"))).toBe(`gh issue edit exited with code 1: ${said}`);
    // A milestone deleted on GitHub is refused by its number with this line (#1238, `frame/design.md` G2), and the read says it (S7).
    expect(await refusal(readMilestoneIssues(failed.cli, 99999))).toBe(`gh api ${ISSUES_ENDPOINT}?milestone=99999&state=all&per_page=${String(MILESTONES_PAGE)} exited with code 1: ${said}`);
  });
});
