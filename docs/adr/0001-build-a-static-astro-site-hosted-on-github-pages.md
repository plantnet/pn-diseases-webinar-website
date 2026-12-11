# 0001. Build the site as static Astro output hosted on GitHub Pages

- **Status**: accepted
- **Date**: 2026-12-10

## Context

Pl@ntNet needs one public page announcing a webinar on plant disease identification, to share on
social media and by email with plant-disease experts. The page must load fast on a phone, show
complete previews when shared, and carry the event details, a link to an external registration
form, and a call to contribute observations through the app. After the event it shows the replay.

The content is French at launch and must accept other languages later. The page collects no data
and has no interactive features beyond calendar links and a date-dependent switch. Whoever
maintains it later is a developer on the team, not a dedicated web operator.

## Decision

We build the site with Astro as fully static output (HTML and CSS, no client framework) and host
it on GitHub Pages under a Pl@ntNet GitHub organisation, deployed by a GitHub Actions workflow on
every push to `main`. The public URL is the `github.io` project page until a custom domain is
configured; the build takes the origin and base path from the environment so that switch needs no
code change.

## Consequences

- The page is static files: nothing to run, patch or monitor, and the fastest possible load.
- Astro gives typed content, components, i18n routing and build-time generation of the share image,
  none of which a hand-written page would have.
- Every change, including text, needs a Node.js build and a deploy. Non-developers cannot edit the
  page without going through the repository.
- The project depends on the Node.js toolchain and on Astro's release cycle; major upgrades are
  work.
- Hosting depends on GitHub: availability, Pages limits, and no control over HTTP response headers.
- Until a custom domain is set, the shared URL is a `github.io` address rather than a Pl@ntNet one.

## Alternatives considered

- **Hand-written HTML and CSS**: no build at all, but no components, no typed content, and a second
  language means duplicating the page.
- **Eleventy or Hugo**: comparable static output, but no typed component model, and build-time
  image generation is less direct.
- **React with Vite**: a client-side application framework for a page with no application logic;
  worse for share previews unless pre-rendered.
- **GitLab Pages**: equivalent hosting; GitHub was chosen because the repository lives in a GitHub
  organisation.
- **A Pl@ntNet or institutional server**: the most credible URL, but deployment would depend on
  the team running that server.
- **Netlify or Cloudflare Pages**: per-branch previews, at the cost of another third-party account
  to manage.
