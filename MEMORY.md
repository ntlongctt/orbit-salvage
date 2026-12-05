# Orbit Salvage project memory

## Current state

- `[implemented]` The independently authored city maps grow in both width and height: lakeside neighborhood (12 blocks, 1,348 × 1,000), market town (25, 1,896 × 1,780), urban district (49, 2,696 × 2,542), and twin-center metropolis (88, 4,204 × 3,026). The campaign HUD and Dev mode show block counts; the map data drive streets, landmarks, camera bounds, minimap, traffic loops, spawn, and item pools.
- `[người dùng chốt]` The city is the default mode and has four stages in rising difficulty, each with its own map, timer, and targets. The three space stages are linked separately via `?mode=orbit`.
- `[implemented]` Dev mode edits all four city stages and can open any of them directly with `Thử màn`. A v2 single-city configuration migrates to the third city stage, which inherits its original default goals. Legacy space and item settings keep their previous behavior.
- `[measured]` On the resized maps, simulation cleared 32 seeds per stage. Median bot completion times were 3.6, 8.5, 21.1, and 33.2 seconds, with limits of 65, 68, 75, and 65 seconds. Checked increasing dimensions, reachable targets, bounds, traffic lanes, progression, retry, direct stage launch, v2 migration and sustained drag.
- `[measured]` City checks passed for 40 seeded simulations, reachable targets, deterministic replay, camera movement, and v2 configuration compatibility. At a 390 × 844 browser viewport the full canvas fit without horizontal overflow, pointer drag increased the score, and Dev mode displayed the city settings.
- `[implemented]` City drag now controls direction and speed while the pointer is held, so movement continues beyond the visible area. Release, cancellation, and pause clear input. A regression check covered sustained movement, reversal at the world edge, release, keyboard input, and the original space stages' direct drag.
- `[implemented]` The prototype has three timed stages, pointer/touch drag, keyboard movement, hole growth, target collection, hazards, pause, retry, and completion states.
- `[implemented]` Mobile portrait layout puts the game first and uses direct canvas drag input.
- `[implemented]` `dev.html` provides local configuration for item labels, item points, stage goals, stage timers, and map presets.
- `[implemented]` Dynamic map generation now keeps the stage item pool and target quantities while randomizing positions inside map-specific safe zones. Each stage supports a seed, minimum distance, retry budget, and per-run randomization toggle.
- `[implemented]` Default balance was raised in the next iteration: playfield height is 720 logical units, object pools are denser, stage targets are higher, and hazards appear earlier with staged item zones.
- `[implemented]` `dev.html` exposes dynamic or preset generation, seed, minimum distance, and per-run randomization controls.
- `[implemented]` `game-config.js` normalizes and persists the shared configuration in `localStorage`, and the game reads it at startup.
- `[verified]` Desktop keyboard/mouse flow, stage progression, timeout/retry, hazard behavior, and mobile touch input were checked in a browser.
- `[verified]` Mobile viewport checks passed for no horizontal overflow, direct canvas dragging, and zero page errors.
- `[verified]` Dev-mode edits for item points, stage time, stage goals, and map were saved and reflected in the game. Dev-mode mobile layout passed without horizontal overflow.
- `[verified]` Local browser run rendered a dynamic first stage, a changed seed produced a different arrangement, direct drag collected items, and browser console had no errors or warnings.
- `[verified]` Local browser run shows the taller, denser first stage with 32 crystal and 10 cell goals, multiple hazards, and no runtime errors or warnings.
- `[done]` Dev-mode production deployment is READY at `https://orbit-salvage-tau.vercel.app/dev.html`.
- `[verified]` Production serves the dev-mode page and shared config script. The temporary automation bypass used for verification was revoked afterward.
- `[assumed]` The project will be deployed as a static Vercel site with no build step.

## Settled decisions

- `[user chốt]` Move the project into `/Users/longnguyen/workspace`, initialize Git, publish it to the user's personal GitHub, and deploy it on Vercel.
- `[call của assistant]` The repository and Vercel project name will be `orbit-salvage`, matching the prototype title.

## Open work

- `[done]` GitHub authentication was renewed, and the public remote `https://github.com/ntlongctt/orbit-salvage` received the `main` branch.
- `[done]` Vercel authentication was completed for `ntlongctt`.
- `[done]` Vercel project `ntlongctts-projects/orbit-salvage` was created and linked to the GitHub repository.
- `[done]` Production deployment is READY at `https://orbit-salvage-tau.vercel.app`.
- `[verified]` A Vercel-authenticated curl request returned the deployed `index.html`. The temporary automation bypass used for verification was revoked afterward.
- `[done]` The mobile drag layout was pushed as commit `189ca0b` and deployed to production.
- `[done]` The on-screen directional pad removal was pushed as commit `03b4110` and deployed to production. Direct touch dragging remains the mobile control.
- `[verified]` Production HTML no longer contains the control markup, while direct mobile canvas dragging still passes. The temporary automation bypass used for verification was revoked afterward.
- `[user chốt]` Dev-mode configuration remains local-only for this static prototype. JSON export/import is the handoff path between devices.
- `[call của assistant]` Dynamic generation is the default for all three stages. Preset layouts remain available as a fallback in Dev mode.

- `[done]` Dynamic-map commit `800d663` was pushed to GitHub and deployed to `https://orbit-salvage-tau.vercel.app`. The temporary Vercel automation bypass used for verification was revoked afterward.
- `[done]` Difficulty rebalance commit `e45ae57` was pushed to GitHub and deployed to `https://orbit-salvage-tau.vercel.app` with Vercel status READY.
- `[user chốt]` Ship the city map and sustained-drag fix via GitHub `main` to the existing Vercel production project.
- `[measured]` Release preflight passed JavaScript syntax, the drag regression scenarios and `git diff --check`.
- `[người dùng chốt]` Release the four-stage campaign with 12, 25, 49 and 88 blocks through GitHub `main` and the existing Vercel production integration.
- `[measured]` Release preflight passed all 128 seeded campaign runs, the drag regression check, JavaScript syntax and `git diff --check`.
- `[open]` Human completion times and difficulty are still unmeasured.
