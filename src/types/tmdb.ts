export type TmdbMovie = {
    id: number;
    title: string;
    release_date?: string;
    poster_path: string | null;
};

export type TmdbSearchResponse = {
    page: number;
    results: TmdbMovie[];
    total_pages: number;
    total_results: number;
};

export type TmdbMovieDetails = {
    id: number;
    title: string;
    overview: string;
    release_date?: string;
    runtime: number | null;
    vote_average: number;
    poster_path: string | null;
    backdrop_path: string | null;
    genres: { id: number; name: string }[];
};