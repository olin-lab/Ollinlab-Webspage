---
version: 1
name: Ollinlab
creative_north_star: "The Precision Instrument"
register: brand
palette:
  engineering-black: "hsl(240 10% 9%)"
  off-white: "hsl(0 0% 99%)"
  structural-violet: "hsl(258 30% 35%)"
  muted-steel: "hsl(240 5% 40%)"
  surface-grey: "hsl(240 5% 96%)"
  border-line: "hsl(240 6% 90%)"
  viewport-bg: "hsl(240 10% 6%)"
  viewport-panel: "hsl(240 10% 9%)"
  viewport-grid: "hsl(240 10% 14% / 0.35)"
  viewport-border: "hsl(240 10% 18%)"
  viewport-text: "hsl(240 5% 45%)"
  viewport-text-mid: "hsl(240 5% 62%)"
  viewport-text-bright: "hsl(0 0% 88%)"
  viewport-accent: "hsl(258 50% 62%)"
  viewport-accent-dim: "hsl(258 30% 35%)"
  viewport-success: "hsl(160 50% 50%)"
  viewport-danger: "hsl(0 55% 55%)"
fonts:
  body: "Sora"
  headline: "Sora"
  brand: "Archivo"
  code: "JetBrains Mono"
radius: "0.375rem"
---

# 1. Personality & Tone

Ollinlab presents as a precision instrument: calibrated, intentional, functional beauty. The interface communicates engineering authority without decoration. Every element feels load-bearing, not ornamental.

**Voice:** Direct, spare, technical. Sentences are short. Jargon is used precisely, never to impress. The tone says "we built this to work" rather than "look what we can do."

**Anti-references:** Canva-presentation aesthetics, generic AI landing pages, SaaS cream/beige palettes, neon-on-dark crypto vibes, overstuffed enterprise dashboards, gradient text, glassmorphism, hero-metric templates, identical card grids.

**Guiding tension:** Authority vs. approachability. The site must feel like it was built by mathematicians (it was) without alienating ops managers who evaluate vendors. Precision earns trust; austerity repels.

# 2. Color System

Strategy: **Restrained** on page surfaces. Tinted neutrals with a single accent at less than 10% surface area. The dark viewport is a self-contained contrast zone that uses the accent more freely.

| Role | Token | HSL | Usage |
|---|---|---|---|
| Primary / Text | `--primary` | `240 10% 9%` | Headings, body text, CTA buttons, all primary actions |
| Background | `--background` | `0 0% 99%` | Page background; not pure white, slightly warm |
| Accent | `--accent` | `258 30% 35%` | Ring focus states, chart-1, sidebar accent; desaturated violet |
| Muted text | `--muted-foreground` | `240 5% 40%` | Secondary copy, labels, timestamps |
| Surface | `--muted` / `--secondary` | `240 5% 96%` | Section backgrounds (contact), card fills |
| Border | `--border` | `240 6% 90%` | Dividers, input borders, tag outlines |

All neutrals carry a slight blue-grey tint (hue 240, chroma 5-10%). No pure black, no pure white.

Dark mode mirrors the structure with inverted lightness. Accent shifts to `258 35% 55%` for sufficient contrast on dark surfaces.

## Dark Viewport Palette

The What We Do section uses a self-contained dark viewport with its own color system. This creates a "window into the machine" effect against the light page.

| Role | Token | Value | Usage |
|---|---|---|---|
| Background | `VP.bg` | `hsl(240 10% 6%)` | Viewport background |
| Panel | `VP.bgPanel` | `hsl(240 10% 9%)` | Inner panels (table chrome) |
| Grid | `VP.grid` | `hsl(240 10% 14% / 0.35)` | 32px grid overlay |
| Border | `VP.border` | `hsl(240 10% 18%)` | Internal dividers, status bar border |
| Text dim | `VP.text` | `hsl(240 5% 45%)` | Status bar text, secondary labels |
| Text mid | `VP.textMid` | `hsl(240 5% 62%)` | Process step labels, narration text |
| Text bright | `VP.textBright` | `hsl(0 0% 88%)` | Graph node labels, extracted values |
| Accent | `VP.accent` | `hsl(258 50% 62%)` | Highlights, scan-line, particles, glow |
| Accent dim | `VP.accentDim` | `hsl(258 30% 35%)` | Corner brackets |
| Success | `VP.success` | `hsl(160 50% 50%)` | Status bar indicator (active) |
| Danger | `VP.danger` | `hsl(0 55% 55%)` | Recording indicator pulse |

# 3. Typography

Three-font system. Each font has one job.

| Family | Token | Role | Weights |
|---|---|---|---|
| Sora | `font-body`, `font-headline` | Body copy and all headings | 300, 400, 500, 600, 700 |
| Archivo | `font-brand` | Brand wordmark "Ollinlab" only | 600, 700, 800, 900 |
| JetBrains Mono | `font-code` | Code snippets, data labels, monospace tags, viewport text | 400, 500 |

**Fluid scale** (viewport-responsive, no breakpoint jumps):

| Class | Size | Line height | Letter spacing |
|---|---|---|---|
| `.text-display` | `clamp(2.5rem, 1.5rem + 4vw, 4.5rem)` | 1.05 | -0.03em |
| `.text-section-heading` | `clamp(1.5rem, 1rem + 2vw, 2.25rem)` | 1.15 | -0.02em |
| Body | `1rem` (Tailwind default) | 1.625 (`leading-relaxed`) | normal |
| Tags / labels | `text-xs` | default | normal |
| Viewport text | `text-[9px]` to `text-[11px]` | relaxed | `0.15em` (status), `wider` (labels) |

Headings use `text-wrap: balance`. Body line length capped at `max-w-[52ch]` on hero, `max-w-xl` on contact.

# 4. Layout & Spacing

**Grid:** No persistent grid. Container is `container mx-auto px-4` with `max-w-screen-2xl`. Content is left-aligned by default, never centered-stack.

**Rhythmic spacing** (no uniform padding):

| Section | Top/Bottom padding |
|---|---|
| Hero | `py-24 md:py-32 lg:py-40` |
| Use Cases | `pt-8 md:pt-12 pb-0` |
| About | `pt-20 md:pt-28 pb-8 md:pb-12` |
| Contact | `py-20 md:py-32` |

**Separators** vary by section to avoid monotony:
- Hero to Use Cases: whitespace only
- Use Cases to About: minimal gap (About bottom padding reduced)
- About to Contact: background color shift (`bg-muted/30`)
- Contact to Footer: `border-t`

**Header:** Sticky, `h-14`, backdrop blur. Logo at 28px.

# 5. Components

Philosophy: **Structural and minimal.** Buttons, tables, tags feel load-bearing, not decorative.

**Buttons:**
- Primary CTA: `bg-primary text-primary-foreground` (near-black on off-white). Used for "Get a Free Diagnosis," "Contact," email link.
- Secondary: `variant="outline"` with default border. Used for phone/WhatsApp link.
- Size: `size="lg"` for section CTAs, `size="sm"` for header nav.
- Border radius: `0.375rem` globally via `--radius`.

**Tags** (About section disciplines):
- `font-code text-xs px-3 py-1.5 rounded border border-border text-muted-foreground`
- Flex-wrap layout, no grid.

**Reveal animation:**
- IntersectionObserver fires once (unobserves after first intersection).
- Transform: `translateY(24px)` to `translateY(0)` + opacity `0` to `1`.
- Duration: `0.7s`, easing: `cubic-bezier(0.25, 1, 0.5, 1)` (ease-out-quart).

**Hero stagger:**
- Four elements fade in with 100ms delay increments.
- Opacity only (no translateY) to keep entry subtle.
- CSS classes: `animation-delay-100` through `animation-delay-300`.

## Dark Viewport (What We Do)

A self-contained dark panel (`520px` height) that houses the three-phase methodology animation. Designed to feel like a window into a running system.

**Structure:**
- Dark background with 32px grid overlay
- Corner brackets (accent-dim colored) at all four corners
- Ambient scan line (accent, 8% opacity) sweeping vertically on a slow loop
- Status bar at bottom (28px) with pulsing indicator and live status text
- Outer glow: `box-shadow: 0 0 0 1px VP.border, 0 4px 40px -10px hsl(258 30% 20% / 0.4)`

**Three auto-cycling phases** (13s per stage):
1. **Map** — Typewriter narrations (8ms/char) with blinking cursor and line numbers. Crossfades to SVG process graph with animated edge particles (`<animateMotion>`) and bottleneck glow rings (SVG `feGaussianBlur` filter).
2. **Optimize** — Process step list with scan-line sweep (requestAnimationFrame, ease-out cubic, 1.8s). Bottleneck rows highlighted with accent glow and "bottleneck" tag. Automated steps slide out right (`translateX(120%)`, expo easing) while remaining rows close gap.
3. **Build** — Document text with highlight extraction. SVG connector paths with glow filter draw from source to target positions. Values travel with exponential stagger (`i^2 * 15ms`). Table chrome uses dark panel styling.

**Tab controls** (above viewport, light-themed):
- Three buttons: `01 MAP`, `02 OPTIMIZE`, `03 BUILD`
- Active tab: larger text, semibold, accent-colored progress bar fill
- Clicking a tab resets the auto-cycle timer

# 6. Motion

Two motion systems coexist: page-level entrance animations and viewport-internal choreography.

## Page-level motion

All motion is entrance-only and non-reversible (elements stay visible after reveal).

| Token | Value | Usage |
|---|---|---|
| `fadeInUp` | `0.7s ease-out-quart` | Scroll-reveal sections via `<Reveal>` |
| `fadeIn` | `0.6s ease-out-quart` | Hero stagger elements |
| Stagger delay | `100ms` increments | Hero content cascade |

## Viewport motion

Complex choreographed animations inside the dark viewport.

| Token | Value | Usage |
|---|---|---|
| Primary easing | `cubic-bezier(0.25, 1, 0.5, 1)` | Most transitions (ease-out-quart) |
| Expo easing | `cubic-bezier(0.16, 1, 0.3, 1)` | Slide-out, node appearance, value travel |
| Crossfade | `1400ms` | Phase transitions within each animation |
| Slow crossfade | `2000ms` | Document-to-table layer swap |
| Typewriter | `8ms/char` | Map narration reveal |
| Scan-line | `1800ms` ease-out cubic | Optimize bottleneck identification |
| Edge particles | `2.5s` per loop, `0.4s` stagger | Graph data flow visualization |
| Cursor blink | `0.8s step-end` | Typewriter cursor |
| Status pulse | `2s ease-in-out` | Status bar indicator |
| Ambient scan | `8s ease-in-out` | Background scan line |

**CSS keyframes** (in `globals.css`):
- `cursorBlink` — typewriter cursor on/off
- `scanGlow` — bottleneck label pulse
- `viewportScan` — ambient scan line translateY sweep
- `statusPulse` — status bar indicator glow

Easing: exponential ease-out curves throughout. No bounce, no elastic, no spring.

`prefers-reduced-motion: reduce` collapses all animation/transition durations to `0.01ms`. Viewport animations skip to final state.

No CSS layout properties are animated (no width, height, top, left). Only `opacity` and `transform`.
