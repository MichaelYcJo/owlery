// Which lines of the person's patterns do nothing now, a subject of its own
// (#2036): the idle lines. A line that opens with `!` is idle where nothing
// it matches is kept out once every line has acted: each path it matches is
// copied all the same, or it matches none of what the texts name. Any other
// line is idle where it names nothing that git ignores. The repository's own
// patterns are not judged, since the person's settings do not write them.
// The reading of the paths and git's answer for a line are
// `included-paths.ts`'s, so a line is judged by the match the copy goes by,
// and no line is read as the person may have meant it. What a Save of the
// patterns is told stands here too, and
// `daemon-repositories.ts#RepositoriesSubject.setRepository` sends it. The
// setup of a work item keeps the lines that were to keep something out and
// are idle, by the reading its files were copied by
// (`worktree-setup.ts#beginSetup`), or by the one a ready worktree was taken
// by (`ready-worktree.ts#ReadyKeeper.take`).
import type { WorktreeSetup } from "../shared/protocol-work-item";
import { type Included, isEmpty, linesOf, type PersonLine, readIncluded, takenIn, whyOf, withMatcher } from "./included-paths";

/** An idle line of the person's patterns. */
export interface IdleLine {
  /** The line as the person wrote it, without its line end. */
  line: string;
  /** Whether it opens with `!`, so it was to keep something out. */
  leavesOut: boolean;
}

/** The idle lines in the order the person wrote them, or why they could not be read. */
export type IdleLines = { lines: IdleLine[]; failure: null } | { lines: []; failure: string };

/**
 * Those of `lines`, lines of the person's patterns as `linesOf` gives them,
 * that are idle by `included`, the reading of the paths of `repo` that those
 * patterns gave. Git is asked about each line by itself. It throws where git
 * fails. A line of white space alone, which git may read as a pattern, is no
 * line to tell a person of.
 */
export async function idleAmong(repo: string, lines: PersonLine[], included: Pick<Included, "keptOut" | "ignored">): Promise<IdleLine[]> {
  return withMatcher(repo, async (matched) => {
    const idle: IdleLine[] = [];
    for (const { line, leavesOut, pattern } of lines) {
      if (line.trim() === "") continue;
      // The copy passes over an empty pattern (`included-paths.ts#stepsOf`), which git would match with the name of each folder kept out.
      const acts = isEmpty(pattern) ? false : leavesOut ? (await matched(`${pattern}\n`, included.keptOut)).size > 0 : (await takenIn(repo, `${pattern}\n`, included.ignored)).length > 0;
      if (!acts) idle.push({ line, leavesOut });
    }
    return idle;
  });
}

/** The idle lines of `own`, the person's patterns for the repository whose main checkout is `repo`, as git reads both now. */
export async function idleLines(repo: string, own: string): Promise<IdleLines> {
  try {
    return { lines: await idleAmong(repo, linesOf(own), await readIncluded(repo, own)), failure: null };
  } catch (error) {
    return { lines: [], failure: whyOf(error) };
  }
}

/**
 * The field a setup holds of the idle lines of `own`, the person's patterns
 * for the repository whose main checkout is `repo`, that open with `!`, by
 * `included`, the reading the setup's files were copied or taken by; no field
 * where no such line is idle. Where anything is kept out, git is asked about
 * each such line by itself. Where git fails there, the field is absent too and the daemon's log says
 * why: the copy stands, and no setup fails for a line that could not be
 * judged. Nothing is thrown.
 */
export async function idleKeepOuts(repo: string, own: string | null, included: Pick<Included, "keptOut" | "ignored">): Promise<Pick<WorktreeSetup, "idleKeepOuts">> {
  const lines = own === null ? [] : linesOf(own).filter(({ leavesOut }) => leavesOut);
  if (lines.length === 0) return {};
  try {
    const idle = await idleAmong(repo, lines, included);
    return idle.length === 0 ? {} : { idleKeepOuts: idle.map(({ line }) => line) };
  } catch (error) {
    console.error(`which lines of the files to copy of ${repo} keep nothing out could not be told: ${whyOf(error)}`);
    return {};
  }
}

/** What the answer to a Save that set the patterns says of their idle lines, after its opening (`repository-settings.ts#savedSays`), or undefined where each line does something. Each line stands between quotation marks, so a space at its start is seen. */
export function idleSays({ lines, failure }: IdleLines): string | undefined {
  if (failure !== null) return `Owlery could not tell what the lines of "Your files to copy" name: ${failure}`;
  if (lines.length === 0) return undefined;
  const head = lines.length === 1 ? 'This line of "Your files to copy" does nothing now:' : 'These lines of "Your files to copy" do nothing now:';
  return [head, ...lines.map(({ line }) => `"${line}"`), "A file such a line was meant to keep out may be copied into new worktrees. The line can stay for a file that does not exist yet."].join("\n");
}
