// layer: daemon
// The work items that wait for each other, as a running daemon names them
// (#1004, #724's `frame/design.md` S31 and S32): two work items whose frames
// the case commits with git, each plan naming the other's issue, read from the
// lists a connected client is sent and from what a window tells of them
// (`src/shared/notices.ts#noticesBetween`), while the daemon runs, over its
// start, and once the ring ended. No chain runs, so no build came near its
// hold. Which work items stand on a ring is `prerequisite-rings.test.ts`'s,
// how a notice is gathered with no window is `daemon-notices.test.ts`'s, and a
// frame the chain commits is `daemon-prerequisites.test.ts`'s.
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { PANE_KINDS } from "../src/daemon/pane-kinds";
import { noticesBetween } from "../src/shared/notices";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { planOf } from "./chain-roles";
import { write } from "./chain-work-item";
import { issueText } from "./daemon-archive-cases";
import { type Client, cleanups, client, daemon, listsRead, silent, storedWorkItemsWorld, withDirectory, withStoredWorkItems } from "./daemon-run";
import { git } from "./repositories";
import { standIn } from "./stand-ins";
import { world } from "./worlds";

afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

const two = world(() => storedWorkItemsWorld(["Keep the sort", "Save the filter"]));
const [SORT, FILTER] = [71, 72];
/** What is told of the two, whose work items the first's title and a count name. */
const TOLD = { title: "Keep the sort and 1 more", body: "These work items wait for each other, and none starts while they do: “Keep the sort” and “Save the filter”", opens: "work-item/1" };

/** Commits the frame of the issue's work item in its worktree, whose plan's build is built after the issues given, or after `none`. */
function framed({ worktree, branch }: Pick<WorkItem, "worktree" | "branch">, issue: number, after: string): void {
  const directory = withDirectory({ worktree, branch }, `1-${String(issue)}`);
  writeFileSync(join(directory, "issue.md"), issueText(issue));
  write(worktree, `${relative(worktree, directory)}/frame/plan.md`, `${planOf([""])}\n## Overlap with the release\n\n\`\`\`aicd\nbuild-after: ${after}\n\`\`\`\n`);
  git(worktree, "add", "--all");
  git(worktree, "commit", "--quiet", "-m", `docs: frame #${String(issue)} after ${after}`);
}

/** What a window tells of every list the client holds: the notices its `ready` carries, and those of each list beside the one before, so none of a first list that is no `ready`. */
function told(c: Client): { title: string; body: string; opens: string }[] {
  const lists = c.messages.filter((m) => m.type === "ready" || m.type === "inbox");
  return lists.flatMap((now, index) => {
    const before = lists[index - 1];
    const found = before === undefined ? (now.type === "ready" ? (now.notices ?? []) : []) : noticesBetween({ before, now, paneKinds: PANE_KINDS, inFront: null, endsTold: new Map(), mergesLeftTold: new Map(), releaseStopsTold: new Map() });
    return found.map(({ title, body, opens }) => ({ title, body, opens }));
  });
}

/** Has the daemon read git now, and gives the ring of each work item its lists then carry, by its id. */
async function rings(c: Client): Promise<Record<number, readonly number[] | undefined>> {
  const { workItems, archived } = await listsRead(c);
  return Object.fromEntries([...workItems, ...archived].map(({ id, ring }) => [id, ring]));
}

/** The daemon on the two work items, with what closes it and starts another on its run folder, with a client of its own, once `between` was done. */
async function stood() {
  const s = await withStoredWorkItems(two);
  const [sort, filter] = s.workItems as [WorkItem, WorkItem];
  let at = s.d;
  const restarted = async (between: () => void = () => {}) => {
    await at.close();
    between();
    const next = await daemon({ runDir: s.runDir, worktreesRoot: s.made.root, commandFor: silent });
    at = next.daemon;
    const c = await client(next.url);
    await c.message("ready");
    return c;
  };
  return { c: s.c, sort, filter, restarted };
}

const RING = { 1: [SORT, FILTER], 2: [FILTER, SORT] };
const NO_RING = { 1: undefined, 2: undefined };

describe("work items that wait for each other, beside a running daemon (#1004)", () => {
  it("are named on both, and told once, at the read of the branch whose plan closed the ring, with no chain at work, and are named no more once a plan stops waiting (S31)", async () => {
    const { c, sort, filter } = await stood();
    framed(sort, SORT, `#${String(FILTER)}`);
    expect(await rings(c)).toEqual(NO_RING);
    framed(filter, FILTER, `#${String(SORT)}`);
    expect(await rings(c)).toEqual(RING);
    expect(told(c)).toEqual([TOLD]);
    framed(filter, FILTER, "none");
    expect(await rings(c)).toEqual(NO_RING);
    expect(told(c)).toEqual([TOLD]);
    framed(filter, FILTER, `#${String(SORT)}`);
    expect(await rings(c)).toEqual(RING);
    expect(told(c)).toEqual([TOLD, TOLD]);
  });

  it("are told once where both plans were committed while the daemon was closed, at no later start while the ring stands, and again by a start that finds it made anew (S32)", async () => {
    const { sort, filter, restarted } = await stood();
    const found = await restarted(() => {
      framed(sort, SORT, `#${String(FILTER)}`);
      framed(filter, FILTER, `#${String(SORT)}`);
    });
    expect([await rings(found), told(found)]).toEqual([RING, [TOLD]]);
    const later = await restarted();
    expect([await rings(later), told(later)]).toEqual([RING, []]);
    // What the store keeps of the telling goes to no client.
    expect(JSON.stringify(later.messages)).not.toContain("ringTold");
    const over = await restarted(() => framed(sort, SORT, "none"));
    expect([await rings(over), told(over)]).toEqual([NO_RING, []]);
    const anew = await restarted(() => framed(sort, SORT, `#${String(FILTER)}`));
    expect([await rings(anew), told(anew)]).toEqual([RING, [TOLD]]);
  });

  it("stay named, and are told no second time, by a start that finds the folder of one removed by hand, whether git reads its branch or fails at it", async () => {
    const { sort, filter, restarted } = await stood();
    const found = await restarted(() => {
      framed(sort, SORT, `#${String(FILTER)}`);
      framed(filter, FILTER, `#${String(SORT)}`);
    });
    expect([await rings(found), told(found)]).toEqual([RING, [TOLD]]);
    const bin = mkdtempSync(join(tmpdir(), "owlery-rings-bin-"));
    const broken = join(bin, "broken");
    const path = process.env.PATH ?? "";
    standIn(join(bin, "git"), `case " $* " in *" ls-tree "*) [ -e '${broken}' ] && { echo 'the drive is gone' >&2; exit 128; } ;; esac\nPATH='${path}' exec git "$@"`);
    cleanups.push(() => {
      process.env.PATH = path;
      rmSync(bin, { recursive: true, force: true });
    });
    const unread = await restarted(() => {
      rmSync(filter.worktree, { recursive: true });
      writeFileSync(broken, "");
      process.env.PATH = `${bin}:${path}`;
    });
    expect([await rings(unread), told(unread)]).toEqual([RING, []]);
    rmSync(broken);
    expect([await rings(unread), told(unread)]).toEqual([RING, []]);
    writeFileSync(broken, "");
    git(sort.worktree, "commit", "--quiet", "--allow-empty", "-m", "chore: move the head");
    expect([await rings(unread), told(unread)]).toEqual([RING, []]);
  });

  it("are named no more once one of them was archived, and named and told again at its restore", async () => {
    const { c, sort, filter } = await stood();
    framed(sort, SORT, `#${String(FILTER)}`);
    expect(await rings(c)).toEqual(NO_RING);
    framed(filter, FILTER, `#${String(SORT)}`);
    expect(await rings(c)).toEqual(RING);
    c.send({ type: "archiveWorkItem", requestId: 1, id: filter.id, running: { panes: [], headless: [] } });
    await c.message("done", (m) => m.requestId === 1);
    expect(await rings(c)).toEqual(NO_RING);
    c.send({ type: "restoreWorkItem", requestId: 2, id: filter.id });
    await c.message("done", (m) => m.requestId === 2);
    expect(await rings(c)).toEqual(RING);
    expect(told(c)).toEqual([TOLD, TOLD]);
  });
});
