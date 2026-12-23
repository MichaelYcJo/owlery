Closes #141. A stage that was stopped, reached its limit or was at work when Owlery's background process ended now shows what it cost, where it read "No cost reported" though the money was spent. The amount is the total Claude Code itself writes as it ends, and Owlery computes no price. A stage killed before Claude Code could write that total still shows its tokens and "No cost reported".

A cost the agent had no price for now reads "(a guess)" wherever Owlery says a cost, and a sum that holds one says how much of it is a guess.

A budget now counts these stages, so a work item can reach its budget sooner than before. Stages that ended before this release keep what they showed.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
