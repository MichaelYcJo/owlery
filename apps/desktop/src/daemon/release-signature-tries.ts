// When a release's signature is tried, for the commits of its settle
// (`daemon-release-settle.ts`) and for its tag (`release-close-github.ts#tagRelease`),
// which share these tries (#2065's `frame/design.md` H4). A signing program
// can ask the person at each try, and a release's close is read every two
// minutes, so after a try that failed no other starts until its wait is over:
// a minute, and twice the last one after each further failure, to an hour at
// most (`word-tries.ts#waitAfter`). A step that signed and ended well ends
// the waits, and so does the setting read as off, so the next read then goes
// on with no signature. Between two tries each read gives the last one's sentence.
//
// The tries live in the daemon's memory alone, by the release's id, so a
// daemon that starts again tries at its first read. The module starts no
// process: how git is asked and run is `signing-git.ts`'s, and what a stop
// says is its caller's.
import { ReleaseLeft } from "./release-removal";
import { waitAfter } from "./word-tries";

/** A git whose command signs what it makes: it gives what git printed, and throws where git made nothing. */
export type SigningGit = (args: readonly string[]) => Promise<string>;

/** Runs `make`, which makes and signs what one step of a release's close owes, where a try is due. `make` is given the git that signs, or null where the person's settings sign nothing there. */
export type SigningStep = <T>(make: (sign: SigningGit | null) => Promise<T>) => Promise<T>;

/** Why a step that signs stopped, as the sentence the release's row shows, with whether only the person's act ends it. A step throws it at the try that failed, and at each read until the next one is due. */
export class SignatureStop extends Error {
  constructor(
    readonly says: string,
    readonly heldForPerson: boolean,
  ) {
    super(says);
  }
}

/** The failed tries of one release: how many failed one after another, when the next is due by the daemon's clock, and the stop of the last. */
interface Tries {
  failures: number;
  due: number;
  stop: SignatureStop;
}

/** The tries to sign of the releases' settles, or of their tags. */
export class SignatureTries {
  private readonly tries = new Map<number, Tries>();

  constructor(private readonly now: () => number) {}

  /**
   * The step of the release `id` that may sign: `signs` says whether the
   * person's settings sign there, read anew at each read, `git` is the git
   * that signs, and `stopOf` says what a failure of `make` stops the step
   * with. Whatever fails in a `make` that signs counts as a failed try, a
   * push after the signature among them, since the next try asks the signing
   * program again, but for a push that was not started since the repository
   * is being removed (`ReleaseLeft`), which is thrown on. A `make` that signs nothing throws what it throws, and
   * what `signs` throws counts as no try.
   */
  step(id: number, { signs, git }: { signs: () => Promise<boolean>; git: SigningGit }, stopOf: (error: unknown) => SignatureStop): SigningStep {
    return async (make) => {
      if (!(await signs())) {
        this.tries.delete(id);
        return make(null);
      }
      const tried = this.tries.get(id);
      if (tried !== undefined && this.now() < tried.due) throw tried.stop;
      try {
        const made = await make(git);
        this.tries.delete(id);
        return made;
      } catch (error) {
        if (error instanceof ReleaseLeft) throw error;
        const failures = (tried?.failures ?? 0) + 1;
        const stop = stopOf(error);
        this.tries.set(id, { failures, due: this.now() + waitAfter(failures), stop });
        throw stop;
      }
    };
  }
}
