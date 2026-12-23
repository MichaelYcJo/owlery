// layer: app
// The run with real sessions of a merge of the base that git cannot finish
// (#920, `frame/design.md` A11 and H3). The suite runs none of its cases:
// `pnpm run role:run:merge` sets `OWLERY_ROLE_RUN` to `merge` and takes the
// one case. Without the variable the file runs nothing.
//
// The case is a crafter's session and a proofer's session on the person's
// login, and costs the person's usage. It starts from the world of
// `merge-pass-world.ts`: a work item cleared on the whole Owl Chain with its
// merge given to Owlery, whose base, a branch of a bare remote, moved by a
// commit that conflicts with the branch in `feature.txt`, with real git and
// the suite's stand-in for `gh` alone. A daemon launched from the built
// bundle reads the pull request and starts the work item's chain on the
// conflict, which first rests on the usage limit, on a value of System
// default's 5-hour window the case wrote (#1738's A1); the case raises the
// share at which runs are held above that value, the chain starts again and
// ends with nothing owed, and the watch's next read hands the merge to a real
// crafter as a fix pass of round 1 (#1738's A2, A3);
// once Owlery has committed the merge record, a real proofer reads the merge
// in the verifying round. Every other session the chain owes after the round
// is refused, which stops the chain, and the adapter hands the daemon no
// limit value of a session's, so the value the case wrote is the only one and
// no usage hold rests the chain between the two sessions; a chain that rests
// there fails the case with its sentence. The case holds that the crafter
// concluded the merge in a commit whose first parent is the head before it
// and whose second is the base's commit, that Owlery committed the merge
// record naming the crafter's session, that Owlery took no merge back, so it
// kept no copy and the pass's stage names none (#1875), that the round's prompt holds the text
// `git show --remerge-diff` prints for the merge and names the record, and
// that the proofer's round record is committed with the head after the
// record's commit as its target. It prints what it read: the chain, each
// stage's time, model and cost from the ledger, the merge commit and the two
// records.
import { existsSync, mkdtempSync, realpathSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import type { RoleAdapter } from "../src/daemon/adapters/adapter";
import { claudeAdapter } from "../src/daemon/adapters/claude";
import { limitHoldsSays } from "../src/daemon/base-bring-up";
import { MERGES_LINE } from "../src/daemon/chain/prompts";
import { BUILT_BY_TRAILER, mergePassSubject, roundFile } from "../src/daemon/chain/record-names";
import type { MachineReader } from "../src/daemon/machine";
import { readMergeRecord } from "../src/daemon/merge-record";
import { isSessionId } from "../src/daemon/record-blocks";
import { readRoundRecord } from "../src/daemon/round-record";
import type { RoleStage } from "../src/shared/protocol-roles";
import { BASE } from "./bring-up-world";
import type { Cleanups } from "./chain-work-item";
import { directoryOf, handedCleared, mergesPrompt, mergeUnderWay, movedIntoConflict, nearLimit } from "./merge-pass-world";
import { removeFolder } from "./remove-folder";
import { git } from "./repositories";
import { runAppDist } from "./run-app";
import { world } from "./worlds";

/** The run, started by `pnpm run role:run:merge`, whose script sets `OWLERY_ROLE_RUN` to `merge`. */
const MERGE_RUN = process.env.OWLERY_ROLE_RUN === "merge";

/** The longest the run waits for the chain to stop or rest: the bound `frame/plan.md` of #920 gives the run, twice the 300 seconds `role-session.test.ts` allows one real session, for each of the run's two sessions. Only the person's or the orchestrator's runs of this file time it. */
const MERGE_RUN_MS = 2 * 2 * 300_000;

/** A reader of a machine of twelve cores, so the daemon keeps the share of the usage limit the case sets. */
const machine: MachineReader = { read: () => ({ memoryBytes: 36 * 1024 ** 3, cores: 12, performanceCores: 6, load: 0, disk: null }), sizeOf: () => Promise.resolve(null), memoryOf: () => Promise.resolve(new Map()) };

describe.skipIf(!MERGE_RUN)("a merge of the base that git cannot finish, resolved by a real crafter and read by a real proofer", () => {
  const cleanups: Cleanups = [];
  afterEach(async () => {
    for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
  });

  const handedWork = world(handedCleared);

  it(
    "starts the chain on the conflict, which rests on the usage limit with nothing merged, and hands the merge over at a read after a raised share let the chain go on (#1738's A1, A2, A3); a crafter's session on the person's login concludes the merge in a commit whose first parent is the head before it, Owlery commits the merge record naming that session, and a proofer's session on the person's login reads the merge in the verifying round and hands back its record, whose target is the head after the record's commit (A11)",
    async () => {
      const top = join(__dirname, "..", "..", "..");
      const commit = git(top, "rev-parse", "HEAD").trim();
      const bundleDir = join(runAppDist(), "bundle");
      // The folder the adapter writes the appended rules in, the case's own.
      const rules = realpathSync(mkdtempSync(join(tmpdir(), "owlery-merge-run-")));
      cleanups.push(() => removeFolder(rules));
      const real = claudeAdapter(process.env, { bundleDir, rulesDir: rules });
      // The merge pass's crafter and the verifying round's proofer are the sessions the run starts: every other session the chain owes is refused, which stops the chain.
      const crafted: string[] = [];
      const proofed: string[] = [];
      const refusedAfter: (RoleStage | null)[] = [];
      // The run spends the person's usage on purpose, so its adapter hands the daemon no limit value a session reports: a window near its limit then rests no stage on the hold, which would end the run between the two sessions (`usage-hold.ts#usageHold`). It still declares the feature, so the value the case writes holds the chain.
      const adapter: RoleAdapter = {
        ...real,
        start: (given, heard) => {
          const listener: typeof heard = (event) => (event.type === "limit" ? undefined : heard(event));
          if (given.role?.role === "crafter" && given.role.stage === "fix-pass" && mergesPrompt(given.prompt)) {
            crafted.push(given.prompt);
            return real.start(given, listener);
          }
          if (given.role?.role === "proofer" && given.role.stage === "round") {
            proofed.push(given.prompt);
            return real.start(given, listener);
          }
          refusedAfter.push(given.role ?? null);
          return Promise.reject(new Error("the merge run starts no session but the merge pass's and the verifying round's"));
        },
      };
      // The daemon reads each stage's model from the bundle the adapter launches from, as the app's daemon does, and the ledger's times from the clock.
      const w = await movedIntoConflict(cleanups, handedWork, adapter, { daemon: { bundleDir, now: Date.now, machine } });
      const started = Date.now();
      nearLimit(w.runDir, started);
      const c = await w.start();
      // The value the case wrote holds the merge pass, so the chain rests with no session started, and the pull request says that the merge goes to the crafter.
      const rested = await c.until(() => {
        const found = c.workItem(w.a.id)?.chain;
        return found?.state === "rested" || found?.state === "stopped" ? found : undefined;
      });
      expect([rested.waits, rested.stages, crafted, mergeUnderWay(w.a.worktree)], rested.says).toEqual(["usage", [], [], false]);
      c.send({ type: "readLists", requestId: 3 });
      await c.until(() => (c.workItem(w.a.id)?.pullRequest?.held === limitHoldsSays(BASE, ["feature.txt"]) ? true : undefined));
      // The raised share lets the chain go on, whose run finds nothing owed, and the read after it hands the merge over.
      expect(await c.asked({ type: "setCaps", requestId: 4, usageHold: 96 })).toMatchObject({ type: "done" });
      await c.until(() => (c.workItem(w.a.id)?.chain?.atEnd === true ? true : undefined));
      c.send({ type: "readLists", requestId: 5 });
      const chain = await c.until(() => {
        const found = c.workItem(w.a.id)?.chain;
        return found !== undefined && found !== null && found.stages.length > 0 && (found.state === "stopped" || found.state === "rested") ? found : undefined;
      }, MERGE_RUN_MS);
      c.send({ type: "readLedger", requestId: 2, workItemId: w.a.id });
      const { entries } = await c.message("ledger", (m) => m.requestId === 2);

      const worktree = w.a.worktree;
      const directory = directoryOf(worktree);
      const recordPath = `${directory}/trail/merges/merge-1.md`;
      const roundPath = `${directory}/trail/rounds/${roundFile(2)}`;
      const log = git(worktree, "log", "--first-parent", "--reverse", "--format=%H%x09%s", `${w.at}..HEAD`)
        .split("\n")
        .filter((line) => line !== "")
        .map((line) => line.split("\t") as [string, string]);
      const recorded = log.find(([, subject]) => subject === mergePassSubject(1))?.[0] ?? null;
      const record = recorded === null ? null : readMergeRecord(git(worktree, "show", `${recorded}:${recordPath}`));
      const merged = record?.merge?.merged ?? null;
      const builtBy = recorded === null ? "" : git(worktree, "log", "-1", `--format=%(trailers:key=${BUILT_BY_TRAILER},valueonly)`, recorded).trim();
      const roundText = log.some(([, subject]) => subject === "chore: record review round 2") ? git(worktree, "show", `HEAD:${roundPath}`) : null;
      const target = roundText === null ? null : readRoundRecord(roundText).target;
      const resolution = merged === null ? "" : git(worktree, "show", "--remerge-diff", "--format=", merged).trim();
      const iso = (at: number): string => new Date(at).toISOString();
      const said = {
        command: "pnpm --filter @owlery/desktop run role:run:merge",
        date: iso(started),
        commit,
        chain: { state: chain.state, says: chain.says, stages: chain.stages.map(({ kind, round, state }) => ({ kind, round, state })) },
        stages: entries.map((entry) => ({ kind: entry.chain?.kind ?? null, round: entry.chain?.round ?? null, minutes: Math.round((entry.endedAt - entry.startedAt) / 6000) / 10, state: entry.state, stopped: entry.stopped, model: entry.model ?? null, usage: entry.usage, session: entry.session ?? null })),
        sessionsRefusedAfter: refusedAfter,
        commits: log.map(([hash, subject]) => `${hash.slice(0, 8)} ${subject}`),
        merge: { before: w.at, base: w.moved, merged, parents: merged === null ? null : git(worktree, "log", "-1", "--format=%P", merged).trim() },
        copiesKept: existsSync(join(w.runDir, "taken-back")),
        mergeRecord: record,
        builtBy,
        roundTarget: target?.said ?? null,
        roundRecord: roundText,
      };
      console.log(JSON.stringify(said, null, 2));

      // Every session the chain owes past the two is refused, which stops it, so a chain that rests ended the run on something else, which its sentence names.
      expect(chain.state, `the chain rested: ${chain.says}`).not.toBe("rested");
      // The crafter was handed the merge once, and concluded it: the merge commit's parents are the head before it and the base's commit, and no merge stands under way.
      expect(crafted).toHaveLength(1);
      expect(merged, "the merge record names the merge commit").not.toBeNull();
      expect([said.merge.parents, mergeUnderWay(worktree)]).toEqual([`${w.at} ${w.moved}`, false]);
      // The merge was taken as made, so none was taken back: no copy is kept, and the pass's stage says no failure (#1875).
      expect([said.copiesKept, chain.stages.find(({ kind }) => kind === "fix-pass")?.failure]).toEqual([false, null]);
      // Owlery committed the record alone, naming the crafter's session, whose account reads.
      expect(recorded, "Owlery committed the merge record").not.toBeNull();
      expect(git(worktree, "show", "--format=", "--name-only", recorded ?? "").trim()).toBe(recordPath);
      expect(isSessionId(builtBy), `the record's commit names the crafter's session: ${builtBy}`).toBe(true);
      expect([record?.refusals, record?.account === null]).toEqual([[], false]);
      // The verifying round's prompt holds the resolution's text as git prints it and names the record.
      const verifying = proofed.at(-1) ?? "";
      expect(verifying).toContain(`- ${MERGES_LINE} \`${recordPath}\`.`);
      expect(verifying).toContain(resolution.split("\n").slice(0, 6).join("\n"));
      // The proofer's round record is committed, its target the head after the record's commit.
      expect(roundText, "the verifying round's record is committed").not.toBeNull();
      expect(git(worktree, "rev-parse", target?.commit ?? "").trim()).toBe(recorded);
      expect(entries.find((entry) => entry.chain?.kind === "round" && entry.chain.round === 2)?.state, "the round's session ended by itself").toBe("finished");
      // The daemon took the clock, so the ledger gives each session's time.
      const sessions = entries.filter((entry) => entry.chain?.kind === "fix-pass" || entry.chain?.kind === "round");
      expect(sessions.map((entry) => [entry.chain?.kind, entry.endedAt > entry.startedAt])).toEqual([
        ["fix-pass", true],
        ["round", true],
      ]);
    },
    MERGE_RUN_MS + 60_000,
  );
});
