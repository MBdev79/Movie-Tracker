import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { tmdbGet, tmdbImage } from "../lib/tmdb";
import type { TmdbSearchResponse, TmdbMovie } from "../types/tmdb";

function yearFromDate(date?: string) {
  if (!date) return "";
  const y = date.slice(0, 4);
  return /^\d{4}$/.test(y) ? y : "";
}

export function Home() {
  const [searchParams, setSearchParams] = useSearchParams();
  const qParam = searchParams.get("q") ?? "";

  const [query, setQuery] = useState(qParam);
  const [results, setResults] = useState<TmdbMovie[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [subtitle, setSubtitle] = useState<string>("Top Rated");

  // mantiene input sincronizzato se torni indietro con ?q=
  useEffect(() => {
    setQuery(qParam);
  }, [qParam]);

  // esegue la ricerca quando cambia ?q=
  useEffect(() => {
    const q = qParam.trim();

    let cancelled = false;

    async function run() {
      try {
        setIsLoading(true);
        setError(null);

    if (!q) {
        // dafault top rated
      setSubtitle("");
      const data = await tmdbGet<TmdbSearchResponse>("/movie/top_rated", {
        language: "en-US",
        page: 1,
      });
      if (!cancelled) setResults(data.results);
      return;
    }

    //search
    setSubtitle(`Results for "${q}"`);
    const data = await tmdbGet<TmdbSearchResponse>("/search/movie", {
        query: q,
        include_adult: false,
        language: "en-US",
        page: 1,
    });

    if(!cancelled) setResults(data.results);
} catch (err) {
    if(!cancelled) {
        setResults([]);
        setError(err instanceof Error ? err.message : "Unknown error");
    }
} finally{
    if(!cancelled) setIsLoading(false);
}
}

run();
return () => {
    cancelled = true;
};
}, [qParam]);

    function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const q = query.trim();
    setSearchParams(q ? { q } : {});
  }

  function onReset() {
    setQuery("");
    setResults([]);
    setError(null);
    setSearchParams({});
  }

  return (
    <div>
      <h1 style={{ fontSize: 50, marginBottom: 8 }}>Discover</h1>
      <p style={{ opacity: 0.8, marginBottom: 16 }}>
        {subtitle}
      </p>

      <form onSubmit={onSubmit} style={{ display: "flex", gap: 8, marginBottom: 32 }}>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search movies..."
          style={{
            flex: 1,
            padding: "10px 12px",
            borderRadius: 10,
            border: "1px solid #ddd",
          }}
        />

        <button
          type="submit"
          disabled={isLoading}
          style={{
            padding: "10px 14px",
            borderRadius: 10,
            border: "1px solid #ddd",
            cursor: isLoading ? "not-allowed" : "pointer",
            fontWeight: 600,
          }}
        >
          {isLoading ? "Searching..." : "Search"}
        </button>

        <button
          type="button"
          onClick={onReset}
          style={{
            padding: "10px 14px",
            borderRadius: 10,
            border: "1px solid #ddd",
            cursor: "pointer",
            fontWeight: 600,
          }}
        >
          Reset
        </button>
      </form>

      {error && (
        <div style={{ padding: 12, border: "1px solid #f2c", borderRadius: 10, marginBottom: 16 }}>
          <strong>Error:</strong> <span style={{ wordBreak: "break-word" }}>{error}</span>
        </div>
      )}

      {!error && results.length === 0 && !isLoading && (
        <div style={{ opacity: 0.75 }}>{qParam ? "No reults. Try another title." : "No movies to show."}</div>
      )}

      {results.length > 0 && (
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
          {results.map((m) => {
            const year = yearFromDate(m.release_date);
            const posterUrl = m.poster_path ? tmdbImage(m.poster_path, "w342") : null;

            return (
              <li key={m.id}>
                <Link
                  to={`/movie/${m.id}`}
                  style={{
                    display: "block",
                    textDecoration: "none",
                    color: "inherit",
                    border: "1px solid #ddd",
                    borderRadius: 12,
                    overflow: "hidden",
                    background: "#8393f9ff",
                  }}
                >
                  <div style={{ aspectRatio: "2 / 3", background: "#f3f3f3" }}>
                    {posterUrl ? (
                      <img
                        src={posterUrl}
                        alt={`${m.title} poster`}
                        loading="lazy"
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
                          width: "100%",
                          height: "100%",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          padding: 10,
                          textAlign: "center",
                          fontWeight: 700,
                          opacity: 0.6,
                        }}
                      >
                        No poster
                      </div>
                    )}
                  </div>

                  <div style={{ padding: 10 }}>
                    <div style={{ fontWeight: 800, lineHeight: 1.2, marginBottom: 4 }}>
                      {m.title}
                    </div>
                    <div style={{ opacity: 0.75, fontSize: 14 }}>{year || "-"}</div>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

     
    
    
