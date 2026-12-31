# Questions for the planner: 1798580921-the-built-app-cases-wait-for-what-they-read

Judgments the issues left open and the tree or a probe answered:

- Whether the view jumps at a refresh, or the case reads wrongly (#2094, #2137): `frame/grounding.md` F5.
- Which of the two reloads the page asked for, and whether a person meets it (#305): `frame/grounding.md` F1 and F2.
- Whether the lost click is the window's, and whether it still is (#1636): `frame/grounding.md` F13.
- What moved the keyboard in the Files tab (#1219): `frame/grounding.md` F7.
- Whether the harness keeps the person's pointer out or tells such a case apart (#2060): `frame/plan.md` *Alternatives considered*, the window past every display.
- Whether a wait on a promise fails or awaits it (#2067): `frame/plan.md` *Alternatives considered*.
- Whether the first creation was slow or lost (#512): `frame/grounding.md` F15.

| # | Summary | Question | Who can answer | Options & what each implies | Default until answered | Status |
|---|---|---|---|---|---|---|
| Q1 | Whether the built-app cases pass with the lid closed and the screen locked | #496 asks for a run of `OWLERY_BACKGROUND=1 pnpm run test:app` in `apps/desktop` with the lid closed and every display off. Will the owner close the lid and let one run go, once the fourth pull request has merged? No probe can answer it: an agent cannot close the lid, and it does not lock the screen of a person at work. The run takes 5 to 40 minutes, most of it the wait behind other runs | a person | **Run it once**: #496 closes where every file passes, and a file that fails is named and is what is left of it. **Leave it**: the menus and the line on the lock are in, and #496 stays open for that run | **Leave it**: the fourth pull request says `Part of #496`, as the owner chose for the earlier part on 2026-12-02 | open |
| Q2 | Whether the cases hold on GitHub's runner ten times in a row | `#879` stays open until ten hosted `app` jobs in a row pass its two cases. #1614 asks for its cases without a failure under that runner's load, and #512 for five whole runs of the layer. The job runs only for a pull request into `main`, and two in a row have passed since `#879`'s change. No probe of the framer's can start one, since it needs a pushed branch and the built work | a measurement | **A pull request to measure**: after the third pull request, the orchestrator opens a draft into `main` whose `check.yml` runs the job `app` ten times, reads the ten and closes it unmerged. Ten that pass close `#879`, #1614 and #512, and a failure names its stage or its state. **Count the releases' own**: the three stay open over some eight releases | **A pull request to measure**, with the bound of phase 5's cell | answered 2026-12-31: **A pull request to measure**, and draft #2211 ran the layer eleven times at `36cafe3fa`; ten passed with 686 cases each, and one failed in `changes-place.test.ts` alone, which none of the three issues names |
