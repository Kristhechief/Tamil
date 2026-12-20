/**
 * Generic forum-catalog provider scaffold for Nuvio.
 *
 * This provider intentionally contains no target-site selectors, download-link
 * scraping, embed extraction, or playback resolver. Connect it only to a
 * source whose catalogue and playback material you are authorised to use.
 */
import { searchCatalog } from './site-adapter.js';
import { matchMediaEntry } from '../_utils/core.js';

async function getStreams(tmdbId, mediaType, season, episode) {
    try {
        if (!tmdbId || !['movie', 'tv'].includes(mediaType)) return [];

        const entries = await searchCatalog({
            tmdbId: String(tmdbId),
            mediaType,
            season: mediaType === 'tv' ? Number(season) : null,
            episode: mediaType === 'tv' ? Number(episode) : null
        });

        // Metadata matching only. This scaffold does not turn catalogue
        // entries into playback URLs.
        const matches = (entries || []).filter(entry =>
            matchMediaEntry(entry, { tmdbId, mediaType, season, episode })
        );

        // Playback integration is deliberately not implemented here.
        return matches.map(entry => ({
            name: 'Forum Catalog',
            title: entry.title || 'Catalogue match',
            url: '',
            quality: entry.quality || undefined,
            description: entry.description || undefined
        })).filter(stream => stream.url);
    } catch (error) {
        console.log('[Forum Catalog] Provider error:', error && error.message ? error.message : error);
        return [];
    }
}

module.exports = { getStreams };
