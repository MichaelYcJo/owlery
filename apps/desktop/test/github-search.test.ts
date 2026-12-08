// layer: process
// One call of the person's `gh` for the dialog of a repository's shared
// workflows (`src/daemon/github-search.ts`): the reader of what
// `gh api rate_limit` prints, called with text, and the call on a stand-in
// for `gh` in a temporary repository, which gives what `gh` printed or says
// why it failed in one sentence: `gh` not logged in, a search refused at
// GitHub's limit, its time limit, the caller's signal, and `gh`'s first line
// otherwise (acceptance rows 2, 3 and 8 of #793). No case reaches GitHub.
import { afterEach, describe, expect, it } from "vitest";
import { bucketOf, callGh, clockOf, limitSays } from "../src/daemon/github-search";
import { githubStandIn, rateLimitText } from "./github-stand-in";
import { temporaryRepository } from "./repositories";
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

/** A reset as the clock where the case runs reads it, 14:03:07 on 2026-12-05, in seconds since the epoch. */
const RESET = new Date(2026, 11, 5, 14, 3, 7).getTime() / 1000;

/** What a search refused at GitHub's limit printed, as the frame's probe printed it. */
const REFUSED = "HTTP 403: API rate limit exceeded for user ID 1. (https://api.github.com/search/code?per_page=1&q=x)";

const SEARCH = { does: "search GitHub", again: "search again", bucket: "search" } as const;
const COUNT = { does: "count who uses the source", again: "list the source again", bucket: "code_search" } as const;
const MARK = { does: "set the mark", again: "set it again", bucket: null };

/** A temporary repository and a stand-in `gh` in it. */
function standing() {
  const made = temporaryRepository();
  cleanups.push(made.remove);
  return githubStandIn(made.base, made.repo);
}

describe("the reader of GitHub's rate limit", () => {
  it("reads a bucket's limit, remaining searches and reset, and reads none from a text with no such bucket or a bucket that is not whole", () => {
    expect(bucketOf(rateLimitText({ code_search: 0 }, RESET), "code_search")).toEqual({ limit: 10, remaining: 0, reset: RESET });
    expect(bucketOf(rateLimitText({ search: 3 }, RESET), "search")).toEqual({ limit: 30, remaining: 3, reset: RESET });
    expect(bucketOf("To get started with GitHub CLI", "search")).toBeNull();
    expect(bucketOf(JSON.stringify({ resources: {} }), "search")).toBeNull();
    expect(bucketOf(JSON.stringify({ resources: { search: { limit: 30, remaining: "0", reset: RESET } } }), "search")).toBeNull();
    expect(bucketOf(JSON.stringify({ resources: { search: { limit: 30, remaining: 0.5, reset: RESET } } }), "search")).toBeNull();
  });

  it("says how many such searches GitHub allows a minute and the time of the clock its reset gives, with what the person does after it", () => {
    expect(clockOf(RESET)).toBe("14:03:07");
    expect(limitSays("code_search", { limit: 10, remaining: 0, reset: RESET }, "list the source again")).toBe("GitHub allows 10 searches of code a minute, and they are spent until 14:03:07: list the source again after that");
    expect(limitSays("search", { limit: 30, remaining: 0, reset: RESET }, "search again")).toBe("GitHub allows 30 searches of repositories a minute, and they are spent until 14:03:07: search again after that");
  });
});

describe("a call of gh", () => {
  it("gives what gh printed, run with the arguments it was given and no other call", async () => {
    const gh = standing();
    gh.answer("search repos", { out: '[{"fullName":"o/r"}]\n' });
    expect(await callGh(gh.cli(), ["search", "repos", "--topic", "owlery-workflow"], SEARCH)).toBe('[{"fullName":"o/r"}]\n');
    expect(gh.calls()).toEqual(["search repos --topic owlery-workflow"]);
  });

  it("says that gh is not logged in where it exits with 4, whatever it printed, and names what to run and what to do after it, reading no rate limit (row 2)", async () => {
    const gh = standing();
    gh.answer("search code", { err: "To get started with GitHub CLI, please run:  gh auth login\n", exit: 4 });
    expect(await refusal(callGh(gh.cli(), ["search", "code", "x"], COUNT))).toBe("gh is not logged in to GitHub, so Owlery cannot count who uses the source: run `gh auth login` in a terminal, then list the source again");
    expect(gh.calls()).toEqual(["search code x"]);
  });

  it("says GitHub's limit of searches and the time of its reset where the call exits with 1 and the call's bucket has no search remaining, and nothing calls again (row 3)", async () => {
    const gh = standing();
    gh.answer("search code", { err: `${REFUSED}\n`, exit: 1 });
    gh.answer("api rate_limit", { out: rateLimitText({ code_search: 0, search: 30 }, RESET) });
    expect(await refusal(callGh(gh.cli(), ["search", "code", "x"], COUNT))).toBe(limitSays("code_search", { limit: 10, remaining: 0, reset: RESET }, "list the source again"));
    expect(gh.calls()).toEqual(["search code x", "api rate_limit"]);
    // The bucket of the search of repositories is its own: a search refused while the search of code is spent says gh's line.
    gh.answer("search repos", { err: `${REFUSED}\n`, exit: 1 });
    expect(await refusal(callGh(gh.cli(), ["search", "repos"], SEARCH))).toBe(`gh search repos exited with code 1: ${REFUSED}`);
  });

  it("says gh's first line where the bucket has a search remaining, where the read of the rate limit fails, and for a call no limit of searches counts, which reads no rate limit (row 3)", async () => {
    const gh = standing();
    gh.answer("search code", { err: "HTTP 422: Validation Failed\n", exit: 1 });
    gh.answer("api rate_limit", { out: rateLimitText({ code_search: 1 }, RESET) });
    expect(await refusal(callGh(gh.cli(), ["search", "code", "x"], COUNT))).toBe("gh search code exited with code 1: HTTP 422: Validation Failed");
    gh.answer("api rate_limit", { out: rateLimitText({ code_search: 0 }, RESET), exit: 1 });
    expect(await refusal(callGh(gh.cli(), ["search", "code", "x"], COUNT))).toBe("gh search code exited with code 1: HTTP 422: Validation Failed");
    gh.answer("repo edit", { err: "HTTP 403: Resource not accessible by integration\n", exit: 1 });
    const before = gh.calls().length;
    expect(await refusal(callGh(gh.cli(), ["repo", "edit", "o/r", "--add-topic", "owlery-workflow"], MARK))).toBe("gh repo edit exited with code 1: HTTP 403: Resource not accessible by integration");
    expect(gh.calls().slice(before)).toEqual(["repo edit o/r --add-topic owlery-workflow"]);
  });

  it("says that the call did not answer within its time limit, and stops it, reading no rate limit (row 3)", async () => {
    const gh = standing();
    gh.answer("search repos", { hold: true });
    expect(await refusal(callGh(gh.cli(1500), ["search", "repos"], SEARCH))).toBe("gh search repos did not end within 1.5 seconds and was stopped");
    expect(gh.calls()).toEqual(["search repos"]);
  });

  it("ends a call under way where the caller's signal fires, and starts none once it has fired, as the daemon's close ends one (row 8)", async () => {
    const gh = standing();
    gh.answer("search code", { hold: true });
    const ending = new AbortController();
    const calling = refusal(callGh(gh.cli(20_000, ending.signal), ["search", "code", "x"], COUNT));
    await until(() => (gh.held().length === 1 ? true : undefined), "the held call of gh", { read: () => gh.held() });
    ending.abort();
    expect(await calling).toBe("the signal SIGTERM ended gh search code");
    expect(await refusal(callGh(gh.cli(20_000, ending.signal), ["search", "code", "x"], COUNT))).toBe("gh search code did not start: it was ended before it started");
    expect(gh.calls()).toEqual(["search code x"]);
  });
});
