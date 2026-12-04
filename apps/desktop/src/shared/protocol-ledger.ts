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
  /** One for each model the agent reported, in the agent's order. */
  models: ModelUsage[];
}

/** The stage an entry of the ledger is for: a pair of `protocol-roles.ts#ROLE_STAGES`, the broad gate, or null for a headless session with no role, which only a daemon before release 0.0.5 started and entered. */
export type LedgerStage = RoleStage | { role: null; stage: "gate" } | null;

/** One entry of the cost ledger: one stage of a work item that ended. */
export interface LedgerEntry {
  workItemId: number;
  /** The top-level folder of the repository's main checkout, and the work item's branch, as they stood when the stage started: null where the work item had no branch yet. */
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
  /** What the adapter reported the stage used, or null where it reported none before the stage ended. */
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
}
