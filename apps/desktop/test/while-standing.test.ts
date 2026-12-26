// layer: logic
// A read of a worktree that stood through the whole of it
// (`src/daemon/diff-reads.ts#whileStanding`, #1225): refused where the folder
// is gone once the read ended, once the lists say so, made again where the
// folder, or one above it, went and stands again, and made once where nothing
// moved the folder and where the disk refuses its times.
// Each case hands it a read of its own over a folder it moves, and starts no
// git. What a daemon answers and tells of such a read is
// `daemon-gone-reads.test.ts`'s.
import { mkdirSync, mkdtempSync, renameSync, rmSync, statSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { whileStanding } from "../src/daemon/diff-reads";

vi.mock("node:fs", async (importOriginal) => {
  const fs = await importOriginal<typeof import("node:fs")>();
  return { ...fs, statSync: vi.fn(fs.statSync) };
});

const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const cleanup of cleanups.splice(0)) cleanup();
});

/** A worktree's folder two under a temporary one, so that no other run's temporary folder is beside it or beside the one it stands in, its moves, and the sentence a read of it is refused with while it is gone. */
function folder() {
  const base = mkdtempSync(join(tmpdir(), "owlery-while-standing-"));
  cleanups.push(() => rmSync(base, { recursive: true, force: true }));
  const worktree = join(base, "stands", "worktree");
  mkdirSync(worktree, { recursive: true });
  return {
    base,
    worktree,
    goes: () => renameSync(worktree, `${worktree}.away`),
    comesBack: () => renameSync(`${worktree}.away`, worktree),
    gone: `The worktree ${worktree} is gone, so Owlery cannot read its changes.`,
  };
}

/** A read that does the step of its turn, the last one's at each turn past them, and gives the number of its turn. */
function reading(...steps: (() => void)[]) {
  let turns = 0;
  const read = async (): Promise<number> => {
    turns += 1;
    steps[Math.min(turns, steps.length) - 1]?.();
    return turns;
  };
  return { read, turns: () => turns };
}

/** The lists where no read may have them tell anything. */
const toldNothing = (): boolean => {
  throw new Error("the lists were asked to tell that the folder is gone");
};

describe("a read of a worktree that stood through it", () => {
  it.each(["an answer", "a failure"])("is refused as one of a worktree that is gone where the folder went under it, whatever it gave, %s, once the lists say so (S3)", async (gave) => {
    const { worktree, goes, gone } = folder();
    const { read, turns } = reading(() => {
      goes();
      if (gave === "a failure") throw new Error("spawn git ENOENT");
    });
    let told = 0;
    await expect(whileStanding(worktree, read, () => ((told += 1), true))).rejects.toThrow(gone);
    expect([told, turns()]).toEqual([1, 1]);
  });

  it("is made again where the folder went and stands again before the answer, whatever it gave, and tells no list (S4)", async () => {
    const { worktree, goes, comesBack } = folder();
    const { read } = reading(
      () => {
        goes();
        comesBack();
      },
      () => {
        goes();
        comesBack();
        throw new Error("spawn git ENOENT");
      },
      () => undefined,
    );
    expect(await whileStanding(worktree, read, toldNothing)).toBe(3);
  });

  it.each([
    ["the folder it stands in", (worktree: string) => [worktree, dirname(worktree)]],
    ["a folder further above", (worktree: string) => [worktree, dirname(dirname(worktree))]],
    [
      "the folder a link stands for",
      (worktree: string) => {
        const link = join(dirname(dirname(worktree)), "link");
        symlinkSync(worktree, link);
        return [link, worktree];
      },
    ],
  ])("is made again where %s went and stands again before the answer, and tells no list (S4)", async (_which, given) => {
    const [asked, moved] = given(folder().worktree) as [string, string];
    const { read } = reading(
      () => {
        renameSync(moved, `${moved}.away`);
        renameSync(`${moved}.away`, moved);
        throw new Error("spawn git ENOENT");
      },
      () => undefined,
    );
    expect(await whileStanding(asked, read, toldNothing)).toBe(2);
  });

  it("is made once, and tells no list, where the folder stands and the disk refuses its times", async () => {
    const { worktree } = folder();
    // As `chmod +a "everyone deny readattr"` on the folder has it.
    const refuses = (): never => {
      throw new Error(`EACCES: permission denied, stat '${worktree}'`);
    };
    vi.mocked(statSync).mockImplementationOnce(refuses).mockImplementationOnce(refuses);
    expect(await whileStanding(worktree, reading(() => undefined).read, toldNothing)).toBe(1);
    // Both looks at the folder were refused.
    expect(vi.mocked(statSync).mock.results.slice(-2).map(({ type }) => type)).toEqual(["throw", "throw"]);
  });

  it("is made again where the folder was gone as it began and stands once it ended (S4)", async () => {
    const { worktree, goes, comesBack, gone } = folder();
    goes();
    const { read } = reading(
      () => {
        comesBack();
        throw new Error(gone);
      },
      () => undefined,
    );
    expect(await whileStanding(worktree, read, toldNothing)).toBe(2);
  });

  it("is made again where the folder is gone once it ended and back as the lists are told, so they do not say that it is gone (S4)", async () => {
    const { worktree, goes, comesBack } = folder();
    const { read } = reading(goes, () => undefined);
    let told = 0;
    const tellGone = (): boolean => {
      told += 1;
      comesBack();
      return false;
    };
    expect(await whileStanding(worktree, read, tellGone)).toBe(2);
    expect(told).toBe(1);
  });

  it("is made once where an entry is made at the folder's top or a folder beside it, and gives what the read threw where the folder stands, with no list told (S5)", async () => {
    const { base, worktree } = folder();
    expect(await whileStanding(worktree, reading(() => writeFileSync(join(worktree, "built"), "")).read, toldNothing)).toBe(1);
    expect(await whileStanding(worktree, reading(() => mkdirSync(join(base, "stands", "another"))).read, toldNothing)).toBe(1);
    const failing = reading(() => {
      throw new Error("git's words");
    });
    await expect(whileStanding(worktree, failing.read, toldNothing)).rejects.toThrow("git's words");
    expect(failing.turns()).toBe(1);
  });

  it("is made three times at most where the folder moves under each, and gives the last one's answer", async () => {
    const { worktree, goes, comesBack } = folder();
    const { read } = reading(() => {
      goes();
      comesBack();
    });
    expect(await whileStanding(worktree, read, toldNothing)).toBe(3);
  });
});
