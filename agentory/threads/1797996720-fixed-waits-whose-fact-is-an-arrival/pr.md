Closes #1479. Forty-three of the test suite's 275 fixed waits are gone or end on a state. All but one of them gave something time to arrive, such as a message, a file or the end of a process, and a loaded machine could move that past the wait. The case then failed for no fault of the app, or passed without having checked what its title says. The testing rule now says how to tell such a wait from one that measures time on purpose. Nothing in the app changes.

Two more waits give a Korean input source time to compose a syllable. Only a person's typing can show that a change of them holds, so they are left to #1230.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
