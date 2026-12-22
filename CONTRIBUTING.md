# Contributing to Indore City Ride

Fork the repository and create a focused branch from the latest main. Run `npm ci` and `npm start`. Use a recent Node.js release and Python 3. Open http://127.0.0.1:5185/.

## Pull requests

1. Keep each PR focused. Explain how to reproduce the issue and test the fix. Include the relevant street or starting location.
2. Run `npm run build`. Install Playwright with `python -m pip install playwright`. On Linux or macOS run `python -m playwright install chromium`. Windows tests use Edge.
3. With the local server running, run `python audit.py`, `python verify.py` and `python speed.py`. Include screenshots for changes to scenery or controls.
4. Link public evidence for named shops and landmarks. Leave uncertain signs unnamed. Use original or appropriately licensed assets. Never commit copied Street View images, secrets, local browser data, generated dist files or raw map dumps.
5. Open a PR against main. Address feedback and resolve conversations before requesting a final review. Only @Dipeshpal merges into main. Do not enable auto-merge.

GitHub Actions runs the build and browser checks. The Vercel Git integration creates previews for eligible branches and deploys main to production. No Vercel token is needed in a PR.

Contributions of original code are licensed under MIT. Preserve the separate data and asset terms in CREDITS.md.
