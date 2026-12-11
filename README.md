# DigiBuild Solutions — Website Repository

Static website for **DigiBuild Solutions** — the independent remote BIM & CAD production activity of **Mohamed Bassem Khemissi**, based in **Tunis, Tunisia (CET / UTC+1)**, serving architecture, engineering, surveying, laser-scanning, and construction teams internationally in **English** and **French**.

- **Live Website:** https://digibuild-solutions.com/
- **Direct Inquiries:** `bassem@digibuild-solutions.com`
- **LinkedIn Company Page:** https://www.linkedin.com/company/digibuild-solutions/
- **Founder LinkedIn:** https://www.linkedin.com/in/mohamed-bassem-khemissi/

---

## Routes Overview (20 Canonical Routes)

### Paired EN ↔ FR Routes (7 Reciprocal `hreflang` Pairs)

| English (`en`) | French (`fr`) | Purpose |
| :--- | :--- | :--- |
| `/` | `/fr/` | International B2B Homepages (`FAQPage` JSON-LD) |
| `/scan-to-bim/` | `/fr/scan-to-bim/` | Scan-to-BIM (Point Cloud to Revit) |
| `/point-cloud-to-autocad/` | `/fr/nuage-de-points-vers-autocad/` | Point Cloud & PDF to AutoCAD 2D Drafting |
| `/revit-families/` | `/fr/familles-revit/` | Parametric Revit Family Creation (`.RFA`, `FAQPage` JSON-LD) |
| `/revit-bim-production/` | `/fr/production-bim-revit/` | Revit Modeling, Sheets & BIM Production Support |
| `/contact/` | `/fr/contact/` | Dedicated Contact & Quote Request Form (FormSubmit) |
| `/privacy/` | `/fr/confidentialite/` | Privacy Policy (FormSubmit, zero tracking cookies) & Legal Notice |

### Additional English Routes
- `/projects/` — Structured Illustrative Work Samples & Confidentiality Policy
- `/services/freelance-bim-modeling/` — Supporting Service Page
- `/services/cad-to-bim/` — Supporting Service Page
- `/services/mep-bim-coordination/` — Supporting Service Page
- `/services/bim-management-iso-19650/` — Supporting Service Page
- `/services/revit-automation/` — Supporting Service Page

### Technical Files
- `sitemap.xml` — All 20 canonical URLs with reciprocal `xhtml:link` `hreflang` annotations
- `robots.txt` — Allows crawling and references `https://digibuild-solutions.com/sitemap.xml`
- `CNAME` — Custom domain binding (`digibuild-solutions.com`) for GitHub Pages

---

## Running Locally (Static Site)

This repository is pure static HTML, CSS, and vanilla JavaScript — no build step or runtime dependencies are required.

```bash
# Option 1: Node (zero-install)
npx serve .

# Option 2: Python 3
python -m http.server 8080
```

Then open `http://localhost:8080/` (or the port printed by `serve`).

### Running Automated Site Checks Locally

```bash
node -c main.js
node .github/scripts/check-site.mjs
```

---

## Branch, Merge & Handoff Workflow

1. **Feature branches only:** All edits are made on a dedicated feature branch (e.g., `feat/...`, `fix/...`, `chore/...`) — never commit directly to `main`.
2. **Local verification:** Run `node .github/scripts/check-site.mjs` and inspect visual changes before requesting approval.
3. **Owner approval required:** Mohamed Bassem Khemissi approves scope, public claims, and every merge/push to `main`.
4. **Deployment:** Merging into `main` (`git merge --no-ff <branch>`) and pushing `origin main` publishes automatically via GitHub Pages.
5. **Handoff protocol & audit reports:** Shared Noah ↔ Antigravity handoff protocol and dated round reports (`YYYY-MM-DD - Antigravity - Website Audit And Improvements Report.md`) are stored in Google Drive at:
   `Google Drive > DigiBuild Solutions > Reports > 10 - Noah`

---

## Strict Site Content & SEO Rules

- **No unverified claims:** Never publish unverified experience/volume numbers, certifications, liability/sign-off promises, unconfirmed software claims, or third-party projects presented as DigiBuild client work.
- **Founder-led honest wording:** Keep legal and footer copy accurately describing DigiBuild Solutions as the independent remote BIM & CAD production activity of Mohamed Bassem Khemissi in Tunis, Tunisia until formal business registration completes.
- **Keep Google Search Console verification intact:** Never remove or alter `<meta name="google-site-verification" content="HvKOWm2HOJs8gT8NH6YOB4YpwQ8wSsTO8or5FkzGZG0" />` inside `<head>` of `index.html`.
- **Exact `FAQPage` JSON-LD match:** Any `FAQPage` structured data must match the visible FAQ questions and answers character-for-character.
- **Automated CI enforcement:** `.github/workflows/site-checks.yml` runs on every push and pull request and fails if any sitemap route is missing, any internal link or anchor is broken, any banned claim string appears in site files, `FAQPage` schema diverges from visible text, or the `google-site-verification` meta tag is missing.
