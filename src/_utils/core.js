/**
 * Shared Tamil Stream Providers core utilities.
 * These helpers are bundled into each provider that imports them.
 */

function cleanText(value) {
    return String(value == null ? '' : value)
        .normalize('NFKC')
        .toLocaleLowerCase()
        .replace(/[’']/g, '')
        .replace(/[^\p{L}\p{N}]+/gu, ' ')
        .trim()
        .replace(/\s+/g, ' ');
}

function asList(value) {
    if (Array.isArray(value)) return value;
    if (value == null || value === '') return [];
    return [value];
}

function mediaYear(item) {
    const raw = item && (item.release_date || item.first_air_date || item.year);
    if (typeof raw === 'number') return raw;
    const match = String(raw || '').match(/\b(19|20)\d{2}\b/);
    return match ? Number(match[0]) : null;
}

function tokenSimilarity(a, b) {
    const left = cleanText(a).split(' ').filter(Boolean);
    const right = cleanText(b).split(' ').filter(Boolean);
    if (!left.length || !right.length) return 0;
    const rightSet = new Set(right);
    const leftSet = new Set(left);
    let overlap = 0;
    leftSet.forEach(token => { if (rightSet.has(token)) overlap += 1; });
    return (2 * overlap) / (leftSet.size + rightSet.size);
}

/**
 * Scores a catalogue result against Nuvio's requested metadata.
 * Exact TMDB IDs dominate; title/year fallbacks are deliberately conservative.
 */
function scoreMediaMatch(request, candidate) {
    request = request || {};
    candidate = candidate || {};
    const requestedId = request.tmdbId == null ? '' : String(request.tmdbId);
    const candidateIds = [
        candidate.tmdbId, candidate.tmdb_id, candidate.id,
        candidate.external_ids && candidate.external_ids.tmdb_id
    ].filter(v => v != null).map(String);

    if (requestedId && candidateIds.indexOf(requestedId) !== -1) {
        return { matched: true, score: 100, reason: 'tmdb-id' };
    }

    const requestedTitles = [request.title, request.originalTitle]
        .concat(asList(request.aliases)).map(cleanText).filter(Boolean);
    const candidateTitles = [candidate.title, candidate.name, candidate.original_title, candidate.original_name]
        .concat(asList(candidate.aliases), asList(candidate.alternative_titles))
        .map(cleanText).filter(Boolean);

    if (!requestedTitles.length || !candidateTitles.length) {
        return { matched: false, score: 0, reason: 'no-title' };
    }

    let best = 0;
    let exact = false;
    requestedTitles.forEach(a => candidateTitles.forEach(b => {
        if (a === b) { best = 1; exact = true; }
        else best = Math.max(best, tokenSimilarity(a, b));
    }));

    const requestYear = mediaYear(request);
    const candidateYear = mediaYear(candidate);
    if (exact) {
        if (requestYear && candidateYear && requestYear !== candidateYear) {
            return { matched: false, score: 0, reason: 'year-conflict' };
        }
        return { matched: true, score: requestYear && candidateYear ? 99 : 97, reason: 'exact-title' };
    }

    let score = Math.round(best * 85);
    if (requestYear && candidateYear) {
        if (requestYear === candidateYear) score += 15;
        else if (Math.abs(requestYear - candidateYear) > 1) score -= 25;
    }
    score = Math.max(0, Math.min(94, score));
    return { matched: score >= 75, score, reason: score >= 75 ? 'title-similarity' : 'weak-title-match' };
}

function episodeMatches(request, candidate) {
    if (!request || !candidate) return false;
    const season = Number(request.season);
    const episode = Number(request.episode);
    const candidateSeason = Number(candidate.season_number != null ? candidate.season_number : candidate.season);
    const candidateEpisode = Number(candidate.episode_number != null ? candidate.episode_number : candidate.episode);
    return Number.isFinite(season) && Number.isFinite(episode) &&
        candidateSeason === season && candidateEpisode === episode;
}

const LANGUAGE_ALIASES = {
    ta: ['ta', 'tamil'],
    te: ['te', 'telugu'],
    ml: ['ml', 'malayalam'],
    kn: ['kn', 'kannada'],
    hi: ['hi', 'hindi'],
    en: ['en', 'english']
};

function normalizeLanguage(value) {
    const text = cleanText(value);
    if (!text) return 'unknown';
    const keys = Object.keys(LANGUAGE_ALIASES);
    for (let i = 0; i < keys.length; i++) {
        if (LANGUAGE_ALIASES[keys[i]].some(alias => text === alias || text.indexOf(alias + ' ') === 0)) {
            return keys[i];
        }
    }
    return text;
}

function classifyAudioLanguage(audioLanguage, subtitleLanguage) {
    const audio = normalizeLanguage(audioLanguage);
    const subtitle = normalizeLanguage(subtitleLanguage);
    return {
        audioLanguage: audio,
        subtitleLanguage: subtitle,
        isTamilAudio: audio === 'ta',
        hasTamilSubtitles: subtitle === 'ta',
        isTamilDubbed: audio === 'ta'
    };
}

function normalizeQuality(value) {
    const text = String(value || '').toLowerCase();
    if (/2160|4k|uhd/.test(text)) return '4K';
    if (/1440|2k/.test(text)) return '1440p';
    if (/1080|full.?hd|fhd/.test(text)) return '1080p';
    if (/720|hd/.test(text)) return '720p';
    if (/480|sd/.test(text)) return '480p';
    if (/360/.test(text)) return '360p';
    return 'Unknown';
}

function streamKey(stream) {
    const url = String(stream && stream.url || '').trim();
    return url;
}

function dedupeStreams(streams) {
    const seen = new Set();
    return (Array.isArray(streams) ? streams : []).filter(stream => {
        if (!stream || typeof stream.url !== 'string' || !/^https?:\/\//i.test(stream.url)) return false;
        const key = streamKey(stream);
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
    });
}

/**
 * Run independent provider functions without allowing one rejection to abort the rest.
 * Providers must be authorized integrations and expose getStreams(tmdbId, mediaType, season, episode).
 */
async function aggregateProviderStreams(providers, request) {
    const list = Array.isArray(providers) ? providers : [];
    const settled = await Promise.all(list.map(async provider => {
        const name = provider && provider.name ? provider.name : 'Unknown provider';
        try {
            if (!provider || typeof provider.getStreams !== 'function') {
                throw new Error('Provider has no getStreams function');
            }
            const streams = await provider.getStreams(
                request.tmdbId, request.mediaType, request.season, request.episode
            );
            return { name, streams: Array.isArray(streams) ? streams : [], error: null };
        } catch (error) {
            return { name, streams: [], error: error && error.message ? error.message : String(error) };
        }
    }));

    const errors = settled.filter(item => item.error).map(item => ({ provider: item.name, error: item.error }));
    const streams = dedupeStreams(settled.reduce((all, item) => all.concat(item.streams), []));
    return { streams, errors, providersChecked: list.length };
}

module.exports = {
    cleanText,
    mediaYear,
    scoreMediaMatch,
    episodeMatches,
    normalizeLanguage,
    classifyAudioLanguage,
    normalizeQuality,
    dedupeStreams,
    aggregateProviderStreams
};
