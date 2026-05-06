export const TMDB_API_KEY = process.env.EXPO_PUBLIC_API_KEY;
export const TMDB_CONFIG = {
  baseURL: "https://api.themoviedb.org/3",
  imageBase: "https://image.tmdb.org/t/p/w500",
  backdropBase: "https://image.tmdb.org/t/p/w780",
};

export const GENRES = {
  28: "Action", 12: "Adventure", 16: "Animation",
  35: "Comedy", 80: "Crime", 18: "Drama",
  14: "Fantasy", 27: "Horror", 9648: "Mystery",
  10749: "Romance", 878: "Sci-Fi", 53: "Thriller",
};

export const MOCK_MOVIES = [
  {
    id: "1", title: "Dune: Part Two", release_date: "2024-03-01",
    vote_average: 8.4, genre_ids: [878, 12],
    overview: "Paul Atreides unites with the Fremen to wage war against the Harkonnens.",
    poster_path: "https://image.tmdb.org/t/p/w500/1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg",
    backdrop_path: "https://image.tmdb.org/t/p/w780/xOMo8BRK7PfcJv9JCnx7s5hj0PX.jpg",
  },
  {
    id: "2", title: "Oppenheimer", release_date: "2023-07-21",
    vote_average: 8.1, genre_ids: [18, 53],
    overview: "The story of J. Robert Oppenheimer and the development of the atomic bomb.",
    poster_path: "https://image.tmdb.org/t/p/w500/8Gxv8gSFCU0XGDykEGv7zR1n2ua.jpg",
    backdrop_path: "https://image.tmdb.org/t/p/w780/fm6KqXpk3M2HVveHwCrBSSBaO0V.jpg",
  },
  {
    id: "3", title: "Poor Things", release_date: "2023-12-08",
    vote_average: 7.8, genre_ids: [14, 35],
    overview: "A young woman brought back to life embarks on a journey of self-discovery.",
    poster_path: "https://image.tmdb.org/t/p/w500/kCGlIMHnOm8JPXNbpXHoescQr3r.jpg",
    backdrop_path: "https://image.tmdb.org/t/p/w780/rng6b0omNpMmsTz3s17OGF3dTfL.jpg",
  },
  {
    id: "4", title: "Alien: Romulus", release_date: "2024-08-16",
    vote_average: 7.2, genre_ids: [27, 878],
    overview: "Young colonists face the most terrifying life form in the universe.",
    poster_path: "https://image.tmdb.org/t/p/w500/b33nnKl1GSFbao4l3fZDDqsMx0F.jpg",
    backdrop_path: "https://image.tmdb.org/t/p/w780/9SSEUrSqhljBMzRe4aBTh17LP9Q.jpg",
  },
  {
    id: "5", title: "Deadpool & Wolverine", release_date: "2024-07-26",
    vote_average: 7.7, genre_ids: [28, 35],
    overview: "Deadpool teams up with Wolverine in a mission across the multiverse.",
    poster_path: "https://image.tmdb.org/t/p/w500/8cdWjvZQUExUUTzyp4t6EDMubfO.jpg",
    backdrop_path: "https://image.tmdb.org/t/p/w780/yDHYTfA3R0jFYba16jBB1ef8oIt.jpg",
  },
  {
    id: "6", title: "Inside Out 2", release_date: "2024-06-14",
    vote_average: 7.9, genre_ids: [16, 35],
    overview: "Riley enters adolescence and new emotions show up at headquarters.",
    poster_path: "https://image.tmdb.org/t/p/w500/vpnVM9B6NMmQpWeZvzLvDESb2QY.jpg",
    backdrop_path: "https://image.tmdb.org/t/p/w780/xg27NrXi7VXCGUr7MG75UqLl21M.jpg",
  },
];
