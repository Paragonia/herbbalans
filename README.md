# HerbBalans website

## Changing content

- All text is in the [content](https://github.com/Paragonia/herbbalans/tree/main/content) folder

## Theme

The theme in `themes/herbbalans` is based on the purchased ThemeForest template
*Wivana - Ayurveda Treatment & Spa HTML Template* by Zaderon Studio (documentation dated Nov 24, 2024).
The license does not allow redistributing it, so the original is not in this repository.
Download it from the Envato account that bought it and put the `HTML_Template` folder in
`reference/wivana-template/` (ignored by git) to use it as a reference.

## Writing a post for "Even bijpraten"

Each post is a folder in `content/bijpraten/`, named with its date and a short title, for example
`content/bijpraten/2026-12-10-de-eerste-vlierbloesem/`. Put the photos in that folder, next to an `index.md`:

```markdown
---
title: "De eerste vlierbloesem"
date: 2026-12-10
description: "One sentence for Google and link previews."
summary: "Optional: the text on the overview. Without it, the start of the post is used."
image: "1.jpg"
imageAlt: "What the main photo shows"
imageCaption: "Optional: a title below the main photo, such as Aardpeer (*Helianthus tuberosus*)"
imageAnchor: "Optional: Top, Bottom, Left or Right, the part of the main photo to keep when the overview crops it"
imageMaxWidth: 600 # Optional: shows the main photo narrower than the text (712 pixels wide)
imageCredit: "Optional, for a photo that isn't your own: Foto: name, [licence](https://…)"
---

The text of the post.

![What this photo shows](2.jpg)

![A photo that isn't your own](3.jpg "Foto: name, [licence](https://…)")
```

A photo in the text can get a title in quotes after the file name, shown below the photo: a caption, or for a photo
that isn't your own, its credit. Use *italics* for Latin plant names, and single quotes inside the title.

An overview that readers open when they want it, such as a table of products, can go anywhere in the text as an
expandable block. Each block opens and closes on its own:

```markdown
{{< details summary="Brood, per snee" >}}
| Brood | Vezels |
| --- | --: |
| Roggebrood | 3,7 g |
| Wit brood | 0,8 g |
{{< /details >}}
```

Name the photos by number in the order they appear, starting with the main photo as `1.jpg`, instead of the camera's
name such as `IMG_1234.jpg`. The main photo (`image`) is shown on the overview and at the top of the post. Photos can be
added at full size: Hugo makes them lighter. Phone photos record where they were taken: remove the location (on an iPhone: *Share →
Options → Location* off) or ask Claude to strip it, because the original photos are public on GitHub. A post with a date in the future appears on that date: the site is
built again every night (around 1:15 in winter, 2:15 in summer) and every morning (6:00 in winter, 7:00 in summer).

## Cloudflare settings

The site is hosted on GitHub Pages behind Cloudflare. GitHub Pages cannot set HTTP headers, so HTTPS, caching and
security headers are set in the Cloudflare dashboard for `herbbalans.nl`. Check afterwards with
`curl -sI https://herbbalans.nl/`.

1. **HTTPS**
   - *SSL/TLS → Overview*: encryption mode **Full**.
   - *SSL/TLS → Edge Certificates*: **Always Use HTTPS** on, so `http://` and `http://www.` redirect to `https://`.
   - Check: `curl -sI http://herbbalans.nl/` returns `301` with `location: https://herbbalans.nl/`.
2. **HSTS** (only once HTTPS works everywhere): *SSL/TLS → Edge Certificates → HTTP Strict Transport Security*:
   enable, max age **6 months** to start (raise to 12 months later), *Include subdomains* off, *Preload* off,
   *No-Sniff header* on.
3. **Security headers**: *Rules → Transform Rules → Modify Response Header*, one rule named "Security headers" for
   *All incoming requests*, each with *Set static*:
   - `X-Frame-Options`: `DENY`
   - `Referrer-Policy`: `strict-origin-when-cross-origin`
   - `Permissions-Policy`: `camera=(), microphone=(), geolocation=()`
   - `X-Content-Type-Options`: `nosniff` (only if not already set by the HSTS step)
4. **Caching**: *Caching → Cache Rules*, two rules:
   - "Hashed files": *Custom filter expression* `(http.request.uri.path contains "_hu_") or
     (http.request.uri.path contains ".min.")`; *Eligible for cache*; *Browser TTL* → *Override origin* → **1 year**;
     *Edge TTL* → *Override origin* → **1 month**. Their names change with their content, so they never go stale.
   - "Fonts": `(starts_with(http.request.uri.path, "/font/")) or (starts_with(http.request.uri.path, "/webfonts/"))`;
     *Browser TTL* **30 days**.
   - Pages keep GitHub's 10 minutes, so changes show up quickly.
5. **Leave as is**: Brotli compression, and GitHub's `access-control-allow-origin: *` (harmless on a public site).

There is no Content-Security-Policy: the site loads nothing from other domains, but it has an inline script and
inline styles, so a policy would need a hash that changes with every edit of that script.

## Running locally

Make sure Hugo is [installed](https://gohugo.io/installation/)

- `hugo server -D -F --disableFastRender`
- Open http://localhost:1313

`-D` also shows drafts and `-F` (`--buildFuture`) also shows posts dated in the future, so you can check a post
before its date. The live site leaves both out.

## Checking links

Before deploying, GitHub checks the built site for broken internal links and images. To run the same check locally:

```
hugo -d /tmp/herbbalans
python3 tools/check-links.py /tmp/herbbalans https://herbbalans.nl/
```

## Tools
```
brew install hugo
brew install sass/sass/sass
nvm install   # Node.js 24, from .nvmrc (install nvm first: https://github.com/nvm-sh/nvm)
npm install
```

The site uses Node.js 24, both locally and in GitHub Actions. Run `nvm use` in this folder to switch to it.

Homebrew moet installeren
