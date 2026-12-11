# pn-diseases-webinar-website

Single-page website announcing the Pl@ntNet webinar on plant disease and pest identification.

## Description

A static, French-language page that gives plant disease and pest experts everything they need about the
webinar — what it covers, when it takes place and how to register — and invites them to
contribute field observations through the Pl@ntNet app. It is the one link shared on social
media and by email.

It is a static site: there is no server, no account and no data collected by the page itself.

See [ARCHITECTURE.md](ARCHITECTURE.md) for the design and the reasoning behind it.

## Getting started

### Prerequisites

- Node.js 24, at least the version in [`.nvmrc`](.nvmrc), which is the one CI uses
- npm ≥ 9.6.5 (ships with Node.js)

### Installation

```bash
git clone https://github.com/plantnet/pn-diseases-webinar-website.git
```

```bash
cd pn-diseases-webinar-website
```

```bash
npm ci
```

### Configuration

The build reads two environment variables, which only matter for the deployed site. Locally, the
defaults are right.

| Variable            | Required | Default                 | Description                                                                                          |
| ------------------- | -------- | ----------------------- | ---------------------------------------------------------------------------------------------------- |
| `WEBINAR_SITE_URL`  | no       | `http://localhost:4321` | Public origin of the site, used for absolute URLs (canonical, share cards). Only the origin is kept. |
| `WEBINAR_BASE_PATH` | no       | `/`                     | Path the site is served under, e.g. `/pn-diseases-webinar-website` on a `github.io` project page.    |

### Usage

Start the development server on <http://localhost:4321>:

```bash
npm run dev
```

Build the static site into `dist/`:

```bash
npm run build
```

Serve the built site locally:

```bash
npm run preview
```

### Editing the event

The webinar's facts live in [`src/config/event.ts`](src/config/event.ts); the build fails with a
message if a value is invalid.

| Field              | Required | Description                                                                         |
| ------------------ | -------- | ----------------------------------------------------------------------------------- |
| `start`, `end`     | yes      | Wall-clock times in `timeZone`, as `YYYY-MM-DDTHH:mm`, e.g. `2027-02-02T14:00`      |
| `timeZone`         | yes      | IANA time zone the times are given in, e.g. `Europe/Paris`                          |
| `registrationUrl`  | no       | `https://` link to the registration form; leave it out while registration is closed |
| `replay.youtubeId` | no       | The 11-character id of the YouTube recording                                        |
| `replay.slidesUrl` | no       | `https://` link to the slides                                                       |

The page shows the registration button once `registrationUrl` is set, and switches by itself to
"live" and "ended" at the configured times. Adding `replay` switches it to the recording after
the next deploy.

The page texts, programme, speakers and figures are in [`src/i18n/fr.ts`](src/i18n/fr.ts); the
programme section says the programme is coming until `programme.items` lists at least one item,
each with a `time` as shown (e.g. `14 h 15`), a `title` and an optional `speaker`. A speaker's
optional `url` (`https://`) turns their name into a link to their professional page. Speaker
portraits are square images in [`src/assets/speakers/`](src/assets/speakers/), listed by speaker
name in [`src/config/speakers.ts`](src/config/speakers.ts); a speaker without one shows their
initials. The outbound
links (contact address, app stores, web app pages, project page) are in [`src/config/links.ts`](src/config/links.ts).
The partner logos are PNG or SVG files in [`src/assets/partners/`](src/assets/partners/), listed
in [`src/config/partners.ts`](src/config/partners.ts); the showcase photos are in
[`src/assets/showcase/`](src/assets/showcase/), listed with their credits in
[`src/config/showcase.ts`](src/config/showcase.ts).
Every change is published by a push to `main` (see below).

### Deployment

The [`deploy`](.github/workflows/deploy.yaml) workflow builds the site and publishes it to GitHub
Pages on every push to `main` that touches the site. It reads the origin and base path from the
repository's Pages settings, so the same workflow serves a `github.io` URL or a custom domain.

One-time setup in the GitHub repository: **Settings → Pages → Build and deployment → Source:
GitHub Actions**.

The site is published at <https://plantnet.github.io/pn-diseases-webinar-website/>.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).
