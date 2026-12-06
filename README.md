# SoulAtlas — Discover Where You Belong

An independent astrocartography website. It does not use Hint's private algorithm, AI-generated positions, or paid APIs. For entertainment and reflection only.

## Run on macOS / Linux (Python 3.11.18)

```bash
cd SoulAtlas
python3 -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade pip
pip install -r requirements.txt
python -m uvicorn app:app --reload
```

Open http://127.0.0.1:8000. API documentation: http://127.0.0.1:8000/docs. Windows activation: `.venv\Scripts\activate`.

## Reproduce the original report
Personalized mode uses exactly 35% career, 25% love, 20% home, 15% purpose, and 5% peace for career advancement, romantic connection, and financial prosperity. Original mode always uses those weights. Other choices modify only the overall category weights. Neutral mode uses 20% each. No birth-specific hardcoding exists in the engine. The other quiz answers describe the profile and are not hidden numerical inputs.

The original engine used Swiss Ephemeris 2.10.03 (PyPI wrapper 2.10.3.2), Moshier geocentric equatorial positions, Greenwich sidereal time, spherical coordinates, 3601 samples per planetary line, KD-tree nearest chord distances converted into spherical arc distances with radius 6371 km, and `exp(-(distance/350)**2)`. Category scores retain all original signed planet-angle coefficients. Overall is the weighted sum; no clipping. Scores displayed ×100. Home is nearest Moon IC, career/love/peace/purpose are highest respective category score, growth is nearest Jupiter MC. Featured reference line is not necessarily the strongest contribution for every chart. City rankings are computed live from the same 1,202 historical records used in the chat. Some historical names, duplicate-name exclusions, approximate coordinates and country labels remain deliberately preserved. This is not a comprehensive modern city index. A city label does not affect global geocentric geometry; the correct IANA time zone is necessary to derive UTC. If birth time is ambiguous during a DST change, select the correct occurrence. No account or server-side persistence: the request is processed in memory, and only incomplete questionnaire answers are kept in browser local storage. Birth details and results are not saved there. Hosting providers may log requests or traffic; use HTTPS and avoid collecting birth information unnecessarily.

## Verify
```bash
python -m unittest discover -s tests -v
npm run test:browser
```
Engine regression tests use a deliberately synthetic UTC timestamp (1801-01-02 03:04 UTC), not a real person's birth details. API and browser tests use fictional example locations and dates. The API also verifies repeated identical requests return identical calculation results.

## Deployment
### Render Blueprint (single web service)

1. Push this repository to a Git provider connected to your Render account.
2. In Render, choose **New → Blueprint**, select the repository, and apply the checked-in `render.yaml`.
3. The Blueprint installs the pinned Python dependencies, builds one FastAPI service, binds Uvicorn to `0.0.0.0:$PORT`, and checks `/api/health`. Render provides HTTPS at the service's assigned `onrender.com` address.
4. Open the assigned HTTPS URL and verify `/api/health`, `/api/docs-source`, and the share controls. `PUBLIC_SITE_URL` is set to `https://soulatlas.onrender.com` in the Blueprint; if Render assigns a different service domain or you use a custom domain, update it in the Render dashboard to the exact HTTPS origin (for example `https://atlas.example`) and redeploy.
5. Social preview metadata is served from the home page and uses `/static/social-preview.png`. Social platforms may cache previews; use their preview refresh tools after a metadata change.

The Blueprint selects Render's `free` plan where available. Plan availability, limits, and terms can change; confirm them in Render before publishing. The application stores no user reports on disk, so it does not depend on persistent storage. Do not deploy as a static-only site.

## Licensing and data
Application code: GNU AGPL-3.0-or-later (see LICENSE). Swiss Ephemeris is dual-licensed; a public service must comply with AGPL (including offering corresponding source to users) or obtain the professional license. See https://www.astro.com/swisseph/swephinfo_e.htm and https://github.com/astrorigin/pyswisseph. The source endpoint offers a ZIP of the application, tests, data and notices. Keep it updated when deploying changes. If distributing dependencies, preserve their licenses too; review your obligations before publishing.

`data/cities.data` is the original unmodified city data file from PST-geo (LPPL 1.3c), obtained from TeX Live. Source: https://ctan.org/pkg/pst-geo and https://mirrors.ctan.org/graphics/pstricks/contrib/pst-geo/data/cities.data. LPPL text: https://www.latex-project.org/lppl/lppl-1-3c/. The application parses it and applies the same city-name deduplication and coordinate adjustments as the original report. No Hint code, logo, or assets are included.

`static/world.png` is a rendered illustration from Matplotlib Basemap 2.0.0 low-resolution coastline/country boundary data (GSHHG and other bundled data; see licenses/ and https://github.com/matplotlib/basemap). The static map is not a political boundary authority. Regeneration script: `make_background.py`. Optional regeneration dependencies: matplotlib==3.10.8, basemap==2.0.0.

## Privacy and security

The app does not add accounts, analytics, cookies, or birth-data persistence. The `/api/report` request is processed in memory and no application log contains the request body. Generated share cards contain only the Soul Home result, a profile archetype label, the relevant planetary line, the public URL, and a generic entertainment disclaimer; they omit birth date, time, birthplace, and questionnaire answer text. The provider or reverse proxy may still retain normal HTTP access logs, so use HTTPS and do not enter precise addresses or names; a city/country label is sufficient.

The API limits JSON request bodies to 16 KiB, validates date/time shapes and IANA time zones, rejects impossible DST gaps, and exposes both DST occurrence choices. At most two calculations run concurrently per service instance; excess requests receive an explicit 503 response. The application response includes basic browser security headers. Render terminates HTTPS; use provider-level abuse controls if your traffic requires rate limiting.

Astrocartography scores are interpretive model outputs, not compatibility probabilities or scientifically proven predictions. The historical city database is not a comprehensive modern city index.

## Docker

Build and run the same Python 3.11.18 service in a container:

```bash
docker build -t soulatlas .
docker run --rm -p 8000:8000 soulatlas
```

Open `http://localhost:8000`. The container reads `PORT` (defaulting to 8000). For another Python web-service host, use the same start command as the Blueprint:

```bash
uvicorn app:app --host 0.0.0.0 --port $PORT --proxy-headers --forwarded-allow-ips=*
```

## Browser smoke tests

With Node.js and Playwright available:

```bash
npm install
npx playwright install chromium
npm run test:browser
```

The test starts a local Uvicorn server, completes the 19-question flow, submits a synthetic UTC birth instant, verifies both share-card PNG dimensions, and checks that results and downloads are available. It uses no real user birth information.

## Interface and local privacy

The interface uses the existing HTML, CSS, and vanilla JavaScript architecture. Celestial illustrations and the world map are served locally; there are no paid map, geocoding, or astrology APIs and no remote image or font dependencies. The responsive results include the live planetary map, recommended city leaderboard, category model outputs, comparison, and downloadable/shareable cards.

Incomplete questionnaire answers are saved in that browser's local storage so a user can resume. Birth date, time, place, time zone, and calculated report are not saved to local storage or a server-side database. Clearing the browser's site data removes the saved questionnaire progress. The optional device time-zone suggestion is explicitly user-selected and should only be used when it matches the birthplace time zone.
