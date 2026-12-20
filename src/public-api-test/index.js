/**
 * Nuvio runtime connectivity diagnostic.
 * Returns a public sample clip only when the HTTPS JSON request succeeds.
 * This is a diagnostic provider, not a movie or TV catalogue.
 */
const PROVIDER_NAME = 'Public API Connectivity Test';
const TEST_URL = 'https://jsonplaceholder.typicode.com/todos/1';
const SAMPLE_VIDEO_URL = 'https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4';

async function getStreams(tmdbId, mediaType, season, episode) {
    console.log(`[${PROVIDER_NAME}] Request: ${mediaType} ${tmdbId || 'no TMDB ID'}`);
    if (mediaType === 'tv') {
        console.log(`[${PROVIDER_NAME}] Episode: S${season || '?'}E${episode || '?'}`);
    }

    try {
        const response = await fetch(TEST_URL, {
            method: 'GET',
            headers: { Accept: 'application/json' }
        });
        if (!response.ok) {
            throw new Error(`HTTP ${response.status} ${response.statusText}`);
        }

        const data = await response.json();
        if (data.id !== 1 || typeof data.title !== 'string') {
            throw new Error('Unexpected JSON response');
        }

        console.log(`[${PROVIDER_NAME}] PASS: HTTPS fetch and JSON parsing succeeded.`);
        return [{
            name: PROVIDER_NAME,
            title: 'Connectivity test passed — Big Buck Bunny sample',
            url: SAMPLE_VIDEO_URL,
            quality: 'HD',
            provider: PROVIDER_NAME
        }];
    } catch (error) {
        console.error(`[${PROVIDER_NAME}] FAIL: ${error && error.message ? error.message : String(error)}`);
        return [];
    }
}

module.exports = { getStreams };
