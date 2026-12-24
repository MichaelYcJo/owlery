// layer: process
// The chain command, which a pane's session runs the owl chain through
// (`src/daemon/chain-command.ts`): what it reads of where it runs
// (`src/daemon/chain-command-here.ts`), the base the branch is read against,
// the records of the earlier form, which each subcommand that reads `here`
// refuses and `migrate` moves, and the refusal of a run whose subcommand or
// option does not parse.
// Each case calls its subcommands in a temporary repository, in the case's
// own process, and reads the commits they made. No case starts an agent or
// reaches a remote. The cases of the subcommands stand in
// `chain-command-setup.test.ts`, `chain-command-stages.test.ts` and
// `chain-command-own-ends.test.ts`.
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { basename, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { BASE_RECORDED, takenWorkSays } from "../src/daemon/chain/standing";
import { BASE_OPTION, USAGE } from "../src/daemon/chain-command-here";
import { clean, closesBlock, commitFix, givenFix, givenRound, proofs } from "./chain-roles";
import { commitAll, head, write } from "./chain-work-item";
import { BRANCH, type Owed, commandOn, commandWorld } from "./chain-command-run";
import { DIRECTORY, cleanups, closesFixed, findingTo, finds, read } from "./chain-command-cases";
import { world } from "./worlds";
import { git, traced } from "./repositories";

/** The repository on `BRANCH` every case starts from, built once, whose broad gate is `true`. A case that names a gate of its own builds its repository. */
const greetWork = world(() => commandWorld());
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

describe("the chain command", () => {
  it("refuses to start on a branch that left its base, naming the commit or the base and how another is named, and writes nothing: a branch reset onto a line that does not hold the commit it was read against, and a base that shares no commit with the branch", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    // The commit the branch was cut at, on a line of its own, and another line from `main` that does not hold it, which the branch is reset onto.
    git(on.repo, "checkout", "--quiet", "-b", "release", on.main);
    write(on.repo, "release.txt", "Release\n");
    const cut = commitAll(on.repo, "feat: release");
    git(on.repo, "checkout", "--quiet", "-b", "aside", on.main);
    write(on.repo, "aside.txt", "Aside\n");
    const aside = commitAll(on.repo, "feat: aside");
    git(on.repo, "checkout", "--quiet", BRANCH);
    git(on.repo, "reset", "--quiet", "--hard", aside);
    const left = await on.run(["start"], { OWLERY_BASE: cut });
    expect(left).toEqual({ code: 1, out: "", err: `The branch no longer holds ${cut.slice(0, 7)}, the commit its chain reads it against, so a round has no base to read the branch against. ${BASE_OPTION}\n` });
    // A branch with a history of its own.
    git(on.repo, "checkout", "--quiet", "--orphan", "elsewhere");
    commitAll(on.repo, "feat: elsewhere");
    git(on.repo, "checkout", "--quiet", BRANCH);
    expect(await on.run(["start", "--base", "elsewhere"])).toEqual({ code: 1, out: "", err: `The branch and its base elsewhere share no commit, so a round has no base to read the branch against. ${BASE_OPTION}\n` });
    expect(await on.run(["start", "--base", "nowhere"])).toEqual({ code: 1, out: "", err: `The repository holds no branch and no commit named nowhere, so a round has no base to read the branch against. ${BASE_OPTION}\n` });
    expect((await on.run(["start"], { OWLERY_BASE: undefined })).err).toBe("Nothing names the base the branch is read against: the pane's environment holds no OWLERY_BASE. Name it with `--base <branch or commit>`.\n");
    expect(existsSync(join(on.repo, "agentory/threads"))).toBe(false);
    expect(head(on.repo)).toBe(aside);
    // The base named anew starts the chain.
    expect(await on.said(["start", "--base", "main"])).toMatchObject({ declared: true });
  });

  it("refuses `owed` on a branch that merged another work item's branch the base does not hold, with the sentence that names the merge, the commit it took and its work item, and commits nothing (scenario 6 of #457)", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    await on.said(["start"]);
    // A commit of the work item's own, with its own trailer, which names no other work item.
    write(on.repo, "own.txt", "Own\n");
    git(on.repo, "add", "own.txt");
    git(on.repo, "commit", "--quiet", "-m", "feat: own", "-m", `IADD-Routing: ${basename(DIRECTORY)}`);
    // Another work item's branch from `main`, whose commit carries its routing trailer.
    git(on.repo, "checkout", "--quiet", "-b", "other", on.main);
    write(on.repo, "other.txt", "Other\n");
    git(on.repo, "add", "other.txt");
    // Committed a minute after the work item's own commit, so that commit is the oldest the reading lists, as it is where a branch is merged after it was made.
    execFileSync("git", ["commit", "--quiet", "-m", "feat: other", "-m", "IADD-Routing: 1795388800-other"], { cwd: on.repo, env: { ...process.env, GIT_COMMITTER_DATE: new Date(Date.now() + 60_000).toISOString() } });
    const taken = head(on.repo);
    git(on.repo, "checkout", "--quiet", BRANCH);
    git(on.repo, "merge", "--quiet", "--no-ff", "-m", "merge other", "other");
    const merge = head(on.repo);
    expect(await on.run(["owed"])).toEqual({ code: 1, out: "", err: `${takenWorkSays({ at: merge, commit: taken, workItem: "1795388800-other" })}\n` });
    expect(head(on.repo)).toBe(merge);
  });

  it("refuses a branch that left the commit round 1's record names as its base, with the record's sentence, and commits nothing", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    git(on.repo, "checkout", "--quiet", "-b", "release", on.main);
    write(on.repo, "release.txt", "Release\n");
    const cut = commitAll(on.repo, "feat: release");
    git(on.repo, "checkout", "--quiet", BRANCH);
    git(on.repo, "rebase", "--quiet", "release");
    const env = { OWLERY_BASE: cut };
    await on.said(["start"], env);
    const first = await on.said(["owed"], env);
    expect(first.target).toBe(`${head(on.repo)} against ${cut}`);
    await on.said(["round", on.answer("round-1.md", clean(givenRound(read(first.prompt))))], env);
    // The branch, its records with it, moved onto a line that does not hold the recorded commit.
    git(on.repo, "checkout", "--quiet", "-b", "aside", on.main);
    write(on.repo, "aside.txt", "Aside\n");
    commitAll(on.repo, "feat: aside");
    git(on.repo, "checkout", "--quiet", BRANCH);
    git(on.repo, "rebase", "--quiet", "--onto", "aside", cut, BRANCH);
    const moved = head(on.repo);
    expect(await on.run(["owed"], env)).toEqual({ code: 1, out: "", err: `The branch no longer holds ${cut.slice(0, 7)}, the commit its chain reads it against, so a round has no base to read the branch against. ${BASE_RECORDED}\n` });
    expect(head(on.repo)).toBe(moved);
  });

  it("reads the branch and the head with the commands of before where the one read of where the worktree stands fails, as on a branch with no commit: `owed` and `start` stop at git's own words for the head, and `migrate` finds nothing to move", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    git(on.repo, "checkout", "--quiet", "--orphan", "owlery/unborn");
    const stopped = { code: 1, out: "", err: "The chain stopped: fatal: Needed a single revision.\n" };
    expect(await on.run(["owed"])).toEqual(stopped);
    expect(await on.run(["start"])).toEqual(stopped);
    expect(await on.run(["migrate"])).toEqual({ code: 1, out: "", err: "No work record of the worktree stands in the earlier form, so `migrate` has nothing to move.\n" });
    expect(existsSync(join(on.repo, "agentory/threads"))).toBe(false);
  });

  it("follows the base round 1's record names, whatever the pane's environment names afterwards: the verifying round and the inspection are read against it, and the inspection's target names it", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    git(on.repo, "branch", "release/x", on.main);
    await on.said(["start", "--base", "release/x"]);
    const first = await on.said(["owed", "--base", "release/x"]);
    expect(first.target).toBe(`${head(on.repo)} against release/x`);
    await on.said(["round", on.answer("round-1.md", proofs(givenRound(read(first.prompt)))), "--base", "release/x"]);
    // From here nothing names `release/x` but the record: the environment names `main`, which is removed.
    git(on.repo, "branch", "--quiet", "-D", "main");
    const pass = await on.said(["owed"]);
    const fix = commitFix(on.repo);
    await on.said(["fix-pass", on.answer("fix-pass-1.md", givenFix(read(pass.prompt)).open.map((finding) => closesBlock(finding, `fixed ${fix}`)).join("\n")), "--by", "the session"]);
    const second = await on.said(["owed"]);
    expect(second).toMatchObject({ step: "round", round: 2 });
    await on.said(["round", on.answer("round-2.md", proofs(givenRound(read(second.prompt))))]);
    await on.said(["gate"]);
    const inspection = await on.said<Owed>(["owed"]);
    expect(inspection.target).toBe(`${inspection.commit ?? ""} against release/x@${git(on.repo, "rev-parse", "release/x").trim()}`);
    expect(read(inspection.prompt)).toMatch(/\nThe branch changed these paths since it left its base:\n(?:- `[^`\n]+`\n)*- `feature\.txt`\n/u);
  });

  it("goes on where the base branch round 1's record names gained a commit the branch does not hold, reading the branch from the commit the two last shared", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    git(on.repo, "branch", "release/x", on.main);
    await on.said(["start", "--base", "release/x"]);
    const first = await on.said(["owed", "--base", "release/x"]);
    await on.said(["round", on.answer("round-1.md", clean(givenRound(read(first.prompt)))), "--base", "release/x"]);
    // Another pull request merges into the base branch after round 1, and this branch does not take it.
    git(on.repo, "checkout", "--quiet", "release/x");
    write(on.repo, "other.txt", "Another work item\n");
    commitAll(on.repo, "feat: another work item");
    git(on.repo, "checkout", "--quiet", BRANCH);
    expect(await on.said(["owed"])).toEqual({ step: "gate", round: 1, head: head(on.repo), check: "broad gate" });
    await on.said(["gate"]);
    const inspection = await on.said<Owed>(["owed"]);
    expect(inspection.target).toBe(`${inspection.commit ?? ""} against release/x@${git(on.repo, "rev-parse", "release/x").trim()}`);
    expect(read(inspection.prompt)).not.toContain("other.txt");
  });

  it("asks git each question about the base once for a command, where `--base` and round 1's record both name it, and reads where the worktree stands with no `symbolic-ref`", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    await findingTo(on, 1);
    await on.said(["fix-pass", closesFixed(on, 1), "--by", "the session"]);
    const second = await on.said(["owed"]);
    expect(second).toMatchObject({ step: "round", round: 2 });
    const at = head(on.repo);
    const answer = on.answer("round-2.md", finds(givenRound(read(second.prompt))));
    const started = await traced(async () => {
      expect(await on.said(["round", answer, "--base", "main"])).toMatchObject({ recorded: "round", round: 2 });
    });
    const asked = (...args: string[]): number => started.filter((each) => each.join(" ") === args.join(" ")).length;
    expect([asked("rev-parse", "--verify", "--quiet", "main^{commit}"), asked("for-each-ref", "--format=%(refname) %(symref)", "refs/heads/main", "refs/remotes/main"), asked("merge-base", "main", at)]).toEqual([1, 1, 1]);
    expect(started.filter((args) => args[0] === "symbolic-ref")).toEqual([]);
  });

  it("refuses every subcommand of the chain in a worktree whose own records stand under the earlier root beside AICD's, naming `migrate`, which moves them in one commit that `owed` then reads, and refuses a second `migrate` with nothing to move", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    const earlier = "seal/threads/1795388700-greet";
    write(on.repo, `${earlier}/routing.md`, ["# Routing: 1795388700-greet", "", "| Axis | Answer |", "|---|---|", "| Review | through the review chain |", "| Destination | open the pull request |", "| Implementation | the session |", `| Branch | ${BRANCH} |`, ""].join("\n"));
    commitAll(on.repo, "chore: declare the routing under the earlier root");
    const before = head(on.repo);
    const says = `This work item's records stand in ${earlier}/, in the form the AgenticSeal plugin wrote, and the branch's records root is agentory/. The chain command's \`migrate\` moves them to AICD's forms in one commit on this branch; run it in the worktree, and commit nothing else with it. An inspection cleared before the move lapses at the move's commit, since the move changes paths outside each work item's closing records, and a work item inspected on the move's commit is cleared.\n`;
    const answer = on.answer("answer.md", "# An answer\n");
    for (const args of [["owed"], ["start"], ["round", answer], ["fix-pass", answer, "--by", "the session"], ["gate"], ["inspect", answer, "--inspected-by", "x", "--model", "y"], ["body"]]) expect(await on.run(args), args[0]).toEqual({ code: 1, out: "", err: says });
    expect(head(on.repo)).toBe(before);
    const moved = await on.said<{ migrated: string; moved: number; removed: string[]; written: string[]; commit: string }>(["migrate"]);
    expect(moved).toEqual({ migrated: "seal", moved: 1, removed: [], written: [".github/workflows/owlery-inspection.yml"], commit: head(on.repo) });
    expect(git(on.repo, "log", "-1", "--format=%s").trim()).toBe("chore: move the work records and the pull request check to AICD's forms");
    expect(git(on.repo, "show", "--name-status", "--no-renames", "--format=", "HEAD").trim().split("\n").sort()).toEqual(["A\t.github/workflows/owlery-inspection.yml", `A\t${DIRECTORY}/routing.md`, `D\t${earlier}/routing.md`].sort());
    expect(await on.said(["owed"])).toMatchObject({ step: "round", round: 1 });
    expect(await on.run(["migrate"])).toEqual({ code: 1, out: "", err: "No work record of the worktree stands in the earlier form, so `migrate` has nothing to move.\n" });
    expect(await on.run(["migrate", "--all", "yes"])).toEqual({ code: 1, out: "", err: `The subcommand takes no option --all.\n${USAGE}` });
  });

  it("refuses every subcommand of the chain in a worktree whose records root is in the earlier form alone, naming `migrate`, which moves the root to agentory/ in AICD's forms", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    git(on.repo, "rm", "--quiet", "-r", "agentory");
    write(on.repo, "seal/README.md", "# What AgenticSeal maintains in seal/\n");
    write(on.repo, "seal/config.json", `${JSON.stringify({ "Record language": "English", "Broad gate": "true" }, null, 2)}\n`);
    commitAll(on.repo, "chore: the plugin's root");
    expect(await on.run(["owed"])).toEqual({ code: 1, out: "", err: "The worktree's work records stand in seal/, in the form the AgenticSeal plugin wrote, which Owlery reads no record of. The chain command's `migrate` moves them to AICD's forms in one commit on this branch; run it in the worktree, and commit nothing else with it. An inspection cleared before the move lapses at the move's commit, since the move changes paths outside each work item's closing records, and a work item inspected on the move's commit is cleared.\n" });
    expect(await on.said(["migrate"])).toMatchObject({ migrated: "seal", moved: 2, written: [".github/workflows/owlery-inspection.yml"] });
    expect(read(join(on.repo, "agentory/README.md")).split("\n")[0]).toBe("# What AICD keeps in agentory/");
    expect(existsSync(join(on.repo, "seal"))).toBe(false);
    expect(await on.said(["owed"])).toEqual({ step: "start" });
  });

  it("finds the root of a worktree whose `README.md` opens with the AICD line, as for the IADD line, and refuses one whose first line is neither (S3 and S6 of #1448)", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    write(on.repo, "agentory/README.md", "# What AICD keeps in agentory/\n\nThe records.\n");
    commitAll(on.repo, "chore: the root under the AICD line");
    expect(await on.said(["owed"])).toEqual({ step: "start" });
    expect(await on.said(["start"])).toMatchObject({ declared: true });
    write(on.repo, "agentory/README.md", "# What AICD keeps in agentory\n\nThe records.\n");
    commitAll(on.repo, "chore: a first line that is neither");
    const refused = await on.run(["owed"]);
    expect(refused.code).toBe(1);
    expect(refused.err).toContain("place for work records");
  });

  it("refuses a run with no subcommand, an unknown one, an option the subcommand does not take and a person's word that names no round, each with the usage, which names the word on `owed` and `fix-pass`", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    expect(await on.run([])).toEqual({ code: 1, out: "", err: `The chain command takes a subcommand.\n${USAGE}` });
    expect(await on.run(["press"])).toEqual({ code: 1, out: "", err: `The chain command has no subcommand press.\n${USAGE}` });
    expect(await on.run(["gate", "--force", "yes"])).toEqual({ code: 1, out: "", err: `The subcommand takes no option --force.\n${USAGE}` });
    const noRound = { code: 1, out: "", err: `\`--persons-word\` takes the number of the round whose stop the person passed, in digits.\n${USAGE}` };
    for (const word of ["soon", "0", "2nd", ""]) {
      expect(await on.run(["owed", "--persons-word", word]), word).toEqual(noRound);
      expect(await on.run(["fix-pass", on.answer("fix-pass.md", "I fixed none.\n"), "--by", "the session", "--persons-word", word]), word).toEqual(noRound);
    }
    expect(await on.run(["round", "answer.md", "--persons-word", "2"])).toEqual({ code: 1, out: "", err: `The subcommand takes no option --persons-word.\n${USAGE}` });
    expect(USAGE).toContain("\n  owed [--base <base>] [--persons-word <round>]  ");
    expect(USAGE).toContain("\n  fix-pass <answer-file> --by <session> [--persons-word <round>]  ");
  });
});
