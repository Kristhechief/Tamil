/**
 * Site adapter boundary.
 *
 * Implement catalogue discovery only for an authorised source. Keep all
 * source-specific HTML selectors and pagination in this file so the provider
 * core remains portable.
 *
 * Expected entry shape:
 * {
 *   title: string,
 *   year?: number,
 *   mediaType?: 'movie' | 'tv',
 *   season?: number,
 *   episode?: number,
 *   quality?: string,
 *   description?: string,
 *   pageUrl?: string
 * }
 *
 * Do not return torrent, magnet, unauthorised download, or third-party
 * playback URLs from this catalogue adapter.
 */
export async function searchCatalog(query) {
    // TODO: Connect an authorised catalogue source here.
    // Keep this empty until the source and its permitted data are configured.
    return [];
}
