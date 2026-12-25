// The one place a block of ports is chosen (`worktree-ports.ts#chooseBlock`)
// for a work item or a ready worktree, a subject of the daemon (#1981). A
// block is held here from its choice until its maker lets it go: once the
// store or the keeper of ready worktrees lists it, or once the making failed,
// was ended, or did not use it. So a making in one repository gives no block
// that a making under way in another has chosen, though neither has stored it.
// The hold lives in memory alone: a making the daemon's end cut stored no
// block, and the next daemon holds none for it. The makers are a creation, a
// hand-over and the daemon's start (`daemon-creation.ts`), a restore
// (`daemon-archive.ts`), and the making and the take of a ready worktree
// (`ready-worktree.ts`). The root (`daemon.ts#Daemon`) builds it once.
import type { WorkItemPorts } from "../shared/protocol-work-item";
import { type PortsOptions, chooseBlock } from "./worktree-ports";

/** A maker's hold on a block, or on none where every block was held or refused as it chose. */
export interface PortClaim {
  readonly ports: WorkItemPorts | null;
  /** Lets the block go. The maker calls it on each of its ways out, and a second call does nothing. A block its maker stored is held by what lists it from then on. */
  done: () => void;
}

/** The options of the daemon a choice reads, as `daemon.ts#DaemonOptions` states them. */
export interface PortClaimsOptions {
  ports?: PortsOptions;
}

/** What a choice reads of other subjects. */
export interface PortClaimsUses {
  /** The blocks the work items of the store and the ready worktrees that stand hold, read anew at each choice. */
  stored: () => Iterable<WorkItemPorts | null>;
}

export class PortClaims {
  private readonly held = new Set<PortClaim>();
  /** The last choice asked for, which the next waits for: a probe listens on the ports it asks about, so two probes at once would each refuse a free block. */
  private choosing: Promise<unknown> = Promise.resolve();

  constructor(private readonly options: PortClaimsOptions, private readonly uses: PortClaimsUses) {}

  /** Chooses the lowest block that is free once every choice asked for before has ended, and holds it for the caller from that moment. A choice that throws holds nothing, and holds back no later one. */
  claim(): Promise<PortClaim> {
    const chosen = this.choosing.then(async () => this.hold(await chooseBlock([...this.uses.stored(), ...[...this.held].map(({ ports }) => ports)], this.options.ports)));
    this.choosing = chosen.catch(() => undefined);
    return chosen;
  }

  /** Holds a block that what listed it no longer lists, as the one of a ready worktree a creation took and has not stored yet. The caller calls it in the same turn of the event loop as it takes the block off that list, so no choice reads between the two. */
  hold(ports: WorkItemPorts | null): PortClaim {
    const claim: PortClaim = { ports, done: () => void this.held.delete(claim) };
    this.held.add(claim);
    return claim;
  }
}
