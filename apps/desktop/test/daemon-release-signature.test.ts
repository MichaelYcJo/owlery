// layer: daemon
// A release whose person's git signs (#2065's `frame/design.md` *Scope* items
// 5 to 7 and 10, H2 to H4, B1 to B12): the daemon's settle pushes the settle's
// commit, and a settler's commit made again, signed as `commit.gpgsign` says;
// where git cannot sign, it pushes and opens nothing, says why, asks the
// signing program again only once a wait is over, and goes on with the
// settler's work it kept once the person mended the key or turned the setting
// off; and the release's tag does the same under `tag.gpgSign`. Git is a real
// one and signs with a real `ssh-keygen` and a key the case made
// (`signed-repositories.ts#signs`), which git starts through a stand-in that
// counts its starts; no case reads a key or a git setting of the person's. The
// world and its `gh` are those of `release-settle-world.ts`, and each case
// moves the daemons' clock itself. When a try is due stands in
// `release-signature-tries.test.ts`.
import { chmodSync, existsSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { fakeAdapter } from "../src/daemon/adapters/fake";
import { closeSays } from "../src/daemon/release-close";
import { settleBranch, settleSays } from "../src/daemon/release-settle";
import { judgmentSubject } from "../src/daemon/release-settle-judgment";
import { SETTLE_SUBJECT, SETTLE_TRAILER } from "../src/daemon/settle-removal";
import { BRANCH, CLOSING, F, NOW, OWLERY, T, settling, urlOf, write } from "./release-settle-world";
import { git } from "./repositories";
import { signs } from "./signed-repositories";
import { standIn } from "./stand-ins";

const MINUTE = 60_000;
type World = Awaited<ReturnType<typeof settling>>;
type Run = Awaited<ReturnType<World["start"]>>;

/** The settler's account the fake adapter answers with. */
const ACCOUNT = "Wrote the rule into `docs/rules.md`.";
/** The words a refusing signing program prints, and the lines git makes of them where it was to make a commit. */
const REFUSES = "Couldn't load the key.\nThe agent refused operation.";
const REFUSED = ["error: Couldn't load the key.", "The agent refused operation."];
/** The sentence of a settle whose signature that program refused, as the release's row shows it. */
const UNSIGNED =
  "The settle of the release stopped before it pushed anything: your git signs commits here, and git could not make the signed commit. Git printed: `error: Couldn't load the key.`, `The agent refused operation.`. Put right what git names, such as a locked or missing signing key, and Owlery tries again by itself in about an hour at most. Or turn `commit.gpgsign` off for this repository, and Owlery goes on without a signature at its next read. Leave it on where the release's branch requires signed commits: that branch may refuse a settle pushed unsigned, and Owlery adds no signature to one it has pushed.";

/**
 * Turns the setting `setting` on in the repository's own configuration, with
 * a key of the case's own, whose signing program notes each start and then is
 * `ssh-keygen`. `refuse` has the start of that number, or each, print
 * `REFUSES` and fail in its place, and `hold` has each stand until it is
 * ended; `mend` ends both. `loses` takes the key's private half away and
 * `finds` puts it back.
 */
function signer(w: World, setting: "commit.gpgsign" | "tag.gpgSign" = "commit.gpgsign") {
  signs(w.repo);
  git(w.repo, "config", "commit.gpgsign", "false");
  git(w.repo, "config", setting, "true");
  const key = join(w.base, "sign");
  const at = (name: string): string => join(w.base, `signer-${name}`);
  git(w.repo, "config", "gpg.ssh.program", standIn(at("program"), [
    `echo start >> '${at("starts")}'`,
    `while [ -e '${at("hold")}' ]; do sleep 0.05; done`,
    `if [ -e '${at("refuse")}' ]; then n=$(cat '${at("refuse")}'); if [ "$n" = each ] || [ "$n" -eq "$(grep -c start '${at("starts")}')" ]; then cat '${at("words")}' >&2; exit 1; fi; fi`,
    'exec ssh-keygen "$@"',
  ].join("\n")));
  writeFileSync(at("words"), `${REFUSES}\n`);
  writeFileSync(at("allowed"), `test@owlery.invalid ${readFileSync(`${key}.pub`, "utf8")}`);
  const trusts = ["-c", "gpg.format=ssh", "-c", `gpg.ssh.allowedSignersFile=${at("allowed")}`];
  return {
    /** How many times git has started the signing program. */
    starts: (): number => (existsSync(at("starts")) ? readFileSync(at("starts"), "utf8").split("\n").length - 1 : 0),
    refuse: (start: number | "each" = "each") => writeFileSync(at("refuse"), String(start)),
    hold: () => writeFileSync(at("hold"), ""),
    mend: () => [at("refuse"), at("hold")].forEach((file) => rmSync(file, { force: true })),
    loses: () => renameSync(key, `${key}-away`),
    finds: () => renameSync(`${key}-away`, key),
    /** What git makes of a commit's signature on the remote: `G` for a good one of the case's key, `N` for none. */
    grade: (commit: string): string => git(w.remote, ...trusts, "log", "-1", "--format=%G?", commit).trim(),
    /** Whether the remote's tag holds a good signature of the case's key; git throws where it holds none. */
    verifiesTag: (tag: string): void => void git(w.remote, ...trusts, "verify-tag", tag),
  };
}

/** A clock the case moves, for the daemons of a world. */
const clock = () => {
  const at = { now: NOW };
  return { read: () => at.now, move: (ms: number) => (at.now += ms) };
};

/** Pushes a tip of the release's branch that holds each file, and gives it. */
function tipWith(w: World, files: Record<string, string>): string {
  git(w.repo, "switch", "--quiet", BRANCH);
  for (const [path, text] of Object.entries(files)) write(w.repo, path, text);
  git(w.repo, "add", "--all");
  git(w.repo, "commit", "--quiet", "-m", "docs: the release's design");
  git(w.repo, "push", "--quiet", "origin", BRANCH);
  git(w.repo, "switch", "--quiet", "main");
  return git(w.remote, "rev-parse", `refs/heads/${BRANCH}`).trim();
}

/** The files of a tip that owes a settler's judgment. */
const DESIGNED = { "docs/rules.md": "# Rules\n", [`${T}/1-a/frame/design.md`]: "# Design\n" };

/** A closing memo of the form before this one, which owes a judgment, and the same memo in the form of today with its row open, which keeps its directory. */
const OLD_MEMO = ["# Closing memo: 1-a", "", "## Not verified", "", "| Item | Who must answer |", "|---|---|", "| The run | the orchestrator |", ""].join("\n");
const OPEN_MEMO = ["# Closing memo: 1-a", "", `${F}aicd`, "unverified: 1", "item: The run.", "answerer: the orchestrator", "state: open", F, ""].join("\n");

/** An adapter whose settler writes the one file, the rule the design states where the case names none. */
const settler = (path = "docs/rules.md", text = "# Rules\n\nA rule the design stated.\n") => fakeAdapter({ work: (cwd, _prompt, role) => void (role?.role === "settler" && write(cwd, path, text)), pieces: () => [ACCOUNT] });

/** Waits until a read of the close that began after this call is over, and so the one under way at it too: `reads` counts the reads that asked `gh`, which each does first, and they run one after another. */
async function readsMore(run: Run, reads: () => number): Promise<void> {
  const before = reads();
  await run.c.until(() => (reads() >= before + 2 ? true : undefined));
}

/** The parents, the tree and the message of a commit of the remote. */
const partsOf = (w: World, commit: string): string[] => ["%P", "%T", "%B"].map((form) => git(w.remote, "log", "-1", `--format=${form}`, commit).trim());

describe("a settle of a release where the person's git signs commits", () => {
  it("pushes the settle's commit signed, with its one parent, its subject and its trailer, and opens the pull request (B1)", async () => {
    const w = await settling();
    const s = signer(w);
    const run = await w.start();
    await run.release((release) => release.close?.says === settleSays.waits(91, BRANCH));
    const commit = w.remoteAt(w.settle);
    const [parents, , message] = partsOf(w, commit);
    expect([parents, message]).toEqual([w.tip, `${SETTLE_SUBJECT}\n\n${SETTLE_TRAILER}`]);
    expect(git(w.remote, "ls-tree", "-r", "--name-only", commit, `${T}/`).trim()).toBe(`${T}/2-b/decisions.md`);
    expect([s.grade(commit), s.starts()]).toEqual(["G", 1]);
  });

  it("pushes a settler's commit and the settle's commit on it, both signed, and gives the settler's account in the pull request (B2)", async () => {
    const w = await settling();
    const tip = tipWith(w, DESIGNED);
    const s = signer(w);
    const run = await w.start({ roleAdapter: settler() });
    await run.release((release) => release.close?.says === settleSays.waits(91, BRANCH));
    const branch = settleBranch("0.8.0", tip);
    const settle = w.remoteAt(branch);
    const [judged = "", , message] = partsOf(w, settle);
    expect(message).toBe(`${SETTLE_SUBJECT}\n\n${SETTLE_TRAILER}`);
    const [parents, , subject] = partsOf(w, judged);
    expect([parents, subject]).toEqual([tip, `${judgmentSubject("0.8.0")}\n\n${SETTLE_TRAILER}`]);
    expect(git(w.remote, "show", `${judged}:docs/rules.md`)).toBe("# Rules\n\nA rule the design stated.\n");
    expect([s.grade(judged), s.grade(settle), s.starts()]).toEqual(["G", "G", 2]);
    expect(w.body(branch)).toContain(ACCOUNT);
  });

  it("pushes the settler's commit alone, signed, where the settle removes and moves nothing on it (B2)", async () => {
    const w = await settling();
    // The settler rewrites a memo of the form before this one and leaves its row open, so the settle keeps the one directory it could remove.
    const tip = tipWith(w, { [`${T}/1-a/gaps.md`]: OLD_MEMO });
    const s = signer(w);
    const run = await w.start({ roleAdapter: settler(`${T}/1-a/gaps.md`, OPEN_MEMO) });
    const branch = settleBranch("0.8.0", tip);
    // The sentence is kept once `pr create` has ended, and with it the stand-in's copy of the body.
    await run.release((release) => release.close?.says === settleSays.waits(91, BRANCH));
    const commit = w.remoteAt(branch);
    expect([partsOf(w, commit)[0], s.grade(commit), s.starts()]).toEqual([tip, "G", 1]);
    expect(w.body(branch)).toContain(ACCOUNT);
  });

  it("pushes and opens nothing where the key is gone, says so with git's lines, asks the signing program again only when each wait is over, and pushes the settler's first work once the key is back (B4 to B6)", async () => {
    const w = await settling();
    const tip = tipWith(w, DESIGNED);
    const branch = settleBranch("0.8.0", tip);
    const s = signer(w);
    s.loses();
    const time = clock();
    const adapter = settler();
    const run = await w.start({ roleAdapter: adapter, now: time.read });
    const stopped = await run.release((release) => release.close?.says?.startsWith("The settle of the release stopped before it pushed anything: your git signs commits here, ") === true);
    const says = stopped.close?.says ?? "";
    // The words are those of `ssh-keygen`, which names the key.
    expect(says).toContain(`No private key found for public key "${join(w.base, "sign.pub")}"`);
    expect(stopped.close?.heldForPerson).toBe(true);
    // Not due: later reads keep the sentence and start no signing program.
    time.move(MINUTE - 1);
    await readsMore(run, w.reads);
    expect([s.starts(), run.latest()?.close?.says]).toEqual([1, says]);
    // Due, and the key is still gone: one start more, and the next wait is two minutes.
    time.move(1);
    await run.c.until(() => (s.starts() === 2 ? true : undefined));
    // The wait runs from the failure, so the clock moves on only once the read that failed is over.
    await readsMore(run, w.reads);
    time.move(2 * MINUTE - 1);
    s.finds();
    await readsMore(run, w.reads);
    expect([s.starts(), run.latest()?.close?.says, w.remoteAt(branch), w.opened(branch)]).toEqual([2, says, "", []]);
    time.move(1);
    await run.release((release) => release.close?.says === settleSays.waits(91, BRANCH));
    const settle = w.remoteAt(branch);
    expect([s.grade(settle), s.grade(`${settle}^`), s.starts()]).toEqual(["G", "G", 4]);
    expect(adapter.starts).toHaveLength(1);
    expect(w.body(branch)).toContain(ACCOUNT);
  });

  it("pushes nothing where the settler's commit was signed and the settle's own was not, and shows each line git and the signing program printed, which is the person's stop of the settle at that tip where they gave Owlery the merge (B4, and H3 of #2016)", async () => {
    const w = await settling({ release: OWLERY });
    const tip = tipWith(w, DESIGNED);
    const s = signer(w);
    s.refuse(2);
    const run = await w.start({ roleAdapter: settler() });
    const stopped = await run.release((release) => release.close?.says === UNSIGNED);
    expect(stopped.close).toMatchObject({ heldForPerson: true, stops: { is: "settle", at: tip } });
    expect([s.starts(), w.remoteAt(settleBranch("0.8.0", tip)), w.calls().filter((call) => call.startsWith("pr create"))]).toEqual([2, "", []]);
  });

  it("pushes the commit unsigned at the next read, with no wait and no start of the signing program, once the person turned the setting off (B3, B7)", async () => {
    const w = await settling();
    const s = signer(w);
    s.refuse();
    const run = await w.start();
    await run.release((release) => release.close?.says === UNSIGNED);
    git(w.repo, "config", "commit.gpgsign", "false");
    await run.release((release) => release.close?.says === settleSays.waits(91, BRANCH));
    expect([s.grade(w.remoteAt(w.settle)), s.starts()]).toEqual(["N", 1]);
  });

  it("ends a signature that does not end at the commit's limit, and says that it did (B8)", async () => {
    const w = await settling();
    const s = signer(w);
    s.hold();
    const run = await w.start({ commitLimitMs: 1000 });
    const stopped = await run.release((release) => release.close?.says?.includes("your git signs commits here") === true);
    expect(stopped.close?.says).toContain("git could not make the signed commit, since git commit-tree did not end in 1 seconds and was ended. ");
    expect(w.remoteAt(w.settle)).toBe("");
  });

  it("tries again at its first read where the daemon started anew, with the clock where it stood (B9)", async () => {
    const w = await settling();
    const s = signer(w);
    s.refuse();
    const run = await w.start();
    await run.release((release) => release.close?.says === UNSIGNED);
    await run.d.close();
    s.mend();
    const again = await w.start();
    await again.release((release) => release.close?.says === settleSays.waits(91, BRANCH));
    expect([s.grade(w.remoteAt(w.settle)), s.starts()]).toEqual(["G", 2]);
  });

  it("says git's words where the setting does not read, and goes on at the next read once it does (B10)", async () => {
    const w = await settling();
    const s = signer(w);
    git(w.repo, "config", "commit.gpgsign", "perhaps");
    const run = await w.start();
    const stopped = await run.release((release) => release.close?.says?.startsWith("Owlery could not start the settle of release 0.8.0, and tries again at the next read: ") === true);
    expect(stopped.close?.says).toContain("bad boolean config value 'perhaps' for 'commit.gpgsign'");
    expect([s.starts(), w.remoteAt(w.settle)]).toEqual([0, ""]);
    git(w.repo, "config", "commit.gpgsign", "true");
    await run.release((release) => release.close?.says === settleSays.waits(91, BRANCH));
    expect(s.grade(w.remoteAt(w.settle))).toBe("G");
  });

  it("waits as after a failed signature where the remote refused the signed commit, so the signing program is not asked at every read, and calls nobody (H4)", async () => {
    const w = await settling();
    const s = signer(w);
    const hook = join(w.remote, "hooks", "pre-receive");
    writeFileSync(hook, "#!/bin/sh\necho 'no push now' >&2\nexit 1\n");
    chmodSync(hook, 0o755);
    const time = clock();
    const run = await w.start({ now: time.read });
    const stopped = await run.release((release) => release.close?.says?.includes("Each try has your git sign the settle's commits again") === true);
    expect(stopped.close?.heldForPerson).toBeUndefined();
    rmSync(hook);
    await readsMore(run, w.reads);
    expect([s.starts(), w.remoteAt(w.settle)]).toEqual([1, ""]);
    time.move(MINUTE);
    await run.release((release) => release.close?.says === settleSays.waits(91, BRANCH));
    expect([s.grade(w.remoteAt(w.settle)), s.starts()]).toEqual(["G", 2]);
  });

  it("takes a settle of the tip that another daemon pushed while the next try is not due (H4)", async () => {
    const w = await settling();
    const s = signer(w);
    s.refuse();
    const run = await w.start();
    await run.release((release) => release.close?.says === UNSIGNED);
    const folder = join(w.base, "theirs");
    git(w.repo, "worktree", "add", "--quiet", "--detach", folder, w.tip);
    git(folder, "rm", "--quiet", "-r", `${T}/1-a`);
    git(folder, "-c", "commit.gpgsign=false", "commit", "--quiet", "-m", SETTLE_SUBJECT, "-m", SETTLE_TRAILER);
    git(folder, "push", "--quiet", "origin", `HEAD:refs/heads/${w.settle}`);
    await run.release((release) => release.close?.says === settleSays.waits(91, BRANCH));
    expect([w.opened(w.settle).length, s.starts()]).toEqual([1, 1]);
  });
});

describe("the tag of a release where the person's git signs tags", () => {
  /** A world whose release waits for its tag alone: Owlery holds the merge, and pull request #92 reads merged into the remote's `main`. */
  async function merged() {
    const w = await settling({ release: { ...CLOSING, answers: OWLERY.answers } });
    const merge = git(w.remote, "commit-tree", `${w.tip}^{tree}`, "-p", "refs/heads/main", "-p", w.tip, "-m", "Merge pull request #92").trim();
    git(w.remote, "update-ref", "refs/heads/main", merge);
    w.set("branch-92", BRANCH);
    w.set("merged-92", merge);
    const s = signer(w, "tag.gpgSign");
    const time = clock();
    return {
      ...w,
      s,
      time,
      merge,
      /** The reads of the close, by the view of the release's pull request each asks for once. */
      reads: () => w.calls().filter((call) => call.startsWith(`pr view ${urlOf(92)} `)).length,
      tagAt: (where: string): string => git(where, "for-each-ref", "--format=%(*objectname)", "refs/tags/v0.8.0").trim(),
      says: closeSays.tagUnsigned(92, merge, "v0.8.0", { ended: null, lines: [...REFUSED, "error: unable to sign the tag", "The tag message has been left in .git/TAG_EDITMSG"] }),
    };
  }

  it("makes and pushes no tag where the signature fails, says so and calls the person with the stop of the tag at the merge commit, starts the signing program again only when the wait is over, and then pushes the signed tag and closes the release (B11, B12, and H3 of #2016)", async () => {
    const w = await merged();
    w.s.refuse();
    const run = await w.start({ now: w.time.read });
    const stopped = await run.release((release) => release.close?.says?.includes("your git signs tags here") === true);
    expect(stopped.close?.says).toBe(
      `The release's pull request #92 merged as ${w.merge.slice(0, 7)}, and the tag \`v0.8.0\` was not made: your git signs tags here, and git could not make the signed tag. Git printed: \`error: Couldn't load the key.\`, \`The agent refused operation.\`, \`error: unable to sign the tag\`, \`The tag message has been left in .git/TAG_EDITMSG\`. Put right what git names, such as a locked or missing signing key, and Owlery tries again by itself in about an hour at most. Or turn \`tag.gpgSign\` off for this repository, and Owlery goes on without a signature at its next read.`,
    );
    expect([stopped.state, stopped.close?.heldForPerson, stopped.close?.mergeCommit, stopped.close?.stops]).toEqual(["closing", true, w.merge, { is: "tag", at: w.merge }]);
    w.s.mend();
    w.time.move(MINUTE - 1);
    await readsMore(run, w.reads);
    expect([w.s.starts(), w.tagAt(w.remote), w.tagAt(w.repo), run.latest()?.state]).toEqual([1, "", "", "closing"]);
    w.time.move(1);
    await run.release((release) => release.state === "closed");
    expect([w.tagAt(w.remote), w.s.starts()]).toEqual([w.merge, 2]);
    w.s.verifiesTag("v0.8.0");
  });

  it("tags unsigned at the next read, with no wait, once the person turned the setting off (B12)", async () => {
    const w = await merged();
    w.s.refuse();
    const run = await w.start();
    await run.release((release) => release.close?.says === w.says);
    git(w.repo, "config", "tag.gpgSign", "false");
    await run.release((release) => release.state === "closed");
    expect([w.tagAt(w.remote), w.s.starts()]).toEqual([w.merge, 1]);
    expect(git(w.remote, "cat-file", "tag", "v0.8.0")).not.toContain("SIGNATURE");
  });

  it("closes the release at the next read where the person pushed the tag while the next try is not due (B12)", async () => {
    const w = await merged();
    w.s.refuse();
    const run = await w.start();
    await run.release((release) => release.close?.says === w.says);
    git(w.remote, "tag", "v0.8.0", w.merge);
    await run.release((release) => release.state === "closed");
    expect(w.s.starts()).toBe(1);
  });

  it("signs the tag at once where the release's settle still waited after a failed signature and the person settled it by hand (H4)", async () => {
    const w = await settling({ release: OWLERY });
    const s = signer(w);
    git(w.repo, "config", "tag.gpgSign", "true");
    s.refuse();
    const run = await w.start();
    await run.release((release) => release.close?.says === UNSIGNED);
    s.mend();
    // The person removes the directories the close waits for, unsigned, with the clock where it stood.
    const folder = join(w.base, "theirs");
    git(w.repo, "worktree", "add", "--quiet", "--detach", folder, w.tip);
    git(folder, "rm", "--quiet", "-r", T);
    git(folder, "-c", "commit.gpgsign=false", "commit", "--quiet", "-m", "chore: settle the records by hand");
    git(folder, "push", "--quiet", "origin", `HEAD:refs/heads/${BRANCH}`);
    await run.release((release) => release.state === "closed");
    s.verifiesTag("v0.8.0");
    expect(s.starts()).toBe(2);
  });

  it("ends a tag's signature that does not end at the commit's limit, and makes no tag (B12)", async () => {
    const w = await merged();
    w.s.hold();
    const run = await w.start({ commitLimitMs: 1000 });
    const stopped = await run.release((release) => release.close?.says?.includes("your git signs tags here") === true);
    expect(stopped.close?.says).toContain("git could not make the signed tag, since git tag did not end in 1 seconds and was ended. ");
    expect([w.tagAt(w.remote), w.tagAt(w.repo)]).toEqual(["", ""]);
  });
});
