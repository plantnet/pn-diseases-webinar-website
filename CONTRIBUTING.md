# Contributing

Changes go through pull requests against `main`; the `quality` workflow must be green before
merging. In short: install Node.js, run `npm ci`, and keep `npm run lint`, `npm run check`,
`npm test` and `npm run test:e2e` passing.

## Development setup

You need **Node.js 24**, at least the version in [`.nvmrc`](.nvmrc). With
[nvm](https://github.com/nvm-sh/nvm) (macOS and Linux), from the repository root:

```bash
nvm install
```

Otherwise, install it from <https://nodejs.org/en/download>. Every other tool is an npm
dev-dependency.

Then, from a fresh clone:

```bash
npm ci
```

```bash
npx playwright install chromium
```

On Linux, Playwright may also need the browser's system libraries; it installs them (with `sudo`)
when asked:

```bash
npx playwright install --with-deps chromium
```

The setup is good when this passes:

```bash
npm run lint && npm run check && npm test
```

Running the site itself is covered in [README.md](README.md#getting-started).

## Running the tests

There are two suites.

**Unit and component tests** ([`tests/unit/`](tests/unit/), Vitest). They run in Node.js with no
browser and no build; components are rendered through Astro's container API.

```bash
npm test
```

A single file, or a single test by name:

```bash
npx vitest run tests/unit/deployment.test.ts
```

```bash
npx vitest run -t "normalises base path"
```

**End-to-end tests** ([`tests/e2e/`](tests/e2e/), Playwright). They build the site under the
`/pn-diseases-webinar-website/` sub-path, as on a `github.io` project page, serve it with
`astro preview` on port 4322, and check it in Chromium at phone and desktop sizes: no failed
request, fonts, keyboard navigation, no horizontal scroll, and an
[axe](https://github.com/dequelabs/axe-core) accessibility scan (WCAG 2.2 AA rules) in light and
dark mode. The event-card tests set the browser's clock and time zone to check the switch to
"live" and "ended" and the visitor's local time. They need the Chromium browser installed during
setup, and port 4322 free.

```bash
npm run test:e2e
```

One project only:

```bash
npx playwright test --project=phone
```

Every change in behaviour comes with a test; every bug fix comes with a test that fails without
the fix.

## Linting and type checking

There are no git hooks: run these before pushing, since CI runs the same commands and blocks the
merge when they fail.

| Command         | Checks                                                                                    | How to fix                                                                     |
| --------------- | ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| `npm run lint`  | Formatting and lint of TS, JSON, Markdown and `.astro` files ([`biome.json`](biome.json)) | `npm run format` fixes formatting and safe lint findings; fix the rest by hand |
| `npm run check` | Type checking of `.astro` and `.ts` files (`astro check`, strictest TypeScript settings)  | Fix the type error                                                             |

If a rule is wrong for this repository, change its configuration in the same pull request and say
why, rather than suppressing it inline.

## Continuous integration

| Workflow                                      | Triggers on                                                | What it does                                                                                                                                        | Reproduce locally                                                             |
| --------------------------------------------- | ---------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| [`quality`](.github/workflows/quality.yaml)   | every push to `main`, every pull request                   | lint, type check, unit tests, end-to-end tests                                                                                                      | `npm run lint && npm run check && npm test && npm run test:e2e`               |
| [`security`](.github/workflows/security.yaml) | every push to `main`, every pull request, weekly, manually | Trivy scan of `package-lock.json` and the tree for vulnerabilities and secrets; fails on fixable HIGH/CRITICAL, reports everything to code scanning | `trivy fs --scanners vuln,secret --severity HIGH,CRITICAL --ignore-unfixed .` |
| [`deploy`](.github/workflows/deploy.yaml)     | push to `main` touching the site, manually                 | Builds with the Pages origin and base path, publishes to GitHub Pages                                                                               | `npm run build && npm run preview`                                            |

`quality` and `security` are the required checks. When `quality` fails on the end-to-end tests, the
Playwright report is attached to the run as the `playwright-report` artifact.

The workflows use no secrets. `deploy` needs the `pages: write` and `id-token: write` permissions
and the `github-pages` environment, which GitHub creates when Pages is set to deploy from GitHub
Actions. `security` needs `security-events: write` to upload its report; on pull requests from
forks that upload is refused, and only the gate step's result counts.

[Dependabot](.github/dependabot.yaml) opens weekly pull requests for npm packages and GitHub
Actions. They are reviewed and merged by hand like any other change. It does not propose TypeScript 7 or later:
`@astrojs/check`, which runs `npm run check`, only accepts TypeScript 5 and 6 as a peer
dependency, so `npm ci` fails with 7. The `ignore` entry in `dependabot.yaml` goes once a
release of `@astrojs/check` accepts it.

## Submitting a change

- Branch off `main`, one topic per branch.
- Commit subjects are imperative and lowercase, without a trailing period: `add faq section`.
- Pull requests need a green `quality` run, and update the documentation they affect —
  `README.md`, `ARCHITECTURE.md`, this file — in the same pull request.
