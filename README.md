# Portfolio

[https://yurikoshiishi.com/](https://yurikoshiishi.com/)

The homepage is a single plain-text page, laid out as a prompt.

## Editing

All of the page text is in `public/llms.txt`. At build time it's copied into `index.html` inside a `<pre>`, and it's also served as-is at `/llms.txt`. URLs and email addresses become links; nothing else is formatted.

## Development

```sh
yarn install
yarn dev     # local server; reloads when public/llms.txt changes
yarn build   # builds the site into dist/
yarn format  # runs Prettier
```
