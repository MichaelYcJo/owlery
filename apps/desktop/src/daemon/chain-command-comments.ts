// The chain command's subcommand `comments`: it commits the record of the
// pass of a batch of the person's line comments that a pane's session made,
// once `owed` printed the step `comments` and handed the crafter's prompt
// (`chain-command-stages.ts#owed`). The record is committed through the
// module the daemon's chain commits it with (`comment-stages.ts`), so a pass
// in a pane and one in the daemon's chain are held by one set of checks.
import { stoppedSays, ChainStop } from "./chain/says";
import { THE_SESSION, isSessionId } from "./record-blocks";
import { commentsCommitted, commentsRound, recordComments } from "./comment-stages";
import { worktreeHead } from "./commit-reads";
import { type CommandContext, Refusal, baseHere, here, parsed } from "./chain-command-here";
import { declared, owedHere, owes, placeOf, standingHere, tell } from "./chain-command-stages";

/**
 * Commits the batch's record the pass left, with the pass's session in the
 * commit's trailer (`comment-stages.ts#recordComments`), and prints
 * `recorded: "comments"`, the batch and the commit. `--by` takes the id of
 * the subagent that made the pass, or `the session` where the session made
 * it itself. Where the records owe another step it refuses with the step
 * they owe, and where the pass left a comment with no close block, or one
 * check of the record does not hold, it refuses with the sentence the
 * daemon's chain stops with (`chain/says.ts#stoppedSays`), and commits
 * nothing. Once the record is committed it tells the daemon that the
 * worktree's stage ended; a refused call tells nothing.
 */
export async function comments(context: CommandContext, args: readonly string[]): Promise<object> {
  const { options } = parsed(args, ["--by"]);
  const by = options.get("--by");
  if (by === undefined || (by !== THE_SESSION && !isSessionId(by))) throw new Refusal(`\`comments\` takes \`--by\` with the id of the subagent that made the pass, one word that holds no comma, or \`${THE_SESSION}\` where the session made it itself.`);
  const at = declared(await here(context));
  const base = await baseHere(context, at, undefined);
  const standing = await standingHere(at, base);
  const step = owes((await owedHere(context, at, standing)).step, "comments", "comments");
  try {
    const place = placeOf(at);
    await recordComments(place, standing, step, { committed: await commentsCommitted(place, standing, step), answer: "", builtBy: by });
    const commit = await worktreeHead(at.worktree);
    await tell(context, { is: "stage-ended", folder: at.worktree });
    return { recorded: "comments", batch: step.batch, commit };
  } catch (error) {
    if (!(error instanceof ChainStop)) throw error;
    throw new Refusal(stoppedSays("fix-pass", commentsRound(standing), error.message));
  }
}
