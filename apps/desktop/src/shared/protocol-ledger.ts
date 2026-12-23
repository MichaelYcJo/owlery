// What a turn used, by model, and the cost ledger's entry of a stage that
// ended.
import type { ChainStageKind } from "./protocol-chain";
import type { RoleStage } from "./protocol-roles";

/** What one model used in a turn. A count is null where the agent reported none. */
export interface ModelUsage {
  /** The model's name, as the agent names it. */
  model: string;
  inputTokens: number | null;
  outputTokens: number | null;
  /** The tokens read from the cache, and the tokens written to it. */
  cacheReadTokens: number | null;
  cacheWriteTokens: number | null;
  /** The model's part of the cost in US dollars, or null where the agent reported none. */
  costUsd: number | null;
}

/** What a turn used, as its adapter reports it. */
export interface Usage {
  /** The turn's cost in US dollars, or null where the agent reported none. */
  costUsd: number | null;
  /** True unless the adapter knows the session's login is billed for each token: the cost is then a value converted at API prices and no charge. */
  converted: boolean;
  /** Present, and true, where the turn's cost is a guess: an amount the agent reported for a model it held no price for. It stands only beside a `costUsd` that is a number. Absent reads as not known to be a guess, which is also what an entry written before entries named it says. */
  guessed?: true;
  /** One for each model the agent reported, in the agent's order. */
  models: ModelUsage[];
}

/** The stage an entry of the ledger is for: a pair of `protocol-roles.ts#ROLE_STAGES`, the broad gate, or null for a headless session with no role, which only a daemon before release 0.0.5 started and entered. */
export type LedgerStage = RoleStage | { role: null; stage: "gate" } | null;

/** One entry of the cost ledger: one stage of a work item that ended, or a session the daemon began for a repository and no work item that ended. */
export interface LedgerEntry {
  /** The work item, or `protocol-sessions.ts#NO_WORK_ITEM` for a session of no work item. */
  workItemId: number;
  /** The top-level folder of the repository's main checkout, and the work item's branch, as they stood when the stage started: null where the work item had no branch yet, and for a session of no work item. */
  repo: string;
  branch: string | null;
  stage: LedgerStage;
  /** The stage of the work item's chain the entry is for, by the kind and the round its `protocol-chain.ts#ChainStage` holds, or null for a session no chain started. The pair in `stage` does not tell a ruling from a judgment, and the kind does. */
  chain: { kind: ChainStageKind; round: number } | null;
  /** The daemon's clock at the stage's start and at its end. */
  startedAt: number;
  endedAt: number;
  state: "finished" | "failed";
  /** What stopped the stage before it ended by itself: its limit, a request, or the daemon's own stop. Null where it ended by itself. */
  stopped: "limit" | "request" | "daemon" | null;
  /** What the stage used: what its result reported, or for a stage that ended with none, its part of the total the agent's own log holds, or else what its ended model calls used, with no cost (`daemon/stopped-usage.ts`). Null where none of them is known. */
  usage: Usage | null;
  /** The account the stage ran under, by its id and its name as they stood when the stage started, or null for a broad gate, which runs no agent. A line written before entries named the account holds none, and the daemon reads it as null. */
  account?: { id: number; name: string } | null;
  /** The model the stage was launched on, as the order of precedence gave it (`daemon/stage-models.ts#modelFor`), or for a stage a pane's session runs, the model `owed` handed it (`daemon/pane-stage-entries.ts`); null for the CLI's own default, for a broad gate, and for a pane's stage whose chain command told no model. A line written before entries named the model holds none, and the daemon reads it as null. */
  model?: string | null;
  /** The commit the worktree's head named when the stage's session started its run, after any wait for the machine, or the commit a broad gate's command ran on. Null where git named none, and in a line written before entries named it, which the daemon reads as null. */
  head?: string | null;
  /** The session's own id as its agent named it, or null for a broad gate, for a session whose agent named none before it ended, and in a line written before entries named it. */
  session?: string | null;
  /** The agent's definition and the documents the stage's launch carried after the ones every role is given, as the workflow the daemon loaded gave the stage: in `agent`, a definition of the role bundle by its path in the bundle, or a definition of a repository's own workflow's folder by its path from the repository's top; in `documents`, a document of the role bundle by its path in the bundle, a document of a repository's own workflow or inspector module by its path from the repository's top, and, last, the record template where the stage carries one (`daemon/workflow.ts#Stage.template`). Null for a broad gate, for a session begun where no workflow was loaded, and in a line written before entries named it. */
  given?: { agent: string; documents: string[] } | null;
  /** How far each usage window of the stage's account rose while the stage ran, read from the limit values the stage's own session handed over (`daemon/stage-windows.ts#stageWindows`), and for a stage a pane's session ran, from those its pane's status line handed over while the daemon held the stage (`daemon/pane-stage-entries.ts#entryOfHeld`): one item for each window a value with a used share and a reset time named, in the order each window's first such value arrived, with `window` the window's name as the adapter gave it or null where it gave none, `from` the used share, a fraction from 0 to 1, of its first such value, `to` that of its last, and `resetsAt` the reset time both give, on the daemon's clock in milliseconds. A window that reset during the stage, or whose share fell, has no item. Null where no window has one, so a list is never empty, in an entry the daemon reads no stream of, a broad gate's or a stage a crash cut, in a pane's stage's whose status line handed over no value, and in a line written before entries named it, which the daemon reads as null. */
  windows?: { window: string | null; from: number; to: number; resetsAt: number }[] | null;
  /** How the stage's session stood as it ended, from which a reader can tell what going on with it would cost (`daemon/stage-kept.ts#keptOf`): `context` the most tokens one of its model calls was given, its input tokens, those read from the cache and those written to it added up; `until` the time to which the provider keeps that context in its cache, on the daemon's clock in milliseconds, which is when the daemon read the end of the session's last model call plus the lifetime the session's cache writes named, the shorter where they named two; and `rules` a digest of the rules text, the agent's definition and Owlery's version the session was launched under (`daemon/adapters/adapter.ts#RoleRun.rules`). Null where the agent reported no call with a count or named no lifetime, in an entry the daemon reads no stream of, a pane's stage's, a broad gate's or a stage a crash cut, and in a line written before entries named it, which the daemon reads as null. */
  kept?: { context: number; until: number; rules: string } | null;
  /** The conversation the stage's session was asked to go on with, by its id (`daemon/session-resume.ts#resumeOf`), which is named whether or not the session came to name itself in `session`. `usage` is what this start used alone. Null for a session started on a new conversation, and in a line written before entries named it, which the daemon reads as null. */
  resumed?: string | null;
}
