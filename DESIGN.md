---
name: Parallax
description: A pre-press paste-up studio — rubylith masks, registration marks, and light-table paper for a browser-based photo editor.
colors:
  paper: "#F4F0E6"
  paper-light: "#FDFCF9"
  paper-deep: "#EAE3D2"
  ink: "#18130F"
  ink-muted: "#635646"
  ink-faint: "#9C8F7A"
  rubylith: "#D22C0F"
  rubylith-text: "#A8220C"
  registration-cyan: "#1E6FB8"
typography:
  display:
    fontFamily: "Fraunces Variable, Fraunces, Georgia, serif"
    fontSize: "clamp(2.5rem, 7vw, 4.5rem)"
    fontWeight: 600
    lineHeight: 1.05
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "Space Mono, ui-monospace, monospace"
    fontSize: "11px"
    fontWeight: 400
    letterSpacing: "0.12em"
rounded:
  none: "0px"
spacing:
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "48px"
components:
  button-primary:
    backgroundColor: "{colors.rubylith}"
    textColor: "{colors.paper-light}"
    rounded: "{rounded.none}"
    padding: "14px 28px"
  button-secondary:
    backgroundColor: "{colors.paper-light}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "14px 28px"
---

# Design System: Parallax

## Overview

**Creative North Star: "The Pre-Press Paste-Up Studio"**

Parallax's actual mechanism — cutting a subject out of a photo and staging text, shapes, or logos behind it — is exactly what print production has staged for a century: a rubylith mask hand-cut to isolate a shape, registration crosshairs and crop marks locking layers into alignment, halftone plates, light-table paper. This system builds the interface as that paste-up board, not as another dark, glowing "AI tool" console. It refuses the category's two defaults: the dark-navy/purple-gradient/glassmorphism "AI SaaS" look, and the pastel-bubbly rounded-everything "friendly creativity app" look.

The system is warm and matte where the category default is dark and glowing; hard-edged and structural where the default is soft and blurred; honest about being a tool (crop marks, registration tags, plate numbers) rather than performing magic with floating gradient orbs. Persuade surfaces (the landing page) run this world at full expressive register — bold serif display type, the rubylith mask motif front and center. Operate surfaces (the editor) dial the same system down to its restrained register: neutrals plus the rubylith accent reserved for primary actions and active/selected state, registration crosshairs repurposed as functional anchor and selection indicators.

**Key Characteristics:**
- Warm paper ground, near-black ink — never dark-mode-by-default, never gradient backgrounds.
- One vivid accent (rubylith red) used at page scale on Persuade surfaces, restrained to primary actions on Operate surfaces.
- Hard-edged offset "plate" shadows (stacked paper/film), never blurred glass or glow.
- A confident, expressive display serif (Fraunces) for headlines against a technical mono (Space Mono) for registration/plate labels, with a workhorse grotesk (Archivo) carrying UI and body text.
- Recurring print-production motifs used as functional grammar, not decoration: crop-mark corners, registration tags (`reg-tag`), halftone texture.

## Colors

Warm and matte: a paper ground and near-black ink carry almost everything; rubylith red is the one place color gets loud.

### Primary
- **Rubylith** (`#D22C0F`, token `rubylith`): the fill color for primary actions and the mask-swatch motif. Calibrated so paper-light text on top of it clears 4.5:1 contrast — this is the shade behind every filled button and the "behind" highlight swatch on the landing page.
- **Rubylith Text** (`#A8220C`, token `rubylith-text`): the same hue, darkened for use as text or an icon color directly on paper (hover states, registration-tag accents). Do not use the fill shade as text on paper — it falls under 4.5:1.

### Secondary
- **Registration Cyan** (`#1E6FB8`, token `registration-cyan`): the printer's second plate. Reserved for structural/secondary marks only (a crosshair, a secondary state indicator) — never a second competing accent at the scale rubylith operates at.

### Neutral
- **Paper** (`#F4F0E6`, token `paper`): the default page/section background — the light-table board.
- **Paper Light** (`#FDFCF9`, token `paper-light`): card and button-fill surfaces that sit on top of Paper, and the text color used on filled rubylith surfaces.
- **Paper Deep** (`#EAE3D2`, token `paper-deep`): recessed/track surfaces (scrollbar track, subtle section dividers).
- **Ink** (`#18130F`, token `ink`): primary text and all structural borders/rules.
- **Ink Muted** (`#635646`, token `ink-muted`): secondary/body text on Paper (6.3:1 contrast).
- **Ink Faint** (`#9C8F7A`, token `ink-faint`): tertiary/disabled text and placeholder content only.

### Named Rules
**The One Mask Rule.** Rubylith is the only saturated color at page scale. Registration cyan is structural seasoning, not a second brand color — if a screen needs a second accent, that is a sign the layout needs rethinking, not a second color.

## Typography

**Display Font:** Fraunces Variable (with Georgia, serif fallback)
**Body Font:** Archivo (with system-ui, sans-serif fallback)
**Label/Mono Font:** Space Mono (with ui-monospace fallback)

**Character:** Fraunces brings the expressive, slightly-editorial serif energy of a print headline; Archivo is the workhorse grotesk that keeps UI and body copy legible and quiet; Space Mono renders registration tags and plate labels like stenciled specs on a production board.

### Hierarchy
- **Display** (600 weight, `clamp(2.5rem, 7vw, 4.5rem)`, line-height 1.05, tracking -0.02em): hero and section headlines only. Fraunces.
- **Title** (600 weight, 1.25rem–1.875rem, Fraunces): card and section sub-headings (e.g. process-step titles).
- **Body** (400 weight, 1rem–1.125rem, line-height 1.6, Archivo): paragraph copy, max ~65ch measure.
- **UI label** (500–600 weight, 0.75rem–0.875rem, Archivo): buttons, nav links.
- **Registration label** (400 weight, 11px, uppercase, tracking 0.12em, Space Mono): the `reg-tag` component — plate numbers, trust tags ("Free", "No signup"), eyebrows.

### Named Rules
**The Two-Voice Rule.** Every screen speaks in exactly two type voices: Fraunces for what the visitor should feel, Archivo/Space Mono for what the visitor needs to do or read as data. A third display face is a system violation, not a variant.

## Layout

Content sits in a `max-w-7xl` centered container with generous side padding (`px-4` mobile / `px-6` desktop). Sections stack with clear boundary rules (`border-y-2 border-ink`) rather than soft gradient fades — a section change reads like turning to a new plate, not a blend. Grids collapse from multi-column (hero: 2-col, process steps: 4-col) to single/2-column stacks below `lg`/`sm` breakpoints respectively via Tailwind's default breakpoint scale. Spacing rhythm favors more space above a heading than below it.

## Elevation & Depth

No blurred shadows, no glassmorphism, no glow. Depth is conveyed by hard-edged, offset "plate" shadows that read as stacked sheets of paper or film, plus 2px structural borders in Ink.

### Shadow Vocabulary
- **plate** (`box-shadow: 3px 3px 0 0 #18130F`): the default resting state for cards and buttons.
- **plate-sm** (`box-shadow: 2px 2px 0 0 #18130F`): compact elements (logo mark, small buttons, pressed/active state).
- **plate-lg** (`box-shadow: 6px 6px 0 0 #18130F`): hover state — the element lifts, the offset grows.
- **plate-rubylith** (`box-shadow: 3px 3px 0 0 #F03A19`): reserved for rubylith-on-rubylith compositions where an ink shadow would disappear.

### Named Rules
**The No-Blur Rule.** No `box-shadow` in this system carries a blur radius. If it looks soft, it is not from this system — blur reads as the discarded glassmorphism world.

## Shapes

Square corners throughout (`rounded-none` / no radius) — the paste-up board has no soft edges. The one deliberate exception is fully circular/pill forms if a future component needs one (none currently exist); do not introduce intermediate radii (4px–16px "friendly rounded" corners) as a middle ground. Borders are 2px solid Ink on cards, buttons, and section dividers; 1–1.5px at `ink/15–30%` opacity for quieter internal dividers. Crop-mark corner brackets (`CropMarks` component, four 14px L-shaped marks) decorate cards that represent "a masked layer" specifically — not a generic card decoration, reserve it for that meaning.

## Components

Buttons and cards feel tactile and stamped: they sit flush at rest and lift on hover via the plate-shadow escalation, then press flat again on click.

### Buttons
- **Shape:** square corners, 2px Ink border, no radius.
- **Primary (`.btn-stamp`):** Rubylith fill, Paper Light text, `plate` shadow at rest.
- **Hover / Focus:** shifts -2px/-2px with `plate-lg` shadow (the element visibly lifts); rubylith focus ring (`outline: 2px solid #F03A19`) via global `:focus-visible`.
- **Active:** returns to 0/0 offset with `plate-sm` (the "stamp down" moment).
- **Secondary (`.btn-plate`):** identical geometry, Paper Light fill with Ink text instead of Rubylith fill.
- **Disabled:** Paper Deep fill, Ink Faint text, `ink/20%` border, no shadow, no hover response.

### Cards / Containers
- **Corner Style:** square (no radius).
- **Background:** Paper Light on Paper or Paper 100 sections.
- **Shadow Strategy:** `plate` at rest (see Elevation & Depth); cards do not escalate shadow on hover unless they are also a button.
- **Border:** 2px solid Ink.
- **Internal Padding:** 20–24px (`p-5`/`p-6`).

### Registration Tag (signature component)
A small mono, uppercase, tracked label (`.reg-tag`) used for plate numbers ("MASK 01"), trust markers ("Free", "No signup"), and section eyebrows. Optionally prefixed with a `⊕` glyph in Rubylith Text. This is the system's signature micro-component — it is what makes a screen legible as "this system" even with all imagery removed.

### Navigation
Sticky header, Paper Light at 95% opacity with backdrop blur, 2px Ink bottom border. Links are Space-Mono-adjacent styling (`font-mono text-xs uppercase tracking-[0.1em]`) in Ink Muted, Rubylith Text on hover. Mobile collapses to a hamburger revealing a full-width dropdown panel in the same border/background language, not a full-screen takeover modal.

## Do's and Don'ts

### Do:
- **Do** use Rubylith at page scale on Persuade surfaces (landing page) and restrict it to primary actions plus selection/active state on Operate surfaces (the editor).
- **Do** use `plate`/`plate-sm`/`plate-lg` hard offset shadows for all elevation; escalate the offset on hover, return to `plate-sm` on active/press.
- **Do** reserve Fraunces for headlines and Space Mono for registration/plate labels; everything else is Archivo.
- **Do** use the `reg-tag` component for trust markers and step/plate numbering instead of inventing a new eyebrow style per section.

### Don't:
- **Don't** use gradient text, gradient backgrounds, or glassmorphism (backdrop-blur-as-decoration, translucent bordered panels) anywhere — that vocabulary belongs to the discarded world.
- **Don't** add border-radius as a "friendlier" middle ground. This system is square-cornered; a rounded card or button is a system violation, not a style choice.
- **Don't** use `rubylith` (the fill shade, `#D22C0F`) as text color directly on Paper — use `rubylith-text` (`#A8220C`) instead; the fill shade does not clear 4.5:1 as text.
- **Don't** introduce a second saturated accent color alongside Rubylith. Registration Cyan is structural seasoning only (see The One Mask Rule).
- **Don't** apply an eyebrow/reg-tag to every section indiscriminately — it is a signature device, not universal section grammar.
