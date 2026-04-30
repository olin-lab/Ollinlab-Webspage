# Discussion: Expanding "What We Do" Animations to Cover Full Service Offering

**Problem ID**: PROB-20260430
**Date**: 2026-04-30
**Status**: in_progress
**Round**: 1
**Participants**: Animation/UX Designer, Brand Strategist, Frontend Engineer, Moderator

---

## Problem Statement

The "What We Do" section currently has a single animation showing document-to-structured-data extraction (invoice parsing). However, Ollinlab offers three core services:
1. Data extraction from documents (currently animated)
2. Process automation (not represented)
3. System creation/architecture (not represented)

We need to discuss: What additional animations should be added, how should they be structured within the page, and how do we maintain the brand's precise, engineered aesthetic while communicating the full scope of services?

---

## Context Summary

See [context-summary.md](./context-summary.md) for full investigation findings.

Key constraints:
- DESIGN.md: Only opacity + transform animations. No decorative motion. Entrance-only.
- PRODUCT.md: Target audience is skeptical C-suite. Brand is "precise, authoritative, engineered."
- Current animation is 475 lines of tightly coupled code
- The section subtitle currently only mentions document parsing

---

## Mandatory Reading for All Participants

Before writing, every agent MUST read:
- `src/components/sections/use-cases-section.tsx` (current animation implementation)
- `src/components/sections/about-section.tsx` (discipline marquee)
- `src/components/sections/hero-section.tsx` (page entry point)
- `src/app/page.tsx` (page structure)
- `PRODUCT.md` (brand and audience)
- `DESIGN.md` (design system and motion rules)
- `tailwind.config.ts` (animation tokens)
- `src/app/globals.css` (typography and motion)

---

## Discussion

*Moderated discussion begins below. All proposals must cite evidence.*

---

### Frontend Engineer — Component Architecture & Performance Strategy

#### Files I Was Told To Read
- `src/components/sections/use-cases-section.tsx`: 475-line monolithic component. The `UseCase` type (line 14) already carries a `tab` field and the data shape (docLines, fields, phases) is generalizable, but the animation logic (phase state machine, position measurement via `useLayoutEffect` + `data-field-idx` marks, the 3-layer rendering) is deeply entangled with the single `invoiceData` constant. The crossfade loop (`runSequence` at line 148) uses a `skipTransitionRef` + double-`requestAnimationFrame` trick to reset positions without visible snapping — this is fragile and would compound if running multiple instances.
- `tailwind.config.ts`: Custom keyframes (fadeInUp, fadeIn, marquee) and `tailwindcss-animate` plugin. No spring/physics animations. Easing is consistently `cubic-bezier(0.25, 1, 0.5, 1)`.
- `src/app/globals.css`: Global `prefers-reduced-motion` override at line 127 collapses ALL transitions to 0.01ms. Fluid typography classes defined. No scroll-snap utilities present.
- `src/components/ui/reveal.tsx`: IntersectionObserver-based reveal. Resets on scroll-out (bidirectional), which differs from the use-cases animation that fires once and loops.
- `src/app/page.tsx`: Linear section stack — Hero > About > UseCases > Contact. No conditional rendering or lazy loading of sections.
- `DESIGN.md`: Line 135 is the hard constraint: "No CSS layout properties are animated (no width, height, top, left). Only opacity and transform." The current animation violates this somewhat — it uses absolute positioning with computed `left`/`top` values, but changes are applied via `transform: translate()` which is compliant. Also: "entrance-only and non-reversible" — the looping crossfade technically violates this rule, so it's already a special case.

#### Additional Files I Found By Exploring
- Ran: `Grep "framer-motion|gsap|lottie|anime"` → No animation libraries installed. The project is CSS-transition + vanilla JS only. Bundle size is lean; adding framer-motion (~30kB gzipped) would be a significant relative increase.
- Ran: `Grep "carousel|swiper|scroll-snap"` → Only found in `context-summary.md` and `example_breakdown.html` (static HTML). No carousel pattern exists in the codebase.
- Ran: `Grep "import.*tabs|TabsTrigger"` in `src/` → `@radix-ui/react-tabs` is installed and used in `src/components/receipt-analyzer/simple-results.tsx` (line 6). The `src/components/ui/tabs.tsx` wrapper is already built and ready. This is the only existing multi-view navigation pattern in the codebase.
- Ran: `Grep "will-change|requestAnimationFrame|ResizeObserver"` → All three performance patterns are concentrated in `use-cases-section.tsx` (lines 131, 157-158, 350). No other component uses `will-change` or `ResizeObserver`. The single `will-change-transform` is on the morphing value spans.
- Ran: `Glob "src/components/ui/**/*"` → 34 UI components available. Notably: `tabs.tsx`, `accordion.tsx`, `progress.tsx`, `skeleton.tsx` — all usable for navigation/loading states.
- Ran: `Read "PRODUCT.md"` → "Show the machine" (principle 1). Each animation must demonstrate a real transformation, not illustrate a concept abstractly. The audience is skeptical C-suite — they want proof, not decoration.
- Ran: `Grep "IntersectionObserver"` in `src/` → Used in exactly two places: `reveal.tsx` (scroll-reveal) and `use-cases-section.tsx` (animation trigger). Pattern is consistent: observe, fire, optionally disconnect.

#### My Evidence-Based Proposal

**1. Component Architecture: Extract a reusable animation engine, compose via tabs.**

The current component has two concerns tangled together: (a) the phase-based animation engine (measure positions, run doc->highlight->table sequence, handle crossfade reset) and (b) the specific data/rendering for invoices. I propose extracting the animation engine into a custom hook — `useDocToTableAnimation(config)` — that accepts a `UseCase` data object and returns `{ phase, animRef, measureCount, valueIndices, docPositions, tablePositions, crossfading, skipTransitionRef }`. The rendering layers (document chrome, morphing spans, table chrome) become a single `<DocTableAnimation data={useCase} />` presentational component. This avoids three separate 475-line components and keeps the fragile measurement/crossfade logic in one place. The existing `UseCase` type at line 14 already has the right shape — `docLines`, `fields`, `docTitle` — it just needs two more data objects (one for "process automation," one for "system architecture") defined in the same format. The `tab` field on the type (line 16) was clearly planned for this but never wired up.

**2. Navigation: Radix Tabs with lazy mount, NOT auto-play carousel.**

Use the existing `@radix-ui/react-tabs` component (`src/components/ui/tabs.tsx`) as the navigation mechanism. Reasons: (a) it is already installed, styled, and proven in `simple-results.tsx`; (b) it provides keyboard navigation and ARIA roles for free; (c) it avoids the accessibility nightmare of auto-advancing carousels, which also conflict with the "precise, not decorative" brand mandate from PRODUCT.md; (d) `TabsContent` supports `forceMount` for keeping DOM alive but can also unmount inactive tabs to save resources. I recommend mounting only the active tab's animation and using `forceMount={false}` (the default) so we never run three ResizeObservers or three timer chains simultaneously. Each tab switch would trigger a fresh `runSequence()` via the IntersectionObserver pattern already in place (the animation container re-enters the DOM, observer fires). The tab triggers should be styled as monospace labels (matching `font-code` from DESIGN.md) — something like `Invoices | Automation | Systems` — positioned above the animation container. This aligns with the data-label aesthetic already established.

**3. Performance strategy: one active animation at a time, deferred measurement.**

The key performance concern is the `useLayoutEffect` position measurement (lines 88-123), which forces a synchronous layout recalculation. With tabs (only one panel mounted), this runs exactly once per tab switch — acceptable. If we chose a carousel with all three mounted, we'd triple the ResizeObserver instances and the measurement passes. Specific measures: (a) keep `will-change: transform` only on the active animation's morphing spans (already scoped correctly); (b) debounce `ResizeObserver` at 150ms as currently done (line 134); (c) on tab switch, use a brief opacity fade (200ms, CSS-only) between panels rather than an elaborate crossfade — this avoids the double-`requestAnimationFrame` reset hack currently needed for the loop transition; (d) for the loop within each animation, the existing crossfade mechanism works but should be simplified if possible — the `skipTransitionRef` pattern is a code smell that indicates the animation was designed for single-run but loop was bolted on.

**4. CSS-only transitions vs. JS: stay with the current approach, no library.**

The existing CSS transition + JS timer approach is the right call for this project. Adding framer-motion would nearly double the interactive JS budget for what amounts to three variations of the same animation. The phase state machine (`doc | highlight | table`) controlled by `setTimeout` chains is simple and debuggable. For the two new animations ("process automation" and "system architecture"), if they follow the same doc->highlight->table pattern with different data, the IDENTICAL animation engine works. If the new animations need fundamentally different phases (e.g., a flowchart assembly for "process automation"), those can still use the same CSS transition primitives (`opacity` + `transform` only, per DESIGN.md line 135) with a different phase enum. The constraint from DESIGN.md ("only opacity and transform") is actually our performance guarantee — these two properties are compositor-layer-only and never trigger layout or paint. Keep it.

**5. Accessibility: the current sr-only table pattern scales well.**

The `<table className="sr-only">` at line 451 is the right approach for screen reader users. Each tab panel should include its own sr-only data table. The `prefers-reduced-motion` handling (line 181) correctly skips straight to the `table` phase — this should be preserved per-tab. With Radix Tabs, we also get `role="tablist"`, `aria-selected`, and keyboard arrow navigation for free.

**Open questions for the group:** (a) Do the "process automation" and "system architecture" animations follow the same doc->extract->table metaphor, or do they need entirely different visual narratives? If the latter, the reusable hook approach still works but the rendering component would need variants. (b) Should tab switching interrupt a running animation mid-phase, or wait for the current phase to complete? I'd argue interrupt-and-restart is simpler and matches user intent. (c) The current subtitle copy ("We turn unstructured paperwork into verified, structured data") needs to update dynamically per tab or be generalized — this is a content decision, not a technical one, but it affects the component interface.

---

### Brand Strategist — Messaging Hierarchy, Service Naming & Narrative Flow

#### Files I Was Told To Read
- `PRODUCT.md`: Target audience is skeptical C-suite at mid-size Mexican companies. Brand personality is "precise, authoritative, engineered." Core principle: "Show the machine." Anti-references explicitly reject generic AI landing pages and overstuffed enterprise sites with too many sections (line 27).
- `DESIGN.md`: Creative north star is "The Precision Instrument." Motion is entrance-only, opacity+transform only. Components are "structural and minimal" — every element "load-bearing, not ornamental."
- `src/components/sections/use-cases-section.tsx`: 475-line monolithic component. Hardcoded to `invoiceData` only. Section heading is "What We Do" with subtitle "Your documents are messy. Ours aren't. We turn unstructured paperwork into verified, structured data." This subtitle only describes data extraction — the other two services have zero presence.
- `src/components/sections/hero-section.tsx`: Tagline "Deterministic AI for business" and headline "Deterministic AI systems, built by mathematicians." Sub-copy mentions "reliable automation" broadly, but the hero CTA "See how we work" links to `#use-cases`, which currently only shows document parsing.
- `src/components/sections/about-section.tsx`: Lists six disciplines in a marquee. Two of them — "Process Automation" and "Systems Architecture" — name the missing services, but only as team capabilities, not as deliverables. About copy says "deliver automation that follows your business rules."
- `src/app/page.tsx`: Page order is Hero > About > UseCases > Contact. About comes BEFORE What We Do, so visitors already know the team before seeing the work.

#### Additional Files I Found By Exploring
- Ran: `Grep "deterministic|rule-based|business rules|auditable|hallucination"` across `src/` — Found consistent brand language in `hero-section.tsx:25` ("Deterministic AI systems, built by mathematicians"), `about-section.tsx:19` ("Deterministic AI pipelines"), `layout.tsx:7-8` (meta description + keywords include "process automation, auditable AI systems"). The brand promise of deterministic/auditable is consistent in hero and meta but ABSENT from the What We Do section entirely.
- Ran: `Grep "What We Do|Use Cases|services"` across `src/` — Found `header.tsx:10` labels the nav link "Use Cases" while the section heading says "What We Do" — a naming mismatch. The nav says "look at examples" while the section says "this is our offering."
- Ran: `Glob "backend/services/**"` and `Glob "backend/**/*.py"` — Found `backend/services/gemini_agent.py` (a production Gemini client with session management, file upload, structured JSON output with Pydantic schemas), `backend/pipelines/receipt_pipeline.py` (a multi-step validation+extraction pipeline), `backend/schemas/receipt_schemas.py` (typed schemas for structured output). This is actual proof of pipeline architecture — the kind of system-building capability that is invisible on the current marketing site.
- Ran: `ls public/images/` — Found `doc-contract.png`, `doc-due-diligence.png`, `doc-invoice.png` — three document type images already prepared. Also found `usecase-contract.png` and `usecase-duediligence.png` from an earlier design. These suggest multiple use cases were planned but only invoice was shipped.
- Ran: `Grep "contract|due.diligence|compliance|agriculture|legal"` across `src/` — Only one hit: `about-section.tsx:14` mentions "regulatory compliance" as a team discipline. No service-facing copy references contracts or due diligence despite having image assets for them.
- Ran: `Read src/components/sections/pricing-section.tsx` — Contains "Tailored Solutions for Your Business" with copy "Every business has unique document processing needs." This dormant component (not imported in `page.tsx`) also only mentions "document processing," confirming the single-service messaging problem is systemic.
- Ran: `Read src/components/sections/contact-section.tsx` — CTA is "Tell us about a process that's costing you time or money. We'll send you a diagnosis, not a quote." This is the strongest multi-service framing on the entire site — it addresses business problems, not document types.
- Ran: `Read src/app/layout.tsx` metadata — Site title is "Rule-Based AI Solutions for Business" and keywords include "process automation" — but neither term appears in any visible section copy on the landing page.
- Ran: `Read DESIGN.json` — Confirms creative north star "The Precision Instrument" and narrative "Every element is load-bearing." Monospace label pattern (`font-code text-xs`) is the established tag style.

#### My Evidence-Based Proposal

**The core messaging problem is not "missing animations" — it is that the section promises breadth ("What We Do") but delivers only one example.** The hero says "deterministic AI systems" (plural, broad; `hero-section.tsx:25`). The About section lists six disciplines spanning automation and architecture (`about-section.tsx:5-36`). The meta keywords include "process automation, auditable AI systems" (`layout.tsx:8`). But the moment a visitor scrolls to "What We Do," the scope collapses to a single invoice demo. A skeptical CFO — the exact persona described in PRODUCT.md line 9 ("they've seen too many AI-powered pitches that promise everything and deliver dashboards") — will read this as a company with one trick dressed up in abstract language. The fix must close the gap between the brand promise and the demonstrated proof.

**Proposed section headline and subtitle.** Keep "What We Do" as the heading — it is direct, authoritative, and matches the PRODUCT.md voice ("here's the problem, here's what we built, here's the result"). Replace the current subtitle entirely. Current: "Your documents are messy. Ours aren't. We turn unstructured paperwork into verified, structured data." This only describes extraction. Proposed: "We build AI systems that read your documents, enforce your rules, and run without supervision." This single sentence touches all three services (extraction, rule-enforcement/automation, autonomous operation) while maintaining the deterministic brand promise. It avoids internal jargon like "pipeline" or "architecture"; instead it uses outcome verbs a COO understands: read, enforce, run. The header nav link should also change from "Use Cases" (`header.tsx:10`) to "What We Do" to eliminate the naming mismatch between navigation and section heading.

**The three services should be named by what they DO, not by technical category.** Proposal: (1) **"Extract"** — turning unstructured documents into structured, verified data (the current animation). Descriptor: "Invoices, contracts, compliance filings — parsed and structured against your schema." (2) **"Automate"** — applying business rules to route, validate, and act on that data without manual intervention. Descriptor: "Validation, routing, and exception handling governed by your business rules." (3) **"Integrate"** — building the end-to-end system that connects extraction and automation into existing infrastructure. Descriptor: "Connected to your ERP, database, or workflow — no manual handoff." This verb-based naming aligns with DESIGN.md's "engineered, not designed" principle and the PRODUCT.md voice ("direct, spare, technical"). Avoid nouns like "Data Extraction Platform" or "Automation Engine" — those sound like product names for a SaaS company, which is an explicit anti-reference (PRODUCT.md line 25: "SaaS cream/beige"). Each descriptor is under 15 words, uses no jargon the target audience would not know, and each includes a concrete artifact (schema, rules, ERP) to maintain the "show the machine" principle. The monospace `font-code text-xs` styling used for tags in the About section (DESIGN.md line 107) is the right treatment for these labels.

**Narrative flow: one section, three sequential demonstrations, not three independent sections.** The three services should appear as a single unified section, not three separate page sections. PRODUCT.md explicitly warns against "overstuffed enterprise sites with too many sections, CTAs, and trust badges" (line 27). The visitor should experience a progression — Extract, then Automate, then Integrate — with each phase building on the last, echoing the actual pipeline architecture visible in the backend code (e.g., `receipt_pipeline.py` runs validation then extraction in sequence). I agree with the Frontend Engineer's proposal to use Radix Tabs rather than a carousel — tabs give the visitor agency (choose what to explore) rather than passive consumption, which matches the consultative selling motion described in the contact section ("Tell us about a process," not "watch our demo reel"). However, from a messaging standpoint, the tab labels should be the verb names ("Extract," "Automate," "Integrate"), not document types ("Invoices," "Contracts," "Systems"). Document types are the what; verbs are the how — and the how is what differentiates Ollinlab from generic "AI-powered" vendors. The subtitle should NOT change per tab. A single static subtitle that spans all three services keeps the message coherent and avoids the cognitive load of re-reading copy on each switch. Each tab panel gets its descriptor line (the short sentences above) plus the animation, and that is sufficient context. Regarding the Frontend Engineer's open question (c): generalizing the subtitle is the right call, which the proposed copy already handles. On question (a): "Automate" and "Integrate" should NOT reuse the doc-to-table visual metaphor — that would make all three tabs look the same and undermine the purpose of showing breadth. "Automate" should visualize rules being applied to data (e.g., a validation pass/fail sequence, a routing decision tree). "Integrate" should visualize the structured output reaching an external system (e.g., API payload, database insertion). These are different visual narratives that share the same animation primitives (opacity + transform, per DESIGN.md) but tell distinct stories.

---

### Animation/UX Designer — Visual Concepts & Motion Design

#### Files I Was Told To Read
- `src/components/sections/use-cases-section.tsx`: The existing invoice animation. A monolithic 475-line component with a 3-phase state machine (`doc | highlight | table`). The animation morphs value spans from their inline document positions to structured table rows using measured absolute coordinates (`docPositions`, `tablePositions`). Transitions use only `opacity` and `transform` with `cubic-bezier(0.25, 1, 0.5, 1)`. Loops infinitely with a crossfade bridge between cycles. IntersectionObserver triggers first play. Respects `prefers-reduced-motion`.
- `DESIGN.md`: Motion rules are strict -- entrance-only, non-reversible, ease-out-quart only. Only `opacity` and `transform` may be animated. No bounce, elastic, or spring. The creative north star is "The Precision Instrument." Accent color (structural-violet `258 30% 35%`) must stay under 10% surface area.
- `PRODUCT.md`: Target audience is skeptical C-suite at mid-size Mexican companies. Design principle #1: "Show the machine." The animation IS the aesthetic, not decoration on top. The site must prove rigor, not claim it.
- `tailwind.config.ts`: Defines `fadeInUp` (0.7s), `fadeIn` (0.6s), `fadeInQuick` (0.25s), `marquee` (30s linear infinite). Easing is consistently `cubic-bezier(0.25, 1, 0.5, 1)`. JetBrains Mono for `font-code`.
- `src/app/globals.css`: Fluid type scale with `clamp()`. `prefers-reduced-motion` collapses all durations to 0.01ms. Animation delay utility classes at 100ms increments.
- `src/components/ui/reveal.tsx`: Scroll-reveal component. `translateY(30px)` to `translateY(0)` + opacity. 0.8s duration. Bidirectional -- re-hides on scroll-out with direction-aware slide.
- `src/components/sections/hero-section.tsx`: Four-element stagger with `opacity-0 animate-fadeIn` and `animation-delay-*` classes. Background uses `typo-flow.png` with a left-to-right gradient mask.
- `src/components/sections/about-section.tsx`: "Who We Are" section with infinite marquee of 6 disciplines, including "Process Automation" and "Systems Architecture." Fade edges on both sides. These disciplines are CLAIMED but never PROVEN visually.

#### Additional Files I Found By Exploring
- Ran: `Glob **/*.mp4 in public/` -> Found: `public/demo-video.mp4` - A demo video exists and is used in `src/app/video/page.tsx` as a standalone page with autoPlay. Not embedded in the main landing page.
- Ran: `Grep "carousel|tab|slider|swipe|scroll-snap"` -> Found: `src/components/ui/tabs.tsx` - Radix UI Tabs component exists but is NOT used in any section component. It is available as infrastructure.
- Ran: `Grep "IntersectionObserver|useLayoutEffect|requestAnimationFrame|will-change"` -> Found only `use-cases-section.tsx` and `reveal.tsx` use these patterns. No other complex animation components exist in the codebase.
- Ran: `Grep "process|automation|workflow|pipeline|system" in src/` -> Found: `contact-section.tsx:15` says "Tell us about a process that's costing you time or money," and `about-section.tsx` lists "Process Automation" and "Systems Architecture" as disciplines. Neither has visual proof anywhere on the landing page.
- Ran: `Glob **/*.png in public/images/` -> Found 14 images including `usecase-contract.png`, `usecase-invoice.png`, `usecase-duediligence.png`, `doc-contract.png`, `doc-invoice.png`, `doc-due-diligence.png`. These are static document images not currently used in the animation. Also found `clifford-attractor.png` -- a mathematical visualization that embodies the "built by mathematicians" identity.
- Ran: `Read processing-view.tsx` -> Found: A step-by-step processing animation in the receipt analyzer tool (`src/components/receipt-analyzer/processing-view.tsx`). Uses sequential step reveal with progress bar and step icons. Pattern: a `processingSteps` array with labels, icons, and durations, state advancing through each. This is a different animation vocabulary (progress/checklist) but demonstrates sequential-phase thinking already in the codebase.
- Ran: `Read DESIGN.json` -> Found: Canonical motion tokens: reveal duration 0.7s, fade duration 0.6s, stagger 100ms. Easing: `cubic-bezier(0.25, 1, 0.5, 1)` consistently.
- Ran: `Grep "cubic-bezier|ease-out|transition" in sections/` -> Found: All transitions in `use-cases-section.tsx` use the canonical easing. Fade timings are 3000ms (`FADE`) and 4500ms (`FADE_SLOW`) for the longer morphing phases, well above the 0.6-0.7s entrance tokens -- these are narrative animations, not entrance reveals.
- Ran: `Read page.tsx` -> Page order is Header > Hero > About > UseCases > Contact > Footer. The "What We Do" section sits between "Who We Are" (claims) and "Contact" (conversion). It is the PROOF section -- the hinge between promise and action.

#### My Evidence-Based Proposal

**Responding to both prior contributions first.**

The Frontend Engineer asks (question a) whether the new animations should reuse the doc-to-table metaphor. The Brand Strategist answers correctly: they should not. The invoice animation's strength is its specificity -- it shows a real CFDI document becoming real structured fields. Forcing "Automate" and "Integrate" into the same "scan a document, extract fields" visual would make three tabs look identical and undermine the whole purpose of showing breadth. Each service has a fundamentally different transformation story: extraction is about READING, automation is about DECIDING, and integration is about CONNECTING. The animation engine (phase state machine, timer chains, crossfade) can absolutely be shared as the Frontend Engineer proposes, but the rendering layers must differ per tab. What unites them visually is the aesthetic vocabulary: `bg-card` chrome, `font-code` labels, `opacity` + `transform` transitions, the canonical easing curve, and a shared narrative arc of "disorder becoming order."

I also agree with the Brand Strategist's verb-based naming ("Extract," "Automate," "Integrate") and with using Radix Tabs as the navigation mechanism. I want to add one UX refinement the Frontend Engineer's proposal does not address: **auto-advance with manual override.** After each animation completes its loop cycle (~12s based on existing `TIMINGS` summing to 12000ms at lines 67), the section should auto-advance to the next tab with an opacity crossfade, then loop back to the first. This creates a self-running demo for passive viewers who scroll into the section and watch -- which is exactly how the current invoice animation already behaves (it loops via `runSequence(true)` at line 167). Any manual tab click immediately interrupts auto-advance and restarts the internal timer. This is the behavior of every well-executed product tour (Linear, Stripe, Vercel) and respects both the "show the machine" mandate and the "no decoration" constraint -- the auto-advance reveals more content, it does not move for movement's sake. A thin progress indicator under the active tab (a `border-border` line that grows from left to right using `transform: scaleX()`, going from 0 to 1 over the cycle duration) provides temporal orientation without adding visual weight. This uses only `transform`, fully compliant with DESIGN.md line 135.

On tab switching interrupting animations (Frontend Engineer question b): I agree with interrupt-and-restart. A visitor clicking a tab has expressed intent; making them wait for an animation to finish would feel sluggish and contradict the "precision instrument" responsiveness.

---

**Animation Concept 1: "Automate" -- The Bottleneck Dissolve**

The card (same `bg-card p-7 shadow-2xl rounded-sm` chrome, same stacked-pages-behind treatment from lines 306-313 of the current component) shows a vertical sequence of 5-6 labeled process steps rendered as monospace text lines: `01 RECEIVE_INVOICE`, `02 MANUAL_ENTRY`, `03 CROSS_CHECK`, `04 APPROVAL_QUEUE`, `05 PAYMENT_BATCH`. Each step has a small horizontal `border-border` separator below it (matching the row separators in the invoice table chrome at lines 437-442). All steps begin at uniform `opacity: 1`.

**Phase 1 ("map"):** The steps are visible and static. Status label reads "Mapping workflow..." in `font-code text-[10px] uppercase tracking-widest` (matching line 317-318 styling). Duration: ~3500ms (matching existing `TIMINGS.doc`).

**Phase 2 ("identify"):** Two or three steps -- the manual, bottleneck ones (e.g., `02 MANUAL_ENTRY` and `03 CROSS_CHECK`) -- gain the highlight treatment: text color shifts to `hsl(var(--foreground) / 0.9)` with a subtle background tint via a pre-rendered highlight span, using the same `<mark>` approach as lines 287-298. Simultaneously, the surrounding non-bottleneck steps blur and fade to `opacity: 0.15` with `filter: blur(1.2px)` -- directly mirroring lines 275-276 of the existing animation's "focus" moment. Status label: "Identifying bottlenecks..." Duration: ~3500ms (matching `TIMINGS.highlight`).

**Phase 3 ("automate"):** The highlighted bottleneck steps fade out (`opacity: 0`) and collapse upward (`translateY(-rowHeight)` per removed step). The remaining steps slide upward via `translateY` to close the gaps. As they settle into new positions, a condensed replacement label fades in where the bottlenecks were: `02 AUTO_VALIDATE` replaces what had been `02 MANUAL_ENTRY` + `03 CROSS_CHECK`. The final state is a shorter list -- fewer steps, tighter spacing. The card height does NOT animate (that would be a layout property); instead, the card is fixed-height from the start (matching the `style={{ height: 460 }}` approach at line 254), and the vacated space at the bottom simply becomes empty `bg-card`. Status label transitions to "3 steps automated" with the count matching the actual reduction. Duration: ~5000ms (matching `TIMINGS.table`).

**Metaphor:** Process automation is compression. It removes waste. A skeptical CFO watching this sees their bloated 6-step approval chain collapse to 3 steps -- the animation says "we found the fat and cut it" without claiming magic. The visual kinship with the invoice animation (same blur-and-focus moment in phase 2, same card chrome, same monospace labels, same status text treatment) makes the two tabs feel like siblings in a family of tools, not unrelated demos.

**Design system compliance:** All transitions are `opacity` + `transform` (translateY for collapse, opacity for blur/highlight and label swap). No `height`, `width`, `top`, or `left` are animated. Easing is `cubic-bezier(0.25, 1, 0.5, 1)`. Card chrome, typography, and color palette are reused verbatim from the existing component. `prefers-reduced-motion` skips directly to the final "automated" state, following the exact pattern at lines 181-184. This animation is structurally SIMPLER than the invoice morph -- it does not require `useLayoutEffect` position measurement or `getBoundingClientRect`, because each step is a flexbox/stacked row and the collapse is relative (`translateY` by a known row height), not absolute-position morphing. This makes it the lightest of the three animations to implement.

---

**Animation Concept 2: "Integrate" -- The Assembly**

The card starts with a single monospace header label at the top: `system.config` in `font-code text-[10px] text-primary/70` (same treatment as the document title "CFDI -- DIGITAL FISCAL RECEIPT" at line 267-268). The card body is initially empty.

**Phase 1 ("components"):** Individual labeled blocks appear one by one at 200ms stagger intervals. Each block fades in from `opacity: 0, translateY(16px)` to `opacity: 1, translateY(0)` -- a tighter version of the `Reveal` component's 30px entrance (tighter because these are smaller elements -- the same proportional thinking that led to `Reveal` using 30px for section-level content). Each block is styled as a monospace tag: `font-code text-[9.5px] font-medium border border-border rounded-[2px] px-[3px] py-[1px]` -- visually identical to the extracted value spans in the invoice animation (line 350). Labels: `data_ingestion`, `validation`, `output_schema`, `error_handler`, `audit_log`, `api_gateway`. They appear at loosely scattered absolute positions within the card (positioned using the same `left`/`top` with `transform: translate()` approach as the morphing spans at lines 352-353, but at coordinates that suggest raw requirements dumped onto a workspace). Status label: "Loading components..." Duration: ~3500ms.

**Phase 2 ("connect"):** Thin connection lines (1px `border-border` color, rendered as narrow `<span>` elements pre-positioned at full length but starting at `opacity: 0`) fade in between related blocks at 100ms stagger intervals. Since DESIGN.md prohibits animating layout properties, lines are pre-rendered at their final size and only `opacity` transitions from 0 to 1. This creates the impression of wiring being established without violating constraints. Status label: "Connecting modules..." Duration: ~3500ms.

**Phase 3 ("system"):** All blocks simultaneously `translate()` from their scattered positions to grid-aligned rows, using the same `transform: translate(dx, dy)` technique as the invoice value spans (lines 354-358). Connection lines fade out (`opacity: 0`). The structured table chrome fades in around the now-aligned blocks (same pattern as lines 376-447 in the invoice animation): header reads "System Architecture," count shows "6 modules configured." The scattered parts have become an organized system.

**Metaphor:** System creation is about taking disparate requirements and composing them into coherent architecture. The animation moves from entropy (scattered, disconnected components) to order (aligned grid, structured output) -- which is the literal work of systems integration. It is the conceptual INVERSE of the invoice animation: instead of pulling data OUT of a document into a table, we are placing components INTO a structure. This creates satisfying symmetry across all three tabs for a viewer who watches them cycle: the first tab disassembles a document, the second tab compresses a workflow, the third tab assembles a system. Three different transformations, one shared visual language.

**Design system compliance:** Entrance stagger uses `translateY` + `opacity` (matching `Reveal` and `fadeInUp` patterns from `tailwind.config.ts:84-86`). Connection lines use `opacity` only. The final morph uses `transform: translate(dx, dy)` -- the exact technique from the invoice animation. All easing is `cubic-bezier(0.25, 1, 0.5, 1)`. Typography, colors, and card chrome are reused without modification. The scattered-to-grid morph DOES require `useLayoutEffect` position measurement (like the invoice animation), so it inherits the same `ResizeObserver` and `skipTransitionRef` patterns. The Frontend Engineer's proposed reusable hook would cover this. If position measurement for this animation proves too costly for v1, the simpler alternative below replaces it.

---

**Animation Concept 2b (simpler fallback): "Integrate" -- The Blueprint Reveal**

If the Assembly animation is too complex for the initial build, this variant achieves the same narrative with zero position measurement. The card shows a monospace-text system diagram that reveals itself line by line, each line fading in at 150ms stagger using the standard `opacity: 0, translateY(12px)` entrance. The diagram uses box-drawing characters and module labels, all in `font-code text-[9.5px]`:

```
  data_ingestion ---- validation ---- output_schema
       |                  |                 |
  error_handler      audit_log        api_gateway
```

Phase 1: lines appear top-to-bottom with stagger. Phase 2: key module labels highlight with the same `foreground/0.9` treatment used on invoice `<mark>` elements. Phase 3: a summary line fades in below: "6 modules | 3 integrations | 1 system." This is a pure text animation -- staggered reveals of pre-formatted `<pre>` lines, no absolute positioning, no measurement, no complex state machine. It communicates "we think in systems" through the visual vocabulary of technical documentation, and the diagram IS the proof, directly fulfilling PRODUCT.md's "Show the machine" principle. The trade-off versus the full Assembly: less kinetic energy, but stricter adherence to DESIGN.md's entrance-only motion rule, and dramatically lower implementation complexity. I would recommend shipping this as v1 and upgrading to the full Assembly in a later iteration if the section warrants it.

---

**Cross-animation visual consistency checklist (the "family of instruments" test):**

To ensure the three tab animations feel like a cohesive system rather than three unrelated demos, every animation must share these invariants: (1) The same card chrome: `bg-card p-7 shadow-2xl rounded-sm` with stacked-pages-behind at 0.8deg and 2.2deg rotation (lines 306-313). (2) The same typography tokens: `font-code text-[9.5px]` for data values, `text-[10px] uppercase tracking-widest` for status labels. (3) The same 3-phase narrative arc: show raw input state -> focus/identify the key transformation -> resolve into structured output. (4) The same easing: `cubic-bezier(0.25, 1, 0.5, 1)` with no exceptions. (5) The same blur-and-fade "focus" treatment in phase 2: `filter: blur(1.2px); opacity: 0.15` on de-emphasized elements. (6) The same `prefers-reduced-motion` behavior: skip to final state instantly. (7) The same status label position and progression pattern. The animations differ ONLY in what transforms (document-to-table, long-process-to-short-process, scattered-parts-to-architecture), while HOW they transform remains identical. This is what "precision instrument" means as a design language: a family of calibrated tools that share the same manufacturing standard, not a collage of effects. A visitor cycling through all three tabs should feel continuity of craft, not variety for variety's sake.

---

### Moderator — Synthesis & Consensus

#### Agreements (all three agents align)

1. **Three services, one section, tabbed navigation.** All three agents agree the "What We Do" section must expand from one animation to three, organized as tabs within a single section -- not three separate page sections. This aligns with PRODUCT.md line 27 ("Overstuffed enterprise sites with too many sections, CTAs, and trust badges" is an explicit anti-reference). The Frontend Engineer proposes Radix Tabs (`src/components/ui/tabs.tsx`, already installed and used in `src/components/receipt-analyzer/simple-results.tsx:6`). The Brand Strategist and Animation/UX Designer both endorse this.

2. **Verb-based service naming: Extract, Automate, Integrate.** All three agents converge on action verbs as tab labels rather than document types or technical categories. The Brand Strategist originated the naming; the Animation/UX Designer adopted it for the animation concepts; the Frontend Engineer's proposed tab labels ("Invoices | Automation | Systems") are the only deviation, and the engineer explicitly deferred naming as "a content decision, not a technical one." The verb names win unanimously.

3. **Each animation must tell a different transformation story.** The Frontend Engineer asked (question a) whether the new animations should reuse the doc-to-table metaphor. The Brand Strategist answered no, and the Animation/UX Designer agreed and provided the rationale: extraction is READING, automation is DECIDING, integration is CONNECTING. Three identical-looking tabs would undermine the purpose of showing breadth. All three agree the animations share visual vocabulary (card chrome, typography, easing, 3-phase arc) but differ in what transforms.

4. **No animation libraries.** The Frontend Engineer confirmed via `Grep "framer-motion|gsap|lottie|anime"` that no animation libraries are installed. All three agents design their proposals around CSS transitions + vanilla JS timers, which is the existing pattern. No agent proposes adding a library.

5. **Shared visual invariants across tabs.** The Animation/UX Designer's "family of instruments" checklist (card chrome, typography tokens, 3-phase arc, easing curve, blur-and-fade focus, `prefers-reduced-motion` handling, status label pattern) was not contested. The Frontend Engineer's reusable hook proposal and the Brand Strategist's "siblings in a family of tools" framing both support this.

6. **Interrupt-and-restart on tab switch.** The Frontend Engineer proposed this (question b), and the Animation/UX Designer agreed: clicking a tab immediately interrupts any running animation and restarts the selected tab's sequence. Waiting for a phase to complete would feel sluggish.

7. **Static subtitle, not per-tab.** The Brand Strategist explicitly argued the subtitle should NOT change per tab, to reduce cognitive load. The proposed copy -- "We build AI systems that read your documents, enforce your rules, and run without supervision" -- spans all three services in a single sentence. No agent contested this.

8. **Reusable animation architecture.** The Frontend Engineer proposes extracting a `useDocToTableAnimation(config)` hook and a `<DocTableAnimation>` presentational component. The Animation/UX Designer's concepts are designed to work with this pattern (shared phase state machine, different rendering layers). The Brand Strategist does not address architecture but has no conflicting proposal.

9. **Only one animation active at a time.** Unanimous. Mount only the active tab's animation (`forceMount={false}`), avoiding triple ResizeObserver instances and timer chains.

10. **Header nav label fix.** The Brand Strategist identified a naming mismatch: `header.tsx:10` labels the nav link "Use Cases" while the section heading says "What We Do." This should be unified to "What We Do." No agent disagreed.

#### Tensions & Resolutions

**Tension 1: Auto-advance vs. manual-only tabs.**

The Frontend Engineer explicitly proposed "NOT auto-play carousel" and emphasized user agency. The Animation/UX Designer proposed auto-advance with manual override: after each animation loop (~12s), auto-advance to the next tab with a progress indicator (`transform: scaleX()` bar under the active tab). The Brand Strategist sided with user agency ("tabs give the visitor agency rather than passive consumption, which matches the consultative selling motion").

**Resolution:** This is the one genuine disagreement. The Animation/UX Designer's auto-advance proposal is well-designed (uses only `transform`, compliant with DESIGN.md line 135; provides temporal orientation; mirrors existing loop behavior). However, two concerns override it: (a) PRODUCT.md anti-references include "generic AI landing pages" -- auto-advancing product tours are a hallmark of exactly those pages; (b) the Brand Strategist's point about consultative selling is correct -- the contact CTA says "Tell us about a process" (`contact-section.tsx:15`), framing the visitor as an active participant, not a passive viewer. **Recommendation: ship manual-only tabs for v1.** Auto-advance can be revisited if analytics show visitors only engage with the first tab and never click. The progress indicator idea (scaleX bar) is worth preserving as a design artifact for that future iteration.

**Tension 2: "Integrate" animation complexity -- full Assembly vs. Blueprint Reveal.**

The Animation/UX Designer proposed two variants: the full Assembly (scattered components morph to grid, requires `useLayoutEffect` position measurement like the invoice animation) and the simpler Blueprint Reveal (sequential text reveal of a box-drawing diagram, no measurement). The designer recommended shipping Blueprint Reveal as v1.

**Resolution:** No actual disagreement -- the designer pre-resolved this by recommending the simpler version. The Frontend Engineer's concern about `useLayoutEffect` cost and the `skipTransitionRef` code smell further supports starting simple. **Recommendation: Blueprint Reveal (2b) for v1, full Assembly (2a) as a tracked upgrade for v2.** The Blueprint Reveal is pure text animation with staggered reveals -- dramatically lower implementation risk, no position measurement, and it directly fulfills PRODUCT.md's "Show the machine" principle through the visual vocabulary of technical documentation.

**Tension 3: `filter: blur()` compliance with DESIGN.md.**

DESIGN.md line 135 states: "Only `opacity` and `transform`." The existing invoice animation already uses `filter: blur(1.2px)` at `use-cases-section.tsx:275`, making it an established exception. The Animation/UX Designer proposes reusing this same treatment in the Automate animation. No agent flagged this deviation.

**Resolution:** The existing animation already violates this constraint, and the blur is integral to the phase-2 focus effect. This is a pre-existing exception, not a new one. **Note for the record:** DESIGN.md should be updated to acknowledge `filter: blur()` as a permitted property within the use-cases animation context, or the constraint should be tightened and the existing animation refactored. This is a documentation debt item, not a blocker.

#### Quality Assessment

**Frontend Engineer -- PASS.** Explored well beyond the mandatory reading list. Ran 7 independent searches (framer-motion, carousel, tabs imports, will-change, glob of UI components, PRODUCT.md, IntersectionObserver). All citations verified: `UseCase` type at line 14 (confirmed), `tab` field at line 16 (confirmed), `runSequence` at line 148 (confirmed), `skipTransitionRef` + double-`requestAnimationFrame` at lines 152-161 (confirmed), ResizeObserver debounce at line 134 (confirmed), `will-change-transform` on morphing spans at line 350 (confirmed), `sr-only` table at line 451 (confirmed), `prefers-reduced-motion` at line 181 (confirmed), `@radix-ui/react-tabs` in `simple-results.tsx` (confirmed). The agent's architectural proposal is grounded in actual code structure.

**Brand Strategist -- PASS.** Conducted the most extensive exploration: 9 independent searches spanning copy, metadata, backend services, image assets, dormant components, and cross-file brand language. Key findings verified: "Use Cases" vs "What We Do" nav mismatch at `header.tsx:10` (confirmed -- it is line 10), meta keywords at `layout.tsx:8` (confirmed), contact CTA at `contact-section.tsx:15` (confirmed), `doc-contract.png` / `doc-due-diligence.png` in `public/images/` (confirmed via Animation/UX Designer's glob), about-section disciplines (confirmed at lines 27 and 32). The discovery of `pricing-section.tsx` as a dormant component with the same single-service messaging problem adds genuine insight. The Brand Strategist's investigation of `backend/services/` and `backend/pipelines/` demonstrates understanding that the marketing gap is not hypothetical -- the company has production pipeline code that is invisible on the site.

**Animation/UX Designer -- PASS.** Read all mandatory files and conducted 7 additional searches. Notably found `processing-view.tsx` (confirmed at `src/components/receipt-analyzer/processing-view.tsx`) as prior art for sequential-step animation, and the `demo-video.mp4` asset. All line-number citations against `use-cases-section.tsx` verified (lines 67, 148, 167, 181-184, 254, 267-268, 275-276, 287-298, 306-313, 317-318, 350, 352-358, 376-447, 437-442, 451). The consistency checklist demonstrates systematic thinking, not hand-waving. The two-variant approach for the Integrate animation (full Assembly vs. simpler Blueprint Reveal) shows awareness of implementation cost -- which is rare for a design role.

**No claims rejected.** All three agents cited specific files and line numbers, and every citation I spot-checked was accurate. No agent used hedging language ("it seems like," "I assume"). No agent limited themselves to the context summary alone.

#### Consensus Recommendation

Build a tabbed "What We Do" section with three service animations -- **Extract**, **Automate**, **Integrate** -- sharing a unified visual language but telling three distinct transformation stories.

**Section structure:**
- Heading: "What We Do" (unchanged)
- Subtitle: "We build AI systems that read your documents, enforce your rules, and run without supervision." (replaces current extraction-only copy)
- Navigation: Radix Tabs (`src/components/ui/tabs.tsx`) with verb labels: Extract | Automate | Integrate. Styled in `font-code` monospace. Manual switching only (no auto-advance in v1).
- Each tab panel: short descriptor line (one sentence, under 15 words) + the animation + sr-only data table
- Header nav: rename "Use Cases" to "What We Do" in `header.tsx:10`

**Animation architecture:**
- Extract reusable hook `useDocToTableAnimation(config)` from current monolithic `use-cases-section.tsx`
- Shared: card chrome (`bg-card p-7 shadow-2xl rounded-sm` + stacked pages), typography tokens, 3-phase narrative arc, canonical easing, blur-and-fade focus in phase 2, `prefers-reduced-motion` skip-to-final, status label pattern
- Only the active tab's animation is mounted (`forceMount={false}`)
- Tab switch: interrupt current animation, restart selected tab's sequence

**Three animations:**

1. **Extract** (existing, refactored): Invoice document morphs to structured table. Already built at 475 lines. Refactor to use the shared hook but visual output is unchanged. Descriptor: "Invoices, contracts, compliance filings -- parsed and structured against your schema."

2. **Automate** (new, the "Bottleneck Dissolve"): Vertical process steps with manual bottlenecks highlighted then collapsed. Three phases: map (show steps) -> identify (blur non-bottlenecks, highlight waste) -> automate (collapse bottlenecks, show shorter list). Uses only `opacity` + `transform` (translateY for collapse) + `filter: blur` (established exception). No position measurement needed -- simpler than Extract. Descriptor: "Validation, routing, and exception handling governed by your business rules."

3. **Integrate** (new, Blueprint Reveal -- variant 2b): Sequential text reveal of a monospace system diagram using box-drawing characters. Three phases: components (staggered line-by-line fade-in) -> connect (highlight key module labels) -> system (summary line fades in). Pure text animation, no absolute positioning, no measurement. Descriptor: "Connected to your ERP, database, or workflow -- no manual handoff." The full Assembly variant (2a) is tracked as a v2 upgrade.

#### Implementation Priority

Ordered by dependency and risk, smallest-first:

1. **Copy and nav updates** (low risk, immediate value)
   - Update subtitle in `use-cases-section.tsx`
   - Rename nav label "Use Cases" to "What We Do" in `header.tsx:10`
   - Add descriptor copy for each tab

2. **Extract reusable animation hook** (medium risk, enables everything else)
   - Pull phase state machine, timer chains, position measurement, crossfade logic out of `use-cases-section.tsx` into `useDocToTableAnimation(config)` hook
   - Create `<DocTableAnimation>` presentational wrapper
   - Verify existing Extract animation works identically after refactor

3. **Wire up Radix Tabs** (low risk, depends on step 2)
   - Add tab navigation above the animation container
   - Style tab triggers in `font-code` monospace
   - Mount only active panel; trigger `runSequence()` on mount via existing IntersectionObserver pattern
   - Implement interrupt-and-restart on tab switch

4. **Build "Automate" animation** (medium risk, new content)
   - Define process-step data in the `UseCase` shape
   - Implement the 3-phase Bottleneck Dissolve using shared visual tokens
   - Add sr-only accessible table for the process steps

5. **Build "Integrate" animation** (low risk, simplest of the three)
   - Implement Blueprint Reveal with staggered line-by-line fade-in
   - Pre-formatted monospace diagram using box-drawing characters
   - Add sr-only accessible table for the system modules

6. **Polish and cross-tab consistency audit** (low risk, final pass)
   - Run the "family of instruments" checklist across all three tabs
   - Verify `prefers-reduced-motion` behavior per tab
   - Test keyboard navigation through tab triggers
   - Responsive behavior: ensure all three animations work at mobile widths

**Deferred to v2:**
- Auto-advance with progress indicator (revisit based on engagement data)
- Full Assembly animation for Integrate tab (replacing Blueprint Reveal)
- Additional use-case data variants (contracts, due diligence) within the Extract tab, using the existing `doc-contract.png` and `doc-due-diligence.png` assets

DISCUSSION COMPLETE -- AWAITING USER APPROVAL
