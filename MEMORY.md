# Orbit Salvage project memory

## Current state

- `[implemented]` A single-file browser prototype lives at `index.html`.
- `[implemented]` The prototype has three timed stages, pointer/touch drag, keyboard movement, hole growth, target collection, hazards, pause, retry, and completion states.
- `[verified]` Desktop keyboard/mouse flow, stage progression, timeout/retry, hazard behavior, and mobile touch input were checked in a browser.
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
