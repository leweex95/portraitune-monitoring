# Portraitune Monitoring

Operational, evaluation and unit economics monitoring.

## Development

Requires Node.js 22 and a locally running Portraitune core API.

- `npm ci` installs the locked browser-test tooling.
- `npm run build` creates the ignored `dist/` output.
- `npm run dev` serves the dashboard at `http://127.0.0.1:4174`.
- `npm run check` runs the build, unit tests, and Chromium browser tests.
- Browser tests need Chromium installed with `npx playwright install chromium`.
- Set `PORTRAITUNE_CORE_DIR` to a core checkout to run the canonical-schema
  compatibility check. CI pins the compatible core revision.

The dashboard reads only the versioned local API on `127.0.0.1:8765`. It does
not calculate evaluation metrics, display photographs or sensitive payloads,
run provider inference, or trigger promotion/rollback actions. Fixture evidence
is shown as provisional and is never empirical quality or calibration evidence.

Read `AGENTS.md` before making changes. See `docs/ARCHITECTURE.md` for repository
boundaries and `portraitune` core's `docs/EVALUATION.md` for acceptance criteria
and evidence limitations.
