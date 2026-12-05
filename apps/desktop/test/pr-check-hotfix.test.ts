// layer: process
// The pull request check on a hotfix branch (`pr-check/`): a ready pull
// request whose branch, as `GITHUB_HEAD_REF` names it, starts with the
// hotfix prefix its base's `config.json` holds (`lib/config.py#hotfix_prefix`)
// concludes neutral where the check would otherwise fail it or pass it as
// declaring no work item, titled as H2 of #64 states, and passes as on any
// branch once its head holds a cleared inspection. Each case runs
// `chain_check.py` itself with `--baseline` and `--post`, over a repository
// the case makes, and reads its exit and what it sent to a server on the
// loopback address in GitHub's place; and the rows of both READMEs and of
// `pr-check/README.md` that give the title.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { git } from "./repositories";
import { world } from "./worlds";
import { cleanups, commitAll, configOnMain, DAEMONS_LINES, gated, inspected, posting, rootedBuild, routing, run, runsTheCheck, section, type Sent, server, write } from "./pr-check-cases";
import { configWith } from "./accepted-inspectors-cases";
import { ownFile, ownPath } from "./own-repository";

runsTheCheck(__filename);

const KEY = "Hotfix prefix";
const TITLE = "Skipped for a hotfix branch: no cleared inspection at the head commit";
/** The title of a hotfix branch whose head holds a cleared inspection where another arm refuses the pull request (H2 of #64, as round 1's finding 2 folds it). */
const CLEARED_TITLE = "Skipped for a hotfix branch: cleared at the head commit, with other refusals";

/**
 * A repository whose `main` holds the records root, and a branch `branch`
 * checked out, whose `routing.md` declares the work item `1-x` for it where
 * `declared`, with one commit of `x` and the files given. Where `cleared`, a
 * round, the broad gate's run and a cleared inspection follow, as
 * `pr-check-cases.ts#clearedBuild` writes them.
 */
const onBranch = (branch: string, options: { declared?: boolean; cleared?: boolean; files?: Record<string, string> } = {}): { base: string; repo: string; gate: string } => {
  const made = rootedBuild();
  git(made.repo, "checkout", "--quiet", "-b", branch);
  if (options.declared ?? true) write(made.repo, "agentory/threads/1-x/routing.md", routing("1-x", branch));
  write(made.repo, "x", "x\n");
  for (const [path, text] of Object.entries(options.files ?? {})) write(made.repo, path, text);
  commitAll(made.repo, "fix: x", options.declared ?? true ? "1-x" : undefined);
  if (!options.cleared) return { ...made, gate: "" };
  const target = git(made.repo, "rev-parse", "HEAD").trim();
  write(made.repo, "agentory/threads/1-x/trail/rounds/round-1.md", ["# Review round 1: 1-x", "", "```iadd", `target: ${target} against main`, "```", "", "## Findings", "", "## Confirmations", ""].join("\n"));
  commitAll(made.repo, "chore: record review round 1", "1-x");
  const gate = git(made.repo, "rev-parse", "HEAD").trim();
  gated({ repo: made.repo, gate });
  inspected(made, section(1, gate, ...DAEMONS_LINES));
  return { ...made, gate };
};

// Each run of the check starts Python and its git, which takes seconds while the rest of the suite runs beside it.
describe("the pull request check on a hotfix branch", { timeout: 30_000 }, () => {
  afterEach(async () => {
    for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
  });

  const declaredWork = world(() => onBranch("hotfix/login"));
  const undeclaredWork = world(() => onBranch("hotfix/quick", { declared: false }));
  const clearedWork = world(() => onBranch("hotfix/login", { cleared: true }));
  /** A cleared hotfix branch whose build committed a screenshot, which a body without its link leaves the check to refuse. */
  const clearedShotWork = world(() => onBranch("hotfix/login", { cleared: true, files: { "agentory/threads/1-x/screenshots/board.png": "board\n" } }));
  const urgentWork = world(() => onBranch("urgent/login"));
  const ownKeyWork = world(() => onBranch("mine/x", { files: { "agentory/config.json": configWith({ [KEY]: "mine/" }) } }));

  /** Runs the check over `made` as the workflow does for a pull request of `branch`, ready unless `draft`, with `--post` to the case's server, and with the body given, none by default, so the check reads none; gives the exit, the output and what was sent. */
  const posted = async (made: { base: string; repo: string }, branch: string, draft = false, body: string | null = null): Promise<{ exit: number | null; output: string; sent: Sent["body"] | undefined }> => {
    const { url, sent } = await server();
    const ran = await run(made, { draft, body, args: ["--post"], env: { ...posting(url), GITHUB_HEAD_REF: branch } });
    expect(sent.length, ran.output).toBe(1);
    return { ...ran, sent: sent[0]?.body };
  };

  it("concludes neutral and exits 0 on a ready pull request of a branch that starts with `hotfix/` where the base names no prefix and no inspection is cleared at the head, titled that the inspection was skipped for a hotfix branch, its summary naming the prefix, `config.json` and the baseline before each refusal; and a draft keeps its own title (acceptance row 6 of #64, H2)", async () => {
    const made = await declaredWork.copy(cleanups);
    const ready = await posted(made, "hotfix/login");
    expect(ready.exit, ready.output).toBe(0);
    expect(ready.sent).toMatchObject({ conclusion: "neutral", output: { title: TITLE } });
    const summary = ready.sent?.output.summary ?? "";
    expect(summary.split("\n")[0]).toBe("The branch `hotfix/login` starts with the hotfix prefix `hotfix/`, the prefix where `agentory/config.json` at `main` names no `Hotfix prefix`, so the check concludes neutral where it would otherwise refuse the pull request or pass it as not judged. Another branch would be refused for what follows.");
    expect(summary.split("\n").slice(1, 4)).toEqual(["", "What the check refuses:", ""]);
    expect(summary).toContain("\n- agentory/threads/1-x/inspection.md:0  git carries no inspection file");
    expect(ready.output).toContain(`chain-check: posted \`inspection\`, neutral: ${TITLE}\n`);
    expect(ready.output).toContain("The branch `hotfix/login` starts with the hotfix prefix `hotfix/`");

    const draft = await posted(made, "hotfix/login", true);
    expect(draft.exit, draft.output).toBe(0);
    expect(draft.sent).toMatchObject({ conclusion: "neutral", output: { title: "Draft: judged when it is ready" } });
    expect(draft.sent?.output.summary).not.toContain("hotfix prefix");

    // The same commits under a name the prefix does not start fail as on any branch: the `routing.md` the pull request adds is judged.
    const other = await posted(made, "feature/login");
    expect(other.exit, other.output).toBe(1);
    expect(other.sent).toMatchObject({ conclusion: "failure", output: { title: "Not cleared: no inspection at the head commit" } });
  });

  it("concludes neutral on a hotfix branch whose pull request declares no work item, where it would otherwise pass as not judged (acceptance row 6 of #64, H2)", async () => {
    const made = await undeclaredWork.copy(cleanups);
    const hotfix = await posted(made, "hotfix/quick");
    expect(hotfix.exit, hotfix.output).toBe(0);
    expect(hotfix.sent).toMatchObject({ conclusion: "neutral", output: { title: TITLE } });
    expect(hotfix.sent?.output.summary).toContain("The branch `hotfix/quick` starts with the hotfix prefix `hotfix/`");
    const plain = await posted(made, "quick");
    expect(plain.exit, plain.output).toBe(0);
    expect(plain.sent).toMatchObject({ conclusion: "success", output: { title: "Not judged: no work item is declared" } });
    // A draft is judged when it is ready, so it passes as not judged on a hotfix branch too.
    const draft = await posted(made, "hotfix/quick", true);
    expect(draft.exit, draft.output).toBe(0);
    expect(draft.sent).toMatchObject({ conclusion: "success", output: { title: "Not judged: no work item is declared" } });

    // A base with no `config.json` names no key, so the prefix is `hotfix/`.
    git(made.repo, "checkout", "--quiet", "main");
    git(made.repo, "rm", "--quiet", "agentory/config.json");
    commitAll(made.repo, "chore: the base holds no config");
    git(made.repo, "checkout", "--quiet", "hotfix/quick");
    const bare = await posted(made, "hotfix/quick");
    expect(bare.exit, bare.output).toBe(0);
    expect(bare.sent).toMatchObject({ conclusion: "neutral", output: { title: TITLE } });
    expect(bare.sent?.output.summary.split("\n")[0]).toBe("The branch `hotfix/quick` starts with the hotfix prefix `hotfix/`, the prefix where `agentory/config.json` at `main` names no `Hotfix prefix`, so the check concludes neutral where it would otherwise refuse the pull request or pass it as not judged. Another branch would pass it as not judged, for what follows.");
  });

  it("reads the prefix as the base holds it: `urgent/` makes `urgent/x` a hotfix branch and not `hotfix/x`, `null` and a value that does not read make none, the latter named in a notice, and a branch's own commit that sets the key changes nothing (acceptance rows 5 and 6 of #64, H1)", async () => {
    const urgent = await declaredWork.copy(cleanups);
    configOnMain(urgent.repo, configWith({ [KEY]: "urgent/" }), "hotfix/login");
    const notPrefixed = await posted(urgent, "hotfix/login");
    expect(notPrefixed.exit, notPrefixed.output).toBe(1);
    expect(notPrefixed.sent).toMatchObject({ conclusion: "failure", output: { title: "Not cleared: no inspection at the head commit" } });

    const urgentBranch = await urgentWork.copy(cleanups);
    configOnMain(urgentBranch.repo, configWith({ [KEY]: "urgent/" }), "urgent/login");
    const set = await posted(urgentBranch, "urgent/login");
    expect(set.exit, set.output).toBe(0);
    expect(set.sent).toMatchObject({ conclusion: "neutral", output: { title: TITLE } });
    expect(set.sent?.output.summary.split("\n")[0]).toBe("The branch `urgent/login` starts with the hotfix prefix `urgent/`, which `Hotfix prefix` of `agentory/config.json` names at `main`, so the check concludes neutral where it would otherwise refuse the pull request or pass it as not judged. Another branch would be refused for what follows.");

    const none = await declaredWork.copy(cleanups);
    configOnMain(none.repo, configWith({ [KEY]: null }), "hotfix/login");
    const off = await posted(none, "hotfix/login");
    expect(off.exit, off.output).toBe(1);
    expect(off.sent).toMatchObject({ conclusion: "failure", output: { title: "Not cleared: no inspection at the head commit" } });
    expect(off.output).not.toContain(KEY);

    const unread = await declaredWork.copy(cleanups);
    configOnMain(unread.repo, configWith({ [KEY]: 1 }), "hotfix/login");
    const typo = await posted(unread, "hotfix/login");
    expect(typo.exit, typo.output).toBe(1);
    expect(typo.sent).toMatchObject({ conclusion: "failure", output: { title: "Not cleared: no inspection at the head commit" } });
    expect(typo.output).toContain("the repository's hotfix prefix does not read: `Hotfix prefix` holds a JSON number, and its value is the start of a branch's name, or null for none, in `agentory/config.json` at `main`, so no branch is a hotfix branch");

    const own = await ownKeyWork.copy(cleanups);
    const mine = await posted(own, "mine/x");
    expect(mine.exit, mine.output).toBe(1);
    expect(mine.sent).toMatchObject({ conclusion: "failure", output: { title: "Not cleared: no inspection at the head commit" } });
  });

  it("passes a hotfix branch whose head holds a cleared inspection with nothing refused, titled with the cleared commit as on any branch (acceptance row 7 of #64, H2)", async () => {
    const made = await clearedWork.copy(cleanups);
    const cleared = await posted(made, "hotfix/login");
    expect(cleared.exit, cleared.output).toBe(0);
    expect(cleared.sent).toMatchObject({ conclusion: "success", output: { title: `Cleared by the Owl Chain at ${made.gate.slice(0, 7)}` } });
    expect(cleared.sent?.output.summary).not.toContain("hotfix prefix");
  });

  it("concludes neutral on a hotfix branch whose head holds a cleared inspection where another arm refuses the pull request, titled that the head commit is cleared, with other refusals, where another branch fails (H2 of #64)", async () => {
    const made = await clearedShotWork.copy(cleanups);
    const hotfix = await posted(made, "hotfix/login", false, "hello");
    expect(hotfix.exit, hotfix.output).toBe(0);
    expect(hotfix.sent).toMatchObject({ conclusion: "neutral", output: { title: CLEARED_TITLE } });
    const summary = hotfix.sent?.output.summary ?? "";
    expect(summary.split("\n")[0]).toBe("The branch `hotfix/login` starts with the hotfix prefix `hotfix/`, the prefix where `agentory/config.json` at `main` names no `Hotfix prefix`, so the check concludes neutral where it would otherwise refuse the pull request or pass it as not judged. Another branch would be refused for what follows.");
    expect(summary).toContain("holds no link to `agentory/threads/1-x/screenshots/board.png`");
    expect(hotfix.output).toContain(`chain-check: posted \`inspection\`, neutral: ${CLEARED_TITLE}\n`);
    expect(hotfix.output).toContain("The branch `hotfix/login` starts with the hotfix prefix `hotfix/`");
    const other = await posted(made, "feature/login", false, "hello");
    expect(other.exit, other.output).toBe(1);
    expect(other.sent).toMatchObject({ conclusion: "failure", output: { title: "The body lacks a screenshot's link" } });
  });

  it("titles a hotfix branch as holding no cleared inspection at the head where its newest verdict is withheld, and where commits after the cleared one lapsed it though the inspection arm refuses nothing (H2 of #64)", async () => {
    const withheld = await clearedWork.copy(cleanups);
    const record = join(withheld.repo, "agentory/threads/1-x/inspection.md");
    write(withheld.repo, "agentory/threads/1-x/inspection.md", readFileSync(record, "utf8").replace("Verdict: cleared", "Verdict: withheld reason: x"));
    commitAll(withheld.repo, "chore: record the inspection", "1-x");
    const held = await posted(withheld, "hotfix/login");
    expect(held.exit, held.output).toBe(0);
    expect(held.sent).toMatchObject({ conclusion: "neutral", output: { title: TITLE } });
    // The tree at the head is the cleared tree, so the inspection arm refuses nothing, and the gate arm reads the two commits after the inspection, as `pr-check-post.test.ts` holds for another branch.
    const back = await clearedWork.copy(cleanups);
    write(back.repo, "x", "x, changed\n");
    commitAll(back.repo, "fix: x", "1-x");
    write(back.repo, "x", "x\n");
    commitAll(back.repo, "revert: x", "1-x");
    const lapsed = await posted(back, "hotfix/login");
    expect(lapsed.exit, lapsed.output).toBe(0);
    expect(lapsed.sent).toMatchObject({ conclusion: "neutral", output: { title: TITLE } });
    expect(lapsed.sent?.output.summary).not.toContain("inspection.md:");
  });

  it("gives each hotfix title in a row of the check's results in both READMEs and in `pr-check/README.md` (*Scope* item 11 of #64)", () => {
    for (const title of [TITLE, CLEARED_TITLE]) {
      expect(readFileSync(ownFile("README.md", __filename), "utf8")).toContain(`| Neutral | "${title}" |`);
      expect(readFileSync(ownFile("README.ko.md", __filename), "utf8")).toContain(`| 중립 | "${title}" |`);
      expect(readFileSync(join(ownPath("pr-check", __filename), "README.md"), "utf8")).toContain(`\`${title}\``);
    }
  });
});
