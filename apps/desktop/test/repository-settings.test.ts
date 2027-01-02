// layer: logic
// The settings a person sets on a repository, decided from a client's
// `setRepository` (`src/daemon/repository-settings.ts`): its name, icon,
// base, hidden, account, the branches the person merges and whether Owlery
// settles its releases, or the first refusal, and what the answer to a
// carried-out Save opens with. Each case gives the function
// the message and a stand-in for the read of the account, notes each read it asks for, and reads what it
// returns or the sentence it refuses with; none starts a command. The cases
// that store a setting and send it through a daemon stand in
// `daemon-repositories.test.ts` and `daemon-route-work-item.test.ts`.
import { describe, expect, it } from "vitest";
import { type SettingMessage, type SettingReads, repositorySettings, savedSays, SETTLES_RELEASES_REFUSED, SETUP_APPROVED_REFUSED, SETUP_OWN_REFUSED } from "../src/daemon/repository-settings";

const TYPES = "a repository's name, its icon and its base are each a text or null, and whether it is hidden is true or false";
const UNREAD = (patterns: string): string => `Owlery does not read ${patterns}: of a GitHub ruleset's syntax it reads *, ** and ~DEFAULT_BRANCH, and no ?, no [ ], no backslash, no other ~ name and no refs/heads/. The settings were not changed.`;

/** A read of the account that keeps account 3 alone, as `AccountsSubject.accountSetting` reads it, with each read noted in `read`. */
const accounts = (read: unknown[]): SettingReads => ({
  accountSetting: (value) => {
    read.push(value);
    if (value === undefined || value === null) return value;
    if (value !== 3) throw new Error("Owlery keeps no such account.");
    return 3;
  },
});

/** What the settings take for a message, or the sentence they refuse it with, and the reads of the account they asked for. */
function settings(message: SettingMessage): { taken: unknown; read: unknown[] } {
  const read: unknown[] = [];
  try {
    return { taken: repositorySettings(message, accounts(read)), read };
  } catch (error) {
    return { taken: error instanceof Error ? error.message : String(error), read };
  }
}

const NOTHING = { name: undefined, icon: undefined, defaultBase: undefined, hidden: undefined, accountId: undefined, personMerges: undefined, settlesReleases: undefined, setupApproved: undefined, setupOwn: undefined };

describe("the settings a person sets on a repository", () => {
  it("leaves every setting the message does not name as it is, and reads the account once", () => {
    expect(settings({})).toEqual({ taken: NOTHING, read: [undefined] });
  });

  it("takes a name, an icon and a base as a text or null, hidden as true or false, and an account the accounts keep", () => {
    expect(settings({ name: "The project", icon: "P", defaultBase: "develop", hidden: true, accountId: 3 })).toEqual({ taken: { ...NOTHING, name: "The project", icon: "P", defaultBase: "develop", hidden: true, accountId: 3 }, read: [3] });
    expect(settings({ name: null, icon: null, defaultBase: null, hidden: false, accountId: null }).taken).toEqual({ ...NOTHING, name: null, icon: null, defaultBase: null, hidden: false, accountId: null });
  });

  it("trims a name and an icon, and takes an empty one for none; a base is taken as sent", () => {
    expect(settings({ name: "  The project ", icon: " 🦉 ", defaultBase: " develop " }).taken).toEqual({ ...NOTHING, name: "The project", icon: "🦉", defaultBase: " develop " });
    expect(settings({ name: "   ", icon: "  " }).taken).toEqual({ ...NOTHING, name: null, icon: null });
  });

  it("refuses a name, an icon or a base that is no text or null, and a hidden that is no boolean, before it reads the account", () => {
    for (const wrong of [{ name: 7 }, { icon: 7 }, { defaultBase: 7 }, { hidden: "yes" }, { hidden: null }]) expect(settings({ ...wrong, accountId: 3 }), JSON.stringify(wrong)).toEqual({ taken: TYPES, read: [] });
  });

  it("takes an icon of one character as a person counts them, an emoji of several code points among them, and refuses one of two before it reads the account", () => {
    // A family of three people is seven code points and one character.
    const family = "\u{1F469}‍\u{1F469}‍\u{1F467}";
    for (const icon of [family, "한", "P"]) expect(settings({ icon }).taken, icon).toEqual({ ...NOTHING, icon });
    for (const icon of ["ab", "🦉🦉", "a b", " ab "]) expect(settings({ icon, accountId: 3 }), icon).toEqual({ taken: "An icon is one character.", read: [] });
  });

  it("refuses an account the accounts refuse, with their sentence, after the icon and before the patterns", () => {
    expect(settings({ icon: "P", accountId: 9, personMerges: "main" })).toEqual({ taken: "Owlery keeps no such account.", read: [9] });
  });

  it("takes the patterns of the branches the person merges trimmed, without blank and repeated ones, and none for null, an empty list or blank patterns alone", () => {
    expect(settings({ personMerges: [" main ", "release/*", "", "main"] }).taken).toEqual({ ...NOTHING, personMerges: ["main", "release/*"] });
    for (const none of [null, [], ["", "  "]]) expect(settings({ personMerges: none }).taken, JSON.stringify(none)).toEqual({ ...NOTHING, personMerges: null });
    expect(settings({ personMerges: ["~DEFAULT_BRANCH", "hotfix/**"] }).taken).toEqual({ ...NOTHING, personMerges: ["~DEFAULT_BRANCH", "hotfix/**"] });
  });

  it("takes whether Owlery settles the repository's releases as true or false, and refuses any other value with its sentence before it reads the account (H1, A3 of #239)", () => {
    expect(settings({ settlesReleases: true }).taken).toEqual({ ...NOTHING, settlesReleases: true });
    expect(settings({ settlesReleases: false }).taken).toEqual({ ...NOTHING, settlesReleases: false });
    expect(SETTLES_RELEASES_REFUSED).toBe("Whether Owlery settles a repository's releases is true or false.");
    for (const wrong of ["yes", 1, null, {}]) expect(settings({ settlesReleases: wrong, accountId: 3 }), JSON.stringify(wrong)).toEqual({ taken: SETTLES_RELEASES_REFUSED, read: [] });
  });

  it("refuses patterns that are no list of texts, and a list that holds a part of the ruleset syntax Owlery does not read, naming each such pattern, after it read the account", () => {
    for (const wrong of ["main", 7, ["main", 7], { 0: "main" }]) expect(settings({ accountId: 3, personMerges: wrong }), JSON.stringify(wrong)).toEqual({ taken: "the branches you merge are a list of patterns, each a text", read: [3] });
    expect(settings({ personMerges: ["release/*", "release/v?", "~ALL"] }).taken).toBe(UNREAD("release/v?, ~ALL"));
    expect(settings({ personMerges: [" refs/heads/main ", "a[b]", "back\\slash"] }).taken).toBe(UNREAD("refs/heads/main, a[b], back\\slash"));
  });

  it("takes the setup command the person approves as sent, whole, or null to take the approval back, and refuses a blank one and one that is no text before it reads the account (#1094)", () => {
    for (const setupApproved of ["pnpm install\n", " pnpm install", null]) expect(settings({ setupApproved }).taken).toEqual({ ...NOTHING, setupApproved });
    for (const setupApproved of ["", " \n", 7, true, {}]) expect(settings({ setupApproved, accountId: 3 }), JSON.stringify(setupApproved)).toEqual({ taken: SETUP_APPROVED_REFUSED, read: [] });
  });

  it("takes each text of the person's own setup as sent, whole, or null to clear it, leaves the one not sent, and refuses anything else before it reads the account (#1094)", () => {
    for (const [setupOwn, taken] of [[{ command: " make\n" }, { command: " make\n", patterns: undefined }], [{ command: null, patterns: ".env\n" }, { command: null, patterns: ".env\n" }], [{}, { command: undefined, patterns: undefined }]]) expect(settings({ setupOwn }).taken).toEqual({ ...NOTHING, setupOwn: taken });
    for (const setupOwn of [null, "make", 7, true, [], ["make"], { command: 7 }, { patterns: [".env"] }, { command: "make", patterns: false }]) expect(settings({ setupOwn, accountId: 3 }), JSON.stringify(setupOwn)).toEqual({ taken: SETUP_OWN_REFUSED, read: [] });
  });
});

describe("savedSays", () => {
  it("opens with that the settings are saved, holds each part in its order with an empty line between two, and says nothing where no part does", () => {
    expect(savedSays(["One.", undefined, "Two:\n\"a\""])).toBe('The settings are saved. One.\n\nTwo:\n"a"');
    expect(savedSays([undefined, "Two."])).toBe("The settings are saved. Two.");
    expect([savedSays([undefined, undefined]), savedSays([])]).toEqual([undefined, undefined]);
  });
});
