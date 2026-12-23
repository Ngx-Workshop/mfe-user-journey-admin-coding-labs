# Feature — Coding Labs Editor

Authors currently enter raw workshop IDs, traverse Overview to resume work, and see a static checklist. Reproduce the approved [admin journey](https://www.figma.com/design/v0kXPnSMndXtWj4t5h24c0/NGX-Workshop?node-id=103-873) in Academy and Rewind.

## User scenarios and acceptance

1. Filter a paginated catalog, inspect both draft and release, resume the active draft or deliberately start the next one. Find a workshop by name or ID, validate metadata, and create a lab.
2. Preserve edits across Markdown, hints, code, tests and preview. Show actionable requirements, retain invalid JSON, replace legacy cases explicitly and keep private content out of preview.
3. Inspect a failed result, fix the corresponding case or reference code, verify again and review before publishing. Keep edits on conflict. Preserve immutable history, pinned references and archive protection.
4. Support keyboard, narrow layouts, load failures and retries. The server remains authoritative for saved content, execution and publishing.

## Beta UI review · 2026-12-22

[Coding Labs Editor](https://www.figma.com/design/v0kXPnSMndXtWj4t5h24c0/NGX-Workshop?node-id=97-42438)

The workshop and tag inputs lacked selection cues. The catalog used a different selected row, loose metadata spacing and seven rows even on small screens. Long prompts pushed hints and checks below the viewport. Hint controls appeared after the list.
