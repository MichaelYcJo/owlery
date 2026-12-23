// layer: process
// The opening of an issue through the person's `gh`
// (`src/daemon/issue-opening.ts`, issue #139): what is refused before `gh`
// starts, the call it makes, the address it reads, and what it says where
// `gh` printed none. `gh` is a stand-in, and no case reaches GitHub.
import { afterEach, describe, expect, it } from "vitest";
import { BODY_LIMIT, TITLE_LIMIT } from "../src/daemon/github";
import { issueToOpen, openIssue, openedOf } from "../src/daemon/issue-opening";
import { type GhAnswer, githubStandIn } from "./github-stand-in";
import { temporaryRepository } from "./repositories";

const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

const REPOSITORY = "https://github.com/owner/project";
const URL = `${REPOSITORY}/issues/12`;
const LOOK = "read the repository's issues on GitHub before you press again, and where the issue stands there, carry to its number.";

/** A stand-in `gh` that answers the opening of an issue so. */
function opening(answer: GhAnswer) {
  const { base, repo, remove } = temporaryRepository();
  cleanups.push(remove);
  const gh = githubStandIn(base, repo);
  gh.answer("issue create", answer);
  return gh;
}

describe("an issue to open", () => {
  it("has a title without the white space at its ends, and is refused with an empty title, and with a title or a body longer than GitHub takes", () => {
    expect(issueToOpen({ title: "  A title \n", body: " a body \n" })).toEqual({ title: "A title", body: " a body \n" });
    expect(() => issueToOpen({ title: " \n", body: "b" })).toThrow("An issue is opened with a title, and this one is empty.");
    const most = { title: "😀".repeat(TITLE_LIMIT), body: "b".repeat(BODY_LIMIT) };
    expect(issueToOpen(most)).toEqual(most);
    expect(() => issueToOpen({ ...most, title: `${most.title}x` })).toThrow("The title holds 257 characters, and GitHub takes 256 at most, so Owlery opened no issue: shorten it and press again.");
    expect(() => issueToOpen({ ...most, body: `${most.body}x` })).toThrow("The body holds 65537 characters, and GitHub takes 65536 at most, so Owlery opened no issue: shorten it and press again.");
  });

  it("is read from the address gh printed on a line of its own, and from nothing else", () => {
    expect(openedOf(`${URL}\n`)).toEqual({ number: 12, url: URL });
    expect(openedOf(`https://example.com/owner/project/issues/3\n${URL}\n`)?.number).toBe(12);
    for (const printed of ["", "[]", "https://github.com/owner/project/pull/12\n", `see ${URL}\n`, `${URL} for more\n`, "https://github.com/owner/project/issues/0\n"]) expect(openedOf(printed), printed).toBeNull();
  });
});

describe("the opening of an issue", () => {
  it("is one call of gh, which names the repository, with the title as one argument and the body on its standard input, and gives the issue's number and address (A3)", async () => {
    const gh = opening({ out: `${URL}\n` });
    expect(await openIssue(gh.cli(), REPOSITORY, { title: "--web `x`", body: "# Body\n\n```\n@name\n```" })).toEqual({ number: 12, title: "--web `x`", url: URL });
    expect([gh.calls(), gh.issueBody()]).toEqual([["issue create --repo https://github.com/owner/project --title --web `x` --body-file -"], "# Body\n\n```\n@name\n```"]);
  });

  it("gives the issue whose address gh printed where gh then failed or was ended at its limit (A8)", async () => {
    expect((await openIssue(opening({ out: `${URL}\n`, err: "a later step failed\n", exit: 1 }).cli(), REPOSITORY, { title: "t", body: "" })).number).toBe(12);
    const { cli } = opening({});
    // A `gh` that prints the address and then does not end.
    const stuck = { ...cli(1500), gh: ["/bin/sh", "-c", `echo ${URL}; exec sleep 30`] as [string, ...string[]] };
    expect((await openIssue(stuck, REPOSITORY, { title: "t", body: "" })).number).toBe(12);
  });

  it("says why it opened none: gh is not logged in, gh's own words, and a gh that did not start, and marks the one end of these where GitHub may hold the issue (A6)", async () => {
    const refusal = (cli: Parameters<typeof openIssue>[0]): Promise<unknown> => openIssue(cli, REPOSITORY, { title: "t", body: "b" }).then(() => "opened", (error: Error & { mayStand: boolean }) => [error.message, error.mayStand]);
    expect(await refusal(opening({ out: "", err: "To get started\n", exit: 4 }).cli())).toEqual(["gh is not logged in to GitHub, so Owlery cannot open the issue: run `gh auth login` in a terminal, then press again.", false]);
    expect(await refusal(opening({ out: "", err: "the 'owner/project' repository has disabled issues\n", exit: 1 }).cli())).toEqual([`gh issue create exited with code 1: the 'owner/project' repository has disabled issues; where that does not say that GitHub refused the issue, GitHub may hold it, so ${LOOK}`, true]);
    const ended = new AbortController();
    ended.abort();
    const closed = opening({ out: `${URL}\n` });
    expect(await refusal(closed.cli(20_000, ended.signal))).toEqual(["gh issue create did not start: it was ended before it started.", false]);
    expect(closed.calls()).toEqual([]);
  });

  it("says that GitHub may hold the issue where gh was ended at its limit, by a signal, or printed no address, and marks it (A7)", async () => {
    const refusal = (cli: Parameters<typeof openIssue>[0]): Promise<unknown> => openIssue(cli, REPOSITORY, { title: "t", body: "b" }).then(() => "opened", (error: Error & { mayStand: boolean }) => [error.message, error.mayStand]);
    expect(await refusal(opening({ hold: true }).cli(1500))).toEqual([`gh issue create did not end within 1.5 seconds and was stopped, so GitHub may hold the issue: ${LOOK}`, true]);
    expect(await refusal({ ...opening({}).cli(), gh: ["/bin/sh", "-c", "kill -9 $$"] })).toEqual([`the signal SIGKILL ended gh issue create, so GitHub may hold the issue: ${LOOK}`, true]);
    expect(await refusal(opening({ out: "done\n" }).cli())).toEqual([`gh issue create printed no address of an issue, so GitHub may hold the issue: ${LOOK}`, true]);
  });
});
