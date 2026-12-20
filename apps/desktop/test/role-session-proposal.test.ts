// layer: app
// The run on the real path of a release's proposal (issue #1237,
// `frame/design.md` A15 and H5). The suite runs none of its cases: `pnpm run
// role:run:proposal` sets `OWLERY_ROLE_RUN` to `proposal` and takes the one
// case, which reads the picked issues' numbers from
// `OWLERY_PROPOSAL_ISSUES`, separated by commas. Without the variable the
// file runs nothing.
//
// The case is a real session of the orchestrator on the person's login, and
// costs the person's usage where the ask reaches the session. A daemon on a
// run folder of the case's own, launched from the built bundle, keeps the
// repository of the checkout the run stands in, and a client asks it for the
// proposal of those issues. The daemon reads each issue through the person's
// `gh` and the remote's tags through the person's git, under the person's
// own git configuration and not the suite's, and writes nothing to GitHub or
// to the repository. The run prints the answer, `releaseProposal` or `error`,
// the seconds from the ask to the answer, and the entry the session left in
// the ledger, or none. Where the answer is a proposal, the case holds that
// its version stands above the remote's last tag and that its tracks hold
// each given issue once; where it is an `error`, that no session began.
import { mkdirSync, mkdtempSync, readFileSync, existsSync, realpathSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import WebSocket from "ws";
import { claudeAdapter } from "../src/daemon/adapters/claude";
import { Daemon } from "../src/daemon/daemon";
import { PANE_KINDS } from "../src/daemon/pane-kinds";
import { above, versionOf } from "../src/daemon/release-latest";
import type { ServerMessage } from "../src/shared/protocol";
import type { LedgerEntry } from "../src/shared/protocol-ledger";
import { NO_WORK_ITEM } from "../src/shared/protocol-sessions";
import { runAppDist } from "./run-app";
import { until } from "./waits";

/** The run, started by `pnpm run role:run:proposal`, whose script sets `OWLERY_ROLE_RUN` to `proposal`. */
const PROPOSAL_RUN = process.env.OWLERY_ROLE_RUN === "proposal";

/** How long the run waits for the daemon's answer: the reads of GitHub and the session, within the 20 minutes `frame/plan.md` of #1237 gives the run's first ask. Only the person's runs of this file time it. */
const ANSWER_MS = 18 * 60_000;

/** The token the case's client says hello with. */
const TOKEN = "p".repeat(64);

/** The person's environment, without the variables the suite's launcher sets for its own git, so the daemon's git reads the remote with the person's configuration. */
function personal(): Record<string, string> {
  const env: Record<string, string> = {};
  for (const [key, value] of Object.entries(process.env)) if (value !== undefined && !["GIT_CONFIG_GLOBAL", "GIT_CONFIG_NOSYSTEM", "GIT_TEMPLATE_DIR", "ELECTRON_RUN_AS_NODE"].includes(key)) env[key] = value;
  return env;
}

describe.skipIf(!PROPOSAL_RUN)("a release's proposal on the person's login", () => {
  it(
    "answers an ask for the issues OWLERY_PROPOSAL_ISSUES names with the proposal or one sentence, and prints the answer, its seconds and the session's entry of the ledger (A15)",
    async () => {
      const issues = (process.env.OWLERY_PROPOSAL_ISSUES ?? "")
        .split(",")
        .map((number) => number.trim())
        .filter((number) => number !== "")
        .map(Number);
      expect(issues.length, "OWLERY_PROPOSAL_ISSUES names the picked issues' numbers, separated by commas").toBeGreaterThan(0);
      const top = realpathSync(join(__dirname, "..", "..", ".."));
      const kept = realpathSync(mkdtempSync(join(tmpdir(), "owlery-proposal-run-")));
      const run = join(kept, "run");
      mkdirSync(run, { mode: 0o700 });
      const env = personal();
      const bundleDir = join(runAppDist(), "bundle");
      const daemon = new Daemon({ token: TOKEN, runDir: run, paneKinds: PANE_KINDS, roleAdapter: claudeAdapter(env, { bundleDir, rulesDir: join(run, "roles") }), commandFor: () => ({ command: "/bin/sh", args: ["-c", "exit 0"], env: {} }), worktreesRoot: join(kept, "worktrees"), bundleDir, gateEnv: env });
      const socket = new WebSocket(`ws://127.0.0.1:${String(await daemon.listen(0))}`);
      try {
        const messages: ServerMessage[] = [];
        socket.on("message", (raw) => messages.push(JSON.parse(String(raw)) as ServerMessage));
        await new Promise<void>((resolve, reject) => {
          socket.once("open", () => resolve());
          socket.once("error", reject);
        });
        const send = (value: unknown): void => socket.send(JSON.stringify(value));
        const message = <K extends ServerMessage["type"]>(type: K, where: (m: Extract<ServerMessage, { type: K }>) => boolean, ms?: number) =>
          until(() => messages.find((m): m is Extract<ServerMessage, { type: K }> => m.type === type && where(m as Extract<ServerMessage, { type: K }>)), `a message \`${type}\``, { ms, poll: 1000, read: () => messages.map((m) => m.type) });
        send({ type: "hello", token: TOKEN });
        await message("ready", () => true);
        send({ type: "addRepository", requestId: 1, folder: top });
        await message("done", (m) => m.requestId === 1);
        const asked = Date.now();
        send({ type: "proposeRelease", requestId: 2, repo: top, issues });
        const answer = await until(() => messages.find((m) => (m.type === "releaseProposal" || m.type === "error") && m.requestId === 2), "the answer to the ask", { ms: ANSWER_MS, poll: 1000, read: () => messages.map((m) => m.type) });
        const seconds = Math.round((Date.now() - asked) / 100) / 10;
        const ledger = join(run, "ledger.jsonl");
        const entries = (existsSync(ledger) ? readFileSync(ledger, "utf8").split("\n").filter((line) => line !== "") : []).map((line) => JSON.parse(line) as LedgerEntry).filter(({ workItemId }) => workItemId === NO_WORK_ITEM);
        console.log(JSON.stringify({ command: `OWLERY_PROPOSAL_ISSUES=${issues.join(",")} pnpm run role:run:proposal`, answer, seconds, entry: entries.at(-1) ?? null }, null, 2));
        if (answer.type === "releaseProposal") {
          const version = versionOf(answer.version);
          const last = answer.lastTag === null ? null : versionOf(answer.lastTag);
          if (last !== null) expect(version !== null && above(version, last), `${answer.version} stands above ${String(answer.lastTag)}`).toBe(true);
          expect(answer.tracks.flatMap((track) => track.issues.map(({ number }) => number)).sort((a, b) => a - b)).toEqual([...issues].sort((a, b) => a - b));
          expect(entries).toHaveLength(1);
        } else {
          expect(messages.some((m) => m.type === "headless" && m.headless.workItemId === NO_WORK_ITEM)).toBe(false);
          expect(entries).toEqual([]);
        }
      } finally {
        socket.close();
        await daemon.close();
        rmSync(kept, { recursive: true, force: true });
      }
    },
    ANSWER_MS + 120_000,
  );
});
