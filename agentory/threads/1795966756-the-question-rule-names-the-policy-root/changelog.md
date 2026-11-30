# Changelog: the question rule names the policy root

Issue #463.

### Changed

- **The orchestrator's definition in the role bundle reads the repository's policy root before it rules on a question**, the folder the `Policy root` key of `agentory/config.json` names, and `docs/` where the key names none. Before, its rule **A question is first decided from the code and the policy** named the policy documents under `docs/`, so in a repository whose policy stands elsewhere the orchestrator read the wrong folder, or none, before it asked the person.
