// The runs of `check` that kept records, found through the repository's list
// of artifacts (issues #1334 and #1338). Only a run on a pull request into
// `main` keeps the artifacts `test-times-*` and `case-times-*`, so the runs
// that kept them stand far apart in a list of the newest runs of `check`: on
// 2026-12-16 the runs of seven releases' pull requests stood 9 to 144 runs
// apart. The list of artifacts names each such run whatever stands after it.
//
// GitHub documents no order for the list, and one run's artifacts are not
// contiguous in it, so each page up to `PAGES` is read and the runs are
// ordered here, by run id, highest first. A list longer than `PAGES` pages is
// read as far as that, and the result says so (`cut`). Each call of `gh` is
// the caller's, which gives it the time it has. The module imports nothing
// outside Node's own modules, so the job `slowdowns` of
// `.github/workflows/check.yml`, which installs nothing, runs it. The cases
// stand in `test/artifact-runs.test.ts`.

/** How many pages of the list a finder reads. */
export const PAGES = 10;

/** How many artifacts a page holds, GitHub's most. */
export const PER_PAGE = 100;

/** An artifact of a run's records, its kind, its job and its attempt. */
export const ARTIFACT = /^(test|case)-times-(unit-[0-9]+|app)-([0-9]+)$/u;

/**
 * The runs of `repo` the list of artifacts names, other than the run `runId`,
 * each with the names of its artifacts of records that are not expired,
 * ordered by run id, highest first, with how many pages were read and whether
 * the list holds more pages than were read. `call` runs GitHub's command line
 * with the words it is given and gives what it printed; a call that fails
 * ends the reading with its error.
 *
 * @param {{ call: (args: string[]) => string, repo: string, runId: number }} given
 * @returns {{ runs: { run: number, names: string[] }[], pages: number, cut: boolean }}
 */
export function artifactRuns({ call, repo, runId }) {
  /** @type {Map<number, Set<string>>} */
  const byRun = new Map();
  let pages = 0;
  let seen = 0;
  let total = null;
  let cut = false;
  for (;;) {
    if (pages === PAGES) {
      cut = total === null || seen < total;
      break;
    }
    pages += 1;
    const page = /** @type {{ total_count?: unknown, artifacts?: { name?: unknown, expired?: unknown, workflow_run?: { id?: unknown } | null }[] }} */ (JSON.parse(call(["api", `repos/${repo}/actions/artifacts?per_page=${String(PER_PAGE)}&page=${String(pages)}`])));
    const artifacts = Array.isArray(page.artifacts) ? page.artifacts : [];
    if (typeof page.total_count === "number") total = page.total_count;
    seen += artifacts.length;
    for (const { name, expired, workflow_run: from } of artifacts) {
      const run = from?.id;
      if (typeof run !== "number" || run === runId || expired === true || typeof name !== "string" || !ARTIFACT.test(name)) continue;
      byRun.set(run, (byRun.get(run) ?? new Set()).add(name));
    }
    if (artifacts.length < PER_PAGE || (total !== null && seen >= total)) break;
  }
  const runs = [...byRun].sort(([a], [b]) => b - a).map(([run, names]) => ({ run, names: [...names].sort() }));
  return { runs, pages, cut };
}
