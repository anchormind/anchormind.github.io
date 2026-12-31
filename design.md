# Anchormind Design System (Hallmark · Coral)

Locked multi-page design specification for `www.anchormind.com` (`anchormind.github.io`).

- **Theme:** Coral (by request)
- **Genre:** `modern-minimal`
- **Draw:** `0aad8b` (`Workbench` · `Poster` hero · `masthead` nav · `statement` footer · job `hire`)
- **Palette (OKLCH, `css/tokens.css`):**
  - Paper & Desk: `--color-paper` (`oklch(97% 0.006 55)`), `--color-desk` (`oklch(94.3% 0.008 64)`), `--color-cotton` (`oklch(98.8% 0.0045 80)`), `--color-paper-2` (`oklch(94.5% 0.007 55)`)
  - Ink & Board: `--color-ink` (`oklch(21% 0.012 38)`), `--color-print` (`oklch(23% 0.012 38)`), `--color-muted` (`oklch(47% 0.013 45)`), `--color-board` (`oklch(22% 0.011 40)`), `--color-board-type` (`oklch(96.5% 0.006 70)`)
  - Coral Signal: `--color-paid` (`oklch(55.5% 0.15 33)`) for the pressed settled stamp only; `--color-accent-2` (`oklch(54% 0.165 29)`) for link underlines; `--color-focus` (`oklch(54% 0.17 30)`) for instant focus rings
- **Typography:** `General Sans` (`400`, `500`, `600`, sentence case, roman) across display, headings, labels, and body; `Geist Mono` (`400`, `tabular-nums`) strictly for columnar figures.
- **Surfaces & Lighting:** One daylight from the left on a felt desk (`css/felt.svg`) and cotton stationery sheets (`css/cotton.svg`), with lit top-left edges and rightward cast shadows (`--edge-stock`, `--cast-stock`). Letterpress card buttons (`8px` radius, `48px` height), groove switchers (`12px` radius, `--press-groove`), and one `--color-board` dark band per page.
- **Shared Chrome:**
  - `masthead` nav (warm desk bar, wordmark left, plain sentence-case links, cotton letterpress card button right)
  - `statement` footer (plain studio statement, direct Salt Lake City office email, links)
