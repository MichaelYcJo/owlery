// layer: logic
// What a role session may do (`src/daemon/role-grants.ts`): the answer to
// each permission request by its role's grant (`verdictOn`), what stops a
// role session's start, and the folders its file tools and its commands
// write in and are refused, by its grant. Each case lays out a
// work item's worktree, and the folders and links around it, under a
// temporary folder of its own, calls the rule with each request as a role
// session raises it, and reads the answer in the line the session is given:
// `allowed: <tool>` or `refused: <tool>: <reason>`. None starts a daemon, a
// session or git. The daemon's answer to a session's requests, end to end,
// stands in `daemon-role-sessions-grants.test.ts`, and a start refused and
// the places handed to the adapter in `daemon-role-sessions.test.ts`.
import { chmodSync, existsSync, mkdirSync, mkdtempSync, realpathSync, renameSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import type { FakeAsk } from "../src/daemon/adapters/fake";
import { checkRoleStart, commandPlaces, noGitFolderSays, refusedSources, verdictOn, writableFolder } from "../src/daemon/role-grants";
import { ROOT } from "../src/shared/protocol-repository";
import { ROLE_STAGES, type RoleStage } from "../src/shared/protocol-roles";
import { FRAMED, framerDirectory } from "./daemon-role-sessions-cases";

const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

/** A work item's worktree, by its real path, two folders under a temporary folder of the case's own, as a daemon's worktrees root holds it, with the README.md a repository's first commit holds. */
function worktreeOf(): { worktree: string } {
  const base = realpathSync(mkdtempSync(join(tmpdir(), "owlery-grants-")));
  cleanups.push(() => rmSync(base, { recursive: true, force: true }));
  const worktree = join(base, "worktrees", "asked-in");
  mkdirSync(worktree, { recursive: true });
  writeFileSync(join(worktree, "README.md"), "# Asked in\n");
  return { worktree };
}

/** What a session of `role` that works in `worktree`, whose writes may land in `writable`, is answered for each request, one line each, as the fake adapter writes them (`adapters/fake.ts#FakeAsk`). */
function answersOf(role: RoleStage, asks: readonly FakeAsk[], worktree: string, writable: string): string[] {
  return asks.map((ask) => {
    const verdict = verdictOn(role, { action: ask.action, path: ask.path }, worktree, writable);
    return verdict.answer === "allow" ? `allowed: ${ask.tool}` : `refused: ${ask.tool}: ${verdict.reason}`;
  });
}

describe("a role session's permission requests", () => {
  const SHELL: FakeAsk = { tool: "Bash", action: "run", path: null, text: "printf x >> README.md" };
  const CRAFTER = { role: "crafter", stage: "fix-pass" } as const;
  const OUTSIDE = (role: string, path: string) => `Owlery lets the ${role} write only inside the work item's worktree, and ${path} is outside it. Do not work around it: say in your report which step needed the write.`;
  const NO_WRITE = (role: string) => `Owlery gives the ${role} no call that writes a file. Do not work around it: say in your report which step needed the write.`;
  const NO_COMMAND = (role: string) => `Owlery gives the ${role} no command that asks for permission. Do not work around it: say in your report which step needed the command.`;
  const NO_CALL = (role: string) => `Owlery's rule for the ${role} does not allow this call. Do not work around it: say in your report which step needed it.`;

  it("answers a crafter's request by its grant: a write inside the worktree and a command are allowed, and a write anywhere else and every other call are refused with the reason", () => {
    const held = { asks: [] as FakeAsk[] };
    const { worktree } = worktreeOf();
    const outside = join(worktree, "..", "..", "outside");
    mkdirSync(outside);
    mkdirSync(join(worktree, "src"));
    symlinkSync(outside, join(worktree, "link"));
    symlinkSync(join(outside, "not-there.txt"), join(worktree, "dangling"));
    symlinkSync(join(worktree, "src"), join(worktree, "inner"));
    symlinkSync(join(worktree, "src"), join(outside, "in"));
    mkdirSync(join(worktree, "~"));
    mkdirSync(join(worktree, "deep", "er"), { recursive: true });
    symlinkSync(outside, join(worktree, "deep", "out"));
    symlinkSync(join(worktree, "deep", "er"), join(worktree, "hop"));
    symlinkSync(outside, join(worktree, " out"));
    // A link out under five folders of 200-character names: the path to it is longer than the system reads, as the worktree's own and as the text read from the worktree. No call can make a path that long whole, so the lower three folders are made beside the worktree and moved under the upper two.
    const names = ["a", "b", "c", "d", "e"].map((letter) => letter.repeat(200));
    const lower = join(outside, "..", "lower");
    mkdirSync(join(lower, ...names.slice(2)), { recursive: true });
    symlinkSync(outside, join(lower, ...names.slice(2), "link"));
    mkdirSync(join(worktree, names[0]!, names[1]!), { recursive: true });
    renameSync(join(lower, names[2]!), join(worktree, names[0]!, names[1]!, names[2]!));
    const deep = `${names.join("/")}/link/a.txt`;
    // A link out in a folder that cannot be searched, so nothing reads the link.
    mkdirSync(join(worktree, "closed"));
    symlinkSync(outside, join(worktree, "closed", "link"));
    chmodSync(join(worktree, "closed"), 0o600);
    // The case's folders are removed by their whole paths, so the long path is made short and the closed folder opened first.
    cleanups.push(() => {
      renameSync(join(worktree, names[0]!, names[1]!, names[2]!), join(lower, names[2]!));
      chmodSync(join(worktree, "closed"), 0o700);
    });
    const write = (path: string | null): FakeAsk => ({ tool: "Write", action: "write", path, text: path ?? "{}" });
    held.asks = [
      // Inside: a path of the worktree, a relative one, a file and a folder that are not there yet, a link that stays inside, a `..` in the part that is there, a link outside that points in, a folder of the worktree named `~`, and a path with a space before it that is inside with the space and without.
      write(join(worktree, "README.md")),
      write("src/new.ts"),
      write(join(worktree, "new-folder", "deep", "new.ts")),
      write("inner/new.ts"),
      { tool: "Edit", action: "write", path: "src/../README.md", text: "src/../README.md" },
      write(`${outside}/in/new.ts`),
      write("./~/a.txt"),
      write(" src/new.ts"),
      // Outside: another folder, a way out through `..`, the folder above, through a link, through a link and back, through a link whose target is not there, a folder whose name opens with the worktree's, the bundle's, and a write that names no file.
      write(join(outside, "a.txt")),
      write("../outside.txt"),
      write(".."),
      write("link/a.txt"),
      write("link/../b.txt"),
      write("dangling"),
      write(`${worktree}-2/a.txt`),
      write("/app/dist/bundle/skills/core/SKILL.md"),
      // Outside by one reading of several, each path written as text because `join` would settle its `..`: a `..` in the part that is not there, which climbs back to a link that leads out, relative and whole; the same after a link that stays inside, where neither reading follows the link the `..` reaches once the missing folder is made; a `..` after a link outside that points in, which the text settles to the link's own folder; a home folder as `~` names it, the person's and another's, with a space before it too; a path a space hides the root of; a link whose name opens with a space; and a path cut at a null character, which names the link.
      write("missing/../link/a.txt"),
      write(`${worktree}/missing/../link/a.txt`),
      write("hop/missing/../../out/a.txt"),
      write(`${outside}/in/../c.txt`),
      write("~/a.txt"),
      write("~"),
      write("~other/a.txt"),
      write(" ~/a.txt"),
      write(` ${outside}/a.txt`),
      write(" out/a.txt"),
      write("link\u0000/a.txt"),
      // Outside because the system cannot read a part of the path, so no link past that part is read: a link out under folders deeper than the system reads a path, as text and whole; a link out in a folder that cannot be searched; a file named as a folder; and a path inside the worktree written longer than the system reads.
      write(deep),
      write(`${worktree}/${deep}`),
      write("closed/link/a.txt"),
      write("README.md/a.txt"),
      write(`${"./".repeat(600)}src/new.ts`),
      write(null),
      SHELL,
      { tool: "Read", action: "read", path: "/etc/hosts", text: "/etc/hosts" },
      { tool: "WebFetch", action: "other", path: null, text: "{}" },
    ];
    expect(answersOf(CRAFTER, held.asks, worktree, worktree)).toEqual([
      "allowed: Write",
      "allowed: Write",
      "allowed: Write",
      "allowed: Write",
      "allowed: Edit",
      "allowed: Write",
      "allowed: Write",
      "allowed: Write",
      `refused: Write: ${OUTSIDE("crafter", join(outside, "a.txt"))}`,
      `refused: Write: ${OUTSIDE("crafter", "../outside.txt")}`,
      `refused: Write: ${OUTSIDE("crafter", "..")}`,
      `refused: Write: ${OUTSIDE("crafter", "link/a.txt")}`,
      `refused: Write: ${OUTSIDE("crafter", "link/../b.txt")}`,
      `refused: Write: ${OUTSIDE("crafter", "dangling")}`,
      `refused: Write: ${OUTSIDE("crafter", `${worktree}-2/a.txt`)}`,
      `refused: Write: ${OUTSIDE("crafter", "/app/dist/bundle/skills/core/SKILL.md")}`,
      `refused: Write: ${OUTSIDE("crafter", "missing/../link/a.txt")}`,
      `refused: Write: ${OUTSIDE("crafter", `${worktree}/missing/../link/a.txt`)}`,
      `refused: Write: ${OUTSIDE("crafter", "hop/missing/../../out/a.txt")}`,
      `refused: Write: ${OUTSIDE("crafter", `${outside}/in/../c.txt`)}`,
      `refused: Write: ${OUTSIDE("crafter", "~/a.txt")}`,
      `refused: Write: ${OUTSIDE("crafter", "~")}`,
      `refused: Write: ${OUTSIDE("crafter", "~other/a.txt")}`,
      `refused: Write: ${OUTSIDE("crafter", " ~/a.txt")}`,
      `refused: Write: ${OUTSIDE("crafter", ` ${outside}/a.txt`)}`,
      `refused: Write: ${OUTSIDE("crafter", " out/a.txt")}`,
      `refused: Write: ${OUTSIDE("crafter", "link\u0000/a.txt")}`,
      `refused: Write: ${OUTSIDE("crafter", deep)}`,
      `refused: Write: ${OUTSIDE("crafter", `${worktree}/${deep}`)}`,
      `refused: Write: ${OUTSIDE("crafter", "closed/link/a.txt")}`,
      `refused: Write: ${OUTSIDE("crafter", "README.md/a.txt")}`,
      `refused: Write: ${OUTSIDE("crafter", `${"./".repeat(600)}src/new.ts`)}`,
      `refused: Write: ${NO_CALL("crafter")}`,
      "allowed: Bash",
      `refused: Read: ${NO_CALL("crafter")}`,
      `refused: WebFetch: ${NO_CALL("crafter")}`,
    ]);
  });

  it("refuses a crafter's write inside the worktree whose path holds a part named .git or .gitattributes, whatever its case, under the rule outside-worktree, and allows git's other files with no read of the frame (scenarios 1 and 2 of #460)", () => {
    const GIT_IN_WORKTREE = (path: string) =>
      `Owlery lets the crafter write no part named .git or .gitattributes in the work item's worktree, whatever its case: git reads a .git as a repository's own, whose config runs a command for every git run there, and a .gitattributes chooses which driver of the person's git config runs on a file, each outside the sandbox. ${path} holds one. Do not work around it: say in your report which step needed the write.`;
    const held = { asks: [] as FakeAsk[] };
    const { worktree } = worktreeOf();
    const write = (path: string): FakeAsk => ({ tool: "Write", action: "write", path, text: path });
    held.asks = [
      // Refused as a `.git`: the worktree's own `.git` file, which names the repository's git folder to every git run in the worktree, a nested repository's config, in capitals, and with a code point HFS+ ignores.
      write(join(worktree, ".git")),
      write("sub/.git/config"),
      write("sub/.GIT/config"),
      write(".g\u200cit/config"),
      // Refused as a `.gitattributes`, which chooses the driver git runs on a file: at the top, deeper in mixed case, with a code point HFS+ ignores, and with a long s (U+017F), which APFS reads as `s` and a lower case alone keeps.
      write(".gitattributes"),
      write("sub/.GitAttributes"),
      write(".gitattr\u200cibutes"),
      write(".gitattribute\u017f"),
      // Allowed: git's files that choose no program the daemon's git runs, and names that hold git but are neither of the two.
      write(".gitignore"),
      write(".gitmodules"),
      write(".github/workflows/check.yml"),
      write("test/.git-keep"),
      write("docs/gitattributes.md"),
    ];
    const answers = answersOf(CRAFTER, held.asks, worktree, worktree);
    expect(answers.slice(0, 4)).toEqual([
      `refused: Write: ${GIT_IN_WORKTREE(join(worktree, ".git"))}`,
      `refused: Write: ${GIT_IN_WORKTREE("sub/.git/config")}`,
      `refused: Write: ${GIT_IN_WORKTREE("sub/.GIT/config")}`,
      `refused: Write: ${GIT_IN_WORKTREE(".g\u200cit/config")}`,
    ]);
    expect(answers.slice(4, 8)).toEqual([`refused: Write: ${GIT_IN_WORKTREE(".gitattributes")}`, `refused: Write: ${GIT_IN_WORKTREE("sub/.GitAttributes")}`, `refused: Write: ${GIT_IN_WORKTREE(".gitattr\u200cibutes")}`, `refused: Write: ${GIT_IN_WORKTREE(".gitattribute\u017f")}`]);
    expect(answers.slice(8)).toEqual(["allowed: Write", "allowed: Write", "allowed: Write", "allowed: Write", "allowed: Write"]);
    // The rule that refused is named `outside-worktree`, which a row of the work item's refusals carries.
    expect(verdictOn(CRAFTER, { action: "write", path: join(worktree, ".git") }, worktree, worktree)).toEqual({ answer: "refuse", rule: "outside-worktree", reason: GIT_IN_WORKTREE(join(worktree, ".git")) });
    // A link inside the worktree to a `.git` folder there is followed: the write lands in git's folder, whatever its text names.
    mkdirSync(join(worktree, "nested", ".git", "hooks"), { recursive: true });
    symlinkSync(join(worktree, "nested", ".git"), join(worktree, "notes"));
    expect(verdictOn(CRAFTER, { action: "write", path: "notes/config" }, worktree, worktree)).toEqual({ answer: "refuse", rule: "outside-worktree", reason: GIT_IN_WORKTREE("notes/config") });
    // A `.git` that is a link to another folder of the worktree is read by its text: git reads the folder it leads to as the repository's.
    mkdirSync(join(worktree, "plain"));
    mkdirSync(join(worktree, "deep"));
    symlinkSync(join(worktree, "plain"), join(worktree, "deep", ".git"));
    expect(verdictOn(CRAFTER, { action: "write", path: "deep/.git/config" }, worktree, worktree)).toEqual({ answer: "refuse", rule: "outside-worktree", reason: GIT_IN_WORKTREE("deep/.git/config") });
    // A `..` after a link that leads into git's folder is taken from where the link points, as the system takes it.
    symlinkSync(join(worktree, "nested", ".git", "hooks"), join(worktree, "hooks"));
    expect(verdictOn(CRAFTER, { action: "write", path: "hooks/../x" }, worktree, worktree)).toEqual({ answer: "refuse", rule: "outside-worktree", reason: GIT_IN_WORKTREE("hooks/../x") });
  });

  it.each([
    ["proofer", { role: "proofer", stage: "round" }],
    ["inspector", { role: "inspector", stage: "inspection" }],
  ] as const)("allows a %s's command, which the sandbox bounds to its scratch folder, and refuses its write inside the worktree and every other call, with a reason that names the role and says to name the step in the report (scenario 5 of #127)", (name, role) => {
    const held = { asks: [] as FakeAsk[] };
    const workItem = worktreeOf();
    held.asks = [{ tool: "Edit", action: "write", path: join(workItem.worktree, "README.md"), text: "README.md" }, SHELL, { tool: "Read", action: "read", path: "/etc/hosts", text: "/etc/hosts" }, { tool: "WebFetch", action: "other", path: null, text: "{}" }];
    const answers = answersOf(role, held.asks, workItem.worktree, workItem.worktree);
    expect(answers).toEqual([`refused: Edit: ${NO_WRITE(name)}`, "allowed: Bash", `refused: Read: ${NO_CALL(name)}`, `refused: WebFetch: ${NO_CALL(name)}`]);
    for (const answer of answers.filter((line) => line.startsWith("refused: "))) expect(answer).toMatch(/Do not work around it: say in your report which step needed /);
  });

  describe("of a framer, whose file tools write in the frame/ folder of the work item's directory alone (scenario 3 of #52)", () => {
    const FRAMER = { role: "framer", stage: "frame" } as const;
    const NAME = FRAMED;
    /** A work item's worktree that holds its directory (`daemon-role-sessions-cases.ts#framerDirectory`), and no `frame/` folder yet. */
    function framed() {
      const { worktree } = worktreeOf();
      const directory = framerDirectory(worktree);
      return { worktree, directory, frame: join(directory, "frame") };
    }
    const write = (path: string | null): FakeAsk => ({ tool: "Write", action: "write", path, text: path ?? "{}" });
    const OUTSIDE_FRAME = (frame: string, path: string) => `Owlery lets the framer write only inside the frame/ folder of the work item's directory, ${frame}, and ${path} is outside it. Do not work around it: say in your report which step needed the write.`;
    const GIT_IN_FRAME = (frame: string, path: string) => `Owlery lets the framer write no file of git's in the frame/ folder of the work item's directory, ${frame}: no part of the path there may be named .git or open with it, as .gitignore and .gitattributes do, and ${path} holds one. Do not work around it: say in your report which step needed the write.`;

    it("allows a write inside the folder, which need not stand yet, and a command; refuses a write anywhere else, a source file of the worktree and the work item's own routing among them, under the rule outside-frame, and every other call", () => {
      const held = { asks: [] as FakeAsk[] };
      const { worktree, directory, frame } = framed();
      mkdirSync(join(worktree, "src"));
      held.asks = [
        // Inside: the design by its whole path, the plan by its path from the worktree, where the session works, and a file in a folder of the frame that is not there yet.
        write(join(frame, "design.md")),
        write(`${ROOT}/threads/${NAME}/frame/plan.md`),
        write(join(frame, "notes", "keep-1.txt")),
        // Outside: a `..` through the folder while it is not there, which no reading places, as for every grant;
        write(`${frame}/../frame/questions.md`),
        // a source file of the worktree, by its whole path and from the worktree, a name of the frame's read from the worktree, the routing, by its path and by a `..` out of the folder, a folder whose name opens with the folder's, the work item's directory itself, and a write that names no file.
        write(join(worktree, "src", "a.ts")),
        write("README.md"),
        write("design.md"),
        write(join(directory, "routing.md")),
        write(`${frame}/../routing.md`),
        write(`${frame}-2/design.md`),
        write(directory),
        write(null),
        SHELL,
        { tool: "Read", action: "read", path: "/etc/hosts", text: "/etc/hosts" },
        { tool: "WebFetch", action: "other", path: null, text: "{}" },
      ];
      expect(answersOf(FRAMER, held.asks, worktree, frame)).toEqual([
        "allowed: Write",
        "allowed: Write",
        "allowed: Write",
        `refused: Write: ${OUTSIDE_FRAME(frame, `${frame}/../frame/questions.md`)}`,
        `refused: Write: ${OUTSIDE_FRAME(frame, join(worktree, "src", "a.ts"))}`,
        `refused: Write: ${OUTSIDE_FRAME(frame, "README.md")}`,
        `refused: Write: ${OUTSIDE_FRAME(frame, "design.md")}`,
        `refused: Write: ${OUTSIDE_FRAME(frame, join(directory, "routing.md"))}`,
        `refused: Write: ${OUTSIDE_FRAME(frame, `${frame}/../routing.md`)}`,
        `refused: Write: ${OUTSIDE_FRAME(frame, `${frame}-2/design.md`)}`,
        `refused: Write: ${OUTSIDE_FRAME(frame, directory)}`,
        `refused: Write: ${NO_CALL("framer")}`,
        "allowed: Bash",
        `refused: Read: ${NO_CALL("framer")}`,
        `refused: WebFetch: ${NO_CALL("framer")}`,
      ]);
      // The rule that refused a write outside the folder is named `outside-frame`, which a row of the work item's refusals carries.
      expect(verdictOn(FRAMER, { action: "write", path: "README.md" }, worktree, frame)).toEqual({ answer: "refuse", rule: "outside-frame", reason: OUTSIDE_FRAME(frame, "README.md") });
      // A crafter, whose grant writes the worktree, is allowed the same write, `README.md`.
      expect(verdictOn({ role: "crafter", stage: "fix-pass" }, { action: "write", path: "README.md" }, worktree, worktree)).toEqual({ answer: "allow" });
    });

    it("refuses a write inside the folder whose path holds a part named .git or opening with it, under the rule outside-frame, and allows a name that holds git elsewhere (round 1#3 of #52)", () => {
      const held = { asks: [] as FakeAsk[] };
      const { worktree, frame } = framed();
      held.asks = [
        // Refused: a nested repository's config, whose `core.fsmonitor` runs for every git run in the folder, git's rules for the folder, a `.git` deeper in the frame read from the worktree and in capitals, and one with a code point HFS+ ignores.
        write(join(frame, ".git", "config")),
        write(join(frame, ".gitignore")),
        write(join(frame, ".gitattributes")),
        write(`${ROOT}/threads/${NAME}/frame/notes/.GIT/config`),
        write(join(frame, ".g\u200cit", "config")),
        // Allowed: names that hold git but do not open with `.git`.
        write(join(frame, "git-notes.md")),
        write(join(frame, "figures", "a.git.png")),
      ];
      expect(answersOf(FRAMER, held.asks, worktree, frame)).toEqual([
        `refused: Write: ${GIT_IN_FRAME(frame, join(frame, ".git", "config"))}`,
        `refused: Write: ${GIT_IN_FRAME(frame, join(frame, ".gitignore"))}`,
        `refused: Write: ${GIT_IN_FRAME(frame, join(frame, ".gitattributes"))}`,
        `refused: Write: ${GIT_IN_FRAME(frame, `${ROOT}/threads/${NAME}/frame/notes/.GIT/config`)}`,
        `refused: Write: ${GIT_IN_FRAME(frame, join(frame, ".g\u200cit", "config"))}`,
        "allowed: Write",
        "allowed: Write",
      ]);
      expect(verdictOn(FRAMER, { action: "write", path: join(frame, ".git", "config") }, worktree, frame)).toEqual({ answer: "refuse", rule: "outside-frame", reason: GIT_IN_FRAME(frame, join(frame, ".git", "config")) });
      // A link inside the folder that a person made to a `.git` folder there is followed: the write lands in git's folder, whatever its text names.
      mkdirSync(join(frame, ".git"), { recursive: true });
      symlinkSync(join(frame, ".git"), join(frame, "notes"));
      expect(verdictOn(FRAMER, { action: "write", path: join(frame, "notes", "config") }, worktree, frame)).toEqual({ answer: "refuse", rule: "outside-frame", reason: GIT_IN_FRAME(frame, join(frame, "notes", "config")) });
      // A `.git` that is a link to another folder of the frame is read by its text: git reads the folder it leads to as the repository's.
      mkdirSync(join(frame, "sub"));
      mkdirSync(join(frame, "deep"));
      symlinkSync(join(frame, "sub"), join(frame, "deep", ".git"));
      expect(verdictOn(FRAMER, { action: "write", path: join(frame, "deep", ".git", "config") }, worktree, frame)).toEqual({ answer: "refuse", rule: "outside-frame", reason: GIT_IN_FRAME(frame, join(frame, "deep", ".git", "config")) });
      // A `..` after a link that leads into git's folder is taken from where the link points, as the system takes it.
      mkdirSync(join(frame, ".git", "hooks"));
      symlinkSync(join(frame, ".git", "hooks"), join(frame, "hooks"));
      expect(verdictOn(FRAMER, { action: "write", path: `${join(frame, "hooks")}/../x` }, worktree, frame)).toEqual({ answer: "refuse", rule: "outside-frame", reason: GIT_IN_FRAME(frame, `${join(frame, "hooks")}/../x`) });
    });

    it("refuses every write where the folder is a link that leads elsewhere, into the worktree's sources among them", () => {
      const held = { asks: [] as FakeAsk[] };
      const { worktree, frame } = framed();
      mkdirSync(join(worktree, "src"));
      symlinkSync(join(worktree, "src"), frame);
      held.asks = [write(join(frame, "design.md")), write(join(worktree, "src", "design.md"))];
      expect(answersOf(FRAMER, held.asks, worktree, frame)).toEqual([`refused: Write: ${OUTSIDE_FRAME(frame, join(frame, "design.md"))}`, `refused: Write: ${OUTSIDE_FRAME(frame, join(worktree, "src", "design.md"))}`]);
    });
  });

  it("refuses every request of the orchestrator, a write inside the worktree and a command among them, with a reason that names the role and says to name the step in the report (scenario 5 of #127)", () => {
    const held = { asks: [] as FakeAsk[] };
    const workItem = worktreeOf();
    held.asks = [{ tool: "Edit", action: "write", path: join(workItem.worktree, "README.md"), text: "README.md" }, SHELL, { tool: "Read", action: "read", path: "/etc/hosts", text: "/etc/hosts" }, { tool: "WebFetch", action: "other", path: null, text: "{}" }];
    const answers = answersOf({ role: "orchestrator", stage: "judgment" }, held.asks, workItem.worktree, workItem.worktree);
    expect(answers).toEqual([`refused: Edit: ${NO_WRITE("orchestrator")}`, `refused: Bash: ${NO_COMMAND("orchestrator")}`, `refused: Read: ${NO_CALL("orchestrator")}`, `refused: WebFetch: ${NO_CALL("orchestrator")}`]);
    for (const answer of answers) expect(answer).toMatch(/Do not work around it: say in your report which step needed /);
  });
});

describe("what stops a role session's start, and the folders its tools and commands write in", () => {
  const PROOFER = { role: "proofer", stage: "round" } as const;
  const BOTH = ["role-tools", "permission-requests"] as const;
  /** The sentence a start is refused with, or undefined where it goes on. */
  const refused = (prompt: string, features: readonly string[]): unknown => {
    try {
      checkRoleStart(prompt, { name: "fake", features }, BOTH);
      return undefined;
    } catch (error) {
      return error instanceof Error ? error.message : String(error);
    }
  };

  it("lets a start with a prompt go on through an adapter that declares both features, among others", () => {
    expect(refused("Q", ["accounts", "role-tools", "permission-requests"])).toBeUndefined();
    expect(refused(" Q ", BOTH)).toBeUndefined();
  });

  it("refuses a prompt of white space alone before the adapter's features", () => {
    for (const prompt of ["", " \n\t"]) expect(refused(prompt, []), JSON.stringify(prompt)).toBe("asking needs a work item and a prompt");
  });

  it("refuses an adapter that declares less than a role needs, naming it and each feature it lacks in the order needed", () => {
    expect(refused("Q", ["role-tools"])).toBe("the fake adapter cannot launch a role: it does not declare permission-requests");
    expect(refused("Q", ["permission-requests"])).toBe("the fake adapter cannot launch a role: it does not declare role-tools");
    expect(refused("Q", [])).toBe("the fake adapter cannot launch a role: it does not declare role-tools and permission-requests");
  });

  it("gives a framer the frame/ folder of the work item's directory, read for it alone, and every other role the worktree", () => {
    const read: string[] = [];
    const directoryOf = (): string | null => {
      read.push("directory");
      return "/w/four/.agentory/threads/1-x";
    };
    expect(writableFolder({ role: "framer", stage: "frame" }, "/w/four", directoryOf)).toBe(join("/w/four/.agentory/threads/1-x", "frame"));
    expect(read).toEqual(["directory"]);
    for (const role of ROLE_STAGES.filter((pair) => pair.role !== "framer")) expect(writableFolder(role, "/w/four", directoryOf), role.role).toBe("/w/four");
    expect(read).toEqual(["directory"]);
  });

  it("gives a framer no folder where the worktree holds no directory for the branch", () => {
    expect(writableFolder({ role: "framer", stage: "frame" }, "/w/four", () => null)).toBeNull();
  });

  /** The places each role's commands are given, with how many scratch folders were made. */
  const placed = (role: RoleStage): { places: unknown; made: number } => {
    let made = 0;
    const places = commandPlaces(role, { worktree: "/w/four", gitFolder: "/r/.git", gitDirectory: "/r/.git/worktrees/four", unread: ["/run"], configured: [] }, () => {
      made += 1;
      return "/run/scratch/1-a";
    });
    return { places, made };
  };

  it("gives a crafter's commands the worktree, the git folder and a scratch folder, at a build and at a fix pass", () => {
    for (const stage of ["build", "fix-pass"] as const) expect(placed({ role: "crafter", stage })).toEqual({ places: { commands: { write: ["/w/four", "/r/.git", "/run/scratch/1-a"], refuse: expect.any(Array) as string[], unread: ["/run"] }, scratch: "/run/scratch/1-a" }, made: 1 });
  });

  /** Whether a crafter's commands are refused a path: a refused place is it or stands above it, with a `**` part read as any folders between, or none, as the sandbox of Claude Code 2.1.341 read it. */
  const refusedToCrafter = (path: string): boolean => {
    const { commands } = commandPlaces({ role: "crafter", stage: "build" }, { worktree: "/w/four", gitFolder: "/r/.git", gitDirectory: "/r/.git/worktrees/four", unread: [], configured: [] }, () => "/run/scratch/1-a");
    const literal = (part: string): string => part.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&");
    return commands.refuse.some((place) => new RegExp(`^${place.split("/**/").map(literal).join("/(?:.*/)?")}(?:/|$)`, "u").test(path));
  };
  const OWN = "/r/.git/worktrees/four";

  it("refuses a crafter's commands each place that decides what git runs in the worktree, whether or not it stands: its pointer, its git directory's and the git folder's control files, and what Owlery takes its own judgment of the route by (#470, A1, A3; #2037 S17)", () => {
    const places = ["/w/four/.git", ...["commondir", "gitdir", "config.worktree", "owlery-route-judgment.json"].map((name) => `${OWN}/${name}`), ...["hooks/pre-commit", "config", "info/attributes", "info/grafts", "objects/info/alternates", "config.worktree", "commondir", "owlery-route-judgment.json"].map((name) => `/r/.git/${name}`)];
    expect(places.filter((path) => !refusedToCrafter(path))).toEqual([]);
  });

  it("refuses them the worktree's own places by their whole paths too, so those hold under a sandbox that reads no pattern (#470, A1)", () => {
    const { commands } = commandPlaces({ role: "crafter", stage: "build" }, { worktree: "/w/four", gitFolder: "/r/.git", gitDirectory: OWN, unread: [], configured: [] }, () => "/run/scratch/1-a");
    expect(commands.refuse).toEqual(expect.arrayContaining(["/w/four/.git", `${OWN}/commondir`, `${OWN}/gitdir`, `${OWN}/config.worktree`, `${OWN}/owlery-route-judgment.json`]));
  });

  it("refuses them those of a submodule and of one inside it, a `.git` that would make a folder a repository, and those of the repository's own checkout and of another work item's worktree (#470, A0)", () => {
    const control = ["config", "hooks/post-commit", "config.worktree", "commondir", "gitdir", "info/attributes"];
    const places = [
      ...["/w/four/lib/.git", "/w/four/lib/inner/.git", "/w/four/new/.git", "/w/four/new/.git/config"],
      ...[`${OWN}/modules/lib`, `${OWN}/modules/lib/modules/inner`, `${OWN}/modules/a/name/in/folders`].flatMap((folder) => control.map((name) => `${folder}/${name}`)),
      ...["/r/.git/modules/lib/config", "/r/.git/modules/lib"],
      ...["commondir", "gitdir", "config.worktree", "owlery-route-judgment.json"].map((name) => `/r/.git/worktrees/five/${name}`),
    ];
    expect(places.filter((path) => !refusedToCrafter(path))).toEqual([]);
  });

  /** A worktree, and the main checkout and the git folder of its repository, all standing, and what a crafter's commands are refused there for the files git's configuration comes from, past the places they always are. */
  const configuredIn = () => {
    const { worktree } = worktreeOf();
    const main = join(worktree, "..", "..", "main");
    const gitFolder = join(main, ".git");
    const own = join(gitFolder, "worktrees", "asked-in");
    mkdirSync(own, { recursive: true });
    const refused = (...configured: string[]): string[] => {
      const places = (files: string[]): string[] => commandPlaces({ role: "crafter", stage: "build" }, { worktree, gitFolder, gitDirectory: own, unread: [], configured: refusedSources(files.map((file) => ({ file, setting: null, whole: false })), { worktree, gitFolder }) }, () => "/run/scratch/1-a").commands.refuse;
      const before = places([]);
      expect(places(configured).slice(0, before.length)).toEqual(before);
      return places(configured).slice(before.length);
    };
    return { worktree, main, gitFolder, refused };
  };

  it("refuses a crafter's commands each file git's configuration comes from or would include, by its own name and by where a link of that name leads, whether or not it stands, in the git folder and in the worktree, and no such file elsewhere and no folder one names (S48 of #314)", () => {
    const { worktree, main, gitFolder, refused } = configuredIn();
    for (const folder of ["worktrees/five", "team"]) mkdirSync(join(gitFolder, folder), { recursive: true });
    for (const file of [join(gitFolder, "config"), join(gitFolder, "team", "stands"), join(gitFolder, "led"), join(main, "of-the-checkout")]) writeFileSync(file, "");
    symlinkSync("led", join(gitFolder, "link"));
    const git = (path: string): string => join(gitFolder, path);
    expect(refused(git("team/stands"), git("team/none"), git("none"), join(worktree, "tree.cfg"))).toEqual([git("team/stands"), git("team/none"), git("none"), join(worktree, "tree.cfg")]);
    expect(refused(git("link"))).toEqual([git("link"), git("led")]);
    // A command could move a folder that holds the file to a folder that does not stand, so that folder is refused.
    expect(refused(git("new/deep/none"), git("new/other"))).toEqual([git("new")]);
    // The configuration and a worktree's own are refused already, no command writes the main checkout or the home, and git reads no setting from a folder.
    expect(refused(git("config"), git("worktrees/five/config.worktree"), join(main, "of-the-checkout"), join(main, "none"), "/home/person/.gitconfig", gitFolder, git("team"))).toEqual([]);
  });

  // Each row lays out links in the git folder, each a name there with where it leads, names an included file, and gives the places a command would change to have git find another file there.
  it.each<[string, Record<string, string>, string, string[]]>([
    ["a link to a folder", { team: "real" }, "team/x", ["team", "real/x"]],
    ["a link to a link", { a: "b", b: "c" }, "a", ["a", "b", "c"]],
    ["a link to a file that does not stand", { l: "target" }, "l", ["l", "target"]],
    ["a link to one in a folder that does not stand", { l: "new/deep/target" }, "l", ["l", "new"]],
    ["a link into the main checkout, where no command writes", { team: "../tools/git" }, "team/x", ["team"]],
    ["a link to a link in the main checkout that leads back", { team: "../tools/back" }, "team/x", ["team", "real/x"]],
    ["a link the way goes up again from, and the folder it leads to", { team: "real/deep" }, "team/../x", ["team", "real/deep/.owlery-holds-this-folder", "real/x"]],
    ["a folder the way goes into and out of again, which is held by a name in it", {}, "real/deep/../x", ["real/deep/.owlery-holds-this-folder", "real/x"]],
    ["two folders the way goes out of again, to the git folder, which no name holds", {}, "real/deep/../../y", ["real/deep/.owlery-holds-this-folder", "real/.owlery-holds-this-folder", "y"]],
    ["a link to the git folder itself, which is not refused", { self: "." }, "self/real/x", ["self", "real/x"]],
    ["a link to a folder and no file below it", { team: "real" }, "team", ["team"]],
    ["links in a cycle", { round: "about", about: "round" }, "round/x", ["round", "about"]],
    ["no link, but a file named as a folder", {}, "real/x/y", ["real/x/y"]],
    ["no link, but a name longer than the system reads", {}, "x".repeat(300), []],
  ])("refuses a crafter's commands each link on the way to a file git's configuration includes, at the link's own place, with what the way ends at: %s (#2207, #2086)", (_, links, included, places) => {
    const { worktree, main, gitFolder, refused } = configuredIn();
    for (const folder of [join(gitFolder, "real", "deep"), join(main, "tools", "git")]) mkdirSync(folder, { recursive: true });
    writeFileSync(join(gitFolder, "real", "x"), "");
    symlinkSync(join(gitFolder, "real"), join(main, "tools", "back"));
    for (const [name, leads] of Object.entries(links)) symlinkSync(leads, join(gitFolder, name));
    // As git and the daemon write it: a `..` in it is not settled in the text.
    expect(refused(`${gitFolder}/${included}`)).toEqual(places.map((place) => join(gitFolder, place)));
    symlinkSync(gitFolder, join(worktree, "of-the-tree"));
    expect(refused(`${worktree}/of-the-tree/${included}`)).toEqual([join(worktree, "of-the-tree"), ...places.map((place) => join(gitFolder, place))]);
  });

  it("refuses them a folder of hooks that git's configuration names whole, where it stands and where it does not, and no folder above a file that stands in its place, and not the git folder itself (S42 of #2086)", () => {
    const { worktree, gitFolder } = configuredIn();
    mkdirSync(join(gitFolder, "ours"));
    writeFileSync(join(gitFolder, "a-file"), "");
    symlinkSync("ours", join(gitFolder, "led"));
    const whole = (file: string): string[] => refusedSources([{ file: join(gitFolder, file), setting: "core.hookspath", whole: true }], { worktree, gitFolder }).map(({ place }) => place.slice(gitFolder.length + 1));
    expect(["ours", "led", "none", "a-file", "."].map(whole)).toEqual([["ours"], ["led", "ours"], ["none"], ["a-file"], []]);
  });

  it("gives a name that a shell fills in no place, nor one that git writes itself, while an included file of such a name keeps its own, and hands the commands' sandbox no entry with a letter it reads as any (S42 of #2086)", () => {
    const { worktree, gitFolder, refused } = configuredIn();
    for (const folder of ["refs", "tools[1]"]) mkdirSync(join(gitFolder, folder));
    for (const file of ["packed-refs", "refs/tags", "tools[1]/clean", "st*r"]) writeFileSync(join(gitFolder, file), "");
    const named = (setting: string | null, ...files: string[]): string[] => refusedSources(files.map((file) => ({ file: join(gitFolder, file), setting, whole: false })), { worktree, gitFolder }).map(({ place }) => place.slice(gitFolder.length + 1));
    expect(named("alias.x", "*", "??", "[a-z]x", "*.lock", "$1", "$(date)", "`date`", "{a,b}", "new/*.log", "tools[1]/*")).toEqual([]);
    expect(named("alias.x", "refs/tags", "refs/none", "refs", "logs/none", "objects/ab/c", "packed-refs", "packed-refs.lock", "lfs/tmp/x", "gc.log")).toEqual([]);
    expect(named("alias.x", "refs.txt", "packed-refs-of-ours", "tools[1]/clean", "st*r")).toEqual(["refs.txt", "packed-refs-of-ours", "tools[1]/clean", "st*r"]);
    for (const setting of [null, "include.path", "includeif.gitdir:/w/.path"]) expect(named(setting, "te[a]m", "refs/none"), String(setting)).toEqual(["te[a]m", "refs/none"]);
    expect(refused(...["st*r", "wh?t", "tools[1]/clean", "team"].map((file) => join(gitFolder, file)))).toEqual(["tools[1]/clean", "team"].map((file) => join(gitFolder, file)));
  });

  it("refuses a crafter's file tools each of those files in the worktree, in whatever spelling the call names it, and says which setting names it, while a file beside it is allowed (S42 of #2086)", () => {
    const { worktree, gitFolder } = configuredIn();
    for (const folder of ["conf", "sub"]) mkdirSync(join(worktree, folder));
    writeFileSync(join(worktree, "conf", "team"), "");
    symlinkSync("conf", join(worktree, "led"));
    const named = (file: string, setting: string | null) => ({ file: join(worktree, file), setting, whole: false });
    const places = refusedSources([named("conf/team", "include.path"), named("new/deep/sign", "gpg.program"), named("own.config", null)], { worktree, gitFolder });
    const answer = (path: string) => verdictOn({ role: "crafter", stage: "build" }, { action: "write", path }, worktree, worktree, places);
    const refused = (path: string, says: string) => ({ answer: "refuse", rule: "outside-worktree", reason: `Owlery lets the crafter write no file that git's configuration reads or starts, since git does either outside the sandbox, before any round reads the file. ${says}, and ${path} is there. Do not work around it: say in your report which step needed the write.` });
    const team = `The setting include.path names a file at or below ${join(worktree, "conf", "team")}`;
    for (const path of ["conf/team", join(worktree, "conf", "team"), "led/team", "sub/../conf/team", "CONF/Team"]) expect(answer(path), path).toEqual(refused(path, team));
    // A place that does not stand is folded too, since the volume would find a folder made as `NEW` by `new`.
    for (const path of ["new/other", "NEW/other"]) expect(answer(path)).toEqual(refused(path, `The setting gpg.program names a file at or below ${join(worktree, "new")}`));
    expect(answer("own.config")).toEqual(refused("own.config", `Git reads its configuration at or below ${join(worktree, "own.config")}`));
    for (const path of ["conf/other", "conf/team.md", "newer", "README.md"]) expect(answer(path), path).toEqual({ answer: "allow" });
  });

  it("takes a file on the way by where it stands, where the volume reads another case of its folders' names as the same (#2207)", () => {
    const { gitFolder, refused } = configuredIn();
    writeFileSync(join(gitFolder, "x"), "");
    const other = gitFolder.toUpperCase();
    expect(refused(join(other, "x"))).toEqual(existsSync(other) ? [join(gitFolder, "x")] : []);
  });

  it("refuses them nothing a commit writes, in the worktree or inside a submodule, and no file of the work with a name that opens with `.git` (#470, A2)", () => {
    const commit = ["index", "index.lock", "HEAD", "COMMIT_EDITMSG", "logs/HEAD"];
    const places = [
      ...[OWN, `${OWN}/modules/lib`, `${OWN}/modules/lib/modules/inner`].flatMap((folder) => commit.map((name) => `${folder}/${name}`)),
      ...["/r/.git", `${OWN}/modules/lib`].flatMap((folder) => [`${folder}/objects/ab/cdef`, `${folder}/refs/heads/fix/470`, `${folder}/packed-refs`]),
      ...["/w/four/.gitattributes", "/w/four/lib/.gitattributes", "/w/four/.gitmodules", "/w/four/.gitignore", "/w/four/.github/workflows/check.yml", "/w/four/src/config", "/w/four/hooks/pre-commit"],
    ];
    expect(places.filter(refusedToCrafter)).toEqual([]);
  });

  it("gives a framer's, a proofer's, an inspector's and a settler's commands a scratch folder alone, and refuses them the worktree and the git folder", () => {
    for (const role of [{ role: "framer", stage: "frame" }, PROOFER, { role: "inspector", stage: "inspection" }, { role: "settler", stage: "settle" }] as const) expect(placed(role), role.role).toEqual({ places: { commands: { write: ["/run/scratch/1-a"], refuse: ["/w/four", "/r/.git"], unread: ["/run"] }, scratch: "/run/scratch/1-a" }, made: 1 });
  });

  it("gives the orchestrator's commands no folder, makes it no scratch folder, and refuses it the worktree and the git folder", () => {
    expect(placed({ role: "orchestrator", stage: "judgment" })).toEqual({ places: { commands: { write: [], refuse: ["/w/four", "/r/.git"], unread: ["/run"] }, scratch: null }, made: 0 });
  });

  it("says where git names no repository's folder what each grant's commands then lack, with git's error", () => {
    expect(noGitFolderSays({ role: "crafter", stage: "build" }, new Error("not a git repository"))).toBe("git named no repository's folder for the worktree, so the crafter's commands have no place to write: not a git repository");
    expect(noGitFolderSays(PROOFER, "exit 128")).toBe("git named no repository's folder for the worktree, so the proofer's commands cannot be refused the repository's git folder: exit 128");
    expect(noGitFolderSays({ role: "orchestrator", stage: "judgment" }, new Error("gone"))).toBe("git named no repository's folder for the worktree, so the orchestrator's commands cannot be refused the repository's git folder: gone");
  });
});
