# Verdict: What We Do Section -- Complete Redesign for Clarity

**Problem ID**: PROB-20260430-redesign
**Date**: 2026-04-30
**Status**: AWAITING USER APPROVAL
**Participants**: UX Communication Designer, Content Strategist, Frontend Engineer, Moderator
**Supersedes**: `blackboards/PROB-20260430-whatwedo-animations/verdict.md` (tabbed animation architecture)

---

## Decision

Replace the current 692-line tabbed animation section with a static, content-first vertical stack of three document-type panels (Invoices, Contracts, Due Diligence). Prioritize communication clarity for skeptical C-suite executives at mid-size Mexican companies. Animations deferred to Phase 2 after copy validation.

---

## Key Decisions

### Heading and Copy

| Element | Value |
|---------|-------|
| Section label | `WHAT WE DO` (monospace, small, above h2) |
| Heading (h2) | "Your documents, processed in seconds. Not hours." |
| Subtitle | "We build systems that read invoices, contracts, and compliance filings -- extract the data you need, check it against your rules, and deliver it ready for your accounting software. No manual entry. No errors." |

### Panel Structure (vertical stack, all visible, no tabs)

| Panel | Label | Outcome Line | Proof Artifact |
|-------|-------|-------------|----------------|
| 01 | Invoices | "500 CFDIs per month. Zero manual keystrokes." | Static table: 4-5 CFDI fields (RFC, emisor, total, IVA, ISR retention) |
| 02 | Contracts | "Every clause. Every obligation. Every deadline. Structured." | Static structured output: parties, payment terms, IP ownership, confidentiality |
| 03 | Due Diligence | "SAT constancias, credit bureau reports, OFAC checks. One structured output." | Static structured output: RFC, tax regime, credit score, OFAC status |

### Proof Points (monospace stats row)

```
9 fields per CFDI    |    3-second processing    |    <0.5% error rate
```

Note: "<0.5% error rate" must be validated against actual pipeline performance. If unverifiable, substitute "Zero transcription errors."

### CTA Bridge

- Headline: "See it work on your documents."
- Body: "Send us a sample invoice, contract, or filing. We'll return the structured output within 24 hours -- free."
- Buttons: Email + WhatsApp
- Proof links: "View a full document breakdown example" (`/example_breakdown`) + "Try our free receipt analyzer" (`/receipt-analyzer`)

### Page Order Change

```
Current:  Hero > About > UseCases > Contact
Proposed: Hero > WhatWeDoSection > About > Contact
```

### Architecture

1. New file: `src/components/sections/what-we-do-section.tsx` (~180-220 lines)
2. Section ID: keep `id="use-cases"` for URL stability
3. Static-first: no animation code in Phase 1
4. Server-renderable where possible; only `Reveal` wrappers require `'use client'`
5. Reusable components: `Reveal`, `Table`, `Badge`, `Separator`, `Card`
6. Zero custom observers, zero `setTimeout`, zero absolute positioning
7. Minimum text size: `text-sm` (14px) for all visible content
8. Auto-height containers (no fixed 460px)
9. `prefers-reduced-motion`: handled by global CSS rule, no JS checks

### Migration Path

1. Create `what-we-do-section.tsx` alongside existing `use-cases-section.tsx`
2. Build new section with static content and `Reveal` wrappers
3. Swap import in `page.tsx` and reorder sections (WhatWeDo before About)
4. Test on mobile, tablet, desktop; verify screen reader output
5. Delete `use-cases-section.tsx` after validation

---

## Resolved Disagreements

### Heading: Outcome-oriented headline wins over section label
- "Your documents, processed in seconds. Not hours." replaces "What We Do" as the h2
- A small monospace `WHAT WE DO` label above the h2 preserves wayfinding
- Rationale: the heading is the first thing read; an outcome statement converts faster than a section label; the nav already provides wayfinding context

### Panel labels: Document types win over process steps
- "Invoices / Contracts / Due Diligence" replaces "Extract / Automate / Integrate" and "Your Documents, Structured / Your Rules, Enforced / Your Systems, Connected"
- Rationale: document types are nouns the buyer recognizes from daily work; they demonstrate domain specificity (Ollinlab's competitive advantage); process steps are generic and could appear on any vendor's site

### Animations: Static-first wins; animation is Phase 2
- Phase 1 ships with static proof artifacts only (no animation code)
- Phase 2 adds simplified, non-looping, entrance-only animations after copy validates
- Rationale: content clarity must be validated before animation engineering; building animation on working static content is straightforward; the reverse is not

---

## What Is Killed

- Tabbed interface (Radix Tabs for this section)
- Three animation components (ExtractAnimation, AutomateAnimation, IntegrateAnimation)
- Pink decorative background image (`typo-flow-whatwedo-pink.png`)
- Fixed 460px animation height
- Sub-12px font sizes
- Looping animation behavior (violated DESIGN.md)
- Verb labels "Extract / Automate / Integrate"
- Jargon descriptions ("parsed and structured against your schema", etc.)

## What Is Deferred (Phase 2)

- Simplified, non-looping Extract animation for Invoices panel
- Contract-specific visualization
- Due Diligence-specific visualization
- Contact form backend fix (currently logs to console)
- Pricing section resolution
- `Reveal` component fire-once fix
