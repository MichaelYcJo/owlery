// layer: daemon
// The daemon's handling of the carry of a reversed decision to an issue
// (`src/daemon/daemon-carry.ts`, issue #139): the draft a client asks with
// `draftCarry`, the carry it presses with `carryDecision` to a new issue and to
// one that exists, what is refused before `gh` is called, an issue that was
// opened and whose commit failed, two carries of one decision, the environment
// `gh` runs with, and the daemon's close during a carry; and the carry of a
// row that is no decision, a question's and the plan's open phases' (issue
// #2023). Each state of the checkout that blocks a carry is called in
// `decision-carry-checkout.test.ts` and `kept-row-act.test.ts`, and each end of
// `gh issue create` in `issue-opening.test.ts`. Every daemon runs on the fake
// adapter, on a copy of one repository, with a stand-in for `gh`, and no case
// reaches GitHub.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { describe, expect, it } from "vitest";
import { CARRY_MOVED_SAYS } from "../src/daemon/decision-carry";
import type { DaemonOptions } from "../src/daemon/daemon";
import { ROW_MOVED_SAYS } from "../src/daemon/kept-row-act";
import { ROW_GONE_SAYS } from "../src/daemon/kept-row-ends";
import { NO_BRANCH_SAYS } from "../src/daemon/settle-removal";
import type { CarryDraft } from "../src/shared/protocol-carry";
import { MARKER } from "../src/shared/protocol-repository";
import { cleanups, client, daemon } from "./daemon-run";
import { githubStandIn } from "./github-stand-in";
import { planOf } from "./part-records";
import { git, runs, temporaryRepository } from "./repositories";
import { standIn } from "./stand-ins";
import { until } from "./waits";
import { world } from "./worlds";

const F = "```";
const DIRECTORY = "agentory/threads/3-y";
const PATH = `${DIRECTORY}/decisions.md`;
const RECORD = ["# Decisions", "", `${F}iadd`, "decision: 1 route", "decided: No framer.", "grounds: The change reaches no protocol.", "state: reversed", "reversal: Frame it first.", F, "", `${F}iadd`, "decision: 2 route", "decided: No proofer.", "grounds: It is small.", "state: decided", F, ""].join("\n");
const REPOSITORY = "https://github.com/owner/project";
const URL = `${REPOSITORY}/issues/12`;
/** The addresses of the remotes, at a host no name server knows, so no fetch reaches GitHub. */
const ORIGIN = "https://owlery.invalid/person/project.git";
const UPSTREAM = "https://owlery.invalid/upstream/project.git";
/** The call that reads the repository of `origin`. */
const READS_ORIGIN = `repo view ${ORIGIN} --json url,hasIssuesEnabled`;
/** What `gh issue view` prints for issue 12, with what a case changes. */
const viewed = (more: Record<string, unknown> = {}): string => JSON.stringify({ number: 12, title: "It exists", url: URL, state: "OPEN", labels: [], assignees: [], updatedAt: "2026-12-23T00:00:00Z", ...more });

const made = world(() => {
  const { base, repo, root } = temporaryRepository();
  for (const [path, text] of [
    ["agentory/README.md", `${MARKER}\n`],
    [PATH, RECORD],
  ] as const) {
    mkdirSync(dirname(join(repo, path)), { recursive: true });
    writeFileSync(join(repo, path), text);
  }
  git(repo, "add", "--all");
  git(repo, "commit", "--quiet", "-m", "docs: the release's records");
  const origin = join(base, "origin.git");
  git(base, "clone", "--quiet", "--bare", repo, origin);
  git(repo, "remote", "add", "origin", ORIGIN);
  // A push of the carry would land in the bare repository, and show there.
  git(repo, "remote", "set-url", "--push", "origin", origin);
  git(repo, "remote", "add", "upstream", UPSTREAM);
  return { base, repo, root };
});

/** A daemon that keeps a copy of the repository, number 1, with a stand-in `gh` that reads the repository of `origin`, opens issue 12 there and reads it open, and a client that was told so. */
async function kept(options: Partial<DaemonOptions> = {}) {
  const { base, repo, root } = await made.copy(cleanups);
  const gh = githubStandIn(base, repo);
  gh.answer("repo view", { out: JSON.stringify({ url: REPOSITORY, hasIssuesEnabled: true }) });
  gh.answer("issue create", { out: `${URL}\n` });
  gh.answer("issue view", { out: viewed() });
  const { daemon: d, url } = await daemon({ worktreesRoot: root, commitPollMs: 60_000, gh: gh.gh, gateEnv: { PATH: process.env.PATH ?? "/usr/bin:/bin" }, ...options });
  const c = await client(url);
  await c.message("ready");
  c.send({ type: "addRepository", requestId: 1, folder: repo });
  await c.message("inbox");
  const head = (): string => git(repo, "rev-parse", "HEAD").trim();
  const commit = head();
  /** What the checkout holds: its commit, what differs from it, and the record's text. */
  const stands = (): [string, string, string] => [head(), git(repo, "status", "--porcelain"), readFileSync(join(repo, PATH), "utf8")];
  /** The message that carries decision 1 to a new issue, with what a case changes. */
  const press = (requestId: number, more: Record<string, unknown> = {}) => ({ type: "carryDecision", requestId, id: 1, directory: DIRECTORY, decision: 1, commit, repository: REPOSITORY, to: { title: "A title", body: "A body" }, ...more });
  const opened = (): string[] => gh.calls().filter((call) => call.startsWith("issue create"));
  return { base, repo, gh, d, url, c, commit, head, stands, press, opened, untouched: [commit, "", RECORD] };
}
type Connected = Awaited<ReturnType<typeof kept>>["c"];

const drafted = async (c: Connected, requestId: number): Promise<CarryDraft> => {
  c.send({ type: "draftCarry", requestId, id: 1, directory: DIRECTORY, decision: 1 });
  return (await c.message("carryDraft", (m) => m.requestId === requestId)).draft;
};
const carried = (c: Connected, requestId: number) => c.message("carried", (m) => m.requestId === requestId);
const refused = async (c: Connected, requestId: number): Promise<string> => (await c.message("error", (m) => m.requestId === requestId)).message;
/** The marks of the refusals of those requests: whether each says that GitHub holds an issue of the decision, or may. */
const marks = (c: Connected, ...requestIds: number[]): (true | undefined)[] => requestIds.map((id) => c.messages.flatMap((m) => (m.type === "error" && m.requestId === id ? [m] : []))[0]?.mayStand);

describe("the carry of a reversed decision", () => {
  it("answers the draft with the repository the remote origin names, beside one named upstream, and with nothing written, then opens one issue there with the title and the body as the person left them and commits the state, unpushed, after which the settle keeps no directory for the decision (A2, A3, A10)", async () => {
    const { base, repo, gh, c, commit, head, stands, press, untouched } = await kept();
    c.send({ type: "planSettle", requestId: 2, id: 1 });
    expect((await c.message("settlePlan", (m) => m.requestId === 2)).plan).toMatchObject({ removes: [], keeps: [{ directory: DIRECTORY, rows: [{ decision: 1 }] }] });
    const draft = await drafted(c, 3);
    expect(draft).toMatchObject({ commit, directory: DIRECTORY, decision: 1, title: "Take in the reversal of decision 1: `Frame it first.`", repository: REPOSITORY, blocked: null });
    expect([gh.calls(), stands()]).toEqual([[READS_ORIGIN], untouched]);
    c.send(press(4, { commit: draft.commit, to: { title: " Mine: `x` ", body: `${draft.body}\nmore` } }));
    expect(await carried(c, 4)).toEqual({ type: "carried", requestId: 4, issue: 12, title: "Mine: `x`", url: URL, unwritten: null });
    expect([gh.calls(), gh.issueBody()]).toEqual([[READS_ORIGIN, READS_ORIGIN, `issue create --repo ${REPOSITORY} --title Mine: \`x\` --body-file -`], `${draft.body}\nmore`]);
    expect(stands()).toEqual([head(), "", RECORD.replace("state: reversed\nreversal: Frame it first.", "state: carried #12\nreversal: Frame it first.")]);
    expect(git(repo, "log", "-1", "--format=%P%n%s%n%b")).toBe(`${commit}\nchore: carry a reversed decision to #12\nAICD-Routing: no work item\n\n`);
    expect(git(join(base, "origin.git"), "rev-parse", "main").trim()).toBe(commit);
    c.send({ type: "planSettle", requestId: 5, id: 1 });
    expect((await c.message("settlePlan", (m) => m.requestId === 5)).plan).toMatchObject({ removes: [DIRECTORY], keeps: [] });
  });

  it("carries to an open issue by its number, which it reads and does not write, and refuses before it writes a number gh reads no issue of, one of another repository, a pull request's and a closed issue's (A4)", async () => {
    const { repo, gh, c, commit, stands, press, untouched } = await kept();
    const refusals: [Parameters<typeof gh.answer>[1], string][] = [
      [{ out: "", err: "GraphQL: Could not resolve to an issue or pull request with the number of 12. (repository.issue)\n", exit: 1 }, "gh issue view exited with code 1: GraphQL: Could not resolve to an issue or pull request with the number of 12. (repository.issue)"],
      [{ out: viewed({ number: 3, url: "https://github.com/other/project/issues/3" }) }, `GitHub answers #12 at https://github.com/other/project/issues/3, outside ${REPOSITORY}, and the record would name another issue by that number.`],
      [{ out: viewed({ url: "https://github.com/owner/project/pull/12" }) }, "#12 is a pull request's number, and a carry goes to an issue."],
      [{ out: viewed({ state: "CLOSED" }) }, 'Issue #12, "It exists", is closed, and what is carried there would wait nowhere: reopen it on GitHub, or open a new one.'],
    ];
    let requestId = 10;
    for (const [answer, says] of refusals) {
      gh.answer("issue view", answer);
      c.send(press((requestId += 1), { to: { issue: 12 } }));
      expect(await refused(c, requestId)).toBe(says);
      expect(stands(), says).toEqual(untouched);
    }
    gh.answer("issue view", { out: viewed() });
    c.send(press(20, { to: { issue: 12 } }));
    expect(await carried(c, 20)).toMatchObject({ issue: 12, title: "It exists", url: URL, unwritten: null });
    expect([git(repo, "log", "-1", "--format=%P %s").trim(), stands()[1]]).toEqual([`${commit} chore: carry a reversed decision to #12`, ""]);
    expect(gh.calls().every((call) => call === READS_ORIGIN || call.startsWith(`issue view 12 --repo ${REPOSITORY} --json `))).toBe(true);
  });

  it("calls no gh and writes nothing where the message names no decision or no place, the issue would not be taken, or the checkout blocks the carry (A5)", async () => {
    const { repo, gh, c, commit, stands, press } = await kept();
    const NAMES = "A carry names the work item's directory, and the decision's number or the row that keeps the directory.";
    const PLACE = "A carry names a title and a body to open an issue with, or the number of an issue, a whole number from 1.";
    const asks: [Record<string, unknown>, string | RegExp, (() => unknown)?][] = [
      [{ id: 9 }, "no repository 9"],
      [{ directory: 3 }, NAMES],
      [{ decision: "1" }, NAMES],
      [{ decision: 1.5 }, NAMES],
      [{ commit: null }, "A carry names the commit its draft was read at."],
      ...[null, "owner/project", "file:///owner/project", `${REPOSITORY}/issues`].map((repository): [Record<string, unknown>, string] => [{ repository }, "A carry names the repository its draft gave, by its web address."]),
      ...[undefined, null, {}, { title: "t" }, { issue: 0 }, { issue: 1.5 }, { issue: "12" }, { issue: 12, title: "t", body: "b" }].map((to): [Record<string, unknown>, string] => [{ to }, PLACE]),
      [{ to: { title: " ", body: "b" } }, "An issue is opened with a title, and this one is empty."],
      [{ to: { title: "t", body: "b".repeat(65_537) } }, /^The body holds 65537 characters/u],
      [{ directory: "agentory/threads/.." }, "agentory/threads/.. is no work item's directory"],
      [{ decision: 2 }, `Decision 2 of ${PATH} is not reversed, and only a reversed decision is carried to an issue.`],
      [{ to: { issue: 12 } }, /^Git lists .* as staged, changed or not tracked/u, () => writeFileSync(join(repo, PATH), `${RECORD}more\n`)],
      [{}, /^Git lists .* as staged, changed or not tracked/u],
      [{}, NO_BRANCH_SAYS, () => (writeFileSync(join(repo, PATH), RECORD), git(repo, "checkout", "--quiet", "--detach"))],
      [{}, CARRY_MOVED_SAYS, () => (git(repo, "checkout", "--quiet", "main"), git(repo, "commit", "--quiet", "--allow-empty", "-m", "other"))],
    ];
    let requestId = 10;
    for (const [more, says, make] of asks) {
      make?.();
      const before = stands();
      c.send(press((requestId += 1), more));
      const said = await refused(c, requestId);
      if (typeof says === "string") expect(said, JSON.stringify(more)).toBe(says);
      else expect(said, JSON.stringify(more)).toMatch(says);
      expect(stands(), said).toEqual(before);
    }
    expect([gh.calls(), git(repo, "rev-parse", "HEAD~1").trim()]).toEqual([[], commit]);
    c.send({ type: "draftCarry", requestId: 60, id: 1, directory: DIRECTORY });
    expect(await refused(c, 60)).toBe(NAMES);
    c.send({ type: "draftCarry", requestId: 61, id: 9, directory: DIRECTORY, decision: 1 });
    expect(await refused(c, 61)).toBe("no repository 9");
  });

  it("blocks the draft, with its title and its body, where the repository of the remote origin cannot take the issue: no such remote, a folder, one gh cannot read, no answer it reads and issues turned off, and hands gh the address without the login it holds (A14)", async () => {
    const { repo, gh, c, stands, untouched } = await kept();
    const blocked = async (requestId: number): Promise<[string | null, string | null, string]> => {
      const { repository, blocked: why, title } = await drafted(c, requestId);
      return [repository, why, title];
    };
    const TITLE = "Take in the reversal of decision 1: `Frame it first.`";
    const unread = (why: string): [null, string, string] => [null, `Owlery could not read ${ORIGIN}, the repository this checkout's remote \`origin\` names, so it cannot open or read an issue there: ${why}.`, TITLE];
    gh.answer("repo view", { out: "", err: "GraphQL: Could not resolve to a Repository with the name 'person/project'. (repository)\n", exit: 1 });
    expect(await blocked(2)).toEqual(unread("gh repo view exited with code 1: GraphQL: Could not resolve to a Repository with the name 'person/project'. (repository)"));
    gh.answer("repo view", { out: "{}" });
    expect(await blocked(3)).toEqual(unread("gh repo view printed no address, or not whether its issues are on"));
    gh.answer("repo view", { out: JSON.stringify({ url: REPOSITORY, hasIssuesEnabled: false }) });
    expect(await blocked(4)).toEqual([REPOSITORY, `${REPOSITORY} has its issues turned off, so no issue can be opened there. Turn them on in the repository's settings on GitHub, and open this again.`, TITLE]);
    git(repo, "remote", "set-url", "origin", ORIGIN.replace("//", "//person:se@cret@"));
    await blocked(5);
    expect(gh.calls()).toEqual(Array(4).fill(READS_ORIGIN));
    for (const [at, folder] of ["team/project", "../project", "/srv/project", "--web", "--branch=x:y"].entries()) {
      git(repo, "config", "remote.origin.url", folder);
      expect(await blocked(10 + at)).toEqual([null, `This checkout's remote \`origin\` is ${folder}, which is no repository on GitHub, so there is no place to open the issue in.`, TITLE]);
    }
    git(repo, "remote", "remove", "origin");
    expect(await blocked(20)).toEqual([null, "This checkout has no remote `origin`, and a carry's issue goes to the repository it names. Add it with `git remote add origin`, and open this again.", TITLE]);
    expect([gh.calls().length, stands()]).toEqual([4, untouched]);
  });

  it("asks gh for no repository where the checkout blocks the carry (A5)", async () => {
    const { repo, gh, c } = await kept();
    git(repo, "checkout", "--quiet", "--detach");
    expect(await drafted(c, 2)).toMatchObject({ repository: null, blocked: NO_BRANCH_SAYS });
    expect(gh.calls()).toEqual([]);
  });

  it("writes nothing where GitHub opened the issue outside the repository the draft named, and takes that repository's name in any case (A3)", async () => {
    const { gh, c, stands, press, untouched } = await kept();
    const elsewhere = "https://github.com/owner/project-2/issues/12";
    gh.answer("issue create", { out: `${elsewhere}\n` });
    c.send(press(2));
    expect(await carried(c, 2)).toMatchObject({ issue: 12, url: elsewhere, unwritten: `GitHub opened it outside ${REPOSITORY}, where the record would name another issue by that number. Open this again to read the repository again.` });
    expect(stands()).toEqual(untouched);
    gh.answer("issue create", { out: `${URL}\n` });
    c.send(press(3, { repository: "https://GitHub.com/Owner/Project" }));
    expect((await carried(c, 3)).unwritten).toBeNull();
  });

  it("refuses a new issue and a number given, before gh is told anything of the record, where the remote origin names another repository than the draft did, or one that takes no issue, and opens the issue where only the case of its name differs (A3)", async () => {
    const { repo, gh, c, stands, press, untouched } = await kept();
    const { repository } = await drafted(c, 2);
    git(repo, "remote", "set-url", "origin", UPSTREAM);
    const other = "https://github.com/upstream/project";
    gh.answer("repo view", { out: JSON.stringify({ url: other, hasIssuesEnabled: true }) });
    const says = `This checkout's remote \`origin\` names ${other} now, and the draft named ${REPOSITORY}, so the decision was not carried. Open this again to read the repository again.`;
    c.send(press(3, { repository }));
    expect(await refused(c, 3)).toBe(says);
    c.send(press(4, { repository, to: { issue: 12 } }));
    expect(await refused(c, 4)).toBe(says);
    const READS_OTHER = READS_ORIGIN.replace(ORIGIN, UPSTREAM);
    expect([gh.calls(), stands()]).toEqual([[READS_ORIGIN, READS_OTHER, READS_OTHER], untouched]);
    gh.answer("repo view", { out: JSON.stringify({ url: REPOSITORY, hasIssuesEnabled: false }) });
    c.send(press(5));
    expect(await refused(c, 5)).toMatch(/has its issues turned off/u);
    git(repo, "remote", "remove", "origin");
    c.send(press(6));
    expect(await refused(c, 6)).toMatch(/^This checkout has no remote `origin`/u);
    expect([marks(c, 3, 4, 5, 6), gh.calls().filter((call) => call.startsWith("issue")), stands()]).toEqual([[undefined, undefined, undefined, undefined], [], untouched]);
    git(repo, "remote", "add", "origin", ORIGIN);
    gh.answer("repo view", { out: JSON.stringify({ url: "https://GitHub.com/Owner/project", hasIssuesEnabled: true }) });
    c.send(press(7));
    expect((await carried(c, 7)).unwritten).toBeNull();
  });

  it("opens no issue where the checkout moved while the press read the repository (A5)", async () => {
    const { repo, gh, c, press, opened } = await kept();
    gh.answer("repo view", { out: JSON.stringify({ url: REPOSITORY, hasIssuesEnabled: true }), wait: true });
    c.send(press(2));
    await until(() => (gh.calls().length === 1 ? true : undefined), "the press's read of the repository");
    git(repo, "commit", "--quiet", "--allow-empty", "-m", "other");
    gh.go("repo view");
    expect([await refused(c, 2), opened()]).toEqual([CARRY_MOVED_SAYS, []]);
  });

  it("answers gh's words where GitHub opens no issue, and says that GitHub may hold one where gh was ended at its limit, with a mark on each that says so and the record as it stood (A6, A7)", async () => {
    const { gh, c, stands, press, untouched } = await kept({ githubLimitMs: 2000 });
    gh.answer("issue create", { out: "", err: "the 'owner/project' repository has disabled issues\n", exit: 1 });
    c.send(press(2));
    expect(await refused(c, 2)).toMatch(/^gh issue create exited with code 1: the 'owner\/project' repository has disabled issues/u);
    expect(stands()).toEqual(untouched);
    gh.answer("issue create", { hold: true });
    c.send(press(3));
    expect(await refused(c, 3)).toMatch(/^gh issue create did not end within 2 seconds and was stopped, so GitHub may hold the issue/u);
    expect(stands()).toEqual(untouched);
    gh.answer("issue create", { out: "", err: "To get started\n", exit: 4 });
    c.send(press(4));
    expect(await refused(c, 4)).toMatch(/^gh is not logged in to GitHub/u);
    expect(marks(c, 2, 3, 4)).toEqual([true, true, undefined]);
  });

  it("names the issue where it was opened and a hook refused the commit, with the record as the commit before holds it, and then carries to that number and opens no second (A8)", async () => {
    const { repo, c, stands, press, opened, untouched } = await kept();
    const hook = join(repo, ".git/hooks/pre-commit");
    standIn(hook, "echo 'the hook refuses the carry' >&2\nexit 1");
    c.send(press(2));
    expect(await carried(c, 2)).toEqual({ type: "carried", requestId: 2, issue: 12, title: "A title", url: URL, unwritten: "the hook refuses the carry" });
    expect(stands()).toEqual(untouched);
    standIn(hook, "exit 0");
    c.send(press(3, { to: { issue: 12 } }));
    expect((await carried(c, 3)).unwritten).toBeNull();
    expect([opened().length, stands()[2].includes("state: carried #12")]).toEqual([1, true]);
  });

  it("opens one issue for two carries of one decision from two windows: the second waits in the queue of the main checkout's changes and is refused (A9)", async () => {
    const { gh, url, c, commit, head, press, opened } = await kept();
    const other = await client(url);
    await other.message("ready");
    gh.answer("issue create", { out: `${URL}\n`, wait: true });
    c.send(press(2));
    await until(() => (opened().length === 1 ? true : undefined), "the first carry's gh to start");
    other.send(press(3));
    // A draft does not wait in the queue, so its answer comes while the first carry waits for `gh`, and the second had not been answered before it.
    expect((await drafted(other, 4)).commit).toBe(commit);
    expect(other.messages.some((m) => "requestId" in m && m.requestId === 3)).toBe(false);
    gh.go("issue create");
    expect((await carried(c, 2)).unwritten).toBeNull();
    expect(await refused(other, 3)).toBe(CARRY_MOVED_SAYS);
    expect([opened().length, head() === commit]).toEqual([1, false]);
  });

  it("opens no second issue for a carry that waited behind one whose issue was opened and not written, or may stand, tells it of the first with the mark that has the window say so again, and opens one for another decision that waited there (A8, A9)", async () => {
    const { repo, gh, c, head, stands, press: pressAt, opened } = await kept();
    const record = `${RECORD}\n${RECORD.slice(RECORD.indexOf(F), RECORD.indexOf(`${F}\n\n`)).replace("decision: 1", "decision: 3")}${F}\n`;
    writeFileSync(join(repo, PATH), record);
    git(repo, "commit", "--quiet", "--all", "-m", "docs: a third decision");
    const untouched = [head(), "", record];
    const press = (requestId: number, more: Record<string, unknown> = {}) => pressAt(requestId, { commit: untouched[0], ...more });
    standIn(join(repo, ".git/hooks/pre-commit"), "echo 'the hook refuses the carry' >&2\nexit 1");
    const first = "Another carry of this decision ran first, so this one opened no issue: ";
    gh.answer("issue create", { out: `${URL}\n`, wait: true });
    c.send(press(2));
    await until(() => (opened().length === 1 ? true : undefined), "the first carry's gh to start");
    c.send(press(3));
    c.send(press(4));
    c.send(press(7, { decision: 3 }));
    gh.go("issue create");
    expect((await carried(c, 7)).unwritten).toBe("the hook refuses the carry");
    expect((await carried(c, 2)).unwritten).toBe("the hook refuses the carry");
    const says = `${first}the first opened issue #12, ${URL}, and its commit was not made. Carry to #12.`;
    expect([await refused(c, 3), await refused(c, 4)]).toEqual([says, says]);
    expect([opened().length, stands()]).toEqual([2, untouched]);
    gh.answer("issue create", { out: "", sleep: 1 });
    c.send(press(5));
    await until(() => (opened().length === 3 ? true : undefined), "the third press's gh to start");
    // The next carry is told of that issue before it asks for the repository, which it could not read.
    gh.answer("repo view", { out: "", err: "gone\n", exit: 1 });
    c.send(press(6));
    const unanswered = await refused(c, 5);
    expect(unanswered).toMatch(/^gh issue create printed no address of an issue, so GitHub may hold the issue/u);
    expect([await refused(c, 6), opened().length]).toEqual([`${first}${unanswered}`, 3]);
    expect(marks(c, 3, 4, 5, 6)).toEqual([true, true, true, true]);
  });

  it("tells a carry that waited behind one whose issue was opened and not written of that issue, with the mark, though the checkout moved or stands on no branch by its turn (S13)", async () => {
    for (const change of [["commit", "--quiet", "--allow-empty", "-m", "other"], ["checkout", "--quiet", "--detach"]]) {
      const { repo, gh, c, press, opened } = await kept();
      gh.answer("issue create", { out: `${URL}\n`, wait: true });
      c.send(press(2));
      await until(() => (opened().length === 1 ? true : undefined), "the first carry's gh to start");
      c.send(press(3));
      // A draft's answer comes after the second carry was queued.
      await drafted(c, 4);
      git(repo, ...change);
      gh.go("issue create");
      expect((await carried(c, 2)).unwritten, change.join(" ")).not.toBeNull();
      expect([await refused(c, 3), marks(c, 3), opened().length]).toEqual([`Another carry of this decision ran first, so this one opened no issue: the first opened issue #12, ${URL}, and its commit was not made. Carry to #12.`, [true], 1]);
    }
  });

  it("tells a carry that waited behind one whose gh printed no address what that one was told, with the mark, though the checkout moved by its turn (S14)", async () => {
    const { repo, gh, c, press, opened } = await kept();
    gh.answer("issue create", { out: "", wait: true });
    c.send(press(2));
    await until(() => (opened().length === 1 ? true : undefined), "the first carry's gh to start");
    c.send(press(3));
    await drafted(c, 4);
    git(repo, "commit", "--quiet", "--allow-empty", "-m", "other");
    gh.go("issue create");
    const first = await refused(c, 2);
    expect(first).toMatch(/^gh issue create printed no address of an issue, so GitHub may hold the issue/u);
    expect([await refused(c, 3), marks(c, 3), opened().length]).toEqual([`Another carry of this decision ran first, so this one opened no issue: ${first}`, [true], 1]);
  });

  it("carries to a given number that waited behind a carry whose issue was not written, and tells a carry to a new issue that waited behind both what the checkout says, without the mark (S16)", async () => {
    const { repo, gh, c, press, opened, stands } = await kept();
    // The hook refuses the first commit alone.
    const once = join(repo, ".git/refused-once");
    standIn(join(repo, ".git/hooks/pre-commit"), `if [ -e '${once}' ]; then exit 0; fi\ntouch '${once}'\necho 'the hook refuses the carry' >&2\nexit 1`);
    gh.answer("issue create", { out: `${URL}\n`, wait: true });
    c.send(press(2));
    await until(() => (opened().length === 1 ? true : undefined), "the first carry's gh to start");
    c.send(press(3, { to: { issue: 12 } }));
    c.send(press(4));
    await drafted(c, 5);
    gh.go("issue create");
    expect((await carried(c, 2)).unwritten).toBe("the hook refuses the carry");
    expect((await carried(c, 3)).unwritten).toBeNull();
    expect([await refused(c, 4), marks(c, 4), opened().length, stands()[2].includes("state: carried #12")]).toEqual([CARRY_MOVED_SAYS, [undefined], 1, true]);
  });

  it("runs gh with the environment of the person's login shell (A3)", async () => {
    const mine = `if [ "$OWLERY_CASE" = person ]; then if [ "$0" = repo ]; then echo '${JSON.stringify({ url: REPOSITORY, hasIssuesEnabled: true })}'; else echo ${URL}; fi; else echo "another environment" >&2; exit 1; fi`;
    const { c, press } = await kept({ gh: ["/bin/sh", "-c", mine], gateEnv: { PATH: process.env.PATH ?? "/usr/bin:/bin", OWLERY_CASE: "person" } });
    c.send(press(2));
    expect(await carried(c, 2)).toMatchObject({ issue: 12, unwritten: null });
  });

  it("reads the repository of the draft with the environment of the person's login shell (A14)", async () => {
    const mine = `if [ "$OWLERY_CASE" = person ]; then echo '${JSON.stringify({ url: REPOSITORY, hasIssuesEnabled: true })}'; else echo "another environment" >&2; exit 1; fi`;
    const { c } = await kept({ gh: ["/bin/sh", "-c", mine], gateEnv: { PATH: process.env.PATH ?? "/usr/bin:/bin", OWLERY_CASE: "person" } });
    expect(await drafted(c, 2)).toMatchObject({ repository: REPOSITORY, blocked: null });
  });

  it("ends the gh that reads the repository, a draft's and a press's, where the daemon closes, and opens no issue (A14, A7)", async () => {
    const { gh, d, c, press, stands, untouched } = await kept({ commitCloseWaitMs: 100 });
    gh.answer("repo view", { hold: true });
    c.send({ type: "draftCarry", requestId: 2, id: 1, directory: DIRECTORY, decision: 1 });
    c.send(press(3));
    const pids = await until(() => (gh.held().length === 2 ? gh.held() : undefined), "the draft's gh and the press's to start");
    await d.close();
    await until(() => (pids.some(runs) ? undefined : true), "both to end");
    expect([gh.calls(), stands()]).toEqual([[READS_ORIGIN, READS_ORIGIN], untouched]);
  });

  it("ends the gh under way where the daemon closes, and leaves the record as it stood and a carry that waits unstarted (A7)", async () => {
    const { gh, d, c, stands, press, opened, untouched } = await kept({ commitCloseWaitMs: 100 });
    gh.answer("issue create", { hold: true });
    c.send(press(2));
    const pid = await until(() => gh.held()[0], "the opening's gh to start");
    c.send(press(3));
    // A draft's answer comes after the second carry was queued.
    await drafted(c, 4);
    await d.close();
    expect([runs(pid), opened().length, stands()]).toEqual([false, 1, untouched]);
  });
});

describe("the carry of a row that is no decision (#2023)", () => {
  const OTHER = "agentory/threads/4-z";
  const QUESTION = ["# Decisions", "", `${F}aicd`, "question: 1", "asks: May the run push?", "grounds: No document grants it.", "state: open", F, ""].join("\n");
  const PLAN = planOf("`0123abcd`", "", "");
  const ROW = { is: "question", id: 1 };

  /** The daemon and the client of `kept`, whose checkout holds a second directory too, with an open question and two open phases beside a closed one, and the message that carries its question. */
  async function rows(options: Partial<DaemonOptions> = {}) {
    const world = await kept(options);
    const { repo, head, press } = world;
    for (const [path, text] of [["decisions.md", QUESTION], ["frame/plan.md", PLAN]] as const) {
      mkdirSync(dirname(join(repo, OTHER, path)), { recursive: true });
      writeFileSync(join(repo, OTHER, path), text);
    }
    git(repo, "add", "agentory");
    git(repo, "commit", "--quiet", "-m", "docs: a second work's records");
    const text = (path: string): string => readFileSync(join(repo, OTHER, path), "utf8");
    const carry = (requestId: number, more: Record<string, unknown> = {}) => press(requestId, { directory: OTHER, decision: undefined, row: ROW, branch: "main", commit: head(), ...more });
    const holds = () => [head(), git(repo, "status", "--porcelain"), text("decisions.md"), text("frame/plan.md")];
    return { ...world, text, carry, holds };
  }
  const draftOf = async (c: Connected, requestId: number, row: object): Promise<CarryDraft> => {
    c.send({ type: "draftCarry", requestId, id: 1, directory: OTHER, row } as Parameters<Connected["send"]>[0]);
    return (await c.message("carryDraft", (m) => m.requestId === requestId)).draft;
  };

  it("answers the draft with the branch, then opens one issue for a question, and carries the plan's open phases to an issue that exists, which it reads and does not write, and then the settle removes the directory (S13, S14, H3)", async () => {
    const { repo, gh, c, head, carry, text, holds, opened } = await rows();
    const before = holds();
    const draft = await draftOf(c, 2, ROW);
    expect(draft).toMatchObject({ directory: OTHER, row: ROW, branch: "main", commit: head(), title: "Answer question 1 of a work item: `May the run push?`", repository: REPOSITORY, blocked: null });
    expect([gh.calls(), holds()]).toEqual([[READS_ORIGIN], before]);
    c.send(carry(3, { commit: draft.commit, to: { title: draft.title, body: draft.body } }));
    expect(await carried(c, 3)).toMatchObject({ issue: 12, unwritten: null });
    expect([opened(), gh.issueBody()]).toEqual([[`issue create --repo ${REPOSITORY} --title ${draft.title} --body-file -`], draft.body]);
    expect(text("decisions.md")).toBe(QUESTION.replace("state: open", "state: answered\nanswer: carried to #12"));
    c.send(carry(4, { row: { is: "plan" }, to: { issue: 12 } }));
    expect(await carried(c, 4)).toMatchObject({ issue: 12, title: "It exists", unwritten: null });
    expect([opened().length, gh.calls().at(-1)?.startsWith(`issue view 12 --repo ${REPOSITORY} --json `)]).toEqual([1, true]);
    expect(text("frame/plan.md")).toBe(planOf("`0123abcd`", "deferred #12", "deferred #12"));
    expect(git(repo, "log", "-2", "--format=%s").trim().split("\n")).toEqual(["chore: carry the plan's open phases to #12", "chore: carry question 1 to #12"]);
    c.send({ type: "planSettle", requestId: 5, id: 1 });
    const { plan } = await c.message("settlePlan", (m) => m.requestId === 5);
    expect([plan.removes, plan.keeps.map(({ directory }) => directory)]).toEqual([[OTHER], [DIRECTORY]]);
  });

  it("calls no gh and writes nothing where the message names a decision and a row, a row no carry ends, a work item or no branch, or where the checkout moved to another branch (H3)", async () => {
    const { repo, gh, c, carry, holds } = await rows();
    const NAMES = "A carry names the work item's directory, and the decision's number or the row that keeps the directory.";
    const KINDS = "A carry names a question, a stage's question or a row of the closing memo by its number, or the plan's open phases.";
    const before = holds();
    const asks: [Record<string, unknown>, string][] = [
      [{ decision: 1 }, NAMES],
      [{ row: null }, KINDS],
      [{ row: { is: "step", id: 1 } }, KINDS],
      [{ row: { is: "question", id: "1" } }, KINDS],
      [{ row: { is: "memo" } }, KINDS],
      [{ workItemId: 1 }, "A row that keeps a directory is carried in the repository's main checkout, so its carry names no work item."],
      [{ branch: undefined }, "A carry of a row names the branch its draft was read on."],
      [{ branch: "other" }, ROW_MOVED_SAYS],
    ];
    let requestId = 10;
    for (const [more, says] of asks) {
      c.send(carry((requestId += 1), more));
      expect(await refused(c, requestId), JSON.stringify(more)).toBe(says);
    }
    c.send({ type: "draftCarry", requestId: 30, id: 1, directory: OTHER, decision: 1, row: ROW } as unknown as Parameters<Connected["send"]>[0]);
    expect(await refused(c, 30)).toBe(NAMES);
    git(repo, "checkout", "--quiet", "-b", "other");
    c.send(carry(31));
    expect(await refused(c, 31)).toBe(ROW_MOVED_SAYS);
    expect([gh.calls(), holds()]).toEqual([[], before]);
  });

  it("opens no issue where the checkout moved to another branch while the press read the repository, and names the row and not a decision where the remote names another repository (S3, S13)", async () => {
    const { repo, gh, c, carry, opened } = await rows();
    gh.answer("repo view", { out: JSON.stringify({ url: "https://github.com/other/project", hasIssuesEnabled: true }) });
    c.send(carry(2));
    expect(await refused(c, 2)).toContain("so the row was not carried.");
    gh.answer("repo view", { out: JSON.stringify({ url: REPOSITORY, hasIssuesEnabled: true }), wait: true });
    c.send(carry(3));
    await until(() => (gh.calls().length === 2 ? true : undefined), "the press's read of the repository");
    git(repo, "checkout", "--quiet", "-b", "other");
    gh.go("repo view");
    expect([await refused(c, 3), opened()]).toEqual([ROW_MOVED_SAYS, []]);
  });

  it("opens one issue for a question whose commit a hook refused: one that waited behind it is told of the first, each of another row that waited there ends as its own, and a carry to the first's number writes the record (S15)", async () => {
    const { repo, gh, c, carry, text, holds, opened } = await rows();
    const before = holds();
    const hook = join(repo, ".git/hooks/pre-commit");
    standIn(hook, "echo 'the hook refuses the carry' >&2\nexit 1");
    gh.answer("issue create", { out: `${URL}\n`, wait: true });
    c.send(carry(2));
    await until(() => (opened().length === 1 ? true : undefined), "the first carry's gh to start");
    c.send(carry(3));
    c.send(carry(4, { row: { is: "plan" } }));
    // No question of the record has that number, which its own refusal says.
    c.send(carry(7, { row: { is: "question", id: 2 } }));
    // A draft does not wait in the queue, and its answer says that the daemon holds the three carries sent before it.
    await draftOf(c, 5, ROW);
    gh.go("issue create");
    expect((await carried(c, 2)).unwritten).toBe("the hook refuses the carry");
    expect((await carried(c, 4)).unwritten).toBe("the hook refuses the carry");
    expect(await refused(c, 7)).toBe(ROW_GONE_SAYS);
    expect(await refused(c, 3)).toBe(`Another carry of this row ran first, so this one opened no issue: the first opened issue #12, ${URL}, and its commit was not made. Carry to #12.`);
    expect([marks(c, 3), opened().length, holds()]).toEqual([[true], 2, before]);
    standIn(hook, "exit 0");
    c.send(carry(6, { to: { issue: 12 } }));
    expect((await carried(c, 6)).unwritten).toBeNull();
    expect([opened().length, text("decisions.md").includes("answer: carried to #12")]).toEqual([2, true]);
  });
});
