// The memory measurement of a daemon that stays with no window (#2049 S21):
// the built app started on one work item whose pull request has a check that
// runs, the app quit, and the daemon's own process read once its idle wait has
// passed, while that check alone keeps it (`src/daemon/stay.ts`). It launches
// and reads through `memory.ts`. `memory.test.ts` runs it, and
// `memory-measurement.test.ts` holds the case of its table.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { loadavg } from "node:os";
import { join } from "node:path";
import { alive, APP_END_MS, type BuiltApp, untilGone } from "./built-app";
import { footprintsOf, launch, listed, type Repository, splitProcesses, type Start } from "./memory";
import { git, writeStore } from "./repositories";
import { standIn } from "./stand-ins";
import { pause, until } from "./waits";

/** The second after the app stood with its lists at which the daemon is read with the window still there, as the scenario `inbox` first reads it. */
const WITH_WINDOW = 20;
/** The seconds after the app's end at which the daemon is read: each past the minute after which a daemon that nothing keeps ends, and each after one more timed read of the pull request, which come 30 seconds apart. */
export const STAY_SECONDS = [70, 100, 130] as const;

/** The address of the pull request, and what GitHub answers of what was written on it: nothing, by a viewer `person`. Both stand here since the module that shares them loads the daemon, and `memory-measurement.test.ts` starts none. */
const PULL_REQUEST = "https://github.com/owner/project/pull/1";
const UPDATED = "2026-12-16T09:00:00Z";
const WRITTEN = JSON.stringify({ data: { viewer: { login: "person" }, repository: { pullRequest: { updatedAt: UPDATED, comments: { nodes: [] }, reviews: { nodes: [] }, reviewThreads: { nodes: [] } } } } });

/** One reading of the daemon with no window. */
export interface StaySample {
  /** The seconds after the app's end. */
  at: number;
  /** The daemon's own footprint, and that of the processes below it, such as a `gh` of a read under way, in bytes. */
  daemon: number;
  below: number;
  /** How many times the daemon had read the pull request since the app's end. */
  reads: number;
  /** The machine's load average over the last minute, as `os.loadavg` gives it. */
  load: number;
}

/** One launch: the daemon's footprint with the window, in bytes, its samples once the app was gone, and the processes that were still there after the stop, which were then killed. */
export interface StayRun {
  run: number;
  start: Start;
  withWindow: number;
  samples: StaySample[];
  left: number[];
}

/** The table of the runs, one row each, and what its words mean. */
export function stayTable(runs: readonly StayRun[]): string {
  const mb = (bytes: number): string => (bytes / 1_048_576).toFixed(1);
  const each = (samples: readonly StaySample[], cell: (sample: StaySample) => string | number): string => samples.map(cell).join(" / ");
  return [
    `| Scenario | Run | Start | Daemon with the window, MB | Daemon after the app quit, MB, at ${STAY_SECONDS.map((seconds) => `${seconds} s`).join(" / ")} | Highest, MB | Processes below it, MB | Reads of the pull request since the quit | Load average, 1 min |`,
    "|---|---|---|---|---|---|---|---|---|",
    ...runs.map(({ run, start, withWindow, samples }) => `| ${["stay", run, start, mb(withWindow), each(samples, ({ daemon }) => mb(daemon)), mb(Math.max(...samples.map(({ daemon }) => daemon))), each(samples, ({ below }) => mb(below)), each(samples, ({ reads }) => reads), each(samples, ({ load }) => load.toFixed(2))].join(" | ")} |`),
    "",
    "The daemon stays for one pull request of which a check runs. 1 MB is 1,048,576 bytes. The processes below the daemon are summed apart, and are none but while a read of the pull request is under way.",
  ].join("\n");
}

/** Writes the run folder of a daemon that follows one pull request of which a check runs, and gives the options of the app's start on it, with the stand-in for `gh` that answers for GitHub and notes each call in `noted`. */
function following({ repo, root }: Repository, noted: string): Parameters<typeof BuiltApp.start>[1] {
  const branch = "owlery/a-check-runs";
  const worktree = join(root, "a-check-runs");
  git(repo, "worktree", "add", "--quiet", "-b", branch, worktree, "main");
  git(worktree, "commit", "--quiet", "--allow-empty", "-m", "feat: the work");
  const head = git(worktree, "rev-parse", "HEAD").trim();
  const view = { number: 1, url: PULL_REQUEST, state: "OPEN", isDraft: false, headRefOid: head, baseRefName: "main", mergedAt: null, updatedAt: UPDATED, statusCheckRollup: [{ __typename: "CheckRun", name: "build", status: "IN_PROGRESS", conclusion: null, detailsUrl: `${PULL_REQUEST}/checks`, workflowName: "check" }] };
  const gh = standIn(
    join(repo, "..", "gh"),
    [
      `printf '%s %s\\n' "$1" "$2" >> '${noted}'`,
      `case "$1 $2 $*" in "pr view "*) echo '${JSON.stringify(view)}' ;; "pr list "*) echo '[]' ;; *reviewThreads*) echo '${WRITTEN}' ;; "api graphql"*) echo '{"data":{"repository":{"viewerPermission":"READ","releases":{"nodes":[]}}}}' ;; *) exit 97 ;; esac`,
    ].join("\n"),
  );
  const writeRun = (runDir: string): void => {
    writeStore(runDir, repo, [{ id: 1, title: "A check runs", createdAt: Date.now(), worktree, baseCommit: git(repo, "rev-parse", "main").trim(), baseBranch: "main", branch, ownsBranch: true }]);
    const file = join(runDir, "repositories.json");
    const store = JSON.parse(readFileSync(file, "utf8")) as { repositories: { workItems: Record<string, unknown>[] }[] };
    Object.assign(store.repositories[0]!.workItems[0]!, { pullRequest: { number: 1, url: PULL_REQUEST, state: "open", head, pushed: head, checks: "pending", list: [], listCount: 0, readAt: 1, failure: null, base: "main", draft: false } });
    writeFileSync(file, JSON.stringify(store), { mode: 0o600 });
  };
  return { gh, inspectMain: true, writeRun };
}

/** One launch of the built app: the start on the work item above, a reading of the daemon with the window there, the app's quit as a person quits it, and the readings of the daemon that stays. It fails where the daemon ended before the last of them. */
export async function measureStay(run: number, start: Start): Promise<StayRun> {
  let noted = "";
  const views = (): number => (existsSync(noted) ? readFileSync(noted, "utf8").split("\n").filter((line) => line === "pr view").length : 0);
  const at = async (from: number, second: number): Promise<void> => {
    // A wait that measures time on purpose: each reading is taken at its second.
    await pause(Math.max(0, from + second * 1000 - Date.now()), "the second of the reading");
  };
  const { read, left } = await launch(
    async () => (await until(() => (views() > 0 ? true : undefined), "the daemon's first read of the pull request"), 0),
    start,
    async (app, daemon) => {
      await at(Date.now(), WITH_WINDOW);
      const withWindow = footprintsOf([daemon]).get(daemon);
      await app.evaluateMain("(setTimeout(() => electron.app.quit(), 200), true)");
      app.leaveMain();
      if ((await untilGone([app.pid], APP_END_MS)).length > 0) throw new Error("the app did not quit");
      const [quit, before] = [Date.now(), views()];
      const samples: StaySample[] = [];
      for (const second of STAY_SECONDS) {
        await at(quit, second);
        if (!alive(daemon)) throw new Error(`the daemon ended before ${String(second)} s after the app's end, and a check that runs keeps it`);
        const { panes: below } = splitProcesses(listed(), app.pid, daemon);
        const bytes = footprintsOf([daemon, ...below]);
        const own = bytes.get(daemon);
        if (own === undefined || withWindow === undefined) throw new Error("`footprint` gave no number for the daemon. The measurement is macOS's.");
        samples.push({ at: second, daemon: own, below: below.reduce((sum, pid) => sum + (bytes.get(pid) ?? 0), 0), reads: views() - before, load: loadavg()[0] ?? 0 });
      }
      return { withWindow: withWindow as number, samples };
    },
    [],
    (repository) => following(repository, (noted = join(repository.repo, "..", "gh-calls"))),
  );
  if (read === undefined) throw new Error("the launch gave no reading of the daemon");
  return { run, start, ...read, left };
}
