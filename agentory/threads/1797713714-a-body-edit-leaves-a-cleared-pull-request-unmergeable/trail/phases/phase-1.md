# Phase 1: 1797713714-a-body-edit-leaves-a-cleared-pull-request-unmergeable

## What this phase found

**The frame holds at HEAD, and the phase built H1 and H2 as stated.** The release branch was merged into the work item's branch before the build, as `frame/plan.md` *Technical context* asks. `apps/desktop/src/daemon/records-place.ts` grew from 792 to 796 lines, under the guide of 800 that `frame/design.md` G15 names (`docs/architecture.md` *Overall layout*).

**Three choices H1 leaves open, taken by the builder because no other program and no later phase reads them** (`skills/implement/SKILL.md` *The frame is judged before it is built to*):

- The step summary is written at the start of the post, before the token, the repository and the head are read, so a run whose post is refused or never sent still shows on its page why the check judged as it did. The file is appended to, as GitHub's step summaries are written. Judged against H1, which says the summary is written "where it is set" and ties it to no answer of GitHub's.
- Where the step summary does not take the text, the job prints the notice "the run's summary of `inspection` was not written: <why>" and still posts the status. The verdict is what a rule reads, and the summary only explains it. Judged against H1's sentence that a failed post changes no exit code.
- The job's line after a post names the state it sent, as `chain-check: posted \`inspection\`, success: Draft: judged when it is ready`, and no longer the conclusion. The line says what GitHub now holds. A person reads that line in the job's log, and no program reads it.

**The `left to the build` row on places outside the policy root that state the verdict is a check run.** The search was `git grep -n -i -e "check run" -e "check-runs" -e "checks: write" -e "posts its verdict" -e "체크 런" -e "statuses"` outside `agentory/threads/` and the test fixtures, then `git grep` for `a GitHub check named`, `GitHub 검사로 올`, `neutral check`, `중립 검사`, `lets a required check` and `posted check may end`. It is a sample: it finds only the spellings it names. Beyond the parts *Scope* item 4 names, the phase rewrote these places, which the proofer reads against the reasons `frame/design.md` gives:

- `README.md` and `README.ko.md` *The inspection check on GitHub*: the job `records` "passes where it passes or is neutral" now reads "passes where it passes"; the hotfix paragraph's "gets a neutral check" now says the check passes on GitHub and Owlery reads it as neutral; "The check's summary opens with" now reads "The run's summary opens with"; and a fork's pull request "gets no `inspection`", since its token "cannot write a status". The first paragraph also says where the description and the link of the status lead, why a cancelled run hides no status, and that a result that judged nothing passes on GitHub with its title.
- `pr-check/skills/code-review/scripts/chain_check.py`: the comment over the hotfix titles and the comment over `SUMMARY_LIMIT`, which named a check's summary limit of GitHub's.
- The headers of `apps/desktop/test/pr-check-post.test.ts` and `apps/desktop/test/pr-check-cases.ts#Sent`.

The places the search found and the phase left stand in `gaps.md` `## Not done`, with why each still reads true.

**The cases' summary moved with the check's.** `apps/desktop/test/pr-check-cases.ts#run` now hands each run a step summary file of its own and returns what the run wrote there, so the cases of `pr-check-post.test.ts`, `pr-check-hotfix.test.ts` and `pr-check-shots.test.ts` read the summary from that run and not from the posted body. Each case that asserts a summary lacks a line also asserts a line it holds, so an empty summary cannot pass it.

**For phase 2.** The posted status is `{context: "inspection", state, description, target_url?}`, its state from `chain_check.py#STATES`. The three neutral titles stay `DRAFT_TITLE`, `HOTFIX_TITLE` and `HOTFIX_CLEARED_TITLE` of `pr-check/skills/code-review/scripts/chain_check.py`, which H3's case takes them from. A description is cut at 140 characters (`DESCRIPTION_LIMIT`), and none of the three neutral titles reaches that length.

**The changed and new cases were seen red** against the code of `7fb2d9c77`, the commit before the change, with the cases at HEAD. Every case of the post whose expectation changed failed at the base on its first assertion of the status: the request's path `/check-runs` in place of `/statuses/<head>`, the body `{name, head_sha, conclusion, output}`, the workflow text's comment, and the README rows that still read `Neutral`. The output stands in the builder's scratch folder for this phase.

```
agentic red --from 7fb2d9c77 --timeout 560 --tests "sh -c 'cd <root>/apps/desktop && OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/pr-check-post.test.ts test/pr-check-hotfix.test.ts test/pr-check-shots.test.ts test/records-place-workflow-text.test.ts >> <scratch>/red.txt 2>&1'" pr-check/skills/code-review/scripts/chain_check.py apps/desktop/src/daemon/records-place.ts .github/workflows/owlery-inspection.yml README.md README.ko.md
agentic red: red (exit 1 with the paths as 7fb2d9c77 holds them, exit 0 at HEAD 43089e722; 0 of 5 paths did not stand at 7fb2d9c77, and 0 files of HEAD's were taken out; 41.0s)
```

**Each unit the phase added to the check was broken alone.** The mutants were: a neutral result posted as `neutral`; the description left uncut; the link given where only one of `GITHUB_SERVER_URL` and `GITHUB_RUN_ID` is set; the server's trailing slash kept; no step summary path read; an empty summary written; the failed write returning no notice; the notice not printed; the path `/statuses` without the head; the job's line naming the conclusion; the context not `inspection`. The seam the change touches, `chain_check.py#main`'s call of `write_summary`, was broken by `unwritten = None`. Each mutant failed on an assertion of the status or the summary in `pr-check-post.test.ts` or `pr-check-hotfix.test.ts`, as its file under `<scratch>/mutants-chain-check` shows.

```
agentic mutate pr-check/skills/code-review/scripts/chain_check.py --replace 'NEUTRAL: "success"' 'NEUTRAL: "neutral"' --replace 'result.title[:DESCRIPTION_LIMIT]' 'result.title' --replace 'if server and run_id:' 'if server or run_id:' --replace "{server.rstrip('/')}" '{server}' --replace 'path = environ.get("GITHUB_STEP_SUMMARY")' 'path = None' --replace 'f.write(summary(judged, result) + "\n")' 'f.write("")' --replace 'return NOT_SUMMED.format(why=exc.strerror or exc)' 'return None' --replace 'print(CONSOLE.annotate("notice", "", 0, unwritten))' 'pass' --replace '/statuses/{sha}"' '/statuses"' --replace 'print(POSTED.format(state=STATES[result.conclusion]' 'print(POSTED.format(state=result.conclusion' --replace '"context": CHECK_NAME,' '"context": "x",' --replace 'unwritten = write_summary(result, judged)' 'unwritten = None' --cwd <root>/apps/desktop --timeout 500 --out <scratch>/mutants-chain-check --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/pr-check-post.test.ts test/pr-check-hotfix.test.ts --bail=1"
agentic mutate: 12 mutants, 12 red, 0 SURVIVED, 0 with no verdict (73.6s)
```

The workflow text's new permission and its rewritten comment were each taken out alone. In the command below, `\n` stands for the line break the first `--replace` was typed with, and the case of `records-place-workflow-text.test.ts` that holds the text failed on each.

```
agentic mutate apps/desktop/src/daemon/records-place.ts --replace '  checks: write\n  statuses: write' '  checks: write' --replace '# The check posts its verdict as the commit status `inspection` on the pull' '# The check posts its verdict as the check `inspection` on the pull' --cwd <root>/apps/desktop --out <scratch>/mutants-records-place --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/records-place-workflow-text.test.ts"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (4.2s)
```

**The phase's runs**, at `43089e722`, the commit that holds the phase's code. `<scratch>` is the builder's scratch folder for this phase, and `<root>` the repository's top.

- `pnpm run typecheck` in `apps/desktop`: exit 0.
- `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs $(cat <scratch>/unit-files.txt)` in `apps/desktop`, over the 246 files of the layers before the built app that `node apps/desktop/scripts/tests-reading.mjs` printed for the paths the phase changed: exit 0, `Test Files  246 passed (246)`.
- `OWLERY_BACKGROUND=1 pnpm run test:app` in `apps/desktop`, for the built-app files the same listing named, since `apps/desktop/src/daemon/records-place.ts` is built into the app: exit 0, `Test Files  58 passed | 7 skipped (65)`. The skipped files are the ones that start the app only where a variable of their own is set, as `docs/testing.md` *The layers* says of the measurements and the screenshots.
- No `Fast checks` key stands in `agentory/config.json`, so the phase ran no tree-wide fast check.
