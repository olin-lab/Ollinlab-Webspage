# Context Summary: What We Do Section — Complete Redesign for Clarity

## Problem Statement

The current "What We Do" section has three tabbed animations (Extract, Automate, Integrate) but still does not clearly communicate what Ollinlab actually does for clients. The user wants a complete redesign focused on clarity — a skeptical C-suite executive should immediately understand Ollinlab's value proposition.

## Current State

### Section Architecture (use-cases-section.tsx — 692 lines)
- **Title**: "What We Do"
- **Subtitle**: "We build AI systems that read your documents, enforce your rules, and run without supervision."
- **Navigation**: Three Radix tabs: Extract | Automate | Integrate
- **Tab descriptions** (one-liners):
  - Extract: "Invoices, contracts, compliance filings — parsed and structured against your schema."
  - Automate: "Validation, routing, and exception handling governed by your business rules."
  - Integrate: "Connected to your ERP, database, or workflow — no manual handoff."
- **Animations**: Each tab has a complex animation (doc-to-table morph, bottleneck dissolve, blueprint reveal)
- **Background**: Pink abstract flow art image

### Key Problems Identified
1. **Verb labels are abstract**: "Extract", "Automate", "Integrate" are engineering verbs, not outcomes. A CFO doesn't think in these terms.
2. **Animations show process, not value**: The Extract animation shows a CFDI being parsed — impressive technically, but doesn't answer "what does this mean for MY business?"
3. **No outcomes or results shown**: There's no "before/after", no time saved, no error reduction, no business impact.
4. **Descriptions are jargon-heavy**: "parsed and structured against your schema" — the target user doesn't know what a schema is.
5. **No social proof or concrete examples**: No mention of real document types the audience handles.
6. **The section is 692 lines of animation code**: The engineering effort went into visual sophistication rather than communication clarity.
7. **Disconnect with the rest of the page**: The hero says "Deterministic AI systems, built by mathematicians" — also abstract and engineering-focused.

### Target Audience (from PRODUCT.md)
- C-suite executives and operations managers at mid-size Mexican companies
- Skeptical of AI hype, looking for proof of rigor
- They've seen too many "AI-powered" pitches that promise everything
- They want domain understanding (finance, agriculture, legal compliance)

### Brand Constraints (from DESIGN.md)
- Motion: entrance-only, non-reversible, ease-out-quart, only opacity+transform
- No decorative gradients, no filler sections, no visual noise
- "Show the machine" — data and output ARE the visual identity
- Light-mode technical, authority through restraint
- prefers-reduced-motion respected

### Competitive Context (from differentiation discussion)
- Ollinlab's advantage: speed to value, no platform tax, domain depth in Mexican business documents
- The production breakdown (example_breakdown.html) is the strongest proof of capability but is hidden
- The receipt analyzer is a working free tool
- Key messaging angles: "First results in days", "No licenses, no dashboards", "We speak CFDI, RFC, SAT codes"

### Page Structure (page.tsx)
Order: Header > Hero > About > UseCases > Contact > Footer
The "What We Do" section sits AFTER "Who We Are" (About) and BEFORE Contact.

## Files to Investigate

### Core Implementation
- `src/components/sections/use-cases-section.tsx` — Current 692-line implementation
- `src/components/sections/hero-section.tsx` — Hero messaging context
- `src/components/sections/about-section.tsx` — About section context
- `src/components/sections/contact-section.tsx` — CTA context
- `src/app/page.tsx` — Page order

### Design System
- `PRODUCT.md` — Product positioning and target audience
- `DESIGN.md` — Design constraints and brand rules
- `tailwind.config.ts` — Available animation tokens and theme

### Evidence of Capability
- `public/example_breakdown.html` — Production breakdown (most impressive artifact)
- `src/app/receipt-analyzer/page.tsx` — Free tool
- `backend/pipelines/receipt_pipeline.py` — Actual pipeline architecture
- `scripts/generate_documents.py` — Three document types (CFDI, SAT constancia, contract)

### Previous Discussion
- `blackboards/PROB-20260430-whatwedo-animations/verdict.md` — Previous approved verdict (tabs)
- `blackboards/PROB-20260430-ollinlab-vs-arkham-differentiation/discussion-round-1.md` — Competitive analysis

## WARNING TO ALL AGENTS

This context-summary is a STARTING POINT, not complete context.
You MUST independently explore using grep/glob to find:
- How the current section is actually rendered and what the user sees
- Any copy/messaging patterns across the site
- What competitors do in their "what we do" sections
- Files in src/ that relate to this topic but weren't listed

DO NOT limit your investigation to these files.
