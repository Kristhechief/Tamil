const core = require('./core');

describe('Tamil Stream Providers core', () => {
    test('matches exact TMDB IDs before titles', () => {
        expect(core.scoreMediaMatch(
            { tmdbId: 123, title: 'Different title' },
            { id: 123, title: 'Other title' }
        )).toEqual({ matched: true, score: 100, reason: 'tmdb-id' });
    });

    test('matches exact title and compatible year', () => {
        expect(core.scoreMediaMatch(
            { title: 'Vikram', year: 2022 },
            { title: 'Vikram', release_date: '2022-06-03' }
        ).matched).toBe(true);
    });

    test('rejects exact-title year conflicts', () => {
        expect(core.scoreMediaMatch(
            { title: 'Vikram', year: 2022 },
            { title: 'Vikram', release_date: '1986-05-29' }
        ).reason).toBe('year-conflict');
    });

    test('matches season and episode exactly', () => {
        expect(core.episodeMatches(
            { season: 2, episode: 4 },
            { season_number: 2, episode_number: 4 }
        )).toBe(true);
        expect(core.episodeMatches(
            { season: 2, episode: 4 },
            { season_number: 2, episode_number: 5 }
        )).toBe(false);
    });

    test('normalizes Tamil audio and subtitle metadata', () => {
        expect(core.classifyAudioLanguage('Tamil', 'ta')).toEqual({
            audioLanguage: 'ta',
            subtitleLanguage: 'ta',
            isTamilAudio: true,
            hasTamilSubtitles: true,
            isTamilDubbed: true
        });
    });

    test('normalizes quality labels', () => {
        expect(core.normalizeQuality('WEB-DL 1080')).toBe('1080p');
        expect(core.normalizeQuality('2160p UHD')).toBe('4K');
    });

    test('deduplicates identical URLs and rejects non-http URLs', () => {
        const result = core.dedupeStreams([
            { url: 'https://media.example/video.m3u8', title: 'A' },
            { url: 'https://media.example/video.m3u8', title: 'Duplicate' },
            { url: 'javascript:alert(1)' }
        ]);
        expect(result).toHaveLength(1);
    });

    test('one failed provider does not stop healthy providers', async () => {
        const result = await core.aggregateProviderStreams([
            { name: 'healthy', getStreams: async () => [{ url: 'https://media.example/a.mp4' }] },
            { name: 'broken', getStreams: async () => { throw new Error('temporary failure'); } }
        ], { tmdbId: '1', mediaType: 'movie' });

        expect(result.streams).toHaveLength(1);
        expect(result.errors[0].provider).toBe('broken');
        expect(result.providersChecked).toBe(2);
    });
});
