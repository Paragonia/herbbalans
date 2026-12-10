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
imageCredit: "Optional, for a photo that isn't your own: Foto: name, [licence](https://…)"
---

The text of the post.

![What this photo shows](2.jpg)
```

Name the photos by number in the order they appear, starting with the main photo as `1.jpg`, instead of the camera's
name such as `IMG_1234.jpg`. The main photo (`image`) is shown on the overview and at the top of the post. Photos can be
added at full size: Hugo makes them lighter. A post with a date in the future is only published from that date, once the site is built again.

## Running locally

Make sure Hugo is [installed](https://gohugo.io/installation/)

- `hugo server -D --disableFastRender`
- Open http://localhost:1313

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
