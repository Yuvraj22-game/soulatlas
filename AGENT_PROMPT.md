# VS Code coding agent prompt

You are a senior full-stack Python and JavaScript developer. Work inside this existing SoulAtlas repository. Your goal is to polish, test, and deploy a free, mobile-first, accessible astrocartography web application without changing its reproducible calculation engine. Read README.md, engine.py, app.py, static/ and tests/ before making edits. Do not create a separate scaffold or replace the backend with mock data, an LLM, a different astrology API or a JavaScript approximation.

## Non-negotiable numerical compatibility
- Preserve pyswisseph 2.10.3.2 (Swiss Ephemeris 2.10.03), Moshier/equatorial flags, UTC conversion, sidereal time, 40 planetary lines, 3601 samples, spherical KD-tree distances, 6371 km radius, Gaussian decay of 350 km, exact signed category weights and normalization, and original PST-geo city data/filters/corrections.
- Keep the Original, Personalized and Equal weights modes. Personalized priorities A+B+D must produce the exact original 35% career / 25% love / 20% home / 15% purpose / 5% peace mix. Treat other answers as profile information, not fabricated astronomical evidence.
- Run the included regression tests before and after changes. Do not hardcode results based on any birth date. The engine regression fixture must use a synthetic timestamp (currently 1801-01-02 03:04 UTC), never a real person's birth details; preserve its expected rankings and highlights unless the engine itself is intentionally changed. Keep original-v1 stable. Any future improved data/scoring must be a separately versioned opt-in mode with independent tests.

## Requested improvements
1. Preserve the 19-question step-by-step flow, previous/next navigation, up-to-three priority selection, precise date/local time, IANA timezone, and DST ambiguity handling. Add accessible keyboard interaction and a clear way to review answers. Avoid collecting names, emails or precise addresses.
2. Polish the existing HTML/CSS/vanilla JS UI with a distinct original brand, a responsive light theme, tasteful animation, loading and error states, and reduced-motion support. Keep all calculations server-side.
3. Improve the world map with pan/zoom, hover labels and line explanations, without altering geometry or scores. Retain planet/angle toggles, JSON and PNG exports, and category highlights. Make the geographical database limitations clear.
4. Add API validation tests, browser tests for the complete flow, and tests for different time zones, midnight rollover, invalid time, DST gaps, and repeated clock times. Handle failures gracefully. Add sensible request limits, HTTPS guidance, and avoid request-body logging or persistent birth-data storage.
5. Provide deployment instructions for a Python web-service host and Docker. Do not promise free hosting; verify current pricing if researching providers. Preserve all data attributions and AGPL licensing, and keep the corresponding-source download complete. Do not copy Hint branding or proprietary assets or claim identical Hint results. Explain that scores are model outputs, not compatibility probabilities or scientifically proven predictions.

## Deliverables
Make the changes in the existing files. Run the backend unit tests and an actual browser smoke test. Report changed files, commands, test results and remaining issues. Do not claim untested features work. Keep the project easy for a student to understand and maintain.
