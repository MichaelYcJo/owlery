// The opening of an issue on GitHub through the person's `gh`, which a carry
// of a decision or of another row of a record makes at a person's press (`daemon-carry.ts`, issue
// #139). An issue cannot be taken back, so what GitHub would refuse a title
// or a body for is refused before `gh` starts (`issueToOpen`), and an opening
// whose end does not say whether GitHub holds the issue is answered with a
// sentence that says so. `gh issue create` runs once and is never run again
// here.
//
// `gh issue create` prints the address of the issue it opened, on a line of
// its own on its output stream, and nothing where it opened none (its source
// at v2.92.0, `pkg/cmd/issue/create/create.go`). So an address it printed
// says that the issue stands, however the process then ended. It asks nothing
// where it is given a title and a body, and it fails with one code, 1,
// whether GitHub refused the opening or the answer to it was lost, so the
// sentence of such a failure leaves both open.
//
// This module reads no stored state and writes none.
import { BODY_LIMIT, type Ended, type GitHubCli, TITLE_LIMIT, runProcess, whyFailed } from "./github";
import { NOT_LOGGED_IN } from "./issues";

/** The issue an opening left on GitHub. */
export interface OpenedIssue {
  number: number;
  title: string;
  url: string;
}

/** What the person does where GitHub may hold an issue `gh` gave no address of. */
const LOOK_FIRST = "read the repository's issues on GitHub before you press again, and where the issue stands there, carry to its number";

/** The title without the white space at its ends, and the body, as an issue is opened with them. It throws one sentence where the title is empty, and where either is longer than GitHub takes. */
export function issueToOpen(given: { title: string; body: string }): { title: string; body: string } {
  const title = given.title.trim();
  if (title === "") throw new Error("An issue is opened with a title, and this one is empty.");
  const long = (what: string, holds: number, most: number): Error => new Error(`The ${what} holds ${String(holds)} characters, and GitHub takes ${String(most)} at most, so Owlery opened no issue: shorten it and press again.`);
  const characters = Array.from(title).length;
  if (characters > TITLE_LIMIT) throw long("title", characters, TITLE_LIMIT);
  if (given.body.length > BODY_LIMIT) throw long("body", given.body.length, BODY_LIMIT);
  return { title, body: given.body };
}

/** The number and the address of the issue `gh issue create` printed the address of, the last such line, or null where it printed none. */
export function openedOf(printed: string): { number: number; url: string } | null {
  const last = [...printed.matchAll(/^\s*(https?:\/\/\S+\/issues\/([1-9][0-9]*))\s*$/gmu)].at(-1);
  return last === undefined ? null : { number: Number(last[2]), url: last[1] ?? "" };
}

/** The sentence an opening that printed no address is answered with, and whether it says that GitHub may hold the issue. */
function whyNotOpened(cli: GitHubCli, ended: Ended): { says: string; mayStand: boolean } {
  const why = whyFailed("gh issue create", ended, cli.limitMs)?.replace(/\.+$/u, "") ?? "gh issue create printed no address of an issue";
  // A process that did not start opened nothing. One that was ended, or that exited with 0, may have.
  if (ended.error !== null) return { says: `${why}.`, mayStand: false };
  if (ended.code === null || ended.code === 0 || ended.stopped) return { says: `${why}, so GitHub may hold the issue: ${LOOK_FIRST}.`, mayStand: true };
  if (ended.code === NOT_LOGGED_IN) return { says: "gh is not logged in to GitHub, so Owlery cannot open the issue: run `gh auth login` in a terminal, then press again.", mayStand: false };
  return { says: `${why}; where that does not say that GitHub refused the issue, GitHub may hold it, so ${LOOK_FIRST}.`, mayStand: true };
}

/**
 * Opens one issue in the repository at that web address, which `gh` takes as
 * `--repo` and so picks none of the checkout's remotes itself, with a title
 * and a body `issueToOpen` gave, and gives it. The body reaches
 * `gh` on its standard input. It throws one sentence where `gh` printed no
 * address of an issue, which says where GitHub may hold it all the same, and
 * the error's `mayStand` is then true.
 */
export async function openIssue(cli: GitHubCli, repository: string, { title, body }: { title: string; body: string }): Promise<OpenedIssue> {
  const [command, ...first] = cli.gh;
  const ended = await runProcess(command, [...first, "issue", "create", "--repo", repository, "--title", title, "--body-file", "-"], { cwd: cli.cwd, env: cli.env, limitMs: cli.limitMs, ended: cli.ended, input: body });
  const opened = openedOf(ended.out);
  if (opened === null) {
    const { says, mayStand } = whyNotOpened(cli, ended);
    throw Object.assign(new Error(says), { mayStand });
  }
  return { ...opened, title };
}
