# Forum Catalog Framework

A portable Nuvio provider scaffold for catalogue-style websites. It is not
wired to 1TamilMV or any other particular domain.

## Current status

- Nuvio `getStreams(tmdbId, mediaType, season, episode)` entry point: present.
- Source adapter boundary: present.
- Catalogue entry contract: documented.
- TMDB/media matching hook: present.
- Site-specific selectors, pagination, download extraction, embed resolution,
  and playback URL generation: intentionally not implemented.
- Provider disabled in its scraper manifest until an authorised source adapter
  is configured.

## Files

- `index.js`: Nuvio entry point and provider-level error isolation.
- `site-adapter.js`: source-specific catalogue adapter boundary.
- `scraper.json`: generated manifest metadata.

## Adapter contract

`searchCatalog(query)` returns an array of metadata records:

```js
{
  title: "Example title",
  year: 2025,
  mediaType: "movie",
  quality: "1080p",
  description: "Optional catalogue description",
  pageUrl: "https://authorised.example/catalogue/item"
}
```

For television records, include numeric `season` and `episode` fields.
Only connect sources and content for which you have distribution permission.
Do not treat public accessibility, a working URL, or a lack of a block page as
proof of distribution rights.

## Build

From the repository root:

```bash
node build.js forum-catalog
```

The generated bundle will be placed under `dist/providers/forum-catalog.js`
with its generated manifest in `dist/manifest.json`.

The provider is disabled by default and returns no results until an authorised
catalogue adapter is configured.
