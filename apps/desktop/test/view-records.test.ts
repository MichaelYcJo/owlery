// layer: logic
import { describe, expect, it } from "vitest";
import { lacksRecords, recordsDialog, registered } from "../src/renderer/view/records";
import { recordsOf } from "../src/renderer/view/repository";
import type { RecordsPlan, Repository } from "../src/shared/protocol-repository";
import { PROJECT } from "./view-fixtures";

describe("the dialog of the records place", () => {
  const OUT_OF_SCOPE = "Owlery commits work records to this repository. A repository that cannot keep work records in its tree is out of scope for Owlery.";
  const PLAN: RecordsPlan = {
    branch: "main",
    subject: "chore: add the place for work records and the pull request check",
    files: [
      { path: "agentory/README.md", text: "# What IADD keeps in agentory/\n" },
      { path: "agentory/config.json", text: '{\n  "Broad gate": "pnpm test"\n}\n' },
      { path: ".github/workflows/owlery-inspection.yml", text: "name: inspection\n" },
    ],
    blocked: null,
    proposedBroadGate: null,
    stamp: "s",
  };
  const kept = (plan: RecordsPlan, ...paths: string[]): RecordsPlan => ({ ...plan, files: plan.files.map((file) => (paths.includes(file.path) ? { path: file.path, text: null } : file)) });

  it("says what is out of scope before anything is written, and shows the plan: the branch and the subject of the one commit, each file's path over its text, the field of the broad gate command with where it is kept, and the two buttons", () => {
    const words = recordsDialog(PROJECT, PLAN, "pnpm test", "pnpm test");
    expect(words.head).toBe("Records and check: project");
    expect(words.scope).toBe(OUT_OF_SCOPE);
    expect(words.commit).toBe("This makes one commit on `main`: `chore: add the place for work records and the pull request check`. Nothing is pushed.");
    expect(words.blocked).toBe("");
    expect(words.files).toEqual(PLAN.files.map((file) => ({ path: file.path, text: file.text, says: "" })));
    expect(words.holds).toEqual([]);
    expect(words.gate).toEqual({ shown: true, enabled: true, label: "Broad gate command", value: "pnpm test", says: "Kept in `agentory/config.json`, under `Broad gate`." });
    expect(words.submit).toEqual({ shown: true, enabled: true, label: "Set up and commit" });
    expect(words.cancel).toBe("Not now");
  });

  it("says that it reads until the first plan or its refusal, and not while a plan of an earlier command is shown (S8 of #1645)", () => {
    expect(recordsDialog(PROJECT, null, "", null).reading).toBe("Reading the records place…");
    const whole = kept(PLAN, ...PLAN.files.map((file) => file.path));
    const migration = { from: "seal", moves: [], removes: [] };
    // One plan of each kind the dialog says: a setup, one of an earlier command, a repository that holds every part, a move of the records and a refusal.
    const read = [recordsDialog(PROJECT, PLAN, "pnpm test", "pnpm test"), recordsDialog(PROJECT, PLAN, "pnpm tes", "pnpm test"), recordsDialog(PROJECT, whole, "", ""), recordsDialog(PROJECT, { ...PLAN, migration }, "", ""), recordsDialog(PROJECT, { error: "no repository 1" }, "", "")];
    expect(read.map((words) => words.reading)).toEqual(["", "", "", "", ""]);
  });

  it("says the scope and offers no commit until the daemon has answered, while the plan is of another command than the field holds, and while the command of a new config.json is empty", () => {
    const waiting = recordsDialog(PROJECT, null, "", null);
    expect([waiting.scope, waiting.commit, waiting.files, waiting.submit]).toEqual([OUT_OF_SCOPE, "", [], { shown: true, enabled: false, label: "Set up and commit" }]);
    expect(recordsDialog(PROJECT, PLAN, "pnpm tes", "pnpm test").submit.enabled).toBe(false);
    expect(recordsDialog(PROJECT, PLAN, "  ", "  ").submit.enabled).toBe(false);
    // A setup that writes no config.json needs no command.
    expect(recordsDialog({ ...PROJECT, records: { root: "inspection", check: null, broadGate: null } }, kept(PLAN, "agentory/README.md", "agentory/config.json"), "", "").submit.enabled).toBe(true);
  });

  it("says of a file that stands that it is kept, and turns the field off where config.json stands: it shows the key's value, or says that the file holds no such key", () => {
    const plan = kept(PLAN, "agentory/README.md", "agentory/config.json");
    const valued = recordsDialog({ ...PROJECT, records: { root: "inspection", check: null, broadGate: "make check" } }, plan, "", "");
    expect(valued.files).toEqual([
      { path: "agentory/README.md", text: null, says: "`agentory/README.md` stands and is kept." },
      { path: "agentory/config.json", text: null, says: "`agentory/config.json` stands and is kept." },
      { path: ".github/workflows/owlery-inspection.yml", text: "name: inspection\n", says: "" },
    ]);
    expect(valued.gate).toEqual({ shown: true, enabled: false, label: "Broad gate command", value: "make check", says: "Kept in `agentory/config.json`, under `Broad gate`." });
    expect(valued.submit.enabled).toBe(true);
    const keyless = recordsDialog({ ...PROJECT, records: { root: "inspection", check: null, broadGate: null } }, plan, "", "");
    expect(keyless.gate).toEqual({ shown: true, enabled: false, label: "Broad gate command", value: "", says: "No `Broad gate` key in `agentory/config.json`." });
  });

  it("shows, for a repository that holds every part, the root, the workflow and the command with the file that holds it, and offers no commit", () => {
    const plan = kept(PLAN, "agentory/README.md", "agentory/config.json", ".github/workflows/owlery-inspection.yml");
    const whole = recordsDialog({ ...PROJECT, records: { root: "agentory", check: ".github/workflows/owlery-inspection.yml", broadGate: "make check" } }, plan, "", "");
    expect(whole.scope).toBe(OUT_OF_SCOPE);
    expect(whole.holds).toEqual(["Records: `agentory/`", "Check: `.github/workflows/owlery-inspection.yml`", "Broad gate: `make check`, kept in `agentory/config.json` under `Broad gate`"]);
    expect([whole.commit, whole.files, whole.gate.shown, whole.submit.shown, whole.cancel]).toEqual(["", [], false, false, "Close"]);
    const keyless = recordsDialog({ ...PROJECT, records: { root: "agentory", check: ".github/workflows/owlery-inspection.yml", broadGate: null } }, plan, "", "");
    expect(keyless.holds[2]).toBe("No `Broad gate` key in `agentory/config.json`.");
    expect(keyless.submit.shown).toBe(false);
  });

  it("shows, beside the broad gate command of a repository that holds every part, each inspector module its `config.json` accepts in the list's order, none for an empty list, every module where no key stands, or the sentence of a list that does not read; and no line where the daemon sends none (acceptance rows 6, 11 and 12 of #352)", () => {
    const plan = kept(PLAN, "agentory/README.md", "agentory/config.json", ".github/workflows/owlery-inspection.yml");
    const holding = (inspectors?: Repository["records"]["inspectors"]) => recordsDialog({ ...PROJECT, records: { root: "agentory", check: ".github/workflows/owlery-inspection.yml", broadGate: "make check", ...(inspectors === undefined ? {} : { inspectors }) } }, plan, "", "").holds;
    expect(holding({ is: "listed", names: ["strict-1", "owl-chain"] })[3]).toBe("Accepted inspectors: `strict-1`, `owl-chain`, kept in `agentory/config.json` under `Accepted inspectors`");
    expect(holding({ is: "listed", names: [] })[3]).toBe("Accepted inspectors: none, as `agentory/config.json` holds an empty list under `Accepted inspectors`, so no inspection clears a pull request.");
    expect(holding({ is: "unset" })[3]).toBe("Accepted inspectors: every inspector module, since `agentory/config.json` holds no `Accepted inspectors` key.");
    const says = "`agentory/config.json` does not parse as JSON, so `Accepted inspectors` cannot be read";
    expect(holding({ is: "unread", says })[3]).toBe(`Accepted inspectors do not read: ${says}. Owlery's chain starts no stage of this repository's work items, and the pull request check clears none of its pull requests, until the list reads.`);
    expect([holding().length, holding(null).length]).toEqual([3, 3]);
  });

  it("shows, after the accepted inspectors of a repository that holds every part, the hotfix prefix its `config.json` names, the default where no key stands, none for null, or the sentence of a value that does not read, each with how many pull requests opened from Owlery on a hotfix branch; and no line where the daemon sends no prefix (acceptance rows 4, 5 and 12 of #64)", () => {
    const plan = kept(PLAN, "agentory/README.md", "agentory/config.json", ".github/workflows/owlery-inspection.yml");
    const holding = (hotfix?: Repository["records"]["hotfix"], count?: number) => recordsDialog({ ...PROJECT, ...(count === undefined ? {} : { hotfixPullRequests: count }), records: { root: "agentory", check: ".github/workflows/owlery-inspection.yml", broadGate: "make check", inspectors: { is: "unset" }, ...(hotfix === undefined ? {} : { hotfix }) } }, plan, "", "").holds;
    expect(holding({ is: "unset", prefix: "hotfix/" })[4]).toBe("Hotfix prefix: `hotfix/`, since `agentory/config.json` holds no `Hotfix prefix` key. No pull request has opened from Owlery on a hotfix branch without a cleared inspection.");
    expect(holding({ is: "set", prefix: "urgent/" }, 1)[4]).toBe("Hotfix prefix: `urgent/`, kept in `agentory/config.json` under `Hotfix prefix`. 1 pull request has opened from Owlery on a hotfix branch without a cleared inspection.");
    expect(holding({ is: "none" }, 3)[4]).toBe("Hotfix prefix: none, as `agentory/config.json` holds null under `Hotfix prefix`, so no branch opens a pull request without a cleared inspection. 3 pull requests have opened from Owlery on a hotfix branch without a cleared inspection.");
    const says = "`Hotfix prefix` of `agentory/config.json` holds a JSON number, and its value is the start of a branch's name, or null for none";
    expect(holding({ is: "unread", says })[4]).toBe(`Hotfix prefix does not read: ${says}. No branch is a hotfix branch until it reads. No pull request has opened from Owlery on a hotfix branch without a cleared inspection.`);
    expect([holding().length, holding(null).length]).toEqual([4, 4]);
  });

  it("shows, after the hotfix prefix's line, how many pull requests merged from Owlery on a hotfix branch without a cleared inspection, 0 where the daemon sends no count, apart from those opened; and no such line where the daemon sends no prefix (H5, acceptance rows 11 and 14)", () => {
    const plan = kept(PLAN, "agentory/README.md", "agentory/config.json", ".github/workflows/owlery-inspection.yml");
    const holding = (hotfix: Repository["records"]["hotfix"] | undefined, counts: Partial<Pick<Repository, "hotfixPullRequests" | "hotfixMerges">>) => recordsDialog({ ...PROJECT, ...counts, records: { root: "agentory", check: ".github/workflows/owlery-inspection.yml", broadGate: "make check", inspectors: { is: "unset" }, ...(hotfix === undefined ? {} : { hotfix }) } }, plan, "", "").holds;
    const unset = { is: "unset" as const, prefix: "hotfix/" };
    expect(holding(unset, {}).slice(4)).toEqual(["Hotfix prefix: `hotfix/`, since `agentory/config.json` holds no `Hotfix prefix` key. No pull request has opened from Owlery on a hotfix branch without a cleared inspection.", "No pull request has merged from Owlery on a hotfix branch without a cleared inspection."]);
    expect(holding(unset, { hotfixPullRequests: 2, hotfixMerges: 1 }).slice(4)).toEqual(["Hotfix prefix: `hotfix/`, since `agentory/config.json` holds no `Hotfix prefix` key. 2 pull requests have opened from Owlery on a hotfix branch without a cleared inspection.", "1 pull request has merged from Owlery on a hotfix branch without a cleared inspection."]);
    expect(holding({ is: "none" }, { hotfixMerges: 3 })[5]).toBe("3 pull requests have merged from Owlery on a hotfix branch without a cleared inspection.");
    expect([holding(undefined, { hotfixMerges: 3 }).length, holding(null, { hotfixMerges: 3 }).length]).toEqual([4, 4]);
  });

  it("shows why a plan is blocked, or the daemon's refusal of the plan, names no commit and turns the button off", () => {
    const blocked = recordsDialog(PROJECT, { ...PLAN, branch: null, blocked: "No branch is checked out in this repository." }, "pnpm test", "pnpm test");
    expect([blocked.blocked, blocked.commit, blocked.submit]).toEqual(["No branch is checked out in this repository.", "", { shown: true, enabled: false, label: "Set up and commit" }]);
    // The files are still shown, so the person reads what the setup would have written.
    expect(blocked.files.map((file) => file.path)).toEqual(PLAN.files.map((file) => file.path));
    const refused = recordsDialog(PROJECT, { error: "no repository 1" }, "pnpm test", "pnpm test");
    expect([refused.blocked, refused.files, refused.submit.enabled]).toEqual(["no repository 1", [], false]);
  });

  it("tells an administrator how to make the inspection check required, in a plan and in a repository that holds every part", () => {
    const REQUIRED = "The workflow posts its verdict as the check `inspection` on each pull request's head commit. To hold a pull request until it is cleared, an administrator of the repository requires `inspection` on GitHub, in the repository's rules for the base branch, under the rule that requires status checks to pass. A pull request from a fork gets no `inspection` check, so a required one holds it until an administrator lets it through. Owlery changes no setting of the repository on GitHub.";
    expect(recordsDialog(PROJECT, PLAN, "pnpm test", "pnpm test").required).toBe(REQUIRED);
    const owlery = recordsDialog({ ...PROJECT, records: { root: "inspection", check: ".github/workflows/owlery-inspection.yml", broadGate: "make check" } }, kept(PLAN, "agentory/README.md", "agentory/config.json", ".github/workflows/owlery-inspection.yml"), "", "");
    expect([owlery.holds.length, owlery.required]).toEqual([3, REQUIRED]);
    // Until the daemon answers, where it refused the plan, and where a plan names no workflow, nothing is said of a check.
    expect([recordsDialog(PROJECT, null, "", null).required, recordsDialog(PROJECT, { error: "no repository 1" }, "", "").required, recordsDialog(PROJECT, { ...PLAN, files: PLAN.files.slice(0, 2) }, "pnpm test", "pnpm test").required]).toEqual(["", "", ""]);
  });

  it("says where the command in the field is the one the daemon read from the repository, and stops saying so once the person changed it", () => {
    const plan = { ...PLAN, proposedBroadGate: "pnpm run check" };
    expect(recordsDialog(PROJECT, plan, "pnpm run check", "pnpm run check").gate.says).toBe("Kept in `agentory/config.json`, under `Broad gate`. Owlery read this command from the repository's `package.json`: change it where the repository's whole check is another.");
    expect(recordsDialog(PROJECT, plan, "pnpm run check && pnpm lint", "pnpm run check && pnpm lint").gate.says).toBe("Kept in `agentory/config.json`, under `Broad gate`.");
  });

  describe("a move of the records from the earlier form", () => {
    const WORKFLOW = ".github/workflows/owlery-inspection.yml";
    const EARLIER: Repository = { ...PROJECT, records: { root: null, check: null, broadGate: null, olderCheck: null, earlier: "seal" } };
    const MIGRATION: RecordsPlan = {
      branch: "main",
      subject: "chore: move the work records and the pull request check to AICD's forms",
      files: [{ path: WORKFLOW, text: "name: inspection\n" }],
      blocked: null,
      proposedBroadGate: null,
      move: null,
      migration: {
        from: "seal",
        moves: [
          { from: "seal/README.md", to: "agentory/README.md", rewritten: true },
          { from: "seal/config.json", to: "agentory/config.json", rewritten: false },
          { from: "seal/threads/1-x/guarantee.md", to: "agentory/threads/1-x/inspection.md", rewritten: true },
        ],
        removes: [".github/workflows/owlery-seal.yml"],
      },
      unread: [],
      stamp: "g",
    };

    it("says where the records stand and what the commit does with them, names each file that moves and where, the earlier workflow it removes and the workflow it writes whole, hides the field, and offers the move's commit", () => {
      const words = recordsDialog(EARLIER, MIGRATION, "", "");
      expect(words.move).toBe(
        "The work records of this repository stand in `seal/`, in the earlier form of the records, which Owlery reads no record of and runs no chain on. The commit moves each file to `agentory/`, with its records rewritten in AICD's forms and every other line as it stands. It rewrites no earlier commit. An inspection cleared before the move lapses at the move's commit, since the move changes paths outside each work item's closing records, and a work item inspected on the move's commit is cleared. A repository whose rules require the check the removed workflow posted requires a check no workflow posts once this commit lands: an administrator requires `inspection` in its place.",
      );
      expect(words.commit).toBe("This makes one commit on `main`: `chore: move the work records and the pull request check to AICD's forms`. Nothing is pushed.");
      expect(words.files).toEqual([
        { path: "seal/README.md", text: null, says: "`seal/README.md` moves to `agentory/README.md`, rewritten in AICD's forms." },
        { path: "seal/config.json", text: null, says: "`seal/config.json` moves to `agentory/config.json` as it stands." },
        { path: "seal/threads/1-x/guarantee.md", text: null, says: "`seal/threads/1-x/guarantee.md` moves to `agentory/threads/1-x/inspection.md`, rewritten in AICD's forms." },
        { path: ".github/workflows/owlery-seal.yml", text: null, says: "The commit removes `.github/workflows/owlery-seal.yml`." },
        { path: WORKFLOW, text: "name: inspection\n", says: "The commit writes this file whole." },
      ]);
      expect([words.gate.shown, words.holds, words.unread, words.submit]).toEqual([false, [], null, { shown: true, enabled: true, label: "Move and commit" }]);
      expect(words.required).toContain("an administrator of the repository requires `inspection` on GitHub");
      // A move that writes no workflow, since Owlery's stands, is still the move, and not a repository that holds every part.
      const kept = recordsDialog(EARLIER, { ...MIGRATION, files: [] }, "", "");
      expect([kept.files.length, kept.holds, kept.submit.label]).toEqual([4, [], "Move and commit"]);
      // A blocked move names no commit and turns the button off.
      const blocked = recordsDialog(EARLIER, { ...MIGRATION, blocked: "The earlier form's reader refuses a line of these records." }, "", "");
      expect([blocked.blocked, blocked.commit, blocked.submit.enabled]).toEqual(["The earlier form's reader refuses a line of these records.", "", false]);
    });
  });

  describe("a move of the check", () => {
    const WORKFLOW = ".github/workflows/owlery-inspection.yml";
    const HOLDING: Repository = { ...PROJECT, records: { root: "inspection", check: WORKFLOW, broadGate: "make check", olderCheck: "0.0.4" } };
    const REFUSED = "the reader refuses line 4 of agentory/threads/1-refused/trail/rounds/round-1.md: a round block needs a `target:` line";
    const MOVE: RecordsPlan = {
      branch: "main",
      subject: "chore: move the pull request check to Owlery 0.1.0",
      files: [
        { path: "agentory/README.md", text: null },
        { path: "agentory/config.json", text: null },
        { path: WORKFLOW, text: "name: inspection\n# --branch v0.1.0\n" },
      ],
      blocked: null,
      proposedBroadGate: null,
      move: { from: "0.0.4", to: "0.1.0" },
      unread: [{ id: 3, title: "Refused work", why: REFUSED }],
      stamp: "m",
    };
    const READ = "Owlery read the round records, the broad gate's run and the inspection of each work item of this repository at its branch's head, with the readers that cases hold to the check's answers. It read none of the check's other arms.";
    /** What was read, where an entry named may be a work item that was not read. */
    const READ_BUT = "Owlery read the round records, the broad gate's run and the inspection at its branch's head of each work item of this repository but those named here as not read, with the readers that cases hold to the check's answers. It read none of the check's other arms.";

    it("says both versions, shows the commit's branch and subject and the workflow alone and whole with the sentence that it replaces the committed file, names each work item whose records the readers refuse or did not read with its sentence and what was read, hides the field, and offers Move and commit", () => {
      const words = recordsDialog(HOLDING, MOVE, "", "");
      expect(words.move).toBe("`.github/workflows/owlery-inspection.yml` fetches the pull request check of Owlery 0.0.4, older than this app. The commit moves it to Owlery 0.1.0.");
      expect(words.commit).toBe("This makes one commit on `main`: `chore: move the pull request check to Owlery 0.1.0`. Nothing is pushed.");
      expect(words.blocked).toBe("");
      expect(words.files).toEqual([{ path: WORKFLOW, text: "name: inspection\n# --branch v0.1.0\n", says: "The commit writes this text over the committed `.github/workflows/owlery-inspection.yml`, whole." }]);
      expect(words.unread).toEqual({ head: "Work items whose records Owlery's readers refuse or did not read", items: [{ name: "Refused work", why: REFUSED }], says: `${READ_BUT} Once the check moves, it may refuse the pull requests of the work items named.` });
      // A work item the daemon did not read is named under the same head, with its own sentence.
      const NOT_READ = "Owlery has not read this work item's branch yet, so its records were not read, and whether the moved check refuses them is not known.";
      expect(recordsDialog(HOLDING, { ...MOVE, unread: [{ id: 4, title: "Unread work", why: NOT_READ }] }, "", "").unread).toEqual({ head: "Work items whose records Owlery's readers refuse or did not read", items: [{ name: "Unread work", why: NOT_READ }], says: `${READ_BUT} Once the check moves, it may refuse the pull requests of the work items named.` });
      expect([words.holds, words.gate.shown]).toEqual([[], false]);
      expect(words.submit).toEqual({ shown: true, enabled: true, label: "Move and commit" });
      expect(words.cancel).toBe("Not now");
    });

    it("says what was read where the readers refuse no work item's records, and that the check's other arms may still refuse a pull request", () => {
      for (const unread of [[], undefined]) {
        expect(recordsDialog(HOLDING, { ...MOVE, unread }, "", "").unread).toEqual({ head: "", items: [], says: `${READ} They refuse no work item's records, and the moved check may still refuse a pull request through another arm.` });
      }
    });

    it("turns Move and commit off where the move is blocked, and still says both versions and shows the workflow", () => {
      const blocked = recordsDialog(HOLDING, { ...MOVE, blocked: "This checkout does not hold `.github/workflows/owlery-inspection.yml` as the commit it stands at does." }, "", "");
      expect([blocked.blocked, blocked.commit, blocked.submit]).toEqual(["This checkout does not hold `.github/workflows/owlery-inspection.yml` as the commit it stands at does.", "", { shown: true, enabled: false, label: "Move and commit" }]);
      expect([blocked.move === "", blocked.files.map((file) => file.path)]).toEqual([false, [WORKFLOW]]);
    });

    it("says in one sentence that the check of the older version does not read the list of accepted inspectors where the repository declares one, listed or that does not read, and the daemon reads that check as older than the first that reads it; and nothing of it where no list stands, where the daemon sends no list or does not say, and where the check reads the list (acceptance rows 11 and 15 of #352)", () => {
      const NO_LIST = " The check of Owlery 0.0.4 does not read `Accepted inspectors`, so every inspector module clears a pull request there until the move.";
      const MOVED = "`.github/workflows/owlery-inspection.yml` fetches the pull request check of Owlery 0.0.4, older than this app. The commit moves it to Owlery 0.1.0.";
      const declaring = (inspectors?: Repository["records"]["inspectors"]): Repository => ({ ...HOLDING, records: { ...HOLDING.records, ...(inspectors === undefined ? {} : { inspectors }) } });
      const older = { ...MOVE, move: { from: "0.0.4", to: "0.1.0", readsList: false } };
      expect(recordsDialog(declaring({ is: "listed", names: ["owl-chain"] }), older, "", "").move).toBe(`${MOVED}${NO_LIST}`);
      expect(recordsDialog(declaring({ is: "unread", says: "`Accepted inspectors` of `agentory/config.json` holds a JSON string, and its value is an array of module names" }), older, "", "").move).toBe(`${MOVED}${NO_LIST}`);
      for (const repository of [declaring({ is: "unset" }), declaring(null), declaring()]) expect(recordsDialog(repository, older, "", "").move).toBe(MOVED);
      for (const plan of [{ ...MOVE, move: { from: "0.0.4", to: "0.1.0", readsList: true } }, MOVE]) expect(recordsDialog(declaring({ is: "listed", names: ["owl-chain"] }), plan, "", "").move).toBe(MOVED);
    });

    it("says in one sentence that the check of the older version does not read the hotfix prefix where the daemon reads that check as older than the first that reads it and a prefix stands, and nothing of it where none stands, where the check reads it, and where the daemon does not say (acceptance row 12 of #64)", () => {
      const NO_PREFIX = " The check of Owlery 0.4.0 does not read `Hotfix prefix`, so it fails a hotfix branch's pull request with no cleared inspection until the move.";
      const MOVED = "`.github/workflows/owlery-inspection.yml` fetches the pull request check of Owlery 0.4.0, older than this app. The commit moves it to Owlery 0.5.0.";
      const prefixed = (hotfix?: Repository["records"]["hotfix"]): Repository => ({ ...HOLDING, records: { ...HOLDING.records, ...(hotfix === undefined ? {} : { hotfix }) } });
      const older = { ...MOVE, move: { from: "0.4.0", to: "0.5.0", readsList: true, readsPrefix: false } };
      for (const hotfix of [{ is: "unset" as const, prefix: "hotfix/" }, { is: "set" as const, prefix: "urgent/" }]) expect(recordsDialog(prefixed(hotfix), older, "", "").move).toBe(`${MOVED}${NO_PREFIX}`);
      for (const repository of [prefixed({ is: "none" }), prefixed({ is: "unread", says: "x" }), prefixed(null), prefixed()]) expect(recordsDialog(repository, older, "", "").move).toBe(MOVED);
      // A daemon of an earlier build does not say whether the check reads the prefix, and the dialog then says nothing of it.
      for (const move of [{ from: "0.4.0", to: "0.5.0", readsList: true, readsPrefix: true }, { from: "0.4.0", to: "0.5.0", readsList: true }]) expect(recordsDialog(prefixed({ is: "unset", prefix: "hotfix/" }), { ...MOVE, move }, "", "").move).toBe(MOVED);
    });

    it("says in one sentence that the check of the older version reads no record or commit in the spelling this app writes where the daemon reads that check as older than the first that reads the AICD spellings, and nothing of it where the check reads them and where the daemon does not say", () => {
      const NO_AICD = " The check of Owlery 0.9.0 reads no record or commit in the spelling this app writes, `aicd` blocks and `AICD-Routing:` trailers, and fails the pull request of each work item the app records until the move.";
      const MOVED = "`.github/workflows/owlery-inspection.yml` fetches the pull request check of Owlery 0.9.0, older than this app. The commit moves it to Owlery 0.10.1.";
      expect(recordsDialog(HOLDING, { ...MOVE, move: { from: "0.9.0", to: "0.10.1", readsAicd: false } }, "", "").move).toBe(`${MOVED}${NO_AICD}`);
      for (const move of [{ from: "0.9.0", to: "0.10.1", readsAicd: true }, { from: "0.9.0", to: "0.10.1" }]) expect(recordsDialog(HOLDING, { ...MOVE, move }, "", "").move).toBe(MOVED);
    });

    /** The sentence of H4 of #1480, of a check of Owlery 0.10.1. */
    const NO_ROOT = " The check of Owlery 0.10.1 does not take `# What AICD keeps in agentory/` as the first line of a records root, so until the move it reads `Policy root` and `Small change` of `agentory/config.json` as unset, and it still judges each work item's records under `agentory/`.";

    it("says, right after both versions, that the check of the older version does not take the root's first line, reads Policy root and Small change as unset until the move and still judges each work item's records, where the daemon says that check does not take it; and nothing of the line where it takes it and where a daemon of an earlier build does not say (S6 and S7 of #1480)", () => {
      const MOVED = "`.github/workflows/owlery-inspection.yml` fetches the pull request check of Owlery 0.10.1, older than this app. The commit moves it to Owlery 0.10.3.";
      const NO_AICD = " The check of Owlery 0.10.1 reads no record or commit in the spelling this app writes, `aicd` blocks and `AICD-Routing:` trailers, and fails the pull request of each work item the app records until the move.";
      expect(recordsDialog(HOLDING, { ...MOVE, move: { from: "0.10.1", to: "0.10.3", readsRoot: false } }, "", "").move).toBe(`${MOVED}${NO_ROOT}`);
      expect(recordsDialog(HOLDING, { ...MOVE, move: { from: "0.10.1", to: "0.10.3", readsRoot: false, readsAicd: false } }, "", "").move).toBe(`${MOVED}${NO_ROOT}${NO_AICD}`);
      for (const move of [{ from: "0.10.1", to: "0.10.3", readsRoot: true }, { from: "0.10.1", to: "0.10.3" }]) expect(recordsDialog(HOLDING, { ...MOVE, move }, "", "").move).toBe(MOVED);
    });

    it("shows a setup that also moves the workflow as a setup: each file with its text, the workflow with the sentence that the commit writes it over the committed one, the field of the broad gate command, the move with its sentences, the work items the readers refuse, and Set up and commit under the setup's subject (S3 of #1480)", () => {
      const SETUP_MOVE: RecordsPlan = { ...PLAN, move: { from: "0.10.1", to: "0.10.3", readsList: true, readsPrefix: true, readsAicd: true, readsRoot: false }, unread: [], proposedBroadGate: null };
      const words = recordsDialog(PROJECT, SETUP_MOVE, "pnpm test", "pnpm test");
      expect(words.move).toBe(`\`${WORKFLOW}\` fetches the pull request check of Owlery 0.10.1, older than this app. The commit moves it to Owlery 0.10.3.${NO_ROOT}`);
      expect(words.commit).toBe("This makes one commit on `main`: `chore: add the place for work records and the pull request check`. Nothing is pushed.");
      expect(words.files).toEqual([
        { path: "agentory/README.md", text: "# What IADD keeps in agentory/\n", says: "" },
        { path: "agentory/config.json", text: '{\n  "Broad gate": "pnpm test"\n}\n', says: "" },
        { path: WORKFLOW, text: "name: inspection\n", says: `The commit writes this text over the committed \`${WORKFLOW}\`, whole.` },
      ]);
      expect(words.gate).toEqual({ shown: true, enabled: true, label: "Broad gate command", value: "pnpm test", says: "Kept in `agentory/config.json`, under `Broad gate`." });
      expect(words.unread).toEqual({ head: "", items: [], says: `${READ} They refuse no work item's records, and the moved check may still refuse a pull request through another arm.` });
      expect(words.submit).toEqual({ shown: true, enabled: true, label: "Set up and commit" });
      expect(recordsDialog(PROJECT, { ...SETUP_MOVE, unread: [{ id: 3, title: "Refused work", why: REFUSED }] }, "pnpm test", "pnpm test").unread?.items).toEqual([{ name: "Refused work", why: REFUSED }]);
    });

    it("says nothing of a move, and no work item, for a plan that moves nothing and for one of a daemon of an earlier build", () => {
      const { move: _, unread: __, ...earlier } = { ...PLAN, move: null, unread: [] };
      for (const plan of [{ ...PLAN, move: null, unread: [] }, earlier]) {
        const words = recordsDialog(PROJECT, plan, "pnpm test", "pnpm test");
        expect([words.move, words.unread, words.submit.label]).toEqual(["", null, "Set up and commit"]);
      }
      expect([recordsDialog(PROJECT, null, "", null).move, recordsDialog(PROJECT, null, "", null).unread]).toEqual(["", null]);
    });
  });
});

describe("lacksRecords", () => {
  it("is true of a repository with no root or no workflow, false of one that holds both, and false of a repository of a daemon that sends no records, for which no setup is offered", () => {
    const holding = (root: string | null, check: string | null): Repository => ({ ...PROJECT, records: { root, check, broadGate: null } });
    expect([lacksRecords(holding(null, null)), lacksRecords(holding("inspection", null)), lacksRecords(holding(null, ".github/workflows/owlery-inspection.yml")), lacksRecords(holding("inspection", ".github/workflows/owlery-inspection.yml"))]).toEqual([true, true, true, false]);
    const { records: _, ...earlier } = PROJECT;
    expect([recordsOf(earlier as Repository), lacksRecords(earlier as Repository)]).toEqual([null, false]);
    expect(recordsOf(PROJECT)).toEqual({ root: null, check: null, broadGate: null });
  });
});

describe("registered", () => {
  const docs: Repository = { ...PROJECT, id: 2, folder: "/r/docs", name: "docs" };

  it("gives the repository a registration added: the one the lists hold now and did not hold before", () => {
    expect(registered("/somewhere/else", [PROJECT], [PROJECT, docs])).toBe(docs);
  });

  it("gives, where the lists gained none, the repository whose folder is the one typed, and none for a folder inside one: the daemon may read another repository there", () => {
    expect(registered("/r/project", [PROJECT, docs], [PROJECT, docs])).toBe(PROJECT);
    expect(registered("/r/docs/", [PROJECT, docs], [PROJECT, docs])).toBe(docs);
    expect(registered("/r/docs/vendor/inner", [PROJECT, docs], [PROJECT, docs])).toBeUndefined();
    expect(registered("/r/docs-old", [PROJECT, docs], [PROJECT, docs])).toBeUndefined();
  });
});
