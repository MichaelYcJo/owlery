// layer: process
// The pull request check's post (`pr-check/`): the commit status `inspection`
// that a run with `--post` posts on the payload's head commit, to a server on
// the loopback address in GitHub's place, and the run's step summary, with its
// state and its title for
// a cleared, a lapsed and a missing inspection and for a route that takes
// none, a cleared inspection of a repository's own workflow among them, and
// the run's exit where GitHub refuses the post, and its titles where the
// repository's list of accepted inspectors refuses, with the rows of both
// READMEs that give them.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { BRANCH, BUNDLE, commandOn, inspectThrough, moduleOnMain } from "./chain-command-run";
import { ownFile } from "./own-repository";
import { git } from "./repositories";
import { world } from "./worlds";
import { bodySection, cleanups, clearedBuild, commitAll, configOnMain, DAEMONS_LINES, gated, inspected, mergeMain, moduleLines, posting, reviewedBuild, rootedBuild, routing, run, runsTheCheck, section, type Sent, server, write } from "./pr-check-cases";
import { configWith } from "./accepted-inspectors-cases";

runsTheCheck(__filename);

describe("the pull request check", () => {
  afterEach(async () => {
    for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
  });

  // The worlds of the file's cases, each built once (`worlds.ts#world`). A case takes a copy of the one it starts from, removed when it ends.
  const rootedWork = world(rootedBuild);
  const reviewedWork = world(() => reviewedBuild());
  const clearedWork = world(() => clearedBuild());

  /** A copy of the repository `rootedBuild` builds. */
  const rootedRepository = (): Promise<{ base: string; repo: string }> => rootedWork.copy(cleanups);

  /** A copy of the branch `reviewedBuild` builds. */
  const reviewed = (): Promise<{ base: string; repo: string; gate: string }> => reviewedWork.copy(cleanups);

  /** A copy of the branch `clearedBuild` builds. */
  const clearedBranch = (): Promise<{ base: string; repo: string; gate: string; block: string[] }> => clearedWork.copy(cleanups);

  it("posts its verdict with --post as the commit status `inspection` on the payload's head commit, one request a run, and writes the summary to the run's step summary: success titled with the cleared commit and the owl chain that wrote its verdict block, failure where the head has no inspection or other records are refused, success titled as a draft for a draft that would be refused, success for a pull request that declares no work item, and failure where the check could not run; the job's exit stays the check's (H1 of #1640)", async () => {
    const { url, sent } = await server();
    const env = posting(url);
    const last = (): Sent["body"] | undefined => sent.at(-1)?.body;

    const made = await clearedBranch();
    const head = git(made.repo, "rev-parse", "HEAD").trim();
    const cleared = await run(made, { body: null, args: ["--post"], env });
    expect(cleared.exit, cleared.output).toBe(0);
    expect(sent.map((request) => [request.method, request.url, request.authorization, request.accept])).toEqual([["POST", `/repos/owner/project/statuses/${head}`, "Bearer t0ken", "application/vnd.github+json"]]);
    expect(last()).toEqual({ context: "inspection", state: "success", description: `Cleared by the Owl Chain at ${made.gate.slice(0, 7)}` });
    expect(cleared.summary).toContain(["```iadd", ...made.block, "```"].join("\n"));
    expect(cleared.output).toContain(`chain-check: posted \`inspection\`, success: Cleared by the Owl Chain at ${made.gate.slice(0, 7)}\n`);

    // The inspection stands, and the body's section names another commit: the body arm alone refuses.
    const base = git(made.repo, "rev-parse", "main").trim();
    const other = await run(made, { body: bodySection(`target: ${base} against main`, ...made.block.slice(1)).join("\n"), args: ["--post"], env });
    expect(other.exit).toBe(1);
    expect(sent.at(-1)?.url).toBe(`/repos/owner/project/statuses/${head}`);
    expect(last()).toMatchObject({ state: "failure", description: "The records are refused" });
    expect(other.summary).toContain(`- agentory/threads/1-x:0  the pull request's body, line 7: the section's verdict block holds \`target: ${base} against main\``);

    const uninspected = await reviewed();
    gated(uninspected);
    const none = await run(uninspected, { args: ["--post"], env });
    expect(none.exit).toBe(1);
    expect(sent.at(-1)?.url).toBe(`/repos/owner/project/statuses/${git(uninspected.repo, "rev-parse", "HEAD").trim()}`);
    expect(last()).toMatchObject({ state: "failure", description: "Not cleared: no inspection at the head commit" });
    expect(none.summary).toContain("- agentory/threads/1-x/inspection.md:0  git carries no inspection file");

    // A status has no neutral state: a draft's neutral result posts `success`, and its title says it judged nothing.
    const draft = await run(uninspected, { draft: true, args: ["--post"], env });
    expect(draft.exit).toBe(0);
    expect(last()).toMatchObject({ state: "success", description: "Draft: judged when it is ready" });
    expect(draft.summary).toContain("- agentory/threads/1-x/inspection.md:0  git carries no inspection file");
    expect(draft.output).toContain("chain-check: posted `inspection`, success: Draft: judged when it is ready\n");

    const outside = await rootedRepository();
    git(outside.repo, "checkout", "--quiet", "-b", "outside");
    write(outside.repo, "x", "x\n");
    commitAll(outside.repo, "an outside contributor's change");
    const undeclared = await run(outside, { args: ["--post"], env });
    expect(undeclared.exit).toBe(0);
    expect(last()).toMatchObject({ state: "success", description: "Not judged: no work item is declared" });

    const broken = await run(made, { baseline: "no-such-branch", args: ["--post"], env });
    expect(broken.exit).toBe(2);
    expect(sent.at(-1)?.url).toBe(`/repos/owner/project/statuses/${head}`);
    expect(last()).toMatchObject({ state: "failure", description: "The inspection check could not run" });
    expect(sent).toHaveLength(6);
  });

  it("links the status to the workflow run where the run names its server and its id, cuts its description at GitHub's 140 characters, and prints a notice and still posts where the step summary would not take the summary (H1 of #1640)", async () => {
    const { url, sent } = await server();
    const made = await reviewed();
    gated(made);
    const long = "m".repeat(150);
    inspected(made, section(1, made.gate, ...moduleLines(long)));
    configOnMain(made.repo, configWith({ "Accepted inspectors": ["owl-chain"] }));
    const linked = await run(made, { body: null, args: ["--post"], env: { ...posting(url), GITHUB_SERVER_URL: "https://github.example/", GITHUB_RUN_ID: "42" } });
    expect(linked.exit, linked.output).toBe(1);
    const title = `Not cleared: inspected by ${long}, which the repository does not accept`;
    expect(sent.at(-1)?.body).toEqual({ context: "inspection", state: "failure", description: title.slice(0, 140), target_url: "https://github.example/owner/project/actions/runs/42" });
    expect(linked.output).toContain(`chain-check: posted \`inspection\`, failure: ${title}\n`);

    // Without the run's id, or its server, the status names no link.
    for (const [key, value] of [["GITHUB_SERVER_URL", "https://github.example"], ["GITHUB_RUN_ID", "42"]] as const) {
      await run(made, { body: null, args: ["--post"], env: { ...posting(url), [key]: value } });
      expect(sent.at(-1)?.body, key).not.toHaveProperty("target_url");
    }

    // A step summary that is a folder takes no summary: the run says so, and the status still goes.
    const unwritten = await run(made, { body: null, args: ["--post"], env: { ...posting(url), GITHUB_STEP_SUMMARY: made.base } });
    expect(unwritten.exit).toBe(1);
    expect(unwritten.output).toContain("the run's summary of `inspection` was not written: Is a directory");
    expect(sent).toHaveLength(4);
  });

  it("keeps its exit code where GitHub refuses the post and prints one notice with GitHub's status, and sends nothing without --post, without GITHUB_TOKEN, under --worktree or under --inspecting", async () => {
    const refusing = await server(403);
    const made = await clearedBranch();
    const uninspected = await reviewed();
    for (const [branch, exit] of [[made, 0], [uninspected, 1]] as const) {
      const answer = await run(branch, { body: null, args: ["--post"], env: posting(refusing.url) });
      expect(answer.exit, answer.output).toBe(exit);
      expect(answer.output.split("`inspection` was not posted: GitHub answered 403")).toHaveLength(2);
    }
    expect(refusing.sent).toHaveLength(2);

    const quiet = await server();
    const { GITHUB_TOKEN: _token, ...tokenless } = posting(quiet.url);
    expect((await run(made, { body: null, env: posting(quiet.url) })).exit).toBe(0);
    const noToken = await run(made, { body: null, args: ["--post"], env: tokenless });
    expect(noToken.exit).toBe(0);
    expect(noToken.output).toContain("`inspection` was not posted: the environment holds no `GITHUB_TOKEN`");
    // The working tree is not what CI posts on, and the broad gate's own run comes before the inspection.
    for (const [flag, why] of [["--worktree", "--worktree reads the working tree, and CI posts the check from HEAD"], ["--inspecting", "--inspecting runs before the inspector writes `inspection.md`"]] as const) {
      expect((await run(made, { body: null, args: ["--post", flag], env: posting(quiet.url) })).output).toContain(`\`inspection\` was not posted: ${why}\n`);
    }
    expect(quiet.sent).toEqual([]);
  });

  it("posts as a success titled with no workflow a branch a pane's session cleared through the chain command under a repository's own workflow, whose verdict block names it on the `workflow:` line (acceptance row 11 of #347)", async () => {
    const { url, sent } = await server();
    const on = await commandOn(cleanups);
    const owlChain = JSON.parse(readFileSync(join(BUNDLE, "workflows", "owl-chain.json"), "utf8")) as { stages: Record<string, object> };
    write(on.repo, "agentory/workflows/mine.json", JSON.stringify({ ...owlChain, workflow: "mine", stages: { ...owlChain.stages, round: { ...owlChain.stages.round, model: "sonnet" } } }));
    write(on.repo, "agentory/config.json", JSON.stringify({ ...(JSON.parse(readFileSync(join(on.repo, "agentory/config.json"), "utf8")) as object), Workflow: "mine" }));
    commitAll(on.repo, "feat: run the repository's own workflow");
    const clearedAt = await inspectThrough(on);
    expect(readFileSync(join(on.repo, "agentory/threads/1795388700-greet/inspection.md"), "utf8")).toContain("\nworkflow: mine\ninspector: owl-chain\n");
    const cleared = await run({ base: on.folder, repo: on.repo }, { body: null, args: ["--post"], env: posting(url) });
    expect(cleared.exit, cleared.output).toBe(0);
    expect(sent.map((request) => request.body)).toMatchObject([{ state: "success", description: `Cleared at ${clearedAt.slice(0, 7)}` }]);
  });

  it("posts a ready pull request whose inspection a later commit lapsed as a failure titled with the lapsed inspection and its cleared commit, naming the Owl Chain where each lapsed verdict block holds `workflow: owl-chain` and no workflow where one holds none, though it holds a `rules:` line, also where the commit after the inspection was taken back and the inspection arm refuses nothing, posts the same head as a draft as a success titled as a draft, keeps the title of no inspection for a head with no inspection and for one whose newest verdict is withheld, which no later commit lapses, and titles as lapsed an inspection whose commit HEAD does not descend from or the repository cannot resolve", async () => {
    const { url, sent } = await server();
    const env = posting(url);
    const last = (): Sent["body"] | undefined => sent.at(-1)?.body;
    const LAPSED = (gate: string): string => `Inspection of the Owl Chain lapsed: the branch or its base changed after ${gate.slice(0, 7)}`;

    const changed = await clearedBranch();
    write(changed.repo, "x", "x, changed\n");
    commitAll(changed.repo, "fix: x", "1-x");
    const lapsed = await run(changed, { body: null, args: ["--post"], env });
    expect(lapsed.exit, lapsed.output).toBe(1);
    expect(sent.at(-1)?.url).toBe(`/repos/owner/project/statuses/${git(changed.repo, "rev-parse", "HEAD").trim()}`);
    expect(last()).toMatchObject({ state: "failure", description: LAPSED(changed.gate) });
    expect(lapsed.summary).toContain(`- agentory/threads/1-x/inspection.md:0  the inspection lapsed: \`x\` changed after the cleared commit \`${changed.gate.slice(0, 7)}\``);
    expect(lapsed.output).toContain(`chain-check: posted \`inspection\`, failure: ${LAPSED(changed.gate)}\n`);

    // A verdict block that names no workflow is not the Owl Chain's, though it holds Owlery's `rules:` line, so the title of its lapsed inspection names no workflow.
    const unnamed = await reviewed();
    gated(unnamed);
    inspected(unnamed, section(1, unnamed.gate, ...DAEMONS_LINES.slice(0, 4)));
    write(unnamed.repo, "x", "x, changed\n");
    commitAll(unnamed.repo, "fix: x", "1-x");
    expect((await run(unnamed, { body: null, args: ["--post"], env })).exit).toBe(1);
    expect(last()).toMatchObject({ state: "failure", description: `Inspection lapsed: the branch or its base changed after ${unnamed.gate.slice(0, 7)}` });
    // A verdict block with none of the daemon's lines is not the Owl Chain's either.
    const plugins = await reviewed();
    gated(plugins);
    inspected(plugins, section(1, plugins.gate));
    write(plugins.repo, "x", "x, changed\n");
    commitAll(plugins.repo, "fix: x", "1-x");
    expect((await run(plugins, { body: null, args: ["--post"], env })).exit).toBe(1);
    expect(last()).toMatchObject({ state: "failure", description: `Inspection lapsed: the branch or its base changed after ${plugins.gate.slice(0, 7)}` });
    // Nor where one of two lapsed inspections is the owl chain's: a second work item on the branch, cleared at the same commit by a block with no `rules:` line.
    const two = await clearedBranch();
    write(two.repo, "agentory/threads/2-y/routing.md", routing("2-y", "feature"));
    write(two.repo, "agentory/threads/2-y/trail/gate.md", ["# Broad gate: 2-y", "", "```iadd", `run: ${two.gate} against ${git(two.repo, "rev-parse", "main").trim()}`, "```", ""].join("\n"));
    write(two.repo, "agentory/threads/2-y/inspection.md", ["# Inspection: 2-y", "", section(1, two.gate)].join("\n"));
    commitAll(two.repo, "chore: record the second work item's inspection", "2-y");
    write(two.repo, "x", "x, changed\n");
    commitAll(two.repo, "fix: x", "1-x");
    const both = await run(two, { body: null, args: ["--post"], env });
    expect(both.exit).toBe(1);
    expect(both.output).toContain("agentory/threads/2-y/inspection.md:0  the inspection lapsed");
    expect(last()).toMatchObject({ state: "failure", description: `Inspection lapsed: the branch or its base changed after ${two.gate.slice(0, 7)}` });

    // The tree at the head is the cleared tree, and the gate arm reads the two commits after the inspection.
    const back = await clearedBranch();
    write(back.repo, "x", "x, changed\n");
    commitAll(back.repo, "fix: x", "1-x");
    write(back.repo, "x", "x\n");
    commitAll(back.repo, "revert: x", "1-x");
    const taken = await run(back, { body: null, args: ["--post"], env });
    expect(taken.exit, taken.output).toBe(1);
    expect(last()).toMatchObject({ state: "failure", description: LAPSED(back.gate) });
    expect(taken.summary).toContain("The newest verdict block of `agentory/threads/1-x/inspection.md` at the head commit:");
    expect(taken.summary).not.toContain("inspection.md:");
    // The two commits change `x` by one line each and leave the tree as it was, so the commits after the record are small by count, and the rounds arm refuses nothing (#579).
    expect(taken.summary).not.toContain("trail/rounds/round-1.md");

    const draft = await run(changed, { draft: true, body: null, args: ["--post"], env });
    expect(draft.exit).toBe(0);
    expect(last()).toMatchObject({ state: "success", description: "Draft: judged when it is ready" });

    const uninspected = await reviewed();
    gated(uninspected);
    expect((await run(uninspected, { body: null, args: ["--post"], env })).exit).toBe(1);
    expect(last()).toMatchObject({ state: "failure", description: "Not cleared: no inspection at the head commit" });
    // A withheld verdict is no inspection, so a commit after it lapses none.
    const withheld = await reviewed();
    gated(withheld);
    inspected(withheld, section(1, withheld.gate, ...DAEMONS_LINES).replace("Verdict: cleared", "Verdict: withheld reason: x"));
    write(withheld.repo, "x", "x, changed\n");
    commitAll(withheld.repo, "fix: x", "1-x");
    const behind = await run(withheld, { body: null, args: ["--post"], env });
    expect(behind.exit).toBe(1);
    expect(last()).toMatchObject({ state: "failure", description: "Not cleared: no inspection at the head commit" });
    expect(behind.summary).toContain(`- agentory/threads/1-x/inspection.md:0  the inspection is behind HEAD: \`x\` changed after the commit it names, \`${withheld.gate.slice(0, 7)}\`, outside the closing records\n`);
    expect(behind.summary).not.toContain("the inspection lapsed");
    // A withheld verdict and a merge of the base after it that keeps the branch's tree over the base's change of `README.md`: no inspection lapsed, and the arm names the path whose content on the base the head does not hold.
    const withheldMerged = await reviewed();
    gated(withheldMerged);
    inspected(withheldMerged, section(1, withheldMerged.gate, ...DAEMONS_LINES).replace("Verdict: cleared", "Verdict: withheld reason: x"));
    mergeMain(withheldMerged.repo, (repo) => write(repo, "README.md", "a repository, changed on the base\n"), ["-s", "ours"]);
    const merged = await run(withheldMerged, { body: null, args: ["--post"], env });
    expect(merged.exit).toBe(1);
    expect(last()).toMatchObject({ state: "failure", description: "Not cleared: no inspection at the head commit" });
    expect(merged.summary).toContain(`- agentory/threads/1-x/inspection.md:0  the inspection is behind HEAD: the base's \`README.md\` changed after the commit it names, \`${withheldMerged.gate.slice(0, 7)}\`, forked from it, and HEAD does not hold the base's content there\n`);

    // An inspection whose commit HEAD does not descend from, and one whose commit the repository does not hold, have lapsed, as the daemon reads them.
    const off = await reviewed();
    gated(off);
    git(off.repo, "checkout", "--quiet", "-b", "aside", "main");
    write(off.repo, "aside.txt", "Aside\n");
    commitAll(off.repo, "feat: aside");
    const aside = git(off.repo, "rev-parse", "HEAD").trim();
    git(off.repo, "checkout", "--quiet", "feature");
    inspected(off, section(1, aside, ...DAEMONS_LINES));
    const apart = await run(off, { body: null, args: ["--post"], env });
    expect(apart.exit).toBe(1);
    expect(last()).toMatchObject({ state: "failure", description: LAPSED(aside) });
    expect(apart.summary).toContain(`- agentory/threads/1-x/inspection.md:0  the inspection lapsed: HEAD does not descend from the cleared commit \`${aside.slice(0, 7)}\`; a new inspection is owed at HEAD`);
    const nowhere = await reviewed();
    gated(nowhere);
    inspected(nowhere, section(1, "d".repeat(40), ...DAEMONS_LINES));
    const unresolved = await run(nowhere, { body: null, args: ["--post"], env });
    expect(unresolved.exit).toBe(1);
    expect(last()).toMatchObject({ state: "failure", description: LAPSED("d".repeat(40)) });
    expect(unresolved.summary).toContain(`- agentory/threads/1-x/inspection.md:0  the inspection lapsed: this repository cannot resolve the cleared commit \`${"d".repeat(40)}\`; a new inspection is owed at HEAD`);
    expect(sent).toHaveLength(11);
  });

  describe("a refusal by the repository's list of accepted inspectors (#352)", () => {
    const KEY = "Accepted inspectors";
    const UNLISTED = "Not cleared: the repository's list of accepted inspectors does not read";
    const unaccepted = (modules: string): string => `Not cleared: inspected by ${modules}, which the repository does not accept`;

    /** Commits on `feature` a second work item `item`, declared by its `routing.md`, whose `inspection.md` holds one cleared verdict block of the daemon's lines naming `module`. */
    const inspectedItem = (made: { repo: string; gate: string }, item: string, module: string): void => {
      write(made.repo, `agentory/threads/${item}/routing.md`, routing(item, "feature"));
      write(made.repo, `agentory/threads/${item}/inspection.md`, [`# Inspection: ${item}`, "", section(1, made.gate, ...moduleLines(module))].join("\n"));
      commitAll(made.repo, `chore: record the inspection of ${item}`, item);
    };

    it("posts a ready pull request whose judged block names a module the base's list leaves out as a failure titled with the module, one whose block names none with `no named module`, one whose base's list does not read as a failure titled with the list, each with the refusal in its summary, and the same head as a draft as a success titled as a draft (rows 3, 5 and 6)", async () => {
      const { url, sent } = await server();
      const env = posting(url);
      const last = (): Sent["body"] | undefined => sent.at(-1)?.body;

      const made = await reviewed();
      gated(made);
      inspected(made, section(1, made.gate, ...moduleLines("m")));
      configOnMain(made.repo, configWith({ [KEY]: ["owl-chain"] }));
      const off = await run(made, { body: null, args: ["--post"], env });
      expect(off.exit, off.output).toBe(1);
      expect(last()).toMatchObject({ state: "failure", description: unaccepted("m") });
      expect(off.summary).toContain(`- agentory/threads/1-x/inspection.md:13  \`inspector: m\` names an inspector module that \`${KEY}\` of \`agentory/config.json\` at \`main\` leaves out`);
      expect((await run(made, { draft: true, body: null, args: ["--post"], env })).exit).toBe(0);
      expect(last()).toMatchObject({ state: "success", description: "Draft: judged when it is ready" });

      inspected(made, section(1, made.gate, ...moduleLines(null)));
      expect((await run(made, { body: null, args: ["--post"], env })).exit).toBe(1);
      expect(last()).toMatchObject({ state: "failure", description: unaccepted("no named module") });

      configOnMain(made.repo, configWith({ [KEY]: ["owl-chain", "Mine"] }));
      const unread = await run(made, { body: null, args: ["--post"], env });
      expect(unread.exit).toBe(1);
      expect(last()).toMatchObject({ state: "failure", description: UNLISTED });
      expect(unread.summary).toContain(`- agentory/config.json:0  the repository's list of accepted inspectors does not read: \`${KEY}\` holds "Mine", which is no module's name`);
      expect((await run(made, { draft: true, body: null, args: ["--post"], env })).exit).toBe(0);
      expect(last()).toMatchObject({ state: "success", description: "Draft: judged when it is ready" });
    });

    it("names in its title each left-out module once, in the order the check judges the work items, and none the list accepts (row 8)", async () => {
      const { url, sent } = await server();
      const made = await reviewed();
      gated(made);
      inspected(made, section(1, made.gate, ...moduleLines("zeta")));
      inspectedItem(made, "2-y", "alpha");
      inspectedItem(made, "3-z", "zeta");
      inspectedItem(made, "4-w", "owl-chain");
      configOnMain(made.repo, configWith({ [KEY]: ["owl-chain"] }));
      const failed = await run(made, { body: null, args: ["--post"], env: posting(url) });
      expect(failed.exit).toBe(1);
      expect(failed.output).toContain("agentory/threads/3-z/inspection.md:13  `inspector: zeta` names");
      expect(failed.output).not.toContain("agentory/threads/4-w/inspection.md:13");
      expect(sent.at(-1)?.body).toMatchObject({ state: "failure", description: unaccepted("zeta, alpha") });
    });

    it("titles the list's refusal before a lapsed inspection, a verdict that is not cleared and another arm's refusal, and the list that does not read before them all (row 9)", async () => {
      const { url, sent } = await server();
      const env = posting(url);
      const title = (): string | undefined => sent.at(-1)?.body.description;

      const lapsed = await reviewed();
      gated(lapsed);
      inspected(lapsed, section(1, lapsed.gate, ...moduleLines("m")));
      write(lapsed.repo, "x", "x, changed\n");
      commitAll(lapsed.repo, "fix: x", "1-x");
      configOnMain(lapsed.repo, configWith({ [KEY]: ["owl-chain"] }));
      const both = await run(lapsed, { body: null, args: ["--post"], env });
      expect(both.output).toContain("agentory/threads/1-x/inspection.md:0  the inspection lapsed");
      expect(title()).toBe(unaccepted("m"));
      configOnMain(lapsed.repo, "{ not json\n");
      await run(lapsed, { body: null, args: ["--post"], env });
      expect(title()).toBe(UNLISTED);

      const withheld = await reviewed();
      gated(withheld);
      inspected(withheld, section(1, withheld.gate, ...moduleLines("m")).replace("Verdict: cleared", "Verdict: withheld reason: x"));
      configOnMain(withheld.repo, configWith({ [KEY]: ["owl-chain"] }));
      await run(withheld, { body: null, args: ["--post"], env });
      expect(title()).toBe(unaccepted("m"));

      // The body's section names another commit, which the body arm alone refuses beside the list.
      const bodied = await reviewed();
      gated(bodied);
      inspected(bodied, section(1, bodied.gate, ...moduleLines("m")));
      configOnMain(bodied.repo, configWith({ [KEY]: ["owl-chain"] }));
      const base = git(bodied.repo, "rev-parse", "main").trim();
      const refused = await run(bodied, { body: bodySection(`target: ${base} against main`, "Verdict: cleared", ...moduleLines("m")).join("\n"), args: ["--post"], env });
      expect(refused.output).toContain("the pull request's body, line 7");
      expect(title()).toBe(unaccepted("m"));
    });

    it("posts a branch a pane's session cleared through the chain command under a repository's own module as a failure titled with the module once the base's list leaves it out, and as cleared once the base's list names it (rows 2 and 3, the run on the real path)", async () => {
      const { url, sent } = await server();
      const on = await commandOn(cleanups);
      moduleOnMain(on);
      const clearedAt = await inspectThrough(on);
      expect(readFileSync(join(on.repo, "agentory/threads/1795388700-greet/inspection.md"), "utf8")).toContain("\nworkflow: mine\ninspector: m\n");
      const made = { base: on.folder, repo: on.repo };
      const config = JSON.parse(git(on.repo, "show", "main:agentory/config.json")) as object;
      configOnMain(on.repo, JSON.stringify({ ...config, [KEY]: ["owl-chain"] }), BRANCH);
      const off = await run(made, { body: null, args: ["--post"], env: posting(url) });
      expect(off.exit, off.output).toBe(1);
      expect(off.output).toContain("`inspector: m` names an inspector module that `Accepted inspectors` of `agentory/config.json` at `main` leaves out");
      configOnMain(on.repo, JSON.stringify({ ...config, [KEY]: ["owl-chain", "m"] }), BRANCH);
      const listed = await run(made, { body: null, args: ["--post"], env: posting(url) });
      expect(listed.exit, listed.output).toBe(0);
      expect(sent.map((request) => request.body.description)).toEqual([unaccepted("m"), `Cleared at ${clearedAt.slice(0, 7)}`]);
    });

    it("gives each of its titles a row of `README.md` and of `README.ko.md` *The inspection check on GitHub* (row 13)", () => {
      for (const [readme, heading] of [["README.md", "## The inspection check on GitHub"], ["README.ko.md", "## GitHub의 검수 검사"]] as const) {
        const text = readFileSync(ownFile(readme, __filename), "utf8");
        const section = text.slice(text.indexOf(`${heading}\n`), text.indexOf("\n## ", text.indexOf(`${heading}\n`) + 1));
        const rows = section.split("\n").filter((line) => line.startsWith("| "));
        expect(rows.some((row) => row.includes(`"${UNLISTED}"`)), readme).toBe(true);
        expect(rows.some((row) => row.includes('"Not cleared: inspected by"') && row.includes('", which the repository does not accept"') && row.includes('"no named module"')), readme).toBe(true);
      }
    });
  });

  it("gives the draft's row in `README.md` and `README.ko.md` *The inspection check on GitHub* the result its status reads: passed on GitHub and neutral in Owlery (H1 of #1640)", () => {
    expect(readFileSync(ownFile("README.md", __filename), "utf8")).toContain('\n| Passed on GitHub, neutral in Owlery | "Draft: judged when it is ready" |');
    expect(readFileSync(ownFile("README.ko.md", __filename), "utf8")).toContain('\n| GitHub에서는 통과, Owlery에서는 중립 | "Draft: judged when it is ready" |');
  });

  /** Commits the work item's `routing.md` with the row `Inspection` answered so, beside its other rows. */
  const routedWith = (made: { repo: string }, item: string, answer: string): void => {
    write(made.repo, `agentory/threads/${item}/routing.md`, routing(item, "feature").replace("| Automation | yes |", `| Automation | yes |\n| Inspection | ${answer} |`));
    commitAll(made.repo, `docs: route ${item} with the inspection answered ${answer}`, item);
  };

  it("posts a ready pull request whose one work item's route takes no inspection, and whose rounds hold with no inspection, as a failure titled with the route", async () => {
    const { url, sent } = await server();
    const made = await reviewed();
    routedWith(made, "1-x", "none");
    const failed = await run(made, { body: null, args: ["--post"], env: posting(url) });
    expect(failed.exit, failed.output).toBe(1);
    expect(sent.at(-1)?.body).toMatchObject({ state: "failure", description: "Not cleared: the work item's route takes no inspection" });
    expect(failed.output).toContain("agentory/threads/1-x/inspection.md:0  git carries no inspection file");
  });

  it("keeps the title of no inspection for the same branch where its routing answers `Inspection` with `the inspector`, or with an answer outside the row's two", async () => {
    const { url, sent } = await server();
    for (const answer of ["the inspector", "None"]) {
      const made = await reviewed();
      routedWith(made, "1-x", answer);
      expect((await run(made, { body: null, args: ["--post"], env: posting(url) })).exit).toBe(1);
      expect(sent.at(-1)?.body, answer).toMatchObject({ state: "failure", description: "Not cleared: no inspection at the head commit" });
    }
  });

  it("keeps the title of no inspection where one of two judged work items with no inspection takes none by its route and the other takes one", async () => {
    const { url, sent } = await server();
    const made = await reviewed();
    routedWith(made, "1-x", "none");
    write(made.repo, "agentory/threads/2-y/routing.md", routing("2-y", "feature"));
    commitAll(made.repo, "docs: route the second work item", "2-y");
    const failed = await run(made, { body: null, args: ["--post"], env: posting(url) });
    expect(failed.exit).toBe(1);
    expect(failed.output).toContain("agentory/threads/2-y/inspection.md:0  git carries no inspection file");
    expect(sent.at(-1)?.body).toMatchObject({ state: "failure", description: "Not cleared: no inspection at the head commit" });
  });

  it("passes the records the AgenticSeal plugin's process leaves, each commit in them short, as a ready pull request whose body the plugin composed with no inspection section, and posts it as cleared at the verdict's commit: a routing that names a framer and a crafter, a design whose rule changes are none and that ends with the framer's mark, its plan, a round, the gate's run, and a verdict block of a target and a verdict alone", async () => {
    const { url, sent } = await server();
    const made = await rootedRepository();
    const base = git(made.repo, "rev-parse", "--short=7", "main").trim();
    git(made.repo, "checkout", "--quiet", "-b", "feature");
    write(made.repo, "agentory/threads/1-x/routing.md", routing("1-x", "feature", "framer", "crafter"));
    commitAll(made.repo, "docs: route the 1-x work item", "1-x");
    write(made.repo, "agentory/threads/1-x/frame/design.md", ["# Design: x (#1)", "", "## Scope", "", "1. **x holds one line.**", "", "## Rule changes", "", "- nothing", "  why: The work states no rule.", "", "## Removes", "", "| Removes | Coordinate | Where it lands, or why it can go |", "|---|---|---|", "| nothing | | |", "", "Framed 2026-11-24 by framer, before the build.", ""].join("\n"));
    write(made.repo, "agentory/threads/1-x/frame/plan.md", ["# Implementation Plan: x (#1)", "", "## Phases", "", "| Phase | Delivers | Verified by | Status |", "|---|---|---|---|", "| 1 | x | Scenario 1 | |", ""].join("\n"));
    commitAll(made.repo, "docs: frame the 1-x work item", "1-x");
    write(made.repo, "x", "x\n");
    commitAll(made.repo, "feat: x", "1-x");
    const built = git(made.repo, "rev-parse", "--short=7", "HEAD").trim();
    write(made.repo, "agentory/threads/1-x/trail/rounds/round-1.md", ["# Review round 1: 1-x", "", "```iadd", `target: ${built} against ${base}`, "```", "", "The round read the diff whole.", "", "## Findings", "", "## Confirmations", ""].join("\n"));
    commitAll(made.repo, "chore: record review round 1", "1-x");
    const gate = git(made.repo, "rev-parse", "--short=7", "HEAD").trim();
    write(made.repo, "agentory/threads/1-x/trail/gate.md", ["# 1-x — broad gate", "", "```iadd", `run: ${gate} against ${base}`, "```", ""].join("\n"));
    commitAll(made.repo, "chore: record the broad gate's run", "1-x");
    const inspection = ["# Inspection: 1-x", "", `Audited at \`${gate}\` against the base \`main\`, resolved to \`${base}\`.`, "", "## The parties", "", "| Party | Says | Agrees with | Disagrees with |", "|---|---|---|---|", "| The design | x | the diff | none |", "", "```iadd", `target: ${gate} against ${base}`, "Verdict: cleared", "```", ""];
    write(made.repo, "agentory/threads/1-x/inspection.md", inspection.join("\n"));
    commitAll(made.repo, "chore: record the inspector's verdict", "1-x");
    const body = ["x holds one line.", "", "## From the records", "", "## Broad gate", "", "From `trail/gate.md`.", "", "```iadd", `run: ${gate} against ${base}`, "```", ""].join("\n");

    const passed = await run(made, { body, args: ["--post"], env: posting(url) });
    expect(passed.exit, passed.output).toBe(0);
    expect(passed.output).toContain("not read: an inspection section in the pull request's body, since it holds no `<!-- owlery:inspection -->` line and no `<!-- /owlery:inspection -->` line");
    expect(passed.output).not.toContain("agentory/threads/1-x/");
    expect(sent.map((request) => request.body)).toMatchObject([{ state: "success", description: `Cleared at ${gate}` }]);
  });
});
