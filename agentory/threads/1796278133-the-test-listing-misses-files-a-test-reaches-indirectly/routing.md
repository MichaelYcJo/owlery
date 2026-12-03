# Routing: 1796278133-the-test-listing-misses-files-a-test-reaches-indirectly

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | feat/528-the-test-listing-misses-files-a-test-reaches-through-another-script |

Answered 2026-12-03 by the orchestrator, before the first edit, under the routing answer `agentic`.

## Why this way

The owner's words that delegate the work, each given in this session on 2026-12-03 in the one batch of release 0.3.4's request, which the owner opened with "다음 마일스톤 진행하자":
- to the question of the release's scope, which proposed #545, #700 and milestone 3's remaining agent issues: "아직 AgenticSeal가져오는건 나중에 지금 좀 대대적으로 수정중이라", which leaves out #545, #700, #508 and #542 and keeps #495, #543, #528 and #566;
- to the question of how the work runs: "0.3.3과 같게 (Recommended)", which the question stated as the mode `agentic`, the orchestrator merging each pull request into `release/v0.3.4` once its checks pass, and short real `claude` sessions allowed for a frame or a verification;
- to the question of the release's close: "태그까지 맡김 (Recommended)", the settle, the merge of the release pull request into `main` and the tag `v0.3.4`.

The milestone `release: 0.3.4` (number 23) holds this issue, with each issue's grounds in its description.

- **Planning: a framer**: the issue and its four comments list kinds of reach the listing misses (a script another script runs or imports, a folder a test runs through `python3`, a template or a config a test opens by path), and leave open which of them the listing follows and how, and whether the `screenshots` entry of `Check inputs` takes the paths its *Not judged* names.
- **Implementation: a crafter**: the change reaches the listing script, its maps and their cases.
- **Review: the review chain**: the listing is what the daemon's prompts name as the test files a change owes, so the change alters what an agent reads, and it is not small by *A small change*.
- **Destination: a pull request into the release branch**; **Automation: yes**, as *Under agentic* gives every item; **Merge: the orchestrator**, from the owner's answer on how the work runs. It merges after #495, which carries the version move.
- **Branch:** cut from `origin/release/v0.3.4` at `e71a17ad` on 2026-12-03.

The rows are judged against the plugin's `skills/implement/orchestration.md` *Under agentic*, AgenticSeal 0.49.0.
