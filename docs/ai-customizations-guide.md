# AI Customizations Guide

This guide explains how AI coding assistants and maintainers work with `AGENTS.md`, `.agents/`, `docs/`, and global user customizations in this repository.

## 1. How Customizations Load & Layer

1. **Global Customizations (`~/.gemini/config/`):** User-wide skills and rules that apply across all repositories (such as security auditing, SEO/AEO/GEO workflows, and decision logging).
2. **Repository Entry Point (`AGENTS.md`):** Always read at the root of the workspace for tech stack, verification commands, shell gotchas, and pointers to `.agents/` and `docs/`.
3. **Modular Project Rules (`.agents/rules/*.md`):** Focused, always-on project guardrails kept concise so they stay well within the shared rules token budget.
4. **On-Demand Project Skills (`.agents/skills/<name>/SKILL.md`):** Loaded progressively only when a task matches the skill's YAML `description` (such as preparing a release or updating CMS/catalogue items).

## 2. Global vs. Project Scope Decision Guide

- Put **personal workflows, cross-repo checklists, or user-level tool integrations** in global `~/.gemini/config/`.
- Put **repo-specific architecture, RBAC invariants, brand voice, directory ownership, pitfalls, and release/catalog checklists** in `AGENTS.md` and `.agents/` so every collaborator and AI session benefits automatically.
- **Never** commit secrets, API keys, local paths, local usernames, or private internal URLs into `AGENTS.md`, `.agents/`, or `docs/`.

## 3. Repository AI & Docs Tree

```text
AGENTS.md
.agents/
├── rules/
│   ├── architecture-and-conventions.md
│   ├── brand-copy-and-public-safety.md
│   ├── governance-and-workflow.md
│   └── lessons-learned.md
└── skills/
    ├── purplethistleprint-cms-catalog-update/
    │   └── SKILL.md
    └── purplethistleprint-release-checklist/
        └── SKILL.md
docs/
├── ai-customizations-guide.md
└── project-log.md
```

## 4. Maintaining Living Files

- **`.agents/rules/lessons-learned.md`:** Append a short `### YYYY-MM-DD — <Short Title>` entry whenever a real build, Next.js 16, Supabase RLS, or deployment pitfall is resolved. You can also use `/learn` after solving a tricky setup or correction.
- **`docs/project-log.md`:** Log new product ideas, major feature requests, architectural decisions, and referrals (newest first within each section) and update `Status` to `Implemented` when shipped.
