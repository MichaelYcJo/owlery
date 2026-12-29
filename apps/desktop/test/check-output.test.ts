// layer: logic
// What GitHub gives of a check that failed at a pull request's head
// (`src/daemon/check-output.ts`): the reads of it through `gh`, given here as
// a function that answers each call and notes it, so no case starts a
// command; the text they compose and its bound; its keeping in a run folder
// and in memory; the answer to a client's `readCheckOutput`; and what the
// daemon holds of a check handed to the crafter at the pass's start. The reads
// run through a daemon with a stand-in for `gh` stand in
// `daemon-pull-request.test.ts`.
import { existsSync, mkdtempSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { CHECK_OUTPUT_CHARS, CHECK_OUTPUT_FOLDER, type GhRead, KeptOutputs, checkOutputAnswer, composed, handedFailure, lastChars, outputFileName, plainText, readCheckOutput, repositoryOf } from "../src/daemon/check-output";
import { batchRecordText, readBatchRecord } from "../src/daemon/comment-batch";
import type { FailedCheck, PullRequest } from "../src/shared/protocol-github";

const HEAD = "a".repeat(40);
const URL = "https://github.com/owner/project/pull/12";
const LINK = "https://github.com/owner/project/actions/runs/7/job/21";
const EVENT = { name: "app", link: LINK, head: HEAD };
const CHECKS = `repos/owner/project/commits/${HEAD}/check-runs?check_name=app&per_page=100`;
const STATUS = `repos/owner/project/commits/${HEAD}/status?per_page=100`;
const HOST = ["--hostname", "github.com"];

/** A check run as GitHub's REST answer gives it, with what is given. */
const checkRun = (more: Record<string, unknown> = {}, output: Record<string, unknown> = {}) => ({ id: 21, name: "app", details_url: LINK, html_url: LINK, app: { slug: "github-actions" }, output: { title: null, summary: null, text: null, annotations_count: 0, ...output }, ...more });

/** A `gh` that answers each call by its group and its call from `answers`, notes each call's arguments and whether it asked to keep the end of what gh printed, and throws for a call it holds no answer for. */
function gh(answers: Record<string, unknown>): GhRead & { calls: string[][]; ends: boolean[] } {
  const calls: string[][] = [];
  const ends: boolean[] = [];
  const read = async (group: string, call: string, args: readonly string[], keepEnd?: boolean): Promise<string> => {
    calls.push([group, call, ...args]);
    ends.push(keepEnd === true);
    const answer = answers[`${group} ${call}`];
    if (answer === undefined) throw new Error(`gh ${group} ${call} exited with code 1`);
    return typeof answer === "string" ? answer : JSON.stringify(answer);
  };
  return Object.assign(read, { calls, ends });
}

describe("the reads of a failure's output (H3)", () => {
  it("reads a check run GitHub's Actions ran at the head's whole id: its output's parts, its annotations at the level failure and the log of its failed steps, in that order with a blank line between two parts, its colour codes taken out", async () => {
    const annotations = [
      { path: "src/a.ts", start_line: 4, annotation_level: "failure", message: "Expected 2, got 3" },
      { path: "src/b.ts", start_line: 9, annotation_level: "warning", message: "unused" },
      { path: ".github", start_line: null, annotation_level: "failure", message: "Process completed with exit code 1." },
    ];
    const read = gh({ [`api ${CHECKS}`]: { total_count: 1, check_runs: [checkRun({}, { title: "Tests failed", summary: "2 of 9", text: "", annotations_count: 3 })] }, "api repos/owner/project/check-runs/21/annotations?per_page=100": annotations, "run view": "app\ttest\t2026-12-12T10:00:00Z \u001b[31mFAIL\u001b[0m test/a.test.ts\n" });
    expect((await readCheckOutput(read, URL, EVENT)).text).toBe("Tests failed\n\n2 of 9\n\nsrc/a.ts:4: Expected 2, got 3\n\n.github: Process completed with exit code 1.\n\napp\ttest\t2026-12-12T10:00:00Z FAIL test/a.test.ts\n");
    expect(read.calls).toEqual([
      ["api", CHECKS, ...HOST],
      ["api", "repos/owner/project/check-runs/21/annotations?per_page=100", ...HOST],
      ["run", "view", "--job", "21", "--log-failed", "--repo", "github.com/owner/project"],
    ]);
  });

  it("keeps the log of the failed steps from its end, where the failure stands, and every answer of GitHub's REST API from its start", async () => {
    const read = gh({ [`api ${CHECKS}`]: { check_runs: [checkRun({}, { annotations_count: 1 })] }, "api repos/owner/project/check-runs/21/annotations?per_page=100": [], "run view": "FAIL test/a.test.ts\n" });
    await readCheckOutput(read, URL, EVENT);
    expect(read.ends).toEqual([false, false, true]);
  });

  it("asks no annotations of a check run that counts none and no log of one another app ran, and gives an empty text where its output holds nothing", async () => {
    const read = gh({ [`api ${CHECKS}`]: { check_runs: [checkRun({ app: { slug: "another-app" } }, { summary: "   " })] } });
    expect((await readCheckOutput(read, URL, EVENT)).text).toBe("");
    expect(read.calls).toEqual([["api", CHECKS, ...HOST]]);
  });

  it("asks no log of a check run a workflow posted through GitHub's API, whose address is the check run's own and names no job, and gives its title and summary as the text with the title apart (#1387 S6)", async () => {
    const posted = "https://github.com/owner/project/runs/153371347421";
    const title = "Inspection of the Owl Chain lapsed: the branch or its base changed after b61c80d";
    const run = checkRun({ id: 153371347421, name: "inspection", details_url: posted, html_url: posted }, { title, summary: "What the check refuses:\n- gaps.md names no one" });
    const read = gh({ [`api repos/owner/project/commits/${HEAD}/check-runs?check_name=inspection&per_page=100`]: { check_runs: [run] } });
    expect(await readCheckOutput(read, URL, { name: "inspection", link: posted, head: HEAD })).toEqual({ text: `${title}\n\nWhat the check refuses:\n- gaps.md names no one`, title });
    expect(read.calls.map(([group]) => group)).toEqual(["api"]);
    // A job's address with a query after it still names the job, whose log is read, and its title is given apart too.
    const job = gh({ [`api ${CHECKS}`]: { check_runs: [checkRun({ details_url: `${LINK}?pr=12`, html_url: null }, { title: "Tests failed" })] }, "run view": "FAIL\n" });
    expect(await readCheckOutput(job, URL, EVENT)).toEqual({ text: "Tests failed\n\nFAIL\n", title: "Tests failed" });
    // A commit status's description is its title, and one with none has none.
    expect(await readCheckOutput(gh({ [`api ${CHECKS}`]: { check_runs: [] }, [`api ${STATUS}`]: { statuses: [{ context: "app", description: "refused", target_url: LINK }] } }), URL, EVENT)).toEqual({ text: "refused", title: "refused" });
    expect(await readCheckOutput(gh({ [`api ${CHECKS}`]: { check_runs: [] }, [`api ${STATUS}`]: { statuses: [{ context: "app", description: null, target_url: LINK }] } }), URL, EVENT)).toEqual({ text: "", title: null });
  });

  it("gives the description of a failed status inspection as the text and the title, before the check run of that name an earlier release's check posted at the same head (A6, H3 of #1640)", async () => {
    const run = "https://github.com/owner/project/actions/runs/50512944101";
    const title = "Inspection lapsed: the branch or its base changed after 4293fbd";
    const posted = checkRun({ id: 9, name: "inspection", details_url: "https://github.com/owner/project/runs/9", html_url: "https://github.com/owner/project/runs/9", app: null }, { title: "Cleared at 4293fbd", summary: "The inspection is cleared" });
    const checks = `repos/owner/project/commits/${HEAD}/check-runs?check_name=inspection&per_page=100`;
    for (const link of [run, null]) {
      const read = gh({ [`api ${checks}`]: { check_runs: [posted] }, [`api ${STATUS}`]: { statuses: [{ context: "inspection", description: title, target_url: run }] } });
      expect(await readCheckOutput(read, URL, { name: "inspection", link, head: HEAD }), String(link)).toEqual({ text: title, title });
      expect(read.calls.map(([, call]) => call), String(link)).toEqual([checks, STATUS]);
    }
    // The check run of the event's own address is read with no read of the statuses, and the check run of the name where no status of it stands.
    const own = gh({ [`api ${checks}`]: { check_runs: [posted] } });
    expect(await readCheckOutput(own, URL, { name: "inspection", link: "https://github.com/owner/project/runs/9", head: HEAD })).toEqual({ text: "Cleared at 4293fbd\n\nThe inspection is cleared", title: "Cleared at 4293fbd" });
    expect(own.calls.map(([, call]) => call)).toEqual([checks]);
    const statusless = gh({ [`api ${checks}`]: { check_runs: [posted] }, [`api ${STATUS}`]: { statuses: [{ context: "app", description: "another check", target_url: LINK }] } });
    expect((await readCheckOutput(statusless, URL, { name: "inspection", link: run, head: HEAD })).title).toBe("Cleared at 4293fbd");
  });

  it("takes the check run of the event's address among those of its name, and the first of its name where no address matches or the event has none", async () => {
    const runs = { check_runs: [checkRun({ id: 1, details_url: "https://elsewhere/1", html_url: null, app: null }, { text: "first" }), checkRun({ id: 2, details_url: null, html_url: LINK, app: null }, { text: "second" })] };
    expect((await readCheckOutput(gh({ [`api ${CHECKS}`]: runs }), URL, EVENT)).text).toBe("second");
    expect((await readCheckOutput(gh({ [`api ${CHECKS}`]: runs }), URL, { ...EVENT, link: "https://another" })).text).toBe("first");
    expect((await readCheckOutput(gh({ [`api ${CHECKS}`]: runs }), URL, { ...EVENT, link: null })).text).toBe("first");
  });

  it("reads a commit status's description where no check run is the event's, the status of its address first and of its name otherwise, and gives an empty text where none is", async () => {
    const statuses = { statuses: [{ context: "app", description: "by name", target_url: "https://ci.example/1" }, { context: "other", description: "by address", target_url: LINK }, { context: "app", description: null, target_url: null }] };
    const read = gh({ [`api ${CHECKS}`]: { check_runs: [] }, [`api ${STATUS}`]: statuses });
    expect((await readCheckOutput(read, URL, EVENT)).text).toBe("by address");
    expect(read.calls).toEqual([
      ["api", CHECKS, ...HOST],
      ["api", STATUS, ...HOST],
    ]);
    expect((await readCheckOutput(gh({ [`api ${CHECKS}`]: { check_runs: [] }, [`api ${STATUS}`]: statuses }), URL, { ...EVENT, link: null })).text).toBe("by name");
    expect((await readCheckOutput(gh({ [`api ${CHECKS}`]: { check_runs: [] }, [`api ${STATUS}`]: { statuses: [] } }), URL, EVENT)).text).toBe("");
  });

  it("asks for the check name as a query's value, and for the host, the owner and the repository of the pull request's address", async () => {
    const read = gh({ "api repos/team/tool/commits/c/check-runs?check_name=ci%2Flint%20%26%20more&per_page=100": { check_runs: [checkRun({ name: "ci/lint & more", app: null }, { title: "t" })] } });
    expect((await readCheckOutput(read, "https://git.example.com/team/tool/pull/3", { name: "ci/lint & more", link: null, head: "c" })).text).toBe("t");
    expect(read.calls[0]?.slice(2)).toEqual(["--hostname", "git.example.com"]);
    expect(repositoryOf("https://github.com/owner/project/pull/12/")).toEqual({ host: "github.com", owner: "owner", name: "project" });
    expect(() => repositoryOf("https://github.com/owner/project/issues/12")).toThrow("the address https://github.com/owner/project/issues/12 names no pull request of a repository");
  });

  it("throws where a call fails, and where an answer of the check runs, the annotations or the statuses does not read (P6)", async () => {
    await expect(readCheckOutput(gh({}), URL, EVENT)).rejects.toThrow(`gh api ${CHECKS} exited with code 1`);
    await expect(readCheckOutput(gh({ [`api ${CHECKS}`]: "not json" }), URL, EVENT)).rejects.toThrow("gh api printed no check runs Owlery reads");
    await expect(readCheckOutput(gh({ [`api ${CHECKS}`]: { total_count: 0 } }), URL, EVENT)).rejects.toThrow("gh api printed no check runs Owlery reads");
    await expect(readCheckOutput(gh({ [`api ${CHECKS}`]: { check_runs: [checkRun({}, { annotations_count: 1 })] }, "api repos/owner/project/check-runs/21/annotations?per_page=100": {} }), URL, EVENT)).rejects.toThrow("gh api printed no annotations Owlery reads");
    await expect(readCheckOutput(gh({ [`api ${CHECKS}`]: { check_runs: [] }, [`api ${STATUS}`]: [] }), URL, EVENT)).rejects.toThrow("gh api printed no statuses Owlery reads");
    await expect(readCheckOutput(gh({ [`api ${CHECKS}`]: { check_runs: [checkRun()] } }), URL, EVENT)).rejects.toThrow("gh run view exited with code 1");
  });
});

describe("the text of a failure", () => {
  it("joins the parts that hold more than white space with a blank line, and takes out each control sequence that opens with an escape", () => {
    expect(composed(["a", null, "", " \n", "b"])).toBe("a\n\nb");
    expect(plainText("\u001b[1;31mred\u001b[0m and \u001b[?25lplain")).toBe("red and plain");
  });

  it("keeps the last characters up to the bound, less the second half of a character the cut leaves at its start", () => {
    expect(lastChars("abcdef", 3)).toBe("def");
    expect(lastChars("abc", 3)).toBe("abc");
    expect(lastChars("a\u{1F600}bc", 4)).toBe("\u{1F600}bc");
    expect(lastChars("a\u{1F600}bc", 3)).toBe("bc");
  });
});

describe("the texts the daemon keeps", () => {
  const folders: string[] = [];
  afterEach(() => {
    for (const folder of folders.splice(0)) rmSync(folder, { recursive: true, force: true });
  });
  const runDir = (): string => {
    const folder = mkdtempSync(join(tmpdir(), "owlery-check-output-"));
    folders.push(folder);
    return folder;
  };
  const build = { name: "build", head: HEAD };
  const lint = { name: "lint", head: HEAD };

  it("keeps an event's text in a file of its work item's folder of the run folder, readable by the user alone, which a second keeper reads, and keeps nothing of an empty text", () => {
    const dir = runDir();
    const kept = new KeptOutputs(dir);
    expect(kept.keep(3, build, "x".repeat(CHECK_OUTPUT_CHARS + 2))).toBe("kept");
    const file = join(dir, CHECK_OUTPUT_FOLDER, "3", outputFileName(build));
    expect(statSync(file).mode & 0o777).toBe(0o600);
    expect(new KeptOutputs(dir).read(3, build)).toBe("x".repeat(CHECK_OUTPUT_CHARS));
    expect(kept.keep(3, lint, "")).toBe("none");
    expect(readdirSync(join(dir, CHECK_OUTPUT_FOLDER, "3"))).toEqual([outputFileName(build)]);
    expect(kept.read(3, lint)).toBeNull();
    expect(kept.read(4, build)).toBeNull();
  });

  it("names an event's file by its name and its head together, so neither alone tells two events apart", () => {
    expect(new Set([outputFileName(build), outputFileName(lint), outputFileName({ name: "build", head: "b".repeat(40) })]).size).toBe(3);
  });

  it("removes the texts of a work item whose events no longer stand, and every text of a work item it drops, in the run folder and in memory (P5)", () => {
    for (const dir of [runDir(), undefined]) {
      const kept = new KeptOutputs(dir);
      kept.keep(3, build, "b");
      kept.keep(3, lint, "l");
      kept.keep(4, build, "other");
      kept.keepOnly(3, [lint]);
      expect([kept.read(3, build), kept.read(3, lint), kept.read(4, build)], String(dir)).toEqual([null, "l", "other"]);
      kept.drop(3);
      expect([kept.read(3, lint), kept.read(4, build)], String(dir)).toEqual([null, "other"]);
      // A work item that keeps nothing is no failure.
      kept.keepOnly(9, []);
      kept.drop(9);
    }
  });

  it("gives null and logs where the write fails, as where a file stands in place of the work item's folder", () => {
    const dir = runDir();
    writeFileSync(join(dir, CHECK_OUTPUT_FOLDER), "");
    expect(new KeptOutputs(dir).keep(3, build, "text")).toBeNull();
    expect(existsSync(join(dir, CHECK_OUTPUT_FOLDER, "3"))).toBe(false);
  });
});

describe("the answer to a readCheckOutput (H2)", () => {
  const message = { type: "readCheckOutput" as const, requestId: 4, workItemId: 3, name: "build" };
  const event = (output: FailedCheck["output"]): FailedCheck => ({ name: "build", link: null, head: HEAD, since: 5, output });
  const pullRequest = (events?: FailedCheck[]): PullRequest => ({ number: 1, url: URL, state: "open", head: HEAD, pushed: HEAD, checks: "failed", list: [], listCount: 0, readAt: 5, failure: null, ...(events === undefined ? {} : { failedChecks: events }) });

  it("answers with the event's name, head and since and the text kept, cut where it is as long as the bound", () => {
    expect(checkOutputAnswer(message, pullRequest([event("kept")]), () => "text")).toEqual({ type: "checkOutput", requestId: 4, workItemId: 3, name: "build", head: HEAD, since: 5, text: "text", cut: false });
    // The check ran again and failed again at the head: the answer names the later event.
    expect(checkOutputAnswer(message, pullRequest([{ ...event("kept"), since: 9 }]), () => "text")).toMatchObject({ since: 9 });
    expect(checkOutputAnswer(message, pullRequest([event("kept")]), () => "x".repeat(CHECK_OUTPUT_CHARS))).toMatchObject({ cut: true });
  });

  it("refuses with its sentence an id it lists no work item under, a pull request that holds no event of the name, an event GitHub gave no text of or not read yet, and a text gone", () => {
    const refused = (said: string) => ({ type: "error", requestId: 4, message: said });
    expect(checkOutputAnswer(message, undefined, () => "text")).toEqual(refused("Owlery lists no work item 3."));
    for (const stored of [null, pullRequest(), pullRequest([{ ...event("kept"), name: "lint" }])]) expect(checkOutputAnswer(message, stored, () => "text")).toEqual(refused('The pull request of work item 3 holds no failed check named "build".'));
    expect(checkOutputAnswer(message, pullRequest([event("none")]), () => "text")).toEqual(refused('GitHub gave no text of the failed check "build".'));
    expect(checkOutputAnswer(message, pullRequest([event("unread")]), () => "text")).toEqual(refused('Owlery has not read the text of the failed check "build" yet.'));
    expect(checkOutputAnswer(message, pullRequest([event("kept")]), () => null)).toEqual(refused('Owlery no longer keeps the text of the failed check "build".'));
  });
});

describe("what the daemon holds of a handed check's failure at the pass's start (#72 W3)", () => {
  const event = (output: FailedCheck["output"], more: Partial<FailedCheck> = {}): FailedCheck => ({ name: "build", link: null, head: HEAD, since: 5, output, taken: 2, ...more });
  const pullRequest = (events?: FailedCheck[]): PullRequest => ({ number: 1, url: URL, state: "open", head: HEAD, pushed: HEAD, checks: "failed", list: [], listCount: 0, readAt: 5, failure: null, ...(events === undefined ? {} : { failedChecks: events }) });
  const build = { name: "build", head: HEAD };

  it("gives the text kept of the event of the check's name at the head it was handed at that the batch marked handed, cut where it is as long as the bound", () => {
    expect(handedFailure(pullRequest([event("kept", { name: "lint" }), event("kept")]), build, 2, (read) => `text of ${read.name}`)).toEqual({ text: "text of build", cut: false });
    expect(handedFailure(pullRequest([event("kept")]), build, 2, () => "x".repeat(CHECK_OUTPUT_CHARS))).toMatchObject({ cut: true });
  });

  it("finds the failure by the name the batch's record holds, with its signs, and by the name as GitHub gave it, which a record of an earlier build holds (#2044 S4, H3)", () => {
    const raw = "bu\u{E0072}\u{E0075}ild";
    const stored = pullRequest([event("kept"), event("kept", { name: raw })]);
    const line = batchRecordText({ workItem: "1-x", batch: 2, sent: "2026-12-27", head: HEAD, comments: [{ check: { name: raw, head: HEAD, link: null } }] });
    const named = readBatchRecord(line).comments[0]?.check?.name ?? "";
    expect(named).toBe("bu⟨U+E0072 and 1 more⟩ild");
    for (const name of [named, raw]) expect(handedFailure(stored, { name, head: HEAD }, 2, (read) => `text of ${JSON.stringify(read.name)}`), JSON.stringify(name)).toEqual({ text: `text of ${JSON.stringify(raw)}`, cut: false });
  });

  it("says why it holds none: GitHub gave none, no read succeeded, the event left the pull request or stands at another head, and the text is kept no more", () => {
    expect(handedFailure(pullRequest([event("none")]), build, 2, () => "text")).toBe("none");
    expect(handedFailure(pullRequest([event("unread")]), build, 2, () => "text")).toBe("unread");
    for (const stored of [undefined, null, pullRequest(), pullRequest([event("kept", { head: "d".repeat(40) })])]) expect(handedFailure(stored, build, 2, () => "text")).toBe("gone");
    expect(handedFailure(pullRequest([event("kept")]), build, 2, () => null)).toBe("lost");
  });

  it("says the check is gone where a later run of it at the same head replaced the event the batch handed, at another address or at the same with another start, and gives the later run's text to the batch that handed the later run (#1475 S6)", () => {
    for (const later of [event("kept", { link: "https://github.com/owner/project/runs/later", taken: undefined }), event("kept", { startedAt: "2026-12-18T03:00:46Z", taken: undefined }), event("kept", { startedAt: "2026-12-18T03:00:46Z", taken: null })]) expect(handedFailure(pullRequest([later]), build, 2, () => "later text"), JSON.stringify(later)).toBe("gone");
    const handedAgain = pullRequest([event("kept", { startedAt: "2026-12-18T03:00:46Z", taken: 3 })]);
    expect(handedFailure(handedAgain, build, 2, () => "later text")).toBe("gone");
    expect(handedFailure(handedAgain, build, 3, () => "later text")).toEqual({ text: "later text", cut: false });
  });
});
