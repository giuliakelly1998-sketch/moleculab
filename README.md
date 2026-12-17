<h1 align="center">MOLECULAB | THE BYTE LAB</h1>

<p align="center">
  <strong>Explore Chemistry at Molecular Scale.</strong>
</p>

<p align="center">
  A web platform for molecular exploration and chemistry tools: PubChem search, 2D/3D visualization, properties labeled with their data provenance, SMARTS-based functional group recognition, 18 calculators with dimensional checking and a knowledge base with real references.
</p>

<p align="center">
  <a href="https://moleculab.pages.dev/#/"><strong>Live application</strong></a> ·
  <a href="#running-locally"><strong>Installation</strong></a> ·
  <a href="#modules"><strong>Documentation</strong></a> ·
  <a href="https://github.com/giuliakelly1998-sketch/moleculab"><strong>Repository</strong></a>
</p>

<p align="center"><em>Where Code Meets Chemistry.</em></p>

> [!NOTE]
> The application interface is currently in Brazilian Portuguese. An English version is planned.

---

## Contents

- [Application Preview](#application-preview)
- [Overview](#overview)
- [Modules](#modules)
- [Running locally](#running-locally)
- [Scientific reliability](#scientific-reliability)
- [Architecture](#architecture)
- [Performance and security](#performance-and-security)
- [Anonymous visit counter and PubChem proxy](#anonymous-visit-counter-and-pubchem-proxy)
- [Tests](#tests)
- [Known limitations](#known-limitations)
- [Data sources and libraries](#data-sources-and-libraries)

---

## Application Preview

Unedited screenshots of the real application.

### Molecular Explorer

<p align="center">
  <img src="docs/images/molecular-explorer.png" alt="Molecular Explorer showing acetylsalicylic acid in 3D (ball and stick), with formula C9H8O4, molar mass 180.16 g/mol, SMILES, InChI, InChIKey and PubChem CID 2244" width="100%">
</p>
<p align="center"><sub>Name search (“aspirin”) with automatic query-type detection. 3D conformer computed by PubChem and a panel with composition and identifiers.</sub></p>

### Functional Groups

<p align="center">
  <img src="docs/images/functional-groups.png" alt="2D structure analysis of acetylsalicylic acid, with carboxylic acid, ester and aromatic ring recognized, one occurrence each" width="100%">
</p>
<p align="center"><sub>SMARTS recognition in RDKit: carboxylic acid, ester and aromatic ring, with occurrence counts and a field to test any SMILES.</sub></p>

### Chemistry Calculator

<p align="center">
  <img src="docs/images/chemistry-calculator.png" alt="Mass to mole calculator: 30 g of NaOH with molar mass 39.9968 g/mol gives 0.75006 mol, with dimensional check and substitution into n = m/M" width="100%">
</p>
<p align="center"><sub>Mass → mole for 30 g of NaOH: equation, units, substitution with every quantity in the same units, and a dimensional check of the result.</sub></p>

### Periodic Table

<p align="center">
  <img src="docs/images/periodic-table.png" alt="Interactive periodic table with all 118 elements colored by category, showing atomic number, symbol, name and atomic mass" width="100%">
</p>
<p align="center"><sub>Clickable periodic table with all 118 elements, colored by category; each element opens its own properties page.</sub></p>

---

## Overview

MOLECULAB brings together, in a single web application, the tools a chemistry student uses to study a substance: finding the molecule, viewing its structure in 2D and 3D, looking up properties, identifying functional groups, running calculations and reviewing the theory behind them.

Two principles guide the project:

- **Data provenance.** Every displayed value states where it came from and whether it is experimental, calculated or estimated. When no source provides a value, the field is shown as unavailable (see [Scientific reliability](#scientific-reliability)).
- **Rigorous calculations.** The calculators convert inputs to SI, propagate dimensions and block dimensionally incompatible operations.

The application runs entirely in the browser. PubChem provides molecular data, and RDKit (compiled to WebAssembly) performs structural analysis locally.

---

## Modules

| Module | What it does |
|---|---|
| **Overview** | Identity, search, featured molecules, module shortcuts, recent searches and service status (PubChem latency, RDKit, local storage). |
| **Molecular Explorer** | Search by name, formula, SMILES, CID, CAS or InChI (automatic detection with manual override). 3D viewer (3Dmol.js): rotation, zoom, translation, ball-and-stick / stick / space-filling, hydrogens, atom selection showing element, coordinates, neighbors, bond order and bond length, PNG export. 2D view (RDKit). Panel with name, formula, molar mass, atoms, bonds, SMILES, InChI, InChIKey and CID. Exports JSON and SDF. |
| **Chemical Properties** | Molar mass, LogP, TPSA, H-bond donors/acceptors, rotatable bonds, solubility, melting and boiling points, dipole moment and surface area. Each value includes unit, explanation, linked source, method and data type. Exports CSV, JSON and a printable HTML report. |
| **Functional Groups** | 15 groups recognized by SMARTS in RDKit, with atom highlighting in 2D and 3D, occurrence counts, a sheet for each group (general structure, nomenclature, characteristics, properties, examples) and a field to test any SMILES locally. |
| **Chemistry Calculator** | Stoichiometry (mass↔mole, particles, molar mass with composition, stoichiometric ratios, limiting reagent, yield), Solutions (molar concentration, dilution, mass concentration, unit conversion, preparation from a solid or from a concentrated reagent) and Physical Chemistry (Arrhenius, activation energy, ideal gases, Nernst, Gibbs, Clausius-Clapeyron). Each shows the equation, units, substitution, SI conversions, result, explanation of variables and dimensional check; Arrhenius and Clausius-Clapeyron include a plot (Plotly). |
| **Periodic Table** | Clickable periodic table (color by category, electronegativity, radius, ionization, density or melting point) and a page for each of the 118 elements: electrons/protons/neutrons, shells (Bohr diagram), property panel with variant and unit selectors, thermodynamic properties, atomic properties (configuration, oxidation states, all ionization energies, five types of radius), electromagnetic, mechanical, reactivity, isotopes and abundance. **3D unit cell** (SC, BCC, FCC, diamond and HCP) with labeled edges, reduced or touching spheres, nearest neighbors, packing factor and theoretical density compared with the measured value. |
| **Knowledge Base** | 18 topics across 7 areas, each with definition, theoretical background, equations, examples, applications and verifiable bibliographic references. |
| **Favorites** | Saved molecules and search history, with JSON/CSV export. |
| **Settings** | Dark/light theme, default 3D representation, hydrogens, autocomplete, history, clearing of cache/favorites/history. |

---

## Running locally

Requirements: **Node.js 18.18+** (20 or 22 recommended) and npm.

```bash
npm install        # installs dependencies and copies RDKit (WebAssembly) to public/rdkit
npm run dev        # development server at http://localhost:5173
```

Other commands:

| Command | What it does |
|---|---|
| `npm test` | Runs the 168 tests (Vitest + Testing Library + real RDKit in Node) |
| `npm run typecheck` | TypeScript type checking |
| `npm run build` | Production build in `dist/` |
| `npm run preview` | Serves the build at http://localhost:4173 |

The build uses relative paths (`base: './'`) and hash routing, so `dist/` works on any static host (GitHub Pages, Netlify, Vercel, a university server) with no extra configuration. Internet access is required to query PubChem; calculators, SMILES analysis and the knowledge base work offline once loaded.

> [!NOTE]
> If `public/rdkit/` does not exist (for example, after installing with `--ignore-scripts`), run `node scripts/copy-rdkit.mjs`.

> [!NOTE]
> `tests/functions.test.ts` uses the `node:sqlite` module, available without a flag from **Node.js 22.13**. To run the full test suite, use Node 22.13 or newer; development and builds do not depend on it.

---

## Scientific reliability

The system never fills a field with an invented value. Every data point gets a label:

| Label | Meaning | Examples |
|---|---|---|
| **experimental** | Measured value deposited by an identified source | Melting/boiling points, solubility (PubChem PUG View annotations, with the original source of each value) |
| **calculated** | Deterministic from the structure | Molar mass, TPSA, donor/acceptor counts and rotatable bonds |
| **estimated** | Prediction from an empirical model | LogP (PubChem XLogP3 and RDKit Wildman–Crippen), Labute surface area |
| **unavailable** | No source provided the value | Shown as such, with no substitute estimate |

Other decisions:

- **LogP is not polarity.** The interface explains the difference; dipole moment is treated separately.
- **Dipole moment is not estimated.** It requires measurement or an electronic structure calculation; only deposited experimental values are shown.
- **3D conformers** are the conformers computed by PubChem (not experimental). The app states their origin; when only 2D coordinates are available, it warns that the flat structure is not an optimized geometry.
- **When PubChem and RDKit disagree** (e.g., rotatable bonds), both values are shown with their methods.
- **Atomic masses**: IUPAC/CIAAW 2021 (conventional values). **Constants**: CODATA 2018 (R, Nₐ, F).

---

## Architecture

```text
src/
├── App.tsx                      # routes and providers (no domain logic)
├── main.tsx
├── calc/                        # pure calculations, no React
│   ├── quantity.ts              # quantities with a dimension vector [L M T N Θ I]
│   ├── units.ts                 # units and SI conversions
│   ├── stoichiometry.ts · solutions.ts · physchem.ts
│   ├── calculators.ts           # declarative definitions of the 18 calculators
│   └── tex.ts                   # calculations in math notation (LaTeX, rendered with KaTeX)
├── chem/                        # chemical processing
│   ├── elements.ts              # IUPAC 2021 atomic masses, Portuguese names
│   ├── formula.ts               # formula parser (parentheses, brackets, hydrates)
│   ├── functionalGroups.ts      # SMARTS patterns and detection
│   ├── analysis.ts              # RDKit descriptors, 2D drawing with highlighting
│   ├── propertyCatalog.ts       # metadata and data type of each property
│   ├── queryDetect.ts           # query-type detection, CAS/SMILES validation
│   ├── sdf.ts                   # V2000 molfile reader
│   ├── periodic.ts              # element records (data from elements.json)
│   ├── unitCell.ts              # unit cell geometry (hard-sphere model)
│   └── molecule.ts              # domain types
├── services/                    # external integration and infrastructure
│   ├── http.ts                  # rate limiting, deduplication, timeout, retries
│   ├── cache.ts                 # memory + localStorage cache with expiry
│   ├── storage.ts               # safe localStorage access
│   ├── pubchem.ts               # PUG REST + PUG View
│   ├── autocomplete.ts          # name suggestions (PubChem)
│   ├── moleculeService.ts       # orchestrates the search and builds the record
│   ├── localLibrary.ts          # local compound library (Portuguese names, use without PubChem)
│   ├── analytics.ts             # anonymous visit counting (browser side)
│   ├── rdkit.ts                 # WASM loading and SMILES sanitization
│   └── errors.ts                # errors with user-facing messages
├── state/                       # global state (React Context)
├── hooks/                       # useDebounce, useRDKit
├── components/                  # layout, UI, search, 2D drawing, ErrorBoundary
├── modules/                     # one folder per module (page + CSS Module)
├── data/                        # knowledge base, references, elements.json, compounds.json
└── utils/                       # pt-BR formatting, exporters
functions/                       # Cloudflare Pages Functions
├── _lib/db.ts                   # anonymous counter (D1)
└── api/                         # visit, event, stats and PubChem proxy
scripts/                         # data generation (elements, compounds) and RDKit copy
tests/                           # 12 files, 168 tests
```

---

## Performance and security

- 350 ms debounce on autocomplete; a repeated search does not trigger a new request (24 h cache).
- At most 4 requests/s to PubChem (the policy asks for ≤ 5), deduplication of simultaneous calls, 20 s timeout, retry with exponential backoff on 503/429 and network failures.
- Route-based module loading (code splitting); 3Dmol.js, Plotly and RDKit load only when used.
- The 3D viewer checks for WebGL and falls back to 2D if initialization fails; an ErrorBoundary isolates failures per module.
- User SMILES: length limit, allowed-character list, parsing and sanitization by RDKit and a limit of 500 heavy atoms before any use; only the canonical form is sent to PubChem.
- No secret keys in the frontend (PubChem is public). Local data is validated on read; users can erase everything in Settings.

---

## Anonymous visit counter and PubChem proxy

### Anonymous visit counter (v1.4)

The site counts unique visitors with no login and no personal data:

- each browser generates a random code (UUID) stored only in `localStorage`;
- the server (Cloudflare Pages Functions in `functions/api/`) stores that code, the dates of the first and last visit and the number of visits in a **Cloudflare D1** database;
- to prevent inflating the count, the IP is turned into a hash with a secret salt that changes daily (the IP is not stored), and each network can create at most 30 new visitors per day;
- browsers with *Do Not Track* or *Global Privacy Control* are not counted, and users can turn counting off in Settings;
- tool usage (molecules opened, calculations, elements, etc.) is also counted, aggregated per day.

**Cloudflare setup (one time only):**

1. Workers & Pages → D1 SQL Database → *Create* → name `moleculab-db`.
2. In the `moleculab` project → Settings → Bindings → *Add* → D1 database → variable name **`DB`** → database `moleculab-db`.
3. Settings → Variables and Secrets → *Add* → type **Secret** → name **`STATS_TOKEN`** → a long password known only to you.
4. Deployments → redo the latest deploy (*Retry deployment*) to apply.

Tables are created automatically on the first visit. The numbers are **private**: they appear on no public page. The dashboard is at `https://moleculab.pages.dev/#/estatisticas` (not in the menu) and shows data only with the `STATS_TOKEN` password; the `/api/stats` API returns 401 without it.

Without the database configured, the site works normally and simply does not count.

### PubChem proxy

If the user's network blocks `pubchem.ncbi.nlm.nih.gov`, the site automatically retries through its own domain (`/api/pubchem/…`, function in `functions/api/pubchem/`), which only forwards read queries to the public API.

---

## Tests

```bash
npm test
```

They cover stoichiometric calculations, dilutions, molar mass, physical chemistry equations (compared against reference values such as 22.414 L/mol, RT/F = 25.69 mV and the copper electrode potential), dimensional analysis and units, functional group recognition with the real RDKit (27 molecules, including confusable cases such as phenol × alcohol and ester × ether), query-type and CAS detection, molecule lookup with a mocked PubChem (cache, 404 error, 503 with retry, network failure, isomers), parsing of PUG View data and essential components (calculators, validation, knowledge base).

They also cover the formula parser, the element database and element pages, unit cells (hard-sphere model), bond angles and the anonymous counter (Pages Functions + D1).

---

## Known limitations

- **CAS resolution** depends on synonyms deposited in PubChem; there is no free official CAS service. The app validates the check digit before querying.
- **Structures not in PubChem** (new SMILES) have only 2D coordinates: RDKit in WebAssembly (*minimal* build) does not generate 3D conformers.
- **Elements**: data from `src/data/elements.json`, generated by `scripts/build-elements.py` from mendeleev (primary references per property, such as CRC Handbook 95th ed., Slater 1964, Pyykkö 2009) and pymatgen (compiled from WebElements). Magnetic susceptibility, Debye temperature, emission spectrum, NFPA and abundance in the universe/Sun are not in these databases and are not shown. The c/a ratio of HCP structures is not in the database either: the drawing uses the ideal value √(8/3), and the theoretical density of these structures is marked as estimated. Orthorhombic, tetragonal, rhombohedral, monoclinic and complex cubic structures are reported but not drawn.
- **Bond angles** are measured on the 3D conformer computed by PubChem (theoretical geometry).
- **Functional groups**: the SMARTS patterns cover introductory organic chemistry. Anhydrides, carbonates, ureas and acyl halides are classified approximately or not recognized.
- **3D highlighting** of functional groups requires heavy atoms to come before hydrogens in the structure file (the PubChem default). Otherwise, highlighting is available only in 2D, and the app warns about it.
- **Experimental data** is reproduced as deposited, with original conditions and units; different sources may disagree.
- **Clausius-Clapeyron, Nernst and ideal gases** are idealized models; each calculator's notes explain the assumptions.
- During development, the PubChem integration was tested with mocked responses in the official API format (the build environment had no internet access). If PubChem renames fields, `services/pubchem.ts` already handles the 2025 change to the SMILES fields.

---

## Data sources and libraries

- **PubChem** (NCBI/NIH) — PUG REST and PUG View. Kim, S. et al. *Nucleic Acids Res.* 51, D1373 (2023).
- **RDKit** (WebAssembly, `@rdkit/rdkit`) — descriptors, SMARTS, 2D drawing, InChI.
- **3Dmol.js** — Rego, N.; Koes, D. *Bioinformatics* 31, 1322 (2015).
- **Plotly.js** (*basic* package) — plots.
- **KaTeX** — equation rendering in the calculators.
- **React 18, TypeScript, Vite 6, React Router**.

---

<p align="center">
  © THE BYTE LAB — MOLECULAB.
</p>
