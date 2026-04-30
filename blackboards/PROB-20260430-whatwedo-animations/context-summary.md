# Context Summary: What We Do Section - Additional Animations

## Problem Statement

The current "What We Do" section has one animation: document-to-structured-data extraction (invoice parsing). But Ollinlab offers THREE core services:
1. **Data extraction from documents** (currently animated)
2. **Process automation** (NOT represented)
3. **System creation/architecture** (NOT represented)

The section currently only communicates "we parse documents" — it needs to visually communicate the full scope of offerings.

## Files Investigated

### Core Implementation
- `src/components/sections/use-cases-section.tsx` — The "What We Do" section. 475 lines. Contains a single animation: a 3-phase document-to-table morph (doc -> highlight -> table). Hardcoded to invoice data only. Uses `IntersectionObserver` to trigger, loops infinitely.
- `src/components/ui/reveal.tsx` — Scroll-reveal animation component. Uses IntersectionObserver, translateY + opacity.
- `tailwind.config.ts` — Custom keyframes: fadeInUp, fadeIn, fadeInQuick, marquee. Custom animation tokens defined.
- `src/app/globals.css` — Fluid typography (.text-display, .text-section-heading), prefers-reduced-motion support.

### Page Structure
- `src/app/page.tsx` — Page order: Header > Hero > About > UseCases > Contact > Footer
- `src/components/sections/hero-section.tsx` — Hero with fade-in stagger, typo-flow background image
- `src/components/sections/about-section.tsx` — "Who We Are" with discipline marquee (includes "Process Automation" and "Systems Architecture" disciplines)

### Design System
- `DESIGN.md` — Motion philosophy: entrance-only, non-reversible, ease-out-quart easing, no bounce/elastic/spring. Only opacity and transform animated. prefers-reduced-motion respected.
- `PRODUCT.md` — Target: skeptical C-suite executives. Brand: precise, authoritative, engineered. Anti-references: generic AI particles, SaaS pastels, crypto neon. Principle: "Show the machine."

### Visual Assets
- `public/images/typo-flow-whatwedo-pink.png` — Pink abstract flow art used as background in the What We Do section
- `public/images/typo-flow.png` — Similar flow art for hero background

## Key Findings

1. **Animation architecture**: The current animation is a monolithic 475-line component with tightly coupled data (invoiceData) and animation logic. Adding more animations means either expanding this component or creating a tabbed/carousel system.

2. **Phase system**: Current animation uses 3 phases (`doc | highlight | table`) with timing constants. The pattern is reusable but the component isn't modular.

3. **Copy mismatch**: The subtitle says "We turn unstructured paperwork into verified, structured data" — this ONLY describes data extraction, not automation or systems.

4. **About section overlap**: The About section's marquee already lists "Process Automation" and "Systems Architecture" as disciplines, but there's no visual PROOF of these capabilities.

5. **Design constraints**: DESIGN.md mandates no decorative motion, only opacity+transform, entrance-only animations. Any new animations must follow these rules.

6. **Performance consideration**: The current animation uses `will-change-transform`, ResizeObserver, and multiple refs. Adding more complex animations needs careful performance management.

## WARNING TO ALL AGENTS

This context-summary is a STARTING POINT, not complete context.
You MUST independently explore using grep/glob to find:
- Code that CALLS the functions mentioned here
- Code that INVOKES the skills/commands mentioned here
- Entry points and full execution paths
- Files in src/ that relate to this topic but weren't listed

DO NOT limit your investigation to these files.
