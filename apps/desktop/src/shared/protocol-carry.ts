// The carry to an issue of what a work item's records leave open (H2 and H3 of
// #139, H3 of #2023): the window's ask for the draft of the issue and the
// daemon's answer, which write nothing, and the window's carry, at a person's
// press, and the daemon's answer, which `protocol.ts` carries. What is carried
// is a decision the person reversed that no fix pass carried out, or another row that keeps a directory at a settle
// and that the plan gives the press `carry` (`protocol-settle.ts#RowEnds`): a
// question, a stage's question, a row of the closing memo or the plan's open
// phases. A carry is made in a repository's main checkout, or, for a decision
// whose message names a work item, in that work item's worktree, for a reversal
// the merged commit does not hold, or may not hold (H2 of #1842,
// `protocol-work-item.ts#LateReversals`). The daemon's subject is
// `daemon/daemon-carry.ts`.
import type { CarriedRow } from "./protocol-settle";

/** What a carry takes to an issue: a decision by its id, one that stands `reversed` or one that stands `returned` with its step left, or in its place another row that keeps the directory. A message that names both or neither is refused. */
export type CarryOf = { decision: number; row?: undefined } | { row: CarriedRow; decision?: undefined };

/** What a person carries: its work item's directory from the repository's top, as the settle's plan names it (`protocol-settle.ts#SettleKept`) and `protocol-work-item.ts#LateReversals` does, the decision or the row, the full id of the commit the person's draft was read at, and for a row the branch the main checkout stood on then, which the dialog names and the commit lands on. A carry of a decision names no branch. */
export type Carry = { directory: string; commit: string; branch?: string | null } & CarryOf;

/** The carry of a decision. */
export type DecisionCarry = Carry & { decision: number };

/** The draft of the issue a carry opens, and what the carry then names: the commit the record was read at, for a row the branch that stood there, or null for none, the repository its issue goes to, and why it cannot now be made, as one sentence, or null. `repository` is the web address of the repository the checkout's remote `origin` names, as GitHub answers it, and null where none could be read or where the draft was blocked before that read. The title and the body are empty where a decision is neither `reversed` nor `returned`, since there is no reversal to hand on, and where no commit of a work item's worktree holds the decision yet. */
export type CarryDraft = Carry & {
  title: string;
  body: string;
  repository: string | null;
  blocked: string | null;
};

/** The window asks for the draft of a carry, in the repository `id`, as the dialog opens (H2). Without `workItemId` it is read in the repository's main checkout. With it, which a decision alone takes, it is read in the worktree of that work item, whose own directory `directory` must be, and the daemon refuses, before any `gh`, a work item the repository does not hold, one with no branch, one whose stored pull request does not read merged, one nothing runs in, such as an archived one, and a decision the merged commit holds `reversed`. The daemon answers with a `carryDraft`, or with an `error` where it refuses so or cannot read the repository, the commit or the record. It writes nothing, and its one call of `gh`, made where nothing blocks the carry before it, reads the repository and sends nothing of the record. */
export type DraftCarry = {
  type: "draftCarry";
  requestId: number;
  id: number;
  workItemId?: number;
  directory: string;
} & CarryOf;

/** The daemon's answer to a `draftCarry` (H2). */
export interface CarryDrafted {
  type: "carryDraft";
  requestId: number;
  id: number;
  draft: CarryDraft;
}

/** Where a carry goes: an issue the daemon opens with this title and this body, or the open issue of this number, into which it writes nothing, each in the repository the carry names. */
export type CarryTo = { title: string; body: string } | { issue: number };

/** The window carries a decision or a row, in the repository `id`, at a person's press (H3), in the place `workItemId` names as for a `DraftCarry`, with the same refusals. `commit` and `repository` are the draft's, and `branch` a row's draft's, and the daemon refuses the carry where the checkout stands at another commit, for a row on another branch, or its remote `origin` names another repository by then. The daemon answers with a `carried` once it opened an issue or read an open one, and otherwise with an `error`, whose `mayStand` is set where GitHub may hold the issue all the same, or where this carry, to a new issue, waited behind another of the same decision or row that opened an issue, or may have, and made no commit, and so opened none. */
export type CarryDecision = Carry & {
  type: "carryDecision";
  requestId: number;
  id: number;
  workItemId?: number;
  repository: string;
  to: CarryTo;
};

/** The daemon's answer to a `carryDecision` once an issue holds what was carried (H3): the issue's number, its title and its address, and `unwritten`, null where the commit that writes the carry into the record was made, and otherwise the one sentence of why it was not, after which the record stands as the commit before held it and the person carries to that number. An issue GitHub opened outside the repository the carry named is answered so too. */
export interface Carried {
  type: "carried";
  requestId: number;
  issue: number;
  title: string;
  url: string;
  unwritten: string | null;
}
