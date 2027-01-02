// What the cases of the chain command share: a temporary repository whose
// `main` holds the records root, checked out on a branch that holds one
// commit, as a pane's session built it, and the command run in it in the
// case's own process, with a run folder of the case's own and the role bundle
// of the tree. No case starts an agent: a role's answer is a file the case
// writes, as a pane's session writes what its subagent answered, and a hook's
// event is a text the case hands the command as its input.
import { cpSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { chainCommand } from "../src/daemon/chain-command";
import type { CommandEnd } from "../src/daemon/chain-command-here";
import type { SignalEnds } from "../src/daemon/chain-command-signals";
import { MARKER } from "../src/shared/protocol-repository";
import { SKELETON_NAMES, SKELETONS, type SkeletonName } from "../src/shared/protocol-skeletons";
import { clean, givenRound, givenInspection, runSection } from "./chain-roles";
import { type Cleanups, NOW, VERSION, WORLD_BOUND, commitAll, smallChangeKey, write } from "./chain-work-item";
import { ownPath } from "./own-repository";
import { git, temporaryRepository } from "./repositories";

/** The branch the cases' session built. */
export const BRANCH = "feat/greet";

/** The role bundle of the tree, which the build copies beside the command's script. */
export const BUNDLE = ownPath("apps/desktop/role-bundle", __filename);

/** A copy of the tree's role bundle in a temporary folder, removed with the case's other cleanups. */
export function bundleCopy(cleanups: Cleanups): string {
  const folder = realpathSync(mkdtempSync(join(tmpdir(), "owlery-bundle-")));
  cleanups.push(() => rmSync(folder, { recursive: true, force: true }));
  const bundle = join(folder, "bundle");
  cpSync(BUNDLE, bundle, { recursive: true });
  return bundle;
}

/** What `owed` prints, as the cases read it. */
export interface Owed {
  step: string;
  round?: number;
  run?: number;
  target?: string;
  commit?: string;
  head?: string;
  open?: number[];
  chains?: string[][];
  ceiling?: number;
  agent?: string;
  model?: string | null;
  from?: string;
  prompt?: string;
  rules?: string;
}

/** What `commandWorld` builds: a temporary folder holding the repository, checked out on `BRANCH`, with the commit on `main` and the commit after it, and an empty run folder. */
export interface CommandWorld {
  base: string;
  repo: string;
  main: string;
  built: string;
  runDir: string;
}

/**
 * Builds a repository on the branch `BRANCH`, which holds one commit after
 * `main`, whose `config.json` names `gate` as the broad gate command and
 * sets the bound of `Small change` to `bound` lines (`chain-work-item.ts#WORLD_BOUND`
 * where none is given), or sets no key where `bound` is null, and a run
 * folder beside it. A file builds it once as a world (`worlds.ts#world`)
 * and `commandOn` takes a copy for each case.
 */
export function commandWorld(gate = "true", bound: number | null = WORLD_BOUND): CommandWorld {
  const { base, repo } = temporaryRepository();
  write(repo, "agentory/README.md", `${MARKER}\n\nOwlery keeps the work records of this repository here.\n`);
  write(repo, "agentory/config.json", `${JSON.stringify({ "Commit and pull request language": "English", "Record language": "English", "Broad gate": gate, ...smallChangeKey(bound) }, null, 2)}\n`);
  const main = commitAll(repo, "chore: add the place for work records");
  git(repo, "checkout", "--quiet", "-b", BRANCH);
  write(repo, "feature.txt", "A greeting\n");
  const built = commitAll(repo, "feat: greet");
  const runDir = join(base, "run");
  mkdirSync(runDir);
  return { base, repo, main, built, runDir };
}

/**
 * The command in a repository of `commandWorld`: a copy of the world
 * `world` names, which the case's file built once, or, where it names
 * none, one built for the case, whose `config.json` names `gate` as the
 * broad gate command, `true` where none is given. A case that takes a copy
 * gives no `gate`, which its type holds. The pane's environment names
 * `main` as the base, and `env` adds to it or replaces of it.
 * `roundsCeiling` is the round the command stops at, its own ceiling where
 * none is given, `bundleDir` the role bundle beside the command, the
 * tree's where none is given, `gateFolderParent` the folder each run of
 * a check makes its folder in, `/tmp` where none is given, `routeWaits` how
 * long it waits for the daemon's word on a changed route, its own times
 * where none is given, and `signals`
 * what a signal sent to the command ends while a run of `gate` holds a
 * folder, none where none is given.
 */
export async function commandOn(cleanups: Cleanups, options: { env?: Record<string, string | undefined>; roundsCeiling?: number; bundleDir?: string; gateLimitMs?: number; routeWaits?: { askedMs: number; saidMs: number }; gateFolderParent?: string; signals?: SignalEnds } & ({ gate?: string; world?: undefined } | { gate?: undefined; world: { copy(cleanups: Cleanups): Promise<CommandWorld> } }) = {}) {
  let made: CommandWorld;
  if (options.world === undefined) {
    made = commandWorld(options.gate);
    const at = made.base;
    cleanups.push(() => rmSync(at, { recursive: true, force: true }));
  } else made = await options.world.copy(cleanups);
  const { repo, base: folder, main, built, runDir } = made;
  /** Each line a run of the command said on its error output while it ran, in the order said. */
  const told: string[] = [];
  /** Runs the command in the repository. `input` is what its input holds, which `ask` alone reads, `cwd` another folder to run it in, and `bundleDir` the role bundle beside it, which a call that passes `null` runs beside none. */
  const run = (args: string[], env: Record<string, string | undefined> = {}, input = "", cwd = repo, bundleDir: string | null = options.bundleDir ?? BUNDLE): Promise<CommandEnd> =>
    chainCommand(args, { cwd, env: { PATH: process.env.PATH, HOME: folder, OWLERY_RUN_DIR: runDir, OWLERY_BASE: "main", ...options.env, ...env }, bundleDir: bundleDir ?? undefined, version: VERSION, now: () => NOW, roundsCeiling: options.roundsCeiling, gateLimitMs: options.gateLimitMs, routeWaits: options.routeWaits, gateFolderParent: options.gateFolderParent, signals: options.signals, input: () => Promise.resolve(input), say: (line) => told.push(line) });
  /** What a subcommand printed as its JSON object. It throws the command's sentence where it was refused. */
  const said = async <T = Owed>(args: string[], env?: Record<string, string | undefined>): Promise<T> => {
    const end = await run(args, env);
    if (end.code !== 0) throw new Error(`${args.join(" ")} was refused: ${end.err}`);
    return JSON.parse(end.out.split("\n")[0] ?? "") as T;
  };
  /** Writes a role's answer to a file outside the worktree, and gives its path. */
  const answer = (name: string, text: string): string => {
    const file = join(folder, name);
    writeFileSync(file, text);
    return file;
  };
  return { repo, folder, main, built, runDir, run, said, answer, told };
}

/**
 * Runs a chain to an inspection through the command, in the order `owed` names: the
 * routing, round 1 with no finding, the broad gate and the inspection, with the
 * answers a proofer and an inspector that find nothing give. `gated` false
 * runs no broad gate, where the base names the check that runs it. Gives the
 * cleared commit.
 */
export async function inspectThrough(on: Awaited<ReturnType<typeof commandOn>>, inspectedBy = "agent-inspector", gated = true): Promise<string> {
  await on.said(["start"]);
  const round = await on.said(["owed"]);
  await on.said(["round", on.answer("round-1.md", clean(givenRound(readFileSync(round.prompt ?? "", "utf8"))))]);
  if (gated) await on.said(["gate"]);
  const inspection = await on.said(["owed"]);
  await on.said(["inspect", on.answer("inspection-1.md", runSection(givenInspection(readFileSync(inspection.prompt ?? "", "utf8")))), "--inspected-by", inspectedBy, "--model", "owl-large"]);
  return inspection.commit ?? "";
}

/** The skeleton that runs no review round. */
export const INSPECTION_ALONE: SkeletonName = "inspection-alone";

/**
 * Writes into a repository the workflow `alone`, the Owl Chain's file of the
 * bundle with the skeleton given, `inspection-alone` where none is, and the
 * stages of the skeleton's table (`SKELETONS[skeleton].stages`): the Owl
 * Chain's stage kinds that another skeleton of the table holds and this one
 * does not, the round and the fix pass for `inspection-alone`, are left out.
 * It has the key `Workflow` of its `agentory/config.json` name it. The case
 * commits the change.
 */
export function writeAlone(repo: string, skeleton: SkeletonName = INSPECTION_ALONE): void {
  const owlChain = JSON.parse(readFileSync(join(BUNDLE, "workflows", "owl-chain.json"), "utf8")) as { stages: Record<string, object> };
  const held = new Set<string>(SKELETONS[skeleton].stages.map(({ stage }) => stage));
  const tabled = new Set<string>(SKELETON_NAMES.flatMap((name) => SKELETONS[name].stages.map(({ stage }) => stage)));
  const stages = Object.fromEntries(Object.entries(owlChain.stages).filter(([kind]) => held.has(kind) || !tabled.has(kind)));
  write(repo, "agentory/workflows/alone.json", JSON.stringify({ ...owlChain, workflow: "alone", skeleton, stages }));
  const config = join(repo, "agentory", "config.json");
  writeFileSync(config, JSON.stringify({ ...(JSON.parse(readFileSync(config, "utf8")) as object), Workflow: "alone" }));
}

/** The module `m` a repository writes, on the bundle's inspector and on sonnet, with a guide and a record template of its own. */
export const MODULE_M = { inspector: "m", checks: [{ name: "broad gate", command: { config: "Broad gate" } }], stage: { role: "inspector", agent: "agents/inspector.md", documents: ["skills/verify/SKILL.md", "./guide.md"], provider: "claude", model: "sonnet" }, record: "./record.md" };
/** Commits on `main` the module `m`, `module` where one is given, a workflow `mine` that names it and the key `Workflow` that names `mine`, with `config`'s keys besides, and merges `main` into `BRANCH`, so the branch changed none of the module's files since the commit it last shared with its base. */
export function moduleOnMain(on: Awaited<ReturnType<typeof commandOn>>, config: object = {}, module: object = MODULE_M): void {
  git(on.repo, "checkout", "--quiet", "main");
  const owlChain = JSON.parse(readFileSync(join(BUNDLE, "workflows", "owl-chain.json"), "utf8")) as object;
  write(on.repo, "agentory/workflows/mine.json", JSON.stringify({ ...owlChain, workflow: "mine", inspector: "m" }));
  write(on.repo, "agentory/inspectors/m.json", JSON.stringify(module));
  write(on.repo, "agentory/inspectors/m/guide.md", "# The guide of m\n");
  write(on.repo, "agentory/inspectors/m/record.md", "# The record of m: answer with a heading of your own and the module's name in the block\n");
  write(on.repo, "agentory/config.json", JSON.stringify({ ...(JSON.parse(readFileSync(join(on.repo, "agentory/config.json"), "utf8")) as object), Workflow: "mine", ...config }));
  commitAll(on.repo, "feat: the repository's own inspector module");
  git(on.repo, "checkout", "--quiet", BRANCH);
  git(on.repo, "merge", "--quiet", "--no-edit", "main");
}
