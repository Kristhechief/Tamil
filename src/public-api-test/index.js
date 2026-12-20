/**
 * Nuvio plugin runtime connectivity test.
 * This is a diagnostic provider, not a movie/TV scraper.
 * It checks a public JSON API and returns a public sample video so that
 * plugin execution can be confirmed in Nuvio's source list.
 */

const PROVIDER_NAME = 'Public API Connectivity Test';
const TEST_URL = 'https://jsonplaceholder.typicode.com/todos/1';
const SAMPLE_VIDEO_URL = 'https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4';

async function testConnection() {
    const response = await fetch(TEST_URL, {
        method: 'GET',
        headers: { Accept: 'application/json' }
    });

    if (!response.ok) {
        throw new Error(`HTTP ${response.status} ${response.statusText}`);
    }

    const data = await response.json();

    if (data.id !== 1 || typeof data.title !== 'string') {
        throw new Error('The API returned an unexpected JSON response');
    }

    console.log(`[${PROVIDER_NAME}] SUCCESS: direct HTTPS request and JSON parsing work.`);
    console.log(`[${PROVIDER_NAME}] API response title: ${data.title}`);
    return true;
}

async function getStreams(tmdbId, mediaType, season, episode) {
    console.log(`[${PROVIDER_NAME}] Starting connectivity test.`);
    console.log(`[${PROVIDER_NAME}] Nuvio input: ${mediaType}, TMDB ID: ${tmdbId || 'not supplied'}`);

    let apiStatus = 'API TEST FAILED';

    try {
        await testConnection();
        apiStatus = 'API TEST PASSED';
    } catch (error) {
        console.error(`[${PROVIDER_NAME}] FAILED: ${error.message}`);
    }

    // This public sample clip is returned only to verify that Nuvio executes
    // the provider and displays its returned source. It is not movie content.
    return [{
        name: `Plugin execution OK — ${apiStatus}`,
        title: `Plugin execution OK — ${apiStatus}`,
        url: SAMPLE_VIDEO_URL,
        quality: 'HD',
        provider: PROVIDER_NAME
    }];
}

module.exports = { getStreams };
