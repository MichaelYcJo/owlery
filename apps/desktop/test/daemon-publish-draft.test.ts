// layer: daemon
// The press that publishes a draft release from the inbox
// (`src/daemon/daemon-publish-draft.ts`, H1, H2 and H4 of #1259): the read of
// the releases again at each press and each refusal it gives, the fetch of a
// tag the clone lacks, the note composed and the note the draft holds on
// GitHub, the publish through the person's
// `gh` with the note on its standard input, the read of the drafts at once
// after it, one press of a repository at a time, and the daemon's close
// during a press. Every daemon runs on a copy of one world, a repository
// whose history holds the releases `v0.6.0` and `v0.7.0` with a changelog
// fragment each, and a bare repository its remote names through
// `insteadOf`; its `gh` is a stand-in that notes each call. No case reaches
// GitHub. The note's composition is `release-note.test.ts`'s, the box's
// default `release-latest.test.ts`'s.
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { DaemonOptions } from "../src/daemon/daemon";
import { DRAFTS_ARGS } from "../src/daemon/draft-releases";
import type { ServerMessage } from "../src/shared/protocol";
import type { Repository } from "../src/shared/protocol-repository";
import { cleanups, client, daemon } from "./daemon-run";
import { draftsText, githubStandIn, releaseNode, tagsText } from "./github-stand-in";
import { git, runs, temporaryRepository } from "./repositories";
import { pause, until } from "./waits";
import { world } from "./worlds";

/** The repository's name on GitHub, as the stand-in's read gives it. */
const NAME = "owner/project";
/** The address the clone's remote `origin` names, which `insteadOf` turns into the world's bare repository. */
const ADDRESS = "https://github.com/owner/project.git";
const DRAFT = releaseNode("v0.7.0", "2026-12-10T10:00:00Z");
const OLDER = releaseNode("v0.6.0", "2026-12-01T10:00:00Z", { isDraft: false });
/** The note of `v0.7.0`, as H3 composes it from the world's fragments. */
const NOTE = "#7\n## Seven\n\nSeven's body.";
/** The arguments of the publish of `v0.7.0` (H4), the box ticked. */
const PUBLISH = "release edit v0.7.0 --draft=false --latest --notes-file -";

const built = world(() => {
  const made = temporaryRepository();
  const commit = (subject: string, seconds: number): void => {
    git(made.repo, "add", "-A");
    const date = `@${String(seconds)} +0000`;
    execFileSync("git", ["commit", "--quiet", "-m", subject], { cwd: made.repo, env: { ...process.env, GIT_AUTHOR_DATE: date, GIT_COMMITTER_DATE: date } });
  };
  const fragment = (directory: string, text: string): void => {
    mkdirSync(join(made.repo, "agentory/threads", directory), { recursive: true });
    writeFileSync(join(made.repo, "agentory/threads", directory, "changelog.md"), text);
  };
  fragment("1797000006-six", "# Changelog: six\n");
  commit("feat: six (#6)", 1_800_000_001);
  git(made.repo, "tag", "v0.6.0");
  fragment("1797000007-seven", "# Changelog: seven\n\nSeven's body.\n");
  commit("feat: seven (#7)", 1_800_000_002);
  git(made.repo, "tag", "v0.7.0");
  const origin = join(made.base, "origin.git");
  git(made.base, "clone", "--quiet", "--bare", made.repo, origin);
  // A tag the remote holds and the clone does not, which a fetch of one tag leaves where it stands.
  git(origin, "tag", "v0.9.0", "v0.7.0");
  git(made.repo, "remote", "add", "origin", ADDRESS);
  git(made.repo, "config", `url.${origin}.insteadOf`, ADDRESS);
  return { base: made.base, repo: made.repo, root: made.root };
});

/** A copy of the world, a stand-in `gh` that reads the draft `v0.7.0` and the release `v0.6.0` of `owner/project` with the permission ADMIN, and a daemon with a client that added the repository. */
async function pressing(options: Partial<DaemonOptions> = {}) {
  const made = await built.copy(cleanups);
  const gh = githubStandIn(made.base, made.repo);
  gh.answer("api graphql tags", { out: tagsText([], []) });
  gh.answer("api graphql", { out: draftsText("ADMIN", [DRAFT, OLDER], NAME) });
  const { daemon: d, url } = await daemon({ worktreesRoot: made.root, gh: gh.gh, gateEnv: { PATH: process.env.PATH ?? "/usr/bin:/bin" }, commitPollMs: 60_000, draftReleases: true, draftPollMs: 600_000, ...options });
  const c = await client(url);
  await c.message("ready");
  c.send({ type: "addRepository", requestId: 1, folder: made.repo });
  await c.message("done", (m) => m.requestId === 1);
  const repository = await repositoryWhere(c, () => true);
  return { ...made, gh, d, c, id: repository.id };
}
type Kept = Awaited<ReturnType<typeof pressing>>;
type Connected = Awaited<ReturnType<typeof client>>;

/** The repositories of the newest `ready` or `inbox` the client got. */
const repositoriesOf = (c: Connected): Repository[] => (c.messages.filter((m): m is Extract<ServerMessage, { type: "ready" | "inbox" }> => m.type === "ready" || m.type === "inbox").at(-1)?.repositories ?? []) as Repository[];

/** The first repository of the newest lists once it carries what the test names, and waits for it. */
const repositoryWhere = (c: Connected, test: (repository: Repository) => boolean): Promise<Repository> =>
  c.until(() => {
    const [first] = repositoriesOf(c);
    return first !== undefined && test(first) ? first : undefined;
  });

/** The answer to the request of that number: the press's answer of the type given, or its `error`. */
const answerTo = (c: Connected, requestId: number): Promise<ServerMessage> => c.until(() => c.messages.find((m) => "requestId" in m && m.requestId === requestId && m.type !== "done"));

/** The opening of the press's own read of the releases, which names the press's tag after the owner and the name. */
const PRESS_READ = `${DRAFTS_ARGS.slice(0, 6).join(" ")} -f tag=`;

/** The calls of the press's own read the stand-in noted. */
const pressReads = (kept: Kept): number => kept.gh.calls().filter((call) => call.startsWith(PRESS_READ)).length;

/** The calls of the drafts' read the stand-in noted, the press's own reads among them. */
const reads = (kept: Kept): number => kept.gh.calls().filter((call) => call === DRAFTS_ARGS.join(" ")).length + pressReads(kept);

/** The calls of `gh release` the stand-in noted. */
const releaseCalls = (kept: Kept): string[] => kept.gh.calls().filter((call) => call.startsWith("release "));

/** Asks for the note of the tag, and gives the answer. */
async function compose(kept: Kept, requestId: number, tag = "v0.7.0", repositoryId = kept.id): Promise<ServerMessage> {
  kept.c.send({ type: "composeReleaseNote", requestId, repositoryId, tag });
  return answerTo(kept.c, requestId);
}

/** Publishes the draft of the tag, and gives the answer. */
async function publish(kept: Kept, requestId: number, given: { tag?: string; note?: string; body?: string; latest?: boolean; repositoryId?: number } = {}): Promise<ServerMessage> {
  kept.c.send({ type: "publishDraftRelease", requestId, repositoryId: given.repositoryId ?? kept.id, tag: given.tag ?? "v0.7.0", note: given.note ?? NOTE, body: given.body ?? "", latest: given.latest ?? true });
  return answerTo(kept.c, requestId);
}

describe("the note of the dialog that publishes a draft", () => {
  it("reads the releases again and answers the note of a draft whose tag the clone holds, the tag its range starts after, its count, the box ticked and no prerelease, and publishes nothing (H1, H3)", async () => {
    const kept = await pressing();
    await repositoryWhere(kept.c, (r) => r.drafts !== undefined);
    const before = pressReads(kept);
    expect(await compose(kept, 10)).toEqual({ type: "releaseNoteComposed", requestId: 10, repositoryId: kept.id, tag: "v0.7.0", note: NOTE, body: "", since: "v0.6.0", fragments: 1, leftOut: 0, unread: null, latest: true, prerelease: false });
    expect(pressReads(kept)).toBe(before + 1);
    expect(releaseCalls(kept)).toEqual([]);
  });

  it("answers, beside the composed note, the note the draft holds on GitHub as the press's own read of the release of its tag gives it (round 1, finding 1; round 2, finding 2)", async () => {
    const kept = await pressing();
    kept.gh.answer("api graphql", { out: draftsText("ADMIN", [DRAFT, OLDER], NAME, "Written on GitHub.") });
    expect(await compose(kept, 10)).toMatchObject({ type: "releaseNoteComposed", note: NOTE, body: "Written on GitHub." });
    expect(kept.gh.calls().filter((call) => call.startsWith(PRESS_READ)).every((call) => call.startsWith(`${PRESS_READ}v0.7.0 `))).toBe(true);
    expect(releaseCalls(kept)).toEqual([]);
  });

  it("answers the box unticked where a published release carries a higher version, and unticked with the prerelease mark for a prerelease draft (Scope item 4)", async () => {
    const kept = await pressing();
    kept.gh.answer("api graphql", { out: draftsText("ADMIN", [DRAFT, releaseNode("v0.8.0", "2026-12-11T10:00:00Z", { isDraft: false })], NAME) });
    expect(await compose(kept, 10)).toMatchObject({ type: "releaseNoteComposed", latest: false, prerelease: false });
    kept.gh.answer("api graphql", { out: draftsText("ADMIN", [{ ...DRAFT, isPrerelease: true }], NAME) });
    expect(await compose(kept, 11)).toMatchObject({ type: "releaseNoteComposed", note: NOTE, latest: false, prerelease: true });
  });

  it("fetches the tag where the clone lacks it from the remote whose URL names the repository, whatever its case, into that tag's ref alone, and composes the note", async () => {
    const kept = await pressing();
    git(kept.repo, "tag", "-d", "v0.7.0");
    kept.gh.answer("api graphql", { out: draftsText("ADMIN", [DRAFT, OLDER], "Owner/Project") });
    expect(await compose(kept, 10)).toMatchObject({ type: "releaseNoteComposed", note: NOTE, since: "v0.6.0", fragments: 1, unread: null });
    expect(git(kept.repo, "tag", "--list").split("\n").filter((tag) => tag !== "")).toEqual(["v0.6.0", "v0.7.0"]);
  });

  it("composes no note, and says why in unread, where no remote names the repository or the fetch fails, and the press stays answered (H1)", async () => {
    const kept = await pressing();
    git(kept.repo, "tag", "-d", "v0.7.0");
    git(kept.repo, "remote", "set-url", "origin", "https://github.com/someone/else.git");
    expect(await compose(kept, 10)).toMatchObject({ type: "releaseNoteComposed", note: "", since: null, fragments: 0, unread: "The clone does not hold the tag v0.7.0, and none of its remotes names owner/project on GitHub, so Owlery fetched nothing and composed no note." });
    git(kept.repo, "remote", "set-url", "origin", ADDRESS);
    git(kept.repo, "config", `url.${join(kept.base, "nowhere.git")}.insteadOf`, ADDRESS);
    git(kept.repo, "config", "--unset-all", `url.${join(kept.base, "origin.git")}.insteadOf`);
    const failed = await compose(kept, 11);
    expect(failed).toMatchObject({ type: "releaseNoteComposed", note: "", fragments: 0 });
    expect((failed as { unread: string }).unread).toMatch(/^The clone does not hold the tag v0\.7\.0, and Owlery could not fetch it from origin, so it composed no note: git fetch exited with code 128: /u);
  });
});

describe("the refusals of both presses", () => {
  it("refuses with a sentence, composing nothing and publishing nothing, where the daemon keeps no such repository, the permission does not push, GitHub holds no release of the tag, the release is published, or gh is not logged in (H1, H2)", async () => {
    const kept = await pressing();
    let requestId = 10;
    const refusals = async (does: "composes no note" | "publishes nothing", press: (requestId: number, given: { tag?: string; repositoryId?: number }) => Promise<ServerMessage>): Promise<void> => {
      const said = async (given: { tag?: string; repositoryId?: number }): Promise<string> => {
        const answer = await press((requestId += 1), given);
        return answer.type === "error" ? answer.message : `no error but ${answer.type}`;
      };
      kept.gh.answer("api graphql", { out: draftsText("ADMIN", [DRAFT, OLDER], NAME) });
      expect(await said({ repositoryId: 999 })).toBe(`Owlery keeps no repository 999, so it ${does}.`);
      expect(await said({ tag: "v0.5.0" })).toBe(`GitHub holds no release of the tag v0.5.0 among the newest 100 releases of owner/project now, so it was deleted or is older than those, and Owlery ${does}.`);
      expect(await said({ tag: "v0.6.0" })).toBe(`The release v0.6.0 of owner/project is published already, so Owlery ${does}.`);
      kept.gh.answer("api graphql", { out: draftsText("READ", [OLDER], NAME) });
      expect(await said({})).toBe(`Your permission on owner/project is READ, which does not push, so GitHub shows you no draft and Owlery ${does}.`);
      kept.gh.answer("api graphql", { err: "To get started with GitHub CLI, please run:  gh auth login\n", exit: 4 });
      expect(await said({})).toBe("gh is not logged in to GitHub, so Owlery cannot read the repository's releases: run `gh auth login` in a terminal, then read again.");
    };
    await refusals("composes no note", (id, given) => compose(kept, id, given.tag, given.repositoryId));
    await refusals("publishes nothing", (id, given) => publish(kept, id, given));
    expect(releaseCalls(kept)).toEqual([]);
  });

  it("refuses with the sentence of a gh that stands nowhere on the login shell's PATH", async () => {
    const empty = temporaryRepository("empty");
    cleanups.push(empty.remove);
    const kept = await pressing({ gh: undefined, gateEnv: { PATH: empty.base }, draftReleases: false });
    for (const answer of [await compose(kept, 10), await publish(kept, 11)]) expect(answer).toMatchObject({ type: "error", message: "No gh stands on the PATH of the login shell, so Owlery cannot read the repository's releases; GitHub's CLI is at https://cli.github.com." });
  });
});

describe("the publish", () => {
  it("publishes with gh release edit, the box ticked as --latest and the note on its standard input, answers, and reads the repository's drafts at once, whose read takes the row away (H2, H4, Scope item 6)", async () => {
    const kept = await pressing();
    await repositoryWhere(kept.c, (r) => r.drafts?.length === 1);
    kept.gh.answer("release edit", { wait: true });
    kept.c.send({ type: "publishDraftRelease", requestId: 10, repositoryId: kept.id, tag: "v0.7.0", note: NOTE, body: "", latest: true });
    await until(() => (releaseCalls(kept).length === 1 ? true : undefined), "the publish's call of gh");
    expect(releaseCalls(kept)).toEqual([PUBLISH]);
    expect(kept.gh.notes()).toBe(NOTE);
    // GitHub reads the release as published from now on; the read after the answer is the drafts' subject's, at once.
    kept.gh.answer("api graphql", { out: draftsText("ADMIN", [{ ...DRAFT, isDraft: false }, OLDER], NAME) });
    const before = reads(kept);
    kept.gh.go("release edit");
    expect(await answerTo(kept.c, 10)).toEqual({ type: "draftReleasePublished", requestId: 10, repositoryId: kept.id, tag: "v0.7.0" });
    await repositoryWhere(kept.c, (r) => r.drafts?.length === 0);
    expect(reads(kept)).toBe(before + 1);
  });

  it("is finished by a daemon whose client left while GitHub was still asked, which asks to exit only once it has ended (#2049, S9)", async () => {
    const exits: string[] = [];
    const kept = await pressing({ idleExitMs: 50, onIdle: (cause) => exits.push(cause) });
    await repositoryWhere(kept.c, (r) => r.drafts?.length === 1);
    kept.gh.answer("release edit", { wait: true });
    kept.c.send({ type: "publishDraftRelease", requestId: 10, repositoryId: kept.id, tag: "v0.7.0", note: NOTE, body: "", latest: true });
    await until(() => (releaseCalls(kept).length === 1 ? true : undefined), "the publish's call of gh");
    kept.c.socket.close();
    await until(() => (kept.d["clients"].size === 0 ? true : undefined), "the daemon's end of the connection");
    // A wait that measures time on purpose: an exit that waits for no press would have come within it, many idle waits long.
    await pause(600, "no exit while a press is under way");
    expect(exits).toEqual([]);
    kept.gh.go("release edit");
    await until(() => (exits.length > 0 ? true : undefined), "the daemon's own request to exit");
    expect([exits, releaseCalls(kept)]).toEqual([["idle"], [PUBLISH]]);
  });

  it("publishes with --latest=false where the box is unticked, with the note the person changed", async () => {
    const kept = await pressing();
    const edited = "#7\n## Seven, as the person wrote it";
    expect(await publish(kept, 10, { note: edited, latest: false })).toMatchObject({ type: "draftReleasePublished", tag: "v0.7.0" });
    expect(releaseCalls(kept)).toEqual(["release edit v0.7.0 --draft=false --latest=false --notes-file -"]);
    expect(kept.gh.notes()).toBe(edited);
  });

  it("publishes nothing, and says the note on GitHub changed since the dialog opened, where the note the press's read gives is not the one the dialog opened with, and publishes where it is (round 2, finding 1)", async () => {
    const kept = await pressing();
    kept.gh.answer("api graphql", { out: draftsText("ADMIN", [DRAFT, OLDER], NAME, "Written on GitHub.") });
    expect(await compose(kept, 10)).toMatchObject({ type: "releaseNoteComposed", body: "Written on GitHub." });
    // A line written on GitHub after the dialog opened.
    kept.gh.answer("api graphql", { out: draftsText("ADMIN", [DRAFT, OLDER], NAME, "Written on GitHub.\r\n\r\nA line written later.") });
    expect(await publish(kept, 11, { body: "Written on GitHub." })).toEqual({ type: "error", requestId: 11, message: "The note of the release v0.7.0 on GitHub changed since the dialog opened, so Owlery publishes nothing: open the dialog again to read it." });
    expect(releaseCalls(kept)).toEqual([]);
    expect(await publish(kept, 12, { body: "Written on GitHub.\r\n\r\nA line written later." })).toMatchObject({ type: "draftReleasePublished", tag: "v0.7.0" });
    expect(releaseCalls(kept)).toEqual([PUBLISH]);
  });

  it("refuses with the first line gh printed where GitHub refuses the publish", async () => {
    const kept = await pressing();
    kept.gh.answer("release edit", { err: "\nHTTP 422: Validation Failed (https://api.github.com/repos/owner/project/releases/1)\nRelease.tag_name already exists\n", exit: 1 });
    expect(await publish(kept, 10)).toEqual({ type: "error", requestId: 10, message: "HTTP 422: Validation Failed (https://api.github.com/repos/owner/project/releases/1)" });
  });

  it("runs a second press of the repository after the first has ended, and a second publish of the same tag finds the release published and is refused", async () => {
    const kept = await pressing();
    await repositoryWhere(kept.c, (r) => r.drafts !== undefined);
    kept.gh.answer("release edit", { wait: true });
    kept.c.send({ type: "publishDraftRelease", requestId: 10, repositoryId: kept.id, tag: "v0.7.0", note: NOTE, body: "", latest: true });
    await until(() => (releaseCalls(kept).length === 1 ? true : undefined), "the first publish's call of gh");
    const before = reads(kept);
    kept.c.send({ type: "publishDraftRelease", requestId: 11, repositoryId: kept.id, tag: "v0.7.0", note: NOTE, body: "", latest: true });
    // A wait that measures time on purpose: the second press must not read the releases while the first holds its publish, and a read it made would be noted within this time.
    await pause(500, "the second press would read the releases");
    expect(reads(kept)).toBe(before);
    kept.gh.answer("api graphql", { out: draftsText("ADMIN", [{ ...DRAFT, isDraft: false }, OLDER], NAME) });
    kept.gh.go("release edit");
    expect(await answerTo(kept.c, 10)).toMatchObject({ type: "draftReleasePublished" });
    expect(await answerTo(kept.c, 11)).toMatchObject({ type: "error", message: "The release v0.7.0 of owner/project is published already, so Owlery publishes nothing." });
    expect(releaseCalls(kept)).toEqual([PUBLISH]);
  });

  it("ends the publish's gh at the daemon's close and waits for it", async () => {
    const kept = await pressing();
    kept.gh.answer("release edit", { hold: true });
    kept.c.send({ type: "publishDraftRelease", requestId: 10, repositoryId: kept.id, tag: "v0.7.0", note: NOTE, body: "", latest: true });
    const [pid] = await until(() => (kept.gh.held().length === 1 ? kept.gh.held() : undefined), "the held publish");
    await kept.d.close();
    expect(runs(pid ?? 0)).toBe(false);
  });
});
