// layer: daemon
// The settler's judgment the daemon's settle of a release runs before the
// removal (`src/daemon/daemon-release-settle-judgment.ts` and its call in
// `src/daemon/daemon-release-settle.ts`, #1633's `frame/design.md` *Scope*
// items 4 and 5, H3 to H5, A1, A3, A6 to A13): with the repository's
// setting on and the release's work merged, where the release's records hold
// a design under the policy root or a memo of the form before this one, the
// daemon runs one settler's session in a worktree of its own at the tip
// before it pushes anything, commits what it wrote that the commit takes,
// reads the removal at that commit, and opens the settle's pull request with
// the settler's account; where the session changed nothing the commit takes,
// the settle is the removal alone; a settle's branch that already holds
// a settle of the tip is taken with no session; a session that did not end
// well, or left a memo unread, pushes nothing and is not begun again for the
// tip; Owlery does not merge what a settler wrote; and the next daemon
// removes the worktree a closed one left; and the settle's commit moves the
// version files read at the commit it stands on (#1698's `frame/design.md`
// S3). Every daemon runs on the
// fake adapter, whose settler writes in the worktree it is started in, on a
// copy of the world of `release-settle-world.ts`. What the judgment decides
// stands in `release-settle-judgment.test.ts`, its worktree and its commit in
// `release-settle-worktree.test.ts`, and the reading of a settle's branch in
// `release-settle-github.test.ts`.
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { describe, expect, it } from "vitest";
import { type FakeAdapter, type FakeAdapterOptions, fakeAdapter } from "../src/daemon/adapters/fake";
import { endsRowsSays, settleBranch, settleSays } from "../src/daemon/release-settle";
import { NO_ACCOUNT_SAYS, judgmentSays } from "../src/daemon/release-settle-judgment";
import { SETTLE_WORKTREE_PREFIX } from "../src/daemon/release-settle-worktree";
import { SETTLE_SUBJECT } from "../src/daemon/settle-removal";
import { stopsSays } from "../src/daemon/version-files";
import { releaseMergeWords } from "../src/shared/protocol-release";
import { settled } from "./daemon-run";
import { heldWork } from "./held-work";
import { stageDiskSays } from "../src/renderer/view/machine";
import { READING } from "./daemon-machine-cases";
import { told } from "./daemon-role-sessions-cases";
import { BRANCH, F, NOW, RELEASE, T, routing, settling, write } from "./release-settle-world";
import { PART_ROW, partMemo, planOf } from "./part-records";
import { git } from "./repositories";
import { ship } from "./shipped-release";

/** A closing memo of the form before this one, which the settler rewrites. */
const OLD_MEMO = ["# Closing memo: 1-a", "", "## Not verified", "", "| Item | Who must answer |", "|---|---|", "| The run | the orchestrator |", ""].join("\n");
/** A closing memo that holds no open row, as the settler rewrites the one before it. */
const NONE_MEMO = ["# Closing memo: 1-a", "", `${F}aicd`, "unverified: none", "grounds: The settler read the run's record.", F, ""].join("\n");
/** The settler's account the fake adapter answers with. */
const ACCOUNT = "Wrote the rule into `docs/rules.md`.";
const WAITS = settleSays.waits(91, BRANCH);
/** The release with Owlery to merge it into `main` and tag it. */
const OWLERY = { ...RELEASE, answers: { ...RELEASE.answers, releaseMerge: { by: "owlery" as const, words: releaseMergeWords("owlery", "main"), at: NOW } } };

/** Pushes a commit of the release's branch that writes each file `files` names with its text, and gives the remote's new tip. */
function tipWith(w: { repo: string; remote: string }, files: Record<string, string>): string {
  git(w.repo, "switch", "--quiet", BRANCH);
  for (const [path, text] of Object.entries(files)) write(w.repo, path, text);
  git(w.repo, "add", "--all");
  git(w.repo, "commit", "--quiet", "-m", "docs: the release's design");
  git(w.repo, "push", "--quiet", "origin", BRANCH);
  git(w.repo, "switch", "--quiet", "main");
  return git(w.remote, "rev-parse", `refs/heads/${BRANCH}`).trim();
}

/** The world's tip with the policy root `docs`, and `1-a`'s design, which owes a judgment. */
const DESIGNED = { "docs/rules.md": "# Rules\n", [`${T}/1-a/frame/design.md`]: "# Design\n" };

/**
 * A fake adapter whose settler writes each file `files` names in the folder
 * it is started in, and answers with `ACCOUNT`, each event of its session
 * `delayMs` after the one before; each start notes, from the remote, whether
 * a settle's branch stood when it was started.
 */
function settler(remote: string, files: Record<string, string>, delayMs = 0, more: FakeAdapterOptions = {}): FakeAdapter & { pushedBefore: string[] } {
  const pushedBefore: string[] = [];
  const adapter = fakeAdapter({
    work: (cwd, _prompt, role) => {
      pushedBefore.push(git(remote, "for-each-ref", "--format=%(refname)", "refs/heads/settle"));
      if (role?.role === "settler") for (const [path, text] of Object.entries(files)) write(cwd, path, text);
    },
    pieces: () => [ACCOUNT],
    delayMs,
    ...more,
  });
  return Object.assign(adapter, { pushedBefore });
}

/** The folders of the clone's worktrees that git lists. */
const worktreesOf = (repo: string): string[] =>
  git(repo, "worktree", "list", "--porcelain")
    .split("\n")
    .filter((line) => line.startsWith("worktree "))
    .map((line) => line.slice("worktree ".length));

/** Waits until the stand-in has answered `more` reads of the close after this call. */
async function readsMore(w: { reads: () => number }, run: { c: { until: <T>(read: () => T | undefined) => Promise<T> } }, more = 2): Promise<void> {
  const reads = w.reads();
  await run.c.until(() => (w.reads() >= reads + more ? true : undefined));
}

/** A daemon started on the world, with the client whose lists the case reads. */
type Run = Awaited<ReturnType<Awaited<ReturnType<typeof settling>>["start"]>>;

/** The sentences the lists have carried for the release's close, null where it kept none, in the order they came, one that came again after another among them. */
const sentences = ({ c }: Run): (string | null)[] =>
  c.messages.flatMap((m) => (m.type === "ready" || m.type === "inbox" ? (m.releases ?? []).map(({ close }) => close?.says ?? null) : [])).filter((says, at, all) => at === 0 || says !== all[at - 1]);

/**
 * Holds, after `more` later reads of the close, that the daemon has begun
 * `begun` judgments, each with its settler's session, where each of them
 * ended before the next could begin. A session reaches the adapter only once
 * its worktree is made, outside the close's read, so on a slow machine the
 * adapter's starts can lack one whose judgment has begun. The read that
 * begins a judgment keeps the sentence that a session works
 * (`src/daemon/daemon-release-settle.ts#judgeSettle`) and sends it in the
 * lists before the next read starts, so the case counts how often that
 * sentence came after another, and then the starts (#1753). A judgment begun
 * beside one that runs changes no sentence, and this does not see it.
 */
async function begunSessions(w: { reads: () => number }, run: Run, adapter: FakeAdapter, begun: number, more = 2): Promise<void> {
  await readsMore(w, run, more);
  // What the reads sent has reached the client once a refusal asked for after them has.
  await settled(run.c);
  const works = judgmentSays.working("0.8.0", "").split(" at the tip ")[0] ?? "";
  expect(sentences(run).filter((says) => says?.startsWith(works) === true)).toHaveLength(begun);
  expect(adapter.starts).toHaveLength(begun);
}

/**
 * Pushes to the settle's branch `branch` a commit on `tip` that writes each
 * file `files` names, as another daemon's judgment, and where `removes` says
 * the removal of `1-a` on it, and gives the branch's commit.
 */
function pushTheirs(w: { base: string; repo: string }, tip: string, branch: string, files: Record<string, string>, removes: boolean): string {
  const folder = join(w.base, "theirs");
  git(w.repo, "worktree", "add", "--quiet", "--detach", folder, tip);
  for (const [path, text] of Object.entries(files)) write(folder, path, text);
  git(folder, "add", "--all");
  git(folder, "commit", "--quiet", "-m", "docs: settle the rule changes and the open rows of release 0.8.0");
  if (removes) {
    git(folder, "rm", "--quiet", "-r", `${T}/1-a`);
    git(folder, "commit", "--quiet", "-m", SETTLE_SUBJECT);
  }
  const theirs = git(folder, "rev-parse", "HEAD").trim();
  git(w.repo, "worktree", "remove", "--force", folder);
  git(w.repo, "push", "--quiet", "origin", `${theirs}:refs/heads/${branch}`);
  return theirs;
}

describe("the settler's judgment of a release's settle", () => {
  it("runs one settler's session in a worktree of its own at the tip before it pushes anything, commits the documents it wrote on the tip, puts the removal on that commit, and opens the settle's pull request with the settler's account and the paths it left out (A1, A3, A9, H3 to H5)", async () => {
    const w = await settling();
    const tip = tipWith(w, DESIGNED);
    // The session spans several reads of the close, each of which finds it at work.
    const adapter = settler(w.remote, { "docs/rules.md": "# Rules\n\nA rule the design stated.\n", "notes.txt": "a note\n" }, 300);
    const run = await w.start({ roleAdapter: adapter });
    await run.release((release) => release.close?.says === WAITS);
    expect(run.said()).toEqual([judgmentSays.working("0.8.0", tip), WAITS]);
    // One session, of the settler, started before any settle's branch stood, in a worktree of the clone under the folder of worktrees that the prompt names, and removed once it ended.
    expect(adapter.starts.map(({ role }) => role)).toEqual([{ role: "settler", stage: "settle" }]);
    expect(adapter.pushedBefore).toEqual([""]);
    const [start] = adapter.starts;
    const cwd = start?.cwd ?? "";
    expect(dirname(cwd)).toBe(join(w.root, "project"));
    expect(start?.prompt).toContain(`Your worktree's top is \`${cwd}\``);
    expect(start?.prompt).toContain(`- The tip of that branch, which your worktree holds: \`${tip}\`.`);
    expect(existsSync(cwd)).toBe(false);
    expect(git(w.repo, "worktree", "list", "--porcelain")).not.toContain(cwd);
    // The branch holds the judgment's commit on the tip, with the document alone, and the removal's commit on it.
    const branch = settleBranch("0.8.0", tip);
    const settled = w.remoteAt(branch);
    const judged = git(w.remote, "rev-parse", `${settled}^`).trim();
    expect(git(w.remote, "rev-list", "--parents", "-n", "1", judged).trim()).toBe(`${judged} ${tip}`);
    expect(git(w.remote, "diff", "--name-status", "--no-renames", tip, judged).trim()).toBe("M\tdocs/rules.md");
    expect(git(w.remote, "log", "-1", "--format=%s%n%(trailers:key=AICD-Routing,valueonly)", judged).trim()).toBe("docs: settle the rule changes and the open rows of release 0.8.0\nno work item");
    expect(git(w.remote, "diff", "--name-status", "--no-renames", judged, settled).trim().split("\n")).toEqual([`D\t${T}/1-a/frame/design.md`, `D\t${T}/1-a/routing.md`]);
    expect(git(w.remote, "log", "-1", "--format=%s", settled).trim()).toBe(SETTLE_SUBJECT);
    expect(w.body(branch).trimEnd()).toBe(
      [
        "Owlery opened this pull request to settle release 0.8.0: the repository's setting \"Settle a release once its work has merged\" is on, and each work item of the release has merged into `release/next`.",
        "",
        "A settler's session wrote the release's rule changes into the policy documents and decided the open rows of its closing memos before the removal, in this pull request's first commit. No party has read what the settler wrote, so Owlery does not merge this pull request, whatever the release's answer on its merge: you read it and merge it into `release/next`.",
        "",
        "## What the settler wrote and decided",
        "",
        `${F}text`,
        ACCOUNT,
        F,
        "",
        "## Paths the session changed that this pull request does not hold",
        "",
        "- `notes.txt`",
        "",
        "## Directories it removes",
        "",
        `- \`${T}/1-a\``,
        "",
        "## Directories it keeps",
        "",
        `- \`${T}/2-b\``,
        "  - Line 3 of `decisions.md`: ``question 2 is open; asks: May the run push the branch to `origin`?``",
        "",
        endsRowsSays("release/next"),
      ].join("\n"),
    );
    // Later reads find the pull request open, and start no second session.
    await begunSessions(w, run, adapter, 1);
    expect(w.opened(branch)).toHaveLength(1);
  });

  it.each(["stands in the clone too", "stands on the remote alone", "stands on another commit in the clone"])("hands the settler the work of the release alone on a branch an earlier release was shipped from and that never took the default branch back, and none of what that release kept, where that release's tag %s, and moves no tag of the clone (#1744's S1)", async (where) => {
    const w = await settling();
    // The release before this one kept `2-b` and left `1-a`, each with a design, and its merge commit on `main` holds the tag.
    tipWith(w, { ...DESIGNED, [`${T}/2-b/frame/design.md`]: "# Design\n" });
    git(w.repo, "switch", "--quiet", BRANCH);
    ship(w.repo, "merge", BRANCH, "main", "v0.7.0");
    git(w.repo, "push", "--quiet", "origin", "main", "v0.7.0");
    const [tagged, first] = [git(w.repo, "rev-parse", "refs/tags/v0.7.0"), git(w.repo, "rev-parse", BRANCH)];
    // As where a person or another machine tagged the release, and where a person's own tag has its name.
    if (where !== "stands in the clone too") git(w.repo, "tag", "--delete", "v0.7.0");
    if (where === "stands on another commit in the clone") git(w.repo, "tag", "v0.7.0", BRANCH);
    const tip = tipWith(w, { [`${T}/3-c/routing.md`]: routing("feat/c"), [`${T}/3-c/frame/design.md`]: "# Design\n" });
    const adapter = settler(w.remote, { "docs/rules.md": "# Rules\n\nA rule the design stated.\n" });
    const run = await w.start({ roleAdapter: adapter });
    await run.release((release) => release.close?.says === WAITS);
    expect(adapter.starts).toHaveLength(1);
    const prompt = adapter.starts[0]?.prompt ?? "";
    expect(prompt).toContain(`- The tip of that branch, which your worktree holds: \`${tip}\`.`);
    expect(prompt.match(/^- `agentory\/threads\/[^`]+`/gmu)).toEqual([`- \`${T}/3-c\``]);
    expect(git(w.repo, "rev-parse", "refs/tags/v0.7.0")).toBe(where === "stands on another commit in the clone" ? first : tagged);
  });

  it("judges a tip whose every directory the close keeps where a memo of the form before this one stands, reads the close again once the judgment ended, and the removal at the judgment's commit takes the directory whose memo the settler rewrote (A1, A5)", async () => {
    const w = await settling();
    const tip = tipWith(w, { [`${T}/1-a/gaps.md`]: OLD_MEMO });
    const adapter = settler(w.remote, { [`${T}/1-a/gaps.md`]: NONE_MEMO });
    // No timed read comes within the case, so the read that pushes the settle is the one the judgment's end asks for.
    const run = await w.start({ roleAdapter: adapter, releaseCloseMs: 600_000 });
    await run.release((release) => release.close?.says === WAITS);
    expect(adapter.starts).toHaveLength(1);
    // The tip holds no policy root, so the prompt names no design.
    expect(adapter.starts[0]?.prompt).toContain(`- \`${T}/1-a\`: its \`gaps.md\` reads \`old form\`:`);
    const settled = w.remoteAt(settleBranch("0.8.0", tip));
    const judged = git(w.remote, "rev-parse", `${settled}^`).trim();
    expect(git(w.remote, "diff", "--name-status", "--no-renames", tip, judged).trim()).toBe(`M\t${T}/1-a/gaps.md`);
    expect(git(w.remote, "show", `${judged}:${T}/1-a/gaps.md`)).toBe(NONE_MEMO);
    expect(git(w.remote, "diff", "--name-status", "--no-renames", judged, settled).trim().split("\n")).toEqual([`D\t${T}/1-a/gaps.md`, `D\t${T}/1-a/routing.md`]);
  });

  it("hands the settler no work item with a part still to merge, commits no change of its memo, and keeps a directory whose memo the settler rewrote into one that names a later part (#2010's S12, S22)", async () => {
    const w = await settling();
    const parts = { [`${T}/3-p/frame/design.md`]: "# Design\n", [`${T}/3-p/frame/plan.md`]: planOf("831c70062", ""), [`${T}/4-m/gaps.md`]: partMemo("open") };
    const tip = tipWith(w, { "docs/rules.md": "# Rules\n", [`${T}/1-a/gaps.md`]: OLD_MEMO, ...parts });
    const adapter = settler(w.remote, { "docs/rules.md": "# Rules\n\nA rule the design stated.\n", [`${T}/1-a/gaps.md`]: partMemo("open"), [`${T}/4-m/gaps.md`]: partMemo("closed") });
    const run = await w.start({ roleAdapter: adapter });
    await run.release((release) => release.close?.says === WAITS);
    expect((adapter.starts[0]?.prompt ?? "").match(/^- `agentory\/threads\/[^`]+`/gmu)).toEqual([`- \`${T}/1-a\``, `- \`${T}/2-b\``]);
    const branch = settleBranch("0.8.0", tip);
    expect(git(w.remote, "diff", "--name-status", "--no-renames", tip, w.remoteAt(branch)).trim().split("\n")).toEqual([`M\t${T}/1-a/gaps.md`, "M\tdocs/rules.md"]);
    expect(w.body(branch)).toContain(`- \`${T}/1-a\`\n  - \`${PART_ROW.why}\``);
    expect(w.body(branch)).toContain(`does not hold\n\n- \`${T}/4-m/gaps.md\``);
  });

  it("settles as the removal alone on the tip where the session changed no path the commit takes, and names the path it left nowhere (A11)", async () => {
    const w = await settling();
    const tip = tipWith(w, DESIGNED);
    const adapter = settler(w.remote, { "notes.txt": "a note\n" });
    const run = await w.start({ roleAdapter: adapter });
    await run.release((release) => release.close?.says === WAITS);
    expect(adapter.starts).toHaveLength(1);
    const branch = settleBranch("0.8.0", tip);
    const settled = w.remoteAt(branch);
    expect(git(w.remote, "rev-list", "--parents", "-n", "1", settled).trim()).toBe(`${settled} ${tip}`);
    expect(git(w.remote, "diff", "--name-status", "--no-renames", tip, settled).trim().split("\n")).toEqual([`D\t${T}/1-a/frame/design.md`, `D\t${T}/1-a/routing.md`]);
    const body = w.body(branch);
    expect(body).toContain("Its one commit removes the work records Owlery's settle reader does not keep.");
    expect(body).not.toContain("settler");
    expect(body).not.toContain("notes.txt");
    await begunSessions(w, run, adapter, 1);
  });

  it("moves the version files in the settle's commit on the judgment's commit, read at that commit, and on the tip where the session changed no path the commit takes, and names each in the body (#1698's `frame/design.md` H4, S3)", async () => {
    const VERSIONED = { ...DESIGNED, "agentory/config.json": `${JSON.stringify({ "Version files": ["VERSION"] })}\n`, VERSION: "0.7.1-next\n" };
    const MOVED = "## Files whose version it moves\n\n- `VERSION`: from `0.7.1-next` to `0.8.0`\n\n## Directories it removes";
    const SUBJECT = "chore: settle the released work records and move the version to 0.8.0";
    const w = await settling();
    const tip = tipWith(w, VERSIONED);
    const run = await w.start({ roleAdapter: settler(w.remote, { "docs/rules.md": "# Rules\n\nA rule the design stated.\n" }) });
    await run.release((release) => release.close?.says === WAITS);
    const branch = settleBranch("0.8.0", tip);
    const settled = w.remoteAt(branch);
    const judged = git(w.remote, "rev-parse", `${settled}^`).trim();
    expect(git(w.remote, "diff", "--name-status", "--no-renames", tip, judged).trim()).toBe("M\tdocs/rules.md");
    expect(git(w.remote, "diff", "--name-status", "--no-renames", judged, settled).trim().split("\n")).toEqual(["M\tVERSION", `D\t${T}/1-a/frame/design.md`, `D\t${T}/1-a/routing.md`]);
    expect(git(w.remote, "show", `${settled}:VERSION`)).toBe("0.8.0\n");
    expect(git(w.remote, "log", "-1", "--format=%s", settled).trim()).toBe(SUBJECT);
    expect(w.body(branch)).toContain(MOVED);
    // A session that changed no path the commit takes leaves the settle's commit on the tip, which removes and moves.
    const alone = await settling();
    const at = tipWith(alone, VERSIONED);
    const second = await alone.start({ roleAdapter: settler(alone.remote, { "notes.txt": "a note\n" }) });
    await second.release((release) => release.close?.says === WAITS);
    const own = alone.remoteAt(settleBranch("0.8.0", at));
    expect(git(alone.remote, "rev-list", "--parents", "-n", "1", own).trim()).toBe(`${own} ${at}`);
    expect(git(alone.remote, "diff", "--name-status", "--no-renames", at, own).trim().split("\n")).toEqual(["M\tVERSION", `D\t${T}/1-a/frame/design.md`, `D\t${T}/1-a/routing.md`]);
    expect(git(alone.remote, "log", "-1", "--format=%s", own).trim()).toBe(SUBJECT);
    expect(alone.body(settleBranch("0.8.0", at))).toContain(MOVED);
  });

  it("stops with the version file's sentence and pushes nothing where a file the judgment's commit wrote names a version that is not older, read at that commit and not at the tip, the stop `settle` of a release Owlery merges (#1698's `frame/design.md` H4, S4, #2016's S12)", async () => {
    const w = await settling({ release: OWLERY });
    const tip = tipWith(w, { ...DESIGNED, "agentory/config.json": `${JSON.stringify({ "Version files": ["docs/VERSION"] })}\n`, "docs/VERSION": "0.7.1-next\n" });
    const run = await w.start({ roleAdapter: settler(w.remote, { "docs/VERSION": "1.0.0\n" }) });
    const says = settleSays.stopped(stopsSays("docs/VERSION", "1.0.0", "0.8.0"), BRANCH);
    expect((await run.release((release) => release.close?.says === says)).close).toMatchObject({ heldForPerson: true, stops: { is: "settle", at: tip } });
    await readsMore(w, run);
    expect(run.said()).toEqual([judgmentSays.working("0.8.0", tip), says]);
    expect(git(w.remote, "for-each-ref", "refs/heads/settle")).toBe("");
    expect(w.calls().filter((call) => call.startsWith("pr create"))).toEqual([]);
  });

  it("starts no session where the settle's branch already holds a settle of the tip with a judgment's commit, takes it, and opens its pull request with no account, the removal read at that commit (A12)", async () => {
    for (const [files, memo] of [[DESIGNED, false], [{ [`${T}/1-a/gaps.md`]: OLD_MEMO }, true]] as const) {
      const w = await settling();
      const tip = tipWith(w, files);
      // Another daemon's settle of the tip: its judgment's commit, and the removal's on it, which removes `1-a` only once the memo is rewritten.
      const branch = settleBranch("0.8.0", tip);
      const theirs = pushTheirs(w, tip, branch, memo ? { [`${T}/1-a/gaps.md`]: NONE_MEMO } : { "docs/rules.md": "# Rules\n\nAnother daemon's rule.\n" }, true);
      const adapter = settler(w.remote, {});
      const run = await w.start({ roleAdapter: adapter });
      await run.release((release) => release.close?.says === WAITS);
      expect(adapter.starts).toEqual([]);
      expect(w.remoteAt(branch)).toBe(theirs);
      expect(w.body(branch)).toContain(`## What the settler wrote and decided\n\n${NO_ACCOUNT_SAYS}\n\n## Directories it removes\n\n- \`${T}/1-a\``);
      expect(readFileSync(join(w.folder, "next"), "utf8").trim()).toBe("92");
      await run.d.close();
    }
  });

  it("starts no session and pushes and opens nothing where the settle's branch holds a commit on the tip that changes a path the judgment's commit does not take, the stop `settle` of a release Owlery merges (A12, #2016's S12)", async () => {
    const w = await settling({ release: OWLERY });
    const tip = tipWith(w, DESIGNED);
    const branch = settleBranch("0.8.0", tip);
    const theirs = pushTheirs(w, tip, branch, { "docs/rules.md": "# Rules\n\nA rule.\n", "notes.txt": "a note\n" }, false);
    const adapter = settler(w.remote, {});
    const run = await w.start({ roleAdapter: adapter });
    const other = settleSays.other(branch, "origin", theirs, tip);
    expect((await run.release((release) => release.close?.says === other)).close).toMatchObject({ heldForPerson: true, stops: { is: "settle", at: tip } });
    expect(adapter.starts).toEqual([]);
    expect(w.remoteAt(branch)).toBe(theirs);
    expect(w.opened(branch)).toEqual([]);
  });

  it("pushes nothing where the settler's session failed, removes its worktree, keeps the sentence that the judgment did not finish with the session's words, and judges the tip again only once the setting is turned off and on or the tip moves (A7, A8)", async () => {
    const w = await settling();
    const tip = tipWith(w, DESIGNED);
    const adapter = settler(w.remote, {}, 0, { fail: "result" });
    const run = await w.start({ roleAdapter: adapter });
    const stopped = judgmentSays.unfinished("0.8.0", tip, "the fake adapter was told to fail");
    await run.release((release) => release.close?.says === stopped);
    const cwd = adapter.starts[0]?.cwd ?? "";
    expect(existsSync(cwd)).toBe(false);
    expect(worktreesOf(w.repo)).not.toContain(cwd);
    // Later reads keep the sentence and start no second session.
    await begunSessions(w, run, adapter, 1);
    expect(run.latest()?.close?.says).toBe(stopped);
    expect(w.remoteAt(settleBranch("0.8.0", tip))).toBe("");
    expect(w.calls().filter((call) => call.startsWith("pr create"))).toEqual([]);
    // The setting turned off and on again judges the tip again.
    run.c.send({ type: "setRepository", requestId: 1, id: 1, settlesReleases: false });
    await run.c.message("done", (m) => m.requestId === 1);
    await begunSessions(w, run, adapter, 1);
    run.c.send({ type: "setRepository", requestId: 2, id: 1, settlesReleases: true });
    // The second session has ended, so the reads after it find a judgment that stopped.
    await run.c.until(() => (sentences(run).filter((says) => says === stopped).length === 2 ? true : undefined));
    await begunSessions(w, run, adapter, 2);
    // A move of the tip judges the new tip.
    const moved = tipWith(w, { "docs/rules.md": "# Rules\n\nMoved.\n" });
    await run.release((release) => release.close?.says === judgmentSays.unfinished("0.8.0", moved, "the fake adapter was told to fail"));
    expect(adapter.starts).toHaveLength(3);
  });

  it("lists the settler's session that waits for the disk with the release it settles, so the window says what holds the settle back (D11 of #1258)", async () => {
    const w = await settling();
    const tip = tipWith(w, DESIGNED);
    const adapter = settler(w.remote, {});
    const run = await w.start({ roleAdapter: adapter, machine: { read: () => ({ ...READING, disk: { freeBytes: 2e9, totalBytes: 494_384_795_648 } }), memoryOf: () => Promise.resolve(new Map()), sizeOf: () => Promise.resolve(null) } });
    await run.release((release) => release.close?.says === judgmentSays.working("0.8.0", tip));
    const { machine } = await run.c.message("machine", (m) => m.machine.diskKeptFree?.holds === true);
    expect(stageDiskSays({ repositoryId: RELEASE.repositoryId, releaseId: RELEASE.id }, machine, told(run.c))).toContain("Waiting for disk space: 2 GB");
    expect(adapter.starts).toEqual([]);
  });

  it("begins no second session beside one that works while the setting is turned off and on, and opens the settle once it ends (A7, A13)", async () => {
    const w = await settling();
    const tip = tipWith(w, DESIGNED);
    // The session works until the case has read that no second one began beside it.
    const session = heldWork();
    const adapter = settler(w.remote, {}, 0, { work: (cwd) => (write(cwd, "docs/rules.md", "# Rules\n\nA rule the design stated.\n"), session.work()) });
    const run = await w.start({ roleAdapter: adapter });
    await run.release((release) => release.close?.says === judgmentSays.working("0.8.0", tip));
    // The daemon starts the adapter only after the settle's worktree and its own reads of git, so the case reads the start once it came (#1751).
    await run.c.until(() => (adapter.starts.length > 0 ? true : undefined));
    run.c.send({ type: "setRepository", requestId: 1, id: 1, settlesReleases: false });
    await run.c.message("done", (m) => m.requestId === 1);
    await readsMore(w, run);
    run.c.send({ type: "setRepository", requestId: 2, id: 1, settlesReleases: true });
    await run.c.message("done", (m) => m.requestId === 2);
    await readsMore(w, run);
    expect(adapter.starts).toHaveLength(1);
    session.ends();
    await run.release((release) => release.close?.says === WAITS);
    expect(adapter.starts).toHaveLength(1);
  });

  it("pushes nothing where the session could not begin, as where the adapter cannot launch a role, removes the worktree, and keeps the sentence with the refusal's words, the stop `settle` of a release Owlery merges (A8, #2016's S12)", async () => {
    const w = await settling({ release: OWLERY });
    const tip = tipWith(w, DESIGNED);
    const adapter = settler(w.remote, {}, 0, { features: [] });
    const run = await w.start({ roleAdapter: adapter });
    const said = await run.release((release) => release.close?.says?.startsWith("The settle's judgment of release 0.8.0") === true);
    expect(said.close?.says).toBe(judgmentSays.unfinished("0.8.0", tip, "the fake adapter cannot launch a role: it does not declare role-tools and permission-requests"));
    // One tip is judged once, so only a person goes on from there (#2017, round 3).
    expect(said.close).toMatchObject({ heldForPerson: true, stops: { is: "settle", at: tip } });
    expect(adapter.starts).toEqual([]);
    expect(worktreesOf(w.repo).filter((folder) => folder.includes(SETTLE_WORKTREE_PREFIX))).toEqual([]);
    expect(w.remoteAt(settleBranch("0.8.0", tip))).toBe("");
  });

  it("pushes and opens nothing where the session left a memo it was to rewrite in a form the reader does not read, and names the memo (A6)", async () => {
    const w = await settling();
    const tip = tipWith(w, { ...DESIGNED, [`${T}/1-a/gaps.md`]: OLD_MEMO });
    // The settler writes the rule, and leaves the memo as it stands.
    const adapter = settler(w.remote, { "docs/rules.md": "# Rules\n\nA rule the design stated.\n" });
    const run = await w.start({ roleAdapter: adapter });
    const unread = judgmentSays.unread([`${T}/1-a/gaps.md`], tip);
    await run.release((release) => release.close?.says === unread);
    await begunSessions(w, run, adapter, 1);
    expect(run.latest()?.close?.says).toBe(unread);
    expect(w.remoteAt(settleBranch("0.8.0", tip))).toBe("");
    expect(w.calls().filter((call) => call.startsWith("pr create"))).toEqual([]);
  });

  it("does not merge the settle's pull request a settler wrote into where the person gave Owlery the release's merge, and says it waits for the person's merge, the stop `held` from the read that opened it on (A10, #2016's S12)", async () => {
    const w = await settling({ release: OWLERY });
    const tip = tipWith(w, DESIGNED);
    const adapter = settler(w.remote, { "docs/rules.md": "# Rules\n\nA rule the design stated.\n" });
    const run = await w.start({ roleAdapter: adapter });
    const judged = settleSays.judged(91, BRANCH);
    // The settler's work ends by itself, and from the read that opened the pull request on, the person's merge alone ends the wait (#2017, round 3).
    const [works, waits] = [await run.release((release) => release.close?.says === judgmentSays.working("0.8.0", tip)), await run.release((release) => release.close?.says === judged)];
    expect([works.close?.heldForPerson, works.close?.stops, waits.close?.heldForPerson, waits.close?.stops]).toEqual([undefined, undefined, true, { is: "held", at: tip }]);
    // The read that opened the pull request says so too, and no read said Owlery merges it.
    expect(run.said()).toEqual([judgmentSays.working("0.8.0", tip), judged]);
    // Later reads find the pull request open, with its branch holding the judgment's commit, and neither merge it nor say other than that it waits.
    await readsMore(w, run, 3);
    expect(run.latest()?.close?.says).toBe(judged);
    expect(w.calls().filter((call) => call.startsWith("pr merge") || call.startsWith("pr view"))).toEqual([]);
    expect(git(w.remote, "rev-parse", `refs/heads/${BRANCH}`).trim()).toBe(tip);
  });

  it("leaves the worktree of a session the daemon's close stopped and pushes nothing, and the next daemon removes it before it judges the tip again (A13)", async () => {
    const w = await settling();
    const tip = tipWith(w, DESIGNED);
    // The first daemon's session works past the case's wait for it.
    const first = settler(w.remote, {}, 60_000);
    const run = await w.start({ roleAdapter: first });
    await run.release((release) => release.close?.says === judgmentSays.working("0.8.0", tip));
    await run.c.until(() => (first.starts.length === 1 ? true : undefined));
    const left = first.starts[0]?.cwd ?? "";
    await run.d.close();
    expect(existsSync(left)).toBe(true);
    expect(worktreesOf(w.repo)).toContain(left);
    expect(w.remoteAt(settleBranch("0.8.0", tip))).toBe("");
    // The next daemon's settler notes, as it starts, the settle's worktrees git lists.
    const seen: string[][] = [];
    const next = fakeAdapter({
      work: (cwd, _prompt, role) => {
        seen.push(worktreesOf(w.repo).filter((folder) => folder.includes(SETTLE_WORKTREE_PREFIX)));
        if (role?.role === "settler") write(cwd, "docs/rules.md", "# Rules\n\nA rule the design stated.\n");
      },
      pieces: () => [ACCOUNT],
    });
    const again = await w.start({ roleAdapter: next });
    await again.release((release) => release.close?.says === WAITS);
    expect(seen).toEqual([[next.starts[0]?.cwd ?? ""]]);
    expect(existsSync(left)).toBe(false);
    expect(worktreesOf(w.repo)).not.toContain(left);
  });
});
