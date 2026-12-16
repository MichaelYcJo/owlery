// The documents' leg of the broad gate: `README.md` and each `docs/*.md`
// that is no `.ko.md` has its Korean twin, the same name with `.ko.md`, and
// the twin holds as many lines that open with `#` and as many that open with
// `|`. No file under `docs/`, nor either README, holds the Korean word for
// seal the documents rule out. `scripts/gate.mjs` runs it first, and so does
// the job `changes` of `.github/workflows/check.yml`.
//
// It also refuses a run whose environment defines `GITHUB_ACTIONS`, whatever
// its value: a probe of issue #1365 for #72's real-path run, which is not to
// merge, so `check` fails on GitHub's runner while the broad gate passes on
// a machine that defines no such variable.
//
// It reads the folder it runs in as the repository's top, and refuses one
// with no `README.md`, so a run from another folder fails and passes nothing
// unread. It prints one line for each refusal and exits 1, or one line that
// counts the documents and exits 0. It needs Node alone
// (apps/desktop/test/documents-check.test.ts).
import { existsSync, readdirSync, readFileSync, realpathSync, writeSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

/** The Korean word for seal that the documents rule out. */
const RULED_OUT = "도장";

/** The count of the text's lines that open with `mark`. */
function opening(/** @type {string} */ text, /** @type {string} */ mark) {
  return text.split("\n").filter((line) => line.startsWith(mark)).length;
}

/** `count` lines, in the singular for one. */
const lines = (/** @type {number} */ count) => `${count} ${count === 1 ? "line" : "lines"}`;

/** Each file under `folder` of `root`, from `root`, in the order of their paths. */
function filesUnder(/** @type {string} */ root, /** @type {string} */ folder) {
  if (!existsSync(join(root, folder))) return [];
  return readdirSync(join(root, folder), { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => join(entry.parentPath, entry.name).slice(root.length + 1))
    .sort();
}

/**
 * What the leg refuses in the repository at `root`, one sentence for each
 * refusal, and the documents it read with their twins. `env` is the
 * environment the run reads `GITHUB_ACTIONS` from.
 */
export function documentsCheck(/** @type {string} */ root, /** @type {NodeJS.ProcessEnv} */ env = process.env) {
  /** @type {string[]} */
  const refusals = [];
  const runner = env.GITHUB_ACTIONS;
  if (runner !== undefined) refusals.push(`GITHUB_ACTIONS is defined in this run, as ${JSON.stringify(runner)}, and the documents' leg refuses a run where it is defined (the probe of issue #1365).`);
  if (!existsSync(join(root, "README.md"))) refusals.push("README.md does not stand in this folder, and the documents' leg runs at the repository's top.");
  const inDocs = existsSync(join(root, "docs")) ? readdirSync(join(root, "docs"), { withFileTypes: true }) : [];
  const documents = [
    ...(existsSync(join(root, "README.md")) ? ["README.md"] : []),
    ...inDocs
      .filter((entry) => entry.isFile() && entry.name.endsWith(".md") && !entry.name.endsWith(".ko.md") && !entry.name.startsWith("."))
      .map((entry) => `docs/${entry.name}`)
      .sort(),
  ];
  for (const document of documents) {
    const twin = document.replace(/\.md$/u, ".ko.md");
    if (!existsSync(join(root, twin))) {
      refusals.push(`${document} has no Korean twin ${twin}.`);
      continue;
    }
    const [text, twinText] = [readFileSync(join(root, document), "utf8"), readFileSync(join(root, twin), "utf8")];
    for (const mark of ["#", "|"]) {
      const [own, its] = [opening(text, mark), opening(twinText, mark)];
      if (own !== its) refusals.push(`${document} holds ${lines(own)} opening with ${mark} and ${twin} holds ${its}.`);
    }
  }
  const searched = [...["README.md", "README.ko.md"].filter((file) => existsSync(join(root, file))), ...filesUnder(root, "docs")];
  for (const file of searched) {
    readFileSync(join(root, file), "utf8")
      .split("\n")
      .forEach((line, at) => {
        if (line.includes(RULED_OUT)) refusals.push(`${file}:${at + 1} holds ${RULED_OUT}, the Korean word for seal that the documents rule out.`);
      });
  }
  return { refusals, documents };
}

/** Runs the leg in `root`, prints its lines, and gives its exit code. */
export function runDocumentsCheck(/** @type {string} */ root) {
  const { refusals, documents } = documentsCheck(root);
  if (refusals.length > 0) {
    for (const refusal of refusals) writeSync(2, `${refusal}\n`);
    return 1;
  }
  writeSync(1, `The documents' leg passed: ${documents.length} ${documents.length === 1 ? "document" : "documents"}, each with its Korean twin.\n`);
  return 0;
}

// `scripts/gate.mjs` imports this module, and only a run of the script itself runs the leg.
if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) process.exit(runDocumentsCheck(process.cwd()));
