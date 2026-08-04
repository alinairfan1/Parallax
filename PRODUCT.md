# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary users are social media creators, general casual users, and designers/freelancers using the tool as a fast utility. They land on the product to quickly produce an edited image — most commonly the "text behind subject" effect, but also logo/shape placement, background removal, or basic image tuning — and export it, without creating an account.

## Product Purpose

Parallax is a free, browser-based photo editor for placing text, shapes, logos, or duplicated ("clone") elements behind objects in a photo, using AI background removal to separate foreground from background. It also offers image tuning (brightness/contrast/saturation/blur/shadow, adjustable separately for foreground and background) and export. Success is a user going from "I have a photo" to "I have my edited image exported" in one uninterrupted session, with no signup step in the way.

## Positioning

Confirmed edges to lean into: it's free with no signup (upload straight to export, no account/paywall friction), and it's fast — editing happens in-browser (client-side canvas) so it feels instant rather than waiting on a heavy hosted app. Whether it should also position as "focused/single-purpose" versus a broader all-in-one suite is undecided; treat this as open for the design research phase to resolve rather than a confirmed claim.

## Operating Context

- No user accounts. Sessions are anonymous, secured via CSRF token exchange and a Cloudflare Turnstile bot-check.
- Flow: land on the marketing page → upload image(s) → land in the editor workspace with those files already loaded → pick a tool (text, clone, shape, logo, tune, background removal) → export.
- Background removal is AI-driven via an external API call, not purely client-side.
- Must work on both desktop and mobile web; mobile is a distinct interaction context, not just a shrunk desktop layout.

## Capabilities and Constraints

- Tools: add/edit text behind the subject; add draggable "clone" duplicates of the foreground; add shapes; add logos/images; tune image (brightness, contrast, saturation, fade, blur, shadow — separately for foreground and background layers); AI background removal.
- Supports multiple uploaded images in one session (a queue/list of files to edit).
- Undo/redo history, zoom, and multi-format export are existing capabilities that must keep working.
- Undecided/open: whether edited images or sessions are persisted server-side beyond the active session, and whether any monetization (ads, future paid tier) is planned — none exists today.

## Brand Commitments

Product name is "Parallax." No other binding brand identity (logo system, voice, color commitments) has been confirmed — the visual identity is open for the redesign to establish.

## Evidence on Hand

None. There are no real user counts, testimonials, press mentions, or benchmark numbers. The current landing page displays placeholder stats ("10K+ Images Created," "99% Accuracy," a 5-star rating) that are **not real data** — future work must not carry these forward as if they were factual claims.

## Product Principles

1. Zero friction: no signup or login anywhere in the core flow — upload to export in one session.
2. Speed as a felt experience: in-browser editing should feel instant, not like waiting on a hosted app.
3. Works everywhere: desktop and mobile web both need to be first-class, with interaction patterns appropriate to each.
4. Earn trust honestly: no fabricated social proof, stats, or testimonials — credibility comes from the product experience itself.

## Accessibility & Inclusion

No product-specific accessibility requirement has been established yet; standard web accessibility practice applies by default.
