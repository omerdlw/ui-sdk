# Contributing

Found a bug, or missing something? [Open an issue](https://github.com/omerdlw/ui-sdk/issues) first, so we can agree on what should happen before you write code.

## Run it

You need Node 22 or later.

```bash
npm install
npx playwright install chromium-headless-shell webkit firefox
npm run dev
```

`npm run dev` opens the site: every component, with live examples. Its component pages are drawn from `docs/reference`, so a change to those files shows at once.

## Check it

```bash
npm run verify
```

This checks format, lint, types and structure, runs the tests in three browsers, builds the package and looks at a page made with it. For one file, `npx vitest run tests/components/button.browser.tsx` is quicker.

[docs/architecture.md](docs/architecture.md) explains the layers and what may import what. A change to a component also changes its page in `docs/reference` and its tests.

## Versions

Versions go one step at a time. Every release takes the next patch number, `1.0.1`, `1.0.2`, `1.0.3`, whether it fixes something or adds a component, a prop, a part or a token.

The middle and first numbers move only when the maintainer decides so. A release that removes or renames something, or changes how a default behaves, reaches everyone on `^1.0.0` as a patch, so its section of the changelog says first what to change.

The names of parts and tokens are API, since themes are written against them.

## Release

Every update is one commit.

1. Set the version with `npm version patch --no-git-tag-version`.
2. Add a section headed with the version and the date, such as `## 1.0.1 - 2 January 2027`, to the top of [CHANGELOG.md](CHANGELOG.md), in words for those who use the project.
3. Run `npm run verify`, commit and push to `main`.
4. Wait for CI. If it fails, correct the same commit and push it again under the same version.
5. When CI is green, tag the commit: `git tag v1.0.1 && git push origin v1.0.1`.

The tag runs the checks again, then publishes the package to npm and makes a GitHub release from the section of the changelog. A version that has been published is never changed; a mistake in it takes the next number.

Every push to `main` that passes CI publishes the site.
