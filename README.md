# HerbBalans website

## Changing content

- All text is in the [content](https://github.com/Paragonia/herbbalans/tree/main/content) folder

## Theme

The theme in `themes/herbbalans` is based on the purchased ThemeForest template
*Wivana - Ayurveda Treatment & Spa HTML Template* by Zaderon Studio (documentation dated Nov 24, 2024).
The license does not allow redistributing it, so the original is not in this repository.
Download it from the Envato account that bought it and put the `HTML_Template` folder in
`reference/wivana-template/` (ignored by git) to use it as a reference.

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
