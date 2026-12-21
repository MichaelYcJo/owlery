// layer: logic
// The decisions of a release's settle judgment that read no git, no `gh` and
// no store (`src/daemon/release-settle-judgment.ts`, #1633's `frame/design.md`
// *Scope* item 2, H2, H3, H5, A1, A2, A6 to A9 and A16): whether a read of the
// close reads the settle, whether a settler's session is owed, its prompt,
// the paths its commit takes and its subject, the memos it left unread, the
// body of a settle a settler wrote into, and the sentences of a judgment that
// works, of one that stopped and of one that did not finish. Its
// reads of git stand in `release-settle-judgment-git.test.ts`.
import { describe, expect, it } from "vitest";
import { type MemoReading, readClosingMemo } from "../src/daemon/closing-memo";
import type { CloseWorkItem } from "../src/daemon/release-close";
import { ACCOUNT_CUT_SAYS, type JudgmentTip, NO_ACCOUNT_SAYS, type ReleaseDirectory, judgedBody, judgmentOwed, judgmentPaths, judgmentPrompt, judgmentRead, judgmentSays, judgmentSubject, memosLeftUnread } from "../src/daemon/release-settle-judgment";

const F = "```";
const TIP = "0123456789abcdef0123456789abcdef01234567";
const T = "agentory/threads";

/** A memo's reading of those lines, after its title. */
const memo = (...lines: string[]): MemoReading => readClosingMemo(["# Closing memo: x", "", ...lines, ""].join("\n"));
const OPEN = memo("## Not verified", "", `${F}aicd`, "unverified: 1", "item: The run on GitHub's runner.", "answerer: the orchestrator", "state: open", F);
const CLOSED = memo(`${F}aicd`, "unverified: 1", "item: The screenshot run.", "answerer: the orchestrator", "state: closed", "closure: seen at 0123abc", F);
const NONE = memo(`${F}aicd`, "unverified: none", "grounds: Every run was taken.", F);
const OLD = memo("## Not verified", "", "| Item | Who must answer |", "|---|---|", "| The run | the orchestrator |");
const NO_BLOCK = memo("## Not verified", "", "nothing");
const UNREAD = memo(`${F}aicd`, "unverified: 1", "item: The run.", "answerer: the orchestrator", "state: done", F);

/** One of the release's directories, by its id. */
const dir = (id: string, design: boolean, reading: MemoReading | null, unread: string | null = null): ReleaseDirectory => ({ directory: `${T}/${id}`, design, memo: reading, unread });

/** What the version files owe at a tip where the records root names none (#1698's `frame/design.md` S5). */
const NO_FILE = { is: "none" } as const;

/** A work item of the release whose pull request reads as given, archived where said. */
const item = (state: "open" | "merged" | null, archived = false): CloseWorkItem => ({ issue: 7, branch: "feat/x", archived, pullRequest: state === null ? null : { number: 11, state } });

describe("whether a read of the close reads the settle, counting a memo the settler rewrites", () => {
  it("reads it where the close waits for a directory, and also where a directory's memo reads `old form` or `no block` though the close waits for none (A1, row 12)", () => {
    const merged = [item("merged"), item(null, true)];
    expect(judgmentRead({ version: NO_FILE, workItems: merged, unsettled: [{ directory: `${T}/1-x`, why: null }], directories: [] })).toBe(true);
    expect(judgmentRead({ version: NO_FILE, workItems: merged, unsettled: [], directories: [dir("1-x", false, OLD)] })).toBe(true);
    expect(judgmentRead({ version: NO_FILE, workItems: merged, unsettled: [], directories: [dir("1-x", false, NONE), dir("2-x", false, NO_BLOCK)] })).toBe(true);
  });

  it("reads it where the version files owe a move or refuse at the tip though no directory asks for it (#1698's `frame/design.md` H4)", () => {
    const moves = [{ path: "VERSION", version: "0.14.1-next", mode: "100644", text: "0.15.0\n" }];
    for (const version of [{ is: "moves", moves } as const, { is: "refused", says: "the key does not read" } as const]) expect(judgmentRead({ version, workItems: [item("merged")], unsettled: [], directories: [dir("1-x", true, NONE)] }), version.is).toBe(true);
  });

  it("does not read it for an open row, a memo that does not read, a design or no memo alone, nor while the release's work has not merged (A2)", () => {
    for (const reading of [OPEN, UNREAD, CLOSED, NONE, null]) expect(judgmentRead({ version: NO_FILE, workItems: [item("merged")], unsettled: [], directories: [dir("1-x", true, reading)] }), reading?.is ?? "no memo").toBe(false);
    expect(judgmentRead({ version: NO_FILE, workItems: [item("merged"), item("open")], unsettled: [], directories: [dir("1-x", false, OLD)] })).toBe(false);
    expect(judgmentRead({ version: NO_FILE, workItems: [item("merged", true)], unsettled: [], directories: [dir("1-x", false, OLD)] })).toBe(false);
  });
});

describe("whether the settle owes a settler's session", () => {
  it("owes one for a design under a policy root that stands, and for a memo kept for an open row, the old form, no block or a part it cannot read (A1)", () => {
    expect(judgmentOwed({ policyRoot: "docs", directories: [dir("1-x", true, NONE)] })).toBe(true);
    for (const reading of [OPEN, OLD, NO_BLOCK, UNREAD]) expect(judgmentOwed({ policyRoot: null, directories: [dir("1-x", false, NONE), dir("2-x", false, reading)] }), reading.is).toBe(true);
  });

  it("owes none where no directory holds a design or a memo that keeps it, and none for a design where no policy root stands (A2, A16)", () => {
    expect(judgmentOwed({ policyRoot: "docs", directories: [dir("1-x", false, NONE), dir("2-x", false, CLOSED), dir("3-x", false, null, `${T}/3-x/decisions.md is a link`)] })).toBe(false);
    expect(judgmentOwed({ policyRoot: null, directories: [dir("1-x", true, NONE)] })).toBe(false);
    expect(judgmentOwed({ policyRoot: "docs", directories: [] })).toBe(false);
  });
});

describe("the prompt of the settler's session", () => {
  const tip = (policyRoot: string | null): JudgmentTip => ({
    commit: TIP,
    policyRoot,
    directories: [dir("2-b", true, OPEN), dir("1-a", false, CLOSED), dir("3-c", true, OLD), dir("4-d", false, NO_BLOCK), dir("5-e", false, UNREAD), dir("6-f", false, NONE), dir("7-g", false, null), dir("8-h", false, null, `${T}/8-h/gaps.md is a link, and the settle reads a closing memo only where one stands`)],
  });

  it("names the release, the worktree, the tip, the policy root, each directory in the order given with its design and how its memo reads, and the paths the commit takes (H2)", () => {
    expect(judgmentPrompt({ version: "0.15.0", branch: "release/next", worktree: "/run/settle/w", tip: tip("docs") })).toBe(
      [
        "Settle release 0.15.0 of the repository, by the order of work of your definition: a judgment made for the repository, which belongs to no work item. Your worktree's top is `/run/settle/w`, and every path below is from that top.",
        "",
        "- The release: 0.15.0, whose branch is `release/next`.",
        `- The tip of that branch, which your worktree holds: \`${TIP}\`.`,
        "- The policy root: `docs`.",
        "",
        "The release's directories at the tip, oldest first, in the order their work merged:",
        "",
        "- `agentory/threads/2-b`: it holds a `frame/design.md`, and its `gaps.md` reads `rows`:",
        "  - row 1 of gaps.md is open at line 5; item: The run on GitHub's runner.; answerer: the orchestrator",
        "- `agentory/threads/1-a`: it holds no `frame/design.md`, and its `gaps.md` reads `rows`, and each of its rows is closed",
        "- `agentory/threads/3-c`: it holds a `frame/design.md`, and its `gaps.md` reads `old form`:",
        "  - gaps.md is in the closing memo's form before this one, whose table's head `| Item | Who must answer |` stands at line 5: each row is rewritten as an `aicd` block of the closing memo's form",
        "- `agentory/threads/4-d`: it holds no `frame/design.md`, and its `gaps.md` reads `no block`:",
        "  - gaps.md holds no row block and no `unverified: none` block of the closing memo's form",
        "- `agentory/threads/5-e`: it holds no `frame/design.md`, and its `gaps.md` reads `unread`:",
        "  - gaps.md cannot be read at line 7: `state: done` does not read whole as `state: <value>`: a row's state is `open` or `closed`",
        "- `agentory/threads/6-f`: it holds no `frame/design.md`, and its `gaps.md` reads `none`",
        "- `agentory/threads/7-g`: it holds no `frame/design.md`, and it holds no `gaps.md`",
        "- `agentory/threads/8-h`: it holds no `frame/design.md`, and Owlery's reader reads no `gaps.md` of it:",
        "  - Owlery's reader cannot read part of it: agentory/threads/8-h/gaps.md is a link, and the settle reads a closing memo only where one stands",
        "",
        "Owlery's commit takes, of what you change, only the paths under the policy root `docs/` and the file `gaps.md` at the top of each directory above. It leaves every other path out and names it in the pull request.",
        "",
      ].join("\n"),
    );
  });

  it("names no design and says to write no rule change where no policy root stands, and the commit then takes the memos alone (A16)", () => {
    const shown = judgmentPrompt({ version: "0.15.0", branch: "release/next", worktree: "/run/settle/w", tip: tip(null) });
    expect(shown).not.toContain("design.md");
    expect(shown).toContain(
      "- The policy root: none. The tip holds no directory at the path the records root's `config.json` names under `Policy root`, or at `docs` where it names none, so write no rule change.\n\nThe release's directories at the tip, oldest first, in the order their work merged:\n\n- `agentory/threads/2-b`: its `gaps.md` reads `rows`:\n",
    );
    expect(shown).toContain("\n- `agentory/threads/7-g`: it holds no `gaps.md`\n");
    expect(shown.endsWith("Owlery's commit takes, of what you change, only the file `gaps.md` at the top of each directory above. It leaves every other path out and names it in the pull request.\n")).toBe(true);
  });
});

describe("the paths the judgment's commit takes", () => {
  const directories = [dir("1-a", true, OLD), dir("2-b", false, OPEN)];

  it("takes each path under the policy root and the `gaps.md` at the top of the release's directories, and leaves every other path, in text order once (H3, A9)", () => {
    const changed = [`${T}/2-b/gaps.md`, "docs/architecture.md", "apps/desktop/test/x.test.ts", `${T}/1-a/gaps.md`, `${T}/1-a/trail/gaps.md`, `${T}/9-z/gaps.md`, "docsx/a.md", "docs", `${T}/1-a/frame/design.md`, "docs/architecture.md", "docs/forms/a.ko.md"];
    expect(judgmentPaths({ changed, policyRoot: "docs", directories })).toEqual({
      takes: [`${T}/1-a/gaps.md`, `${T}/2-b/gaps.md`, "docs/architecture.md", "docs/forms/a.ko.md"],
      leaves: [`${T}/1-a/frame/design.md`, `${T}/1-a/trail/gaps.md`, `${T}/9-z/gaps.md`, "apps/desktop/test/x.test.ts", "docs", "docsx/a.md"],
    });
  });

  it("takes the memos alone where no policy root stands (A16)", () => {
    expect(judgmentPaths({ changed: ["docs/a.md", `${T}/2-b/gaps.md`], policyRoot: null, directories })).toEqual({ takes: [`${T}/2-b/gaps.md`], leaves: ["docs/a.md"] });
  });
});

describe("the memos the session left unread", () => {
  it("names each memo it was to rewrite that reads neither `rows` nor `none` at the judgment's commit, or is gone there, and no other (A6)", () => {
    const atTip = [dir("1-a", false, OLD), dir("2-b", false, NO_BLOCK), dir("3-c", false, OLD), dir("4-d", false, NO_BLOCK), dir("5-e", false, OLD), dir("6-f", false, UNREAD), dir("7-g", false, OPEN)];
    const atCommit = [dir("1-a", false, OPEN), dir("2-b", false, NONE), dir("3-c", false, OLD), dir("4-d", false, UNREAD), dir("6-f", false, UNREAD), dir("7-g", false, NO_BLOCK)];
    expect(memosLeftUnread(atTip, atCommit)).toEqual([`${T}/3-c/gaps.md`, `${T}/4-d/gaps.md`, `${T}/5-e/gaps.md`]);
    expect(memosLeftUnread(atTip.slice(0, 2), atCommit)).toEqual([]);
  });

  it("says that a settler's session works on the release at the tip, and names the judgment's commit's subject (Scope item 5, H3)", () => {
    expect(judgmentSays.working("0.15.0", TIP)).toBe("A settler's session writes the rule changes and decides the open rows of release 0.15.0 at the tip 0123456, and Owlery opens the settle's pull request once it ends.");
    expect(judgmentSubject("0.15.0")).toBe("docs: settle the rule changes and the open rows of release 0.15.0");
  });

  it("says which memos stopped the settle for the tip, each as a code span", () => {
    expect(judgmentSays.unread([`${T}/3-c/gaps.md`, `${T}/4-d/gaps.md`], TIP)).toBe(
      "The settler's session left `agentory/threads/3-c/gaps.md` and `agentory/threads/4-d/gaps.md` in no form Owlery's reader of a closing memo reads as rows or as `none`, so Owlery pushed nothing and the settle stopped for the tip 0123456.",
    );
  });

  it("says that the judgment of the tip did not finish, what lets it judge again, and the words of what ended it, with one full stop (A7, A8)", () => {
    const says = "The settle's judgment of release 0.15.0 at the tip 0123456 did not finish, so Owlery pushed nothing, and judges again once the branch moves, Owlery restarts, or the setting is turned off and on: the session reached its time limit and was stopped.";
    for (const words of ["the session reached its time limit and was stopped", "the session reached its time limit and was stopped.\n"]) expect(judgmentSays.unfinished("0.15.0", TIP, words), JSON.stringify(words)).toBe(says);
  });
});

describe("the body of a settle a settler wrote into", () => {
  const release = { version: "0.15.0", branch: "release/next" };
  const keeps = [{ directory: `${T}/2-b`, rows: [{ line: null, why: "row 1 of gaps.md is open at line 5" }] }];

  it("holds the opening, who merges it, the account in a fence longer than its backticks, the paths left out and the directories, in that order (H5, A9)", () => {
    const body = judgedBody({ release, account: "Wrote `docs/a.md` *Rules*.\r\nA run ```x``` stays.\n\n", left: ["apps/desktop/test/x.test.ts"], policyRoot: "docs", removes: [`${T}/1-a`], keeps });
    expect(body).toBe(
      [
        "Owlery opened this pull request to settle release 0.15.0: the repository's setting \"Settle a release once its work has merged\" is on, and each work item of the release has merged into `release/next`.",
        "",
        "A settler's session wrote the release's rule changes into the policy documents and decided the open rows of its closing memos before the removal, in this pull request's first commit. No party has read what the settler wrote, so Owlery does not merge this pull request, whatever the release's answer on its merge: you read it and merge it into `release/next`.",
        "",
        "## What the settler wrote and decided",
        "",
        "````text",
        "Wrote `docs/a.md` *Rules*.",
        "A run ```x``` stays.",
        "````",
        "",
        "## Paths the session changed that this pull request does not hold",
        "",
        "- `apps/desktop/test/x.test.ts`",
        "",
        "## Directories it removes",
        "",
        "- `agentory/threads/1-a`",
        "",
        "## Directories it keeps",
        "",
        "- `agentory/threads/2-b`",
        "  - `row 1 of gaps.md is open at line 5`",
      ].join("\n"),
    );
  });

  it("names each file whose version the settle's commit moves to the release's version, after the paths left out and before the directories (#1698's H4, S3)", () => {
    const moves = [{ path: "VERSION", version: "0.14.1-next", mode: "100644", text: "0.15.0\n" }];
    const body = judgedBody({ release, account: "Closed row 1.", left: ["notes.txt"], policyRoot: "docs", removes: [`${T}/1-a`], keeps: [], moves });
    expect(body.endsWith(["- `notes.txt`", "", "## Files whose version it moves", "", "- `VERSION`: from `0.14.1-next` to `0.15.0`", "", "## Directories it removes", "", "- `agentory/threads/1-a`"].join("\n"))).toBe(true);
    expect(judgedBody({ release, account: null, left: [], policyRoot: "docs", removes: [], keeps: [], moves }).endsWith(`${NO_ACCOUNT_SAYS}\n\n## Files whose version it moves\n\n- \`VERSION\`: from \`0.14.1-next\` to \`0.15.0\``)).toBe(true);
  });

  it("says the session wrote no rule change where no policy root stands, and holds no heading of a part it has nothing for (A16)", () => {
    const body = judgedBody({ release, account: "Closed row 1.", left: [], policyRoot: null, removes: [], keeps });
    expect(body).toContain("\n\nThe tip holds no policy root, so a settler's session wrote no rule change: it decided the open rows of the release's closing memos before the removal, in this pull request's first commit. No party");
    expect(body).not.toContain("## Paths the session changed");
    expect(body).not.toContain("## Directories it removes");
    expect(body.endsWith(`${F}text\nClosed row 1.\n${F}\n\n## Directories it keeps\n\n- \`agentory/threads/2-b\`\n  - \`row 1 of gaps.md is open at line 5\``)).toBe(true);
  });

  it("holds the line that Owlery holds no account in the place of the account's block where it took a branch it did not push, and cuts nothing (A12)", () => {
    const body = judgedBody({ release, account: null, left: [], policyRoot: "docs", removes: [`${T}/1-a`], keeps: [] }, 10);
    expect(body).toContain(`\n\n## What the settler wrote and decided\n\n${NO_ACCOUNT_SAYS}\n\n## Directories it removes\n\n- \`agentory/threads/1-a\``);
    expect(body).not.toContain(F);
    expect(body).not.toContain(ACCOUNT_CUT_SAYS);
    expect(NO_ACCOUNT_SAYS).toBe("Owlery found this settle's branch already pushed, by another daemon or by this one before it restarted, so it holds no account of the session that wrote it: the first commit of this pull request shows what it wrote.");
  });

  it("cuts the account to keep the body within the limit, with the line that says so, and cuts no character in two (H5, G11)", () => {
    const account = `${"a".repeat(300)}\u{1F989}${"b".repeat(400)}`;
    const given = { release, account, left: [], policyRoot: "docs", removes: [`${T}/1-a`], keeps: [] };
    const whole = judgedBody(given, 10_000);
    expect(whole).not.toContain(ACCOUNT_CUT_SAYS);
    expect(judgedBody(given, whole.length)).toBe(whole);
    const lengths = new Set<number>();
    for (let limit = whole.length - 500; limit < whole.length; limit += 1) {
      const cut = judgedBody(given, limit);
      const text = /\n`{3}text\n([^`]*)\n`{3}\n\n/u.exec(cut)?.[1] ?? "";
      expect(cut.length, String(limit)).toBeLessThanOrEqual(limit);
      expect(cut, String(limit)).toContain(`\n${F}\n\n${ACCOUNT_CUT_SAYS}\n\n## Directories it removes\n\n- \`agentory/threads/1-a\``);
      expect(account.startsWith(text) && !/[\uD800-\uDBFF]$/u.test(text), String(limit)).toBe(true);
      lengths.add(text.length);
    }
    // The limits pass the place where the cut would fall between the two halves of the owl, and no account is cut there.
    expect([lengths.has(300), lengths.has(301), lengths.has(302)]).toEqual([true, false, true]);
  });
});
