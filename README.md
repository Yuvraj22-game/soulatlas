# 🌍 SoulAtlas — Discover Where You Belong

> **Somewhere in the world, you belong.**

[![Live Demo](https://img.shields.io/badge/Live_Demo-SoulAtlas-8B5CF6?style=for-the-badge)](https://soulatlas.onrender.com/)
[![Python](https://img.shields.io/badge/Python-3.11-3776AB?logo=python&logoColor=white)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-009688?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![License](https://img.shields.io/badge/License-AGPL--3.0--or--later-blue)](LICENSE)

## 🚀 Live website

**[Try SoulAtlas for free → https://soulatlas.onrender.com/](https://soulatlas.onrender.com/)**

No accounts, subscriptions or paid APIs required. The free Render instance may take a little longer to respond after inactivity.

## About

SoulAtlas is an independent, full-stack astrocartography application that maps the astronomical positions of planets at a person's birth onto the Earth. It combines a 19-question personal profile, an astronomical calculation engine and geographical scoring heuristics to explore locations symbolically associated with career, relationships, belonging, prosperity and personal growth.

Unlike a static horoscope generator, SoulAtlas calculates planetary positions and geographical lines from the supplied birth date, local time and IANA time zone. It does not use Hint's private algorithm, AI-generated planetary positions or paid APIs, and is not affiliated with Hint.

**For entertainment and personal reflection only. Astrology is not a scientifically validated method of predicting life outcomes.**

## ✨ Features

- Interactive 19-question questionnaire with progress and local resume support.
- Personalized birth-chart-based astrocartography calculations using Swiss Ephemeris.
- Forty planetary lines covering the AC, DC, MC and IC angles.
- Six destination categories: soul home, career, love, inner peace, growth and life purpose.
- Worldwide city rankings from 1,202 historical location records, plus a Japan comparison.
- Interactive world map with zoom, pan, planet filters and city details.
- City comparison, adjustable scoring modes and planetary explanations.
- Downloadable map, JSON report and shareable Soul Home cards with a public website link.
- Responsive celestial-themed interface for desktop and mobile.
- No account, analytics, paid API or server-side report database.

## 🛠️ Technology stack

| Layer | Technology |
|---|---|
| Frontend | HTML5, CSS3, vanilla JavaScript |
| Backend | Python 3.11.18, FastAPI, Uvicorn |
| Astronomical engine | Swiss Ephemeris 2.10.03 (pyswisseph 2.10.3.2), Moshier |
| Numerical processing | NumPy, SciPy, KD-tree nearest-neighbour search |
| Geographical data | PST-geo city dataset, locally served world map |
| Testing | Python unittest, Playwright |
| Deployment | Render Blueprint, Docker |
| License | GNU AGPL-3.0-or-later |

## How it works

```mermaid
flowchart TD
    A[19-question profile and birth details] --> B[FastAPI input validation and UTC conversion]
    B --> C[Swiss Ephemeris planetary positions]
    C --> D[40 geographical planetary lines]
    D --> E[Distance calculations against city dataset]
    E --> F[Category scores and weighted rankings]
    A --> F
    F --> G[Interactive atlas and shareable results]
```

The birth instant determines the planetary geometry. Selected priorities affect the overall ranking weights; other questionnaire answers describe the personal profile rather than changing the astronomical positions.

## 💻 Local installation

### macOS / Linux (Python 3.11.18)

```bash
git clone https://github.com/Yuvraj22-game/soulatlas.git
cd soulatlas
python3 -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade pip
pip install -r requirements.txt
python -m uvicorn app:app --reload
```

Open [http://127.0.0.1:8000](http://127.0.0.1:8000). API documentation: [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs).

Windows virtual environment activation: `.venv\Scripts\activate`.

## Calculation engine and reproducibility

### Scoring modes

Personalized mode uses exactly 35% career, 25% love, 20% home, 15% purpose, and 5% peace for career advancement, romantic connection, and financial prosperity. Original mode always uses those weights. Other choices modify only the overall category weights. Neutral mode uses 20% each. No birth-specific hardcoding exists in the engine. The other quiz answers describe the profile and are not hidden numerical inputs.

### Mathematical methodology

The original engine uses Swiss Ephemeris 2.10.03 (PyPI wrapper 2.10.3.2), Moshier geocentric equatorial positions, Greenwich sidereal time, spherical coordinates, 3601 samples per planetary line, KD-tree nearest chord distances converted into spherical arc distances with radius 6371 km, and `exp(-(distance/350)**2)`.

Category scores retain all original signed planet-angle coefficients. Overall is the weighted sum; no clipping. Scores are displayed ×100. Home is nearest Moon IC; career, love, peace and purpose are the highest respective category scores; growth is nearest Jupiter MC. The featured reference line is not necessarily the strongest contribution for every chart.

City rankings are computed live from the same 1,202 historical records used in the original report. Some historical names, duplicate-name exclusions, approximate coordinates and country labels remain deliberately preserved. This is not a comprehensive modern city index.

A city label does not affect global geocentric geometry; the correct IANA time zone is necessary to derive UTC. If birth time is ambiguous during a DST change, select the correct occurrence.

## 🧪 Testing

```bash
python -m unittest discover -s tests -v
```

Engine regression tests use a deliberately synthetic UTC timestamp (1801-01-02 03:04 UTC), not a real person's birth details. API and browser tests use fictional example locations and dates. The API also verifies repeated identical requests return identical calculation results.

### Browser smoke tests

With Node.js and Playwright available:

```bash
npm install
npx playwright install chromium
npm run test:browser
```

The test starts a local Uvicorn server, completes the 19-question flow, submits a synthetic UTC birth instant, verifies both share-card PNG dimensions, and checks that results and downloads are available. It uses no real user birth information.

## ☁️ Deployment

### Render Blueprint (single web service)

1. Push this repository to a Git provider connected to your Render account.
2. In Render, choose **New → Blueprint**, select the repository, and apply the checked-in `render.yaml`.
3. The Blueprint installs the pinned Python dependencies, builds one FastAPI service, binds Uvicorn to `0.0.0.0:$PORT`, and checks `/api/health`. Render provides HTTPS at the assigned `onrender.com` address.
4. Open the assigned HTTPS URL and verify `/api/health`, `/api/docs-source`, and the share controls. `PUBLIC_SITE_URL` is set to `https://soulatlas.onrender.com` in the Blueprint; update it to the exact HTTPS origin in the Render dashboard if the domain changes, then redeploy.
5. Social preview metadata is served from the home page and uses `/static/social-preview.png`. Social platforms may cache previews; use their preview refresh tools after a metadata change.

Search engines can fetch `/sitemap.xml` and `/robots.txt`. Both use `PUBLIC_SITE_URL`; the robots file allows public pages and points to the sitemap while excluding API and documentation paths.

The Blueprint selects Render's `free` plan where available. Plan availability, limits and terms can change; confirm them in Render before publishing. The application stores no user reports on disk and does not depend on persistent storage. Do not deploy as a static-only site.

### Docker

Build and run the same Python 3.11.18 service in a container:

```bash
docker build -t soulatlas .
docker run --rm -p 8000:8000 soulatlas
```

Open `http://localhost:8000`. The container reads `PORT` (defaulting to 8000). For another Python web-service host, use the same start command as the Blueprint:

```bash
uvicorn app:app --host 0.0.0.0 --port $PORT --proxy-headers --forwarded-allow-ips=*
```

Only trust forwarded headers from a trusted proxy; restrict the allowed proxy addresses when the deployment environment permits it.

## 🔒 Privacy and security

The app does not add accounts, analytics, cookies or birth-data persistence. The `/api/report` request is processed in memory and no application log contains the request body. Generated share cards contain only the Soul Home result, a profile archetype label, the relevant planetary line, the public URL and a generic entertainment disclaimer; they omit birth date, time, birthplace and questionnaire answer text. The provider or reverse proxy may still retain normal HTTP access logs, so use HTTPS and do not enter precise addresses or names; a city/country label is sufficient.

The API limits JSON request bodies to 16 KiB, validates date/time shapes and IANA time zones, rejects impossible DST gaps and exposes both DST occurrence choices. At most two calculations run concurrently per service instance; excess requests receive an explicit 503 response. The application response includes basic browser security headers. Render terminates HTTPS; use provider-level abuse controls if your traffic requires rate limiting.

### Interface and local privacy

The interface uses the existing HTML, CSS and vanilla JavaScript architecture. Celestial illustrations and the world map are served locally; there are no paid map, geocoding or astrology APIs and no remote image or font dependencies. The responsive results include the live planetary map, recommended city leaderboard, category model outputs, comparison and downloadable/shareable cards.

Incomplete questionnaire answers are saved in that browser's local storage so a user can resume. Birth date, time, place, time zone and calculated report are not saved to local storage or a server-side database. Clearing the browser's site data removes saved questionnaire progress. The optional device time-zone suggestion is explicitly user-selected and should only be used when it matches the birthplace time zone.

## Limitations

Astrocartography scores are interpretive model outputs, not compatibility probabilities or scientifically proven predictions. They may be negative or exceed 100. The historical city database is not a comprehensive modern city index. Results depend on the accuracy of the birth instant and the chosen scoring weights. Use real-world considerations for important life decisions.

## 📄 Licensing and data attribution

- **Application code:** GNU AGPL-3.0-or-later (see [LICENSE](LICENSE)). Swiss Ephemeris is dual-licensed; a public service must comply with AGPL (including offering corresponding source to users) or obtain the professional license. See the [Swiss Ephemeris information](https://www.astro.com/swisseph/swephinfo_e.htm) and [pyswisseph repository](https://github.com/astrorigin/pyswisseph). The source endpoint offers a ZIP of the application, tests, data and notices. Keep it updated when deploying changes. If distributing dependencies, preserve their licenses too; review your obligations before publishing.
- **City data:** `data/cities.data` is the original unmodified city data file from PST-geo (LPPL 1.3c), obtained from TeX Live. Sources: [PST-geo](https://ctan.org/pkg/pst-geo), [cities.data](https://mirrors.ctan.org/graphics/pstricks/contrib/pst-geo/data/cities.data), [LPPL 1.3c](https://www.latex-project.org/lppl/lppl-1-3c/). The application parses it and applies the same city-name deduplication and coordinate adjustments as the original report. No Hint code, logo or assets are included.
- **World map:** `static/world.png` is a rendered illustration from Matplotlib Basemap 2.0.0 low-resolution coastline/country boundary data (GSHHG and other bundled data; see `licenses/` and the [Basemap repository](https://github.com/matplotlib/basemap)). The static map is not a political boundary authority. Regeneration script: `make_background.py`. Optional regeneration dependencies: `matplotlib==3.10.8`, `basemap==2.0.0`.

## Contributing

Issues, suggestions and pull requests are welcome. Please preserve the mathematical engine's reproducibility, respect the privacy of users, and run the regression and browser tests before submitting changes.

---

**SoulAtlas — A map for curiosity. Space for your own meaning.**

[Explore your Soul Home](https://soulatlas.onrender.com/) · [GitHub repository](https://github.com/Yuvraj22-game/soulatlas)
