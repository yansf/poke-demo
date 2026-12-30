# Pokémon Search - Native WeChat Mini Program Demo

A native WeChat Mini Program

## Project Structure

```text
pokemon-mp-demo/
├── app.js
├── app.json
├── app.wxss
├── project.config.json
├── sitemap.json
├── assets/
│   └── loading.svg
├── components/
│   └── welcome-modal/
│       ├── index.js
│       ├── index.json
│       ├── index.wxml
│       └── index.wxss
├── pages/
│   ├── index/
│   │   ├── index.js
│   │   ├── index.json
│   │   ├── index.wxml
│   │   └── index.wxss
│   └── detail/
│       ├── detail.js
│       ├── detail.json
│       ├── detail.wxml
│       └── detail.wxss
└── utils/
    ├── api.js
    └── color.js
```

## How to Run in WeChat DevTools

1. Open **WeChat DevTools** → **Import Project**.
2. Select the `pokemon-mp-demo` directory.
3. AppID defaults to `touristappid` (Test Account). Replace with your own AppID if deploying.
4. `project.config.json` sets `"urlCheck": false` for convenient local testing. For production, add `https://graphql.pokeapi.co` to your Mini Program's **request legal domains** in the WeChat MP Admin Console.
5. To re-trigger the first-launch welcome modal, click **Clear Cache → Clear Data** in WeChat DevTools and recompile.

