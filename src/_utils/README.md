# Shared provider core

Import these helpers from a provider entry point or its local modules. The build bundles imported helpers into that provider's single JavaScript file.

```js
const {
  scoreMediaMatch,
  episodeMatches,
  classifyAudioLanguage,
  normalizeQuality,
  dedupeStreams,
  aggregateProviderStreams
} = require('../_utils/core');
```

## Matching order

1. Exact TMDB ID (score 100).
2. Exact title/original title/alias, with year conflict rejection.
3. Conservative normalized title similarity, with a year bonus or penalty.

Do not select a weak title match just because it is the only result. Prefer no result over a wrong movie.

## Language metadata

Use `classifyAudioLanguage(audioLanguage, subtitleLanguage)` to distinguish Tamil audio from Tamil subtitles. A Tamil subtitle track must never be labelled Tamil audio or Tamil dubbed.

## Stream normalization

Use `normalizeQuality` for common resolution labels and `dedupeStreams` before returning results. Dedupe currently uses exact URL identity; it intentionally does not rewrite signed media URLs or query parameters.

## Provider isolation

`aggregateProviderStreams(providers, request)` runs each supplied provider independently. It returns:

- `streams`: valid HTTP(S) stream objects, deduplicated by URL.
- `errors`: provider-specific failures.
- `providersChecked`: number of provider adapters attempted.

This is an integration helper for providers that are authorized to return the media URLs. It does not discover, scrape, decrypt, or proxy media URLs itself.

## Tests

Run `npm test -- --runInBand` to test matching, episode selection, language classification, quality normalization, deduplication, and provider failure isolation.
