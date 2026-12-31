# Anchormind Design System (Hallmark · Wayfind)

Locked multi-page design specification for `www.anchormind.com` (`anchormind.github.io`).

- **Theme:** Wayfind (dealt 1/3, seed `salt-lake-city-software-47fe·9433a82c·2026-12-31·r0`, colourway `platform`)
- **Genre:** `modern-minimal`
- **Draw:** `b4664b` (`Workbench` · `Poster` hero · `slab` nav · `mast` footer · job `hire`)
- **Palette (OKLCH, `css/tokens.css`):**
  - Paper: `--color-paper` (`oklch(95.5% 0.006 250)`), `--color-paper-2` (`oklch(91% 0.009 250)`), `--color-paper-3` (`oklch(99.5% 0.005 250)`)
  - Ink: `--color-ink` (`oklch(16% 0.014 262)`), `--color-ink-2` (`oklch(29% 0.014 262)`), `--color-muted` (`oklch(47% 0.016 260)`)
  - Rules: `--color-rule` (`oklch(80% 0.011 250)`), `--color-ink-rule` (`oklch(34% 0.014 262)`), `--rule-bar: 2px`, `--rule-hair: 1px`
  - Accents: `--color-accent` cobalt (`oklch(51% 0.22 264)`) for live actions and primary buttons; `--color-accent-2` amber (`oklch(81% 0.16 82)`) strictly for figures on `--color-ink` plates or fills under ink text (never amber text on paper)
- **Typography:** `Chivo Mono` everywhere (`400`, `500`, `800`, `tabular-nums`, `font-synthesis: none`). Sentence case and untracked on all headings, labels, nav links, tags, table heads, and buttons. Uppercase reserved exclusively for the `ANCHORMIND` wordmark.
- **Surfaces & Geometry:** Square `0` radius everywhere (`--radius-card: 0`), 2px solid ink borders, zero soft card shadows, zero decorative gradients, zero eyebrows, zero italic single words in headings, zero arrows glued to link labels, zero middle dots, zero em-dashes.
- **Motion:** Departure-board stiff (`steps(1)` over `--dur-micro`), zero scroll-hide reveal animations (`opacity: 1` at rest with or without JavaScript).
- **Shared Chrome:**
  - `slab` nav (`--color-ink` background, `--color-paper` text, wordmark left, sentence-case links, square action button right)
  - `mast` footer (large `ANCHORMIND` wordmark over structured navigation and Salt Lake City office contact details)
