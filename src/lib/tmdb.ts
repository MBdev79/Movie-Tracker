const BASE_URL = import.meta.env.VITE_TMDB_BASE_URL as string | undefined;
const TOKEN = import.meta.env.VITE_TMDB_TOKEN as string | undefined;

if(!BASE_URL) throw new Error("Missing VITE_TMDB_BASE_URL in file.env");
if(!TOKEN) throw new Error("Missing VITE_TMDB_TOKEN in file.env");

export async function tmdbGet<T>(
    path: string,
    params?: Record<string, string | number | boolean>
): Promise<T> {
    const url = new URL(`${BASE_URL}${path}`);
    if (params){
        for (const [k, v] of Object.entries(params)) {
            url.searchParams.set(k, String(v));
        }
    }

    const res = await fetch(url.toString(), {
        headers: {
            Authorization: `Bearer ${TOKEN}`,
            "Content-Type": "application/json;charset=utf-8",
        },
    });

    if (!res.ok){
        const text = await res.text().catch(() => "");
        throw new Error(`TMDB ${res.status}: ${text || res.statusText}`);
    }

    return (await res.json()) as T;
}

export function tmdbImage(path: string, size: "w185" | "w342" | "w500" | "w780" | "original" = "w342") {
    return `https://image.tmdb.org/t/p/${size}${path}`;
}