// layer: app
// The run on the real path of a release's settle that a settler judges (issue
// #1633, `frame/design.md` *Scope* item 8, A3 to A5, H3 to H5, and the
// issue's *Done when*). The suite runs none of its cases: `pnpm run
// role:run:settle` sets `OWLERY_ROLE_RUN` to `settle` and takes the one case.
// Without the variable the file runs nothing.
//
// The case is a real session of the settler on the person's login, and costs
// the person's usage. It makes a bare repository from the clone the run's
// checkout stands in, and a clone of that bare repository, whose remote it
// is, and pushes the checkout's head there as the release's branch, so the
// release's records are this repository's own (G5). A daemon on a run folder
// of the case's own, launched from the built bundle with the real adapter,
// keeps the clone as its repository with the setting "Settle a release once
// its work has merged" on, a release of that branch whose one work item's
// pull request merged, and a stand-in for `gh`
// (`release-settle-world.ts#settleGh`), so nothing reaches GitHub, the
// checkout or its clone. The daemon reads the release's close, runs the
// settler's session in a worktree of the clone, and pushes the settle's
// branch to the bare repository. The run prints the release's sentence, the
// seconds from the daemon's start to it, the paths of the judgment's commit,
// how each memo of the release reads at the tip and at that commit, and the
// session's entry of the ledger. The case holds that the settle's branch
// reads as H4 gives it, that the judgment's commit holds only the paths of
// H3, that each memo the settler was handed reads `rows` or `none` there, and
// that the stand-in was asked for one pull request, whose body is H5's.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import WebSocket from "ws";
import { claudeAdapter } from "../src/daemon/adapters/claude";
import { Daemon } from "../src/daemon/daemon";
import { PANE_KINDS } from "../src/daemon/pane-kinds";
import { RELEASES_FILE } from "../src/daemon/releases";
import { settleBranch, settleOpening, settleSays } from "../src/daemon/release-settle";
import { judgmentPaths, judgmentSays, judgmentSubject } from "../src/daemon/release-settle-judgment";
import { readJudgmentTip } from "../src/daemon/release-settle-judgment-git";
import { SETTLE_SUBJECT } from "../src/daemon/settle-removal";
import type { ServerMessage } from "../src/shared/protocol";
import type { LedgerEntry } from "../src/shared/protocol-ledger";
import type { ListedRelease } from "../src/shared/protocol-release";
import { NO_WORK_ITEM } from "../src/shared/protocol-sessions";
import { RELEASE, WORK, named, settleGh, workStore } from "./release-settle-world";
import { runAppDist } from "./run-app";
import { until } from "./waits";

/** The run, started by `pnpm run role:run:settle`, whose script sets `OWLERY_ROLE_RUN` to `settle`. */
const SETTLE_RUN = process.env.OWLERY_ROLE_RUN === "settle";

/** How long the run waits for the release's sentence after the session: the session ends at 60 minutes (G13), within the 75 minutes `frame/plan.md` *Phases* gives the run with the bundle's build. */
const SETTLE_MS = 65 * 60_000;

/** The token the case's client says hello with. */
const TOKEN = "s".repeat(64);

/** The release's version, a number of the run's own: the settle reads a release's directories from its branch's tip and the tags, names the settle's branch, its commit and its sentences by it, and moves each file the checkout's key `Version files` names to it (#1698), which it refuses where the file names a version no older, so the number stands above any version the checkout can name. */
const VERSION = "999.0.0";

/** The subjects the settle's commit takes on the judgment's commit, as `release-settle.ts#settleSubject` gives them: the checkout's version files name an older version, so the commit moves them, with or without a removal. */
const SETTLE_SUBJECTS = [`${SETTLE_SUBJECT} and move the version to ${VERSION}`, `chore: move the version to ${VERSION}`];
const BRANCH = `release/v${VERSION}`;

/** The person's environment, without the variables the suite's launcher sets for its own git, so the daemon's git commits with the person's identity. */
function personal(): Record<string, string> {
  const env: Record<string, string> = {};
  for (const [key, value] of Object.entries(process.env)) if (value !== undefined && !["GIT_CONFIG_GLOBAL", "GIT_CONFIG_NOSYSTEM", "GIT_TEMPLATE_DIR", "ELECTRON_RUN_AS_NODE"].includes(key)) env[key] = value;
  return env;
}

describe.skipIf(!SETTLE_RUN)("a release's settle that a settler judges, on the person's login", () => {
  it(
    "runs the settler's session on this repository's released records, commits only the policy documents and the memos on the tip, puts the removal on it and opens one pull request whose body holds the settler's account (A3 to A5, H3 to H5)",
    async () => {
      const env = personal();
      const git = (folder: string, ...args: string[]): string => execFileSync("git", ["-C", folder, ...args], { env, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
      const top = realpathSync(join(__dirname, "..", "..", ".."));
      const kept = realpathSync(mkdtempSync(join(tmpdir(), "owlery-settle-run-")));
      const bare = join(kept, "remote.git");
      const repo = join(kept, "repo");
      execFileSync("git", ["clone", "--quiet", "--bare", top, bare], { env });
      execFileSync("git", ["clone", "--quiet", bare, repo], { env });
      // The checkout's head, which the bare repository may hold under no branch.
      git(repo, "fetch", "--quiet", top, "HEAD");
      const tip = git(repo, "rev-parse", "FETCH_HEAD").trim();
      git(repo, "push", "--quiet", "origin", `${tip}:refs/heads/${BRANCH}`);
      const work = join(kept, "work");
      git(repo, "worktree", "add", "--quiet", "-b", "feat/work", work, tip);
      const run = join(kept, "run");
      mkdirSync(run, { mode: 0o700 });
      workStore(run, { repo, worktree: work, baseCommit: tip, branch: BRANCH }, { settles: true, open: false });
      const release = { ...RELEASE, version: VERSION, branch: BRANCH };
      writeFileSync(join(run, RELEASES_FILE), JSON.stringify({ nextReleaseId: 2, releases: [release] }), { mode: 0o600 });
      const ghFolder = join(kept, "gh");
      mkdirSync(ghFolder);
      settleGh(ghFolder, bare);
      for (const [name, text] of Object.entries({ next: "91\n", [`pulls-${named(BRANCH)}`]: `${WORK}\n`, "branch-1001": BRANCH, "merged-1001": tip })) writeFileSync(join(ghFolder, name), text);
      const atTip = await readJudgmentTip(repo, tip, BRANCH);
      const bundleDir = join(runAppDist(), "bundle");
      const started = Date.now();
      const daemon = new Daemon({ token: TOKEN, runDir: run, paneKinds: PANE_KINDS, roleAdapter: claudeAdapter(env, { bundleDir, rulesDir: join(run, "roles") }), commandFor: () => ({ command: "/bin/sh", args: ["-c", "exit 0"], env: {} }), worktreesRoot: join(kept, "worktrees"), bundleDir, gateEnv: env, gh: [join(ghFolder, "gh")], releaseClose: true, releaseCloseMs: 20_000 });
      const socket = new WebSocket(`ws://127.0.0.1:${String(await daemon.listen(0))}`);
      try {
        const messages: ServerMessage[] = [];
        socket.on("message", (raw) => messages.push(JSON.parse(String(raw)) as ServerMessage));
        await new Promise<void>((resolve, reject) => {
          socket.once("open", () => resolve());
          socket.once("error", reject);
        });
        socket.send(JSON.stringify({ type: "hello", token: TOKEN }));
        const says = (): string | null => {
          const listed = messages.flatMap((m): ListedRelease[] => (m.type === "ready" || m.type === "inbox" ? (m.releases ?? []) : []));
          return listed.at(-1)?.close?.says ?? null;
        };
        const sessions = () => messages.flatMap((m) => (m.type === "headless" && m.headless.workItemId === NO_WORK_ITEM ? [m.headless] : []));
        const waits = settleSays.waits(91, BRANCH);
        const working = judgmentSays.working(VERSION, tip);
        // The sentence the release keeps once the session has ended: that the settle's pull request waits, or why the settle stopped.
        const said = await until(
          () => {
            const now = says();
            const ended = sessions().some(({ state }) => state === "finished" || state === "failed");
            return now === waits || (now !== null && now !== working && ended) ? now : undefined;
          },
          "the release's sentence once the settler's session ended",
          { ms: SETTLE_MS, poll: 1000, read: says },
        );
        const seconds = Math.round((Date.now() - started) / 100) / 10;
        const ledger = join(run, "ledger.jsonl");
        const entries = (existsSync(ledger) ? readFileSync(ledger, "utf8").split("\n").filter((line) => line !== "") : []).map((line) => JSON.parse(line) as LedgerEntry).filter(({ workItemId }) => workItemId === NO_WORK_ITEM);
        const branch = settleBranch(VERSION, tip);
        const settled = git(bare, "for-each-ref", "--format=%(objectname)", `refs/heads/${branch}`).trim();
        const subjectOf = (commit: string): string => git(bare, "log", "-1", "--format=%s", commit).trim();
        const judged = settled === "" ? null : SETTLE_SUBJECTS.includes(subjectOf(settled)) ? git(bare, "rev-parse", `${settled}^`).trim() : settled;
        const paths = judged === null || judged === tip ? [] : git(bare, "diff", "--name-only", "--no-renames", "-z", tip, judged).split("\0").filter((path) => path !== "");
        const atJudged = judged === null ? null : await readJudgmentTip(repo, judged, BRANCH);
        const memos = atTip.directories.flatMap(({ directory, memo }) => (memo === null ? [] : [{ directory, atTip: memo.is, atJudged: atJudged?.directories.find((each) => each.directory === directory)?.memo?.is ?? null }]));
        const opened = (existsSync(join(ghFolder, "calls")) ? readFileSync(join(ghFolder, "calls"), "utf8").split("\n") : []).filter((call) => call.startsWith(`pr create --head ${branch} `));
        const bodyFile = join(ghFolder, `body-${named(branch)}`);
        const body = existsSync(bodyFile) ? readFileSync(bodyFile, "utf8") : null;
        const answer = sessions().find(({ state }) => state === "finished")?.answer ?? "";
        console.log(JSON.stringify({ command: "pnpm run role:run:settle", said, seconds, branch, settled, judged, paths, memos, opened: opened.length, entry: entries.at(-1) ?? null }, null, 2));
        expect(said).toBe(waits);
        expect(judged).not.toBe(null);
        const commit = judged as string;
        // H3: the judgment's commit stands on the tip, holds only the paths the commit takes, and carries its subject and its one trailer.
        expect(git(bare, "rev-list", "--parents", "-n", "1", commit).trim()).toBe(`${commit} ${tip}`);
        expect(paths.length).toBeGreaterThan(0);
        expect(judgmentPaths({ changed: paths, policyRoot: atTip.policyRoot, directories: atTip.directories }).leaves).toEqual([]);
        expect(git(bare, "log", "-1", "--format=%s%n%(trailers:key=AICD-Routing,valueonly)", commit).trim()).toBe(`${judgmentSubject(VERSION)}\nno work item`);
        // H4: the branch is the settle's commit on the judgment's commit, which moves the checkout's version to the release's number (#1698).
        expect(git(bare, "rev-list", "--parents", "-n", "1", settled).trim()).toBe(`${settled} ${commit}`);
        expect(SETTLE_SUBJECTS).toContain(subjectOf(settled));
        expect((JSON.parse(git(bare, "show", `${settled}:apps/desktop/package.json`)) as { version: string }).version).toBe(VERSION);
        // A5: each memo the settler was handed reads as rows or as none at the judgment's commit.
        for (const memo of memos) expect(["rows", "none"], memo.directory).toContain(memo.atJudged);
        // H5: one pull request, whose body opens as every settle's, says who merges it, and holds the settler's account.
        expect(opened).toHaveLength(1);
        expect(body?.startsWith(`${settleOpening(release)}\n\nA settler's session`)).toBe(true);
        expect(body).toContain("\n## What the settler wrote and decided\n\n");
        expect(body).toContain((answer.trim().split("\n")[0] ?? "").trim());
        expect(entries).toHaveLength(1);
        expect(entries[0]?.stage).toEqual({ role: "settler", stage: "settle" });
      } finally {
        socket.close();
        await daemon.close();
        rmSync(kept, { recursive: true, force: true });
      }
    },
    SETTLE_MS + 10 * 60_000,
  );
});
