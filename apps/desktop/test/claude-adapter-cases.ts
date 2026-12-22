// What the cases of the Claude adapter's test files share: the role bundle
// of the tree and the stage of each pair in its Owl Chain, the cleanups each
// file runs after a case, a temporary folder and a stand-in script that a
// cleanup removes, and a scratch role bundle that rules files are read from.
import { mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { roleDocuments } from "../src/daemon/adapters/claude-roles";
import { SETTLE_STAGE_FILE, loadWorkflow, stageFor, type Stage } from "../src/daemon/workflow";
import { ROLE_STAGES, type RoleStage } from "../src/shared/protocol-roles";
import { ownPath } from "./own-repository";
import { standIn } from "./stand-ins";

/** The role bundle of the tree, which the build copies to `dist/bundle`. */
const BUNDLE = ownPath("apps/desktop/role-bundle", __filename);

/** The stage of the tree's Owl Chain that runs as a pair. */
export const stageOf = (pair: RoleStage): Stage => stageFor(loadWorkflow(BUNDLE), pair);

export const cleanups: (() => void)[] = [];

export function temporaryFolder(): string {
  const folder = realpathSync(mkdtempSync(join(tmpdir(), "owlery-adapter-")));
  cleanups.push(() => rmSync(folder, { recursive: true, force: true }));
  return folder;
}

export function script(folder: string, name: string, body: string): string {
  return standIn(join(folder, name), body);
}

/** A folder that stands for the role bundle: the tree's workflow file, inspector module and settle's stage, each file they name, and each document a stage's rules file holds, with a frontmatter and a body that names it, the verify skill among them, which no stage of the bundle carries and a repository's own file may name. */
export function scratchBundle(folder: string): string {
  const bundle = join(folder, "bundle");
  for (const file of ["workflows/owl-chain.json", "inspectors/owl-chain.json", SETTLE_STAGE_FILE, "templates/records/sdd-inspection.md", ...ROLE_STAGES.map((pair) => stageOf(pair).agent)]) {
    mkdirSync(dirname(join(bundle, file)), { recursive: true });
    writeFileSync(join(bundle, file), readFileSync(join(BUNDLE, file)));
  }
  for (const document of new Set([...ROLE_STAGES.flatMap((pair) => roleDocuments(stageOf(pair))), "skills/verify/SKILL.md"])) {
    mkdirSync(dirname(join(bundle, document)), { recursive: true });
    writeFileSync(join(bundle, document), `---\nname: taken\ndescription: |\n  Read by the harness.\n---\n\n# The body of ${document}\n\n---\n\nIts last line.\n`);
  }
  return bundle;
}
