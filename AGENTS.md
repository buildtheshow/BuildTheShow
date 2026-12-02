# Build The Show UI rules

## Brand colours

- Use the exact assigned brand colour for enabled visibility switch tracks. Do not tint or darken the track.
- Use the existing Build The Show palette and assigned role colours for branded UI.
- When a card, key, or other surface represents a role type, use that role type’s current assigned colour. Use the role card’s colour mapping as the source of truth. Changing an assignment or substituting another palette colour requires an explicit request.
- When asked to put a role and its definition in a coloured box, fill the entire box with the assigned colour and use white text for both the heading and the definition.
- Use the exact approved brand colour for solid fills, including cards, tiles, and headers. Use white text on those fills.
- Reserve darker shades exclusively for shading. Never substitute a darker shade for an assigned colour on a fill, control, border, focus indicator, icon, or text, including for contrast.

## Production page headers

- At the top of a production page, the upper edge of the primary page header must sit exactly 28 CSS pixels from the top of the viewport, on desktop and mobile.
- Use `--bts-production-header-top` in `ASSETS/styles/production-page-layout.css`. The page shell owns this offset. Nested panels must start at the shell’s content edge.
- Floating badges and status controls must sit outside the page flow and leave the title readable and the navigation usable.
- Run `npm --prefix tests/account-security run test:production-layout` after changing production layout, headers, status controls, or the routes that load them.

## Time display

- Display every time as `h:mmam` or `h:mmpm` in lowercase, with no space before `am` or `pm` (for example, `9:00am`).
- Display a time range as `h:mmam - h:mmpm`, using a spaced hyphen (for example, `9:00am - 6:00pm`).
- Do not use locale-generated time strings, uppercase meridiems, `a.m.` / `p.m.`, en dashes, or “to” between displayed times.
- Use the shared `BTSFormatTime` and `BTSFormatTimeRange` helpers for display output. Preserve the source time and timezone semantics when formatting.
- Native time input controls may retain the browser's native editor; all surrounding labels, summaries, cards, and rendered values must follow this rule.

## Icon consistency

- Reuse existing Build The Show artwork when a matching icon is available.
- Place standalone icons directly on the surrounding surface. Never add a box, border, or separate background behind an icon.
- Keep icons used together consistent in apparent size, alignment, and visual weight. Start with a shared stroke weight for outline icons at the same display size.
- Check icons next to one another at the sizes they actually render. Small outline icons may need thicker strokes for legibility. Solid or visually dense artwork may need to render slightly smaller to look balanced alongside outline artwork.
- Preserve each icon's proportions and recognizable shape. Keep larger icons visually proportional to their role and verify the balance at both desktop and mobile sizes when the layout changes.

## Audition card colours

- Use the audition's assigned colour for accents inside the card, including controls, borders, and focus indicators. Reserve darker shades for shading only.
- Use the referenced audition's colour when showing its overlaps or breaks on another card.

## Slash spacing

- In user-facing copy, write slashes with no spaces on either side, as in `before/after`.

## Oxford commas

- In user-facing copy and documentation, use the Oxford comma in lists of three or more items, before the final "and" or "or". For example, write "acting, singing, and dancing."
