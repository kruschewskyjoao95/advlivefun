# Domain Docs

How the engineering skills should consume this repo's domain documentation when
exploring the codebase.

## Before exploring, read these

- **`GLOSSARY.md`** at the repo root, or
- **`GLOSSARY-MAP.md`** at the repo root if it exists: it points at one
  `GLOSSARY.md` per context. Read each one relevant to the topic.
- **`docs/adr/`**: read ADRs that touch the area about to be changed. In
  multi-context repos, also check `src/<context>/docs/adr/` for
  context-scoped decisions.

If any of these files don't exist, **proceed silently**. Don't flag their
absence or suggest creating them upfront. The `/domain-modeling` skill, reached
via `/grill-with-docs` and `/improve-codebase-architecture`, creates them lazily
when terms or decisions actually get resolved.

## File structure

Single-context repo:

```text
/
├── GLOSSARY.md
├── docs/adr/
│   ├── 0001-event-sourced-orders.md
│   └── 0002-postgres-for-write-model.md
└── src/
```

Multi-context repo (presence of `GLOSSARY-MAP.md` at the root):

```text
/
├── GLOSSARY-MAP.md
├── docs/adr/
└── src/
    ├── ordering/
    │   ├── GLOSSARY.md
    │   └── docs/adr/
    └── billing/
        ├── GLOSSARY.md
        └── docs/adr/
```

## Use the glossary's vocabulary

When output names a domain concept, including issue titles, refactor proposals,
hypotheses, or test names, use the term as defined in `GLOSSARY.md`. Don't drift
to synonyms the glossary explicitly avoids.

If the concept needed isn't in the glossary yet, it is a signal: either the
language invented isn't used by the project, or there is a real gap to note for
`/domain-modeling`.

## Flag ADR conflicts

If output contradicts an existing ADR, surface it explicitly instead of
silently overriding:

> _Contradicts ADR-0007 (event-sourced orders), but worth reopening because…_
