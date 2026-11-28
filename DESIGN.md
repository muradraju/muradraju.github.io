# Design system and handoff spec

Murad Hossen Raju, academic portfolio. Static HTML, CSS and JavaScript on GitHub Pages. All content comes from `data/content.json`.

## 1. Design principles

1. **Content is the design.** The headline states the research in one sentence. No decorative illustrations, particle effects or mock "cards".
2. **One real data graphic.** The only visual flourish is the thesis finding chart, and it shows actual results (55% and 67%). Nothing on the page is invented.
3. **Rules, not boxes.** Sections are separated by hairlines and a fixed label column, like a journal page. Boxes are used only for the CV button, the metric switch and the "show all" button.
4. **One accent, one highlight.** Cobalt marks things you can click or the key number. The lime highlighter appears only in the headline.
5. **One typeface.** Schibsted Grotesk in four weights does all the work.

## 2. Tokens

All tokens are CSS custom properties at the top of `css/style.css`.

### Colour

| Token | Value | Use | Contrast on white |
|---|---|---|---|
| `--paper` | #FFFFFF | Page background | |
| `--tint` | #F5F5F2 | Key finding band | |
| `--ink` | #101216 | Headings, primary text | 18.9:1 |
| `--ink-2` | #474C55 | Body and secondary text | 8.6:1 |
| `--ink-3` | #6B7079 | Dates, captions, labels | 4.9:1 |
| `--rule` | #E5E5E1 | Row dividers | |
| `--rule-strong` | #C9C9C4 | Button borders, link underlines | |
| `--accent` | #1D3FD1 | Links, focus ring, chart fill, status dot | 7.4:1 |
| `--accent-hover` | #142D9C | Link hover | 10.6:1 |
| `--mark` | #E3F27A | Headline highlight, summary bar (decorative, ink text sits on it) | |
| `--track` | #E3E3DE | Chart track | |

### Typography

Family: `Schibsted Grotesk`, fallback Helvetica Neue, Arial, system-ui.

| Token | Size | Weight | Line height | Use |
|---|---|---|---|---|
| `--fs-display` | 30 to 52px fluid | 400 (name 600) | 1.14 | Headline |
| `--fs-xl` | 24 to 34px fluid | 500 | 1.2 | Finding title, contact email |
| `--fs-lg` | 20px | 500 | 1.35 | Publication and writing titles, first About paragraph |
| `--fs-md` | 17px | 400 | 1.6 | Body |
| `--fs-sm` | 15px | 400 to 600 | 1.5 | Section labels, meta, lists |
| `--fs-xs` | 13px | 400 to 500 | 1.5 | Dates in compact lists, captions, chart scale |

Numbers in dates, counts and the chart use `font-variant-numeric: tabular-nums`.

### Spacing

4px base: `--s1` 4, `--s2` 8, `--s3` 12, `--s4` 16, `--s5` 24, `--s6` 32, `--s7` 48, `--s8` 64, `--s9` 96.

### Shape and motion

- `--radius` 2px everywhere. No pill shapes.
- `--fast` 150ms (hover), `--base` 250ms (bar border), `--slow` 600ms (chart fill). Easing `cubic-bezier(.2,.7,.2,1)`.
- `prefers-reduced-motion` turns all transitions off and shows the chart at its final value.

## 3. Layout

- Content width `--wrap` 1120px with fluid side gutters (20 to 40px).
- Every section is a two-column row: a 200px label column (sticky at 88px from the top on desktop) and a body column capped at 760px.
- The intro is a separate two-column grid: headline (fluid) and a 260px side column with the portrait and current positions.

| Breakpoint | Changes |
|---|---|
| over 960px | Default layout |
| 761 to 960px | Label column 160px, side column 200px |
| 760px and below | One column. Nav becomes a "Menu" button with a dropdown. Labels sit above content and stop being sticky. Portrait shrinks to 112px beside the position list. Finding figures go to a 2 by 2 grid. Date columns stack above their text. |

## 4. Components

| Component | Markup | States and behaviour |
|---|---|---|
| Top bar | `header.bar` | Gains a bottom rule after 4px of scroll. Active section link is underlined (IntersectionObserver). On mobile, Menu toggles `aria-expanded`; Escape closes it. |
| Headline | `h1.headline` | `*word*` in the JSON becomes `<mark>`. The name is bolded automatically. `text-wrap: balance`. |
| Text link | `a` | Underline in `--rule-strong`, turns solid on hover. External links get a 12px arrow icon and open in a new tab with `rel="noopener"`. |
| Section row | `section.row.grid` | Hidden automatically when its list in the JSON is empty; its nav link hides too. |
| Metric switch | `div.metric__tabs[role=tablist]` | Buttons with `role="tab"` and `aria-selected`. Left and right arrow keys move between tabs. Selected tab is ink on white text. |
| Metric bar | `div.metric__track` | Fill animates with `transform: scaleX(share/100)` over 600ms; the big number counts up at the same time. First animation starts when 40% of the chart is visible. Remainder label ("All other sources 45%") is computed as 100 minus share. |
| Publication | `li.pub` | Grouped into Published, Under review, Preprints, Conference, Other. Title links to the DOI. "Copy citation" copies an APA-style string and shows "Copied" for 1.5s. |
| Entry | `ol.entries > li` | Period column (168px) plus role, organisation and optional bullets or note. |
| News item | `ol.news > li` | Date column plus text, optional "Read" link and optional 4:3 photo (lazy loaded). Only `settings.newsLimit` items show until "Show all" is pressed. |

## 5. Content rules

- **Headline:** one sentence, under about 30 words, starts with the full name.
- **Status line:** optional, one line. Empty hides it.
- **Publication titles:** shown in full, never truncated.
- **Images:** the portrait is shown at a 4:5 ratio, in colour. Use at least 600 by 750px. News photos are shown at 4:3.
- **Empty states:** every section hides itself when empty. A missing portrait hides the figure. A failed `content.json` load shows a short message explaining how to run a local server.

## 6. Accessibility

- Skip link to `#main`.
- Focus order follows the page: bar, intro links, metric tabs, publication links, and so on. Visible 2px cobalt focus ring.
- Interactive targets are at least 40px tall (32px for inline text links in a wrapping row).
- The chart panel is `aria-live="polite"` so the new value is announced when the tab changes. The bar itself is `aria-hidden`; the number and source are real text.
- The portrait and news photos have alt text from the JSON.
- Text contrast is 4.9:1 or higher everywhere.
