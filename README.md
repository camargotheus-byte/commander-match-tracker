<p align="center">
  <img src="./logo.svg" alt="Bilio Logo" width="84" height="84" />
</p>

<h1 align="center">Bilio</h1>

<p align="center">
  <strong>The numbers of your legacy.</strong><br/>
  An interactive, modular, zero-build analytics platform &amp; PWA — starting with <strong>Magic: The Gathering</strong> across 23 format profiles, deck performance, mana identity, pod-size metrics, benchmarks, and head-to-head rivalries — styled with a <strong>Sun-Washed Laguna</strong> neo-brutalist pop-folder aesthetic and designed to scale into new features over time.
</p>

---

## Features

- **Multi-Format Profiles (23 MTG Formats):** Switch seamlessly between isolated format profiles from the header dropdown — **Commander & Multiplayer** (*Commander / EDH, cEDH, Duel Commander, Pauper Commander, Brawl, Oathbreaker, 2HG, Planechase*), **Constructed** (*Standard, Pioneer, Modern, Legacy, Vintage, Pauper, Historic, Timeless, Alchemy, Premodern*), **Limited** (*Booster Draft, Sealed Deck, Cube Draft, Jumpstart*), and **Casual**. Each profile keeps its own isolated KPIs, charts, decks, opponents, history, local queue, and format-prefixed match IDs (`CMD-`, `PAU-`, `PIO-`, `MOD-`, etc.).
- **Overview & KPIs:** High-level metrics (total matches, win rate vs. expected `1/N` pod odds, win/loss streaks, top deck, and biggest rival), monthly volume & win-rate trends, cumulative win-rate curve, pod-size breakdown (`1v1`, `3P`, `4+P`), and **Table Pace** (turn-duration distribution).
- **Deck Analytics & X-Ray:** Folder-card and table views, Wilson 90% lower-bound weighted performance ranking, automatic **Honorable Mentions** split (`< 5` games), Volume × Win Rate scatter plot, and a sticky **Deck X-Ray** sidebar featuring:
  - Per-deck **Commander Editor** with **Partner toggle** (1 or 2 individual commanders) and direct **Scryfall** card links (`↗`)
  - **Minimalist WUBRG + Colorless Identity Icons** (Sun, Droplet, Skull, Flame, Tree, and Colorless Diamond)
  - **Decklist URL**, **Last Update Date**, and **Performance Trajectory** chart comparing win rate before and after decklist updates
  - **Deck Pace** (turn duration) and clickable cross-navigation to **Rival X-Ray**
- **Multi-Badge System:** Dynamic tags with delayed hover / mobile tap tooltips — `CLASSIC` (5 oldest decks with 5+ games), `ON FIRE` (3+ win streak), `UNDEFEATED` (100% WR with 3+ games), `TOP` (70%+ WR with 10+ games), and `BORROWED`.
- **Opponents & Meta Breakdown:** Head-to-head **Players** table with **Rival X-Ray** (including 3rd-party pod losses and two-way navigation to Deck X-Ray), **Enemy Commanders** catalog with verified WUBRG/Colorless icons, Scryfall links, and color-combo search, plus a **Deck × Opponent** win-rate heatmap.
- **Performance & Benchmarks Tab:** Visual 1v1 and 4P Commander skill-tier gauges (*Casual → LGS Regular → Pro / Elite*), automated diagnostics (wins above expected, 1v1 vs. 4P gap, recent 20-game form, turn pace), pod-adjusted **True Deck Efficiency (`Δ vs. Expected`)** ranking, seat-order comparison vs. Playgroup.gg's 600k+ pod dataset, and linked primary sources.
- **Bilingual UI (PT-BR / English):** Instant top-nav language switcher (`🌐 ▾`) translating all views, tooltips, charts, months, dates, decimals, and `W/L/D` codes, persisted in `localStorage`.
- **Built-in Match Reporter & Export:** Structured form with calendar date picker, turn duration quick-pills (`5t–12t`), adaptive opponent count per format, autocomplete, paste-to-import parser, format-scoped local queue, Google Sheets TSV output, and filtered **CSV export**.
- **Mobile-First & PWA Ready:** Horizontal table scroll containers with interactive top mini-scrollbars plus `manifest.webmanifest` for home-screen app installation.

---

## Architecture

This repository follows a strict **Feature-Based Modular Architecture** using native browser ES Modules (`type="module"`) so it deploys with **zero build step** on GitHub Pages while remaining cleanly prepared for future native app packaging (PWA / Capacitor / Vite).

See **[ARCHITECTURE.md](./ARCHITECTURE.md)** for the full directory map, tab/route registry, persistence contracts, coding conventions, and permanent contribution rules.

```text
commander-match-tracker/
├── index.html                    # Thin shell loading styles & src/main.js
├── manifest.webmanifest          # PWA app manifest
├── logo.svg                      # Official vector brand mark
├── ARCHITECTURE.md               # Architecture documentation & permanent rules
├── README.md                     # Project overview & changelog
├── scripts/
│   └── build-standalone.py       # Optional zero-dependency standalone HTML bundler
└── src/
    ├── main.js                   # Bootstrap & global event wiring
    ├── styles/                   # Sun-Washed Laguna tokens & Neo-Brutalist primitives
    ├── core/                     # State store, storage adapter, i18n, formats, dataset & tab registry
    ├── shared/                   # Reusable UI components, icons, mana identity data & stats utils
    └── features/                 # Isolated feature slices: overview, decks, opponents, performance, history, report
```

---

## Running Locally & Deploying

### GitHub Pages (Recommended — Zero Build)
Push the repository to GitHub and enable **GitHub Pages** on your branch root (`/`). Every ES module in `src/` loads natively over HTTPS.

### Local Development Server
Because modern browsers block ES module imports over `file://`, start any static local server from the project root:

```bash
python -m http.server 8080
```

Then open `http://localhost:8080`.

### Optional Single-File Standalone Bundle (Offline `file://` & Personal Build)
Build a blank standalone `.html` file, or embed your own personal `.json` backup as the local default seed:

```bash
# Blank public standalone build
python scripts/build-standalone.py dist/commander-match-tracker-standalone.html

# Personal local PC build seeded with your own Hub backup
python scripts/build-standalone.py dist/my-personal-tracker.html --seed path/to/mtg-match-tracker-hub.json
```

---

## Changelog

### Version 2.3.0 (Full-Screen Tabletop Life Counter & Center Bilio Hub)
- **Full-Screen Tabletop Layout (`100dvh` — `src/features/life-counter/`):** Opening **`♥ Vida / Life`** now launches a distraction-free full-screen tabletop grid using CSS Container Query rotation (`±90°` on 4-player sides, `180°` facing in 2P, plus switchable `4-Side / Facing / Normal` orientation) so every player around the physical table reads their own life right-side-up.
- **Center Floating Bilio Hub (`☰`):** Tapping the circular center button opens the tabletop Hub with **`← Voltar ao Bilio`** (exit fullscreen cleanly) plus all table tools:
  - **Table Setup:** 2/3/4 players, 20/30/40 starting life, starting player selector & orientation.
  - **Coin, Dice & Random Player:** Coin Toss, Random Player, and `d4`, `d6`, `d8`, `d10`, `d12`, `d20` polyhedral rollers.
  - **Tokens & Emblems:** *The Monarch*, *The Initiative*, *City's Blessing*, and *The Ring (Levels 0–4)*.
  - **Game Settings, Battery & Timers:** Commander Damage toggle, Poison (`0/10`), Day/Night cycle (`☀️/🌙`), OLED Battery Saving Mode, Turn Timers, Game Timer (`45m / 1h / 1h30 / 2h / Free`), and timestamped Game History log.
- **Defeated / K.O. System & Player Sheet:** Manual (`K.O.`) or automatic (`0` life, `21+` single-source Commander Damage, or `10+` Poison) **DERROTADO · K.O.** stamp with revive override, skipped automatically when passing turns, plus an upright Player Sheet for individual per-opponent Commander Damage and renaming.

### Version 2.2.0 (Mobile Life Counter & Commander Damage)
- **Integrated Life Counter Tab (`♥ Vida / Life` — `src/features/life-counter/`):** Added a mobile-first tactile life counter supporting **2, 3, or 4 players** and **20, 30, or 40 starting life**, with automatic silent `localStorage` persistence (`cmt_life_counter_v1`) so screen locks never reset an ongoing match.
- **Starting Player & Turn Cycle Control:** Manually pick or randomly roll (`🎲 Sortear`) the starting player, track the active turn number (`Turno N`) and clockwise seat order (`1º..4º`), pass turns with **`Passar Turno →`** (automatically skipping eliminated players) + undo (`↶`), and optionally flip top player tiles 180° in **Modo Mesa (Tabletop Mode)**.
- **Individual Per-Player Commander Damage:** Track incoming commander damage from every player individually (`X/21` with progress bars, inline summary badges, automatic `21+` lethal KO detection with *Platinum Angel* override, and toggleable auto-deduction from total life).
- **1-Tap Finish & Report Integration:** Click **`✓ Finalizar & Reportar`** to pre-fill the **+ Reportar** tab with the match's turn count, seat order, opponent names, and outcome.

### Version 2.1.0 (Brand Identity: Bilio)
- **Official Product Rebrand to `Bilio`:** Updated header brand badge, dynamic browser `<title>`, PWA `manifest.webmanifest` (`name` & `short_name: "Bilio"`), bilingual onboarding intro, backup filenames (`bilio-backup-*.json` & `bilio-hub.json`, 100% backward-compatible with existing `.json` backups and Firestore cloud data), `LICENSE`, and footer notices to establish **Bilio** as a scalable product brand from day one.

### Version 2.0.1 (21 Retro MTG Themes, Firestore Sanitizer & Legal Notice)
- **10 New 3-Color MTG Themes (21 Total):** Added all 5 **Shards of Alara** (*Bant, Esper, Grixis, Jund, Naya*) and all 5 **Clans of Tarkir** (*Abzan, Jeskai, Sultai, Mardu, Temur*) to `src/core/theme/themes.config.js` and `src/styles/tokens.css`, grouped cleanly in the header palette dropdown and synced across `localStorage`, `.json` backups, and Cloud Firestore.
- **Firestore Payload Sanitizer:** Added `sanitizeForFirestore()` in `firebase.service.js` and removed `undefined` fields in `matches.repository.js` to guarantee clean `setDoc()` writes.
- **Copyright & Fan Content Policy:** Added proprietary `LICENSE` (*All Rights Reserved*) and bilingual Wizards of the Coast Fan Content Policy footer.

### Version 2.0.0 (Firebase Cloud Sync & Google Sign-In)
- **Google Authentication (`src/core/cloud/firebase.service.js`):** Added zero-build Firebase v10 modular Auth with **Sign in with Google** (`signInWithPopup` + automatic mobile `signInWithRedirect` fallback), showing the user's avatar & live sync status in the header and Data Hub modal.
- **Cloud Firestore Real-Time Sync:** Automatically syncs all matches, Deck Garage entries, custom deck names, decklist URLs, update dates, favorites, player name, and chosen guild theme across phone and PC (`users/{uid}/hub/state` with `onSnapshot` live updates, smart first-login guest-to-cloud merge, and Demo Mode protection).
- **Production Security Rules & Setup Guide:** Added `firestore.rules` (strict `request.auth.uid == userId` isolation) and `FIREBASE_SETUP.md` (5-minute setup guide in Portuguese), while preserving 100% offline/guest Local-First compatibility when unconfigured.

### Version 1.5.7 (2-Step Full Reset & Chronological Deck Milestones)
- **2-Step Full Reset (`factoryResetAllData`):** Added a 2-step confirmed **Reset all** action inside the **Data Hub** modal (`Step 1 of 2` with a 1-click backup shortcut → `Step 2 of 2 Final Confirmation`) that completely wipes all matches, registered decks, favorites, custom names, styles, decklists, and update dates to zero (persisting empty storage so seeded builds also stay clean after reload).
- **Chronological Update Milestones:** Fixed proportional day-of-month placement for undated historical matches (`resolveUpdateSplitIndex`) and chronological sorting across both the Overview Cumulative Curve and Deck X-Ray Trajectory.

### Version 1.5.5 (Chart UX Polish, Temporal Milestones, Mobile Dropdowns & Full-Bleed PWA Icons)
- **Full-Bleed Adaptive PWA Icons:** Added `icon-maskable.svg`, `icon-192.png`, and `icon-512.png` (plus `<link rel="apple-touch-icon">`) with full-bleed Butter Sun (`#F1D27A`) safe-zone padding so Android adaptive squircles and iOS Home Screen icons render centered with zero edge clipping.
- **Mobile Viewport-Clamped Dropdowns:** Added responsive CSS + automatic viewport boundary clamping (`repositionOpenHeaderDropdowns`) for the **Theme**, **Language**, and **Format** header menus so they never clip off-screen on narrow phones.
- **Clearer Probability & Win Rate Copy:** Standardized **"Probabilidade / Prob."** (*Win Probability*) and **"Taxa de Vitória"** (*Win Rate*) across KPIs, deck cards, X-Ray, opponents, and Performance benchmarks.
- **Separated Single-Axis Monthly Charts:** Split the dual-axis Overview monthly chart into a 1-tap segmented toggle (**`Taxa de Vitória`** clean % curve with direct labels vs. **`Volume (V/D)`** stacked bar chart with match totals).
- **Scatter Bubble Monograms & Instant Tooltips:** Replaced overlapping top text labels in the **Performance Map (Volume × Win Rate)** with smart 2–3 letter siglas inside each bubble plus instant hover tooltips (`data-tip-instant="1"`).
- **Temporal Deck-Update Milestones (`⚑`):** Highlighted decklist update dates as retro milestone flags with shaded post-update zones and instant hover notes on both **Deck Trajectory** and the **Overview Cumulative Win Rate Curve**.
- **Full Personal Seed Bundling:** Upgraded `scripts/build-standalone.py --seed <backup.json>` to also embed `deckMeta`, `favorites`, `deckStyles`, and `registeredDecks` into personal local builds while keeping the public GitHub Pages repository 100% blank.

### Version 1.5.0 (MTG Guild Themes)
- **11 Retro Color Themes (`cmt_theme_v1`):** Added a clean top-nav palette switcher (`🎨 ▾`) featuring **Default (Sun-Washed Laguna)** plus all **10 2-Color MTG Guilds** (*Azorius, Dimir, Rakdos, Gruul, Selesnya, Orzhov, Izzet, Golgari, Boros, Simic*) with mana identity icons, variable-driven Neo-Brutalist styling (`body[data-theme="..."]`), mobile `<meta name="theme-color">` sync, and `.json` backup persistence.

### Version 1.4.0 (Deck Garage, Custom Deck Naming & Player Profile)
- **Player Name Badge (`cmt_player_name_v1`):** Optional player display name settable on the welcome card or directly in the top header (visible across all tabs and screenshots), persisted in `localStorage` and included in `.json` backup metadata and export filenames.
- **Bilingual Welcome Card (PT-BR / EN):** Added an inline language toggle (`Português` | `English`) and welcoming onboarding introduction directly on the first-run screen.
- **Manual Deck Registration (`+ New Deck`):** Add decks directly inside the **Decks** tab (even with 0 matches) with a custom **Deck Name**, optional **Commander(s) / Partner**, auto-detected or manual **WUBRG / Colorless** mana identity, **Decklist URL**, and borrowed flag — isolated per MTG format (`cmt_registered_decks_v1`) and included in `.json` backups.
- **Custom Deck Naming / Renaming (`✎`):** Rename any existing or newly registered deck inside **Deck X-Ray** without losing match history or breaking Scryfall commander links; cards and tables display your custom deck name with the commander as a subtle subtitle.
- **1-Tap Match Reporting Integration:** Registered decks appear immediately as quick-pick pills and autocomplete options in the **+ Report** tab, and Deck X-Ray includes a **"+ Log match with this deck"** shortcut (plus **"Remove"** for unused 0-game decks).

### Version 1.3.0 (Public Beta / Blank-First Product Edition)
- **Blank-First Public Default:** Removed personal match records from the public repository so every new user starts with a clean personal workspace directly in their browser (`localStorage`), with zero account friction.
- **Opt-In Demo Mode (10 Fictional Matches):** Added a 1-click **"Preview with 10 sample matches"** onboarding action (`src/core/data/demo-dataset.js`) plus a top Demo Mode banner and 1-click **"Clear demo & start fresh"** button so new testers can explore every chart, X-Ray, heatmap, and Performance gauge before logging their own games.
- **Commercial UX Polish:** Updated onboarding copy with mobile PWA Home Screen tip, replaced internal spreadsheet/chat wording with shareable **Match Summary** copy (WhatsApp/Discord ready), and added direct `.json` backup import right from the welcome screen.
- **Single-Codebase Personal Local Builds:** Added `--seed <backup.json>` support to `scripts/build-standalone.py` so you maintain one codebase while generating a seeded local standalone `.html` for personal PC use.

### Version 1.2.0 (Self-Contained Personal Data Hub & Backup)
- **Unified Personal Hub (`cmt_hub_matches_v1`):** Automatically migrates the 212 initial Google Sheets records into a full local CRUD hub — log, edit, or delete any match directly inside the app without needing to paste reports into chat.
- **Data Hub & Versioned Backup (`.json`):** Added a top-nav Data Hub modal with 1-click **Export Full Backup (`.json`)** (`schemaVersion: 1`, containing all formats, matches, favorites, commanders/partners, mana colors, decklists, and styles) and **Import / Restore Backup (`.json`)** for cross-device transfer and future cloud migration (Supabase / GitHub API).
- **Desktop Auto-Save File Link:** On desktop Chrome/Edge, link a `.json` file inside Google Drive, OneDrive, or Documents using the File System Access API so every match or edit auto-saves directly to your own file.
- **Inline Match Editing & Deletion:** Added direct `✎` edit and 2-click `×` delete controls on every match row in the **History** tab.

### Version 1.1.0 (Modular Architecture & Performance Tab)
- **Feature-Based Modular Refactor:** Split the 5,329-line monolith into 42 clean native ES modules organized under `src/core/`, `src/shared/`, `src/styles/`, and `src/features/` (`overview`, `decks`, `opponents`, `performance`, `history`, `report`) with zero circular or cross-feature dependencies.
- **App & PWA Readiness:** Added `manifest.webmanifest`, centralized persistence in `src/core/storage/storage.service.js`, added `scripts/build-standalone.py` for optional single-file export, and created permanent governance docs in `ARCHITECTURE.md`.
- **Performance & Benchmarks Tab:** Added 1v1 and 4P Commander skill gauges, automated personalized insights, pod-adjusted `Δ vs. Expected` deck efficiency ranking, Playgroup.gg seat-order comparison, and linked primary sources.

### Version 1.0.1
- **Brand Identity & Palette:** Created custom vector logo (`logo.svg`), refreshed UI to **Sun-Washed Laguna**, and updated hero tagline.
- **Multi-Format Profiles:** Replaced `MTG COMMANDER · 2026` badge with a 23-format profile switcher with full data isolation.
- **Mana Identity Icons & Scryfall Links:** Added 5 minimalist WUBRG icons + Colorless diamond across all 25 user decks and 126 enemy commanders, plus Commander Editor with Partner toggle and Scryfall links.
- **Dates, Turn Duration & Decklist Trajectory:** Added calendar date picker, turn duration analytics, decklist URL, update date, and before/after performance trajectory chart.
- **Bilingual Support, Mobile UX & Data Cleanup:** Added PT-BR/EN toggle, mobile table mini-scrollbars, two-way X-Ray cross-navigation, unified `Rafael`, and corrected `Osgir`, `Kefka`, and `Muddle`.

### Version 1.0.0
- Initial standalone dashboard release synced with the 2026 Commander Google Sheets dataset (212 matches).

---

## Direitos Autorais & Fan Content Policy / Copyright & Legal

- **Copyright:** `© 2026 Matheus Camargo — Todos os direitos reservados (All Rights Reserved).`  
  Este repositório tem código visível apenas para hospedagem via GitHub Pages e **não é software livre (open-source)**. Nenhuma parte do código-fonte, layout ou identidade visual pode ser copiada, redistribuída ou usada comercialmente sem autorização prévia por escrito. Consulte [LICENSE](./LICENSE).
- **Wizards of the Coast Fan Content Policy:** *Bilio* é um conteúdo não-oficial de fã permitido pela [Política de Conteúdo de Fãs da Wizards of the Coast](https://company.wizards.com/en/legal/fancontentpolicy). Não é aprovado nem endossado pela Wizards. Magic: The Gathering, Commander e nomes de cartas são propriedade da Wizards of the Coast LLC.
