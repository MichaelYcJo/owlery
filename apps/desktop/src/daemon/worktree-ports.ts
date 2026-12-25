// The ports of a work item: a block of ten consecutive ports that no other
// work item of the daemon holds, nor a ready worktree, whose own block is
// chosen the same way, which the daemon chooses, through the one place that
// holds a chosen block until it is stored (`port-claims.ts`), at the work item's
// creation, at its own start for a work item that holds none, or at the
// restore of a work item whose folder an archive removed, keeps with the work
// item in its store, and frees when the work item leaves the store or an
// archive removes its folder (`daemon-archive.ts`).
// A pane of the work item and its setup's command receive the block in their
// environment. Owlery writes no file for it (docs/architecture.md, "State
// lives in three places").
import { createServer } from "node:net";
import type { WorkItemPorts } from "../shared/protocol-work-item";

/** The variables a pane of the work item and its setup's command receive the block in: its first port, the number of its ports, and its first port again in `PORT`, which many dev servers read. */
export const PORT_VARIABLES = { first: "OWLERY_PORT", count: "OWLERY_PORT_COUNT", port: "PORT" } as const;

/** How many consecutive ports a block holds. */
export const BLOCK_SIZE = 10;

/** The first port of a pool's first block and of its last block, each a multiple of `BLOCK_SIZE`. */
export interface PortPool {
  first: number;
  last: number;
}

/** The pool every block is chosen from: below 49152, where macOS gives ports to outgoing connections, so no outgoing connection takes a port of a block. */
export const PORT_POOL: PortPool = { first: 41000, last: 47990 };

/** The addresses a port is probed on. A listen on one address does not see a server on another, and the four together see a server on any of them. */
export const PROBED_ADDRESSES = ["127.0.0.1", "::1", "0.0.0.0", "::"] as const;

/** What the choice of a block reads beside the blocks held: the pool, `PORT_POOL` when absent, and the probe of one port, `portRefused` when absent. */
export interface PortsOptions {
  pool?: PortPool;
  refused?: (port: number) => Promise<boolean>;
}

/**
 * Whether a listen of this process on `port` at `host` is refused because a
 * socket holds the port there: true where it fails with `EADDRINUSE`. Any
 * other failure, such as an address no interface of the machine holds, says
 * no program listens there, so a machine without IPv6 still gives blocks.
 * The pool holds no port below 1024, which the system keeps for itself. A
 * listen that succeeds is closed before the answer.
 */
export function listenRefused(port: number, host: string): Promise<boolean> {
  return new Promise((resolve) => {
    const server = createServer();
    server.once("error", (error: NodeJS.ErrnoException) => resolve(error.code === "EADDRINUSE"));
    server.listen(port, host, () => server.close(() => resolve(false)));
  });
}

/** Whether another program listens on `port` at any of `PROBED_ADDRESSES`. The addresses are probed one after another, since a listen of the probe on one would refuse its own listen on another. */
export async function portRefused(port: number): Promise<boolean> {
  for (const host of PROBED_ADDRESSES) if (await listenRefused(port, host)) return true;
  return false;
}

/**
 * The lowest block of the pool none of whose ports a block of `held` holds
 * and none of whose ports the probe refuses, or null where every block is
 * held or refused. `held` is every block the daemon's work items and its
 * ready worktrees hold, one that holds none among them as null, and every
 * block a making under way chose. The ports of one block are
 * probed together, and a held block is not probed.
 */
export async function chooseBlock(held: Iterable<WorkItemPorts | null>, options: PortsOptions = {}): Promise<WorkItemPorts | null> {
  const { pool = PORT_POOL, refused = portRefused } = options;
  const taken = new Set<number>();
  for (const block of held) if (block !== null) for (let port = block.first; port < block.first + block.count; port++) taken.add(port);
  for (let first = pool.first; first <= pool.last; first += BLOCK_SIZE) {
    const ports = Array.from({ length: BLOCK_SIZE }, (_, n) => first + n);
    if (ports.some((port) => taken.has(port))) continue;
    if (!(await Promise.all(ports.map(refused))).some(Boolean)) return { first, count: BLOCK_SIZE };
  }
  return null;
}

/** The sentence the daemon's log says of a work item that holds no block, because every block was held or refused when it chose. */
export function noBlockSaid(workItemId: number, pool: PortPool = PORT_POOL): string {
  return `work item ${String(workItemId)} holds no ports: every block of ${String(BLOCK_SIZE)} from ${String(pool.first)} to ${String(pool.last + BLOCK_SIZE - 1)} is held by another work item or has a port in use, so its setup and its panes receive none. The daemon gives it a block at its next start where one is free.`;
}

/** What a pane's environment holds of a work item's block (`PORT_VARIABLES`): nothing where the work item holds none. */
export function portsEnv(ports: WorkItemPorts | null): Record<string, string> {
  return ports === null ? {} : { [PORT_VARIABLES.first]: String(ports.first), [PORT_VARIABLES.count]: String(ports.count), [PORT_VARIABLES.port]: String(ports.first) };
}

/** `env` without the block of the work item whose pane a process was started from: `OWLERY_PORT`, `OWLERY_PORT_COUNT`, and `PORT` where it equals that `OWLERY_PORT`. A `PORT` of another value is the person's own, and stays. */
export function withoutPorts<T extends NodeJS.ProcessEnv | Record<string, string>>(env: T): T {
  const kept = { ...env };
  const first = kept[PORT_VARIABLES.first];
  delete kept[PORT_VARIABLES.first];
  delete kept[PORT_VARIABLES.count];
  if (first !== undefined && kept[PORT_VARIABLES.port] === first) delete kept[PORT_VARIABLES.port];
  return kept;
}

/** Whether a value is a block as the store keeps one: whole ports, the first from 1 and the last to 65535, and one port at least. */
export function isPorts(value: unknown): value is WorkItemPorts {
  if (typeof value !== "object" || value === null) return false;
  const { first, count } = value as { first?: unknown; count?: unknown };
  return typeof first === "number" && typeof count === "number" && Number.isSafeInteger(first) && Number.isSafeInteger(count) && first >= 1 && count >= 1 && first + count - 1 <= 65535;
}
