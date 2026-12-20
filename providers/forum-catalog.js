/**
 * forum-catalog - Built from src/forum-catalog/
 * Generated: 2026-12-20T12:50:48.940Z
 */
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __commonJS = (cb, mod) => function __require() {
  return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __async = (__this, __arguments, generator) => {
  return new Promise((resolve, reject) => {
    var fulfilled = (value) => {
      try {
        step(generator.next(value));
      } catch (e) {
        reject(e);
      }
    };
    var rejected = (value) => {
      try {
        step(generator.throw(value));
      } catch (e) {
        reject(e);
      }
    };
    var step = (x) => x.done ? resolve(x.value) : Promise.resolve(x.value).then(fulfilled, rejected);
    step((generator = generator.apply(__this, __arguments)).next());
  });
};

// src/_utils/core.js
var require_core = __commonJS({
  "src/_utils/core.js"(exports2, module2) {
    function cleanText(value) {
      return String(value == null ? "" : value).normalize("NFKC").toLocaleLowerCase().replace(/[’']/g, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim().replace(/\s+/g, " ");
    }
    function asList(value) {
      if (Array.isArray(value)) return value;
      if (value == null || value === "") return [];
      return [value];
    }
    function mediaYear(item) {
      const raw = item && (item.release_date || item.first_air_date || item.year);
      if (typeof raw === "number") return raw;
      const match = String(raw || "").match(/\b(19|20)\d{2}\b/);
      return match ? Number(match[0]) : null;
    }
    function tokenSimilarity(a, b) {
      const left = cleanText(a).split(" ").filter(Boolean);
      const right = cleanText(b).split(" ").filter(Boolean);
      if (!left.length || !right.length) return 0;
      const rightSet = new Set(right);
      const leftSet = new Set(left);
      let overlap = 0;
      leftSet.forEach((token) => {
        if (rightSet.has(token)) overlap += 1;
      });
      return 2 * overlap / (leftSet.size + rightSet.size);
    }
    function scoreMediaMatch2(request, candidate) {
      request = request || {};
      candidate = candidate || {};
      const requestedId = request.tmdbId == null ? "" : String(request.tmdbId);
      const candidateIds = [
        candidate.tmdbId,
        candidate.tmdb_id,
        candidate.id,
        candidate.external_ids && candidate.external_ids.tmdb_id
      ].filter((v) => v != null).map(String);
      if (requestedId && candidateIds.indexOf(requestedId) !== -1) {
        return { matched: true, score: 100, reason: "tmdb-id" };
      }
      const requestedTitles = [request.title, request.originalTitle].concat(asList(request.aliases)).map(cleanText).filter(Boolean);
      const candidateTitles = [candidate.title, candidate.name, candidate.original_title, candidate.original_name].concat(asList(candidate.aliases), asList(candidate.alternative_titles)).map(cleanText).filter(Boolean);
      if (!requestedTitles.length || !candidateTitles.length) {
        return { matched: false, score: 0, reason: "no-title" };
      }
      let best = 0;
      let exact = false;
      requestedTitles.forEach((a) => candidateTitles.forEach((b) => {
        if (a === b) {
          best = 1;
          exact = true;
        } else best = Math.max(best, tokenSimilarity(a, b));
      }));
      const requestYear = mediaYear(request);
      const candidateYear = mediaYear(candidate);
      if (exact) {
        if (requestYear && candidateYear && requestYear !== candidateYear) {
          return { matched: false, score: 0, reason: "year-conflict" };
        }
        return { matched: true, score: requestYear && candidateYear ? 99 : 97, reason: "exact-title" };
      }
      let score = Math.round(best * 85);
      if (requestYear && candidateYear) {
        if (requestYear === candidateYear) score += 15;
        else if (Math.abs(requestYear - candidateYear) > 1) score -= 25;
      }
      score = Math.max(0, Math.min(94, score));
      return { matched: score >= 75, score, reason: score >= 75 ? "title-similarity" : "weak-title-match" };
    }
    function episodeMatches2(request, candidate) {
      if (!request || !candidate) return false;
      const season = Number(request.season);
      const episode = Number(request.episode);
      const candidateSeason = Number(candidate.season_number != null ? candidate.season_number : candidate.season);
      const candidateEpisode = Number(candidate.episode_number != null ? candidate.episode_number : candidate.episode);
      return Number.isFinite(season) && Number.isFinite(episode) && candidateSeason === season && candidateEpisode === episode;
    }
    var LANGUAGE_ALIASES = {
      ta: ["ta", "tamil"],
      te: ["te", "telugu"],
      ml: ["ml", "malayalam"],
      kn: ["kn", "kannada"],
      hi: ["hi", "hindi"],
      en: ["en", "english"]
    };
    function normalizeLanguage(value) {
      const text = cleanText(value);
      if (!text) return "unknown";
      const keys = Object.keys(LANGUAGE_ALIASES);
      for (let i = 0; i < keys.length; i++) {
        if (LANGUAGE_ALIASES[keys[i]].some((alias) => text === alias || text.indexOf(alias + " ") === 0)) {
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
        isTamilAudio: audio === "ta",
        hasTamilSubtitles: subtitle === "ta",
        isTamilDubbed: audio === "ta"
      };
    }
    function normalizeQuality(value) {
      const text = String(value || "").toLowerCase();
      if (/2160|4k|uhd/.test(text)) return "4K";
      if (/1440|2k/.test(text)) return "1440p";
      if (/1080|full.?hd|fhd/.test(text)) return "1080p";
      if (/720|hd/.test(text)) return "720p";
      if (/480|sd/.test(text)) return "480p";
      if (/360/.test(text)) return "360p";
      return "Unknown";
    }
    function streamKey(stream) {
      const url = String(stream && stream.url || "").trim();
      return url;
    }
    function dedupeStreams(streams) {
      const seen = /* @__PURE__ */ new Set();
      return (Array.isArray(streams) ? streams : []).filter((stream) => {
        if (!stream || typeof stream.url !== "string" || !/^https?:\/\//i.test(stream.url)) return false;
        const key = streamKey(stream);
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
    }
    function aggregateProviderStreams(providers, request) {
      return __async(this, null, function* () {
        const list = Array.isArray(providers) ? providers : [];
        const settled = yield Promise.all(list.map((provider) => __async(null, null, function* () {
          const name = provider && provider.name ? provider.name : "Unknown provider";
          try {
            if (!provider || typeof provider.getStreams !== "function") {
              throw new Error("Provider has no getStreams function");
            }
            const streams2 = yield provider.getStreams(
              request.tmdbId,
              request.mediaType,
              request.season,
              request.episode
            );
            return { name, streams: Array.isArray(streams2) ? streams2 : [], error: null };
          } catch (error) {
            return { name, streams: [], error: error && error.message ? error.message : String(error) };
          }
        })));
        const errors = settled.filter((item) => item.error).map((item) => ({ provider: item.name, error: item.error }));
        const streams = dedupeStreams(settled.reduce((all, item) => all.concat(item.streams), []));
        return { streams, errors, providersChecked: list.length };
      });
    }
    module2.exports = {
      cleanText,
      mediaYear,
      scoreMediaMatch: scoreMediaMatch2,
      episodeMatches: episodeMatches2,
      normalizeLanguage,
      classifyAudioLanguage,
      normalizeQuality,
      dedupeStreams,
      aggregateProviderStreams
    };
  }
});

// src/forum-catalog/site-adapter.js
function searchCatalog(query) {
  return __async(this, null, function* () {
    return [];
  });
}

// src/forum-catalog/index.js
var import_core = __toESM(require_core());
function getStreams(tmdbId, mediaType, season, episode) {
  return __async(this, null, function* () {
    try {
      if (!tmdbId || !["movie", "tv"].includes(mediaType)) return [];
      const request = {
        tmdbId: String(tmdbId),
        mediaType,
        season: mediaType === "tv" ? Number(season) : null,
        episode: mediaType === "tv" ? Number(episode) : null
      };
      const entries = yield searchCatalog(request);
      const matches = (entries || []).filter((entry) => {
        if (entry.mediaType && entry.mediaType !== mediaType) return false;
        if (mediaType === "tv" && !(0, import_core.episodeMatches)(request, entry)) return false;
        return (0, import_core.scoreMediaMatch)(request, entry).matched;
      });
      console.log("[Forum Catalog] Catalogue matches:", matches.length);
      return [];
    } catch (error) {
      console.log("[Forum Catalog] Provider error:", error && error.message ? error.message : error);
      return [];
    }
  });
}
module.exports = { getStreams };
