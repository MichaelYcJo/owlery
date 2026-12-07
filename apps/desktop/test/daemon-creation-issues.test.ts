// layer: pty
// A work item made from an issue (`src/daemon/daemon-creation.ts`): the
// issues listed, searched and read through a stand-in for `gh`, the
// creation that commits its routing and its issue, the hand-over of
// several issues, the pane records a hand-over takes out under the id it
// gives, and the judgment of a route right after a creation. Every
// daemon runs on the fake adapter, on a temporary repository, and no case
// starts an agent.
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { type DaemonOptions } from "../src/daemon/daemon";
import { dayOf, routingText } from "../src/daemon/chain/routing";
import { RECORD_FILE } from "../src/daemon/decision-record";
import { routingAnswer } from "../src/daemon/routing-declaration";
import { PANES_FILE } from "../src/daemon/pane-records";
import { MARKER } from "../src/shared/protocol-repository";
import type { PaneStart } from "../src/daemon/daemon-panes";
import { git, runs, temporaryRepository } from "./repositories";
import { standIn } from "./stand-ins";
import { judges, roles } from "./chain-roles";
import { FIRST_BLOCK, SECOND_BLOCK, cleanups, daemon, client } from "./daemon-run";
import { until } from "./waits";

describe("a work item made from an issue", () => {
  const NOW = Date.UTC(2026, 10, 29, 10, 0, 0);
  const URL = "https://github.com/owner/project/issues/7";
  const LISTED = [{ number: 7, title: "Start from an issue", url: URL, labels: [{ name: "enhancement" }], assignees: [{ login: "owner" }], updatedAt: "2026-11-28T00:00:00Z" }];
  const VIEWED = {
    ...LISTED[0],
    state: "OPEN",
    author: { login: "owner" },
    createdAt: "2026-11-20T09:00:00Z",
    body: "Steps:\r\n```\r\nrun it\r\n```\r\n",
    comments: [{ author: { login: "reviewer" }, authorAssociation: "MEMBER", createdAt: "2026-11-22T07:19:51Z", body: "Carried.", isMinimized: false }],
  };

  /**
   * A stand-in for the person's `gh` in a folder under `base`, which notes
   * each call's arguments and answers `issue list`, the search among it, and
   * `issue view` from the files `answer` writes, a read of one number from
   * the file `view-<number>` names where one stands, `[]` and nothing where
   * none stands, and exits 97 for every other call. A call whose answer is
   * `hold` notes its process id in `held` and then stands for a minute, a
   * `sleep` in its place, until a signal ends it.
   */
  function issueGh(base: string): { gh: [string]; calls: () => string[]; held: () => number[]; answer: (call: "list" | "search" | "view" | `view-${number}`, answer: { out?: string; err?: string; exit?: number; hold?: true }) => void } {
    const folder = join(base, "gh-issues");
    mkdirSync(folder);
    standIn(
      join(folder, "gh"),
      [
        `d='${folder}'`,
        'printf \'%s\\n\' "$*" >> "$d/calls"',
        'case "$1 $2" in "issue list"|"issue view") ;; *) exit 97 ;; esac',
        'k=$2; case "$*" in *" --search "*) k=search ;; esac',
        // A read of one number is answered from its own file where one stands, so two issues can be read apart.
        'if [ "$2" = view ] && [ -e "$d/view-$3.out" ]; then k="view-$3"; fi',
        'if [ -e "$d/$k.hold" ]; then echo $$ >> "$d/held"; exec sleep 60; fi',
        'if [ -e "$d/$k.err" ]; then cat "$d/$k.err" >&2; fi',
        'if [ -e "$d/$k.out" ]; then cat "$d/$k.out"; elif [ "$2" = list ]; then echo "[]"; fi',
        'exit "$(cat "$d/$k.exit" 2>/dev/null || echo 0)"',
      ].join("\n"),
    );
    return {
      gh: [join(folder, "gh")],
      calls: () => (existsSync(join(folder, "calls")) ? readFileSync(join(folder, "calls"), "utf8").split("\n").filter((line) => line !== "") : []),
      held: () => (existsSync(join(folder, "held")) ? readFileSync(join(folder, "held"), "utf8").split("\n").filter((line) => line !== "").map(Number) : []),
      answer: (call, answer) => {
        for (const end of ["out", "err", "exit", "hold"] as const) {
          const value = answer[end];
          if (value === undefined) rmSync(join(folder, `${call}.${end}`), { force: true });
          else writeFileSync(join(folder, `${call}.${end}`), String(value));
        }
      },
    };
  }

  /** A temporary repository whose `main` holds the records place where `place` is true, a stand-in for `gh` that answers issue 7, and a daemon that runs that `gh`, with a client that was told what it holds. */
  async function picking(place = true, more: Partial<DaemonOptions> = {}, config: Record<string, string> | null = null) {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    mkdirSync(join(made.repo, "agentory"));
    writeFileSync(join(made.repo, "agentory", "README.md"), `${MARKER}\n`);
    if (config !== null) writeFileSync(join(made.repo, "agentory", "config.json"), `${JSON.stringify(config, null, 2)}\n`);
    if (place) {
      git(made.repo, "add", "agentory");
      git(made.repo, "commit", "--quiet", "-m", "chore: the records place");
    }
    const gh = issueGh(made.base);
    gh.answer("list", { out: JSON.stringify(LISTED) });
    gh.answer("view", { out: JSON.stringify(VIEWED) });
    const { daemon: d, url } = await daemon({ worktreesRoot: made.root, gh: gh.gh, gateEnv: { PATH: process.env.PATH ?? "/usr/bin:/bin" }, now: () => NOW, commitPollMs: 60_000, ...more });
    const c = await client(url);
    await c.message("ready");
    return { ...made, gh, d, url, c };
  }

  const create = (repo: string, requestId: number, more: Record<string, unknown> = {}) => ({ type: "createWorkItem", requestId, repo, title: "Start from an issue", kind: "shell", cols: 80, rows: 24, issues: [7], ...more });

  it("lists the open issues and reads one, and makes a work item from one: it reads the issue again, makes the branch at once, commits routing.md, issue.md and the record of its batch in one new directory with the routing trailer, and lists the work item with its issue; gh is called for issue list and issue view alone", async () => {
    const { repo, root, gh, c, url } = await picking();
    c.send({ type: "listIssues", requestId: 1, repo });
    // The stand-in answers the list of the issues assigned to the person as it answers the newest.
    const listed = [{ number: 7, title: "Start from an issue", url: URL, labels: ["enhancement"], assignees: ["owner"], updatedAt: "2026-11-28T00:00:00Z" }];
    expect(await c.message("issues", (m) => m.requestId === 1)).toEqual({ type: "issues", requestId: 1, issues: listed, assigned: listed, cut: false });
    c.send({ type: "readIssue", requestId: 2, repo, number: 7 });
    expect((await c.message("issue", (m) => m.requestId === 2)).issue).toMatchObject({ number: 7, state: "open" });
    c.send(create(repo, 3));
    const created = await c.message("workItemCreated", (m) => m.requestId === 3);
    const worktree = join(root, "project", "start-from-an-issue");
    const branch = "owlery/start-from-an-issue";
    const name = `${String(Math.floor(NOW / 1000))}-start-from-an-issue`;
    expect(created.workItem).toMatchObject({ branch, ownsBranch: true, worktree, issue: { number: 7, title: "Start from an issue", url: URL } });
    expect(git(worktree, "branch", "--show-current").trim()).toBe(branch);
    // One commit on the base, holding the three files of the new directory and nothing else.
    expect(git(repo, "rev-list", "--count", `main..${branch}`).trim()).toBe("1");
    expect(git(repo, "show", "--name-only", "--format=", branch).trim().split("\n")).toEqual([`agentory/threads/${name}/${RECORD_FILE}`, `agentory/threads/${name}/issue.md`, `agentory/threads/${name}/routing.md`]);
    expect(git(repo, "log", "-1", "--format=%B", branch)).toContain(`\n\nIADD-Routing: ${name}\n`);
    const record = git(repo, "show", `${branch}:agentory/threads/${name}/issue.md`);
    expect(record).toContain("\nissue: 7\n");
    expect(record).toContain("\n````markdown\nSteps:\n```\nrun it\n```\n````\n");
    expect(git(repo, "show", `${branch}:agentory/threads/${name}/routing.md`)).toContain(`| Branch | ${branch} |`);
    expect(git(worktree, "status", "--porcelain").trim()).toBe("");
    // A client that comes later reads the issue from the record.
    const later = await client(url);
    expect((await later.message("ready")).workItems.map((item) => item.issue)).toEqual([{ number: 7, title: "Start from an issue", url: URL }]);
    // The list's two calls run at once, so they are noted in either order, before the reads.
    expect([...gh.calls().slice(0, 2).sort(), ...gh.calls().slice(2)]).toEqual(["issue list --state open --assignee @me --limit 100 --json number,title,url,labels,assignees,updatedAt", "issue list --state open --limit 100 --json number,title,url,labels,assignees,updatedAt", "issue view 7 --json number,title,url,state,labels,assignees,updatedAt", "issue view 7 --json number,title,url,state,labels,assignees,updatedAt,body,author,createdAt,comments"]);
  });

  it("ends at its close a creation's read of its issue under way, through the close's signal, makes no work item and leaves the read's gh running nowhere", async () => {
    const { repo, gh, d, c } = await picking();
    // The read of the issue stands until a signal ends it, as a gh that waits on the network does.
    gh.answer("view", { out: JSON.stringify(VIEWED), hold: true });
    c.send(create(repo, 1));
    await until(() => (gh.held().length === 1 ? true : undefined), "the held read of the issue", { read: () => gh.held() });
    const before = Date.now();
    await d.close();
    // The close ends the read once its wait for the words and the commits is over, well inside the 5 s the app gives a daemon to stop, and not at gh's own limit.
    expect(Date.now() - before).toBeLessThan(5000);
    expect(gh.held().map(runs)).toEqual([false]);
    expect(git(repo, "worktree", "list", "--porcelain").match(/^worktree /gmu)).toHaveLength(1);
  });

  it("searches the open issues for the words a client sends and answers with those words and the issues, says gh's failure, refuses words that are blank or no text before gh runs, and through a search, a read and a creation calls gh for issue list and issue view alone (#397)", async () => {
    const { repo, gh, c } = await picking();
    const scroll = { number: 38, title: "Keep the scroll position of a pane", url: "https://github.com/owner/project/issues/38", labels: [], assignees: [{ login: "sam" }], updatedAt: "2026-11-20T00:00:00Z" };
    gh.answer("search", { out: JSON.stringify([{ ...scroll, state: "OPEN" }]) });
    c.send({ type: "searchIssues", requestId: 1, repo, words: "scroll" });
    expect(await c.message("foundIssues", (m) => m.requestId === 1)).toEqual({ type: "foundIssues", requestId: 1, words: "scroll", issues: [{ ...scroll, assignees: ["sam"] }], cut: false });
    for (const [requestId, words] of [[2, "  "], [3, ""], [4, 7]] as const) {
      c.send({ type: "searchIssues", requestId, repo, words });
      expect((await c.message("error", (m) => m.requestId === requestId)).message).toBe(`issues are searched by words, and ${JSON.stringify(words)} holds none`);
    }
    expect(gh.calls()).toEqual(["issue list --state open --search scroll --limit 100 --json number,title,url,labels,assignees,updatedAt,state"]);
    // The answer repeats the words as the request gave them.
    c.send({ type: "searchIssues", requestId: 8, repo, words: "Scroll  position " });
    expect((await c.message("foundIssues", (m) => m.requestId === 8)).words).toBe("Scroll  position ");
    gh.answer("search", { err: "To get started with GitHub CLI, please run:  gh auth login\n", exit: 4 });
    c.send({ type: "searchIssues", requestId: 5, repo, words: "scroll" });
    expect((await c.message("error", (m) => m.requestId === 5)).message).toBe("gh is not logged in to GitHub, so Owlery cannot search the issues: run `gh auth login` in a terminal, then type the words again");
    c.send({ type: "readIssue", requestId: 6, repo, number: 7 });
    await c.message("issue", (m) => m.requestId === 6);
    c.send(create(repo, 7));
    await c.message("workItemCreated", (m) => m.requestId === 7);
    expect(gh.calls().filter((call) => !call.startsWith("issue list ") && !call.startsWith("issue view "))).toEqual([]);
  });

  it("starts each pane of a work item made from an issue with the issue's number and the path of the issue.md its creation committed, its first pane among them, and names none for a work item made with no issue or once the reader refuses the record (scenario 12, #399)", async () => {
    const starts: PaneStart[] = [];
    const { repo, root, c } = await picking(true, { commitPollMs: 100, commandFor: (_kind, _id, start) => (starts.push(start), { command: "/bin/sh", args: ["-c", "sleep 30"], env: {} }) });
    c.send(create(repo, 1));
    const { workItem } = await c.message("workItemCreated", (m) => m.requestId === 1);
    const issueRecord = { number: 7, path: `agentory/threads/${String(Math.floor(NOW / 1000))}-start-from-an-issue/issue.md` };
    expect(starts.map((start) => start.issueRecord)).toEqual([issueRecord]);
    c.send({ type: "start", kind: "claude", cols: 80, rows: 24, requestId: 2, workItemId: workItem.id });
    await c.message("started", (m) => m.requestId === 2);
    expect(starts.at(-1)?.issueRecord).toEqual(issueRecord);
    // A work item made with no issue names no record, so its starts compare as they did before.
    c.send(create(repo, 3, { title: "Made with no issue", issues: undefined }));
    await c.message("workItemCreated", (m) => m.requestId === 3);
    expect("issueRecord" in (starts.at(-1) ?? {})).toBe(false);
    // A record the reader refuses names no issue, so a later pane is told of none.
    writeFileSync(join(root, "project", "start-from-an-issue", issueRecord.path), "# Issue\n");
    await c.message("inbox", (m) => m.workItems.some((item) => item.id === workItem.id && item.issue === null));
    c.send({ type: "start", kind: "claude", cols: 80, rows: 24, requestId: 4, workItemId: workItem.id });
    await c.message("started", (m) => m.requestId === 4);
    expect("issueRecord" in (starts.at(-1) ?? {})).toBe(false);
  });

  it("judges, right after a creation from an issue whose route is left to the orchestrator, that route alone: the routing's block reads nothing built, no round runs, and the chain rests parked saying that the route is asked in the batch, on the question screen; an answer the stage refuses leaves the work item and the unjudged block, and its line says why (scenario 7)", async () => {
    const answers = ["inspection", "none"];
    const orchestrator = (prompt: string): string => (prompt.startsWith("The judgment of the route") ? `\`\`\`iadd\nroute: ${answers.shift() ?? "whole"}\ngrounds: The issue names one heading's words.\n\`\`\`\n` : judges(prompt));
    const { repo, c } = await picking(true, { roleAdapter: roles({ orchestrator }) }, { "Record language": "English", "Broad gate": "true" });
    const left = { route: "left", destination: "pull-request" } as const;
    const chainOf = async (id: number, state: string) => (await c.message("inbox", (m) => m.workItems.some((item) => item.id === id && item.chain?.state === state))).workItems.find((item) => item.id === id)?.chain;
    c.send(create(repo, 1, { title: "Judged at its creation", route: left }));
    const { workItem } = await c.message("workItemCreated", (m) => m.requestId === 1);
    const parked = await chainOf(workItem.id, "parked");
    expect(parked?.says).toBe("The orchestrator judged the route: the inspection alone. The route is asked in the work item's batch, on the question screen.");
    expect(parked?.stages.map(({ kind, round, state }) => [kind, round, state])).toEqual([["route", 0, "finished"]]);
    const branch = workItem.branch ?? "";
    const name = `${String(Math.floor(NOW / 1000))}-judged-at-its-creation`;
    const judged = git(repo, "show", `${branch}:agentory/threads/${name}/routing.md`);
    expect(judged).toContain("| Review | straight to the PR |");
    expect(judged).toContain("\nread: nothing built\nby: orchestrator\ngrounds: The issue names one heading's words.\n");
    expect(git(repo, "log", "--format=%s", `main..${branch}`).trim().split("\n")).toEqual(["chore: record the orchestrator's judgment of the work item's route", "chore: declare the routing of the work item made from issue #7, and record the issue"]);

    c.send(create(repo, 2, { title: "Refused at its creation", route: left }));
    const refused = (await c.message("workItemCreated", (m) => m.requestId === 2)).workItem;
    const stopped = await chainOf(refused.id, "stopped");
    expect(stopped?.says).toBe("The orchestrator's judgment of the route failed: the orchestrator chooses the whole Owl Chain, the inspection alone, the review alone or direct, and the answer named `none`.");
    const other = `${String(Math.floor(NOW / 1000))}-refused-at-its-creation`;
    expect(git(repo, "show", `${refused.branch ?? ""}:agentory/threads/${other}/routing.md`)).toContain("\n```iadd\nroute: left to the orchestrator\n```\n");
    expect(git(repo, "rev-list", "--count", `main..${refused.branch ?? ""}`).trim()).toBe("1");
  });

  it("writes the batch in the commit of the step before the build and gives each creation from an issue a request of its own: `batch: none` in the creation's commit where the person chose the route, and the route question in the judgment's commit where the person left it, its default the judged route and its grounds the judgment's; a work item made with no issue gets neither (scenario 3)", async () => {
    const orchestrator = (prompt: string): string => (prompt.startsWith("The judgment of the route") ? "```iadd\nroute: inspection\ngrounds: The issue names one heading's words.\n```\n" : judges(prompt));
    const { repo, c } = await picking(true, { roleAdapter: roles({ orchestrator }) }, { "Record language": "English", "Broad gate": "true" });
    const directoryOf = (title: string): string => `agentory/threads/${String(Math.floor(NOW / 1000))}-${title.toLowerCase().replaceAll(" ", "-")}`;
    c.send(create(repo, 1, { title: "Chosen", route: { route: "inspection", destination: "pull-request" } }));
    const chosen = (await c.message("workItemCreated", (m) => m.requestId === 1)).workItem;
    const chosenAt = directoryOf("Chosen");
    expect(git(repo, "show", "--name-only", "--format=", chosen.branch ?? "").trim().split("\n")).toEqual([`${chosenAt}/${RECORD_FILE}`, `${chosenAt}/issue.md`, `${chosenAt}/routing.md`]);
    expect(git(repo, "show", `${chosen.branch ?? ""}:${chosenAt}/${RECORD_FILE}`)).toContain("\n```iadd\nbatch: none\ngrounds: The routing declares the work item's route, and the route runs no design stage.\n```\n");
    expect(chosen.noBatch).toBe("The routing declares the work item's route, and the route runs no design stage.");

    c.send(create(repo, 2, { title: "Left", route: { route: "left", destination: "pull-request" } }));
    const left = (await c.message("workItemCreated", (m) => m.requestId === 2)).workItem;
    const leftAt = directoryOf("Left");
    await c.message("inbox", (m) => m.workItems.some((item) => item.id === left.id && item.chain?.state === "parked"));
    const [judgment, creation] = git(repo, "log", "--format=%H", `main..${left.branch ?? ""}`).trim().split("\n");
    expect(git(repo, "show", "--name-only", "--format=", creation ?? "").trim().split("\n")).toEqual([`${leftAt}/issue.md`, `${leftAt}/routing.md`]);
    expect(git(repo, "show", "--name-only", "--format=%s", judgment ?? "").trim().split("\n").filter(Boolean)).toEqual(["chore: record the orchestrator's judgment of the work item's route", `${leftAt}/${RECORD_FILE}`, `${leftAt}/routing.md`]);
    const asked = git(repo, "show", `${judgment ?? ""}:${leftAt}/${RECORD_FILE}`);
    expect(asked).toContain(
      [
        "question: 1",
        "asks: Which route does this work item take?",
        "grounds: The issue names one heading's words.",
        "by: orchestrator",
        "asked: batch",
        "sets: route",
        "option: `Whole Owl Chain` Review rounds, the broad gate, and an inspection by an agent that built none of the work.",
        "option: `Inspection only` The broad gate and an inspection, with no review round.",
        "default: `Inspection only`",
        "state: open",
      ].join("\n"),
    );
    // Each creation from one issue hands its work item over in a request of its own.
    expect([typeof chosen.request, typeof left.request, chosen.request === left.request]).toEqual(["number", "number", false]);

    c.send({ type: "createWorkItem", requestId: 3, repo, title: "No issue", kind: "shell", cols: 80, rows: 24 });
    const plain = (await c.message("workItemCreated", (m) => m.requestId === 3)).workItem;
    expect([plain.request, plain.noBatch]).toEqual([undefined, undefined]);
  });

  it("stops the judgment run after a creation from an issue where the chain cannot start, with why on its line, and leaves the routing's block with no judgment", async () => {
    // The records place names no broad gate, so no chain starts on the branch (`daemon-chain-start.ts#ChainStartSubject.whyNoChain`).
    const { repo, c } = await picking();
    c.send(create(repo, 1, { title: "Not judged", route: { route: "left", destination: "pull-request" } }));
    const { workItem } = await c.message("workItemCreated", (m) => m.requestId === 1);
    const stopped = (await c.message("inbox", (m) => m.workItems.some((item) => item.id === workItem.id && item.chain?.state === "stopped"))).workItems.find((item) => item.id === workItem.id)?.chain;
    expect(stopped?.says).toContain('names no command under "Broad gate"');
    expect(stopped?.stages).toEqual([]);
    expect(git(repo, "rev-list", "--count", `main..${workItem.branch ?? ""}`).trim()).toBe("1");
  });

  it("judges the route alone after a creation from an issue on a picked branch that holds a build, and rests parked with the judgment's sentence, which says that the route is asked in the batch, and no stage after it (*Scope* item 6)", async () => {
    const orchestrator = (prompt: string): string => (prompt.startsWith("The judgment of the route") ? "```iadd\nroute: inspection\ngrounds: The issue names one heading's words.\n```\n" : judges(prompt));
    const { repo, c } = await picking(true, { roleAdapter: roles({ orchestrator }) }, { "Record language": "English", "Broad gate": "true" });
    git(repo, "switch", "--quiet", "-c", "built", "main");
    writeFileSync(join(repo, "feature.txt"), "A greeting\n");
    git(repo, "add", "feature.txt");
    git(repo, "commit", "--quiet", "-m", "feat: a greeting");
    git(repo, "switch", "--quiet", "main");
    c.send(create(repo, 1, { title: "Built", branch: "built", route: { route: "left", destination: "pull-request" } }));
    const { workItem } = await c.message("workItemCreated", (m) => m.requestId === 1);
    const ended = (await c.message("inbox", (m) => m.workItems.some((item) => item.id === workItem.id && item.chain !== null && item.chain !== undefined && item.chain.state !== "running"))).workItems.find((item) => item.id === workItem.id)?.chain;
    expect(ended?.stages.map(({ kind, round, state }) => [kind, round, state])).toEqual([["route", 0, "finished"]]);
    // The judgment's commit wrote the route question, so the chain parks on it though the branch holds a build.
    expect([ended?.state, ended?.says]).toEqual(["parked", "The orchestrator judged the route: the inspection alone. The route is asked in the work item's batch, on the question screen."]);
  });

  it("gives the judgment of the route, from a creation from an issue, the record of the models with what the repository's cleared work items took, read from the ledger and the record of the work items that cleared in the daemon's run folder (issue #420)", async () => {
    const prompts: string[] = [];
    const orchestrator = (prompt: string): string => {
      if (!prompt.startsWith("The judgment of the route")) return judges(prompt);
      prompts.push(prompt);
      return "```iadd\nroute: inspection\ngrounds: The issue names one heading's words.\n```\n";
    };
    const runDir = mkdtempSync(join(tmpdir(), "owlery-run-"));
    cleanups.push(() => rmSync(runDir, { recursive: true, force: true }));
    const { repo, c } = await picking(true, { runDir, roleAdapter: roles({ orchestrator }) }, { "Record language": "English", "Broad gate": "true" });
    // Work item 90 ran two rounds on Sonnet and cleared; the entries and the line name the repository as its main checkout's folder.
    const entry = (round: number) => ({ workItemId: 90, repo, branch: "owlery/earlier", stage: { role: "proofer", stage: "round" }, chain: { kind: "round", round }, startedAt: 1, endedAt: 2, state: "finished", stopped: null, usage: null, account: null, model: "sonnet", head: null, session: null, given: null });
    writeFileSync(join(runDir, "ledger.jsonl"), [entry(1), entry(2)].map((each) => `${JSON.stringify(each)}\n`).join(""));
    writeFileSync(join(runDir, "model-outcomes.jsonl"), `${JSON.stringify({ workItemId: 90, repo, branch: "owlery/earlier", commit: "c1", at: 3, rounds: 2, model: "sonnet" })}\n`);
    c.send(create(repo, 1, { title: "Judged at its creation", route: { route: "left", destination: "pull-request" } }));
    await c.message("workItemCreated", (m) => m.requestId === 1);
    await c.message("inbox", (m) => m.workItems.some((item) => item.chain?.state === "parked"));
    expect(prompts).toHaveLength(1);
    expect(prompts[0]).toContain("- `round` on `sonnet`: 2 runs, 0 failed or stopped, no cost reported; 1 work item ran every round on it, 2 rounds on average; 1 work item cleared with every round on it, 2 rounds on average, 0 of them above that mean\n");
  });

  it("runs no stage after a creation from an issue left to the orchestrator on a picked branch whose own routing holds no `route` block, and rests saying that no judgment is owed", async () => {
    const { repo, c } = await picking(true, { roleAdapter: roles({}) }, { "Record language": "English", "Broad gate": "true" });
    git(repo, "switch", "--quiet", "-c", "declared", "main");
    const directory = join(repo, "agentory", "threads", "1-declared");
    mkdirSync(directory, { recursive: true });
    writeFileSync(join(directory, "routing.md"), routingText("1-declared", "declared", "2026-11-29"));
    writeFileSync(join(repo, "feature.txt"), "A greeting\n");
    git(repo, "add", "agentory", "feature.txt");
    git(repo, "commit", "--quiet", "-m", "feat: declared, with a greeting");
    git(repo, "switch", "--quiet", "main");
    c.send(create(repo, 1, { title: "Declared", branch: "declared", route: { route: "left", destination: "pull-request" } }));
    const { workItem } = await c.message("workItemCreated", (m) => m.requestId === 1);
    const ended = (await c.message("inbox", (m) => m.workItems.some((item) => item.id === workItem.id && item.chain !== null && item.chain !== undefined && item.chain.state !== "running"))).workItems.find((item) => item.id === workItem.id)?.chain;
    expect(ended?.stages).toEqual([]);
    expect(ended?.says).toBe("The records owe no judgment of the route, so the chain ran no stage.");
  });

  it("commits, for a creation from an issue, the routing of the route the person chose in the form, with each route the form offers that keeps records, and refuses the direct route, which makes no records, before anything is made", async () => {
    const { repo, root, gh, c, url } = await picking();
    const day = dayOf(NOW);
    // A merge's destination is refused before the issue is read where the clone names no default branch, as this repository with no remote, so its rows are `chain-routing.test.ts`'s.
    const routes = [
      { route: "whole", destination: "pull-request" },
      { route: "left", destination: "stop" },
      { route: "inspection", destination: "pull-request" },
      { route: "review", destination: "stop" },
    ] as const;
    for (const [at, route] of routes.entries()) {
      const title = `From an issue ${String(at)}`;
      c.send(create(repo, 10 + at, { title, route }));
      const { workItem } = await c.message("workItemCreated", (m) => m.requestId === 10 + at);
      const branch = `owlery/from-an-issue-${String(at)}`;
      const name = `${String(Math.floor(NOW / 1000))}-from-an-issue-${String(at)}`;
      expect(workItem).toMatchObject({ branch, issue: { number: 7 } });
      expect(git(repo, "show", `${branch}:agentory/threads/${name}/routing.md`), `${route.route} ${route.destination}`).toBe(routingText(name, branch, day, null, { ...route, answered: day }, 7));
    }
    const views = gh.calls().filter((call) => call.startsWith("issue view")).length;
    c.send(create(repo, 20, { title: "Direct", route: { route: "direct", destination: null } }));
    expect((await c.message("error", (m) => m.requestId === 20)).message).toBe("the direct route makes no records, and a work item made from an issue keeps the issue's record in them, so no work item was created. Choose another route, or clear the issue.");
    expect(gh.calls().filter((call) => call.startsWith("issue view"))).toHaveLength(views);
    expect(existsSync(join(root, "project", "direct"))).toBe(false);
    expect((await (await client(url)).message("ready")).workItems.map((item) => item.title)).toEqual(routes.map((_, at) => `From an issue ${String(at)}`));
  });

  it("refuses an issue that is no whole number from 1, and a number gh answers with a pull request, before anything is made, and a read or a list that names no whole number or no whole folder", async () => {
    const { repo, root, gh, c } = await picking();
    for (const [requestId, issue] of [[1, 0], [2, 1.5], [3, "7"]] as const) {
      c.send(create(repo, requestId, { issues: [issue] }));
      expect((await c.message("error", (m) => m.requestId === requestId)).message).toBe(`a work item starts from an issue by its number, and ${JSON.stringify(issue)} is none`);
    }
    // The issues are a list, each named once.
    c.send(create(repo, 10, { issues: 7 }));
    expect((await c.message("error", (m) => m.requestId === 10)).message).toBe("a work item starts from issues named by their numbers, and 7 names none");
    c.send(create(repo, 11, { issues: [7, 8, 7] }));
    expect((await c.message("error", (m) => m.requestId === 11)).message).toBe("issue #7 is named twice, so no work item was created");
    c.send(create(repo, 12, { issues: [7, 8], route: { route: "direct", destination: null } }));
    expect((await c.message("error", (m) => m.requestId === 12)).message).toBe("the direct route makes no records, and a work item made from an issue keeps the issue's record in them, so no work item was created. Choose another route, or clear the issues.");
    // A hand-over hands over the issues it names, and says so with true alone (#55, Scope item 1).
    c.send(create(repo, 13, { issues: [], handOver: true }));
    expect((await c.message("error", (m) => m.requestId === 13)).message).toBe("a hand-over hands over the issues a creation names, and this one names none, so no work item was created");
    c.send(create(repo, 14, { handOver: "yes" }));
    expect((await c.message("error", (m) => m.requestId === 14)).message).toBe('a creation hands its issues over with true, and "yes" is not it, so no work item was created');
    c.send(create(repo, 15, { handOver: true, route: { route: "direct", destination: null } }));
    expect((await c.message("error", (m) => m.requestId === 15)).message).toBe("the direct route makes no records, and a work item made from an issue keeps the issue's record in them, so no work item was created. Choose another route, or clear the issue.");
    expect(gh.calls().filter((call) => call.startsWith("issue view"))).toEqual([]);
    gh.answer("view", { out: JSON.stringify({ ...VIEWED, number: 7, url: "https://github.com/owner/project/pull/7", state: "MERGED" }) });
    c.send(create(repo, 4));
    expect((await c.message("error", (m) => m.requestId === 4)).message).toBe("#7 is a pull request's number, and a work item starts from an issue");
    c.send({ type: "readIssue", requestId: 5, repo, number: 7 });
    expect((await c.message("error", (m) => m.requestId === 5)).message).toBe("#7 is a pull request's number, and a work item starts from an issue");
    // A read names a whole number from 1, and a list or a read names a whole folder's path.
    c.send({ type: "readIssue", requestId: 6, repo, number: 0 });
    expect((await c.message("error", (m) => m.requestId === 6)).message).toBe("an issue is read by its number, and 0 is none");
    c.send({ type: "listIssues", requestId: 7, repo: "project" });
    expect((await c.message("error", (m) => m.requestId === 7)).message).toBe('the repository folder has to be a whole path from /, and "project" is not');
    expect(gh.calls().filter((call) => call.startsWith("issue list"))).toEqual([]);
    expect(existsSync(root)).toBe(false);
    expect(git(repo, "branch", "--list", "owlery/*").trim()).toBe("");
  });

  it("says that no gh stands on the login shell's PATH, naming what Owlery cannot do and where GitHub's CLI is", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const empty = join(made.base, "no-gh");
    mkdirSync(empty);
    // The harness's `gh` answers no call, so the case asks for the `PATH`'s.
    const { url } = await daemon({ worktreesRoot: made.root, gh: undefined, gateEnv: { PATH: empty } });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "listIssues", requestId: 1, repo: made.repo });
    expect((await c.message("error", (m) => m.requestId === 1)).message).toBe("no gh stands on the PATH of the login shell, so Owlery cannot list the issues; GitHub's CLI is at https://cli.github.com");
  });

  it("refuses a creation from an issue where the base holds no records place, saying so, and leaves no worktree, no branch and no work item", async () => {
    const { repo, root, c, url } = await picking(false);
    c.send(create(repo, 1));
    expect((await c.message("error", (m) => m.requestId === 1)).message).toBe("the base main holds no records place, and a work item made from an issue keeps the issue's record there: the records place has to stand on main first");
    expect(existsSync(join(root, "project", "start-from-an-issue"))).toBe(false);
    expect(git(repo, "branch", "--list", "owlery/*").trim()).toBe("");
    expect(git(repo, "worktree", "list", "--porcelain").split("\n").filter((line) => line.startsWith("worktree "))).toHaveLength(1);
    expect((await (await client(url)).message("ready")).workItems).toEqual([]);
  });

  it("undoes a creation from an issue whose commit a hook refuses: it says the hook's words, and the worktree's folder, the branch and the work item are gone", async () => {
    const { repo, root, c, url } = await picking();
    standIn(join(repo, ".git", "hooks", "pre-commit"), 'echo "lint refused the commit" >&2\nexit 1');
    c.send(create(repo, 1));
    const refused = (await c.message("error", (m) => m.requestId === 1)).message;
    expect(refused).toMatch(/^the commit of the issue's record failed: /u);
    expect(refused).toContain("lint refused the commit");
    expect(existsSync(join(root, "project", "start-from-an-issue"))).toBe(false);
    expect(git(repo, "branch", "--list", "owlery/*").trim()).toBe("");
    expect((await (await client(url)).message("ready")).workItems).toEqual([]);
    // The block the undone creation chose is held by no work item, so the next creation takes it (S10).
    c.send({ type: "createWorkItem", requestId: 2, repo, title: "Made after", kind: "shell", cols: 80, rows: 24 });
    expect((await c.message("workItemCreated", (m) => m.requestId === 2)).workItem.ports).toEqual(FIRST_BLOCK);
  });

  it("undoes a creation from an issue whose branch's switch a post-checkout hook refuses after git made the branch: it says the hook's words, and the worktree's folder, the branch and the work item are gone", async () => {
    const { repo, root, c, url } = await picking();
    // The worktree's detached checkout hands the hook an old head of zeros and passes; the switch to the new branch hands it one commit twice and fails, after git wrote the branch.
    standIn(join(repo, ".git", "hooks", "post-checkout"), '[ "$1" = "$2" ] && { echo "post-checkout refused" >&2; exit 1; }\nexit 0');
    c.send(create(repo, 1));
    expect((await c.message("error", (m) => m.requestId === 1)).message).toContain("post-checkout refused");
    expect(existsSync(join(root, "project", "start-from-an-issue"))).toBe(false);
    expect(git(repo, "branch", "--list", "owlery/*").trim()).toBe("");
    expect((await (await client(url)).message("ready")).workItems).toEqual([]);
  });

  const SECOND = { ...VIEWED, number: 8, title: "Hand over a second issue", url: "https://github.com/owner/project/issues/8" };

  it("hands over two issues in one creation: two work items under one request, each named by its issue's title, on a branch of its own whose one commit holds its issue.md and a routing that names the framer and the crafter, and no batch, which its frame writes, with no pane, and answers done after the lists that hold them, reading neither the title, the name nor the branch it was sent (scenario 11; #55, Scope item 2)", async () => {
    const { repo, root, gh, c, url } = await picking();
    gh.answer("view-8", { out: JSON.stringify(SECOND) });
    c.send(create(repo, 1, { title: "Not read", name: "not-read", branch: "not/read", issues: [7, 8], route: { route: "whole", destination: "pull-request" } }));
    await c.message("done", (m) => m.requestId === 1);
    const lists = c.messages.findIndex((m) => m.type === "inbox" && m.workItems.length === 2);
    expect(lists).toBeGreaterThan(-1);
    expect(lists).toBeLessThan(c.messages.findIndex((m) => m.type === "done" && m.requestId === 1));
    expect(c.messages.some((m) => m.type === "workItemCreated")).toBe(false);
    const ready = await (await client(url)).message("ready");
    expect(ready.workItems.map(({ title, branch, ownsBranch, worktree, issue }) => ({ title, branch, ownsBranch, worktree, issue: issue?.number }))).toEqual([
      { title: "Start from an issue", branch: "owlery/start-from-an-issue", ownsBranch: true, worktree: join(root, "project", "start-from-an-issue"), issue: 7 },
      { title: "Hand over a second issue", branch: "owlery/hand-over-a-second-issue", ownsBranch: true, worktree: join(root, "project", "hand-over-a-second-issue"), issue: 8 },
    ]);
    // The request as the lists before `done` hold it: the chains the hand-over starts can stop before their batch since, which gives each a request of its own.
    const listed = c.messages[lists];
    const [first, second] = (listed?.type === "inbox" ? listed.workItems : []).map((item) => item.request);
    expect(first).toEqual(expect.any(Number));
    expect(second).toBe(first);
    // Each work item of the one request holds a block of its own (S2).
    expect(ready.workItems.map((item) => item.ports)).toEqual([FIRST_BLOCK, SECOND_BLOCK]);
    // No pane of the creation's kind started, and no setup ran.
    expect(ready.sessions).toEqual([]);
    for (const slug of ["start-from-an-issue", "hand-over-a-second-issue"]) {
      const branch = `owlery/${slug}`;
      const name = `${String(Math.floor(NOW / 1000))}-${slug}`;
      expect(git(repo, "rev-list", "--count", `main..${branch}`).trim()).toBe("1");
      expect(git(repo, "show", "--name-only", "--format=", `main..${branch}`).trim().split("\n")).toEqual([`agentory/threads/${name}/issue.md`, `agentory/threads/${name}/routing.md`]);
      const routing = git(repo, "show", `${branch}:agentory/threads/${name}/routing.md`);
      expect([routingAnswer(routing, "Planning"), routingAnswer(routing, "Implementation")], slug).toEqual(["framer", "crafter"]);
    }
    expect(git(repo, "branch", "--list", "not/read").trim()).toBe("");
  });

  it("hands over one issue where the creation says so: one work item in a request of its own, named by its issue's title, on a branch made from it, with no pane, whose one commit holds its issue.md and a routing that names the framer and the crafter and says the person handed it over, and no batch; it answers done after the lists that hold it, reads neither the title, the name nor the branch it was sent, and starts the work item's chain at its frame (#55, Scope items 1 to 3)", async () => {
    // The broad gate's command stands, so nothing refuses the chain's start.
    const { repo, root, c, url } = await picking(true, {}, { "Broad gate": "true" });
    c.send(create(repo, 1, { title: "Not read", name: "not-read", branch: "not/read", handOver: true, route: { route: "whole", destination: "pull-request" } }));
    await c.message("done", (m) => m.requestId === 1);
    const lists = c.messages.findIndex((m) => m.type === "inbox" && m.workItems.length === 1);
    expect(lists).toBeGreaterThan(-1);
    expect(lists).toBeLessThan(c.messages.findIndex((m) => m.type === "done" && m.requestId === 1));
    expect(c.messages.some((m) => m.type === "workItemCreated")).toBe(false);
    const listed = c.messages[lists];
    expect((listed?.type === "inbox" ? listed.workItems : []).map(({ title, branch, ownsBranch, worktree, issue, request }) => ({ title, branch, ownsBranch, worktree, issue: issue?.number, request }))).toEqual([{ title: "Start from an issue", branch: "owlery/start-from-an-issue", ownsBranch: true, worktree: join(root, "project", "start-from-an-issue"), issue: 7, request: expect.any(Number) }]);
    const ready = await (await client(url)).message("ready");
    expect(ready.sessions).toEqual([]);
    const branch = "owlery/start-from-an-issue";
    const name = `${String(Math.floor(NOW / 1000))}-start-from-an-issue`;
    expect(git(repo, "show", "--name-only", "--format=", `main..${branch}`).trim().split("\n")).toEqual([`agentory/threads/${name}/issue.md`, `agentory/threads/${name}/routing.md`]);
    const routing = git(repo, "show", `${branch}:agentory/threads/${name}/routing.md`);
    expect([routingAnswer(routing, "Planning"), routingAnswer(routing, "Implementation")]).toEqual(["framer", "crafter"]);
    expect(routing).toContain(`Handed over ${dayOf(NOW)} by the person, in the "New work item" form of Owlery's window.`);
    expect(git(repo, "branch", "--list", "not/read").trim()).toBe("");
    // The chain started with no person's word, and its first stage is the frame, which the fake adapter's framer leaves nothing of.
    const [id] = ready.workItems.map((item) => item.id);
    const started = await c.until(() => c.messages.flatMap((m) => (m.type === "inbox" ? m.workItems : [])).find((item) => item.id === id && (item.chain?.stages.length ?? 0) > 0)?.chain ?? undefined);
    expect(started.stages[0]?.kind).toBe("frame");
  });

  it("takes out, as a hand-over gives a work item's id, the pane records an earlier work item left under that id, where the run folder lost `repositories.json` and its ids began again (#61)", async () => {
    const runDir = mkdtempSync(join(tmpdir(), "owlery-run-"));
    cleanups.push(() => rmSync(runDir, { recursive: true, force: true }));
    // The record of a pane of work item 1, whose `repositories.json` is gone with every count it held.
    writeFileSync(join(runDir, PANES_FILE), `${JSON.stringify({ records: [{ id: 1, workItemId: 1, kind: "claude", conversation: "a99099b6-accd-47d0-853b-547820b31e6d", accountId: 0, name: null, colour: null, working: false, endedAt: 1 }], nextId: 2 })}\n`);
    const { repo, c } = await picking(true, { runDir }, { "Broad gate": "true" });
    c.send(create(repo, 1, { handOver: true, route: { route: "whole", destination: "pull-request" } }));
    await c.message("done", (m) => m.requestId === 1);
    expect(c.messages.flatMap((m) => (m.type === "inbox" ? m.workItems : [])).map((item) => item.id)).toContain(1);
    expect((JSON.parse(readFileSync(join(runDir, PANES_FILE), "utf8")) as { records: unknown[] }).records).toEqual([]);
  });

  it("undoes a hand-over of two issues whose second commit a hook refuses: it names the issue it failed at with the hook's words, and both worktrees, both branches and every work item are gone (scenario 11)", async () => {
    const { repo, root, gh, c, url } = await picking();
    gh.answer("view-8", { out: JSON.stringify(SECOND) });
    standIn(join(repo, ".git", "hooks", "pre-commit"), 'if git diff --cached --name-only | grep -q hand-over-a-second-issue; then echo "lint refused the second" >&2; exit 1; fi\nexit 0');
    c.send(create(repo, 1, { issues: [7, 8] }));
    const refused = (await c.message("error", (m) => m.requestId === 1)).message;
    expect(refused).toMatch(/^Issue #8 could not be handed over, so no work item was created: the commit of the issue's record failed: /u);
    expect(refused).toContain("lint refused the second");
    expect(existsSync(join(root, "project", "start-from-an-issue"))).toBe(false);
    expect(existsSync(join(root, "project", "hand-over-a-second-issue"))).toBe(false);
    expect(git(repo, "branch", "--list", "owlery/*").trim()).toBe("");
    expect(git(repo, "worktree", "list", "--porcelain").split("\n").filter((line) => line.startsWith("worktree "))).toHaveLength(1);
    expect((await (await client(url)).message("ready")).workItems).toEqual([]);
  });

  it("writes issue.md and the record of its batch, and no routing, into the directory that names a branch the person picked, and refuses one whose directory holds an issue.md already, leaving that branch as it was", async () => {
    const { repo, root, c } = await picking();
    const declare = (branch: string, issue: boolean): void => {
      git(repo, "switch", "--quiet", "-c", branch, "main");
      const directory = join(repo, "agentory", "threads", `1-${branch}`);
      mkdirSync(directory, { recursive: true });
      writeFileSync(join(directory, "routing.md"), routingText(`1-${branch}`, branch, "2026-11-29"));
      if (issue) writeFileSync(join(directory, "issue.md"), "# Issue #3: earlier\n");
      git(repo, "add", "agentory");
      git(repo, "commit", "--quiet", "-m", `chore: declare ${branch}`);
      git(repo, "switch", "--quiet", "main");
    };
    declare("picked", false);
    declare("carried", true);
    c.send(create(repo, 1, { branch: "picked" }));
    const created = await c.message("workItemCreated", (m) => m.requestId === 1);
    expect(created.workItem).toMatchObject({ branch: "picked", ownsBranch: false, issue: { number: 7 } });
    expect(git(repo, "show", "--name-only", "--format=", "picked").trim().split("\n")).toEqual([`agentory/threads/1-picked/${RECORD_FILE}`, "agentory/threads/1-picked/issue.md"]);
    expect(git(repo, "log", "-1", "--format=%B", "picked")).toContain("\n\nIADD-Routing: 1-picked\n");
    const tip = git(repo, "rev-parse", "carried").trim();
    c.send(create(repo, 2, { branch: "carried", title: "Carried" }));
    expect((await c.message("error", (m) => m.requestId === 2)).message).toBe("agentory/threads/1-carried/issue.md stands already, so the work item carries an issue, and it takes no second one");
    expect(existsSync(join(root, "project", "carried"))).toBe(false);
    expect(git(repo, "rev-parse", "carried").trim()).toBe(tip);
  });

  it("writes no batch at the creation on a picked branch whose routing names a framer, whose frame writes it, nor on one whose record holds its batch already, and commits issue.md alone there (scenario 3)", async () => {
    const { repo, c } = await picking();
    const declare = (branch: string, routing: string, record: string | null): void => {
      git(repo, "switch", "--quiet", "-c", branch, "main");
      const directory = join(repo, "agentory", "threads", `1-${branch}`);
      mkdirSync(directory, { recursive: true });
      writeFileSync(join(directory, "routing.md"), routing);
      if (record !== null) writeFileSync(join(directory, RECORD_FILE), record);
      git(repo, "add", "agentory");
      git(repo, "commit", "--quiet", "-m", `chore: declare ${branch}`);
      git(repo, "switch", "--quiet", "main");
    };
    const BATCHED = "```iadd\nbatch: none\ngrounds: Written before.\n```\n";
    declare("framed", routingText("1-framed", "framed", "2026-11-29").replace("| Planning | the session |", "| Planning | framer |"), null);
    declare("batched", routingText("1-batched", "batched", "2026-11-29"), BATCHED);
    for (const [requestId, branch] of [[1, "framed"], [2, "batched"]] as const) {
      c.send(create(repo, requestId, { branch, title: branch }));
      await c.message("workItemCreated", (m) => m.requestId === requestId);
      expect(git(repo, "show", "--name-only", "--format=", branch).trim(), branch).toBe(`agentory/threads/1-${branch}/issue.md`);
    }
    expect(git(repo, "show", `batched:agentory/threads/1-batched/${RECORD_FILE}`)).toBe(BATCHED);
  });
});
