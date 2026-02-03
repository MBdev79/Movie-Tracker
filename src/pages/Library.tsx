import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getLibrary, removeFromLibrary, markAsWatched, markAsUnwatched } from "../features/library/libraryStore";
import type { LibraryStatus } from "../types/library";
import { tmdbGet, tmdbImage } from "../lib/tmdb";

type MovieCard = {
    id: number;
    title: string;
    release_date?: string;
    poster_path: string | null;
    rating?: number;
    watchedAt?: string;
};

function yearFromDate(date?: string) {
    if(!date) return "";
    const y = date.slice(0, 4);
    return /^\d{4}$/.test(y) ? y : "";
}

export function Library() {
    const [movies, setMovies] = useState<MovieCard[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [tab, setTab] = useState<LibraryStatus>("watchlist");
   
    async function loadLibrary(){
        try {
            setLoading(true);
            setError(null);

            const itemsAll = getLibrary();
            const items = itemsAll.filter((i) => i.status === tab);

            if (items.length === 0){
                setMovies([]);
                return;
            }

            const data = await Promise.all(
                items.map(async (i) => {
                    const movie = await tmdbGet<MovieCard>(`/movie/${i.movieId}`, { language: "en-US" });
                    return {
                        ...movie,
                        rating: i.rating,
                        watchedAt: i.watchedAt,
                    };
                })
            );

            setMovies(data);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to load library");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        
        loadLibrary();
        
    }, [tab]);

    return (
        <div>
            <h1 style={{ fontSize: 40, marginBottom: 8 }}>My Library</h1>
            <p style={{ opacity: 0.8, marginBottom: 16 }}>{tab === "watchlist" ? "Your Watchlist." : "Your Watched movies."}</p>

            <div style={{ display: "flex", gap: 10, marginBottom: 16 }}>
                <button
                onClick={() => setTab("watchlist")}
                style={{ 
                    padding: "10px 12px",
                    borderRadius: 10,
                    border: "1px solid #ddd",
                    cursor: "pointer",
                    fontWeight: 700,
                    opacity: tab === "watchlist" ? 1 : 0.6,
                }}
                >
                    Watchlist
                </button>

                <button
                onClick={() => setTab("watched")}
                style={{ 
                    padding: "10px 12px",
                    borderRadius: 10,
                    border: "1px solid #ddd",
                    cursor: "pointer",
                    fontWeight: 700,
                    opacity: tab === "watched" ? 1 : 0.6,
                }}
                >
                    Watched
                </button>
            </div>

            {loading && <p>Loading...</p>}

            {error && (
               <div>
                <p style={{ color: "crimson" }}>
                    <strong>Error:</strong> {error}
                </p>
                </div>
            )}

            {!loading && movies.length === 0 && !error && (
                <div style={{ opacity: 0.75 }}>
                    Your watchlist is empty. Go to <Link to="/">Discover</Link>{" "}and add a movie.
                    </div>
            )}

            {movies.length > 0 && (
                <ul
                style={{ 
                    listStyle: "none",
                    padding: 0,
                    margin: 0,
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))",
                    gap: 14,
                }}
                >
                    {movies.map((m) => {
                        const year = yearFromDate(m.release_date);
                        const posterUrl = m.poster_path ? tmdbImage(m.poster_path, "w342") : null;

                        return (
                            <li key={m.id}>
                                <div
                                style={{ 
                                    border: "1px solid #eee",
                                    borderRadius: 12,
                                    overflow: "hidden",
                                    background: "#6079eb",
                                }}
                                >
                                    <Link
                                    to={`/movie/${m.id}`}
                                    style={{ 
                                        display: "block",
                                        textDecoration: "none",
                                        color: "inherit",
                                    }}
                                    >
                                        <div style={{ aspectRatio: "2 / 3", background: "#f3f3f3" }}>
                                        {posterUrl ? ( 
                                            <img
                                            src={posterUrl}
                                            alt={m.title}
                                            style={{ 
                                                width: "100%",
                                                height: "100%", 
                                                objectFit: "cover", 
                                                display: "block",
                                            }}
                                            />
                                        ) : ( 
                                            <div
                                            style={{ 
                                                height: "100%",
                                                display: "flex",
                                                alignItems: "center", 
                                                justifyContent: "center", 
                                                opacity: 0.6, 
                                                fontWeight: 700,
                                                
                                            }}
                                        >
                                        No poster
                                        </div>
                                    )}
                                    </div>

                                    <div style={{ padding: 10 }}>
                                        <div style={{ fontWeight: 800 }}>{m.title}</div>
                                        <div style={{ opacity: 0.7, fontSize: 14 }}>{year || "-"}</div>
                                        {tab === "watched" && (
                                            <div style={{ marginTop: 6, fontSize: 14, opacity: 0.85 }}>
                                                <strong>
                                                    Your rating:
                                                </strong> {typeof m.rating === "number" ? `${m.rating}/10` : "-"}
                                                </div>
                                        )}
                                    </div>
                                    </Link>

                                    <div style={{ padding: 10, paddingTop: 0 }}>
                                        <button
                                        onClick={() => {
                                            removeFromLibrary(m.id);
                                            loadLibrary(); // ricarica subito la lista

                                        }}
                                        style={{ 
                                            width: "100%",
                                            padding: "10px 12px", 
                                            borderRadius: 10, 
                                            border: "1px solid #ddd", 
                                            cursor: "pointer", 
                                            fontWeight: 700,
                                        }}
                                        >Remove
                                        </button>

                                       {tab === "watchlist" ? (
                                        <button
                                        onClick={() => {
                                            markAsWatched(m.id);
                                            loadLibrary();
                                        }}
                                        style={{ 
                                            width: "100%",
                                            marginTop: 8,
                                            padding: "10px 12px",
                                            borderRadius: 10,
                                            border: "1px solid #ddd",
                                            cursor: "pointer",
                                            fontWeight: 700,
                                        }}
                                        >
                                            Mark as Watched
                                        </button>
                                       ) : (
                                        <button
                                        onClick={() => {
                                            markAsUnwatched(m.id);
                                            loadLibrary();
                                        }}
                                        style={{ 
                                            width: "100%",
                                            marginTop: 8,
                                            padding: "10px 12px",
                                            borderRadius: 10,
                                            border: "1px solid #ddd",
                                            cursor: "pointer",
                                            fontWeight: 700,
                                        }}
                                        >
                                            Move to Watchlist
                                        </button>
                                       )}
                                        </div>
                                        </div>
                                        </li>
                                    );
                                })}
                                </ul>
                                )}
                                </div>
                                );
                            }
                                
                  
    
