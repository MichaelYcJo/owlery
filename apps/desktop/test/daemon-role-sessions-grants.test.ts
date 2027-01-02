// layer: daemon
// What a role session may do (`src/daemon/daemon-role-sessions.ts`): the
// daemon's answer to a session's permission requests by its role's grant, end
// to end, the folder a framer's writes land in and the framer it starts no
// session of, and the features an adapter must declare to start a role. Each
// work item is created with no kind of pane, so no case starts one. Every
// daemon runs on the fake adapter, on a temporary repository, and no case
// starts an agent. The answer to each kind of request, by a call of the
// rule, stands in `role-grants.test.ts`.
import { existsSync, mkdirSync, realpathSync, writeFileSync } from "node:fs";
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
import { git } from "./repositories";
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
    const NO_CALL = (role: string) => `Owlery's rule for the ${role} does not allow this call. Do not work around it: say in your report which step needed it.`;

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

    describe("of a framer, whose file tools write in the frame/ folder of the work item's directory alone (scenario 3 of #52)", () => {
      const FRAMER = { role: "framer", stage: "frame" } as const;
      const NAME = FRAMED;
      /** A daemon whose one work item has its directory (`withFramedWorkItem`), and no `frame/` folder yet. */
      async function framed(adapter: RoleAdapter) {
        const held = await withFramedWorkItem({ roleAdapter: adapter });
        return { ...held, worktree: held.workItem.worktree, frame: join(held.directory, "frame") };
      }
      const OUTSIDE_FRAME = (frame: string, path: string) => `Owlery lets the framer write only inside the frame/ folder of the work item's directory, ${frame}, and ${path} is outside it. Do not work around it: say in your report which step needed the write.`;

      it("answers a framer session's writes by the folder the daemon gives it: one inside the frame/ folder is allowed, and the work item's routing beside it is refused under the rule outside-frame", async () => {
        const { held, adapter } = asking();
        const { daemon: d, c, workItem, directory, frame } = await framed(adapter);
        const write = (path: string): FakeAsk => ({ tool: "Write", action: "write", path, text: path });
        held.asks = [write(join(frame, "design.md")), write(join(directory, "routing.md"))];
        expect(await answersOf(d, c, workItem.id, FRAMER)).toEqual([
          "allowed: Write",
          `refused: Write: ${OUTSIDE_FRAME(frame, join(directory, "routing.md"))}`,
        ]);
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

    it("refuses a crafter's commands the files git's configuration includes in the repository's git folder (S48 of #314)", async () => {
      const { adapter, seen } = watched(fakeAdapter());
      const { daemon: d, c, workItem, repo } = await withWorkItem({ roleAdapter: adapter });
      git(repo, "config", "include.path", "team/filters");
      const { id } = await d.startRoleSession(workItem.id, "Q", CRAFTER);
      await c.message("headless", (m) => m.headless.id === id && m.headless.state === "finished");
      expect(seen.started[0]?.commands?.refuse).toContain(join(realpathSync(repo), ".git", "team"));
    });

    it("refuses a crafter's file tool a file of the worktree that git's configuration includes, as the configuration stood when the session's run started, and allows the one beside it (S42 of #2086)", async () => {
      const { held, adapter } = asking();
      const { daemon: d, c, workItem, repo } = await withWorkItem({ roleAdapter: adapter });
      const included = join(realpathSync(workItem.worktree), "shared.config");
      git(repo, "config", "include.path", included);
      held.asks = ["shared.config", "other.config"].map((path) => ({ tool: "Write", action: "write", path, text: path }));
      expect(await answersOf(d, c, workItem.id, CRAFTER)).toEqual([
        `refused: Write: Owlery lets the crafter write no file that git's configuration reads or starts, since git does either outside the sandbox, before any round reads the file. The setting include.path names a file at or below ${included}, and shared.config is there. Do not work around it: say in your report which step needed the write.`,
        "allowed: Write",
      ]);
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
