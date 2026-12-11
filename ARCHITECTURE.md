# Architecture

## Overview

The site is a single static HTML page generated at build time by [Astro](https://astro.build)
and served by GitHub Pages. Nothing runs on a server: every request is a static file, and the page
loads no third-party resource.

```mermaid
flowchart LR
    i18n["src/i18n/<br/>texts per locale"] -->|"imported at build"| pages["src/pages/<br/>index.astro, webinaire.ics.ts,<br/>share-image.jpg.ts"]
    event["src/config/event.ts"] -->|"validated at build"| pages
    layouts["src/layouts/Base.astro"] -->|"wraps"| pages
    links["src/config/links.ts"] -->|"imported at build"| pages
    components["src/components/"] -->|"sections"| pages
    components -->|"footer"| layouts
    scripts["src/scripts/"] -->|"bundled module, in the browser"| visitor
    styles["src/styles/ + PT Sans"] -->|"bundled CSS and fonts"| layouts
    deployment["src/lib/deployment.ts"] -->|"site + base"| config["astro.config.ts"]
    config -->|"astro build"| dist["dist/<br/>static HTML"]
    pages -->|"astro build"| dist
    dist -->|"deploy workflow, HTTPS"| ghpages["GitHub Pages"]
    ghpages -->|"HTTPS GET"| visitor["visitor's browser"]
```

## Components

- **[`src/pages/`](src/pages/)** — one file per route. `index.astro` is the page itself. It picks
  the locale from Astro's i18n routing and passes the matching texts to its sections.
  [`webinaire.ics.ts`](src/pages/webinaire.ics.ts) is a static endpoint that writes the event as an
  iCalendar file at build time; [`share-image.jpg.ts`](src/pages/share-image.jpg.ts) does the same
  for the link-preview image.
- **[`src/config/event.ts`](src/config/event.ts)** — the webinar's facts: start, end, time zone,
  registration link, replay. The only file to edit when they change.
- **[`src/config/links.ts`](src/config/links.ts)** — the outbound links: contact address,
  Pl@ntNet and Pl@ntAgroEco sites, the diseases and pests page of the web app, app stores, web app.
- **[`src/config/showcase.ts`](src/config/showcase.ts)** — the three field photos of the showcase
  section (a fungal disease, a bacterial disease, a pest), each with its photographer's name. Their
  captions and alt texts are in the dictionary.
- **[`src/config/speakers.ts`](src/config/speakers.ts)** — the speakers' portraits from
  `src/assets/speakers/`, keyed by the name the dictionary gives them, since a name is the same in
  every locale. A speaker without a portrait shows their initials.
- **[`src/config/partners.ts`](src/config/partners.ts)** — the partners shown in the footer, in
  order, each with its name (the logo's alt text) and its logo from `src/assets/partners/`.
- **[`src/layouts/Base.astro`](src/layouts/Base.astro)** — the HTML document shell: `lang`,
  `<head>` metadata, favicon, global styles and fonts, the skip link and the footer around the
  page's content. There is no site header: the page has no menu, so the Pl@ntNet logo opens the
  hero instead. Every page renders through it.
- **[`src/components/`](src/components/)** — the building blocks of the page, one `.astro` file
  each, with their styles scoped to them. Each takes its slice of the locale's dictionary as a
  prop and holds no text of its own. The page is, in order: `Hero` (with the `EventCard`, which
  holds the schedule, `AddToCalendar` and `Replay`), `Programme`, `Speakers`, `Showcase`,
  `Contribute` and `Faq`, followed by `SiteFooter`, which opens with the `Partners` logo strip. The App Store and
  Google Play links use the stores' official French badges, kept as SVG files in
  `src/assets/stores/`.
- **[`src/scripts/`](src/scripts/)** — the only code that runs in the browser, bundled by Astro
  into one small module. [`event-card.ts`](src/scripts/event-card.ts) keeps the event card's phase
  current and adds the visitor's local time; [`video.ts`](src/scripts/video.ts) loads the YouTube
  player on demand. The page is complete without them.
- **[`src/styles/`](src/styles/)** — [`tokens.css`](src/styles/tokens.css) holds the design
  tokens (colour scales, semantic colours, type scale, spacing); [`global.css`](src/styles/global.css)
  the element defaults and the few shared classes (`.container`, `.button`, `.visually-hidden`).
- **[`src/assets/`](src/assets/)** and **[`public/`](public/)** — images. Files in `src/assets/`
  are imported and processed by the build: the Pl@ntNet logo is inlined as SVG, and the partner
  logos are resized and converted to WebP by Astro's image service (`sharp`). Files in `public/`
  are copied as is (the favicon).
- **[`src/i18n/`](src/i18n/)** — every user-visible string, one dictionary per locale.
  [`dictionary.ts`](src/i18n/dictionary.ts) declares the `Dictionary` type each locale must
  satisfy; [`index.ts`](src/i18n/index.ts) registers the locales and resolves one.
- **[`src/lib/deployment.ts`](src/lib/deployment.ts)** — validates the build environment
  (`WEBINAR_SITE_URL`, `WEBINAR_BASE_PATH`) and turns it into Astro's `site` and `base`.
- **[`src/lib/url.ts`](src/lib/url.ts)** — `withBase()`, which prefixes a path with the base path,
  and `absoluteUrl()`, which also adds the site origin.
- **[`src/lib/event.ts`](src/lib/event.ts)** — the event schema (`defineEvent()`), which turns the
  config into a `WebinarEvent` with real instants.
- **[`src/lib/event-phase.ts`](src/lib/event-phase.ts)** — `eventPhase()`, which says whether the
  event is `upcoming`, `live`, `ended` or available as a `replay` at a given moment, and when that
  next changes. It has no dependency, so the browser script can use it without the schema.
- **[`src/lib/datetime.ts`](src/lib/datetime.ts)** — time-zone arithmetic on top of `Intl`:
  wall-clock time to instant, UTC offsets, date and hour parts in the event's time zone.
- **[`src/lib/calendar.ts`](src/lib/calendar.ts)** — a locale-free `CalendarEvent` rendered as an
  iCalendar file (RFC 5545) or as Google Calendar and Outlook "add event" links.
- **[`src/lib/event-presentation.ts`](src/lib/event-presentation.ts)** — joins the event and a
  locale's dictionary: the human-readable schedule, the same in the visitor's time zone, and the
  `CalendarEvent` and share-image content for that locale.
- **[`src/lib/share-image.ts`](src/lib/share-image.ts)** — lays out the 1200×630 link-preview image
  and renders it to JPEG: `satori` turns the layout into SVG with the PT Sans font files and one
  of the showcase photos, cropped by `sharp`; `resvg` rasterises it and `sharp` encodes the JPEG.
- **[`src/lib/structured-data.ts`](src/lib/structured-data.ts)** — the event as a schema.org
  `Event` in JSON-LD, embedded in the page's `<head>` for search engines.
- **[`astro.config.ts`](astro.config.ts)** — static output, deployment settings, i18n routing.

## Data flow

All data is resolved at build time. `astro build` reads the deployment variables, validates the
event config (an invalid date, time zone or URL stops the build), imports the dictionaries,
renders the page and the calendar file and writes `dist/`. The deploy workflow uploads `dist/`
to GitHub Pages as is. A visitor's browser receives finished HTML and CSS; any change to the page,
text included, goes through a new build and deploy.

The event card is rendered with every block it may need — registration, live, ended, and replay
when one is configured — and a `data-phase` attribute, set from the build time, that CSS uses to
show one of them. In the browser, `event-card.ts` recomputes the phase from the card's
`data-start` and `data-end` attributes and sets a timer for the next change, so the card is right
whenever the page is opened or however long it stays open, without a rebuild. Switching to the
replay does need one, since the recording's id only exists in the config.

## Design decisions

- **Static generation with Astro.** The page is content, not an application: static HTML is the
  fastest thing to load from a link on a phone, has nothing to keep running, and gives social
  networks complete metadata without executing JavaScript. Astro adds what a hand-written page
  lacks — components, typed content, i18n routing, build-time asset generation — while still
  emitting plain HTML. Recorded in
  [ADR-0001](docs/adr/0001-build-a-static-astro-site-hosted-on-github-pages.md).
- **Native `.astro` components rather than React.** The project's frontend conventions put UI in
  React function components; this site deliberately uses Astro's own component format instead.
  Every component renders once, at build time, and ships no JavaScript, so React would add a
  runtime model and a dependency without any interactivity to manage. The two interactive bits —
  the phase switch and the video player — are small TypeScript modules in `src/scripts/`.
  Components are tested through Astro's container API rather than React Testing Library.
- **French first, translation-ready.** The site has one locale, `fr`, served at the root without
  a prefix. Strings never live in components: each locale is a typed dictionary, so a new locale
  is a new dictionary that the type checker forces to be complete, plus one entry in
  `astro.config.ts`; Astro then serves it under `/<locale>/`.
- **Deployment target set at build time.** The same build serves a `github.io` project page
  (under a base path) or a custom domain (at the root): only the two environment variables change.
  The deploy workflow reads them from the repository's Pages settings rather than hard-coding them.
- **No analytics and no third-party requests.** Nothing on the page sets cookies or contacts
  another host on load, which keeps it free of consent banners. The PT Sans font is self-hosted from the
  `@fontsource/pt-sans` package (Latin subset, regular and bold) rather than loaded from a font CDN.
- **Pl@ntNet visual identity.** Colours are the Pl@ntNet 12-step scales — `olive` for neutrals,
  `plant` for the brand green — and components only use the semantic tokens built on them
  (`--text`, `--brand-background-subtle`, `--action`…), never a raw scale step or a hex value.
  Dark mode follows the visitor's system setting (`prefers-color-scheme`) by swapping the scales;
  there is no theme switch to maintain.
- **Buttons use the dark brand green, not the signature one.** White text on the signature green
  (`--plant-9`, `#8eb533`) has a 2.6:1 contrast ratio, below the 4.5:1 WCAG AA requires for text.
  Actions therefore use `--plant-11` with light text (inverted in dark mode); the signature green
  stays for decoration, focus rings and the logo.
- **Event times are wall-clock times plus a time zone.** The config says `2027-01-28T14:00` in
  `Europe/Paris`, as the organisers think of it, rather than a UTC instant or a fixed offset that
  silently goes wrong across a daylight-saving change. They are resolved to instants once, at
  validation; everything downstream works on instants and formats them back in the event's time
  zone. A wall-clock time skipped by a daylight-saving change is rejected.
- **`Intl` instead of a date library.** Node.js and browsers ship the time-zone database through
  `Intl`; the conversion the site needs is a few lines on top of it, covered by tests around
  daylight-saving changes.
- **Calendar data in UTC.** The iCalendar file and the calendar links carry UTC times, so no
  `VTIMEZONE` block is needed and every calendar application shows the event in its user's own
  time zone. The iCalendar `UID` derives from the start time: re-importing the same event updates
  it rather than duplicating it.
- **The event phase is a pure function of the time.** `eventPhase()` takes "now" as an argument,
  so the same rule serves the build, the tests and the browser.
- **The link preview is generated from the same facts as the page.** The share image, the
  description and the structured data take the date, times and texts from the event config and
  the dictionary, so a change of date updates the preview with no image to redraw by hand. The
  image is a JPEG, so that with a photo in it it stays far below the ~300 KB above which WhatsApp
  shows no preview image, and it states the time zone and credits the photographer and the licence, since it is
  seen without the page around it.
- **Photos are cropped at build time.** The showcase photos are portrait field shots; Astro's
  image service crops them to 4:3 and encodes them as WebP at two widths, so a visitor downloads
  only the framing that is shown. The photos come from Pl@ntNet under CC BY-SA 4.0, so every
  caption names the photographer and links the licence.
- **The visitor's local time is added in the browser, and only when it differs.** The build
  cannot know where the page is read; the card states the Paris time, and the browser adds a
  line with the visitor's own times and UTC offset when their offset differs at the event's
  start, with the date when it falls on another day.
- **The recording loads only on request.** The replay shows a button and a link to YouTube;
  clicking the button inserts a `youtube-nocookie.com` player. Until then the page makes no
  request to YouTube, which keeps the "no third-party requests" property on page load.
- **No registration button without a form.** While `registrationUrl` is absent the card says
  registration opens soon, rather than showing a button that leads nowhere, and the FAQ's "how
  do I register" answer says the same; once it is set, both point at the button.
- **The join link is never on the page.** The site is static, so anything it shows is public and
  indexable from the moment it is deployed. The video-conference link goes to registered people by
  e-mail only, and every text that mentions it — the event card, the FAQ, the calendar entry and
  the "live" message — says so, which is also what makes registering worth doing.
- **An empty programme is announced, not hidden.** While the dictionary lists no programme items,
  the section says the programme is coming, so the page answers the question before it is ready.
- **The replay takes the full width of the hero.** In the `replay` phase the hero's two columns
  collapse into one (CSS `:has()` on the card's `data-phase`), so the video is not squeezed into
  the side column next to the heading.
- **Partner logos sit on a white strip in both colour schemes.** They are third-party artwork
  with dark parts (the France 2030 navy, the Pl@ntAgroEco wordmark) and no light variant, so
  instead of recolouring them the strip keeps the background they were designed for. A
  near-square logo is drawn taller than the wordmarks so that it does not look smaller. Each logo
  is generated at its displayed height and at twice that, for high-density screens.
- **One logo file for both colour schemes.** The Pl@ntNet wordmark exists in a dark and a white
  variant with identical shapes. The site keeps one inlined SVG whose wordmark uses
  `currentColor`, set from `--logo-ink`, so it follows the colour scheme without a second file or
  a `<picture>` switch.

## Invariants and constraints

- **Every internal URL goes through the base path**: imported assets get it from the build, links
  to files in `public/` go through `withBase()`. A root-relative link such as `/favicon.svg` works
  at a domain root and breaks on a `github.io` project page; the end-to-end tests run the site under
  a sub-path to catch it.
- **Text on a coloured background meets WCAG AA contrast in both colour schemes**, which the
  end-to-end accessibility scan checks in light and dark mode.
- **Every locale satisfies `Dictionary`.** A missing or extra key is a type error, caught by
  `astro check`.
- **French strings use non-breaking spaces** before `: ; ! ?` and inside `« »`, so punctuation
  never starts a line; a unit test checks every string of the French dictionary. The formatter
  writes them as literal U+00A0 characters, which look like ordinary spaces in an editor.
- **Sharing metadata uses absolute URLs on the public origin.** Open Graph requires absolute
  `og:url` and `og:image` values, built from `WEBINAR_SITE_URL` and the base path: a build with
  the wrong origin produces previews pointing at another host, and the default
  `http://localhost:4321` only suits local work.
- **The build fails on an invalid deployment environment** — a non-http(s) site URL or a base path
  that is not a plain URL path — rather than producing a site with broken links.

## Limitations

- Every content change requires a rebuild and redeploy; the site has no server-side logic.
- GitHub Pages serves no custom HTTP headers, so security headers such as a Content Security
  Policy can only be set through `<meta>` tags, and every file, fingerprinted assets included,
  is cached by browsers for ten minutes only.
- Social networks and messaging apps cache a link's preview when it is first shared; a later
  change to the title, description or image shows only once they fetch the page again, which
  some do on request through their own debugging tools and others only after a delay.
