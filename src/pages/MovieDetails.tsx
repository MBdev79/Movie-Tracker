import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { tmdbGet, tmdbImage } from "../lib/tmdb";
import type { TmdbMovieDetails } from "../types/tmdb";
import { addToWatchlist, getItem, markAsUnwatched, markAsWatched, removeFromLibrary, setRating } from "../features/library/libraryStore";

function yearFromDate(date?: string) {
    if(!date) return "";
    const y = date.slice(0, 4);
    return /^\d{4}$/.test(y) ? y : "";
}

function ratingToStars(rating: number){
    return Math.round(rating / 2);
}

function starsToRating(stars: number){
    return stars * 2;
}

export function MovieDetails(){
    const { id } = useParams();
    const movieId = Number(id);
    const navigate = useNavigate();

    const [movie, setMovie] = useState<TmdbMovieDetails | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
   
    const [status, setStatus] = useState<"none" | "watchlist" | "watched">("none");
    const [myRating, setMyRating] = useState<number>(0);
    const [savedMsg, setSavedMsg] = useState<string | null>(null);

    useEffect(() => {
        if(!Number.isFinite(movieId)) {
            setError("Invalid movie id");
            setLoading(false);
            return;
        }

        let cancelled = false;

        async function loadMovie() {
            try {
                setLoading(true);
                setError(null);

                const data = await tmdbGet<TmdbMovieDetails>(`/movie/${movieId}`, {
                    language: "en-US",
                });

                if(cancelled) return;

                setMovie(data);
                
                const item = getItem(data.id);
                if(!item) {
                    setStatus("none");
                } else {
                    setStatus(item.status);
                    if (typeof item.rating === "number") setMyRating(item.rating);
                }
            } catch (err) {
                if (!cancelled) setError(err instanceof Error ? err.message : "Unknown error");
            } finally{
                if(!cancelled) setLoading(false);
            }
        }

        loadMovie();
        return () => {
            cancelled = true;
        };
    }, [movieId]);
    

    if (loading) return <p>Loading...</p>;

    if (error) {
        return (
            <div>
            <p><strong>Error:</strong> {error}</p>
            <Link to="/">← Back</Link></div>
        );
    }

    if (!movie) return null;

    const posterUrl = movie.poster_path ? tmdbImage(movie.poster_path, "w500") : null;

    return (
        <div>
            <button
            onClick={() => navigate(-1)}
            style={{ 
                background: "transparent",
                border: "none",
                padding: 0,
                cursor: "pointer",
                fontWeight: 700,
            }}
            ></button>

            <div style={{ display: "grid", gridTemplateColumns: "240px 1fr", gap: 20, marginTop: 20 }}>
                <div>
                    {posterUrl ? (
                        <img
                        src={posterUrl}
                        alt={movie.title}
                        style={{ width: "100%", borderRadius: 12 }}/>
                    ) : (
                        <div style={{ height: 360, background: "#eee", borderRadius: 12 }} />
                    )}
                </div>

                <div>
                    <h1>
                        {movie.title}{" "}
                        <span style={{ opacity: 0.6 }}>
                            ({yearFromDate(movie.release_date)})
                        </span>
                    </h1>
                    {status === "watched" && (
                        <div
                        style={{ 
                            display: "inline-block",
                            marginTop: 6,
                            padding: "4px 8px",
                            borderRadius: 8,
                            background: "#1f7a4d",
                            fontWeight: 800,
                            fontSize: 14,
                            color: "white",
                        }}
                        >Watched ✅
                        </div>
                    )}

                    <div style={{ display: "flex", gap: 10, marginTop: 12, flexWrap: "wrap" }}>
                        {status === "none" && (
                            <>
                            <button
                            onClick={() => {
                            addToWatchlist(movie.id);
                            setStatus("watchlist");
                            }}
                        style={{ 
                            padding: "10px 12px",
                            borderRadius: 10,
                            border: "1px solid #ddd",
                            cursor: "pointer",
                            fontWeight: 700,
                        }}
                        >
                            Add to Watchlist
                            </button>

                            <button
                            onClick={() => {
                                addToWatchlist(movie.id);
                                markAsWatched(movie.id);
                                setStatus("watched");
                            }}
                            style={{ 
                                padding: "10px 12px",
                                borderRadius: 10,
                                border: "1px solid #ddd",
                                cursor: "pointer",
                                fontWeight: 700,
                            }}
                            >
                                Add to Watched
                            </button>
                            </>
                       
                        )}

                        {status !== "none" && (
                            <button
                            onClick={() => {
                                removeFromLibrary(movie.id);
                                setStatus("none");
                            }}
                            style={{ 
                                padding: "10px 12px",
                                borderRadius: 10,
                                border: "1px solid #ddd",
                                cursor: "pointer",
                                fontWeight: 700,
                            }}
                            >
                                Remove
                            </button>
                        )}

                        {status === "watchlist" && (
                            <button
                            onClick={() => {
                                markAsWatched(movie.id);
                                setStatus("watched");
                            }}
                            style={{ 
                                padding: "10px 12px",
                                borderRadius: 10,
                                border: "1px solid #ddd",
                                cursor: "pointer",
                                fontWeight: 700,
                            }}
                            >
                                Mark as Watched
                            </button>
                        )}

                        {status === "watched" && (
                            <button
                            onClick={() => {
                                markAsUnwatched(movie.id);
                                setStatus("watchlist");
                            }}
                            style={{ 
                                padding: "10px 12px",
                                borderRadius: 10,
                                border: "1px solid #ddd",
                                cursor: "pointer",
                                fontWeight: 700,
                            }}
                            >Watched ✅ (move back)
                            </button>
                        )}
                        </div>
                        {status === "watched" && (
                            <div style={{ marginTop: 14 }}>
                                <div style={{ fontWeight: 800, marginBottom: 6 }}>Your rating</div>

                                <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                                    {[1, 2, 3, 4, 5].map((star) => {
                                        const active = star <= ratingToStars(myRating);

                                        return (
                                            <span
                                            key={star}
                                            onClick={() => {
                                                const newRating = starsToRating(star);
                                                setMyRating(newRating);
                                                setRating(movie.id, newRating);

                                                setSavedMsg("Saved!");
                                                window.setTimeout(() => setSavedMsg(null), 1200);
                                            }}
                                            title={`${star}/5`}
                                            style={{ 
                                                cursor: "pointer",
                                                fontSize: 28,
                                                color: active ? "#f5b301" : "#ddd",
                                                lineHeight: 1,
                                                userSelect: "none",
                                            }}
                                        >★
                                    </span>
                                        );
                                })}
                            </div>

                            {savedMsg && (
                                <div style={{ marginTop: 6, fontSize: 14, opacity: 0.8 }}>
                                    {savedMsg}
                                    </div>
                            )}
                    
                        </div>
                        )}

                    

                    <p style={{ opacity: 0.8, marginTop: 14 }}>
                        {movie.runtime ? `${movie.runtime} min` : ""}
                        {movie.runtime && movie.genres.length ? " . " : ""}
                        {movie.genres.map((g) => g.name).join(", ")}
                        </p>

                        <p>
                            <strong>TMDB Rating:</strong> {movie.vote_average.toFixed(1)}</p>

                            <h3>Overview</h3>
                            <p style={{ lineHeight: 1.5 }}>{movie.overview || "No overview available."}</p>
                            </div>
                        </div>
                    </div>
    );
} 

                    