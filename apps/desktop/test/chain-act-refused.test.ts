// layer: daemon
// A chain of the daemon's beside a person's act that takes its work item away
// and is refused: a delete, an archive that removes the folder and a removal
// of the repository that deletes its work items, each pressed while the chain
// commits. The act waits for that commit, which changes what the person read,
// and the chain, which reaches its next steps before the act has read again,
// goes on up to its pull request, which it opens once the act was refused (`src/daemon/daemon-work-items.ts#WorkItemsSubject.deleteAsked`,
// `src/daemon/daemon-archive.ts#ArchiveSubject.archiveWorkItem`,
// `src/daemon/daemon-repositories.ts#RepositoriesSubject.removeRepository`).
// Every case reads real git, and its roles are the fake adapter's, so no case
// starts an agent. What such an act waits for, and what it leaves of the
// sessions, stands in `daemon-work-items-archive-panes.test.ts` and
// `daemon-archive-panes.test.ts`.
import { existsSync } from "node:fs";
import { afterEach, expect, it } from "vitest";
import { ARCHIVE_CHANGED, LOSS_CHANGED_SAYS } from "../src/daemon/archive-delete";
import type { Chain } from "../src/shared/protocol-chain";
import { clean, roles } from "./chain-roles";
import { heldGit, stageWorld, standing } from "./chain-run";
import type { Cleanups } from "./chain-work-item";
import { NONE_RUNNING, sentBehind } from "./daemon-run";
import { git } from "./repositories";
import { until } from "./waits";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

const builtWork = world(() => stageWorld("built"));

/** The acts, each with the message it sends of the stamps the person read, and its refusal. */
const ACTS = [
  { act: "delete", message: (id: number, loss: string) => ({ type: "deleteWorkItem", id, stamp: loss, force: true, running: NONE_RUNNING }), refused: LOSS_CHANGED_SAYS },
  { act: "archive that removes the folder", message: (id: number, _loss: string, plan: string) => ({ type: "archiveWorkItem", id, running: NONE_RUNNING, chain: true, removeFolder: { stamp: plan, keep: [] } }), refused: ARCHIVE_CHANGED },
  { act: "removal of the repository that deletes its work items", message: (id: number, loss: string) => ({ type: "removeRepository", id: 1, workItems: [id], running: NONE_RUNNING, delete: { stamps: { [id]: loss }, force: true } }), refused: `Cleared work: ${LOSS_CHANGED_SAYS}` },
];

it.each(ACTS)("goes on to the end of its route where an act that takes the work item away waited for the chain's commit and is refused for it, however long that act then reads: $act (#2198, round 4)", async ({ message, refused }) => {
  const { d, c, workItems, made, gh, remote } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: roles({ proofer: clean }) });
  const item = workItems[0]!;
  const commit = heldGit(cleanups, made.base, '[ "$1" = commit ]');
  expect(await c.startChain(item.id)).toBe("done");
  await until(() => (commit.waiting() ? true : undefined), "the chain's commit, held");
  c.send({ type: "readLoss", requestId: 1, id: item.id });
  const { loss } = await c.message("workItemLoss", (m) => m.requestId === 1);
  c.send({ type: "planArchive", requestId: 2, id: item.id });
  const plan = await c.message("archivePlan", (m) => m.requestId === 2);
  // The act's read after its wait takes until the case ends it, as a read of a folder with many files takes long.
  const { word } = d["parts"];
  const onWorkItem = word.onWorkItem.bind(word);
  let reads = (): void => {};
  const read = new Promise<void>((resolve) => { reads = resolve; });
  cleanups.push(() => { reads(); });
  word.onWorkItem = async (...of) => {
    const got = await onWorkItem(...of);
    await read;
    return got;
  };
  expect(await sentBehind(d, c, item.worktree, { requestId: 3, ...message(item.id, loss.stamp, plan.stamp) })).toBe("waits");
  commit.release();
  // The chain runs its route up to the pull request while the act still reads, and opens none before the act has its answer (#2218).
  const opens = (chain: Chain | null | undefined): boolean => chain?.stages.some(({ kind }) => kind === "pull-request") === true;
  const listed = (): (Chain | null | undefined)[] => c.messages.flatMap((m) => (m.type === "inbox" ? m.workItems.filter(({ id }) => id === item.id).map(({ chain }) => chain) : []));
  await c.until(() => (listed().some(opens) && !opens(listed().at(-1)) ? true : undefined));
  expect([gh.calls().filter((call) => call[1] === "create"), git(remote, "for-each-ref", "refs/heads")]).toEqual([[], ""]);
  reads();
  expect(await c.message("error", (m) => m.requestId === 3)).toEqual({ type: "error", requestId: 3, message: refused });
  const chain = await c.until(() => { const now = c.workItem(item.id)?.chain; return now === undefined || now === null || now.state === "running" ? undefined : now; });
  expect([chain.state, chain.atEnd]).toEqual(["rested", true]);
  expect(chain.stages.map(({ kind, state }) => [kind, state])).toEqual([["round", "finished"], ["gate", "finished"], ["inspection", "finished"], ["pull-request", "finished"]]);
  expect([c.workItem(item.id)?.chain?.state, existsSync(item.worktree)]).toEqual(["rested", true]);
});
