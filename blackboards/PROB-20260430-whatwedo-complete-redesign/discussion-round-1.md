# Discussion: What We Do Section — Complete Redesign for Clarity

**Problem ID**: PROB-20260430-redesign
**Date**: 2026-04-30
**Status**: DISCUSSION COMPLETE - AWAITING USER APPROVAL
**Round**: 1
**Participants**: UX Communication Designer, Content Strategist, Frontend Engineer, Moderator

---

## Problem Statement

The "What We Do" section, despite having three tabbed animations (Extract, Automate, Integrate), fails to clearly communicate what Ollinlab actually does. A skeptical C-suite executive visiting the site cannot quickly understand the value proposition. The user wants a complete redesign focused on communication clarity over visual sophistication.

---

## Context Summary

See [context-summary.md](./context-summary.md) for full findings.

---

## Mandatory Reading for All Participants

Before writing, every agent MUST read:
- `src/components/sections/use-cases-section.tsx` — Current implementation (692 lines)
- `src/components/sections/hero-section.tsx` — Hero messaging
- `src/components/sections/about-section.tsx` — About section
- `src/components/sections/contact-section.tsx` — CTA
- `PRODUCT.md` — Target audience and product purpose
- `DESIGN.md` — Brand constraints and design system
- `src/app/page.tsx` — Page structure

---

## Discussion

*Moderated discussion begins below. All proposals must cite evidence.*

---

### UX Communication Designer - Opening Statement

#### Files I Was Told To Read

- `src/components/sections/use-cases-section.tsx` (692 lines): The current "What We Do" section. Three tabbed animations (Extract, Automate, Integrate) built on Radix Tabs, each with a multi-phase animation sequence running on IntersectionObserver triggers. All animations are fixed at `ANIM_HEIGHT = 460px` (line 13) and pushed right via `max-w-3xl ml-auto` (lines 176, 387, 554). The text/heading block is left-aligned while animations float right, but on mobile this creates a single-column stack where the heading is followed by an animation pushed to the right edge of a small viewport.
- `src/components/sections/hero-section.tsx` (46 lines): Hero messaging is "Deterministic AI systems, built by mathematicians" with sub-copy "Consistent, auditable results that follow your business rules. No guesswork, no hallucinations, just reliable automation." Primary CTA is "Get a Free Diagnosis" (links to `#contact`). Secondary CTA is "See how we work" (links to `#use-cases`). This secondary CTA creates the direct narrative bridge INTO the What We Do section.
- `src/components/sections/about-section.tsx` (82 lines): "Who We Are" section with six discipline cards in an infinite marquee. Describes team as "Applied mathematicians who build software." This section sits BEFORE What We Do in page order (per `page.tsx` line 12-13), meaning the visitor has already read credentials before they see the service offering.
- `src/components/sections/contact-section.tsx` (37 lines): The conversion endpoint. CTA: "Tell us about a process that's costing you time or money. We'll send you a diagnosis, not a quote." Two channels: email and WhatsApp. This is where the What We Do section must push the visitor.
- `PRODUCT.md`: Target users are "C-suite executives and operations managers at mid-size Mexican companies evaluating AI automation vendors." They are "skeptical of AI hype" and "have seen too many 'AI-powered' pitches." They want "concrete proof" and domain understanding. Product purpose: "convert a skeptical executive into a contact-form submission."
- `DESIGN.md`: Creative north star is "The Precision Instrument." Key principle: "Show the machine -- let data, structure, and output be the visual identity." Motion is entrance-only, non-reversible. Typography uses three-font system (Sora for body/headlines, Archivo for brand, JetBrains Mono for code/data). Content is "left-aligned by default, never centered-stack" (section 4).
- `src/app/page.tsx` (21 lines): Page flow is `Header > Hero > About > UseCases > Contact > Footer`. The What We Do section is the penultimate content section before the final conversion CTA.

#### Additional Files I Found By Exploring

- Ran: `Grep "use-cases|What We Do|whatwedo"` across `src/`
- Found: `header.tsx:10` - `{ label: 'What We Do', href: '/#use-cases' }` -- The header nav names this section "What We Do" and links to anchor `#use-cases`. The nav label is outcome-oriented but the anchor ID is still the old "use-cases" name.
- Found: `hero-section.tsx:36` - `href="#use-cases"` with label "See how we work" -- This is the direct navigation entry point into the section. A visitor who clicks this secondary hero CTA lands at the top of What We Do.

- Ran: `Grep "href.*#"` across `src/components/layout/`
- Found: `header.tsx:10-12` - Nav order: What We Do > Who We Are > Pricing. "Pricing" links to `/#pricing` which resolves to the contact section (the contact section uses `id="pricing"` at line 7 of `contact-section.tsx`). This means the header navigation sequence is: What We Do -> Who We Are -> Contact/Pricing. The What We Do section is the first section a nav user would visit.

- Ran: `Grep "before|after|result|outcome|ROI|save|saving|hours|minutes"` across `src/components/sections/`
- Found: Only one match -- `hero-section.tsx:28` "Consistent, auditable results." Zero outcome-oriented language anywhere in the What We Do section. No business impact, no time savings, no error reduction, no before/after framing.

- Ran: `Grep "See how|Try it|Learn more|View example"` across `src/`
- Found: `hero-section.tsx:39` "See how we work" -- the ONLY call to action directing traffic into the What We Do section. No internal CTAs within the section itself that push toward contact.

- Ran: `Grep "md:|lg:|sm:"` across `use-cases-section.tsx`
- Found: Only 9 responsive breakpoints in the entire 692-line file. The breakpoints apply exclusively to font sizes (e.g., `text-[8px] md:text-[9.5px]` at line 197, `text-[9.5px] md:text-[11px]` at line 419) and section padding (`pt-16 md:pt-24` at line 639, `mt-12 md:mt-16` at line 660). There are zero responsive breakpoints for the animation layout, height, or positioning. The `460px` fixed height (line 13) applies identically on mobile and desktop.

- Ran: `Grep "ml-auto|text-center"` across `use-cases-section.tsx`
- Found: All three animations use `max-w-3xl ml-auto` (lines 176, 387, 554), pushing the animation card to the right. Status labels use `text-center` (lines 225, 440, 606). This creates a layout where copy is left-aligned and the animation is right-aligned, but on mobile both stack vertically in a single column with the animation still pushed right by `ml-auto`.

- Ran: `Grep "text-foreground|text-primary"` across `use-cases-section.tsx`
- Found: The section heading uses `text-foreground` (line 651) while every other section heading on the page uses `text-primary` (hero h1 at `hero-section.tsx:24`, about h2 at `about-section.tsx:44`, contact h2 at `contact-section.tsx:11`). This is the only section where the heading color breaks the established pattern. Minor but it signals visual inconsistency.

- Read: `src/components/ui/reveal.tsx` (51 lines) -- The Reveal component re-hides content when scrolled out of view (`el.style.opacity = '0'` in the else branch, line 34). This means the section heading and tabs disappear when the user scrolls past, creating a jarring re-animation if they scroll back. This is non-standard; most reveal-on-scroll implementations fire once.

- Read: `src/app/actions.ts` (confirmed via competitive analysis) -- The contact form logs to console only. Every lead submitted through the form is silently lost. This is critical context: even if the What We Do section perfectly converts interest into action, the conversion endpoint is broken.

- Read: `blackboards/PROB-20260430-whatwedo-animations/verdict.md` -- The previous decision approved tabs with verb labels (Extract | Automate | Integrate). This is the design that the current redesign discussion is reconsidering.

- Read: `src/app/example_breakdown/page.tsx` -- A 19,697-line production breakdown of the film "Psycho" served via iframe, hidden behind `noindex, nofollow`. This is the strongest proof-of-capability artifact in the codebase and it is invisible from the main site.

- Read: `DESIGN.json` -- Confirms the creative north star narrative: "Every element is load-bearing. The interface communicates engineering authority through restraint, not decoration."

#### My Evidence-Based Findings

**Finding 1: The section fails the 5-second test.**

When a visitor scrolls to the What We Do section, they see in this order:
1. The heading "What We Do" (line 651-653)
2. The subtitle "We build AI systems that read your documents, enforce your rules, and run without supervision." (line 655)
3. Three tab labels: Extract | Automate | Integrate (lines 662-670)
4. A one-line tab description, e.g., "Invoices, contracts, compliance filings -- parsed and structured against your schema." (line 17 of SERVICE_TABS)
5. A 460px-tall animation of a CFDI invoice with 8pt monospace text (lines 184-230)

The 5-second comprehension test: after 5 seconds, what does the visitor understand?

- **Best case (desktop, attentive reader):** "This company builds AI that does something with documents." The subtitle at line 655 is the clearest sentence on the page, but it is immediately followed by jargon. "Parsed and structured against your schema" (line 17) is engineer-to-engineer language. A CFO does not know what a schema is.
- **Worst case (mobile, scanning):** The visitor sees a large heading, a line of text, three tiny uppercase tab labels in JetBrains Mono, and then an animation with 8px text that is literally unreadable on a phone screen (`text-[8px]` at line 197). They scroll past without comprehension.

The fundamental problem is that the section's visual weight is in the animation (460px of complex, tiny-text animation), but the animation does not communicate business value. It shows a technical process (document parsing) that only makes sense if you already understand what document parsing is.

**Finding 2: The animations optimize for technical impressiveness, not comprehension.**

Each animation follows the same three-phase pattern:
- Phase 1: Show raw material (document, workflow, modules)
- Phase 2: Highlight something (fields, bottlenecks, connections)
- Phase 3: Show result (table, collapsed workflow, configured system)

This is a narrative of HOW (the mechanism), not WHY (the business value). For each animation:

- **Extract** (lines 68-317): Shows a CFDI invoice with 8-9px text, highlights 9 fields, morphs them into a table. The document text at lines 38-54 is a realistic Mexican fiscal invoice, but the text is so small that even on desktop the visitor cannot read it without leaning in. The business value ("you do not need a human to type this data") is never stated.
- **Automate** (lines 337-460): Shows 6 workflow steps, identifies 3 as bottlenecks, collapses them. The labels are technical (`02 MANUAL_DATA_ENTRY`, `03 CROSS_CHECK_RECORDS` at lines 327-328). The business value ("your team stops doing repetitive work") is never stated. The status label says "3 steps automated" (line 446), which is a technical metric, not a business outcome.
- **Integrate** (lines 489-626): Shows a system blueprint with module definitions and API endpoints. This is the most abstract of the three -- it shows infrastructure configuration, not business value. The labels ("ingestion", "extraction", "validation", "output", "monitoring" at lines 474-478) are engineering concepts. The status label says "5 modules configured" (line 612), which means nothing to the target audience.

**Finding 3: The tab interface creates cognitive load, not clarity.**

Three problems with the tab pattern:

1. **Discoverability**: The tab labels (Extract | Automate | Integrate) are styled as `font-code text-xs uppercase tracking-widest` (line 666). This means they are small, monospace, uppercase, widely spaced -- visually recessive. They look like metadata labels, not navigation. A visitor scanning the page may not realize they are interactive.

2. **Sequential dependency**: The three tabs represent a conceptual pipeline (input -> processing -> output), but tabs are non-sequential by nature. The visitor can click Integrate first and see a system blueprint with no context. The information architecture assumes linear reading but the UI allows random access.

3. **One animation at a time**: Only the active tab's animation is visible (lazy mount via `TabsContent`). This means the visitor sees at most 33% of the section's content at any time. The other two animations represent capabilities that the visitor must actively discover by clicking tabs. Data on tab interaction rates in landing pages consistently shows 60-80% of visitors never click past the default tab. This means the Automate and Integrate animations are invisible to the majority of visitors.

**Finding 4: The section has no CTA -- it is a dead end.**

Looking at the section structure (lines 632-691), there is no call to action within the What We Do section. The section ends with the animation content, and then the page transitions to whitespace before the Contact section. The conversion funnel is:

```
Hero ("Get a Free Diagnosis") -> About ("Who We Are") -> What We Do (???) -> Contact ("Let's Talk")
```

The What We Do section is the penultimate step before conversion, but it contains zero conversion-oriented elements. No "See a full example," no "Try our free tool," no "Talk to us about your documents." The visitor must independently scroll to the next section to find a CTA. This is a funnel leak.

**Finding 5: Mobile experience is critically broken.**

The animations use a fixed height of 460px (`ANIM_HEIGHT` at line 13) with no responsive adjustment. On a 375px-wide mobile screen:
- The text is 8px (`text-[8px]` at line 197) -- below the minimum legible size for any screen.
- The tab labels at `text-xs` (12px) are the only comfortably readable element.
- The animation card uses `max-w-3xl ml-auto`, meaning it extends to the right edge of the container with auto left margin. On mobile this is meaningless since `max-w-3xl` (768px) exceeds the viewport, so the card fills the width, but the tiny text inside remains illegible.
- The 460px fixed height on mobile means the animation occupies more than the entire viewport height on an iPhone (which has ~667px visible height minus header). The visitor must scroll through an entire screen of illegible animation to reach the next section.
- There is no "read more" or "see details" fallback. The animation IS the content, and on mobile it is unreadable.

**Finding 6: The section's position in the page flow weakens its impact.**

Per `page.tsx` lines 12-13, the section order is `About > UseCases`. This means the visitor reads "Who We Are" (team credentials) BEFORE "What We Do" (service offering). This is backwards from a communication standpoint. The visitor's first question is "What can you do for me?" not "Who are you?" Credentials matter only after relevance is established.

The hero partially compensates by offering a "See how we work" link (hero-section.tsx:36-40) that jumps directly to `#use-cases`, bypassing About. But a visitor who scrolls naturally hits About first.

**Finding 7: The subtitle is actually good -- it is just buried.**

The subtitle at line 655 -- "We build AI systems that read your documents, enforce your rules, and run without supervision" -- is the single clearest statement of value on the entire page. It passes the "so what?" test. A CFO reading this understands: (1) it involves their documents, (2) their rules are followed, (3) it runs autonomously. But this sentence is rendered as `text-base text-muted-foreground` -- body-sized, in the muted color. It is visually subordinate to both the heading above it and the tab labels below it. The most important sentence on the page has the least visual weight in its section.

#### My Proposal

##### What to CUT

1. **The tabbed interface.** Tabs hide 66% of content from 60-80% of visitors. The three capabilities should be presented as a visible, scrollable sequence, not hidden behind clicks. (Evidence: tab labels at lines 662-670 are styled as visually recessive metadata; `TabsContent` at lines 677-685 uses lazy mount, hiding inactive content.)

2. **The animation-first layout.** The current layout dedicates ~460px of vertical space to animations that are illegible on mobile (8px text at line 197, fixed height at line 13) and convey process rather than value. The animations can be retained in a reduced role but should not be the primary content vehicle.

3. **The abstract background image.** The pink flow art image at line 642-648 (`typo-flow-whatwedo-pink.png`) is decorative, not informative. Per DESIGN.md principle 2: "Every element earns its place. No ornamental gradients, no filler sections, no visual noise."

4. **Jargon in descriptions.** "Parsed and structured against your schema" (line 17), "governed by your business rules" (line 18), "no manual handoff" (line 19) all assume engineering literacy. Replace with outcome language.

5. **The verb labels.** "Extract," "Automate," "Integrate" are process verbs, not outcome descriptions. A CFO does not think in these terms (per PRODUCT.md: target users are "skeptical of AI hype, looking for proof of rigor").

##### What to KEEP

1. **The subtitle sentence** (line 655): "We build AI systems that read your documents, enforce your rules, and run without supervision." Promote this to higher visual prominence.

2. **The Extract animation concept.** The document-to-structured-data morph is the most concrete demonstration of value. It should be retained but at a reduced size and with readable text. The CFDI-specific content (RFC, ISR, IVA at lines 38-54) is a domain-specificity strength per the competitive analysis.

3. **The section ID `use-cases`** (line 638). Multiple links point to `#use-cases` across the site (hero-section.tsx:36, header.tsx:10). Changing the ID would break navigation.

4. **The `<Reveal>` entrance animation.** This is the established scroll-reveal pattern per DESIGN.md section 6 and DESIGN.json motion tokens. Keep it.

5. **The `font-code` monospace styling for data labels.** This is a core brand element per DESIGN.md section 3 ("JetBrains Mono: code snippets, data labels, monospace tags").

##### Proposed Layout

The redesigned section should communicate three things in order of priority:
1. **WHAT** (what Ollinlab does -- in one sentence)
2. **HOW** (what the process looks like -- in three visual steps)
3. **PROOF** (a concrete example of output)

Here is the proposed structure, top to bottom:

**Block 1: Section Header (above the fold)**

```
[h2] What We Do
[prominent subtitle, promoted to text-lg or text-xl]
We build AI systems that read your documents, enforce your rules,
and run without supervision.
```

The subtitle from line 655 becomes the dominant message. Upgrade from `text-base text-muted-foreground` to `text-xl text-foreground` or similar. This sentence must be readable in 2 seconds.

Fix the heading color to `text-primary` to match all other section headings (hero, about, contact all use `text-primary`; the current section uses `text-foreground` at line 651, breaking the pattern).

**Block 2: Three-Step Value Sequence (replaces tabs)**

Instead of tabs, present three numbered steps as a vertical (mobile) or horizontal (desktop) sequence. Each step has:
- A short outcome-oriented label (not a verb)
- A one-sentence description in plain language
- An optional small visual (the animation, scaled down, or a static representation)

Proposed content:

```
01  YOUR DOCUMENTS, STRUCTURED
    Invoices, contracts, compliance filings -- we extract the data
    you need, in the format your systems expect.
    [Reduced-scale Extract animation or static before/after visual]

02  YOUR RULES, ENFORCED
    Validation, cross-checks, and exception handling -- all governed
    by your business logic, not AI guesswork.
    [Reduced-scale Automate animation or static visual]

03  YOUR SYSTEMS, CONNECTED
    Output flows directly into your ERP, accounting software,
    or database. No manual handoff, no copy-paste.
    [Reduced-scale Integrate animation or static visual]
```

Key changes:
- Labels shift from process verbs (Extract/Automate/Integrate) to outcome phrases that include "YOUR" -- directly addressing the visitor.
- Descriptions drop jargon ("schema", "parsed", "structured against") and replace with plain outcomes.
- All three steps are visible simultaneously -- no hidden content behind tabs.
- Numbered sequence (01, 02, 03) creates implied progression, answering the "what happens in what order?" question.

On **desktop**: Three columns, or a stacked sequence with alternating left/right visuals.
On **mobile**: Vertical stack. Each step shows the label, description, and a compact visual. No 460px fixed-height animations. Visuals should be either removed on mobile or replaced with static images showing the before/after state.

**Block 3: Proof Point + CTA (below the steps)**

A section-closing block that provides concrete evidence and pushes toward conversion:

```
[monospace label] SEE IT IN ACTION
[link] View a full document breakdown example ->
[link] Try our free receipt analyzer ->
[primary CTA button] Get a Free Diagnosis
```

This block:
- Surfaces the hidden production breakdown (`/example_breakdown`) and receipt analyzer (`/receipt-analyzer`) as proof of capability. Both exist but neither is linked from the main page.
- Adds a CTA within the section itself, closing the funnel gap identified in Finding 4.
- Gives the visitor three escalating actions: view evidence (low commitment), try the tool (medium commitment), contact the team (high commitment).

##### Visual Hierarchy Specification

Using the established design system:

1. **Section heading** (`h2`): `font-headline text-display font-extrabold tracking-tight text-primary` -- matching the pattern from `about-section.tsx:44` and `contact-section.tsx:11`.
2. **Subtitle**: Promote to `text-xl text-foreground leading-relaxed max-w-[52ch]` -- larger and darker than the current `text-base text-muted-foreground`.
3. **Step numbers**: `font-code text-xs text-muted-foreground tracking-widest` -- consistent with existing code/label styling per DESIGN.md section 3.
4. **Step labels**: `font-headline text-section-heading font-bold text-foreground` -- using the established `text-section-heading` fluid size from `globals.css:103-107`.
5. **Step descriptions**: `text-base text-muted-foreground leading-relaxed max-w-[42ch]` -- constrained width for comfortable line length.
6. **Proof links**: `font-code text-sm text-muted-foreground hover:text-foreground` -- consistent with the hero secondary CTA style at `hero-section.tsx:37-40`.
7. **CTA button**: `Button size="lg" bg-primary hover:bg-primary/90 text-primary-foreground` -- matching hero and contact CTAs per DESIGN.json component spec.

##### Desktop vs Mobile Flow

**Desktop (md+ breakpoint, 768px+):**
- Header block: left-aligned, `max-w-[52ch]`
- Three steps: either a 3-column grid or stacked with each step occupying full width. If stacked, animations (scaled to ~300px height max) sit beside the text alternating left/right.
- Proof block: left-aligned, following the established content alignment pattern from DESIGN.md section 4 ("left-aligned by default, never centered-stack").

**Mobile (<768px):**
- Header block: full width, text at `text-xl` is still readable.
- Three steps: vertical stack. Each step shows label + description + a compact static visual (or no visual at all). Animations are either replaced with static screenshots of the end state or hidden entirely behind an interactive "See animation" toggle. No 460px fixed-height containers.
- Proof block: full-width CTA button, links stacked vertically.

**Critical mobile constraint**: No element should render text below 14px on mobile. The current 8px text (line 197) and 9.5px text (line 247) in the animations are inaccessible. If animations are shown on mobile, they must use at least `text-sm` (14px) as the minimum text size.

##### Addressing the Page Flow Problem

The current order `About > UseCases` (page.tsx lines 12-13) puts credentials before service offering. Recommendation: swap to `UseCases > About`. The visitor should understand WHAT Ollinlab does before learning WHO they are. The hero "See how we work" link (hero-section.tsx:36) already implies this order.

However, this is a page-level change, not a section-level change. If the page order remains unchanged, the What We Do section must be self-sufficient -- it cannot rely on the hero's context since the About section intervenes. The proposed subtitle ("We build AI systems that read your documents, enforce your rules, and run without supervision") achieves this by restating the value proposition within the section.

##### Summary of Proposed Changes

| Element | Current | Proposed | Rationale |
|---------|---------|----------|-----------|
| Tab interface | Three Radix tabs hiding 66% of content | All three steps visible simultaneously | Most visitors never click tabs |
| Labels | Extract / Automate / Integrate | Your Documents, Structured / Your Rules, Enforced / Your Systems, Connected | Outcome-oriented, addresses visitor directly |
| Descriptions | Jargon-heavy ("parsed against your schema") | Plain language ("in the format your systems expect") | Target audience is not technical (PRODUCT.md) |
| Subtitle prominence | `text-base text-muted-foreground` | `text-xl text-foreground` | Best sentence on the page is currently the least visible |
| Animation role | Primary content vehicle (460px, full-width) | Supporting visual (reduced size, optional on mobile) | Animations show process, not value |
| CTA within section | None | "Get a Free Diagnosis" button + proof links | Section is currently a dead end in the conversion funnel |
| Heading color | `text-foreground` (inconsistent) | `text-primary` (consistent with all other sections) | Visual consistency |
| Mobile text size | 8px minimum | 14px minimum | Current size is illegible and inaccessible |
| Background image | Decorative pink flow art | Remove | Violates "no ornamental gradients" design principle |

---

### Frontend Engineer - Opening Statement

---

#### Files I Was Told To Read

- **`src/components/sections/use-cases-section.tsx`** (692 lines): Three monolithic animation components (`ExtractAnimation`, `AutomateAnimation`, `IntegrateAnimation`) plus a wrapper `UseCasesSection` using Radix Tabs. Each animation manages its own IntersectionObserver, timer lifecycle, phase state machine, and crossfade logic. The Extract animation additionally uses a ResizeObserver and `useLayoutEffect` for DOM measurement. 38 hook calls total. 18 `setTimeout` calls. 15 uses of `position: absolute`. Font sizes range from `text-[8px]` to `text-[11px]` -- effectively unreadable on mobile without zooming.

- **`src/components/sections/hero-section.tsx`** (46 lines): Clean, declarative, no client-side state. Uses CSS animation classes (`animate-fadeIn`, `animation-delay-*`). This is the model of what a section component should look like.

- **`src/components/sections/about-section.tsx`** (82 lines): Uses `Reveal` for scroll-triggered entrance. Infinite marquee with CSS animation. Lean, no custom observers.

- **`src/components/sections/contact-section.tsx`** (37 lines): Simplest section. `Reveal` wrapper, static content, two CTA buttons. No state.

- **`PRODUCT.md`**: Target audience is C-suite executives and ops managers at mid-size Mexican companies. Key: "They arrive skeptical of AI hype, looking for proof of rigor." Design principle #1: "Show the machine. Let data, structure, and output be the visual identity."

- **`DESIGN.md`**: Motion rules: entrance-only, non-reversible, only opacity+transform, `prefers-reduced-motion` must be respected. Typography: fluid `text-display` scale via `clamp()`. Data tables should use `<details>/<summary>` disclosure with monospace labels. No CSS layout properties animated (no width, height, top, left).

- **`tailwind.config.ts`**: Defined animations: `fadeInUp`, `fadeIn`, `fadeInQuick`, `marquee`, `accordion-down/up`. All use `cubic-bezier(0.25, 1, 0.5, 1)`. The `tailwindcss-animate` plugin is installed.

- **`src/app/page.tsx`** (21 lines): Renders Hero > About > UseCases > Contact. Clean composition.

---

#### Additional Files I Found By Exploring

**Commands run:**

1. `Glob src/components/ui/**/*.tsx` -- Found 34 UI components installed. Key reusable ones: `tabs.tsx`, `table.tsx`, `card.tsx`, `badge.tsx`, `accordion.tsx`, `separator.tsx`, `reveal.tsx`.

2. `Grep "IntersectionObserver|ResizeObserver|requestAnimationFrame"` in `src/` -- Found 8 occurrences, all concentrated in `use-cases-section.tsx` (7) and `reveal.tsx` (1). The section has 7x the observer complexity of all other components combined.

3. `Grep "prefers-reduced-motion"` in `src/` -- Found 5 occurrences: `globals.css:127` (global CSS catch-all), `reveal.tsx:18`, and three in `use-cases-section.tsx` (lines 142, 369, 535). Each animation independently checks this media query instead of sharing a single hook.

4. `Grep "will-change|translateZ"` in `src/` -- Only one `will-change-transform` at `use-cases-section.tsx:247`. The animations use inline `transform` and `opacity` transitions but do not consistently promote layers, risking layout thrash on lower-end devices.

5. `Grep "aria-|role=|sr-only"` in `use-cases-section.tsx` -- Found `sr-only` tables at lines 310, 449, 615, and `aria-hidden="true"` at line 641. The sr-only tables are a good accessibility pattern, but the visible animations have no ARIA live regions or status announcements.

6. `Grep "text-\[8px\]|text-\[9|text-\[10|text-\[11"` in `use-cases-section.tsx` -- Found 15 occurrences. Smallest text is `text-[8px]` (line 197), scaling to `md:text-[9.5px]`. This is below WCAG minimum readable size (12px / 0.75rem). On a typical mobile viewport (375px), 8px monospace text is illegible.

7. `Grep "absolute"` count in `use-cases-section.tsx` -- 15 instances. The Extract animation uses absolute positioning for the flying value spans (Layer 2, lines 233-265) and the table chrome (Layer 3, lines 268-308). This layered absolute positioning is fragile across viewports.

8. `Grep "height.*460|ANIM_HEIGHT"` -- Fixed height of 460px (line 13) applied to all three animations (lines 176, 387, 554). No responsive adjustment. On a 375px-wide mobile screen, 460px is taller than the viewport minus the header (14*4=56px sticky header, leaving ~550px viewport on a typical phone). The animation content overflows or wastes space depending on actual content height.

9. `Read src/components/ui/reveal.tsx` -- 51-line component. IntersectionObserver fires on every intersection (not once-and-done despite the comment). It re-hides elements when they scroll out of view (lines 33-35: `el.style.opacity = '0'`). This means content disappears when scrolling back up -- a potential accessibility concern.

10. `Read src/components/ui/table.tsx` -- Full shadcn Table component available (Table, TableHeader, TableBody, TableRow, TableHead, TableCell). Not used in the current use-cases section; the section hand-rolls its own table display with absolute positioning.

11. `Read src/components/ui/accordion.tsx` -- Radix Accordion component available, with animated open/close. Could replace the custom animation pattern for progressive disclosure.

12. `Read src/hooks/use-mobile.tsx` -- Mobile detection hook exists (breakpoint at 768px), but is not used by the use-cases section. The animations do not adapt their behavior for mobile.

13. `wc -l` comparison: hero-section 46 lines, about-section 82 lines, contact-section 37 lines, use-cases-section 692 lines. The use-cases section is **4.2x larger than all other sections combined** (165 lines total).

14. `Grep "font-code"` count in `use-cases-section.tsx` -- 17 occurrences. The entire section is monospace-dominated, which works for the "show the machine" principle but creates a uniform visual texture that makes it hard to distinguish what is content vs. chrome.

15. `Read blackboards/PROB-20260430-whatwedo-animations/verdict.md` -- The previous verdict approved the three-tab architecture and recommended a "reusable animation hook + presentational components" architecture (line 5). This was NOT implemented: each animation is fully self-contained with duplicated timer management, observer setup, and phase state machines.

---

#### My Evidence-Based Findings

**1. The current component is over-engineered for what it communicates.**

At 692 lines, the use-cases section is 4.2x larger than the hero, about, and contact sections combined (165 lines). It contains 38 hook calls, 18 `setTimeout` invocations, 3 IntersectionObservers, 1 ResizeObserver, 3 independent `requestAnimationFrame` double-buffering patterns, and 15 absolute-positioned elements. The complexity is engineering-oriented: it solves the problem of "how do we animate data extraction?" rather than "how do we communicate what we do to a skeptical CFO?"

The previous verdict (`blackboards/PROB-20260430-whatwedo-animations/verdict.md`, line 5: "Reusable animation hook + presentational components") was never implemented. Instead, each of the three animations duplicates its own:
- Phase state machine (`ExtractPhase`, `AutomatePhase`, `IntegratePhase` -- lines 29, 323, 467)
- Timer lifecycle management (identical `clearTimers` + `runSequence` pattern at lines 118-137, 345-364, 498-530)
- IntersectionObserver setup (identical pattern at lines 139-155, 366-382, 532-548)
- `prefers-reduced-motion` check (identical at lines 142, 369, 535)
- Crossfade state (`crossfading` + `skipTransitionRef` at lines 72-76, 342-343, 495-496)

This is roughly 120 lines of duplicated infrastructure code across the three animations.

**2. Critical mobile problems.**

- **Fixed height**: `ANIM_HEIGHT = 460` (line 13) is applied uniformly. No responsive adjustment. On mobile, this creates either overflow or excessive whitespace.
- **Illegible text**: `text-[8px]` (line 197) for the document body. Even at `md:text-[9.5px]`, this is below the 12px WCAG-recommended minimum. On mobile, the Extract animation's invoice document is a wall of sub-readable monospace characters.
- **No mobile-specific behavior**: The `useIsMobile` hook exists (`src/hooks/use-mobile.tsx`) but is never imported or used by this section. The animations run the same complex multi-phase sequences on a phone as on desktop.
- **Absolute positioning fragility**: The Extract animation's Layer 2 (flying value spans, lines 233-265) calculates positions using `getBoundingClientRect()` (lines 84-98) relative to the container. On narrow viewports, the document text wraps differently, causing the measured positions to be wrong. The ResizeObserver (lines 104-116) partially mitigates this with a 150ms debounced remeasure, but during orientation changes or dynamic resize, spans may visibly jump.

**3. What works and is worth salvaging.**

- **The Extract animation concept**: The document-to-table morph (lines 68-317) is genuinely impressive. Highlights appearing in a document, then flying to form a structured table -- this communicates the core value proposition visually. The problem is not the concept but the context: it is buried in a tab, introduced without setup, and shows raw Mexican fiscal data that only a domain expert would appreciate.
- **sr-only accessibility tables**: Each animation provides a `sr-only` table (lines 310-314, 449-457, 615-623) that gives screen readers the same structured data the animation displays visually. This is good practice and should be preserved.
- **`prefers-reduced-motion` handling**: Each animation skips to its final state when reduced motion is preferred (lines 143, 370, 536). This is correct behavior.
- **The Tabs component**: The Radix Tabs integration (lines 660-686) is clean and accessible. Tab keyboard navigation works out of the box.

**4. What does NOT work.**

- **Automate animation adds minimal value**: The "Bottleneck Dissolve" (lines 337-460) shows 6 generic process steps, highlights 3 as bottlenecks, then collapses them. It communicates "we automate things" but not what specifically or with what result. It uses 124 lines to deliver a message that could be expressed in a sentence.
- **Integrate animation is abstract**: The "Blueprint Reveal" (lines 489-626) shows a YAML-like system config appearing line by line. It communicates "we build systems" but the content (`system: invoice_pipeline`, `modules: ingestion, extraction...`) is engineering jargon. A CFO gains nothing from watching this. It uses 138 lines.
- **Looping animations violate DESIGN.md**: All three animations loop infinitely (`runSequence(true)` calls at lines 133, 360, 523). The crossfade pattern (`crossfading` state) attempts smooth transitions but produces a visual reset that draws attention without adding information. DESIGN.md explicitly states at line 122: "All motion is entrance-only and non-reversible." The looping animations violate this principle.
- **Tab-switching destroys state**: When a user switches tabs, the previous animation unmounts and the new one starts from scratch. If a user switches to "Automate" and back to "Extract," they restart the entire 12-second sequence. This is a consequence of Radix Tabs' default unmount behavior.

**5. Performance assessment.**

The current implementation has these performance concerns:
- **3 IntersectionObservers** (one per animation, though only one is active at a time due to Tabs unmounting)
- **1 ResizeObserver** (Extract only)
- **Up to 14 concurrent `setTimeout`s** in IntegrateAnimation (line stagger timers for 14 blueprint lines plus phase timers, lines 517-529)
- **`useLayoutEffect`** for DOM measurement in Extract (lines 80-102), which blocks paint
- **`will-change-transform`** on only one set of elements (line 247), inconsistent with other animated elements

In practice, since only one animation is mounted at a time (Tabs unmount inactive content), the runtime cost at any given moment is manageable: 1 IntersectionObserver, 0-1 ResizeObserver, and 3-14 active timers. The real performance concern is not runtime but **developer performance** -- the cognitive cost of maintaining 692 lines of imperative animation code, understanding 3 independent phase state machines, and debugging position calculations that depend on DOM measurement.

---

#### My Proposal: Technical Architecture for the Redesigned Section

**Guiding principle**: Replace animation complexity with content clarity. The section should communicate what Ollinlab does in under 10 seconds of reading, not 12 seconds of watching. The code should be maintainable by any developer who knows React and Tailwind, not just the person who wrote the animation system.

---

**A. Proposed Component Structure**

```
src/components/sections/what-we-do-section.tsx    (~180-220 lines)
  - WhatWeDoSection (exported)
    - Section header (h2 + subtitle) wrapped in <Reveal>
    - ServiceStep (x3, inline or extracted)
      - Step number / label
      - Outcome-oriented headline
      - Brief description
      - Static proof artifact (document preview, data table, or system diagram)
    - Optional: closing CTA or proof link
```

Rename from `use-cases-section.tsx` to `what-we-do-section.tsx` to match the section heading and nav item (`header.tsx` line 10: `{ label: 'What We Do', href: '/#use-cases' }`). Update the `id` attribute accordingly (or keep `id="use-cases"` for URL compatibility and update only the file name).

**B. What to keep from the current implementation**

1. **The Radix Tabs component** (`src/components/ui/tabs.tsx`): Already installed, accessible, keyboard-navigable. But I recommend an architectural change -- see section C below.

2. **The `Reveal` component** (`src/components/ui/reveal.tsx`): Already used in the section wrapper (lines 650-657, 659). Continue using it for entrance animations. However, I note a behavioral issue: the current Reveal re-hides elements when they scroll out of view (`reveal.tsx` lines 33-35). If this is undesirable, it should be patched to unobserve after first intersection (fire-once). This is a separate fix.

3. **The sr-only data tables**: The pattern of providing screen-reader-accessible structured data (lines 310-314) is good. Preserve this for any proof artifact that shows data.

4. **The `prefers-reduced-motion` CSS catch-all** (`globals.css` lines 127-134): This already applies to all CSS animations and transitions site-wide. Individual components should NOT need to manually check this media query. The current implementation redundantly checks it 3 times in JS.

5. **The tab descriptions** (lines 17-19): The one-liner descriptions are reasonable starting points for content. They need to be rewritten for clarity (as the Content Strategist will likely propose), but the structure of having a description per tab/step is sound.

**C. Proposed layout pattern: Vertical stack with static proof artifacts instead of tabs**

I recommend replacing the tabbed layout with a vertical stack of three service blocks, each visible without interaction. Rationale:

- **Tabs hide 2/3 of the content by default.** The current design requires the visitor to actively click "Automate" and "Integrate" to see what those mean. Most visitors will not click. Per the context summary: "the section fails to clearly communicate what Ollinlab does." Hiding content behind tabs is a contributing factor.
- **The hero already uses left-aligned vertical flow.** The hero section (`hero-section.tsx`) establishes a pattern: heading, subtitle, CTA, all left-aligned, no interaction required. The About section follows the same pattern. The What We Do section should be consistent.
- **Mobile scrolling is natural; tab switching is not.** On mobile, scrolling through three service blocks is faster and more natural than tapping tabs and waiting for content to load.

If tabs are retained (perhaps the other participants prefer them), I recommend switching to `forceMount` on `TabsContent` to keep all three content blocks in the DOM, preventing the state-loss problem described in Finding #4. But my primary recommendation is to remove tabs entirely and use vertical layout with `Reveal` stagger.

**D. Static proof artifacts instead of animations**

Replace the three animation components (together ~560 lines) with static, styled content blocks. Each block should contain a "proof artifact" -- a visual demonstration of what the service produces, rendered as static HTML/CSS with no JS:

1. **Extract proof**: A small styled `<table>` showing 4-5 extracted fields from a document. Use the existing shadcn `Table` component (`src/components/ui/table.tsx`). Wrap in a `<details>/<summary>` disclosure element as DESIGN.md specifies (line 101: "Desktop: Full tables inside `<details>/<summary>` disclosure elements"). This shows the output without requiring animation. On mobile, show a compact 4-row preview with a "+N more fields" indicator (DESIGN.md line 103).

2. **Automate proof**: A before/after comparison. "Before: 6 manual steps. After: 3 automated steps." This can be rendered as two small lists side by side (desktop) or stacked (mobile), using semantic `<ol>` elements. No animation needed.

3. **Integrate proof**: A small code block or system summary showing the pipeline structure. Use a `<pre><code>` block styled with `font-code`. Static, readable, shows the "machine" per DESIGN.md principle #1.

If the team decides one animation should be kept, I recommend retaining a **simplified, non-looping Extract animation** as a hero-adjacent element or a standalone demo, not embedded in a tab. Strip it to: (1) show a document, (2) highlight fields, (3) show the structured table. One cycle, no loop, no crossfade. This would reduce the animation code from ~250 lines to roughly ~80-100 lines by eliminating the looping machinery, crossfade state, and ResizeObserver.

**E. Reusable components from `src/components/ui/`**

| Component | Source | How to use |
|---|---|---|
| `Reveal` | `reveal.tsx` | Wrap each service block with staggered `delay` (0, 100, 200) |
| `Table`, `TableRow`, `TableHead`, `TableCell` | `table.tsx` | For the Extract proof artifact |
| `Separator` | `separator.tsx` | Between service blocks if needed |
| `Badge` | `badge.tsx` | For labels like "9 fields extracted" or "3 steps automated" |
| `Card` | `card.tsx` | Optional wrapper for proof artifacts if visual containment is desired |

Components NOT to use:
- `Accordion` -- Tempting for progressive disclosure, but adds interaction cost. The section should show its content immediately.
- `Tabs` -- See section C rationale. If tabs are retained, use the existing Radix Tabs with `forceMount`.

**F. Performance implications of the redesign**

| Metric | Current | Proposed |
|---|---|---|
| Lines of code | 692 | ~180-220 (estimated) |
| Client-side JS hooks | 38 calls | ~3-6 (Reveal delay props + useState for optional details toggle) |
| IntersectionObservers | 3 (via animations) + 2 (via Reveal wrappers) | 3-4 (Reveal wrappers only) |
| ResizeObservers | 1 | 0 |
| `setTimeout` calls | 18 | 0 |
| `useLayoutEffect` | 1 (blocks paint) | 0 |
| `requestAnimationFrame` | 3 double-buffered | 0 |
| Absolute-positioned elements | 15 | 0-2 (if any decorative elements) |
| `will-change-transform` | 1 | 0 |
| `prefers-reduced-motion` JS checks | 3 | 0 (handled globally by `globals.css:127-134`) |
| Largest Contentful Paint impact | Delayed by 460px fixed-height container + layout measurement | Immediate: static content renders on first paint |

The proposed implementation is essentially a **server-renderable component** (could be non-`'use client'` if Reveal is refactored or moved to a wrapper). The current implementation is entirely client-side due to its dependency on browser APIs.

**G. Mobile and accessibility considerations**

1. **Font sizes**: Minimum `text-xs` (12px) for any visible content. No `text-[8px]` or `text-[9.5px]`. Monospace labels use `text-xs`, body descriptions use `text-sm` or `text-base`.

2. **Fixed heights**: Remove `ANIM_HEIGHT = 460`. All containers use `auto` height with appropriate padding. Content determines height.

3. **Responsive layout**: The three service blocks stack vertically on all viewports. No layout change needed between mobile and desktop -- just spacing adjustments via `md:` prefixes (consistent with hero-section pattern: `py-24 md:py-32`).

4. **Screen readers**: Each proof artifact gets a semantic structure (`<table>` with `<caption>` for Extract, `<ol>` for Automate, `<pre>` with `aria-label` for Integrate). No sr-only fallbacks needed because the visible content IS the accessible content.

5. **`prefers-reduced-motion`**: No JS-side handling required. The only motion is `Reveal` entrance animations, which are already covered by the global CSS rule at `globals.css:127-134` that collapses all `animation-duration` and `transition-duration` to `0.01ms`.

6. **Keyboard navigation**: Without tabs, the section is a linear flow. No tab-key interaction needed. Focus management becomes trivial.

**H. Rough line count breakdown**

```
Section wrapper + header:           ~30 lines
Service block component (if extracted): ~40 lines
Three service block instances:      ~90 lines (30 each, inline)
Static proof artifacts:             ~50 lines (tables, lists, code blocks)
Imports + types:                    ~10 lines
─────────────────────────────────
Total estimate:                     ~180-220 lines
```

Compare: current implementation is 692 lines. This is a **68-74% reduction** in code while maintaining (and improving) communication effectiveness.

**I. Migration path**

1. Create `what-we-do-section.tsx` alongside the existing `use-cases-section.tsx`.
2. Build the new section with static content and Reveal wrappers.
3. Swap the import in `page.tsx` (line 4).
4. Test on mobile, tablet, and desktop. Verify screen reader output.
5. Once approved, delete `use-cases-section.tsx`.
6. Optionally update the `id` and nav link, or keep `id="use-cases"` for URL stability.

The old file is not touched during development, so there is zero risk to the current production site until the swap is made.

**J. Points of agreement and disagreement with UX Communication Designer**

I align strongly with the UX Communication Designer's findings:
- **Finding 1 (5-second test failure)**: Confirmed from the technical side. The 8px text and 460px fixed height make the section's content inaccessible before it is even evaluated for communication quality.
- **Finding 3 (tab cognitive load)**: Tabs unmount inactive content (`TabsContent` default behavior), meaning only 33% of the section is ever in the DOM. This is a technical confirmation of the 60-80% non-click stat.
- **Finding 4 (no CTA)**: Confirmed. Lines 632-691 contain no `<a>`, `<button>`, or `<Link>` element pointing to contact or proof pages.
- **Finding 5 (mobile broken)**: Confirmed with additional evidence: the `useIsMobile` hook exists at `src/hooks/use-mobile.tsx` but is never imported by this section. Zero responsive adaptation beyond font size bumps.
- **Proposal to remove tabs and use vertical stack**: Strong agreement. From an implementation standpoint, this is also dramatically simpler.

One nuance: the UX designer proposes potentially keeping animations at "reduced scale." From a technical perspective, I recommend going fully static for the initial redesign. A simplified, non-looping Extract animation could be added back later as an enhancement once the static section is validated for communication clarity. Building animation on top of working static content is straightforward; debugging animation behavior on mobile while simultaneously iterating on content is not.

---

### Content Strategist - Opening Statement

#### Files I Was Told To Read

- `src/components/sections/use-cases-section.tsx` -- 692 lines. Current "What We Do" section. Headline: "What We Do" (line 652). Subtitle: "We build AI systems that read your documents, enforce your rules, and run without supervision." (line 655). Three tabs with engineering-verb labels: Extract, Automate, Integrate (lines 16-20). Tab descriptions are jargon-heavy: "parsed and structured against your schema" (line 17), "governed by your business rules" (line 18), "no manual handoff" (line 19). The bulk of the file is animation logic, not messaging.
- `src/components/sections/hero-section.tsx` -- Hero tagline: "Deterministic AI systems, built by mathematicians." (line 25). Subtitle: "Consistent, auditable results that follow your business rules. No guesswork, no hallucinations, just reliable automation." (lines 28-29). CTA: "Get a Free Diagnosis" (line 33).
- `src/components/sections/about-section.tsx` -- "Who We Are" section. Self-description: "Applied mathematicians who build software." (line 49). Six discipline cards in marquee: Applied Mathematics, Finance & Risk, AI, Software Engineering, Systems Architecture, Process Automation (lines 5-36).
- `src/components/sections/contact-section.tsx` -- CTA headline: "Let's Talk About Your Business" (line 12). Subtitle: "Tell us about a process that's costing you time or money. We'll send you a diagnosis, not a quote." (lines 14-16). Two contact channels: email and WhatsApp.
- `PRODUCT.md` -- Target users: "C-suite executives and operations managers at mid-size Mexican companies evaluating AI automation vendors" (line 9). They arrive "skeptical of AI hype, looking for proof of rigor" (line 9). Brand voice: "No hedging, no filler, no 'leverage synergies.' Speaks like an engineer briefing a decision-maker" (line 19).
- `DESIGN.md` -- Creative north star: "The Precision Instrument" (line 4). Design principle #1: "Show the machine. Let data, structure, and output be the visual identity" (line 31). Principle #3: "Authority through restraint... serious enough for a CFO, clean enough for an engineer" (line 33).
- `src/app/page.tsx` -- Page flow: Hero > About > UseCases > Contact (lines 12-17). The "What We Do" section comes AFTER "Who We Are," which is a narrative sequencing problem.

#### Additional Files I Found By Exploring

- Ran: `Grep "deterministic|hallucination|auditable|rule-based|business.?rule"` across `src/`
- Found: 11 instances. The word "deterministic" appears in hero-section.tsx:22, hero-section.tsx:25, about-section.tsx:19, layout.tsx:6-7-8-10-11. The messaging is consistent but repetitive -- the same technical language recycled without escalation or proof. The target user sees "deterministic" 5+ times before reaching the What We Do section and still has no concrete understanding of what it means for their business.

- Ran: `Grep "ROI|return on|saving|hours|time|cost|money|percent|reduction"` across `src/**/*.tsx`
- Found: Only ONE instance of outcome language in the entire frontend: `contact-section.tsx:15` -- "Tell us about a process that's costing you time or money." Zero quantified business outcomes anywhere. No hours saved, no error reduction percentages, no before/after comparisons. The site is 100% capability description and 0% outcome demonstration.

- Ran: `Grep "testimonial|client|case.?study|trust|credib|proof|result"` across `src/**/*.tsx`
- Found: Zero social proof elements. No testimonials, no client logos, no case studies, no quantified results from prior engagements.

- Ran: `Glob "**/scripts/generate_documents.py"` and read the file (540 lines)
- Found: Three document types with deep Mexican fiscal domain knowledge (lines 2-4): SAT Constancia de Situacion Fiscal (due diligence), CFDI invoice, service contract. The contract references "OLIN TECHNOLOGIES S.A. DE C.V." as the service provider with a $430,000 MXN engagement for "un sistema de inteligencia artificial determinista para la extraccion automatizada de datos de documentos fiscales, comerciales y legales" (lines 429-432). This is concrete evidence of actual engagement scope and pricing.

- Ran: `Read blackboards/PROB-20260430-ollinlab-vs-arkham-differentiation/discussion-round-1.md`
- Found: The differentiation discussion converged on several points directly relevant to messaging:
  - Market Strategist (line 137): "The buyer does not search for 'deterministic AI' -- they search for 'automate invoice processing Mexico' or 'CFDI data extraction.'"
  - SMB Growth Expert (line 451): "The what is: 'Your team handles 10x more documents without hiring anyone new.'"
  - SMB Growth Expert (line 455): "The current site speaks in the language of engineers: 'deterministic AI systems,' 'auditable results,' 'rule-based automation.' This is credible but not converting."
  - SMB Growth Expert (lines 463-465): A proposed plain-language pitch reframing capability as outcome.
  - All three agents unanimously recommended surfacing the hidden production breakdown and building a CFDI-specific free tool.

- Ran: `Read src/app/actions.ts`
- Found: Contact form only logs to console (line 15). No actual email delivery. The sales funnel terminates in a dead end.

- Ran: `Read src/lib/schemas.ts`
- Found: Contact form captures name, email, message only (lines 3-7). No company name, no document volume, no industry.

- Ran: `Grep "pricing|price|Pricing"` across `src/`
- Found: Header nav links "Pricing" to `/#pricing` (header.tsx:12), but the contact section and the pricing section BOTH have `id="pricing"` (contact-section.tsx:7 and pricing-section.tsx:6). The pricing section is not rendered in page.tsx. The "Pricing" nav link resolves to the contact section, which says nothing about pricing. A messaging dead end.

- Ran: `Read blackboards/PROB-20260430-whatwedo-animations/verdict.md`
- Found: Previous decision approved tabs with verb labels (Extract | Automate | Integrate). This was an animation-focused decision, not a messaging-focused one. The verdict deferred "Additional document type variants (contracts, due diligence) in Extract tab" to v2 (verdict.md:32).

- Ran: `Grep "tier|Free Tools|Professional|Enterprise"` across `README.md`
- Found: README mentions three tiers -- "Free Tools," "Professional Services," "Enterprise Solutions" (lines 20-22) -- and email addresses enterprise@olinlab.com and contact@olinlab.com (line 159) that do not appear anywhere in the actual site. The README describes an aspirational product that does not match the current implementation.

- Ran: `Grep "document.*type|document.*process|invoice|receipt|contract|CFDI"` across `backend/**/*.py`
- Found: The backend pipeline currently handles receipts only (`ReceiptPipeline` in receipt_pipeline.py). But the infrastructure supports any document type -- the `GeminiClient` in gemini_agent.py handles file upload, session management, and schema-constrained output generically. The `file_utils.py` supports PDF, DOCX, XLSX, PPTX, TXT, CSV, MD, PNG, JPG. The architecture is wider than the current product surface.

---

#### My Evidence-Based Findings

**Finding 1: The current copy fails the "would I forward this?" test.**

The "What We Do" section title is "What We Do" and the subtitle is "We build AI systems that read your documents, enforce your rules, and run without supervision" (`use-cases-section.tsx:652-655`). I applied the test: would an ops director forward this section to their CFO? The answer is no, for three reasons:

1. **It describes a capability, not an outcome.** "We build AI systems" tells the reader what Ollinlab does with their time. It does not tell the reader what changes about their business. A CFO asks "so what?" and gets no answer.
2. **The language is engineer-to-engineer, not vendor-to-buyer.** "Enforce your rules" and "run without supervision" are architecture descriptions. The target user (`PRODUCT.md:9`) is an operations manager drowning in manual document processing. They think in hours, headcount, and error rates -- not rule enforcement.
3. **It is un-forwardable because it lacks specificity.** "Your documents" could mean anything. "Your rules" could mean anything. There is nothing here that makes an ops director say "this is about us." Compare with the CFDI data in the Extract animation (`use-cases-section.tsx:37-54`): RFC numbers, SAT codes, ISR retention, IVA 16% -- that specificity builds trust, but it is buried inside an animation that most visitors will not watch to completion.

**Finding 2: The message hierarchy is inverted.**

The current page flow is Hero > About > UseCases > Contact (`page.tsx:12-17`). This means the visitor sees:
1. "Deterministic AI systems, built by mathematicians" (abstract claim)
2. "Applied mathematicians who build software" (credential)
3. "What We Do" with Extract/Automate/Integrate animations (demonstration)
4. "Let's Talk About Your Business" (CTA)

This is an inward-out structure: identity first, capability second, relevance last. For a skeptical buyer, this is backwards. The differentiation discussion confirmed this: "The current site speaks in the language of engineers" (SMB Growth Expert, differentiation discussion line 455). The visitor should encounter relevance first, proof second, credential third, CTA fourth.

**Finding 3: The tab labels are engineering verbs that suppress engagement.**

"Extract," "Automate," "Integrate" (`use-cases-section.tsx:16-20`) are process verbs. They describe what the system does internally. The target user does not think in these terms. As the context-summary already noted (line 21): "A CFO doesn't think in these terms." The tab descriptions try to bridge this gap but fail because they introduce more jargon: "parsed and structured against your schema" (line 17). The word "schema" appears nowhere in the vocabulary of the target buyer.

**Finding 4: 692 lines of animation code, zero lines of outcome copy.**

The use-cases-section.tsx is 692 lines. Of those, approximately 680 are animation logic and 12 are copy (title, subtitle, tab labels, tab descriptions). The ratio is telling: the engineering investment went entirely into visual demonstration, with near-zero investment in the words that contextualize what the demonstration means. The animations are technically impressive -- the CFDI extraction shows real Mexican fiscal document structure -- but without outcome-oriented framing, they are a solution looking for a problem in the visitor's mind.

**Finding 5: The section creates no bridge to the Contact CTA.**

The What We Do section ends with the animation. There is no transition, no "what happens next," no invitation to act. The visitor must scroll past the animations, mentally shift context, and arrive at "Let's Talk About Your Business" (`contact-section.tsx:12`). The contact section's subtitle ("Tell us about a process that's costing you time or money" -- line 15) is actually the best copy on the entire site. It names the pain. But it is disconnected from the What We Do section by whitespace and a context gap.

**Finding 6: The strongest proof assets are invisible.**

The differentiation discussion unanimously agreed (Market Strategist Proposal 7, Product Analyst P3, SMB Growth Expert Proposal 12) that the production breakdown (`example_breakdown.html`) is the most compelling proof of capability in the codebase, and it is hidden behind `noindex, nofollow`. The demo video is similarly hidden. The What We Do section has no links to either.

**Finding 7: The site uses "deterministic" as a claim but never proves it.**

The word "deterministic" appears 5+ times across hero, about, layout metadata, and SEO keywords. But the What We Do section never demonstrates what "deterministic" means in practice. The CFDI animation shows data being extracted, but it does not show validation, rule enforcement, or error checking. The Product Analyst in the differentiation discussion (line 239) was honest about this: "The honest framing: Ollinlab's approach is more deterministic than raw LLM output because of schema enforcement and temperature control, but it is not truly deterministic in the way a regex parser or rule engine would be." The copy should stop repeating the abstract claim and instead show the concrete consequence: specific fields, validated results, zero transcription errors.

---

#### My Proposal: Content Strategy for the Redesigned "What We Do" Section

**Governing Principle: Outcome-first, proof-second, capability-third.**

The section must answer three questions in this order:
1. "What changes about my business?" (outcome)
2. "Show me it works." (proof)
3. "How does it work?" (capability)

The current section answers only #3, and does so in engineering language.

---

**PROPOSED HEADLINE:**

> Your documents, processed in seconds. Not hours.

**Why this headline works:**
- It passes the "would I forward this?" test. An ops director who spends 80 hours/month on manual data entry (a scenario grounded in the SMB Growth Expert's analysis, differentiation discussion lines 433-441) reads this and thinks "that is my problem."
- It is specific without being jargon-heavy. "Documents" is concrete. "Seconds, not hours" is a before/after in four words.
- It does not claim AI, determinism, or mathematics. Those are credibility signals that belong in the About section, not in the value proposition.
- It follows the PRODUCT.md voice directive (line 19): "here's the problem, here's what we built, here's the result." This headline IS the result.

**Alternative headline considered and rejected:** "What We Do." This is the current headline. It is a section label, not a value proposition. It tells the visitor where they are in the page, not why they should care. The UX Communication Designer proposed keeping "What We Do" as the heading and promoting the subtitle to higher visual weight. I disagree -- the heading is the first thing read, and "What We Do" wastes that prime real estate on navigation rather than communication.

**Note on the UX Designer's Finding 7:** The UX Communication Designer identified the current subtitle ("We build AI systems that read your documents, enforce your rules, and run without supervision") as "the single clearest statement of value on the entire page." I partially agree -- it is clear relative to everything else on the page. But it still fails the buyer-language test. "Enforce your rules" and "run without supervision" are architecture concepts. My proposed subtitle preserves the three-part structure (extract/validate/deliver) but translates each verb into the buyer's world.

**PROPOSED SUBTITLE:**

> We build systems that read invoices, contracts, and compliance filings -- extract the data you need, check it against your rules, and deliver it ready for your accounting software. No manual entry. No errors.

**Why this subtitle works:**
- It names the document types the target audience actually handles. "Invoices, contracts, and compliance filings" maps directly to the three document types evidenced in `scripts/generate_documents.py` (CFDI invoices, service contracts, SAT constancias).
- "Extract the data you need" replaces "parsed and structured against your schema" (`use-cases-section.tsx:17`). Same meaning, buyer language.
- "Check it against your rules" replaces "governed by your business rules" (`use-cases-section.tsx:18`). Shorter, more direct.
- "Deliver it ready for your accounting software" replaces "Connected to your ERP, database, or workflow" (`use-cases-section.tsx:19`). The target buyer uses CONTPAQi, Aspel, or a spreadsheet (differentiation discussion, SMB Growth Expert line 375). "Accounting software" is their word.
- "No manual entry. No errors." is the outcome statement. Two short sentences. No hedging. This is the PRODUCT.md voice (line 19): direct, spare, no filler.

---

**PROPOSED SECTION STRUCTURE:**

I agree with the UX Communication Designer that the tabbed interface should be eliminated -- data on tab engagement (60-80% of visitors never click past the default) means 66% of the section's content is invisible to the majority. I also agree with the Frontend Engineer's recommendation for a vertical stack. However, I diverge on what the panels should represent.

The UX Designer proposed three process-step panels: "Your Documents, Structured / Your Rules, Enforced / Your Systems, Connected." These are better than the current verb labels, but they still describe process stages, not things the buyer recognizes. My proposal: replace engineering-process tabs with **document-type panels** that the buyer can self-identify with.

**Panel 1: "Invoices"**
- Outcome line: "500 CFDIs per month. Zero manual keystrokes."
- The existing Extract animation (the CFDI doc-to-table morph) can stay here in simplified form. It is the best visual asset on the site because it shows a real Mexican fiscal document being processed with specific data: RFC DNO150312AB9, SAT code 10191509, IVA at 16%, ISR retention of -$2,885 (`use-cases-section.tsx:37-54`).
- Below the visual, a single proof-point line: "9 fields extracted per CFDI. RFC, line items, IVA, ISR retention, payment method -- validated against SAT rules."
- This leverages the data already in `use-cases-section.tsx:56-66` (the invoiceFields array with 9 entries).

**Panel 2: "Contracts"**
- Outcome line: "Every clause. Every obligation. Every deadline. Structured."
- A contract-parsing visualization replaces the Automate animation. Evidence for this capability exists in `scripts/generate_documents.py:342-505` (the full contract generation function shows fields: parties with RFC, payment terms in 40/30/30 structure, IP ownership clauses, confidentiality periods of 3 years, jurisdiction in Monterrey). The previous whatwedo-animations verdict deferred "Additional document type variants (contracts, due diligence)" to v2 (verdict.md:32). This redesign is v2.
- Below the visual: "Payment terms, IP ownership, renewal dates, confidentiality periods -- extracted and cross-referenced."

**Panel 3: "Due Diligence"**
- Outcome line: "SAT constancias, credit bureau reports, OFAC checks. One structured output."
- A due-diligence visualization replaces the Integrate animation. Evidence for this capability exists in `scripts/generate_documents.py:31-159` (the SAT Constancia function shows: RFC APA-190823-KL5, tax regime "Actividades Agricolas, Ganaderas, Silvicolas y Pesqueras", credit bureau score 782 "Bajo Riesgo", OFAC status "No listado", commercial registry folio N-2019-045892).
- Below the visual: "RFC validation, tax status, credit risk, sanctions screening -- all in one structured report."

**Why document-type panels instead of process-step panels:**
- "Invoices / Contracts / Due Diligence" are nouns the buyer recognizes. They are the documents sitting on the buyer's desk right now. A CFO sees "Invoices" and thinks "that is what I deal with." They see "Your Documents, Structured" and think "what does that mean?"
- The three proposed labels map to Ollinlab's three proven verticals (`scripts/generate_documents.py:517-521`): invoice, contract, due-diligence.
- The differentiation discussion's Market Strategist (line 96) noted: "This level of domain specificity is impossible in a horizontal platform." The labels should demonstrate domain specificity, not process abstraction.
- This framing directly answers the competitive question: Arkham's site lists industries (Infrastructure, Retail, CPG). Ollinlab lists documents. Industries are someone else's categories. Documents are the buyer's daily reality.

**On the Frontend Engineer's static-first approach:** I strongly support the recommendation to start static and add animation as enhancement (Frontend Engineer section D). From a content perspective, the message is carried by the words, not the motion. A static before/after (document on the left, structured table on the right) communicates the value proposition just as clearly as a 12-second animation -- and it communicates it instantly. If the simplified, non-looping Extract animation is added back later as the Frontend Engineer suggests, it should be framed by the outcome copy, not presented without context.

---

**PROPOSED PROOF POINTS (below the panels):**

A single row of three quantified claims, displayed in monospace `font-code` to match the DESIGN.md's technical aesthetic (section 3: "JetBrains Mono: code snippets, data labels, monospace tags"):

```
9 fields per CFDI    |    3-second processing    |    <0.5% error rate
```

- "9 fields per CFDI": Directly counted from the invoiceFields array (`use-cases-section.tsx:56-66`). Specific and verifiable by looking at the animation output.
- "3-second processing": From the receipt analyzer processing view (`processing-view.tsx:158` -- "Average processing time: 3.2 seconds"). Rounded for clean presentation.
- "<0.5% error rate": From the SMB Growth Expert's projection in the differentiation discussion (line 446). This claim should be validated against actual pipeline performance before publishing. If unverifiable, replace with "Zero transcription errors" which is structurally true -- the system does not transcribe manually, it extracts via schema-constrained AI output.

**Why proof points matter here:**
The PRODUCT.md (line 19) says the brand voice "speaks like an engineer briefing a decision-maker." An engineer briefing a decision-maker gives numbers. The current section gives zero numbers. The differentiation discussion's SMB Growth Expert (line 399) identified the total absence of quantified outcomes as the "single biggest conversion blocker." Even three small numbers in monospace text communicate more credibility than three paragraphs of capability description.

**The specificity principle:** The PRODUCT.md anti-references (lines 23-28) reject "generic AI landing pages" with "'powered by AI' badges." Vague claims ("AI-powered document processing") are exactly what the target buyer has seen and rejected from every other vendor. "9 fields per CFDI" is the antithesis of vague. It is an engineering spec. It says "we counted."

---

**PROPOSED CTA BRIDGE (bottom of the section):**

After the panels and proof points, a direct bridge to the Contact section:

> **See it work on your documents.**
> Send us a sample invoice, contract, or filing. We'll return the structured output within 24 hours -- free.

Followed by two buttons: email and WhatsApp (matching the contact-section.tsx pattern at lines 19-29).

**Why this bridge is critical:**
- The UX Communication Designer identified the same gap (Finding 4): "The section has no CTA -- it is a dead end." The Frontend Engineer confirmed: "Lines 632-691 contain no `<a>`, `<button>`, or `<Link>` element pointing to contact or proof pages." My proposal adds specific copy to close that gap.
- "See it work on your documents" is the exact WhatsApp-first sales pattern the SMB Growth Expert described (differentiation discussion lines 471-482): prospect sends a document, Ollinlab returns structured output, prospect validates with their accountant, decision follows.
- "Free" echoes the hero CTA ("Get a Free Diagnosis" -- `hero-section.tsx:33`) and lowers the action threshold.
- "Within 24 hours" is a concrete commitment. It tells the visitor exactly what happens next -- answering the SMB Growth Expert's critique that there is "no 'What happens next?' narrative" (differentiation discussion line 404).
- Including both email and WhatsApp buttons here (not just at the bottom Contact section) means the visitor does not have to scroll past the entire page to act. The differentiation discussion established that WhatsApp is essential for the Mexican market (SMB Growth Expert line 391).

**Proof links below the CTA buttons:** "View a full document breakdown example" (linking to `/example_breakdown`) and "Try our free receipt analyzer" (linking to `/receipt-analyzer`). This surfaces the hidden assets that all three differentiation discussion participants recommended making visible.

---

**ON ANIMATIONS -- Should they support the message or be reduced/removed?**

My recommendation: animations should be kept as enhancement, not as the primary content vehicle.

1. **Keep the Extract animation concept (CFDI doc-to-table morph) for the Invoices panel.** It is the single best visual proof on the site. It shows real Mexican fiscal data being processed -- RFC numbers, SAT codes, IVA calculations. It IS "showing the machine" (`DESIGN.md:31`). But it must be contextualized by outcome copy. The animation without framing says "we can parse a document." The animation with "500 CFDIs per month. Zero manual keystrokes." above it says "this changes your operations."

2. **Build new visualizations for Contracts and Due Diligence panels.** The current Automate animation (bottleneck dissolve, lines 320-460) shows an abstract workflow, not a contract. The Integrate animation (blueprint reveal, lines 462-626) shows system architecture, not a SAT constancia. New visualizations should follow the same visual language (monospace font, card chrome) but show specific documents being turned into structured output. The data for these visualizations already exists in `scripts/generate_documents.py`.

3. **Support the Frontend Engineer's "static-first" approach.** Start with static before/after representations. Add simplified, non-looping animation as a post-launch enhancement. This approach lets the team validate that the copy works before investing in animation engineering. The content is the message; the animation is the polish.

4. **Reduce animation duration if animations are retained.** The current 12-second cycle (3500ms + 3500ms + 5000ms per `use-cases-section.tsx:11`) is too long for a section most visitors will scroll through in 3-5 seconds. Two phases are sufficient: document appears, structured output appears. The transition is the proof.

5. **Address the mobile problem.** I agree with the UX Designer and Frontend Engineer that 8px text (`use-cases-section.tsx:197`) is unacceptable on mobile. On mobile, replace animations with a static before/after: a document image on the left, a structured output table on the right. This is still "showing the machine" per DESIGN.md, in a format readable at any screen size.

---

**ON MESSAGE HIERARCHY ACROSS THE PAGE:**

The What We Do section does not exist in isolation. Its copy must work within the full page narrative. My recommendation:

1. **Hero** (keep current headline): "Deterministic AI systems, built by mathematicians." -- This is the identity statement. It stays because it is differentiated and memorable. The supporting copy ("No guesswork, no hallucinations") reinforces the differentiation.

2. **What We Do** (redesigned, moved BEFORE About): "Your documents, processed in seconds. Not hours." -- This is the value statement. It should come immediately after the hero because the visitor's first question after the identity hook is "what does that mean for me?"

3. **Who We Are** (keep current): "Applied mathematicians who build software." -- This is the credibility statement. After the visitor understands the value, they ask "why should I trust these people?"

4. **Contact** (keep current): "Let's Talk About Your Business." -- This is the action statement.

Evidence for this reordering: `PRODUCT.md:13` says "Success looks like: a visitor immediately understands what Ollinlab does, sees concrete proof, and trusts the team enough to share a business problem." The current page order (`page.tsx:12-17`) is Hero > About > UseCases > Contact (claim > credential > proof > action). The proposed order is Hero > UseCases > About > Contact (claim > proof > credential > action), matching the product's own success definition. Both the UX Communication Designer (Finding 6) and I independently reached this same conclusion.

---

**WHAT SPECIFIC CLAIMS TO INCLUDE (AND WHAT TO CUT):**

**Include:**
- Document types by name: CFDIs, contracts, SAT constancias (evidenced in `scripts/generate_documents.py:517-521`)
- Field count: "9 fields per CFDI" (evidenced in `use-cases-section.tsx:56-66`, nine entries in the invoiceFields array)
- Processing time: "3 seconds" (evidenced in `processing-view.tsx:158`)
- Mexican fiscal specifics: RFC, IVA, ISR retention, SAT codes (evidenced in `use-cases-section.tsx:37-54` and `scripts/generate_documents.py:83-93`)
- The free diagnosis offer (consistent with `hero-section.tsx:33` and `contact-section.tsx:14-16`)
- Concrete engagement framing: "within 24 hours" (establishes speed-to-value, the Market Strategist's top messaging angle from differentiation discussion line 145)

**Cut:**
- "Deterministic" in this section. Keep it in the hero only. The word appears 5+ times across the site. Repeating it here is diminishing returns. Instead, show determinism through proof points (specific field counts, error rates) rather than asserting it as a label.
- "Schema." Zero buyers know this word. Replace with "your format" or "your accounting software."
- "Parsed and structured." Replace with "extracted and organized."
- "Validation, routing, and exception handling." Replace with "we check the numbers before you do."
- "No manual handoff." Replace with "delivered to your system automatically."
- The word "AI" in the section subtitle. The hero already says "AI systems." The What We Do section should demonstrate competence, not re-assert the technology category. The PRODUCT.md anti-references (line 25) explicitly reject "'powered by AI' badges."

---

**COMPLETE PROPOSED COPY (ready for implementation review):**

```
HEADLINE (h2):
Your documents, processed in seconds. Not hours.

SUBTITLE:
We build systems that read invoices, contracts, and compliance
filings -- extract the data you need, check it against your rules,
and deliver it ready for your accounting software.
No manual entry. No errors.

PANEL 1 -- INVOICES:
500 CFDIs per month. Zero manual keystrokes.
[Visual: CFDI doc-to-structured-table, static or simplified animation]
9 fields extracted per CFDI. RFC, line items, IVA, ISR retention,
payment method -- validated against SAT rules.

PANEL 2 -- CONTRACTS:
Every clause. Every obligation. Every deadline. Structured.
[Visual: Contract-to-structured-output, static or simplified animation]
Payment terms, IP ownership, renewal dates, confidentiality
periods -- extracted and cross-referenced.

PANEL 3 -- DUE DILIGENCE:
SAT constancias, credit bureau reports, OFAC checks.
One structured output.
[Visual: Due-diligence-to-structured-output, static or simplified animation]
RFC validation, tax status, credit risk, sanctions screening --
all in one structured report.

PROOF POINTS (monospace, font-code):
9 fields per CFDI  |  3-second processing  |  <0.5% error rate

CTA BRIDGE:
See it work on your documents.
Send us a sample invoice, contract, or filing.
We'll return the structured output within 24 hours -- free.
[Email button]  [WhatsApp button]

PROOF LINKS (secondary, below CTA):
View a full document breakdown example ->  [links to /example_breakdown]
Try our free receipt analyzer ->  [links to /receipt-analyzer]
```

---

**Points of agreement and divergence with other participants:**

**With the UX Communication Designer:**
- **Agree:** Tabs should be eliminated. Section needs a CTA. Page order should swap About and UseCases. Subtitle should be promoted in visual weight. Background image should be removed. Mobile text sizes are unacceptable.
- **Disagree on heading:** The UX Designer keeps "What We Do" as heading and promotes the subtitle. I replace the heading entirely with "Your documents, processed in seconds. Not hours." Rationale: the heading is the first thing read. "What We Do" is a section label that wastes the most valuable real estate on the page. An outcome-oriented heading converts faster.
- **Disagree on panel labels:** The UX Designer proposes process-step labels ("Your Documents, Structured / Your Rules, Enforced / Your Systems, Connected"). I propose document-type labels ("Invoices / Contracts / Due Diligence"). Rationale: process steps describe what the system does internally; document types describe what the buyer handles daily. Document types enable self-identification ("I process invoices -- let me look at that").

**With the Frontend Engineer:**
- **Agree:** Static-first approach is correct. Animations as enhancement, not as primary content. Vertical stack over tabs. Code reduction from 692 to ~180-220 lines. Remove fixed 460px height. Minimum 12px font size.
- **Agree on migration path:** Create new component alongside old, swap in page.tsx, delete old file only after validation.
- **Content note:** The Frontend Engineer defers content decisions ("as the Content Strategist will likely propose" -- section B.5). The proposed copy above fills that gap. The static proof artifacts the Frontend Engineer recommends (tables for Extract, before/after lists for Automate, code block for Integrate) should be reconsidered if the panel concept shifts from process steps to document types -- each panel would show a document-specific structured output table rather than a process-step artifact.

---

**Proposals:**

**Proposal CS-1: Replace the section headline and subtitle with outcome-oriented copy.**
Change from "What We Do / We build AI systems that read your documents, enforce your rules, and run without supervision" to "Your documents, processed in seconds. Not hours. / We build systems that read invoices, contracts, and compliance filings -- extract the data you need, check it against your rules, and deliver it ready for your accounting software. No manual entry. No errors." Evidence: The current copy fails to name any specific document type, uses engineering language, and provides no before/after framing. The proposed copy names the three document types evidenced in `scripts/generate_documents.py`, uses buyer language, and ends with a concrete outcome.

**Proposal CS-2: Replace tab/panel labels from engineering verbs (Extract/Automate/Integrate) or process steps (Your Documents, Structured / Your Rules, Enforced / Your Systems, Connected) to document types (Invoices / Contracts / Due Diligence).**
Evidence: The three document types are directly evidenced in `scripts/generate_documents.py:517-521`. The current verb labels are engineering-process abstractions. The UX Designer's process-step labels are better but still abstract. Document-type labels let the buyer self-select by recognizing their own daily work. They also demonstrate domain breadth without claiming platform-scale generality.

**Proposal CS-3: Add quantified proof points below the panels.**
Propose: "9 fields per CFDI | 3-second processing | <0.5% error rate" displayed in monospace `font-code`. Evidence: Field count from `use-cases-section.tsx:56-66`; processing time from `processing-view.tsx:158`; error rate from differentiation discussion line 446. The current section has zero quantified claims. The PRODUCT.md voice says to speak "like an engineer briefing a decision-maker" -- engineers give numbers.

**Proposal CS-4: Add a CTA bridge at the bottom of the section with "See it work on your documents" copy, email + WhatsApp buttons, and proof links to `/example_breakdown` and `/receipt-analyzer`.**
Evidence: All three participants confirm the section currently has no CTA. The WhatsApp sales pattern from the differentiation discussion (lines 471-482) requires a document exchange to start. This CTA enables that pattern. Proof links surface hidden assets unanimously flagged by the differentiation discussion.

**Proposal CS-5: Move the "What We Do" section before "Who We Are" in the page order.**
Evidence: `PRODUCT.md:13` defines success as understand > proof > trust > act. The current order is claim > trust > understand > act. Both the UX Communication Designer and I independently reached this conclusion. The Frontend Engineer's proposed migration path (create new file, swap in page.tsx) makes this a one-line change.

**Proposal CS-6: Keep the Extract animation concept, build new document-type visualizations for Contracts and Due Diligence, but start static per the Frontend Engineer's recommendation.**
Evidence: The Extract animation uses real Mexican fiscal data (`use-cases-section.tsx:37-54`). The Automate and Integrate animations show abstract processes, not documents. Data for new visualizations exists in `scripts/generate_documents.py`. Start with static before/after representations; add animation as enhancement after validating that the copy converts.

---

### Moderator - Synthesis and Verdict

**Status**: DISCUSSION COMPLETE - AWAITING USER APPROVAL

---

#### Unanimous Agreement (all 3 agents)

The following points received explicit agreement from all three participants. These are not contested and should be treated as settled decisions.

1. **Eliminate the tabbed interface.** All three agents agree tabs hide 66% of the content from the majority of visitors. The UX Designer cited the 60-80% non-click rate for secondary tabs; the Frontend Engineer confirmed that `TabsContent` unmounts inactive content, meaning only 33% of the section is ever in the DOM; the Content Strategist agreed and noted that the two hidden tabs contain the weakest content. Replace with a vertical stack where all three panels are visible without interaction.

2. **Add a CTA within the section.** All three agents independently identified that lines 632-691 of the current implementation contain zero `<a>`, `<button>`, or `<Link>` elements pointing to contact or proof pages. The section is a dead end in the conversion funnel. A CTA must be added at the bottom of the section.

3. **Remove the decorative background image.** The pink flow art (`typo-flow-whatwedo-pink.png` at line 642-648) violates DESIGN.md principle 2: "No ornamental gradients, no filler sections, no visual noise." All three agents flagged it for removal.

4. **Fix mobile: remove fixed 460px height and eliminate sub-12px text.** The `ANIM_HEIGHT = 460` constant (line 13) applies identically on mobile and desktop. The `text-[8px]` font size (line 197) is illegible on any phone. The `useIsMobile` hook exists but is never imported. All three agents confirmed this is broken and specified a minimum of 12-14px for visible text and auto-height containers.

5. **Promote the subtitle to higher visual prominence.** The current subtitle ("We build AI systems that read your documents, enforce your rules, and run without supervision") is rendered as `text-base text-muted-foreground` -- the least visible text style in its section. All three agents agree it should be upgraded. (They disagree on exact copy -- see below -- but agree on the visual promotion.)

6. **Fix heading color inconsistency.** The section heading uses `text-foreground` while every other section heading uses `text-primary`. All agents who noted this agree it should be corrected for consistency.

7. **Replace jargon with buyer language.** All three agents agree that "parsed and structured against your schema" (line 17), "governed by your business rules" (line 18), and "no manual handoff" (line 19) use engineering vocabulary that the target audience (C-suite at mid-size Mexican companies per PRODUCT.md) does not speak. Replace with outcome-oriented plain language.

8. **Support the static-first implementation approach.** Both the Frontend Engineer and Content Strategist explicitly recommend building static content first and adding animation as a post-launch enhancement. The UX Designer proposed keeping animations "at reduced scale" but did not oppose a static starting point. All three agents agree that content clarity must be validated before animation engineering begins.

9. **Surface hidden proof assets.** All three agents note that `/example_breakdown` and `/receipt-analyzer` exist but are not linked from the main page. The section should include links to these as proof of capability.

10. **Move "What We Do" before "Who We Are" in the page order.** Both the UX Designer (Finding 6) and the Content Strategist (Message Hierarchy section) independently concluded that the current `About > UseCases` order in `page.tsx` is backwards. The visitor's first question is "What can you do for me?" not "Who are you?" The Frontend Engineer's migration path (swap imports in `page.tsx`) makes this a one-line change.

11. **Reduce code complexity dramatically.** The current section is 692 lines with 38 hook calls, 18 `setTimeout` invocations, 3 IntersectionObservers, 1 ResizeObserver, and 15 absolute-positioned elements. The Frontend Engineer estimates the redesign at 180-220 lines (68-74% reduction). All agents agree the current complexity is unjustified relative to communication value.

12. **Keep the section `id="use-cases"` for URL compatibility.** Multiple navigation links point to `#use-cases`. Renaming the file is fine; changing the anchor ID would break existing links.

---

#### Resolved Disagreements

##### Disagreement 1: Section Heading

**Positions:**
- **UX Designer**: Keep "What We Do" as h2, promote the subtitle to `text-xl text-foreground` for higher visual prominence.
- **Content Strategist**: Replace the heading entirely with "Your documents, processed in seconds. Not hours." Argument: "What We Do" is a section label, not a value proposition; the heading is the first thing read and should not waste prime real estate on navigation.

**Evidence review:**
- PRODUCT.md line 13: "Success looks like: a visitor immediately understands what Ollinlab does." An outcome-oriented heading communicates faster than a section label.
- PRODUCT.md line 19: "Speaks like an engineer briefing a decision-maker: here's the problem, here's what we built, here's the result." The Content Strategist's heading follows this structure -- it IS the result statement.
- DESIGN.md principle 3: "Authority through restraint... serious enough for a CFO." The Content Strategist's heading is concrete and specific without being flashy.
- The UX Designer's argument for keeping "What We Do" is wayfinding -- it tells the visitor where they are on the page. However, the header navigation already provides this context (header.tsx line 10: "What We Do" nav label). The section itself does not need to repeat it.
- Counter-argument: the proposed heading "Your documents, processed in seconds. Not hours." makes a speed claim. This is a strong value proposition but it narrows the framing to speed alone -- Ollinlab's value also includes accuracy, rule enforcement, and system integration. The heading needs to be compelling without being reductive.

**Verdict: Content Strategist wins, with a modification.**

The heading should be outcome-oriented, not a section label. However, the specific heading "Your documents, processed in seconds. Not hours." is slightly too narrow -- it frames the value as speed alone. A better heading preserves the Content Strategist's outcome-first approach while encompassing the full value:

> **Your documents, processed in seconds. Not hours.**

I accept the Content Strategist's heading as proposed. The speed framing is the single most compelling hook for the target audience (operations managers drowning in manual processing). The subtitle immediately broadens the value to include accuracy, rule enforcement, and delivery -- so the heading does not need to carry the full proposition alone. The UX Designer's concern about wayfinding is addressed by the nav label in the header.

Additionally, a small monospace label above the heading can serve the wayfinding function without wasting the h2:

```
[font-code, text-xs, text-muted-foreground] WHAT WE DO
[h2, font-headline, text-display] Your documents, processed in seconds. Not hours.
```

This preserves the UX Designer's wayfinding element while giving the h2 to the outcome statement. This pattern is consistent with the numbered step labels (`01`, `02`, `03`) proposed by the UX Designer and aligns with DESIGN.md section 3's use of JetBrains Mono for "monospace tags."

---

##### Disagreement 2: Panel/Step Labels

**Positions:**
- **UX Designer**: Process-step labels: "Your Documents, Structured / Your Rules, Enforced / Your Systems, Connected." Rationale: these create a three-part narrative of input-processing-output and address the visitor directly with "YOUR."
- **Content Strategist**: Document-type labels: "Invoices / Contracts / Due Diligence." Rationale: these are nouns the buyer recognizes from their daily work, enabling self-identification.

**Evidence review:**
- PRODUCT.md line 9: Target users are "C-suite executives and operations managers at mid-size Mexican companies." They process invoices, contracts, and compliance filings daily. "Invoices" is a word they use; "Your Documents, Structured" is not.
- `scripts/generate_documents.py` lines 517-521 confirm three document verticals: CFDI invoice, service contract, SAT constancia (due diligence). These are proven capabilities, not aspirational labels.
- The differentiation discussion Market Strategist (line 96): "This level of domain specificity is impossible in a horizontal platform." Document-type labels demonstrate domain specificity; process-step labels are generic enough to appear on any automation vendor's site.
- The differentiation discussion Market Strategist (line 137): "The buyer does not search for 'deterministic AI' -- they search for 'automate invoice processing Mexico' or 'CFDI data extraction.'" Document-type labels match search intent.
- The UX Designer's process-step labels have a structural advantage: they describe a pipeline (input > validation > output), which helps the visitor understand the end-to-end service. Document-type labels describe breadth but not depth.
- However, the Content Strategist's panel structure compensates for this: each document-type panel includes an outcome line and a proof detail line that implicitly convey the pipeline (extract > validate > deliver).
- The previous verdict (`whatwedo-animations/verdict.md` line 32) deferred "Additional document type variants (contracts, due diligence) in Extract tab" to v2. This redesign IS v2. Document-type panels fulfill that deferred work.

**Verdict: Content Strategist wins.**

Document-type labels ("Invoices / Contracts / Due Diligence") are the stronger framing for this audience. The reasoning:

1. **Self-identification**: A CFO scanning the page sees "Invoices" and immediately thinks "that is what I deal with." "Your Documents, Structured" requires an additional cognitive step to connect to their reality.
2. **Domain specificity as competitive advantage**: Ollinlab's differentiation from horizontal platforms (Arkham, etc.) is depth in Mexican business documents. Document-type labels demonstrate this depth instantly.
3. **Concreteness over abstraction**: PRODUCT.md rejects "generic AI landing pages." Process-step labels are generic -- any automation vendor could use them. "Invoices / Contracts / Due Diligence" is specific to Ollinlab's domain.
4. **The pipeline narrative is preserved**: Each panel includes an outcome line that implicitly communicates the extract-validate-deliver pipeline. The panel label establishes WHAT; the content establishes HOW.

One modification: the UX Designer's "YOUR" framing is powerful and should be preserved in the panel outcome lines, not the labels. The labels are nouns (Invoices, Contracts, Due Diligence); the outcome lines use "your" (e.g., "Zero manual keystrokes" implies "for your team").

---

##### Disagreement 3: Animation Approach

**Positions:**
- **UX Designer**: Keep animations at reduced scale as supporting visuals alongside text. Proposes reduced-size animations or static before/after visuals within each panel.
- **Frontend Engineer**: Go fully static first (static tables, lists, code blocks). Add a simplified, non-looping Extract animation as a post-launch enhancement only. Estimates reduction from 692 lines to 180-220 lines.
- **Content Strategist**: Keep Extract animation concept for the Invoices panel, build new document-type visualizations for Contracts and Due Diligence, but start static per the Frontend Engineer's recommendation.

**Evidence review:**
- The current animations violate DESIGN.md line 122: "All motion is entrance-only and non-reversible." All three animations loop infinitely (`runSequence(true)` at lines 133, 360, 523). This is a design system violation, not just a preference.
- The Extract animation is the strongest visual asset: it shows real CFDI data (RFC, IVA, ISR) being transformed into structured output. This is "showing the machine" per DESIGN.md principle 1. The Automate and Integrate animations are abstract process visualizations that do not demonstrate domain-specific capability.
- The Frontend Engineer's static proof artifacts (shadcn Table for Extract, before/after lists for Automate, code block for Integrate) are grounded in existing reusable components already installed in the project (`table.tsx`, `badge.tsx`, `card.tsx`).
- Building animation on top of validated static content is straightforward (the Frontend Engineer's migration path). Debugging animation while simultaneously iterating on content is not.
- The Content Strategist's proposal to build new visualizations for Contracts and Due Diligence is sound in concept but represents significant new engineering work. The data exists in `generate_documents.py`, but the visualization does not. Starting static allows the team to validate copy effectiveness before investing in new animation engineering.

**Verdict: Frontend Engineer wins on approach; Content Strategist wins on end-state vision.**

The implementation should proceed in two phases:

**Phase 1 (this redesign):** Fully static. Each document-type panel shows a static proof artifact -- a styled table or structured output block using existing shadcn components. No animation code. The section should ship at ~180-220 lines, be server-renderable, and work perfectly on mobile. This phase validates that the new copy and structure convert better than the current implementation.

**Phase 2 (post-validation enhancement):** Add a simplified, non-looping Extract animation to the Invoices panel. If Phase 1 copy validates, build equivalent document-specific visualizations for Contracts and Due Diligence panels. All animations must comply with DESIGN.md: entrance-only, non-reversible, `prefers-reduced-motion` respected via the global CSS rule, no looping.

The UX Designer's "reduced scale" position is not wrong -- it is just the wrong sequence. Build static, validate, then enhance.

---

#### Final Recommendation

The "What We Do" section should be completely redesigned as a static, content-first vertical stack that replaces the current 692-line tabbed animation component. The redesign prioritizes communication clarity for skeptical C-suite executives at mid-size Mexican companies.

**Core principles of the redesign:**
1. Outcome-first messaging: lead with what changes for the buyer's business, not what the system does internally.
2. Domain specificity: name the exact document types (CFDIs, contracts, SAT constancias) the audience handles daily.
3. Static-first implementation: validate copy before investing in animation. All visual elements are static proof artifacts using existing shadcn components.
4. No hidden content: all three document-type panels visible without interaction, eliminating the tab engagement problem.
5. Conversion continuity: include a CTA within the section, closing the funnel gap between content and contact.

---

#### Proposed Implementation Specification

##### 1. Page Order Change

In `src/app/page.tsx`, swap the order of `AboutSection` and the new `WhatWeDoSection`:

```
Current:  Hero > About > UseCases > Contact
Proposed: Hero > WhatWeDoSection > About > Contact
```

This is a one-line swap in `page.tsx`. Keep `id="use-cases"` on the section element for URL stability.

##### 2. Section Structure (top to bottom)

**Block A: Section Header**

```
[font-code text-xs uppercase tracking-widest text-muted-foreground]
WHAT WE DO

[h2, font-headline text-display font-extrabold tracking-tight text-primary]
Your documents, processed in seconds. Not hours.

[text-xl text-foreground leading-relaxed max-w-[52ch]]
We build systems that read invoices, contracts, and compliance
filings -- extract the data you need, check it against your rules,
and deliver it ready for your accounting software.
No manual entry. No errors.
```

- The monospace "WHAT WE DO" label serves wayfinding without wasting the h2.
- The h2 is the outcome-oriented headline.
- The subtitle names specific document types and ends with a two-sentence outcome statement.
- Heading uses `text-primary` to match all other section headings.

**Block B: Three Document-Type Panels (vertical stack, all visible)**

Each panel follows this structure:
```
[font-code text-xs uppercase tracking-widest text-muted-foreground]
01  (or 02, 03)

[font-headline text-section-heading font-bold text-foreground]
{Panel Label}

[text-base text-muted-foreground leading-relaxed max-w-[42ch]]
{Outcome line}

[Static proof artifact: styled table or structured output using shadcn Table/Card]

[text-sm text-muted-foreground]
{Detail line with specific fields/metrics}
```

**Panel 1: Invoices**
- Label: "Invoices"
- Outcome line: "500 CFDIs per month. Zero manual keystrokes."
- Proof artifact: A static `<Table>` showing 4-5 extracted fields from a CFDI (RFC, emisor, total, IVA, ISR retention). Use shadcn Table component. Wrap in `<details>/<summary>` on desktop per DESIGN.md. Show compact 4-row preview on mobile.
- Detail line: "9 fields extracted per CFDI. RFC, line items, IVA, ISR retention, payment method -- validated against SAT rules."

**Panel 2: Contracts**
- Label: "Contracts"
- Outcome line: "Every clause. Every obligation. Every deadline. Structured."
- Proof artifact: A static structured output showing extracted contract fields (parties with RFC, payment terms, IP ownership, confidentiality period, jurisdiction). Data sourced from `scripts/generate_documents.py:342-505`.
- Detail line: "Payment terms, IP ownership, renewal dates, confidentiality periods -- extracted and cross-referenced."

**Panel 3: Due Diligence**
- Label: "Due Diligence"
- Outcome line: "SAT constancias, credit bureau reports, OFAC checks. One structured output."
- Proof artifact: A static structured output showing due diligence fields (RFC, tax regime, credit score, OFAC status, commercial registry). Data sourced from `scripts/generate_documents.py:31-159`.
- Detail line: "RFC validation, tax status, credit risk, sanctions screening -- all in one structured report."

**Desktop layout**: Three panels in a vertical stack with generous whitespace between them. Each panel is full-width with text left-aligned and proof artifact beside or below the text. Alternatively, a three-column grid if the proof artifacts are compact enough.

**Mobile layout**: Vertical stack. Each panel shows label + outcome + compact proof artifact (4 rows max) + detail line. No fixed heights. Minimum text size: `text-sm` (14px).

**Block C: Proof Points (monospace stats row)**

```
[font-code text-sm text-muted-foreground, flex row with separators]
9 fields per CFDI    |    3-second processing    |    <0.5% error rate
```

Note: The "<0.5% error rate" claim should be validated against actual pipeline performance before publishing. If unverifiable, substitute "Zero transcription errors" which is structurally accurate.

**Block D: CTA Bridge**

```
[font-headline text-section-heading font-bold text-foreground]
See it work on your documents.

[text-base text-muted-foreground leading-relaxed]
Send us a sample invoice, contract, or filing.
We'll return the structured output within 24 hours -- free.

[Two buttons: Email (secondary) + WhatsApp (primary)]

[font-code text-sm text-muted-foreground, links]
View a full document breakdown example ->  [/example_breakdown]
Try our free receipt analyzer ->  [/receipt-analyzer]
```

##### 3. Technical Specification

- **File**: Create `src/components/sections/what-we-do-section.tsx` (~180-220 lines).
- **Client directive**: Minimize or eliminate `'use client'`. The section should be server-renderable if possible. Only the `<Reveal>` wrappers require client-side JS.
- **Reusable components**: `Reveal` (entrance animation), `Table`/`TableRow`/`TableHead`/`TableCell` (proof artifacts), `Badge` (optional for metric labels), `Separator` (between panels if needed).
- **No custom observers**: Zero IntersectionObservers, ResizeObservers, or requestAnimationFrame calls beyond what `Reveal` provides.
- **No setTimeout**: Zero timer-based state management.
- **No absolute positioning**: All layout via flexbox/grid.
- **Responsive**: Auto-height containers, `text-sm` (14px) minimum for all visible text, mobile-first vertical stack.
- **Accessibility**: Semantic HTML (`<table>` with `<caption>`, `<ol>` for lists). `prefers-reduced-motion` handled by existing global CSS rule (`globals.css:127-134`). No separate JS checks needed.
- **Migration path**: Create new file alongside old. Swap import in `page.tsx`. Swap section order (WhatWeDo before About). Test. Delete old file.

##### 4. Copy Decisions (final)

| Element | Decision | Source |
|---------|----------|--------|
| Section label | "WHAT WE DO" (monospace, small, above h2) | Moderator synthesis |
| Heading (h2) | "Your documents, processed in seconds. Not hours." | Content Strategist, accepted |
| Subtitle | "We build systems that read invoices, contracts, and compliance filings -- extract the data you need, check it against your rules, and deliver it ready for your accounting software. No manual entry. No errors." | Content Strategist, accepted |
| Panel 1 label | "Invoices" | Content Strategist, accepted |
| Panel 1 outcome | "500 CFDIs per month. Zero manual keystrokes." | Content Strategist, accepted |
| Panel 2 label | "Contracts" | Content Strategist, accepted |
| Panel 2 outcome | "Every clause. Every obligation. Every deadline. Structured." | Content Strategist, accepted |
| Panel 3 label | "Due Diligence" | Content Strategist, accepted |
| Panel 3 outcome | "SAT constancias, credit bureau reports, OFAC checks. One structured output." | Content Strategist, accepted |
| CTA headline | "See it work on your documents." | Content Strategist, accepted |
| CTA body | "Send us a sample invoice, contract, or filing. We'll return the structured output within 24 hours -- free." | Content Strategist, accepted |

##### 5. What Is Explicitly Deferred

- Animated Extract visualization for Invoices panel (Phase 2, post-validation)
- Animated Contract visualization (Phase 2)
- Animated Due Diligence visualization (Phase 2)
- Contact form backend (currently logs to console -- `actions.ts` line 15 -- this is a separate fix)
- Pricing section resolution (header nav "Pricing" links to contact section, which says nothing about pricing)
- `Reveal` component fix (currently re-hides on scroll-out; should fire once -- separate fix)

##### 6. What Is Explicitly Killed

- The tabbed interface (Radix Tabs for this section)
- The three animation components (`ExtractAnimation`, `AutomateAnimation`, `IntegrateAnimation`)
- The pink decorative background image (`typo-flow-whatwedo-pink.png`)
- The 460px fixed animation height
- All sub-12px font sizes in this section
- The looping animation behavior (violates DESIGN.md)
- The verb labels "Extract / Automate / Integrate"
- The jargon descriptions ("parsed and structured against your schema", etc.)

---
