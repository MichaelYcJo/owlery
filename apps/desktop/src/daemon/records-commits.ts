// Which of a work item's commits are the records' alone, and how many of a
// branch's commits are not: the rule the approval line's crafter place counts
// a build by. It reads nothing: it is given the paths each commit changed, as
// git prints them from the repository's top, and the work item's directory
// from the same top. Which commits it is given, and how a merge's paths are
// read, is the caller's (`branch-since-base.ts#buildCommits`).

/**
 * Whether a commit that changed `paths` is the records' alone: it changed at
 * least one path, and every path it changed stands under `directory`. A path
 * stands under the directory by its whole folder names, so a path under a
 * sibling whose name opens with the directory's name stands outside it, and
 * so does a file at the directory's own path. A moved file is given as the
 * path it left and the path it took, so a move into the directory or out of
 * it makes the commit no commit of the records. A closing `/` of the
 * directory is read as none.
 */
export function recordsAlone(paths: readonly string[], directory: string): boolean {
  const under = `${directory.replace(/\/+$/u, "")}/`;
  return paths.length > 0 && paths.every((path) => path.startsWith(under));
}

/** How many of the commits, each given by the paths it changed, are not the records' alone (`recordsAlone`). */
export function buildCommitCount(commits: readonly (readonly string[])[], directory: string): number {
  return commits.filter((paths) => !recordsAlone(paths, directory)).length;
}
