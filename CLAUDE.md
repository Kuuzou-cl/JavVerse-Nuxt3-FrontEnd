# JavVerse website

Nuxt 4 site, copied from Jav4Free. Setup, deployment and statistics are in `README.md`.

## The three repositories

They sit side by side in the same folder and run on the same VPS. The three are public: no secrets,
server addresses or business data in them.

| Repository | What it is |
|---|---|
| `Jav4Free-NodeJS-API-MySQL` | Internal API and database, shared by both sites |
| `Jav4Free-Nuxt3-FrontEnd` | https://jav4free.watch, with the admin area |
| `JavVerse-Nuxt3-FrontEnd` | https://javverse.watch, a copy of the former with its own look, ads and statistics |

Improvements are usually made in Jav4Free first and applied here as single commits. Do not merge its `main`:
it would bring the admin area, which this site does not have. To see what is missing here
(`git remote add upstream https://github.com/Kuuzou-cl/Jav4Free-Nuxt3-FrontEnd.git` in a new clone):

```bash
git fetch upstream && git diff --stat upstream/main main
```

Keep what is its own: name, domain, colours, logo, ports, `utils/adZones.ts` and its statistics.

## Before publishing

- **Pushing `main` deploys to production.** Commit and push only when asked, then follow the run
  (`gh run watch`) and check the live site.
- There are no automated tests: run `npm run build` and try the change in a browser, also on a phone width.
- Check the age notice when touching layouts, the player or the ads: nothing of them loads until it is
  accepted (`composables/useAgeGate.ts`).
- `deploy/nginx.conf` is installed on each deploy: edit it here, never on the server.

## Conventions

- Code, comments, README and commits in English (`feat:`, `fix:`, `style:`, `chore:`); `docs/DESIGN_SYSTEM.md` is in Spanish.
- Use the tokens and `components/ui` of `docs/DESIGN_SYSTEM.md` instead of new colours or buttons.
- A new endpoint of the API reaches the pages only if it is listed in `server/routes/api/[...path].ts`.
- The statistics never get what visitors type (`utils/visitPath.ts`).
