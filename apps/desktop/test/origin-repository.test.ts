// layer: daemon
// The read of the repository an issue goes to where the checkout's `origin` is
// an address SSH reads, which can name a host alias
// (`src/daemon/origin-repository.ts`, issue #1857), called through a carry's
// draft and press. The stand-in for `gh` answers an argument as it is given,
// and with no argument picks among the remotes git lists in the folder it runs
// in, as `gh` does: the one marked as its default, then `upstream`, then
// `origin`, at the first whose host it knows, `work` being the alias it
// resolves. So a read in the checkout, or in a folder that lists another
// remote, answers with another repository here. An `https` address and the
// states that block the draft before `gh` are `daemon-carry.test.ts`'s. Every
// daemon runs on the fake adapter, and no case reaches GitHub.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { CarryDraft } from "../src/shared/protocol-carry";
import { MARKER } from "../src/shared/protocol-repository";
import { cleanups, client, daemon } from "./daemon-run";
import { git, runs, temporaryRepository } from "./repositories";
import { standIn } from "./stand-ins";
import { until } from "./waits";
import { world } from "./worlds";

const F = "```";
const DIRECTORY = "agentory/threads/3-y";
const RECORD = ["# Decisions", "", `${F}iadd`, "decision: 1 route", "decided: No framer.", "grounds: The change reaches no protocol.", "state: reversed", "reversal: Frame it first.", F, ""].join("\n");
const REPOSITORY = "https://github.com/owner/project";
const UPSTREAM = "git@github.com:upstream/project.git";

const made = world(() => {
  const { base, repo, root } = temporaryRepository();
  for (const [path, text] of [
    ["agentory/README.md", `${MARKER}\n`],
    [`${DIRECTORY}/decisions.md`, RECORD],
  ] as const) {
    mkdirSync(dirname(join(repo, path)), { recursive: true });
    writeFileSync(join(repo, path), text);
  }
  git(repo, "add", "--all");
  git(repo, "commit", "--quiet", "-m", "docs: the release's records");
  git(repo, "remote", "add", "origin", "git@work:owner/project.git");
  git(repo, "remote", "add", "upstream", UPSTREAM);
  return { base, repo, root };
});

/** The stand-in's script: it notes each call, and for a `repo view` with no argument the folder it ran in and the remotes git lists there. `hold` in its folder has that call stand, deaf to the signal that asks it to end. */
const script = (d: string): string =>
  [
    `d='${d}'`,
    'printf \'%s\\n\' "$*" >> "$d/calls"',
    `if [ "$1 $2" = "issue create" ]; then cat >/dev/null; echo ${REPOSITORY}/issues/12; exit 0; fi`,
    `case "$3" in --*) ;; *) echo '{"url":"https://github.com/by/argument","hasIssuesEnabled":true}'; exit 0 ;; esac`,
    'pwd -P >> "$d/folders"',
    'git remote -v >> "$d/remotes"',
    'echo "GH_REPO=$GH_REPO" >> "$d/env"',
    'if [ -e "$d/hold" ]; then trap "" TERM; echo $$ >> "$d/held"; while [ -e "$0" ]; do sleep 0.1; done; exit 0; fi',
    "marked=$(git config --get-regexp 'gh-resolved' | sed -n 's/^remote\\.\\(.*\\)\\.gh-resolved base$/\\1/p')",
    "for name in $marked upstream origin; do",
    '  url=$(git remote -v | awk -v n="$name" \'$1 == n && $3 == "(fetch)" { print $2 }\')',
    '  [ -n "$url" ] || continue',
    "  rest=${url#ssh://}; rest=${rest#*@}; host=${rest%%[:/]*}; path=${rest#\"$host\"}; path=${path#[:/]}",
    '  case "$host" in work|github.com) printf \'{"url":"https://github.com/%s","hasIssuesEnabled":true}\\n\' "${path%.git}"; exit 0 ;; esac',
    "done",
    'echo "none of the git remotes configured for this repository point to a known GitHub host" >&2',
    "exit 1",
  ].join("\n");

async function kept(env: Record<string, string> = {}) {
  const { base, repo, root } = await made.copy(cleanups);
  const folder = join(base, "gh-stand-in");
  mkdirSync(folder);
  const gh = join(folder, "gh");
  standIn(gh, script(folder));
  const lines = (name: string): string[] => (existsSync(join(folder, name)) ? readFileSync(join(folder, name), "utf8").split("\n").filter((line) => line !== "") : []);
  const { daemon: d, url } = await daemon({ worktreesRoot: root, commitPollMs: 60_000, commitCloseWaitMs: 100, gh: [gh], gateEnv: { PATH: process.env.PATH ?? "/usr/bin:/bin", ...env } });
  const c = await client(url);
  await c.message("ready");
  c.send({ type: "addRepository", requestId: 1, folder: repo });
  await c.message("inbox");
  const commit = git(repo, "rev-parse", "HEAD").trim();
  let requestId = 1;
  const drafted = async (): Promise<CarryDraft> => {
    const own = (requestId += 1);
    c.send({ type: "draftCarry", requestId: own, id: 1, directory: DIRECTORY, decision: 1 });
    return (await c.message("carryDraft", (m) => m.requestId === own)).draft;
  };
  const press = (): number => {
    const own = (requestId += 1);
    c.send({ type: "carryDecision", requestId: own, id: 1, directory: DIRECTORY, decision: 1, commit, repository: REPOSITORY, to: { title: "A title", body: "A body" } });
    return own;
  };
  /** The temporary repositories the stand-in ran in that still stand. */
  const left = (): string[] => lines("folders").filter((each) => existsSync(each));
  return { repo, folder, d, c, drafted, press, left, calls: () => lines("calls"), folders: () => lines("folders"), remotes: () => lines("remotes"), env: () => lines("env") };
}

/** The draft's sentence where `gh` knows no host the address leads to, the address as `origin` writes it. */
const unread = (address: string): string => `Owlery could not read ${address}, the repository this checkout's remote \`origin\` names, so it cannot open or read an issue there: gh repo view exited with code 1: none of the git remotes configured for this repository point to a known GitHub host.`;

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("the repository of an `origin` that SSH reads", () => {
  it("is read by gh in a temporary repository whose one remote it is, which is gone once gh ended, and the carry goes there (S17)", async () => {
    const { repo, drafted, press, c, calls, folders, remotes, left } = await kept();
    for (const [at, address] of ["git@work:owner/project.git", "work:owner/project.git", "ssh://git@work/owner/project.git"].entries()) {
      git(repo, "remote", "set-url", "origin", address);
      expect(await drafted(), address).toMatchObject({ repository: REPOSITORY, blocked: null });
      expect([remotes().slice(at * 2), folders().length, left()]).toEqual([[`origin\t${address} (fetch)`, `origin\t${address} (push)`], at + 1, []]);
    }
    const requestId = press();
    expect((await c.message("carried", (m) => m.requestId === requestId)).unwritten).toBeNull();
    expect([calls().filter((call) => call.startsWith("issue")), left()]).toEqual([[`issue create --repo ${REPOSITORY} --title A title --body-file -`], []]);
  });

  it("blocks the draft and refuses the press with the address and gh's words where the alias leads to no host, and reads no other remote, the checkout's upstream and a default set with gh among them (S18, S19)", async () => {
    const { repo, drafted, press, c, calls, remotes, left } = await kept();
    git(repo, "config", "remote.upstream.gh-resolved", "base");
    expect(await drafted()).toMatchObject({ repository: REPOSITORY, blocked: null });
    const address = "git@nowhere:owner/project.git";
    git(repo, "remote", "set-url", "origin", address);
    expect(await drafted()).toMatchObject({ repository: null, blocked: unread(address) });
    const requestId = press();
    expect((await c.message("error", (m) => m.requestId === requestId)).message).toBe(unread(address));
    expect(remotes().every((line) => line.startsWith("origin\t"))).toBe(true);
    expect([calls().filter((call) => call.startsWith("issue")), left()]).toEqual([[], []]);
  });

  it("is read from no remote that the person's git configuration or the environment names (S19)", async () => {
    const home = join((await made.copy(cleanups)).base, "home");
    mkdirSync(home);
    writeFileSync(join(home, ".gitconfig"), `[remote "upstream"]\n\turl = ${UPSTREAM}\n`);
    const elsewhere = await made.copy(cleanups);
    const { repo, drafted, remotes, env } = await kept({ HOME: home, GIT_DIR: join(elsewhere.repo, ".git"), GH_REPO: "other/project" });
    git(repo, "remote", "set-url", "origin", "git@nowhere:owner/project.git");
    expect((await drafted()).blocked).toBe(unread("git@nowhere:owner/project.git"));
    expect([remotes().every((line) => line.startsWith("origin\t")), env()]).toEqual([true, ["GH_REPO="]]);
  });

  it("blocks the draft with the reason where no temporary repository can be made", async () => {
    const { drafted, calls } = await kept();
    vi.stubEnv("TMPDIR", "/nonexistent-owlery");
    expect((await drafted()).blocked).toMatch(/^Owlery could not read git@work:owner\/project\.git, .*ENOENT/u);
    expect(calls()).toEqual([]);
  });

  it("blocks the draft with git's words, and runs no gh, where git cannot make the folder a repository, which would leave git to find one above it", async () => {
    const bin = join((await made.copy(cleanups)).base, "bin");
    mkdirSync(bin);
    standIn(join(bin, "git"), "echo 'no repository here' >&2\nexit 1");
    const { drafted, calls } = await kept({ PATH: `${bin}:${process.env.PATH ?? "/usr/bin:/bin"}` });
    expect((await drafted()).blocked).toBe("Owlery could not read git@work:owner/project.git, the repository this checkout's remote `origin` names, so it cannot open or read an issue there: git init exited with code 1: no repository here.");
    expect(calls()).toEqual([]);
  });

  it("is removed as the daemon closes, while the gh in it still runs", async () => {
    const { folder, d, c, folders, left } = await kept();
    writeFileSync(join(folder, "hold"), "");
    c.send({ type: "draftCarry", requestId: 2, id: 1, directory: DIRECTORY, decision: 1 });
    const pid = await until(() => (existsSync(join(folder, "held")) ? Number(readFileSync(join(folder, "held"), "utf8").trim()) || undefined : undefined), "the draft's gh to stand");
    await d.close();
    // The stand-in is deaf to the signal, so what removed the repository is not the end of the read.
    expect([folders().length, left(), runs(pid)]).toEqual([1, [], true]);
    await until(() => (runs(pid) ? undefined : true), "the gh to be ended");
  });
});
