// The carry of a reversed decision to an issue, from the dialog of a
// repository's settle (H2 and H3 of #139): the window's ask for the draft of
// the issue and the daemon's answer, which write nothing, and the window's
// carry, at a person's press, and the daemon's answer, which `protocol.ts`
// carries. The daemon's subject is `daemon/daemon-carry.ts`.

/** A reversed decision a person carries: its work item's directory as the settle's plan names it (`protocol-settle.ts#SettleKept`), its id (`protocol-settle.ts#SettleRow`), and the full id of the commit the person's draft was read at. */
export interface Carry {
  directory: string;
  decision: number;
  commit: string;
}

/** The draft of the issue a carry opens, and what the carry then names: the commit the record was read at, the repository its issue goes to, and why it cannot now be made, as one sentence, or null. `repository` is the web address of the repository the main checkout's remote `origin` names, as GitHub answers it, and null where none could be read or where the draft was blocked before that read. The title and the body are empty where the decision is not `reversed`, since there is no reversal to hand on. */
export interface CarryDraft extends Carry {
  title: string;
  body: string;
  repository: string | null;
  blocked: string | null;
}

/** The window asks for the draft of the carry of a decision, in the repository `id`, as the dialog opens (H2). The daemon answers with a `carryDraft`, or with an `error` where it cannot read the repository, the commit or the record. It writes nothing, and its one call of `gh`, made where nothing blocks the carry before it, reads the repository and sends nothing of the record. */
export interface DraftCarry {
  type: "draftCarry";
  requestId: number;
  id: number;
  directory: string;
  decision: number;
}

/** The daemon's answer to a `draftCarry` (H2). */
export interface CarryDrafted {
  type: "carryDraft";
  requestId: number;
  id: number;
  draft: CarryDraft;
}

/** Where a carry takes a decision: an issue the daemon opens with this title and this body, or the open issue of this number, into which it writes nothing, each in the repository the carry names. */
export type CarryTo = { title: string; body: string } | { issue: number };

/** The window carries a decision, in the repository `id`, at a person's press (H3). `commit` and `repository` are the draft's, and the daemon refuses the carry where the checkout stands at another commit or its remote `origin` names another repository by then. The daemon answers with a `carried` once it opened an issue or read an open one, and otherwise with an `error`, whose `mayStand` is set where GitHub may hold the issue all the same, or where this carry, to a new issue, waited behind another of the decision that opened an issue, or may have, and made no commit, and so opened none. */
export interface CarryDecision extends Carry {
  type: "carryDecision";
  requestId: number;
  id: number;
  repository: string;
  to: CarryTo;
}

/** The daemon's answer to a `carryDecision` once an issue holds the decision (H3): the issue's number, its title and its address, and `unwritten`, null where the commit that writes the decision `carried` was made, and otherwise the one sentence of why it was not, after which the record stands as the commit before held it and the person carries to that number. An issue GitHub opened outside the repository the carry named is answered so too. */
export interface Carried {
  type: "carried";
  requestId: number;
  issue: number;
  title: string;
  url: string;
  unwritten: string | null;
}
