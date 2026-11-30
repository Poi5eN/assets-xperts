@AGENTS.md

## Claude Code

- Plan first (plan mode) for anything that touches the schema, auth or public data.
- Start work with `/run-phase`. Other project skills: `/new-feature`, `/db-change`,
  `/design-system`, `/content-truth`, `/assistant-change`, `/quality-gate`.
- Delegate to the project subagents in `.claude/agents`. Reviews are always done by a
  reviewer subagent that did not write the code.
- Before merging a feature, also run `/security-review`.
