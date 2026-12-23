---
name: indore-ride-review
description: Review Indore City Ride gameplay, visual fidelity, map gestures and mobile controls in the browser. Use for requested game testing, graphics comparisons or release checks.
---

# Ride review

Read AGENTS.md for browser memory requirements and CONTRIBUTING.md for setup.
Match checks to the requested change. Use separate terminals for the two servers.

- Build with npm run build. Run npm start on 127.0.0.1:5185.
- Serve dist via python -m http.server 5186 --directory dist --bind 127.0.0.1.
- For roads use python audit.py. For tour, input and collisions use python verify.py.
  For production controls use python speed.py http://127.0.0.1:5186/.
  Run GPU-heavy browser checks sequentially if resource contention affects results.
- Inspect the views captured by python check.py. Compare the same route and camera
  before and after. Check Rajwada, the changed street and a distant map drop.
- Test landscape and portrait with touch enabled. Open the menu, select a destination,
  steer while boosting, brake, switch camera, pinch the map and tap to place the rider.
- For releases, check failed network requests, console errors, credits navigation
  and asset loading on the actual deployed URL. Report the commit, URL, viewport,
  observed behavior and unverified cases. Distinguish emulation from physical devices.
