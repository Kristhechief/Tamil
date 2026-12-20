/**
 * Public API connectivity test for Nuvio.
 * This provider deliberately returns no playable streams.
 * It only verifies that Nuvio's plugin runtime can make a direct HTTPS
 * request and parse a JSON response from a public test API.
 */

const PROVIDER_NAME = 'Public API Connectivity Test';
const TEST_URL = 'https://jsonplaceholder.typicode.com/todos/1';

async function testConnection() {
    const response = await fetch(TEST_URL, {
        method: 'GET',
        headers: {
            Accept: 'application/json'
        }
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

/**
 * Nuvio provider entry point.
 * A connectivity test is performed when Nuvio requests sources.
 * No stream objects are returned because this is not a streaming provider.
 */
async function getStreams(tmdbId, mediaType, season, episode) {
    console.log(`[${PROVIDER_NAME}] Starting connectivity test.`);
    console.log(`[${PROVIDER_NAME}] Nuvio input: ${mediaType}, TMDB ID: ${tmdbId || 'not supplied'}`);

    try {
        await testConnection();
    } catch (error) {
        console.error(`[${PROVIDER_NAME}] FAILED: ${error.message}`);
    }

    return [];
}

module.exports = { getStreams };
