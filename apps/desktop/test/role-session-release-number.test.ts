// layer: app
// The run on the real path of a release's number at its close (issue #1673,
// `frame/design.md` R1 and H5). The suite runs none of its cases: `pnpm run
// role:run:release-number` sets `OWLERY_ROLE_RUN` to `release-number` and
// takes the one case, which reads `OWLERY_NUMBER_BRANCH`, a branch of the
// checkout's remote, and `OWLERY_NUMBER_PLANNED`, a planned number. Without
// the variable the file runs nothing.
//
// The case is a real session of the orchestrator on the person's login, and
// costs the person's usage where the set holds a change. A daemon on a run
// folder of the case's own, launched from the built bundle, keeps the
// repository of the checkout the run stands in, by its main checkout's folder
// where the run stands in a linked worktree, and its subject of the number
// (`src/daemon/daemon-release-number.ts#ReleaseNumberSubject.judgeApart`)
// judges the number of a release of that branch and that planned number,
// which no store holds: it reads the pull requests into the branch through
// the person's `gh`, fetches the branch and the default branch and reads the
// remote's tags through the person's git, under the person's own git
// configuration and not the suite's, and keeps, renames and pushes nothing.
// The fetches move the clone's remote-tracking branches of the two branches,
// as any fetch does. The run prints the count of changes the set held, the
// number with its grounds or the sentence, the seconds the judgment took, and
// the entry the session left in the ledger, or none. The case holds that a
// number stands above the remote's last tag, and that a sentence came with no
// session begun. A session that began worked in a repository of its own,
// which holds the main checkout's commit and no other, where git names no file
// it ignores or does not know, and which is gone once the session ended
// (#2247's S1, S2, S6).
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { describe, expect, it } from "vitest";
import WebSocket from "ws";
import { claudeAdapter } from "../src/daemon/adapters/claude";
import { Daemon } from "../src/daemon/daemon";
import type { NumberJudged, ReleaseNumberSubject } from "../src/daemon/daemon-release-number";
import { releaseRemoteOf, remoteReadOf } from "../src/daemon/daemon-releases";
import { JUDGMENT_PREFIX } from "../src/daemon/judgment-worktree";
import { PANE_KINDS } from "../src/daemon/pane-kinds";
import { above, versionOf } from "../src/daemon/release-latest";
import { repositoryOf } from "../src/daemon/worktree-repository";
import type { ServerMessage } from "../src/shared/protocol";
import type { LedgerEntry } from "../src/shared/protocol-ledger";
import { NO_WORK_ITEM } from "../src/shared/protocol-sessions";
import { judged as judgedIn } from "./role-session-judged";
import { runAppDist } from "./run-app";
import { until } from "./waits";

/** The run, started by `pnpm run role:run:release-number`, whose script sets `OWLERY_ROLE_RUN` to `release-number`. */
const NUMBER_RUN = process.env.OWLERY_ROLE_RUN === "release-number";

/** How long the run waits for the judgment: the reads of git and GitHub and the session, within the 20 minutes `frame/plan.md` *Phases* of #1673 gives the run's first judgment. Only the person's runs of this file time it. */
const JUDGMENT_MS = 18 * 60_000;

/** The token the case's client says hello with. */
const TOKEN = "n".repeat(64);

/** The person's environment, without the variables the suite's launcher sets for its own git, so the daemon's git reads the remote with the person's configuration. */
function personal(): Record<string, string> {
  const env: Record<string, string> = {};
  for (const [key, value] of Object.entries(process.env)) if (value !== undefined && !["GIT_CONFIG_GLOBAL", "GIT_CONFIG_NOSYSTEM", "GIT_TEMPLATE_DIR", "ELECTRON_RUN_AS_NODE"].includes(key)) env[key] = value;
  return env;
}

describe.skipIf(!NUMBER_RUN)("a release's number at its close on the person's login", () => {
  it(
    "judges the number of a release of the branch OWLERY_NUMBER_BRANCH and the planned number OWLERY_NUMBER_PLANNED, keeps nothing, and prints the count of changes, the number with its grounds or the sentence, its seconds and the session's entry of the ledger (R1)",
    async () => {
      const branch = process.env.OWLERY_NUMBER_BRANCH ?? "";
      const planned = process.env.OWLERY_NUMBER_PLANNED ?? "";
      expect(branch, "OWLERY_NUMBER_BRANCH names a branch of the checkout's remote").not.toBe("");
      expect(planned, "OWLERY_NUMBER_PLANNED names the release's planned number").not.toBe("");
      const top = realpathSync(join(__dirname, "..", "..", ".."));
      const env = personal();
      const git = (args: readonly string[]): string => execFileSync("git", args, { cwd: top, env, encoding: "utf8" });
      const remote = releaseRemoteOf(git(["remote"]).split("\n").filter((name) => name !== ""));
      const defaultBranch = remoteReadOf(git(["ls-remote", "--symref", remote, "HEAD"]), branch, "").defaultBranch;
      expect(defaultBranch, `the remote ${remote} names its default branch`).not.toBeNull();
      const kept = realpathSync(mkdtempSync(join(tmpdir(), "owlery-number-run-")));
      const run = join(kept, "run");
      mkdirSync(run, { mode: 0o700 });
      const bundleDir = join(runAppDist(), "bundle");
      const { roleAdapter, starts, removed } = judgedIn(claudeAdapter(env, { bundleDir, rulesDir: join(run, "roles") }), env);
      const daemon = new Daemon({ token: TOKEN, runDir: run, paneKinds: PANE_KINDS, roleAdapter, commandFor: () => ({ command: "/bin/sh", args: ["-c", "exit 0"], env: {} }), worktreesRoot: join(kept, "worktrees"), bundleDir, gateEnv: env, releaseNumber: true });
      const socket = new WebSocket(`ws://127.0.0.1:${String(await daemon.listen(0))}`);
      try {
        const messages: ServerMessage[] = [];
        socket.on("message", (raw) => messages.push(JSON.parse(String(raw)) as ServerMessage));
        await new Promise<void>((resolve, reject) => {
          socket.once("open", () => resolve());
          socket.once("error", reject);
        });
        const send = (value: unknown): void => socket.send(JSON.stringify(value));
        const message = <K extends ServerMessage["type"]>(type: K, where: (m: Extract<ServerMessage, { type: K }>) => boolean) =>
          until(() => messages.find((m): m is Extract<ServerMessage, { type: K }> => m.type === type && where(m as Extract<ServerMessage, { type: K }>)), `a message \`${type}\``, { poll: 1000, read: () => messages.map((m) => m.type) });
        send({ type: "hello", token: TOKEN });
        await message("ready", () => true);
        send({ type: "addRepository", requestId: 1, folder: top });
        await message("done", (m) => m.requestId === 1);
        // The daemon keeps the repository the folder's main checkout names, so a run from a linked worktree finds the main checkout's folder, as `addRepository` keeps it (`protocol.ts`).
        const main = await repositoryOf(top);
        const repositoryId = (await message("inbox", (m) => m.repositories.some(({ folder }) => folder === main))).repositories.find(({ folder }) => folder === main)?.id ?? 0;
        const numbers = (daemon as unknown as { parts: { releaseNumber: ReleaseNumberSubject | null } }).parts.releaseNumber;
        if (numbers === null) throw new Error("the daemon was started with no subject of the number");
        const asked = Date.now();
        let ended: { judged: NumberJudged } | { error: unknown } | undefined;
        void numbers.judgeApart({ id: 0, repositoryId, version: planned, branch, remote, defaultBranch: defaultBranch ?? "" }).then(
          (judged) => (ended = { judged }),
          (error: unknown) => (ended = { error }),
        );
        const end = await until(() => ended, "the end of the judgment", { ms: JUDGMENT_MS, poll: 1000 });
        if ("error" in end) throw end.error;
        const { judged } = end;
        const seconds = Math.round((Date.now() - asked) / 100) / 10;
        const ledger = join(run, "ledger.jsonl");
        const entries = (existsSync(ledger) ? readFileSync(ledger, "utf8").split("\n").filter((line) => line !== "") : []).map((line) => JSON.parse(line) as LedgerEntry).filter(({ workItemId }) => workItemId === NO_WORK_ITEM);
        const folders = await removed();
        console.log(JSON.stringify({ command: `OWLERY_NUMBER_BRANCH=${branch} OWLERY_NUMBER_PLANNED=${planned} pnpm run role:run:release-number`, changes: judged.changes, lastTag: judged.lastTag, number: judged.taken, says: judged.says, seconds, session: judged.session?.state ?? null, folders, strange: starts.map(({ strange }) => strange), entry: entries.at(-1) ?? null }, null, 2));
        const stood = execFileSync("git", ["rev-parse", "HEAD"], { cwd: main, env, encoding: "utf8" }).trim();
        expect(starts.map(({ folder, strange, head, commits }) => [folder.startsWith(join(kept, "worktrees", basename(main), JUDGMENT_PREFIX)), strange, head, commits])).toEqual(starts.map(() => [true, "", stood, [stood]]));
        if (judged.taken !== null) {
          const version = versionOf(judged.taken.version);
          const last = judged.lastTag === null ? null : versionOf(judged.lastTag);
          if (last !== null) expect(version !== null && above(version, last), `${judged.taken.version} stands above ${String(judged.lastTag)}`).toBe(true);
          expect(entries).toHaveLength(1);
          expect(starts).toHaveLength(1);
        } else {
          expect(judged.session, `a sentence with no session begun: ${String(judged.says)}`).toBeNull();
          expect(entries).toEqual([]);
        }
      } finally {
        socket.close();
        await daemon.close();
        rmSync(kept, { recursive: true, force: true });
      }
    },
    JUDGMENT_MS + 120_000,
  );
});
