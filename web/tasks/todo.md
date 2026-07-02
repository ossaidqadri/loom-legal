# Reintroduce Glassmorphism Design

## Plan

- [x] Review current git status and recent migration commits.
- [x] Inspect old glassmorphism commit and current migrated UI files.
- [ ] Restore the glass visual system without reverting migration logic.
- [ ] Reapply glass classes to current search, editor, AI, list/folder, signature, and loading surfaces.
- [ ] Run verification with Bun and document results.

## Scope Guard

- Only visual classes, CSS, and the shared SVG filter should change.
- Do not restore old CloudStore/auth/onboarding behavior from historical commits.
- Do not replay old commits directly because the last ten commits include Firestore, Clerk, static output, and branding migrations.

## Review

- Pending.
