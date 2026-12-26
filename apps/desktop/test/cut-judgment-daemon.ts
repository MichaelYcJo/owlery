// The daemon of `chain-failed-questions.test.ts`,
// `chain-judgment-cut.test.ts`, `chain-route-left.test.ts`,
// `chain-stage-cut.test.ts` and `chain-stage-questions.test.ts` in a process of its own, so a case can end that process with `SIGKILL` while
// git holds a commit of its chain, as a crash ends the app's daemon, and of
// `chain-no-request.test.ts`, whose client connects to it as the window does.
// `cut-daemon-run.ts` bundles this file with esbuild and runs it with the
// Node the case runs on itself, which is Electron's. The environment names the run folder (`OWLERY_CUT_RUN`), the
// folder the worktrees are made in (`OWLERY_CUT_WORKTREES`), the stand-in for
// `gh` (`OWLERY_CUT_GH`), the token (`OWLERY_CUT_TOKEN`) and the roles
// (`OWLERY_CUT_ROLES`: `settles`, `chain-roles.ts#settlesRoundOne`,
// `leaves`, `chain-roles.ts#leavesInRoundOne`, `asks`,
// `chain-roles.ts#asksInRoundOne`, `fails`,
// `chain-roles.ts#asksWithNoRecord`, `judges`, an orchestrator
// that judges the route `direct`, `chain-roles.ts#judgesRoute`, or `answers`,
// a proofer that finds nothing). Every role is the fake
// adapter's, so it starts no agent. Once it listens it starts the chain of work item 1 as the person's
// start does (`Daemon#startChain`), and prints one line of JSON: the port
// it listens at, with `started`, or `refused` with the sentence. It closes the daemon, which ends or waits
// for what the daemon started, and exits once its input ends, so no process
// of it outlives the case that holds the input.
import { Daemon } from "../src/daemon/daemon";
import { PANE_KINDS } from "../src/daemon/pane-kinds";
import { asksInRoundOne, asksWithNoRecord, clean, judgesRoute, leavesInRoundOne, roles, settlesRoundOne } from "./chain-roles";
import { NOW, VERSION } from "./chain-work-item";
import type { CutRoles } from "./cut-daemon-run";

/** The value of the variable `name`, and a throw where it is not set. */
function needed(name: string): string {
  const value = process.env[name];
  if (value === undefined || value === "") throw new Error(`${name} is not set`);
  return value;
}

async function main(): Promise<void> {
  const daemon = new Daemon({
    token: needed("OWLERY_CUT_TOKEN"),
    runDir: needed("OWLERY_CUT_RUN"),
    paneKinds: PANE_KINDS,
    roleAdapter: roles({ settles: () => settlesRoundOne(), leaves: () => leavesInRoundOne(), asks: () => asksInRoundOne(), fails: () => asksWithNoRecord(), judges: () => ({ orchestrator: judgesRoute("direct") }), answers: () => ({ proofer: clean }) }[needed("OWLERY_CUT_ROLES") as CutRoles]()),
    commandFor: () => ({ command: "/bin/sh", args: ["-c", "exit 0"], env: {} }),
    worktreesRoot: needed("OWLERY_CUT_WORKTREES"),
    now: () => NOW,
    version: VERSION,
    gh: [needed("OWLERY_CUT_GH")],
    gateEnv: { PATH: process.env.PATH ?? "/usr/bin:/bin" },
    roundsCeiling: 1,
  });
  process.stdin.on("end", () => void daemon.close().then(() => process.exit(0)));
  process.stdin.resume();
  const port = await daemon.listen(0);
  const said = await daemon.startChain(1, true).then(
    () => ({ started: 1, port }),
    (error: unknown) => ({ refused: error instanceof Error ? error.message : String(error), port }),
  );
  process.stdout.write(`${JSON.stringify(said)}\n`);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
});
