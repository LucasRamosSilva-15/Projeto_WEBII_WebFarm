# Design System: WebFarm 2.0 Design System
**Project ID:** `17957846225764411120`  
**Stitch Reference:** [WebFarm 2.0 Design System](https://stitch.google.com/projects/17957846225764411120?pli=1)  
**Analyzed Screens:** `@01 — Foundations`, `@02 — Atoms`, `@03 — Molecules & Organisms`, `@04 — Exportable Assets`, `@05 — Dashboard Visual Check`

---

## 1. Visual Theme & Atmosphere

WebFarm 2.0 adopts a tactile **early-2010s Web 2.0 Skeuomorphic** aesthetic blended with organic rural craftsmanship. Every interactive surface is constructed to feel like an authentic physical object resting on an illuminated desk—never flat, never bare matte vector geometry.

* **Mood & Craft:** Warm, grounded, authoritative, and agricultural. Deep forest greens and oiled walnut woodwork anchor the persistent navigation chrome, while warm unbleached parchment cards hold operational data, stitched together with subtle inset thread lines and accented by soft organic leaves.
* **Top-Down Lighting Law (Universal Light Source):** Light always originates from directly overhead (`180deg`). Raised tactile controls receive bright specular highlights along their top edge and deeper shaded bevels beneath; recessed controls cast crisp inner shadows downward from their upper rim and catch a thin sunlit lip along their bottom outer edge.
* **Zero Flat UI Rule:** Every surface uses a multi-stop vertical gradient, subtle grain/weave texture, calibrated inner highlight, and realistic grounding shadow. Interactive elements visibly travel along the Z-axis (`translateY(1px)` and inverted inset shadow on `:active`) to mimic real mechanical switches and glossy resin buttons.

---

## 2. Color Palette & Tokens (`--wf-*`)

All color values are declared as CSS custom properties (`--wf-*`) and mapped to Tailwind CSS 4 utilities inside `frontend/src/styles/tokens.css`.

### 2.1 Primary & Forest Identity
| Descriptive Name | Hex | CSS Token | Functional Role |
| :--- | :--- | :--- | :--- |
| **Sunlit Emerald Gel Top** | `#3E994C` | `--wf-emerald-gel-light` | Upper crest of glossy primary gradients and specular gel edge highlights. |
| **Orchard Emerald Gel** | `#2D7A3A` | `--wf-emerald-gel` | Core primary CTA surface (`.btn-gel-green`), active navigation tab, active segmented tab, eyebrow labels, KPI capsule icons, and focus rings. |
| **Shaded Pine Gel Base** | `#1F5E2B` | `--wf-emerald-gel-dark` | Lower gradient stop and bottom bevel contrast on emerald gel controls. |
| **Deep Canopy Forest** | `#1E4627` | `--wf-deep-forest` | Primary structural chrome for the persistent left sidebar (`.skeuo-sidebar`) and dark foundation banners (`#245530 -> #1A3E22 -> #14301B`). |

### 2.2 Neutrals, Parchment & Recessed Surfaces
| Descriptive Name | Hex | CSS Token | Functional Role |
| :--- | :--- | :--- | :--- |
| **Sun-Bleached Parchment** | `#EFE8D6` | `--wf-parchment` | Master application canvas background, `.skeuo-card` base surface, topbar ground, and primary alternating table rows. |
| **Cream Linen Light** | `#F6F1E4` | `--wf-parchment-light` | Subtle alternating zebra row fill in data tables (`#F4EFE1`–`#F6F1E4`) and light showcase sub-cards. |
| **Warm Ivory Hover** | `#FAF6EC` | `--wf-parchment-hover` | Soft highlighted table row hover surface (paired with subtle row warmth, without loud left accent bars). |
| **Pressed Sand Cream** | `#E4DCC6` | `--wf-inset-cream` | Recessed interior fill for search inputs, form fields, checkboxes, segmented control tracks, and bevelled table headers. |

### 2.3 Natural Wood, Foliage & Status Accents
| Descriptive Name | Hex | CSS Token | Functional Role |
| :--- | :--- | :--- | :--- |
| **Polished Walnut Wood** | `#5C3D24` | `--wf-walnut-wood` | Vertical sidebar module buttons (`.skeuo-wood-btn`), brand emblem medallion frame, active profile badge, and `2px` topbar wood trim border. |
| **Fresh Sprout Leaf** | `#66B04E` | `--wf-fresh-leaf` | Glowing live LED indicators (`.led-online`), leaf blades, and organic corner accents. |
| **Harvest Amber Warning** | `#D98A1C` | `--wf-warning-amber` | Glowing maintenance LED indicator (`.led-warning`) and warning badge accents. |
| **Roasted Umber Ink** | `#7A4905` | `--wf-warning-text` | High-contrast label text inside warm amber maintenance pills (`Manutenção`). |

### 2.4 Ink & Structural Borders
| Descriptive Name | Hex | CSS Token | Functional Role |
| :--- | :--- | :--- | :--- |
| **Charcoal Pine Ink** | `#1F2D21` | `--wf-text-primary` | High-legibility headings, KPI metrics, primary table labels, and metallic button text on parchment. |
| **Sage Slate Ink** | `#4E5A4F` | `--wf-text-secondary` | Subtitles, column headers, inactive segmented tab labels, keycap shortcuts, and supporting table metadata. |
| **Natural Hemp Stitch** | `#C9BEA3` | `--wf-border-stitch` | Card perimeter stroke and the `8px`-inset dashed stitching thread (`::after`) around `.skeuo-card`. |
| **Weathered Twine Border** | `#B8AD96` | `--wf-border-control` | Control outlines for inset inputs, metallic secondary buttons, segmented wells, and table header dividers. |

---

## 3. Typography Rules

WebFarm 2.0 pairs sturdy, warm humanist sans-serif display headings with crisp, wide-tracked screen body typography suited for high-density farm telemetry.

| Style Name | Font Stack & Token | Size / Weight | Line Height / Tracking | Functional Usage |
| :--- | :--- | :--- | :--- | :--- |
| **`Heading/PageTitle`** | `"Trebuchet MS", "Lucida Grande", "Lucida Sans Unicode", sans-serif` (`--wf-font-heading`) | `28px` / Bold (`700`) | `1.2` / normal | Primary screen titles (`Painel Central de Operações`) with subtle `Shadow/TextEmbossed`. |
| **`Heading/SectionTitle`** | `--wf-font-heading` | `20px` / Bold (`700`) | `1.25` / normal | Card titles, report titles, and topbar personal greeting (`Olá, Henrique`). |
| **`Heading/KPIValue`** | `--wf-font-heading` | `26px` / Bold (`700`) | `1.1` / `tabular-nums` | Prominent numerical KPI figures (`18`, `12`, `R$ 3.696.900,00`); scale down gracefully (`22px–23px`) when a wide currency figure shares a compact `265px` card with a unit suffix. |
| **`Body/Default`** | `Verdana, Geneva, Tahoma, sans-serif` (`--wf-font-body`) | `13px` / Regular (`400`) | `1.45` / normal | Body copy, subtitles, table row values, and status captions. |
| **`Label/Uppercase`** | `--wf-font-body` | `10px` / Bold (`700`) | `1.2` / `+0.06em` | Section eyebrows (`VISÃO CONSOLIDADA`), KPI titles, table header labels, and property captions. |
| **`Button/Label`** | `--wf-font-body` | `12px` / Bold (`700`) | `1.2` / normal | Labels on gel buttons, walnut wood sidebar tabs, metallic buttons, and embedded text highlights. |
| **`Mono/Code`** | `"Courier New", Consolas, monospace` (`--wf-font-mono`) | `11px–12px` / Regular (`400`) | `1.4` / normal | Technical identifiers, token references, and numeric codes when monospaced alignment is needed. |

---

## 4. Physical Materials, Elevation & Lighting (`Shadow/*`)

| Effect Style | CSS Token | Exact Definition | Physical Surface Rule |
| :--- | :--- | :--- | :--- |
| **`Shadow/ParchmentCard`** | `--wf-shadow-parchment` | `0 6px 14px rgba(30, 42, 31, 0.18), inset 0 1px 0 rgba(255, 255, 255, 0.55)` | Grounded warm cast shadow beneath parchment sheets combined with a crisp top highlight edge catching overhead light. |
| **`Shadow/GelButton`** | `--wf-shadow-gel` | `0 3px 6px rgba(14, 42, 20, 0.35), inset 0 -2px 0 rgba(22, 68, 30, 0.6)` | Tight dark pine drop shadow paired with a thick lower bevel lip; combine with `inset 0 1px 0 rgba(255, 255, 255, 0.36)` and a `45%`-height upper specular gloss band (`::before`). |
| **`Shadow/InsetField`** | `--wf-shadow-inset` | `inset 0 2px 5px rgba(58, 50, 34, 0.25), 0 1px 0 rgba(255, 255, 255, 0.6)` | Carved recessed depression inside parchment; shadow falls inward from the top rim while the bottom outer lip catches a sunlit highlight. |
| **`Shadow/TextEmbossed`** | `.text-emboss-light` / `.text-emboss-dark` | Light bg: `0 1px 0 rgba(255, 255, 255, 0.65)` <br> Dark/Gel bg: `0 -1px 0 rgba(0, 0, 0, 0.35)` | Engraved dark ink on parchment casts a crisp `1px` bright lower edge; white text on gel or walnut wood casts a `1px` dark upper edge to reinforce physical depth. |

### 4.1 Material Library Rules
1. **Stitched Parchment (`.skeuo-card`):** Gently rounded corners (`14px` outer / `6px` inner stitch radius, maintaining `inner = outer - 8px` concentric geometry). Uses `#EFE8D6` vertical warmth (`#F5EFE1 -> #EFE8D6 -> #EAE1CB`) + subtle micro-paper texture, `1px solid #C9BEA3` border, and an `inset: 8px` dashed stitch frame (`::after`, `pointer-events: none`). Highlighted variants (`.skeuo-card--highlighted`) use a `#2D7A3A` outer border and softened emerald stitch (`rgba(45, 122, 58, 0.34)`), omitting overlapping leaves so the green border never clashes with foliage.
2. **Emerald Gel (`.btn-gel-green`):** Subtly rounded (`6px`), dark pine stroke (`#1A4E23`), vertical gloss gradient (`#338540 -> #2D7A3A -> #1F5E2B`), and a translucent `45%`-height upper dome gloss (`::before`). On `:hover`, contrast intensifies slightly; on `:active`, translates down `1px`, reduces upper gloss opacity, and swaps to an inverted inset press shadow. Disabled buttons flatten into muted sage-slate (`#657667 -> #58695B`) with no gloss overlay.
3. **Polished Walnut Wood (`.skeuo-wood`, `.skeuo-wood-btn`):** Deep brown wood base (`#724D30 -> #5C3D24 -> #472E1A`) layered under subtle horizontal wood-grain striations, `#352010` dark perimeter border, warm top lacquer highlight (`rgba(255, 232, 200, 0.28)`), and dark bottom bevel. Active sidebar items switch smoothly to `.btn-gel-green` styling (`Painel Principal`).
4. **Brushed Cream Metallic (`.btn-metallic`):** Tactile off-white brushed finish (`#FBF8F0 -> #F2ECDC -> #E6DEC8 -> #DDD4C0`), `1px solid #B8AD96` border, crisp inner white top highlight, and embossed dark pine text. Used for secondary utilities (`Safra Atual 24/25`, `PDF`, `Revisões`, `Atualizar`).
5. **Deep Forest Matte (`.skeuo-sidebar`, `.skeuo-forest`):** Rich matte botanical forest gradient (`#245530 -> #1A3E22 -> #14301B`) with soft side vignette (`rgba(8, 22, 11, 0.34)`), subtle top organic canopy glow, and an ultra-faint `3%–4%` micro-grain texture (**never** loud diagonal stripes). Separated from the parchment workspace by a `1px` dark `#0F2614` border and `1px` soft inner right bevel highlight.

---

## 5. Component Stylings

* **Navigation Sidebar (`.skeuo-sidebar`):** Fixed `272px` desktop column. Houses the walnut-framed `WebFarm 2.0` emblem (`webfarm-emblem` white/mint cattle seal), tactile `PROPRIEDADE ATIVA` card (`Fazenda Santa Aurora • diretoria@santaaurora.agro.br`), 7 `skeuo-wood-btn` module items with distinct outline icons, bottom `Ambiente Seguro • SSL` badge, and footer walnut operator profile (`Henrique Albuquerque — Diretor Geral (Demo)`).
* **Topbar (`.skeuo-topbar`):** Full-width warm parchment bar (`72px` height) anchored by a crisp `2px` `#5C3D24` walnut trim at its bottom edge (`inset 0 -1px 0` bright top highlight line right above the wood trim). Hosts the personal greeting, center `.skeuo-input-inset` search field with brushed keycap shortcut (`⌘K`), online pill badge (`Servidores OK`), bell button with top-right `9+` badge cleanly inset inside bounds, and help trigger.
* **Inset Inputs & Segmented Tabs (`.skeuo-input-inset`, `.skeuo-segmented`, `.skeuo-checkbox`):** Carved `#E4DCC6` wells with `Shadow/InsetField`. Active states replace focus glow with `#2D7A3A` border + `3px` emerald halo (`rgba(45, 122, 58, 0.18)`); active tabs and checked boxes rise upward out of the track rendered as miniature Emerald Gel tiles.
* **Status Pills & Icon Capsules (`.skeuo-badge`, `.skeuo-icon-capsule`):** Pill-shaped status indicators combining glowing radial-gradient LEDs (`.led-online`, `.led-warning`) with tinted bevelled backgrounds (`#EAF6E5 -> #D7ECD0` for `Operando • OK`; `#FDF1D6 -> #F7DFAC` with `#7A4905` text for `Manutenção`). KPI cards feature a bevelled cream-green `34px–36px` `.skeuo-icon-capsule` in the upper right.
* **Unified Data Table (`.skeuo-table`, `.skeuo-table-frame`):** Inside a `.skeuo-card` wrapper, rows and header live together inside a single `.skeuo-table-frame` (`border-radius: 8px`, `overflow: hidden`, continuous `1px solid #C2B69C` border) so the bevelled `#EBE4D0 -> #DDD4BC` header and alternating `#EFE8D6` / `#F4EFE1` rows form one seamless, recessed mechanical slate separated by tactile *groove dividers* (`1px` dark hairline + `1px` bright lower highlight). Row hover warms softly to `#FAF6EC` without abrupt vertical accent stripes.

---

## 6. Organic Assets & Decorative Rules (`@04 — Exportable Assets`)

Exportable assets belong in `public/assets/skeuo/` with transparent backgrounds and kebab-case filenames:

* **Leaf & Vine SVGs (`.leaf-shadow`):** `leaf-corner-sprig-a` (`72 × 56px`), `leaf-corner-sprig-b` (`76 × 52px`), `leaf-single-dew` (`44 × 38px`), `leaf-vine-corner` (`96 × 64px`), and `leaf-bud-accent` (`40 × 32px`).
  * *Placement Restraint Rule:* Render leaves on an absolute layer (`pointer-events: none`) peeking cleanly around outer card/stitch corners without covering text, badges, or action buttons. On multi-card grids (such as 4 KPI cards), apply leaves selectively (e.g., 2 cards with distinct leaf variations) and keep them off `.skeuo-card--highlighted` borders.
* **Brand Emblem (`SVG`):** `webfarm-emblem` (`64 × 64px`) — crisp white/mint stylized cattle seal for dark forest or walnut frames.
* **Seamless Tile Textures (`PNG 2x`, `128 × 128px`):** `texture-parchment-noise` (subtle `3%–6%` warm linen noise over `#EFE8D6`) and `texture-sidebar-grain` (ultra-subtle `3%–4%` dark botanical grain over `#1E4627`).

---

## 7. Layout Principles (`@05 — Dashboard Visual Check`, `1440 × 900`)

* **Structural Grid:** Persistent `272px` `.skeuo-sidebar` on the left paired with a `1168px` main workspace column on the right (`72px` `.skeuo-topbar` + `26px–30px` outer workspace padding and `22px–24px` vertical section rhythm).
* **Header Alignment:** Topbar horizontal padding (`30px`) aligns the greeting left edge directly with the page eyebrow (`VISÃO CONSOLIDADA`), KPI grid left edge, and table outer card edge; right-side action buttons (`Safra Atual 24/25` + `+ Novo Registro`, aligned at `38px` height) align flush with topbar utility controls and the table's right edge.
* **KPI Row:** 4 equal-width columns (`265px` each with `16px` horizontal gutter at `1440px`), reserving full horizontal clearance inside each card's `8px`-inset stitch border so long currency totals (`R$ 3.696.900,00 saldo`) never collide with stitched borders.
* **Table Density & Breathing Room:** Toolbar header (`FROTA & MAQUINÁRIOS RECENTES`) aligns opposite the recessed `.skeuo-segmented` status filter (`Todos | Operando | Manutenção | Parados`), and column headers align directly over table columns edge-to-edge down to the right-aligned `AÇÕES` controls.
