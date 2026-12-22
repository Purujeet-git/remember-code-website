# Design spec: infrastructure product landing page

Inspired by the structure of monolayer.dev. Use your own name, copy, logo and graphics.
Colors and type below are a proposal, not measured from the reference site.

## Goal
Explain a complex developer product in one scroll and get sign-ups.
Audience: developers, founders and engineering leads.

## Voice
- Short, declarative sentences. Calm and confident, no hype words.
- Lowercase brand name and section headings.
- Frame it as problem, then shift, then mechanism, then proof, then price.

## Tokens
| Token | Value | Use |
|---|---|---|
| --bg | #EEF0F2 | page |
| --surface | #FFFFFF | diagram nodes, pricing |
| --ink | #10141C | text |
| --muted | #5A6270 | secondary text |
| --line | #C9CED6 | 1px rules |
| --signal | #2446E8 | primary button, active diagram path |

Dark mode: bg #10141C, surface #1A202B, ink #EEF0F2, muted #9AA3B2, line #2E3644, signal #7C93FF.
Button text is --surface in both modes.

Type: Instrument Sans (headings, body); IBM Plex Mono (commands and diagram data only).
Scale: 14 / 17 / 22 / 32 / clamp(40px, 6vw, 76px). Body line-height 1.55, headings 1.05.
Spacing: 8px base. Section padding clamp(72px, 10vw, 160px).
Radius: 2px. No drop shadows or gradient washes.

## Layout
12 columns, 1200px max, left aligned. Sections divided by 1px lines.

    [logo]   problem  system  how it works  pricing      [log in] [sign up]
    Big one-sentence thesis ..................
    two short proof points            [primary CTA]

## Page sections, in order
1. **Nav:** logo, 4 anchor links, docs, log in, sign up. Collapses to a menu under 768px.
2. **Hero:** one large sentence saying what the product changes, two short facts, one CTA.
3. **The problem:** two large paragraphs. What is broken today, then your answer.
4. **The system (signature element):** five connected nodes: intent, logic, validation, live, feedback. A line loops from feedback back to intent. Each node has a one-sentence explanation.
5. **Setup:** three numbered steps (connect cloud, connect repo, push). Numbers are used because order matters.
6. **Before and after:** five verbs (create, commit, connect, operate, scale), each with one line.
7. **Pricing:** two plans side by side, same rows in the same order, add-on costs underneath.
8. **Founder quote:** one quote with names. Only a real one.
9. **Footer:** nav repeat, news, social, email with copy button, terms, privacy.

## Motion
- Only the system diagram moves: the active node advances as the reader scrolls or clicks.
- With prefers-reduced-motion, show every node and description at once.

## Responsive and accessibility
- Under 768px the diagram becomes a vertical list and pricing stacks.
- WCAG AA contrast, visible focus rings, 44px tap targets, one h1, semantic landmarks.
- The diagram must be readable as an ordered list without JavaScript.