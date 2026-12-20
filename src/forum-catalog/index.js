/**
 * Generic forum-catalog provider scaffold for Nuvio.
 *
 * This provider intentionally contains no target-site selectors, download-link
 * scraping, embed extraction, or playback resolver.
 */
import { searchCatalog } from './site-adapter.js';
import { scoreMediaMatch, episodeMatches } from '../_utils/core.js';

async function getStreams(tmdbId, mediaType, season, episode) {
    try {
        if (!tmdbId || !['movie', 'tv'].includes(mediaType)) return [];

        const request = {
            tmdbId: String(tmdbId),
            mediaType,
            season: mediaType === 'tv' ? Number(season) : null,
            episode: mediaType === 'tv' ? Number(episode) : null
        };

        const entries = await searchCatalog(request);

        // Keep catalogue matching separate from playback. Nuvio's stream
        // result requires a playable URL; this scaffold does not create one.
        const matches = (entries || []).filter(entry => {
            if (entry.mediaType && entry.mediaType !== mediaType) return false;
            if (mediaType === 'tv' && !episodeMatches(request, entry)) return false;
            return scoreMediaMatch(request, entry).matched;
        });

        console.log('[Forum Catalog] Catalogue matches:', matches.length);
        return [];
    } catch (error) {
        console.log('[Forum Catalog] Provider error:', error && error.message ? error.message : error);
        return [];
    }
}

module.exports = { getStreams };
