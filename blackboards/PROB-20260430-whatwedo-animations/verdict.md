# Verdict: Expanding "What We Do" with Three Tabbed Animations

**Problem ID**: PROB-20260430
**Date**: 2026-04-30
**Status**: APPROVED
**Participants**: Animation/UX Designer, Brand Strategist, Frontend Engineer, Moderator

## Decision

Expand the "What We Do" section from a single invoice-extraction animation to three tabbed animations covering the full service offering: Extract, Automate, Integrate.

## Key Decisions

1. **Navigation**: Radix Tabs (already installed), manual switching only, verb labels
2. **Naming**: Extract | Automate | Integrate
3. **Subtitle**: "We build AI systems that read your documents, enforce your rules, and run without supervision."
4. **Nav fix**: Rename header "Use Cases" to "What We Do"
5. **Architecture**: Reusable animation hook + presentational components
6. **No new libraries**: CSS transitions + vanilla JS only
7. **Performance**: One active animation at a time (lazy mount)

## Animations

1. **Extract** — Existing invoice doc-to-table morph (refactored into shared hook)
2. **Automate** — "Bottleneck Dissolve": 6 process steps collapse to 3 automated steps
3. **Integrate** — "Blueprint Reveal": Staggered monospace system diagram reveal

## Deferred to v2

- Auto-advance with progress indicator
- Full Assembly animation for Integrate
- Additional document type variants (contracts, due diligence) in Extract tab
