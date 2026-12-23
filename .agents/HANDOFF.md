# Indore City Ride — Claude Code handoff

## Snapshot from 23 December 2026

Read [project context](PROJECT-CONTEXT.md), [rules](../AGENTS.md), CONTRIBUTING.md,
RAJWADA.md and RAJWADA-DATA.md. Verify current local and remote state before resuming.

## Visual target

The user picked **2. Cinematic Realism**. Open [the exact chosen panel](references/cinematic-realism.svg) in a browser or read [the original PNG](references/rajwada-four-styles.png) with a vision tool. The PNG is 1536 × 1024, selected panel at upper right, x 771–1535, y 0–508. The SVG shows that region of the embedded original, without regenerating it. Compare with [actual gameplay](../docs/views/homereview.jpg) and [mobile](../docs/views/landscape.jpg). These are different. Do not present concept art as a game screenshot.

The desired scene is a full cyclist seen from behind on a warm, sunlit Rajwada street with authentic weathered materials, layered façades, detailed pedestrians, rickshaws, real businesses, trees and believable light. Use real Rajwada geometry over the concept's invented architecture. Keep interactive 3D, controls and mobile play. The user is open to higher-end graphics libraries. No engine migration has been started.

## Git and release state

- Repo https://github.com/Dipeshpal/indore-city-ride · public site https://indore-city-ride.vercel.app/ · Vercel project name dipesh.
- Main at 3495bf4, PR #1 merged, production verified, CI passed. Includes first cinematic pass, tree clearance, 2 km expansion, 92 shop destinations and Street View work.
- The credits, cursor and stripe changes at 241d4ee were pushed on feature/high-court-credits and inherited by feature/cinematic-realism. [Push CI passed](https://github.com/Dipeshpal/indore-city-ride/actions/runs/51241100623). At the snapshot, main did not contain these changes. A preview deployment alone does not update production.
- Shared guidance, skills and original concept references are tracked in the repository. Keep private configuration and logs local.
- User wants milestone commits and pushes so each gets a Vercel preview, early links for review, continued work in parallel, code review and actual browser verification. They requested the owner be the only person able to merge main. Follow CONTRIBUTING.md, use focused branches and PRs, check both push and PR jobs, no auto-merge. Preview links can require Vercel login. A preview is not production. Check owner authorization and branch requirements before merging. Verify the public site after deploy.

## Resume here

1. Review 241d4ee against main. It adds the idle cursor timer, road stripes and credits. Confirm /credits and /credits/ both work on Vercel, including the image. Confirm the desktop link and mobile menu. Name **Dipesh Paul** is from https://dipeshpal.in/ (GitHub handle Dipeshpal). Review road paint on MG Marg, bridge edges, Palasia and Gopal Mandir Road. Main road dashes are white, median markings and painted kerbs alternate black/white. The hand should hide after 1.3 s idle on the ride canvas and return on movement. No cursor change is intended over UI controls.
2. **High Court Square remains unfinished.** User wants Ranjeet Singh, Indore's dancing traffic officer, with a moonwalk and traffic signals. Credits currently mention him, but there is no animated officer, stop or interaction. Codex proposed a fictional uniformed traffic officer with original dance-inspired hand signals and a written credit. No source footage or likeness was supplied. Do not claim the character is present. In the existing map the High Court pin is near [2105,-341]. MG Marg has two carriageways around z -335 and -323 at x 2105, so inspect the median and existing kerbs before positioning anything. Add a safe Go to stop, avoid obstructing scripted traffic, implement collision and visibility culling, and verify the location visually. See street.js traffic(), ride.js starts, places, street label logic, index.html #jump and frontages.js kerbs. Reference https://indianexpress.com/article/india/demotion-indore-famous-dancing-cop-stripped-of-his-rank-10504180/
3. **Improve graphics toward the selected panel.** The user asked why they still fall short. Current actors are procedural primitives, most windows repeat, heights are estimates, sunlight is cached and moving actors have blob shadows. The latest discussion proposed better grounding for moving actors, reflections and lighting. None of that second graphics pass has been implemented. Budget GPU cost and memory, especially on mobile. Compare before/after screenshots on the same route, with full-bike view, and measure frame timing before claiming performance.
4. **Exact 2 km reconstruction is incomplete.** The geographic footprint has been expanded, not every shop or elevation verified. Continue block by block with Google Maps and Street View. Record coordinates, dated public evidence and uncertainty. Keep original assets. Do not commit copied panoramas, guess shop names or imply verified entrances based on POI points. Check tree crowns against new custom geometry. See PROJECT-CONTEXT.md for coverage and tools.
5. Verify the full flow, review the diff, push milestones, and report actual production and preview status separately with screenshots and specific gaps.

## Verification

Run npm run build. Use npm start for 127.0.0.1:5185. Serve dist on 5186 using python -m http.server 5186 --directory dist --bind 127.0.0.1 in another shell. Run python audit.py, python verify.py, python speed.py http://127.0.0.1:5186/ and python check.py. These use Python Playwright and Edge on Windows. Run the graphics-heavy checks sequentially if GPU contention causes timeouts. See .github/workflows for CI. On compact screens open #menu before selecting #jump. Check top-level browser errors, desktop/portrait/landscape, controls, map zoom/drop and High Court clearance. Inspect git diff --check and git status. No tests of an officer exist yet.

The previous main passed road audit, ride verification, speed/braking, mobile two-finger boost + steering, and 96 rideable drops (92 shops + four boundary samples). The farthest shop drop was 41 m from its pin. On the current feature branch a local production build and mobile credits navigation passed, and browser computed cursor changed from none to grab on movement. The credits hero image path was changed to the final bundled version after that browser check. Recheck the final bundle.
