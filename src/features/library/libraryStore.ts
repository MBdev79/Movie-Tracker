import type { LibraryItem } from "../../types/library";

const STORAGE_KEY = "movie-tracker.watchlist.v2";
const OLD_KEY = "movie-tracker.watchlist.v1";

function normalize(items: any[]): LibraryItem[] {
    //Migrazione: se arrivano item vecchi { movieId, addedAt } => status watchlist
    return items
    .filter((x) => x && typeof x.movieId === "number")
    .map((x) => {
        const status = x.status === "watched" ? "watched" : "watchlist";
        const addedAt = typeof x.addedAt === "string" ? x.addedAt : new Date().toISOString();

        const base: LibraryItem = { movieId: x.movieId, status, addedAt };

        if(status === "watched"){
            if(typeof x.watchedAt === "string") base.watchedAt = x.watchedAt;
            if(typeof x.rating === "number") base.rating = x.rating;
        }

        return base;
    });
}

function write(items: LibraryItem[]) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

function read(): LibraryItem[] {
    try {
        //1) prova nuova chiave
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
            const parsed = JSON.parse(raw);
            return Array.isArray(parsed) ? normalize(parsed) : [];
        }

        //2) migra dalla vecchia chiave se esiste
        const oldRaw = localStorage.getItem(OLD_KEY);
        if(!oldRaw) return [];

        const oldParsed = JSON.parse(oldRaw);
        const migrated = Array.isArray(oldParsed) ? normalize(oldParsed) : [];
        write(migrated);

        //opzionale: puoi rimuovere la vecchia chiave
        //localStorage.removeItem("movie-tracker.watchlist.v1");

        return migrated;
    } catch {
        return [];
    }
}


export function getLibrary(): LibraryItem[] {
    return read();
}

export function getItem(movieId: number): LibraryItem | undefined {
    return read().find((i) => i.movieId === movieId);
}

export function upsertItem(item: LibraryItem) {
    const items = read();
    const idx = items.findIndex((i) => i.movieId === item.movieId);
    if(idx >= 0) items[idx] = item;
    else items.unshift(item);
    write(items);
}

export function removeFromLibrary(movieId: number) {
    write(read().filter((i) => i.movieId !== movieId));
}

export function addToWatchlist(movieId: number) {
    const existing = getItem(movieId);
    if(existing) return;

    upsertItem({
        movieId,
        status: "watchlist",
        addedAt: new Date().toISOString(),
       });
}

export function markAsWatched(movieId: number){
    const item = getItem(movieId);

    upsertItem({
      movieId,
      status: "watched",
      addedAt: item?.addedAt ?? new Date().toISOString(),
      watchedAt: new Date().toISOString(),
      rating: item && typeof (item as any).rating === "number" ? (item as any).rating : undefined,  
    });
}

export function markAsUnwatched(movieId: number){
    const existing = getItem(movieId);
    const addedAt = existing?.addedAt ?? new Date().toISOString();

    upsertItem({
        movieId,
        status: "watchlist",
        addedAt,
    });
}

export function setRating(movieId: number, rating: number){
    const existing = getItem(movieId);
    if (!existing) return;

    upsertItem({
        ...existing,
        rating,
        status: "watched", //rating solo se watched naturalmente
        watchedAt: existing.watchedAt ?? new Date().toISOString(),
    });
}

