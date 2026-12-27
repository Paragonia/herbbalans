# HerbBalans website

Hugo site for HerbBalans, a health advice (gezondheidsadvies) and herbalist practice. Content is in Dutch.
Pushing to `main` deploys straight to https://herbbalans.nl via GitHub Pages (`.github/workflows/hugo.yaml`).

This file holds the decisions and lessons learned for this project. Every agent working on the site
must follow them. When a new decision is made, add it here (with a short "why") instead of keeping it
in an agent's private memory.

## Workflow

- Commit only when asked, and never push without being asked: a push to `main` goes live immediately.
- The site runs behind Cloudflare, which handles HTTPS, caching and security headers; GitHub Pages cannot set headers.
  The settings are listed in the README ("Cloudflare settings"); keep that list up to date when they change.
- Check visual changes in a real browser at desktop (1440px) and phone (390px) width before calling
  them done. Sections use a `fade-in` effect, so force `.fade-in` elements visible before taking screenshots.
- When restructuring markup, the rendered page should stay pixel-identical unless a visual change is intended.
- `tools/check-links.py` checks the built site for internal links, images, anchors and stylesheet `url()`s that point
  nowhere. The GitHub workflow runs it after building and stops the deploy when something is broken; run it locally
  too (`hugo -d /tmp/site && python3 tools/check-links.py /tmp/site https://herbbalans.nl/`). It once caught icons that
  broke when a partial moved to another page. Still check the pages visually at desktop and phone width.

## Build

- Hugo 0.172.0 in CI. Sass is compiled with **Dart Sass** (`css.Sass` with `transpiler: dartsass`); newer
  Hugo no longer includes LibSass. Locally you need `brew install sass/sass/sass`.
- Dart Sass is pinned to 1.x (`DART_SASS_VERSION` in the workflow, from the official release). Dart Sass 2 removed the
  global colour functions such as `red()` that Bootstrap 5.3 uses, and the unpinned snap broke every build from
  December 2026 onward. Use a 1.x version locally as well.
- Node.js 24 everywhere: `.nvmrc` for nvm locally, `engines` in `package.json`, and `actions/setup-node` in CI.
  Keep the GitHub actions on versions that run on Node 24.
- Dates are Dutch time: `timeZone = "Europe/Amsterdam"` in `hugo.toml` and `TZ: Europe/Amsterdam` in the workflow.
- The workflow also builds every night at 0:17 UTC and every morning at 5:00 UTC (`schedule`), so a post dated in the
  future appears on its date. GitHub sometimes skips a scheduled run (it did on 17 December 2026); the second run is a
  fallback.
  GitHub pauses scheduled runs after 60 days without commits; a weekly post keeps them going.
- Bootstrap comes from npm and is mounted in `hugo.toml` (`node_modules/bootstrap/scss` → `assets/sass/bootstrap`).
  Its deprecation warnings are silenced in `themes/herbbalans/layouts/partials/head/css.html`.

## Theme and the purchased template

- The theme is based on the ThemeForest template *Wivana* (see README). Its license forbids redistribution,
  and this repository is public: **never commit the template files**. A local copy may live in
  `reference/wivana-template/`, which is git-ignored. That includes the template's demo images: until December 2026,
  `static/img` and `static/icon` held 59 of them; they were removed (they remain in the git history). The six icons in
  the klachten block (`assets/images/klachten/icon-1.png` to `icon-6.png`, one per position) are the only template
  images left, until they are replaced by HerbBalans's own. `style.scss` no longer refers to the template's images;
  our photos are set in `overrides.css`.
- Leave the template's own styles (`assets/sass/theme/style.scss`, `border.scss`) as they are; only fix outright bugs
  there (such as a wrong image path). Put site changes
  in `assets/sass/custom.scss`, and in `assets/css/overrides.css` when they need Hugo-processed image URLs.

## Design

- **Warm and sunny, never muddy.** Photos get a warm brown shade (`--warm-shade` in `custom.scss`), not the
  template's flat dark green overlay. Shade only where text sits (a gradient or oval behind the text) and
  let the rest of the photo stay bright.
- The header photo (`bg-1.jpg`) and its warm gradient look the same on every page: banners on other pages show the
  top strip of the home page's hero. All pages scale the photo by the same rule, based on `--hero-height` in
  `custom.scss` (the tallest the home hero gets per width range), not `cover`. When the home hero's content or the
  photo changes, check `--hero-height` and `--hero-photo-ratio` so the photo still covers the hero at every width.
- Improve photos at build time with Hugo image filters in `overrides.css` (for example `images.Sigmoid` against haze,
  `images.Saturation` and `images.ColorBalance` for warmth); never edit the
  originals in `assets/images/`.
- On dark backgrounds use cream text (`--color-cream`, `.c-cream`).
  The header is the same on every page: the honey-cream `logo-light-horizontal.png` (the scale beside the text)
  at the start of the menu row, also in the compact menu bar and in the footer.
- The footer has no contact buttons: its Contact column lists the same channels, and the call to action is already in
  the header, the compact bar and on the pages. Keep it compact.
  Use a soft warm glow, not a hard black shadow.
- Spacing and type suit an older audience: body text stays at least 16px (mostly 18px) and is never made smaller to
  save space; space is saved in headings and padding instead. Section headings (`.title-about`) are 44px (30px on a
  phone) with line height 1.2, item headings (`.text-subtitle`) 24px (20px on a phone), and a heading is 2rem above
  its content (`.mb-heading`). Sections are 144px apart on large screens and 100px on smaller ones (`.width-base`).
  The template's own headings have `line-height: 1,2` with a comma, which browsers ignore; `custom.scss` overrides it.
- Fonts are served from the site itself (`static/font/`), never from Google: Lato Regular from the template and
  Lato Bold and Italic (the Latin set from Google Fonts, with its licence in `OFL-lato.txt`), declared in `custom.scss`.
  Without them, browsers faked bold and italic text from the regular font, which barely showed at some sizes.
- Resize images to the size they are shown at, for example a 160px avatar from a 480px crop, not the full-size original.

## Contact

- No contact form: visitors plan a free introduction via WhatsApp, phone or email buttons
  (`partials/contact-buttons.html`). This means no spam and no health information passing through a third-party form service.
  If a form is ever added, prefer an EU provider with a data processing agreement (for example Tally).
- Contact details live once, in the front matter of `content/_index.md`. Templates read them through
  `site.Home.Params.contact` so they work on every page, and `partials/contact-links.html` builds the
  `tel:`, `mailto:` and WhatsApp links. Social media links are the ordered `contact.social` list there, sorted by
  number of users in the Netherlands (Facebook, Instagram, LinkedIn), and rendered by `partials/social-links.html`. `tel:` URLs need `safeURL`, and spaces in link text must be encoded as `%20`, not `+`.
- Buttons follow the template's rounded `btn-light`/`btn-dark` style. On dark backgrounds (`btn-light`) the main
  button is cream with dark green text, because green blends into the photo; on light backgrounds (`btn-dark`) it is
  `--color-main-dark` (#4A7A55), because the template green is too light for white text. Buttons on dark backgrounds
  turn `--color-sun` (the golden yellow of the flower in the header photo) on hover.

## Behaviour

- **Never scroll or jump the page on its own.** No `scrollIntoView`, `window.scrollTo` or anchor jumps in
  interactions, and use `focus({ preventScroll: true })` when moving focus. Content expands in place and the
  visitor decides when to scroll. Bootstrap enables `scroll-behavior: smooth`, so when testing, set up
  scroll positions with `behavior: 'instant'` before measuring.
- Respect `prefers-reduced-motion` in animations.
- On a phone, Bootstrap puts focus back on the menu button when the menu panel closes; `main.js` makes that focus
  move without scrolling, so the page doesn't jump.
- Content must be visible without JavaScript. The `fade-in` effect only hides content when a script in
  `head.html` has added `js-fade` to `<html>`, which happens only if scripts run and the visitor doesn't prefer reduced motion.

## Structure and accessibility

- Main areas are pages: health advice at `/gezondheidsadvies/` (`content/gezondheidsadvies.md`, with its sections' texts in the
  front matter and `layouts/_default/gezondheidsadvies.html`), massage at `/massage/` (`content/massage.md` with `layout: dienst`: an
  introduction from the page text, then the rates), "Even bijpraten" and `/over-mij/`. Contact details stay in the home page's front matter.
- The home page is a short welcome (`layouts/index.html`, `layouts/partials/home/`) in the same order as the menu: what
  Monika offers first, then her latest post, and only then who she is. Below the hero: a card per service (`aanbod.items`
  in `content/_index.md`, showing the service page's own photo), the latest
  "Even bijpraten" post (the same `partials/bijpraten/card.html` as the overview) and an Over mij teaser (portrait and
  `summary` from `content/over-mij.md`). The section backgrounds alternate white and cream.
- "Even bijpraten" (`/bijpraten/`) is the weekly personal post from Monika. Each post is a page bundle in
  `content/bijpraten/<date>-<title>/` with `index.md` and its photos; it gets the address `/bijpraten/<title>/`
  (`[permalinks.page]` in `hugo.toml`). Front matter: `title`, `date`, `description`, optional `summary`, and `image` +
  `imageAlt` for the main photo, which the overview card, the top of the post and link previews use (the card and
  previews crop it; an optional `imageAnchor` such as `Top` keeps that part, otherwise Hugo picks); a photo that isn't
  Monika's own needs `imageCredit` (maker and licence, shown below it). Photos are numbered in the order they appear
  (`1.jpg` is the main photo), not the camera's `IMG_…` names. Phone photos contain the GPS location of where they were taken (often
  Monika's home or garden) and the repository is public: strip all metadata before committing a photo (Hugo's resized
  copies carry none, but the originals are in git). Photos are shown at most 1200px wide and never enlarged beyond
  their own size. Photos in the text are plain Markdown images;
  `_markup/render-image.html` resizes them, and a photo that isn't Monika's own gets its credit as the image title
  (`![…](2.jpg "Foto: maker, [licence](…)")`), shown below it like `imageCredit`; the same title can be a caption.
  The main photo's caption is `imageCaption`; `imageMaxWidth` (pixels) shows it narrower than the text column. Monika's own photos get no credit: the site is hers. Latin plant names
  are in italics. Only used photos are published (`publishResources: false`).
  An overview that readers can open, such as a table, is Hugo's built-in `details` shortcode (`{{< details
  summary="…" >}}` with Markdown inside), allowed anywhere in a post: a native `<details>`, so it works without
  JavaScript and by keyboard, and each block opens on its own (don't give them a shared `name`, which would close
  the others). Its look and that of tables in posts are in `custom.scss`.
  Below each post, `partials/bijpraten/share.html` offers sharing via WhatsApp, Facebook and LinkedIn as plain links,
  never the platforms' own scripts (they track visitors and would need a cookie banner). Instagram cannot share a web
  page, so "Link kopiëren" takes its place; it needs JavaScript and stays hidden without it. The overview
  (`layouts/bijpraten/list.html`) lists every post, newest first; tags and pagination can follow when there are more posts.
- Service pages show their rates with the shared `partials/tarieven.html`, from `tarieven` in their front matter (`items`
  with title, description, price and an optional WhatsApp `button` text; optional `info` lines with an icon). Each rate
  is a tile showing its part of one photo, chosen per page (`photo` and `photoHeart`: the poppy for health advice,
  the mallow for massage and the English page); `custom.scss` lays out 1 to 4 rates and shifts the
  photo per tile so it lines up across the gaps.
- The site is Dutch, with one English page: `/en/` (`content/en.md`, `layouts/_default/english.html`), an overview of
  what HerbBalans offers in English, written by hand rather than machine-translated (health texts need exact wording,
  and a second version of every page and weekly post would be too much to maintain). Its `pageLang: en` makes the page
  `lang="en"` while the shared header and footer stay Dutch (`lang="nl"`), gives the contact buttons English labels
  and messages, and links the home page and `/en/` with `hreflang`. `partials/header/language-link.html` links to the
  other language in the top bar and the phone menu. Browsers offer to translate the Dutch pages themselves.
- **Only massage is offered in English, not health advice.** Consultations are about the details (symptoms, food,
  sleep, supplements), where small nuances matter and both sides must understand each other completely, so they are
  in Dutch only; a massage needs little conversation. The English page says so. Rates and approach are the same for
  English-speaking clients; keep the rates on `/en/` in step with `content/massage.md`.
- The `klachten` and `proces` pages are only content for the health advice page: a `cascade` in `hugo.toml`
  stops Hugo from publishing them as separate pages, and taxonomies and RSS are disabled. Select such pages with an
  exact match (`where .Site.RegularPages "Section" "klachten"`), never with `"in"`: that also matches top-level pages.
- One menu on every page: the main menu (`[[menus.main]]` in `hugo.toml`, `partials/header/menu-links.html`) lists
  the main areas and marks the current page; only link pages that exist. There is no menu of sections within a
  page: the pages are short enough to scroll through. On large screens the small logo, the main menu and the
  "Plan een kennismaking" button sit right below the top line. On a phone the template's menu button opens a side
  panel with the main menu and the contact buttons.
- Once the large header has scrolled out of view, a compact menu bar (`partials/header/sticky-nav.html`) slides in at
  the top, with the main menu and the button. It lies over the page so the content never shifts and is `inert` while
  hidden. Keep the bar solid: a see-through bar with `backdrop-filter` flickers in Safari
  while sections fade in underneath.
- Every page has the same header (top bar and menu row with the small logo).
  Below it, the home page shows the welcome text (no row of contact buttons: the header's "Plan een kennismaking"
  button is right above it; only a phone, whose header has no button, gets that one button in the hero); every other
  page, including the service pages and the blog, shows its title. This keeps the top of the site recognisable.
- Link images and other files root-relative (`{{ "img/x.png" | relURL }}` or a resource's `.RelPermalink`), never
  relative to the page (`img/x.png`): a relative path breaks as soon as a partial is used on a page at another address.
- Give every page a `title` and `description` in its front matter: `head.html` uses them for the browser title,
  search engines and link previews (WhatsApp, Facebook, LinkedIn), with a canonical address per page.
  A page's `image` + `imageAlt` (a file in its own folder or in `assets/`) is its preview photo, and the home page's
  card for a service; `imageEnhance: true` clears the haze from a dull photo (`partials/page-image.html`). Pages without
  one, such as the home page and the overview, show `logo-og.png`: the home page's hero (header photo, warm shade, cream
  logo and hero title) as a 1200x630 image. The title is part of the image, so remake it when the hero's title or photo changes. Posts are marked as articles with their date.
- Pages other than the home page use `partials/page-banner.html` (the template's inner page banner: header and title;
  no breadcrumb, since the site is one level deep and the menu marks the current page) and put their content in `.page-content`, a readable text column. `layouts/404.html` uses the same layout;
  GitHub Pages shows it for every unknown address, so all its links and assets must use root-relative URLs.
- The health advice page is one `<article>` with a `<section>` per block, section titles as `<h2>` and item titles as
  `<h3>`, so Safari Reader, search engines and screen readers see the whole page. Headings that replace the
  template's `div`/`span` titles use `.heading-plain` to keep the original layout.
- Keep the page free of axe-core violations. Small green text uses `--color-main-dark` (the template green fails contrast on cream),
  and interactive elements need a visible `:focus-visible` style.
- Alt text in Dutch: describe meaningful images (such as the portrait), and use `alt=""` for decorative images or
  images next to text that already says the same thing.

## Content

- **Privacy statement** (`content/privacy.md`, `/privacy/`): no cookies, analytics or forms, so no cookie banner; the
  statement says so. Monika checked it and it was published on 11 December 2026; the footer links to it. Client files (questionnaire and notes, on
  paper, in a locked cabinet) are kept 20 years: the WGBO's period for medical files, which the NVPA also requires of
  therapists; whether the WGBO applies to a herbalist is not settled, and 20 years is the safe choice. Contact details
  are kept 2 years. Update the statement and its date when a way of working changes (a new app, a form, a bookkeeper).
- **Reviews** are the `ervaringen` list in `content/gezondheidsadvies.md` (text, name, optional photo, stars); a new review is
  a new item there, two cards side by side.
- **Klachten** (`content/klachten/`): `title` and `summary` show in the block on the health advice page, ordered by `weight`;
  only the first 6 are shown, each with a fixed icon. Body text below the front matter makes the block
  clickable: it unfolds into a panel below its row without changing the size of other blocks.
- Monika is a *gezondheidsadviseur* and her service is *gezondheidsadvies* (health advice in English), never
  "leefstijlcoach" or "leefstijlcoaching": she does not call herself a lifestyle coach. The plain word "leefstijl"
  (lifestyle) is fine where it means exactly that, such as "een gezonde leefstijl".
- Monika's title is "Meester Herborist en orthomoleculair adviseur" everywhere ("Meester Herborist" is an important
  distinction). The practice is for everyone: write "mensen", not "vrouwen", except where a text is specifically
  about women (such as endometriosis).
- Writing tone: personal and warm, addressing the reader as "je", while showing factual knowledge.
  Check Dutch grammar and readability when adding text.
