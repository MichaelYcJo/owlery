// layer: pty
// What a role session may do (`src/daemon/daemon-role-sessions.ts`): the
// answer to each permission request by its role's grant, and the features an
// adapter must declare to start a role. Every daemon runs on the fake adapter,
// on a temporary repository, and no case starts an agent.
import { chmodSync, existsSync, mkdirSync, renameSync, symlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { RoleAdapter } from "../src/daemon/adapters/adapter";
import { type FakeAsk, fakeAdapter } from "../src/daemon/adapters/fake";
import { Daemon } from "../src/daemon/daemon";
import { ROOT } from "../src/shared/protocol-repository";
import type { RoleStage } from "../src/shared/protocol-roles";
import { routingText } from "../src/daemon/chain/routing";
import { verdictOn } from "../src/daemon/role-grants";
import { cleanups, client, PROOFER, withScratch } from "./daemon-run";
import { withWorkItem, FRAMED, withFramedWorkItem, watched } from "./daemon-role-sessions-cases";

describe("headless sessions", () => {
  describe("permission requests", () => {
    type Client = Awaited<ReturnType<typeof client>>;
    const SHELL: FakeAsk = { tool: "Bash", action: "run", path: null, text: "printf x >> README.md" };
    const CRAFTER = { role: "crafter", stage: "fix-pass" } as const;
    /** A fake adapter whose sessions raise the requests the case sets afterwards, once it knows its work item's folder. */
    function asking(options: Parameters<typeof fakeAdapter>[0] = {}) {
      const held = { asks: [] as FakeAsk[] };
      return { held, adapter: fakeAdapter({ ...options, asks: () => held.asks }) };
    }
    /** Starts one session of `role` and gives the lines its answer holds once it finished: what the daemon answered each request with, then the fake's own text. */
    async function answersOf(d: Daemon, c: Client, workItemId: number, role: RoleStage): Promise<string[]> {
      const headless = await d.startRoleSession(workItemId, "Q", role);
      const finished = await c.message("headless", (m) => m.headless.id === headless.id && m.headless.state === "finished");
      // The fake's own text quotes the prompt, which runs over several lines where the daemon named a scratch folder in it.
      const { answer } = finished.headless;
      return answer.slice(0, answer.indexOf(`As the ${role.role} at the stage ${role.stage}, you asked: "`)).split("\n").slice(0, -1);
    }
    const OUTSIDE = (role: string, path: string) => `Owlery lets the ${role} write only inside the work item's worktree, and ${path} is outside it. Do not work around it: say in your report which step needed the write.`;
    const NO_WRITE = (role: string) => `Owlery gives the ${role} no call that writes a file. Do not work around it: say in your report which step needed the write.`;
    const NO_COMMAND = (role: string) => `Owlery gives the ${role} no command that asks for permission. Do not work around it: say in your report which step needed the command.`;
    const NO_CALL = (role: string) => `Owlery's rule for the ${role} does not allow this call. Do not work around it: say in your report which step needed it.`;

    it("answers a crafter's request by its grant: a write inside the worktree and a command are allowed, and a write anywhere else and every other call are refused with the reason", async () => {
      const { held, adapter } = asking();
      const { daemon: d, c, workItem } = await withWorkItem({ roleAdapter: adapter });
      const { worktree } = workItem;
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
      expect(await answersOf(d, c, workItem.id, CRAFTER)).toEqual([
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

    it("refuses a crafter's write inside the worktree whose path holds a part named .git or .gitattributes, whatever its case, under the rule outside-worktree, and allows git's other files with no read of the frame (scenarios 1 and 2 of #460)", async () => {
      const GIT_IN_WORKTREE = (path: string) =>
        `Owlery lets the crafter write no part named .git or .gitattributes in the work item's worktree, whatever its case: git reads a .git as a repository's own, whose config runs a command for every git run there, and a .gitattributes chooses which driver of the person's git config runs on a file, each outside the sandbox. ${path} holds one. Do not work around it: say in your report which step needed the write.`;
      const { held, adapter } = asking();
      const { daemon: d, c, workItem } = await withWorkItem({ roleAdapter: adapter });
      const { worktree } = workItem;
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
      const answers = await answersOf(d, c, workItem.id, CRAFTER);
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

    it("answers a crafter's request at a build by the grant of a fix pass: a write inside the worktree and a command are allowed, and a write outside it and a part named .git or .gitattributes are refused under the rule outside-worktree, and every other call is refused (scenario 5 of #54)", async () => {
      const BUILDER = { role: "crafter", stage: "build" } as const;
      const GIT_IN_WORKTREE = (path: string) =>
        `Owlery lets the crafter write no part named .git or .gitattributes in the work item's worktree, whatever its case: git reads a .git as a repository's own, whose config runs a command for every git run there, and a .gitattributes chooses which driver of the person's git config runs on a file, each outside the sandbox. ${path} holds one. Do not work around it: say in your report which step needed the write.`;
      const { held, adapter } = asking();
      const { daemon: d, c, workItem } = await withWorkItem({ roleAdapter: adapter });
      const { worktree } = workItem;
      const outside = join(worktree, "..", "..", "outside");
      mkdirSync(outside);
      const write = (path: string): FakeAsk => ({ tool: "Write", action: "write", path, text: path });
      held.asks = [write(join(worktree, "src", "phase.ts")), write("test/phase.test.ts"), write(join(outside, "a.txt")), write("../outside.txt"), write("sub/.git/config"), write(".gitattributes"), SHELL, { tool: "WebFetch", action: "other", path: null, text: "{}" }];
      expect(await answersOf(d, c, workItem.id, BUILDER)).toEqual([
        "allowed: Write",
        "allowed: Write",
        `refused: Write: ${OUTSIDE("crafter", join(outside, "a.txt"))}`,
        `refused: Write: ${OUTSIDE("crafter", "../outside.txt")}`,
        `refused: Write: ${GIT_IN_WORKTREE("sub/.git/config")}`,
        `refused: Write: ${GIT_IN_WORKTREE(".gitattributes")}`,
        "allowed: Bash",
        `refused: WebFetch: ${NO_CALL("crafter")}`,
      ]);
      // Each refused write is named by the rule a row of the work item's refusals carries.
      for (const path of [join(outside, "a.txt"), "sub/.git/config"]) expect(verdictOn(BUILDER, { action: "write", path }, worktree, worktree), path).toMatchObject({ answer: "refuse", rule: "outside-worktree" });
    });

    it.each([
      ["proofer", { role: "proofer", stage: "round" }],
      ["inspector", { role: "inspector", stage: "inspection" }],
    ] as const)("allows a %s's command, which the sandbox bounds to its scratch folder, and refuses its write inside the worktree and every other call, with a reason that names the role and says to name the step in the report (scenario 5 of #127)", async (name, role) => {
      const { held, adapter } = asking();
      const { daemon: d, c, workItem } = await withWorkItem({ roleAdapter: adapter });
      held.asks = [{ tool: "Edit", action: "write", path: join(workItem.worktree, "README.md"), text: "README.md" }, SHELL, { tool: "Read", action: "read", path: "/etc/hosts", text: "/etc/hosts" }, { tool: "WebFetch", action: "other", path: null, text: "{}" }];
      const answers = await answersOf(d, c, workItem.id, role);
      expect(answers).toEqual([`refused: Edit: ${NO_WRITE(name)}`, "allowed: Bash", `refused: Read: ${NO_CALL(name)}`, `refused: WebFetch: ${NO_CALL(name)}`]);
      for (const answer of answers.filter((line) => line.startsWith("refused: "))) expect(answer).toMatch(/Do not work around it: say in your report which step needed /);
    });

    describe("of a framer, whose file tools write in the frame/ folder of the work item's directory alone (scenario 3 of #52)", () => {
      const FRAMER = { role: "framer", stage: "frame" } as const;
      const NAME = FRAMED;
      /** A daemon whose one work item has its directory (`withFramedWorkItem`), and no `frame/` folder yet. */
      async function framed(adapter: RoleAdapter) {
        const held = await withFramedWorkItem({ roleAdapter: adapter });
        return { ...held, worktree: held.workItem.worktree, frame: join(held.directory, "frame") };
      }
      const write = (path: string | null): FakeAsk => ({ tool: "Write", action: "write", path, text: path ?? "{}" });
      const OUTSIDE_FRAME = (frame: string, path: string) => `Owlery lets the framer write only inside the frame/ folder of the work item's directory, ${frame}, and ${path} is outside it. Do not work around it: say in your report which step needed the write.`;
      const GIT_IN_FRAME = (frame: string, path: string) => `Owlery lets the framer write no file of git's in the frame/ folder of the work item's directory, ${frame}: no part of the path there may be named .git or open with it, as .gitignore and .gitattributes do, and ${path} holds one. Do not work around it: say in your report which step needed the write.`;

      it("allows a write inside the folder, which need not stand yet, and a command; refuses a write anywhere else, a source file of the worktree and the work item's own routing among them, under the rule outside-frame, and every other call", async () => {
        const { held, adapter } = asking();
        const { daemon: d, c, workItem, worktree, directory, frame } = await framed(adapter);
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
        expect(await answersOf(d, c, workItem.id, FRAMER)).toEqual([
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

      it("refuses a write inside the folder whose path holds a part named .git or opening with it, under the rule outside-frame, and allows a name that holds git elsewhere (round 1#3 of #52)", async () => {
        const { held, adapter } = asking();
        const { daemon: d, c, workItem, worktree, frame } = await framed(adapter);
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
        expect(await answersOf(d, c, workItem.id, FRAMER)).toEqual([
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

      it("refuses every write where the folder is a link that leads elsewhere, into the worktree's sources among them", async () => {
        const { held, adapter } = asking();
        const { daemon: d, c, workItem, worktree, frame } = await framed(adapter);
        mkdirSync(join(worktree, "src"));
        symlinkSync(join(worktree, "src"), frame);
        held.asks = [write(join(frame, "design.md")), write(join(worktree, "src", "design.md"))];
        expect(await answersOf(d, c, workItem.id, FRAMER)).toEqual([`refused: Write: ${OUTSIDE_FRAME(frame, join(frame, "design.md"))}`, `refused: Write: ${OUTSIDE_FRAME(frame, join(worktree, "src", "design.md"))}`]);
      });

      it("starts no framer where the worktree holds no directory whose routing names the branch, says why, and launches nothing", async () => {
        const { adapter, seen } = watched(fakeAdapter());
        const { daemon: d, workItem, worktree, directory } = await framed(adapter);
        writeFileSync(join(directory, "routing.md"), routingText(NAME, "another", "2026-11-29"));
        await expect(d.startRoleSession(workItem.id, "Q", FRAMER)).rejects.toThrow("the framer writes only in the frame/ folder of the work item's directory, and the worktree holds no directory whose routing.md names the work item's branch");
        expect(seen.started).toEqual([]);
        expect(existsSync(join(worktree, ROOT, "threads", NAME, "frame"))).toBe(false);
      });
    });

    it("refuses every request of the orchestrator, a write inside the worktree and a command among them, with a reason that names the role and says to name the step in the report (scenario 5 of #127)", async () => {
      const { held, adapter } = asking();
      const { daemon: d, c, workItem } = await withWorkItem({ roleAdapter: adapter });
      held.asks = [{ tool: "Edit", action: "write", path: join(workItem.worktree, "README.md"), text: "README.md" }, SHELL, { tool: "Read", action: "read", path: "/etc/hosts", text: "/etc/hosts" }, { tool: "WebFetch", action: "other", path: null, text: "{}" }];
      const answers = await answersOf(d, c, workItem.id, { role: "orchestrator", stage: "judgment" });
      expect(answers).toEqual([`refused: Edit: ${NO_WRITE("orchestrator")}`, `refused: Bash: ${NO_COMMAND("orchestrator")}`, `refused: Read: ${NO_CALL("orchestrator")}`, `refused: WebFetch: ${NO_CALL("orchestrator")}`]);
      for (const answer of answers) expect(answer).toMatch(/Do not work around it: say in your report which step needed /);
    });

    it("takes back nothing at a request its session withdrew: the grant answered the request as it arrived, and the session goes on to its answer", async () => {
      const { held, adapter } = asking({ delayMs: 50 });
      held.asks = [{ ...SHELL, withdraw: true }];
      const { daemon: d, c, workItem } = await withWorkItem({ roleAdapter: adapter });
      const headless = await d.startRoleSession(workItem.id, "Q", CRAFTER);
      const finished = await c.message("headless", (m) => m.headless.id === headless.id && m.headless.state !== "working");
      expect([finished.headless.state, finished.headless.answer]).toEqual(["finished", `As the crafter at the stage fix-pass, you asked: "${withScratch("Q", adapter.starts[0]?.scratch ?? "", "worktree")}"`]);
    });

    it("starts a session only through an adapter that declares both features of a role: it refuses with a sentence that names the adapter and what it lacks, and starts nothing", async () => {
      for (const [features, lacks] of [
        [["role-tools"], "permission-requests"],
        [["permission-requests"], "role-tools"],
        [[], "role-tools and permission-requests"],
      ] as const) {
        const { adapter, seen } = watched(fakeAdapter({ features }));
        const { daemon: d, c, url, workItem } = await withWorkItem({ roleAdapter: adapter });
        await expect(d.startRoleSession(workItem.id, "Q", PROOFER), lacks).rejects.toThrow(`the fake adapter cannot launch a role: it does not declare ${lacks}`);
        expect(seen.started).toEqual([]);
        expect(c.messages.some((m) => m.type === "headless")).toBe(false);
        expect((await (await client(url)).message("ready")).headless).toEqual([]);
      }
    });
  });
});
