/**
 * public-api-test - Built from src/public-api-test/
 * Generated: 2026-12-20T12:50:48.951Z
 */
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

// src/public-api-test/index.js
var PROVIDER_NAME = "Public API Connectivity Test";
var TEST_URL = "https://jsonplaceholder.typicode.com/todos/1";
var SAMPLE_VIDEO_URL = "https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4";
function getStreams(tmdbId, mediaType, season, episode) {
  return __async(this, null, function* () {
    console.log(`[${PROVIDER_NAME}] Request: ${mediaType} ${tmdbId || "no TMDB ID"}`);
    if (mediaType === "tv") {
      console.log(`[${PROVIDER_NAME}] Episode: S${season || "?"}E${episode || "?"}`);
    }
    try {
      const response = yield fetch(TEST_URL, {
        method: "GET",
        headers: { Accept: "application/json" }
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status} ${response.statusText}`);
      }
      const data = yield response.json();
      if (data.id !== 1 || typeof data.title !== "string") {
        throw new Error("Unexpected JSON response");
      }
      console.log(`[${PROVIDER_NAME}] PASS: HTTPS fetch and JSON parsing succeeded.`);
      return [{
        name: PROVIDER_NAME,
        title: "Connectivity test passed \u2014 Big Buck Bunny sample",
        url: SAMPLE_VIDEO_URL,
        quality: "HD",
        provider: PROVIDER_NAME
      }];
    } catch (error) {
      console.error(`[${PROVIDER_NAME}] FAIL: ${error && error.message ? error.message : String(error)}`);
      return [];
    }
  });
}
module.exports = { getStreams };
