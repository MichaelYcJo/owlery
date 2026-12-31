// layer: logic
// When a release's signature is tried
// (`src/daemon/release-signature-tries.ts`, #2065's `frame/design.md` H4):
// at once, then after a minute and twice as long after each further failure,
// to an hour, by a clock the case moves, with the last sentence at each read
// between. No git runs here: the settle and the tag that sign with a real one
// stand in `daemon-release-signature.test.ts`.
import { describe, expect, it } from "vitest";
import { ReleaseLeft } from "../src/daemon/release-removal";
import { SignatureStop, SignatureTries, type SigningGit } from "../src/daemon/release-signature-tries";

const MINUTE = 60_000;

/** The tries on a clock of the case's own, with a step for a release by its id that signs while `on.signs`, and fails with the words of `on.fails` while they stand. `made` counts the runs of what the step makes, signed or not. */
function tries() {
  const on: { now: number; signs: boolean | Error; fails: string | Error | null } = { now: 0, signs: true, fails: null };
  const made = { signed: 0, unsigned: 0 };
  const git: SigningGit = () => Promise.resolve("signed");
  const all = new SignatureTries(() => on.now);
  const read = (id = 1): Promise<string> =>
    all.step(id, { signs: () => (on.signs instanceof Error ? Promise.reject(on.signs) : Promise.resolve(on.signs)), git }, (error) => new SignatureStop(`stopped: ${(error as Error).message}`, true))(async (sign) => {
      made[sign === null ? "unsigned" : "signed"] += 1;
      if (on.fails !== null) throw on.fails instanceof Error ? on.fails : new Error(on.fails);
      return sign === null ? "unsigned" : sign([]);
    });
  return { on, made, read };
}

describe("the tries to sign for a release", () => {
  it("waits a minute after a failed try and twice as long after each further one, to an hour, and gives the last sentence at each read between", async () => {
    const { on, made, read } = tries();
    on.fails = "no key";
    await expect(read()).rejects.toThrow("stopped: no key");
    for (const minutes of [1, 2, 4, 8, 16, 32, 60, 60]) {
      const before = made.signed;
      on.now += minutes * MINUTE - 1;
      await expect(read()).rejects.toBeInstanceOf(SignatureStop);
      expect(made.signed).toBe(before);
      on.now += 1;
      await expect(read()).rejects.toThrow("stopped: no key");
      expect(made.signed).toBe(before + 1);
    }
  });

  it("holds one release's tries apart from another's, and starts again from a minute after a signature that worked", async () => {
    const { on, made, read } = tries();
    on.fails = "no key";
    await expect(read(1)).rejects.toThrow();
    on.now += MINUTE;
    await expect(read(1)).rejects.toThrow();
    on.fails = null;
    expect(await read(2)).toBe("signed");
    on.now += 2 * MINUTE;
    expect(await read(1)).toBe("signed");
    on.fails = "no key again";
    await expect(read(1)).rejects.toThrow("stopped: no key again");
    on.now += MINUTE;
    const before = made.signed;
    await expect(read(1)).rejects.toThrow();
    expect(made.signed).toBe(before + 1);
  });

  it("counts no try where the push after the signature was not started, throws that on, and signs at the next read (#2194)", async () => {
    const { on, made, read } = tries();
    on.fails = new ReleaseLeft("the release is left");
    await expect(read()).rejects.toBe(on.fails);
    on.fails = null;
    expect([await read(), made.signed]).toEqual(["signed", 2]);
  });

  it("makes it unsigned at the next read once the setting reads off, and forgets the waits", async () => {
    const { on, made, read } = tries();
    on.fails = "no key";
    await expect(read()).rejects.toThrow();
    on.fails = null;
    on.signs = false;
    expect(await read()).toBe("unsigned");
    on.signs = true;
    expect(await read()).toBe("signed");
    expect(made).toEqual({ signed: 2, unsigned: 1 });
  });

  it("throws what failed as it is where nothing signs or the setting does not read, and has no next read wait for it", async () => {
    const { on, made, read } = tries();
    on.signs = false;
    on.fails = "the push was refused";
    await expect(read()).rejects.toThrow(/^the push was refused$/u);
    on.signs = new Error("bad boolean");
    await expect(read()).rejects.toThrow(/^bad boolean$/u);
    on.signs = true;
    on.fails = null;
    expect(await read()).toBe("signed");
    expect(made).toEqual({ signed: 1, unsigned: 1 });
  });
});
