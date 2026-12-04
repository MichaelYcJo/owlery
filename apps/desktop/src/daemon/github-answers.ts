// GitHub's last answer to a search of the dialog of a repository's shared
// workflows, kept for a minute in the daemon's memory alone (docs/iadd.md,
// *Where a workflow is stored, and how one is shared*): a search of
// repositories by the person's words, as they typed them, and a count of a
// source's copies by its address. GitHub allows a person 30 searches of
// repositories and 10 searches of code a minute, so a request asked again
// within a minute of GitHub's answer is answered from that answer, with the
// time GitHub gave it, and calls no `gh`. A refusal or a failure is not kept,
// so the next request calls `gh` again, and nothing is kept past a minute.
// A request asked while the call of the same key runs waits for that call
// and is given its answer, or its refusal.
//
// It stores nothing on disk, so a daemon that starts again keeps no answer.

/** How long an answer is kept: the window of GitHub's limits of searches. */
export const KEPT_MS = 60_000;

/** An answer, when GitHub gave it in milliseconds since the epoch, and whether it was given from the answer kept, with no call. */
export interface Answered<T> {
  answer: T;
  at: number;
  kept: boolean;
}

/** The answers of one kind of request, each by its key. */
export class GitHubAnswers<T> {
  // The last answer of each key, with when GitHub gave it. An entry past the minute is let go at the next answer kept.
  private readonly answers = new Map<string, { answer: T; at: number }>();
  // The call of each key under way, which a request of the same key waits for.
  private readonly asking = new Map<string, Promise<Answered<T>>>();

  constructor(private readonly now: () => number = Date.now) {}

  /** How many answers the keeper holds: none GitHub gave a minute or more before the last answer kept. */
  get held(): number {
    return this.answers.size;
  }

  /** The answer kept for `key` where GitHub gave it less than `KEPT_MS` ago, or null. */
  kept(key: string): { answer: T; at: number } | null {
    const held = this.answers.get(key);
    return held !== undefined && this.now() - held.at < KEPT_MS ? held : null;
  }

  /**
   * The answer to `key`: the one kept where GitHub gave it less than a
   * minute ago, the call of that key under way where one runs, and
   * otherwise `ask`'s, kept with the time it ended where it gives one. A
   * refusal of `ask` is the request's and is kept nowhere.
   */
  answer(key: string, ask: () => Promise<T>): Promise<Answered<T>> {
    const held = this.kept(key);
    if (held !== null) return Promise.resolve({ ...held, kept: true });
    const running = this.asking.get(key);
    if (running !== undefined) return running;
    const asked = (async (): Promise<Answered<T>> => {
      try {
        // `ask` runs after the call is held under its key, so a refusal it throws at once lets the key go too.
        const answer = await Promise.resolve().then(ask);
        const at = this.now();
        for (const [each, { at: given }] of this.answers) if (at - given >= KEPT_MS) this.answers.delete(each);
        this.answers.set(key, { answer, at });
        return { answer, at, kept: false };
      } finally {
        this.asking.delete(key);
      }
    })();
    this.asking.set(key, asked);
    return asked;
  }
}
