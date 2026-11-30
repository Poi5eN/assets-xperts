---
name: assistant-change
description: Use before changing the AI assistant's prompts, tools, retrieval, indexing, model or limits.
---

# Change the assistant safely

1. Read `docs/ASSISTANT.md`.
2. Run the evaluation set and save the baseline: accuracy, invented or private facts,
   refusals, tokens and cost per conversation, p95 latency.
3. Make one change at a time.
4. Run the evaluation again. Any invented property, price or private value is a blocker.
   Report the before and after numbers side by side.
5. Never index content that is not published and public. Never give the assistant a tool
   that writes data or sends messages.
6. Have `code-reviewer` check the diff for data exposure and missing limits.
