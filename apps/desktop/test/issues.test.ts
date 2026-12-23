// layer: process
// The reach to a repository's issues through the person's `gh`
// (`src/daemon/issues.ts`): the calls, the list, the search and the reads,
// run on a stand-in for `gh` in a temporary repository, which say each
// failure in one sentence the person can act on. No case reaches GitHub. The
// readers of what `gh issue list` and `gh issue view` print, each called with
// text, are `issues-text.test.ts`'s.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { ISSUES_LISTED, LIST_FIELDS, PICKED_FIELDS, PROPOSED_FIELDS, VIEW_FIELDS, issuesOf, listIssues, readIssue, readOpenIssue, readPickedIssue, readProposedIssue, searchIssues } from "../src/daemon/issues";
import { git, temporaryRepository } from "./repositories";
import { standIn } from "./stand-ins";
import { until } from "./waits";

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

const REPOSITORY = "https://github.com/owner/project";
const URL = `${REPOSITORY}/issues/7`;
const LISTED = JSON.stringify([
  { number: 7, title: "Start from an issue", url: URL, labels: [{ name: "enhancement", color: "a2eeef" }], assignees: [{ login: "owner", name: "Owner" }], updatedAt: "2026-11-28T00:00:00Z" },
  { number: 5, title: "An older one", url: "https://github.com/owner/project/issues/5", labels: [], assignees: [], updatedAt: "2026-11-01T00:00:00Z" },
]);
const VIEWED = { number: 7, title: "Start from an issue", url: URL, state: "OPEN", labels: [], assignees: [], updatedAt: "2026-11-28T00:00:00Z" };

describe("the calls of gh issue", () => {
  /** A temporary repository and a stand-in for `gh` in it that notes its arguments, prints `out`, or `mine` for a call that asks for the issues assigned to the person where it is given, writes `err` and exits with `exit`. */
  function calling(answer: { out?: string; mine?: string; err?: string; exit?: number; sleep?: number }, limitMs = 20_000) {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const gh = join(made.base, "gh");
    const noted = join(made.base, "gh-calls.txt");
    writeFileSync(join(made.base, "out"), answer.out ?? "");
    writeFileSync(join(made.base, "err"), answer.err ?? "");
    writeFileSync(join(made.base, "mine"), answer.mine ?? answer.out ?? "");
    standIn(gh, [`printf '%s\\n' "$*" >> '${noted}'`, answer.sleep === undefined ? "" : `sleep ${String(answer.sleep)}`, `case "$*" in *"--assignee @me"*) cat '${join(made.base, "mine")}' ;; *) cat '${join(made.base, "out")}' ;; esac`, `cat '${join(made.base, "err")}' >&2`, `exit ${String(answer.exit ?? 0)}`].join("\n"));
    return { ...made, cli: { gh: [gh] as [string], env: { PATH: process.env.PATH ?? "/usr/bin:/bin" }, cwd: made.repo, limitMs }, calls: () => (existsSync(noted) ? readFileSync(noted, "utf8").split("\n").filter((line) => line !== "") : []) };
  }

  it("lists the newest open issues and, apart from them, the open issues assigned to the person, as many as it asks for at most in each, in the repository's folder, and says the newest are cut where they hold that many (Q1)", async () => {
    const mine = JSON.stringify([JSON.parse(LISTED)[1]]);
    const { cli, calls } = calling({ out: LISTED, mine });
    expect(await listIssues(cli)).toEqual({ issues: issuesOf(LISTED), assigned: issuesOf(mine), cut: false });
    // The two calls run at once, so they are noted in either order.
    expect(calls().sort()).toEqual([`issue list --state open --assignee @me --limit ${String(ISSUES_LISTED)} --json ${LIST_FIELDS}`, `issue list --state open --limit ${String(ISSUES_LISTED)} --json ${LIST_FIELDS}`]);
    expect((await listIssues(calling({ out: LISTED, mine: "[]" }).cli)).assigned).toEqual([]);
    const many = Array.from({ length: ISSUES_LISTED }, (_, index) => ({ number: index + 1, title: `Issue ${String(index + 1)}`, url: `https://github.com/owner/project/issues/${String(index + 1)}` }));
    const full = calling({ out: JSON.stringify(many) });
    expect((await listIssues(full.cli)).cut).toBe(true);
  });

  it("searches the open issues for the words through gh's search, as many as a list asks for at most, in the repository's folder and in gh's order, with each issue's state, and says the answer is cut where it holds that many", async () => {
    const open = JSON.stringify((JSON.parse(LISTED) as Record<string, unknown>[]).map((entry) => ({ ...entry, state: "OPEN" })));
    const { cli, calls } = calling({ out: open });
    expect(await searchIssues(cli, "start -label:bug")).toEqual({ issues: issuesOf(LISTED), cut: false });
    expect(calls()).toEqual([`issue list --state open --search start -label:bug --limit ${String(ISSUES_LISTED)} --json ${LIST_FIELDS},state`]);
    const many = Array.from({ length: ISSUES_LISTED }, (_, index) => ({ number: index + 1, title: `Issue ${String(index + 1)}`, url: `https://github.com/owner/project/issues/${String(index + 1)}`, state: "OPEN" }));
    expect((await searchIssues(calling({ out: JSON.stringify(many) }).cli, "issue")).cut).toBe(true);
  });

  it("leaves out of a search's answer each issue that is not open, which words such as `x ) OR ( y` reach past gh's `state:open`, and still says the answer is cut where gh gave as many as it asks for (round 1, finding 1)", async () => {
    const entry = (number: number, state: string) => ({ number, title: `Issue ${String(number)}`, url: `https://github.com/owner/project/issues/${String(number)}`, state });
    const answer = [entry(9, "CLOSED"), entry(7, "OPEN"), { ...entry(5, "OPEN"), state: undefined }];
    expect((await searchIssues(calling({ out: JSON.stringify(answer) }).cli, "x ) OR ( y")).issues.map((issue) => issue.number)).toEqual([7]);
    const many = Array.from({ length: ISSUES_LISTED }, (_, index) => entry(index + 1, index === 0 ? "CLOSED" : "OPEN"));
    expect(await searchIssues(calling({ out: JSON.stringify(many) }).cli, "issue")).toMatchObject({ cut: true });
  });

  it("says, for a search, that gh is not logged in where it exits with 4 and that the person types the words again, and passes gh's first line where gh refuses the words", async () => {
    expect(await refusal(searchIssues(calling({ err: "To get started with GitHub CLI, please run:  gh auth login\n", exit: 4 }).cli, "scroll"))).toBe("gh is not logged in to GitHub, so Owlery cannot search the issues: run `gh auth login` in a terminal, then type the words again");
    const said = "cannot use pull request search qualifiers with `gh issue list`; use `gh pr list` instead";
    const made = calling({ err: `${said}\n`, exit: 1 });
    git(made.repo, "remote", "add", "origin", "https://github.com/owner/project.git");
    expect(await refusal(searchIssues(made.cli, "is:pr scroll"))).toBe(`gh issue list exited with code 1: ${said}`);
  });

  it("reads one issue for the form with the form's fields, and the picked issue with its body and comments", async () => {
    const { cli, calls } = calling({ out: JSON.stringify({ ...VIEWED, body: "b", comments: [] }) });
    expect((await readIssue(cli, 7)).number).toBe(7);
    expect((await readPickedIssue(cli, 7)).body).toBe("b");
    expect(calls()).toEqual([`issue view 7 --json ${VIEW_FIELDS}`, `issue view 7 --json ${PICKED_FIELDS}`]);
  });

  it("reads an issue of a release's proposal with the form's fields and its body and no comment, its body empty where gh gives none, and refuses a pull request's number with a sentence of the proposal's (#1237 A2)", async () => {
    const { cli, calls } = calling({ out: JSON.stringify({ ...VIEWED, state: "CLOSED", body: "b" }) });
    expect(await readProposedIssue(cli, 7)).toMatchObject({ number: 7, state: "closed", body: "b" });
    expect(calls()).toEqual([`issue view 7 --json ${PROPOSED_FIELDS}`]);
    expect(PROPOSED_FIELDS).not.toContain("comments");
    expect((await readProposedIssue(calling({ out: JSON.stringify(VIEWED) }).cli, 7)).body).toBe("");
    const pull = calling({ out: JSON.stringify({ ...VIEWED, url: "https://github.com/owner/project/pull/7" }) });
    expect(await refusal(readProposedIssue(pull.cli, 7))).toBe("#7 is a pull request's number, and a release's proposal is given issues");
    expect(await refusal(readProposedIssue(calling({ err: "To get started with GitHub CLI, please run:  gh auth login\n", exit: 4 }).cli, 7))).toBe("gh is not logged in to GitHub, so Owlery cannot read the picked issues: run `gh auth login` in a terminal, then ask for the proposal again");
  });

  it("reads the open issue a decision is carried to, and refuses a pull request's number and a closed issue, naming its title (#139 A4)", async () => {
    const { cli, calls } = calling({ out: JSON.stringify(VIEWED) });
    expect(await readOpenIssue(cli, REPOSITORY, 7)).toMatchObject({ number: 7, title: "Start from an issue", url: URL });
    expect(calls()).toEqual([`issue view 7 --repo ${REPOSITORY} --json ${VIEW_FIELDS}`]);
    expect(await refusal(readOpenIssue(calling({ out: JSON.stringify({ ...VIEWED, url: "https://github.com/owner/project/pull/7" }) }).cli, REPOSITORY, 7))).toBe("#7 is a pull request's number, and a decision is carried to an issue.");
    expect(await refusal(readOpenIssue(calling({ out: JSON.stringify({ ...VIEWED, state: "CLOSED" }) }).cli, REPOSITORY, 7))).toBe('Issue #7, "Start from an issue", is closed, and a decision carried there would wait nowhere: reopen it on GitHub, or open a new one.');
    // GitHub gives an issue that was moved at its new address, with its new number, and a repository's name with its own case.
    for (const url of ["https://github.com/owner/project-2/issues/7", "https://github.com/other/project/issues/3", "https://github.example/owner/project/issues/7"]) expect(await refusal(readOpenIssue(calling({ out: JSON.stringify({ ...VIEWED, number: 3, url }) }).cli, REPOSITORY, 7))).toBe(`GitHub answers #7 at ${url}, outside ${REPOSITORY}, and the record would name another issue by that number.`);
    expect((await readOpenIssue(calling({ out: JSON.stringify(VIEWED) }).cli, "https://github.com/Owner/Project", 7)).url).toBe(URL);
  });

  it("says that gh is not logged in where it exits with 4, whatever it printed, and names what to run", async () => {
    const { cli } = calling({ err: "To get started with GitHub CLI, please run:  gh auth login\n", exit: 4 });
    expect(await refusal(listIssues(cli))).toBe("gh is not logged in to GitHub, so Owlery cannot list the issues: run `gh auth login` in a terminal, then list again");
    expect(await refusal(readPickedIssue(cli, 7))).toBe("gh is not logged in to GitHub, so Owlery cannot read the issue: run `gh auth login` in a terminal, then create the work item again");
  });

  it("says that the repository has no remote where gh fails and git remote prints nothing, and passes gh's first line where the repository has a remote", async () => {
    const said = "none of the git remotes configured for this repository point to a known GitHub host. To tell gh about a new GitHub host, please use `gh auth login`";
    const made = calling({ err: `${said}\n`, exit: 1 });
    expect(await refusal(listIssues(made.cli))).toBe("the repository has no remote, so it has no issue on GitHub to pick");
    git(made.repo, "remote", "add", "origin", "https://gitlab.com/owner/project.git");
    expect(await refusal(listIssues(made.cli))).toBe(`gh issue list exited with code 1: ${said}`);
    expect(await refusal(readIssue(made.cli, 99999))).toBe(`gh issue view exited with code 1: ${said}`);
  });

  it("says that gh ran past its limit, and stops it", async () => {
    const { cli } = calling({ sleep: 30 }, 1500);
    expect(await refusal(listIssues(cli))).toBe("gh issue list did not end within 1.5 seconds and was stopped");
  });

  it("ends a read under way where the caller's signal fires, and starts none once it has fired, as the daemon's close ends a creation's read of its issue", async () => {
    const { cli, calls } = calling({ sleep: 30, out: JSON.stringify({ ...VIEWED, body: "b", comments: [] }) });
    const ending = new AbortController();
    const reading = refusal(readPickedIssue({ ...cli, ended: ending.signal }, 7));
    await until(() => (calls().length === 1 ? true : undefined), "the call of gh", { read: calls });
    ending.abort();
    // A read the signal did not end would end at the call's limit, with a refusal that names the limit.
    expect(await reading).toBe("the signal SIGTERM ended gh issue view");
    expect(await refusal(readPickedIssue({ ...cli, ended: ending.signal }, 7))).toBe("gh issue view did not start: it was ended before it started");
    expect(calls()).toHaveLength(1);
  });
});
