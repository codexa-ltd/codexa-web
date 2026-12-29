# Codexa website

Built with Astro and TypeScript. The pile on the home page is a React component.

```
npm install
npm run dev       # work on it at http://localhost:4321
npm run build     # type-check, then build to dist/
npm run preview   # look at the finished build
```

## Where things are

- `src/data/apps.ts`: every app's name, line, colour, object and link
- `src/data/looks.ts`: the twelve logo objects and colours, one per page load
- `src/data/pile.ts`: what is in the pile
- `src/objects/`: the round objects
- `src/pages/`: one file per page

## Adding an app

1. Draw its object, add it to `src/objects/` and `src/data/objects.ts`.
2. Add the app to `src/data/apps.ts`. That puts it in the home page menu.
3. Add it to `src/data/pile.ts`.
4. Copy `src/pages/ascent.astro` for a one-screen page. Put sections inside `<AppPage>`, as in `six-plus-one.astro`, for a full one.

## Hosting

`wrangler.jsonc` is set up for Cloudflare. Build command: `npm run build`. Deploy command: `npx wrangler deploy`.

The App Store links to `/#privacy` and `/#support` from the old site. The home page sends those to the right pages, so keep that script.
