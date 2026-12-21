// layer: daemon
// The number a release takes at its close (`src/daemon/daemon-release-number.ts`
// and its call in `src/daemon/daemon-release-close.ts`, issue #1673,
// `frame/design.md` N1, N4, N6, N7, N9 to N14 and H4): with the daemon's
// option on and the release's work merged, the close's read begins one
// session of the orchestrator before it reads the settle, keeps the sentence
// that the orchestrator is proposing the number while the session runs
// outside the read, and once it ended the release takes the number, which the
// settle's branch, the title of the release's pull request and its tag carry;
// a set with no change, a session that did not begin or failed, and an answer
// that does not read keep the planned number with a sentence, and the close
// goes on; a read that fails keeps nothing and is made again; the daemon's
// close and the repository's removal keep nothing of the judgment; and a
// release takes its number once. Every daemon runs on the fake adapter, on a
// copy of the world of `release-settle-world.ts`, whose stand-in for `gh`
// answers as GitHub would, so no case reaches GitHub or starts an agent.
// What the number decides stands in `release-number.test.ts`, and what the
// store keeps in `releases.test.ts`.
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { type FakeAdapterOptions, fakeAdapter } from "../src/daemon/adapters/fake";
import { ReleaseNumberSubject, type ReleaseNumberUses } from "../src/daemon/daemon-release-number";
import type { HeadlessSession } from "../src/daemon/daemon-role-sessions";
import type { GitHubCli } from "../src/daemon/github";
import type { ReleaseGit } from "../src/daemon/release-close-github";
import { NUMBER_SAYS } from "../src/daemon/release-number";
import { RELEASES_FILE, ReleaseStore } from "../src/daemon/releases";
import { settleBranch, settleSays, settleTitle } from "../src/daemon/release-settle";
import { type Release, releaseMergeWords } from "../src/shared/protocol-release";
import { told } from "./daemon-role-sessions-cases";
import { BRANCH, F, NOW, RELEASE, WORK, named, pullLine, settling } from "./release-settle-world";
import { git } from "./repositories";
import { standIn } from "./stand-ins";
import { until } from "./waits";

/** The grounds of the answer the fake orchestrator gives. */
const GROUNDS = "A person gains a new step in the release's close.";
/** An answer whose one block gives the release `version`. */
const answerOf = (version: string): string => ["The release adds a step.", [`${F}aicd`, `number: ${version}`, `grounds: ${GROUNDS}`, F].join("\n")].join("\n\n");
/** A fake whose orchestrator answers with release 0.9.0, each event `delayMs` after the one before. */
const answering = (more: FakeAdapterOptions = {}) => fakeAdapter({ pieces: () => [answerOf("0.9.0")], ...more });
/** A fake whose sessions hold until they are stopped. */
const holding = () => fakeAdapter({ delayMs: 60_000 });
/** The release `RELEASE` with Owlery to merge it into `main` and tag it. */
const OWLERY: Release = { ...RELEASE, answers: { ...RELEASE.answers, releaseMerge: { by: "owlery", words: releaseMergeWords("owlery", "main"), at: NOW } } };
/** The settle's sentence of a release whose merge the person kept, once its pull request #91 opened. */
const SETTLE_WAITS = settleSays.waits(91, BRANCH);
/** The close's sentence of a release that waits for the settle of `1-a`, with the repository's setting off. */
const WAITS_FOR_SETTLE = "Waits for the settle of the release: agentory/threads/1-a stands on `release/next`, and the settle removes them.";
/** The stand-in's file of the pull requests into the release's branch. */
const PULLS = `pulls-${named(BRANCH)}`;
/** A pull request into the release's branch that is open on GitHub. */
const LATER = pullLine(1002, "feat: work that came later", "open");
/** The close's sentence of a release while `LATER` is open into its branch. */
const WAITS_FOR_LATER = "Waits for the pull requests open into `release/next` to merge or close: #1002 (feat: work that came later).";

/** The releases `releases.json` of the world's run folder holds. */
const kept = (w: { base: string }): Release[] => (JSON.parse(readFileSync(join(w.base, "run", RELEASES_FILE), "utf8")) as { releases: Release[] }).releases;

describe("the number a release takes at its close", () => {
  it("begins one orchestrator's session before the settle, holds the close with the sentence that the number is proposed while it runs, and the release takes the number, which the settle's branch, the title of the release's pull request and its tag carry (N1, N5, N6)", async () => {
    const w = await settling({ release: OWLERY });
    const settlesBefore: string[] = [];
    const adapter = answering({ delayMs: 200, work: () => void settlesBefore.push(git(w.remote, "for-each-ref", "--format=%(refname)", "refs/heads/settle")) });
    const run = await w.start({ roleAdapter: adapter, releaseNumber: true });
    const closed = await run.release((release) => release.state === "closed");
    expect(closed).toMatchObject({ version: "0.9.0", numberTaken: { planned: "0.8.0", grounds: GROUNDS, says: null, at: NOW } });
    expect(run.said()[0]).toBe(NUMBER_SAYS.proposing("0.8.0"));
    // One session, of the orchestrator at its judgment, begun before any settle's branch stood, in the main checkout, given the set and the planned number.
    expect(adapter.starts.map(({ role }) => role)).toEqual([{ role: "orchestrator", stage: "judgment" }]);
    expect(settlesBefore).toEqual([""]);
    const [start] = adapter.starts;
    expect(start?.prompt.split("\n")[0]).toContain(`\`${w.repo}\``);
    expect(start?.prompt).toContain("- The number the release was planned to take, given at its opening: `0.8.0`.");
    expect(start?.prompt).toContain("- The last release's tag: none.");
    expect(start?.prompt).toContain("### #1001, change 1 of 1");
    // The settle's branch and title, the release's pull request's title and the tag carry the number taken, and nothing carries the planned one.
    const settle = settleBranch("0.9.0", w.tip);
    expect(w.remoteAt(settle)).not.toBe("");
    expect(w.remoteAt(settleBranch("0.8.0", w.tip))).toBe("");
    expect(readFileSync(join(w.folder, "title-91"), "utf8").trim()).toBe(settleTitle("0.9.0"));
    expect(readFileSync(join(w.folder, "title-92"), "utf8").trim()).toBe("Release 0.9.0");
    expect(git(w.remote, "rev-parse", "refs/tags/v0.9.0^{}").trim()).toBe(w.remoteAt("main"));
    expect(git(w.remote, "tag", "--list")).toBe("v0.9.0\n");
  });

  it("settles under the number a judgment took while the read that follows it waited on GitHub, and not under the planned one (N6)", async () => {
    const w = await settling();
    // A `gh` that holds each list of the pull requests into a branch while `hold` stands, and notes in `held` that one was held, then answers as the world's.
    const folder = join(w.base, "held-gh");
    mkdirSync(folder);
    standIn(join(folder, "gh"), [`d='${folder}'`, 'case "$1 $2" in "api repos/{owner}/{repo}/pulls?"*) if [ -e "$d/hold" ]; then touch "$d/held"; while [ -e "$d/hold" ] && [ -e "$0" ]; do sleep 0.05; done; fi ;; esac', `exec '${join(w.folder, "gh")}' "$@"`].join("\n"));
    let answer: () => void = () => undefined;
    const adapter = answering({ work: () => new Promise<void>((resolve) => (answer = resolve)) });
    const run = await w.start({ roleAdapter: adapter, releaseNumber: true, gh: [join(folder, "gh")] });
    await run.release((release) => release.close?.says === NUMBER_SAYS.proposing("0.8.0"));
    writeFileSync(join(folder, "hold"), "");
    await run.c.until(() => (existsSync(join(folder, "held")) ? true : undefined));
    // The session ends while a read of the release waits on its list of the pull requests, which began before the number was taken.
    answer();
    await run.release((release) => release.version === "0.9.0");
    rmSync(join(folder, "hold"));
    await run.release((release) => release.close?.says === SETTLE_WAITS);
    expect(w.remoteAt(settleBranch("0.9.0", w.tip))).not.toBe("");
    expect(w.remoteAt(w.settle)).toBe("");
  });

  it("keeps the planned number with its sentence and goes on with the close in the same read where the set holds no change or the role sessions refuse to begin the session, which begins no session (N9)", async () => {
    for (const [given, says] of [
      ["no change", NUMBER_SAYS.noChange("0.8.0")],
      ["refused", "The orchestrator's session did not start, so the release keeps its planned number 0.8.0: the fake adapter cannot launch a role: it does not declare role-tools"],
    ] as const) {
      const w = await settling();
      if (given === "no change") w.set(PULLS, "");
      const adapter = given === "refused" ? fakeAdapter({ features: [] }) : answering();
      const run = await w.start({ roleAdapter: adapter, releaseNumber: true });
      const settled = await run.release((release) => release.close?.says === SETTLE_WAITS);
      expect(settled.numberTaken, given).toMatchObject({ planned: "0.8.0", grounds: null, at: NOW });
      expect(settled.numberTaken?.says?.startsWith(says), `${given}: ${String(settled.numberTaken?.says)}`).toBe(true);
      expect([settled.version, run.said()], given).toEqual(["0.8.0", [SETTLE_WAITS]]);
      expect(adapter.starts, given).toEqual([]);
      expect(w.remoteAt(w.settle), given).not.toBe("");
      await run.d.close();
    }
  });

  it("keeps the planned number with its sentence where the session failed or its answer gives no number, and goes on with the close at the read that follows (N7, N9)", async () => {
    for (const [adapter, says] of [
      [fakeAdapter({ fail: "result" }), "The orchestrator's session failed, so the release keeps its planned number 0.8.0: the fake adapter was told to fail."],
      [fakeAdapter({ pieces: () => ["No block."] }), "The orchestrator's answer gives no number, so the release keeps its planned number 0.8.0: it holds no release's number: no `aicd` block of it opens with `number:`."],
    ] as const) {
      const w = await settling();
      const run = await w.start({ roleAdapter: adapter, releaseNumber: true });
      const settled = await run.release((release) => release.close?.says === SETTLE_WAITS);
      expect(settled).toMatchObject({ version: "0.8.0", numberTaken: { planned: "0.8.0", grounds: null, says, at: NOW } });
      expect(run.said()).toEqual([NUMBER_SAYS.proposing("0.8.0"), SETTLE_WAITS]);
      expect(adapter.starts).toHaveLength(1);
      await run.d.close();
    }
  });

  it("begins no judgment while a pull request is open into the release's branch, and judges the number once it closed (N2)", async () => {
    const w = await settling();
    w.set(PULLS, `${WORK}\n${LATER}\n`);
    const adapter = answering();
    const run = await w.start({ roleAdapter: adapter, releaseNumber: true });
    const held = await run.release((release) => release.close?.says === WAITS_FOR_LATER);
    expect([held.numberTaken, adapter.starts]).toEqual([null, []]);
    w.closePull(1002, false);
    expect(await run.release((release) => release.version === "0.9.0")).toMatchObject({ numberTaken: { planned: "0.8.0", grounds: GROUNDS } });
    expect(adapter.starts).toHaveLength(1);
  });

  it("begins no session and keeps no number where a read before the session fails, keeps the close's sentence with git's words, and judges at the next read that holds (N10)", async () => {
    const w = await settling({ release: { ...RELEASE, defaultBranch: "trunk" } });
    const adapter = answering();
    const run = await w.start({ roleAdapter: adapter, releaseNumber: true });
    const failed = await run.release((release) => release.close?.says?.startsWith("Owlery could not read the close of release 0.8.0") === true);
    expect(failed.close?.says).toMatch(/^Owlery could not read the close of release 0.8.0, and reads it again: git fetch exited with code 128: .*trunk/u);
    expect([failed.numberTaken, adapter.starts]).toEqual([null, []]);
    git(w.repo, "push", "--quiet", "origin", "main:trunk");
    expect(await run.release((release) => release.version === "0.9.0")).toMatchObject({ numberTaken: { planned: "0.8.0", grounds: GROUNDS } });
    expect(adapter.starts).toHaveLength(1);
  });

  it("begins no second session at the reads of the release while its judgment runs, keeps its sentence, reads another release's close beside it, and reads the release again once the session ended with no wait for the interval (N4)", async () => {
    let answer: () => void = () => undefined;
    const w = await settling();
    const OTHER: Release = { ...RELEASE, id: 2, version: "0.7.5", branch: "release/other" };
    writeFileSync(join(w.base, "run", RELEASES_FILE), JSON.stringify({ nextReleaseId: 3, releases: [RELEASE, OTHER] }), { mode: 0o600 });
    const adapter = answering({ work: () => new Promise<void>((resolve) => (answer = resolve)) });
    const run = await w.start({ roleAdapter: adapter, releaseNumber: true });
    await run.release((release) => release.id === 1 && release.close?.says === NUMBER_SAYS.proposing("0.8.0"));
    const reads = w.reads();
    await run.c.until(() => (w.reads() >= reads + 2 ? true : undefined));
    // The other release's close was read while the session works, and the release's own reads kept the sentence and began no session.
    await run.release((release) => release.id === 2 && typeof release.close?.says === "string");
    expect(adapter.starts).toHaveLength(1);
    // The judgment is given the versions of the repository's other releases, and not the release's own (N5).
    expect(adapter.starts[0]?.prompt).toContain("- The other releases Owlery holds for the repository that are not closed: `0.7.5`. A number of one of these does not read.");
    const saidOf = (id: number): string[] => [...new Set(run.c.messages.flatMap((m) => (m.type === "ready" || m.type === "inbox" ? (m.releases ?? []).filter((release) => release.id === id).flatMap((release) => release.close?.says ?? []) : [])))];
    expect(saidOf(1)).toEqual([NUMBER_SAYS.proposing("0.8.0")]);
    answer();
    await run.release((release) => release.id === 1 && release.version === "0.9.0");
    expect(adapter.starts).toHaveLength(1);
    await run.d.close();

    // With the timed reads an hour apart, the read that follows the session's end is the one the end asks for.
    const v = await settling({ settles: false });
    const ended = answering();
    const again = await v.start({ roleAdapter: ended, releaseNumber: true, releaseCloseMs: 3_600_000 });
    const waits = await again.release((release) => release.close?.says === WAITS_FOR_SETTLE);
    expect(waits.version).toBe("0.9.0");
    expect(again.said()).toEqual([NUMBER_SAYS.proposing("0.8.0"), WAITS_FOR_SETTLE]);
  });

  it("keeps nothing of a judgment the daemon's close ended, and the next daemon judges the release again at its first read (N11)", async () => {
    const w = await settling();
    const run = await w.start({ roleAdapter: holding(), releaseNumber: true });
    await run.release((release) => release.close?.says === NUMBER_SAYS.proposing("0.8.0"));
    const numbers = (run.d as unknown as { parts: { releaseNumber: ReleaseNumberSubject } }).parts.releaseNumber;
    await run.d.close();
    expect(kept(w).map(({ version, numberTaken }) => [version, numberTaken ?? null])).toEqual([["0.8.0", null]]);
    // The daemon's close ended the judgment's wait, so the closed subject holds no judgment of the release, and a step owed nothing says nothing.
    expect(await numbers.step(1, { folder: w.repo, cli: {} as GitHubCli, git: () => Promise.resolve("") }, { workItems: [], openPullRequests: [], merged: [], tip: "" })).toBeNull();
    const adapter = answering();
    const next = await w.start({ roleAdapter: adapter, releaseNumber: true });
    expect(await next.release((release) => release.version === "0.9.0")).toMatchObject({ numberTaken: { planned: "0.8.0", grounds: GROUNDS } });
    expect(adapter.starts).toHaveLength(1);
  });

  it("stops the judgment's session as a request stops one at the repository's removal, and keeps nothing of it (N12)", async () => {
    const w = await settling();
    const run = await w.start({ roleAdapter: holding(), releaseNumber: true });
    await run.release((release) => release.close?.says === NUMBER_SAYS.proposing("0.8.0"));
    const session = await run.c.until(() => told(run.c).find((info) => info.state === "working"));
    const id = (await run.c.message("inbox", (m) => m.repositories.length > 0)).repositories[0]?.id;
    run.c.send({ type: "removeRepository", requestId: 6, id, workItems: [1], running: { panes: [], headless: [] } });
    await run.c.message("done", (m) => m.requestId === 6);
    expect(await run.c.until(() => told(run.c).find((info) => info.id === session.id && info.state === "failed"))).toMatchObject({ stopped: "request", error: "the repository was removed while the orchestrator judged a release's number" });
    await run.d.close();
    expect(kept(w).map(({ version, numberTaken }) => [version, numberTaken ?? null])).toEqual([["0.8.0", null]]);
  });

  it("judges the number of a release no store holds, of a branch whose set holds a change and of one whose set holds none, and keeps, opens and pushes nothing (H5)", async () => {
    const w = await settling();
    const adapter = answering();
    const run = await w.start({ roleAdapter: adapter, releaseNumber: true, releaseClose: false });
    git(w.repo, "tag", "v0.7.0", "main");
    git(w.repo, "push", "--quiet", "origin", "v0.7.0");
    const store = readFileSync(join(w.base, "run", RELEASES_FILE), "utf8");
    const refs = git(w.remote, "for-each-ref");
    const numbers = (run.d as unknown as { parts: { releaseNumber: ReleaseNumberSubject | null } }).parts.releaseNumber;
    const apart = { id: 0, repositoryId: 1, version: "0.8.0", branch: BRANCH, remote: "origin", defaultBranch: "main" };
    // A pull request merged into `main` whose merge commit `main`'s tip holds, as each one GitHub lists into the default branch.
    w.set("pulls-main", `${JSON.stringify({ number: 1000, title: "feat: earlier work", body: "", state: "closed", merged_at: "2026-12-14T10:00:00Z", merge_commit_sha: w.remoteAt("main"), repository: "owner/project" })}\n`);
    const judged = await numbers?.judgeApart(apart);
    expect(judged).toMatchObject({ changes: 1, lastTag: "v0.7.0", taken: { version: "0.9.0", grounds: GROUNDS }, says: null, session: { state: "finished" } });
    expect(adapter.starts[0]?.prompt).toContain("- The last release's tag on the remote: `v0.7.0`.");
    expect(await numbers?.judgeApart({ ...apart, branch: "main" })).toEqual({ changes: 0, lastTag: "v0.7.0", taken: null, says: NUMBER_SAYS.noChange("0.8.0"), session: null });
    expect(adapter.starts).toHaveLength(1);
    expect(readFileSync(join(w.base, "run", RELEASES_FILE), "utf8")).toBe(store);
    expect(git(w.remote, "for-each-ref")).toBe(refs);
    expect(w.calls().every((call) => call.startsWith("api repos/{owner}/{repo}/pulls?"))).toBe(true);
  });

  it("takes the answer of a judgment during which a pull request opened into the branch, then holds the close for it, and takes no second number once it merged (N13, N14)", async () => {
    const w = await settling();
    const adapter = answering({ work: () => w.set(PULLS, `${WORK}\n${LATER}\n`) });
    const run = await w.start({ roleAdapter: adapter, releaseNumber: true });
    const held = await run.release((release) => release.close?.says === WAITS_FOR_LATER);
    expect(held).toMatchObject({ version: "0.9.0", numberTaken: { planned: "0.8.0", grounds: GROUNDS } });
    w.closePull(1002, true);
    await run.release((release) => release.close?.says === SETTLE_WAITS);
    expect(adapter.starts).toHaveLength(1);
    expect(w.remoteAt(settleBranch("0.9.0", w.tip))).not.toBe("");
    expect(run.latest()).toMatchObject({ version: "0.9.0", numberTaken: held.numberTaken });
  });

  it("sends every client the lists once the release took the number its session gave, and asks for the close's read again, called on its own with stand-ins for the store's neighbours and the session (H1, N4)", async () => {
    const store = new ReleaseStore(undefined, () => NOW);
    store.add({ repositoryId: 1, version: "0.8.0", remote: "origin", defaultBranch: "main", issues: [7], versionMove: 7, order: "", answers: RELEASE.answers, proposal: null });
    store.set(1, { state: "open" });
    let sent = 0;
    const reread: number[] = [];
    const session = { info: { state: "finished", answer: answerOf("0.9.0"), error: null, stopped: null }, ended: Promise.resolve(), started: Promise.resolve({}) } as unknown as HeadlessSession;
    const uses = { store: { repositories: () => [] }, releases: store, roleSessions: { beginForRepository: () => session, stopHeadless: () => undefined }, broadcastInbox: () => (sent += 1), reread: (id: number) => reread.push(id) } as unknown as ReleaseNumberUses;
    const subject = new ReleaseNumberSubject({ now: () => NOW }, uses);
    const repoGit: ReleaseGit = (args) => Promise.resolve(args[0] === "rev-parse" ? "a".repeat(40) : "");
    const facts = { workItems: [{ issue: 7, branch: "feat/work", archived: false, pullRequest: { number: 1001, state: "merged" as const } }], openPullRequests: [], merged: [{ number: 1001, title: "feat: the work", body: "", mergeCommit: null }], tip: "b".repeat(40) };
    expect(await subject.step(1, { folder: "/nowhere", cli: {} as GitHubCli, git: repoGit }, facts)).toBe(NUMBER_SAYS.proposing("0.8.0"));
    await until(() => (reread.length > 0 ? true : undefined), "the read of the close asked again");
    expect([sent, reread, store.release(1)?.version]).toEqual([1, [1], "0.9.0"]);
    await subject.close();
  });
});
