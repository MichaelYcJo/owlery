// layer: logic
// What the dialog of a repository's shared workflows and inspector modules
// says (`src/renderer/view/adoptions.ts`): the repository's copies with each
// one's state and its update, a source's listing with what the loaders read
// of each workflow and module and why one offers nothing, the repository's
// own files under the address another person adopts them by, the plan of an
// adoption or an update with each line it removes and adds, and the search
// of GitHub, the count of who uses a source, the note of the list of
// accepted inspectors and the mark.
import { describe, expect, it } from "vitest";
import { acceptedSays, adoptionsDialog, type AdoptionsState, asksCount, clockAt, copyStateSays, LINE_PAIRS, lineChanges, markWords, planWords, publishedSays, readLines, usersLines } from "../src/renderer/view/adoptions";
import { NOT_ANSWERED_SAYS, UNKNOWN_REQUEST_SAYS } from "../src/renderer/view/connection";
import type { AdoptionPlan, Adoptions, FoundSource, ListedCopy, PublishMark, SharedListed, SharedRead, SharedSearch, SourceListing, SourceUsers } from "../src/shared/protocol-adoption";

const C1 = "1".repeat(40);
const C2 = "2".repeat(40);
const ADDRESS = "https://github.com/octo-team/flows";
const WORKFLOW_READ: SharedRead = { kind: "workflow", skeleton: "rounds-then-inspection", inspector: "pair", stages: [{ stage: "round", role: "proofer", agent: "owlery:proofer", model: "sonnet", documents: ["skills/code-review/SKILL.md", "./guide.md"] }, { stage: "build", role: "crafter", agent: "./agents/crafter.md", model: null, documents: [] }] };
const MODULE_READ: SharedRead = { kind: "inspector", checks: ["broad gate", "lint"], stage: { model: "opus", documents: ["./guide.md"] }, record: "./record.md" };
const STATE: AdoptionsState = { adoptions: null, address: "", listing: null, listingAsked: false, plan: null, words: "", search: null, searchAsked: false, users: null, usersAsked: false, mark: null, marking: null };
const ADOPTIONS: Adoptions = { address: ADDRESS, own: [], copies: [] };
const copy = (state: ListedCopy["state"]): ListedCopy => ({ kind: "inspector", name: "pair", file: "agentory/inspectors/pair.json", source: { repository: ADDRESS, commit: C1 }, state });
const PLAN: AdoptionPlan = { kind: "workflow", name: "careful", source: { repository: ADDRESS, commit: C2 }, branch: "main", subject: "chore: update the workflow `careful` from `https://github.com/octo-team/flows`", files: [], blocked: null, stamp: "s" };

describe("the dialog of a repository's shared workflows", () => {
  it("says what it does before anything is written, and that it reads each copy's source until the daemon answers (row 9)", () => {
    const words = adoptionsDialog({ name: "project" }, STATE);
    expect(words.head).toBe("Shared workflows: project");
    expect(words.scope).toBe("A shared workflow or inspector module is files in another repository. Owlery reads a source with your git at the commit its HEAD names, and writes nothing here until you read the commit and confirm it.");
    expect(words.copies).toEqual({ head: "Copies in this repository", says: "Reading each copy's source…", entries: [] });
    expect([words.own.address, words.own.says, words.plan, words.close]).toEqual(["", "", null, "Close"]);
  });

  it("lists each copy with where it came from and its state, and offers the update of a newer version and of a copy whose commit is gone where the source's HEAD holds its file, from the copy's own source (row 9)", () => {
    expect(copyStateSays(copy({ state: "current" }))).toEqual({ says: "No newer version.", updates: false });
    expect(copyStateSays(copy({ state: "newer", commit: C2 }))).toEqual({ says: `A newer version at \`${C2}\`.`, updates: true });
    expect(copyStateSays(copy({ state: "gone-at-head", commit: C2 }))).toEqual({ says: `The source's HEAD, at \`${C2}\`, no longer holds \`agentory/inspectors/pair.json\`.`, updates: false });
    expect(copyStateSays(copy({ state: "commit-gone", commit: C2 }))).toEqual({ says: `The source no longer holds the commit this copy came from. Its HEAD, at \`${C2}\`, holds \`agentory/inspectors/pair.json\`.`, updates: true });
    expect(copyStateSays(copy({ state: "commit-gone", commit: null }))).toEqual({ says: "The source no longer holds the commit this copy came from, and its HEAD holds no `agentory/inspectors/pair.json`.", updates: false });
    expect(copyStateSays(copy({ state: "unread", says: "`x` could not be read: no such repository." }))).toEqual({ says: "`x` could not be read: no such repository.", updates: false });
    const words = adoptionsDialog({ name: "project" }, { ...STATE, adoptions: { ...ADOPTIONS, copies: [copy({ state: "newer", commit: C2 }), { ...copy({ state: "current" }), kind: "workflow", name: "careful", file: "agentory/workflows/careful.json" }] } });
    expect(words.copies.says).toBe("");
    expect(words.copies.entries).toEqual([
      { title: "Inspector module `pair`", lines: [`From \`${ADDRESS}\` at \`${C1}\``], says: `A newer version at \`${C2}\`.`, offer: { label: "Update…", offer: "update", address: ADDRESS, kind: "inspector", name: "pair" } },
      { title: "Workflow `careful`", lines: [`From \`${ADDRESS}\` at \`${C1}\``], says: "No newer version.", offer: null },
    ]);
    expect(adoptionsDialog({ name: "project" }, { ...STATE, adoptions: ADOPTIONS }).copies.says).toBe("This repository holds no copy of a shared workflow or inspector module.");
  });

  it("says what the loaders read of a workflow, each stage with its role, agent, model and documents, and of a module, its checks, its stage and its record template (row 1)", () => {
    expect(readLines(WORKFLOW_READ)).toEqual(["Skeleton: rounds-then-inspection", "Inspector module: `pair`", "round: proofer, agent `owlery:proofer`, on sonnet, documents `skills/code-review/SKILL.md`, `./guide.md`", "build: crafter, agent `./agents/crafter.md`, no model named, no documents"]);
    expect(readLines(MODULE_READ)).toEqual(["Checks: broad gate, lint", "Stage: on opus, documents `./guide.md`", "Record template: `./record.md`"]);
    expect(readLines({ ...MODULE_READ, checks: [] })[0]).toBe("Checks: none");
  });

  it("lists a source with its address, the commit read and the owner a GitHub address names: each workflow and module with what the loaders read, the module a workflow it offers takes with it, the sentence of one that offers nothing, and an adoption or an update from the listing's own address (row 1)", () => {
    const listed: SharedListed[] = [
      { kind: "workflow", name: "careful", file: "agentory/workflows/careful.json", read: WORKFLOW_READ, refused: null, offer: "adopt", module: "pair" },
      { kind: "workflow", name: "legacy", file: "agentory/workflows/legacy.json", read: null, refused: "The workflow file agentory/workflows/legacy.json is refused at `extra`.", offer: null, module: "pair" },
      { kind: "inspector", name: "pair", file: "agentory/inspectors/pair.json", read: MODULE_READ, refused: null, offer: "update", module: null },
    ];
    const listing: SourceListing = { address: ADDRESS, owner: "octo-team", commit: C2, listed };
    const words = adoptionsDialog({ name: "project" }, { ...STATE, address: "octo-team/flows", listing, listingAsked: true });
    expect(words.source.read).toBe(`Read \`${ADDRESS}\` at \`${C2}\`. Its owner on GitHub is \`octo-team\`.`);
    expect(words.source.refused).toBe("");
    expect(words.source.entries).toEqual([
      { title: "Workflow `careful`", lines: [...readLines(WORKFLOW_READ), "Adopted with its inspector module `pair`, from the same commit."], says: "", offer: { label: "Adopt…", offer: "adopt", address: ADDRESS, kind: "workflow", name: "careful" } },
      { title: "Workflow `legacy`", lines: [], says: "The workflow file agentory/workflows/legacy.json is refused at `extra`.", offer: null },
      { title: "Inspector module `pair`", lines: readLines(MODULE_READ), says: "", offer: { label: "Update…", offer: "update", address: ADDRESS, kind: "inspector", name: "pair" } },
    ]);
    const empty = adoptionsDialog({ name: "project" }, { ...STATE, listing: { address: "file:///srv/flows", owner: null, commit: C1, listed: [] }, listingAsked: true });
    expect([empty.source.read, empty.source.entries]).toEqual([`Read \`file:///srv/flows\` at \`${C1}\`. It holds no workflow in \`agentory/workflows/\` and no inspector module in \`agentory/inspectors/\`.`, []]);
  });

  it("offers List only for an address and not while a listing is asked, says that it reads until the daemon answers, and shows a refused listing as the daemon's sentence (rows 2 and 3)", () => {
    expect(adoptionsDialog({ name: "p" }, STATE).source.list).toEqual({ label: "List", enabled: false });
    expect(adoptionsDialog({ name: "p" }, { ...STATE, address: "  " }).source.list.enabled).toBe(false);
    expect(adoptionsDialog({ name: "p" }, { ...STATE, address: "octo-team/flows" }).source.list.enabled).toBe(true);
    const asked = adoptionsDialog({ name: "p" }, { ...STATE, address: "octo-team/flows", listingAsked: true });
    expect([asked.source.list.enabled, asked.source.read, asked.source.label, asked.source.placeholder]).toEqual([false, "Reading the source…", "Source address", "owner/repo, https://… or file://…"]);
    const refused = adoptionsDialog({ name: "p" }, { ...STATE, address: "http://x", listing: { error: "An address over http is refused." }, listingAsked: true });
    expect([refused.source.refused, refused.source.read, refused.source.entries, refused.source.list.enabled]).toEqual(["An address over http is refused.", "", [], true]);
  });

  it("lists the repository's own workflows and modules under the address another person adopts them by, or says the repository has none another person's git can read (row 11)", () => {
    expect(publishedSays(ADDRESS)).toBe(`Another person adopts these from \`${ADDRESS}\`, once this repository is pushed where they can read it. Owlery pushes nothing.`);
    expect(publishedSays(null)).toBe("This repository has no address another person's git can read: its remote `origin` is missing, or stands at no `https://` address and no GitHub address over ssh.");
    const own: Adoptions["own"] = [
      { kind: "workflow", name: "mine", file: "agentory/workflows/mine.json", read: WORKFLOW_READ, refused: null },
      { kind: "inspector", name: "broken", file: "agentory/inspectors/broken.json", read: null, refused: "The module file is refused at `source`." },
    ];
    const words = adoptionsDialog({ name: "p" }, { ...STATE, adoptions: { address: null, own, copies: [] } });
    expect(words.own).toEqual({
      head: "This repository's own",
      address: publishedSays(null),
      mark: { says: "", refused: "", offer: null, confirm: null },
      says: "",
      entries: [
        { title: "Workflow `mine`", lines: readLines(WORKFLOW_READ), says: "", offer: null },
        { title: "Inspector module `broken`", lines: [], says: "The module file is refused at `source`.", offer: null },
      ],
    });
    expect(adoptionsDialog({ name: "p" }, { ...STATE, adoptions: ADOPTIONS }).own.says).toBe("This repository holds no workflow or inspector module of its own.");
  });

  it("says, where the daemon is of another build and refuses or leaves unanswered each of its requests, that sentence where each answer would stand, and offers nothing (row 14)", () => {
    const words = adoptionsDialog({ name: "p" }, { ...STATE, address: "o/r", adoptions: { error: NOT_ANSWERED_SAYS }, listing: { error: UNKNOWN_REQUEST_SAYS }, listingAsked: true });
    expect([words.copies.says, words.copies.entries, words.own.address, words.own.entries, words.source.refused, words.source.entries]).toEqual([NOT_ANSWERED_SAYS, [], "", [], UNKNOWN_REQUEST_SAYS, []]);
    const plan = planWords({ offer: "adopt", address: ADDRESS, kind: "workflow", name: "careful" }, { error: NOT_ANSWERED_SAYS });
    expect([plan.blocked, plan.files, plan.submit.enabled]).toEqual([NOT_ANSWERED_SAYS, [], false]);
  });
});

describe("a line of a shared workflow with characters a person cannot see (#2044 S6)", () => {
  /** What the dialog shows of the one file the plan writes: each line's mark and text. */
  const shown = (file: AdoptionPlan["files"][number]) => planWords({ offer: "update", address: ADDRESS, kind: "workflow", name: "careful" }, { ...PLAN, files: [file] }).files[0]?.lines?.map(({ mark, text }) => `${mark} ${text}`);
  const PATH = "agentory/workflows/careful/crafter.md";

  it("stands removed and added where the source differs from the copy by those characters alone, the added line with the sign, in a changed, an added and a removed file, and leaves the plan's text as the source has it", () => {
    const hidden = "Read the diff.\u{E0072}\u{E006D}\nEnd.\n";
    const file = { path: PATH, action: "change" as const, before: "Read the diff.\nEnd.\n", after: hidden };
    expect(shown(file)).toEqual(["- Read the diff.", "+ Read the diff.⟨U+E0072 and 1 more⟩", "  End."]);
    expect(file.after).toBe(hidden);
    expect(shown({ path: PATH, action: "add", before: null, after: hidden })).toEqual(["+ Read the diff.⟨U+E0072 and 1 more⟩", "+ End."]);
    expect(shown({ path: PATH, action: "remove", before: hidden, after: null })).toEqual(["- Read the diff.⟨U+E0072 and 1 more⟩", "- End."]);
  });

  it("signs a carriage return inside a line, and one that ends a line only where a change removes or adds the line", () => {
    expect(shown({ path: PATH, action: "change", before: "one\ntwo\r\n", after: "one\r\ntwo\r\n" })).toEqual(["- one", "+ one⟨U+000D⟩", "  two"]);
    expect(shown({ path: PATH, action: "add", before: null, after: "one\r\ntwo\r  three\r\n\n" })).toEqual(["+ one", "+ two⟨U+000D⟩  three", "+ "]);
  });
});

describe("the plan of an adoption or an update in the dialog", () => {
  const ADOPT = { offer: "adopt" as const, address: ADDRESS, kind: "workflow" as const, name: "careful" };
  const UPDATE = { offer: "update" as const, address: ADDRESS, kind: "inspector" as const, name: "pair" };

  it("shows the source and commit it reads, the branch and subject of the one commit, each path with what the commit does there and its lines, and Adopt and commit, on where the plan writes a path and is not blocked (rows 4 and 7)", () => {
    const plan: AdoptionPlan = { ...PLAN, files: [{ path: "agentory/workflows/careful.json", action: "add", before: null, after: '{\n  "workflow": "careful"\n}\n' }, { path: "agentory/workflows/careful/logo.bin", action: "add", before: null, after: null }] };
    const words = planWords(ADOPT, plan);
    expect(words.head).toBe("Adopt the workflow `careful`");
    expect(words.source).toBe(`From \`${ADDRESS}\` at \`${C2}\`.`);
    expect(words.commit).toBe(`This makes one commit on \`main\`: \`${PLAN.subject}\`. It runs the repository's hooks, and nothing is pushed.`);
    expect(words.blocked).toBe("");
    expect(words.files).toEqual([
      { path: "agentory/workflows/careful.json", says: "The commit adds this file.", lines: [{ mark: "+", text: "{" }, { mark: "+", text: '  "workflow": "careful"' }, { mark: "+", text: "}" }] },
      { path: "agentory/workflows/careful/logo.bin", says: "The commit adds this file, which is no text, so its lines are not shown.", lines: null },
    ]);
    expect(words.submit).toEqual({ label: "Adopt and commit", enabled: true });
    expect(adoptionsDialog({ name: "p" }, { ...STATE, plan: { offer: ADOPT, answer: plan } }).plan).toEqual(words);
  });

  it("shows each line an update removes from a file and each it adds, a line the person changed in the copy among the removed, each line of a file it removes, no line of a file that was no text before, and Update and commit (row 10)", () => {
    const plan: AdoptionPlan = {
      ...PLAN,
      kind: "inspector",
      name: "pair",
      files: [
        { path: "agentory/inspectors/pair/guide.md", action: "change", before: "# Guide\nRead the diff.\nMy own line.\nEnd.\n", after: "# Guide\nRead the diff whole.\nEnd.\n" },
        { path: "agentory/inspectors/pair/old.md", action: "remove", before: "gone\n", after: null },
        { path: "agentory/inspectors/pair/image.png", action: "change", before: null, after: null },
        { path: "agentory/inspectors/pair/notes.md", action: "change", before: null, after: "Now text.\n" },
      ],
    };
    const words = planWords(UPDATE, plan);
    expect(words.head).toBe("Update the inspector module `pair`");
    expect(words.files).toEqual([
      {
        path: "agentory/inspectors/pair/guide.md",
        says: "The commit changes this file: - marks each line it removes, and + each line it adds.",
        lines: [
          { mark: " ", text: "# Guide" },
          { mark: "-", text: "Read the diff." },
          { mark: "-", text: "My own line." },
          { mark: "+", text: "Read the diff whole." },
          { mark: " ", text: "End." },
        ],
      },
      { path: "agentory/inspectors/pair/old.md", says: "The commit removes this file.", lines: [{ mark: "-", text: "gone" }] },
      { path: "agentory/inspectors/pair/image.png", says: "The commit changes this file, which is no text, so its lines are not shown.", lines: null },
      { path: "agentory/inspectors/pair/notes.md", says: "The commit changes this file, which is no text, so its lines are not shown.", lines: null },
    ]);
    expect(words.submit).toEqual({ label: "Update and commit", enabled: true });
  });

  it("offers no commit until the daemon answers, for a blocked plan with its sentence, for a checkout on no branch, and for a copy that already holds what the source holds, which it says", () => {
    expect(planWords(ADOPT, null)).toEqual({ head: "Adopt the workflow `careful`", source: "", commit: "", blocked: "", files: [], submit: { label: "Adopt and commit", enabled: false } });
    const file = { path: "agentory/workflows/careful.json", action: "add" as const, before: null, after: "{}\n" };
    const blocked = planWords(ADOPT, { ...PLAN, files: [file], blocked: "The working tree differs at agentory/workflows/careful.json." });
    expect([blocked.commit, blocked.blocked, blocked.submit.enabled, blocked.files.length]).toEqual(["", "The working tree differs at agentory/workflows/careful.json.", false, 1]);
    const branchless = planWords(ADOPT, { ...PLAN, files: [file], branch: null, blocked: "No branch is checked out." });
    expect([branchless.commit, branchless.submit.enabled]).toEqual(["", false]);
    const unnamed = planWords(ADOPT, { ...PLAN, files: [file], branch: null });
    expect([unnamed.commit, unnamed.submit.enabled]).toEqual(["", false]);
    const nothing = planWords(UPDATE, PLAN);
    expect([nothing.commit, nothing.blocked, nothing.submit.enabled]).toEqual(["", "The copy already holds what the source holds at this commit, so there is nothing to commit.", false]);
  });
});

describe("lineChanges", () => {
  it("keeps the lines both texts share in order, and marks each other line removed or added where the texts hold it", () => {
    expect(lineChanges("a\nb\nc\n", "a\nx\nc\nd\n")).toEqual([
      { mark: " ", text: "a" },
      { mark: "-", text: "b" },
      { mark: "+", text: "x" },
      { mark: " ", text: "c" },
      { mark: "+", text: "d" },
    ]);
    expect(lineChanges("one\ntwo\nthree\n", "two\nthree\nfour\n")).toEqual([
      { mark: "-", text: "one" },
      { mark: " ", text: "two" },
      { mark: " ", text: "three" },
      { mark: "+", text: "four" },
    ]);
    expect(lineChanges("", "")).toEqual([]);
    expect(lineChanges("same\n", "same\n")).toEqual([{ mark: " ", text: "same" }]);
  });

  it("shows every middle line of the earlier text removed and of the later added where the middles are too long to compare, keeping the first and last lines both share", () => {
    const side = Math.floor(Math.sqrt(LINE_PAIRS)) + 1;
    const was = Array.from({ length: side }, (_, at) => `old ${at}`);
    const is = Array.from({ length: side }, (_, at) => (at === 1 ? "old 0" : `new ${at}`));
    const changes = lineChanges(["head", ...was, "tail", ""].join("\n"), ["head", ...is, "tail", ""].join("\n"));
    expect(changes[0]).toEqual({ mark: " ", text: "head" });
    expect(changes.at(-1)).toEqual({ mark: " ", text: "tail" });
    expect(changes.slice(1, -1)).toEqual([...was.map((text) => ({ mark: "-", text })), ...is.map((text) => ({ mark: "+", text }))]);
  });
});

describe("the dialog's search of GitHub, its count of who uses a source, its note and its mark", () => {
  // A time of the machine's clock, so the clock the dialog says is the same in every time zone.
  const AT = new Date(2026, 11, 5, 14, 2, 11).getTime();
  const FOUND: FoundSource[] = [
    { repository: "octo-team/flows", address: ADDRESS, description: "Review workflows for small teams", stars: 12, pushedAt: "2026-12-01T09:00:00Z", archived: false },
    { repository: "old/kit", address: "https://github.com/old/kit", description: null, stars: 1, pushedAt: "2025-03-02T10:00:00Z", archived: true },
  ];
  const SEARCH: SharedSearch = { words: "review", topic: "owlery-workflow", found: FOUND, cut: false, at: AT, kept: false };
  const LISTED: SharedListed[] = [
    { kind: "workflow", name: "careful", file: "agentory/workflows/careful.json", read: WORKFLOW_READ, refused: null, offer: "adopt", module: "pair", accepted: { is: "left-out", module: "pair" } },
    { kind: "inspector", name: "pair", file: "agentory/inspectors/pair.json", read: MODULE_READ, refused: null, offer: "adopt", module: null, accepted: null },
  ];
  const LISTING: SourceListing = { address: ADDRESS, owner: "octo-team", commit: C2, listed: LISTED };
  const USERS: SourceUsers = { address: ADDRESS, users: [{ file: "agentory/workflows/careful.json", repositories: ["ada/app", "bo/site"] }], cut: false, at: AT, kept: false };
  const MARK: PublishMark = { repository: "octo-team/project", topic: "owlery-workflow", marked: false };

  it("says a time GitHub gave an answer at as the machine's clock", () => {
    expect(clockAt(AT)).toBe("14:02:11");
    expect(clockAt(new Date(2026, 0, 2, 3, 4, 5).getTime())).toBe("03:04:05");
  });

  it("offers Search GitHub with words or none, says it searches until the daemon answers, and lists each repository GitHub gives with its description, stars, last push and whether it is archived, each with List at its address (rows 1 and 11)", () => {
    const before = adoptionsDialog({ name: "p" }, STATE).search;
    expect(before).toEqual({ label: "Find on GitHub", placeholder: "Words to match, or none for every repository that publishes", button: { label: "Search GitHub", enabled: true }, says: "", refused: "", entries: [] });
    expect(adoptionsDialog({ name: "p" }, { ...STATE, words: "review", searchAsked: true }).search.says).toBe("Searching GitHub…");
    const found = adoptionsDialog({ name: "p" }, { ...STATE, words: "review", search: SEARCH, searchAsked: true }).search;
    expect(found.says).toBe('GitHub\'s search finds 2 repositories that carry the topic `owlery-workflow` and match "review", the last pushed first.');
    expect(found.refused).toBe("");
    expect(found.entries).toEqual([
      { title: "`octo-team/flows`", lines: ["Review workflows for small teams", "12 stars. Last pushed 2026-12-01."], says: "", offer: { label: "List", offer: "list", address: ADDRESS } },
      { title: "`old/kit`", lines: ["1 star. Last pushed 2025-03-02. Archived on GitHub."], says: "", offer: { label: "List", offer: "list", address: "https://github.com/old/kit" } },
    ]);
    // One repository takes the verbs of one, and a search with no words and cut at the bound names no words and says GitHub holds more.
    expect(adoptionsDialog({ name: "p" }, { ...STATE, search: { ...SEARCH, found: FOUND.slice(0, 1) } }).search.says).toBe('GitHub\'s search finds 1 repository that carries the topic `owlery-workflow` and matches "review", the last pushed first.');
    expect(adoptionsDialog({ name: "p" }, { ...STATE, search: { ...SEARCH, words: "  ", cut: true } }).search.says).toBe("GitHub's search finds 2 repositories that carry the topic `owlery-workflow`, the last pushed first. GitHub holds more, and Owlery lists the first 2: add words to narrow the search.");
  });

  it("says where GitHub gives none that a repository is found by carrying the topic, and says the time of an answer the daemon kept (rows 1 and 12)", () => {
    expect(adoptionsDialog({ name: "p" }, { ...STATE, search: { ...SEARCH, found: [] } }).search.says).toBe('GitHub\'s search finds no repository that carries the topic `owlery-workflow` and matches "review". A repository is found by carrying that topic, which "Mark for search…" sets on a repository of your own.');
    expect(adoptionsDialog({ name: "p" }, { ...STATE, search: { ...SEARCH, kept: true } }).search.says).toBe('GitHub\'s search finds 2 repositories that carry the topic `owlery-workflow` and match "review", the last pushed first. GitHub gave this answer at 14:02:11, and Owlery shows it again for a minute without asking GitHub.');
  });

  it("shows a refused search as the daemon's sentence, and keeps Search GitHub on, so a press asks again (rows 2, 3 and 9)", () => {
    const refused = adoptionsDialog({ name: "p" }, { ...STATE, search: { error: "gh is not logged in to GitHub, so Owlery cannot search GitHub: run `gh auth login` in a terminal, then search again" } }).search;
    expect([refused.refused, refused.says, refused.entries, refused.button.enabled]).toEqual(["gh is not logged in to GitHub, so Owlery cannot search GitHub: run `gh auth login` in a terminal, then search again", "", [], true]);
  });

  it("names under each entry of a GitHub source the count of its copies and each repository that holds one, says the count is of default branches the person can read, says a bound filled as that number or more, and says a failed count under each entry (rows 5 and 11)", () => {
    expect(usersLines("agentory/workflows/careful.json", USERS)).toEqual({ lines: ["2 copies on GitHub name this source, as GitHub's search of code finds them on the default branches you can read.", "In `ada/app`, `bo/site`."], failed: null });
    expect(usersLines("agentory/workflows/careful.json", { ...USERS, users: [{ file: "agentory/workflows/careful.json", repositories: ["ada/app"] }] }).lines).toEqual(["1 copy on GitHub names this source, as GitHub's search of code finds them on the default branches you can read.", "In `ada/app`."]);
    expect(usersLines("agentory/inspectors/pair.json", USERS)).toEqual({ lines: ["No copy on GitHub names this source, as GitHub's search of code finds them on the default branches you can read."], failed: null });
    expect(usersLines("agentory/workflows/careful.json", { ...USERS, cut: true }).lines[0]).toBe("2 or more copies on GitHub name this source, as GitHub's search of code finds them on the default branches you can read.");
    expect(usersLines("agentory/inspectors/pair.json", { ...USERS, users: [{ file: "agentory/inspectors/pair.json", repositories: ["ada/app"] }], cut: true }).lines[0]).toBe("1 or more copies on GitHub name this source, as GitHub's search of code finds them on the default branches you can read.");
    expect(usersLines("agentory/workflows/careful.json", { error: "GitHub allows 10 searches of code a minute, and they are spent until 14:03:07: list the source again after that" })).toEqual({ lines: [], failed: "GitHub allows 10 searches of code a minute, and they are spent until 14:03:07: list the source again after that" });
    expect(usersLines("agentory/workflows/careful.json", null)).toEqual({ lines: [], failed: null });
  });

  it("says of an entry whose module the repository's list of accepted inspectors leaves out that a work item is refused until the list names it, and of a list that does not read its sentence (row 6)", () => {
    expect(acceptedSays({ is: "left-out", module: "owl-chain" })).toBe("This repository's `Accepted inspectors` leaves out the inspector module `owl-chain`, so a work item whose workflow names it is refused until the list names it too.");
    expect(acceptedSays({ is: "unread", says: "`agentory/config.json` does not parse as JSON, so `Accepted inspectors` cannot be read" })).toBe("This repository's list of accepted inspectors does not read: `agentory/config.json` does not parse as JSON, so `Accepted inspectors` cannot be read.");
    expect([acceptedSays(null), acceptedSays(undefined)]).toEqual([null, null]);
  });

  it("lists a GitHub source's entries with their count and note, says while it counts and the time of a kept count, and offers each adoption as before (rows 5, 6 and 12)", () => {
    const counting = adoptionsDialog({ name: "p" }, { ...STATE, listing: LISTING, listingAsked: true, usersAsked: true });
    expect(counting.source.read).toBe(`Read \`${ADDRESS}\` at \`${C2}\`. Its owner on GitHub is \`octo-team\`. Counting the copies of its files on GitHub…`);
    const words = adoptionsDialog({ name: "p" }, { ...STATE, listing: LISTING, listingAsked: true, users: USERS });
    expect(words.source.read).toBe(`Read \`${ADDRESS}\` at \`${C2}\`. Its owner on GitHub is \`octo-team\`.`);
    expect(words.source.entries).toEqual([
      {
        title: "Workflow `careful`",
        lines: [...readLines(WORKFLOW_READ), "Adopted with its inspector module `pair`, from the same commit.", ...usersLines("agentory/workflows/careful.json", USERS).lines, acceptedSays({ is: "left-out", module: "pair" })],
        says: "",
        offer: { label: "Adopt…", offer: "adopt", address: ADDRESS, kind: "workflow", name: "careful" },
      },
      { title: "Inspector module `pair`", lines: [...readLines(MODULE_READ), ...usersLines("agentory/inspectors/pair.json", USERS).lines], says: "", offer: { label: "Adopt…", offer: "adopt", address: ADDRESS, kind: "inspector", name: "pair" } },
    ]);
    expect(adoptionsDialog({ name: "p" }, { ...STATE, listing: LISTING, listingAsked: true, users: { ...USERS, kept: true } }).source.read).toBe(`Read \`${ADDRESS}\` at \`${C2}\`. Its owner on GitHub is \`octo-team\`. GitHub counted these copies at 14:02:11, and Owlery shows that count again for a minute without asking GitHub.`);
    const failed = adoptionsDialog({ name: "p" }, { ...STATE, listing: LISTING, listingAsked: true, users: { error: "gh failed" } }).source.entries;
    expect(failed.map((entry) => [entry.failed, entry.offer?.label])).toEqual([["gh failed", "Adopt…"], ["gh failed", "Adopt…"]]);
  });

  it("says of a source at another address that who uses it is counted on GitHub alone, lists no count, and asks GitHub's count only of a GitHub source that holds a workflow or module (rows 4 and 5)", () => {
    expect([asksCount(LISTING), asksCount({ ...LISTING, owner: null }), asksCount({ ...LISTING, listed: [] })]).toEqual([true, false, false]);
    const words = adoptionsDialog({ name: "p" }, { ...STATE, listing: { ...LISTING, address: "file:///srv/flows", owner: null }, listingAsked: true });
    expect(words.source.read).toBe(`Read \`file:///srv/flows\` at \`${C2}\`. Who uses a source is counted on GitHub alone.`);
    expect(words.source.entries[1]?.lines).toEqual(readLines(MODULE_READ));
  });

  it("says whether the repository carries the mark, offers Mark for search… where it does not, shows what the press sets and sets nothing until the person confirms, and says a refused read or setting (row 7)", () => {
    expect(markWords(null, null)).toEqual({ says: "", refused: "", offer: null, confirm: null });
    expect(markWords({ mark: null }, null)).toEqual({ says: "", refused: "", offer: null, confirm: null });
    expect(markWords({ mark: { ...MARK, marked: true } }, null)).toEqual({ says: "GitHub's search finds this repository: `octo-team/project` carries the topic `owlery-workflow`.", refused: "", offer: null, confirm: null });
    const unmarked = "`octo-team/project` does not carry the topic `owlery-workflow`, so GitHub's search does not find it.";
    expect(markWords({ mark: MARK }, null)).toEqual({ says: unmarked, refused: "", offer: "Mark for search…", confirm: null });
    const confirm = { says: 'Owlery adds the topic `owlery-workflow` to `octo-team/project` on GitHub, with your gh. Each person who can read `octo-team/project` then finds it when they press "Search GitHub". Nothing is set until you press "Add the topic".', submit: { label: "Add the topic", enabled: true }, cancel: "Cancel" };
    expect(markWords({ mark: MARK }, "confirm")).toEqual({ says: unmarked, refused: "", offer: null, confirm });
    expect(markWords({ mark: MARK }, "setting")).toEqual({ says: unmarked, refused: "", offer: null, confirm: { ...confirm, submit: { label: "Add the topic", enabled: false } } });
    expect(markWords({ mark: MARK }, { error: "gh repo edit exited with 1: HTTP 403" })).toEqual({ says: unmarked, refused: "gh repo edit exited with 1: HTTP 403", offer: "Mark for search…", confirm: null });
    expect(markWords({ error: "no gh stands on the PATH of the login shell" }, null)).toEqual({ says: "", refused: "no gh stands on the PATH of the login shell", offer: null, confirm: null });
    expect(adoptionsDialog({ name: "p" }, { ...STATE, mark: { mark: MARK } }).own.mark).toEqual(markWords({ mark: MARK }, null));
  });

  it("says, where the daemon is of another build and refuses or leaves unanswered a call of GitHub, that sentence in the search part, turns Search GitHub off, and shows no count and no mark, while the listing stands (row 10)", () => {
    for (const older of [UNKNOWN_REQUEST_SAYS, NOT_ANSWERED_SAYS]) {
      // The state askUsers leaves once a GitHub listing answered: the count was asked.
      const words = adoptionsDialog({ name: "p" }, { ...STATE, mark: { error: older }, listing: LISTING, listingAsked: true, usersAsked: true, users: { error: older } });
      expect([words.search.refused, words.search.button.enabled]).toEqual([older, false]);
      expect(words.own.mark).toEqual({ says: "", refused: "", offer: null, confirm: null });
      expect(words.source.read).toBe(`Read \`${ADDRESS}\` at \`${C2}\`. Its owner on GitHub is \`octo-team\`.`);
      expect(words.source.entries.map((entry) => [entry.lines.some((line) => line.includes("copies on GitHub") || line.includes("copy on GitHub")), entry.failed ?? null, entry.offer?.label])).toEqual([[false, null, "Adopt…"], [false, null, "Adopt…"]]);
    }
  });
});
