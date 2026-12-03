// layer: logic
import { describe, expect, it } from "vitest";
import { NOT_ANSWERED_SAYS } from "../src/renderer/view/connection";
import { HAND_OVER_OPTION, pickedForm } from "../src/renderer/view/form";
import { ISSUE_NEEDS_RECORDS, issueActive, issueAddress, issueKey, type IssueList, issueListFoot, issueListHead, issuePick, type IssueRead, issueRefusal, issueRowHead, issueRows, ISSUES_OLDER_SAYS, issueSays, type IssueSearch, issueToRead, issueToSearch, SEARCH_OLDER_SAYS, typedIssue } from "../src/renderer/view/issue-field";
import { issueMark } from "../src/renderer/view/work-item";
import type { ListedIssue } from "../src/shared/protocol-github";
import { LOGIN } from "./view-fixtures";

describe("the Issue field of the New work item form", () => {
  const URL = (number: number) => `https://github.com/owner/project/issues/${String(number)}`;
  const REDIRECT = { number: 41, title: "The login redirect drops the query string", url: URL(41), labels: ["bug"], assignees: ["dana"], updatedAt: "2026-11-28T00:00:00Z" };
  const EXPORT = { number: 43, title: "Export the history as CSV", url: URL(43), labels: ["enhancement", "history"], assignees: [], updatedAt: "2026-11-27T00:00:00Z" };
  const LISTED: IssueList = { state: "listed", issues: [REDIRECT, EXPORT], assigned: [], cut: false };
  const NO_READS = new Map<number, IssueRead>();
  const CLOSED = { number: 9, title: "Drop the INI reader", url: URL(9), labels: [], assignees: ["sam"], updatedAt: "2026-10-01T00:00:00Z", state: "closed" as const };
  const numbers = (rows: { number: number }[]) => rows.map((row) => row.number);

  it("reads a number typed as 7 or #7, and an issue's address with the repository it names, and no number in words, a pull request's address or 0", () => {
    expect(typedIssue(" 7 ")).toEqual({ number: 7, repo: null });
    expect(typedIssue("#7")).toEqual({ number: 7, repo: null });
    expect(typedIssue("https://github.com/owner/project/issues/7")).toEqual({ number: 7, repo: "owner/project" });
    expect(typedIssue("https://github.com/owner/project/issues/7#issuecomment-1")).toEqual({ number: 7, repo: "owner/project" });
    expect(typedIssue("https://github.com/owner/project/pull/7")).toBeNull();
    expect(typedIssue("#0")).toBeNull();
    expect(typedIssue("login 7")).toBeNull();
    expect(issueAddress("https://github.com/owner/project/issues/41")).toEqual({ repo: "owner/project", number: 41 });
  });

  it("lists the issues assigned to the person first, under Assigned to you, then the newest under Newest open issues, each issue once, and the newest alone under no head where none is assigned (Q1)", () => {
    // Issue 43 is assigned to the person and older than 41, and the newest list holds it too.
    const mine: IssueList = { state: "listed", issues: [REDIRECT, EXPORT], assigned: [EXPORT], cut: false };
    const rows = issueRows(mine, "", NO_READS, []);
    expect(rows.map((row) => [row.number, row.group])).toEqual([[43, "assigned"], [41, "newest"]]);
    expect(rows.map((_, at) => issueRowHead(rows, at))).toEqual(["Assigned to you", "Newest open issues"]);
    // An assigned issue the newest do not hold, past the newest 100, stands first too.
    const older = { ...CLOSED, number: 3, url: URL(3), title: "Name the settings file" };
    expect(numbers(issueRows({ state: "listed", issues: [REDIRECT, EXPORT], assigned: [older, EXPORT], cut: true }, "", NO_READS, []))).toEqual([3, 43, 41]);
    // None assigned: the newest, as the daemon gave them, under no head.
    const none = issueRows(LISTED, "", NO_READS, []);
    expect(numbers(none)).toEqual([41, 43]);
    expect(none.map((_, at) => issueRowHead(none, at))).toEqual(["", ""]);
    // Words filter both groups, and a head stands above the first row of each group that is left.
    const left = issueRows(mine, "the", NO_READS, []);
    expect(left.map((_, at) => issueRowHead(left, at))).toEqual(["Assigned to you", "Newest open issues"]);
    const newestOnly = issueRows(mine, "login", NO_READS, []);
    expect(newestOnly.map((_, at) => issueRowHead(newestOnly, at))).toEqual([""]);
    // A typed number reaches an assigned issue the newest do not hold, and the list names its repository from it.
    expect(issueRows({ state: "listed", issues: [], assigned: [older], cut: false }, "#3", NO_READS, [])).toEqual([{ number: 3, title: "Name the settings file", url: URL(3), facts: "sam", carriedBy: null, closed: false, group: "assigned" }]);
    expect(issueToRead({ state: "listed", issues: [], assigned: [older], cut: false }, "#3", NO_READS)).toBeNull();
    expect(issueListHead({ state: "listed", issues: [], assigned: [older], cut: false })).toBe("Open issues of owner/project");
    expect(issueSays({ state: "listed", issues: [], assigned: [older], cut: false }, "", NO_READS, [], [], false).text).toBe("");
  });

  it("filters the listed issues by every word typed, in the number, the title, a label or an assignee's login, whatever the case, and lists every one for no word", () => {
    expect(numbers(issueRows(LISTED, "", NO_READS, []))).toEqual([41, 43]);
    expect(numbers(issueRows(LISTED, "LOGIN query", NO_READS, []))).toEqual([41]);
    expect(numbers(issueRows(LISTED, "history", NO_READS, []))).toEqual([43]);
    expect(numbers(issueRows(LISTED, "dana", NO_READS, []))).toEqual([41]);
    // A number among words is a word, matched in the issue's number as `#41`.
    expect(numbers(issueRows(LISTED, "#4 export", NO_READS, []))).toEqual([43]);
    expect(numbers(issueRows(LISTED, "nothing matches", NO_READS, []))).toEqual([]);
    expect(issueRows(LISTED, "", NO_READS, [])[1]).toEqual({ number: 43, title: "Export the history as CSV", url: URL(43), facts: "enhancement, history", carriedBy: null, closed: false, group: "newest" });
    expect(issueRows(LISTED, "", NO_READS, [])[0]?.facts).toBe("bug · dana");
  });

  it("offers for a typed number or a pasted address the listed issue of that number, and asks to read a number the list does not hold, once, which it then offers, closed or open", () => {
    expect(numbers(issueRows(LISTED, "#41", NO_READS, []))).toEqual([41]);
    expect(issueToRead(LISTED, "#41", NO_READS)).toBeNull();
    expect(issueToRead(LISTED, "9", NO_READS)).toBe(9);
    expect(issueToRead(LISTED, URL(9), NO_READS)).toBe(9);
    expect(issueToRead(LISTED, "export", NO_READS)).toBeNull();
    const reading = new Map<number, IssueRead>([[9, { state: "reading" }]]);
    expect(issueToRead(LISTED, "9", reading)).toBeNull();
    expect(issueRows(LISTED, "9", reading, [])).toEqual([]);
    expect(issueSays(LISTED, "9", reading, [], [], false)).toEqual({ text: "Reading #9…", again: false });
    const read = new Map<number, IssueRead>([[9, { state: "read", issue: CLOSED }]]);
    expect(issueRows(LISTED, URL(9), read, [])).toEqual([{ number: 9, title: "Drop the INI reader", url: URL(9), facts: "sam", carriedBy: null, closed: true, group: "newest" }]);
    // A number the list does not hold is read before the list answers too.
    expect(issueToRead({ state: "listing" }, "9", NO_READS)).toBe(9);
  });

  it("offers no issue for an address of another repository than the one the issues are read of, and says so", () => {
    const read = new Map<number, IssueRead>([[41, { state: "read", issue: { ...REDIRECT, state: "open" } }]]);
    const typed = "https://github.com/other/tool/issues/41";
    expect(issueRows(LISTED, typed, read, [])).toEqual([]);
    expect(issueToRead(LISTED, typed, NO_READS)).toBeNull();
    // Nor is a read asked for a number the list does not hold, since the read is of the listed issues' repository.
    expect(issueToRead(LISTED, "https://github.com/other/tool/issues/9", NO_READS)).toBeNull();
    expect(issueSays(LISTED, typed, read, [], [], false).text).toBe(`${typed} is an issue of other/tool, and the issues read here are of owner/project.`);
    // The list names its repository, so no read is asked for the address.
    expect(issueSays(LISTED, typed, NO_READS, [], [], false).text).toBe(`${typed} is an issue of other/tool, and the issues read here are of owner/project.`);
    expect(issueSays(LISTED, URL(41), NO_READS, issueRows(LISTED, URL(41), NO_READS, []), [], false).text).toBe("");
  });

  it("names in an issue's row the work item the window holds that carries the issue's address, and the row can still be picked", () => {
    const carrier = { ...LOGIN, title: "Fix the login redirect", issue: { number: 41, title: REDIRECT.title, url: URL(41) } };
    const rows = issueRows(LISTED, "", NO_READS, [LOGIN, carrier]);
    expect(rows.map((row) => row.carriedBy)).toEqual(["Fix the login redirect", null]);
    expect(issueKey("Enter", true, rows.length, 0)).toEqual({ act: "pick", at: 0 });
  });

  it("picks the highlighted issue at Return in place of the pick, adds it at ⌘Return after the issues picked, once, and with two or more picked hides the name, the branch and the kind of pane and creates as many work items (scenario 11)", () => {
    const [login, history] = issueRows(LISTED, "", NO_READS, []);
    if (login === undefined || history === undefined) throw new Error("the list holds two issues");
    expect(issueKey("Enter", true, 2, 1, true)).toEqual({ act: "add", at: 1 });
    expect(issueKey("Enter", true, 2, 1)).toEqual({ act: "pick", at: 1 });
    expect(issueKey("Enter", true, 2, null, true)).toEqual({ act: "close" });
    expect(issueKey("Enter", false, 2, 1, true)).toBeNull();
    const added = issuePick([login], history, true);
    expect(added.map(({ number }) => number)).toEqual([41, 43]);
    expect(issuePick(added, login, true).map(({ number }) => number)).toEqual([41, 43]);
    expect(issuePick(added, history, false).map(({ number }) => number)).toEqual([43]);
    expect(pickedForm(0)).toEqual({ several: false, offers: false, handsOver: false, create: "Create" });
    expect(pickedForm(1)).toEqual({ several: false, offers: true, handsOver: false, create: "Create" });
    expect(pickedForm(2)).toEqual({ several: true, offers: false, handsOver: true, create: "Create 2 work items" });
  });

  it("offers in Open, with one issue picked, the hand-over that opens no pane, under which Name and Branch are hidden as for two issues; not with no issue, not with two, where Open is hidden, and not on the direct route, which the daemon refuses an issue on (#55, Scope item 1, scenario 2)", () => {
    expect(HAND_OVER_OPTION).toEqual({ value: "nothing", label: "Nothing: Owlery builds it", hint: "Owlery designs, builds and reviews the work while you are away, and asks its questions once." });
    const { value } = HAND_OVER_OPTION;
    expect(pickedForm(1, value)).toEqual({ several: false, offers: true, handsOver: true, create: "Create" });
    expect(pickedForm(1, value, "whole")).toEqual({ several: false, offers: true, handsOver: true, create: "Create" });
    expect(pickedForm(1, "claude", "whole")).toEqual({ several: false, offers: true, handsOver: false, create: "Create" });
    expect(pickedForm(1, value, "direct")).toEqual({ several: false, offers: false, handsOver: false, create: "Create" });
    expect(pickedForm(0, value)).toEqual({ several: false, offers: false, handsOver: false, create: "Create" });
    expect(pickedForm(2, "claude", "direct")).toEqual({ several: true, offers: false, handsOver: true, create: "Create 2 work items" });
  });

  it("heads the list with the repository its issues' addresses name, and says under a cut list with nothing typed how many it holds and that words search them all, or a number reaches another", () => {
    expect(issueListHead(LISTED)).toBe("Open issues of owner/project");
    expect(issueListHead({ state: "listed", issues: [], assigned: [], cut: false })).toBe("");
    expect(issueListHead({ state: "listing" })).toBe("");
    const cut: IssueList = { state: "listed", issues: [REDIRECT, EXPORT], assigned: [], cut: true };
    expect(issueListFoot(cut, "")).toBe("The 2 newest open issues. Type words to search them all, or a number.");
    expect(issueListFoot(cut, "#9")).toBe("");
    // Words typed search them all, so the cut list's sentence stands under no words.
    expect(issueListFoot(cut, "export")).toBe("");
    expect(issueListFoot(LISTED, "")).toBe("");
  });

  describe("the search of GitHub for the words typed (#397)", () => {
    const SCROLL = { number: 38, title: "Keep the scroll position of a pane", url: URL(38), labels: ["enhancement"], assignees: [], updatedAt: "2026-11-20T00:00:00Z" };
    const NAMED = { number: 30, title: "Name a pane by its folder", url: URL(30), labels: [], assignees: ["sam"], updatedAt: "2026-11-10T00:00:00Z" };
    const NO_SEARCHES = new Map<string, IssueSearch>();
    /** The searches of one opening: the answer for `words`, which found `issues`. */
    const found = (words: string, issues: ListedIssue[], cut = false) => new Map<string, IssueSearch>([[words, { state: "found", issues, cut }]]);

    it("asks to search the words typed once the list is read, with their spaces cut to one, once for each words at an opening, and again for words whose search was refused; and not for nothing typed, a number, an address, before the list is read, while it is refused, or once the daemon does not know the search (scenarios 4 and 5)", () => {
      expect(issueToSearch(LISTED, "scroll", NO_SEARCHES, false)).toBe("scroll");
      expect(issueToSearch(LISTED, "  scroll   position ", NO_SEARCHES, false)).toBe("scroll position");
      // Words a listed issue matches are searched too, since the search reads bodies and comments.
      expect(issueToSearch(LISTED, "login", NO_SEARCHES, false)).toBe("login");
      for (const typed of ["", "   ", "41", "#9", URL(9), "https://github.com/other/tool/issues/9"]) expect(issueToSearch(LISTED, typed, NO_SEARCHES, false), typed).toBeNull();
      for (const list of [{ state: "unasked" }, { state: "listing" }, { state: "refused", says: "the repository has no remote, so it has no issue on GitHub to pick", again: true }] as IssueList[]) expect(issueToSearch(list, "scroll", NO_SEARCHES, false), list.state).toBeNull();
      expect(issueToSearch(LISTED, "scroll", NO_SEARCHES, true)).toBeNull();
      const searches = new Map<string, IssueSearch>([
        ["scroll", { state: "found", issues: [SCROLL], cut: false }],
        ["scrolls", { state: "searching" }],
        ["pane", { state: "refused", says: "gh issue list exited with code 1: rate limited" }],
      ]);
      // Typed again after "scrolls", "scroll" is answered already, and "scrolls" is under way.
      expect(issueToSearch(LISTED, "scroll ", searches, false)).toBeNull();
      expect(issueToSearch(LISTED, "scrolls", searches, false)).toBeNull();
      expect(issueToSearch(LISTED, "pane", searches, false)).toBe("pane");
    });

    it("lists each issue the search found for the words typed after every listed row, under Found on GitHub, in gh's order, each issue once by its address, naming the work item that carries it; and no row for an answer to other words or a search under way (scenarios 2, 3 and 4)", () => {
      // A cut list holds no issue with the word, and the search found one past the newest.
      const cut: IssueList = { ...LISTED, cut: true };
      const past = issueRows(cut, "scroll", NO_READS, [], found("scroll", [SCROLL]));
      expect(past).toEqual([{ number: 38, title: SCROLL.title, url: URL(38), facts: "enhancement", carriedBy: null, closed: false, group: "found" }]);
      expect(past.map((_, at) => issueRowHead(past, at))).toEqual(["Found on GitHub"]);
      // Issue 43 is listed and found: it stands once, in its listed group, and 38 after it.
      const both = issueRows(LISTED, "history", NO_READS, [], found("history", [EXPORT, SCROLL]));
      expect(both.map((row) => [row.number, row.group])).toEqual([[43, "newest"], [38, "found"]]);
      expect(both.map((_, at) => issueRowHead(both, at))).toEqual(["Newest open issues", "Found on GitHub"]);
      // Under each group the person has: the assigned, the newest, then the found in gh's order.
      const mine: IssueList = { ...LISTED, assigned: [EXPORT] };
      const three = issueRows(mine, "the", NO_READS, [], found("the", [REDIRECT, SCROLL, NAMED]));
      expect(three.map((row) => [row.number, row.group])).toEqual([[43, "assigned"], [41, "newest"], [38, "found"], [30, "found"]]);
      expect(three.map((_, at) => issueRowHead(three, at))).toEqual(["Assigned to you", "Newest open issues", "Found on GitHub", ""]);
      // A listed issue the words do not match where the list reads, and the search found by its body, stands under Found on GitHub.
      expect(issueRows(LISTED, "querystring", NO_READS, [], found("querystring", [REDIRECT])).map((row) => [row.number, row.group])).toEqual([[41, "found"]]);
      // The answer is kept by the words, so the same words with other spaces find it, and other words do not.
      expect(numbers(issueRows(LISTED, " scroll ", NO_READS, [], found("scroll", [SCROLL])))).toEqual([38]);
      expect(numbers(issueRows(LISTED, "scrol", NO_READS, [], found("scroll", [SCROLL])))).toEqual([]);
      expect(numbers(issueRows(LISTED, "scroll", NO_READS, [], new Map<string, IssueSearch>([["scroll", { state: "searching" }]])))).toEqual([]);
      // A typed number shows its one issue, and no found row.
      expect(numbers(issueRows(LISTED, "41", NO_READS, [], found("41", [SCROLL])))).toEqual([41]);
      const carrier = { ...LOGIN, title: "Keep the scroll", issue: { number: 38, title: SCROLL.title, url: URL(38) } };
      expect(issueRows(LISTED, "scroll", NO_READS, [carrier], found("scroll", [SCROLL]))[0]?.carriedBy).toBe("Keep the scroll");
      // Words such as `x ) OR ( y` reach past the repository in gh's query, so an issue or a pull request of another repository the search gave stands nowhere (round 1, finding 1).
      const foreign = { ...SCROLL, number: 87, url: "https://github.com/other/tool/issues/87" };
      const pull = { ...SCROLL, number: 12, url: "https://github.com/owner/project/pull/12" };
      expect(numbers(issueRows(LISTED, "scroll", NO_READS, [], found("scroll", [foreign, pull, SCROLL])))).toEqual([38]);
      // A list that names no repository, as one with no open issue, shows no found row, since no address can be held to it.
      expect(numbers(issueRows({ state: "listed", issues: [], assigned: [], cut: false }, "scroll", NO_READS, [], found("scroll", [SCROLL])))).toEqual([]);
    });

    it("says under the list that it searches GitHub for the words, and that the search found as many as it asks for, with nothing for an answer that holds fewer (scenario 8)", () => {
      expect(issueListFoot(LISTED, "scroll", new Map<string, IssueSearch>([["scroll", { state: "searching" }]]))).toBe('Searching GitHub for "scroll"…');
      const hundred = Array.from({ length: 100 }, (_, at) => ({ ...SCROLL, number: 100 + at, url: URL(100 + at) }));
      expect(issueListFoot(LISTED, "scroll", found("scroll", hundred, true))).toBe("The first 100 issues GitHub's search found. Type more words for fewer.");
      expect(issueListFoot(LISTED, "scroll", found("scroll", [SCROLL]))).toBe("");
      // An answer to other words is said nowhere.
      expect(issueListFoot(LISTED, "scrolls", found("scroll", hundred, true))).toBe("");
    });

    it("says under the field that no open issue matches once the search found none, the search's refusal, and, where the daemon does not know the search, that no listed issue matches and that the daemon searches no issues; and nothing while a row stands or the search is under way (scenarios 6 and 8)", () => {
      expect(issueSays(LISTED, "scroll", NO_READS, [], [], false, found("scroll", []), false)).toEqual({ text: 'No open issue matches "scroll". Type a number for another.', again: false });
      const refusal = "gh is not logged in to GitHub, so Owlery cannot search the issues: run `gh auth login` in a terminal, then type the words again";
      expect(issueSays(LISTED, "scroll", NO_READS, [], [], false, new Map<string, IssueSearch>([["scroll", { state: "refused", says: refusal }]]), false)).toEqual({ text: refusal, again: false });
      expect(issueSays(LISTED, "nothing", NO_READS, [], [], false, NO_SEARCHES, true).text).toBe(`No listed issue matches "nothing". Type a number for another. ${SEARCH_OLDER_SAYS}`);
      expect(SEARCH_OLDER_SAYS).toBe(`Owlery's background process is from another build and searches no issues. Choose "Restart Daemon…" from the menu to replace it.`);
      // The foot says that it searches, and before the pause nothing is asked yet.
      expect(issueSays(LISTED, "scroll", NO_READS, [], [], false, new Map<string, IssueSearch>([["scroll", { state: "searching" }]]), false).text).toBe("");
      expect(issueSays(LISTED, "scroll", NO_READS, [], [], false, NO_SEARCHES, false).text).toBe("");
      const rows = issueRows(LISTED, "scroll", NO_READS, [], found("scroll", [SCROLL]));
      expect(issueSays(LISTED, "scroll", NO_READS, rows, [], false, found("scroll", [SCROLL]), false).text).toBe("");
      expect(issueSays(LISTED, "scroll", NO_READS, [], [], true, found("scroll", []), false).text).toBe(`No open issue matches "scroll". Type a number for another. ${ISSUE_NEEDS_RECORDS}`);
    });
  });

  it("says that the list is read, why it was refused with List again, that the repository has no open issue, and that a closed issue picked is closed", () => {
    expect(issueSays({ state: "listing" }, "", NO_READS, [], [], false)).toEqual({ text: "Listing the open issues…", again: false });
    const refusal = "gh is not logged in to GitHub, so Owlery cannot list the issues: run `gh auth login` in a terminal, then list again";
    expect(issueSays({ state: "refused", says: refusal, again: true }, "", NO_READS, [], [], false)).toEqual({ text: refusal, again: true });
    expect(issueSays({ state: "listed", issues: [], assigned: [], cut: false }, "", NO_READS, [], [], false).text).toBe("The repository has no open issue. Type the number of a closed one.");
    expect(issueSays(LISTED, "", NO_READS, issueRows(LISTED, "", NO_READS, []), [], false)).toEqual({ text: "", again: false });
    const closed = issueRows(LISTED, "9", new Map([[9, { state: "read", issue: CLOSED }]]), []);
    expect(issueSays(LISTED, "", NO_READS, [], closed, false).text).toBe("#9 is closed.");
    expect(issueSays(LISTED, "", NO_READS, [], issueRows(LISTED, "", NO_READS, []).slice(0, 1), false).text).toBe("");
    // Each closed issue of several picked is said, before what the words typed after them say.
    const [open] = issueRows(LISTED, "", NO_READS, []);
    expect(issueSays(LISTED, "nothing", NO_READS, [], [...(open === undefined ? [] : [open]), ...closed], false, new Map<string, IssueSearch>([["nothing", { state: "found", issues: [], cut: false }]])).text).toBe('#9 is closed. No open issue matches "nothing". Type a number for another.');
  });

  it("says why the read of a number was refused, as for a pull request's number, and offers nothing for it", () => {
    const why = "#12 is a pull request's number, and a work item starts from an issue";
    const reads = new Map<number, IssueRead>([[12, { state: "refused", says: why }]]);
    expect(issueRows(LISTED, "#12", reads, [])).toEqual([]);
    expect(issueSays(LISTED, "#12", reads, [], [], false)).toEqual({ text: why, again: false });
  });

  it("says after its sentence that a pick needs the records place where the repository lacks it", () => {
    expect(issueSays(LISTED, "", NO_READS, [], [], true).text).toBe(ISSUE_NEEDS_RECORDS);
    expect(issueSays({ state: "listing" }, "", NO_READS, [], [], true).text).toBe(`Listing the open issues… ${ISSUE_NEEDS_RECORDS}`);
  });

  it("says that a daemon of an earlier build lists no issues, where it does not know the request or the window's wait ended it, and offers no List again", () => {
    expect(issueRefusal({ message: "unknown request listIssues", unknown: true })).toEqual({ says: ISSUES_OLDER_SAYS, older: true });
    expect(issueRefusal({ message: NOT_ANSWERED_SAYS })).toEqual({ says: ISSUES_OLDER_SAYS, older: true });
    expect(issueRefusal({ message: "the repository has no remote, so it has no issue on GitHub to pick" })).toEqual({ says: "the repository has no remote, so it has no issue on GitHub to pick", older: false });
    expect(ISSUES_OLDER_SAYS).toBe(`Owlery's background process is from another build and lists no issues. Choose "Restart Daemon…" from the menu to replace it.`);
  });

  it("opens the list with ↓, moves the highlight with ↓ and ↑ within the rows, picks with Return, closes with Return where no row is highlighted and with Escape, and leaves every key to the dialog while the list is closed (Q3)", () => {
    expect(issueKey("ArrowDown", false, 2, null)).toEqual({ act: "open" });
    expect(issueKey("Enter", false, 2, null)).toBeNull();
    expect(issueKey("Escape", false, 2, null)).toBeNull();
    expect(issueKey("ArrowDown", true, 2, null)).toEqual({ act: "move", to: 0 });
    expect(issueKey("ArrowDown", true, 2, 0)).toEqual({ act: "move", to: 1 });
    expect(issueKey("ArrowDown", true, 2, 1)).toEqual({ act: "move", to: 1 });
    expect(issueKey("ArrowUp", true, 2, null)).toEqual({ act: "move", to: 1 });
    expect(issueKey("ArrowUp", true, 2, 0)).toEqual({ act: "move", to: 0 });
    expect(issueKey("ArrowDown", true, 0, null)).toEqual({ act: "move", to: null });
    expect(issueKey("Enter", true, 2, 1)).toEqual({ act: "pick", at: 1 });
    expect(issueKey("Enter", true, 2, null)).toEqual({ act: "close" });
    expect(issueKey("Escape", true, 2, 1)).toEqual({ act: "close" });
    expect(issueKey("a", true, 2, 1)).toBeNull();
  });

  it("highlights the first row once something is typed and a row matches, so Return picks it, and none for an empty field", () => {
    expect(issueActive("#41", 1)).toBe(0);
    expect(issueActive("", 2)).toBeNull();
    expect(issueActive("nothing", 0)).toBeNull();
  });

  it("marks a line with the issue's number, its address and what a pointer over it is told, and nothing for a work item with no issue or of a daemon of an earlier build", () => {
    expect(issueMark({ issue: { number: 50, title: "A title", url: URL(50) } })).toEqual({ text: "#50", url: URL(50), says: "Open issue #50 on GitHub" });
    expect(issueMark({ issue: null })).toBeNull();
    expect(issueMark(LOGIN)).toBeNull();
  });
});
