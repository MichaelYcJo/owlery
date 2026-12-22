// What a party is told of the sentences a change adds about its code: the
// paragraph a crafter's prompt names their read with, for a build and for a
// pass, and how far the repair of a `withheld` verdict goes, which the chain
// command's `inspect` prints beside the inspector's reason. An inspector
// withholds on such a sentence where the code contradicts it (issue #1786).
// The module reads no file and starts nothing.

/** The lead of the rule of the bundle's `agents/crafter.md` that `addedSentencesLine` cites. */
export const ADDED_SENTENCES_RULE = "Before a build or a pass hands back, each sentence it adds about the code is read against the code";

/**
 * The paragraph of a crafter's prompt that names the read of the sentences
 * its commits add about the code: the commits, the places such a sentence
 * stands in, and the rule of the crafter's definition that says how they are
 * read. For a build, `after` is the commit the prompt names as the one the
 * phase starts after, so the commits of an earlier stage of the phase are
 * among them. For a pass it is null, and the commits are those of the pass,
 * those of an earlier session of it that ended before its hand-back among
 * them. It names no sentence of the change, since whether a line says what
 * the code does is the crafter's to judge.
 */
export function addedSentencesLine(after: string | null): string {
  const commits = after === null ? "the commits of this pass, whichever session of the pass made them," : `the commits of this phase after \`${after}\`, whichever stage of the phase made them,`;
  return `Before you hand back, read each sentence about the code that ${commits} add or rewrite in a document, a docstring, a comment, a definition or a message, and each one you write in \`changelog.md\`, against that code, and correct each one the code contradicts, as the rule of \`agents/crafter.md\` *${ADDED_SENTENCES_RULE}* states.`;
}

/** What `inspect` of the chain command prints under `repair` where the verdict is `withheld`: how far the repair of the inspector's reason goes. */
export const WITHHELD_REPAIR =
  "The repair changes what the reason names and nothing else. Where the reason names a sentence, rewrite that sentence, and each other place that states the same fact, to what the code does, and add no clause the reason did not name: the next inspection reads an added clause against the code too.";
