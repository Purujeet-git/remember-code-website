---
name: infra-landing-page
description: Build or edit a developer-infrastructure landing page that follows design.md. Use for new sections, copy, the system diagram or pricing.
---

# Skill: build the landing page

## Before you start
Read design.md and agents.md. Ask for the product name, one-line value statement, steps and prices if missing.

## Workflow
1. Write all copy first in `content/site.ts`.
2. Set tokens from design.md as CSS variables.
3. Build static sections in page order, mobile first.
4. Add the system diagram last: semantic `<ol>` first, then SVG connectors, then interaction.
5. Check at 360, 768 and 1440px, in light and dark, with keyboard only and reduced motion.

## Copy patterns
- Hero: "[product] turns [input] into [outcome]."
- Problem: "[Easy part] is solved. [Hard part] is still manual."
- Step: verb + object, under 5 words, then one sentence.
- Button: says what happens ("Start free", "Read the docs").

## System diagram
- Data shape: `{ id, label, detail, description }[]`.
- One `activeIndex` state drives highlight and text.
- Use IntersectionObserver or click; never hijack scrolling.

## Done when
- [ ] No copied text, logo or artwork from the reference site
- [ ] No invented quotes, customers or metrics
- [ ] Lighthouse 95+ for performance and accessibility
- [ ] Works without JavaScript