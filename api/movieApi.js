import { TMDB_API_KEY, TMDB_CONFIG, MOCK_MOVIES, GENRES } from "./apiConfig";

const isKeySet =
  typeof TMDB_API_KEY === "string" && TMDB_API_KEY.length > 0;

function mapMovie(item) {
  return {
    id: String(item.id),
    title: item.title || item.name || "Unknown",
    overview: item.overview || "",
    release_date: item.release_date || "",
    vote_average: parseFloat(item.vote_average || 0),
    genre_ids: item.genre_ids || [],
    poster_path: item.poster_path
      ? `${TMDB_CONFIG.imageBase}${item.poster_path}`
      : null,
    backdrop_path: item.backdrop_path
      ? `${TMDB_CONFIG.backdropBase}${item.backdrop_path}`
      : null,
  };
}

async function tmdbFetch(path) {
  const sep = path.includes("?") ? "&" : "?";
  const url = `${TMDB_CONFIG.baseURL}${path}${sep}api_key=${TMDB_API_KEY}&language=en-US`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

export async function fetchTrending() {
  if (!isKeySet) return { data: MOCK_MOVIES, fromCache: true };
  try {
    const json = await tmdbFetch("/trending/movie/week");
    return {
      data: (json.results || []).slice(0, 10).map(mapMovie),
      fromCache: false,
    };
  } catch (e) {
    console.warn("fetchTrending failed:", e.message);
    return { data: MOCK_MOVIES, fromCache: true };
  }
}

export async function fetchNowPlaying() {
  if (!isKeySet) return { data: MOCK_MOVIES.slice(0, 4), fromCache: true };
  try {
    const json = await tmdbFetch("/movie/now_playing");
    return {
      data: (json.results || []).slice(0, 8).map(mapMovie),
      fromCache: false,
    };
  } catch (e) {
    console.warn("fetchNowPlaying failed:", e.message);
    return { data: MOCK_MOVIES.slice(0, 4), fromCache: true };
  }
}

export async function searchMovies(query) {
  if (!isKeySet || !query.trim()) {
    const q = query.toLowerCase();
    const filtered = MOCK_MOVIES.filter(
      (m) =>
        m.title.toLowerCase().includes(q) ||
        m.overview.toLowerCase().includes(q)
    );
    return { data: filtered.length ? filtered : MOCK_MOVIES, fromCache: true };
  }
  try {
    const json = await tmdbFetch(
      `/search/movie?query=${encodeURIComponent(query)}`
    );
    const results = (json.results || []).slice(0, 15).map(mapMovie);
    return { data: results, fromCache: false };
  } catch (e) {
    console.warn("searchMovies failed:", e.message);
    return { data: MOCK_MOVIES, fromCache: true };
  }
}

export function getGenreLabel(id) {
  return GENRES[id] || "Film";
}
